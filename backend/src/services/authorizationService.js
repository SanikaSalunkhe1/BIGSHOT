import { Organizer, Event, GameSession, Participant, QuestionSet, QuestionVersion, Result } from '../models/index.js';
import { ACTOR_TYPES } from '../config/constants.js';
import { AppError } from '../errors/AppError.js';

export class AuthorizationService {
  /**
   * Asserts the actor has access to the specified event.
   */
  static async assertEventAccess(actor, eventId) {
    if (!actor || !eventId) {
      throw AppError.forbidden('Missing actor or event identifier');
    }

    const targetEventIdStr = String(eventId);

    if (actor.actorType === ACTOR_TYPES.HOST || actor.actorType === ACTOR_TYPES.ADMIN) {
      const organizer = await Organizer.findById(actor.actorId);
      if (!organizer) {
        throw AppError.forbidden('Organizer not found');
      }

      const hasAccess = organizer.eventIds.some(eId => String(eId) === targetEventIdStr);
      if (!hasAccess) {
        throw AppError.notFound('Resource not found'); 
      }
    } else if (actor.actorType === ACTOR_TYPES.PLAYER) {
      if (String(actor.eventId) !== targetEventIdStr) {
        throw AppError.notFound('Resource not found');
      }
    } else {
      throw AppError.unauthorized('Invalid actor type');
    }
  }

  /**
   * Asserts the actor has access to the session.
   */
  static async assertSessionAccess(actor, session) {
    if (!session) throw AppError.notFound('Session not found');
    await this.assertEventAccess(actor, session.eventId);

    if (actor.actorType === ACTOR_TYPES.PLAYER) {
      if (String(actor.gameSessionId) !== String(session._id)) {
        throw AppError.notFound('Session not found');
      }
      const isSeated = session.seats.some(s => String(s.participantId) === String(actor.participantId)) || String(session.bigShotParticipantId) === String(actor.participantId);
      if (!isSeated) {
        throw AppError.notFound('Session not found');
      }
    }
  }

  /**
   * Asserts the actor has access to the participant.
   */
  static async assertParticipantAccess(actor, participant) {
    if (!participant) throw AppError.notFound('Participant not found');
    await this.assertEventAccess(actor, participant.eventId);
  }

  /**
   * Asserts the actor has access to the question set.
   */
  static async assertQuestionSetAccess(actor, questionSet) {
    if (!questionSet) throw AppError.notFound('Question set not found');
    await this.assertEventAccess(actor, questionSet.eventId);
  }
  
  /**
   * Asserts the actor has access to the question.
   */
  static async assertQuestionAccess(actor, question) {
    if (!question) throw AppError.notFound('Question not found');
    await this.assertEventAccess(actor, question.eventId);
  }

  /**
   * Asserts the actor has access to the result.
   */
  static async assertResultAccess(actor, result) {
    if (!result) throw AppError.notFound('Result not found');
    await this.assertEventAccess(actor, result.eventId);
  }
}
