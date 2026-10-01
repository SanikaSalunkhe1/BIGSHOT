import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import './Landing.css';

export default function Landing() {
  const [showSplash, setShowSplash] = useState(true);
  const [fadeSplash, setFadeSplash] = useState(false);
  const navigate = useNavigate();

  const enter = () => {
    setFadeSplash(true);
    setTimeout(() => {
      setShowSplash(false);
    }, 600);
  };

  useEffect(() => {
    const timer = setTimeout(() => {
      enter();
    }, 3500);
    return () => clearTimeout(timer);
  }, []);

  return (
    <div className="raw-landing">
      {/* Background FX */}
      <div id="fx" aria-hidden="true">
        <svg viewBox="0 0 1200 300" preserveAspectRatio="xMidYMax slice">
          <defs>
            <pattern id="w" width="14" height="18" patternUnits="userSpaceOnUse">
              <rect x="4" y="5" width="3" height="4" fill="#3f9a32" />
            </pattern>
            <g id="b">
              <rect x="0" y="150" width="70" height="150" />
              <rect x="80" y="60" width="50" height="240" />
              <rect x="140" y="120" width="80" height="180" />
              <rect x="230" y="30" width="44" height="270" />
              <rect x="290" y="140" width="90" height="160" />
              <rect x="400" y="80" width="60" height="220" />
              <rect x="480" y="170" width="100" height="130" />
              <rect x="600" y="100" width="56" height="200" />
              <rect x="670" y="40" width="48" height="260" />
              <rect x="730" y="150" width="90" height="150" />
              <rect x="840" y="90" width="64" height="210" />
              <rect x="920" y="130" width="80" height="170" />
              <rect x="1010" y="50" width="50" height="250" />
              <rect x="1075" y="140" width="125" height="160" />
            </g>
          </defs>
          <use href="#b" fill="#0a150c" />
          <use href="#b" fill="url(#w)" opacity=".5" />
        </svg>
        <div className="floor"></div>
        <div className="vig"></div>
      </div>

      {/* Splash Screen */}
      {showSplash && (
        <div id="splash" role="dialog" aria-label="Welcome to Big Shot" className={fadeSplash ? "out" : ""}>
          <div className="sp-in">
            <small className="st" style={{ color: "var(--mu)" }}>CSI PRESENTS</small>
            <h1 className="t1">BIG SHOT</h1>
            <h2 className="t2">Digital Apocalypse</h2>
            <div className="sp-bar"><i></i></div>
            <p className="st" style={{ color: "var(--mu)", fontSize: "12px", fontFamily: "Orbitron" }}>LOADING THE ARENA</p>
            <button className="btn cta" onClick={enter} autoFocus>Enter the game</button>
          </div>
        </div>
      )}

      {/* Navigation */}
      <nav id="nav" aria-label="Main">
        <b className="ori">BIG SHOT</b>
        <Link className="btn on" to="/">Home</Link>
        <Link className="btn" to="/rules">Rules</Link>
        <Link className="btn" to="/join">Join</Link>
        <Link className="btn" to="/leaderboard">Leaderboard</Link>
      </nav>

      {/* Main Content */}
      <main id="app">
        <div className="hero">
          <small>CSI PRESENTS</small>
          <h1 className="t1">BIG SHOT</h1>
          <h2 className="t2">Digital Apocalypse</h2>
          <p>Six players. Five questions. Five lives each. One Big Shot who has to spot who got it wrong.</p>
          
          <div className="row">
            <Link className="btn cta" to="/join">Join a game</Link>
            <Link className="btn" to="/leaderboard">Leaderboard</Link>
            <Link className="btn" to="/rules">How it works</Link>
          </div>
        </div>
        
        <div className="rules" style={{ marginTop: '28px' }}>
          <div className="box"><b className="n1">6</b>players per room</div>
          <div className="box"><b className="n1">5</b>questions</div>
          <div className="box"><b className="n1">5</b>starting lives</div>
          <div className="box"><b className="n1">1</b>Big Shot per room</div>
        </div>
        
        <h3 className="sec">A ROUND IN FOUR BEATS</h3>
        <div className="flow">
          <div><b>1</b>Question<span>Same one for all six</span></div>
          <div><b>2</b>Lock<span>Answers close for good</span></div>
          <div><b>3</b>Guess<span>Big Shot names a miss</span></div>
          <div><b>4</b>Reveal<span>Lives change hands</span></div>
        </div>
      </main>
    </div>
  );
}
