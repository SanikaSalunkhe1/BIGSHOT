import mongoose from 'mongoose';
import { GameSession, Participant, Event, SeatClaim, RoundAttempt, Outbox, AuditEvent, AuthSession } from '../models/index.js';
import { PHASES, GAME_RULES, ROUND_ATTEMPT_STATUS, ACTOR_TYPES } from '../config/constants.js';
import { AppError } from '../errors/AppError.js';
import { generateRoomCode, generateSecureToken, sha256 } from '../utils/crypto.js';
import { QuestionService } from './questionService.js';
import { withTransaction } from '../config/db.js';
import { logger } from '../utils/logger.js';

export class SessionService {
  /**
   * Creates a new game session with 6 seats and locks participants atomically.
   */
  static async createSession({ participantIds, bigShotParticipantId, questionSetVersionId, questionSnapshot, eventId, actorId = 'HOST', existingTransactionSession = null, supersedesSessionId = null }) {
    if (!participantIds || participantIds.length !== GAME_RULES.TOTAL_PLAYERS) {
      throw AppError.invalidInput(`Must provide exactly ${GAME_RULES.TOTAL_PLAYERS} participants`);
    }

    const pIdsStr = participantIds.map(id => String(id));
    if (!pIdsStr.includes(String(bigShotParticipantId))) {
      throw AppError.invalidInput('Big Shot must be one of the six assigned participants');
    }

    let event = null;
    if (eventId) {
      event = await Event.findById(eventId);
    } else {
      event = await Event.findOne({ status: 'ACTIVE' });
    }

    if (!event) {
      throw AppError.notFound('Active event not found');
    }

    // Freeze question set
    const finalQuestionSnapshot = questionSnapshot || await QuestionService.getFrozenQuestionSnapshot(questionSetVersionId);

    // Freeze rule snapshot
    const ruleSnapshot = {
      rulesVersion: GAME_RULES.RULES_VERSION,
      totalPlayers: GAME_RULES.TOTAL_PLAYERS,
      totalRounds: GAME_RULES.TOTAL_ROUNDS,
      startingLivesPerPlayer: GAME_RULES.STARTING_LIVES_PER_PLAYER,
      totalStartingLives: GAME_RULES.TOTAL_STARTING_LIVES,
      answerDurationMs: GAME_RULES.DEFAULT_ANSWER_DURATION_MS,
      guessDurationMs: GAME_RULES.DEFAULT_GUESS_DURATION_MS
    };

    // Generate room code with collision retry
    let publicCode = '';
    for (let attempts = 0; attempts < 5; attempts++) {
      const candidate = generateRoomCode(6);
      const exists = await GameSession.findOne({ publicCode: candidate });
      if (!exists) {
        publicCode = candidate;
        break;
      }
    }
    if (!publicCode) {
      throw AppError.transactionFailure('Failed to generate unique room code');
    }

    // Generate claim secrets for all 6 seats
    const seatSecrets = participantIds.map(pId => ({
      participantId: pId,
      rawSecret: generateSecureToken(16) // 128-bit secret
    }));

    const execute = async (mongoSession) => {
      // 1. Fetch & lock all 6 participants
      const participants = await Participant.find({
        _id: { $in: participantIds },
        eventId: event._id
      }).session(mongoSession);

      if (participants.length !== GAME_RULES.TOTAL_PLAYERS) {
        throw AppError.invalidInput('One or more participant IDs were not found for this event');
      }

      // Check if any participant is currently in an active session or has a valid completed score
      for (const p of participants) {
        if (p.activeSessionId) {
          throw AppError.seatUnavailable(`Participant ${p.participantCode} is already in active session ${p.activeSessionId}`);
        }
        if (p.completedScoredSessionId) {
          throw AppError.seatUnavailable(`Participant ${p.participantCode} already completed a scored session for this event`);
        }
      }

      const seats = participants.map(p => ({
        participantId: p._id,
        participantCode: p.participantCode,
        displayNameSnapshot: p.displayName,
        startingLives: GAME_RULES.STARTING_LIVES_PER_PLAYER,
        currentLives: GAME_RULES.STARTING_LIVES_PER_PLAYER,
        ready: false,
        credentialGeneration: 1
      }));

      // 2. Create GameSession document
      const sessionDoc = new GameSession({
        eventId: event._id,
        publicCode,
        phase: PHASES.WAITING,
        paused: false,
        stateVersion: 1,
        currentRoundNumber: 0,
        bigShotParticipantId: new mongoose.Types.ObjectId(bigShotParticipantId),
        ruleSnapshot,
        questionSnapshot: finalQuestionSnapshot,
        supersedesSessionId: supersedesSessionId ? new mongoose.Types.ObjectId(supersedesSessionId) : null,
        seats,
        submittedCount: 0
      });

      await sessionDoc.save({ session: mongoSession });

      // 3. Update participants with activeSessionId
      await Participant.updateMany(
        { _id: { $in: participantIds } },
        { activeSessionId: sessionDoc._id },
        { session: mongoSession }
      );

      // 4. Create SeatClaims
      const claimDocs = seatSecrets.map(s => ({
        sessionId: sessionDoc._id,
        participantId: s.participantId,
        claimSecretHash: sha256(s.rawSecret),
        generation: 1,
        expiresAt: new Date(Date.now() + 48 * 60 * 60 * 1000)
      }));

      await SeatClaim.insertMany(claimDocs, { session: mongoSession });

      // 5. Audit creation
      await AuditEvent.create([{
        eventId: event._id,
        sessionId: sessionDoc._id,
        actorId: String(actorId),
        action: 'SESSION_CREATED',
        beforeVersion: null,
        afterVersion: 1,
        timestamp: new Date(),
        metadata: {
          publicCode,
          bigShotParticipantId,
          participantCodes: seats.map(s => s.participantCode),
          supersededSessionId: supersedesSessionId ? String(supersedesSessionId) : undefined
        }
      }], { session: mongoSession });

      logger.info('GameSession created successfully', {
        sessionId: sessionDoc._id,
        roomCode: publicCode,
        bigShotId: bigShotParticipantId
      });

      return {
        session: sessionDoc,
        seatSecrets: seatSecrets.map(s => {
          const seat = seats.find(st => String(st.participantId) === String(s.participantId));
          return {
            participantId: String(s.participantId),
            participantCode: seat.participantCode,
            displayName: seat.displayNameSnapshot,
            claimSecret: s.rawSecret,
            isBigShot: String(s.participantId) === String(bigShotParticipantId)
          };
        })
      };
    };

    if (existingTransactionSession) {
      return await execute(existingTransactionSession);
    } else {
      return await withTransaction(execute);
    }
  }

