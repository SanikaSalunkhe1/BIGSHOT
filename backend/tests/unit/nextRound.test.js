import { describe, it, expect, beforeAll, afterAll, beforeEach } from 'vitest';
import crypto from 'crypto';
import { setupTestDatabase, teardownTestDatabase, clearDatabase } from '../testHelper.js';
import { seedSyntheticEventAndData } from '../fixtures/syntheticData.js';
import { GameplayService } from '../../src/services/gameplayService.js';
import { SessionService } from '../../src/services/sessionService.js';
import { HostControlService } from '../../src/services/hostControlService.js';
import { GameSession, RoundAttempt, AuditEvent, Outbox } from '../../src/models/index.js';
import { PHASES, GAME_RULES, ROUND_ATTEMPT_STATUS } from '../../src/config/constants.js';

describe('Next Round Feature Specification Tests', () => {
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

  it('Requirement 1, 2, 4, 5, 6, 7: Advances to next round correctly from ROUND_RESULT, creates RoundAttempt, and resets round state', async () => {
    // Start game into Round 1
    let session = await GameSession.findById(sessionId);
    await SessionService.startGame({
      sessionId,
      expectedVersion: session.stateVersion,
      commandId: crypto.randomUUID()
    });

    session = await GameSession.findById(sessionId);
    expect(session.currentRoundNumber).toBe(1);
    const round1AttemptId = String(session.currentRoundAttemptId);

    // Cannot advance while phase is QUESTION_ACTIVE
    await expect(
      GameplayService.advanceToNextRound({
        sessionId,
        expectedVersion: session.stateVersion,
        commandId: crypto.randomUUID()
      })
    ).rejects.toThrow(/Cannot advance to next round from phase QUESTION_ACTIVE/);

    // Submit all 6 answers (all correct so it auto-settles to ROUND_RESULT)
    for (const pId of participantIds) {
      await GameplayService.submitAnswer({
        sessionId,
        roundAttemptId: round1AttemptId,
        participantId: pId,
        optionId: 'B',
        commandId: crypto.randomUUID()
      });
    }

    session = await GameSession.findById(sessionId);
    expect(session.phase).toBe(PHASES.ROUND_RESULT);
    const versionBeforeNext = session.stateVersion;

    // Advance to Round 2
    const nextResult = await GameplayService.advanceToNextRound({
      sessionId,
      expectedVersion: versionBeforeNext,
      commandId: crypto.randomUUID()
    });

    session = await GameSession.findById(sessionId);
    expect(session.phase).toBe(PHASES.QUESTION_ACTIVE);
    expect(session.currentRoundNumber).toBe(2);
    expect(session.submittedCount).toBe(0);
    expect(session.stateVersion).toBe(versionBeforeNext + 1);

    // Verify next RoundAttempt
    const round2AttemptId = String(session.currentRoundAttemptId);
    expect(round2AttemptId).not.toBe(round1AttemptId);

    const round2Attempt = await RoundAttempt.findById(round2AttemptId);
    expect(round2Attempt.logicalRoundNumber).toBe(2);
    expect(round2Attempt.attemptNumber).toBe(1);
    expect(round2Attempt.status).toBe(ROUND_ATTEMPT_STATUS.ACTIVE);

    // Verify question snapshot for Round 2 matches second primary question
    const expectedQuestion2 = session.questionSnapshot.primaryQuestions[1];
    expect(round2Attempt.questionSnapshot.questionVersionId).toBe(expectedQuestion2.questionVersionId);
    expect(round2Attempt.questionSnapshot.prompt).toBe(expectedQuestion2.prompt);

    // Verify deadline
    expect(session.deadlineAt).toBeDefined();
    expect(new Date(session.deadlineAt).getTime()).toBeGreaterThan(Date.now());
  });

  it('Requirement 3: Enforces maximum 5 rounds and prevents advancing beyond round 5', async () => {
    // Start game
    let session = await GameSession.findById(sessionId);
    await SessionService.startGame({
      sessionId,
      expectedVersion: session.stateVersion,
      commandId: crypto.randomUUID()
    });

    // Simulate advancing through all 5 rounds
    for (let roundNum = 1; roundNum <= 5; roundNum++) {
      session = await GameSession.findById(sessionId);
      const attemptId = String(session.currentRoundAttemptId);

      // Submit 6 answers (all correct -> NO_WRONG_ELIGIBLE_TARGET auto-settles to ROUND_RESULT or COMPLETED)
      for (const pId of participantIds) {
        await GameplayService.submitAnswer({
          sessionId,
          roundAttemptId: attemptId,
          participantId: pId,
          optionId: 'B',
          commandId: crypto.randomUUID()
        });
      }

      session = await GameSession.findById(sessionId);

      if (roundNum < 5) {
        expect(session.phase).toBe(PHASES.ROUND_RESULT);
        await GameplayService.advanceToNextRound({
          sessionId,
          expectedVersion: session.stateVersion,
          commandId: crypto.randomUUID()
        });
      } else {
        // Round 5 settlement auto-completes session
        expect(session.phase).toBe(PHASES.COMPLETED);
      }
    }

    // Attempting to advance a COMPLETED session throws phaseConflict
    session = await GameSession.findById(sessionId);
    await expect(
      GameplayService.advanceToNextRound({
        sessionId,
        expectedVersion: session.stateVersion,
        commandId: crypto.randomUUID()
      })
    ).rejects.toThrow(/Cannot advance to next round from phase COMPLETED/);
  });

  it('Requirement 8 & 9: Preserves stateVersion, expectedVersion, and commandId idempotency', async () => {
    let session = await GameSession.findById(sessionId);
    await SessionService.startGame({
      sessionId,
      expectedVersion: session.stateVersion,
      commandId: crypto.randomUUID()
    });

    session = await GameSession.findById(sessionId);
    const attemptId = String(session.currentRoundAttemptId);

    for (const pId of participantIds) {
      await GameplayService.submitAnswer({
        sessionId,
        roundAttemptId: attemptId,
        participantId: pId,
        optionId: 'B',
        commandId: crypto.randomUUID()
      });
    }

    session = await GameSession.findById(sessionId);
    expect(session.phase).toBe(PHASES.ROUND_RESULT);
    const validVersion = session.stateVersion;
    const commandId = crypto.randomUUID();

    // 1. Stale expectedVersion throws AppError.staleState
    await expect(
      GameplayService.advanceToNextRound({
        sessionId,
        expectedVersion: validVersion - 1,
        commandId: crypto.randomUUID()
      })
    ).rejects.toThrow(/version mismatch/);

    // 2. Valid next round command
    const res1 = await GameplayService.advanceToNextRound({
      sessionId,
      expectedVersion: validVersion,
      commandId
    });

    // 3. Replayed exact commandId returns cached result
    const res2 = await GameplayService.advanceToNextRound({
      sessionId,
      expectedVersion: validVersion,
      commandId
    });

    expect(String(res2.session._id || res2.session.id)).toBe(String(res1.session._id || res1.session.id));
    expect(String(res2.attempt._id || res2.attempt.id)).toBe(String(res1.attempt._id || res1.attempt.id));

    // 4. Verify Audit and Outbox entries
    const auditLogs = await AuditEvent.find({ sessionId, action: 'NEXT_ROUND_OPENED' });
    expect(auditLogs.length).toBe(1);
    expect(auditLogs[0].metadata.roundNumber).toBe(2);

    const outboxEvents = await Outbox.find({ aggregateId: sessionId, eventType: 'ROUND_STARTED' });
    expect(outboxEvents.length).toBe(1); // Only advanceToNextRound emits ROUND_STARTED; startGame emits GAME_STARTED
    expect(outboxEvents[0].payload.roundNumber).toBe(2);
  });
});
