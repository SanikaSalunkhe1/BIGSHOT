import { Participant, Event } from '../models/index.js';
import { AppError } from '../errors/AppError.js';
import { logger } from '../utils/logger.js';

export class ParticipantService {
  /**
   * Calculates the next serial participant code for an event (e.g. P001, P002, ..., P010).
   */
  static async getNextParticipantCode(eventId) {
    let event = null;
    if (eventId) {
      event = await Event.findById(eventId);
    } else {
      event = await Event.findOne({ status: 'ACTIVE' });
    }
    if (!event) return 'P001';

    const participants = await Participant.find({ eventId: event._id }, { participantCode: 1 });
    let maxNum = 0;
    for (const p of participants) {
      const match = p.participantCode?.match(/^P(\d+)$/i);
      if (match) {
        const num = parseInt(match[1], 10);
        if (!isNaN(num) && num > maxNum) {
          maxNum = num;
        }
      }
    }
    const nextNum = maxNum + 1;
    return `P${String(nextNum).padStart(3, '0')}`;
  }

  /**
   * Registers a participant. Auto-generates serial code if not provided.
   */
  static async registerParticipant({ eventId, participantCode, name, displayName, college, privateContact }) {
    let event = null;
    if (eventId) {
      event = await Event.findById(eventId);
    } else {
      event = await Event.findOne({ status: 'ACTIVE' });
    }

    if (!event) {
      throw AppError.notFound('Active event not found');
    }

    let normalizedCode = participantCode ? participantCode.trim().toUpperCase() : null;
    if (!normalizedCode) {
      normalizedCode = await ParticipantService.getNextParticipantCode(event._id);
    }

    // Check duplicate
    const existing = await Participant.findOne({ eventId: event._id, participantCode: normalizedCode });
    if (existing) {
      throw AppError.duplicateParticipant(`Participant code '${normalizedCode}' is already registered`);
    }

    const effectiveDisplayName = displayName?.trim() || name.trim().split(' ')[0] || normalizedCode;

    const participant = await Participant.create({
      eventId: event._id,
      participantCode: normalizedCode,
      name: name.trim(),
      displayName: effectiveDisplayName,
      college: college?.trim(),
      privateContact: privateContact?.trim()
    });

    logger.info('Registered participant', { participantId: participant._id, code: normalizedCode, eventId: event._id });

    return participant;
  }

  /**
   * Searches participants with optional waiting pool / status filtering.
   */
  static async searchParticipants({ eventId, query, waitingOnly = false, limit = 50, cursor = null }) {
    const filter = {};
    if (eventId) {
      filter.eventId = eventId;
    }

    if (waitingOnly) {
      filter.activeSessionId = null;
      filter.completedScoredSessionId = null;
    }

    if (query) {
      const sanitized = query.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      filter.$or = [
        { participantCode: new RegExp(sanitized, 'i') },
        { displayName: new RegExp(sanitized, 'i') },
        { name: new RegExp(sanitized, 'i') }
      ];
    }

    if (cursor) {
      filter._id = { $gt: cursor };
    }

    const participants = await Participant.find(filter)
      .sort({ _id: 1 })
      .limit(Math.min(Number(limit) || 50, 100));

    return participants;
  }

  /**
   * Retrieves participant by ID.
   */
  static async getParticipantById(id) {
    const participant = await Participant.findById(id);
    if (!participant) {
      throw AppError.notFound('Participant not found');
    }
    return participant;
  }

  /**
   * Updates participant details (admin action).
   */
  static async updateParticipant(id, { name, displayName, college }) {
    const participant = await Participant.findById(id);
    if (!participant) {
      throw AppError.notFound('Participant not found');
    }

    if (name) participant.name = name.trim();
    if (displayName) participant.displayName = displayName.trim();
    if (college !== undefined) participant.college = college?.trim() || null;

    await participant.save();
    return participant;
  }

  /**
   * Deletes a participant if they have no active session or completed scored sessions.
   */
  static async deleteParticipant(id) {
    const participant = await Participant.findById(id);
    if (!participant) {
      throw AppError.notFound('Participant not found');
    }

    if (participant.activeSessionId) {
      throw AppError.phaseConflict(`Cannot delete participant ${participant.participantCode}: currently in active game session`);
    }

    if (participant.completedScoredSessionId) {
      throw AppError.phaseConflict(`Cannot delete participant ${participant.participantCode}: scored results already exist`);
    }

    await Participant.findByIdAndDelete(id);
    logger.info('Participant deleted', { participantId: id, code: participant.participantCode });
    return { deleted: true, participantId: id };
  }
}
