import { describe, it, expect, beforeAll, afterAll, beforeEach } from 'vitest';
import crypto from 'crypto';
import { setupTestDatabase, teardownTestDatabase, clearDatabase } from '../testHelper.js';
import { seedSyntheticEventAndData } from '../fixtures/syntheticData.js';
import { HostControlService } from '../../src/services/hostControlService.js';
import { GameplayService } from '../../src/services/gameplayService.js';
import { SessionService } from '../../src/services/sessionService.js';
import { GameSession, AuditEvent, Outbox } from '../../src/models/index.js';
import { PHASES } from '../../src/config/constants.js';

describe('Pause / Resume Feature Specification Tests', () => {
  let seed;
  let sessionId;
  let participantIds;
  let bigShotId;

  beforeAll(async () => {
    await setupTestDatabase();
  }, 120000);

  afterAll(async () => {
    await teardownTestDatabase();
  });

  beforeEach(async () => {
    await clearDatabase();
    seed = await seedSyntheticEventAndData();
    participantIds = seed.participants.map(p => String(p._id));
    bigShotId = participantIds[0];

    // Create session
    const createResult = await SessionService.createSession({
      participantIds,
      bigShotParticipantId: bigShotId,
      questionSetVersionId: String(seed.questionSet._id),
      eventId: String(seed.event._id)
    });

    sessionId = String(createResult.session._id);

    // Set all ready
    for (const pId of participantIds) {
      await SessionService.setPlayerReady({ sessionId, participantId: pId, ready: true });
    }
  });

  it('Requirement 1 & 5: Allows pause only in valid game states and rejects invalid state pauses', async () => {
    let session = await GameSession.findById(sessionId);

    // 1. Cannot pause in WAITING phase
    expect(session.phase).toBe(PHASES.WAITING);
    await expect(
      HostControlService.pauseSession({
        sessionId,
        expectedVersion: session.stateVersion,
        reason: 'Pause test',
        commandId: crypto.randomUUID()
      })
    ).rejects.toThrow(/Cannot pause session in phase WAITING/);

    // Start game into QUESTION_ACTIVE
    await SessionService.startGame({
      sessionId,
      expectedVersion: session.stateVersion,
      commandId: crypto.randomUUID()
    });

    session = await GameSession.findById(sessionId);
    expect(session.phase).toBe(PHASES.QUESTION_ACTIVE);
    expect(session.paused).toBe(false);

    // 2. Pause succeeds in QUESTION_ACTIVE
    const pausedSession = await HostControlService.pauseSession({
      sessionId,
      expectedVersion: session.stateVersion,
      reason: 'Host break',
      commandId: crypto.randomUUID()
    });

    expect(pausedSession.paused).toBe(true);
    expect(pausedSession.pauseIntervals.length).toBe(1);
    expect(pausedSession.pauseIntervals[0].pausedAt).toBeInstanceOf(Date);
    expect(pausedSession.pauseIntervals[0].resumedAt).toBeNull();

    // 3. Pausing when ALREADY PAUSED fails
    await expect(
      HostControlService.pauseSession({
        sessionId,
        expectedVersion: pausedSession.stateVersion,
        reason: 'Duplicate pause',
        commandId: crypto.randomUUID()
      })
    ).rejects.toThrow(/already paused/);
  });

  it('Requirement 2 & 4: Resume correctly restores game, calculates remaining time, and extends deadline', async () => {
    // Start game
    let session = await GameSession.findById(sessionId);
    await SessionService.startGame({
      sessionId,
      expectedVersion: session.stateVersion,
      commandId: crypto.randomUUID()
    });

    session = await GameSession.findById(sessionId);
    const originalDeadline = session.deadlineAt;
    expect(originalDeadline).toBeDefined();

    // Pause session
    const pauseCmd = crypto.randomUUID();
    const pausedSession = await HostControlService.pauseSession({
      sessionId,
      expectedVersion: session.stateVersion,
      reason: 'Emergency pause',
      commandId: pauseCmd
    });

    // Wait simulated time (e.g. 500ms)
    await new Promise(resolve => setTimeout(resolve, 500));

    // Resume session
    const resumeCmd = crypto.randomUUID();
    const resumedSession = await HostControlService.resumeSession({
      sessionId,
      expectedVersion: pausedSession.stateVersion,
      reason: 'Resume play',
      commandId: resumeCmd
    });

    expect(resumedSession.paused).toBe(false);
    expect(resumedSession.deadlineAt).toBeDefined();

    // Verify deadline was extended past original deadline
    const newDeadlineMs = new Date(resumedSession.deadlineAt).getTime();
    const originalDeadlineMs = new Date(originalDeadline).getTime();
    expect(newDeadlineMs).toBeGreaterThan(originalDeadlineMs);

    // Verify last interval resumedAt is recorded
    const lastInterval = resumedSession.pauseIntervals[resumedSession.pauseIntervals.length - 1];
    expect(lastInterval.resumedAt).toBeInstanceOf(Date);

    // Resuming when NOT PAUSED fails
    await expect(
      HostControlService.resumeSession({
        sessionId,
        expectedVersion: resumedSession.stateVersion,
        reason: 'Extra resume',
        commandId: crypto.randomUUID()
      })
    ).rejects.toThrow(/not paused/);
  });

  it('Requirement 7 & 8: Rejects answers and guesses while paused, and protects deadline from expiring while paused', async () => {
    // Start game
    let session = await GameSession.findById(sessionId);
    await SessionService.startGame({
      sessionId,
      expectedVersion: session.stateVersion,
      commandId: crypto.randomUUID()
    });

    session = await GameSession.findById(sessionId);
    const roundAttemptId = String(session.currentRoundAttemptId);

    // Pause session
    const pausedSession = await HostControlService.pauseSession({
      sessionId,
      expectedVersion: session.stateVersion,
      reason: 'Pause check',
      commandId: crypto.randomUUID()
    });

    // 1. Submit answer while paused -> Rejected with AppError.paused
    await expect(
      GameplayService.submitAnswer({
        sessionId,
        roundAttemptId,
        participantId: participantIds[0],
        optionId: 'B',
        commandId: crypto.randomUUID()
      })
    ).rejects.toThrow(/Session is paused/);

    // 2. Set deadline into the past on paused session
    session = await GameSession.findById(sessionId);
    session.deadlineAt = new Date(Date.now() - 5000);
    await session.save();

    // 3. Attempting timeout closure on paused session returns null (ignores paused session)
    const timeoutResult = await GameplayService.closeAnswerPhaseByTimeout({
      sessionId,
      roundAttemptId
    });
    expect(timeoutResult).toBeNull();

    // Session remains in QUESTION_ACTIVE and paused
    session = await GameSession.findById(sessionId);
    expect(session.phase).toBe(PHASES.QUESTION_ACTIVE);
    expect(session.paused).toBe(true);
  });

  it('Requirement 6, 7 & 9: Preserves stateVersion/expectedVersion, supports commandId idempotency, and logs Audit/Outbox', async () => {
    let session = await GameSession.findById(sessionId);
    await SessionService.startGame({
      sessionId,
      expectedVersion: session.stateVersion,
      commandId: crypto.randomUUID()
    });

    session = await GameSession.findById(sessionId);
    const commandId = crypto.randomUUID();

    // 1. Stale stateVersion rejected
    await expect(
      HostControlService.pauseSession({
        sessionId,
        expectedVersion: session.stateVersion - 1,
        reason: 'Stale pause',
        commandId: crypto.randomUUID()
      })
    ).rejects.toThrow(/version mismatch/);

    // 2. Valid Pause with commandId
    const paused1 = await HostControlService.pauseSession({
      sessionId,
      expectedVersion: session.stateVersion,
      reason: 'Idempotent pause test',
      commandId
    });

    // 3. Replaying exact same commandId returns cached receipt
    const paused2 = await HostControlService.pauseSession({
      sessionId,
      expectedVersion: session.stateVersion,
      reason: 'Idempotent pause test',
      commandId
    });

    expect(String(paused2._id || paused2.id)).toBe(String(paused1._id || paused1.id));

    // 4. Verify AuditEvent and Outbox creation
    const auditLogs = await AuditEvent.find({ sessionId, action: 'SESSION_PAUSED' });
    expect(auditLogs.length).toBe(1);
    expect(auditLogs[0].reason).toBe('Idempotent pause test');
    expect(auditLogs[0].beforeVersion).toBe(session.stateVersion);
    expect(auditLogs[0].afterVersion).toBe(paused1.stateVersion);

    const outboxEvents = await Outbox.find({ aggregateId: sessionId, eventType: 'SESSION_PAUSED' });
    expect(outboxEvents.length).toBe(1);
    expect(outboxEvents[0].payload.reason).toBe('Idempotent pause test');
  });
});
