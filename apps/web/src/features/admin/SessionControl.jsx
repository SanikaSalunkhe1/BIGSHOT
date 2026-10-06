import { generateUUID } from '../../utils/uuid.js';
import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  fetchSessionById,
  startSession,
  pauseSession,
  resumeSession,
  nextRound,
  cancelSession,
  proxyGuess,
  voidRound,
  restartSession
} from '../../lib/api/admin';
import { subscribeSession } from '../../lib/socket';
import Button from '../../components/ui/Button';
import Card from '../../components/ui/Card';
import PageHeader from '../../components/ui/PageHeader';
import SectionHeader from '../../components/ui/SectionHeader';
import LoadingState from '../../components/ui/LoadingState';
import ErrorState from '../../components/ui/ErrorState';

export default function SessionControl() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [session, setSession] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isActionPending, setIsActionPending] = useState(false);
  const [socketConnected, setSocketConnected] = useState(false);
  const lastStateVersionRef = useRef(0);

  // Dialog states for emergency host actions
  const [dialogMode, setDialogMode] = useState(null); // 'PROXY_GUESS' | 'VOID_ROUND' | 'RESTART' | 'CANCEL' | null
  const [dialogReason, setDialogReason] = useState('');
  const [proxyTargetId, setProxyTargetId] = useState('');

  const loadSession = async () => {
    try {
      const data = await fetchSessionById(id);
      if (data) {
        const v = data.stateVersion || 0;
        if (v >= lastStateVersionRef.current) {
          lastStateVersionRef.current = v;
          setSession(data);
        }
      }
      setError(null);
      return data;
    } catch (err) {
      setError(err.message || 'Failed to load session');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadSession();

    const unsubscribe = subscribeSession(
      id,
      (snapshot, stateVersion) => {
        if (stateVersion !== undefined && stateVersion < lastStateVersionRef.current) {
          return;
        }
        if (stateVersion !== undefined) {
          lastStateVersionRef.current = stateVersion;
        }
        setSession((prev) => ({ ...prev, ...snapshot }));
        setIsLoading(false);
        setError(null);
      },
      (status) => {
        setSocketConnected(!!status.connected);
      }
    );

    // Fallback sync every 10s
    const interval = setInterval(loadSession, 10000);
    return () => {
      unsubscribe();
      clearInterval(interval);
    };
  }, [id]);

  const handleStart = async () => {
    setIsActionPending(true);
    try {
      await startSession(id, {
        commandId: generateUUID(),
        expectedVersion: session.stateVersion
      });
      await loadSession();
    } catch (err) {
      alert(err.message || 'Failed to start game');
    } finally {
      setIsActionPending(false);
    }
  };

  const handlePause = async () => {
    setIsActionPending(true);
    try {
      await pauseSession(id, {
        commandId: generateUUID(),
        expectedVersion: session.stateVersion,
        reason: 'Host emergency pause'
      });
      await loadSession();
    } catch (err) {
      alert(err.message || 'Failed to pause session');
    } finally {
      setIsActionPending(false);
    }
  };

  const handleResume = async () => {
    setIsActionPending(true);
    try {
      await resumeSession(id, {
        commandId: generateUUID(),
        expectedVersion: session.stateVersion,
        reason: 'Host resumed session'
      });
      await loadSession();
    } catch (err) {
      alert(err.message || 'Failed to resume session');
    } finally {
      setIsActionPending(false);
    }
  };

  const handleNextRound = async () => {
    setIsActionPending(true);
    try {
      await nextRound(id, {
        commandId: generateUUID(),
        expectedVersion: session.stateVersion
      });
      await loadSession();
    } catch (err) {
      alert(err.message || 'Failed to advance round');
    } finally {
      setIsActionPending(false);
    }
  };

  const handleExecuteDialogAction = async () => {
    setIsActionPending(true);
    try {
      if (dialogMode === 'PROXY_GUESS') {
        if (!proxyTargetId) {
          alert('Please select a target participant for the proxy guess.');
          setIsActionPending(false);
          return;
        }
        await proxyGuess(id, {
          commandId: generateUUID(),
          expectedVersion: session.stateVersion,
          roundAttemptId: session.currentRoundAttemptId || session.roundAttemptId,
          targetParticipantId: proxyTargetId,
          reason: dialogReason || 'Host proxy guess on participant timeout'
        });
      } else if (dialogMode === 'VOID_ROUND') {
        await voidRound(id, {
          commandId: generateUUID(),
          expectedVersion: session.stateVersion,
          roundAttemptId: session.currentRoundAttemptId || session.roundAttemptId,
          reason: dialogReason || 'Host voided round due to technical disruption'
        });
      } else if (dialogMode === 'RESTART') {
        await restartSession(id, {
          commandId: generateUUID(),
          expectedVersion: session.stateVersion,
          reason: dialogReason || 'Host requested session restart'
        });
      } else if (dialogMode === 'CANCEL') {
        await cancelSession(id, {
          commandId: generateUUID(),
          expectedVersion: session.stateVersion,
          reason: dialogReason || 'Host cancelled session'
        });
        navigate('/admin');
        return;
      }
      setDialogMode(null);
      setDialogReason('');
      setProxyTargetId('');
      await loadSession();
    } catch (err) {
      alert(err.message || 'Action failed');
    } finally {
      setIsActionPending(false);
    }
  };

  if (isLoading && !session) return <LoadingState text="Loading live session..." />;
  if (error && !session) return <ErrorState title="Error" message={error} onRetry={loadSession} />;
  if (!session) return <ErrorState title="Not Found" message="Session not found." />;

  const isPlayingPhase = ['QUESTION_ACTIVE', 'ANSWERS_LOCKED', 'BIG_SHOT_GUESS'].includes(session.phase);
  const eligibleTargets = (session.seats || []).filter(
    (s) => s.participantId !== session.bigShotParticipantId && (s.currentLives ?? s.lives ?? 5) > 0
  );

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title={`Room: ${session.publicCode}`}
        description={`Phase: ${session.phase} | Round: ${session.currentRoundNumber}/${session.ruleSnapshot?.totalRounds || 5}`}
        actions={
          <div className="flex items-center gap-3">
            <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold ${
              socketConnected ? 'bg-success/15 text-success border border-success/30' : 'bg-warning/15 text-warning border border-warning/30'
            }`}>
              <span className={`w-2 h-2 rounded-full ${socketConnected ? 'bg-success animate-pulse' : 'bg-warning'}`} />
              {socketConnected ? 'Real-Time Connected' : 'Synchronizing...'}
            </span>
            <Button variant="danger" onClick={() => setDialogMode('CANCEL')} disabled={isActionPending}>
              Cancel Room
            </Button>
          </div>
        }
      />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 flex flex-col gap-6">
          <Card>
            <SectionHeader title="Live Game Controls" />
            <div className="p-4 flex flex-col gap-4">
              {/* WAITING PHASE */}
              {session.phase === 'WAITING' && (
                <div className="flex flex-col gap-3">
                  <div className="text-sm text-secondary">
                    Wait for all {session?.seats?.length || 'players'} players to join and mark themselves as "Ready" before starting the match.
                  </div>
                  <Button variant="primary" onClick={handleStart} disabled={isActionPending} className="w-full sm:w-auto">
                    Start Match
                  </Button>
                </div>
              )}

              {/* ACTIVE PLAYING PHASES */}
              {isPlayingPhase && (
                <div className="space-y-4">
                  <div className="text-info border border-info/30 bg-info/10 p-4 rounded-lg flex flex-col gap-2">
                    <div className="font-semibold text-info flex items-center gap-2">
                      <span className="inline-block w-2.5 h-2.5 rounded-full bg-info animate-ping" />
                      Round {session.currentRoundNumber} in progress ({session.phase})
                    </div>
                    <div className="text-xs text-secondary">
                      Answers submitted: {session.submittedCount || 0} / {session?.seats?.length || '?'}
                    </div>
                  </div>

                  {/* Pause / Resume Controls */}
                  <div className="flex flex-wrap gap-3 pt-2">
                    {session.paused ? (
                      <Button variant="primary" onClick={handleResume} disabled={isActionPending}>
                        ▶ Resume Match
                      </Button>
                    ) : (
                      <Button variant="secondary" onClick={handlePause} disabled={isActionPending}>
                        ⏸ Pause Match
                      </Button>
                    )}

                    {session.phase === 'BIG_SHOT_GUESS' && (
                      <Button variant="secondary" onClick={() => setDialogMode('PROXY_GUESS')} disabled={isActionPending}>
                        Proxy Big Shot Guess
                      </Button>
                    )}

                    <Button variant="secondary" onClick={() => setDialogMode('VOID_ROUND')} disabled={isActionPending}>
                      Void Round
                    </Button>
                  </div>
                </div>
              )}

              {/* ROUND RESOLVED */}
              {session.phase === 'ROUND_RESULT' && session.currentRoundNumber < (session.ruleSnapshot?.totalRounds || 5) && (
                <div className="flex flex-col gap-3">
                  <div className="text-sm text-secondary">
                    Round {session.currentRoundNumber} complete. When players are ready, advance to the next round.
                  </div>
                  <Button variant="primary" onClick={handleNextRound} disabled={isActionPending} className="w-full sm:w-auto">
                    Advance to Round {session.currentRoundNumber + 1}
                  </Button>
                </div>
              )}

              {/* ALL ROUNDS RESOLVED */}
              {session.phase === 'ROUND_RESULT' && session.currentRoundNumber >= (session.ruleSnapshot?.totalRounds || 5) && (
                <div className="flex flex-col gap-3">
                  <div className="text-sm text-success font-semibold">
                    Tournament Completed! All 5 rounds have settled.
                  </div>
                  <Button variant="primary" onClick={() => navigate('/admin/results')} className="w-full sm:w-auto">
                    View Scored Results
                  </Button>
                </div>
              )}

              {/* COMPLETED */}
              {session.phase === 'COMPLETED' && (
                <div className="flex items-center justify-between p-4 bg-success/10 border border-success/30 rounded-lg">
                  <div className="text-success font-semibold">Game Completed & Scored</div>
                  <Button variant="primary" onClick={() => navigate('/admin/results')}>
                    View Results
                  </Button>
                </div>
              )}

              {/* CANCELLED */}
              {session.phase === 'CANCELLED' && (
                <div className="flex items-center justify-between p-4 bg-danger/10 border border-danger/30 rounded-lg">
                  <div className="text-danger font-semibold">Session Cancelled</div>
                  <Button variant="secondary" onClick={() => setDialogMode('RESTART')}>
                    Restart Session
                  </Button>
                </div>
              )}
            </div>
          </Card>
        </div>

        {/* Live Roster */}
        <div>
          <Card>
            <SectionHeader title={`Live Roster (${session?.seats?.length || 0} Seats)`} />
            <div className="flex flex-col">
              {(session.seats || []).map((seat) => {
                const isBigShot = seat.participantId === session.bigShotParticipantId;
                return (
                  <div key={seat.participantId} className="flex justify-between items-center p-4 border-b border-white/10 last:border-0">
                    <div>
                      <div className="font-semibold flex items-center gap-2">
                        <span>{seat.participantCode}</span>
                        {seat.displayNameSnapshot && (
                          <span className="text-xs text-secondary">({seat.displayNameSnapshot})</span>
                        )}
                        {isBigShot && (
                          <span className="px-1.5 py-0.5 rounded bg-warning/20 text-warning text-[10px] uppercase font-bold tracking-wider">
                            Big Shot
                          </span>
                        )}
                      </div>
                      <div className="text-xs text-muted mt-1 flex items-center gap-2">
                        {seat.ready ? (
                          <span className="text-success font-medium">Ready</span>
                        ) : (
                          <span className="text-muted">Waiting</span>
                        )}
                      </div>
                    </div>
                    <div className="text-right flex items-center gap-3">
                      <div className="font-mono text-xl font-bold">
                        {seat.currentLives ?? seat.lives ?? 5} <span className="text-danger text-sm">♥</span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </Card>
        </div>
      </div>

      {/* Emergency Action Modal */}
      {dialogMode && (
        <div className="fixed inset-0 z-50 bg-black/75 flex items-center justify-center p-4">
          <Card className="w-full max-w-[500px] p-6 space-y-5 bg-panel border-border-subtle">
            <h3 className="text-xl font-display font-bold text-primary">
              {dialogMode === 'PROXY_GUESS' && 'Execute Audited Proxy Guess'}
              {dialogMode === 'VOID_ROUND' && 'Void Round & Replay'}
              {dialogMode === 'RESTART' && 'Restart Game Session'}
              {dialogMode === 'CANCEL' && 'Cancel Game Session'}
            </h3>

            {dialogMode === 'PROXY_GUESS' && (
              <div className="space-y-3">
                <label className="text-xs font-semibold text-secondary uppercase">Target Participant</label>
                <select
                  value={proxyTargetId}
                  onChange={(e) => setProxyTargetId(e.target.value)}
                  className="w-full p-2.5 bg-canvas border border-border-subtle rounded text-primary text-sm focus:outline-none focus:border-accent"
                >
                  <option value="">Select target seat...</option>
                  {eligibleTargets.map((t) => (
                    <option key={t.participantId} value={t.participantId}>
                      {t.participantCode} ({t.displayNameSnapshot || 'Player'}) — {t.currentLives ?? t.lives ?? 5} Lives
                    </option>
                  ))}
                </select>
              </div>
            )}

            <div className="space-y-2">
              <label className="text-xs font-semibold text-secondary uppercase">Audited Reason</label>
              <textarea
                value={dialogReason}
                onChange={(e) => setDialogReason(e.target.value)}
                placeholder="Reason for administrative intervention..."
                rows={3}
                className="w-full p-2.5 bg-canvas border border-border-subtle rounded text-primary text-sm focus:outline-none focus:border-accent"
              />
            </div>

            <div className="flex justify-end gap-3 pt-3 border-t border-border-subtle">
              <Button
                variant="secondary"
                onClick={() => {
                  setDialogMode(null);
                  setDialogReason('');
                  setProxyTargetId('');
                }}
                disabled={isActionPending}
              >
                Cancel
              </Button>
              <Button
                variant={dialogMode === 'CANCEL' ? 'danger' : 'primary'}
                onClick={handleExecuteDialogAction}
                disabled={isActionPending}
              >
                {isActionPending ? 'Executing...' : 'Confirm Action'}
              </Button>
            </div>
          </Card>
        </div>
      )}
    </div>
  );
}
