import React, { useEffect, useRef } from 'react';
import { useReducedMotion } from 'motion/react';
import { useApp } from '../context/AppContext';

interface CanvasHeart {
  x: number;
  y: number;
  vy: number;
  size: number;
  driftAmp: number;
  driftFreq: number;
  phase: number;
  rotation: number;
  rotSpeed: number;
  life: number;
  maxLife: number;
  color: string;
  highlight: string;
  alphaMax: number;
}

const MAX_HEARTS = 40;
const BURST_THROTTLE_MS = 260;

const HEART_PALETTE = [
  { color: '#e11d74', highlight: '#fda4af' }, // Deep magenta-rose
  { color: '#f472b6', highlight: '#fce7f3' }, // Velvet pink
  { color: '#c084fc', highlight: '#f3e8ff' }, // Soft amethyst
  { color: '#f9a8d4', highlight: '#fff1f2' }, // Blush petal
  { color: '#e8c589', highlight: '#fef3c7' }, // Delicate champagne gold
] as const;

function drawPlumpHeart(
  ctx: CanvasRenderingContext2D,
  size: number,
  color: string,
  highlight: string
) {
  const s = size * 0.5;
  ctx.beginPath();
  // Balanced, smooth romantic bezier heart (much prettier than sharp flat outlines)
  ctx.moveTo(0, s * 0.88);
  ctx.bezierCurveTo(-s * 1.15, s * 0.12, -s * 1.15, -s * 0.92, 0, -s * 0.34);
  ctx.bezierCurveTo(s * 1.15, -s * 0.92, s * 1.15, s * 0.12, 0, s * 0.88);
  ctx.closePath();

  ctx.fillStyle = color;
  ctx.fill();

  // Tiny soft inner sheen on upper-left lobe (no expensive filter/blur)
  ctx.beginPath();
  ctx.ellipse(-s * 0.34, -s * 0.28, s * 0.18, s * 0.11, -0.55, 0, Math.PI * 2);
  ctx.fillStyle = highlight;
  ctx.globalAlpha *= 0.6;
  ctx.fill();
}

export const HeartRain: React.FC = () => {
  const { heartRainTriggerCount } = useApp();
  const prefersReducedMotion = useReducedMotion();
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const heartsRef = useRef<CanvasHeart[]>([]);
  const rafRef = useRef<number | null>(null);
  const lastFrameRef = useRef<number>(0);
  const lastBurstAtRef = useRef<number>(0);
  const lastHandledTriggerRef = useRef<number>(0);

  useEffect(() => {
    const resize = () => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = window.innerWidth;
      const h = window.innerHeight;
      canvas.width = Math.max(1, Math.floor(w * dpr));
      canvas.height = Math.max(1, Math.floor(h * dpr));
      const ctx = canvas.getContext('2d');
      if (ctx) ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener('resize', resize, { passive: true });
    return () => {
      window.removeEventListener('resize', resize);
      if (rafRef.current !== null) {
        window.cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
    };
  }, []);

  const ensureLoop = () => {
    if (rafRef.current !== null) return;
    lastFrameRef.current = performance.now();

    const tick = (now: number) => {
      const canvas = canvasRef.current;
      const ctx = canvas?.getContext('2d');
      if (!canvas || !ctx) {
        rafRef.current = null;
        return;
      }

      const dt = Math.min(0.05, Math.max(0.008, (now - lastFrameRef.current) / 1000));
      lastFrameRef.current = now;

      const w = window.innerWidth;
      const h = window.innerHeight;
      ctx.clearRect(0, 0, w, h);

      const list = heartsRef.current;
      for (let i = list.length - 1; i >= 0; i--) {
        const p = list[i];
        p.life += dt;
        if (p.life >= p.maxLife || p.y < -60) {
          list.splice(i, 1);
          continue;
        }

        const t = p.life / p.maxLife;
        p.y -= p.vy * dt;
        p.rotation += p.rotSpeed * dt;
        const swayX = Math.sin(p.phase + p.life * p.driftFreq) * p.driftAmp;

        // Smooth ease-in-out fade and delicate scale bloom
        const fadeIn = Math.min(1, t / 0.14);
        const fadeOut = t > 0.68 ? Math.max(0, 1 - (t - 0.68) / 0.32) : 1;
        const alpha = p.alphaMax * fadeIn * fadeOut;
        const scale = 0.72 + Math.min(1, t / 0.22) * 0.28;

        ctx.save();
        ctx.translate(p.x + swayX, p.y);
        ctx.rotate(p.rotation);
        ctx.scale(scale, scale);
        ctx.globalAlpha = alpha;
        drawPlumpHeart(ctx, p.size, p.color, p.highlight);
        ctx.restore();
      }

      if (list.length > 0) {
        rafRef.current = window.requestAnimationFrame(tick);
      } else {
        ctx.clearRect(0, 0, w, h);
        rafRef.current = null;
      }
    };

    rafRef.current = window.requestAnimationFrame(tick);
  };

  useEffect(() => {
    if (
      heartRainTriggerCount === 0 ||
      heartRainTriggerCount === lastHandledTriggerRef.current
    ) {
      return;
    }
    lastHandledTriggerRef.current = heartRainTriggerCount;

    const now = performance.now();
    if (now - lastBurstAtRef.current < BURST_THROTTLE_MS) return;
    lastBurstAtRef.current = now;

    const w = typeof window !== 'undefined' ? window.innerWidth : 390;
    const h = typeof window !== 'undefined' ? window.innerHeight : 844;
    const count = prefersReducedMotion ? 5 : 12;

    const pool = heartsRef.current;
    for (let i = 0; i < count; i++) {
      if (pool.length >= MAX_HEARTS) {
        pool.shift();
      }
      const swatch = HEART_PALETTE[Math.floor(Math.random() * HEART_PALETTE.length)];
      pool.push({
        x: w * (0.1 + Math.random() * 0.8),
        y: prefersReducedMotion ? h * (0.35 + Math.random() * 0.35) : h * (0.52 + Math.random() * 0.36),
        vy: prefersReducedMotion ? 8 : 72 + Math.random() * 58,
        size: 14 + Math.random() * 14,
        driftAmp: prefersReducedMotion ? 0 : 12 + Math.random() * 20,
        driftFreq: 1.6 + Math.random() * 1.6,
        phase: Math.random() * Math.PI * 2,
        rotation: (Math.random() - 0.5) * 0.45,
        rotSpeed: prefersReducedMotion ? 0 : (Math.random() - 0.5) * 0.55,
        life: 0,
        maxLife: prefersReducedMotion ? 1.2 : 1.7 + Math.random() * 1.1,
        color: swatch.color,
        highlight: swatch.highlight,
        alphaMax: 0.78 + Math.random() * 0.18,
      });
    }

    ensureLoop();
  }, [heartRainTriggerCount, prefersReducedMotion]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="fixed inset-0 w-full h-full pointer-events-none z-[100]"
    />
  );
};
