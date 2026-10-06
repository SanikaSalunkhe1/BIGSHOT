import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { fetchSessionSnapshot, fetchPlayerSession } from '../../lib/api/player';
import Card from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import LifeCount from '../../components/game/LifeCount';
import RoleBadge from '../../components/game/RoleBadge';
import PageHeader from '../../components/ui/PageHeader';
import LoadingState from '../../components/ui/LoadingState';
import ErrorState from '../../components/ui/ErrorState';

export default function Results() {
  const { sessionId } = useParams();
  const navigate = useNavigate();

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [sessionData, setSessionData] = useState(null);

  useEffect(() => {
    async function loadResults() {
      try {
        let data;
        if (sessionId && sessionId !== 'active' && sessionId !== 'DEMO01') {
          data = await fetchSessionSnapshot(sessionId);
        } else {
          data = await fetchPlayerSession();
        }
        setSessionData(data);
      } catch (err) {
        setError(err.message || 'Could not load match results.');
      } finally {
        setLoading(false);
      }
    }
    loadResults();
  }, [sessionId]);

  if (loading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <LoadingState text="Loading final match results..." />
      </div>
    );
  }

  if (error || !sessionData) {
    return (
      <div className="max-w-md mx-auto py-12">
        <ErrorState
          title="Results Unavailable"
          message={error || 'No completed match results found.'}
          onRetry={() => window.location.reload()}
        />
        <div className="mt-6 text-center">
          <Button variant="secondary" onClick={() => navigate('/leaderboard')}>
            Go to Global Leaderboard
          </Button>
        </div>
      </div>
    );
  }

  const me = sessionData.me || {};
  const seats = sessionData.seats || [];
  const roomCode = sessionData.publicCode || sessionData.roomCode || 'MATCH';

  // Sort seats by lives DESC, correctAnswers DESC, time ASC
  const sortedSeats = [...seats].sort((a, b) => {
    const livesA = a.currentLives ?? a.lives ?? 0;
    const livesB = b.currentLives ?? b.lives ?? 0;
    if (livesB !== livesA) return livesB - livesA;
    const corA = a.correctCount ?? a.correctAnswers ?? 0;
    const corB = b.correctCount ?? b.correctAnswers ?? 0;
    if (corB !== corA) return corB - corA;
    return (a.totalResponseTimeMs ?? 0) - (b.totalResponseTimeMs ?? 0);
  });

  const myRank = sortedSeats.findIndex(s => s.participantId === me.participantId) + 1;

  return (
    <div className="space-y-8 max-w-4xl mx-auto py-6">
      {/* Header Banner */}
      <div className="text-center space-y-3">
        <div className="inline-block px-3 py-1 rounded-full bg-accent/20 border border-accent/40 text-accent font-mono text-xs uppercase tracking-wider font-bold">
          Match Complete • Room {roomCode}
        </div>
        <h1 className="text-4xl md:text-5xl font-display font-black text-primary tracking-tight">
          Tournament Results
        </h1>
        <p className="text-secondary text-sm">
          {sessionData?.ruleSnapshot?.totalRounds || 7} rounds resolved. Standings have been recorded to the global leaderboard.
        </p>
      </div>

      {/* Player Hero Card */}
      {me.participantId && (
        <Card className="p-6 md:p-8 bg-gradient-to-br from-panel via-panel to-panel-header border-accent/30 shadow-xl">
          <div className="flex flex-col md:flex-row items-center justify-between gap-6 text-center md:text-left">
            <div className="space-y-2">
              <div className="flex items-center justify-center md:justify-start gap-2">
                <span className="text-2xl font-bold text-primary">{me.displayName || me.participantCode}</span>
                <span className="text-xs font-mono text-secondary">({me.participantCode})</span>
                {me.isBigShot && <RoleBadge role="Big Shot" />}
              </div>
              <p className="text-secondary text-xs">
                Your performance in this arena match
              </p>
            </div>

            <div className="flex items-center gap-6">
              <div className="text-center">
                <div className="text-xs text-secondary uppercase font-semibold">Your Rank</div>
                <div className="text-3xl font-display font-black text-accent mt-1">
                  #{myRank || 1}
                </div>
              </div>
              <div className="text-center">
                <div className="text-xs text-secondary uppercase font-semibold">Final Lives</div>
                <div className="mt-1">
                  <LifeCount count={me.currentLives ?? me.lives ?? 5} />
                </div>
              </div>
            </div>
          </div>
        </Card>
      )}

      {/* Full 6-Player Standings Table */}
      <Card className="overflow-hidden">
        <div className="p-4 border-b border-border-subtle flex items-center justify-between">
          <h2 className="font-display font-bold text-lg text-primary">Final Room Standings</h2>
          <span className="text-xs text-secondary">{sortedSeats.length} Contestants</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-canvas/50 text-xs uppercase text-secondary font-mono">
              <tr>
                <th className="p-3.5 pl-6">Rank</th>
                <th className="p-3.5">Contestant</th>
                <th className="p-3.5">Role</th>
                <th className="p-3.5 text-center">Final Lives</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border-subtle">
              {sortedSeats.map((seat, idx) => {
                const rank = idx + 1;
                const isMe = seat.participantId === me.participantId;
                const isBigShot = seat.participantId === sessionData.bigShotParticipantId;

                return (
                  <tr
                    key={seat.participantId}
                    className={`transition-colors ${
                      isMe ? 'bg-accent/10 font-semibold text-primary' : 'text-secondary hover:bg-canvas/30'
                    }`}
                  >
                    <td className="p-3.5 pl-6 font-mono font-bold">
                      {rank === 1 ? '🥇 1st' : rank === 2 ? '🥈 2nd' : rank === 3 ? '🥉 3rd' : `${rank}th`}
                    </td>
                    <td className="p-3.5">
                      <div className="flex items-center gap-2">
                        <span className="text-primary font-medium">{seat.participantCode}</span>
                        {seat.displayNameSnapshot && (
                          <span className="text-xs text-muted">({seat.displayNameSnapshot})</span>
                        )}
                        {isMe && (
                          <span className="px-1.5 py-0.5 rounded bg-accent/20 text-accent text-[10px] uppercase font-bold">
                            You
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="p-3.5">
                      {isBigShot ? (
                        <span className="px-2 py-0.5 rounded bg-warning/20 text-warning text-xs font-bold uppercase">
                          Big Shot
                        </span>
                      ) : (
                        <span className="text-xs text-muted">Player</span>
                      )}
                    </td>
                    <td className="p-3.5 text-center font-mono font-bold text-base">
                      {seat.currentLives ?? seat.lives ?? 5} <span className="text-danger text-xs">♥</span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </Card>

      {/* Action Footer */}
      <div className="flex flex-wrap items-center justify-center gap-4 pt-4">
        <Button variant="primary" onClick={() => navigate('/leaderboard')}>
          View Overall Tournament Standings
        </Button>
        <Button variant="secondary" onClick={() => navigate('/rules')}>
          Tournament Rules
        </Button>
      </div>
    </div>
  );
}
