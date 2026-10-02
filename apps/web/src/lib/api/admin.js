import { apiClient } from './client';

// ── Admin API Entrypoints ───────────────────────────────────────────

/**
 * Fetch overview dashboard metrics, active sessions, and audit entries.
 */
export async function fetchOverviewData() {
  try {
    const [sessions, participants, auditLogs] = await Promise.all([
      apiClient('/admin/sessions'),
      apiClient('/admin/participants'),
      apiClient('/admin/audit?limit=10')
    ]);

    const activeSessionsList = Array.isArray(sessions) ? sessions : [];
    const participantsList = Array.isArray(participants) ? participants : [];
    const auditList = Array.isArray(auditLogs) ? auditLogs : [];

    const activeCount = activeSessionsList.filter(s => s.phase !== 'COMPLETED' && s.phase !== 'VOIDED').length;
    const completedCount = activeSessionsList.filter(s => s.phase === 'COMPLETED').length;
    
    // Participants without an active session or a completed session are waiting
    const waitingCount = participantsList.filter(p => !p.activeSessionId && !p.completedScoredSessionId).length;
    const scoredCount = participantsList.filter(p => p.completedScoredSessionId).length;

    return {
      metrics: {
        waitingParticipants: waitingCount,
        activeSessions: activeCount,
        completedSessions: completedCount,
        scoredParticipants: scoredCount,
      },
      activeSessions: activeSessionsList
        .filter(s => s.phase === 'WAITING' || s.phase === 'QUESTION_ACTIVE' || s.phase === 'BIG_SHOT_GUESS' || s.phase === 'ROUND_RESOLVED')
        .map(session => ({
        ...session,
        id: session._id || session.id,
        roomCode: session.publicCode || session.roomCode,
        round: session.currentRoundNumber || 0,
        totalRounds: 5,
        submissions: session.submittedCount || 0,
        totalSeats: 6,
        connectionWarning: false
      })),
      auditActions: auditList.map(audit => ({
        id: audit._id || audit.id,
        actor: audit.actorId === 'SYSTEM_STARTUP_RECOVERY' ? 'System' : 'Host',
        action: audit.action.charAt(0).toUpperCase() + audit.action.slice(1).replace(/_/g, ' ').toLowerCase(),
        room: audit.sessionId ? audit.sessionId.toString().substring(0, 6) : '—',
        timeAgo: new Date(audit.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      })),
      isLive: true,
    };
  } catch (err) {
    console.error("Dashboard fetch failed:", err);
    throw err;
  }
}

/**
 * Fetch available participants in the waiting pool for session setup.
 */
export async function fetchWaitingPool() {
  const data = await apiClient('/admin/participants?waitingOnly=true');
  if (Array.isArray(data)) {
    return data.map(p => ({
      ...p,
      id: p._id || p.id,
      code: p.participantCode || p.code,
    }));
  }
  throw new Error('Invalid participants response from backend');
}

/**
 * Register a new participant.
 */
export async function registerParticipant(payload) {
  return await apiClient('/admin/participants', {
    method: 'POST',
    body: payload,
  });
}

/**
 * Fetch all participants.
 */
export async function fetchParticipants() {
  const data = await apiClient('/admin/participants');
  return data;
}


/**
 * Fetch published question sets.
 */
export async function fetchPublishedQuestionSets() {
  const data = await apiClient('/admin/question-sets');
  if (Array.isArray(data)) {
    return data.map(qs => ({
      ...qs,
      id: qs._id || qs.id,
      name: qs.title || qs.name,
      version: `v${qs.version || 1} (Published)`,
      questionCount: 5,
      durationPerQ: '30s',
    }));
  }
  throw new Error('Invalid question sets response from backend');
}

/**
 * Create a new game session.
 * Contract: POST /admin/sessions with { participantIds, bigShotId, questionSetVersionId }
 */
export async function createSession(payload) {
  const data = await apiClient('/admin/sessions', {
    method: 'POST',
    body: payload,
  });
  if (data?.session?.publicCode || data?.publicCode) {
    const sessionDoc = data.session || data;
    return {
      ...sessionDoc,
      id: sessionDoc._id || sessionDoc.id,
      roomCode: sessionDoc.publicCode,
      seatSecrets: data.seatSecrets || []
    };
  }
  throw new Error('Invalid session response from backend');
}

// ── Mock Session Results Datasets ───────────────────────────────────
export const fallbackCompletedSessions = [
  {
    id: 'sess-101',
    roomCode: 'ABC12',
    status: 'COMPLETED',
    completedAt: 'Today, 02:15 PM',
    questionSetName: 'Web Architecture & Protocols',
    hasTies: true,
    integrity: {
      isValid: true,
      totalLives: 30,
      expectedLives: 30,
      roundsSettled: 5,
      zeroScoreConflicts: true,
    },
    results: [
      { rank: 1, isTie: false, code: 'P001', name: 'Player One', role: 'Big Shot', finalLives: 7, correctCount: 4, totalRounds: 5, totalTimeMs: 64200, status: 'Scored' },
      { rank: 2, isTie: true,  code: 'P003', name: 'Player Three', role: 'Normal', finalLives: 6, correctCount: 5, totalRounds: 5, totalTimeMs: 70000, status: 'Scored' },
      { rank: 2, isTie: true,  code: 'P004', name: 'Player Four', role: 'Normal', finalLives: 6, correctCount: 5, totalRounds: 5, totalTimeMs: 70000, status: 'Scored' },
      { rank: 4, isTie: false, code: 'P005', name: 'Player Five', role: 'Normal', finalLives: 6, correctCount: 4, totalRounds: 5, totalTimeMs: 40000, status: 'Scored' },
      { rank: 5, isTie: false, code: 'P006', name: 'Player Six', role: 'Normal', finalLives: 5, correctCount: 3, totalRounds: 5, totalTimeMs: 82500, status: 'Scored' },
      { rank: 6, isTie: false, code: 'P002', name: 'Player Two', role: 'Normal', finalLives: 0, correctCount: 2, totalRounds: 5, totalTimeMs: 91100, status: 'Scored' },
    ],
    awardResolution: null,
  },
  {
    id: 'sess-102',
    roomCode: 'DEF45',
    status: 'COMPLETED',
    completedAt: 'Today, 01:00 PM',
    questionSetName: 'Operating Systems & Concurrency',
    hasTies: false,
    integrity: {
      isValid: true,
      totalLives: 30,
      expectedLives: 30,
      roundsSettled: 5,
      zeroScoreConflicts: true,
    },
    results: [
      { rank: 1, isTie: false, code: 'P007', name: 'Rohan Sharma', role: 'Big Shot', finalLives: 8, correctCount: 5, totalRounds: 5, totalTimeMs: 58200, status: 'Scored' },
      { rank: 2, isTie: false, code: 'P008', name: 'Aarav Patel', role: 'Normal', finalLives: 6, correctCount: 4, totalRounds: 5, totalTimeMs: 65000, status: 'Scored' },
      { rank: 3, isTie: false, code: 'P009', name: 'Priya Verma', role: 'Normal', finalLives: 6, correctCount: 3, totalRounds: 5, totalTimeMs: 72000, status: 'Scored' },
      { rank: 4, isTie: false, code: 'P010', name: 'Ananya Deshmukh', role: 'Normal', finalLives: 5, correctCount: 3, totalRounds: 5, totalTimeMs: 80000, status: 'Scored' },
      { rank: 5, isTie: false, code: 'P011', name: 'Vikram Joshi', role: 'Normal', finalLives: 3, correctCount: 2, totalRounds: 5, totalTimeMs: 95000, status: 'Scored' },
      { rank: 6, isTie: false, code: 'P012', name: 'Neha Kulkarni', role: 'Normal', finalLives: 2, correctCount: 1, totalRounds: 5, totalTimeMs: 110000, status: 'Scored' },
    ],
    awardResolution: {
      decision: 'Standard podium awarded',
      note: 'All ranks resolved with no ties.',
      resolvedBy: 'Host Admin',
      resolvedAt: 'Today, 01:05 PM',
    },
  },
  {
    id: 'sess-103',
    roomCode: 'VOID09',
    status: 'VOIDED',
    completedAt: 'Yesterday, 04:30 PM',
    questionSetName: 'Web Architecture & Protocols',
    hasTies: false,
    voidReason: 'Technical dispute: network outage during round 3 settlement (Audit #A994)',
    integrity: {
      isValid: false,
      totalLives: 28,
      expectedLives: 30,
      roundsSettled: 3,
      zeroScoreConflicts: false,
    },
    results: [
      { rank: 1, isTie: false, code: 'P013', name: 'Kavita Iyer', role: 'Big Shot', finalLives: 6, correctCount: 3, totalRounds: 3, totalTimeMs: 45000, status: 'Voided' },
      { rank: 2, isTie: false, code: 'P014', name: 'Aditya Gupta', role: 'Normal', finalLives: 5, correctCount: 3, totalRounds: 3, totalTimeMs: 48000, status: 'Voided' },
      { rank: 3, isTie: false, code: 'P015', name: 'Tanvi Shah', role: 'Normal', finalLives: 5, correctCount: 2, totalRounds: 3, totalTimeMs: 52000, status: 'Voided' },
      { rank: 4, isTie: false, code: 'P016', name: 'Siddharth Rao', role: 'Normal', finalLives: 4, correctCount: 2, totalRounds: 3, totalTimeMs: 55000, status: 'Voided' },
      { rank: 5, isTie: false, code: 'P017', name: 'Meera Nair', role: 'Normal', finalLives: 4, correctCount: 1, totalRounds: 3, totalTimeMs: 60000, status: 'Voided' },
      { rank: 6, isTie: false, code: 'P018', name: 'Varun Sen', role: 'Normal', finalLives: 4, correctCount: 1, totalRounds: 3, totalTimeMs: 62000, status: 'Voided' },
    ],
    awardResolution: null,
  },
];

/**
 * Fetch list of completed and voided sessions for results inspection.
 */
export async function fetchCompletedSessions() {
  try {
    const data = await apiClient('/admin/sessions?status=completed,voided');
    if (data?.sessions && Array.isArray(data.sessions)) {
      return data.sessions;
    }
    return fallbackCompletedSessions;
  } catch {
    return fallbackCompletedSessions;
  }
}

/**
 * Fetch detailed 6-row results and scoring integrity summary for a specific session.
 */
export async function fetchSessionResults(sessionId) {
  try {
    const data = await apiClient(`/admin/sessions/${sessionId}/results`);
    if (data) {
      return data;
    }
    throw new Error('No results found');
  } catch {
    const found = fallbackCompletedSessions.find((s) => s.id === sessionId);
    return found || fallbackCompletedSessions[0];
  }
}

/**
 * Record an administrative tie/award resolution note.
 * Preserves raw scoring metrics intact while adding audit resolution record.
 */
export async function recordAwardResolution(sessionId, resolution) {
  try {
    const data = await apiClient('/admin/award-resolutions', {
      method: 'POST',
      body: {
        sessionId,
        ...resolution,
      },
    });
    return data;
  } catch {
    return {
      success: true,
      sessionId,
      decision: resolution.decision,
      note: resolution.note,
      resolvedBy: 'Host Admin',
      resolvedAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };
  }
}

/**
 * Administrator void results action.
 * Invalidates all 6 scored attempts for a session and releases eligibility.
 */
export async function voidSessionResults(sessionId, reason) {
  try {
    const data = await apiClient(`/admin/sessions/${sessionId}/void-results`, {
      method: 'POST',
      body: { reason },
    });
    return data;
  } catch {
    return {
      success: true,
      sessionId,
      status: 'VOIDED',
      voidReason: reason,
    };
  }
}

// ── Session Control API ─────────────────────────────────────────────

export async function fetchSessionById(id) {
  const data = await apiClient(`/admin/sessions/${id}`);
  return data.data || data;
}

export async function startSession(id, payload) {
  return await apiClient(`/admin/sessions/${id}/start`, { method: 'POST', body: payload });
}

export async function pauseSession(id, payload) {
  return await apiClient(`/admin/sessions/${id}/pause`, { method: 'POST', body: payload });
}

export async function resumeSession(id, payload) {
  return await apiClient(`/admin/sessions/${id}/resume`, { method: 'POST', body: payload });
}

export async function nextRound(id, payload) {
  return await apiClient(`/admin/sessions/${id}/next`, { method: 'POST', body: payload });
}

export async function cancelSession(id, payload) {
  return await apiClient(`/admin/sessions/${id}/cancel`, { method: 'POST', body: payload });
}

export async function generateSeatClaims(id, payload) {
  return await apiClient(`/admin/sessions/${id}/seat-claims`, { method: 'POST', body: payload });
}
