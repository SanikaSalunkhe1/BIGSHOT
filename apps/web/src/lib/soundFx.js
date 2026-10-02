// Web Audio API Sound Synthesizer for Digital Apocalypse theme
// Zero external asset dependencies - runs 100% locally and reliably offline

class SoundEffectsEngine {
  constructor() {
    this.ctx = null;
    this.muted = localStorage.getItem('bigshot_sound_muted') === 'true';
    this.initialized = false;
  }

  init() {
    if (this.ctx) return;
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
        this.initialized = true;
      }
    } catch (e) {
      console.warn('Web Audio API not supported', e);
    }
  }

  resume() {
    if (!this.ctx) {
      this.init();
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  }

  isMuted() {
    return this.muted;
  }

  setMuted(muted) {
    this.muted = muted;
    try {
      localStorage.setItem('bigshot_sound_muted', muted ? 'true' : 'false');
    } catch (_) {}
  }

  toggleMute() {
    this.resume();
    this.setMuted(!this.muted);
    return this.muted;
  }

  // Generate white noise buffer helper
  _createNoiseBuffer(duration = 2) {
    if (!this.ctx) return null;
    const bufferSize = Math.floor(this.ctx.sampleRate * duration);
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    let lastOut = 0.0;
    // Generate pink-ish noise for more natural explosive/thunder acoustic body
    for (let i = 0; i < bufferSize; i++) {
      const white = Math.random() * 2 - 1;
      lastOut = (lastOut * 0.95) + (white * 0.05);
      data[i] = (lastOut * 3.5) + (white * 0.15);
    }
    return buffer;
  }

  // 1. Epic Lightning Strike & Thunder Sound FX
  playThunderStrike(intensity = 1.0) {
    if (this.muted) return;
    this.resume();
    if (!this.ctx) return;

    try {
      const t = this.ctx.currentTime;

      // Master output gain for thunder
      const master = this.ctx.createGain();
      master.gain.setValueAtTime(0.85 * intensity, t);
      master.connect(this.ctx.destination);

      // --- LAYER A: Initial sharp electrical snap/crack ---
      const snapOsc = this.ctx.createOscillator();
      const snapGain = this.ctx.createGain();
      snapOsc.type = 'sawtooth';
      snapOsc.frequency.setValueAtTime(1400, t);
      snapOsc.frequency.exponentialRampToValueAtTime(80, t + 0.12);
      
      snapGain.gain.setValueAtTime(0.7, t);
      snapGain.gain.exponentialRampToValueAtTime(0.001, t + 0.15);

      snapOsc.connect(snapGain);
      snapGain.connect(master);
      snapOsc.start(t);
      snapOsc.stop(t + 0.15);

      // --- LAYER B: Deep explosive sub-bass impact ---
      const subOsc = this.ctx.createOscillator();
      const subGain = this.ctx.createGain();
      subOsc.type = 'triangle';
      subOsc.frequency.setValueAtTime(160, t);
      subOsc.frequency.exponentialRampToValueAtTime(32, t + 0.6);
      subOsc.frequency.linearRampToValueAtTime(18, t + 2.2);

      subGain.gain.setValueAtTime(0.9, t);
      subGain.gain.exponentialRampToValueAtTime(0.4, t + 0.4);
      subGain.gain.exponentialRampToValueAtTime(0.001, t + 2.4);

      subOsc.connect(subGain);
      subGain.connect(master);
      subOsc.start(t);
      subOsc.stop(t + 2.5);

      // --- LAYER C: Rolling resonant thunder & debris rumble ---
      const noiseBuffer = this._createNoiseBuffer(3.0);
      if (noiseBuffer) {
        const noiseSource = this.ctx.createBufferSource();
        noiseSource.buffer = noiseBuffer;

        const noiseFilter = this.ctx.createBiquadFilter();
        noiseFilter.type = 'lowpass';
        noiseFilter.frequency.setValueAtTime(950, t);
        noiseFilter.frequency.linearRampToValueAtTime(220, t + 0.5);
        noiseFilter.frequency.exponentialRampToValueAtTime(45, t + 2.8);
        noiseFilter.Q.setValueAtTime(4.5, t);

        const noiseGain = this.ctx.createGain();
        noiseGain.gain.setValueAtTime(0.9, t);
        noiseGain.gain.exponentialRampToValueAtTime(0.6, t + 0.2);
        // rolling secondary rumble wave
        noiseGain.gain.setValueAtTime(0.7, t + 0.4);
        noiseGain.gain.exponentialRampToValueAtTime(0.2, t + 1.2);
        noiseGain.gain.exponentialRampToValueAtTime(0.001, t + 2.9);

        noiseSource.connect(noiseFilter);
        noiseFilter.connect(noiseGain);
        noiseGain.connect(master);

        noiseSource.start(t);
        noiseSource.stop(t + 3.0);
      }
    } catch (e) {
      console.warn('Audio playback error', e);
    }
  }

  // 2. Cyber Bomb Blast Detonation FX (Deep sub-drop, shell fracture snap, rumble & sizzle)
  playCyberBombDetonation(scale = 1.0) {
    if (this.muted) return;
    this.resume();
    if (!this.ctx) return;

    try {
      const t = this.ctx.currentTime;
      const master = this.ctx.createGain();
      master.gain.setValueAtTime(0.95 * scale, t);
      master.connect(this.ctx.destination);

      // --- Layer 1: High Energy Pre-Detonation Sizzle & Snap ---
      const snapOsc = this.ctx.createOscillator();
      const snapGain = this.ctx.createGain();
      snapOsc.type = 'sawtooth';
      snapOsc.frequency.setValueAtTime(1800, t);
      snapOsc.frequency.exponentialRampToValueAtTime(120, t + 0.18);
      snapGain.gain.setValueAtTime(0.85, t);
      snapGain.gain.exponentialRampToValueAtTime(0.001, t + 0.22);
      snapOsc.connect(snapGain);
      snapGain.connect(master);
      snapOsc.start(t);
      snapOsc.stop(t + 0.25);

      // --- Layer 2: Massive Sub-Bass Bomb Shockwave Boom ---
      const subOsc = this.ctx.createOscillator();
      const subGain = this.ctx.createGain();
      subOsc.type = 'triangle';
      subOsc.frequency.setValueAtTime(220, t);
      subOsc.frequency.exponentialRampToValueAtTime(38, t + 0.5);
      subOsc.frequency.linearRampToValueAtTime(16, t + 2.2);

      subGain.gain.setValueAtTime(1.0, t);
      subGain.gain.exponentialRampToValueAtTime(0.6, t + 0.3);
      subGain.gain.exponentialRampToValueAtTime(0.001, t + 2.4);

      subOsc.connect(subGain);
      subGain.connect(master);
      subOsc.start(t);
      subOsc.stop(t + 2.5);

      // --- Layer 3: Rolling Explosive Fume Rumble & Shatter Body ---
      const noiseBuffer = this._createNoiseBuffer(3.2);
      if (noiseBuffer) {
        const noiseSource = this.ctx.createBufferSource();
        noiseSource.buffer = noiseBuffer;

        const noiseFilter = this.ctx.createBiquadFilter();
        noiseFilter.type = 'lowpass';
        noiseFilter.frequency.setValueAtTime(1200, t);
        noiseFilter.frequency.linearRampToValueAtTime(340, t + 0.4);
        noiseFilter.frequency.exponentialRampToValueAtTime(35, t + 3.0);
        noiseFilter.Q.setValueAtTime(3.5, t);

        const noiseGain = this.ctx.createGain();
        noiseGain.gain.setValueAtTime(1.0, t);
        noiseGain.gain.exponentialRampToValueAtTime(0.7, t + 0.25);
        noiseGain.gain.exponentialRampToValueAtTime(0.3, t + 1.2);
        noiseGain.gain.exponentialRampToValueAtTime(0.001, t + 3.0);

        noiseSource.connect(noiseFilter);
        noiseFilter.connect(noiseGain);
        noiseGain.connect(master);

        noiseSource.start(t);
        noiseSource.stop(t + 3.2);
      }

      // --- Layer 4: High Sizzle Crackling Sparks ---
      const sizzleOsc = this.ctx.createOscillator();
      const sizzleGain = this.ctx.createGain();
      sizzleOsc.type = 'square';
      sizzleOsc.frequency.setValueAtTime(3200, t);
      sizzleOsc.frequency.exponentialRampToValueAtTime(180, t + 0.4);
      sizzleGain.gain.setValueAtTime(0.35, t);
      sizzleGain.gain.exponentialRampToValueAtTime(0.001, t + 0.45);
      sizzleOsc.connect(sizzleGain);
      sizzleGain.connect(master);
      sizzleOsc.start(t);
      sizzleOsc.stop(t + 0.45);
    } catch (e) {
      console.warn('Bomb audio error', e);
    }
  }

  // 3. Bomb Sparkle & Detonation Burst FX
  playBombSparkle(scale = 1.0) {
    if (this.muted) return;
    this.resume();
    if (!this.ctx) return;

    try {
      const t = this.ctx.currentTime;
      const master = this.ctx.createGain();
      master.gain.setValueAtTime(0.6 * scale, t);
      master.connect(this.ctx.destination);

      // Sparkle high sizzle
      const osc1 = this.ctx.createOscillator();
      const oscGain1 = this.ctx.createGain();
      osc1.type = 'square';
      osc1.frequency.setValueAtTime(2400, t);
      osc1.frequency.exponentialRampToValueAtTime(300, t + 0.35);

      oscGain1.gain.setValueAtTime(0.4, t);
      oscGain1.gain.exponentialRampToValueAtTime(0.001, t + 0.35);

      osc1.connect(oscGain1);
      oscGain1.connect(master);
      osc1.start(t);
      osc1.stop(t + 0.35);

      // Sparkle blast body
      const sub = this.ctx.createOscillator();
      const subG = this.ctx.createGain();
      sub.type = 'sine';
      sub.frequency.setValueAtTime(110, t);
      sub.frequency.exponentialRampToValueAtTime(40, t + 0.5);

      subG.gain.setValueAtTime(0.5, t);
      subG.gain.exponentialRampToValueAtTime(0.001, t + 0.6);

      sub.connect(subG);
      subG.connect(master);
      sub.start(t);
      sub.stop(t + 0.6);
    } catch (e) {}
  }

  // 3. Electrical Zap / Sparks FX
  playElectricZap() {
    if (this.muted) return;
    this.resume();
    if (!this.ctx) return;

    try {
      const t = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = 'sawtooth';
      const startFreq = 800 + Math.random() * 900;
      osc.frequency.setValueAtTime(startFreq, t);
      osc.frequency.exponentialRampToValueAtTime(120, t + 0.09);

      gain.gain.setValueAtTime(0.25, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.1);

      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(t);
      osc.stop(t + 0.1);
    } catch (e) {}
  }

  // 4. Sci-Fi UI Click Blip
  playUiClick() {
    if (this.muted) return;
    this.resume();
    if (!this.ctx) return;

    try {
      const t = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(880, t);
      osc.frequency.exponentialRampToValueAtTime(440, t + 0.06);

      gain.gain.setValueAtTime(0.2, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.06);

      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(t);
      osc.stop(t + 0.07);
    } catch (e) {}
  }

  // 5. Sci-Fi UI Hover Chime
  playUiHover() {
    if (this.muted) return;
    this.resume();
    if (!this.ctx) return;

    try {
      const t = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = 'triangle';
      osc.frequency.setValueAtTime(520, t);
      osc.frequency.linearRampToValueAtTime(780, t + 0.04);

      gain.gain.setValueAtTime(0.08, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.05);

      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(t);
      osc.stop(t + 0.05);
    } catch (e) {}
  }
}

export const soundFx = new SoundEffectsEngine();
