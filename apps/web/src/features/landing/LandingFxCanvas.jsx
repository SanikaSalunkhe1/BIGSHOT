import React, { useEffect, useRef } from 'react';
import { soundFx } from '../../lib/soundFx';

/**
 * High-performance 2D Canvas rendering for Bigshot - The Cyber Roulette:
 * - Interactive Cyber Bomb Core with glowing green fissures & shattered web vortex
 * - Explosive Cyber Bomb Blast with flying 3D-shattered obsidian fragments, shockwaves & laser discharge
 * - Soft volumetric atmospheric Fire Fumes & glowing ember particle system
 * - Atmospheric sky flashes and ambient energy
 */
export default function LandingFxCanvas({ triggerStrikeRef, onStrikeComplete, isIntroActive = false }) {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let animationFrameId;

    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    const handleResize = () => {
      if (!canvas) return;
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };
    window.addEventListener('resize', handleResize);

    // Particle & FX State Collections
    const particles = [];
    const fireFumes = [];
    let shards = [];
    let lightningBolts = [];
    let shockwaves = [];
    let flashOpacity = 0;
    let bombBlastActive = false;
    let bombBlastStartTime = 0;
    let blastCenter = { x: width * 0.5, y: height * 0.45 };
    let lastAmbientFlashTime = Date.now();

    // 1. Generate Light Ambient Fire Fumes in the Background
    const FUME_COUNT = 24;
    for (let i = 0; i < FUME_COUNT; i++) {
      fireFumes.push({
        x: Math.random() * width,
        y: Math.random() * height,
        radius: Math.random() * 80 + 50,
        vx: (Math.random() - 0.5) * 0.35,
        vy: -0.3 - Math.random() * 0.45,
        alpha: Math.random() * 0.08 + 0.03,
        maxAlpha: Math.random() * 0.12 + 0.05,
        colorTone: Math.random() > 0.4 ? 'green' : (Math.random() > 0.5 ? 'amber' : 'darkEmerald'),
        swaySpeed: 0.008 + Math.random() * 0.012,
        swayPhase: Math.random() * Math.PI * 2,
        swayAmp: Math.random() * 1.2 + 0.6,
        growth: 0.03 + Math.random() * 0.05
      });
    }

    // 2. Generate Floating Burning Embers & Cyber Sparkles
    for (let i = 0; i < 65; i++) {
      particles.push({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * 0.5,
        vy: -0.35 - Math.random() * 0.7,
        size: Math.random() * 2.2 + 0.8,
        color: Math.random() > 0.4 ? '#78C26C' : (Math.random() > 0.4 ? '#D49020' : '#52C22E'),
        alpha: Math.random() * 0.6 + 0.2,
        sparkleSpeed: 0.02 + Math.random() * 0.03,
        sparklePhase: Math.random() * Math.PI * 2,
        isEmber: true
      });
    }

    // Helper to generate branching fractal lightning/laser cracks
    const createLightningBolt = (startX, startY, endX, endY, intensity = 1.0, isMain = true) => {
      const segments = [];
      const steps = Math.floor(14 + Math.random() * 10);
      let currX = startX;
      let currY = startY;

      for (let i = 0; i <= steps; i++) {
        const progress = i / steps;
        const targetX = startX + (endX - startX) * progress;
        const targetY = startY + (endY - startY) * progress;
        
        const displacement = (Math.random() - 0.5) * 50 * (1 - Math.abs(progress - 0.5) * 0.7);
        const nextX = i === steps ? endX : targetX + displacement;
        const nextY = i === steps ? endY : targetY + (Math.random() - 0.5) * 14;

        segments.push({ x1: currX, y1: currY, x2: nextX, y2: nextY });

        if (isMain && Math.random() < 0.22 && i > 2 && i < steps - 2) {
          const forkAngle = (Math.random() - 0.5) * Math.PI * 0.7;
          const forkLen = 25 + Math.random() * 45;
          const forkEndX = nextX + Math.sin(forkAngle) * forkLen;
          const forkEndY = nextY + Math.cos(forkAngle) * forkLen;
          createLightningBolt(nextX, nextY, forkEndX, forkEndY, intensity * 0.5, false);
        }

        currX = nextX;
        currY = nextY;
      }

      lightningBolts.push({
        segments,
        life: 1.0,
        decay: 0.055 + Math.random() * 0.03,
        width: (isMain ? 3.0 : 1.4) * intensity,
        color: isMain ? '#FFFFFF' : (Math.random() > 0.5 ? '#78C26C' : '#52C22E'),
        glowColor: '#52C22E'
      });
    };

    // 3. Trigger Cyber Bomb Blast
    const triggerBombBlast = (customX, customY, sound = true) => {
      const originX = customX !== undefined ? customX : width * 0.5;
      const originY = customY !== undefined ? customY : height * 0.42;
      blastCenter = { x: originX, y: originY };
      bombBlastActive = true;
      bombBlastStartTime = performance.now();
      flashOpacity = 0.75;

      // Play rich layered bomb blast audio effect
      if (sound) {
        soundFx.playCyberBombDetonation(1.0);
        soundFx.playThunderStrike(0.7);
      }

      // Generate 3D Obsidian / Cyber Rock Shards exploding outward
      const shardCount = 50;
      shards = [];
      for (let i = 0; i < shardCount; i++) {
        const angle = Math.random() * Math.PI * 2;
        const speed = 3.5 + Math.random() * 15;
        const zSpeed = -8 + Math.random() * 20;
        const size = 10 + Math.random() * 24;
        
        const vertCount = Math.floor(4 + Math.random() * 3);
        const poly = [];
        for (let v = 0; v < vertCount; v++) {
          const vAngle = (v / vertCount) * Math.PI * 2 + (Math.random() - 0.5) * 0.5;
          const vDist = (size * 0.5) * (0.6 + Math.random() * 0.8);
          poly.push({ x: Math.cos(vAngle) * vDist, y: Math.sin(vAngle) * vDist });
        }

        shards.push({
          x: originX + Math.cos(angle) * (12 + Math.random() * 20),
          y: originY + Math.sin(angle) * (12 + Math.random() * 20),
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - (1 + Math.random() * 2.5),
          vz: zSpeed,
          poly,
          size,
          rot: Math.random() * Math.PI * 2,
          vRot: (Math.random() - 0.5) * 0.22,
          alpha: 0.95,
          decay: 0.009 + Math.random() * 0.012,
          hasVein: Math.random() > 0.35,
          glowColor: Math.random() > 0.3 ? '#52C22E' : '#78C26C'
        });
      }

      // Expanding Shockwaves
      shockwaves.push(
        { x: originX, y: originY, radius: 10, maxRadius: Math.max(width, height) * 0.7, speed: 24, alpha: 0.85, color: '#52C22E', width: 3.5 },
        { x: originX, y: originY, radius: 5, maxRadius: Math.max(width, height) * 0.5, speed: 18, alpha: 0.75, color: '#78C26C', width: 2.5 },
        { x: originX, y: originY, radius: 2, maxRadius: Math.max(width, height) * 0.3, speed: 14, alpha: 0.65, color: '#D49020', width: 2.0 }
      );

      // High velocity sparks & embers
      for (let i = 0; i < 90; i++) {
        const angle = Math.random() * Math.PI * 2;
        const speed = 2.5 + Math.random() * 12;
        particles.push({
          x: originX,
          y: originY,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - (1.5 + Math.random() * 3.5),
          gravity: 0.12,
          size: Math.random() * 3.2 + 1.0,
          color: Math.random() > 0.4 ? '#52C22E' : (Math.random() > 0.3 ? '#78C26C' : '#D49020'),
          alpha: 0.9,
          decay: 0.014 + Math.random() * 0.02,
          isSpark: true
        });
      }

      // Dense Explosive Fire Fumes burst
      for (let i = 0; i < 28; i++) {
        const angle = Math.random() * Math.PI * 2;
        const dist = Math.random() * 40;
        fireFumes.push({
          x: originX + Math.cos(angle) * dist,
          y: originY + Math.sin(angle) * dist,
          radius: 20 + Math.random() * 30,
          vx: Math.cos(angle) * (1.5 + Math.random() * 3.5),
          vy: Math.sin(angle) * (1.5 + Math.random() * 3.5) - 1.5,
          alpha: 0.4 + Math.random() * 0.3,
          maxAlpha: 0.7,
          colorTone: Math.random() > 0.5 ? 'green' : 'amber',
          swaySpeed: 0.02,
          swayPhase: Math.random() * Math.PI * 2,
          swayAmp: 2.0,
          growth: 1.2 + Math.random() * 1.5,
          isBurstFume: true,
          decay: 0.012 + Math.random() * 0.015
        });
      }

      // Radial laser fracture cracks shooting into web lines
      const webRayCount = 12;
      for (let w = 0; w < webRayCount; w++) {
        const rayAngle = (w / webRayCount) * Math.PI * 2 + (Math.random() - 0.5) * 0.3;
        const rayDist = 200 + Math.random() * (Math.max(width, height) * 0.5);
        const endX = originX + Math.cos(rayAngle) * rayDist;
        const endY = originY + Math.sin(rayAngle) * rayDist;
        createLightningBolt(originX, originY, endX, endY, 1.3, true);
      }

      if (onStrikeComplete) {
        onStrikeComplete();
      }
    };

    if (triggerStrikeRef) {
      triggerStrikeRef.current = triggerBombBlast;
    }

    // Canvas click triggers an instant bomb blast / zap at cursor
    const handleCanvasClick = (e) => {
      const rect = canvas.getBoundingClientRect();
      const clickX = e.clientX - rect.left;
      const clickY = e.clientY - rect.top;
      triggerBombBlast(clickX, clickY, true);
    };
    canvas.addEventListener('click', handleCanvasClick);

    // ==========================================
    // Render Loop
    // ==========================================
    let lastTime = performance.now();
    const render = (time) => {
      const dt = Math.min((time - lastTime) / 1000, 0.1);
      lastTime = time;

      ctx.clearRect(0, 0, width, height);

      // --- 1. Ambient Background Flashes ---
      const now = Date.now();
      if (now - lastAmbientFlashTime > 8000 + Math.random() * 7000) {
        lastAmbientFlashTime = now;
        flashOpacity = 0.2 + Math.random() * 0.2;
        soundFx.playThunderStrike(0.25);
        const startX = Math.random() * width;
        const endX = startX + (Math.random() - 0.5) * 220;
        createLightningBolt(startX, 0, endX, height * 0.45, 0.6, false);
      }

      // --- 2. Render Sky Flash / Shock Glow ---
      if (flashOpacity > 0.004) {
        ctx.save();
        const flashGrad = ctx.createRadialGradient(
          blastCenter.x, blastCenter.y, 20,
          blastCenter.x, blastCenter.y, Math.max(width, height) * 0.9
        );
        flashGrad.addColorStop(0, `rgba(255, 255, 255, ${flashOpacity * 0.9})`);
        flashGrad.addColorStop(0.2, `rgba(117, 255, 66, ${flashOpacity * 0.85})`);
        flashGrad.addColorStop(0.6, `rgba(141, 223, 122, ${flashOpacity * 0.35})`);
        flashGrad.addColorStop(1, 'rgba(7, 11, 9, 0)');
        ctx.fillStyle = flashGrad;
        ctx.fillRect(0, 0, width, height);
        ctx.restore();

        flashOpacity *= 0.87;
      }

      // --- 3. Render Radial Web Fractured Glass Tunnel (Matching Image Context) ---
      const centerX = width * 0.5;
      const centerY = height * 0.42;

      ctx.save();
      ctx.strokeStyle = 'rgba(141, 223, 122, 0.07)';
      ctx.lineWidth = 1;
      const radialRays = 16;
      for (let r = 0; r < radialRays; r++) {
        const ang = (r / radialRays) * Math.PI * 2;
        ctx.beginPath();
        ctx.moveTo(centerX + Math.cos(ang) * 40, centerY + Math.sin(ang) * 40);
        ctx.lineTo(centerX + Math.cos(ang) * Math.max(width, height), centerY + Math.sin(ang) * Math.max(width, height));
        ctx.stroke();
      }

      // Concentric fractured web rings
      for (let ring = 1; ring <= 5; ring++) {
        const ringRad = ring * (Math.min(width, height) * 0.14);
        ctx.beginPath();
        ctx.arc(centerX, centerY, ringRad, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.restore();

      // --- 4. Render Soft Ambient Fire Fumes & Smoke Puffs ---
      for (let i = fireFumes.length - 1; i >= 0; i--) {
        const fume = fireFumes[i];
        fume.x += fume.vx + Math.sin(time * fume.swaySpeed + fume.swayPhase) * fume.swayAmp * 0.3;
        fume.y += fume.vy;
        fume.radius += fume.growth;

        if (fume.isBurstFume) {
          fume.alpha -= fume.decay;
          if (fume.alpha <= 0) {
            fireFumes.splice(i, 1);
            continue;
          }
        } else {
          // Recycle ambient fumes wrapping around
          if (fume.y < -fume.radius * 2) {
            fume.y = height + fume.radius;
            fume.x = Math.random() * width;
            fume.radius = Math.random() * 80 + 50;
          }
          if (fume.x < -fume.radius) fume.x = width + fume.radius;
          if (fume.x > width + fume.radius) fume.x = -fume.radius;
        }

        ctx.save();
        const fumeGrad = ctx.createRadialGradient(
          fume.x, fume.y, fume.radius * 0.1,
          fume.x, fume.y, fume.radius
        );

        if (fume.colorTone === 'green') {
          fumeGrad.addColorStop(0, `rgba(117, 255, 66, ${fume.alpha})`);
          fumeGrad.addColorStop(0.5, `rgba(60, 150, 70, ${fume.alpha * 0.5})`);
          fumeGrad.addColorStop(1, 'rgba(10, 20, 14, 0)');
        } else if (fume.colorTone === 'amber') {
          fumeGrad.addColorStop(0, `rgba(255, 176, 32, ${fume.alpha})`);
          fumeGrad.addColorStop(0.5, `rgba(180, 100, 20, ${fume.alpha * 0.4})`);
          fumeGrad.addColorStop(1, 'rgba(15, 12, 8, 0)');
        } else {
          fumeGrad.addColorStop(0, `rgba(30, 80, 45, ${fume.alpha * 1.2})`);
          fumeGrad.addColorStop(0.6, `rgba(15, 45, 25, ${fume.alpha * 0.5})`);
          fumeGrad.addColorStop(1, 'rgba(7, 15, 10, 0)');
        }

        ctx.fillStyle = fumeGrad;
        ctx.beginPath();
        ctx.arc(fume.x, fume.y, fume.radius, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      // --- 5. Render Flying 3D-Shattered Obsidian Shards ---
      for (let i = shards.length - 1; i >= 0; i--) {
        const s = shards[i];
        s.x += s.vx;
        s.y += s.vy;
        s.vy += 0.12; // mild gravity
        s.rot += s.vRot;
        s.alpha -= s.decay;

        if (s.alpha <= 0 || s.y > height + 100) {
          shards.splice(i, 1);
          continue;
        }

        ctx.save();
        ctx.translate(s.x, s.y);
        ctx.rotate(s.rot);
        ctx.globalAlpha = Math.max(0, s.alpha);

        // Draw cracked rock polygon
        ctx.beginPath();
        if (s.poly.length > 0) {
          ctx.moveTo(s.poly[0].x, s.poly[0].y);
          for (let p = 1; p < s.poly.length; p++) {
            ctx.lineTo(s.poly[p].x, s.poly[p].y);
          }
          ctx.closePath();
        }

        // Obsidian stone gradient
        const rockGrad = ctx.createLinearGradient(-s.size * 0.5, -s.size * 0.5, s.size * 0.5, s.size * 0.5);
        rockGrad.addColorStop(0, '#2D3A30');
        rockGrad.addColorStop(0.5, '#151F18');
        rockGrad.addColorStop(1, '#080E0A');
        ctx.fillStyle = rockGrad;
        ctx.shadowColor = s.glowColor;
        ctx.shadowBlur = s.hasVein ? 14 : 4;
        ctx.fill();

        ctx.strokeStyle = s.hasVein ? s.glowColor : '#3D5A42';
        ctx.lineWidth = s.hasVein ? 1.8 : 0.8;
        ctx.stroke();

        // Glowing fissure vein across the shard
        if (s.hasVein) {
          ctx.beginPath();
          ctx.moveTo(-s.size * 0.3, 0);
          ctx.lineTo(s.size * 0.3, s.size * 0.1);
          ctx.strokeStyle = '#75FF42';
          ctx.lineWidth = 2;
          ctx.shadowColor = '#75FF42';
          ctx.shadowBlur = 8;
          ctx.stroke();
        }

        ctx.restore();
      }

      // --- 6. Render Expanding Blast Shockwaves ---
      for (let i = shockwaves.length - 1; i >= 0; i--) {
        const sw = shockwaves[i];
        sw.radius += sw.speed;
        sw.alpha *= 0.93;

        if (sw.alpha < 0.01 || sw.radius >= sw.maxRadius) {
          shockwaves.splice(i, 1);
          continue;
        }

        ctx.save();
        ctx.beginPath();
        ctx.arc(sw.x, sw.y, sw.radius, 0, Math.PI * 2);
        ctx.strokeStyle = sw.color;
        ctx.globalAlpha = sw.alpha;
        ctx.lineWidth = sw.width;
        ctx.shadowColor = sw.color;
        ctx.shadowBlur = 18;
        ctx.stroke();
        ctx.restore();
      }

      // --- 7. Render Lightning Bolts & Energy Laser Cracks ---
      for (let i = lightningBolts.length - 1; i >= 0; i--) {
        const bolt = lightningBolts[i];
        bolt.life -= bolt.decay;

        if (bolt.life <= 0) {
          lightningBolts.splice(i, 1);
          continue;
        }

        ctx.save();
        ctx.lineWidth = bolt.width * bolt.life;
        ctx.strokeStyle = bolt.color;
        ctx.shadowColor = bolt.glowColor;
        ctx.shadowBlur = 20 * bolt.life;
        ctx.lineCap = 'round';
        ctx.lineJoin = 'miter';

        ctx.beginPath();
        for (const seg of bolt.segments) {
          ctx.moveTo(seg.x1, seg.y1);
          ctx.lineTo(seg.x2, seg.y2);
        }
        ctx.stroke();

        // Core bright highlight
        ctx.lineWidth = Math.max(1, (bolt.width * 0.4) * bolt.life);
        ctx.strokeStyle = '#FFFFFF';
        ctx.shadowBlur = 8;
        ctx.stroke();
        ctx.restore();
      }

      // --- 8. Render Glowing Embers & High-Velocity Sparks ---
      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];

        if (p.isSpark) {
          p.x += p.vx;
          p.y += p.vy;
          p.vy += p.gravity;
          p.alpha -= p.decay;

          if (p.alpha <= 0 || p.y > height + 20) {
            particles.splice(i, 1);
            continue;
          }

          ctx.save();
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size * p.alpha, 0, Math.PI * 2);
          ctx.fillStyle = p.color;
          ctx.globalAlpha = Math.max(0, p.alpha);
          ctx.shadowColor = p.color;
          ctx.shadowBlur = 10;
          ctx.fill();
          ctx.restore();
        } else if (p.isEmber) {
          p.x += p.vx;
          p.y += p.vy;
          p.sparklePhase += p.sparkleSpeed;

          if (p.y < -10) {
            p.y = height + 10;
            p.x = Math.random() * width;
          }
          if (p.x < -10) p.x = width + 10;
          if (p.x > width + 10) p.x = -10;

          const currentAlpha = p.alpha * (0.6 + 0.4 * Math.sin(p.sparklePhase));

          ctx.save();
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
          ctx.fillStyle = p.color;
          ctx.globalAlpha = Math.max(0, Math.min(1, currentAlpha));
          ctx.shadowColor = p.color;
          ctx.shadowBlur = 6;
          ctx.fill();
          ctx.restore();
        }
      }

      animationFrameId = requestAnimationFrame(render);
    };

    animationFrameId = requestAnimationFrame(render);

    return () => {
      window.removeEventListener('resize', handleResize);
      canvas.removeEventListener('click', handleCanvasClick);
      cancelAnimationFrame(animationFrameId);
    };
  }, [triggerStrikeRef, onStrikeComplete]);

  return (
    <canvas
      ref={canvasRef}
      className="fixed inset-0 pointer-events-auto z-[2] cursor-crosshair"
      style={{ mixBlendMode: 'screen' }}
      title="Click anywhere to trigger a cyber bomb blast"
    />
  );
}
