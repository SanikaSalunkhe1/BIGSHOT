import { Event } from '../models/index.js';
import { LeaderboardService } from '../services/leaderboardService.js';
import { projectPublicEvent, projectPublicLeaderboard } from '../serializers/projectionSerializer.js';
import { AppError } from '../errors/AppError.js';

export class PublicController {
  static async getEvent(req, res, next) {
    try {
      const { slug } = req.params;
      const event = await Event.findOne({ slug: slug.toLowerCase() });
      if (!event) {
        throw AppError.notFound('Event not found');
      }

      res.json({
        data: projectPublicEvent(event),
        meta: { serverNow: Date.now() }
      });
    } catch (err) {
      next(err);
    }
  }

  static async getLeaderboard(req, res, next) {
    try {
      const { slug } = req.params;
      const { event, rankedRows } = await LeaderboardService.getLeaderboard({ eventSlug: slug });

      res.json({
        data: projectPublicLeaderboard(event, rankedRows),
        meta: {
          serverNow: Date.now(),
          standingsVersion: event.leaderboardVersion
        }
      });
    } catch (err) {
      next(err);
    }
  }
}
