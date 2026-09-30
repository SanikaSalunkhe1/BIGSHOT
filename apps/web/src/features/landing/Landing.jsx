import { Link } from 'react-router-dom';
import Button from '../../components/ui/Button';

export default function Landing() {
  return (
    <div className="w-full flex-1 flex flex-col md:flex-row items-center justify-center p-4 md:p-12 max-w-[1280px] mx-auto gap-12">
      <div className="flex-1 flex flex-col gap-8 max-w-[600px]">
        <div>
          <div className="text-xs font-bold uppercase tracking-widest text-accent mb-4">TECHNITUDE · BIG SHOT</div>
          <h1 className="font-display text-4xl md:text-5xl lg:text-[72px] font-bold leading-[1.03] tracking-tight text-primary">
            Think fast. Read the room.
          </h1>
          <p className="mt-6 text-xl text-secondary">
            Digital Apocalypse. Survive five rounds, keep your lives, and beware the Big Shot.
          </p>
        </div>
        <div className="flex flex-col sm:flex-row gap-4">
          <Link to="/join"><Button className="w-full sm:w-auto">Join your room</Button></Link>
          <Link to="/leaderboard"><Button variant="secondary" className="w-full sm:w-auto">View leaderboard</Button></Link>
        </div>
        <div className="flex gap-6 text-sm text-muted font-medium bg-panel border border-border-subtle p-4 rounded-xl">
          <div>6 players</div>
          <div>5 questions</div>
          <div>5 starting lives</div>
        </div>
      </div>
      <div className="flex-1 w-full max-w-[400px]">
        <div className="aspect-[4/5] bg-panel border border-accent-line/30 rounded-2xl flex items-center justify-center text-muted">
          [Poster Artwork Here]
        </div>
      </div>
    </div>
  );
}
