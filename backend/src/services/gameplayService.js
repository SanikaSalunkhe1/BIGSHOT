import mongoose from 'mongoose';
import {
  GameSession,
  RoundAttempt,
  Response,
  Guess,
  Result,
  Participant,
  Event,
  CommandReceipt,
  Outbox,
  AuditEvent
} from '../models/index.js';
import {
  PHASES,
  ROUND_ATTEMPT_STATUS,
  GUESS_OUTCOMES,
  GAME_RULES,
  SCORING_VALIDITY
} from '../config/constants.js';
import {
  calculateAnswerCorrectness,
  calculateResponseTime,
  determineEligibleTargets,
  hasIncorrectEligibleTarget,
  calculateSettlement,
  applyLifeDeltas,
  assertGameInvariants,
  validateSeatMembership,
  validateGuessTarget
} from '../game/engine.js';
import { AppError } from '../errors/AppError.js';
import { hashPayload } from '../utils/crypto.js';
import { QuestionAssignmentService } from './questionAssignmentService.js';
import { withTransaction } from '../config/db.js';
import { logger } from '../utils/logger.js';

export class GameplayService {
  /**
   * Submits a player's answer for the active round.
   */
  static async submitAnswer({ sessionId, roundAttemptId, participantId, optionId, commandId }) {
    const requestHash = hashPayload({ sessionId, roundAttemptId, participantId, optionId });
    const actorId = String(participantId);

    // 1. Check idempotency receipt
    const existingReceipt = await CommandReceipt.findOne({ actorId, commandId });
    if (existingReceipt) {
      if (existingReceipt.requestHash === requestHash) {
        return existingReceipt.result;
      } else {
        throw AppError.idempotencyMismatch();
      }
    }

    const serverReceivedAt = new Date();

    return await withTransaction(async (mongoSession) => {
      // 2. Lock session aggregate
      const session = await GameSession.findById(sessionId).session(mongoSession);
      if (!session) {
        throw AppError.notFound('Session not found');
      }

      if (session.phase !== PHASES.QUESTION_ACTIVE) {
        throw AppError.phaseConflict(`Cannot submit answer in phase ${session.phase}`);
      }

      if (session.paused) {
        throw AppError.paused('Session is paused. Answers are not accepted.');
      }

      if (String(session.currentRoundAttemptId) !== String(roundAttemptId)) {
        throw AppError.roundSuperseded('Round attempt has been superseded or closed');
      }

      if (serverReceivedAt >= session.deadlineAt) {
        throw AppError.deadlineExpired('Answer received after deadline expired');
      }

      // 3. Verify seat is assigned
      const seat = session.seats.find(s => String(s.participantId) === String(participantId));
      if (!seat) {
        throw AppError.forbidden('Participant is not assigned to this session');
      }

      // 4. Check if answer already exists
      const existingResponse = await Response.findOne({
        sessionId: session._id,
        roundAttemptId,
        participantId
      }).session(mongoSession);

      if (existingResponse) {
        if (existingResponse.commandId === commandId) {
          const receipt = await CommandReceipt.findOne({ actorId, commandId }).session(mongoSession);
          if (receipt) {
            return receipt.result;
          }
        }
        throw AppError.answerAlreadySaved('Answer has already been submitted for this round');
      }

      // 5. Load round attempt
      const attempt = await RoundAttempt.findById(roundAttemptId).session(mongoSession);
      if (!attempt || attempt.status !== ROUND_ATTEMPT_STATUS.ACTIVE) {
        throw AppError.roundSuperseded('Round attempt is no longer active');
      }

      // 6. Calculate correctness & time
      const isCorrect = calculateAnswerCorrectness(optionId, attempt.questionSnapshot.correctOptionId);
      const responseTimeMs = calculateResponseTime({
        serverReceivedAt,
        openedAt: attempt.openedAt,
        pauseIntervals: session.pauseIntervals,
        answerDurationMs: session.ruleSnapshot.answerDurationMs
      });

      // 7. Insert Response
      const responseDoc = new Response({
        sessionId: session._id,
        roundAttemptId: attempt._id,
        participantId,
        selectedOptionId: optionId.toUpperCase(),
        isCorrect,
        responseTimeMs,
        receivedAt: serverReceivedAt,
        timedOut: false,
        commandId
      });

      await responseDoc.save({ session: mongoSession });

      // 8. Increment submittedCount
      session.submittedCount += 1;
      session.stateVersion += 1;

      const resultPayload = {
        saved: true,
        commandId,
        selectedOptionId: optionId.toUpperCase(),
        responseTimeMs,
        stateVersion: session.stateVersion
      };

      // 9. Store receipt
      await new CommandReceipt({
        actorId,
        commandId,
        action: 'SUBMIT_ANSWER',
        requestHash,
        result: resultPayload,
        expiresAt: new Date(Date.now() + 48 * 60 * 60 * 1000)
      }).save({ session: mongoSession });

      // 10. Check if all answers received
      const actualCount = await Response.countDocuments({
        sessionId: session._id,
        roundAttemptId: attempt._id
      }).session(mongoSession);

      const totalPlayers = session.seats.length;
      if (actualCount >= totalPlayers || session.submittedCount >= totalPlayers) {
        session.submittedCount = totalPlayers;
        await GameplayService.resolveAnswerPhaseClosureInternal(session, attempt, mongoSession);
      } else {
        await session.save({ session: mongoSession });

        // Outbox notification
        await Outbox.create([{
          aggregateId: String(session._id),
          stateVersion: session.stateVersion,
          eventType: 'ANSWER_SUBMITTED',
          payload: {
            submittedCount: session.submittedCount,
            totalPlayers: totalPlayers
          }
        }], { session: mongoSession });
      }

      logger.info('Answer submitted', {
        sessionId: session._id,
        participantId,
        round: session.currentRoundNumber,
        count: session.submittedCount
      });

      return resultPayload;
    });
  }

