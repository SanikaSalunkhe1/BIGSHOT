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
