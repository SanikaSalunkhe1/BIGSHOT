import bcrypt from 'bcryptjs';
import { Organizer, AuthSession, Participant, GameSession, SeatClaim, Event, Outbox } from '../models/index.js';
import { ACTOR_TYPES, PHASES } from '../config/constants.js';
import { config } from '../config/env.js';
import { AppError } from '../errors/AppError.js';
import { sha256, generateSecureToken, timingSafeEqual } from '../utils/crypto.js';
import { logger } from '../utils/logger.js';

export class AuthService {
  /**
   * Dedicated Admin Login using the Admin Key environment variable.
   * Compares the key securely in constant time.
   */
  static async loginAdmin({ adminKey }) {
    if (!adminKey || typeof adminKey !== 'string' || !adminKey.trim()) {
      throw AppError.unauthorized('Admin key is required');
    }

    if (!config.ADMIN_KEY) {
      throw AppError.unauthorized('Admin key configuration is missing');
    }

    const matches = timingSafeEqual(adminKey.trim(), config.ADMIN_KEY.trim());
    if (!matches) {
      throw AppError.unauthorized('Invalid admin key');
    }

    // Associate session with active event and admin identity
    const event = await Event.findOne({ status: 'ACTIVE' }) || await Event.findOne();
    const adminOrganizer = await Organizer.findOne({ role: ACTOR_TYPES.ADMIN, enabled: true });
    const actorId = adminOrganizer ? adminOrganizer._id : (event ? event._id : 'system-admin');

    const token = generateSecureToken(32);
    const tokenHash = sha256(token);
    const expiresAt = new Date(Date.now() + 12 * 60 * 60 * 1000); // 12 hours

    await AuthSession.create({
      tokenHash,
      actorType: ACTOR_TYPES.ADMIN,
      actorId,
      eventId: event ? event._id : null,
      generation: adminOrganizer?.credentialVersion || 1,
      expiresAt
    });

    // Log safely without leaking the admin key
    logger.info('Admin authenticated successfully via Admin Key', {
      role: ACTOR_TYPES.ADMIN,
      eventId: event?._id
    });

    return {
      token,
      expiresAt,
      admin: {
        id: String(actorId),
        role: ACTOR_TYPES.ADMIN,
        eventId: event ? String(event._id) : null,
        eventSlug: event?.slug || null
      }
    };
  }

  /**
   * Logs in a host or admin organizer.
   */
  static async loginOrganizer({ email, password }) {
    const normalizedEmail = email.trim().toLowerCase();
    const organizer = await Organizer.findOne({ emailNormalized: normalizedEmail, enabled: true });

    if (!organizer) {
      throw AppError.unauthorized('Invalid email or password');
    }

    const matches = await bcrypt.compare(password, organizer.passwordHash);
    if (!matches) {
      throw AppError.unauthorized('Invalid email or password');
    }

    // Default to first event or active event
    const eventId = organizer.eventIds?.[0] || null;
    let event = null;
    if (eventId) {
      event = await Event.findById(eventId);
    } else {
      event = await Event.findOne({ status: 'ACTIVE' });
    }

    if (!event) {
      throw AppError.forbidden('No active event associated with this organizer');
    }

    // Create session token
    const token = generateSecureToken(32);
    const tokenHash = sha256(token);
    const expiresAt = new Date(Date.now() + 12 * 60 * 60 * 1000); // 12 hours

    await AuthSession.create({
      tokenHash,
      actorType: organizer.role,
      actorId: organizer._id,
      eventId: event._id,
      generation: organizer.credentialVersion || 1,
      expiresAt
    });

    logger.info('Organizer logged in', { organizerId: organizer._id, role: organizer.role, eventId: event._id });

    return {
      token,
      expiresAt,
      organizer: {
        id: String(organizer._id),
        email: organizer.emailNormalized,
        role: organizer.role,
        eventId: String(event._id),
        eventSlug: event.slug
      }
    };
  }

