/**
 * Pure Deterministic Game Engine
 * Free of I/O, database, or socket dependencies.
 * Governed strictly by MASTER_DOCS.md
 */

import { GAME_RULES, GUESS_OUTCOMES, PHASES } from '../config/constants.js';
import { AppError } from '../errors/AppError.js';

/**
 * Calculates whether a submitted answer matches the correct option.
 * @param {string|null|undefined} selectedOptionId 
 * @param {string} correctOptionId 
 * @returns {boolean}
 */
export function calculateAnswerCorrectness(selectedOptionId, correctOptionId) {
  if (!selectedOptionId || !correctOptionId) {
    return false;
  }
  return selectedOptionId.trim().toUpperCase() === correctOptionId.trim().toUpperCase();
}

/**
 * Calculates the net paused duration that occurred before receivedAt.
 * @param {Array<{pausedAt: number|Date, resumedAt?: number|Date|null}>} pauseIntervals 
 * @param {number} openedAtMs 
 * @param {number} receivedAtMs 
 * @returns {number}
 */
export function calculatePausedDurationBefore(pauseIntervals = [], openedAtMs, receivedAtMs) {
  let totalPausedMs = 0;

  for (const interval of pauseIntervals) {
    const pStart = new Date(interval.pausedAt).getTime();
    const pEnd = interval.resumedAt ? new Date(interval.resumedAt).getTime() : receivedAtMs;

    // Overlap with [openedAtMs, receivedAtMs]
    const effectiveStart = Math.max(openedAtMs, pStart);
    const effectiveEnd = Math.min(receivedAtMs, pEnd);

    if (effectiveEnd > effectiveStart) {
      totalPausedMs += (effectiveEnd - effectiveStart);
    }
  }

  return totalPausedMs;
}

/**
 * Calculates response time in milliseconds.
 * Form: clamp(receivedAt - openedAt - pausedMsBefore(receivedAt), 0, answerDurationMs)
 * @param {Object} params
 * @param {number|Date} params.serverReceivedAt
 * @param {number|Date} params.openedAt
 * @param {Array<{pausedAt: number|Date, resumedAt?: number|Date|null}>} [params.pauseIntervals]
 * @param {number} [params.answerDurationMs]
 * @param {boolean} [params.isTimeout]
 * @returns {number}
 */
export function calculateResponseTime({
  serverReceivedAt,
  openedAt,
  pauseIntervals = [],
  answerDurationMs = GAME_RULES.DEFAULT_ANSWER_DURATION_MS,
  isTimeout = false
}) {
  if (isTimeout || !serverReceivedAt) {
    return answerDurationMs;
  }

  const openedAtMs = new Date(openedAt).getTime();
  const receivedAtMs = new Date(serverReceivedAt).getTime();

  if (receivedAtMs <= openedAtMs) {
    return 0;
  }

  const pausedMs = calculatePausedDurationBefore(pauseIntervals, openedAtMs, receivedAtMs);
  const netElapsed = receivedAtMs - openedAtMs - pausedMs;

  return Math.min(Math.max(0, Math.round(netElapsed)), answerDurationMs);
}

/**
 * Computes remaining duration for an active phase when pausing.
 * @param {number|Date} deadlineAt
 * @param {number|Date} pausedAt
 * @returns {number}
 */
export function calculateRemainingDuration(deadlineAt, pausedAt) {
  const dMs = new Date(deadlineAt).getTime();
  const pMs = new Date(pausedAt).getTime();
  return Math.max(0, dMs - pMs);
}

/**
 * Recalculates new deadline upon resume.
 * @param {number|Date} resumedAt
 * @param {number} remainingDurationMs
 * @returns {Date}
 */
export function calculateResumedDeadline(resumedAt, remainingDurationMs) {
  const rMs = new Date(resumedAt).getTime();
  return new Date(rMs + remainingDurationMs);
}

/**
 * Validates that a participantId exists as a seat in the session.
 * Throws AppError.forbidden if the participant is not a seat in this session.
 * Pure: no I/O.
 * @param {Array<{participantId: string}>} seats - Session seats
 * @param {string} participantId - ID to verify
 * @returns {Object} The matching seat object
 */
