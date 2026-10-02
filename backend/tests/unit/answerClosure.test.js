import { describe, it, expect, beforeAll, afterAll, beforeEach } from 'vitest';
import crypto from 'crypto';
import { setupTestDatabase, teardownTestDatabase, clearDatabase } from '../testHelper.js';
import { seedSyntheticEventAndData } from '../fixtures/syntheticData.js';
import { GameplayService } from '../../src/services/gameplayService.js';
import { SessionService } from '../../src/services/sessionService.js';
import { HostControlService } from '../../src/services/hostControlService.js';
import { GameSession, RoundAttempt, Response, CommandReceipt } from '../../src/models/index.js';
import { PHASES, GAME_RULES, ROUND_ATTEMPT_STATUS } from '../../src/config/constants.js';
import { projectPlayerSnapshot } from '../../src/serializers/projectionSerializer.js';

describe('Answer Closure Feature Specification Tests', () => {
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

    // Create and start session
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

    // Start game
    await SessionService.startGame({
      sessionId,
      expectedVersion: 7,
      commandId: crypto.randomUUID()
    });
  });

  it('Requirement 1: Closes the answer phase automatically when all 6 seats submit', async () => {
    let session = await GameSession.findById(sessionId);
    const roundAttemptId = String(session.currentRoundAttemptId);

    expect(session.phase).toBe(PHASES.QUESTION_ACTIVE);
    expect(session.submittedCount).toBe(0);

    // Submit 5 answers
    for (let i = 0; i < 5; i++) {
      const result = await GameplayService.submitAnswer({
        sessionId,
        roundAttemptId,
        participantId: participantIds[i],
        optionId: 'B',
        commandId: crypto.randomUUID()
      });
      expect(result.saved).toBe(true);
    }

    session = await GameSession.findById(sessionId);
    expect(session.phase).toBe(PHASES.QUESTION_ACTIVE);
    expect(session.submittedCount).toBe(5);

    // 6th answer triggers closure
    const finalResult = await GameplayService.submitAnswer({
      sessionId,
      roundAttemptId,
      participantId: participantIds[5],
      optionId: 'B',
      commandId: crypto.randomUUID()
    });
    expect(finalResult.saved).toBe(true);

    session = await GameSession.findById(sessionId);
    expect(session.submittedCount).toBe(6);
    expect(session.phase).not.toBe(PHASES.QUESTION_ACTIVE);

    const attempt = await RoundAttempt.findById(roundAttemptId);
    expect(attempt.status).toBe(ROUND_ATTEMPT_STATUS.SETTLED);
    expect(attempt.closedAt).toBeInstanceOf(Date);
  });

  it('Requirement 2 & 3: Closes answer phase when server deadline expires and creates timeout responses for missing seats', async () => {
    let session = await GameSession.findById(sessionId);
    const roundAttemptId = String(session.currentRoundAttemptId);

    // Submit answers for only 4 players
    for (let i = 0; i < 4; i++) {
      await GameplayService.submitAnswer({
        sessionId,
        roundAttemptId,
        participantId: participantIds[i],
        optionId: 'A',
        commandId: crypto.randomUUID()
      });
    }

    // Force deadline to past
    session.deadlineAt = new Date(Date.now() - 1000);
    await session.save();

    // Trigger deadline timeout closure
    const updatedSession = await GameplayService.closeAnswerPhaseByTimeout({
      sessionId,
      roundAttemptId
    });

    expect(updatedSession).not.toBeNull();
    expect(updatedSession.phase).not.toBe(PHASES.QUESTION_ACTIVE);
    expect(updatedSession.submittedCount).toBe(6);

    // Verify 6 responses exist in database
    const allResponses = await Response.find({ sessionId, roundAttemptId });
    expect(allResponses.length).toBe(6);

    // Verify 2 missing seats have timeout responses
    const timeoutResponses = allResponses.filter(r => r.timedOut);
    expect(timeoutResponses.length).toBe(2);
    for (const tr of timeoutResponses) {
      expect(tr.selectedOptionId).toBeNull();
      expect(tr.isCorrect).toBe(false);
      expect(tr.responseTimeMs).toBe(session.ruleSnapshot.answerDurationMs);
    }
  });

  it('Requirement 4: Validates session, round, seat, phase, pause status, and deadline server-side', async () => {
    let session = await GameSession.findById(sessionId);
    const roundAttemptId = String(session.currentRoundAttemptId);

    // 1. Invalid seat
    const fakeId = new crypto.randomUUID();
    await expect(
      GameplayService.submitAnswer({
        sessionId,
        roundAttemptId,
        participantId: fakeId,
        optionId: 'A',
        commandId: crypto.randomUUID()
      })
    ).rejects.toThrow(/not assigned to this session/);

    // 2. Mismatched round attempt ID
    await expect(
      GameplayService.submitAnswer({
        sessionId,
        roundAttemptId: String(seed.event._id),
        participantId: participantIds[0],
        optionId: 'A',
        commandId: crypto.randomUUID()
      })
    ).rejects.toThrow(/superseded or closed/);

    // 3. Paused session
    await HostControlService.pauseSession({
      sessionId,
      expectedVersion: session.stateVersion,
      reason: 'Testing pause validation',
      actorId: 'HOST',
      commandId: crypto.randomUUID()
    });

    await expect(
      GameplayService.submitAnswer({
        sessionId,
        roundAttemptId,
        participantId: participantIds[0],
        optionId: 'A',
        commandId: crypto.randomUUID()
      })
    ).rejects.toThrow(/Session is paused/);

    // Resume session
    session = await GameSession.findById(sessionId);
    await HostControlService.resumeSession({
      sessionId,
      expectedVersion: session.stateVersion,
      reason: 'Resume test',
      actorId: 'HOST',
      commandId: crypto.randomUUID()
    });

    // 4. Expired deadline (equal or past)
    session = await GameSession.findById(sessionId);
    session.deadlineAt = new Date(Date.now() - 10);
    await session.save();

    await expect(
      GameplayService.submitAnswer({
        sessionId,
        roundAttemptId,
        participantId: participantIds[0],
        optionId: 'A',
        commandId: crypto.randomUUID()
      })
    ).rejects.toThrow(/deadline expired/);
  });

  it('Requirement 5 & 7: Prevents duplicate answers, enforces idempotency, and blocks late 7th answer after closure', async () => {
    let session = await GameSession.findById(sessionId);
    const roundAttemptId = String(session.currentRoundAttemptId);
    const commandId = crypto.randomUUID();

    // Submit answer for player 0
    const res1 = await GameplayService.submitAnswer({
      sessionId,
      roundAttemptId,
      participantId: participantIds[0],
      optionId: 'B',
      commandId
    });
    expect(res1.saved).toBe(true);

    // Duplicate submission with same commandId -> Returns identical receipt
    const res2 = await GameplayService.submitAnswer({
      sessionId,
      roundAttemptId,
      participantId: participantIds[0],
      optionId: 'B',
      commandId
    });
    expect(res2.commandId).toBe(commandId);

    // Duplicate submission with same commandId but changed payload -> Throws idempotencyMismatch
    await expect(
      GameplayService.submitAnswer({
        sessionId,
        roundAttemptId,
        participantId: participantIds[0],
        optionId: 'C',
        commandId
      })
    ).rejects.toThrow(/different request payload/);

    // Attempting to submit another answer with a NEW commandId for same player -> Throws answerAlreadySaved
    await expect(
      GameplayService.submitAnswer({
        sessionId,
        roundAttemptId,
        participantId: participantIds[0],
        optionId: 'C',
        commandId: crypto.randomUUID()
      })
    ).rejects.toThrow(/already been submitted/);

    // Submit remaining 5 answers to close round
    for (let i = 1; i < 6; i++) {
      await GameplayService.submitAnswer({
        sessionId,
        roundAttemptId,
        participantId: participantIds[i],
        optionId: 'B',
        commandId: crypto.randomUUID()
      });
    }

    session = await GameSession.findById(sessionId);
    expect(session.phase).not.toBe(PHASES.QUESTION_ACTIVE);

    // Attempting answer after closure throws phaseConflict
    await expect(
      GameplayService.submitAnswer({
        sessionId,
        roundAttemptId,
        participantId: participantIds[0],
        optionId: 'B',
        commandId: crypto.randomUUID()
      })
    ).rejects.toThrow(/Cannot submit answer in phase/);
  });

  it('Requirement 9: Answer secrecy - Correct option ID is hidden during QUESTION_ACTIVE phase', async () => {
    const session = await GameSession.findById(sessionId);
    const attempt = await RoundAttempt.findById(session.currentRoundAttemptId);

    const snapshot = projectPlayerSnapshot({
      session,
      currentRoundAttempt: attempt,
      participantId: participantIds[0]
    });

    expect(snapshot.question).toBeDefined();
    expect(snapshot.question.prompt).toBeDefined();
    expect(snapshot.question.options.length).toBe(4);

    // Answer secrecy: correctOptionId and explanation MUST be undefined before settlement
    expect(snapshot.question.correctOptionId).toBeUndefined();
    expect(snapshot.question.explanation).toBeUndefined();
  });
});
