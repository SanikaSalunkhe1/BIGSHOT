import { Result, Event, Participant } from '../models/index.js';
import { calculateCompetitionRanks } from '../game/engine.js';
import { generateLeaderboardCsv } from '../utils/csv.js';
import { AppError } from '../errors/AppError.js';

export class LeaderboardService {
  /**
   * Retrieves live ranked leaderboard rows for an event.
   */
  static async getLeaderboard({ eventId = null, eventSlug = null, limit = 25, cursor = null }) {
    let event = null;
    if (eventId) {
      event = await Event.findById(eventId);
    } else if (eventSlug) {
      event = await Event.findOne({ slug: eventSlug.toLowerCase() });
    } else {
      event = await Event.findOne({ status: 'ACTIVE' });
    }

    if (!event) {
      throw AppError.notFound('Event not found');
    }

    // Query all valid completed results for this event
    const rawResults = await Result.find({ eventId: event._id, valid: true })
      .populate('participantId', 'participantCode displayName college')
      .lean();

    const formattedList = rawResults.map(r => ({
      resultId: String(r._id),
      sessionId: String(r.sessionId),
      participantId: String(r.participantId?._id || r.participantId),
      participantCode: r.participantId?.participantCode || 'UNKNOWN',
      displayName: r.participantId?.displayName || 'Unknown Participant',
      college: r.participantId?.college || null,
      finalLives: r.finalLives,
      correctCount: r.correctCount,
      totalTimeMs: r.totalTimeMs,
      completedAt: r.completedAt
    }));

    const rankedRows = calculateCompetitionRanks(formattedList);
    
    // Pagination logic
    const limitNum = Math.min(Number(limit) || 25, 100);
    let startIndex = 0;
    
    if (cursor) {
      const cursorIndex = rankedRows.findIndex(r => r.resultId === cursor);
      if (cursorIndex !== -1) {
        startIndex = cursorIndex + 1;
      }
    }

    const paginatedRows = rankedRows.slice(startIndex, startIndex + limitNum);
    const nextCursor = startIndex + limitNum < rankedRows.length ? paginatedRows[paginatedRows.length - 1].resultId : null;

    return {
      event,
      rankedRows: paginatedRows,
      nextCursor,
      totalRows: rankedRows.length,
      leaderboardVersion: event.leaderboardVersion
    };
  }

  /**
   * Generates public CSV export for event leaderboard.
   */
  static async getLeaderboardCsv({ eventId = null, eventSlug = null }) {
    // For CSV, fetch all rows without pagination
    const { event, rankedRows } = await LeaderboardService.getLeaderboard({ eventId, eventSlug, limit: 100000 });
    const csvContent = generateLeaderboardCsv(rankedRows);
    const filename = `leaderboard-${event.slug}-${Date.now()}.csv`;

    return {
      filename,
      csvContent
    };
  }
}
