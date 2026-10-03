/**
 * Seat / Target Validation - Unit Tests
 *
 * Tests the authoritative server-side validation of seats and Big Shot guess
 * targets as specified in MASTER_DOCS.md (FR-09, FR-10, D06, D07).
 *
 * Coverage:
 *   Engine-level pure functions:
 *     - validateSeatMembership: seat existence check (in-session vs. not)
 *     - validateGuessTarget: ordered validation (not-in-session → self-target → zero-life)
 *     - determineEligibleTargets: eligibility set construction
 *
 *   Service-level integration (authoritative, server-side, transaction-guarded):
 *     - submitAnswer: seat membership for answer submission
 *     - submitGuess: full target pipeline (not-in-session, self, zero-life, valid)
 */

import { describe, it, expect, beforeEach, beforeAll, afterAll } from 'vitest';
import { setupTestDatabase, teardownTestDatabase, clearDatabase } from '../testHelper.js';
import { seedSyntheticEventAndData } from '../fixtures/syntheticData.js';
import { GameplayService } from '../../src/services/gameplayService.js';
import { SessionService } from '../../src/services/sessionService.js';
import { GameSession } from '../../src/models/index.js';
import { PHASES, GAME_RULES, ERROR_CODES } from '../../src/config/constants.js';
import {
  validateSeatMembership,
  validateGuessTarget,
  determineEligibleTargets
} from '../../src/game/engine.js';
import { AppError } from '../../src/errors/AppError.js';

// ─── Pure Engine Function Tests ────────────────────────────────────────────

describe('Engine: validateSeatMembership', () => {
  const seats = [
    { participantId: 'P1', currentLives: 5 },
    { participantId: 'P2', currentLives: 4 },
    { participantId: 'P3', currentLives: 0 },
  ];

  it('returns the seat object for a valid session participant', () => {
    const seat = validateSeatMembership(seats, 'P1');
    expect(seat).toBeDefined();
    expect(String(seat.participantId)).toBe('P1');
  });

  it('returns the seat for a zero-life participant (they are still a seat)', () => {
    const seat = validateSeatMembership(seats, 'P3');
    expect(seat).toBeDefined();
    expect(String(seat.participantId)).toBe('P3');
    expect(seat.currentLives).toBe(0);
  });

  it('throws FORBIDDEN for a participant ID not in this session', () => {
    expect(() => validateSeatMembership(seats, 'P999')).toThrow();
    try {
      validateSeatMembership(seats, 'NONEXISTENT');
    } catch (err) {
      expect(err).toBeInstanceOf(AppError);
      expect(err.code).toBe(ERROR_CODES.FORBIDDEN);
      expect(err.message).toMatch(/not a seat in this session/i);
    }
  });

  it('throws FORBIDDEN for an empty participant ID string', () => {
    expect(() => validateSeatMembership(seats, '')).toThrow();
  });

  it('compares IDs as strings (works with ObjectId-like strings)', () => {
    const objSeats = [
      { participantId: { toString: () => '60f1b2c3d4e5f67890123456' }, currentLives: 5 }
    ];
    const seat = validateSeatMembership(objSeats, '60f1b2c3d4e5f67890123456');
    expect(seat).toBeDefined();
  });
});

// ─── Pure Engine Function Tests ────────────────────────────────────────────

