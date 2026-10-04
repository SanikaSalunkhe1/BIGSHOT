import { PHASES, GUESS_OUTCOMES } from '../config/constants.js';
import { determineEligibleTargets } from '../game/engine.js';

/**
 * Projects a role-safe snapshot for a player seat.
 * Strictly adheres to answer secrecy and privacy rules from MASTER_DOCS.md.
 * 
 * @param {Object} params
 * @param {any} params.session - GameSession document or plain object
 * @param {any} [params.currentRoundAttempt] - Active RoundAttempt
 * @param {string} params.participantId - Requesting player's participant ID
 * @param {any} [params.receipt] - Own submitted answer receipt
 * @param {any} [params.settlement] - Guess settlement record for settled round
 * @param {any} [params.ownResponse] - Requesting player's response record
 * @returns {Object}
 */
export function projectPlayerSnapshot({
  session,
  currentRoundAttempt = null,
  participantId,
  receipt = null,
  settlement = null,
  ownResponse = null
}) {
  const isSettled = session.phase === PHASES.ROUND_RESULT || session.phase === PHASES.COMPLETED;
  const isBigShot = String(session.bigShotParticipantId) === String(participantId);

  // 1. Sanitize seats (public info only: code, name, lives, ready, role)
  const sanitizedSeats = (session.seats || []).map(seat => ({
    participantId: String(seat.participantId),
    participantCode: seat.participantCode,
    displayName: seat.displayNameSnapshot,
    currentLives: seat.currentLives,
    startingLives: seat.startingLives,
    ready: seat.ready,
    isBigShot: String(seat.participantId) === String(session.bigShotParticipantId),
    isSelf: String(seat.participantId) === String(participantId)
  }));

  // 2. Question projection
  let question = null;
  if (currentRoundAttempt && currentRoundAttempt.questionSnapshot) {
    const qSnap = currentRoundAttempt.questionSnapshot;
    question = {
      roundNumber: currentRoundAttempt.logicalRoundNumber,
      prompt: qSnap.prompt,
      options: (qSnap.options || []).map(opt => ({
        id: opt.id,
        text: opt.text
      }))
    };

    // Correct option and explanation are ONLY revealed after settlement
    if (isSettled) {
      question.correctOptionId = qSnap.correctOptionId;
      question.explanation = qSnap.explanation || null;
    }
  }

  // 3. Own submission state
  let ownSubmission = null;
  if (ownResponse) {
    ownSubmission = {
      submitted: true,
      selectedOptionId: ownResponse.selectedOptionId,
      responseTimeMs: ownResponse.responseTimeMs,
      timedOut: ownResponse.timedOut
    };
    if (isSettled) {
      ownSubmission.isCorrect = ownResponse.isCorrect;
    }
  } else if (receipt) {
    ownSubmission = {
      submitted: true,
      selectedOptionId: receipt.result?.selectedOptionId,
      responseTimeMs: receipt.result?.responseTimeMs,
      timedOut: false
    };
  }

  // 4. Big Shot Guess phase info
  let guessPhaseInfo = null;
  if (session.phase === PHASES.BIG_SHOT_GUESS) {
    if (isBigShot) {
      // Big shot sees all eligible target cards (lives > 0, not self).
      // NO correctness or answers are revealed.
      const eligible = determineEligibleTargets(session.seats, session.bigShotParticipantId);
      guessPhaseInfo = {
        isBigShot: true,
        eligibleTargets: eligible.map(t => {
          const seat = session.seats.find(s => String(s.participantId) === String(t.participantId));
          return {
            participantId: String(t.participantId),
            participantCode: seat?.participantCode,
            displayName: seat?.displayNameSnapshot,
            currentLives: t.currentLives
          };
        })
      };
    } else {
      guessPhaseInfo = {
        isBigShot: false,
        message: 'Big Shot is deciding on a target.'
      };
    }
  }

  // 5. Settled round result outcome
  let roundOutcome = null;
  if (isSettled && settlement) {
    const targetSeat = settlement.targetParticipantId
      ? session.seats.find(s => String(s.participantId) === String(settlement.targetParticipantId))
      : null;

    roundOutcome = {
      outcome: settlement.outcome,
      targetParticipantId: settlement.targetParticipantId ? String(settlement.targetParticipantId) : null,
      targetDisplayName: targetSeat ? targetSeat.displayNameSnapshot : null,
      lifeDeltas: settlement.lifeDeltas || {},
      reason: settlement.outcome === GUESS_OUTCOMES.HIT
        ? 'Target answered incorrectly! 1 life transferred to Big Shot.'
        : settlement.outcome === GUESS_OUTCOMES.MISS
        ? 'Target answered correctly. No life transfer.'
        : settlement.outcome === GUESS_OUTCOMES.NO_WRONG_ELIGIBLE_TARGET
        ? 'All eligible players answered correctly. Guess skipped.'
        : 'No guess recorded before deadline.'
    };
  }

  return {
    sessionId: String(session._id || session.id),
    publicCode: session.publicCode,
    phase: session.phase,
    paused: session.paused,
    stateVersion: session.stateVersion,
    currentRoundNumber: session.currentRoundNumber,
    currentRoundAttemptId: session.currentRoundAttemptId ? String(session.currentRoundAttemptId) : null,
    bigShotParticipantId: String(session.bigShotParticipantId),
    deadlineAt: session.deadlineAt ? new Date(session.deadlineAt).toISOString() : null,
    openedAt: session.openedAt ? new Date(session.openedAt).toISOString() : null,
    submittedCount: session.submittedCount || 0,
    totalPlayers: session.seats.length,
    seats: sanitizedSeats,
    question,
    ownSubmission,
    guessPhaseInfo,
    roundOutcome,
    scoringValidity: session.scoringValidity
  };
}

