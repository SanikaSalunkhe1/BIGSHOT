import React, { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import Field from '../../components/ui/Field';
import Button from '../../components/ui/Button';
import Card from '../../components/ui/Card';
import { claimSeat } from '../../lib/api/player';
import { soundFx } from '../../lib/soundFx';
import { LogIn, KeyRound, User, Lock, AlertCircle, Sparkles } from 'lucide-react';

export default function Join() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const [roomCode, setRoomCode] = useState(searchParams.get('code') || '');
  const [participantCode, setParticipantCode] = useState(searchParams.get('p') || '');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    const codeFromUrl = searchParams.get('code') || searchParams.get('room');
    if (codeFromUrl) {
      setRoomCode(codeFromUrl.toUpperCase());
    }
    const pFromUrl = searchParams.get('p') || searchParams.get('code');
    if (searchParams.get('p')) {
      setParticipantCode(searchParams.get('p').toUpperCase());
    }
  }, [searchParams]);

  const handleSubmit = async (e) => {
    if (e) e.preventDefault();
    setError(null);

    if (!roomCode.trim()) {
      setError('Please enter your assigned Room Code.');
      return;
    }
    if (!participantCode.trim()) {
      setError('Please enter your Participant Code (e.g. P001).');
      return;
    }

    setIsLoading(true);
    soundFx.playUiClick();

    try {
      const result = await claimSeat({
        roomCode: roomCode.trim().toUpperCase(),
        participantCode: participantCode.trim().toUpperCase()
      });

      const sessionId = result?.player?.sessionId || result?.player?.gameSessionId || result?.sessionId;
      if (sessionId) {
        navigate(`/play/${sessionId}`);
      } else {
        // Fallback to active session
        navigate('/play/active');
      }
    } catch (err) {
      setError(err.message || 'Failed to claim seat. Check your room code and participant code.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleLaunchDemo = () => {
    soundFx.playUiClick();
    navigate('/play/DEMO01');
  };

  return (
    <div className="flex-1 flex flex-col items-center justify-center p-4 relative overflow-hidden bg-transparent z-10">
      {/* Animated Background */}
      <div 
        className="absolute inset-0 pointer-events-none opacity-30"
        style={{
          backgroundImage: `
            linear-gradient(to right, var(--border-control) 1px, transparent 1px),
            linear-gradient(to bottom, var(--border-control) 1px, transparent 1px)
          `,
          backgroundSize: '40px 40px',
          animation: 'grid-move 15s linear infinite',
          maskImage: 'radial-gradient(circle at 50% 50%, black 10%, transparent 70%)',
          WebkitMaskImage: 'radial-gradient(circle at 50% 50%, black 10%, transparent 70%)'
        }}
      />
      
      {/* Glowing Orb */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-accent/10 blur-[100px] rounded-full pointer-events-none animate-glow-pulse" />

      <div className="relative z-10 w-full max-w-[480px] animate-fade-in-up">
        {/* Decorative Top Accent */}
        <div className="flex justify-center mb-6">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-panel border-2 border-accent shadow-[0_0_20px_rgba(141,223,122,0.3)]">
            <LogIn className="w-8 h-8 text-accent animate-pulse" />
          </div>
        </div>

        <div className="relative group rounded-2xl p-[1px] bg-gradient-to-br from-accent/50 via-border-subtle to-accent/10 shadow-[0_20px_50px_rgba(0,0,0,0.5)] transition-all duration-500 hover:shadow-[0_20px_50px_rgba(141,223,122,0.15)]">
          <Card className="w-full relative bg-panel/90 backdrop-blur-xl border-none p-8 flex flex-col gap-6 rounded-2xl">
            <div className="text-center">
              <div className="inline-flex items-center gap-1.5 px-3 py-1 mb-3 rounded-full bg-accent/10 border border-accent/40 text-accent text-xs font-mono font-bold tracking-widest shadow-[0_0_12px_rgba(141,223,122,0.25)]">
                <span className="text-[#FFE600] animate-pulse">⚡</span>
                THE CYBER ROULETTE
                <span className="text-[#FFE600] animate-pulse">⚡</span>
              </div>
              <h1 className="text-3xl font-display font-bold text-primary tracking-tight">Enter your assigned room</h1>
              <p className="text-secondary mt-1">Enter the Room Code and your Participant Code to join.</p>
            </div>

            {error && (
              <div className="flex items-center gap-2 p-3 bg-danger/10 border border-danger/30 rounded-lg text-danger text-sm animate-fade-in">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}
            
            <form onSubmit={handleSubmit} className="space-y-5">
              <div className="relative">
                <div className="absolute left-3 top-9 text-muted group-focus-within:text-accent transition-colors">
                  <Lock className="w-5 h-5" />
                </div>
                <Field 
                  label="Room Code" 
                  placeholder="e.g. ALPHA" 
                  value={roomCode}
                  onChange={(e) => setRoomCode(e.target.value.toUpperCase())}
                  className="pl-10 font-mono tracking-widest uppercase bg-raised/50 border-border-control focus-visible:border-accent focus-visible:shadow-[0_0_15px_rgba(141,223,122,0.2)]" 
                />
              </div>
              
              <div className="relative">
                <div className="absolute left-3 top-9 text-muted group-focus-within:text-accent transition-colors">
                  <User className="w-5 h-5" />
                </div>
                <Field 
                  label="Participant Code" 
                  placeholder="e.g. P001" 
                  helper="Assigned by the host (e.g. P001, P002, etc.)"
                  value={participantCode}
                  onChange={(e) => setParticipantCode(e.target.value.toUpperCase())}
                  className="pl-10 font-mono tracking-widest uppercase bg-raised/50 border-border-control focus-visible:border-accent focus-visible:shadow-[0_0_15px_rgba(141,223,122,0.2)]" 
                />
              </div>

              <div className="pt-2">
                <Button 
                  type="submit"
                  disabled={isLoading}
                  className="w-full text-lg h-14 bg-accent hover:bg-accent hover:brightness-110 shadow-[0_0_15px_rgba(141,223,122,0.2)] hover:shadow-[0_0_25px_rgba(141,223,122,0.5)] border border-transparent transition-all overflow-hidden relative group" 
                >
                  <span className="relative z-10 font-bold tracking-wide">
                    {isLoading ? 'VERIFYING CREDENTIALS...' : 'INITIALIZE LINK'}
                  </span>
                  <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent -translate-x-full group-hover:animate-[scanline_1.5s_ease-in-out_infinite]" />
                </Button>
              </div>
            </form>

            <div className="pt-4 border-t border-border-subtle flex flex-col items-center gap-2">
              <span className="text-xs text-muted">Want to preview the gameplay UI offline?</span>
              <button
                type="button"
                onClick={handleLaunchDemo}
                className="text-xs text-accent hover:underline flex items-center gap-1 font-mono tracking-wide"
              >
                <Sparkles className="w-3.5 h-3.5" />
                Launch Offline Practice Demo
              </button>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
