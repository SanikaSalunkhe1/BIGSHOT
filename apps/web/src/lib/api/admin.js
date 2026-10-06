import { generateUUID } from '../../utils/uuid.js';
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

    const activeCount = activeSessionsList.filter(s => s.phase !== 'COMPLETED' && s.phase !== 'CANCELLED' && s.phase !== 'VOIDED').length;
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
        .filter(s => s.phase !== 'COMPLETED' && s.phase !== 'CANCELLED' && s.phase !== 'VOIDED')
        .map(session => ({
        ...session,
        id: session._id || session.id,
        roomCode: session.publicCode || session.roomCode,
        round: session.currentRoundNumber || 0,
        totalRounds: session.ruleSnapshot?.totalRounds || 7,
        submissions: session.submittedCount || 0,
        totalSeats: session.seats?.length || 0,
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
 * Fetch the next available serial participant code (e.g. P001, P002, ..., P010).
 */
export async function fetchNextParticipantCode() {
  const data = await apiClient('/admin/participants/next-code');
  return data?.nextCode || 'P001';
}

/**
 * Delete a participant by ID (must not be in an active session or have scored results).
 */
export async function deleteParticipant(id) {
  return await apiClient(`/admin/participants/${id}`, {
    method: 'DELETE',
  });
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
      questionCount: 7,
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

/**
 * Fetch list of completed and voided sessions for results inspection.
 */
export async function fetchCompletedSessions() {
  try {
    const data = await apiClient('/admin/sessions?status=completed,voided');
    if (data?.sessions && Array.isArray(data.sessions)) {
      return data.sessions;
    }
    if (Array.isArray(data)) {
      return data.filter(s => s.phase === 'COMPLETED' || s.phase === 'VOIDED').map(s => ({
        ...s,
        id: s._id || s.id,
        roomCode: s.publicCode || s.roomCode,
        status: s.phase,
        completedAt: s.completedAt ? new Date(s.completedAt).toLocaleString() : 'Recent'
      }));
    }
    return [];
  } catch {
    return [];
  }
}

/**
 * Fetch detailed session results and scoring integrity summary for a specific session.
 */
export async function fetchSessionResults(sessionId) {
  const data = await apiClient(`/admin/sessions/${sessionId}/results`);
  return data;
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
 * Invalidates all scored attempts for a session and releases eligibility.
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

export async function startSession(id, payload = {}) {
  const body = {
    commandId: payload.commandId || generateUUID(),
    expectedVersion: payload.expectedVersion ?? 1,
    ...payload,
  };
  return await apiClient(`/admin/sessions/${id}/start`, { method: 'POST', body });
}

export async function pauseSession(id, payload = {}) {
  const body = {
    commandId: payload.commandId || generateUUID(),
    expectedVersion: payload.expectedVersion ?? 1,
    reason: payload.reason || 'Host paused session',
    ...payload,
  };
  return await apiClient(`/admin/sessions/${id}/pause`, { method: 'POST', body });
}

export async function resumeSession(id, payload = {}) {
  const body = {
    commandId: payload.commandId || generateUUID(),
    expectedVersion: payload.expectedVersion ?? 1,
    reason: payload.reason || 'Host resumed session',
    ...payload,
  };
  return await apiClient(`/admin/sessions/${id}/resume`, { method: 'POST', body });
}

export async function nextRound(id, payload = {}) {
  const body = {
    commandId: payload.commandId || generateUUID(),
    expectedVersion: payload.expectedVersion ?? 1,
    ...payload,
  };
  return await apiClient(`/admin/sessions/${id}/next`, { method: 'POST', body });
}

export async function cancelSession(id, payload = {}) {
  let version = payload.expectedVersion;
  if (version === undefined || version === null) {
    try {
      const sess = await fetchSessionById(id);
      version = sess?.stateVersion ?? 1;
    } catch {
      version = 1;
    }
  }

  const body = {
    commandId: payload.commandId || generateUUID(),
    expectedVersion: version,
    reason: payload.reason || 'Host cancelled session',
    confirm: true,
  };
  return await apiClient(`/admin/sessions/${id}/cancel`, { method: 'POST', body });
}

export async function proxyGuess(id, payload = {}) {
  const body = {
    commandId: payload.commandId || generateUUID(),
    expectedVersion: payload.expectedVersion ?? 1,
    roundAttemptId: payload.roundAttemptId,
    targetParticipantId: payload.targetParticipantId,
    reason: payload.reason || 'Host proxy guess on participant timeout',
    ...payload,
  };
  return await apiClient(`/admin/sessions/${id}/proxy-guess`, { method: 'POST', body });
}

export async function voidRound(id, payload = {}) {
  const body = {
    commandId: payload.commandId || generateUUID(),
    expectedVersion: payload.expectedVersion ?? 1,
    roundAttemptId: payload.roundAttemptId,
    reason: payload.reason || 'Host voided round due to technical disruption',
    reserveQuestionId: payload.reserveQuestionId || undefined,
    ...payload,
  };
  return await apiClient(`/admin/sessions/${id}/void-round`, { method: 'POST', body });
}

export async function restartSession(id, payload = {}) {
  const body = {
    commandId: payload.commandId || generateUUID(),
    expectedVersion: payload.expectedVersion ?? 1,
    reason: payload.reason || 'Host requested session restart',
    confirm: true,
    ...payload,
  };
  return await apiClient(`/admin/sessions/${id}/restart`, { method: 'POST', body });
}

export async function generateSeatClaims(id, payload = {}) {
  return await apiClient(`/admin/sessions/${id}/seat-claims`, { method: 'POST', body: payload });
}

// ── Question & Question Set Management API ──────────────────────────

export async function fetchQuestions(params = {}) {
  const query = new URLSearchParams(params).toString();
  const url = query ? `/admin/questions?${query}` : '/admin/questions';
  const data = await apiClient(url);
  return Array.isArray(data) ? data : (data?.questions || data || []);
}

export async function createQuestion(payload) {
  return await apiClient('/admin/questions', {
    method: 'POST',
    body: payload,
  });
}

export async function updateQuestion(id, payload) {
  return await apiClient(`/admin/questions/${id}`, {
    method: 'PATCH',
    body: payload,
  });
}

export async function deleteQuestion(id) {
  return await apiClient(`/admin/questions/${id}`, {
    method: 'DELETE',
  });
}

export async function fetchQuestionSets() {
  const data = await apiClient('/admin/question-sets');
  return Array.isArray(data) ? data : (data?.sets || data || []);
}

export async function createQuestionSet(payload) {
  return await apiClient('/admin/question-sets', {
    method: 'POST',
    body: payload,
  });
}

export async function publishQuestionSet(id) {
  return await apiClient(`/admin/question-sets/${id}/publish`, {
    method: 'POST',
  });
}

export async function deleteQuestionSet(id) {
  return await apiClient(`/admin/question-sets/${id}`, {
    method: 'DELETE',
  });
}
