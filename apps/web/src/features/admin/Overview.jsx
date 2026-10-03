import { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import PageHeader from '../../components/ui/PageHeader';
import SectionHeader from '../../components/ui/SectionHeader';
import Card from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import LoadingState from '../../components/ui/LoadingState';
import ErrorState from '../../components/ui/ErrorState';
import EmptyState from '../../components/ui/EmptyState';
import { fetchOverviewData, cancelSession } from '../../lib/api/admin';

// ─── Phase display helpers ──────────────────────────────────────────
const PHASE_CONFIG = {
  WAITING:          { label: 'Waiting',    variant: 'info' },
  QUESTION_ACTIVE:  { label: 'Question',   variant: 'info' },
  ANSWERS_LOCKED:   { label: 'Locked',     variant: 'warning' },
  BIG_SHOT_GUESS:   { label: 'Guess',      variant: 'warning' },
  ROUND_RESULT:     { label: 'Result',     variant: 'info' },
  COMPLETED:        { label: 'Completed',  variant: 'info' },
  CANCELLED:        { label: 'Cancelled',  variant: 'danger' },
};

function PhaseBadge({ phase }) {
  const config = PHASE_CONFIG[phase] || { label: phase, variant: 'info' };
  const colorMap = {
    info: 'bg-info/10 text-info',
    warning: 'bg-warning/10 text-warning',
    danger: 'bg-danger/10 text-danger',
  };
  return (
    <span
      className={`inline-flex items-center px-[8px] py-[4px] rounded-[6px] text-[12px] font-semibold uppercase tracking-[0.12em] ${colorMap[config.variant]}`}
    >
      {config.label}
    </span>
  );
}

// ─── Metric Card ────────────────────────────────────────────────────
function MetricCard({ label, value }) {
  return (
    <Card className="flex flex-col gap-[8px]">
      <span className="text-[12px] font-semibold uppercase tracking-[0.12em] text-muted">
        {label}
      </span>
      <span className="text-[30px] md:text-[40px] font-display font-bold text-primary leading-[1.15] tabular-nums">
        {value}
      </span>
    </Card>
  );
}

// ─── Main Component ─────────────────────────────────────────────────
export default function Overview() {
  const [viewState, setViewState] = useState('loading'); // loading | error | empty | normal
  const [metrics, setMetrics] = useState(null);
  const [activeSessions, setActiveSessions] = useState([]);
  const [auditActions, setAuditActions] = useState([]);

  // Load dashboard data via API entrypoint
  const loadOverview = useCallback(() => {
    fetchOverviewData()
      .then((data) => {
        setMetrics(data.metrics);
        setActiveSessions(data.activeSessions);
        setAuditActions(data.auditActions);
        setViewState('normal');
      })
      .catch(() => {
        setViewState('error');
      });
  }, []);

  useEffect(() => {
    let isMounted = true;
    fetchOverviewData()
      .then((data) => {
        if (!isMounted) return;
        setMetrics(data.metrics);
        setActiveSessions(data.activeSessions);
        setAuditActions(data.auditActions);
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

  const handleCancelSession = async (session) => {
    if (!confirm(`Are you sure you want to cancel Room ${session.roomCode}? All participants will be released back to the waiting pool.`)) {
      return;
    }
    try {
      await cancelSession(session.id, {
        reason: 'Host cancelled from overview',
        expectedVersion: session.stateVersion || 1
      });
      loadOverview();
    } catch (err) {
      alert(err.message || 'Failed to cancel session');
    }
  };

  // ── Loading ─────────────────────────────────────────────────────
  if (viewState === 'loading') {
    return (
      <>
        <PageHeader title="Dashboard" description="Event overview and session management" />
        <LoadingState text="Loading dashboard…" />
      </>
    );
  }

  // ── Error ───────────────────────────────────────────────────────
  if (viewState === 'error') {
    return (
      <>
        <PageHeader title="Dashboard" description="Event overview and session management" />
        <ErrorState
          title="Could not load dashboard"
          message="Something went wrong while fetching your data. Please try again."
          onRetry={() => {
            setViewState('loading');
            loadOverview();
          }}
        />
      </>
    );
  }

  // ── Empty (no participants or sessions registered yet) ──────────
  const isEmpty = metrics && metrics.waitingParticipants === 0 && metrics.activeSessions === 0 && metrics.completedSessions === 0;

  if (isEmpty) {
    return (
      <>
        <PageHeader title="Dashboard" description="Event overview and session management" />
        <EmptyState
          title="No sessions yet"
          description="Register participants first, then create a session to get started."
          action={
            <Link to="/admin/participants">
              <Button>Register Participants</Button>
            </Link>
          }
        />
      </>
    );
  }

  // ── Normal ──────────────────────────────────────────────────────
  return (
    <>
      <PageHeader title="Dashboard" description="Event overview and session management" />

      {/* ── Metric Cards ─────────────────────────────────────────── */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <MetricCard label="Waiting Participants" value={metrics.waitingParticipants} />
        <MetricCard label="Active Sessions" value={metrics.activeSessions} />
        <MetricCard label="Completed Sessions" value={metrics.completedSessions} />
        <MetricCard label="Scored Participants" value={metrics.scoredParticipants} />
      </div>

      {/* ── Active Sessions ──────────────────────────────────────── */}
      <section className="mb-8">
        <SectionHeader
          title="Active Sessions"
          action={
            <Link to="/admin/sessions/new">
              <Button variant="secondary" className="text-[14px]">New Session</Button>
            </Link>
          }
        />

        {activeSessions.length === 0 ? (
          <Card className="py-8">
            <p className="text-center text-secondary text-[14px]">
              No active sessions. <Link to="/admin/sessions/new" className="text-accent underline hover:underline-offset-2">Create one</Link> to get started.
            </p>
          </Card>
        ) : (
          <Card className="p-0 overflow-hidden">
            {/* Table wrapper for horizontal scroll on small screens */}
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead>
                  <tr className="border-b border-border-subtle">
                    <th className="h-[48px] px-[16px] text-[12px] font-semibold uppercase tracking-[0.12em] text-muted">Room</th>
                    <th className="h-[48px] px-[16px] text-[12px] font-semibold uppercase tracking-[0.12em] text-muted">Phase</th>
                    <th className="h-[48px] px-[16px] text-[12px] font-semibold uppercase tracking-[0.12em] text-muted text-right">Round</th>
                    <th className="h-[48px] px-[16px] text-[12px] font-semibold uppercase tracking-[0.12em] text-muted text-right">Submissions</th>
                    <th className="h-[48px] px-[16px] text-[12px] font-semibold uppercase tracking-[0.12em] text-muted text-right">Status</th>
                    <th className="h-[48px] px-[16px] text-[12px] font-semibold uppercase tracking-[0.12em] text-muted text-right">Action</th>
                  </tr>
                </thead>
                <tbody>
                  {activeSessions.map((session) => (
                    <tr key={session.id} className="border-b border-border-subtle last:border-b-0 hover:bg-hover transition-colors duration-140">
                      <td className="min-h-[60px] px-[16px] py-[12px]">
                        <span className="font-mono text-[16px] font-semibold text-primary tracking-[0.08em]">
                          {session.roomCode}
                        </span>
                      </td>
                      <td className="min-h-[60px] px-[16px] py-[12px]">
                        <PhaseBadge phase={session.phase} />
                      </td>
                      <td className="min-h-[60px] px-[16px] py-[12px] text-right tabular-nums text-secondary">
                        {session.round > 0 ? `${session.round}/${session.totalRounds}` : '—'}
                      </td>
                      <td className="min-h-[60px] px-[16px] py-[12px] text-right tabular-nums text-secondary">
                        {session.submissions}/{session.totalSeats}
                      </td>
                      <td className="min-h-[60px] px-[16px] py-[12px] text-right">
                        {session.connectionWarning ? (
                          <span className="inline-flex items-center gap-[6px] text-[13px] text-warning">
                            <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                              <path d="M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z" />
                              <line x1="12" y1="9" x2="12" y2="13" />
                              <line x1="12" y1="17" x2="12.01" y2="17" />
                            </svg>
                            <span>Connection issue</span>
                          </span>
                        ) : (
                          <span className="text-[13px] text-success">Connected</span>
                        )}
                      </td>
                      <td className="min-h-[60px] px-[16px] py-[12px] text-right">
                        <div className="flex items-center justify-end gap-2">
                          <Link to={`/admin/sessions/${session.id}`}>
                            <Button variant="ghost" className="text-[14px] min-h-[36px] px-[12px]">
                              Open
                            </Button>
                          </Link>
                          <Button
                            variant="danger"
                            onClick={() => handleCancelSession(session)}
                            className="text-[12px] min-h-[36px] px-[10px] bg-danger/10 text-danger hover:bg-danger/20 border-danger/30"
                          >
                            Cancel
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>
        )}
      </section>

      {/* ── Recent Activity ──────────────────────────────────────── */}
      <section>
        <SectionHeader
          title="Recent Activity"
          action={
            <Link to="/admin/audit">
              <Button variant="ghost" className="text-[14px]">View All</Button>
            </Link>
          }
        />

        <Card className="p-0 overflow-hidden">
          <ul className="divide-y divide-border-subtle">
            {auditActions.map((action) => (
              <li key={action.id} className="flex items-center justify-between px-[16px] py-[12px] gap-[12px]">
                <div className="flex items-center gap-[12px] min-w-0">
                  {/* Actor icon */}
                  <div className="w-[32px] h-[32px] rounded-full bg-raised flex items-center justify-center shrink-0">
                    <span className="text-[12px] font-semibold text-secondary">
                      {action.actor.charAt(0).toUpperCase()}
                    </span>
                  </div>
                  <div className="min-w-0">
                    <p className="text-[14px] text-primary truncate">
                      <span className="font-semibold">{action.actor}</span>
                      {' '}
                      {action.action}
                      {action.room !== '—' && (
                        <span className="font-mono text-[13px] text-accent ml-[6px]">{action.room}</span>
                      )}
                    </p>
                  </div>
                </div>
                <span className="text-[13px] text-muted whitespace-nowrap shrink-0">
                  {action.timeAgo}
                </span>
              </li>
            ))}
          </ul>
        </Card>
      </section>
    </>
  );
}
