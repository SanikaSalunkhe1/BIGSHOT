import { AuthService } from '../services/authService.js';
import { Organizer, Participant, Event } from '../models/index.js';
import { ACTOR_TYPES } from '../config/constants.js';
import { AppError } from '../errors/AppError.js';

export class AuthController {
  static async login(req, res, next) {
    try {
      const { email, password } = req.body;
      const result = await AuthService.loginOrganizer({ email, password });

      // Set secure cookie
      res.cookie('bs_session', result.token, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'lax',
        expires: result.expiresAt
      });

      res.json({
        data: {
          token: result.token,
          expiresAt: result.expiresAt.toISOString(),
          organizer: result.organizer
        },
        meta: { serverNow: Date.now() }
      });
    } catch (err) {
      next(err);
    }
  }

  static async adminLogin(req, res, next) {
    try {
      const { adminKey, key } = req.body || {};
      const secretKey = adminKey || key;
      if (!secretKey || typeof secretKey !== 'string' || !secretKey.trim()) {
        throw AppError.unauthorized('Admin key is required');
      }

      const result = await AuthService.loginAdmin({ adminKey: secretKey });

      res.cookie('bs_session', result.token, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'lax',
        expires: result.expiresAt
      });

      res.json({
        data: {
          token: result.token,
          expiresAt: result.expiresAt.toISOString(),
          admin: result.admin
        },
        meta: { serverNow: Date.now() }
      });
    } catch (err) {
      next(err);
    }
  }

  static async playerLogin(req, res, next) {
    try {
      const { roomCode, participantCode, claimSecret, entryKey } = req.body;
      const result = await AuthService.claimPlayerSeat({ roomCode, participantCode, claimSecret, entryKey });

      res.cookie('bs_session', result.token, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'lax',
        expires: result.expiresAt
      });

      res.json({
        data: {
          token: result.token,
          expiresAt: result.expiresAt.toISOString(),
          player: result.player
        },
        meta: { serverNow: Date.now() }
      });
    } catch (err) {
      next(err);
    }
  }

  static async claimSeat(req, res, next) {
    return AuthController.playerLogin(req, res, next);
  }

  static async getMe(req, res, next) {
    try {
      const user = req.user;
      let details = null;

      if (user.actorType === ACTOR_TYPES.HOST || user.actorType === ACTOR_TYPES.ADMIN) {
        const organizer = await Organizer.findById(user.actorId).select('-passwordHash');
        details = organizer || { role: user.actorType };
      } else if (user.actorType === ACTOR_TYPES.PLAYER) {
        const participant = await Participant.findById(user.participantId).select('-privateContact');
        details = participant;
      }

      res.json({
        data: {
          actorType: user.actorType,
          role: user.actorType,
          actorId: user.actorId,
          eventId: user.eventId,
          gameSessionId: user.gameSessionId,
          participantId: user.participantId,
          details,
          organizer: (user.actorType === ACTOR_TYPES.HOST || user.actorType === ACTOR_TYPES.ADMIN) ? details : undefined,
          player: user.actorType === ACTOR_TYPES.PLAYER ? details : undefined
        },
        meta: { serverNow: Date.now() }
      });
    } catch (err) {
      next(err);
    }
  }

  static async logout(req, res, next) {
    try {
      const token = req.cookies?.bs_session || req.headers.authorization?.replace('Bearer ', '');
      if (token) {
        await AuthService.revokeToken(token);
      }
      res.clearCookie('bs_session');
      res.json({
        data: { loggedOut: true },
        meta: { serverNow: Date.now() }
      });
    } catch (err) {
      next(err);
    }
  }
}
