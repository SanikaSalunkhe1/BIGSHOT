import { GameSession, RoundAttempt, Response, Guess, CommandReceipt } from '../models/index.js';
import { GameplayService } from '../services/gameplayService.js';
import { SessionService } from '../services/sessionService.js';
import { projectPlayerSnapshot, projectHostSnapshot } from '../serializers/projectionSerializer.js';
import { ACTOR_TYPES, PHASES } from '../config/constants.js';
import { AppError } from '../errors/AppError.js';
import { AuthorizationService } from '../services/authorizationService.js';

export class GameplayController {
  static async getPlayerActiveSession(req, res, next) {
    try {
      const { participantId, gameSessionId } = req.user;
      if (!gameSessionId) {
        throw AppError.notFound('No active session associated with this player token');
      }

      const session = await GameSession.findById(gameSessionId);
      if (!session) {
        throw AppError.notFound('Session not found');
      }

      let currentAttempt = null;
      let settlement = null;
      let ownResponse = null;

      if (session.currentRoundAttemptId) {
        currentAttempt = await RoundAttempt.findById(session.currentRoundAttemptId);
        settlement = await Guess.findOne({ roundAttemptId: session.currentRoundAttemptId });
        ownResponse = await Response.findOne({
          sessionId: session._id,
          roundAttemptId: session.currentRoundAttemptId,
          participantId
        });
      }

      const projection = projectPlayerSnapshot({
        session,
        currentRoundAttempt: currentAttempt,
        participantId,
        settlement,
        ownResponse
      });

      res.json({
        data: projection,
        meta: {
          serverNow: Date.now(),
          stateVersion: session.stateVersion
        }
      });
    } catch (err) {
      next(err);
    }
  }

  static async getSessionSnapshot(req, res, next) {
    try {
      const { id } = req.params;
      const session = await GameSession.findById(id);
      if (!session) {
        throw AppError.notFound('Session not found');
      }
      await AuthorizationService.assertSessionAccess(req.user, session);
      await AuthorizationService.assertSessionAccess(req.user, session);

      let currentAttempt = null;
      let settlement = null;

      if (session.currentRoundAttemptId) {
        currentAttempt = await RoundAttempt.findById(session.currentRoundAttemptId);
        settlement = await Guess.findOne({ roundAttemptId: session.currentRoundAttemptId });
      }

      let projection;
      if (req.user.actorType === ACTOR_TYPES.HOST || req.user.actorType === ACTOR_TYPES.ADMIN) {
        const responses = currentAttempt
          ? await Response.find({ sessionId: session._id, roundAttemptId: currentAttempt._id })
          : [];
        const allAttempts = await RoundAttempt.find({ sessionId: session._id });

        projection = projectHostSnapshot({
          session,
          currentRoundAttempt: currentAttempt,
          responses,
          settlement,
          allRoundAttempts: allAttempts
        });
      } else {
        const ownResponse = currentAttempt
          ? await Response.findOne({
              sessionId: session._id,
              roundAttemptId: currentAttempt._id,
              participantId: req.user.participantId
            })
          : null;

        projection = projectPlayerSnapshot({
          session,
          currentRoundAttempt: currentAttempt,
          participantId: req.user.participantId,
          settlement,
          ownResponse
        });
      }

      res.json({
        data: projection,
        meta: {
          serverNow: Date.now(),
          stateVersion: session.stateVersion
        }
      });
    } catch (err) {
      next(err);
    }
  }

  static async setReady(req, res, next) {
    try {
      const { id } = req.params;
      const { ready } = req.body;
      const participantId = req.user.participantId;

      const session = await SessionService.setPlayerReady({
        sessionId: id,
        participantId,
        ready
      });

      res.json({
        data: { ready: Boolean(ready), sessionId: String(session._id) },
        meta: { serverNow: Date.now(), stateVersion: session.stateVersion }
      });
    } catch (err) {
      next(err);
    }
  }

  static async submitAnswer(req, res, next) {
    try {
      const { id } = req.params;
      const { commandId, roundAttemptId, optionId } = req.body;
      const participantId = req.user.participantId;

      const result = await GameplayService.submitAnswer({
        sessionId: id,
        roundAttemptId,
        participantId,
        optionId,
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

  static async submitGuess(req, res, next) {
    try {
      const { id } = req.params;
      const { commandId, roundAttemptId, targetParticipantId } = req.body;
      const participantId = req.user.participantId;

      const result = await GameplayService.submitGuess({
        sessionId: id,
        roundAttemptId,
        bigShotParticipantId: participantId,
        targetParticipantId,
        commandId,
        actorId: participantId
      });

      res.json({
        data: result,
        meta: { serverNow: Date.now(), stateVersion: result.stateVersion }
      });
    } catch (err) {
      next(err);
    }
  }
}