export function validateSeatMembership(seats, participantId) {
  const pidStr = String(participantId);
  const seat = seats.find(s => String(s.participantId) === pidStr);
  if (!seat) {
    throw AppError.forbidden(
      `Participant ${pidStr} is not a seat in this session`
    );
  }
  return seat;
}

/**
 * Validates a Big Shot guess target with ordered, distinct error messages.
 * Order of checks: session membership → self-target → zero-life (eliminated).
 * Throws AppError.invalidTarget for any invalid case.
 * Pure: no I/O.
 * @param {Object} params
 * @param {Array<{participantId: string, currentLives: number}>} params.seats - Session seats
 * @param {string} params.bigShotParticipantId - Big Shot's participant ID
 * @param {string} params.targetParticipantId - Proposed target participant ID
 * @returns {Object} The matching target seat object
 */
export function validateGuessTarget({ seats, bigShotParticipantId, targetParticipantId }) {
  const targetStr = String(targetParticipantId);
  const bigShotStr = String(bigShotParticipantId);

  // 1. Target must exist as a seat in this session
  const targetSeat = seats.find(s => String(s.participantId) === targetStr);
  if (!targetSeat) {
    throw AppError.invalidTarget(
      `Target ${targetStr} is not a participant in this session`
    );
  }

  // 2. Big Shot may not target themselves (self-targeting is prohibited)
  if (targetStr === bigShotStr) {
    throw AppError.invalidTarget(
      'Big Shot may not target their own seat'
    );
  }

  // 3. Target must have lives > 0 (zero-life / eliminated players are ineligible)
  if (targetSeat.currentLives <= 0) {
    throw AppError.invalidTarget(
      `Target ${targetStr} has zero lives and cannot be selected`
    );
  }

  return targetSeat;
}

/**
 * Identifies eligible target seats for the Big Shot guess.
 * Eligible: seat != Big Shot AND currentLives > 0.
 * Does NOT filter by correctness (correctness is hidden).
 * @param {Array<{participantId: string, currentLives: number}>} seats 
 * @param {string} bigShotParticipantId 
 * @returns {Array<{participantId: string, currentLives: number}>}
 */
export function determineEligibleTargets(seats, bigShotParticipantId) {
  const bigShotIdStr = String(bigShotParticipantId);
  return seats.filter(seat => {
    return String(seat.participantId) !== bigShotIdStr && seat.currentLives > 0;
  });
}

/**
 * Checks if at least one eligible target seat gave an incorrect answer or timed out.
 * @param {Array<{participantId: string, isCorrect: boolean}>} responses 
 * @param {Array<{participantId: string}>} eligibleTargets 
 * @returns {boolean}
 */
export function hasIncorrectEligibleTarget(responses, eligibleTargets) {
  const eligibleMap = new Set(eligibleTargets.map(t => String(t.participantId)));
  const responseMap = new Map(responses.map(r => [String(r.participantId), r.isCorrect]));

  for (const targetId of eligibleMap) {
    const isCorrect = responseMap.get(targetId);
    // If not found or isCorrect is false/falsy -> incorrect
    if (!isCorrect) {
      return true;
    }
  }

  return false;
}

/**
 * Settles a Big Shot guess deterministically.
 * @param {Object} params
 * @param {string|null} [params.guessTargetParticipantId] - Target chosen by Big Shot
 * @param {Array<{participantId: string, isCorrect: boolean}>} params.responses - Authoritative responses
 * @param {Array<{participantId: string, currentLives: number}>} params.seats - Session seats
 * @param {string} params.bigShotParticipantId - Big Shot participant ID
 * @param {boolean} [params.isExpired] - Guess deadline passed without guess
 * @returns {{
 *   outcome: string,
 *   targetParticipantId: string|null,
 *   lifeDeltas: Record<string, number>,
 *   reason: string
 * }}
 */