  /**
   * Closes answer phase by timeout (called by deadline scanner or host).
   */
  static async closeAnswerPhaseByTimeout({ sessionId, roundAttemptId }) {
    return await withTransaction(async (mongoSession) => {
      const session = await GameSession.findById(sessionId).session(mongoSession);
      if (!session || session.phase !== PHASES.QUESTION_ACTIVE || session.paused) {
        return null;
      }

      if (String(session.currentRoundAttemptId) !== String(roundAttemptId)) {
        return null;
      }

      if (new Date() < session.deadlineAt) {
        return null; // Not expired yet
      }

      const attempt = await RoundAttempt.findById(roundAttemptId).session(mongoSession);
      if (!attempt || attempt.status !== ROUND_ATTEMPT_STATUS.ACTIVE) {
        return null;
      }

      // Find seats that missed answering
      const existingResponses = await Response.find({
        sessionId: session._id,
        roundAttemptId: attempt._id
      }).session(mongoSession);

      const answeredIds = new Set(existingResponses.map(r => String(r.participantId)));
      const missingSeats = session.seats.filter(s => !answeredIds.has(String(s.participantId)));

      // Create timeout responses
      const timeoutDocs = missingSeats.map(seat => ({
        sessionId: session._id,
        roundAttemptId: attempt._id,
        participantId: seat.participantId,
        selectedOptionId: null,
        isCorrect: false,
        responseTimeMs: session.ruleSnapshot.answerDurationMs,
        receivedAt: null,
        timedOut: true,
        commandId: `timeout-${Date.now()}-${seat.participantId}`
      }));

      if (timeoutDocs.length > 0) {
        await Response.insertMany(timeoutDocs, { session: mongoSession });
      }

      session.submittedCount = session.seats.length;
      await GameplayService.resolveAnswerPhaseClosureInternal(session, attempt, mongoSession);

      logger.info('Answer phase closed by timeout', {
        sessionId: session._id,
        timedOutCount: timeoutDocs.length
      });

      return session;
    });
  }

