import { describe, it, expect, beforeEach, beforeAll, afterAll } from 'vitest';
import { setupTestDatabase, teardownTestDatabase, clearDatabase } from '../testHelper.js';
import { seedSyntheticEventAndData } from '../fixtures/syntheticData.js';
import { GameplayService } from '../../src/services/gameplayService.js';
import { SessionService } from '../../src/services/sessionService.js';
import { GameSession, RoundAttempt, Response, Guess, Outbox } from '../../src/models/index.js';
import { PHASES, ROUND_ATTEMPT_STATUS, GUESS_OUTCOMES, GAME_RULES } from '../../src/config/constants.js';
import { projectPlayerSnapshot } from '../../src/serializers/projectionSerializer.js';

describe('Round Result Feature Specification Tests', () => {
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

  it('Requirement 1 & 2: Automatically settles with NO_WRONG_ELIGIBLE_TARGET when all eligible targets are correct', async () => {
    let session = await GameSession.findById(sessionId);
    const started = await SessionService.startGame({
      sessionId,
      expectedVersion: session.stateVersion,
      actorId: 'HOST'
    });

    const activeSession = started.session;
    const attemptId = activeSession.currentRoundAttemptId;

    // Primary question 1 correct option is 'B'
    // Submit correct answer 'B' for all 6 seats
    for (let i = 0; i < participantIds.length; i++) {
      await GameplayService.submitAnswer({
        sessionId,
        roundAttemptId: attemptId,
        participantId: participantIds[i],
        optionId: 'B',
        commandId: `cmd-ans-r1-${i}`
      });
    }

    // 1. Verify session transitioned to ROUND_RESULT phase
    const updatedSession = await GameSession.findById(sessionId);
    expect(updatedSession.phase).toBe(PHASES.ROUND_RESULT);
    expect(updatedSession.deadlineAt).toBeNull();

    // 2. Verify RoundAttempt marked SETTLED
    const attempt = await RoundAttempt.findById(attemptId);
    expect(attempt.status).toBe(ROUND_ATTEMPT_STATUS.SETTLED);
    expect(attempt.closedAt).toBeDefined();

    // 3. Verify Guess document created with NO_WRONG_ELIGIBLE_TARGET
    const guess = await Guess.findOne({ sessionId, roundAttemptId: attemptId });
    expect(guess).toBeDefined();
    expect(guess.outcome).toBe(GUESS_OUTCOMES.NO_WRONG_ELIGIBLE_TARGET);
    expect(guess.targetParticipantId).toBeNull();
    expect(guess.lifeDeltas[bigShotId]).toBe(0);

    // 4. Verify lives unchanged across all seats
    for (const seat of updatedSession.seats) {
      expect(seat.currentLives).toBe(5);
    }

    // 5. Verify Outbox event
    const outbox = await Outbox.findOne({ aggregateId: sessionId, eventType: 'ROUND_RESULT' });
    expect(outbox).toBeDefined();
    expect(outbox.payload.outcome).toBe(GUESS_OUTCOMES.NO_WRONG_ELIGIBLE_TARGET);
  });

  it('Requirement 1 & 2: Handles HIT outcome (+1 Big Shot, -1 Target) on valid guess', async () => {
    let session = await GameSession.findById(sessionId);
    const started = await SessionService.startGame({
      sessionId,
      expectedVersion: session.stateVersion,
      actorId: 'HOST'
    });

    const activeSession = started.session;
    const attemptId = activeSession.currentRoundAttemptId;
    const wrongTargetId = participantIds[1]; // Seat 1 is wrong

    for (let i = 0; i < participantIds.length; i++) {
      const pId = participantIds[i];
      const optionId = pId === wrongTargetId ? 'A' : 'B'; // 'A' is wrong ('B' is correct)
      await GameplayService.submitAnswer({
        sessionId,
        roundAttemptId: attemptId,
        participantId: pId,
        optionId,
        commandId: `cmd-ans-r1-${i}`
      });
    }

    // After 6 answers with 1 wrong target, phase should be BIG_SHOT_GUESS
    const inGuessSession = await GameSession.findById(sessionId);
    expect(inGuessSession.phase).toBe(PHASES.BIG_SHOT_GUESS);

    // Big Shot submits guess targeting wrongTargetId
    const guessRes = await GameplayService.submitGuess({
      sessionId,
      roundAttemptId: attemptId,
      bigShotParticipantId: bigShotId,
      targetParticipantId: wrongTargetId,
      commandId: 'cmd-guess-r1',
      actorId: bigShotId
    });

    expect(guessRes.settled).toBe(true);
    expect(guessRes.outcome).toBe(GUESS_OUTCOMES.HIT);
    expect(guessRes.lifeDeltas[bigShotId]).toBe(1);
    expect(guessRes.lifeDeltas[wrongTargetId]).toBe(-1);

    // Verify session updated seats
    const settledSession = await GameSession.findById(sessionId);
    expect(settledSession.phase).toBe(PHASES.ROUND_RESULT);
    expect(settledSession.deadlineAt).toBeNull();

    const bsSeat = settledSession.seats.find(s => String(s.participantId) === bigShotId);
    const targetSeat = settledSession.seats.find(s => String(s.participantId) === wrongTargetId);
    expect(bsSeat.currentLives).toBe(6);
    expect(targetSeat.currentLives).toBe(4);

    // Total lives conserved (30)
    const totalLives = settledSession.seats.reduce((sum, s) => sum + s.currentLives, 0);
    expect(totalLives).toBe(GAME_RULES.TOTAL_STARTING_LIVES);
  });

  it('Requirement 1 & 2: Handles MISS outcome (0 life deltas) when Big Shot guesses a correct seat', async () => {
    let session = await GameSession.findById(sessionId);
    const started = await SessionService.startGame({
      sessionId,
      expectedVersion: session.stateVersion,
      actorId: 'HOST'
    });

    const activeSession = started.session;
    const attemptId = activeSession.currentRoundAttemptId;

    const wrongSeatId = participantIds[1]; // Seat 1 wrong
    const correctSeatId = participantIds[2]; // Seat 2 correct

    for (let i = 0; i < participantIds.length; i++) {
      const pId = participantIds[i];
      const optionId = pId === wrongSeatId ? 'A' : 'B';
      await GameplayService.submitAnswer({
        sessionId,
        roundAttemptId: attemptId,
        participantId: pId,
        optionId,
        commandId: `cmd-ans-r1-${i}`
      });
    }

    // Target correctSeatId (who answered correctly)
    const guessRes = await GameplayService.submitGuess({
      sessionId,
      roundAttemptId: attemptId,
      bigShotParticipantId: bigShotId,
      targetParticipantId: correctSeatId,
      commandId: 'cmd-guess-miss',
      actorId: bigShotId
    });

    expect(guessRes.outcome).toBe(GUESS_OUTCOMES.MISS);
    expect(guessRes.lifeDeltas[bigShotId]).toBe(0);
    expect(guessRes.lifeDeltas[correctSeatId]).toBe(0);

    const settledSession = await GameSession.findById(sessionId);
    for (const seat of settledSession.seats) {
      expect(seat.currentLives).toBe(5);
    }
  });

  it('Requirement 1 & 2: Handles NO_GUESS outcome when guess phase expires', async () => {
    let session = await GameSession.findById(sessionId);
    const started = await SessionService.startGame({
      sessionId,
      expectedVersion: session.stateVersion,
      actorId: 'HOST'
    });

    const activeSession = started.session;
    const attemptId = activeSession.currentRoundAttemptId;
    const wrongTargetId = participantIds[1];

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

    // Set deadlineAt in past to simulate expiry
    await GameSession.updateOne(
      { _id: sessionId },
      { deadlineAt: new Date(Date.now() - 1000) }
    );

    const expiredSession = await GameplayService.expireGuessPhase({
      sessionId,
      roundAttemptId: attemptId
    });

    expect(expiredSession).not.toBeNull();
    expect(expiredSession.phase).toBe(PHASES.ROUND_RESULT);

    const guess = await Guess.findOne({ sessionId, roundAttemptId: attemptId });
    expect(guess.outcome).toBe(GUESS_OUTCOMES.NO_GUESS);
    expect(guess.actorId).toBe('SYSTEM');
  });

  it('Requirement 3 & 4: Prevents premature or duplicate settlement and handles guess idempotency', async () => {
    let session = await GameSession.findById(sessionId);
    const started = await SessionService.startGame({
      sessionId,
      expectedVersion: session.stateVersion,
      actorId: 'HOST'
    });

    const activeSession = started.session;
    const attemptId = activeSession.currentRoundAttemptId;
    const wrongTargetId = participantIds[1];

    // Try submitGuess while still in QUESTION_ACTIVE phase -> throws phaseConflict
    await expect(
      GameplayService.submitGuess({
        sessionId,
        roundAttemptId: attemptId,
        bigShotParticipantId: bigShotId,
        targetParticipantId: wrongTargetId,
        commandId: 'premature-guess',
        actorId: bigShotId
      })
    ).rejects.toThrow();

    // Submit answers to enter BIG_SHOT_GUESS phase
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

    // First valid guess submission
    const res1 = await GameplayService.submitGuess({
      sessionId,
      roundAttemptId: attemptId,
      bigShotParticipantId: bigShotId,
      targetParticipantId: wrongTargetId,
      commandId: 'cmd-guess-idempotent',
      actorId: bigShotId
    });

    // Second identical guess submission with same commandId returns receipt
    const res2 = await GameplayService.submitGuess({
      sessionId,
      roundAttemptId: attemptId,
      bigShotParticipantId: bigShotId,
      targetParticipantId: wrongTargetId,
      commandId: 'cmd-guess-idempotent',
      actorId: bigShotId
    });

    expect(res2).toEqual(res1);

    // Second guess submission with different target but same commandId throws idempotencyMismatch
    await expect(
      GameplayService.submitGuess({
        sessionId,
        roundAttemptId: attemptId,
        bigShotParticipantId: bigShotId,
        targetParticipantId: bigShotId,
        commandId: 'cmd-guess-idempotent',
        actorId: bigShotId
      })
    ).rejects.toThrow();
  });

  it('Requirement 8: Hides answer key and correctness before settlement and exposes only after ROUND_RESULT', async () => {
    let session = await GameSession.findById(sessionId);
    const started = await SessionService.startGame({
      sessionId,
      expectedVersion: session.stateVersion,
      actorId: 'HOST'
    });

    const activeSession = started.session;
    const attemptId = activeSession.currentRoundAttemptId;
    const p1Id = participantIds[0];

    const attempt = await RoundAttempt.findById(attemptId);

    // 1. Snapshot during QUESTION_ACTIVE phase
    const snapshotActive = projectPlayerSnapshot({
      session: activeSession,
      currentRoundAttempt: attempt,
      participantId: p1Id
    });

    expect(snapshotActive.question.correctOptionId).toBeUndefined();
    expect(snapshotActive.question.explanation).toBeUndefined();

    // Submit all 6 answers with all correct 'B'
    for (let i = 0; i < participantIds.length; i++) {
      await GameplayService.submitAnswer({
        sessionId,
        roundAttemptId: attemptId,
        participantId: participantIds[i],
        optionId: 'B',
        commandId: `cmd-ans-r1-${i}`
      });
    }

    const settledSession = await GameSession.findById(sessionId);
    expect(settledSession.phase).toBe(PHASES.ROUND_RESULT);

    const settlement = await Guess.findOne({ sessionId, roundAttemptId: attemptId });
    const ownResponse = await Response.findOne({ sessionId, roundAttemptId: attemptId, participantId: p1Id });

    // 2. Snapshot during ROUND_RESULT phase
    const snapshotSettled = projectPlayerSnapshot({
      session: settledSession,
      currentRoundAttempt: attempt,
      participantId: p1Id,
      settlement,
      ownResponse
    });

    expect(snapshotSettled.question.correctOptionId).toBe('B');
    expect(snapshotSettled.ownSubmission.isCorrect).toBe(true);
    expect(snapshotSettled.roundOutcome).toBeDefined();
    expect(snapshotSettled.roundOutcome.outcome).toBe(GUESS_OUTCOMES.NO_WRONG_ELIGIBLE_TARGET);
  });
});
