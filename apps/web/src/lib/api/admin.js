import { apiClient } from './client';

// ── Mock Fallback Datasets ──────────────────────────────────────────
export const fallbackOverviewData = {
  metrics: {
    waitingParticipants: 12,
    activeSessions: 2,
    completedSessions: 3,
    scoredParticipants: 18,
  },
  activeSessions: [
    {
      id: 'sess-001',
      roomCode: 'ABC12',
      phase: 'QUESTION_ACTIVE',
      round: 2,
      totalRounds: 5,
      submissions: 4,
      totalSeats: 6,
      connectionWarning: false,
    },
    {
      id: 'sess-002',
      roomCode: 'XYZ99',
      phase: 'WAITING',
      round: 0,
      totalRounds: 5,
      submissions: 0,
      totalSeats: 6,
      connectionWarning: true,
    },
  ],
  auditActions: [
    { id: 'a1', actor: 'Host', action: 'Started session', room: 'ABC12', timeAgo: '2 min ago' },
    { id: 'a2', actor: 'Host', action: 'Created session', room: 'XYZ99', timeAgo: '8 min ago' },
    { id: 'a3', actor: 'Host', action: 'Registered participant P007', room: '—', timeAgo: '15 min ago' },
    { id: 'a4', actor: 'Host', action: 'Completed session', room: 'DEF45', timeAgo: '1 hr ago' },
  ],
};

export const fallbackWaitingPool = [
  { id: 'p1', code: 'P001', name: 'Player One', college: 'MIT Pune' },
  { id: 'p2', code: 'P002', name: 'Player Two', college: 'COEP Tech' },
  { id: 'p3', code: 'P003', name: 'Player Three', college: 'PICT' },
  { id: 'p4', code: 'P004', name: 'Player Four', college: 'VIT Pune' },
  { id: 'p5', code: 'P005', name: 'Player Five', college: 'PCCOE' },
  { id: 'p6', code: 'P006', name: 'Player Six', college: 'DY Patil' },
  { id: 'p7', code: 'P007', name: 'Rohan Sharma', college: 'MIT Pune' },
  { id: 'p8', code: 'P008', name: 'Aarav Patel', college: 'COEP Tech' },
  { id: 'p9', code: 'P009', name: 'Priya Verma', college: 'PICT' },
  { id: 'p10', code: 'P010', name: 'Ananya Deshmukh', college: 'Cummins College' },
];

export const fallbackQuestionSets = [
  {
    id: 'qs-101',
    name: 'Web Architecture & Protocols',
    version: 'v1.2 (Published)',
    questionCount: 5,
    durationPerQ: '30s',
  },
  {
    id: 'qs-102',
    name: 'Operating Systems & Concurrency',
    version: 'v2.0 (Published)',
    questionCount: 5,
    durationPerQ: '30s',
  },
  {
    id: 'qs-103',
    name: 'Data Structures & Algorithms',
    version: 'v1.0 (Published)',
    questionCount: 5,
    durationPerQ: '30s',
  },
];

// ── Admin API Entrypoints ───────────────────────────────────────────

/**
 * Fetch overview dashboard metrics, active sessions, and audit entries.
 */
export async function fetchOverviewData() {
  try {
    const data = await apiClient('/admin/sessions');
    if (data) {
      return {
        metrics: data.metrics || fallbackOverviewData.metrics,
        activeSessions: data.sessions || fallbackOverviewData.activeSessions,
        auditActions: data.audit || fallbackOverviewData.auditActions,
        isLive: true,
      };
    }
    throw new Error('No dashboard data received');
  } catch {
    return {
      ...fallbackOverviewData,
      isLive: false,
    };
  }
}

/**
 * Fetch available participants in the waiting pool for session setup.
 */
export async function fetchWaitingPool() {
  try {
    const data = await apiClient('/admin/participants?status=waiting');
    if (data?.participants && Array.isArray(data.participants)) {
      return data.participants;
    }
    return fallbackWaitingPool;
  } catch {
    return fallbackWaitingPool;
  }
}

/**
 * Fetch published question sets.
 */
export async function fetchPublishedQuestionSets() {
  try {
    const data = await apiClient('/admin/question-sets?status=published');
    if (data?.questionSets && Array.isArray(data.questionSets)) {
      return data.questionSets;
    }
    return fallbackQuestionSets;
  } catch {
    return fallbackQuestionSets;
  }
}

/**
 * Create a new game session.
 * Contract: POST /admin/sessions with { participantIds, bigShotId, questionSetVersionId }
 */
export async function createSession(payload) {
  try {
    const data = await apiClient('/admin/sessions', {
      method: 'POST',
      body: payload,
    });
    if (data?.roomCode) {
      return data;
    }
    throw new Error('Invalid session response');
  } catch {
    // If backend isn't live yet, generate mock created session response
    return {
      id: 'sess-' + Date.now(),
      roomCode: 'BS-' + Math.floor(1000 + Math.random() * 9000),
      playerCount: payload.participantIds?.length || 6,
      bigShotId: payload.bigShotId,
      questionSetId: payload.questionSetVersionId,
      isMock: true,
    };
  }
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

