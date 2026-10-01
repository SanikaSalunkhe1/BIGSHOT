import { OutboxService } from '../services/outboxService.js';
import { broadcastOutboxEvent } from '../sockets/socketServer.js';
import { logger } from '../utils/logger.js';

let isRunning = false;
let intervalTimer = null;

export async function processOutbox() {
  if (isRunning) return;
  isRunning = true;

  try {
    const pendingEvents = await OutboxService.fetchPendingEvents(50);

    for (const event of pendingEvents) {
      try {
        await broadcastOutboxEvent(event);
        await OutboxService.markPublished(event._id);
      } catch (err) {
        logger.error('Failed to dispatch outbox event', { eventId: event._id, error: err.message });
        await OutboxService.markAttemptFailed(event._id, event.attempts);
      }
    }
  } catch (err) {
    logger.error('Error in outbox worker loop', { error: err.message });
  } finally {
    isRunning = false;
  }
}

export function startOutboxWorker(intervalMs = 300) {
  if (intervalTimer) return;
  intervalTimer = setInterval(processOutbox, intervalMs);
  logger.info('Outbox worker started', { intervalMs });
}

export function stopOutboxWorker() {
  if (intervalTimer) {
    clearInterval(intervalTimer);
    intervalTimer = null;
    logger.info('Outbox worker stopped');
  }
}
