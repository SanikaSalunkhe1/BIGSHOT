import {
  GameSession,
  Participant,
  QuestionVersion,
  QuestionSet,
  Result,
  AuditEvent,
  AwardResolution,
  Event
} from '../models/index.js';
import { PHASES } from '../config/constants.js';
import { calculateCompetitionRanks } from '../game/engine.js';
import { ParticipantService } from '../services/participantService.js';
import { SessionService } from '../services/sessionService.js';
import { HostControlService } from '../services/hostControlService.js';
import { GameplayService } from '../services/gameplayService.js';
import { QuestionService } from '../services/questionService.js';
import { LeaderboardService } from '../services/leaderboardService.js';
import { AuditService } from '../services/auditService.js';
import { AppError } from '../errors/AppError.js';
import { AuthorizationService } from '../services/authorizationService.js';

export class AdminController {
  // Participants
  static async searchParticipants(req, res, next) {
    try {
      const targetEventId = req.query.eventId || req.user.eventId;
      await AuthorizationService.assertEventAccess(req.user, targetEventId);
      const { q, waitingOnly, limit, cursor } = req.query;
      const participants = await ParticipantService.searchParticipants({
        eventId: targetEventId,
        query: q,
        waitingOnly: waitingOnly === 'true' || waitingOnly === true,
        limit: limit ? Number(limit) : 50,
        cursor
      });
      res.json({
        data: participants,
        meta: { serverNow: Date.now() }
      });
    } catch (err) {
      next(err);
    }
  }

  static async createParticipant(req, res, next) {
    try {
      const targetEventId = req.body.eventId || req.user.eventId;
      await AuthorizationService.assertEventAccess(req.user, targetEventId);
      const { participantCode, name, displayName, college, privateContact } = req.body;
      const participant = await ParticipantService.registerParticipant({
        eventId: targetEventId,
        participantCode,
        name,
        displayName,
        college,
        privateContact
      });
      res.status(201).json({
        data: participant,
        meta: { serverNow: Date.now() }
      });
    } catch (err) {
      next(err);
    }
  }

  static async getParticipantById(req, res, next) {
    try {
      const { id } = req.params;
      const participant = await ParticipantService.getParticipantById(id);
      await AuthorizationService.assertParticipantAccess(req.user, participant);
      res.json({
        data: participant,
        meta: { serverNow: Date.now() }
      });
    } catch (err) {
      next(err);
    }
  }

  static async updateParticipant(req, res, next) {
    try {
      const { id } = req.params;
      const existing = await ParticipantService.getParticipantById(id);
      await AuthorizationService.assertParticipantAccess(req.user, existing);
      const participant = await ParticipantService.updateParticipant(id, req.body);
      res.json({
        data: participant,
        meta: { serverNow: Date.now() }
      });
    } catch (err) {
      next(err);
    }
  }

  static async deleteParticipant(req, res, next) {
    try {
      const { id } = req.params;
      const existing = await ParticipantService.getParticipantById(id);
      await AuthorizationService.assertParticipantAccess(req.user, existing);
      const result = await ParticipantService.deleteParticipant(id);
      res.json({
        data: result,
        meta: { serverNow: Date.now() }
      });
    } catch (err) {
      next(err);
    }
  }

  // Sessions
  static async getSessionById(req, res, next) {
    try {
      const { id } = req.params;
      const session = await GameSession.findById(id);
      if (!session) throw AppError.notFound('Session not found');
      await AuthorizationService.assertSessionAccess(req.user, session);
      res.json({
        data: result,
        meta: { serverNow: Date.now() }
      });
    } catch (err) {
      next(err);
    }
  }

  static async listSessions(req, res, next) {
    try {
      const targetEventId = req.query.eventId || req.user.eventId;
      await AuthorizationService.assertEventAccess(req.user, targetEventId);
      const { phase, limit = 50 } = req.query;
      const filter = { eventId: targetEventId };
      if (phase) filter.phase = phase;

      const sessions = await GameSession.find(filter)
        .sort({ createdAt: -1 })
        .limit(Number(limit));
      res.json({
        data: sessions,
        meta: { serverNow: Date.now() }
      });
    } catch (err) {
      next(err);
    }
  }

  static async createSession(req, res, next) {
    try {
      const targetEventId = req.body.eventId || req.user.eventId;
      await AuthorizationService.assertEventAccess(req.user, targetEventId);
      const { participantIds, bigShotParticipantId, questionSetVersionId } = req.body;
      
      const qSet = await QuestionService.getQuestionSetById(questionSetVersionId);
      await AuthorizationService.assertQuestionSetAccess(req.user, qSet);

      const result = await SessionService.createSession({
        participantIds,
        bigShotParticipantId,
        questionSetVersionId,
        eventId: targetEventId,
        actorId: req.user.actorId
      });
      res.status(201).json({
        data: {
          session: result.session,
          seatSecrets: result.seatSecrets
        },
        meta: { serverNow: Date.now(), stateVersion: result.session.stateVersion }
      });
    } catch (err) {
      next(err);
    }
  }

