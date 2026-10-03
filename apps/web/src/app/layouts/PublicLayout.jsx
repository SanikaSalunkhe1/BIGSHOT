import { Outlet, Link, useLocation, useNavigate } from 'react-router-dom';
import { X } from 'lucide-react';

export default function PublicLayout() {
  const location = useLocation();
  const navigate = useNavigate();
  const isLanding = location.pathname === '/';

  const handleBrandClickReplaySplash = () => {
    sessionStorage.removeItem('bigshot_intro_seen');
    navigate('/');
  };

  const handleReturnToLanding = () => {
    sessionStorage.setItem('bigshot_intro_seen', 'true');
    navigate('/');
  };

  if (isLanding) {
    return <Outlet />;
  }

  return (
    <div className="min-h-screen flex flex-col relative">
      {/* Global Background FX - The 'Digital Apocalypse' Skyline */}
      <div className="fixed inset-0 z-0 pointer-events-none overflow-hidden" aria-hidden="true">
        <svg viewBox="0 0 1200 300" preserveAspectRatio="xMidYMax slice" className="absolute bottom-0 left-0 w-full h-[46vh] opacity-60">
          <defs>
            <pattern id="w" width="14" height="18" patternUnits="userSpaceOnUse">
              <rect x="4" y="5" width="3" height="4" fill="var(--color-accent)" />
            </pattern>
            <g id="b">
              <rect x="0" y="150" width="70" height="150"/>
              <rect x="80" y="60" width="50" height="240"/>
              <rect x="140" y="120" width="80" height="180"/>
              <rect x="230" y="30" width="44" height="270"/>
              <rect x="290" y="140" width="90" height="160"/>
              <rect x="400" y="80" width="60" height="220"/>
              <rect x="480" y="170" width="100" height="130"/>
              <rect x="600" y="100" width="56" height="200"/>
              <rect x="670" y="40" width="48" height="260"/>
              <rect x="730" y="150" width="90" height="150"/>
              <rect x="840" y="90" width="64" height="210"/>
              <rect x="920" y="130" width="80" height="170"/>
              <rect x="1010" y="50" width="50" height="250"/>
              <rect x="1075" y="140" width="125" height="160"/>
            </g>
          </defs>
          <use href="#b" fill="#0A150C" />
          <use href="#b" fill="url(#w)" opacity="0.2" />
        </svg>
        {/* Floor Glow */}
        <div className="absolute left-0 right-0 bottom-0 h-[16vh] bg-gradient-to-t from-accent/20 to-transparent" />
        {/* Vignette */}
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_40%,transparent_45%,rgba(0,0,0,0.85))]" />
        {/* Global Scanlines */}
        <div className="absolute inset-0 bg-[repeating-linear-gradient(0deg,rgba(0,0,0,0)_0_3px,rgba(0,0,0,0.2)_3px_4px)]" />
      </div>

      <header className="relative z-50 h-[64px] md:h-[72px] bg-panel/80 backdrop-blur-md border-b border-border-subtle flex items-center justify-between px-4 md:px-8">
        <button 
          onClick={handleBrandClickReplaySplash}
          className="font-display font-bold text-xl md:text-2xl text-primary flex items-center gap-2 bg-transparent border-none cursor-pointer p-0 text-left hover:opacity-90 transition-opacity"
          title="Return to Bigshot & Replay Splash Intro"
        >
          <span className="text-accent drop-shadow-[0_0_8px_rgba(120,194,108,0.35)]">BIGSHOT</span>
          <span className="text-secondary font-medium">·</span>
          <span className="tracking-widest text-[11px] md:text-xs font-mono font-bold px-2 py-0.5 rounded-full bg-accent/10 border border-accent/40 text-accent flex items-center gap-1 shadow-[0_0_10px_rgba(141,223,122,0.2)]">
            <span className="text-[#FFE600] text-[10px]">⚡</span>
            THE CYBER ROULETTE
          </span>
        </button>

        <div className="flex items-center gap-3 md:gap-5">
          <nav className="flex gap-4 md:gap-6 text-sm font-medium items-center">
            <Link to="/rules" className="hover:text-accent transition-colors">Rules</Link>
            <Link to="/leaderboard" className="hover:text-accent transition-colors">Leaderboard</Link>
            <Link to="/join" className="text-accent hover:text-accent-hover transition-colors">Join</Link>
          </nav>

          {/* Cross (Exit) Button returning to Landing Page */}
          <button
            onClick={handleReturnToLanding}
            className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-border-control hover:border-accent bg-panel hover:bg-hover text-muted hover:text-primary transition-all text-xs font-mono group cursor-pointer shadow-sm"
            title="Exit to Landing Page"
            aria-label="Exit to landing page"
          >
            <X className="w-4 h-4 text-accent group-hover:rotate-90 transition-transform duration-200" />
            <span className="font-semibold tracking-wider">EXIT</span>
          </button>
        </div>
      </header>
      
      <main className="relative z-10 flex-1 flex flex-col">
        <Outlet />
      </main>
      
      <footer className="relative z-10 py-6 text-center text-muted text-sm border-t border-border-subtle bg-canvas/50 backdrop-blur-sm">
        Bigshot: The Cyber Roulette &copy; 2026. Built for Computer Society of India.
      </footer>
    </div>
  );
}
