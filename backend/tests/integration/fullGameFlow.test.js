import { describe, it, expect, beforeAll, afterAll, beforeEach } from 'vitest';
import request from 'supertest';
import crypto from 'crypto';
import { setupTestDatabase, teardownTestDatabase, clearDatabase, createTestApp } from '../testHelper.js';
import { seedSyntheticEventAndData } from '../fixtures/syntheticData.js';
import { GameSession, Result, Participant } from '../../src/models/index.js';
import { PHASES, GAME_RULES, GUESS_OUTCOMES } from '../../src/config/constants.js';

describe('Full 6-Player 5-Round Game Integration Flow', () => {
  let app;
  let seed;
  let hostToken;
  let adminToken;
  let playerTokens = []; // { participantId, token, roomCode, isBigShot }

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
    const hostLoginRes = await request(app)
      .post('/api/v1/auth/login')
      .send({ email: 'host-technitude-test@technitude.org', password: 'Password123!' });
    expect(hostLoginRes.status).toBe(200);
    hostToken = hostLoginRes.body.data.token;

    // Login Admin
    const adminLoginRes = await request(app)
      .post('/api/v1/auth/login')
      .send({ email: 'admin-technitude-test@technitude.org', password: 'Password123!' });
    expect(adminLoginRes.status).toBe(200);
    adminToken = adminLoginRes.body.data.token;
  });

  it('runs a complete 6-player 5-round game from setup to atomic leaderboard settlement', async () => {
    // 1. Create Session with P001 as Big Shot
    const participantIds = seed.participants.map(p => String(p._id));
    const bigShotId = participantIds[0]; // P001 is Big Shot

    const createRes = await request(app)
      .post('/api/v1/admin/sessions')
      .set('Authorization', `Bearer ${hostToken}`)
      .send({
        participantIds,
        bigShotParticipantId: bigShotId,
        questionSetVersionId: String(seed.questionSet._id),
        eventId: String(seed.event._id)
      });

    expect(createRes.status).toBe(201);
    const sessionId = createRes.body.data.session._id;
    const roomCode = createRes.body.data.session.publicCode;
    const seatSecrets = createRes.body.data.seatSecrets;

    expect(seatSecrets.length).toBe(6);

    // 2. All 6 Players Claim Their Seats
    playerTokens = [];
    for (const secretInfo of seatSecrets) {
      const claimRes = await request(app)
        .post('/api/v1/join/claim')
        .send({
          roomCode,
          participantCode: secretInfo.participantCode,
          claimSecret: secretInfo.claimSecret
        });

      expect(claimRes.status).toBe(200);
      playerTokens.push({
        participantId: secretInfo.participantId,
        token: claimRes.body.data.token,
        participantCode: secretInfo.participantCode,
        isBigShot: secretInfo.isBigShot
      });
    }

    // 3. Players set ready
    for (const p of playerTokens) {
      const readyRes = await request(app)
        .post(`/api/v1/sessions/${sessionId}/ready`)
        .set('Authorization', `Bearer ${p.token}`)
        .send({ ready: true });
      expect(readyRes.status).toBe(200);
    }

    // 4. Host Starts Game into Round 1
    const startRes = await request(app)
      .post(`/api/v1/admin/sessions/${sessionId}/start`)
      .set('Authorization', `Bearer ${hostToken}`)
      .send({
        commandId: crypto.randomUUID(),
        expectedVersion: 7 // 1 + 6 ready increments
      });

    expect(startRes.status).toBe(200);
    expect(startRes.body.data.session.phase).toBe(PHASES.QUESTION_ACTIVE);
    expect(startRes.body.data.session.currentRoundNumber).toBe(1);

    // Verify Invariant: Total lives = 30
    let session = await GameSession.findById(sessionId);
    let totalLives = session.seats.reduce((sum, s) => sum + s.currentLives, 0);
    expect(totalLives).toBe(30);

    // ============================================
    // ROUND 1: Answer question 1 (Correct key: 'B')
    // P001 (Big Shot): B (Correct)
    // P002: B (Correct)
    // P003: C (Incorrect) -> Target
    // P004: B (Correct)
    // P005: B (Correct)
    // P006: B (Correct)
    // Big Shot guesses P003 -> HIT! (Big Shot P001 +1, P003 -1)
    // ============================================
    let attemptId = String(session.currentRoundAttemptId);

    // Check player snapshot secrecy: correctOptionId must NOT be visible!
    const snapP1 = await request(app)
      .get(`/api/v1/sessions/${sessionId}/snapshot`)
      .set('Authorization', `Bearer ${playerTokens[0].token}`);
    expect(snapP1.status).toBe(200);
    expect(snapP1.body.data.question.correctOptionId).toBeUndefined();

    // Submit answers
    const round1Answers = [
      { pIdx: 0, opt: 'B' },
      { pIdx: 1, opt: 'B' },
      { pIdx: 2, opt: 'C' },
      { pIdx: 3, opt: 'B' },
      { pIdx: 4, opt: 'B' },
      { pIdx: 5, opt: 'B' }
    ];

    for (const ans of round1Answers) {
      const p = playerTokens[ans.pIdx];
      const ansRes = await request(app)
        .post(`/api/v1/sessions/${sessionId}/answers`)
        .set('Authorization', `Bearer ${p.token}`)
        .send({
          commandId: crypto.randomUUID(),
          roundAttemptId: attemptId,
          optionId: ans.opt
        });
      expect(ansRes.status).toBe(200);
      expect(ansRes.body.data.saved).toBe(true);
    }

    // After 6 answers submitted, phase automatically advances to BIG_SHOT_GUESS
    session = await GameSession.findById(sessionId);
    expect(session.phase).toBe(PHASES.BIG_SHOT_GUESS);

    // Big Shot guesses P003
    const p3 = playerTokens[2];
    const guess1Res = await request(app)
      .post(`/api/v1/sessions/${sessionId}/guesses`)
      .set('Authorization', `Bearer ${playerTokens[0].token}`)
      .send({
        commandId: crypto.randomUUID(),
        roundAttemptId: attemptId,
        targetParticipantId: p3.participantId
      });

    expect(guess1Res.status).toBe(200);
    expect(guess1Res.body.data.outcome).toBe(GUESS_OUTCOMES.HIT);

    // Verify Round 1 settlement lives: P001 = 6, P003 = 4, others = 5, sum = 30
    session = await GameSession.findById(sessionId);
    expect(session.phase).toBe(PHASES.ROUND_RESULT);
    expect(session.seats.find(s => String(s.participantId) === playerTokens[0].participantId).currentLives).toBe(6);
    expect(session.seats.find(s => String(s.participantId) === p3.participantId).currentLives).toBe(4);
    totalLives = session.seats.reduce((sum, s) => sum + s.currentLives, 0);
    expect(totalLives).toBe(30);

    // ============================================
    // ROUND 2: Host advances to next round
    // Correct key: 'B'
    // P001: B, P002: B, P003: B, P004: B, P005: B, P006: B (ALL CORRECT!)
    // Expected: Auto-settle NO_WRONG_ELIGIBLE_TARGET (0 life transfer)
    // ============================================
    const next2Res = await request(app)
      .post(`/api/v1/admin/sessions/${sessionId}/next`)
      .set('Authorization', `Bearer ${hostToken}`)
      .send({
        commandId: crypto.randomUUID(),
        expectedVersion: session.stateVersion
      });
    expect(next2Res.status).toBe(200);

    session = await GameSession.findById(sessionId);
    expect(session.currentRoundNumber).toBe(2);
    expect(session.phase).toBe(PHASES.QUESTION_ACTIVE);
    attemptId = String(session.currentRoundAttemptId);

    // Submit all correct
    for (const p of playerTokens) {
      await request(app)
        .post(`/api/v1/sessions/${sessionId}/answers`)
        .set('Authorization', `Bearer ${p.token}`)
        .send({
          commandId: crypto.randomUUID(),
          roundAttemptId: attemptId,
          optionId: 'B'
        });
    }

    // Auto settles to ROUND_RESULT with NO_WRONG_ELIGIBLE_TARGET
    session = await GameSession.findById(sessionId);
    expect(session.phase).toBe(PHASES.ROUND_RESULT);
    totalLives = session.seats.reduce((sum, s) => sum + s.currentLives, 0);
    expect(totalLives).toBe(30);

    // ============================================
    // ROUND 3: Missed Guess
    // P001: B, P002: C (Wrong), P003: B, P004: B, P005: B, P006: B
    // Big Shot guesses P004 (who was correct) -> MISS! (0 delta)
    // ============================================
    await request(app)
      .post(`/api/v1/admin/sessions/${sessionId}/next`)
      .set('Authorization', `Bearer ${hostToken}`)
      .send({ commandId: crypto.randomUUID(), expectedVersion: session.stateVersion });

    session = await GameSession.findById(sessionId);
    attemptId = String(session.currentRoundAttemptId);

    for (let i = 0; i < playerTokens.length; i++) {
      const opt = i === 1 ? 'C' : 'B';
      await request(app)
        .post(`/api/v1/sessions/${sessionId}/answers`)
        .set('Authorization', `Bearer ${playerTokens[i].token}`)
        .send({ commandId: crypto.randomUUID(), roundAttemptId: attemptId, optionId: opt });
    }

    session = await GameSession.findById(sessionId);
    expect(session.phase).toBe(PHASES.BIG_SHOT_GUESS);

    // Big shot guesses P004 (who answered correctly)
    const guess3Res = await request(app)
      .post(`/api/v1/sessions/${sessionId}/guesses`)
      .set('Authorization', `Bearer ${playerTokens[0].token}`)
      .send({
        commandId: crypto.randomUUID(),
        roundAttemptId: attemptId,
        targetParticipantId: playerTokens[3].participantId
      });

    expect(guess3Res.status).toBe(200);
    expect(guess3Res.body.data.outcome).toBe(GUESS_OUTCOMES.MISS);

    session = await GameSession.findById(sessionId);
    expect(session.phase).toBe(PHASES.ROUND_RESULT);
    totalLives = session.seats.reduce((sum, s) => sum + s.currentLives, 0);
    expect(totalLives).toBe(30);

    // ============================================
    // ROUND 4: Hit on P002
    // P001: B, P002: C (Wrong), P003: B, P004: B, P005: B, P006: B
    // Big Shot guesses P002 -> HIT! (P001: 7, P002: 4)
    // ============================================
    await request(app)
      .post(`/api/v1/admin/sessions/${sessionId}/next`)
      .set('Authorization', `Bearer ${hostToken}`)
      .send({ commandId: crypto.randomUUID(), expectedVersion: session.stateVersion });

    session = await GameSession.findById(sessionId);
    attemptId = String(session.currentRoundAttemptId);

    for (let i = 0; i < playerTokens.length; i++) {
      const opt = i === 1 ? 'C' : 'B';
      await request(app)
        .post(`/api/v1/sessions/${sessionId}/answers`)
        .set('Authorization', `Bearer ${playerTokens[i].token}`)
        .send({ commandId: crypto.randomUUID(), roundAttemptId: attemptId, optionId: opt });
    }

    session = await GameSession.findById(sessionId);
    await request(app)
      .post(`/api/v1/sessions/${sessionId}/guesses`)
      .set('Authorization', `Bearer ${playerTokens[0].token}`)
      .send({
        commandId: crypto.randomUUID(),
        roundAttemptId: attemptId,
        targetParticipantId: playerTokens[1].participantId
      });

    session = await GameSession.findById(sessionId);
    expect(session.phase).toBe(PHASES.ROUND_RESULT);
    expect(session.seats.find(s => String(s.participantId) === playerTokens[0].participantId).currentLives).toBe(7);
    expect(session.seats.find(s => String(s.participantId) === playerTokens[1].participantId).currentLives).toBe(4);
    totalLives = session.seats.reduce((sum, s) => sum + s.currentLives, 0);
    expect(totalLives).toBe(30);

    // ============================================
    // ROUND 5: Final Round (Completes session)
    // P001: B, P002: B, P003: C (Wrong), P004: B, P005: B, P006: B
    // Big shot guesses P003 -> HIT! (P001: 8, P003: 3)
    // Game automatically completes and generates exactly 6 Result records
    // ============================================
    await request(app)
      .post(`/api/v1/admin/sessions/${sessionId}/next`)
      .set('Authorization', `Bearer ${hostToken}`)
      .send({ commandId: crypto.randomUUID(), expectedVersion: session.stateVersion });

    session = await GameSession.findById(sessionId);
    expect(session.currentRoundNumber).toBe(5);
    attemptId = String(session.currentRoundAttemptId);

    for (let i = 0; i < playerTokens.length; i++) {
      const opt = i === 2 ? 'C' : 'B';
      await request(app)
        .post(`/api/v1/sessions/${sessionId}/answers`)
        .set('Authorization', `Bearer ${playerTokens[i].token}`)
        .send({ commandId: crypto.randomUUID(), roundAttemptId: attemptId, optionId: opt });
    }

    session = await GameSession.findById(sessionId);
    expect(session.phase).toBe(PHASES.BIG_SHOT_GUESS);

    const finalGuessRes = await request(app)
      .post(`/api/v1/sessions/${sessionId}/guesses`)
      .set('Authorization', `Bearer ${playerTokens[0].token}`)
      .send({
        commandId: crypto.randomUUID(),
        roundAttemptId: attemptId,
        targetParticipantId: playerTokens[2].participantId
      });

    expect(finalGuessRes.status).toBe(200);

    // 5. Verify Session is COMPLETED
    session = await GameSession.findById(sessionId);
    expect(session.phase).toBe(PHASES.COMPLETED);
    expect(session.endedAt).toBeDefined();

    // Verify 6 Result records exist in DB
    const results = await Result.find({ sessionId });
    expect(results.length).toBe(6);

    // Verify final lives invariant: sum = 30
    const finalLivesSum = results.reduce((sum, r) => sum + r.finalLives, 0);
    expect(finalLivesSum).toBe(30);

    // Verify participant scored status locked
    const participants = await Participant.find({ _id: { $in: participantIds } });
    for (const p of participants) {
      expect(p.activeSessionId).toBeNull();
      expect(String(p.completedScoredSessionId)).toBe(String(sessionId));
    }

    // 6. Verify Public Leaderboard Rankings
    const leaderboardRes = await request(app)
      .get(`/api/v1/public/events/${seed.event.slug}/leaderboard`);

    expect(leaderboardRes.status).toBe(200);
    const rows = leaderboardRes.body.data.rows;
    expect(rows.length).toBe(6);

    // P001 has 8 lives -> Rank 1
    expect(rows[0].participantCode).toBe('TECHNITUDE-TEST-P001');
    expect(rows[0].finalLives).toBe(8);
    expect(rows[0].rank).toBe(1);

    // Check CSV export
    const csvRes = await request(app)
      .get('/api/v1/admin/leaderboard.csv')
      .set('Authorization', `Bearer ${hostToken}`);

    expect(csvRes.status).toBe(200);
    expect(csvRes.headers['content-type']).toContain('text/csv');
    expect(csvRes.text).toContain('TECHNITUDE-TEST-P001');
    expect(csvRes.text).toContain('"Rank","Participant Code"');
  });
});
