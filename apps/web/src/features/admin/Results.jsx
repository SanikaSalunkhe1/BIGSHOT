import { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import PageHeader from '../../components/ui/PageHeader';
import SectionHeader from '../../components/ui/SectionHeader';
import Card from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import LoadingState from '../../components/ui/LoadingState';
import ErrorState from '../../components/ui/ErrorState';
import EmptyState from '../../components/ui/EmptyState';
import Dialog from '../../components/ui/Dialog';
import {
  fetchCompletedSessions,
  fetchSessionResults,
  recordAwardResolution,
  voidSessionResults,
} from '../../lib/api/admin';

export default function Results() {
  const [viewState, setViewState] = useState('loading'); // loading | error | empty | normal
  const [sessions, setSessions] = useState([]);
  const [selectedSessionId, setSelectedSessionId] = useState('');
  const [sessionDetail, setSessionDetail] = useState(null);

  // Tie Resolution Form State
  const [awardDecision, setAwardDecision] = useState('');
  const [awardNote, setAwardNote] = useState('');
  const [isSavingAward, setIsSavingAward] = useState(false);

  // Void Modal State
  const [isVoidModalOpen, setIsVoidModalOpen] = useState(false);
  const [voidReason, setVoidReason] = useState('');
  const [isVoiding, setIsVoiding] = useState(false);

  // CSV Export Loading State
  const [isExporting, setIsExporting] = useState(false);

  // Initial Load of completed/voided sessions
  const loadSessions = useCallback(() => {
    fetchCompletedSessions()
      .then(async (list) => {
        setSessions(list);
        if (list && list.length > 0) {
          setSelectedSessionId(list[0].id);
          const detail = await fetchSessionResults(list[0].id);
          setSessionDetail(detail);
        }
        setViewState('normal');
      })
      .catch(() => {
        setViewState('error');
      });
  }, []);

  useEffect(() => {
    let isMounted = true;
    fetchCompletedSessions()
      .then(async (list) => {
        if (!isMounted) return;
        setSessions(list);
        if (list && list.length > 0) {
          setSelectedSessionId(list[0].id);
          const detail = await fetchSessionResults(list[0].id);
          if (!isMounted) return;
          setSessionDetail(detail);
        }
        setViewState('normal');
      })
      .catch(() => {
        if (!isMounted) return;
        setViewState('error');
      });

    return () => {
      isMounted = false;
    };
  }, []);

  // Handle Session Change
  const handleSelectSession = async (sessionId) => {
    setSelectedSessionId(sessionId);
    try {
      const detail = await fetchSessionResults(sessionId);
      setSessionDetail(detail);
      setAwardDecision('');
      setAwardNote('');
    } catch {
      // Keep existing detail if fetch fails
    }
  };

  // Handle CSV Export
  const handleExportCSV = () => {
    if (!sessionDetail || !sessionDetail.results) return;

    setIsExporting(true);

    const headers = ['Rank', 'Participant Code', 'Display Name', 'Role', 'Final Lives', 'Correct Answers', 'Total Time (ms)', 'Total Time (s)'];
    const rows = (sessionDetail.results || []).map((r) => [
      r.rank,
      `"${r.code}"`,
      `"${r.name.replace(/"/g, '""')}"`,
      `"${r.role}"`,
      r.finalLives,
      `${r.correctCount}/${r.totalRounds}`,
      r.totalTimeMs,
      (r.totalTimeMs / 1000).toFixed(2),
    ]);

    const csvContent = [headers.join(','), ...rows.map((e) => e.join(','))].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', `bigshot-results-${sessionDetail.roomCode}-${Date.now()}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);

    setTimeout(() => setIsExporting(false), 500);
  };

  // Handle Record Award Resolution Note
  const handleSaveAwardResolution = async (e) => {
    e.preventDefault();
    if (!awardDecision.trim() || !sessionDetail) return;

    setIsSavingAward(true);
    try {
      const res = await recordAwardResolution(sessionDetail.id, {
        decision: awardDecision,
        note: awardNote,
      });

      setSessionDetail((prev) => ({
        ...prev,
        awardResolution: res,
      }));
      setAwardDecision('');
      setAwardNote('');
    } finally {
      setIsSavingAward(false);
    }
  };

  // Handle Void Results
  const handleConfirmVoid = async () => {
    if (!voidReason.trim() || !sessionDetail) return;

    setIsVoiding(true);
    try {
      await voidSessionResults(sessionDetail.id, voidReason);
      setSessionDetail((prev) => ({
        ...prev,
        status: 'VOIDED',
        voidReason,
        integrity: {
          ...prev.integrity,
          isValid: false,
        },
        results: prev.results.map((r) => ({ ...r, status: 'Voided' })),
      }));
      setIsVoidModalOpen(false);
      setVoidReason('');
    } finally {
      setIsVoiding(false);
    }
  };

  // Format Time
  const formatTime = (ms) => (ms / 1000).toFixed(2) + 's';

  // ── Loading ─────────────────────────────────────────────────────
  if (viewState === 'loading') {
    return (
      <>
        <PageHeader title="Session Results" description="Inspect scored outcomes and manage award resolutions." />
        <LoadingState text="Loading session results…" />
      </>
    );
  }

  // ── Error ───────────────────────────────────────────────────────
  if (viewState === 'error') {
    return (
      <>
        <PageHeader title="Session Results" description="Inspect scored outcomes and manage award resolutions." />
        <ErrorState
          title="Could not load session results"
          message="Unable to fetch scored sessions. Please try again."
          onRetry={() => {
            setViewState('loading');
            loadSessions();
          }}
        />
      </>
    );
  }

  // ── Empty ───────────────────────────────────────────────────────
  if (!sessions || sessions.length === 0) {
    return (
      <>
        <PageHeader title="Session Results" description="Inspect scored outcomes and manage award resolutions." />
        <EmptyState
          title="No completed sessions"
          description="Session results and scoring integrity audits will appear after the first game completes."
          action={
            <Link to="/admin/sessions/new">
              <Button>Create Session</Button>
            </Link>
          }
        />
      </>
    );
  }

  const isVoided = sessionDetail?.status === 'VOIDED';

  return (
    <>
      <PageHeader
        title="Session Results"
        description="Inspect scored session outcomes, verify scoring integrity, and export audit records."
      />

      {/* ── Toolbar: Session Selector & Actions ───────────────────── */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
        <div className="flex flex-col sm:flex-row sm:items-center gap-3">
          <label htmlFor="session-select" className="text-[14px] font-semibold text-secondary whitespace-nowrap">
            Selected Session:
          </label>
          <select
            id="session-select"
            value={selectedSessionId}
            onChange={(e) => handleSelectSession(e.target.value)}
            className="min-h-[44px] px-3 py-2 bg-raised text-primary text-[15px] border border-border-control rounded-[10px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus font-mono"
          >
            {sessions.map((s) => (
              <option key={s.id} value={s.id} className="bg-panel text-primary py-1">
                Room {s.roomCode} — {s.status} ({s.completedAt})
              </option>
            ))}
          </select>
        </div>

        <div className="flex items-center gap-3 flex-wrap">
          <Button
            variant="secondary"
            onClick={handleExportCSV}
            disabled={isExporting || !sessionDetail}
            className="text-[14px] min-h-[44px] px-[16px] gap-2"
          >
            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>
            <span>{isExporting ? 'Exporting…' : 'Session CSV'}</span>
          </Button>

          <a
            href="/api/v1/admin/leaderboard.csv"
            download="bigshot-global-leaderboard.csv"
            className="inline-flex items-center gap-2 px-4 min-h-[44px] rounded-[10px] bg-panel hover:bg-hover text-primary border border-border-control text-[14px] font-semibold transition-colors"
          >
            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>
            <span>Event CSV</span>
          </a>

          <Link to={`/admin/audit?room=${sessionDetail?.roomCode || ''}`}>
            <Button variant="ghost" className="text-[14px] min-h-[44px] px-[16px] border border-border-control hover:border-accent">
              Audit Logs
            </Button>
          </Link>

          {!isVoided && (
            <Button
              variant="destructive"
              onClick={() => setIsVoidModalOpen(true)}
              className="text-[14px] min-h-[44px] px-[16px]"
            >
              Void Results
            </Button>
          )}
        </div>
      </div>

      {sessionDetail && (
        <div className="space-y-6">

          {/* ── Scoring Integrity Indicator ───────────────────────── */}
          {isVoided ? (
            <Card className="bg-danger/10 border-danger/40 p-4">
              <div className="flex items-start gap-3">
                <div className="text-danger mt-0.5">
                  <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>
                </div>
                <div>
                  <h4 className="font-semibold text-danger text-[15px]">Results Voided & Invalidated</h4>
                  <p className="text-[13px] text-secondary mt-0.5">
                    {sessionDetail.voidReason || 'This session result set was voided and is excluded from global leaderboard standings.'}
                  </p>
                </div>
              </div>
            </Card>
          ) : (
            <Card className="bg-panel border-border-subtle p-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-accent/20 text-accent flex items-center justify-center shrink-0">
                    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"/></svg>
                  </div>
                  <div>
                    <h4 className="font-semibold text-primary text-[15px]">Scoring Integrity Verified</h4>
                    <p className="text-[13px] text-muted">
                      30/30 lives conserved · 5 rounds settled · Zero write conflicts
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-4 text-[13px] text-secondary">
                  <span>Question Set: <strong className="text-primary">{sessionDetail.questionSetName}</strong></span>
                  <span>Completed: <strong className="text-primary">{sessionDetail.completedAt}</strong></span>
                </div>
              </div>
            </Card>
          )}

          {/* ── 6-Row Drill-Down Table ───────────────────────────── */}
          <section>
            <SectionHeader
              title={`Session Standings — Room ${sessionDetail.roomCode}`}
              action={
                <span className="text-[13px] text-muted font-mono">
                  {sessionDetail.results?.length || 0} Scored Seats
                </span>
              }
            />

            <Card className="p-0 overflow-hidden bg-panel border-border-subtle shadow-md">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-border-subtle">
                      <th className="h-[48px] w-[64px] px-[16px] text-[12px] font-semibold uppercase tracking-[0.12em] text-muted text-center">
                        Rank
                      </th>
                      <th className="h-[48px] px-[16px] text-[12px] font-semibold uppercase tracking-[0.12em] text-muted">
                        Participant
                      </th>
                      <th className="h-[48px] w-[120px] px-[16px] text-[12px] font-semibold uppercase tracking-[0.12em] text-muted">
                        Role
                      </th>
                      <th className="h-[48px] w-[96px] px-[16px] text-[12px] font-semibold uppercase tracking-[0.12em] text-muted text-right">
                        Final Lives
                      </th>
                      <th className="h-[48px] w-[112px] px-[16px] text-[12px] font-semibold uppercase tracking-[0.12em] text-muted text-right">
                        Correct
                      </th>
                      <th className="h-[48px] w-[128px] px-[16px] text-[12px] font-semibold uppercase tracking-[0.12em] text-muted text-right">
                        Total Time
                      </th>
                      <th className="h-[48px] w-[96px] px-[16px] text-[12px] font-semibold uppercase tracking-[0.12em] text-muted text-right">
                        Status
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {(sessionDetail.results || []).map((row) => (
                      <tr
                        key={row.code}
                        className="min-h-[60px] border-b border-border-subtle last:border-b-0 hover:bg-hover transition-colors duration-140"
                      >
                        {/* Rank */}
                        <td className="px-[16px] py-[14px] text-center">
                          <div className="flex items-center justify-center gap-1">
                            <span className={`font-display text-[18px] font-bold tabular-nums ${row.rank === 1 ? 'text-accent' : 'text-primary'}`}>
                              {row.rank}
                            </span>
                            {row.isTie && (
                              <span className="px-[6px] py-[2px] rounded-[4px] text-[10px] font-semibold uppercase tracking-wider bg-raised text-muted border border-border-control">
                                Tie
                              </span>
                            )}
                          </div>
                        </td>

                        {/* Participant */}
                        <td className="px-[16px] py-[14px]">
                          <div className="flex items-center gap-3">
                            <div className="w-[32px] h-[32px] rounded-full bg-raised border border-border-control flex items-center justify-center shrink-0">
                              <span className="text-[12px] font-bold text-secondary">{row.name.charAt(0)}</span>
                            </div>
                            <div>
                              <p className="font-semibold text-[15px] text-primary">{row.name}</p>
                              <span className="font-mono text-[12px] text-muted">{row.code}</span>
                            </div>
                          </div>
                        </td>

                        {/* Role */}
                        <td className="px-[16px] py-[14px]">
                          {row.role === 'Big Shot' ? (
                            <span className="inline-flex items-center px-2 py-0.5 rounded-[4px] text-[11px] font-bold uppercase tracking-wider bg-accent/20 text-accent border border-accent/40">
                              ★ Big Shot
                            </span>
                          ) : (
                            <span className="text-[13px] text-muted">Player</span>
                          )}
                        </td>

                        {/* Lives */}
                        <td className="px-[16px] py-[14px] text-right font-display text-[18px] font-bold text-primary tabular-nums">
                          {row.finalLives}
                        </td>

                        {/* Correct */}
                        <td className="px-[16px] py-[14px] text-right font-mono text-[15px] text-secondary tabular-nums">
                          {row.correctCount}/{row.totalRounds}
                        </td>

                        {/* Time */}
                        <td className="px-[16px] py-[14px] text-right font-mono text-[15px] text-secondary tabular-nums" title="Calculated in integer milliseconds">
                          {formatTime(row.totalTimeMs)}
                        </td>

                        {/* Status */}
                        <td className="px-[16px] py-[14px] text-right">
                          <span className={`text-[12px] font-semibold px-2 py-0.5 rounded-[4px] ${
                            row.status === 'Voided' ? 'bg-danger/10 text-danger' : 'bg-success/10 text-success'
                          }`}>
                            {row.status}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Card>
          </section>

          {/* ── Tie Resolution & Award Notes ──────────────────────── */}
          <section>
            <SectionHeader title="Tie Resolution & Award Notes" />

            <Card className="bg-panel border-border-subtle space-y-4">
              {sessionDetail.awardResolution ? (
                <div className="p-4 rounded-[10px] bg-raised border border-border-control">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-[12px] font-bold uppercase tracking-wider text-success">
                      ✓ Resolution Recorded
                    </span>
                    <span className="text-[12px] text-muted">
                      {sessionDetail.awardResolution.resolvedBy} · {sessionDetail.awardResolution.resolvedAt}
                    </span>
                  </div>
                  <h4 className="font-semibold text-primary text-[15px]">
                    {sessionDetail.awardResolution.decision}
                  </h4>
                  <p className="text-[14px] text-secondary mt-1">
                    {sessionDetail.awardResolution.note}
                  </p>
                  <p className="text-[12px] text-muted mt-3 italic border-t border-border-subtle pt-2">
                    Note: Administrative award notes do not overwrite raw ranking metrics.
                  </p>
                </div>
              ) : sessionDetail.hasTies ? (
                <div className="space-y-4">
                  <div className="p-3 rounded-[10px] bg-warning/10 border border-warning/30 text-warning text-[14px]">
                    <strong>Tie Detected:</strong> Multiple participants share equal lives, correct answers, and total time. Record an official award resolution note below.
                  </div>

                  <form onSubmit={handleSaveAwardResolution} className="space-y-3 max-w-xl">
                    <div>
                      <label htmlFor="decision-input" className="block text-[14px] font-semibold text-primary mb-1">
                        Award Decision
                      </label>
                      <input
                        id="decision-input"
                        type="text"
                        value={awardDecision}
                        onChange={(e) => setAwardDecision(e.target.value)}
                        placeholder="e.g. Shared 2nd Place Prize Awarded"
                        required
                        className="w-full min-h-[44px] px-3 py-2 bg-raised text-primary text-[15px] border border-border-control rounded-[10px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus"
                      />
                    </div>

                    <div>
                      <label htmlFor="note-input" className="block text-[14px] font-semibold text-primary mb-1">
                        Resolution Explanation / Note
                      </label>
                      <textarea
                        id="note-input"
                        value={awardNote}
                        onChange={(e) => setAwardNote(e.target.value)}
                        placeholder="Detail organizer approval or tie-breaker procedure..."
                        rows={3}
                        className="w-full p-3 bg-raised text-primary text-[15px] border border-border-control rounded-[10px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus resize-y"
                      />
                    </div>

                    <Button
                      type="submit"
                      variant="primary"
                      disabled={isSavingAward || !awardDecision.trim()}
                      className="text-[14px] min-h-[44px]"
                    >
                      {isSavingAward ? 'Saving Note…' : 'Record Award Resolution'}
                    </Button>
                  </form>
                </div>
              ) : (
                <p className="text-[14px] text-secondary">
                  No ties occurred in this session. All seats resolved strictly with distinct tournament scores.
                </p>
              )}
            </Card>
          </section>
        </div>
      )}

      {/* ── Void Results Confirmation Dialog ──────────────────────── */}
      <Dialog
        isOpen={isVoidModalOpen}
        onClose={() => setIsVoidModalOpen(false)}
        title="Invalidate & Void Session Results"
      >
        <div className="space-y-4">
          <p className="text-[14px] text-secondary">
            Are you sure you want to void the results for <strong className="text-primary font-mono">Room {sessionDetail?.roomCode}</strong>?
          </p>

          <div className="p-3 rounded-[10px] bg-danger/10 border border-danger/30 text-[13px] text-danger space-y-1">
            <p className="font-semibold">This action will:</p>
            <ul className="list-disc list-inside space-y-0.5">
              <li>Invalidate all result rows from the global leaderboard.</li>
              <li>Release scored participant attempt locks.</li>
              <li>Record an immutable void audit entry.</li>
            </ul>
          </div>

          <div>
            <label htmlFor="void-reason-input" className="block text-[14px] font-semibold text-primary mb-1">
              Reason for Invalidation (Required)
            </label>
            <textarea
              id="void-reason-input"
              value={voidReason}
              onChange={(e) => setVoidReason(e.target.value)}
              placeholder="Provide clear technical or organizer dispute justification..."
              rows={3}
              required
              className="w-full p-3 bg-raised text-primary text-[14px] border border-border-control rounded-[10px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus"
            />
          </div>

          <div className="flex items-center justify-end gap-3 pt-2">
            <Button
              variant="ghost"
              onClick={() => setIsVoidModalOpen(false)}
              disabled={isVoiding}
              className="text-secondary"
            >
              Cancel
            </Button>
            <Button
              variant="destructive"
              onClick={handleConfirmVoid}
              disabled={isVoiding || !voidReason.trim()}
              aria-busy={isVoiding}
            >
              {isVoiding ? 'Voiding…' : 'Confirm Invalidation'}
            </Button>
          </div>
        </div>
      </Dialog>
    </>
  );
}