  /**
   * Internal transition from ANSWERS_LOCKED to either BIG_SHOT_GUESS or ROUND_RESULT / COMPLETED.
   */
  static async resolveAnswerPhaseClosureInternal(session, attempt, mongoSession) {
    attempt.status = ROUND_ATTEMPT_STATUS.SETTLED;
    attempt.closedAt = new Date();
    await attempt.save({ session: mongoSession });

    const allResponses = await Response.find({
      sessionId: session._id,
      roundAttemptId: attempt._id
    }).session(mongoSession);

    // Update Big Shot to the one who gave the correct answer quickest
    const correctResponses = allResponses.filter(r => r.isCorrect);
    if (correctResponses.length > 0) {
      correctResponses.sort((a, b) => a.responseTimeMs - b.responseTimeMs);
      const fastestCorrect = correctResponses[0];
      session.bigShotParticipantId = fastestCorrect.participantId;
      await session.save({ session: mongoSession });
    }

    const eligibleTargets = determineEligibleTargets(session.seats, session.bigShotParticipantId);
    const hasWrongTarget = hasIncorrectEligibleTarget(allResponses, eligibleTargets);

    if (!hasWrongTarget) {
      // Settle with NO_WRONG_ELIGIBLE_TARGET
      const settlement = calculateSettlement({
        guessTargetParticipantId: null,
        responses: allResponses,
        seats: session.seats,
        bigShotParticipantId: session.bigShotParticipantId
      });

      await new Guess({
        sessionId: session._id,
        roundAttemptId: attempt._id,
        bigShotParticipantId: session.bigShotParticipantId,
        targetParticipantId: null,
        outcome: settlement.outcome,
        lifeDeltas: settlement.lifeDeltas,
        actorId: 'SYSTEM',
        settledAt: new Date()
      }).save({ session: mongoSession });

      if (session.currentRoundNumber >= GAME_RULES.TOTAL_ROUNDS) {
        await GameplayService.completeSessionInternal(session, mongoSession);
      } else {
        session.phase = PHASES.ROUND_RESULT;
        session.deadlineAt = null;
        session.stateVersion += 1;
        await session.save({ session: mongoSession });

        await Outbox.create([{
          aggregateId: String(session._id),
          stateVersion: session.stateVersion,
          eventType: 'ROUND_RESULT',
          payload: { outcome: settlement.outcome, reason: settlement.reason }
        }], { session: mongoSession });
      }
    } else {
      // Enter BIG_SHOT_GUESS phase
      const now = new Date();
      const guessDeadline = new Date(now.getTime() + session.ruleSnapshot.guessDurationMs);

      session.phase = PHASES.BIG_SHOT_GUESS;
      session.openedAt = now;
      session.deadlineAt = guessDeadline;
      session.stateVersion += 1;
      await session.save({ session: mongoSession });

      await Outbox.create([{
        aggregateId: String(session._id),
        stateVersion: session.stateVersion,
        eventType: 'BIG_SHOT_GUESS_PHASE',
        payload: {
          deadlineAt: guessDeadline.toISOString()
        }
      }], { session: mongoSession });
    }
  }

