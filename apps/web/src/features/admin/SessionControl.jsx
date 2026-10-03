import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { fetchSessionById, startSession, nextRound, cancelSession } from '../../lib/api/admin';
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

  const loadSession = async () => {
    try {
      const data = await fetchSessionById(id);
      setSession(data);
      setError(null);
    } catch (err) {
      setError(err.message || 'Failed to load session');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadSession();
    const interval = setInterval(loadSession, 3000);
    return () => clearInterval(interval);
  }, [id]);

  const handleStart = async () => {
    setIsActionPending(true);
    try {
      await startSession(id, {
        commandId: crypto.randomUUID(),
        expectedVersion: session.stateVersion
      });
      await loadSession();
    } catch (err) {
      alert(err.message);
    } finally {
      setIsActionPending(false);
    }
  };

  const handleNextRound = async () => {
    setIsActionPending(true);
    try {
      await nextRound(id, {
        commandId: crypto.randomUUID(),
        expectedVersion: session.stateVersion
      });
      await loadSession();
    } catch (err) {
      alert(err.message);
    } finally {
      setIsActionPending(false);
    }
  };

  const handleCancel = async () => {
    if (!confirm('Are you sure you want to cancel this session? This action cannot be undone.')) return;
    setIsActionPending(true);
    try {
      await cancelSession(id, {
        reason: 'Host cancelled',
        expectedVersion: session.stateVersion
      });
      navigate('/admin');
    } catch (err) {
      alert(err.message);
      setIsActionPending(false);
    }
  };

  if (isLoading && !session) return <LoadingState text="Loading session..." />;
  if (error && !session) return <ErrorState title="Error" message={error} onRetry={loadSession} />;
  if (!session) return <ErrorState title="Not Found" message="Session not found." />;

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title={`Room: ${session.publicCode}`}
        description={`Phase: ${session.phase} | Round: ${session.currentRoundNumber}/${session.ruleSnapshot.totalRounds}`}
        actions={
          <Button variant="danger" onClick={handleCancel} disabled={isActionPending}>
            Cancel Room
          </Button>
        }
      />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 flex flex-col gap-6">
          <Card>
            <SectionHeader title="Game Controls" />
            <div className="p-4 flex flex-col gap-4">
              {session.phase === 'WAITING' && (
                <div className="flex flex-col gap-2">
                  <div className="text-sm text-muted mb-2">Wait for all 6 players to be "Ready" before starting the game.</div>
                  <Button variant="primary" onClick={handleStart} disabled={isActionPending}>
                    Start Game
                  </Button>
                </div>
              )}
              {session.phase === 'ROUND_RESOLVED' && session.currentRoundNumber < session.ruleSnapshot.totalRounds && (
                <div className="flex flex-col gap-2">
                  <div className="text-sm text-muted mb-2">Round complete. Proceed when ready.</div>
                  <Button variant="primary" onClick={handleNextRound} disabled={isActionPending}>
                    Next Round
                  </Button>
                </div>
              )}
              {session.phase === 'ROUND_RESOLVED' && session.currentRoundNumber === session.ruleSnapshot.totalRounds && (
                <div className="flex flex-col gap-2">
                  <div className="text-sm text-success mb-2">All rounds complete!</div>
                  <Button variant="primary" onClick={() => navigate('/admin/results')}>
                    View Results
                  </Button>
                </div>
              )}
              {['QUESTION_ACTIVE', 'ANSWERS_LOCKED', 'BIG_SHOT_GUESS'].includes(session.phase) && (
                <div className="text-info border border-info/30 bg-info/10 p-4 rounded-md">
                  Round is actively playing. The game will advance automatically based on player answers and timers.
                </div>
              )}
              {session.phase === 'COMPLETED' && (
                <div className="text-success font-semibold">Game Completed!</div>
              )}
              {session.phase === 'CANCELLED' && (
                <div className="text-danger font-semibold">Game Cancelled.</div>
              )}
            </div>
          </Card>
        </div>

        <div>
          <Card>
            <SectionHeader title="Live Roster" />
            <div className="flex flex-col">
              {session.seats.map((seat) => {
                const isBigShot = seat.participantId === session.bigShotParticipantId;
                return (
                  <div key={seat.participantId} className="flex justify-between items-center p-4 border-b border-white/10 last:border-0">
                    <div>
                      <div className="font-semibold flex items-center gap-2">
                        <span>{seat.participantCode}</span>
                        {seat.displayNameSnapshot && (
                          <span className="text-xs text-secondary">({seat.displayNameSnapshot})</span>
                        )}
                        {isBigShot && <span className="px-1.5 py-0.5 rounded bg-warning/20 text-warning text-[10px] uppercase font-bold">Big Shot</span>}
                      </div>
                      <div className="text-xs text-muted mt-1 flex items-center gap-2">
                        {seat.ready ? <span className="text-success font-medium">Ready</span> : <span className="text-muted">Waiting</span>}
                      </div>
                    </div>
                    <div className="text-right flex items-center gap-3">
                      <div className="font-mono text-xl font-bold">{seat.currentLives ?? seat.lives ?? 5} <span className="text-danger text-sm">♥</span></div>
                    </div>
                  </div>
                );
              })}
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
