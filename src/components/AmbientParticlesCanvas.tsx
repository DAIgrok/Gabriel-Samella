import React, { useEffect, useRef } from 'react';
import { useApp } from '../context/AppContext';
import { useWeather } from '../hooks/useWeatherState';

interface Particle {
  x: number;
  y: number;
  z: number; // depth 0.3..1.0
  vx: number;
  vy: number;
  size: number;
  angle: number;
  spin: number;
  alpha: number;
  color: string;
  phase: number;
  life?: number;
  maxLife?: number;
}

export const AmbientParticlesCanvas: React.FC = () => {
  const { activeSeasonalMeta } = useApp();
  const { weather } = useWeather();
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const mode = activeSeasonalMeta.particleMode;
  // Weather canvas owns particles during rain, storm, and snow so we never duplicate particles on Android
  const yieldedToWeather = weather === 'rain' || weather === 'storm' || weather === 'snow';

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    if (yieldedToWeather) {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      return;
    }

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let width = window.innerWidth;
    let height = window.innerHeight;
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();

    const isMobile = width < 768;
    const baseCount =
      mode === 'snow'
        ? isMobile
          ? 24
          : 56
        : mode === 'fireworks'
        ? isMobile
          ? 20
          : 44
        : mode === 'petals'
        ? isMobile
          ? 16
          : 32
        : mode === 'leaves'
        ? isMobile
          ? 14
          : 28
        : mode === 'sunbeams'
        ? isMobile
          ? 16
          : 32
        : mode === 'ember-mist'
        ? isMobile
          ? 18
          : 38
        : mode === 'confetti'
        ? isMobile
          ? 22
          : 46
        : isMobile
        ? 12
        : 22;

    const count = prefersReduced ? Math.max(6, Math.round(baseCount * 0.25)) : baseCount;

    const palettes: Record<typeof mode, string[]> = {
      snow: ['#ffffff', '#e0f2fe', '#fce7f3'],
      fireworks: ['#e8c589', '#fbbf24', '#f472b6', '#c084fc', '#fde68a'],
      'ember-mist': ['#fb923c', '#f97316', '#c084fc', '#fde047'],
      petals: ['#fb7185', '#f43f5e', '#f472b6', '#fda4af'],
      leaves: ['#fb923c', '#f59e0b', '#e11d48', '#d97706'],
      sunbeams: ['#e8c589', '#fde68a', '#f472b6', '#fbbf24'],
      confetti: ['#fbbf24', '#f472b6', '#c084fc', '#38bdf8', '#fde68a'],
      fireflies: ['#f472b6', '#c084fc', '#e879f9'],
    };

    const spawnFireworkSpark = (originX: number, originY: number, z: number): Particle => {
      const palette = palettes.fireworks;
      const color = palette[Math.floor(Math.random() * palette.length)];
      const theta = Math.random() * Math.PI * 2;
      const speed = (0.7 + Math.random() * 1.9) * z;
      return {
        x: originX,
        y: originY,
        z,
        vx: Math.cos(theta) * speed,
        vy: Math.sin(theta) * speed - 0.35,
        size: (1.6 + Math.random() * 2.4) * z,
        angle: theta,
        spin: 0.02,
        alpha: 0.9,
        color,
        phase: Math.random() * Math.PI * 2,
        life: 0,
        maxLife: 75 + Math.floor(Math.random() * 55),
      };
    };

    const createParticle = (initial = false): Particle => {
      const z = 0.35 + Math.random() * 0.65;
      const palette = palettes[mode];
      const color = palette[Math.floor(Math.random() * palette.length)];

      if (mode === 'fireworks') {
        const cx = width * (0.15 + Math.random() * 0.7);
        const cy = height * (0.12 + Math.random() * 0.42);
        const p = spawnFireworkSpark(cx, cy, z);
        if (initial) {
          p.life = Math.floor(Math.random() * 50);
        }
        return p;
      }

      if (mode === 'ember-mist' || mode === 'sunbeams') {
        return {
          x: Math.random() * width,
          y: initial ? Math.random() * height : height + 20,
          z,
          vx: (Math.random() - 0.5) * 0.4 * z,
          vy: -(0.3 + Math.random() * (mode === 'sunbeams' ? 0.55 : 0.85)) * z,
          size: (1.5 + Math.random() * 3.0) * z,
          angle: Math.random() * Math.PI * 2,
          spin: (Math.random() - 0.5) * 0.03,
          alpha: 0.3 + Math.random() * 0.5,
          color,
          phase: Math.random() * Math.PI * 2,
        };
      }

      if (mode === 'fireflies') {
        return {
          x: Math.random() * width,
          y: Math.random() * height,
          z,
          vx: (Math.random() - 0.5) * 0.25,
          vy: (Math.random() - 0.5) * 0.22,
          size: (1.2 + Math.random() * 2.2) * z,
          angle: Math.random() * Math.PI * 2,
          spin: 0.015,
          alpha: 0.2 + Math.random() * 0.55,
          color,
          phase: Math.random() * Math.PI * 2,
        };
      }

      return {
        x: Math.random() * width,
        y: initial ? Math.random() * height : -24 - Math.random() * 60,
        z,
        vx: (Math.random() - 0.5) * (mode === 'petals' || mode === 'leaves' ? 0.72 : 0.45) * z,
        vy:
          mode === 'snow'
            ? (0.55 + Math.random() * 1.15) * z
            : mode === 'petals' || mode === 'leaves'
            ? (0.65 + Math.random() * 0.95) * z
            : (0.9 + Math.random() * 1.5) * z,
        size:
          mode === 'snow'
            ? (1.6 + Math.random() * 3.5) * z
            : mode === 'petals' || mode === 'leaves'
            ? (5 + Math.random() * 5.5) * z
            : (2.8 + Math.random() * 3.8) * z,
        angle: Math.random() * Math.PI * 2,
        spin: (Math.random() - 0.5) * 0.04,
        alpha: 0.38 + z * 0.5,
        color,
        phase: Math.random() * Math.PI * 2,
      };
    };

    const particles: Particle[] = Array.from({ length: count }, () => createParticle(true));
    let rafId = 0;
    let time = 0;

    let isHidden = document.visibilityState === 'hidden';
    const onVisibility = () => {
      isHidden = document.visibilityState === 'hidden';
      if (!isHidden && !rafId) {
        rafId = window.requestAnimationFrame(renderFrame);
      }
    };

    const renderFrame = () => {
      if (isHidden) {
        rafId = 0;
        return;
      }
      time += 0.016;
      ctx.clearRect(0, 0, width, height);

      if (mode === 'ember-mist') {
        const mistGrad = ctx.createLinearGradient(0, height * 0.72, 0, height);
        mistGrad.addColorStop(0, 'rgba(88, 28, 135, 0)');
        mistGrad.addColorStop(1, 'rgba(124, 45, 18, 0.16)');
        ctx.fillStyle = mistGrad;
        ctx.fillRect(0, height * 0.72, width, height * 0.28);
      }

      const motionFactor = prefersReduced ? 0.25 : 1;

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];

        if (mode === 'fireworks') {
          p.life = (p.life || 0) + motionFactor;
          p.vy += 0.022 * motionFactor;
          p.vx *= 0.985;
          p.x += p.vx * motionFactor;
          p.y += p.vy * motionFactor;
          const ratio = 1 - Math.min(1, (p.life || 0) / (p.maxLife || 90));
          if (ratio <= 0.03) {
            particles[i] = createParticle(false);
            continue;
          }
          ctx.save();
          ctx.translate(p.x, p.y);
          ctx.globalAlpha = ratio * p.alpha;
          const glow = ctx.createRadialGradient(0, 0, 0, 0, 0, p.size * 3.1);
          glow.addColorStop(0, '#ffffff');
          glow.addColorStop(0.35, p.color);
          glow.addColorStop(1, 'rgba(0,0,0,0)');
          ctx.fillStyle = glow;
          ctx.beginPath();
          ctx.arc(0, 0, p.size * 3.1, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
          continue;
        }

        p.phase += 0.02 * motionFactor;
        p.angle += p.spin * motionFactor;
        p.x += (p.vx + Math.sin(p.phase) * 0.35 * p.z) * motionFactor;
        p.y += p.vy * motionFactor;

        if (mode === 'ember-mist' || mode === 'sunbeams') {
          if (p.y < -20) {
            particles[i] = createParticle(false);
            continue;
          }
        } else if (mode === 'fireflies') {
          if (p.x < -10) p.x = width + 10;
          if (p.x > width + 10) p.x = -10;
          if (p.y < -10) p.y = height + 10;
          if (p.y > height + 10) p.y = -10;
        } else {
          if (p.y > height + 24) {
            particles[i] = createParticle(false);
            continue;
          }
          if (p.x < -20) p.x = width + 20;
          if (p.x > width + 20) p.x = -20;
        }

        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.globalAlpha =
          mode === 'fireflies'
            ? p.alpha * (0.45 + 0.55 * Math.sin(time * 2 + p.phase))
            : p.alpha;

        if (mode === 'snow') {
          const grad = ctx.createRadialGradient(0, 0, 0, 0, 0, p.size * 1.9);
          grad.addColorStop(0, '#ffffff');
          grad.addColorStop(0.55, p.color);
          grad.addColorStop(1, 'rgba(255,255,255,0)');
          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.arc(0, 0, p.size * 1.9, 0, Math.PI * 2);
          ctx.fill();
        } else if (mode === 'petals' || mode === 'leaves') {
          ctx.rotate(p.angle);
          ctx.scale(1, 0.55 + 0.45 * Math.abs(Math.cos(p.phase)));
          ctx.fillStyle = p.color;
          ctx.beginPath();
          ctx.moveTo(0, -p.size);
          ctx.bezierCurveTo(p.size * 0.9, -p.size * 0.4, p.size * 0.85, p.size * 0.7, 0, p.size);
          ctx.bezierCurveTo(-p.size * 0.85, p.size * 0.7, -p.size * 0.9, -p.size * 0.4, 0, -p.size);
          ctx.fill();
        } else if (mode === 'confetti') {
          ctx.rotate(p.angle);
          ctx.fillStyle = p.color;
          ctx.fillRect(-p.size * 0.6, -p.size * 0.35, p.size * 1.2, p.size * 0.7);
        } else {
          // ember-mist, sunbeams & fireflies
          const glow = ctx.createRadialGradient(0, 0, 0, 0, 0, p.size * 2.5);
          glow.addColorStop(0, '#ffffff');
          glow.addColorStop(0.35, p.color);
          glow.addColorStop(1, 'rgba(0,0,0,0)');
          ctx.fillStyle = glow;
          ctx.beginPath();
          ctx.arc(0, 0, p.size * 2.5, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }

      rafId = window.requestAnimationFrame(renderFrame);
    };

    if (!isHidden) {
      rafId = window.requestAnimationFrame(renderFrame);
    }
    window.addEventListener('resize', resize);
    document.addEventListener('visibilitychange', onVisibility);
    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, [mode, yieldedToWeather]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="fixed inset-0 pointer-events-none z-20"
    />
  );
};