  /**
   * Submits a Big Shot guess (or authorized host proxy).
   */
  static async submitGuess({
    sessionId,
    roundAttemptId,
    bigShotParticipantId,
    targetParticipantId,
    commandId,
    actorId,
    expectedVersion,
    proxyReason = null
  }) {
    const requestHash = hashPayload({ sessionId, roundAttemptId, targetParticipantId });
    const actorIdStr = String(actorId || bigShotParticipantId);

    // Idempotency
    const existingReceipt = await CommandReceipt.findOne({ actorId: actorIdStr, commandId });
    if (existingReceipt) {
      if (existingReceipt.requestHash === requestHash) {
        return existingReceipt.result;
      } else {
        throw AppError.idempotencyMismatch();
      }
    }

    return await withTransaction(async (mongoSession) => {
      const session = await GameSession.findById(sessionId).session(mongoSession);
      if (!session) {
        throw AppError.notFound('Session not found');
      }

      if (expectedVersion !== undefined && session.stateVersion !== expectedVersion) {
        throw AppError.staleState('Session version mismatch', {
          currentVersion: session.stateVersion,
          expectedVersion
        });
      }

      if (session.phase !== PHASES.BIG_SHOT_GUESS) {
        throw AppError.phaseConflict(`Cannot submit guess in phase ${session.phase}`);
      }

      if (session.paused) {
        throw AppError.paused('Session is paused. Guess cannot be submitted.');
      }

      if (String(session.currentRoundAttemptId) !== String(roundAttemptId)) {
        throw AppError.roundSuperseded('Round attempt mismatch');
      }

      if (new Date() > session.deadlineAt) {
        throw AppError.deadlineExpired('Guess deadline expired');
      }

      // Check Big Shot identity if player submitted
      if (!proxyReason && String(session.bigShotParticipantId) !== String(actorIdStr)) {
        throw AppError.forbidden('Only the Big Shot may submit a guess');
      }

      // Server-side seat/target validation: runs against authoritative session seats.
      // Never trust the client-provided targetParticipantId — validate it exists as
      // a session seat, is not a self-target, and has lives > 0 before any settlement.
      if (targetParticipantId) {
        validateGuessTarget({
          seats: session.seats,
          bigShotParticipantId: session.bigShotParticipantId,
          targetParticipantId
        });
      }

      // Load all round responses
      const responses = await Response.find({
        sessionId: session._id,
        roundAttemptId
      }).session(mongoSession);

      // Settle guess
      const settlement = calculateSettlement({
        guessTargetParticipantId: targetParticipantId,
        responses,
        seats: session.seats,
        bigShotParticipantId: session.bigShotParticipantId
      });

      // Apply lives
      session.seats = applyLifeDeltas(session.seats, settlement.lifeDeltas);
      session.markModified('seats');

      // Assert game invariants
      assertGameInvariants({ seats: session.seats });

      // Insert Guess
      await new Guess({
        sessionId: session._id,
        roundAttemptId,
        bigShotParticipantId: session.bigShotParticipantId,
        targetParticipantId: settlement.targetParticipantId,
        outcome: settlement.outcome,
        lifeDeltas: settlement.lifeDeltas,
        actorId: actorIdStr,
        proxyReason,
        settledAt: new Date()
      }).save({ session: mongoSession });

      const resultPayload = {
        settled: true,
        commandId,
        outcome: settlement.outcome,
        targetParticipantId: settlement.targetParticipantId,
        lifeDeltas: settlement.lifeDeltas,
        stateVersion: session.stateVersion + 1
      };

      // Store receipt
      await new CommandReceipt({
        actorId: actorIdStr,
        commandId,
        action: proxyReason ? 'PROXY_GUESS' : 'SUBMIT_GUESS',
        requestHash,
        result: resultPayload,
        expiresAt: new Date(Date.now() + 48 * 60 * 60 * 1000)
      }).save({ session: mongoSession });

      // Audit proxy guess if performed by host/admin on behalf of Big Shot
      if (proxyReason) {
        await AuditEvent.create([{
          eventId: session.eventId,
          sessionId: session._id,
          actorId: actorIdStr,
          action: 'PROXY_GUESS',
          reason: proxyReason,
          commandId,
          beforeVersion: session.stateVersion,
          afterVersion: session.stateVersion + 1,
          timestamp: new Date(),
          metadata: {
            bigShotParticipantId: String(session.bigShotParticipantId),
            targetParticipantId: settlement.targetParticipantId,
            outcome: settlement.outcome
          }
        }], { session: mongoSession });
      }

      if (session.currentRoundNumber >= GAME_RULES.TOTAL_ROUNDS) {
        await GameplayService.completeSessionInternal(session, mongoSession);
      } else {
        session.phase = PHASES.ROUND_RESULT;
        session.deadlineAt = null;
        session.stateVersion += 1;
        await session.save({ session: mongoSession });

        await Outbox.create([{
          aggregateId: String(session._id),
          stateVersion: session.stateVersion,
          eventType: 'ROUND_RESULT',
          payload: {
            outcome: settlement.outcome,
            targetParticipantId: settlement.targetParticipantId,
            lifeDeltas: settlement.lifeDeltas
          }
        }], { session: mongoSession });
      }

      logger.info('Guess settled', {
        sessionId: session._id,
        outcome: settlement.outcome,
        target: targetParticipantId
      });

      return resultPayload;
    });
  }