  /**
   * Issues/rotates one seat's secret; returns once.
   */
  static async rotateSeatClaim({ sessionId, participantId, actorId = 'HOST' }) {
    return await withTransaction(async (mongoSession) => {
      const session = await GameSession.findById(sessionId).session(mongoSession);
      if (!session) {
        throw AppError.notFound('Session not found');
      }

      if (session.phase === PHASES.COMPLETED || session.phase === PHASES.CANCELLED) {
        throw AppError.phaseConflict(`Cannot rotate seat claims in phase ${session.phase}`);
      }

      const seatIndex = session.seats.findIndex(s => String(s.participantId) === String(participantId));
      if (seatIndex === -1) {
        throw AppError.forbidden('Participant is not assigned to this session');
      }

      const seat = session.seats[seatIndex];
      seat.credentialGeneration += 1;
      session.markModified('seats');
      
      const beforeVersion = session.stateVersion;
      session.stateVersion += 1;
      
      const rawSecret = generateSecureToken(16); // 128-bit secret
      
      const newClaim = new SeatClaim({
        sessionId: session._id,
        participantId: seat.participantId,
        claimSecretHash: sha256(rawSecret),
        generation: seat.credentialGeneration,
        expiresAt: new Date(Date.now() + 48 * 60 * 60 * 1000)
      });
      await newClaim.save({ session: mongoSession });

      await session.save({ session: mongoSession });

      await AuthSession.updateMany(
        { gameSessionId: session._id, participantId: seat.participantId },
        { $set: { revokedAt: new Date() } },
        { session: mongoSession }
      );

      await AuditEvent.create([{
        eventId: session.eventId,
        sessionId: session._id,
        actorId: String(actorId),
        action: 'SEAT_CLAIM_ROTATED',
        beforeVersion,
        afterVersion: session.stateVersion,
        timestamp: new Date(),
        metadata: { participantId }
      }], { session: mongoSession });

      await Outbox.create([{
        aggregateId: String(session._id),
        stateVersion: session.stateVersion,
        eventType: 'PLAYER_CREDENTIAL_REVOKED',
        payload: { participantId: String(seat.participantId) }
      }], { session: mongoSession });

      return {
        participantId: String(seat.participantId),
        participantCode: seat.participantCode,
        claimSecret: rawSecret,
        generation: seat.credentialGeneration
      };
    });
  }

