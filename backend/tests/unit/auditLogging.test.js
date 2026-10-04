import { describe, it, expect, beforeEach, beforeAll, afterAll } from 'vitest';
import request from 'supertest';
import { setupTestDatabase, teardownTestDatabase, clearDatabase, createTestApp } from '../testHelper.js';
import { seedSyntheticEventAndData } from '../fixtures/syntheticData.js';
import { GameplayService } from '../../src/services/gameplayService.js';
import { SessionService } from '../../src/services/sessionService.js';
import { HostControlService } from '../../src/services/hostControlService.js';
import { AuditService } from '../../src/services/auditService.js';
import { GameSession, RoundAttempt, Result, AuditEvent, AwardResolution } from '../../src/models/index.js';
import { PHASES, SCORING_VALIDITY, ERROR_CODES } from '../../src/config/constants.js';

describe('Audit Logging Feature Specification Tests', () => {
  let app;
  let seed;
  let sessionId;
  let participantIds;
  let bigShotId;
  let hostToken;
  let adminToken;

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
    participantIds = seed.participants.map(p => String(p._id));
    bigShotId = participantIds[0];

    // Login Host
    const hostRes = await request(app)
      .post('/api/v1/auth/login')
      .send({ email: 'host-technitude-test@technitude.org', password: 'Password123!' });
    hostToken = hostRes.body.data.token;

    // Login Admin
    const adminRes = await request(app)
      .post('/api/v1/auth/login')
      .send({ email: 'admin-technitude-test@technitude.org', password: 'Password123!' });
    adminToken = adminRes.body.data.token;

    const createResult = await SessionService.createSession({
      participantIds,
      bigShotParticipantId: bigShotId,
      questionSetVersionId: String(seed.questionSet._id),
      eventId: String(seed.event._id),
      actorId: String(seed.host._id)
    });

    sessionId = String(createResult.session._id);

    for (const pId of participantIds) {
      await SessionService.setPlayerReady({ sessionId, participantId: pId, ready: true });
    }
  });

  // ─── 1. Coverage of Required Security & Control Actions ─────────────────────

  describe('Required Security & Control Audit Event Recording', () => {
    it('records SESSION_CREATED audit event with authoritative actor and metadata', async () => {
      const logs = await AuditEvent.find({ sessionId, action: 'SESSION_CREATED' });
      expect(logs).toHaveLength(1);

      const log = logs[0];
      expect(String(log.eventId)).toBe(String(seed.event._id));
      expect(String(log.actorId)).toBe(String(seed.host._id));
      expect(log.action).toBe('SESSION_CREATED');
      expect(log.metadata.bigShotParticipantId).toBe(bigShotId);
      expect(log.metadata.participantCodes).toHaveLength(6);
    });

    it('records SEAT_CLAIM_ROTATED audit event when seat credentials are rotated', async () => {
      await SessionService.rotateSeatClaim({
        sessionId,
        participantId: participantIds[0],
        actorId: String(seed.host._id)
      });

      const log = await AuditEvent.findOne({ sessionId, action: 'SEAT_CLAIM_ROTATED' });
      expect(log).toBeDefined();
      expect(String(log.actorId)).toBe(String(seed.host._id));
      expect(log.metadata.participantId).toBe(participantIds[0]);
    });

    it('records GAME_STARTED audit event when session is started', async () => {
      const session = await GameSession.findById(sessionId);
      await SessionService.startGame({
        sessionId,
        expectedVersion: session.stateVersion,
        actorId: String(seed.host._id),
        commandId: 'cmd-audit-start'
      });

      const log = await AuditEvent.findOne({ sessionId, action: 'GAME_STARTED' });
      expect(log).toBeDefined();
      expect(log.commandId).toBe('cmd-audit-start');
      expect(String(log.actorId)).toBe(String(seed.host._id));
    });

    it('records SESSION_PAUSED and SESSION_RESUMED audit events with host reasons', async () => {
      let session = await GameSession.findById(sessionId);
      await SessionService.startGame({
        sessionId,
        expectedVersion: session.stateVersion,
        actorId: String(seed.host._id)
      });

      session = await GameSession.findById(sessionId);
      const pauseReason = 'Network issue in competition room';
      await HostControlService.pauseSession({
        sessionId,
        expectedVersion: session.stateVersion,
        reason: pauseReason,
        actorId: String(seed.host._id),
        commandId: 'cmd-audit-pause'
      });

      const pauseLog = await AuditEvent.findOne({ sessionId, action: 'SESSION_PAUSED' });
      expect(pauseLog).toBeDefined();
      expect(pauseLog.reason).toBe(pauseReason);
      expect(pauseLog.commandId).toBe('cmd-audit-pause');
      expect(String(pauseLog.actorId)).toBe(String(seed.host._id));

      session = await GameSession.findById(sessionId);
      const resumeReason = 'Network resolved, resuming round';
      await HostControlService.resumeSession({
        sessionId,
        expectedVersion: session.stateVersion,
        reason: resumeReason,
        actorId: String(seed.host._id),
        commandId: 'cmd-audit-resume'
      });

      const resumeLog = await AuditEvent.findOne({ sessionId, action: 'SESSION_RESUMED' });
      expect(resumeLog).toBeDefined();
      expect(resumeLog.reason).toBe(resumeReason);
      expect(resumeLog.commandId).toBe('cmd-audit-resume');
    });

    it('records PROXY_GUESS audit event when host proxies a guess for Big Shot with reason', async () => {
      let session = await GameSession.findById(sessionId);
      await SessionService.startGame({
        sessionId,
        expectedVersion: session.stateVersion,
        actorId: String(seed.host._id)
      });

      session = await GameSession.findById(sessionId);
      const attemptId = String(session.currentRoundAttemptId);
      const targetId = participantIds[1];

      // Submit answers so seat[1] is wrong
      for (let i = 0; i < participantIds.length; i++) {
        const pId = participantIds[i];
        await GameplayService.submitAnswer({
          sessionId,
          roundAttemptId: attemptId,
          participantId: pId,
          optionId: pId === targetId ? 'A' : 'B',
          commandId: `cmd-audit-ans-${i}`
        });
      }

      session = await GameSession.findById(sessionId);
      expect(session.phase).toBe(PHASES.BIG_SHOT_GUESS);

      const proxyReason = 'Big Shot device touch screen failed; verbal selection confirmed by host';
      await HostControlService.proxyGuess({
        sessionId,
        roundAttemptId: attemptId,
        targetParticipantId: targetId,
        reason: proxyReason,
        actorId: String(seed.host._id),
        commandId: 'cmd-audit-proxy'
      });

      const proxyLog = await AuditEvent.findOne({ sessionId, action: 'PROXY_GUESS' });
      expect(proxyLog).toBeDefined();
      expect(proxyLog.reason).toBe(proxyReason);
      expect(proxyLog.commandId).toBe('cmd-audit-proxy');
      expect(String(proxyLog.actorId)).toBe(String(seed.host._id));
      expect(proxyLog.metadata.targetParticipantId).toBe(targetId);
      expect(proxyLog.metadata.outcome).toBe('HIT');
    });

    it('records ROUND_VOIDED_AND_REPLAYED audit event when host voids a round', async () => {
      let session = await GameSession.findById(sessionId);
      await SessionService.startGame({
        sessionId,
        expectedVersion: session.stateVersion,
        actorId: String(seed.host._id)
      });

      session = await GameSession.findById(sessionId);
      const attemptId = String(session.currentRoundAttemptId);

      const voidReason = 'Question typo discovered during attempt';
      await HostControlService.voidCurrentRound({
        sessionId,
        expectedVersion: session.stateVersion,
        roundAttemptId: attemptId,
        reason: voidReason,
        actorId: String(seed.host._id),
        commandId: 'cmd-audit-void'
      });

      const voidLog = await AuditEvent.findOne({ sessionId, action: 'ROUND_VOIDED_AND_REPLAYED' });
      expect(voidLog).toBeDefined();
      expect(voidLog.reason).toBe(voidReason);
      expect(voidLog.commandId).toBe('cmd-audit-void');
      expect(String(voidLog.actorId)).toBe(String(seed.host._id));
      expect(voidLog.metadata.supersededAttemptId).toBe(attemptId);
    });

    it('records SESSION_CANCELLED audit event when host cancels session', async () => {
      let session = await GameSession.findById(sessionId);
      await SessionService.startGame({
        sessionId,
        expectedVersion: session.stateVersion,
        actorId: String(seed.host._id)
      });

      session = await GameSession.findById(sessionId);
      const cancelReason = 'Unrecoverable audio system failure at venue';
      await HostControlService.cancelSession({
        sessionId,
        expectedVersion: session.stateVersion,
        reason: cancelReason,
        actorId: String(seed.host._id),
        commandId: 'cmd-audit-cancel'
      });

      const cancelLog = await AuditEvent.findOne({ sessionId, action: 'SESSION_CANCELLED' });
      expect(cancelLog).toBeDefined();
      expect(cancelLog.reason).toBe(cancelReason);
      expect(cancelLog.commandId).toBe('cmd-audit-cancel');
      expect(String(cancelLog.actorId)).toBe(String(seed.host._id));
    });

    it('records SESSION_CANCELLED_FOR_RESTART audit event when host restarts session', async () => {
      let session = await GameSession.findById(sessionId);
      await SessionService.startGame({
        sessionId,
        expectedVersion: session.stateVersion,
        actorId: String(seed.host._id)
      });

      session = await GameSession.findById(sessionId);
      const restartReason = 'Early system crash during round 1';
      await HostControlService.restartSession({
        sessionId,
        expectedVersion: session.stateVersion,
        reason: restartReason,
        actorId: String(seed.host._id),
        commandId: 'cmd-audit-restart'
      });

      const restartLog = await AuditEvent.findOne({ sessionId, action: 'SESSION_CANCELLED_FOR_RESTART' });
      expect(restartLog).toBeDefined();
      expect(restartLog.reason).toBe(restartReason);
      expect(restartLog.commandId).toBe('cmd-audit-restart');
    });

    it('records AWARD_RESOLUTION_RECORDED audit event when admin posts an award decision', async () => {
      const decision = 'Co-champions split main trophy';
      const reason = 'Unresolvable exact tie under rule D08';

      const res = await request(app)
        .post('/api/v1/admin/award-resolutions')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          participantIds: [participantIds[0], participantIds[1]],
          decision,
          reason
        });

      expect(res.status).toBe(201);

      const log = await AuditEvent.findOne({ action: 'AWARD_RESOLUTION_RECORDED' });
      expect(log).toBeDefined();
      expect(log.reason).toBe(reason);
      expect(log.metadata.decision).toBe(decision);
      expect(log.metadata.participantIds).toHaveLength(2);
    });
  });

  // ─── 2. Transaction Rollback Protection ────────────────────────────────────

  describe('Transaction Rollback & Fail-Safe Auditing', () => {
    it('does NOT write audit event when a transactional operation fails / rolls back', async () => {
      let session = await GameSession.findById(sessionId);
      await SessionService.startGame({
        sessionId,
        expectedVersion: session.stateVersion,
        actorId: String(seed.host._id)
      });

      session = await GameSession.findById(sessionId);
      const countBefore = await AuditEvent.countDocuments({ sessionId });

      // Attempt invalid pause with stale state version (causes transaction rollback)
      await expect(
        HostControlService.pauseSession({
          sessionId,
          expectedVersion: session.stateVersion + 999, // Stale version!
          reason: 'This pause should roll back',
          actorId: String(seed.host._id),
          commandId: 'cmd-stale-pause-rollback'
        })
      ).rejects.toThrow();

      // Verify audit count is UNCHANGED (no orphan audit record survived transaction rollback)
      const countAfter = await AuditEvent.countDocuments({ sessionId });
      expect(countAfter).toBe(countBefore);

      const rollbackLog = await AuditEvent.findOne({ commandId: 'cmd-stale-pause-rollback' });
      expect(rollbackLog).toBeNull();
    });

    it('does NOT write audit event when voidCurrentRound rolls back on phase conflict', async () => {
      const countBefore = await AuditEvent.countDocuments({ sessionId });

      // Session is in WAITING phase (cannot void round in WAITING phase)
      await expect(
        HostControlService.voidCurrentRound({
          sessionId,
          roundAttemptId: '507f1f77bcf86cd799439011',
          reason: 'Void attempt on WAITING session',
          actorId: String(seed.host._id),
          commandId: 'cmd-failed-void'
        })
      ).rejects.toThrow();

      const countAfter = await AuditEvent.countDocuments({ sessionId });
      expect(countAfter).toBe(countBefore);
      const failedLog = await AuditEvent.findOne({ commandId: 'cmd-failed-void' });
      expect(failedLog).toBeNull();
    });
  });

  // ─── 3. Idempotency & Duplicate Prevention ─────────────────────────────────

  describe('Idempotency and Duplicate Replay Guards', () => {
    it('does NOT create duplicate audit logs when replaying an idempotent commandId', async () => {
      let session = await GameSession.findById(sessionId);
      await SessionService.startGame({
        sessionId,
        expectedVersion: session.stateVersion,
        actorId: String(seed.host._id)
      });

      session = await GameSession.findById(sessionId);
      const commandId = 'cmd-idempotent-audit-check';

      // First pause call
      await HostControlService.pauseSession({
        sessionId,
        expectedVersion: session.stateVersion,
        reason: 'Idempotency test pause',
        actorId: String(seed.host._id),
        commandId
      });

      const auditCount1 = await AuditEvent.countDocuments({ sessionId, action: 'SESSION_PAUSED' });
      expect(auditCount1).toBe(1);

      // Replay same commandId
      await HostControlService.pauseSession({
        sessionId,
        expectedVersion: session.stateVersion,
        reason: 'Idempotency test pause',
        actorId: String(seed.host._id),
        commandId
      });

      // Audit count MUST still be 1 (no duplicate audit records created on replay)
      const auditCount2 = await AuditEvent.countDocuments({ sessionId, action: 'SESSION_PAUSED' });
      expect(auditCount2).toBe(1);
    });
  });

  // ─── 4. Audit Explorer API Access & Querying ────────────────────────────────

  describe('Audit Log Retrieval API (/admin/audit)', () => {
    it('allows authorized host to fetch audit log history for an event', async () => {
      const res = await request(app)
        .get('/api/v1/admin/audit')
        .set('Authorization', `Bearer ${hostToken}`);

      expect(res.status).toBe(200);
      expect(res.body.data).toBeDefined();
      expect(Array.isArray(res.body.data)).toBe(true);
      expect(res.body.data.length).toBeGreaterThan(0);

      // Verify log entry structure
      const entry = res.body.data[0];
      expect(entry.eventId).toBeDefined();
      expect(entry.actorId).toBeDefined();
      expect(entry.action).toBeDefined();
      expect(entry.timestamp).toBeDefined();
    });

    it('allows filtering audit logs by sessionId', async () => {
      const res = await request(app)
        .get(`/api/v1/admin/audit?sessionId=${sessionId}`)
        .set('Authorization', `Bearer ${hostToken}`);

      expect(res.status).toBe(200);
      for (const log of res.body.data) {
        expect(String(log.sessionId)).toBe(sessionId);
      }
    });

    it('rejects audit log queries from unauthenticated users (401)', async () => {
      const res = await request(app).get('/api/v1/admin/audit');
      expect(res.status).toBe(401);
    });
  });
});
