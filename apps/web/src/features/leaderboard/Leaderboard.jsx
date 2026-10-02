import { useState, useEffect, useMemo, useRef, useCallback } from 'react';
import Card from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import LoadingState from '../../components/ui/LoadingState';
import ErrorState from '../../components/ui/ErrorState';
import EmptyState from '../../components/ui/EmptyState';

// ── Extended demo data matching authoritative engine requirements ──
// Ranking priorities: Lives DESC -> Correct DESC -> Time ASC -> Tie
const initialLeaderboardData = [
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

const ROWS_PER_PAGE = 10;
const CYCLE_INTERVAL_SEC = 15;

export default function Leaderboard() {
  const [viewState, setViewState] = useState('loading'); // loading | error | empty | normal
  const [data, setData] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [isAutoCyclePaused, setIsAutoCyclePaused] = useState(false);
  const [cycleSecondsLeft, setCycleSecondsLeft] = useState(CYCLE_INTERVAL_SEC);
  const [lastUpdated, setLastUpdated] = useState('Just now');
  const [isFullscreen, setIsFullscreen] = useState(false);

  const containerRef = useRef(null);

  // Initial data fetch simulation
  useEffect(() => {
    const timer = setTimeout(() => {
      // Merge with demoLeaderboard if available or use full authoritative dataset
      setData(initialLeaderboardData);
      setViewState('normal');
      setLastUpdated(new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }));
    }, 500);

    return () => clearTimeout(timer);
  }, []);

  // Filter dataset by search (preserves global ranks)
  const filteredData = useMemo(() => {
    if (!searchQuery.trim()) return data;
    const query = searchQuery.toLowerCase().trim();
    return data.filter(
      (item) =>
        item.name.toLowerCase().includes(query) ||
        item.code.toLowerCase().includes(query)
    );
  }, [data, searchQuery]);

  const totalPages = Math.max(1, Math.ceil(filteredData.length / ROWS_PER_PAGE));
  const safeCurrentPage = Math.min(currentPage, totalPages);

  const paginatedRows = useMemo(() => {
    const start = (safeCurrentPage - 1) * ROWS_PER_PAGE;
    return filteredData.slice(start, start + ROWS_PER_PAGE);
  }, [filteredData, safeCurrentPage]);

  // Handle Fullscreen toggle
  const toggleFullscreen = useCallback(() => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen().then(() => setIsFullscreen(true)).catch(() => {});
    } else {
      if (document.exitFullscreen) {
        document.exitFullscreen().then(() => setIsFullscreen(false)).catch(() => {});
      }
    }
  }, []);

  useEffect(() => {
    const handleFullscreenChange = () => {
      setIsFullscreen(!!document.fullscreenElement);
    };
    document.addEventListener('fullscreenchange', handleFullscreenChange);
    return () => document.removeEventListener('fullscreenchange', handleFullscreenChange);
  }, []);

  // Auto-cycle pages every 15s (paused if manual search or paused toggle)
  useEffect(() => {
    if (viewState !== 'normal' || isAutoCyclePaused || totalPages <= 1 || searchQuery.trim().length > 0) {
      return;
    }

    const interval = setInterval(() => {
      setCycleSecondsLeft((prev) => {
        if (prev <= 1) {
          setCurrentPage((curr) => (curr >= totalPages ? 1 : curr + 1));
          return CYCLE_INTERVAL_SEC;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [viewState, isAutoCyclePaused, totalPages, searchQuery]);

  // Format milliseconds to seconds (2 decimals)
  const formatTime = (ms) => {
    return (ms / 1000).toFixed(2) + 's';
  };

  // ── Loading State ───────────────────────────────────────────────
  if (viewState === 'loading') {
    return (
      <div className="max-w-[1200px] w-full mx-auto px-4 md:px-8 py-8 flex flex-col flex-1">
        <div className="mb-6">
          <div className="h-4 w-36 bg-raised rounded animate-pulse mb-2"></div>
          <div className="h-9 w-64 bg-raised rounded animate-pulse"></div>
        </div>
        <LoadingState text="Loading official standings…" />
      </div>
    );
  }

  // ── Error State ────────────────────────────────────────────────
  if (viewState === 'error') {
    return (
      <div className="max-w-[1200px] w-full mx-auto px-4 md:px-8 py-8 flex flex-col flex-1">
        <ErrorState
          title="Could not load leaderboard"
          message="Unable to fetch official standings. Please check connection and try again."
          onRetry={() => {
            setViewState('loading');
            setTimeout(() => {
              setData(initialLeaderboardData);
              setViewState('normal');
            }, 500);
          }}
        />
      </div>
    );
  }

  // ── Empty State ────────────────────────────────────────────────
  if (data.length === 0) {
    return (
      <div className="max-w-[1200px] w-full mx-auto px-4 md:px-8 py-8 flex flex-col flex-1">
        <div className="mb-8">
          <span className="text-[12px] font-semibold uppercase tracking-[0.12em] text-muted">
            Technitude · Big Shot
          </span>
          <h1 className="text-[32px] md:text-[40px] font-display font-bold text-primary leading-tight">
            Global Leaderboard
          </h1>
          <p className="text-[14px] text-muted mt-1">
            Lives ↓ · Correct answers ↓ · Time ↑
          </p>
        </div>
        <EmptyState
          title="No ranked results yet"
          description="Results appear after the first group finishes their session."
        />
      </div>
    );
  }

  // ── Normal Leaderboard View ────────────────────────────────────
  return (
    <div
      ref={containerRef}
      className={`max-w-[1200px] w-full mx-auto px-4 md:px-8 py-6 md:py-8 flex flex-col flex-1 ${
        isFullscreen ? 'bg-canvas min-h-screen' : ''
      }`}
    >
      {/* ── Top Header & Rules Legend ───────────────────────────── */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-6">
        <div>
          <span className="text-[12px] font-semibold uppercase tracking-[0.12em] text-muted">
            Technitude · Big Shot 2026
          </span>
          <h1 className="text-[32px] md:text-[40px] font-display font-bold text-primary leading-tight">
            Global Leaderboard
          </h1>
          <p className="text-[14px] text-secondary mt-1 flex items-center gap-2">
            <span>Lives ↓ · Correct answers ↓ · Total time ↑</span>
            <span className="text-muted">·</span>
            <span className="text-muted text-[13px]">Updated: {lastUpdated}</span>
          </p>
        </div>

        {/* Action Controls: Pause, Fullscreen */}
        <div className="flex items-center gap-3">
          <Button
            variant="secondary"
            onClick={() => setIsAutoCyclePaused(!isAutoCyclePaused)}
            className="text-[14px] min-h-[44px] px-[16px] gap-2"
            aria-label={isAutoCyclePaused ? 'Resume auto-cycle' : 'Pause auto-cycle'}
          >
            {isAutoCyclePaused ? (
              <>
                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><polygon points="5 3 19 12 5 21 5 3"/></svg>
                <span>Resume cycle</span>
              </>
            ) : (
              <>
                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><rect x="6" y="4" width="4" height="16"/><rect x="14" y="4" width="4" height="16"/></svg>
                <span>Pause ({cycleSecondsLeft}s)</span>
              </>
            )}
          </Button>

          <Button
            variant="ghost"
            onClick={toggleFullscreen}
            className="text-[14px] min-h-[44px] px-[16px] gap-2 border border-border-control hover:border-accent"
            aria-label={isFullscreen ? 'Exit fullscreen view' : 'Enter fullscreen view'}
          >
            {isFullscreen ? (
              <>
                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M8 3v3a2 2 0 0 1-2 2H3m18 0h-3a2 2 0 0 1-2-2V3m0 18v-3a2 2 0 0 1 2-2h3M3 16h3a2 2 0 0 1 2 2v3"/></svg>
                <span>Exit Fullscreen</span>
              </>
            ) : (
              <>
                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M8 3H5a2 2 0 0 0-2 2v3m18 0V5a2 2 0 0 0-2-2h-3m0 18h3a2 2 0 0 0 2-2v-3M3 16v3a2 2 0 0 0 2 2h3"/></svg>
                <span>Fullscreen</span>
              </>
            )}
          </Button>
        </div>
      </div>

      {/* ── Search & Filter Bar ─────────────────────────────────── */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 mb-4">
        <div className="relative flex-1 max-w-md">
          <label htmlFor="leaderboard-search" className="sr-only">
            Search participant by name or code
          </label>
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-muted">
            <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
          </div>
          <input
            id="leaderboard-search"
            type="text"
            value={searchQuery}
            onChange={(e) => {
              setSearchQuery(e.target.value);
              setCurrentPage(1);
            }}
            placeholder="Search by participant name or code…"
            className="w-full min-h-[44px] pl-10 pr-10 py-2 bg-raised text-primary text-[15px] border border-border-control rounded-[10px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus placeholder:text-muted"
          />
          {searchQuery && (
            <button
              onClick={() => {
                setSearchQuery('');
                setCurrentPage(1);
              }}
              className="absolute inset-y-0 right-0 pr-3 flex items-center text-muted hover:text-primary"
              aria-label="Clear search"
            >
              <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
            </button>
          )}
        </div>

        <div className="flex items-center justify-between sm:justify-end gap-3 text-[13px] text-muted">
          <span>
            Showing {filteredData.length} {filteredData.length === 1 ? 'player' : 'players'}
          </span>
          <span className="font-semibold text-secondary">
            Page {safeCurrentPage} of {totalPages}
          </span>
        </div>
      </div>

      {/* ── Standings Table (Opaque panel background) ───────────── */}
      <Card className="p-0 overflow-hidden bg-panel border border-border-subtle shadow-[0_8px_24px_rgba(0,0,0,0.18)]">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse" aria-label="Official Leaderboard Standings">
            <thead>
              <tr className="border-b border-border-subtle bg-panel">
                <th scope="col" className="h-[48px] w-[64px] px-[16px] text-[12px] font-semibold uppercase tracking-[0.12em] text-muted text-center">
                  Rank
                </th>
                <th scope="col" className="h-[48px] px-[16px] text-[12px] font-semibold uppercase tracking-[0.12em] text-muted">
                  Participant
                </th>
                <th scope="col" className="h-[48px] w-[96px] px-[16px] text-[12px] font-semibold uppercase tracking-[0.12em] text-muted text-right">
                  Final Lives
                </th>
                <th scope="col" className="h-[48px] w-[112px] px-[16px] text-[12px] font-semibold uppercase tracking-[0.12em] text-muted text-right">
                  Correct
                </th>
                <th scope="col" className="h-[48px] w-[128px] px-[16px] text-[12px] font-semibold uppercase tracking-[0.12em] text-muted text-right">
                  Total Time
                </th>
              </tr>
            </thead>
            <tbody>
              {paginatedRows.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-12 text-center text-secondary">
                    No participants matched “{searchQuery}”.
                  </td>
                </tr>
              ) : (
                paginatedRows.map((row) => {
                  const isTopThree = row.rank <= 3;
                  return (
                    <tr
                      key={row.code}
                      className="min-h-[60px] border-b border-border-subtle last:border-b-0 hover:bg-hover transition-colors duration-140"
                    >
                      {/* Rank Column */}
                      <td className="px-[16px] py-[14px] text-center">
                        <div className="flex items-center justify-center gap-1">
                          <span
                            className={`font-display text-[18px] font-bold tabular-nums ${
                              row.rank === 1
                                ? 'text-accent'
                                : isTopThree
                                ? 'text-primary'
                                : 'text-secondary'
                            }`}
                          >
                            {row.rank}
                          </span>
                          {row.isTie && (
                            <span
                              className="px-[6px] py-[2px] rounded-[4px] text-[10px] font-semibold uppercase tracking-wider bg-raised text-muted border border-border-control"
                              title="Tied score under official rules"
                            >
                              Tie
                            </span>
                          )}
                        </div>
                      </td>

                      {/* Participant Column */}
                      <td className="px-[16px] py-[14px]">
                        <div className="flex items-center gap-3">
                          <div className="w-[32px] h-[32px] rounded-full bg-raised border border-border-control flex items-center justify-center shrink-0">
                            <span className="text-[12px] font-bold text-secondary">
                              {row.name.charAt(0)}
                            </span>
                          </div>
                          <div className="min-w-0">
                            <p className="text-[15px] font-semibold text-primary truncate leading-tight">
                              {row.name}
                            </p>
                            <span className="font-mono text-[12px] text-muted tracking-wider">
                              {row.code}
                            </span>
                          </div>
                        </div>
                      </td>

                      {/* Lives Column */}
                      <td className="px-[16px] py-[14px] text-right">
                        <div className="inline-flex items-center gap-1.5 justify-end">
                          <span className="font-display text-[18px] font-bold tabular-nums text-primary">
                            {row.lives}
                          </span>
                          <span className="text-[12px] text-muted">lives</span>
                        </div>
                      </td>

                      {/* Correct Answers Column */}
                      <td className="px-[16px] py-[14px] text-right">
                        <span className="font-mono text-[15px] font-medium tabular-nums text-secondary">
                          {row.correct}/{row.totalRounds}
                        </span>
                      </td>

                      {/* Total Time Column */}
                      <td className="px-[16px] py-[14px] text-right">
                        <span
                          className="font-mono text-[15px] font-medium tabular-nums text-secondary"
                          title="Ranking is calculated in integer milliseconds"
                        >
                          {formatTime(row.timeMs)}
                        </span>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </Card>

      {/* ── Pagination Footer ───────────────────────────────────── */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between mt-6 gap-4">
          <Button
            variant="secondary"
            onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
            disabled={safeCurrentPage === 1}
            className="text-[14px] min-h-[44px] px-[16px]"
          >
            ← Previous
          </Button>

          <div className="text-[13px] text-muted text-center">
            <span>Page {safeCurrentPage} of {totalPages}</span>
            {!isAutoCyclePaused && (
              <span className="block sm:inline sm:ml-2 text-secondary text-[12px]">
                (Next in {cycleSecondsLeft}s)
              </span>
            )}
          </div>

          <Button
            variant="secondary"
            onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
            disabled={safeCurrentPage === totalPages}
            className="text-[14px] min-h-[44px] px-[16px]"
          >
            Next →
          </Button>
        </div>
      )}

      {/* Technical Footnote */}
      <p className="text-[12px] text-muted text-center mt-6">
        Competition ranking order: Final Lives DESC, Correct Answers DESC, Total Time ASC. Times shown in seconds; server resolves ties using millisecond precision.
      </p>
    </div>
  );
}
