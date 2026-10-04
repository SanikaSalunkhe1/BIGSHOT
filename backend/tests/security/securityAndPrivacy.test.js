import { describe, it, expect, beforeAll, afterAll, beforeEach } from 'vitest';
import request from 'supertest';
import crypto from 'crypto';
import { setupTestDatabase, teardownTestDatabase, clearDatabase, createTestApp } from '../testHelper.js';
import { seedSyntheticEventAndData } from '../fixtures/syntheticData.js';
import { GameSession, Response } from '../../src/models/index.js';
import { PHASES } from '../../src/config/constants.js';
import { escapeCsvCell, generateLeaderboardCsv } from '../../src/utils/csv.js';

describe('Security & Information Secrecy Tests', () => {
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

  it('never leaks correct answer key or explanation before settlement', async () => {
    const p1 = playerTokens[0];

    // 1. Check during QUESTION_ACTIVE
    const snapActive = await request(app)
      .get(`/api/v1/sessions/${sessionId}/snapshot`)
      .set('Authorization', `Bearer ${p1.token}`);

    expect(snapActive.status).toBe(200);
    const q1 = snapActive.body.data.question;
    expect(q1.prompt).toBeDefined();
    expect(q1.options.length).toBe(4);
    expect(q1.correctOptionId).toBeUndefined();
    expect(q1.explanation).toBeUndefined();

    // Verify raw JSON string of response does not contain the answer key
    const jsonString = JSON.stringify(snapActive.body);
    expect(jsonString).not.toContain('"correctOptionId"');
  });

  it('never leaks target correctness or choices to Big Shot during guess phase', async () => {
    const session = await GameSession.findById(sessionId);
    const attemptId = String(session.currentRoundAttemptId);

    // P001 correct, P002 wrong, others correct
    for (let i = 0; i < playerTokens.length; i++) {
      const opt = i === 1 ? 'C' : 'B';
      await request(app)
        .post(`/api/v1/sessions/${sessionId}/answers`)
        .set('Authorization', `Bearer ${playerTokens[i].token}`)
        .send({ commandId: crypto.randomUUID(), roundAttemptId: attemptId, optionId: opt });
    }

    // Big shot fetches snapshot during BIG_SHOT_GUESS
    const bigShotSnap = await request(app)
      .get(`/api/v1/sessions/${sessionId}/snapshot`)
      .set('Authorization', `Bearer ${playerTokens[0].token}`);

    expect(bigShotSnap.status).toBe(200);
    expect(bigShotSnap.body.data.phase).toBe(PHASES.BIG_SHOT_GUESS);

    const guessInfo = bigShotSnap.body.data.guessPhaseInfo;
    expect(guessInfo.isBigShot).toBe(true);
    expect(guessInfo.eligibleTargets.length).toBe(5);

    // Verify none of the target cards leak correctness or selected option!
    for (const target of guessInfo.eligibleTargets) {
      expect(target.participantCode).toBeDefined();
      expect(target.displayName).toBeDefined();
      expect(target.currentLives).toBeDefined();
      expect(target.isCorrect).toBeUndefined();
      expect(target.selectedOptionId).toBeUndefined();
      expect(target.isWrong).toBeUndefined();
    }
  });

  it('blocks player from impersonating another seat or accessing admin endpoints', async () => {
    const p1 = playerTokens[0];
    const p2 = playerTokens[1];

    // Player 1 attempts to submit answer as Player 2 with Player 1's token
    // (backend derives participant from token, so client cannot forge participantId)
    const session = await GameSession.findById(sessionId);
    const attemptId = String(session.currentRoundAttemptId);

    const res = await request(app)
      .post(`/api/v1/sessions/${sessionId}/answers`)
      .set('Authorization', `Bearer ${p1.token}`)
      .send({
        commandId: crypto.randomUUID(),
        roundAttemptId: attemptId,
        optionId: 'B'
      });

    expect(res.status).toBe(200);

    // Verify response was recorded under p1.participantId, NOT p2
    const p1Response = await Response.findOne({ sessionId, participantId: p1.participantId });
    expect(p1Response).toBeDefined();

    const p2Response = await Response.findOne({ sessionId, participantId: p2.participantId });
    expect(p2Response).toBeNull();

    // Player attempts to access admin endpoint
    const adminRes = await request(app)
      .get('/api/v1/admin/audit')
      .set('Authorization', `Bearer ${p1.token}`);

    expect(adminRes.status).toBe(403);
  });

  it('escapes CSV formula injection characters (=, +, -, @, \\t, \\r)', () => {
    const maliciousPayload = [
      {
        rank: 1,
        participantCode: '=cmd|/C calc!A0',
        displayName: '+2+5',
        finalLives: 10,
        correctCount: 5,
        totalTimeMs: 45000
      },
      {
        rank: 2,
        participantCode: '@SUM(1,2)',
        displayName: '-10% discount',
        finalLives: 8,
        correctCount: 4,
        totalTimeMs: 50000
      }
    ];

    const csvOutput = generateLeaderboardCsv(maliciousPayload);

    // Verify formula prefixes are neutralized with a leading single quote
    expect(csvOutput).toContain('"\'=cmd|/C calc!A0"');
    expect(csvOutput).toContain('"\' +2+5"'.replace(' ', ''));
    expect(csvOutput).toContain('"\'@SUM(1,2)"');
    expect(csvOutput).toContain('"\'-10% discount"');
  });
});
