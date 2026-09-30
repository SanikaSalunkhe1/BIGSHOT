import { Outlet, Link } from 'react-router-dom';
export default function PublicLayout() {
  return (
    <div className="min-h-screen flex flex-col">
      <header className="h-[64px] md:h-[72px] bg-panel border-b border-border-subtle flex items-center justify-between px-4 md:px-8">
        <Link to="/" className="font-display font-bold text-xl md:text-2xl text-primary flex items-center gap-2">
          <span className="text-accent">TECHNITUDE</span>
          <span className="text-secondary font-medium">·</span>
          <span>BIG SHOT</span>
        </Link>
        <nav className="flex gap-4 md:gap-6 text-sm font-medium">
          <Link to="/rules" className="hover:text-accent transition-colors">Rules</Link>
          <Link to="/leaderboard" className="hover:text-accent transition-colors">Leaderboard</Link>
          <Link to="/join" className="text-accent hover:text-accent-hover transition-colors">Join</Link>
        </nav>
      </header>
      <main className="flex-1 flex flex-col">
        <Outlet />
      </main>
      <footer className="py-6 text-center text-muted text-sm border-t border-border-subtle">
        Technitude &copy; 2026. Built for Computer Society of India.
      </footer>
    </div>
  );
}