  static async generateSeatClaims(req, res, next) {
    try {
      const { id } = req.params;
      const session = await GameSession.findById(id);
      if (!session) throw AppError.notFound('Session not found');
      await AuthorizationService.assertSessionAccess(req.user, session);
      const { participantId } = req.body;
      const result = await SessionService.rotateSeatClaim({
        sessionId: id,
        participantId,
        actorId: req.user.actorId
      });
      res.status(201).json({
        data: result,
        meta: { serverNow: Date.now() }
      });
    } catch (err) {
      next(err);
    }
  }

  static async startSession(req, res, next) {
    try {
      const { id } = req.params;
      const session = await GameSession.findById(id);
      if (!session) throw AppError.notFound('Session not found');
      await AuthorizationService.assertSessionAccess(req.user, session);
      const { commandId, expectedVersion } = req.body;
      const result = await SessionService.startGame({
        sessionId: id,
        expectedVersion,
        actorId: req.user.actorId,
        commandId
      });
      res.json({
        data: result,
        meta: { serverNow: Date.now(), stateVersion: result.session.stateVersion }
      });
    } catch (err) {
      next(err);
    }
  }

  static async pauseSession(req, res, next) {
    try {
      const { id } = req.params;
      const session = await GameSession.findById(id);
      if (!session) throw AppError.notFound('Session not found');
      await AuthorizationService.assertSessionAccess(req.user, session);
      const { commandId, expectedVersion, reason } = req.body;
      const result = await HostControlService.pauseSession({
        sessionId: id,
        expectedVersion,
        reason,
        actorId: req.user.actorId,
        commandId
      });
      res.json({
        data: result,
        meta: { serverNow: Date.now(), stateVersion: session.stateVersion }
      });
    } catch (err) {
      next(err);
    }
  }

  static async resumeSession(req, res, next) {
    try {
      const { id } = req.params;
      const session = await GameSession.findById(id);
      if (!session) throw AppError.notFound('Session not found');
      await AuthorizationService.assertSessionAccess(req.user, session);
      const { commandId, expectedVersion, reason } = req.body;
      const result = await HostControlService.resumeSession({
        sessionId: id,
        expectedVersion,
        reason,
        actorId: req.user.actorId,
        commandId
      });
      res.json({
        data: result,
        meta: { serverNow: Date.now(), stateVersion: session.stateVersion }
      });
    } catch (err) {
      next(err);
    }
  }

  static async nextRound(req, res, next) {
    try {
      const { id } = req.params;
      const session = await GameSession.findById(id);
      if (!session) throw AppError.notFound('Session not found');
      await AuthorizationService.assertSessionAccess(req.user, session);
      const { commandId, expectedVersion } = req.body;
      const result = await GameplayService.advanceToNextRound({
        sessionId: id,
        expectedVersion,
        actorId: req.user.actorId,
        commandId
      });
      res.json({
        data: result,
        meta: { serverNow: Date.now(), stateVersion: result.session.stateVersion }
      });
    } catch (err) {
      next(err);
    }
  }

  static async proxyGuess(req, res, next) {
    try {
      const { id } = req.params;
      const session = await GameSession.findById(id);
      if (!session) throw AppError.notFound('Session not found');
      await AuthorizationService.assertSessionAccess(req.user, session);
      const { commandId, roundAttemptId, targetParticipantId, reason } = req.body;
      const result = await HostControlService.proxyGuess({
        sessionId: id,
        roundAttemptId,
        targetParticipantId,
        reason,
        actorId: req.user.actorId,
        commandId
      });
      res.json({
        data: result,
        meta: { serverNow: Date.now(), stateVersion: result.stateVersion }
      });
    } catch (err) {
      next(err);
    }
  }

  static async voidRound(req, res, next) {
    try {
      const { id } = req.params;
      const session = await GameSession.findById(id);
      if (!session) throw AppError.notFound('Session not found');
      await AuthorizationService.assertSessionAccess(req.user, session);
      const { commandId, expectedVersion, roundAttemptId, replacementQuestionVersionId, reason } = req.body;
      const result = await HostControlService.voidCurrentRound({
        sessionId: id,
        expectedVersion,
        roundAttemptId,
        replacementQuestionVersionId,
        reason,
        actorId: req.user.actorId,
        commandId
      });
      res.json({
        data: result,
        meta: { serverNow: Date.now(), stateVersion: result.session.stateVersion }
      });
    } catch (err) {
      next(err);
    }
  }

