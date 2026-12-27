import React, { useEffect, useRef } from 'react';
import { useWeather } from '../../hooks/useWeatherState';
import './weather-effects.css';

interface DustMote {
  x: number;
  y: number;
  r: number;
  vx: number;
  vy: number;
  phase: number;
  alpha: number;
}

interface RainDrop {
  x: number;
  y: number;
  len: number;
  speed: number;
  width: number;
  alpha: number;
  layer: 0 | 1 | 2;
  /** Avoid double-splashing the same card on consecutive frames */
  lastCardHit: number;
}

interface SplashRipple {
  x: number;
  y: number;
  rx: number;
  maxRx: number;
  alpha: number;
  ring: 1 | 2;
}

interface CardSplash {
  x: number;
  y: number;
  life: number;
  maxLife: number;
  size: number;
}

interface SnowFlake {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  phase: number;
  freq: number;
  swirl: number;
  spriteIdx: 0 | 1 | 2 | 3;
  alpha: number;
  rot: number;
  rotSpeed: number;
}

interface LightningSegment {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  width: number;
  alpha: number;
}

interface CardEdgeRect {
  left: number;
  right: number;
  top: number;
}

const WIND_SLANT = 0.21;

// Pre-bake 4 realistic snowflake/bokeh offscreen sprites ONCE for buttery Android FPS
const SNOW_SPRITES: HTMLCanvasElement[] = [];

function ensureSnowSprites(): HTMLCanvasElement[] {
  if (SNOW_SPRITES.length > 0 || typeof document === 'undefined') return SNOW_SPRITES;

  const make = (size: number, drawFn: (g: CanvasRenderingContext2D, c: number) => void) => {
    const cv = document.createElement('canvas');
    cv.width = size;
    cv.height = size;
    const g = cv.getContext('2d');
    if (g) drawFn(g, size * 0.5);
    return cv;
  };

  // 0: Soft far bokeh orb
  SNOW_SPRITES.push(
    make(28, (g, c) => {
      const grad = g.createRadialGradient(c, c, 0, c, c, c);
      grad.addColorStop(0, 'rgba(240, 249, 255, 0.92)');
      grad.addColorStop(0.42, 'rgba(219, 234, 254, 0.42)');
      grad.addColorStop(1, 'rgba(219, 234, 254, 0)');
      g.fillStyle = grad;
      g.beginPath();
      g.arc(c, c, c, 0, Math.PI * 2);
      g.fill();
    })
  );

  // 1: Crisp 6-point crystalline frost star
  SNOW_SPRITES.push(
    make(36, (g, c) => {
      g.translate(c, c);
      g.strokeStyle = 'rgba(255, 255, 255, 0.96)';
      g.lineCap = 'round';
      for (let i = 0; i < 6; i++) {
        g.save();
        g.rotate((i * Math.PI) / 3);
        g.lineWidth = 1.4;
        g.beginPath();
        g.moveTo(0, 0);
        g.lineTo(0, -13);
        g.stroke();
        g.lineWidth = 1;
        g.beginPath();
        g.moveTo(0, -7);
        g.lineTo(-3.5, -10.5);
        g.moveTo(0, -7);
        g.lineTo(3.5, -10.5);
        g.stroke();
        g.restore();
      }
      const core = g.createRadialGradient(0, 0, 0, 0, 0, 7);
      core.addColorStop(0, 'rgba(255, 255, 255, 0.9)');
      core.addColorStop(1, 'rgba(224, 242, 254, 0)');
      g.fillStyle = core;
      g.beginPath();
      g.arc(0, 0, 7, 0, Math.PI * 2);
      g.fill();
    })
  );

  // 2: Soft feathery mid crystal
  SNOW_SPRITES.push(
    make(32, (g, c) => {
      const grad = g.createRadialGradient(c, c, 1, c, c, c);
      grad.addColorStop(0, 'rgba(255, 255, 255, 0.98)');
      grad.addColorStop(0.28, 'rgba(224, 242, 254, 0.72)');
      grad.addColorStop(0.65, 'rgba(199, 210, 254, 0.24)');
      grad.addColorStop(1, 'rgba(199, 210, 254, 0)');
      g.fillStyle = grad;
      g.beginPath();
      g.arc(c, c, c, 0, Math.PI * 2);
      g.fill();
    })
  );

  // 3: Large dreamy near-lens bokeh disc (delicate low alpha)
  SNOW_SPRITES.push(
    make(44, (g, c) => {
      const grad = g.createRadialGradient(c, c, 2, c, c, c);
      grad.addColorStop(0, 'rgba(255, 255, 255, 0.56)');
      grad.addColorStop(0.55, 'rgba(224, 242, 254, 0.26)');
      grad.addColorStop(0.84, 'rgba(255, 255, 255, 0.14)');
      grad.addColorStop(1, 'rgba(224, 242, 254, 0)');
      g.fillStyle = grad;
      g.beginPath();
      g.arc(c, c, c, 0, Math.PI * 2);
      g.fill();
    })
  );

  return SNOW_SPRITES;
}