describe('Engine: validateGuessTarget', () => {
  const bigShotId = 'BS';
  const seats = [
    { participantId: 'BS',   currentLives: 5 },  // Big Shot
    { participantId: 'P2',   currentLives: 5 },  // valid target
    { participantId: 'P3',   currentLives: 0 },  // eliminated/zero-life
    { participantId: 'P4',   currentLives: 3 },  // valid target
    { participantId: 'P5',   currentLives: 5 },  // valid target
    { participantId: 'P6',   currentLives: 5 },  // valid target
  ];

  it('returns the target seat for a valid eligible target', () => {
    const seat = validateGuessTarget({ seats, bigShotParticipantId: bigShotId, targetParticipantId: 'P2' });
    expect(seat).toBeDefined();
    expect(String(seat.participantId)).toBe('P2');
    expect(seat.currentLives).toBeGreaterThan(0);
  });

  it('throws INVALID_TARGET when target is not in the session at all (fake / cross-room ID)', () => {
    expect(() =>
      validateGuessTarget({ seats, bigShotParticipantId: bigShotId, targetParticipantId: '60f1b2c3d4e5f67890123456' })
    ).toThrow();

    try {
      validateGuessTarget({ seats, bigShotParticipantId: bigShotId, targetParticipantId: 'FAKE_ID' });
    } catch (err) {
      expect(err).toBeInstanceOf(AppError);
      expect(err.code).toBe(ERROR_CODES.INVALID_TARGET);
      expect(err.message).toMatch(/not a participant in this session/i);
    }
  });

  it('throws INVALID_TARGET when Big Shot targets themselves (self-target prohibited)', () => {
    expect(() =>
      validateGuessTarget({ seats, bigShotParticipantId: bigShotId, targetParticipantId: bigShotId })
    ).toThrow();

    try {
      validateGuessTarget({ seats, bigShotParticipantId: bigShotId, targetParticipantId: bigShotId });
    } catch (err) {
      expect(err).toBeInstanceOf(AppError);
      expect(err.code).toBe(ERROR_CODES.INVALID_TARGET);
      expect(err.message).toMatch(/may not target their own seat/i);
    }
  });

  it('throws INVALID_TARGET when target has zero lives (eliminated players prohibited, D06)', () => {
    expect(() =>
      validateGuessTarget({ seats, bigShotParticipantId: bigShotId, targetParticipantId: 'P3' })
    ).toThrow();

    try {
      validateGuessTarget({ seats, bigShotParticipantId: bigShotId, targetParticipantId: 'P3' });
    } catch (err) {
      expect(err).toBeInstanceOf(AppError);
      expect(err.code).toBe(ERROR_CODES.INVALID_TARGET);
      expect(err.message).toMatch(/zero lives/i);
    }
  });

  it('distinguishes error type for not-in-session (checks before self/zero-life)', () => {
    // A completely unknown ID should fail as "not a participant" — not self-target or zero-life
    try {
      validateGuessTarget({ seats, bigShotParticipantId: bigShotId, targetParticipantId: 'UNKNOWN' });
    } catch (err) {
      expect(err.code).toBe(ERROR_CODES.INVALID_TARGET);
      expect(err.message).toMatch(/not a participant in this session/i);
    }
  });

  it('allows targeting any valid seat with lives > 0 that is not the Big Shot', () => {
    // P4 has 3 lives — valid
    expect(() =>
      validateGuessTarget({ seats, bigShotParticipantId: bigShotId, targetParticipantId: 'P4' })
    ).not.toThrow();
  });
});

// ─── Pure Engine Function Tests ────────────────────────────────────────────

describe('Engine: determineEligibleTargets', () => {
  const bigShotId = 'BS';
  const seats = [
    { participantId: 'BS', currentLives: 5 },
    { participantId: 'P2', currentLives: 5 },
    { participantId: 'P3', currentLives: 0 },  // zero-life
    { participantId: 'P4', currentLives: 3 },
    { participantId: 'P5', currentLives: 5 },
    { participantId: 'P6', currentLives: 5 },
  ];

  it('excludes the Big Shot seat from eligible targets', () => {
    const eligible = determineEligibleTargets(seats, bigShotId);
    const ids = eligible.map(s => String(s.participantId));
    expect(ids).not.toContain('BS');
  });

  it('excludes zero-life seats from eligible targets (D06)', () => {
    const eligible = determineEligibleTargets(seats, bigShotId);
    for (const seat of eligible) {
      expect(seat.currentLives).toBeGreaterThan(0);
    }
    const ids = eligible.map(s => String(s.participantId));
    expect(ids).not.toContain('P3');
  });

  it('returns all remaining seats with lives > 0 excluding Big Shot', () => {
    const eligible = determineEligibleTargets(seats, bigShotId);
    expect(eligible).toHaveLength(4); // P2, P4, P5, P6
    const ids = eligible.map(s => String(s.participantId));
    expect(ids).toContain('P2');
    expect(ids).toContain('P4');
    expect(ids).toContain('P5');
    expect(ids).toContain('P6');
  });

  it('returns empty array when all non-BigShot seats are at zero lives', () => {
    const allEliminatedSeats = [
      { participantId: 'BS', currentLives: 5 },
      { participantId: 'P2', currentLives: 0 },
      { participantId: 'P3', currentLives: 0 },
      { participantId: 'P4', currentLives: 0 },
      { participantId: 'P5', currentLives: 0 },
      { participantId: 'P6', currentLives: 0 },
    ];
    const eligible = determineEligibleTargets(allEliminatedSeats, 'BS');
    expect(eligible).toHaveLength(0);
  });
});

