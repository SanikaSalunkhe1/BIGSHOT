import { apiClient } from './client';

// Authoritative fallback dataset matching competition ranking priorities
export const fallbackLeaderboard = [
  { rank: 1, isTie: false, code: 'P001', name: 'Player One', lives: 7, correct: 4, totalRounds: 5, timeMs: 64200 },
  { rank: 2, isTie: true,  code: 'P003', name: 'Player Three', lives: 6, correct: 5, totalRounds: 5, timeMs: 70000 },
  { rank: 2, isTie: true,  code: 'P004', name: 'Player Four', lives: 6, correct: 5, totalRounds: 5, timeMs: 70000 },
  { rank: 4, isTie: false, code: 'P005', name: 'Player Five', lives: 6, correct: 4, totalRounds: 5, timeMs: 40000 },
  { rank: 5, isTie: false, code: 'P006', name: 'Player Six', lives: 5, correct: 3, totalRounds: 5, timeMs: 82500 },
  { rank: 6, isTie: false, code: 'P002', name: 'Player Two', lives: 4, correct: 2, totalRounds: 5, timeMs: 91100 },
  { rank: 7, isTie: false, code: 'P007', name: 'Rohan Sharma', lives: 4, correct: 2, totalRounds: 5, timeMs: 98400 },
  { rank: 8, isTie: false, code: 'P008', name: 'Aarav Patel', lives: 3, correct: 3, totalRounds: 5, timeMs: 104200 },
  { rank: 9, isTie: false, code: 'P009', name: 'Priya Verma', lives: 3, correct: 2, totalRounds: 5, timeMs: 112000 },
  { rank: 10, isTie: false, code: 'P010', name: 'Ananya Deshmukh', lives: 2, correct: 1, totalRounds: 5, timeMs: 120000 },
  { rank: 11, isTie: false, code: 'P011', name: 'Vikram Joshi', lives: 2, correct: 1, totalRounds: 5, timeMs: 125400 },
  { rank: 12, isTie: false, code: 'P012', name: 'Neha Kulkarni', lives: 1, correct: 1, totalRounds: 5, timeMs: 130000 },
];

/**
 * Fetch official leaderboard standings.
 * Tries the real backend /api/v1/public/events/:slug/leaderboard first,
 * and gracefully falls back to mock data if the backend is not connected.
 */
export async function fetchLeaderboard(slug = 'bigshot-2026') {
  try {
    const data = await apiClient(`/public/events/${slug}/leaderboard`);
    if (data?.rows && Array.isArray(data.rows)) {
      return {
        rows: data.rows.map((row) => ({
          rank: row.rank,
          isTie: row.isTie || false,
          code: row.participantCode || row.code,
          name: row.displayName || row.name,
          lives: row.finalLives ?? row.lives,
          correct: row.correctCount ?? row.correct,
          totalRounds: row.totalRounds ?? 5,
          timeMs: row.totalTimeMs ?? row.timeMs,
        })),
        updatedAt: data.updatedAt ? new Date(data.updatedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : 'Just now',
        isLive: true,
      };
    }
    throw new Error('Invalid leaderboard payload structure');
  } catch {
    // Graceful fallback to demo data while backend is under development
    return {
      rows: fallbackLeaderboard,
      updatedAt: 'Just now (Demo)',
      isLive: false,
    };
  }
}
