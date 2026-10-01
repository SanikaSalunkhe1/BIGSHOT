import { Outlet, Link, useLocation } from 'react-router-dom';

export default function PublicLayout() {
  const location = useLocation();
  const isLanding = location.pathname === '/';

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
        <Link to="/" className="font-display font-bold text-xl md:text-2xl text-primary flex items-center gap-2">
          <span className="text-accent drop-shadow-[0_0_8px_rgba(141,223,122,0.4)]">TECHNITUDE</span>
          <span className="text-secondary font-medium">·</span>
          <span className="tracking-widest">BIG SHOT</span>
        </Link>
        <nav className="flex gap-4 md:gap-6 text-sm font-medium">
          <Link to="/rules" className="hover:text-accent transition-colors">Rules</Link>
          <Link to="/leaderboard" className="hover:text-accent transition-colors">Leaderboard</Link>
          <Link to="/join" className="text-accent hover:text-accent-hover transition-colors">Join</Link>
        </nav>
      </header>
      
      <main className="relative z-10 flex-1 flex flex-col">
        <Outlet />
      </main>
      
      <footer className="relative z-10 py-6 text-center text-muted text-sm border-t border-border-subtle bg-canvas/50 backdrop-blur-sm">
        Technitude &copy; 2026. Built for Computer Society of India.
      </footer>
    </div>
  );
}