  /**
   * Expires the guess phase if the Big Shot missed the deadline.
   */
  static async expireGuessPhase({ sessionId, roundAttemptId }) {
    return await withTransaction(async (mongoSession) => {
      const session = await GameSession.findById(sessionId).session(mongoSession);
      if (!session || session.phase !== PHASES.BIG_SHOT_GUESS || session.paused) {
        return null;
      }

      if (String(session.currentRoundAttemptId) !== String(roundAttemptId)) {
        return null;
      }

      if (new Date() < session.deadlineAt) {
        return null;
      }

      const responses = await Response.find({
        sessionId: session._id,
        roundAttemptId
      }).session(mongoSession);

      const settlement = calculateSettlement({
        guessTargetParticipantId: null,
        responses,
        seats: session.seats,
        bigShotParticipantId: session.bigShotParticipantId,
        isExpired: true
      });

      await new Guess({
        sessionId: session._id,
        roundAttemptId,
        bigShotParticipantId: session.bigShotParticipantId,
        targetParticipantId: null,
        outcome: settlement.outcome,
        lifeDeltas: settlement.lifeDeltas,
        actorId: 'SYSTEM',
        settledAt: new Date()
      }).save({ session: mongoSession });

      if (session.currentRoundNumber >= GAME_RULES.TOTAL_ROUNDS) {
        await GameplayService.completeSessionInternal(session, mongoSession);
      } else {
        session.phase = PHASES.ROUND_RESULT;
        session.deadlineAt = null;
        session.stateVersion += 1;
        await session.save({ session: mongoSession });

        await Outbox.create([{
          aggregateId: String(session._id),
          stateVersion: session.stateVersion,
          eventType: 'ROUND_RESULT',
          payload: { outcome: settlement.outcome, reason: settlement.reason }
        }], { session: mongoSession });
      }

      logger.info('Guess phase expired with NO_GUESS', { sessionId: session._id });
      return session;
    });
  }

  /**
   * Advances the game to the next question round (Host command).
   */
  static async advanceToNextRound({ sessionId, expectedVersion, actorId = 'HOST', commandId }) {
    const actorIdStr = String(actorId);

    if (commandId) {
      const requestHash = hashPayload({ sessionId, action: 'NEXT_ROUND', expectedVersion });
      const existingReceipt = await CommandReceipt.findOne({ actorId: actorIdStr, commandId });
      if (existingReceipt) {
        if (existingReceipt.requestHash === requestHash) {
          return existingReceipt.result;
        } else {
          throw AppError.idempotencyMismatch();
        }
      }
    }

    return await withTransaction(async (mongoSession) => {
      const session = await GameSession.findById(sessionId).session(mongoSession);
      if (!session) {
        throw AppError.notFound('Session not found');
      }

      if (session.phase !== PHASES.ROUND_RESULT) {
        throw AppError.phaseConflict(`Cannot advance to next round from phase ${session.phase}`);
      }

      if (session.paused) {
        throw AppError.paused('Session is paused. Cannot advance round.');
      }

      if (expectedVersion !== undefined && session.stateVersion !== expectedVersion) {
        throw AppError.staleState('Session version mismatch', {
          currentVersion: session.stateVersion,
          expectedVersion
        });
      }

      if (session.currentRoundNumber >= GAME_RULES.TOTAL_ROUNDS) {
        throw AppError.phaseConflict('Session is already on the final round');
      }

      const nextRoundNumber = session.currentRoundNumber + 1;
      const participantIds = session.seats.map(s => String(s.participantId));

      // Assign question for the participant group for next round
      const nextQuestion = await QuestionAssignmentService.assignQuestionForGroup({
        groupId: String(session._id),
        sessionId: session._id,
        participantIds,
        roundNumber: nextRoundNumber,
        eventId: session.eventId,
        mongoSession
      });

      const now = new Date();
      const deadlineAt = new Date(now.getTime() + session.ruleSnapshot.answerDurationMs);

      const attempt = new RoundAttempt({
        sessionId: session._id,
        logicalRoundNumber: nextRoundNumber,
        attemptNumber: 1,
        questionSnapshot: {
          questionVersionId: nextQuestion.questionVersionId,
          questionType: nextQuestion.questionType,
          difficulty: nextQuestion.difficulty,
          topic: nextQuestion.topic,
          prompt: nextQuestion.prompt,
          options: nextQuestion.options,
          correctOptionId: nextQuestion.correctOptionId,
          explanation: nextQuestion.explanation
        },
        openedAt: now,
        status: ROUND_ATTEMPT_STATUS.ACTIVE
      });

      await attempt.save({ session: mongoSession });

      session.phase = PHASES.QUESTION_ACTIVE;
      session.currentRoundNumber = nextRoundNumber;
      session.currentRoundAttemptId = attempt._id;
      session.openedAt = now;
      session.deadlineAt = deadlineAt;
      session.submittedCount = 0;
      session.stateVersion += 1;

      await session.save({ session: mongoSession });

      const resultPayload = { session, attempt };

      if (commandId) {
        const requestHash = hashPayload({ sessionId, action: 'NEXT_ROUND', expectedVersion });
        await new CommandReceipt({
          actorId: actorIdStr,
          commandId,
          action: 'NEXT_ROUND',
          requestHash,
          result: resultPayload,
          expiresAt: new Date(Date.now() + 48 * 60 * 60 * 1000)
        }).save({ session: mongoSession });
      }

      await Outbox.create([{
        aggregateId: String(session._id),
        stateVersion: session.stateVersion,
        eventType: 'ROUND_STARTED',
        payload: {
          roundNumber: nextRoundNumber,
          roundAttemptId: String(attempt._id),
          deadlineAt: deadlineAt.toISOString()
        }
      }], { session: mongoSession });

      await AuditEvent.create([{
        eventId: session.eventId,
        sessionId: session._id,
        actorId: actorIdStr,
        action: 'NEXT_ROUND_OPENED',
        commandId,
        beforeVersion: expectedVersion,
        afterVersion: session.stateVersion,
        timestamp: now,
        metadata: { roundNumber: nextRoundNumber }
      }], { session: mongoSession });

      logger.info('Advanced to next round', { sessionId: session._id, round: nextRoundNumber });

      return resultPayload;
    });
  }

