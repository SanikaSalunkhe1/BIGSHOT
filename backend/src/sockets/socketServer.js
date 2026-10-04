import { Server } from 'socket.io';
import cookie from 'cookie';
import { AuthService } from '../services/authService.js';
import { GameSession, RoundAttempt, Response, Guess, Event } from '../models/index.js';
import { projectPlayerSnapshot, projectHostSnapshot } from '../serializers/projectionSerializer.js';
import { ACTOR_TYPES } from '../config/constants.js';
import { AuthorizationService } from '../services/authorizationService.js';
import { logger } from '../utils/logger.js';

let io = null;

export function initializeSocketServer(httpServer, corsOrigin = '*') {
  io = new Server(httpServer, {
    cors: {
      origin: corsOrigin,
      credentials: true
    },
    pingInterval: 10000,
    pingTimeout: 5000
  });

  // Socket authentication middleware
  io.use(async (socket, next) => {
    try {
      let token = socket.handshake.auth?.token;

      if (!token && socket.handshake.headers?.cookie) {
        const parsedCookies = cookie.parse(socket.handshake.headers.cookie);
        token = parsedCookies.bs_session;
      }

      if (token) {
        const user = await AuthService.verifyToken(token);
        if (user) {
          socket.user = user;
        }
      }

      // Allow public connections for spectator display / public leaderboard
      next();
    } catch (err) {
      next(err);
    }
  });

  io.on('connection', (socket) => {
    const user = socket.user;
    logger.debug('Socket connected', { socketId: socket.id, actorType: user?.actorType });

    // Join public event channel
    socket.on('event.subscribe', ({ eventId }) => {
      if (eventId) {
        socket.join(`event:${eventId}:public`);
        logger.debug('Socket joined public event room', { socketId: socket.id, eventId });
      }
    });

    // Session subscription
    socket.on('session.subscribe', async ({ sessionId }, callback) => {
      try {
        if (!sessionId) {
          if (callback) callback({ error: 'sessionId required' });
          return;
        }

        const session = await GameSession.findById(sessionId);
        if (!session) {
          if (callback) callback({ error: 'Session not found' });
          return;
        }

        // Check authorization
        if (user && (user.actorType === ACTOR_TYPES.HOST || user.actorType === ACTOR_TYPES.ADMIN)) {
          socket.join(`session:${sessionId}:host`);
          if (callback) callback({ success: true, role: 'HOST' });
        } else if (user && user.actorType === ACTOR_TYPES.PLAYER) {
          if (String(user.gameSessionId) === String(sessionId)) {
            socket.join(`session:${sessionId}:player:${user.participantId}`);
            if (callback) callback({ success: true, role: 'PLAYER' });
          } else {
            if (callback) callback({ error: 'Not assigned to this session' });
          }
        } else {
          if (callback) callback({ error: 'Authentication required' });
        }
      } catch (err) {
        if (callback) callback({ error: err.message });
      }
    });

    // Clock sync
    socket.on('clock.ping', (data, callback) => {
      const serverNow = Date.now();
      if (callback) {
        callback({
          clientSentAt: data?.clientSentAt || null,
          serverNow
        });
      }
    });

    // Resync request
    socket.on('session.resync', async ({ sessionId }, callback) => {
      try {
        if (!sessionId) return;
        const session = await GameSession.findById(sessionId);
        if (!session) return;

        let currentAttempt = null;
        let settlement = null;
        if (session.currentRoundAttemptId) {
          currentAttempt = await RoundAttempt.findById(session.currentRoundAttemptId);
          settlement = await Guess.findOne({ roundAttemptId: session.currentRoundAttemptId });
        }

        if (user && (user.actorType === ACTOR_TYPES.HOST || user.actorType === ACTOR_TYPES.ADMIN)) {
          const responses = currentAttempt
            ? await Response.find({ sessionId: session._id, roundAttemptId: currentAttempt._id })
            : [];
          const allAttempts = await RoundAttempt.find({ sessionId: session._id });

          const snapshot = projectHostSnapshot({
            session,
            currentRoundAttempt: currentAttempt,
            responses,
            settlement,
            allRoundAttempts: allAttempts
          });

          if (callback) callback({ snapshot });
        } else if (user && user.actorType === ACTOR_TYPES.PLAYER) {
          const ownResponse = currentAttempt
            ? await Response.findOne({
                sessionId: session._id,
                roundAttemptId: currentAttempt._id,
                participantId: user.participantId
              })
            : null;

          const snapshot = projectPlayerSnapshot({
            session,
            currentRoundAttempt: currentAttempt,
            participantId: user.participantId,
            settlement,
            ownResponse
          });

          if (callback) callback({ snapshot });
        }
      } catch (err) {
        if (callback) callback({ error: err.message });
      }
    });

    socket.on('disconnect', () => {
      logger.debug('Socket disconnected', { socketId: socket.id });
    });
  });

  return io;
}

