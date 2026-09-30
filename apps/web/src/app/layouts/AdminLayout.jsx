import { Outlet, Link } from 'react-router-dom';
export default function AdminLayout() {
  return (
    <div className="min-h-screen flex bg-canvas">
      <aside className="w-[240px] bg-panel border-r border-border-subtle flex flex-col hidden lg:flex">
        <div className="h-[72px] flex items-center px-6 border-b border-border-subtle font-display font-bold text-xl text-primary">
          Admin
        </div>
        <nav className="flex-1 p-4 flex flex-col gap-2 text-sm">
          <Link to="/admin" className="p-2 rounded hover:bg-hover">Overview</Link>
          <Link to="/admin/participants" className="p-2 rounded hover:bg-hover">Participants</Link>
          <Link to="/admin/sessions/new" className="p-2 rounded hover:bg-hover">Sessions</Link>
          <Link to="/admin/questions" className="p-2 rounded hover:bg-hover">Questions</Link>
          <Link to="/admin/leaderboard" className="p-2 rounded hover:bg-hover">Leaderboard</Link>
          <Link to="/admin/audit" className="p-2 rounded hover:bg-hover">Audit</Link>
        </nav>
      </aside>
      <main className="flex-1 flex flex-col max-w-[1440px] mx-auto p-4 md:p-6 lg:p-8">
        <Outlet />
      </main>
    </div>
  );
}
