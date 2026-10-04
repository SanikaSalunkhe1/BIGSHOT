import mongoose from 'mongoose';
import {
  GameSession,
  RoundAttempt,
  Guess,
  Result,
  Participant,
  Event,
  Outbox,
  AuditEvent,
  QuestionVersion,
  CommandReceipt
} from '../models/index.js';
import {
  PHASES,
  ROUND_ATTEMPT_STATUS,
  SCORING_VALIDITY,
  GAME_RULES
} from '../config/constants.js';
import {
  calculateRemainingDuration,
  calculateResumedDeadline,
  recomputeLivesFromLedger,
  assertGameInvariants
} from '../game/engine.js';
import { SessionService } from './sessionService.js';
import { AppError } from '../errors/AppError.js';
import { GameplayService } from './gameplayService.js';
import { withTransaction } from '../config/db.js';
import { logger } from '../utils/logger.js';
import { hashPayload } from '../utils/crypto.js';

export class HostControlService {
  /**
   * Pauses an active session.
   */
  static async pauseSession({ sessionId, expectedVersion, reason, actorId = 'HOST', commandId }) {
    const actorIdStr = String(actorId);

    if (commandId) {
      const requestHash = hashPayload({ sessionId, action: 'PAUSE_SESSION', reason });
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

      if (session.phase === PHASES.COMPLETED || session.phase === PHASES.CANCELLED || session.phase === PHASES.WAITING) {
        throw AppError.phaseConflict(`Cannot pause session in phase ${session.phase}`);
      }

      if (session.paused) {
        throw AppError.paused('Session is already paused');
      }

      if (expectedVersion !== undefined && session.stateVersion !== expectedVersion) {
        throw AppError.staleState('Session version mismatch', {
          currentVersion: session.stateVersion,
          expectedVersion
        });
      }

      const now = new Date();
      // If deadline already expired before pause arrived, resolve closure first
      if (session.deadlineAt && now >= session.deadlineAt) {
        if (session.phase === PHASES.QUESTION_ACTIVE) {
          await GameplayService.closeAnswerPhaseByTimeout({
            sessionId: session._id,
            roundAttemptId: session.currentRoundAttemptId
          });
          return session;
        } else if (session.phase === PHASES.BIG_SHOT_GUESS) {
          await GameplayService.expireGuessPhase({
            sessionId: session._id,
            roundAttemptId: session.currentRoundAttemptId
          });
          return session;
        }
      }

      session.paused = true;
      session.pauseIntervals.push({ pausedAt: now, resumedAt: null });
      session.markModified('pauseIntervals');
      session.stateVersion += 1;
      await session.save({ session: mongoSession });

      if (commandId) {
        const requestHash = hashPayload({ sessionId, action: 'PAUSE_SESSION', reason });
        await new CommandReceipt({
          actorId: actorIdStr,
          commandId,
          action: 'PAUSE_SESSION',
          requestHash,
          result: session,
          expiresAt: new Date(Date.now() + 48 * 60 * 60 * 1000)
        }).save({ session: mongoSession });
      }

      await Outbox.create([{
        aggregateId: String(session._id),
        stateVersion: session.stateVersion,
        eventType: 'SESSION_PAUSED',
        payload: { reason, pausedAt: now.toISOString() }
      }], { session: mongoSession });

      await AuditEvent.create([{
        eventId: session.eventId,
        sessionId: session._id,
        actorId: actorIdStr,
        action: 'SESSION_PAUSED',
        reason,
        commandId,
        beforeVersion: expectedVersion,
        afterVersion: session.stateVersion,
        timestamp: now
      }], { session: mongoSession });

      logger.info('Session paused', { sessionId: session._id, reason });
      return session;
    });
  }

  /**
   * Resumes a paused session.
   */
  static async resumeSession({ sessionId, expectedVersion, reason, actorId = 'HOST', commandId }) {
    const actorIdStr = String(actorId);

    if (commandId) {
      const requestHash = hashPayload({ sessionId, action: 'RESUME_SESSION', reason });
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

      if (session.phase === PHASES.COMPLETED || session.phase === PHASES.CANCELLED) {
        throw AppError.phaseConflict(`Cannot resume a ${session.phase.toLowerCase()} session`);
      }

      if (!session.paused) {
        throw AppError.phaseConflict('Session is not paused');
      }

      if (expectedVersion !== undefined && session.stateVersion !== expectedVersion) {
        throw AppError.staleState('Session version mismatch', {
          currentVersion: session.stateVersion,
          expectedVersion
        });
      }

      const now = new Date();
      // Find open pause interval
      const lastInterval = session.pauseIntervals[session.pauseIntervals.length - 1];
      if (lastInterval && !lastInterval.resumedAt) {
        lastInterval.resumedAt = now;
      }

      // Calculate remaining duration
      let newDeadline = null;
      if (session.deadlineAt && lastInterval) {
        const remainingMs = calculateRemainingDuration(session.deadlineAt, lastInterval.pausedAt);
        newDeadline = calculateResumedDeadline(now, remainingMs);
        session.deadlineAt = newDeadline;
      }

      session.paused = false;
      session.markModified('pauseIntervals');
      session.stateVersion += 1;
      await session.save({ session: mongoSession });

      if (commandId) {
        const requestHash = hashPayload({ sessionId, action: 'RESUME_SESSION', reason });
        await new CommandReceipt({
          actorId: actorIdStr,
          commandId,
          action: 'RESUME_SESSION',
          requestHash,
          result: session,
          expiresAt: new Date(Date.now() + 48 * 60 * 60 * 1000)
        }).save({ session: mongoSession });
      }

      await Outbox.create([{
        aggregateId: String(session._id),
        stateVersion: session.stateVersion,
        eventType: 'SESSION_RESUMED',
        payload: {
          resumedAt: now.toISOString(),
          deadlineAt: newDeadline ? newDeadline.toISOString() : null
        }
      }], { session: mongoSession });

      await AuditEvent.create([{
        eventId: session.eventId,
        sessionId: session._id,
        actorId: actorIdStr,
        action: 'SESSION_RESUMED',
        reason,
        commandId,
        beforeVersion: expectedVersion,
        afterVersion: session.stateVersion,
        timestamp: now
      }], { session: mongoSession });

      logger.info('Session resumed', { sessionId: session._id, newDeadline });
      return session;
    });
  }

  /**
   * Proxies a Big Shot guess on behalf of the player with explicit audit reason.
   */
  static async proxyGuess({ sessionId, roundAttemptId, targetParticipantId, reason, actorId = 'HOST', commandId }) {
    const session = await GameSession.findById(sessionId);
    if (!session) {
      throw AppError.notFound('Session not found');
    }

    return await GameplayService.submitGuess({
      sessionId,
      roundAttemptId,
      bigShotParticipantId: session.bigShotParticipantId,
      targetParticipantId,
      commandId,
      actorId,
      proxyReason: reason
    });
  }

  /**
   * Voids the current logical round attempt and replays with an unused reserve question.
   */
  static async voidCurrentRound({
    sessionId,
    expectedVersion,
    roundAttemptId,
    replacementQuestionVersionId = null,
    reason,
    actorId = 'HOST',
    commandId
  }) {
    const actorIdStr = String(actorId);

    if (commandId) {
      const requestHash = hashPayload({ sessionId, action: 'VOID_ROUND', roundAttemptId, expectedVersion, reason });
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

      if (session.phase === PHASES.COMPLETED || session.phase === PHASES.CANCELLED) {
        throw AppError.phaseConflict('Cannot void a round on a completed or cancelled session');
      }

      if (expectedVersion !== undefined && session.stateVersion !== expectedVersion) {
        throw AppError.staleState('Session version mismatch', {
          currentVersion: session.stateVersion,
          expectedVersion
        });
      }

      const currentAttempt = await RoundAttempt.findById(roundAttemptId).session(mongoSession);
      if (!currentAttempt) {
        throw AppError.notFound('Round attempt not found');
      }

      // 1. Mark current attempt superseded
      currentAttempt.status = ROUND_ATTEMPT_STATUS.SUPERSEDED;
      currentAttempt.voidReason = reason;
      await currentAttempt.save({ session: mongoSession });

      // 2. Recompute lives from baseline + earlier valid settlements
      const validAttempts = await RoundAttempt.find({
        sessionId: session._id,
        status: ROUND_ATTEMPT_STATUS.SETTLED,
        _id: { $ne: currentAttempt._id }
      }).select('_id').session(mongoSession);
      
      const validAttemptIds = validAttempts.map(a => a._id);

      const validSettlements = await Guess.find({
        sessionId: session._id,
        roundAttemptId: { $in: validAttemptIds }
      }).session(mongoSession);

      const initialSeats = session.seats.map(s => {
        const obj = typeof s.toObject === 'function' ? s.toObject() : { ...s };
        return {
          ...obj,
          currentLives: s.startingLives
        };
      });

      session.seats = recomputeLivesFromLedger(initialSeats, validSettlements);
      session.markModified('seats');

      // Assert game invariants after recomputing lives
      assertGameInvariants({ seats: session.seats });

      // 3. Find reserve question
      const usedReserveIds = new Set(session.questionSnapshot.usedReserveIds || []);
      const reserves = session.questionSnapshot.reserveQuestions || [];

      let selectedReserve = null;
      if (replacementQuestionVersionId) {
        selectedReserve = reserves.find(r => r.questionVersionId === replacementQuestionVersionId);
        if (!selectedReserve) {
          // Check DB
          const qv = await QuestionVersion.findById(replacementQuestionVersionId).session(mongoSession);
          if (qv) {
            selectedReserve = {
              questionVersionId: String(qv._id),
              questionId: qv.questionId,
              version: qv.version,
              prompt: qv.prompt,
              options: qv.options,
              correctOptionId: qv.correctOptionId,
              explanation: qv.explanation
            };
          }
        }
      } else {
        selectedReserve = reserves.find(r => !usedReserveIds.has(r.questionVersionId));
        if (!selectedReserve) {
          const usedIdsList = Array.from(usedReserveIds).map(id => new mongoose.Types.ObjectId(id));
          const primaryIdsList = (session.questionSnapshot.primaryQuestions || []).map(q => new mongoose.Types.ObjectId(q.questionVersionId));
          const excludedIds = [...usedIdsList, ...primaryIdsList];
          
          const qv = await QuestionVersion.findOne({
            _id: { $nin: excludedIds },
            status: 'PUBLISHED'
          }).session(mongoSession);

          if (qv) {
            selectedReserve = {
              questionVersionId: String(qv._id),
              questionId: qv.questionId,
              version: qv.version,
              prompt: qv.prompt,
              options: qv.options.map(o => ({ id: o.id, text: o.text })),
              correctOptionId: qv.correctOptionId,
              explanation: qv.explanation
            };
          }
        }
      }

      if (!selectedReserve) {
        throw AppError.invalidInput('No unused reserve questions available for replay. Please cancel session for manual review.');
      }

      usedReserveIds.add(selectedReserve.questionVersionId);
      session.questionSnapshot.usedReserveIds = Array.from(usedReserveIds);
      session.markModified('questionSnapshot');

      // 4. Create new replacement RoundAttempt
      const now = new Date();
      const deadlineAt = new Date(now.getTime() + session.ruleSnapshot.answerDurationMs);

      const newAttempt = new RoundAttempt({
        sessionId: session._id,
        logicalRoundNumber: currentAttempt.logicalRoundNumber,
        attemptNumber: currentAttempt.attemptNumber + 1,
        questionSnapshot: selectedReserve,
        openedAt: now,
        status: ROUND_ATTEMPT_STATUS.ACTIVE
      });

      await newAttempt.save({ session: mongoSession });

      currentAttempt.supersededBy = newAttempt._id;
      await currentAttempt.save({ session: mongoSession });

      // 5. Update session state
      session.phase = PHASES.QUESTION_ACTIVE;
      session.currentRoundAttemptId = newAttempt._id;
      session.openedAt = now;
      session.deadlineAt = deadlineAt;
      session.submittedCount = 0;
      session.paused = false;
      session.stateVersion += 1;
      await session.save({ session: mongoSession });

      // Outbox and Audit
      await Outbox.insertMany([{
        aggregateId: String(session._id),
        stateVersion: session.stateVersion,
        eventType: 'ROUND_VOIDED_AND_REPLAYED',
        payload: {
          roundNumber: session.currentRoundNumber,
          newRoundAttemptId: String(newAttempt._id),
          deadlineAt: deadlineAt.toISOString(),
          reason
        }
      }], { session: mongoSession });

      await AuditEvent.insertMany([{
        eventId: session.eventId,
        sessionId: session._id,
        actorId: String(actorId),
        action: 'ROUND_VOIDED_AND_REPLAYED',
        reason,
        commandId,
        beforeVersion: expectedVersion,
        afterVersion: session.stateVersion,
        timestamp: now,
        metadata: {
          supersededAttemptId: String(currentAttempt._id),
          newAttemptId: String(newAttempt._id)
        }
      }], { session: mongoSession });

      logger.info('Round voided and replayed', {
        sessionId: session._id,
        round: session.currentRoundNumber,
        newAttemptId: newAttempt._id
      });

      const resultPayload = { session, newAttempt };

      if (commandId) {
        const requestHash = hashPayload({ sessionId, action: 'VOID_ROUND', roundAttemptId: currentAttempt._id, expectedVersion, reason });
        await new CommandReceipt({
          actorId: String(actorId),
          commandId,
          action: 'VOID_ROUND',
          requestHash,
          result: resultPayload,
          expiresAt: new Date(Date.now() + 48 * 60 * 60 * 1000)
        }).save({ session: mongoSession });
      }

      return resultPayload;
    });
  }

  /**
   * Restarts a session by cancelling the old session and creating a fresh one.
   */
  static async restartSession({ sessionId, expectedVersion, reason, actorId = 'HOST', commandId }) {
    return await withTransaction(async (mongoSession) => {
      const oldSession = await GameSession.findById(sessionId).session(mongoSession);
      if (!oldSession) {
        throw AppError.notFound('Session not found');
      }

      if (oldSession.phase === PHASES.COMPLETED) {
        throw AppError.phaseConflict('Cannot restart a completed session. Results are finalized.');
      }

      if (oldSession.phase === PHASES.CANCELLED) {
        throw AppError.phaseConflict('Cannot restart an already cancelled session');
      }

      if (expectedVersion !== undefined && oldSession.stateVersion !== expectedVersion) {
        throw AppError.staleState('Session version mismatch', {
          currentVersion: oldSession.stateVersion,
          expectedVersion
        });
      }

      // Mark old session cancelled
      oldSession.phase = PHASES.CANCELLED;
      oldSession.scoringValidity = SCORING_VALIDITY.VOID;
      oldSession.deadlineAt = null;
      oldSession.stateVersion += 1;
      await oldSession.save({ session: mongoSession });

      // Release activeSessionId on participants
      const participantIds = oldSession.seats.map(s => s.participantId);
      await Participant.updateMany(
        { _id: { $in: participantIds } },
        { activeSessionId: null },
        { session: mongoSession }
      );

      await AuditEvent.create([{
        eventId: oldSession.eventId,
        sessionId: oldSession._id,
        actorId: String(actorId),
        action: 'SESSION_CANCELLED_FOR_RESTART',
        reason,
        commandId,
        beforeVersion: expectedVersion,
        afterVersion: oldSession.stateVersion,
        timestamp: new Date()
      }], { session: mongoSession });

      logger.info('Old session cancelled for restart', { oldSessionId: oldSession._id });

      const newSessionData = await SessionService.createSession({
        participantIds,
        bigShotParticipantId: oldSession.bigShotParticipantId,
        questionSnapshot: oldSession.questionSnapshot,
        eventId: oldSession.eventId,
        actorId,
        existingTransactionSession: mongoSession,
        supersedesSessionId: oldSession._id
      });

      return {
        oldSessionId: oldSession._id,
        newSession: newSessionData.session,
        newSeatSecrets: newSessionData.seatSecrets
      };
    });
  }

  /**
   * Cancels a session cleanly.
   */
  static async cancelSession({ sessionId, expectedVersion, reason, actorId = 'HOST', commandId }) {
    const actorIdStr = String(actorId);

    if (commandId) {
      const requestHash = hashPayload({ sessionId, action: 'CANCEL_SESSION', expectedVersion, reason });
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

      if (session.phase === PHASES.COMPLETED) {
        throw AppError.phaseConflict('Cannot cancel a completed session. Use void results for administrative override.');
      }

      if (session.phase === PHASES.CANCELLED) {
        throw AppError.phaseConflict('Session is already cancelled');
      }

      if (expectedVersion !== undefined && session.stateVersion !== expectedVersion) {
        throw AppError.staleState('Session version mismatch', {
          currentVersion: session.stateVersion,
          expectedVersion
        });
      }

      session.phase = PHASES.CANCELLED;
      session.scoringValidity = SCORING_VALIDITY.VOID;
      session.deadlineAt = null;
      session.stateVersion += 1;
      await session.save({ session: mongoSession });

      // Release active locks
      const participantIds = session.seats.map(s => s.participantId);
      await Participant.updateMany(
        { _id: { $in: participantIds } },
        { activeSessionId: null },
        { session: mongoSession }
      );

      const resultPayload = session;

      if (commandId) {
        const requestHash = hashPayload({ sessionId, action: 'CANCEL_SESSION', expectedVersion, reason });
        await new CommandReceipt({
          actorId: actorIdStr,
          commandId,
          action: 'CANCEL_SESSION',
          requestHash,
          result: resultPayload,
          expiresAt: new Date(Date.now() + 48 * 60 * 60 * 1000)
        }).save({ session: mongoSession });
      }

      await Outbox.create([{
        aggregateId: String(session._id),
        stateVersion: session.stateVersion,
        eventType: 'SESSION_CANCELLED',
        payload: { reason }
      }], { session: mongoSession });

      await AuditEvent.create([{
        eventId: session.eventId,
        sessionId: session._id,
        actorId: actorIdStr,
        action: 'SESSION_CANCELLED',
        reason,
        commandId,
        beforeVersion: expectedVersion,
        afterVersion: session.stateVersion,
        timestamp: new Date()
      }], { session: mongoSession });

      logger.info('Session cancelled', { sessionId: session._id, reason });
      return resultPayload;
    });
  }

  /**
   * Administrator voids a completed session and invalidates its standings rows.
   */
  static async voidCompletedResults({ sessionId, reason, actorId = 'ADMIN' }) {
    return await withTransaction(async (mongoSession) => {
      const session = await GameSession.findById(sessionId).session(mongoSession);
      if (!session) {
        throw AppError.notFound('Session not found');
      }

      session.scoringValidity = SCORING_VALIDITY.VOID;
      session.stateVersion += 1;
      await session.save({ session: mongoSession });

      // 1. Invalidate Result rows
      await Result.updateMany(
        { sessionId: session._id },
        { valid: false },
        { session: mongoSession }
      );

      // 2. Release completedScoredSessionId on participants so they can be rescheduled
      const participantIds = session.seats.map(s => s.participantId);
      await Participant.updateMany(
        { _id: { $in: participantIds } },
        { completedScoredSessionId: null },
        { session: mongoSession }
      );

      // 3. Increment leaderboard version
      await Event.updateOne(
        { _id: session.eventId },
        { $inc: { leaderboardVersion: 1 } },
        { session: mongoSession }
      );

      // 4. Publish Outbox event for leaderboard recalculation
      await Outbox.create([{
        aggregateId: String(session.eventId),
        stateVersion: session.stateVersion,
        eventType: 'LEADERBOARD_UPDATED',
        payload: { eventId: String(session.eventId) }
      }], { session: mongoSession });

      await AuditEvent.create([{
        eventId: session.eventId,
        sessionId: session._id,
        actorId: String(actorId),
        action: 'COMPLETED_SESSION_VOIDED',
        reason,
        timestamp: new Date()
      }], { session: mongoSession });

      logger.info('Completed session results voided', { sessionId: session._id, reason });
      return { voided: true, sessionId: session._id };
    });
  }
}
