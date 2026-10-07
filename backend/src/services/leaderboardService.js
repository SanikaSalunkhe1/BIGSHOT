import { Result, Event, Participant } from '../models/index.js';
import { calculateCompetitionRanks, compareMetrics } from '../game/engine.js';
import { generateLeaderboardCsv } from '../utils/csv.js';
import { AppError } from '../errors/AppError.js';

export class LeaderboardService {
  /**
   * Retrieves live ranked leaderboard rows for an event.
   */
  static async getLeaderboard({ eventId = null, eventSlug = null }) {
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

    return {
      event,
      rankedRows,
      leaderboardVersion: event.leaderboardVersion
    };
  }

  /**
   * Generates public CSV export for event leaderboard.
   */
  static async getLeaderboardCsv({ eventId = null, eventSlug = null }) {
    const { event, rankedRows } = await LeaderboardService.getLeaderboard({ eventId, eventSlug });
    const csvContent = generateLeaderboardCsv(rankedRows);
    const filename = `leaderboard-${event.slug}-${Date.now()}.csv`;

    return {
      filename,
      csvContent
    };
  }
}
