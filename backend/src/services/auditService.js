import { AuditEvent } from '../models/index.js';

export class AuditService {
  /**
   * Logs an append-only audit event.
   */
  static async log({ eventId, sessionId = null, actorId, action, reason = null, beforeVersion = null, afterVersion = null, commandId = null, metadata = {} }) {
    return await AuditEvent.create({
      eventId,
      sessionId,
      actorId: String(actorId),
      action,
      reason,
      beforeVersion,
      afterVersion,
      commandId,
      timestamp: new Date(),
      metadata
    });
  }

  /**
   * Fetches audit history for host/admin inspection.
   */
  static async getAuditEvents({ eventId, sessionId = null, limit = 50, cursor = null }) {
    const filter = {};
    if (eventId) filter.eventId = eventId;
    if (sessionId) filter.sessionId = sessionId;
    if (cursor) filter._id = { $lt: cursor };

    return await AuditEvent.find(filter)
      .sort({ timestamp: -1 })
      .limit(limit);
  }
}