  static async restartSession(req, res, next) {
    try {
      const { id } = req.params;
      const session = await GameSession.findById(id);
      if (!session) throw AppError.notFound('Session not found');
      await AuthorizationService.assertSessionAccess(req.user, session);
      const { commandId, expectedVersion, reason } = req.body;
      const result = await HostControlService.restartSession({
        sessionId: id,
        expectedVersion,
        reason,
        actorId: req.user.actorId,
        commandId
      });
      res.json({
        data: result,
        meta: { serverNow: Date.now() }
      });
    } catch (err) {
      next(err);
    }
  }

  static async cancelSession(req, res, next) {
    try {
      const { id } = req.params;
      const session = await GameSession.findById(id);
      if (!session) throw AppError.notFound('Session not found');
      await AuthorizationService.assertSessionAccess(req.user, session);
      const { commandId, expectedVersion, reason } = req.body;
      const result = await HostControlService.cancelSession({
        sessionId: id,
        expectedVersion,
        reason,
        actorId: req.user.actorId,
        commandId
      });
      res.json({
        data: result,
        meta: { serverNow: Date.now(), stateVersion: session.stateVersion }
      });
    } catch (err) {
      next(err);
    }
  }

  static async voidResults(req, res, next) {
    try {
      const { id } = req.params;
      const session = await GameSession.findById(id);
      if (!session) throw AppError.notFound('Session not found');
      await AuthorizationService.assertSessionAccess(req.user, session);
      const { reason } = req.body;
      const result = await HostControlService.voidCompletedResults({
        sessionId: id,
        reason,
        actorId: req.user.actorId
      });
      res.json({
        data: result,
        meta: { serverNow: Date.now() }
      });
    } catch (err) {
      next(err);
    }
  }

  static async getSessionResults(req, res, next) {
    try {
      const { id } = req.params;
      const session = await GameSession.findById(id);
      if (!session) throw AppError.notFound('Session not found');
      await AuthorizationService.assertSessionAccess(req.user, session);
      if (session.phase !== PHASES.COMPLETED) {
        throw AppError.phaseConflict('Final results are available only after session completion');
      }

      const results = await Result.find({ sessionId: id, valid: true })
        .populate('participantId', 'participantCode displayName college')
        .lean();

      const formatted = results.map(r => ({
        ...r,
        participantCode: r.participantId?.participantCode || ''
      }));

      const rankedResults = calculateCompetitionRanks(formatted);
      res.json({
        data: rankedResults,
        meta: { serverNow: Date.now() }
      });
    } catch (err) {
      next(err);
    }
  }

  // Questions
  static async listQuestions(req, res, next) {
    try {
      const { status, limit, cursor, eventId } = req.query;
      const targetEventId = eventId || req.user.eventId;
      await AuthorizationService.assertEventAccess(req.user, targetEventId);
      const questions = await QuestionService.listQuestions({ eventId: targetEventId, status, limit, cursor });
      res.json({
        data: questions,
        meta: { serverNow: Date.now() }
      });
    } catch (err) {
      next(err);
    }
  }

  static async getQuestionById(req, res, next) {
    try {
      const { id } = req.params;
      const question = await QuestionService.getQuestionById(id);
      await AuthorizationService.assertQuestionAccess(req.user, question);
      res.json({
        data: question,
        meta: { serverNow: Date.now() }
      });
    } catch (err) {
      next(err);
    }
  }

  static async createQuestion(req, res, next) {
    try {
      const targetEventId = req.body.eventId || req.user.eventId;
      await AuthorizationService.assertEventAccess(req.user, targetEventId);
      const qv = await QuestionService.createQuestion({
        ...req.body,
        eventId: targetEventId,
        authorId: req.user.actorId
      });
      res.status(201).json({
        data: qv,
        meta: { serverNow: Date.now() }
      });
    } catch (err) {
      next(err);
    }
  }

  static async updateQuestion(req, res, next) {
    try {
      const { id } = req.params;
      const existing = await QuestionService.getQuestionById(id);
      await AuthorizationService.assertQuestionAccess(req.user, existing);
      const question = await QuestionService.updateQuestion(id, req.body);
      res.json({
        data: question,
        meta: { serverNow: Date.now() }
      });
    } catch (err) {
      next(err);
    }
  }

