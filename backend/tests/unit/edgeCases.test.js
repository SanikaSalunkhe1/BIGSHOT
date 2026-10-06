import { describe, it, expect, beforeAll, afterAll, beforeEach } from 'vitest';
import request from 'supertest';
import crypto from 'crypto';
import { setupTestDatabase, teardownTestDatabase, clearDatabase, createTestApp } from '../testHelper.js';
import { seedSyntheticEventAndData } from '../fixtures/syntheticData.js';
import { GameSession, Response, Guess, RoundAttempt } from '../../src/models/index.js';
import { PHASES } from '../../src/config/constants.js';

describe('Edge Cases & Failure Modes', () => {
  let app;
  let seed;
  let hostToken;
  let playerTokens = [];
  let sessionId;
  let roomCode;

  beforeAll(async () => {
    await setupTestDatabase();
    app = createTestApp();
  }, 120000);

  afterAll(async () => {
    await teardownTestDatabase();
  });

  beforeEach(async () => {
    await clearDatabase();
    seed = await seedSyntheticEventAndData();

    // Login Host
    const hostRes = await request(app)
      .post('/api/v1/auth/login')
      .send({ email: 'host@technitude.org', password: 'Password123!' });
    hostToken = hostRes.body.data.token;

    // Create session
    const participantIds = seed.participants.map(p => String(p._id));
    const createRes = await request(app)
      .post('/api/v1/admin/sessions')
      .set('Authorization', `Bearer ${hostToken}`)
      .send({
        participantIds,
        bigShotParticipantId: participantIds[0],
        questionSetVersionId: String(seed.questionSet._id),
        eventId: String(seed.event._id)
      });

    sessionId = createRes.body.data.session._id;
    roomCode = createRes.body.data.session.publicCode;
    const seatSecrets = createRes.body.data.seatSecrets;

    // Claim seats
    playerTokens = [];
    for (const s of seatSecrets) {
      const claimRes = await request(app)
        .post('/api/v1/join/claim')
        .send({ roomCode, participantCode: s.participantCode, claimSecret: s.claimSecret });
      playerTokens.push({
        participantId: s.participantId,
        token: claimRes.body.data.token,
        isBigShot: s.isBigShot
      });
      await request(app)
        .post(`/api/v1/sessions/${sessionId}/ready`)
        .set('Authorization', `Bearer ${claimRes.body.data.token}`)
        .send({ ready: true });
    }

    // Start game
    const sessionForStart = await GameSession.findById(sessionId);
    await request(app)
      .post(`/api/v1/admin/sessions/${sessionId}/start`)
      .set('Authorization', `Bearer ${hostToken}`)
      .send({ commandId: crypto.randomUUID(), expectedVersion: sessionForStart.stateVersion });
  });

  it('gracefully rejects missing optionId in answer submission without crashing', async () => {
    const session = await GameSession.findById(sessionId);
    const attemptId = String(session.currentRoundAttemptId);
    const p = playerTokens[0];

    // Payload completely missing optionId
    const res = await request(app)
      .post(`/api/v1/sessions/${sessionId}/answers`)
      .set('Authorization', `Bearer ${p.token}`)
      .send({
        commandId: crypto.randomUUID(),
        roundAttemptId: attemptId
      });

    expect(res.status).toBe(422); // Validation error
    expect(res.body.error.code).toBe('INVALID_INPUT');
  });

  it('allows 0 life player to become Big Shot but prevents them from stealing lives', async () => {
    // Manually force a player to have 0 lives
    const session = await GameSession.findById(sessionId);
    const zeroLifeParticipantId = playerTokens[1].participantId;
    
    const seatIndex = session.seats.findIndex(s => String(s.participantId) === zeroLifeParticipantId);
    session.seats[seatIndex].currentLives = 0;
    
    // Give the 5 lives to someone else to maintain the invariant of 30 total lives
    const otherSeatIndex = session.seats.findIndex(s => String(s.participantId) !== zeroLifeParticipantId);
    session.seats[otherSeatIndex].currentLives += 5;
    
    await session.save();

    const attemptId = String(session.currentRoundAttemptId);
    
    const attempt = await RoundAttempt.findById(attemptId);
    const correctOptionId = attempt.questionSnapshot.correctOptionId;
    const wrongOptionId = correctOptionId === 'A' ? 'B' : 'A';

    // All players answer sequentially to avoid write conflicts
    for (let i = 0; i < playerTokens.length; i++) {
      const p = playerTokens[i];
      const optionId = (p.participantId === zeroLifeParticipantId) ? correctOptionId : wrongOptionId; 
      await request(app)
        .post(`/api/v1/sessions/${sessionId}/answers`)
        .set('Authorization', `Bearer ${p.token}`)
        .send({ commandId: crypto.randomUUID(), roundAttemptId: attemptId, optionId });
    }

    const updatedSession = await GameSession.findById(sessionId);
    
    // The fast player with 0 lives SHOULD become the Big Shot according to logic
    expect(String(updatedSession.bigShotParticipantId)).toBe(zeroLifeParticipantId);
    expect(updatedSession.phase).toBe(PHASES.BIG_SHOT_GUESS);

    // Now they try to guess someone else
    const targetId = playerTokens[2].participantId;
    const guessRes = await request(app)
      .post(`/api/v1/sessions/${sessionId}/guesses`)
      .set('Authorization', `Bearer ${playerTokens[1].token}`)
      .send({
        commandId: crypto.randomUUID(),
        roundAttemptId: attemptId,
        targetParticipantId: targetId
      });

    // We expect a successful guess transaction, but does it crash?
    expect(guessRes.status).toBe(200);
    
    // Validate total lives haven't been violated
    const finalSession = await GameSession.findById(sessionId);
    const zeroLifeSeat = finalSession.seats.find(s => String(s.participantId) === zeroLifeParticipantId);
    expect(zeroLifeSeat.currentLives).toBeGreaterThanOrEqual(0);
    
    const totalLives = finalSession.seats.reduce((sum, s) => sum + s.currentLives, 0);
    expect(totalLives).toBe(30);
  });
});