// Generate a delicate branching distant lightning bolt behind the cards
function buildLightningBolt(width: number, height: number): LightningSegment[] {
  const segs: LightningSegment[] = [];
  const startX = width * (0.18 + Math.random() * 0.64);
  const startY = -10;
  const maxY = height * (0.48 + Math.random() * 0.2);

  const grow = (x: number, y: number, ang: number, segLen: number, w: number, depth: number, alpha: number) => {
    if (y > maxY || depth > 5 || w < 0.4) return;
    let cx = x;
    let cy = y;
    const steps = depth === 0 ? 11 : 5;
    for (let i = 0; i < steps; i++) {
      const jitter = (Math.random() - 0.5) * 0.72;
      const a = ang + jitter;
      const nx = cx + Math.sin(a) * segLen;
      const ny = cy + Math.cos(a) * segLen;
      segs.push({ x1: cx, y1: cy, x2: nx, y2: ny, width: w, alpha });
      // Occasional fork branch
      if (depth < 3 && Math.random() < (depth === 0 ? 0.34 : 0.22)) {
        const dir = Math.random() > 0.5 ? 1 : -1;
        grow(nx, ny, ang + dir * (0.38 + Math.random() * 0.34), segLen * 0.72, w * 0.55, depth + 1, alpha * 0.62);
      }
      cx = nx;
      cy = ny;
      if (cy > maxY) break;
    }
  };

  grow(startX, startY, (Math.random() - 0.5) * 0.28, height * 0.068, 2.2, 0, 0.92);
  return segs;
}

/** Delicate translucent frost crystal corner SVG for "snow" */
const FrostCornerCrystal: React.FC<{ className: string; idSuffix: string }> = ({
  className,
  idSuffix,
}) => {
  const gradId = `nmFrostGlow-${idSuffix}`;
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 180 180"
      fill="none"
      className={`nm-weather-frost-corner ${className}`}
    >
      <defs>
        <radialGradient id={gradId} cx="0%" cy="0%" r="100%">
          <stop offset="0%" stopColor="rgba(255,255,255,0.42)" />
          <stop offset="46%" stopColor="rgba(219,234,254,0.16)" />
          <stop offset="100%" stopColor="rgba(199,210,254,0)" />
        </radialGradient>
      </defs>
      <path d="M0 0 L156 0 Q64 26 30 62 Q10 100 0 156 Z" fill={`url(#${gradId})`} />
      <g stroke="rgba(240,249,255,0.68)" strokeLinecap="round">
        <path d="M0 0 L122 30" strokeWidth="1.2" />
        <path d="M36 9 L50 2 M58 14 L74 8 M84 21 L98 15 M48 12 L56 27 M76 19 L82 36" strokeWidth="0.9" />
        <path d="M0 0 L94 74" strokeWidth="1.3" />
        <path d="M28 22 L44 17 M48 38 L66 34 M68 54 L84 52 M36 29 L30 45 M56 44 L48 62" strokeWidth="0.85" />
        <path d="M0 0 L32 124" strokeWidth="1.2" />
        <path d="M9 36 L22 44 M15 62 L30 72 M22 88 L36 96 M10 42 L2 56 M18 70 L8 84" strokeWidth="0.9" />
      </g>
      <circle cx="48" cy="38" r="1.6" fill="rgba(255,255,255,0.8)" />
      <circle cx="76" cy="19" r="1.3" fill="rgba(255,255,255,0.72)" />
      <circle cx="22" cy="88" r="1.5" fill="rgba(255,255,255,0.76)" />
    </svg>
  );
};