  /**
   * Claims a player seat using roomCode + participantCode + claimSecret/entryKey.
   */
  static async claimPlayerSeat({ roomCode, participantCode, claimSecret, entryKey }) {
    const rawSecret = (claimSecret || entryKey || '').trim();
    if (!roomCode || !participantCode) {
      throw AppError.invalidCredential('Room code and participant code are required');
    }

    const session = await GameSession.findOne({ publicCode: roomCode.trim().toUpperCase() });
    if (!session) {
      throw AppError.invalidCredential('Room not found');
    }

    if (session.phase === PHASES.CANCELLED) {
      throw AppError.phaseConflict('Cannot join a cancelled session');
    }

    const normalizedCode = participantCode.trim().toUpperCase();
    const participant = await Participant.findOne({
      eventId: session.eventId,
      participantCode: normalizedCode
    });

    if (!participant) {
      throw AppError.invalidCredential('Participant not registered');
    }

    // Verify participant is seated in this room
    const seat = session.seats.find(s => String(s.participantId) === String(participant._id));
    if (!seat) {
      throw AppError.seatUnavailable('Participant is not assigned to this session');
    }

    // If a claim secret was provided, verify it against SeatClaim
    if (rawSecret) {
      const claimSecretHash = sha256(rawSecret);
      const seatClaim = await SeatClaim.findOne({
        sessionId: session._id,
        participantId: participant._id,
        claimSecretHash
      });

      if (!seatClaim) {
        throw AppError.invalidCredential('Invalid claim secret');
      }

      if (seatClaim.expiresAt < new Date()) {
        throw AppError.invalidCredential('Claim secret has expired');
      }

      // Mark claim consumed
      seatClaim.consumedAt = new Date();
      await seatClaim.save();
    }

    // Invalidate existing sessions for this seat if generation changed
    const generation = seat.credentialGeneration || 1;

    // Create player auth session
    const token = generateSecureToken(32);
    const tokenHash = sha256(token);
    const expiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000); // 24 hours

    await AuthSession.create({
      tokenHash,
      actorType: ACTOR_TYPES.PLAYER,
      actorId: participant._id,
      participantId: participant._id,
      gameSessionId: session._id,
      eventId: session.eventId,
      generation,
      expiresAt
    });

    logger.info('Player claimed seat', {
      participantId: participant._id,
      sessionId: session._id,
      roomCode: session.publicCode
    });

    try {
      session.stateVersion += 1;
      await session.save();
      await Outbox.create([{
        aggregateId: String(session._id),
        stateVersion: session.stateVersion,
        eventType: 'SESSION_UPDATED',
        payload: { phase: session.phase }
      }]);
    } catch (err) {
      logger.error('Failed to dispatch outbox event after claim seat', { error: err.message });
    }

    return {
      token,
      expiresAt,
      player: {
        participantId: String(participant._id),
        participantCode: participant.participantCode,
        displayName: participant.displayName,
        sessionId: String(session._id),
        roomCode: session.publicCode,
        eventId: String(session.eventId),
        isBigShot: String(participant._id) === String(session.bigShotParticipantId),
        role: ACTOR_TYPES.PLAYER
      }
    };
  }

  /**
   * Verifies an auth token from Cookie or Authorization header.
   */
  static async verifyToken(token) {
    if (!token) {
      return null;
    }

    const tokenHash = sha256(token);
    const authSession = await AuthSession.findOne({
      tokenHash,
      revokedAt: null,
      expiresAt: { $gt: new Date() }
    });

    if (!authSession) {
      return null;
    }

    return {
      actorType: authSession.actorType,
      actorId: String(authSession.actorId),
      participantId: authSession.participantId ? String(authSession.participantId) : null,
      gameSessionId: authSession.gameSessionId ? String(authSession.gameSessionId) : null,
      eventId: String(authSession.eventId),
      generation: authSession.generation
    };
  }

  /**
   * Revokes a session token (Logout).
   */
  static async revokeToken(token) {
    if (!token) return;
    const tokenHash = sha256(token);
    await AuthSession.updateOne({ tokenHash }, { revokedAt: new Date() });
  }
}