/**
 * Projects a full host snapshot for authorized organizers.
 */
export function projectHostSnapshot({
  session,
  currentRoundAttempt = null,
  responses = [],
  settlement = null,
  allRoundAttempts = []
}) {
  const seats = (session.seats || []).map(seat => ({
    participantId: String(seat.participantId),
    participantCode: seat.participantCode,
    displayName: seat.displayNameSnapshot,
    startingLives: seat.startingLives,
    currentLives: seat.currentLives,
    ready: seat.ready,
    credentialGeneration: seat.credentialGeneration,
    isBigShot: String(seat.participantId) === String(session.bigShotParticipantId)
  }));

  const responseSummaries = responses.map(r => ({
    participantId: String(r.participantId),
    selectedOptionId: r.selectedOptionId,
    isCorrect: r.isCorrect,
    responseTimeMs: r.responseTimeMs,
    timedOut: r.timedOut,
    receivedAt: r.receivedAt
  }));

  return {
    sessionId: String(session._id || session.id),
    publicCode: session.publicCode,
    eventId: String(session.eventId),
    phase: session.phase,
    paused: session.paused,
    stateVersion: session.stateVersion,
    currentRoundNumber: session.currentRoundNumber,
    currentRoundAttemptId: session.currentRoundAttemptId ? String(session.currentRoundAttemptId) : null,
    bigShotParticipantId: String(session.bigShotParticipantId),
    deadlineAt: session.deadlineAt ? new Date(session.deadlineAt).toISOString() : null,
    openedAt: session.openedAt ? new Date(session.openedAt).toISOString() : null,
    submittedCount: session.submittedCount || 0,
    totalPlayers: session.seats.length,
    seats,
    currentQuestion: currentRoundAttempt?.questionSnapshot || null,
    responses: responseSummaries,
    settlement: settlement ? {
      outcome: settlement.outcome,
      targetParticipantId: settlement.targetParticipantId ? String(settlement.targetParticipantId) : null,
      lifeDeltas: settlement.lifeDeltas,
      proxyReason: settlement.proxyReason,
      settledAt: settlement.settledAt
    } : null,
    scoringValidity: session.scoringValidity,
    roundAttemptsCount: allRoundAttempts.length
  };
}

/**
 * Projects public event metadata.
 */
export function projectPublicEvent(event) {
  return {
    slug: event.slug,
    title: event.title,
    themeLabel: event.themeLabel,
    timezone: event.timezone,
    rulesVersion: event.rulesVersion,
    status: event.status,
    leaderboardVersion: event.leaderboardVersion,
    approvedMetadata: event.approvedMetadata || {}
  };
}

/**
 * Projects public leaderboard rows.
 */
export function projectPublicLeaderboard(event, rankedResults = [], totalRows = 0) {
  const rows = rankedResults.map(r => ({
    rank: r.rank,
    isTie: r.isTie,
    participantCode: r.participantCode,
    displayName: r.displayName,
    college: r.college || null,
    finalLives: r.finalLives,
    correctCount: r.correctCount,
    totalTimeMs: r.totalTimeMs,
    totalTimeSeconds: Number((r.totalTimeMs / 1000).toFixed(2)),
    completedAt: r.completedAt
  }));

  return {
    eventSlug: event.slug,
    eventTitle: event.title,
    leaderboardVersion: event.leaderboardVersion,
    updatedAt: new Date().toISOString(),
    totalRows: totalRows || rows.length,
    rows
  };
}
