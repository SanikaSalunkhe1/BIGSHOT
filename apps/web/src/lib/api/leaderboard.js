import { apiClient } from './client';

/**
 * Fetch official leaderboard standings for an event.
 * Uses real backend /api/v1/public/events/:slug/leaderboard.
 */
export async function fetchLeaderboard(slug = 'technitude-2026') {
  try {
    const data = await apiClient(`/public/events/${slug}/leaderboard`);
    if (data?.rows && Array.isArray(data.rows)) {
      return {
        rows: data.rows.map((row) => ({
          id: row.resultId || Math.random().toString(),
          rank: row.rank,
          isTie: row.isTie || false,
          code: row.participantCode || row.code,
          name: row.displayName || row.name,
          lives: row.finalLives ?? row.lives ?? 0,
          correct: row.correctCount ?? row.correct ?? 0,
          totalRounds: row.totalRounds ?? 7,
          timeMs: row.totalTimeMs ?? row.timeMs ?? 0,
        })),
        updatedAt: data.updatedAt 
          ? new Date(data.updatedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }) 
          : 'Live',
        isLive: true,
      };
    }
    return {
      rows: [],
      updatedAt: 'Live',
      isLive: true,
    };
  } catch (err) {
    console.warn("Leaderboard fetch returned empty or uninitialized event:", err.message);
    return {
      rows: [],
      updatedAt: 'No completed matches yet',
      isLive: true,
    };
  }
}
