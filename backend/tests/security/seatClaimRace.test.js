import { describe, it, expect, beforeAll, afterAll, beforeEach } from 'vitest';
import request from 'supertest';
import { setupTestDatabase, teardownTestDatabase, clearDatabase, createTestApp } from '../testHelper.js';
import { seedSyntheticEventAndData } from '../fixtures/syntheticData.js';
import { SeatClaim, AuthSession, GameSession } from '../../src/models/index.js';

describe('Player Seat Claim Concurrency & Lifecycle Tests', () => {
  let seed;
  let session;
  let participant;
  let claimSecret;
  let roomCode;

  let app;
  beforeAll(async () => {
    await setupTestDatabase();
    app = createTestApp();
  });

  afterAll(async () => {
    await teardownTestDatabase();
  });

  beforeEach(async () => {
    await clearDatabase();
    seed = await seedSyntheticEventAndData('race-test');
    
    // Login as host
    const hostRes = await request(app)
      .post('/api/v1/auth/login')
      .send({ email: 'host-race-test@technitude.org', password: 'Password123!' });
    const hostToken = hostRes.body.data.token;

    const pIds = seed.participants.map(p => String(p._id));
    const sessionRes = await request(app)
      .post('/api/v1/admin/sessions')
      .set('Authorization', `Bearer ${hostToken}`)
      .send({
        participantIds: pIds,
        bigShotParticipantId: pIds[0],
        questionSetVersionId: String(seed.questionSet._id),
        eventId: String(seed.event._id),
        title: 'Race Test Session'
      });
    
    if (sessionRes.status !== 201) {
      throw new Error('Session creation failed: ' + JSON.stringify(sessionRes.body));
    }
    
    roomCode = sessionRes.body.data.session.publicCode;
    const sessionId = sessionRes.body.data.session._id;
    session = await GameSession.findById(sessionId);

    // Get a participant
    participant = seed.participants[0];
  });

  it('Concurrent double claim produces exactly one success', async () => {
    // Login as host to issue claim
    const hostRes = await request(app)
      .post('/api/v1/auth/login')
      .send({ email: 'host-race-test@technitude.org', password: 'Password123!' });
    const hostToken = hostRes.body.data.token;
    
    // Claim a seat
    const seatRes = await request(app)
      .post(`/api/v1/admin/sessions/${session._id}/seat-claims`)
      .set('Authorization', `Bearer ${hostToken}`)
      .send({ participantId: participant._id });
      
    if (![200, 201].includes(seatRes.status)) {
      throw new Error('Seat claim issuance failed: ' + JSON.stringify(seatRes.body));
    }
    
    claimSecret = seatRes.body.data.claimSecret;

    const claimPayload = {
      roomCode,
      participantCode: participant.participantCode,
      claimSecret
    };

    // Fire 5 concurrent claim requests
    const promises = Array.from({ length: 5 }).map(() => 
      request(app)
        .post('/api/v1/join/claim')
        .send(claimPayload)
    );

    const responses = await Promise.all(promises);
    const successes = responses.filter(r => r.status === 200);
    const failures = responses.filter(r => r.status === 401 || r.status === 400);

    expect(successes.length).toBe(1);
    expect(failures.length).toBe(4);

    // Verify AuthSession count
    const authSessions = await AuthSession.find({ participantId: participant._id, revokedAt: null });
    expect(authSessions.length).toBe(1);

    const dbClaim = await SeatClaim.findOne({ participantId: participant._id }).sort({ generation: -1 });
    expect(dbClaim.consumedAt).not.toBeNull();
  });

  it('Expired claims fail', async () => {
    // Delete existing claim for participant to avoid E11000 duplicate generation 1
    await SeatClaim.deleteMany({ participantId: participant._id });

    // Manually expire the claim
    const fakeExpiredSecret = '1234567890123456';
    const crypto = await import('crypto');
    const fakeExpiredHash = crypto.createHash('sha256').update(fakeExpiredSecret).digest('hex');
    
    await SeatClaim.create({
      sessionId: session._id,
      participantId: participant._id,
      claimSecretHash: fakeExpiredHash,
      generation: 1,
      consumedAt: null,
      expiresAt: new Date(Date.now() - 10000)
    });

    const res = await request(app)
      .post('/api/v1/join/claim')
      .send({
        roomCode,
        participantCode: participant.participantCode,
        claimSecret: fakeExpiredSecret
      });

    expect(res.status).toBe(401);
  });

  it('Old credentials fail after rotation', async () => {
    // Get host token
    const hostRes = await request(app)
      .post('/api/v1/auth/login')
      .send({ email: 'host-race-test@technitude.org', password: 'Password123!' });
    const hostToken = hostRes.body.data.token;
    
    // Claim a seat first
    const seatRes = await request(app)
      .post(`/api/v1/admin/sessions/${session._id}/seat-claims`)
      .set('Authorization', `Bearer ${hostToken}`)
      .send({ participantId: participant._id });
    
    claimSecret = seatRes.body.data.claimSecret;

    const claimRes = await request(app)
        .post('/api/v1/join/claim')
        .send({
          roomCode,
          participantCode: participant.participantCode,
          claimSecret
        });

    expect(claimRes.status).toBe(200);
    
    // Rotate seat claim
    const rotateRes = await request(app)
      .post(`/api/v1/admin/sessions/${session._id}/seat-claims`)
      .set('Authorization', `Bearer ${hostToken}`)
      .send({ participantId: participant._id });
    
    if (![200, 201].includes(rotateRes.status)) {
      throw new Error('Rotation failed: ' + JSON.stringify(rotateRes.body));
    }

    // Verify old auth session was revoked
    const revokedSessions = await AuthSession.find({ participantId: participant._id, revokedAt: { $ne: null } });
    expect(revokedSessions.length).toBeGreaterThan(0);

    // The new claim secret should work
    const newClaimRes = await request(app)
      .post('/api/v1/join/claim')
      .send({
        roomCode,
        participantCode: participant.participantCode,
        claimSecret: rotateRes.body.data.claimSecret
      });
    
    expect(newClaimRes.status).toBe(200);
    expect(newClaimRes.body.data.token).toBeDefined();
  });
});
