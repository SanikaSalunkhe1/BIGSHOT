import Field from '../../components/ui/Field';
import Button from '../../components/ui/Button';
import Card from '../../components/ui/Card';
import { useNavigate } from 'react-router-dom';
import { LogIn, KeyRound, User, Lock } from 'lucide-react';

export default function Join() {
  const navigate = useNavigate();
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
          <Card className="w-full relative bg-panel/90 backdrop-blur-xl border-none p-8 flex flex-col gap-8 rounded-2xl">
            <div className="text-center">
              <h1 className="text-3xl font-display font-bold text-primary tracking-tight">Enter your assigned room</h1>
              <p className="text-secondary mt-2">The Digital Apocalypse awaits.</p>
            </div>
            
            <div className="space-y-6">
              <div className="relative">
                <div className="absolute left-3 top-9 text-muted group-focus-within:text-accent transition-colors">
                  <Lock className="w-5 h-5" />
                </div>
                <Field label="Room Code" placeholder="e.g. ALPHA" className="pl-10 font-mono tracking-widest uppercase bg-raised/50 border-border-control focus-visible:border-accent focus-visible:shadow-[0_0_15px_rgba(141,223,122,0.2)]" />
              </div>
              
              <div className="relative">
                <div className="absolute left-3 top-9 text-muted group-focus-within:text-accent transition-colors">
                  <User className="w-5 h-5" />
                </div>
                <Field label="Participant Code" placeholder="e.g. P001" className="pl-10 font-mono tracking-widest uppercase bg-raised/50 border-border-control focus-visible:border-accent focus-visible:shadow-[0_0_15px_rgba(141,223,122,0.2)]" />
              </div>

              <div className="relative">
                <div className="absolute left-3 top-9 text-muted group-focus-within:text-accent transition-colors">
                  <KeyRound className="w-5 h-5" />
                </div>
                <Field label="Entry Key" type="password" placeholder="••••••••" helper="Get your participant code and entry key from the host." className="pl-10 bg-raised/50 border-border-control focus-visible:border-accent focus-visible:shadow-[0_0_15px_rgba(141,223,122,0.2)]" />
              </div>

              <div className="pt-4 border-t border-border-subtle">
                <Button 
                  className="w-full text-lg h-14 bg-accent hover:bg-accent hover:brightness-110 shadow-[0_0_15px_rgba(141,223,122,0.2)] hover:shadow-[0_0_25px_rgba(141,223,122,0.5)] border border-transparent transition-all overflow-hidden relative group" 
                  onClick={() => navigate('/play/DEMO01')}
                >
                  <span className="relative z-10 font-bold tracking-wide">INITIALIZE LINK</span>
                  <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent -translate-x-full group-hover:animate-[scanline_1.5s_ease-in-out_infinite]" />
                </Button>
              </div>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
