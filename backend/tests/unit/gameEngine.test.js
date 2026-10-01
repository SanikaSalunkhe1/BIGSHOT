import { describe, it, expect } from 'vitest';
import {
  calculateAnswerCorrectness,
  calculateResponseTime,
  determineEligibleTargets,
  hasIncorrectEligibleTarget,
  calculateSettlement,
  applyLifeDeltas,
  recomputeLivesFromLedger,
  compareMetrics,
  calculateCompetitionRanks,
  assertGameInvariants
} from '../../src/game/engine.js';
import { GUESS_OUTCOMES, GAME_RULES } from '../../src/config/constants.js';

describe('Pure Game Engine - Deterministic Unit Tests', () => {
  describe('calculateAnswerCorrectness', () => {
    it('returns true for exact matching option', () => {
      expect(calculateAnswerCorrectness('A', 'A')).toBe(true);
      expect(calculateAnswerCorrectness('b', 'B')).toBe(true);
      expect(calculateAnswerCorrectness(' C ', 'C')).toBe(true);
    });

    it('returns false for mismatched options or nulls', () => {
      expect(calculateAnswerCorrectness('A', 'B')).toBe(false);
      expect(calculateAnswerCorrectness(null, 'A')).toBe(false);
      expect(calculateAnswerCorrectness(undefined, 'A')).toBe(false);
      expect(calculateAnswerCorrectness('', 'A')).toBe(false);
    });
  });

  describe('calculateResponseTime', () => {
    const openedAt = new Date('2026-10-01T10:00:00.000Z');
    const answerDurationMs = 30000;

    it('calculates exact time elapsed without pauses', () => {
      const receivedAt = new Date('2026-10-01T10:00:05.450Z');
      const timeMs = calculateResponseTime({
        serverReceivedAt: receivedAt,
        openedAt,
        pauseIntervals: [],
        answerDurationMs
      });
      expect(timeMs).toBe(5450);
    });

    it('subtracts paused intervals accurately', () => {
      const receivedAt = new Date('2026-10-01T10:00:15.000Z'); // 15s total
      const pauseIntervals = [
        {
          pausedAt: new Date('2026-10-01T10:00:02.000Z'),
          resumedAt: new Date('2026-10-01T10:00:06.000Z') // 4s paused
        }
      ];
      const timeMs = calculateResponseTime({
        serverReceivedAt: receivedAt,
        openedAt,
        pauseIntervals,
        answerDurationMs
      });
      expect(timeMs).toBe(11000); // 15s - 4s = 11s
    });

    it('clamps response time to 0 and max answerDurationMs', () => {
      // Received before openedAt (clock skew protection)
      const early = new Date('2026-10-01T09:59:59.000Z');
      expect(calculateResponseTime({ serverReceivedAt: early, openedAt, answerDurationMs })).toBe(0);

      // Received after max duration
      const late = new Date('2026-10-01T10:00:45.000Z');
      expect(calculateResponseTime({ serverReceivedAt: late, openedAt, answerDurationMs })).toBe(30000);
    });

    it('charges full duration for timeouts', () => {
      expect(calculateResponseTime({ isTimeout: true, answerDurationMs: 30000 })).toBe(30000);
    });
  });

  describe('determineEligibleTargets', () => {
    const seats = [
      { participantId: 'P1', currentLives: 5 },
      { participantId: 'P2', currentLives: 4 },
      { participantId: 'P3', currentLives: 0 }, // 0 lives -> excluded
      { participantId: 'P4', currentLives: 6 },
      { participantId: 'P5', currentLives: 5 },
      { participantId: 'P6', currentLives: 10 }
    ];

    it('excludes Big Shot and zero-life participants', () => {
      const eligible = determineEligibleTargets(seats, 'P1');
      const eligibleIds = eligible.map(e => e.participantId);
      expect(eligibleIds).toEqual(['P2', 'P4', 'P5', 'P6']);
      expect(eligibleIds).not.toContain('P1'); // Big shot
      expect(eligibleIds).not.toContain('P3'); // 0 lives
    });
  });

  describe('calculateSettlement', () => {
    const seats = [
      { participantId: 'P1', currentLives: 5 }, // Big Shot
      { participantId: 'P2', currentLives: 5 },
      { participantId: 'P3', currentLives: 5 },
      { participantId: 'P4', currentLives: 5 },
      { participantId: 'P5', currentLives: 5 },
      { participantId: 'P6', currentLives: 5 }
    ];

    it('settles HIT when target was incorrect (+1 Big Shot, -1 Target)', () => {
      const responses = [
        { participantId: 'P1', isCorrect: true },
        { participantId: 'P2', isCorrect: false }, // Wrong!
        { participantId: 'P3', isCorrect: true },
        { participantId: 'P4', isCorrect: true },
        { participantId: 'P5', isCorrect: true },
        { participantId: 'P6', isCorrect: true }
      ];

      const settlement = calculateSettlement({
        guessTargetParticipantId: 'P2',
        responses,
        seats,
        bigShotParticipantId: 'P1'
      });

      expect(settlement.outcome).toBe(GUESS_OUTCOMES.HIT);
      expect(settlement.targetParticipantId).toBe('P2');
      expect(settlement.lifeDeltas).toEqual({
        P1: 1,
        P2: -1
      });
    });

    it('settles MISS when target was correct (0 life deltas)', () => {
      const responses = [
        { participantId: 'P1', isCorrect: true },
        { participantId: 'P2', isCorrect: false },
        { participantId: 'P3', isCorrect: true }, // Correct!
        { participantId: 'P4', isCorrect: true },
        { participantId: 'P5', isCorrect: true },
        { participantId: 'P6', isCorrect: true }
      ];

      const settlement = calculateSettlement({
        guessTargetParticipantId: 'P3',
        responses,
        seats,
        bigShotParticipantId: 'P1'
      });

      expect(settlement.outcome).toBe(GUESS_OUTCOMES.MISS);
      expect(settlement.targetParticipantId).toBe('P3');
      expect(settlement.lifeDeltas).toEqual({
        P1: 0,
        P3: 0
      });
    });

    it('skips guessing with NO_WRONG_ELIGIBLE_TARGET if all eligible targets were correct', () => {
      const responses = [
        { participantId: 'P1', isCorrect: false }, // Big shot wrong, but others all correct
        { participantId: 'P2', isCorrect: true },
        { participantId: 'P3', isCorrect: true },
        { participantId: 'P4', isCorrect: true },
        { participantId: 'P5', isCorrect: true },
        { participantId: 'P6', isCorrect: true }
      ];

      const settlement = calculateSettlement({
        guessTargetParticipantId: 'P2',
        responses,
        seats,
        bigShotParticipantId: 'P1'
      });

      expect(settlement.outcome).toBe(GUESS_OUTCOMES.NO_WRONG_ELIGIBLE_TARGET);
      expect(settlement.targetParticipantId).toBeNull();
      expect(settlement.lifeDeltas).toEqual({ P1: 0 });
    });

    it('settles NO_GUESS if guess phase expired without input', () => {
      const responses = [
        { participantId: 'P1', isCorrect: true },
        { participantId: 'P2', isCorrect: false },
        { participantId: 'P3', isCorrect: true },
        { participantId: 'P4', isCorrect: true },
        { participantId: 'P5', isCorrect: true },
        { participantId: 'P6', isCorrect: true }
      ];

      const settlement = calculateSettlement({
        guessTargetParticipantId: null,
        responses,
        seats,
        bigShotParticipantId: 'P1',
        isExpired: true
      });

      expect(settlement.outcome).toBe(GUESS_OUTCOMES.NO_GUESS);
      expect(settlement.targetParticipantId).toBeNull();
      expect(settlement.lifeDeltas).toEqual({ P1: 0 });
    });

    it('rejects ineligible targets with AppError', () => {
      const zeroLifeSeats = [
        { participantId: 'P1', currentLives: 5 },
        { participantId: 'P2', currentLives: 0 }, // 0 lives
        { participantId: 'P3', currentLives: 5 },
        { participantId: 'P4', currentLives: 5 },
        { participantId: 'P5', currentLives: 5 },
        { participantId: 'P6', currentLives: 5 }
      ];
      const responses = [
        { participantId: 'P1', isCorrect: true },
        { participantId: 'P2', isCorrect: false },
        { participantId: 'P3', isCorrect: false },
        { participantId: 'P4', isCorrect: true },
        { participantId: 'P5', isCorrect: true },
        { participantId: 'P6', isCorrect: true }
      ];

      // Targeting self (Big Shot)
      expect(() => {
        calculateSettlement({
          guessTargetParticipantId: 'P1',
          responses,
          seats: zeroLifeSeats,
          bigShotParticipantId: 'P1'
        });
      }).toThrow(/not an eligible target/);

      // Targeting 0-life participant
      expect(() => {
        calculateSettlement({
          guessTargetParticipantId: 'P2',
          responses,
          seats: zeroLifeSeats,
          bigShotParticipantId: 'P1'
        });
      }).toThrow(/not an eligible target/);
    });
  });

  describe('applyLifeDeltas & recomputeLivesFromLedger', () => {
    it('applies deltas and enforces conservation of 30 lives', () => {
      const seats = [
        { participantId: 'P1', currentLives: 5 },
        { participantId: 'P2', currentLives: 5 },
        { participantId: 'P3', currentLives: 5 },
        { participantId: 'P4', currentLives: 5 },
        { participantId: 'P5', currentLives: 5 },
        { participantId: 'P6', currentLives: 5 }
      ];

      const updated = applyLifeDeltas(seats, { P1: 1, P2: -1 });
      expect(updated.find(s => s.participantId === 'P1').currentLives).toBe(6);
      expect(updated.find(s => s.participantId === 'P2').currentLives).toBe(4);
      expect(updated.reduce((sum, s) => sum + s.currentLives, 0)).toBe(30);
    });

    it('throws if lives drop below 0 or total changes', () => {
      const seats = [
        { participantId: 'P1', currentLives: 0 },
        { participantId: 'P2', currentLives: 5 }
      ];
      expect(() => applyLifeDeltas(seats, { P1: -1, P2: 1 })).toThrow(/dropped below 0/);
    });

    it('correctly recomputes lives across multiple rounds of settlements', () => {
      const initialSeats = [
        { participantId: 'P1', startingLives: 5 },
        { participantId: 'P2', startingLives: 5 },
        { participantId: 'P3', startingLives: 5 },
        { participantId: 'P4', startingLives: 5 },
        { participantId: 'P5', startingLives: 5 },
        { participantId: 'P6', startingLives: 5 }
      ];

      const settlements = [
        { lifeDeltas: { P1: 1, P2: -1 } }, // R1: P1=6, P2=4
        { lifeDeltas: { P1: 0, P3: 0 } },  // R2: Miss
        { lifeDeltas: { P1: 1, P4: -1 } }, // R3: P1=7, P4=4
        { lifeDeltas: { P1: 1, P2: -1 } }  // R4: P1=8, P2=3
      ];

      const recomputed = recomputeLivesFromLedger(initialSeats, settlements);
      expect(recomputed.find(s => s.participantId === 'P1').currentLives).toBe(8);
      expect(recomputed.find(s => s.participantId === 'P2').currentLives).toBe(3);
      expect(recomputed.find(s => s.participantId === 'P3').currentLives).toBe(5);
      expect(recomputed.find(s => s.participantId === 'P4').currentLives).toBe(4);
      expect(recomputed.reduce((sum, s) => sum + s.currentLives, 0)).toBe(30);
    });
  });

  describe('calculateCompetitionRanks (1, 2, 2, 4 exact tie rules)', () => {
    it('ranks strictly by finalLives DESC, correctCount DESC, totalTimeMs ASC', () => {
      const results = [
        { participantCode: 'P001', finalLives: 7, correctCount: 3, totalTimeMs: 92000 },
        { participantCode: 'P002', finalLives: 6, correctCount: 5, totalTimeMs: 70000 },
        { participantCode: 'P003', finalLives: 6, correctCount: 5, totalTimeMs: 70000 }, // Exact tie with P002
        { participantCode: 'P004', finalLives: 6, correctCount: 4, totalTimeMs: 40000 },
        { participantCode: 'P005', finalLives: 5, correctCount: 4, totalTimeMs: 50000 },
        { participantCode: 'P006', finalLives: 0, correctCount: 2, totalTimeMs: 120000 }
      ];

      const ranked = calculateCompetitionRanks(results);

      // Expected ranks:
      // P001: 7 lives -> Rank 1
      // P002: 6 lives, 5 correct, 70000ms -> Rank 2 (Tie)
      // P003: 6 lives, 5 correct, 70000ms -> Rank 2 (Tie)
      // P004: 6 lives, 4 correct, 40000ms -> Rank 4
      // P005: 5 lives, 4 correct, 50000ms -> Rank 5
      // P006: 0 lives, 2 correct, 120000ms -> Rank 6

      expect(ranked[0].participantCode).toBe('P001');
      expect(ranked[0].rank).toBe(1);
      expect(ranked[0].isTie).toBe(false);

      expect(ranked[1].participantCode).toBe('P002');
      expect(ranked[1].rank).toBe(2);
      expect(ranked[1].isTie).toBe(true);

      expect(ranked[2].participantCode).toBe('P003');
      expect(ranked[2].rank).toBe(2);
      expect(ranked[2].isTie).toBe(true);

      expect(ranked[3].participantCode).toBe('P004');
      expect(ranked[3].rank).toBe(4);
      expect(ranked[3].isTie).toBe(false);

      expect(ranked[4].participantCode).toBe('P005');
      expect(ranked[4].rank).toBe(5);

      expect(ranked[5].participantCode).toBe('P006');
      expect(ranked[5].rank).toBe(6);
    });

    it('does not use participantCode as a hidden tiebreaker for ranking', () => {
      const a = { participantCode: 'ZZZ', finalLives: 5, correctCount: 5, totalTimeMs: 50000 };
      const b = { participantCode: 'AAA', finalLives: 5, correctCount: 5, totalTimeMs: 50000 };

      const ranked = calculateCompetitionRanks([a, b]);
      expect(ranked[0].rank).toBe(1);
      expect(ranked[1].rank).toBe(1);
      expect(ranked[0].isTie).toBe(true);
      expect(ranked[1].isTie).toBe(true);
    });
  });

  describe('assertGameInvariants', () => {
    it('passes for a valid 6-seat room with 30 total lives', () => {
      const seats = [
        { participantId: 'P1', currentLives: 5 },
        { participantId: 'P2', currentLives: 5 },
        { participantId: 'P3', currentLives: 5 },
        { participantId: 'P4', currentLives: 5 },
        { participantId: 'P5', currentLives: 5 },
        { participantId: 'P6', currentLives: 5 }
      ];
      expect(assertGameInvariants({ seats })).toBe(true);
    });

    it('throws if player count is not 6', () => {
      const seats = [{ participantId: 'P1', currentLives: 30 }];
      expect(() => assertGameInvariants({ seats })).toThrow(/must have exactly 6 seats/);
    });

    it('throws if total lives is not 30', () => {
      const seats = [
        { participantId: 'P1', currentLives: 6 },
        { participantId: 'P2', currentLives: 5 },
        { participantId: 'P3', currentLives: 5 },
        { participantId: 'P4', currentLives: 5 },
        { participantId: 'P5', currentLives: 5 },
        { participantId: 'P6', currentLives: 5 }
      ];
      expect(() => assertGameInvariants({ seats })).toThrow(/Total room lives must be 30/);
    });
  });
});
