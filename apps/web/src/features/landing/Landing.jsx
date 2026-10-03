import React, { useState, useEffect, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import LandingFxCanvas from './LandingFxCanvas';
import { soundFx } from '../../lib/soundFx';
import './Landing.css';

function LightningThemedTitle({ className = "" }) {
  return (
    <div className={`lightning-title-wrap ${className}`}>
      {/* Top Electric Arc SVG */}
      <svg className="lightning-arc-svg top-arc" viewBox="0 0 320 20" preserveAspectRatio="none" aria-hidden="true">
        <path d="M0,10 L35,10 L45,2 L55,17 L65,5 L75,15 L85,3 L98,10 L220,10 L232,2 L242,17 L252,5 L262,15 L272,3 L285,10 L320,10" className="arc-path arc-pulse" />
        <path d="M35,10 L45,2 L55,17 L65,5 L75,15 L85,3 L98,10" className="arc-flash flash-1" />
        <path d="M220,10 L232,2 L242,17 L252,5 L262,15 L272,3 L285,10" className="arc-flash flash-2" />
      </svg>

      <div className="lightning-title-inner">
        <span className="lightning-spark-left">⚡</span>
        
        <div className="lightning-text-container" data-text="THE CYBER ROULETTE">
          <span className="lightning-glow-layer" aria-hidden="true">THE CYBER ROULETTE</span>
          <span className="lightning-crackle-layer" aria-hidden="true">THE CYBER ROULETTE</span>
          <span className="lightning-core-text">THE CYBER ROULETTE</span>
        </div>

        <span className="lightning-spark-right">⚡</span>
      </div>

      {/* Bottom Electric Arc SVG */}
      <svg className="lightning-arc-svg bottom-arc" viewBox="0 0 320 20" preserveAspectRatio="none" aria-hidden="true">
        <path d="M0,10 L50,10 L60,18 L70,3 L80,17 L90,4 L100,16 L112,10 L205,10 L215,18 L225,3 L235,17 L245,4 L255,16 L268,10 L320,10" className="arc-path arc-pulse" />
        <path d="M50,10 L60,18 L70,3 L80,17 L90,4 L100,16 L112,10" className="arc-flash flash-3" />
        <path d="M205,10 L215,18 L225,3 L235,17 L245,4 L255,16 L268,10" className="arc-flash flash-4" />
      </svg>
    </div>
  );
}

export default function Landing() {
  const [introState, setIntroState] = useState(() => {
    return sessionStorage.getItem('bigshot_intro_seen') === 'true' ? 'finished' : 'idle';
  });
  const [isMuted, setIsMuted] = useState(soundFx.isMuted());
  const [roomCode, setRoomCode] = useState('');
  const [screenShake, setScreenShake] = useState(false);
  const triggerStrikeRef = useRef(null);
  const navigate = useNavigate();

  const handleToggleSound = () => {
    const nextMuted = soundFx.toggleMute();
    setIsMuted(nextMuted);
    if (!nextMuted) {
      soundFx.playUiClick();
    }
  };

  const startCinematicStrike = () => {
    if (introState === 'striking') return;
    setIntroState('striking');
    sessionStorage.setItem('bigshot_intro_seen', 'true');
    setScreenShake(true);

    // Trigger thunder lightning strike canvas animation & sound
    if (triggerStrikeRef.current) {
      triggerStrikeRef.current(undefined, undefined, true);
    }

    setTimeout(() => {
      setScreenShake(false);
    }, 800);

    // Reveal landing page after thunder impact reverberates
    setTimeout(() => {
      setIntroState('finished');
    }, 1400);
  };

  const handleReplayStrike = () => {
    setScreenShake(true);
    soundFx.playUiClick();
    if (triggerStrikeRef.current) {
      triggerStrikeRef.current(undefined, undefined, true);
    }
    setTimeout(() => {
      setScreenShake(false);
    }, 800);
  };

  const handleQuickJoin = (e) => {
    e.preventDefault();
    soundFx.playUiClick();
    sessionStorage.setItem('bigshot_intro_seen', 'true');
    if (roomCode.trim()) {
      navigate(`/join?code=${encodeURIComponent(roomCode.trim().toUpperCase())}`);
    } else {
      navigate('/join');
    }
  };

  const handleNavClick = () => {
    sessionStorage.setItem('bigshot_intro_seen', 'true');
    soundFx.playUiClick();
  };

  return (
    <div className={`raw-landing ${screenShake ? 'screen-shake' : ''}`}>
      {/* Dynamic 2D Canvas Lightning, Bomb Sparkles & Embers FX */}
      <LandingFxCanvas triggerStrikeRef={triggerStrikeRef} />

      {/* Cyber City Skyline & Background FX Layer */}
      <div id="fx" aria-hidden="true">
        <svg viewBox="0 0 1200 300" preserveAspectRatio="xMidYMax slice" className="city-skyline">
          <defs>
            <pattern id="win-grid" width="14" height="18" patternUnits="userSpaceOnUse">
              <rect x="4" y="5" width="3" height="4" fill="#3f9a32" />
            </pattern>
            <pattern id="win-grid-gold" width="16" height="22" patternUnits="userSpaceOnUse">
              <rect x="4" y="6" width="3.5" height="5" fill="#ffb020" />
            </pattern>
            <g id="buildings">
              <rect x="0" y="150" width="70" height="150" />
              <rect x="80" y="60" width="50" height="240" />
              <rect x="140" y="120" width="80" height="180" />
              <rect x="230" y="30" width="44" height="270" />
              <rect x="290" y="140" width="90" height="160" />
              <rect x="400" y="80" width="60" height="220" />
              <rect x="480" y="170" width="100" height="130" />
              {/* Central Arena Skyscraper Tower Spire */}
              <rect x="565" y="15" width="70" height="285" fill="#0d1f12" />
              <line x1="600" y1="0" x2="600" y2="15" stroke="#75FF42" strokeWidth="3" />
              <circle cx="600" cy="2" r="3" fill="#ff3b47" className="beacon-pulse" />
              
              <rect x="670" y="40" width="48" height="260" />
              <rect x="730" y="150" width="90" height="150" />
              <rect x="840" y="90" width="64" height="210" />
              <rect x="920" y="130" width="80" height="170" />
              <rect x="1010" y="50" width="50" height="250" />
              <rect x="1075" y="140" width="125" height="160" />
            </g>
          </defs>
          <use href="#buildings" fill="#070e09" />
          <use href="#buildings" fill="url(#win-grid)" opacity="0.35" />
          <use href="#buildings" fill="url(#win-grid-gold)" opacity="0.15" />
        </svg>
        <div className="floor"></div>
        <div className="vig"></div>
        <div className="cyber-grid-floor"></div>
      </div>

      {/* Cinematic Start Overlay: Cyber Bomb Detonation */}
      {introState !== 'finished' && (
        <div 
          id="cinematic-splash" 
          role="dialog" 
          aria-label="Welcome to Bigshot - The Cyber Roulette"
          className={introState === 'striking' ? 'striking' : ''}
        >
          <div className="splash-backdrop"></div>
          <div className="sp-in">
            <div className="sp-eyebrow-box">
              <span className="live-dot"></span>
              <small className="st">CSI PRESENTS • CYBER GRID INITIALIZED</small>
            </div>
            
            <h1 className="t1 glitch-text" data-text="BIGSHOT">BIGSHOT</h1>
            <LightningThemedTitle className="splash-title" />
            
            <p className="sp-desc">
              High-stakes elimination arena. 6 Contenders. 5 Rounds. 1 Bigshot.
            </p>

            <div className="sp-action-wrap">
              <button 
                className="btn cta strike-btn pulse-glow" 
                onClick={startCinematicStrike}
                onMouseEnter={() => soundFx.playUiHover()}
                autoFocus
              >
                <span className="bolt-icon">⚡</span>
                <span>INITIALIZE & STRIKE ARENA</span>
              </button>

              <button 
                className="sound-toggle-btn"
                onClick={handleToggleSound}
                title={isMuted ? "Enable Sound FX" : "Mute Sound FX"}
              >
                {isMuted ? '🔇 Sound: OFF' : '🔊 Sound: ON'}
              </button>
            </div>

            <div className="sp-telemetry">
              <span>FREQUENCY: 84.2 GHz</span>
              <span>GRID: ARMED</span>
              <span>AUDIO FX: {isMuted ? 'MUTED' : 'ACTIVE'}</span>
            </div>
          </div>
        </div>
      )}

      {/* Navigation Header */}
      <nav id="nav" aria-label="Main Navigation">
        <button 
          className="nav-brand"
          onClick={() => {
            sessionStorage.removeItem('bigshot_intro_seen');
            setIntroState('idle');
            soundFx.playUiClick();
          }}
          title="Replay Cyber Grid Splash Intro"
          style={{ background: 'transparent', border: 'none', cursor: 'pointer', padding: 0 }}
        >
          <span className="brand-dot"></span>
          <b className="ori">BIGSHOT</b>
          <span className="brand-tag">
            <span className="text-[#FFE600]">⚡</span>
            THE CYBER ROULETTE
          </span>
        </button>
        
        <div className="nav-links">
          <Link className="btn on" to="/" onMouseEnter={() => soundFx.playUiHover()}>Home</Link>
          <Link className="btn" to="/rules" onMouseEnter={() => soundFx.playUiHover()} onClick={handleNavClick}>Rules</Link>
          <Link className="btn" to="/join" onMouseEnter={() => soundFx.playUiHover()} onClick={handleNavClick}>Join Game</Link>
          <Link className="btn" to="/leaderboard" onMouseEnter={() => soundFx.playUiHover()} onClick={handleNavClick}>Leaderboard</Link>
          <Link className="btn" to="/display" onMouseEnter={() => soundFx.playUiHover()} onClick={handleNavClick}>Projector</Link>
        </div>

        <div className="nav-actions">
          <button 
            className="sound-chip" 
            onClick={handleToggleSound} 
            title={isMuted ? "Enable Sound" : "Mute Sound"}
          >
            <span className="sound-bars">
              <i className={!isMuted ? "bar-anim" : ""}></i>
              <i className={!isMuted ? "bar-anim delay-1" : ""}></i>
              <i className={!isMuted ? "bar-anim delay-2" : ""}></i>
            </span>
            <span>{isMuted ? 'MUTED' : 'AUDIO ON'}</span>
          </button>
        </div>
      </nav>

      {/* Main Content Area */}
      <main id="app">
        {/* Hero Section */}
        <section className="hero">
          <div className="hero-badge">
            <span className="pulse-circle"></span>
            <small>CSI TECHNITUDE PRESENTS</small>
          </div>

          <h1 className="t1">BIGSHOT</h1>
          <LightningThemedTitle className="hero-title" />
          
          <p className="hero-lead">
            Six players. Five questions. Five lives each. One Bigshot in the cyber roulette elimination arena.
          </p>
          
          {/* Quick Action Buttons */}
          <div className="row hero-actions">
            <Link 
              className="btn cta" 
              to="/join"
              onMouseEnter={() => soundFx.playUiHover()}
              onClick={handleNavClick}
            >
              Enter The Arena
            </Link>
            
            <button 
              className="btn strike-replay-btn" 
              onClick={handleReplayStrike}
              onMouseEnter={() => soundFx.playUiHover()}
              title="Trigger Cyber Bomb Blast & Sound FX"
            >
              💥 Detonate Blast
            </button>

            <Link 
              className="btn" 
              to="/leaderboard"
              onMouseEnter={() => soundFx.playUiHover()}
              onClick={() => soundFx.playUiClick()}
            >
              Standings
            </Link>
            
            <Link 
              className="btn" 
              to="/rules"
              onMouseEnter={() => soundFx.playUiHover()}
              onClick={() => soundFx.playUiClick()}
            >
              Rules
            </Link>
          </div>

          {/* Quick Join Card Box */}
          <div className="quick-join-bar">
            <form onSubmit={handleQuickJoin} className="quick-join-form">
              <div className="quick-input-wrap">
                <span className="input-prefix">ROOM CODE:</span>
                <input 
                  type="text" 
                  placeholder="e.g. ALPHA" 
                  maxLength={10}
                  value={roomCode}
                  onChange={(e) => setRoomCode(e.target.value.toUpperCase())}
                  className="quick-join-input"
                />
              </div>
              <button 
                type="submit" 
                className="btn cta quick-join-submit"
                onMouseEnter={() => soundFx.playUiHover()}
              >
                Join Now →
              </button>
            </form>
          </div>
        </section>
        
        {/* Core Rules & Parameters Cards */}
        <section className="rules-section" aria-label="Game Parameters">
          <div className="rules">
            <div className="box">
              <div className="box-corner tl"></div>
              <div className="box-corner br"></div>
              <b className="n1">6</b>
              <div className="box-label">PLAYERS PER ROOM</div>
              <p className="box-desc">Concurrent contenders battling in high-frequency trivia rounds.</p>
            </div>

            <div className="box">
              <div className="box-corner tl"></div>
              <div className="box-corner br"></div>
              <b className="n1">5</b>
              <div className="box-label">QUESTIONS PER MATCH</div>
              <p className="box-desc">Strict 30-second timers with instant lock-in mechanics.</p>
            </div>

            <div className="box">
              <div className="box-corner tl"></div>
              <div className="box-corner br"></div>
              <b className="n1">5</b>
              <div className="box-label">STARTING LIVES</div>
              <p className="box-desc">Life pool dynamically transfers based on Big Shot accuracy.</p>
            </div>

            <div className="box highlight">
              <div className="box-corner tl"></div>
              <div className="box-corner br"></div>
              <b className="n1">1</b>
              <div className="box-label">BIG SHOT POSITION</div>
              <p className="box-desc">The designated player tasked with hunting incorrect answers.</p>
            </div>
          </div>
        </section>
        
        {/* A Round in Four Beats Sequence */}
        <section className="protocol-flow-section">
          <div className="section-header">
            <span className="sec-tag">PROTOCOL TIMELINE</span>
            <h3 className="sec">A ROUND IN FOUR BEATS</h3>
          </div>

          <div className="flow">
            <div className="flow-card">
              <div className="step-num">01</div>
              <b>1</b>
              <div className="flow-title">Question Drop</div>
              <span>Same synchronized prompt delivered to all six contenders.</span>
            </div>

            <div className="flow-card">
              <div className="step-num">02</div>
              <b>2</b>
              <div className="flow-title">Instant Lock</div>
              <span>Timer expires, answers seal permanently on the secure server.</span>
            </div>

            <div className="flow-card">
              <div className="step-num">03</div>
              <b>3</b>
              <div className="flow-title">Big Shot Target</div>
              <span>The Big Shot names which contender made an incorrect selection.</span>
            </div>

            <div className="flow-card">
              <div className="step-num">04</div>
              <b>4</b>
              <div className="flow-title">Life Reallocation</div>
              <span>Lives shift dynamically. Accurate calls reward the Big Shot.</span>
            </div>
          </div>
        </section>

        {/* Tactical Telemetry & Features */}
        <section className="features-grid">
          <div className="feature-card">
            <div className="f-icon">🛡️</div>
            <h4>Guarded State Integrity</h4>
            <p>Server-authoritative game phases, synchronized clock offsets, and zero client-side falsification.</p>
          </div>

          <div className="feature-card">
            <div className="f-icon">⚡</div>
            <h4>Real-time Socket Telemetry</h4>
            <p>Instantaneous state updates across the host display, player mobiles, and spectator arena projectors.</p>
          </div>

          <div className="feature-card">
            <div className="f-icon">🏆</div>
            <h4>Live Leaderboards</h4>
            <p>Dynamic leaderboard calculating survivor rankings, victory scores, and audit trail verifications.</p>
          </div>
        </section>
      </main>

      {/* Cyberpunk Footer */}
      <footer className="landing-footer">
        <div className="footer-content">
          <div className="footer-col">
            <b className="footer-brand flex items-center gap-1.5">
              <span className="text-[#FFE600]">⚡</span>
              BIGSHOT — THE CYBER ROULETTE
            </b>
            <p>Computer Society of India • The Cyber Roulette Edition</p>
          </div>
          <div className="footer-col right">
            <span className="telemetry-pill">SYSTEM V2.6 • PROTOCOL ARMORED</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
