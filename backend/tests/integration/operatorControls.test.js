import { describe, it, expect, beforeAll, afterAll, beforeEach } from 'vitest';
import request from 'supertest';
import crypto from 'crypto';
import { setupTestDatabase, teardownTestDatabase, clearDatabase, createTestApp } from '../testHelper.js';
import { seedSyntheticEventAndData } from '../fixtures/syntheticData.js';
import { GameSession, RoundAttempt, Result, AuditEvent, Participant } from '../../src/models/index.js';
import { PHASES, ROUND_ATTEMPT_STATUS, SCORING_VALIDITY, GUESS_OUTCOMES } from '../../src/config/constants.js';

describe('Host & Operator Controls Integration Tests', () => {
  let app;
  let seed;
  let hostToken;
  let adminToken;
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

    // Login Host & Admin
    const hostRes = await request(app)
      .post('/api/v1/auth/login')
      .send({ email: 'host-technitude-test@technitude.org', password: 'Password123!' });
    hostToken = hostRes.body.data.token;

    const adminRes = await request(app)
      .post('/api/v1/auth/login')
      .send({ email: 'admin-technitude-test@technitude.org', password: 'Password123!' });
    adminToken = adminRes.body.data.token;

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

    // Join all 6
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

  it('pauses and resumes an active game session properly', async () => {
    let session = await GameSession.findById(sessionId);
    expect(session.phase).toBe(PHASES.QUESTION_ACTIVE);
    expect(session.paused).toBe(false);

    // Host pauses
    const pauseRes = await request(app)
      .post(`/api/v1/admin/sessions/${sessionId}/pause`)
      .set('Authorization', `Bearer ${hostToken}`)
      .send({
        commandId: crypto.randomUUID(),
        expectedVersion: session.stateVersion,
        reason: 'Network interruption at venue'
      });

    expect(pauseRes.status).toBe(200);
    session = await GameSession.findById(sessionId);
    expect(session.paused).toBe(true);

    // Verify answer submission is rejected while paused
    const ansRes = await request(app)
      .post(`/api/v1/sessions/${sessionId}/answers`)
      .set('Authorization', `Bearer ${playerTokens[0].token}`)
      .send({
        commandId: crypto.randomUUID(),
        roundAttemptId: String(session.currentRoundAttemptId),
        optionId: 'B'
      });

    expect(ansRes.status).toBe(409);
    expect(ansRes.body.error.code).toBe('PAUSED');

    // Host resumes
    const resumeRes = await request(app)
      .post(`/api/v1/admin/sessions/${sessionId}/resume`)
      .set('Authorization', `Bearer ${hostToken}`)
      .send({
        commandId: crypto.randomUUID(),
        expectedVersion: session.stateVersion,
        reason: 'Network restored'
      });

    expect(resumeRes.status).toBe(200);
    session = await GameSession.findById(sessionId);
    expect(session.paused).toBe(false);

    // Verify answer submission succeeds now
    const ans2Res = await request(app)
      .post(`/api/v1/sessions/${sessionId}/answers`)
      .set('Authorization', `Bearer ${playerTokens[0].token}`)
      .send({
        commandId: crypto.randomUUID(),
        roundAttemptId: String(session.currentRoundAttemptId),
        optionId: 'B'
      });

    expect(ans2Res.status).toBe(200);
    expect(ans2Res.body.data.saved).toBe(true);
  });

  it('allows host to execute an audited proxy guess', async () => {
    let session = await GameSession.findById(sessionId);
    const attemptId = String(session.currentRoundAttemptId);

    // Submit answers: P001 correct, P002 wrong
    for (let i = 0; i < playerTokens.length; i++) {
      const opt = i === 1 ? 'C' : 'B';
      await request(app)
        .post(`/api/v1/sessions/${sessionId}/answers`)
        .set('Authorization', `Bearer ${playerTokens[i].token}`)
        .send({ commandId: crypto.randomUUID(), roundAttemptId: attemptId, optionId: opt });
    }

    session = await GameSession.findById(sessionId);
    expect(session.phase).toBe(PHASES.BIG_SHOT_GUESS);

    // Host submits proxy guess on behalf of Big Shot
    const proxyRes = await request(app)
      .post(`/api/v1/admin/sessions/${sessionId}/proxy-guess`)
      .set('Authorization', `Bearer ${hostToken}`)
      .send({
        commandId: crypto.randomUUID(),
        roundAttemptId: attemptId,
        targetParticipantId: playerTokens[1].participantId,
        reason: 'Big Shot device touch screen failed; verbal selection confirmed'
      });

    expect(proxyRes.status).toBe(200);
    expect(proxyRes.body.data.outcome).toBe(GUESS_OUTCOMES.HIT);

    session = await GameSession.findById(sessionId);
    expect(session.phase).toBe(PHASES.ROUND_RESULT);
  });

  it('voids current round and replays with reserve question', async () => {
    let session = await GameSession.findById(sessionId);
    const attemptId = String(session.currentRoundAttemptId);

    // Host voids current round 1
    const voidRes = await request(app)
      .post(`/api/v1/admin/sessions/${sessionId}/void-round`)
      .set('Authorization', `Bearer ${hostToken}`)
      .send({
        commandId: crypto.randomUUID(),
        expectedVersion: session.stateVersion,
        roundAttemptId: attemptId,
        reason: 'Projector display glitch during question reading'
      });

    expect(voidRes.status).toBe(200);

    // Verify old attempt superseded
    const oldAttempt = await RoundAttempt.findById(attemptId);
    expect(oldAttempt.status).toBe(ROUND_ATTEMPT_STATUS.SUPERSEDED);
    expect(oldAttempt.voidReason).toBe('Projector display glitch during question reading');

    // Verify session has new active attempt with attemptNumber 2
    session = await GameSession.findById(sessionId);
    expect(session.phase).toBe(PHASES.QUESTION_ACTIVE);
    expect(String(session.currentRoundAttemptId)).not.toBe(attemptId);

    const newAttempt = await RoundAttempt.findById(session.currentRoundAttemptId);
    expect(newAttempt.logicalRoundNumber).toBe(1);
    expect(newAttempt.attemptNumber).toBe(2);
    expect(newAttempt.status).toBe(ROUND_ATTEMPT_STATUS.ACTIVE);
  });

  it('allows administrator to void completed session results and restore standings', async () => {
    // Complete 5 rounds quickly
    for (let r = 1; r <= 5; r++) {
      let session = await GameSession.findById(sessionId);
      let attemptId = String(session.currentRoundAttemptId);

      for (let i = 0; i < playerTokens.length; i++) {
        await request(app)
          .post(`/api/v1/sessions/${sessionId}/answers`)
          .set('Authorization', `Bearer ${playerTokens[i].token}`)
          .send({ commandId: crypto.randomUUID(), roundAttemptId: attemptId, optionId: 'B' });
      }

      session = await GameSession.findById(sessionId);
      if (session.phase === PHASES.ROUND_RESULT && r < 5) {
        await request(app)
          .post(`/api/v1/admin/sessions/${sessionId}/next`)
          .set('Authorization', `Bearer ${hostToken}`)
          .send({ commandId: crypto.randomUUID(), expectedVersion: session.stateVersion });
      }
    }

    let session = await GameSession.findById(sessionId);
    expect(session.phase).toBe(PHASES.COMPLETED);

    let results = await Result.find({ sessionId, valid: true });
    expect(results.length).toBe(6);

    // Admin voids completed results
    const voidResultsRes = await request(app)
      .post(`/api/v1/admin/sessions/${sessionId}/void-results`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        reason: 'Organizer ruling: unfair external assistance discovered'
      });

    expect(voidResultsRes.status).toBe(200);

    // Verify results invalidated
    const activeResults = await Result.find({ sessionId, valid: true });
    expect(activeResults.length).toBe(0);

    // Verify participants can be scheduled again
    const participants = await Participant.find({ _id: { $in: seed.participants.map(p => p._id) } });
    for (const p of participants) {
      expect(p.completedScoredSessionId).toBeNull();
    }
  });
});
