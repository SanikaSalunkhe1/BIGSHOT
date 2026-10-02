import { describe, it, expect, beforeEach, beforeAll, afterAll } from 'vitest';
import { setupTestDatabase, teardownTestDatabase, clearDatabase } from '../testHelper.js';
import { seedSyntheticEventAndData } from '../fixtures/syntheticData.js';
import { GameplayService } from '../../src/services/gameplayService.js';
import { SessionService } from '../../src/services/sessionService.js';
import { HostControlService } from '../../src/services/hostControlService.js';
import { GameSession, RoundAttempt, Guess } from '../../src/models/index.js';
import { PHASES, GUESS_OUTCOMES, GAME_RULES } from '../../src/config/constants.js';

describe('Big Shot Target Validation & Guess Handling Feature Specification Tests', () => {
  let seed;
  let sessionId;
  let participantIds;
  let bigShotId;
  let wrongTargetId;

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
    wrongTargetId = participantIds[1];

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
  });

  async function startAndSubmitAnswersToEnterGuessPhase() {
    let session = await GameSession.findById(sessionId);
    await SessionService.startGame({
      sessionId,
      expectedVersion: session.stateVersion,
      actorId: 'HOST'
    });

    session = await GameSession.findById(sessionId);
    const attemptId = String(session.currentRoundAttemptId);

    // Submit answers: Big Shot correct 'B', seat 1 wrong 'A', others correct 'B'
    for (let i = 0; i < participantIds.length; i++) {
      const pId = participantIds[i];
      const optionId = pId === wrongTargetId ? 'A' : 'B';
      await GameplayService.submitAnswer({
        sessionId,
        roundAttemptId: attemptId,
        participantId: pId,
        optionId,
        commandId: `cmd-ans-r1-${i}`
      });
    }

    session = await GameSession.findById(sessionId);
    expect(session.phase).toBe(PHASES.BIG_SHOT_GUESS);
    return { session, attemptId };
  }

  it('Requirement 1: Validates that only the Big Shot (or host proxy) is allowed to submit a guess', async () => {
    const { session, attemptId } = await startAndSubmitAnswersToEnterGuessPhase();
    const nonBigShotId = participantIds[2];

    // Non-BigShot tries to submit guess -> forbidden error
    await expect(
      GameplayService.submitGuess({
        sessionId,
        roundAttemptId: attemptId,
        bigShotParticipantId: bigShotId,
        targetParticipantId: wrongTargetId,
        commandId: 'non-bs-guess',
        actorId: nonBigShotId
      })
    ).rejects.toThrow();

    // Big Shot submits guess -> succeeds
    const result = await GameplayService.submitGuess({
      sessionId,
      roundAttemptId: attemptId,
      bigShotParticipantId: bigShotId,
      targetParticipantId: wrongTargetId,
      commandId: 'bs-guess-valid',
      actorId: bigShotId
    });

    expect(result.settled).toBe(true);
  });

  it('Requirement 2 & 3: Rejects targeting self (Big Shot targeting Big Shot)', async () => {
    const { session, attemptId } = await startAndSubmitAnswersToEnterGuessPhase();

    // Big Shot targets self -> invalidTarget error
    await expect(
      GameplayService.submitGuess({
        sessionId,
        roundAttemptId: attemptId,
        bigShotParticipantId: bigShotId,
        targetParticipantId: bigShotId, // Self target!
        commandId: 'self-target-guess',
        actorId: bigShotId
      })
    ).rejects.toThrow();
  });

  it('Requirement 4 & 5: Rejects targeting zero-life or non-existent participants', async () => {
    const { session, attemptId } = await startAndSubmitAnswersToEnterGuessPhase();

    // 1. Target invalid/fake participant ID -> throws invalidTarget
    await expect(
      GameplayService.submitGuess({
        sessionId,
        roundAttemptId: attemptId,
        bigShotParticipantId: bigShotId,
        targetParticipantId: '60f1b2c3d4e5f67890123456',
        commandId: 'fake-target-guess',
        actorId: bigShotId
      })
    ).rejects.toThrow();

    // 2. Set seat 2 lives to 0 manually to test zero-life exclusion
    const zeroLifeSeatId = participantIds[2];
    await GameSession.updateOne(
      { _id: sessionId, 'seats.participantId': zeroLifeSeatId },
      { $set: { 'seats.$.currentLives': 0 } }
    );

    // Try targeting zeroLifeSeatId -> throws invalidTarget
    await expect(
      GameplayService.submitGuess({
        sessionId,
        roundAttemptId: attemptId,
        bigShotParticipantId: bigShotId,
        targetParticipantId: zeroLifeSeatId,
        commandId: 'zero-life-guess',
        actorId: bigShotId
      })
    ).rejects.toThrow();
  });

  it('Requirement 6, 7 & 10: Rejects guessing when phase is invalid or session is paused', async () => {
    let session = await GameSession.findById(sessionId);
    await SessionService.startGame({
      sessionId,
      expectedVersion: session.stateVersion,
      actorId: 'HOST'
    });

    session = await GameSession.findById(sessionId);
    const attemptId = String(session.currentRoundAttemptId);

    // 1. Try guessing during QUESTION_ACTIVE -> phaseConflict
    await expect(
      GameplayService.submitGuess({
        sessionId,
        roundAttemptId: attemptId,
        bigShotParticipantId: bigShotId,
        targetParticipantId: wrongTargetId,
        commandId: 'guess-wrong-phase',
        actorId: bigShotId
      })
    ).rejects.toThrow();

    // Submit answers to enter BIG_SHOT_GUESS
    for (let i = 0; i < participantIds.length; i++) {
      const pId = participantIds[i];
      const optionId = pId === wrongTargetId ? 'A' : 'B';
      await GameplayService.submitAnswer({
        sessionId,
        roundAttemptId: attemptId,
        participantId: pId,
        optionId,
        commandId: `cmd-ans-r1-${i}`
      });
    }

    session = await GameSession.findById(sessionId);

    // 2. Host pauses session
    await HostControlService.pauseSession({
      sessionId,
      expectedVersion: session.stateVersion,
      actorId: 'HOST',
      reason: 'Pause test'
    });

    // Try guessing while paused -> paused error
    await expect(
      GameplayService.submitGuess({
        sessionId,
        roundAttemptId: attemptId,
        bigShotParticipantId: bigShotId,
        targetParticipantId: wrongTargetId,
        commandId: 'guess-while-paused',
        actorId: bigShotId
      })
    ).rejects.toThrow();
  });

  it('Requirement 8 & 9: Enforces commandId idempotency and expectedVersion protection', async () => {
    const { session: guessSession, attemptId } = await startAndSubmitAnswersToEnterGuessPhase();
    const currentVer = guessSession.stateVersion;

    // 1. Stale expectedVersion -> throws staleState
    await expect(
      GameplayService.submitGuess({
        sessionId,
        roundAttemptId: attemptId,
        bigShotParticipantId: bigShotId,
        targetParticipantId: wrongTargetId,
        commandId: 'stale-ver-guess',
        expectedVersion: currentVer + 999,
        actorId: bigShotId
      })
    ).rejects.toThrow();

    // 2. Valid guess with commandId
    const res1 = await GameplayService.submitGuess({
      sessionId,
      roundAttemptId: attemptId,
      bigShotParticipantId: bigShotId,
      targetParticipantId: wrongTargetId,
      commandId: 'cmd-guess-idempotency-check',
      expectedVersion: currentVer,
      actorId: bigShotId
    });

    // Replay same commandId -> returns same cached receipt result
    const res2 = await GameplayService.submitGuess({
      sessionId,
      roundAttemptId: attemptId,
      bigShotParticipantId: bigShotId,
      targetParticipantId: wrongTargetId,
      commandId: 'cmd-guess-idempotency-check',
      actorId: bigShotId
    });

    expect(res2).toEqual(res1);
  });
});