export const WeatherEffectsOverlay: React.FC = () => {
  const { weather, isDay, isTabHidden, prefersReducedMotion } = useWeather();
  const backCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const frontCanvasRef = useRef<HTMLCanvasElement | null>(null);

  // Clean up lightning CSS var whenever leaving storm mode or unmounting
  useEffect(() => {
    if (weather !== 'storm' || prefersReducedMotion || isTabHidden) {
      document.documentElement.style.setProperty('--nm-lightning-flash', '0');
    }
  }, [weather, prefersReducedMotion, isTabHidden]);

  // ===== BACK LAYER (z-[5] — BEHIND cards): Distant branching lightning bolts in "storm" =====
  useEffect(() => {
    const canvas = backCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    if (weather !== 'storm' || prefersReducedMotion) {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      document.documentElement.style.setProperty('--nm-lightning-flash', '0');
      return;
    }

    let width = window.innerWidth;
    let height = window.innerHeight;
    const dpr = Math.min(window.devicePixelRatio || 1, 1.25);

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();

    let bolt: LightningSegment[] = [];
    let strikeElapsed = -1; // -1 idle; 0..0.95s active asymmetric double-flash
    let nextStrikeMs = 2400 + Math.random() * 2400;
    let rafId = 0;
    let lastNow = performance.now();
    let isHidden = document.visibilityState === 'hidden';

    // Asymmetric double-flash intensity curve: quick flash -> micro-pause -> stronger flash -> slow fade
    const flashCurve = (sec: number): number => {
      if (sec < 0 || sec > 0.95) return 0;
      if (sec < 0.05) return (sec / 0.05) * 0.68;
      if (sec < 0.13) return 0.68 * (1 - (sec - 0.05) / 0.08) + 0.06;
      if (sec < 0.19) return 0.06; // crisp micro-pause
      if (sec < 0.25) return 0.06 + ((sec - 0.19) / 0.06) * 0.94; // stronger main flash
      return Math.max(0, Math.pow(1 - (sec - 0.25) / 0.7, 2.15)); // slow cinematic fade
    };

    const loop = (now: number) => {
      if (isHidden) {
        rafId = 0;
        return;
      }
      rafId = window.requestAnimationFrame(loop);

      const dt = Math.min(0.05, Math.max(0.004, (now - lastNow) * 0.001));
      lastNow = now;

      if (strikeElapsed < 0) {
        nextStrikeMs -= dt * 1000;
        if (nextStrikeMs <= 0) {
          bolt = buildLightningBolt(width, height);
          strikeElapsed = 0;
        } else {
          return;
        }
      }

      strikeElapsed += dt;
      const intensity = flashCurve(strikeElapsed);
      document.documentElement.style.setProperty('--nm-lightning-flash', intensity.toFixed(3));

      ctx.clearRect(0, 0, width, height);
      if (intensity > 0.04) {
        const boltVis = strikeElapsed < 0.36 ? Math.min(1, intensity * 1.15) : intensity * 0.6;
        ctx.lineCap = 'round';

        // Soft lavender atmospheric glow pass
        ctx.beginPath();
        for (let i = 0; i < bolt.length; i++) {
          const s = bolt[i];
          ctx.moveTo(s.x1, s.y1);
          ctx.lineTo(s.x2, s.y2);
        }
        ctx.strokeStyle = `rgba(196, 181, 253, ${(boltVis * 0.36).toFixed(3)})`;
        ctx.lineWidth = 7;
        ctx.stroke();

        // Crisp electric core pass
        for (let i = 0; i < bolt.length; i++) {
          const s = bolt[i];
          ctx.beginPath();
          ctx.moveTo(s.x1, s.y1);
          ctx.lineTo(s.x2, s.y2);
          ctx.strokeStyle = `rgba(248, 250, 255, ${(s.alpha * boltVis * 0.92).toFixed(3)})`;
          ctx.lineWidth = s.width;
          ctx.stroke();
        }
      }

      if (strikeElapsed > 0.95) {
        strikeElapsed = -1;
        ctx.clearRect(0, 0, width, height);
        document.documentElement.style.setProperty('--nm-lightning-flash', '0');
        nextStrikeMs = 6800 + Math.random() * 8800;
      }
    };

    const onVisibility = () => {
      isHidden = document.visibilityState === 'hidden';
      if (isHidden) {
        document.documentElement.style.setProperty('--nm-lightning-flash', '0');
      } else if (!rafId) {
        lastNow = performance.now();
        rafId = window.requestAnimationFrame(loop);
      }
    };

    window.addEventListener('resize', resize);
    document.addEventListener('visibilitychange', onVisibility);
    if (!isHidden) rafId = window.requestAnimationFrame(loop);

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
      document.removeEventListener('visibilitychange', onVisibility);
      ctx.clearRect(0, 0, width, height);
      document.documentElement.style.setProperty('--nm-lightning-flash', '0');
    };
  }, [weather, prefersReducedMotion]);

  // ===== FRONT LAYER (z-[22]): Golden dust / 3-plane rain + card splashes + puddle ripples / bokeh snow =====
  useEffect(() => {
    const canvas = frontCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = window.innerWidth;
    let height = window.innerHeight;
    const dpr = Math.min(window.devicePixelRatio || 1, window.innerWidth < 768 ? 1.5 : 1.75);

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();

    const isMobile = width < 768;
    const isRainLike = weather === 'rain' || weather === 'storm';
    const isSnow = weather === 'snow';
    const isClear = weather === 'clear';

    // Cached visible card top edges for rain splashes (refreshed throttled on scroll/resize only!)
    let cardEdges: CardEdgeRect[] = [];
    let cardCacheTimer: number | null = null;

    const refreshCardEdges = () => {
      if (!isRainLike) {
        cardEdges = [];
        return;
      }
      const nodes = document.querySelectorAll<HTMLElement>(
        '.nm-surface-luxury, .weather-melt-button, .weather-snow-cap'
      );
      const next: CardEdgeRect[] = [];
      for (let i = 0; i < nodes.length && next.length < 14; i++) {
        const r = nodes[i].getBoundingClientRect();
        if (r.width > 90 && r.top > 16 && r.top < height - 110 && r.bottom > 40) {
          next.push({ left: r.left + 8, right: r.right - 8, top: r.top });
        }
      }
      cardEdges = next;
    };

    const scheduleCardRefresh = () => {
      if (cardCacheTimer !== null) return;
      cardCacheTimer = window.setTimeout(() => {
        cardCacheTimer = null;
        refreshCardEdges();
      }, 160);
    };

    if (isRainLike) {
      refreshCardEdges();
      window.setTimeout(refreshCardEdges, 420);
    }

    // 1. CLEAR: Warm volumetric golden dust motes floating through god rays
    const dust: DustMote[] = [];
    if (isClear) {
      const count = prefersReducedMotion ? 10 : isMobile ? 22 : 36;
      for (let i = 0; i < count; i++) {
        dust.push({
          x: Math.random() * width,
          y: Math.random() * height * 0.85,
          r: 0.9 + Math.random() * 2.1,
          vx: -0.18 - Math.random() * 0.25,
          vy: 0.08 + Math.random() * 0.22,
          phase: Math.random() * Math.PI * 2,
          alpha: 0.18 + Math.random() * 0.55,
        });
      }
    }

    // 2. RAIN & STORM: 3-depth-plane translucent motion-blurred drops + card splashes + puddle ripples
    const drops: RainDrop[] = [];
    const ripples: SplashRipple[] = [];
    const cardSplashes: CardSplash[] = [];
    let lastPointerRippleAt = 0;
    let lastPointerX = -1000;
    let lastPointerY = -1000;
    const addPointerRipple = (x: number, y: number) => {
      if (!isRainLike || prefersReducedMotion) return;
      const now = performance.now();
      const distance = Math.hypot(x - lastPointerX, y - lastPointerY);
      if (now - lastPointerRippleAt < 42 || distance < 16) return;
      lastPointerRippleAt = now;
      lastPointerX = x;
      lastPointerY = y;
      ripples.push({ x, y, rx: 1.5, maxRx: 42 + Math.random() * 20, alpha: 0.76, ring: 1 });
      if (ripples.length > (isMobile ? 22 : 36)) ripples.shift();
    };
    const onPointerDown = (event: PointerEvent) => {
      if (event.pointerType === 'touch' || event.button === 0) {
        lastPointerX = -1000;
        lastPointerY = -1000;
        addPointerRipple(event.clientX, event.clientY);
      }
    };
    const onPointerMove = (event: PointerEvent) => {
      if (event.pointerType === 'touch' || event.buttons > 0) {
        addPointerRipple(event.clientX, event.clientY);
      }
    };
    if (isRainLike) {
      const total = prefersReducedMotion
        ? isMobile
          ? 24
          : 38
        : weather === 'storm'
        ? isMobile
          ? 84
          : 136
        : isMobile
        ? 58
        : 98;
      for (let i = 0; i < total; i++) {
        const roll = Math.random();
        const layer: 0 | 1 | 2 = roll < 0.44 ? 0 : roll < 0.8 ? 1 : 2;
        const baseSpeed = weather === 'storm' ? 14.5 : 10.6;
        const speed =
          layer === 0
            ? baseSpeed * (0.58 + Math.random() * 0.16)
            : layer === 1
            ? baseSpeed * (0.9 + Math.random() * 0.22)
            : baseSpeed * (1.35 + Math.random() * 0.28);

        drops.push({
          x: Math.random() * (width + 160) - 80,
          y: Math.random() * height,
          len:
            layer === 0
              ? 18 + Math.random() * 10
              : layer === 1
              ? 28 + Math.random() * 14
              : 42 + Math.random() * 18,
          speed: prefersReducedMotion ? speed * 0.4 : speed,
          width: layer === 0 ? 0.9 : layer === 1 ? 1.35 : 2.1,
          alpha:
            layer === 0
              ? weather === 'storm'
                ? 0.22
                : 0.16
              : layer === 1
              ? weather === 'storm'
                ? 0.36
                : 0.28
              : weather === 'storm'
              ? 0.52
              : 0.42,
          layer,
          lastCardHit: -1,
        });
      }
    }

    // 3. SNOW: Pre-baked bokeh + crystalline star sprites with spiral wind turbulence
    const flakes: SnowFlake[] = [];
    const snowSprites = isSnow ? ensureSnowSprites() : [];
    if (isSnow) {
      const total = prefersReducedMotion
        ? isMobile
          ? 20
          : 34
        : isMobile
        ? 48
        : 82;
      for (let i = 0; i < total; i++) {
        const roll = Math.random();
        const spriteIdx: 0 | 1 | 2 | 3 =
          roll < 0.36 ? 0 : roll < 0.58 ? 1 : roll < 0.86 ? 2 : 3;
        const size =
          spriteIdx === 0
            ? 5 + Math.random() * 5
            : spriteIdx === 1
            ? 8 + Math.random() * 7
            : spriteIdx === 2
            ? 6 + Math.random() * 4
            : 8 + Math.random() * 4;
        const speedBase = spriteIdx === 0 ? 0.45 : spriteIdx === 1 ? 0.78 : spriteIdx === 2 ? 0.95 : 1.35;
        flakes.push({
          x: Math.random() * width,
          y: Math.random() * height,
          vx: (Math.random() - 0.5) * 0.45,
          vy: speedBase * (0.85 + Math.random() * 0.35) * (prefersReducedMotion ? 0.42 : 1),
          size,
          phase: Math.random() * Math.PI * 2,
          freq: 0.7 + Math.random() * 1.15,
          swirl: 0.55 + Math.random() * 0.95,
          spriteIdx,
          alpha: spriteIdx === 3 ? 0.28 + Math.random() * 0.2 : 0.42 + Math.random() * 0.48,
          rot: Math.random() * Math.PI * 2,
          rotSpeed: (Math.random() - 0.5) * 0.025,
        });
      }
    }

    const targetFrameMs = isMobile ? 1000 / 34 : 1000 / 45;
    let rafId = 0;
    let lastDraw = 0;
    let isHidden = document.visibilityState === 'hidden';
    let lightningFlash = 0;

    const drawClearDust = (dtScale: number) => {
      for (let i = 0; i < dust.length; i++) {
        const m = dust[i];
        m.phase += 0.022 * dtScale;
        m.x += (m.vx + Math.sin(m.phase * 0.7) * 0.14) * dtScale;
        m.y += (m.vy + Math.cos(m.phase * 0.5) * 0.1) * dtScale;

        if (m.x < -10) m.x = width + 8;
        if (m.y > height * 0.92) {
          m.y = -6;
          m.x = Math.random() * width;
        }
        const tw = prefersReducedMotion ? 0.55 : 0.35 + 0.65 * Math.sin(m.phase * 1.3);
        const rad = m.r * 2.5;
        const gr = ctx.createRadialGradient(m.x, m.y, 0, m.x, m.y, rad);
        gr.addColorStop(0, `rgba(255, 248, 220, ${(m.alpha * tw).toFixed(3)})`);
        gr.addColorStop(0.45, `rgba(232, 197, 137, ${(m.alpha * tw * 0.45).toFixed(3)})`);
        gr.addColorStop(1, 'rgba(232, 197, 137, 0)');
        ctx.fillStyle = gr;
        ctx.beginPath();
        ctx.arc(m.x, m.y, rad, 0, Math.PI * 2);
        ctx.fill();
      }
    };

    const drawRainAndSplashes = (dtScale: number) => {
      const puddleSurfaceY = height - 92;
      const windDx = weather === 'storm' ? WIND_SLANT * 1.42 : WIND_SLANT;
      const flashBoost = lightningFlash * 0.48;

      ctx.lineCap = 'round';
      for (let i = 0; i < drops.length; i++) {
        const d = drops[i];
        const prevY = d.y;
        d.y += d.speed * dtScale;
        d.x += d.speed * windDx * dtScale;

        // Motion-blur gradient tail (fades smoothly from transparent tail -> glowing bead tip)
        const tailX = d.x - d.len * windDx;
        const tailY = d.y - d.len;
        const alpha = Math.min(0.88, d.alpha + flashBoost * (d.layer === 2 ? 0.65 : 0.4));
        const grad = ctx.createLinearGradient(tailX, tailY, d.x, d.y);
        grad.addColorStop(0, 'rgba(200, 218, 255, 0)');
        grad.addColorStop(
          0.68,
          d.layer === 2
            ? `rgba(244, 220, 255, ${(alpha * 0.72).toFixed(3)})`
            : `rgba(216, 228, 255, ${(alpha * 0.56).toFixed(3)})`
        );
        grad.addColorStop(1, `rgba(255, 248, 255, ${alpha.toFixed(3)})`);
        ctx.strokeStyle = grad;
        ctx.lineWidth = d.width;
        ctx.beginPath();
        ctx.moveTo(tailX, tailY);
        ctx.lineTo(d.x, d.y);
        ctx.stroke();

        // Check subtle splash on top edge of visible cards (only mid/near layers)
        if (!prefersReducedMotion && d.layer >= 1 && cardSplashes.length < (isMobile ? 12 : 20)) {
          for (let ci = 0; ci < cardEdges.length; ci++) {
            const ce = cardEdges[ci];
            if (
              d.lastCardHit !== ci &&
              prevY <= ce.top &&
              d.y >= ce.top &&
              d.x >= ce.left &&
              d.x <= ce.right
            ) {
              d.lastCardHit = ci;
              if (Math.random() < 0.34) {
                cardSplashes.push({
                  x: d.x,
                  y: ce.top + 1,
                  life: 0,
                  maxLife: 18 + Math.random() * 10,
                  size: 4 + Math.random() * 4,
                });
              }
              break;
            }
          }
        }

        // Hit the Mirror Puddle zone at bottom -> concentric dual ripples!
        if (d.y > puddleSurfaceY + d.layer * 24) {
          if (
            !prefersReducedMotion &&
            ripples.length < (isMobile ? 18 : 30) &&
            Math.random() < (d.layer === 2 ? 0.68 : d.layer === 1 ? 0.32 : 0.14)
          ) {
            const ry = puddleSurfaceY + 8 + Math.random() * 68;
            const maxRx = 16 + d.layer * 10 + Math.random() * 10;
            ripples.push({
              x: Math.max(10, Math.min(width - 10, d.x)),
              y: ry,
              rx: 2,
              maxRx,
              alpha: 0.58 + flashBoost * 0.35,
              ring: 1,
            });
            if (d.layer === 2) {
              ripples.push({
                x: Math.max(10, Math.min(width - 10, d.x)),
                y: ry,
                rx: 0.4,
                maxRx: maxRx * 0.62,
                alpha: 0.38,
                ring: 2,
              });
            }
          }
          d.y = -24 - Math.random() * 150;
          d.x = Math.random() * (width + 180) - 90;
          d.lastCardHit = -1;
        }
      }

      // Draw soft card-top crown splashes & tiny bouncing mist droplets
      for (let i = cardSplashes.length - 1; i >= 0; i--) {
        const sp = cardSplashes[i];
        sp.life += dtScale;
        const p = sp.life / sp.maxLife;
        if (p >= 1) {
          cardSplashes.splice(i, 1);
          continue;
        }
        const a = (1 - p) * (0.58 + flashBoost * 0.35);
        const spread = sp.size * (0.5 + p * 1.9);
        const lift = sp.size * Math.sin(p * Math.PI) * 1.35;

        // Wet glint ellipse hugging top edge of card
        ctx.strokeStyle = `rgba(240, 249, 255, ${(a * 0.72).toFixed(3)})`;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.ellipse(sp.x, sp.y, spread * 1.15, 2.2 * (1 - p * 0.4), 0, 0, Math.PI * 2);
        ctx.stroke();

        // Two tiny translucent arc droplets popping up
        ctx.fillStyle = `rgba(244, 240, 255, ${a.toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(sp.x - spread * 0.65, sp.y - lift * 0.85, 1.05 * (1 - p * 0.5), 0, Math.PI * 2);
        ctx.arc(sp.x + spread * 0.62, sp.y - lift, 0.95 * (1 - p * 0.5), 0, Math.PI * 2);
        ctx.fill();
      }

      // Draw concentric Mirror Puddle ripples with crisp specular bright arcs
      for (let i = ripples.length - 1; i >= 0; i--) {
        const r = ripples[i];
        r.rx += (r.ring === 1 ? 0.58 : 0.42) * dtScale;
        r.alpha -= 0.017 * dtScale;
        if (r.alpha <= 0.02 || r.rx >= r.maxRx) {
          ripples.splice(i, 1);
          continue;
        }
        const ry = r.rx * 0.27;
        const boosted = Math.min(0.95, r.alpha + flashBoost * 0.32);

        // Soft purple-pink full wave ring
        ctx.strokeStyle = `rgba(232, 212, 255, ${(boosted * 0.62).toFixed(3)})`;
        ctx.lineWidth = r.ring === 1 ? 1.15 : 0.85;
        ctx.beginPath();
        ctx.ellipse(r.x, r.y, r.rx, ry, 0, 0, Math.PI * 2);
        ctx.stroke();

        // Crisp specular highlight arc on the sunlit/front rim of the ripple
        ctx.strokeStyle = `rgba(255, 250, 255, ${(boosted * 0.9).toFixed(3)})`;
        ctx.lineWidth = 1.05;
        ctx.beginPath();
        ctx.ellipse(r.x, r.y, r.rx, ry, 0, Math.PI * 0.14, Math.PI * 0.86);
        ctx.stroke();
      }
    };

    const drawBokehSnow = (dtScale: number) => {
      for (let i = 0; i < flakes.length; i++) {
        const f = flakes[i];
        f.phase += 0.02 * f.freq * dtScale;
        // Organic turbulent spiral wind drift (no straight falling dots!)
        const windGust =
          Math.sin(f.phase) * f.swirl * 0.62 +
          Math.cos(f.phase * 0.43 + i * 0.37) * 0.34;
        f.x += (f.vx + windGust) * dtScale;
        f.y += (f.vy + Math.sin(f.phase * 1.4) * 0.12) * dtScale;
        f.rot += f.rotSpeed * dtScale;

        if (f.y > height + f.size) {
          f.y = -f.size;
          f.x = Math.random() * width;
        }
        if (f.x < -f.size) f.x = width + f.size * 0.6;
        if (f.x > width + f.size) f.x = -f.size * 0.6;

        const sp = snowSprites[f.spriteIdx];
        if (!sp) continue;
        ctx.globalAlpha = f.alpha;
        if (f.spriteIdx === 1) {
          ctx.save();
          ctx.translate(f.x, f.y);
          ctx.rotate(f.rot);
          ctx.drawImage(sp, -f.size * 0.5, -f.size * 0.5, f.size, f.size);
          ctx.restore();
        } else {
          ctx.drawImage(sp, f.x - f.size * 0.5, f.y - f.size * 0.5, f.size, f.size);
        }
      }
      ctx.globalAlpha = 1;
    };

    const loop = (now: number) => {
      if (isHidden) {
        rafId = 0;
        return;
      }
      rafId = window.requestAnimationFrame(loop);

      const elapsed = now - lastDraw;
      if (lastDraw !== 0 && elapsed < targetFrameMs) return;
      const dtScale = lastDraw === 0 ? 1 : Math.min(2.2, elapsed / 16.67);
      lastDraw = now;

      if (weather === 'storm') {
        lightningFlash = parseFloat(
          document.documentElement.style.getPropertyValue('--nm-lightning-flash') || '0'
        ) || 0;
      } else {
        lightningFlash = 0;
      }

      ctx.clearRect(0, 0, width, height);

      if (isClear) {
        drawClearDust(dtScale);
      } else if (isRainLike) {
        drawRainAndSplashes(dtScale);
      } else if (isSnow) {
        drawBokehSnow(dtScale);
      }
    };

    const onVisibility = () => {
      isHidden = document.visibilityState === 'hidden';
      if (!isHidden && !rafId) {
        lastDraw = performance.now();
        rafId = window.requestAnimationFrame(loop);
      }
    };

    const onResize = () => {
      resize();
      if (isRainLike) scheduleCardRefresh();
    };

    window.addEventListener('resize', onResize);
    window.addEventListener('scroll', scheduleCardRefresh, { passive: true });
    window.addEventListener('pointerdown', onPointerDown, { passive: true });
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    document.addEventListener('visibilitychange', onVisibility);

    if (!isHidden) {
      rafId = window.requestAnimationFrame(loop);
    }

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      if (cardCacheTimer !== null) window.clearTimeout(cardCacheTimer);
      window.removeEventListener('resize', onResize);
      window.removeEventListener('scroll', scheduleCardRefresh);
      window.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointermove', onPointerMove);
      document.removeEventListener('visibilitychange', onVisibility);
      ctx.clearRect(0, 0, width, height);
    };
  }, [weather, prefersReducedMotion]);

  const animatePuddleFilter =
    (weather === 'rain' || weather === 'storm') && !prefersReducedMotion && !isTabHidden;

  return (
    <>
      {/* Shared hidden SVG shaders/filters */}
      <svg
        aria-hidden="true"
        focusable="false"
        width="0"
        height="0"
        className="fixed w-0 h-0 pointer-events-none overflow-hidden"
        style={{ position: 'fixed', width: 0, height: 0, pointerEvents: 'none' }}
      >
        <defs>
          {/* Real metaball liquid shader: blur -> alpha crunch -> directional golden/white specular lighting! */}
          <filter id="nm-weather-liquid" x="-15%" y="-15%" width="130%" height="175%" colorInterpolationFilters="sRGB">
            <feGaussianBlur in="SourceGraphic" stdDeviation="3.2" result="blur" />
            <feColorMatrix
              in="blur"
              mode="matrix"
              values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 19 -8"
              result="goo"
            />
            <feGaussianBlur in="goo" stdDeviation="1.4" result="gooHeight" />
            <feSpecularLighting
              in="gooHeight"
              surfaceScale="4.2"
              specularConstant="1.15"
              specularExponent="22"
              lightingColor="#fff6d6"
              result="spec"
            >
              <feDistantLight azimuth="235" elevation="54" />
            </feSpecularLighting>
            <feComposite in="spec" in2="goo" operator="in" result="specClipped" />
            <feComposite in="specClipped" in2="goo" operator="over" />
          </filter>

          {/* Animated water ripple displacement for Mirror Puddle ("Poça Espelho") */}
          <filter id="nm-puddle-ripple" x="-6%" y="-10%" width="112%" height="125%">
            <feTurbulence
              type="fractalNoise"
              baseFrequency={weather === 'storm' ? '0.017 0.088' : '0.013 0.068'}
              numOctaves={2}
              seed={5}
              result="noise"
            >
              {animatePuddleFilter && (
                <animate
                  attributeName="baseFrequency"
                  dur={weather === 'storm' ? '4.8s' : '7.4s'}
                  values={
                    weather === 'storm'
                      ? '0.015 0.08;0.025 0.115;0.015 0.08'
                      : '0.012 0.06;0.019 0.086;0.012 0.06'
                  }
                  repeatCount="indefinite"
                />
              )}
            </feTurbulence>
            <feDisplacementMap
              in="SourceGraphic"
              in2="noise"
              scale={weather === 'storm' ? 11 : 7}
              xChannelSelector="R"
              yChannelSelector="G"
            />
          </filter>
        </defs>
      </svg>

      {/* BACK LAYER (z-[5] — BEHIND cards): Distant branching lightning bolt in "storm" */}
      <canvas
        ref={backCanvasRef}
        aria-hidden="true"
        className="fixed inset-0 pointer-events-none z-[5]"
      />

      {/* Day/night atmosphere: a restrained sapphire moonlit veil after sunset */}
      {!isDay && <div aria-hidden="true" className="nm-weather-night-wash" />}

      {/* Ambient mood tint (rain, storm, snow) */}
      <div aria-hidden="true" className="nm-weather-ambient-tint" />

      {/* CLEAR: Volumetric diagonal god rays + solar flare */}
      {weather === 'clear' && (
        <div aria-hidden="true" className="nm-weather-clear-stage">
          <div className="nm-weather-flare" />
          <div className="nm-weather-godrays" />
        </div>
      )}

      {/* STORM: Synchronized asymmetric double-flash ambient wash */}
      {weather === 'storm' && !prefersReducedMotion && (
        <div aria-hidden="true" className="nm-weather-lightning-wash" />
      )}

      {/* RAIN / STORM: Realistic Mirror Puddle ("Poça Espelho") */}
      {(weather === 'rain' || weather === 'storm') && (
        <div aria-hidden="true" className="nm-weather-puddle">
          <div className="nm-weather-puddle-reflection" />
          <div className="nm-weather-puddle-reflection-alt" />
          <div className="nm-weather-puddle-shimmer" />
          <div className="nm-weather-puddle-horizon" />
        </div>
      )}

      {/* FRONT LAYER (z-[22]): Golden dust / 3-plane motion-blurred rain + splashes + ripples / bokeh snow */}
      <canvas
        ref={frontCanvasRef}
        aria-hidden="true"
        className="fixed inset-0 pointer-events-none z-[22]"
      />

      {/* SNOW: Translucent delicate ice frost crystals framing the 4 extreme corners */}
      {weather === 'snow' && (
        <div aria-hidden="true" className="nm-weather-frost-stage">
          <FrostCornerCrystal className="nm-weather-frost-tl" idSuffix="tl" />
          <FrostCornerCrystal className="nm-weather-frost-tr" idSuffix="tr" />
          <FrostCornerCrystal className="nm-weather-frost-bl" idSuffix="bl" />
          <FrostCornerCrystal className="nm-weather-frost-br" idSuffix="br" />
        </div>
      )}
    </>
  );
};
