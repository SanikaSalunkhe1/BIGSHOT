import { AuthService } from '../services/authService.js';
import { AppError } from '../errors/AppError.js';
import { ACTOR_TYPES } from '../config/constants.js';

/**
 * Extracts and verifies auth token from Cookie or Authorization header.
 */
export async function requireAuth(req, res, next) {
  try {
    const authHeader = req.headers.authorization;
    let token = null;

    if (authHeader && authHeader.startsWith('Bearer ')) {
      token = authHeader.substring(7).trim();
    } else if (req.cookies && req.cookies.bs_session) {
      token = req.cookies.bs_session;
    }

    if (!token) {
      throw AppError.unauthorized('Authentication required');
    }

    const authContext = await AuthService.verifyToken(token);
    if (!authContext) {
      throw AppError.unauthorized('Session has expired or been revoked');
    }

    req.user = authContext;
    next();
  } catch (err) {
    next(err);
  }
}

/**
 * Requires HOST or ADMIN role.
 */
export function requireHost(req, res, next) {
  if (!req.user || (req.user.actorType !== ACTOR_TYPES.HOST && req.user.actorType !== ACTOR_TYPES.ADMIN)) {
    return next(AppError.forbidden('Host or Administrator privileges required'));
  }
  next();
}

/**
 * Requires ADMIN role.
 */
export function requireAdmin(req, res, next) {
  if (!req.user || req.user.actorType !== ACTOR_TYPES.ADMIN) {
    return next(AppError.forbidden('Administrator privileges required'));
  }
  next();
}

/**
 * Requires PLAYER role.
 */
export function requirePlayer(req, res, next) {
  if (!req.user || req.user.actorType !== ACTOR_TYPES.PLAYER) {
    return next(AppError.forbidden('Player credentials required'));
  }
  next();
}

/**
 * Requires that the authenticated player owns the seat for the session specified in params.
 */
export function requireSeatOwnership(sessionIdParam = 'id') {
  return (req, res, next) => {
    if (!req.user) {
      return next(AppError.unauthorized());
    }

    if (req.user.actorType === ACTOR_TYPES.HOST || req.user.actorType === ACTOR_TYPES.ADMIN) {
      return next(); // Hosts have access
    }

    const targetSessionId = req.params[sessionIdParam] || req.body?.sessionId;
    if (req.user.actorType === ACTOR_TYPES.PLAYER) {
      if (targetSessionId && String(req.user.gameSessionId) !== String(targetSessionId)) {
        return next(AppError.forbidden('You are not assigned to this game session'));
      }
    }

    next();
  };
}
