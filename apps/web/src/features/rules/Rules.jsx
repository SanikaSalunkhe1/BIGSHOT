import React from 'react';
import { Link } from 'react-router-dom';
import Card from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import { Shield, Zap, Target, Heart, Award, Clock, ArrowRight, Lock, CheckCircle2 } from 'lucide-react';

export default function Rules() {
  return (
    <div className="rules-page-container max-w-5xl mx-auto px-4 py-8 space-y-12">
      {/* Header Banner */}
      <header className="text-center space-y-4 pt-4">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-accent/10 border border-accent/30 text-accent text-xs font-mono tracking-widest uppercase">
          <Zap className="w-3.5 h-3.5" />
          Official Protocol v1.0.0
        </div>
        <h1 className="text-4xl md:text-5xl font-display font-extrabold text-primary tracking-tight">
          How Bigshot Works
        </h1>
        <p className="text-lg text-secondary max-w-2xl mx-auto">
          High-stakes elimination trivia with cyber roulette life transfer mechanics. 4-6 Contenders. 7 Rounds. 1 Bigshot.
        </p>
      </header>

      {/* Core Invariants (4-Card Grid) */}
      <section className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card className="p-5 flex flex-col items-center text-center bg-panel/90 border-border-control">
          <span className="font-display text-4xl font-extrabold text-accent">4-6</span>
          <span className="text-xs uppercase font-mono font-bold tracking-wider text-muted mt-1">Contenders</span>
          <p className="text-xs text-secondary mt-2">4 to 6 concurrent players seated per match.</p>
        </Card>

        <Card className="p-5 flex flex-col items-center text-center bg-panel/90 border-border-control">
          <span className="font-display text-4xl font-extrabold text-accent">5</span>
          <span className="text-xs uppercase font-mono font-bold tracking-wider text-muted mt-1">Rounds</span>
          <p className="text-xs text-secondary mt-2">5 high-frequency question drops per game.</p>
        </Card>

        <Card className="p-5 flex flex-col items-center text-center bg-panel/90 border-border-control">
          <span className="font-display text-4xl font-extrabold text-accent">5 ♥</span>
          <span className="text-xs uppercase font-mono font-bold tracking-wider text-muted mt-1">Starting Lives</span>
          <p className="text-xs text-secondary mt-2">Lives pool conserved strictly per room.</p>
        </Card>

        <Card className="p-5 flex flex-col items-center text-center bg-panel/90 border-accent/40 shadow-[0_0_15px_rgba(141,223,122,0.15)]">
          <span className="font-display text-4xl font-extrabold text-accent">1</span>
          <span className="text-xs uppercase font-mono font-bold tracking-wider text-accent mt-1">Big Shot</span>
          <p className="text-xs text-secondary mt-2">Designated player hunting wrong answers.</p>
        </Card>
      </section>

      {/* A Round in Four Beats */}
      <section className="space-y-6">
        <div className="border-b border-border-subtle pb-3">
          <span className="text-xs font-mono uppercase text-accent tracking-wider font-bold">Execution Sequence</span>
          <h2 className="text-2xl font-display font-bold text-primary mt-1">A Round in Four Beats</h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <Card className="p-6 bg-panel/80 border-border-subtle hover:border-accent/50 transition-all flex gap-4">
            <div className="w-12 h-12 rounded-xl bg-accent/10 border border-accent/30 flex items-center justify-center shrink-0 font-display font-bold text-xl text-accent">
              01
            </div>
            <div>
              <h3 className="text-lg font-bold text-primary">Question Drop (30s)</h3>
              <p className="text-sm text-secondary mt-1">
                The server simultaneously pushes the prompt and 4 options (A, B, C, D) to all contender devices. Everyone, including the Big Shot, locks in their answer before the timer reaches zero.
              </p>
            </div>
          </Card>

          <Card className="p-6 bg-panel/80 border-border-subtle hover:border-accent/50 transition-all flex gap-4">
            <div className="w-12 h-12 rounded-xl bg-accent/10 border border-accent/30 flex items-center justify-center shrink-0 font-display font-bold text-xl text-accent">
              02
            </div>
            <div>
              <h3 className="text-lg font-bold text-primary">Instant Server Lock</h3>
              <p className="text-sm text-secondary mt-1">
                When all answers arrive or the 30-second deadline worker triggers, answers seal permanently on the server. Correctness remains strictly hidden to ensure zero cheating.
              </p>
            </div>
          </Card>

          <Card className="p-6 bg-panel/80 border-border-subtle hover:border-accent/50 transition-all flex gap-4">
            <div className="w-12 h-12 rounded-xl bg-accent/10 border border-accent/30 flex items-center justify-center shrink-0 font-display font-bold text-xl text-accent">
              03
            </div>
            <div>
              <h3 className="text-lg font-bold text-primary">Big Shot Call (20s)</h3>
              <p className="text-sm text-secondary mt-1">
                The Big Shot gets a 20-second targeting interface showing eligible opponents. The Big Shot must select one contender they believe answered the question incorrectly.
              </p>
            </div>
          </Card>

          <Card className="p-6 bg-panel/80 border-border-subtle hover:border-accent/50 transition-all flex gap-4">
            <div className="w-12 h-12 rounded-xl bg-accent/10 border border-accent/30 flex items-center justify-center shrink-0 font-display font-bold text-xl text-accent">
              04
            </div>
            <div>
              <h3 className="text-lg font-bold text-primary">Life Reallocation</h3>
              <p className="text-sm text-secondary mt-1">
                The server validates the target's answer. If incorrect (HIT), the target loses 1 life (-1) and the Big Shot gains 1 life (+1). If correct (MISS), no lives shift. The correct answer and rationale are then revealed.
              </p>
            </div>
          </Card>
        </div>
      </section>

      {/* Scoring & Leaderboard Hierarchy */}
      <section className="space-y-6">
        <div className="border-b border-border-subtle pb-3">
          <span className="text-xs font-mono uppercase text-accent tracking-wider font-bold">Tournament Standings</span>
          <h2 className="text-2xl font-display font-bold text-primary mt-1">Leaderboard Ranking Hierarchy</h2>
        </div>

        <Card className="p-6 bg-panel/80 border-border-control space-y-4">
          <p className="text-secondary text-sm">
            Standings are computed deterministically across all tournament matches using strict prioritized criteria:
          </p>

          <div className="space-y-3">
            <div className="flex items-start gap-3 p-3 bg-raised rounded-lg border border-border-subtle">
              <span className="font-mono text-sm font-bold text-accent bg-accent/10 px-2 py-0.5 rounded">1st Priority</span>
              <div>
                <strong className="text-primary text-sm">Final Surviving Lives (Descending)</strong>
                <p className="text-xs text-muted mt-0.5">Players who successfully protect and harvest lives rank highest.</p>
              </div>
            </div>

            <div className="flex items-start gap-3 p-3 bg-raised rounded-lg border border-border-subtle">
              <span className="font-mono text-sm font-bold text-primary bg-white/10 px-2 py-0.5 rounded">2nd Priority</span>
              <div>
                <strong className="text-primary text-sm">Total Correct Answers (Descending)</strong>
                <p className="text-xs text-muted mt-0.5">Used to break ties when players have equal final lives.</p>
              </div>
            </div>

            <div className="flex items-start gap-3 p-3 bg-raised rounded-lg border border-border-subtle">
              <span className="font-mono text-sm font-bold text-muted bg-white/5 px-2 py-0.5 rounded">3rd Priority</span>
              <div>
                <strong className="text-primary text-sm">Total Response Time in Integer Milliseconds (Ascending)</strong>
                <p className="text-xs text-muted mt-0.5">Sum of all valid answer response times. Faster responses win ties.</p>
              </div>
            </div>
          </div>
        </Card>
      </section>

      {/* Security & Fair Play Standards */}
      <section className="space-y-6">
        <div className="border-b border-border-subtle pb-3">
          <span className="text-xs font-mono uppercase text-accent tracking-wider font-bold">Integrity & Fairness</span>
          <h2 className="text-2xl font-display font-bold text-primary mt-1">Anti-Cheat & Guarded Architecture</h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Card className="p-5 bg-panel/80 border-border-subtle space-y-2">
            <Shield className="w-6 h-6 text-accent" />
            <h4 className="font-semibold text-primary">Server-Authoritative Clock</h4>
            <p className="text-xs text-secondary">All deadlines, answer acceptance, and state transitions are verified on the backend. Client system clocks cannot forge extra time.</p>
          </Card>

          <Card className="p-5 bg-panel/80 border-border-subtle space-y-2">
            <Lock className="w-6 h-6 text-accent" />
            <h4 className="font-semibold text-primary">Secret Answer Privacy</h4>
            <p className="text-xs text-secondary">Correct option IDs and opponent selections are never sent across the network until the round is officially settled.</p>
          </Card>

          <Card className="p-5 bg-panel/80 border-border-subtle space-y-2">
            <CheckCircle2 className="w-6 h-6 text-accent" />
            <h4 className="font-semibold text-primary">Conserved Life Sum</h4>
            <p className="text-xs text-secondary">A life is never awarded without an equal deduction. Total room lives remain constant at all times.</p>
          </Card>
        </div>
      </section>

      {/* CTA Footer */}
      <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-6 border-t border-border-subtle">
        <Link to="/join">
          <Button variant="primary" className="h-12 px-8 text-base flex items-center gap-2 font-bold">
            <span>Enter The Arena</span>
            <ArrowRight className="w-4 h-4" />
          </Button>
        </Link>
        <Link to="/leaderboard">
          <Button variant="secondary" className="h-12 px-8 text-base">
            View Live Leaderboard
          </Button>
        </Link>
      </div>
    </div>
  );
}
