import { Outbox } from '../models/index.js';
import { logger } from '../utils/logger.js';

export class OutboxService {
  /**
   * Fetches unpublished outbox items.
   */
  static async fetchPendingEvents(limit = 50) {
    return await Outbox.find({
      publishedAt: null,
      nextAttemptAt: { $lte: new Date() },
      attempts: { $lt: 10 }
    })
      .sort({ createdAt: 1 })
      .limit(limit);
  }

  /**
   * Marks an outbox event as published.
   */
  static async markPublished(id) {
    await Outbox.updateOne(
      { _id: id },
      { $set: { publishedAt: new Date() } }
    );
  }

  /**
   * Records a failed dispatch attempt with exponential backoff.
   */
  static async markAttemptFailed(id, attempts) {
    const nextDelay = Math.min(1000 * Math.pow(2, attempts), 30000);
    await Outbox.updateOne(
      { _id: id },
      {
        $inc: { attempts: 1 },
        $set: { nextAttemptAt: new Date(Date.now() + nextDelay) }
      }
    );
  }
}
