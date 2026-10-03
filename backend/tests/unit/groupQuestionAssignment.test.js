import { describe, it, expect, beforeAll, afterAll, beforeEach } from 'vitest';
import request from 'supertest';
import crypto from 'crypto';
import { setupTestDatabase, teardownTestDatabase, clearDatabase, createTestApp } from '../testHelper.js';
import { seedSyntheticEventAndData } from '../fixtures/syntheticData.js';
import { Participant, QuestionVersion, GameSession, GroupQuestionHistory } from '../../src/models/index.js';
import { SessionService } from '../../src/services/sessionService.js';
import { GameplayService } from '../../src/services/gameplayService.js';
import { QuestionAssignmentService } from '../../src/services/questionAssignmentService.js';
import { PHASES } from '../../src/config/constants.js';

describe('6-Player Group Question Assignment Specification Tests', () => {
  let app;
  let seed;
  let hostToken;
  let eventId;

  // Group 1 & Group 2 participants
  let group1Participants = []; // P1..P6
  let group2Participants = []; // P7..P12
  let group1SessionId;
  let group2SessionId;
  let group1Tokens = [];
  let group2Tokens = [];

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
    eventId = String(seed.event._id);

    // Host login
    const hostRes = await request(app)
      .post('/api/v1/auth/login')
      .send({ email: 'host@technitude.org', password: 'Password123!' });
    hostToken = hostRes.body.data.token;

    // Create 6 more participants for Group 2 (P007 - P012)
    const extraParticipantsData = [
      { code: 'P007', name: 'Participant 7', displayName: 'Echo Strike' },
      { code: 'P008', name: 'Participant 8', displayName: 'Foxtrot Surge' },
      { code: 'P009', name: 'Participant 9', displayName: 'Golf Drive' },
      { code: 'P010', name: 'Participant 10', displayName: 'Hotel Sierra' },
      { code: 'P011', name: 'Participant 11', displayName: 'India Flux' },
      { code: 'P012', name: 'Participant 12', displayName: 'Juliet Ray' }
    ];

    const group2Docs = await Promise.all(
      extraParticipantsData.map(p =>
        Participant.create({
          eventId: seed.event._id,
          participantCode: p.code,
          name: p.name,
          displayName: p.displayName
        })
      )
    );

    group1Participants = seed.participants;
    group2Participants = group2Docs;

    // Create Session for Group 1
    const p1Ids = group1Participants.map(p => String(p._id));
    const g1Res = await request(app)
      .post('/api/v1/admin/sessions')
      .set('Authorization', `Bearer ${hostToken}`)
      .send({
        participantIds: p1Ids,
        bigShotParticipantId: p1Ids[0],
        questionSetVersionId: String(seed.questionSet._id),
        eventId
      });

    group1SessionId = g1Res.body.data.session._id;
    const g1Secrets = g1Res.body.data.seatSecrets;
    const g1RoomCode = g1Res.body.data.session.publicCode;

    group1Tokens = [];
    for (const s of g1Secrets) {
      const claimRes = await request(app)
        .post('/api/v1/join/claim')
        .send({ roomCode: g1RoomCode, participantCode: s.participantCode, claimSecret: s.claimSecret });
      group1Tokens.push({
        participantId: s.participantId,
        participantCode: s.participantCode,
        token: claimRes.body.data.token
      });
      await request(app)
        .post(`/api/v1/sessions/${group1SessionId}/ready`)
        .set('Authorization', `Bearer ${claimRes.body.data.token}`)
        .send({ ready: true });
    }

    // Create Session for Group 2
    const p2Ids = group2Participants.map(p => String(p._id));
    const g2Res = await request(app)
      .post('/api/v1/admin/sessions')
      .set('Authorization', `Bearer ${hostToken}`)
      .send({
        participantIds: p2Ids,
        bigShotParticipantId: p2Ids[0],
        questionSetVersionId: String(seed.questionSet._id),
        eventId
      });

    group2SessionId = g2Res.body.data.session._id;
    const g2Secrets = g2Res.body.data.seatSecrets;
    const g2RoomCode = g2Res.body.data.session.publicCode;

    group2Tokens = [];
    for (const s of g2Secrets) {
      const claimRes = await request(app)
        .post('/api/v1/join/claim')
        .send({ roomCode: g2RoomCode, participantCode: s.participantCode, claimSecret: s.claimSecret });
      group2Tokens.push({
        participantId: s.participantId,
        participantCode: s.participantCode,
        token: claimRes.body.data.token
      });
      await request(app)
        .post(`/api/v1/sessions/${group2SessionId}/ready`)
        .set('Authorization', `Bearer ${claimRes.body.data.token}`)
        .send({ ready: true });
    }
  });

  it('1. Six players in the same group receive the EXACT SAME question for a round', async () => {
    // Start Group 1 game
    const g1Session = await GameSession.findById(group1SessionId);
    await SessionService.startGame({
      sessionId: group1SessionId,
      expectedVersion: g1Session.stateVersion,
      commandId: crypto.randomUUID()
    });

    // Query question snapshot for each of the 6 players in Group 1
    const questionsReceived = [];
    for (const p of group1Tokens) {
      const res = await request(app)
        .get(`/api/v1/sessions/${group1SessionId}/snapshot`)
        .set('Authorization', `Bearer ${p.token}`);

      expect(res.status).toBe(200);
      expect(res.body.data.question).toBeDefined();
      questionsReceived.push(res.body.data.question.prompt);
    }

    expect(questionsReceived.length).toBe(6);
    // All 6 players received the identical question prompt
    const firstPrompt = questionsReceived[0];
    for (let i = 1; i < 6; i++) {
      expect(questionsReceived[i]).toBe(firstPrompt);
    }
  });

  it('2 & 3. Different groups receive independent questions and do not overwrite each other', async () => {
    // Start Group 1
    let g1 = await GameSession.findById(group1SessionId);
    await SessionService.startGame({
      sessionId: group1SessionId,
      expectedVersion: g1.stateVersion,
      commandId: crypto.randomUUID()
    });

    // Start Group 2
    let g2 = await GameSession.findById(group2SessionId);
    await SessionService.startGame({
      sessionId: group2SessionId,
      expectedVersion: g2.stateVersion,
      commandId: crypto.randomUUID()
    });

    // Group 1 question
    const g1Snap = await request(app)
      .get(`/api/v1/sessions/${group1SessionId}/snapshot`)
      .set('Authorization', `Bearer ${group1Tokens[0].token}`);

    // Group 2 question
    const g2Snap = await request(app)
      .get(`/api/v1/sessions/${group2SessionId}/snapshot`)
      .set('Authorization', `Bearer ${group2Tokens[0].token}`);

    expect(g1Snap.status).toBe(200);
    expect(g2Snap.status).toBe(200);

    const q1Prompt = g1Snap.body.data.question.prompt;
    const q2Prompt = g2Snap.body.data.question.prompt;

    // Both groups have a valid question assigned
    expect(q1Prompt).toBeDefined();
    expect(q2Prompt).toBeDefined();

    // Verify all 6 players in Group 2 receive Group 2's question
    for (const p of group2Tokens) {
      const pSnap = await request(app)
        .get(`/api/v1/sessions/${group2SessionId}/snapshot`)
        .set('Authorization', `Bearer ${p.token}`);
      expect(pSnap.body.data.question.prompt).toBe(q2Prompt);
    }
  });

  it('4, 5, 6, 7. In subsequent rounds, groups keep the same players and receive NEW non-repeating questions', async () => {
    let session = await GameSession.findById(group1SessionId);
    await SessionService.startGame({
      sessionId: group1SessionId,
      expectedVersion: session.stateVersion,
      commandId: crypto.randomUUID()
    });

    const round1Prompts = [];
    for (const p of group1Tokens) {
      const snap = await request(app)
        .get(`/api/v1/sessions/${group1SessionId}/snapshot`)
        .set('Authorization', `Bearer ${p.token}`);
      round1Prompts.push(snap.body.data.question.prompt);
    }
    expect(new Set(round1Prompts).size).toBe(1); // All 6 got identical prompt
    const r1Prompt = round1Prompts[0];

    // Submit answers for Round 1 to settle
    session = await GameSession.findById(group1SessionId);
    const r1AttemptId = String(session.currentRoundAttemptId);
    for (const p of group1Tokens) {
      await GameplayService.submitAnswer({
        sessionId: group1SessionId,
        roundAttemptId: r1AttemptId,
        participantId: p.participantId,
        optionId: 'B',
        commandId: crypto.randomUUID()
      });
    }

    // Advance to Round 2
    session = await GameSession.findById(group1SessionId);
    await GameplayService.advanceToNextRound({
      sessionId: group1SessionId,
      expectedVersion: session.stateVersion,
      commandId: crypto.randomUUID()
    });

    const round2Prompts = [];
    for (const p of group1Tokens) {
      const snap = await request(app)
        .get(`/api/v1/sessions/${group1SessionId}/snapshot`)
        .set('Authorization', `Bearer ${p.token}`);
      round2Prompts.push(snap.body.data.question.prompt);
    }
    expect(new Set(round2Prompts).size).toBe(1); // All 6 got identical prompt in Round 2
    const r2Prompt = round2Prompts[0];

    // Round 2 question must be DIFFERENT from Round 1 question (non-repetition)
    expect(r2Prompt).not.toBe(r1Prompt);
  });

  it('8 & 10. Question assignment is persisted in MongoDB and refreshing does not change it', async () => {
    let session = await GameSession.findById(group1SessionId);
    await SessionService.startGame({
      sessionId: group1SessionId,
      expectedVersion: session.stateVersion,
      commandId: crypto.randomUUID()
    });

    // 1st request
    const snap1 = await request(app)
      .get(`/api/v1/sessions/${group1SessionId}/snapshot`)
      .set('Authorization', `Bearer ${group1Tokens[0].token}`);

    // Refresh request 1
    const snap2 = await request(app)
      .get(`/api/v1/sessions/${group1SessionId}/snapshot`)
      .set('Authorization', `Bearer ${group1Tokens[0].token}`);

    // Refresh request 2 from player API
    const snap3 = await request(app)
      .get(`/api/v1/player/session`)
      .set('Authorization', `Bearer ${group1Tokens[0].token}`);

    expect(snap1.body.data.question.prompt).toBe(snap2.body.data.question.prompt);
    expect(snap1.body.data.question.prompt).toBe(snap3.body.data.question.prompt);

    // Verify stored directly in MongoDB GroupQuestionHistory
    const history = await GroupQuestionHistory.findOne({ groupId: String(group1SessionId) });
    expect(history).toBeDefined();
    expect(history.roundAssignments.length).toBeGreaterThanOrEqual(1);
    expect(history.roundAssignments[0].roundNumber).toBe(1);
  });

  it('9 & 11. Concurrent requests from all 6 players resolve to exactly ONE question assignment', async () => {
    let session = await GameSession.findById(group1SessionId);
    await SessionService.startGame({
      sessionId: group1SessionId,
      expectedVersion: session.stateVersion,
      commandId: crypto.randomUUID()
    });

    // Trigger 6 simultaneous requests
    const promises = group1Tokens.map(p =>
      request(app)
        .get(`/api/v1/sessions/${group1SessionId}/snapshot`)
        .set('Authorization', `Bearer ${p.token}`)
    );

    const results = await Promise.all(promises);
    const prompts = results.map(r => r.body.data.question.prompt);

    expect(new Set(prompts).size).toBe(1);
  });

  it('13. Question cycle resets and reshuffles after pool is exhausted for a group', async () => {
    const groupId = 'test-group-cycle';
    const allPublished = await QuestionVersion.find({ status: 'PUBLISHED' });
    const poolSize = allPublished.length;

    const assignedHistory = [];
    for (let r = 1; r <= poolSize; r++) {
      const q = await QuestionAssignmentService.assignQuestionForGroup({
        groupId,
        roundNumber: r
      });
      assignedHistory.push(q.questionId);
    }

    // All poolSize questions assigned in first cycle must be unique
    expect(new Set(assignedHistory).size).toBe(poolSize);

    // Round poolSize + 1 starts next cycle
    const nextCycleQ = await QuestionAssignmentService.assignQuestionForGroup({
      groupId,
      roundNumber: poolSize + 1
    });

    expect(nextCycleQ).toBeDefined();
    expect(nextCycleQ.questionId).toBeDefined();

    const history = await GroupQuestionHistory.findOne({ groupId });
    expect(history.cycleNumber).toBe(2);
  });
});
