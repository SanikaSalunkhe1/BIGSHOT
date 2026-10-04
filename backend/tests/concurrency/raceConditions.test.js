import { describe, it, expect, beforeAll, afterAll, beforeEach } from 'vitest';
import request from 'supertest';
import crypto from 'crypto';
import { setupTestDatabase, teardownTestDatabase, clearDatabase, createTestApp } from '../testHelper.js';
import { seedSyntheticEventAndData } from '../fixtures/syntheticData.js';
import { GameSession, Response, Participant } from '../../src/models/index.js';
import { PHASES, GAME_RULES } from '../../src/config/constants.js';

describe('Concurrency & Race Conditions Tests', () => {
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
      .send({ email: 'host-technitude-test@technitude.org', password: 'Password123!' });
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
    await request(app)
      .post(`/api/v1/admin/sessions/${sessionId}/start`)
      .set('Authorization', `Bearer ${hostToken}`)
      .send({ commandId: crypto.randomUUID(), expectedVersion: 7 });
  });

  it('handles 20 concurrent retries of the same answer command idempotently', async () => {
    const session = await GameSession.findById(sessionId);
    const attemptId = String(session.currentRoundAttemptId);
    const commandId = crypto.randomUUID();
    const p = playerTokens[0];

    // Fire 20 parallel requests with the identical commandId
    const promises = Array.from({ length: 20 }, () =>
      request(app)
        .post(`/api/v1/sessions/${sessionId}/answers`)
        .set('Authorization', `Bearer ${p.token}`)
        .send({
          commandId,
          roundAttemptId: attemptId,
          optionId: 'B'
        })
    );

    const results = await Promise.all(promises);

    // All should return 200 with saved: true
    for (const res of results) {
      expect(res.status).toBe(200);
      expect(res.body.data.saved).toBe(true);
      expect(res.body.data.commandId).toBe(commandId);
    }

    // Verify exactly ONE response record was inserted in the database
    const dbResponses = await Response.find({
      sessionId,
      roundAttemptId: attemptId,
      participantId: p.participantId
    });
    expect(dbResponses.length).toBe(1);
  });

  it('rejects changed payload with the same commandId as IDEMPOTENCY_MISMATCH', async () => {
    const session = await GameSession.findById(sessionId);
    const attemptId = String(session.currentRoundAttemptId);
    const commandId = crypto.randomUUID();
    const p = playerTokens[0];

    // 1. First submission with option B
    const firstRes = await request(app)
      .post(`/api/v1/sessions/${sessionId}/answers`)
      .set('Authorization', `Bearer ${p.token}`)
      .send({
        commandId,
        roundAttemptId: attemptId,
        optionId: 'B'
      });
    expect(firstRes.status).toBe(200);

    // 2. Replayed submission with same commandId but option C
    const mismatchRes = await request(app)
      .post(`/api/v1/sessions/${sessionId}/answers`)
      .set('Authorization', `Bearer ${p.token}`)
      .send({
        commandId,
        roundAttemptId: attemptId,
        optionId: 'C' // Changed!
      });

    expect(mismatchRes.status).toBe(409);
    expect(mismatchRes.body.error.code).toBe('IDEMPOTENCY_MISMATCH');
  });

  it('prevents concurrent double assignment of the same participant to multiple rooms', async () => {
    // Attempt to create another session with P001 who is already in an active session
    const participantIds = seed.participants.map(p => String(p._id));

    const duplicateRes = await request(app)
      .post('/api/v1/admin/sessions')
      .set('Authorization', `Bearer ${hostToken}`)
      .send({
        participantIds,
        bigShotParticipantId: participantIds[0],
        questionSetVersionId: String(seed.questionSet._id),
        eventId: String(seed.event._id)
      });

    expect(duplicateRes.status).toBe(409);
    expect(duplicateRes.body.error.code).toBe('SEAT_UNAVAILABLE');
  });

  it('handles double host next-round requests gracefully without skipping questions', async () => {
    const session = await GameSession.findById(sessionId);
    const attemptId = String(session.currentRoundAttemptId);

    // All 6 answer
    for (const p of playerTokens) {
      await request(app)
        .post(`/api/v1/sessions/${sessionId}/answers`)
        .set('Authorization', `Bearer ${p.token}`)
        .send({ commandId: crypto.randomUUID(), roundAttemptId: attemptId, optionId: 'B' });
    }

    const updatedSession = await GameSession.findById(sessionId);
    expect(updatedSession.phase).toBe(PHASES.ROUND_RESULT);

    // Two parallel requests for next round with the same expectedVersion
    const command1 = crypto.randomUUID();
    const command2 = crypto.randomUUID();

    const [res1, res2] = await Promise.all([
      request(app)
        .post(`/api/v1/admin/sessions/${sessionId}/next`)
        .set('Authorization', `Bearer ${hostToken}`)
        .send({ commandId: command1, expectedVersion: updatedSession.stateVersion }),
      request(app)
        .post(`/api/v1/admin/sessions/${sessionId}/next`)
        .set('Authorization', `Bearer ${hostToken}`)
        .send({ commandId: command2, expectedVersion: updatedSession.stateVersion })
    ]);

    // Exactly one must succeed with 200, the other must fail with 409 (STALE_STATE or PHASE_CONFLICT)
    const successCount = [res1, res2].filter(r => r.status === 200).length;
    const conflictCount = [res1, res2].filter(r => r.status === 409).length;

    expect(successCount).toBe(1);
    expect(conflictCount).toBe(1);

    // Verify session advanced to round 2, not skipped to round 3
    const finalSession = await GameSession.findById(sessionId);
    expect(finalSession.currentRoundNumber).toBe(2);
    expect(finalSession.phase).toBe(PHASES.QUESTION_ACTIVE);
  });
});
