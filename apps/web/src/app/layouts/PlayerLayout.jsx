import { Outlet } from 'react-router-dom';
import ConnectionBanner from '../../components/ui/ConnectionBanner';
import Navbar from '../../components/ui/Navbar';

export default function PlayerLayout() {
  return (
    <div className="min-h-[100dvh] flex flex-col bg-canvas relative">
      <ConnectionBanner status="connected" />
      <Navbar />
      <header className="h-[56px] flex-shrink-0 bg-panel border-b border-border-subtle flex items-center justify-between px-4 sticky top-0 z-10">
        <div className="font-mono text-secondary text-sm font-semibold">ROOM: DEMO01</div>
        <div className="flex items-center gap-2 text-sm font-medium text-secondary">
          <span className="w-2 h-2 rounded-full bg-success"></span>
          Connected
        </div>
      </header>
      <main className="flex-1 w-full max-w-[880px] mx-auto p-4 md:p-6 pb-24 flex flex-col">
        <Outlet />
      </main>
    </div>
  );
}