// ─── Service Integration Tests ────────────────────────────────────────────

describe('Service: Seat/Target Validation Integration', () => {
  let seed;
  let sessionId;
  let participantIds;
  let bigShotId;
  let wrongTargetId;

  beforeAll(async () => {
    await setupTestDatabase();
  }, 120000);

  afterAll(async () => {
    await teardownTestDatabase();
  });

  beforeEach(async () => {
    await clearDatabase();
    seed = await seedSyntheticEventAndData();
    participantIds = seed.participants.map(p => String(p._id));
    bigShotId = participantIds[0];
    wrongTargetId = participantIds[1];

    const createResult = await SessionService.createSession({
      participantIds,
      bigShotParticipantId: bigShotId,
      questionSetVersionId: String(seed.questionSet._id),
      eventId: String(seed.event._id)
    });

    sessionId = String(createResult.session._id);

    for (const pId of participantIds) {
      await SessionService.setPlayerReady({ sessionId, participantId: pId, ready: true });
    }
  });

  // ─── submitAnswer: Seat Membership ──────────────────────────────────────

  describe('submitAnswer: seat membership validation', () => {
    async function startSession() {
      const session = await GameSession.findById(sessionId);
      await SessionService.startGame({
        sessionId,
        expectedVersion: session.stateVersion,
        actorId: 'HOST'
      });
      const updated = await GameSession.findById(sessionId);
      return { session: updated, attemptId: String(updated.currentRoundAttemptId) };
    }

    it('accepts answer from a valid session participant', async () => {
      const { attemptId } = await startSession();
      const result = await GameplayService.submitAnswer({
        sessionId,
        roundAttemptId: attemptId,
        participantId: participantIds[0],
        optionId: 'B',
        commandId: 'cmd-valid-answer'
      });
      expect(result.saved).toBe(true);
    });

    it('rejects answer from a participant not in this session (FORBIDDEN)', async () => {
      const { attemptId } = await startSession();
      // Use a valid-looking but non-session ObjectId
      const fakeParticipantId = '60f1b2c3d4e5f67890123456';
      await expect(
        GameplayService.submitAnswer({
          sessionId,
          roundAttemptId: attemptId,
          participantId: fakeParticipantId,
          optionId: 'B',
          commandId: 'cmd-fake-participant'
        })
      ).rejects.toThrow();

      try {
        await GameplayService.submitAnswer({
          sessionId,
          roundAttemptId: attemptId,
          participantId: fakeParticipantId,
          optionId: 'B',
          commandId: 'cmd-fake-participant-2'
        });
      } catch (err) {
        // Should be FORBIDDEN — participant not in session
        expect([ERROR_CODES.FORBIDDEN, ERROR_CODES.INVALID_INPUT]).toContain(err.code);
      }
    });

    it('rejects duplicate answer from the same participant in the same round (ANSWER_ALREADY_SAVED)', async () => {
      const { attemptId } = await startSession();
      await GameplayService.submitAnswer({
        sessionId,
        roundAttemptId: attemptId,
        participantId: participantIds[0],
        optionId: 'B',
        commandId: 'cmd-first'
      });

      await expect(
        GameplayService.submitAnswer({
          sessionId,
          roundAttemptId: attemptId,
          participantId: participantIds[0],
          optionId: 'A',
          commandId: 'cmd-second'
        })
      ).rejects.toThrow();
    });
  });

  // ─── submitGuess: Target Validation ─────────────────────────────────────

  describe('submitGuess: target validation — server-side authoritative', () => {
    /**
     * Helper: start game, submit answers so seat[1] is wrong → enters BIG_SHOT_GUESS phase
     */
    async function enterGuessPhase() {
      const session = await GameSession.findById(sessionId);
      await SessionService.startGame({
        sessionId,
        expectedVersion: session.stateVersion,
        actorId: 'HOST'
      });
      const updated = await GameSession.findById(sessionId);
      const attemptId = String(updated.currentRoundAttemptId);

      // seat[0] = BigShot → correct 'B'; seat[1] = wrongTargetId → wrong 'A'; rest → correct 'B'
      for (let i = 0; i < participantIds.length; i++) {
        const pId = participantIds[i];
        const optionId = pId === wrongTargetId ? 'A' : 'B';
        await GameplayService.submitAnswer({
          sessionId,
          roundAttemptId: attemptId,
          participantId: pId,
          optionId,
          commandId: `cmd-ans-sv-${i}`
        });
      }

      const guessSession = await GameSession.findById(sessionId);
      expect(guessSession.phase).toBe(PHASES.BIG_SHOT_GUESS);
      return { session: guessSession, attemptId };
    }

    it('accepts a valid eligible target and settles HIT', async () => {
      const { session, attemptId } = await enterGuessPhase();
      const result = await GameplayService.submitGuess({
        sessionId,
        roundAttemptId: attemptId,
        bigShotParticipantId: bigShotId,
        targetParticipantId: wrongTargetId,
        commandId: 'cmd-valid-guess',
        actorId: bigShotId
      });
      expect(result.settled).toBe(true);
      expect(result.outcome).toBe('HIT');
    });

    it('rejects target with an ID not present in session seats at all (INVALID_TARGET)', async () => {
      const { session, attemptId } = await enterGuessPhase();
      const outsideSessionId = '60f1b2c3d4e5f67890123456'; // valid ObjectId format, but not a seat

      await expect(
        GameplayService.submitGuess({
          sessionId,
          roundAttemptId: attemptId,
          bigShotParticipantId: bigShotId,
          targetParticipantId: outsideSessionId,
          commandId: 'cmd-nonexistent-target',
          actorId: bigShotId
        })
      ).rejects.toThrow();

      try {
        await GameplayService.submitGuess({
          sessionId,
          roundAttemptId: attemptId,
          bigShotParticipantId: bigShotId,
          targetParticipantId: outsideSessionId,
          commandId: 'cmd-nonexistent-target-2',
          actorId: bigShotId
        });
      } catch (err) {
        expect(err.code).toBe(ERROR_CODES.INVALID_TARGET);
        expect(err.message).toMatch(/not a participant in this session/i);
      }
    });

    it('rejects self-targeting: Big Shot targeting their own seat (INVALID_TARGET)', async () => {
      const { session, attemptId } = await enterGuessPhase();

      await expect(
        GameplayService.submitGuess({
          sessionId,
          roundAttemptId: attemptId,
          bigShotParticipantId: bigShotId,
          targetParticipantId: bigShotId, // self-target
          commandId: 'cmd-self-target',
          actorId: bigShotId
        })
      ).rejects.toThrow();

      try {
        await GameplayService.submitGuess({
          sessionId,
          roundAttemptId: attemptId,
          bigShotParticipantId: bigShotId,
          targetParticipantId: bigShotId,
          commandId: 'cmd-self-target-2',
          actorId: bigShotId
        });
      } catch (err) {
        expect(err.code).toBe(ERROR_CODES.INVALID_TARGET);
        expect(err.message).toMatch(/may not target their own seat/i);
      }
    });

    it('rejects targeting a participant with zero lives (INVALID_TARGET, D06)', async () => {
      const { session, attemptId } = await enterGuessPhase();

      // Manually set seat lives to 0 for a participant who is not the Big Shot
      const zeroLifeTarget = participantIds[2]; // seat[2] — not BigShot, not wrongTarget
      await GameSession.updateOne(
        { _id: sessionId, 'seats.participantId': zeroLifeTarget },
        { $set: { 'seats.$.currentLives': 0 } }
      );

      await expect(
        GameplayService.submitGuess({
          sessionId,
          roundAttemptId: attemptId,
          bigShotParticipantId: bigShotId,
          targetParticipantId: zeroLifeTarget,
          commandId: 'cmd-zero-life-target',
          actorId: bigShotId
        })
      ).rejects.toThrow();

      try {
        await GameplayService.submitGuess({
          sessionId,
          roundAttemptId: attemptId,
          bigShotParticipantId: bigShotId,
          targetParticipantId: zeroLifeTarget,
          commandId: 'cmd-zero-life-target-2',
          actorId: bigShotId
        });
      } catch (err) {
        expect(err.code).toBe(ERROR_CODES.INVALID_TARGET);
        expect(err.message).toMatch(/zero lives/i);
      }
    });

    it('rejects guess when actor is not the Big Shot (FORBIDDEN) — seat exists but wrong role', async () => {
      const { session, attemptId } = await enterGuessPhase();
      const nonBigShot = participantIds[3]; // a valid seat but not Big Shot

      await expect(
        GameplayService.submitGuess({
          sessionId,
          roundAttemptId: attemptId,
          bigShotParticipantId: bigShotId,
          targetParticipantId: wrongTargetId,
          commandId: 'cmd-wrong-actor',
          actorId: nonBigShot // non-BigShot actor
        })
      ).rejects.toThrow();
    });

    it('does not mutate state when validation fails (atomicity preserved)', async () => {
      const { session: beforeSession, attemptId } = await enterGuessPhase();
      const beforeLives = beforeSession.seats.map(s => ({ id: String(s.participantId), lives: s.currentLives }));

      // Attempt invalid guess (self-target)
      try {
        await GameplayService.submitGuess({
          sessionId,
          roundAttemptId: attemptId,
          bigShotParticipantId: bigShotId,
          targetParticipantId: bigShotId,
          commandId: 'cmd-invalid-no-mutate',
          actorId: bigShotId
        });
      } catch (_) { /* expected */ }

      // Session state must be unchanged
      const afterSession = await GameSession.findById(sessionId);
      expect(afterSession.phase).toBe(PHASES.BIG_SHOT_GUESS);
      expect(afterSession.stateVersion).toBe(beforeSession.stateVersion);

      for (const before of beforeLives) {
        const after = afterSession.seats.find(s => String(s.participantId) === before.id);
        expect(after?.currentLives).toBe(before.lives);
      }
    });

    it('does not expose guess phase to participant from a different session — session cross-contamination', async () => {
      // Create a second session with same event but different participants would require separate seed;
      // here we verify that a plausible-looking ObjectId from outside the session is rejected
      const { session, attemptId } = await enterGuessPhase();

      // Completely fabricated IDs should fail as "not a participant in this session"
      const externalIds = [
        '000000000000000000000001',
        '000000000000000000000002',
        'aaaabbbbccccddddeeee1111'
      ];

      for (const extId of externalIds) {
        await expect(
          GameplayService.submitGuess({
            sessionId,
            roundAttemptId: attemptId,
            bigShotParticipantId: bigShotId,
            targetParticipantId: extId,
            commandId: `cmd-cross-session-${extId}`,
            actorId: bigShotId
          })
        ).rejects.toThrow();
      }
    });
  });
});
