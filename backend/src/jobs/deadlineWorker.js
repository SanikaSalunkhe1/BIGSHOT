import { GameSession } from '../models/index.js';
import { PHASES } from '../config/constants.js';
import { GameplayService } from '../services/gameplayService.js';
import { logger } from '../utils/logger.js';

let isRunning = false;
let intervalTimer = null;

export async function processExpiredDeadlines() {
  if (isRunning) return;
  isRunning = true;

  try {
    const now = new Date();
    // Find active sessions whose deadline has passed
    const expiredSessions = await GameSession.find({
      phase: { $in: [PHASES.QUESTION_ACTIVE, PHASES.BIG_SHOT_GUESS] },
      paused: false,
      deadlineAt: { $lte: now }
    }).limit(20);

    for (const session of expiredSessions) {
      try {
        if (session.phase === PHASES.QUESTION_ACTIVE) {
          await GameplayService.closeAnswerPhaseByTimeout({
            sessionId: session._id,
            roundAttemptId: session.currentRoundAttemptId
          });
        } else if (session.phase === PHASES.BIG_SHOT_GUESS) {
          await GameplayService.expireGuessPhase({
            sessionId: session._id,
            roundAttemptId: session.currentRoundAttemptId
          });
        }
      } catch (err) {
        logger.error('Error handling expired deadline for session', {
          sessionId: session._id,
          error: err.message
        });
      }
    }
  } catch (err) {
    logger.error('Error in deadline worker loop', { error: err.message });
  } finally {
    isRunning = false;
  }
}

export function startDeadlineWorker(intervalMs = 500) {
  if (intervalTimer) return;
  intervalTimer = setInterval(processExpiredDeadlines, intervalMs);
  logger.info('Deadline worker started', { intervalMs });
}

export function stopDeadlineWorker() {
  if (intervalTimer) {
    clearInterval(intervalTimer);
    intervalTimer = null;
    logger.info('Deadline worker stopped');
  }
}