  /**
   * Completes session and generates atomic Result documents.
   */
  static async completeSessionInternal(session, mongoSession) {
    if (session.phase === PHASES.COMPLETED || session.phase === PHASES.CANCELLED) {
      return;
    }

    const validAttempts = await RoundAttempt.find({
      sessionId: session._id,
      status: { $ne: ROUND_ATTEMPT_STATUS.SUPERSEDED }
    }).session(mongoSession);

    const validAttemptIds = validAttempts.map(a => a._id);

    const allResponses = await Response.find({
      sessionId: session._id,
      roundAttemptId: { $in: validAttemptIds }
    }).session(mongoSession);

    // Group responses by participant
    const participantMetrics = new Map();
    for (const seat of session.seats) {
      participantMetrics.set(String(seat.participantId), {
        participantId: seat.participantId,
        finalLives: seat.currentLives,
        correctCount: 0,
        totalTimeMs: 0
      });
    }

    for (const resp of allResponses) {
      const pIdStr = String(resp.participantId);
      const metrics = participantMetrics.get(pIdStr);
      if (metrics) {
        if (resp.isCorrect) {
          metrics.correctCount += 1;
        }
        metrics.totalTimeMs += resp.responseTimeMs;
      }
    }

    // Insert Result documents
    const resultDocs = Array.from(participantMetrics.values()).map(m => ({
      eventId: session.eventId,
      sessionId: session._id,
      participantId: m.participantId,
      finalLives: m.finalLives,
      correctCount: m.correctCount,
      totalTimeMs: m.totalTimeMs,
      valid: true,
      rulesVersion: session.ruleSnapshot.rulesVersion || '1.0.0',
      completedAt: new Date()
    }));

    await Result.insertMany(resultDocs, { session: mongoSession });

    // Mark participants scored & release active session lock
    const participantIds = session.seats.map(s => s.participantId);
    await Participant.updateMany(
      { _id: { $in: participantIds } },
      {
        activeSessionId: null,
        completedScoredSessionId: session._id
      },
      { session: mongoSession }
    );

    // Update session
    session.phase = PHASES.COMPLETED;
    session.endedAt = new Date();
    session.deadlineAt = null;
    session.stateVersion += 1;
    await session.save({ session: mongoSession });

    // Increment event leaderboard version
    await Event.updateOne(
      { _id: session.eventId },
      { $inc: { leaderboardVersion: 1 } },
      { session: mongoSession }
    );

    // Outbox event
    await Outbox.insertMany([{
      aggregateId: String(session._id),
      stateVersion: session.stateVersion,
      eventType: 'GAME_COMPLETED',
      payload: { completedAt: session.endedAt.toISOString() }
    }, {
      aggregateId: String(session.eventId),
      stateVersion: session.stateVersion,
      eventType: 'LEADERBOARD_UPDATED',
      payload: { eventId: String(session.eventId) }
    }], { session: mongoSession });

    logger.info(`Game session completed atomically with ${session.seats.length} results`, { sessionId: session._id });
  }
}