export function calculateSettlement({
  guessTargetParticipantId = null,
  responses,
  seats,
  bigShotParticipantId,
  isExpired = false
}) {
  const bigShotIdStr = String(bigShotParticipantId);
  const eligibleTargets = determineEligibleTargets(seats, bigShotParticipantId);
  const eligibleIdSet = new Set(eligibleTargets.map(t => String(t.participantId)));

  // 1. If no wrong eligible target exists in the room
  const hasWrongEligible = hasIncorrectEligibleTarget(responses, eligibleTargets);
  if (!hasWrongEligible) {
    return {
      outcome: GUESS_OUTCOMES.NO_WRONG_ELIGIBLE_TARGET,
      targetParticipantId: null,
      lifeDeltas: { [bigShotIdStr]: 0 },
      reason: 'Every eligible target answered correctly. Guess phase skipped with no life transfer.'
    };
  }

  // 2. If the guess phase expired without a guess
  if (isExpired || !guessTargetParticipantId) {
    return {
      outcome: GUESS_OUTCOMES.NO_GUESS,
      targetParticipantId: null,
      lifeDeltas: { [bigShotIdStr]: 0 },
      reason: 'No guess was submitted before the deadline. Lives remain unchanged.'
    };
  }

  const targetIdStr = String(guessTargetParticipantId);

  // 3. Validate target eligibility
  if (!eligibleIdSet.has(targetIdStr)) {
    throw AppError.invalidTarget(
      `Participant ${targetIdStr} is not an eligible target (must have lives > 0 and cannot be the Big Shot)`
    );
  }

  // Find target response
  const targetResponse = responses.find(r => String(r.participantId) === targetIdStr);
  const targetIsCorrect = targetResponse ? targetResponse.isCorrect : false;

  if (targetIsCorrect) {
    // MISS: target was correct -> no life transfer
    return {
      outcome: GUESS_OUTCOMES.MISS,
      targetParticipantId: targetIdStr,
      lifeDeltas: {
        [bigShotIdStr]: 0,
        [targetIdStr]: 0
      },
      reason: 'Target answered correctly. Guess missed. Lives remain unchanged.'
    };
  } else {
    // HIT: target was incorrect -> Big Shot +1, Target -1
    return {
      outcome: GUESS_OUTCOMES.HIT,
      targetParticipantId: targetIdStr,
      lifeDeltas: {
        [bigShotIdStr]: +1,
        [targetIdStr]: -1
      },
      reason: 'Target answered incorrectly. Correct read! 1 life transferred to Big Shot.'
    };
  }
}

/**
 * Applies life deltas to seats and verifies life conservation and nonnegativity.
 * @param {Array<{participantId: string, currentLives: number}>} seats 
 * @param {Record<string, number>} lifeDeltas 
 * @returns {Array<{participantId: string, currentLives: number}>} updated seats clone
 */
export function applyLifeDeltas(seats, lifeDeltas = {}) {
  const updatedSeats = seats.map(seat => {
    const delta = lifeDeltas[String(seat.participantId)] || 0;
    const newLives = seat.currentLives + delta;

    if (newLives < GAME_RULES.MIN_LIVES) {
      throw new Error(`Invariant violation: Participant ${seat.participantId} lives dropped below 0 (${newLives})`);
    }

    return {
      ...seat,
      currentLives: newLives
    };
  });

  const totalLives = updatedSeats.reduce((sum, s) => sum + s.currentLives, 0);
  if (totalLives !== GAME_RULES.TOTAL_STARTING_LIVES) {
    throw new Error(`Invariant violation: Total lives changed from ${GAME_RULES.TOTAL_STARTING_LIVES} to ${totalLives}`);
  }

  return updatedSeats;
}

/**
 * Recomputes seats lives from base starting lives (5 each) and a sequence of valid settlements.
 * Used during void/replay to safely restore truth.
 * @param {Array<{participantId: string, startingLives?: number}>} initialSeats 
 * @param {Array<{lifeDeltas: Record<string, number>}>} validSettlements 
 * @returns {Array<{participantId: string, currentLives: number}>}
 */
export function recomputeLivesFromLedger(initialSeats, validSettlements = []) {
  let currentSeats = initialSeats.map(s => ({
    ...s,
    currentLives: s.startingLives ?? GAME_RULES.STARTING_LIVES_PER_PLAYER
  }));

  for (const settlement of validSettlements) {
    if (settlement.lifeDeltas) {
      currentSeats = applyLifeDeltas(currentSeats, settlement.lifeDeltas);
    }
  }

  return currentSeats;
}