export function getSocketServer() {
  return io;
}

/**
 * Dispatches an outbox event to appropriate socket rooms.
 */
export async function broadcastOutboxEvent(outboxEvent) {
  if (!io) return;

  const { aggregateId, eventType, stateVersion } = outboxEvent;
  const serverNow = Date.now();

  if (eventType === 'LEADERBOARD_UPDATED') {
    // Broadcast to public event room
    io.to(`event:${aggregateId}:public`).emit('leaderboard.updated', {
      eventId: aggregateId,
      stateVersion,
      serverNow
    });
    return;
  }

  if (eventType === 'PLAYER_CREDENTIAL_REVOKED') {
    const { participantId } = outboxEvent.payload;
    io.to(`session:${aggregateId}:player:${participantId}`).emit('credential.revoked', { reason: 'Credentials rotated' });
    io.in(`session:${aggregateId}:player:${participantId}`).disconnectSockets(true);
    return;
  }

  if (eventType === 'SERVICE_RECOVERING') {
    io.to(`session:${aggregateId}:host`).emit('service.recovering', { reason: outboxEvent.payload?.reason });
    // Not returning here so that it falls through and sends the updated paused snapshot
  }

  // Load session
  const session = await GameSession.findById(aggregateId);
  if (!session) return;

  let currentAttempt = null;
  let settlement = null;
  if (session.currentRoundAttemptId) {
    currentAttempt = await RoundAttempt.findById(session.currentRoundAttemptId);
    settlement = await Guess.findOne({ roundAttemptId: session.currentRoundAttemptId });
  }

  // 1. Broadcast to host room
  const responses = currentAttempt
    ? await Response.find({ sessionId: session._id, roundAttemptId: currentAttempt._id })
    : [];
  const allAttempts = await RoundAttempt.find({ sessionId: session._id });

  const hostSnapshot = projectHostSnapshot({
    session,
    currentRoundAttempt: currentAttempt,
    responses,
    settlement,
    allRoundAttempts: allAttempts
  });

  io.to(`session:${session._id}:host`).emit('session.snapshot', {
    type: 'session.snapshot',
    sessionId: String(session._id),
    stateVersion: session.stateVersion,
    serverNow,
    payload: hostSnapshot
  });

  // 2. Broadcast individualized role-safe snapshot to each player seat
  for (const seat of session.seats) {
    const ownResponse = currentAttempt
      ? await Response.findOne({
          sessionId: session._id,
          roundAttemptId: currentAttempt._id,
          participantId: seat.participantId
        })
      : null;

    const playerSnapshot = projectPlayerSnapshot({
      session,
      currentRoundAttempt: currentAttempt,
      participantId: seat.participantId,
      settlement,
      ownResponse
    });

    io.to(`session:${session._id}:player:${seat.participantId}`).emit('session.snapshot', {
      type: 'session.snapshot',
      sessionId: String(session._id),
      stateVersion: session.stateVersion,
      serverNow,
      payload: playerSnapshot
    });
  }
}
