import { describe, it, expect, beforeEach, beforeAll, afterAll } from 'vitest';
import { setupTestDatabase, teardownTestDatabase, clearDatabase } from '../testHelper.js';
import { seedSyntheticEventAndData } from '../fixtures/syntheticData.js';
import { GameplayService } from '../../src/services/gameplayService.js';
import { SessionService } from '../../src/services/sessionService.js';
import { HostControlService } from '../../src/services/hostControlService.js';
import { GameSession, RoundAttempt, Result, Participant } from '../../src/models/index.js';
import { PHASES, GAME_RULES, ERROR_CODES } from '../../src/config/constants.js';

/**
 * Completed Game Protection Tests
 *
 * Once a session reaches COMPLETED, no gameplay-changing command may modify it.
 * Read-only operations (final results, leaderboard) must still work.
 */
describe('Completed Game Protection', () => {
  let seed;
  let sessionId;
  let participantIds;
  let bigShotId;
  let completedSession;

  beforeAll(async () => {
    await setupTestDatabase();
  }, 120000);

  afterAll(async () => {
    await teardownTestDatabase();
  });

  /**
   * Plays a full 5-round game to reach COMPLETED state legitimately.
   * All answers are correct ('B'), so NO_WRONG_ELIGIBLE_TARGET skips guess phase.
   */
  async function playToCompletion() {
    let session = await GameSession.findById(sessionId);
    await SessionService.startGame({
      sessionId,
      expectedVersion: session.stateVersion,
      actorId: 'HOST'
    });

    for (let round = 1; round <= 4; round++) {
      session = await GameSession.findById(sessionId);
      const attemptId = String(session.currentRoundAttemptId);

      for (let i = 0; i < participantIds.length; i++) {
        await GameplayService.submitAnswer({
          sessionId,
          roundAttemptId: attemptId,
          participantId: participantIds[i],
          optionId: 'B',
          commandId: `cgp-ans-r${round}-${i}`
        });
      }

      session = await GameSession.findById(sessionId);
      expect(session.phase).toBe(PHASES.ROUND_RESULT);

      await GameplayService.advanceToNextRound({
        sessionId,
        expectedVersion: session.stateVersion,
        actorId: 'HOST',
        commandId: `cgp-next-r${round}`
      });
    }

    // Round 5
    session = await GameSession.findById(sessionId);
    expect(session.currentRoundNumber).toBe(5);
    const r5AttemptId = String(session.currentRoundAttemptId);

    for (let i = 0; i < participantIds.length; i++) {
      await GameplayService.submitAnswer({
        sessionId,
        roundAttemptId: r5AttemptId,
        participantId: participantIds[i],
        optionId: 'B',
        commandId: `cgp-ans-r5-${i}`
      });
    }

    completedSession = await GameSession.findById(sessionId);
    expect(completedSession.phase).toBe(PHASES.COMPLETED);
    return completedSession;
  }

  beforeEach(async () => {
    await clearDatabase();
    seed = await seedSyntheticEventAndData();
    participantIds = seed.participants.map(p => String(p._id));
    bigShotId = participantIds[0];

    const createResult = await SessionService.createSession({
      participantIds,
      bigShotParticipantId: bigShotId,
      questionSetVersionId: String(seed.questionSet._id),
      eventId: String(seed.event._id)
    });

    sessionId = String(createResult.session._id);

    for (const pId of participantIds) {
      await SessionService.setPlayerReady({ sessionId, participantId: pId, ready: true });
    }

    await playToCompletion();
  });

  // ─── Gameplay Command Blocking ──────────────────────────────────

  it('blocks late answer submission on a COMPLETED session with PHASE_CONFLICT', async () => {
    const lastAttempt = await RoundAttempt.findOne({ sessionId }).sort({ createdAt: -1 });

    try {
      await GameplayService.submitAnswer({
        sessionId,
        roundAttemptId: String(lastAttempt._id),
        participantId: participantIds[1],
        optionId: 'A',
        commandId: 'late-answer-on-completed'
      });
      expect.unreachable('Should have thrown');
    } catch (err) {
      expect(err.code).toBe(ERROR_CODES.PHASE_CONFLICT);
      expect(err.status).toBe(409);
    }
  });

  it('blocks late Big Shot guess on a COMPLETED session with PHASE_CONFLICT', async () => {
    const lastAttempt = await RoundAttempt.findOne({ sessionId }).sort({ createdAt: -1 });

    try {
      await GameplayService.submitGuess({
        sessionId,
        roundAttemptId: String(lastAttempt._id),
        bigShotParticipantId: bigShotId,
        targetParticipantId: participantIds[1],
        commandId: 'late-guess-on-completed',
        actorId: bigShotId
      });
      expect.unreachable('Should have thrown');
    } catch (err) {
      expect(err.code).toBe(ERROR_CODES.PHASE_CONFLICT);
      expect(err.status).toBe(409);
    }
  });

  it('blocks next-round transition on a COMPLETED session with PHASE_CONFLICT', async () => {
    try {
      await GameplayService.advanceToNextRound({
        sessionId,
        expectedVersion: completedSession.stateVersion,
        actorId: 'HOST',
        commandId: 'next-round-on-completed'
      });
      expect.unreachable('Should have thrown');
    } catch (err) {
      expect(err.code).toBe(ERROR_CODES.PHASE_CONFLICT);
      expect(err.status).toBe(409);
    }
  });

  it('blocks pause on a COMPLETED session with PHASE_CONFLICT', async () => {
    try {
      await HostControlService.pauseSession({
        sessionId,
        expectedVersion: completedSession.stateVersion,
        reason: 'Late pause attempt',
        actorId: 'HOST',
        commandId: 'pause-on-completed'
      });
      expect.unreachable('Should have thrown');
    } catch (err) {
      expect(err.code).toBe(ERROR_CODES.PHASE_CONFLICT);
      expect(err.status).toBe(409);
    }
  });

  it('blocks resume on a COMPLETED session with PHASE_CONFLICT', async () => {
    try {
      await HostControlService.resumeSession({
        sessionId,
        reason: 'Late resume attempt',
        actorId: 'HOST',
        commandId: 'resume-on-completed'
      });
      expect.unreachable('Should have thrown');
    } catch (err) {
      expect(err.code).toBe(ERROR_CODES.PHASE_CONFLICT);
      expect(err.status).toBe(409);
    }
  });

  it('blocks restart on a COMPLETED session with PHASE_CONFLICT', async () => {
    try {
      await HostControlService.restartSession({
        sessionId,
        expectedVersion: completedSession.stateVersion,
        reason: 'Late restart attempt',
        actorId: 'HOST',
        commandId: 'restart-on-completed'
      });
      expect.unreachable('Should have thrown');
    } catch (err) {
      expect(err.code).toBe(ERROR_CODES.PHASE_CONFLICT);
      expect(err.status).toBe(409);
    }
  });

  it('blocks cancel on a COMPLETED session with PHASE_CONFLICT', async () => {
    try {
      await HostControlService.cancelSession({
        sessionId,
        expectedVersion: completedSession.stateVersion,
        reason: 'Late cancel attempt',
        actorId: 'HOST',
        commandId: 'cancel-on-completed'
      });
      expect.unreachable('Should have thrown');
    } catch (err) {
      expect(err.code).toBe(ERROR_CODES.PHASE_CONFLICT);
      expect(err.status).toBe(409);
    }
  });

  it('blocks void round on a COMPLETED session with PHASE_CONFLICT', async () => {
    const lastAttempt = await RoundAttempt.findOne({ sessionId }).sort({ createdAt: -1 });

    try {
      await HostControlService.voidCurrentRound({
        sessionId,
        expectedVersion: completedSession.stateVersion,
        roundAttemptId: String(lastAttempt._id),
        reason: 'Late void attempt',
        actorId: 'HOST',
        commandId: 'void-on-completed'
      });
      expect.unreachable('Should have thrown');
    } catch (err) {
      expect(err.code).toBe(ERROR_CODES.PHASE_CONFLICT);
      expect(err.status).toBe(409);
    }
  });

  it('blocks setPlayerReady on a COMPLETED session with PHASE_CONFLICT', async () => {
    try {
      await SessionService.setPlayerReady({
        sessionId,
        participantId: participantIds[0],
        ready: true
      });
      expect.unreachable('Should have thrown');
    } catch (err) {
      expect(err.code).toBe(ERROR_CODES.PHASE_CONFLICT);
      expect(err.status).toBe(409);
    }
  });

  it('blocks startGame on a COMPLETED session with PHASE_CONFLICT', async () => {
    try {
      await SessionService.startGame({
        sessionId,
        expectedVersion: completedSession.stateVersion,
        actorId: 'HOST'
      });
      expect.unreachable('Should have thrown');
    } catch (err) {
      expect(err.code).toBe(ERROR_CODES.PHASE_CONFLICT);
      expect(err.status).toBe(409);
    }
  });

  // ─── Result Immutability ────────────────────────────────────────

  it('completed results remain unchanged after blocked gameplay commands', async () => {
    // Snapshot results before attempted modifications
    const resultsBefore = await Result.find({ sessionId }).lean();
    expect(resultsBefore.length).toBe(6);

    // Attempt multiple blocked commands
    const lastAttempt = await RoundAttempt.findOne({ sessionId }).sort({ createdAt: -1 });

    await expect(
      GameplayService.submitAnswer({
        sessionId,
        roundAttemptId: String(lastAttempt._id),
        participantId: participantIds[0],
        optionId: 'A',
        commandId: 'immutability-answer'
      })
    ).rejects.toThrow();

    await expect(
      HostControlService.restartSession({
        sessionId,
        reason: 'immutability test',
        actorId: 'HOST'
      })
    ).rejects.toThrow();

    await expect(
      HostControlService.cancelSession({
        sessionId,
        reason: 'immutability test',
        actorId: 'HOST'
      })
    ).rejects.toThrow();

    // Verify nothing changed
    const resultsAfter = await Result.find({ sessionId }).lean();
    expect(resultsAfter.length).toBe(6);

    for (const before of resultsBefore) {
      const after = resultsAfter.find(r => String(r._id) === String(before._id));
      expect(after).toBeDefined();
      expect(after.finalLives).toBe(before.finalLives);
      expect(after.correctCount).toBe(before.correctCount);
      expect(after.totalTimeMs).toBe(before.totalTimeMs);
      expect(after.valid).toBe(before.valid);
      expect(after.valid).toBe(true);
    }

    // Session phase unchanged
    const sessionAfter = await GameSession.findById(sessionId);
    expect(sessionAfter.phase).toBe(PHASES.COMPLETED);
    expect(sessionAfter.stateVersion).toBe(completedSession.stateVersion);
  });

  // ─── Read-Only Operations ──────────────────────────────────────

  it('final results can still be retrieved from a COMPLETED session', async () => {
    const results = await Result.find({ sessionId, valid: true }).lean();
    expect(results.length).toBe(6);

    for (const res of results) {
      expect(res.finalLives).toBeDefined();
      expect(res.correctCount).toBeDefined();
      expect(res.totalTimeMs).toBeDefined();
      expect(res.valid).toBe(true);
      expect(res.sessionId.toString()).toBe(sessionId);
    }
  });

  it('session snapshot is still readable after completion', async () => {
    const session = await GameSession.findById(sessionId);
    expect(session).toBeDefined();
    expect(session.phase).toBe(PHASES.COMPLETED);
    expect(session.endedAt).toBeDefined();
    expect(session.seats.length).toBe(GAME_RULES.TOTAL_PLAYERS);
  });

  // ─── Timeout/Expiry on COMPLETED ──────────────────────────────

  it('closeAnswerPhaseByTimeout is a no-op on a COMPLETED session', async () => {
    const lastAttempt = await RoundAttempt.findOne({ sessionId }).sort({ createdAt: -1 });

    const result = await GameplayService.closeAnswerPhaseByTimeout({
      sessionId,
      roundAttemptId: String(lastAttempt._id)
    });

    expect(result).toBeNull();

    // Verify session unchanged
    const session = await GameSession.findById(sessionId);
    expect(session.phase).toBe(PHASES.COMPLETED);
  });

  it('expireGuessPhase is a no-op on a COMPLETED session', async () => {
    const lastAttempt = await RoundAttempt.findOne({ sessionId }).sort({ createdAt: -1 });

    const result = await GameplayService.expireGuessPhase({
      sessionId,
      roundAttemptId: String(lastAttempt._id)
    });

    expect(result).toBeNull();

    // Verify session unchanged
    const session = await GameSession.findById(sessionId);
    expect(session.phase).toBe(PHASES.COMPLETED);
  });

  // ─── Duplicate Completion Prevention ──────────────────────────

  it('completeSessionInternal is idempotent on an already COMPLETED session', async () => {
    const session = await GameSession.findById(sessionId);
    const resultsBefore = await Result.find({ sessionId }).lean();

    // Attempt duplicate completion (simulates a race)
    await GameplayService.completeSessionInternal(session, null);

    // Results unchanged
    const resultsAfter = await Result.find({ sessionId }).lean();
    expect(resultsAfter.length).toBe(resultsBefore.length);
  });

  // ─── Admin Void Still Works ────────────────────────────────────

  it('admin voidCompletedResults still works on a COMPLETED session (intentional override)', async () => {
    const result = await HostControlService.voidCompletedResults({
      sessionId,
      reason: 'Admin discovered cheating',
      actorId: 'ADMIN'
    });

    expect(result.voided).toBe(true);

    // Results now invalid
    const voidedResults = await Result.find({ sessionId });
    for (const r of voidedResults) {
      expect(r.valid).toBe(false);
    }
  });
});
