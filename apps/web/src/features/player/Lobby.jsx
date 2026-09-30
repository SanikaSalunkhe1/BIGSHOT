import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Card from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import LifeCount from '../../components/game/LifeCount';
import RoleBadge from '../../components/game/RoleBadge';
import AnswerOption from '../../components/game/AnswerOption';
import TargetPlayerCard from '../../components/game/TargetPlayerCard';
import PhaseTimer from '../../components/game/PhaseTimer';
import PageHeader from '../../components/ui/PageHeader';
import SectionHeader from '../../components/ui/SectionHeader';

import { 
  demoParticipants, 
  demoQuestion, 
  demoOptions, 
  demoSession, 
  demoRoundResult,
  demoLeaderboard
} from '../../lib/demo/fixtures';

export default function Lobby() {
  const navigate = useNavigate();
  const [phase, setPhase] = useState('LOBBY'); // LOBBY, QUESTION, ANSWER_SAVED, BIG_SHOT_GUESS, ROUND_RESULT, FINAL_RESULT
  const [selectedOpt, setSelectedOpt] = useState(null);
  const [selectedTarget, setSelectedTarget] = useState(null);

  const me = demoParticipants[0];
  const opponents = demoParticipants.slice(1);

  if (phase === 'LOBBY') {
    return (
      <div className="space-y-6">
        <PageHeader title="Waiting for the host" description="You're in. Waiting for the host to start." />
        
        <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
          {demoParticipants.map(p => (
            <Card key={p.code} className="flex flex-col gap-2">
              <div className="font-semibold text-primary">{p.name}</div>
              <LifeCount count={p.lives} />
              {p.role === 'Big Shot' && <RoleBadge role="Big Shot" />}
            </Card>
          ))}
        </div>
        
        <div className="mt-8 pt-8 border-t border-border-subtle">
          <Button onClick={() => setPhase('QUESTION')} className="w-full sm:w-auto">Start demo round</Button>
        </div>
      </div>
    );
  }

  if (phase === 'QUESTION' || phase === 'ANSWER_SAVED') {
    const isSaved = phase === 'ANSWER_SAVED';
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
                selected={selectedOpt === opt.letter} 
                onSelect={() => !isSaved && setSelectedOpt(opt.letter)} 
                disabled={isSaved && selectedOpt !== opt.letter}
              />
            ))}
          </div>
        </Card>
        
        {!isSaved ? (
          <Button disabled={!selectedOpt} onClick={() => setPhase('ANSWER_SAVED')} className="w-full">
            Submit answer
          </Button>
        ) : (
          <div className="space-y-4">
            <div className="p-4 bg-raised border border-border-control rounded-[10px] text-center text-primary font-medium">
              Answer saved. Waiting for others...
            </div>
            {me.role === 'Big Shot' ? (
              <Button onClick={() => setPhase('BIG_SHOT_GUESS')} variant="secondary" className="w-full">
                Continue demo (Big Shot Guess)
              </Button>
            ) : (
              <Button onClick={() => setPhase('ROUND_RESULT')} variant="secondary" className="w-full">
                Continue demo (Round Result)
              </Button>
            )}
          </div>
        )}
      </div>
    );
  }
  
  if (phase === 'BIG_SHOT_GUESS') {
    return (
      <div className="space-y-6 max-w-3xl mx-auto">
        <div className="flex justify-between items-end mb-4">
          <div>
            <PageHeader title="Who got it wrong?" description="Choose one player. A correct guess transfers one life to you." className="mb-0" />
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
               selected={selectedTarget === p.code} 
               onSelect={() => setSelectedTarget(p.code)} 
             />
          ))}
        </div>
        
        {selectedTarget && (
           <Card className="bg-raised mt-6">
             <div className="mb-4 text-primary">
               You selected <strong>{opponents.find(o => o.code === selectedTarget)?.name}</strong>. You get one guess.
             </div>
             <Button className="w-full" onClick={() => setPhase('ROUND_RESULT')}>Confirm guess</Button>
           </Card>
        )}
      </div>
    );
  }
  
  if (phase === 'ROUND_RESULT') {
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
        
        <SectionHeader title="Players" className="mt-8" />
        <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
          {demoRoundResult.participants.map(p => (
            <div key={p.code} className="p-3 bg-panel border border-border-subtle rounded-[8px] text-center">
               <div className="text-xs font-mono text-muted mb-1">{p.code}</div>
               <div className="text-sm font-semibold text-primary">{p.lives} ♥</div>
            </div>
          ))}
        </div>
        
        <div className="mt-8 pt-6 border-t border-border-subtle space-y-4">
          <div className="text-center text-secondary">Waiting for next round...</div>
          <Button variant="secondary" className="w-full" onClick={() => setPhase('FINAL_RESULT')}>
            Next demo round (Final)
          </Button>
        </div>
      </div>
    );
  }

  if (phase === 'FINAL_RESULT') {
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
          View leaderboard
        </Button>
      </div>
    );
  }
  
  return null;
}
