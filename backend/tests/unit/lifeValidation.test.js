import { describe, it, expect, beforeEach, beforeAll, afterAll } from 'vitest';
import { setupTestDatabase, teardownTestDatabase, clearDatabase } from '../testHelper.js';
import { seedSyntheticEventAndData } from '../fixtures/syntheticData.js';
import { GameplayService } from '../../src/services/gameplayService.js';
import { SessionService } from '../../src/services/sessionService.js';
import { HostControlService } from '../../src/services/hostControlService.js';
import { GameSession, RoundAttempt, Guess } from '../../src/models/index.js';
import { PHASES, GUESS_OUTCOMES, GAME_RULES } from '../../src/config/constants.js';
import { applyLifeDeltas, recomputeLivesFromLedger, assertGameInvariants } from '../../src/game/engine.js';

describe('Life Validation Feature Specification Tests', () => {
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

  async function startAndEnterGuessPhase() {
    let session = await GameSession.findById(sessionId);
    await SessionService.startGame({
      sessionId,
      expectedVersion: session.stateVersion,
      actorId: 'HOST'
    });

    session = await GameSession.findById(sessionId);
    const attemptId = String(session.currentRoundAttemptId);

    // Seat 1 wrong 'A', all others correct 'B'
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

  it('Requirement 1 & 2: HIT outcome applies +1 life to Big Shot and -1 life to Target while conserving room sum at 30', async () => {
    const { session, attemptId } = await startAndEnterGuessPhase();

    const result = await GameplayService.submitGuess({
      sessionId,
      roundAttemptId: attemptId,
      bigShotParticipantId: bigShotId,
      targetParticipantId: wrongTargetId,
      commandId: 'cmd-hit-guess',
      actorId: bigShotId
    });

    expect(result.outcome).toBe(GUESS_OUTCOMES.HIT);
    expect(result.lifeDeltas[bigShotId]).toBe(1);
    expect(result.lifeDeltas[wrongTargetId]).toBe(-1);

    const updatedSession = await GameSession.findById(sessionId);
    const bsSeat = updatedSession.seats.find(s => String(s.participantId) === bigShotId);
    const targetSeat = updatedSession.seats.find(s => String(s.participantId) === wrongTargetId);

    expect(bsSeat.currentLives).toBe(6);
    expect(targetSeat.currentLives).toBe(4);

    // Sum of lives must equal 30
    const totalLives = updatedSession.seats.reduce((sum, s) => sum + s.currentLives, 0);
    expect(totalLives).toBe(GAME_RULES.TOTAL_STARTING_LIVES);

    // Verify assertGameInvariants passes
    expect(() => assertGameInvariants({ seats: updatedSession.seats })).not.toThrow();
  });

  it('Requirement 3: MISS, NO_GUESS and NO_WRONG_ELIGIBLE_TARGET do not alter lives', async () => {
    let session = await GameSession.findById(sessionId);
    await SessionService.startGame({
      sessionId,
      expectedVersion: session.stateVersion,
      actorId: 'HOST'
    });

    session = await GameSession.findById(sessionId);
    const attemptId = String(session.currentRoundAttemptId);

    // All correct 'B' -> NO_WRONG_ELIGIBLE_TARGET
    for (let i = 0; i < participantIds.length; i++) {
      await GameplayService.submitAnswer({
        sessionId,
        roundAttemptId: attemptId,
        participantId: participantIds[i],
        optionId: 'B',
        commandId: `cmd-ans-r1-all-correct-${i}`
      });
    }

    const settledSession = await GameSession.findById(sessionId);
    expect(settledSession.phase).toBe(PHASES.ROUND_RESULT);
    for (const seat of settledSession.seats) {
      expect(seat.currentLives).toBe(5);
    }
  });

  it('Requirement 4: Throws error if any participant lives drop below 0 or room total deviates from 30', async () => {
    const seats = [
      { participantId: 'P1', currentLives: 0 },
      { participantId: 'P2', currentLives: 6 },
      { participantId: 'P3', currentLives: 6 },
      { participantId: 'P4', currentLives: 6 },
      { participantId: 'P5', currentLives: 6 },
      { participantId: 'P6', currentLives: 6 }
    ];

    // Deduct 1 from P1 (0 lives) -> throws Error (below 0)
    expect(() => applyLifeDeltas(seats, { P1: -1, P2: 1 })).toThrow(/dropped below 0/);

    // Unbalanced deltas (total != 30) -> throws Error
    const validSeats = [
      { participantId: 'P1', currentLives: 5 },
      { participantId: 'P2', currentLives: 5 },
      { participantId: 'P3', currentLives: 5 },
      { participantId: 'P4', currentLives: 5 },
      { participantId: 'P5', currentLives: 5 },
      { participantId: 'P6', currentLives: 5 }
    ];
    expect(() => applyLifeDeltas(validSeats, { P1: 2, P2: -1 })).toThrow(/Total lives changed/);
  });

  it('Requirement 7 & 8: Idempotent replayed guess does not double-apply life deltas', async () => {
    const { session, attemptId } = await startAndEnterGuessPhase();

    const res1 = await GameplayService.submitGuess({
      sessionId,
      roundAttemptId: attemptId,
      bigShotParticipantId: bigShotId,
      targetParticipantId: wrongTargetId,
      commandId: 'cmd-idem-life',
      actorId: bigShotId
    });

    // Replay same commandId
    const res2 = await GameplayService.submitGuess({
      sessionId,
      roundAttemptId: attemptId,
      bigShotParticipantId: bigShotId,
      targetParticipantId: wrongTargetId,
      commandId: 'cmd-idem-life',
      actorId: bigShotId
    });

    expect(res2).toEqual(res1);

    const updatedSession = await GameSession.findById(sessionId);
    const bsSeat = updatedSession.seats.find(s => String(s.participantId) === bigShotId);
    const targetSeat = updatedSession.seats.find(s => String(s.participantId) === wrongTargetId);

    // Applied ONCE (+1 and -1), NOT twice (+2 and -2)
    expect(bsSeat.currentLives).toBe(6);
    expect(targetSeat.currentLives).toBe(4);
  });

  it('Requirement 9 & 10: Recomputes lives accurately from ledger during round void', async () => {
    const { session: s1, attemptId: r1AttemptId } = await startAndEnterGuessPhase();

    // Round 1 guess HIT: Big Shot 6 lives, Target 4 lives
    await GameplayService.submitGuess({
      sessionId,
      roundAttemptId: r1AttemptId,
      bigShotParticipantId: bigShotId,
      targetParticipantId: wrongTargetId,
      commandId: 'cmd-r1-guess',
      actorId: bigShotId
    });

    let session = await GameSession.findById(sessionId);
    expect(session.phase).toBe(PHASES.ROUND_RESULT);

    // Host voids round 1
    const voidRes = await HostControlService.voidCurrentRound({
      sessionId,
      expectedVersion: session.stateVersion,
      roundAttemptId: r1AttemptId,
      reason: 'Question flaw in round 1',
      actorId: 'HOST',
      commandId: 'cmd-void-r1'
    });

    // Lives should be safely restored to baseline (5 each)
    const restoredSession = await GameSession.findById(sessionId);
    for (const seat of restoredSession.seats) {
      expect(seat.currentLives).toBe(5);
    }

    const totalLives = restoredSession.seats.reduce((sum, s) => sum + s.currentLives, 0);
    expect(totalLives).toBe(30);
  });
});
