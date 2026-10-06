import { Outlet, Link, useLocation } from 'react-router-dom';
import { useAuth } from '../../features/admin/AuthGuard';
import Navbar from '../../components/ui/Navbar';

export default function AdminLayout() {
  const location = useLocation();
  const { logout } = useAuth();

  const navItems = [
    { label: 'Overview', to: '/admin', exact: true },
    { label: 'Participants', to: '/admin/participants' },
    { label: 'Sessions', to: '/admin/sessions/new' },
    { label: 'Questions', to: '/admin/questions' },
    { label: 'Results', to: '/admin/results' },
    { label: 'Leaderboard', to: '/admin/leaderboard' },
    { label: 'Audit', to: '/admin/audit' },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-canvas">
      <Navbar />
      <div className="flex-1 flex flex-col lg:flex-row">
      {/* Mobile Top Navigation */}
      <div className="lg:hidden bg-panel border-b border-border-subtle p-3 flex items-center justify-between overflow-x-auto gap-2">
        <span className="font-display font-bold text-sm text-primary pr-2">Admin</span>
        <div className="flex gap-1 overflow-x-auto text-xs py-1">
          {navItems.map((item) => {
            const isActive = item.exact
              ? location.pathname === item.to
              : location.pathname.startsWith(item.to);
            return (
              <Link
                key={item.to}
                to={item.to}
                className={`px-2.5 py-1.5 rounded whitespace-nowrap transition-colors ${
                  isActive
                    ? 'bg-accent/15 text-accent font-semibold'
                    : 'text-secondary hover:bg-hover hover:text-primary'
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </div>
      </div>

      {/* Desktop Sidebar */}
      <aside className="w-[240px] bg-panel border-r border-border-subtle flex-col hidden lg:flex">
        <div className="h-[72px] flex items-center px-6 border-b border-border-subtle font-display font-bold text-xl text-primary">
          Admin
        </div>
        <nav className="flex-1 p-4 flex flex-col gap-1 text-sm">
          {navItems.map((item) => {
            const isActive = item.exact
              ? location.pathname === item.to
              : location.pathname.startsWith(item.to);
            return (
              <Link
                key={item.to}
                to={item.to}
                className={`px-3 py-2 rounded transition-colors ${
                  isActive
                    ? 'bg-hover text-accent font-semibold border-l-2 border-accent'
                    : 'text-secondary hover:text-primary hover:bg-hover'
                }`}
              >
                {item.label}
              </Link>
            );
          })}
          
          <div className="mt-auto pt-4 border-t border-border-subtle">
            <button
              onClick={() => logout()}
              className="w-full text-left px-3 py-2 rounded transition-colors text-danger hover:bg-danger/10 font-semibold"
            >
              Log out
            </button>
          </div>
        </nav>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 flex flex-col max-w-[1440px] mx-auto p-4 md:p-6 lg:p-8 w-full">
        <Outlet />
      </main>
      </div>
    </div>
  );
}