  /**
   * Sets player ready status for their seat.
   */
  static async setPlayerReady({ sessionId, participantId, ready }) {
    return await withTransaction(async (mongoSession) => {
      const session = await GameSession.findById(sessionId).session(mongoSession);
      if (!session) {
        throw AppError.notFound('Session not found');
      }

      if (session.phase !== PHASES.WAITING) {
        throw AppError.phaseConflict('Cannot change ready status after game has started');
      }

      const seatIndex = session.seats.findIndex(s => String(s.participantId) === String(participantId));
      if (seatIndex === -1) {
        throw AppError.forbidden('Participant is not assigned to this room');
      }

      session.seats[seatIndex].ready = Boolean(ready);
      session.markModified('seats');
      session.stateVersion += 1;
      await session.save({ session: mongoSession });

      // Outbox notification
      await Outbox.create([{
        aggregateId: String(session._id),
        stateVersion: session.stateVersion,
        eventType: 'SESSION_UPDATED',
        payload: { phase: session.phase, seats: session.seats }
      }], { session: mongoSession });

      return session;
    });
  }

  /**
   * Starts the game session into Round 1 (Host command).
   */
  static async startGame({ sessionId, expectedVersion, actorId = 'HOST', commandId }) {
    return await withTransaction(async (mongoSession) => {
      const session = await GameSession.findById(sessionId).session(mongoSession);
      if (!session) {
        throw AppError.notFound('Session not found');
      }

      if (session.phase !== PHASES.WAITING) {
        throw AppError.phaseConflict(`Cannot start game from phase ${session.phase}`);
      }

      if (expectedVersion !== undefined && session.stateVersion !== expectedVersion) {
        throw AppError.staleState('Session version mismatch. Please refresh.', {
          currentVersion: session.stateVersion,
          expectedVersion
        });
      }

      // Check all 6 players exist
      if (session.seats.length !== GAME_RULES.TOTAL_PLAYERS) {
        throw AppError.invalidInput('Session does not have exactly 6 seats');
      }

      // Initialize round 1
      const round1Question = session.questionSnapshot.primaryQuestions[0];
      if (!round1Question) {
        throw AppError.internalError('Question 1 missing in frozen snapshot');
      }

      const now = new Date();
      const deadlineAt = new Date(now.getTime() + session.ruleSnapshot.answerDurationMs);

      // Create RoundAttempt 1
      const attempt = new RoundAttempt({
        sessionId: session._id,
        logicalRoundNumber: 1,
        attemptNumber: 1,
        questionSnapshot: {
          questionVersionId: round1Question.questionVersionId,
          prompt: round1Question.prompt,
          options: round1Question.options,
          correctOptionId: round1Question.correctOptionId,
          explanation: round1Question.explanation
        },
        openedAt: now,
        status: ROUND_ATTEMPT_STATUS.ACTIVE
      });

      await attempt.save({ session: mongoSession });

      // Update session
      session.phase = PHASES.QUESTION_ACTIVE;
      session.currentRoundNumber = 1;
      session.currentRoundAttemptId = attempt._id;
      session.openedAt = now;
      session.deadlineAt = deadlineAt;
      session.submittedCount = 0;
      session.startedAt = now;
      session.stateVersion += 1;

      await session.save({ session: mongoSession });

      // Outbox and Audit
      await Outbox.create([{
        aggregateId: String(session._id),
        stateVersion: session.stateVersion,
        eventType: 'GAME_STARTED',
        payload: {
          roundNumber: 1,
          roundAttemptId: String(attempt._id),
          deadlineAt: deadlineAt.toISOString()
        }
      }], { session: mongoSession });

      await AuditEvent.create([{
        eventId: session.eventId,
        sessionId: session._id,
        actorId: String(actorId),
        action: 'GAME_STARTED',
        commandId,
        beforeVersion: expectedVersion,
        afterVersion: session.stateVersion,
        timestamp: now
      }], { session: mongoSession });

      logger.info('Game started', { sessionId: session._id, round: 1 });

      return { session, attempt };
    });
  }
}
