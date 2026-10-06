import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { X } from 'lucide-react';

export default function Navbar() {
  const navigate = useNavigate();

  const handleBrandClickReplaySplash = () => {
    sessionStorage.removeItem('bigshot_intro_seen');
    navigate('/');
  };

  const handleReturnToLanding = () => {
    sessionStorage.setItem('bigshot_intro_seen', 'true');
    navigate('/');
  };

  return (
    <header className="relative z-50 flex-shrink-0 h-[64px] md:h-[72px] bg-panel/80 backdrop-blur-md border-b border-border-subtle flex items-center justify-between px-4 md:px-8">
      <button 
        onClick={handleBrandClickReplaySplash}
        className="font-display font-bold text-xl md:text-2xl text-primary flex items-center gap-2 bg-transparent border-none cursor-pointer p-0 text-left hover:opacity-90 transition-opacity"
        title="Return to Bigshot & Replay Splash Intro"
      >
        <span className="text-accent drop-shadow-[0_0_8px_rgba(120,194,108,0.35)]">BIGSHOT</span>
        <span className="text-secondary font-medium hidden sm:inline">·</span>
        <span className="tracking-widest text-[11px] md:text-xs font-mono font-bold px-2 py-0.5 rounded-full bg-accent/10 border border-accent/40 text-accent items-center gap-1 shadow-[0_0_10px_rgba(141,223,122,0.2)] hidden sm:flex">
          <span className="text-[#FFE600] text-[10px]">⚡</span>
          THE CYBER ROULETTE
        </span>
      </button>

      <div className="flex items-center gap-3 md:gap-5">
        <nav className="flex gap-4 md:gap-6 text-sm font-medium items-center hidden md:flex">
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
  );
}