/**
 * Compares two participant metric sets strictly.
 * Priority: finalLives DESC, correctCount DESC, totalTimeMs ASC
 * Returns > 0 if A is strictly better than B, < 0 if B is strictly better than A, 0 if exact tie.
 * @param {{finalLives: number, correctCount: number, totalTimeMs: number}} a 
 * @param {{finalLives: number, correctCount: number, totalTimeMs: number}} b 
 * @returns {number}
 */
export function compareMetrics(a, b) {
  if (a.finalLives !== b.finalLives) {
    return a.finalLives - b.finalLives; // Higher is better
  }
  if (a.correctCount !== b.correctCount) {
    return a.correctCount - b.correctCount; // Higher is better
  }
  if (a.totalTimeMs !== b.totalTimeMs) {
    return b.totalTimeMs - a.totalTimeMs; // Lower time is better (so if b > a, a is better, return positive)
  }
  return 0; // Exact tie
}

/**
 * Assigns competition ranks (1, 2, 2, 4) based on the three official metrics.
 * Competition rank = 1 + count(results strictly better).
 * @template T
 * @param {Array<T & {finalLives: number, correctCount: number, totalTimeMs: number, participantCode?: string}>} resultsList 
 * @returns {Array<T & {rank: number, isTie: boolean}>}
 */
export function calculateCompetitionRanks(resultsList) {
  if (!resultsList || resultsList.length === 0) {
    return [];
  }

  // Calculate rank for each entry by counting how many are strictly better
  const ranked = resultsList.map((item, index, list) => {
    let strictlyBetterCount = 0;
    let exactTieCount = 0;

    for (const other of list) {
      const cmp = compareMetrics(other, item);
      if (cmp > 0) {
        strictlyBetterCount++;
      } else if (cmp === 0) {
        exactTieCount++;
      }
    }

    const rank = 1 + strictlyBetterCount;
    const isTie = exactTieCount > 1;

    return {
      ...item,
      rank,
      isTie
    };
  });

  // Sort for display: rank ASC, participantCode ASC for deterministic display order
  return ranked.sort((a, b) => {
    if (a.rank !== b.rank) {
      return a.rank - b.rank;
    }
    const codeA = String(a.participantCode || '');
    const codeB = String(b.participantCode || '');
    return codeA.localeCompare(codeB);
  });
}

/**
 * Asserts all core game invariants for a game session.
 * Throws an Error if any invariant is broken.
 * @param {Object} params
 * @param {Array<{currentLives: number, participantId: string}>} params.seats
 * @param {Array<{isCorrect: boolean, responseTimeMs: number, roundAttemptId: string}>} [params.responses]
 * @param {number} [params.roundNumber]
 */
export function assertGameInvariants({
  seats,
  responses = [],
  roundNumber = 1
}) {
  if (!seats || seats.length !== GAME_RULES.TOTAL_PLAYERS) {
    throw new Error(`Invariant: Room must have exactly ${GAME_RULES.TOTAL_PLAYERS} seats. Found: ${seats?.length}`);
  }

  const totalLives = seats.reduce((acc, s) => acc + s.currentLives, 0);
  if (totalLives !== GAME_RULES.TOTAL_STARTING_LIVES) {
    throw new Error(`Invariant: Total room lives must be ${GAME_RULES.TOTAL_STARTING_LIVES}. Found: ${totalLives}`);
  }

  for (const seat of seats) {
    if (seat.currentLives < GAME_RULES.MIN_LIVES) {
      throw new Error(`Invariant: Participant ${seat.participantId} lives cannot be negative (${seat.currentLives})`);
    }
  }

  for (const resp of responses) {
    if (resp.responseTimeMs < 0 || resp.responseTimeMs > GAME_RULES.DEFAULT_ANSWER_DURATION_MS) {
      throw new Error(`Invariant: Invalid responseTimeMs ${resp.responseTimeMs}`);
    }
  }

  return true;
}