  static async deleteQuestion(req, res, next) {
    try {
      const { id } = req.params;
      const existing = await QuestionService.getQuestionById(id);
      await AuthorizationService.assertQuestionAccess(req.user, existing);
      const result = await QuestionService.deleteQuestion(id);
      res.json({
        data: result,
        meta: { serverNow: Date.now() }
      });
    } catch (err) {
      next(err);
    }
  }

  // Question Sets
  static async listQuestionSets(req, res, next) {
    try {
      const targetEventId = req.query.eventId || req.user.eventId;
      await AuthorizationService.assertEventAccess(req.user, targetEventId);
      const { limit } = req.query;
      const sets = await QuestionService.listQuestionSets({
        eventId: targetEventId,
        limit
      });
      res.json({
        data: sets,
        meta: { serverNow: Date.now() }
      });
    } catch (err) {
      next(err);
    }
  }

  static async getQuestionSetById(req, res, next) {
    try {
      const { id } = req.params;
      const set = await QuestionService.getQuestionSetById(id);
      await AuthorizationService.assertQuestionSetAccess(req.user, set);
      res.json({
        data: set,
        meta: { serverNow: Date.now() }
      });
    } catch (err) {
      next(err);
    }
  }

  static async createQuestionSet(req, res, next) {
    try {
      const targetEventId = req.body.eventId || req.user.eventId;
      await AuthorizationService.assertEventAccess(req.user, targetEventId);
      const set = await QuestionService.createQuestionSet({
        ...req.body,
        eventId: targetEventId
      });
      res.status(201).json({
        data: set,
        meta: { serverNow: Date.now() }
      });
    } catch (err) {
      next(err);
    }
  }

  static async updateQuestionSet(req, res, next) {
    try {
      const { id } = req.params;
      const existing = await QuestionService.getQuestionSetById(id);
      await AuthorizationService.assertQuestionSetAccess(req.user, existing);
      const set = await QuestionService.updateQuestionSet(id, req.body);
      res.json({
        data: set,
        meta: { serverNow: Date.now() }
      });
    } catch (err) {
      next(err);
    }
  }

  static async publishQuestionSet(req, res, next) {
    try {
      const { id } = req.params;
      const existing = await QuestionService.getQuestionSetById(id);
      await AuthorizationService.assertQuestionSetAccess(req.user, existing);
      const set = await QuestionService.updateQuestionSet(id, { status: 'PUBLISHED' });
      res.json({
        data: set,
        meta: { serverNow: Date.now() }
      });
    } catch (err) {
      next(err);
    }
  }

  static async deleteQuestionSet(req, res, next) {
    try {
      const { id } = req.params;
      const existing = await QuestionService.getQuestionSetById(id);
      await AuthorizationService.assertQuestionSetAccess(req.user, existing);
      const result = await QuestionService.deleteQuestionSet(id);
      res.json({
        data: result,
        meta: { serverNow: Date.now() }
      });
    } catch (err) {
      next(err);
    }
  }

  // Audit
  static async getAuditLogs(req, res, next) {
    try {
      const targetEventId = req.query.eventId || req.user.eventId;
      await AuthorizationService.assertEventAccess(req.user, targetEventId);
      const { sessionId, limit, cursor } = req.query;
      const logs = await AuditService.getAuditEvents({
        eventId: targetEventId,
        sessionId,
        limit: limit ? Number(limit) : 50,
        cursor
      });
      res.json({
        data: logs,
        meta: { serverNow: Date.now() }
      });
    } catch (err) {
      next(err);
    }
  }

  // CSV
  static async exportLeaderboardCsv(req, res, next) {
    try {
      const targetEventId = req.query.eventId || req.user.eventId;
      await AuthorizationService.assertEventAccess(req.user, targetEventId);
      const { filename, csvContent } = await LeaderboardService.getLeaderboardCsv({
        eventId: targetEventId
      });
      res.setHeader('Content-Type', 'text/csv; charset=utf-8');
      res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
      res.send(csvContent);
    } catch (err) {
      next(err);
    }
  }

  // Award Resolution
  static async createAwardResolution(req, res, next) {
    try {
      const targetEventId = req.body.eventId || req.user.eventId;
      await AuthorizationService.assertEventAccess(req.user, targetEventId);
      const { participantIds, decision, reason } = req.body;
      const award = await AwardResolution.create({
        eventId: targetEventId,
        participantIds,
        decision,
        reason,
        decidedBy: req.user.actorId
      });

      await AuditEvent.create({
        eventId: targetEventId,
        actorId: String(req.user.actorId),
        action: 'AWARD_RESOLUTION_RECORDED',
        reason,
        metadata: { decision, participantIds }
      });
      res.status(201).json({
        data: award,
        meta: { serverNow: Date.now() }
      });
    } catch (err) {
      next(err);
    }
  }
}
