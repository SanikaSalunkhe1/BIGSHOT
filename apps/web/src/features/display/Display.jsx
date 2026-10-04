import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { fetchLeaderboard } from '../../lib/api/leaderboard';
import { subscribeEvent } from '../../lib/socket';
import Card from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import LoadingState from '../../components/ui/LoadingState';

const ROWS_PER_PAGE = 8;
const ROTATE_INTERVAL_MS = 12000; // 12s per page on stage projector

export default function Display() {
  const [data, setData] = useState([]);
  const [eventId, setEventId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const [lastUpdated, setLastUpdated] = useState('Just now');
  const [isFullscreen, setIsFullscreen] = useState(false);

  const loadData = useCallback(() => {
    fetchLeaderboard()
      .then((res) => {
        setData(res.rows || []);
        if (res.eventId) setEventId(res.eventId);
        setLastUpdated(res.updatedAt || 'Live');
        setLoading(false);
      })
      .catch((err) => {
        console.error('Display leaderboard fetch error:', err);
        setLoading(false);
      });
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  // Real-time socket sync
  useEffect(() => {
    if (!eventId) return;
    const unsubscribe = subscribeEvent(eventId, () => {
      loadData();
    });
    return () => unsubscribe();
  }, [eventId, loadData]);

  const totalPages = Math.max(1, Math.ceil(data.length / ROWS_PER_PAGE));

  // Auto page cycling for stage projector
  useEffect(() => {
    if (totalPages <= 1) return;
    const interval = setInterval(() => {
      setCurrentPage((prev) => (prev >= totalPages ? 1 : prev + 1));
    }, ROTATE_INTERVAL_MS);
    return () => clearInterval(interval);
  }, [totalPages]);

  const paginatedRows = useMemo(() => {
    const start = (currentPage - 1) * ROWS_PER_PAGE;
    return data.slice(start, start + ROWS_PER_PAGE);
  }, [data, currentPage]);

  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen().then(() => setIsFullscreen(true)).catch(() => {});
    } else {
      if (document.exitFullscreen) {
        document.exitFullscreen().then(() => setIsFullscreen(false)).catch(() => {});
      }
    }
  };

  if (loading && data.length === 0) {
    return (
      <div className="min-h-screen bg-canvas flex items-center justify-center">
        <LoadingState text="Initializing Stage Display..." />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-canvas text-primary p-6 md:p-10 flex flex-col justify-between select-none">
      {/* Top Banner */}
      <header className="flex items-center justify-between border-b border-border-subtle pb-6">
        <div>
          <div className="flex items-center gap-3">
            <span className="inline-block w-3 h-3 rounded-full bg-accent animate-ping" />
            <span className="font-mono text-xs uppercase tracking-widest text-accent font-bold">
              Stage Projector Feed • Live Standings
            </span>
          </div>
          <h1 className="text-3xl md:text-5xl font-display font-black tracking-tight text-primary mt-1">
            TECHNITUDE BIG SHOT
          </h1>
        </div>

        <div className="flex items-center gap-4">
          <div className="text-right hidden sm:block">
            <div className="text-xs text-secondary font-mono">STATUS</div>
            <div className="text-sm font-bold text-success flex items-center gap-1.5 justify-end">
              <span className="w-2 h-2 rounded-full bg-success" /> Live Broadcast
            </div>
          </div>
          <Button variant="secondary" size="sm" onClick={toggleFullscreen}>
            {isFullscreen ? 'Exit Fullscreen' : '⛶ Fullscreen'}
          </Button>
        </div>
      </header>

      {/* Main Leaderboard Table */}
      <main className="my-6 flex-1 flex flex-col justify-center">
        <Card className="overflow-hidden border-border-subtle bg-panel/90 shadow-2xl">
          <table className="w-full text-left">
            <thead className="bg-canvas/80 text-secondary text-xs uppercase font-mono border-b border-border-subtle">
              <tr>
                <th className="py-4 px-6 w-24">Rank</th>
                <th className="py-4 px-6">Contestant</th>
                <th className="py-4 px-6 text-center">Final Lives</th>
                <th className="py-4 px-6 text-center">Correct Answers</th>
                <th className="py-4 px-6 text-right">Response Time</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border-subtle text-base md:text-lg">
              {paginatedRows.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-12 text-center text-secondary">
                    Standings will display as match sessions complete.
                  </td>
                </tr>
              ) : (
                paginatedRows.map((row) => (
                  <tr key={row.code || row.rank} className="transition-colors hover:bg-canvas/40">
                    <td className="py-4 px-6 font-mono font-black text-accent text-xl">
                      #{row.rank}
                    </td>
                    <td className="py-4 px-6">
                      <div className="font-bold text-primary flex items-center gap-2">
                        <span>{row.name || row.code}</span>
                        <span className="font-mono text-xs text-secondary">({row.code})</span>
                      </div>
                    </td>
                    <td className="py-4 px-6 text-center font-mono font-bold text-xl">
                      {row.finalLives ?? 5} <span className="text-danger text-sm">♥</span>
                    </td>
                    <td className="py-4 px-6 text-center font-mono font-semibold">
                      {row.correctAnswers ?? 0} / 5
                    </td>
                    <td className="py-4 px-6 text-right font-mono text-secondary text-sm">
                      {row.totalTimeFormatted || `${((row.totalTimeMs || 0) / 1000).toFixed(1)}s`}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </Card>
      </main>

      {/* Bottom Ticker & Page Indicators */}
      <footer className="flex items-center justify-between border-t border-border-subtle pt-4 text-xs text-secondary font-mono">
        <div>
          <span>Total Qualified Players: </span>
          <span className="text-primary font-bold">{data.length}</span>
        </div>

        {totalPages > 1 && (
          <div className="flex items-center gap-2">
            <span>Page {currentPage} of {totalPages}</span>
            <div className="flex gap-1">
              {Array.from({ length: totalPages }).map((_, i) => (
                <span
                  key={i}
                  className={`w-2 h-2 rounded-full ${
                    currentPage === i + 1 ? 'bg-accent' : 'bg-border-subtle'
                  }`}
                />
              ))}
            </div>
          </div>
        )}

        <div>
          <span>Last Sync: </span>
          <span className="text-primary font-semibold">{lastUpdated}</span>
        </div>
      </footer>
    </div>
  );
}
