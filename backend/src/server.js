import http from 'http';
import { createApp } from './app.js';
import { config } from './config/env.js';
import { connectDatabase, disconnectDatabase } from './config/db.js';
import { initializeSocketServer } from './sockets/socketServer.js';
import { startDeadlineWorker, stopDeadlineWorker } from './jobs/deadlineWorker.js';
import { startOutboxWorker, stopOutboxWorker } from './jobs/outboxWorker.js';
import { GameSession, AuditEvent } from './models/index.js';
import { PHASES } from './config/constants.js';
import { logger } from './utils/logger.js';

let server = null;
let isShuttingDown = false;

/**
 * Runs startup recovery to safely pause in-flight games after restart.
 */
async function runStartupRecovery() {
  try {
    const activeSessions = await GameSession.find({
      phase: { $in: [PHASES.QUESTION_ACTIVE, PHASES.BIG_SHOT_GUESS] },
      paused: false
    });

    if (activeSessions.length > 0) {
      logger.warn(`Startup recovery: Pausing ${activeSessions.length} active sessions for operator review`);
      const now = new Date();

      for (const session of activeSessions) {
        session.paused = true;
        session.pauseIntervals.push({ pausedAt: now, resumedAt: null });
        session.stateVersion += 1;
        await session.save();

        await Outbox.create({
          aggregateId: String(session._id),
          stateVersion: session.stateVersion,
          eventType: 'SERVICE_RECOVERING',
          payload: { reason: 'Server restarted during active gameplay' }
        });

        await AuditEvent.create({
          eventId: session.eventId,
          sessionId: session._id,
          actorId: 'SYSTEM_STARTUP_RECOVERY',
          action: 'SESSION_PAUSED_FOR_OPERATOR_REVIEW',
          reason: 'Server restarted during active gameplay',
          beforeVersion: session.stateVersion - 1,
          afterVersion: session.stateVersion,
          timestamp: now
        });
      }
    }
  } catch (err) {
    logger.error('Startup recovery error', { error: err.message });
  }
}

async function startServer() {
  try {
    logger.info('Starting Technitude Big Shot Backend...', { nodeEnv: config.NODE_ENV, port: config.PORT });

    // Connect to MongoDB
    await connectDatabase(config.MONGODB_URI);

    // Startup recovery
    await runStartupRecovery();

    // Create App and HTTP Server
    const app = createApp();
    server = http.createServer(app);

    // Initialize Socket.IO
    initializeSocketServer(server, config.APP_ORIGIN);

    // Start background workers
    startDeadlineWorker(500);
    startOutboxWorker(300);

    server.listen(config.PORT, () => {
      logger.info(`Server listening on port ${config.PORT}`);
    });
  } catch (err) {
    logger.error('Fatal startup error', { error: err.message, stack: err.stack });
    process.exit(1);
  }
}

async function gracefulShutdown(signal) {
  if (isShuttingDown) return;
  isShuttingDown = true;
  logger.info(`Received ${signal}. Initiating graceful shutdown...`);

  // Stop background workers
  stopDeadlineWorker();
  stopOutboxWorker();

  // Close HTTP server
  if (server) {
    server.close(() => {
      logger.info('HTTP server closed');
    });
  }

  // Disconnect Database
  try {
    await disconnectDatabase();
    logger.info('Database connection closed cleanly');
  } catch (err) {
    logger.error('Error closing database connection', { error: err.message });
  }

  setTimeout(() => {
    logger.info('Shutdown complete');
    process.exit(0);
  }, 1000);
}

process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));
process.on('SIGINT', () => gracefulShutdown('SIGINT'));

if (process.env.NODE_ENV !== 'test') {
  startServer();
}
