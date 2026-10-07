import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import Card from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import LifeCount from '../../components/game/LifeCount';
import RoleBadge from '../../components/game/RoleBadge';
import AnswerOption from '../../components/game/AnswerOption';
import TargetPlayerCard from '../../components/game/TargetPlayerCard';
import PhaseTimer from '../../components/game/PhaseTimer';
import PageHeader from '../../components/ui/PageHeader';
import SectionHeader from '../../components/ui/SectionHeader';
import LoadingState from '../../components/ui/LoadingState';
import ErrorState from '../../components/ui/ErrorState';
import { soundFx } from '../../lib/soundFx';

import {
  fetchPlayerSession,
  fetchSessionSnapshot,
  setPlayerReady,
  submitPlayerAnswer,
  submitBigShotGuess
} from '../../lib/api/player';

import { 
  demoParticipants, 
  demoQuestion, 
  demoOptions, 
  demoSession, 
  demoRoundResult
} from '../../lib/demo/fixtures';

import { subscribeSession, syncClock } from '../../lib/socket';

export default function Lobby() {
  const { sessionId } = useParams();
  const navigate = useNavigate();
  const isDemo = sessionId === 'DEMO01';

  // Demo State
  const [demoPhase, setDemoPhase] = useState('LOBBY');
  const [demoSelectedOpt, setDemoSelectedOpt] = useState(null);
  const [demoSelectedTarget, setDemoSelectedTarget] = useState(null);

  // Live Session State
  const [liveState, setLiveState] = useState(null);
  const [isLoading, setIsLoading] = useState(!isDemo);
  const [error, setError] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [selectedOptionId, setSelectedOptionId] = useState(null);
  const [selectedTargetId, setSelectedTargetId] = useState(null);
  const [actionSuccessMsg, setActionSuccessMsg] = useState(null);
  const [socketConnected, setSocketConnected] = useState(false);
  const lastStateVersionRef = useRef(0);

  // Load Live Snapshot
  const loadLiveSnapshot = async () => {
    try {
      let data;
      if (sessionId === 'active') {
        data = await fetchPlayerSession();
      } else {
        data = await fetchSessionSnapshot(sessionId);
      }
      if (data) {
        const v = data.stateVersion || 0;
        if (v >= lastStateVersionRef.current) {
          lastStateVersionRef.current = v;
          setLiveState(data);
        }
      }
      setError(null);
      return data;
    } catch (err) {
      setError(err.message || 'Failed to sync with game session');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (isDemo) return;

    // Initial load
    loadLiveSnapshot().then((initialData) => {
      const targetSessionId = (initialData && initialData.sessionId) ? initialData.sessionId : (sessionId !== 'active' ? sessionId : null);
      if (targetSessionId) {
        const unsubscribe = subscribeSession(
          targetSessionId,
          (snapshot, stateVersion) => {
            if (stateVersion !== undefined && stateVersion < lastStateVersionRef.current) {
              return;
            }
            if (stateVersion !== undefined) {
              lastStateVersionRef.current = stateVersion;
            }
            setLiveState(snapshot);
            setIsLoading(false);
            setError(null);
          },
          (status) => {
            setSocketConnected(!!status.connected);
          }
        );
        return () => unsubscribe();
      }
    });

    // Fallback sync every 10s (spec recommendation)
    const interval = setInterval(loadLiveSnapshot, 10000);
    return () => clearInterval(interval);
  }, [sessionId, isDemo]);

  // Handle Ready Toggle
  const handleToggleReady = async () => {
    if (!liveState) return;
    setIsSubmitting(true);
    soundFx.playUiClick();
    try {
      const currentReady = liveState.me?.ready || false;
      await setPlayerReady(liveState.sessionId, !currentReady);
      await loadLiveSnapshot();
    } catch (err) {
      alert(err.message || 'Could not update ready status');
    } finally {
      setIsSubmitting(false);
    }
  };

  // Handle Live Answer Submit
  const handleAnswerSubmit = async () => {
    if (!liveState || !selectedOptionId || !liveState.currentRoundAttemptId) return;
    setIsSubmitting(true);
    soundFx.playUiClick();
    try {
      await submitPlayerAnswer(liveState.sessionId, {
        roundAttemptId: liveState.currentRoundAttemptId,
        optionId: selectedOptionId
      });
      setActionSuccessMsg('Answer locked in securely!');
      await loadLiveSnapshot();
    } catch (err) {
      alert(err.message || 'Failed to submit answer');
    } finally {
      setIsSubmitting(false);
    }
  };

  // Handle Live Big Shot Guess
  const handleGuessSubmit = async () => {
    if (!liveState || !selectedTargetId || !liveState.currentRoundAttemptId) return;
    setIsSubmitting(true);
    soundFx.playUiClick();
    try {
      await submitBigShotGuess(liveState.sessionId, {
        roundAttemptId: liveState.currentRoundAttemptId,
        targetParticipantId: selectedTargetId
      });
      setActionSuccessMsg('Big Shot guess submitted!');
      await loadLiveSnapshot();
    } catch (err) {
      alert(err.message || 'Failed to submit guess');
    } finally {
      setIsSubmitting(false);
    }
  };

  // ==========================================
  // 1. DEMO MODE HANDLERS & RENDERING
  // ==========================================
  if (isDemo) {
    const me = demoParticipants[0];
    const opponents = demoParticipants.slice(1);

    if (demoPhase === 'LOBBY') {
      return (
        <div className="space-y-6">
          <PageHeader 
            title="Arena Practice Lobby (Demo)" 
            description="Previewing player perspective. In live matches, players join via Room Code." 
          />
          
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
            {demoParticipants.map(p => (
              <Card key={p.code} className="flex flex-col gap-2">
                <div className="font-semibold text-primary">{p.name}</div>
                <LifeCount count={p.lives} />
                {p.role === 'Big Shot' && <RoleBadge role="Big Shot" />}
              </Card>
            ))}
          </div>
          
          <div className="mt-8 pt-8 border-t border-border-subtle flex flex-wrap gap-4">
            <Button onClick={() => setDemoPhase('QUESTION')} className="w-full sm:w-auto">
              Start Demo Round 1
            </Button>
            <Button variant="secondary" onClick={() => navigate('/join')} className="w-full sm:w-auto">
              Return to Join Page
            </Button>
          </div>
        </div>
      );
    }

    if (demoPhase === 'QUESTION' || demoPhase === 'ANSWER_SAVED') {
      const isSaved = demoPhase === 'ANSWER_SAVED';
      return (
        <div className="space-y-6 max-w-2xl mx-auto">
          <div className="flex justify-between items-end mb-4">
            <div>
              <div className="text-sm text-secondary uppercase font-bold mb-1">Round {demoSession.round} of {demoSession.totalRounds}</div>
              <div className="flex items-center gap-3">
                <LifeCount count={me.lives} />
                <RoleBadge role={me.role} />
              </div>
            </div>
            <PhaseTimer seconds={isSaved ? 12 : 30} />
          </div>
          
          <Card className="p-6">
            <h2 className="text-xl md:text-2xl font-semibold mb-6 text-primary">{demoQuestion.text}</h2>
            
            <div className="flex flex-col gap-3">
              {demoOptions.map(opt => (
                <AnswerOption 
                  key={opt.letter}
                  letter={opt.letter} 
                  text={opt.text} 
                  selected={demoSelectedOpt === opt.letter} 
                  onSelect={() => !isSaved && setDemoSelectedOpt(opt.letter)} 
                  disabled={isSaved && demoSelectedOpt !== opt.letter}
                />
              ))}
            </div>
          </Card>
          
          {!isSaved ? (
            <Button disabled={!demoSelectedOpt} onClick={() => setDemoPhase('ANSWER_SAVED')} className="w-full">
              Submit answer
            </Button>
          ) : (
            <div className="space-y-4">
              <div className="p-4 bg-raised border border-border-control rounded-[10px] text-center text-primary font-medium">
                Answer saved. Waiting for deadline...
              </div>
              {me.role === 'Big Shot' ? (
                <Button onClick={() => setDemoPhase('BIG_SHOT_GUESS')} variant="secondary" className="w-full">
                  Continue demo (Big Shot Guess Phase)
                </Button>
              ) : (
                <Button onClick={() => setDemoPhase('ROUND_RESULT')} variant="secondary" className="w-full">
                  Continue demo (Round Result)
                </Button>
              )}
            </div>
          )}
        </div>
      );
    }
    
    if (demoPhase === 'BIG_SHOT_GUESS') {
      return (
        <div className="space-y-6 max-w-3xl mx-auto">
          <div className="flex justify-between items-end mb-4">
            <div>
              <PageHeader title="Who got it wrong?" description="Target one contender. An accurate call transfers 1 life to you." className="mb-0" />
            </div>
            <PhaseTimer seconds={20} />
          </div>
          
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
            {opponents.map(p => (
               <TargetPlayerCard 
                 key={p.code} 
                 name={p.name} 
                 code={p.code} 
                 lives={p.lives} 
                 selected={demoSelectedTarget === p.code} 
                 onSelect={() => setDemoSelectedTarget(p.code)} 
               />
            ))}
          </div>
          
          {demoSelectedTarget && (
             <Card className="bg-raised mt-6">
               <div className="mb-4 text-primary">
                 You selected <strong>{opponents.find(o => o.code === demoSelectedTarget)?.name}</strong>. You get one guess.
               </div>
               <Button className="w-full" onClick={() => setDemoPhase('ROUND_RESULT')}>Confirm guess</Button>
             </Card>
          )}
        </div>
      );
    }
    
    if (demoPhase === 'ROUND_RESULT') {
      return (
        <div className="space-y-6 max-w-2xl mx-auto">
          <PageHeader title="Round complete" />
          
          <Card className="border-accent bg-accent/5">
             <h3 className="text-lg text-accent font-semibold mb-2">{demoRoundResult.message}</h3>
             <p className="text-secondary">{demoRoundResult.detail}</p>
             <div className="mt-4 text-2xl font-bold text-primary">
               <span className="text-accent">{demoRoundResult.lives}</span> lives
             </div>
          </Card>
          
          <SectionHeader title="Contenders" className="mt-8" />
          <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
            {demoRoundResult.participants.map(p => (
              <div key={p.code} className="p-3 bg-panel border border-border-subtle rounded-[8px] text-center">
                 <div className="text-xs font-mono text-muted mb-1">{p.code}</div>
                 <div className="text-sm font-semibold text-primary">{p.lives} ♥</div>
              </div>
            ))}
          </div>
          
          <div className="mt-8 pt-6 border-t border-border-subtle space-y-4">
            <Button variant="secondary" className="w-full" onClick={() => setDemoPhase('FINAL_RESULT')}>
              Next demo step (Final Standings)
            </Button>
          </div>
        </div>
      );
    }

    if (demoPhase === 'FINAL_RESULT') {
      return (
        <div className="space-y-6 max-w-2xl mx-auto">
          <PageHeader title="Session complete" />
          
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
            <Card className="text-center p-4">
              <div className="text-secondary text-sm mb-1">Final Lives</div>
              <div className="text-3xl font-mono font-bold text-primary">6</div>
            </Card>
            <Card className="text-center p-4">
              <div className="text-secondary text-sm mb-1">Correct</div>
              <div className="text-3xl font-mono font-bold text-primary">4/5</div>
            </Card>
            <Card className="text-center p-4">
              <div className="text-secondary text-sm mb-1">Total Time</div>
              <div className="text-3xl font-mono font-bold text-primary">18.2s</div>
            </Card>
            <Card className="text-center p-4 bg-accent/10 border-accent/30">
              <div className="text-secondary text-sm mb-1">Rank</div>
              <div className="text-3xl font-mono font-bold text-accent">1st</div>
            </Card>
          </div>
          
          <Button className="w-full" onClick={() => navigate('/leaderboard')}>
            View Global Leaderboard
          </Button>
        </div>
      );
    }

    return null;
  }

  // ==========================================
  // 2. LIVE GAMEPLAY RENDERING (From Backend)
  // ==========================================
  if (isLoading && !liveState) {
    return <LoadingState text="Connecting to Cyber Arena server..." />;
  }

  if (error && !liveState) {
    return <ErrorState title="Connection Error" message={error} onRetry={loadLiveSnapshot} />;
  }

  if (!liveState) {
    return <ErrorState title="Session Unavailable" message="No active session found for your credentials." />;
  }

  const {
    publicCode,
    phase,
    currentRoundNumber,
    totalRounds,
    seats = [],
    question,
    ownSubmission,
    guessPhaseInfo,
    settlementResult,
    finalRankings
  } = liveState;

  const me = seats.find(s => s.isSelf) || {};


  // Render Phase: LOBBY / WAITING
  if (phase === 'LOBBY' || phase === 'WAITING') {
    return (
      <div className="space-y-6">
        <PageHeader 
          title={`Room ${publicCode}: Waiting for Host`} 
          description="You are seated in the arena. Lock in your ready status below." 
        />
        
        <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
          {seats.map(p => (
            <Card key={p.participantId} className={`flex flex-col gap-2 ${p.isSelf ? 'border-accent shadow-[0_0_15px_rgba(141,223,122,0.15)]' : ''}`}>
              <div className="flex justify-between items-start">
                <div className="font-semibold text-primary flex items-center gap-1.5">
                  <span>{p.displayName || p.participantCode}</span>
                  {p.isSelf && <span className="text-[10px] text-accent bg-accent/10 px-1.5 py-0.5 rounded font-mono">(YOU)</span>}
                </div>
                <span className={`text-[11px] font-mono px-2 py-0.5 rounded ${p.ready ? 'bg-success/20 text-success' : 'bg-raised text-muted'}`}>
                  {p.ready ? 'READY' : 'WAITING'}
                </span>
              </div>
              <LifeCount count={p.currentLives ?? p.lives ?? 5} />
              {p.isBigShot && <RoleBadge role="Big Shot" />}
            </Card>
          ))}
        </div>
        
        <div className="mt-8 pt-6 border-t border-border-subtle flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="text-secondary text-sm">
            Status: {me?.ready ? '🟢 You are ready! Waiting for host to start...' : '🟡 Click button to mark yourself ready'}
          </div>
          <Button 
            onClick={handleToggleReady} 
            disabled={isSubmitting}
            variant={me?.ready ? 'secondary' : 'default'}
            className="w-full sm:w-auto h-14 text-lg font-bold shadow-lg"
          >
            {me?.ready ? 'Cancel (Not ready)' : 'I am ready and seated'}
          </Button>
        </div>
      </div>
    );
  }

  // Render Phase: QUESTION / QUESTION_ACTIVE / ANSWERS_LOCKED
  if (['QUESTION', 'QUESTION_ACTIVE', 'ANSWERS_LOCKED'].includes(phase)) {
    const isSubmitted = Boolean(ownSubmission?.submitted);
    const options = question?.options || [];

    return (
      <div className="space-y-6 max-w-2xl mx-auto">
        <div className="flex justify-between items-end mb-4">
          <div>
            <div className="text-sm text-secondary uppercase font-bold mb-1">
              Round {currentRoundNumber} of {totalRounds || 5}
            </div>
            <div className="flex items-center gap-3">
              {me && <LifeCount count={me.currentLives ?? me.lives ?? 5} />}
              {me?.isBigShot && <RoleBadge role="Big Shot" />}
            </div>
          </div>
          <PhaseTimer
            deadlineAt={liveState.deadlineAt}
            paused={liveState.paused}
            remainingDurationMs={liveState.remainingDurationMs}
            seconds={isSubmitted ? 10 : 30}
          />
        </div>
        
        <Card className="p-6">
          {(question?.topic || question?.difficulty || question?.questionType) && (
            <div className="flex flex-wrap gap-2 mb-3">
              {question?.questionType && (
                <span className="text-xs font-mono px-2 py-1 bg-accent/20 text-accent rounded uppercase">
                  {question.questionType.replace('_', ' ')}
                </span>
              )}
              {question?.difficulty && (
                <span className={`text-xs font-mono px-2 py-1 rounded uppercase ${
                  question.difficulty === 'EASY' ? 'bg-success/20 text-success' : 
                  question.difficulty === 'MEDIUM' ? 'bg-warning/20 text-warning' : 
                  'bg-destructive/20 text-destructive'
                }`}>
                  {question.difficulty}
                </span>
              )}
              {question?.topic && (
                <span className="text-xs font-mono px-2 py-1 bg-primary/10 text-secondary rounded">
                  {question.topic}
                </span>
              )}
            </div>
          )}
          <h2 className="text-xl md:text-2xl font-semibold mb-6 text-primary">
            {question?.prompt || 'Question loading...'}
          </h2>
          
          <div className="flex flex-col gap-3">
            {options.map(opt => {
              const isSelected = isSubmitted 
                ? (ownSubmission?.selectedOptionId === opt.id) 
                : (selectedOptionId === opt.id);

              return (
                <AnswerOption 
                  key={opt.id}
                  letter={opt.id} 
                  text={opt.text} 
                  selected={isSelected} 
                  onSelect={() => !isSubmitted && setSelectedOptionId(opt.id)} 
                  disabled={isSubmitted && !isSelected}
                />
              );
            })}
          </div>
        </Card>
        
        {!isSubmitted ? (
          <Button 
            disabled={!selectedOptionId || isSubmitting} 
            onClick={handleAnswerSubmit} 
            className="w-full h-12 text-lg"
          >
            {isSubmitting ? 'Locking in...' : 'Submit Answer'}
          </Button>
        ) : (
          <div className="p-4 bg-raised border border-accent/30 rounded-[10px] text-center text-primary font-medium animate-pulse">
            ✅ Your answer is securely locked. Waiting for deadline to expire...
          </div>
        )}
      </div>
    );
  }

  // Render Phase: BIG SHOT GUESS
  if (phase === 'BIG_SHOT_GUESS') {
    const isBigShot = me?.isBigShot;
    const eligibleTargets = guessPhaseInfo?.eligibleTargets || [];

    if (isBigShot) {
      return (
        <div className="space-y-6 max-w-3xl mx-auto">
          <div className="flex justify-between items-end mb-4">
            <PageHeader 
              title="Target A Contender" 
              description="Name one contender you believe got the question wrong. A correct call transfers 1 life to you." 
              className="mb-0" 
            />
            <PhaseTimer
              deadlineAt={liveState.deadlineAt}
              paused={liveState.paused}
              remainingDurationMs={liveState.remainingDurationMs}
              seconds={20}
            />
          </div>
          
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
            {eligibleTargets.map(target => (
               <TargetPlayerCard 
                 key={target.participantId} 
                 name={target.displayName || target.participantCode} 
                 code={target.participantCode} 
                 lives={target.currentLives ?? target.lives ?? 5} 
                 selected={selectedTargetId === target.participantId} 
                 onSelect={() => setSelectedTargetId(target.participantId)} 
               />
            ))}
          </div>
          
          {selectedTargetId && (
             <Card className="bg-raised mt-6">
               <div className="mb-4 text-primary">
                 You selected <strong>{eligibleTargets.find(o => o.participantId === selectedTargetId)?.displayName || 'Contender'}</strong>.
               </div>
               <Button 
                 className="w-full h-12" 
                 disabled={isSubmitting}
                 onClick={handleGuessSubmit}
               >
                 {isSubmitting ? 'Confirming...' : 'Lock In Big Shot Guess'}
               </Button>
             </Card>
          )}
        </div>
      );
    } else {
      return (
        <div className="space-y-6 max-w-2xl mx-auto text-center py-12">
          <PageHeader 
            title="Big Shot is Targeting..." 
            description="The Big Shot is reviewing the room and selecting a contender who got it wrong." 
          />
          <div className="inline-block p-6 rounded-2xl bg-panel border border-border-control shadow-xl">
            <PhaseTimer
              deadlineAt={liveState.deadlineAt}
              paused={liveState.paused}
              remainingDurationMs={liveState.remainingDurationMs}
              seconds={20}
            />
          </div>
          <div className="text-secondary text-sm mt-4">
            Hold tight. Life reallocation will trigger immediately after.
          </div>
        </div>
      );
    }
  }

  // Render Phase: ROUND_RESULT / ROUND_RESOLVED
  if (['ROUND_RESULT', 'ROUND_RESOLVED'].includes(phase)) {
    return (
      <div className="space-y-6 max-w-2xl mx-auto">
        <PageHeader title={`Round ${currentRoundNumber} Results`} />
        
        <Card className="border-accent bg-accent/5 p-6">
           <h3 className="text-lg text-accent font-semibold mb-2">
             {settlementResult?.outcome === 'HIT' ? '🎯 Big Shot HIT!' : '🛡️ Big Shot MISS!'}
           </h3>
           <p className="text-secondary">
             {question?.explanation || 'Round settled by the game engine.'}
           </p>
           {question?.correctOptionId && (
             <div className="mt-3 text-sm text-primary">
               Correct Answer: <strong className="text-accent">Option {question.correctOptionId}</strong>
             </div>
           )}
           <div className="mt-4 text-xl font-bold text-primary">
             Your Current Lives: <span className="text-accent font-mono">{me?.currentLives ?? me?.lives ?? 5}</span> ♥
           </div>
        </Card>
        
        <SectionHeader title="Contender Standings" className="mt-8" />
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
          {seats.map(p => (
            <div key={p.participantId} className="p-3 bg-panel border border-border-subtle rounded-[8px] text-center">
               <div className="text-xs font-mono text-muted mb-1">{p.displayName || p.participantCode}</div>
               <div className="text-sm font-semibold text-primary">{p.currentLives ?? p.lives ?? 5} ♥</div>
            </div>
          ))}
        </div>
        
        <div className="mt-6 text-center text-secondary text-sm animate-pulse">
          Waiting for host to begin next round...
        </div>
      </div>
    );
  }

  // Render Phase: COMPLETED / FINAL RESULT
  if (phase === 'COMPLETED') {
    const myRankObj = finalRankings?.find(r => String(r.participantId) === String(me?.participantId));

    return (
      <div className="space-y-6 max-w-2xl mx-auto">
        <PageHeader title="Match Complete" description="The Cyber Roulette match has concluded." />
        
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          <Card className="text-center p-4">
            <div className="text-secondary text-sm mb-1">Final Lives</div>
            <div className="text-3xl font-mono font-bold text-primary">{me?.currentLives || 0}</div>
          </Card>
          <Card className="text-center p-4">
            <div className="text-secondary text-sm mb-1">Correct Answers</div>
            <div className="text-3xl font-mono font-bold text-primary">{myRankObj?.correctAnswersCount || '—'}</div>
          </Card>
          <Card className="text-center p-4">
            <div className="text-secondary text-sm mb-1">Rank</div>
            <div className="text-3xl font-mono font-bold text-accent">
              #{myRankObj?.rank || '—'}
            </div>
          </Card>
          <Card className="text-center p-4">
            <div className="text-secondary text-sm mb-1">Status</div>
            <div className="text-xl font-mono font-bold text-primary">
              {(me?.currentLives || 0) > 0 ? 'SURVIVOR' : 'ELIMINATED'}
            </div>
          </Card>
        </div>
        
        <Button className="w-full" onClick={() => navigate('/leaderboard')}>
          View Global Standings
        </Button>
      </div>
    );
  }

  return (
    <div className="p-8 text-center text-secondary">
      Current Game Phase: <strong>{phase}</strong>
    </div>
  );
}
