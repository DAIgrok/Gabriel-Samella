import React, { useEffect, useRef } from 'react';
import { useWeather } from '../../hooks/useWeatherState';
import './weather-effects.css';

export type MeltButtonTone = 'gold' | 'rose' | 'chrome' | 'obsidian';
export type MeltVariant = 'button' | 'card';

interface MeltButtonWrapperProps {
  children: React.ReactNode;
  tone?: MeltButtonTone;
  variant?: MeltVariant;
  className?: string;
  disabled?: boolean;
}

interface DropNode {
  /** Normalized x position along the strip (0.08..0.92). */
  xNorm: number;
  /** Phase: 'swell' grows at rim -> 'stretch' necks downward -> 'fall' accelerates under gravity -> 'wait'. */
  phase: 'wait' | 'swell' | 'stretch' | 'fall';
  timer: number;
  waitDur: number;
  radius: number;
  maxRadius: number;
  y: number;
  vy: number;
  trailAlpha: number;
  trailBottom: number;
}

interface TonePalette {
  body: string;
  edge: string;
  specular: string;
  trail: string;
}

const TONE_PALETTES: Record<MeltButtonTone, TonePalette> = {
  gold: {
    body: '#c89b4b',
    edge: '#f4d998',
    specular: '#fffbeb',
    trail: 'rgba(255, 244, 210, 0.52)',
  },
  rose: {
    body: '#c8206c',
    edge: '#fb7185',
    specular: '#fff0f6',
    trail: 'rgba(255, 224, 240, 0.52)',
  },
  chrome: {
    body: '#8b7bb8',
    edge: '#e2e8f0',
    specular: '#ffffff',
    trail: 'rgba(240, 249, 255, 0.54)',
  },
  obsidian: {
    body: '#9c7840',
    edge: '#f3d082',
    specular: '#fef9c3',
    trail: 'rgba(254, 243, 199, 0.50)',
  },
};

function makeDrop(seedOffset: number): DropNode {
  const xNorm = 0.1 + Math.random() * 0.8;
  return {
    xNorm,
    phase: 'wait',
    timer: 0,
    waitDur: seedOffset + Math.random() * 3.4,
    radius: 2.2,
    maxRadius: 4.1 + Math.random() * 2.5,
    y: 10,
    vy: 0,
    trailAlpha: 0,
    trailBottom: 10,
  };
}

/**
 * Wraps primary buttons and featured cards with a realistic sunlit liquid-melting
 * bottom edge exclusively when the active weather is "clear".
 *
 * - Hitbox and text NEVER warp, shift, or lose clickability (`pointer-events: none`).
 * - Bottom skirt uses the real SVG metaball + specular directional lighting shader
 *   (`#nm-weather-liquid`) while a crisp second pass draws translucent highlights
 *   and glistening gravity trails.
 * - Drops form at organic random points, stretch under surface tension, detach,
 *   accelerate via gravity, and pause automatically when offscreen or tab hidden.
 */
export const MeltButtonWrapper: React.FC<MeltButtonWrapperProps> = ({
  children,
  tone = 'gold',
  variant = 'button',
  className = '',
  disabled = false,
}) => {
  const { weather, isDay, prefersReducedMotion } = useWeather();
  const showMelt = weather === 'clear' && isDay && !disabled;

  const hostRef = useRef<HTMLDivElement | null>(null);
  const gooCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const glintCanvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    if (!showMelt) return;
    const host = hostRef.current;
    const gooCanvas = gooCanvasRef.current;
    const glintCanvas = glintCanvasRef.current;
    if (!host || !gooCanvas || !glintCanvas) return;

    const gooCtx = gooCanvas.getContext('2d');
    const glintCtx = glintCanvas.getContext('2d');
    if (!gooCtx || !glintCtx) return;

    const palette = TONE_PALETTES[tone];
    const dropCount = variant === 'card' ? 6 : 4;
    const drops: DropNode[] = Array.from({ length: dropCount }, (_, i) =>
      makeDrop(i * 0.85)
    );

    let width = 260;
    let height = 58;
    let isVisible = true;
    let isHidden = document.visibilityState === 'hidden';
    let rafId = 0;
    let lastNow = performance.now();
    let time = Math.random() * 10;

    const resize = () => {
      const rect = host.getBoundingClientRect();
      width = Math.max(80, Math.round(rect.width * 0.96));
      height = 58;
      // Keep DPR low on this decorative strip (1.25 max) — metaball blur softens it anyway!
      const dpr = Math.min(window.devicePixelRatio || 1, 1.25);
      for (const c of [gooCanvas, glintCanvas]) {
        c.width = Math.round(width * dpr);
        c.height = Math.round(height * dpr);
      }
      gooCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
      glintCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();

    const drawStatic = () => {
      gooCtx.clearRect(0, 0, width, height);
      glintCtx.clearRect(0, 0, width, height);

      // Gentle static meniscus ribbon for reduced-motion mode
      gooCtx.fillStyle = palette.body;
      gooCtx.beginPath();
      gooCtx.moveTo(4, 0);
      gooCtx.lineTo(width - 4, 0);
      gooCtx.lineTo(width - 6, 12);
      for (let i = 0; i <= 6; i++) {
        const x = (1 - i / 6) * (width - 12) + 6;
        const y = 12 + Math.sin(i * 1.4) * 3.5;
        gooCtx.lineTo(x, y);
      }
      gooCtx.closePath();
      gooCtx.fill();

      glintCtx.strokeStyle = palette.trail;
      glintCtx.lineWidth = 1.4;
      glintCtx.beginPath();
      glintCtx.moveTo(width * 0.14, 11);
      glintCtx.quadraticCurveTo(width * 0.5, 14, width * 0.86, 11);
      glintCtx.stroke();
    };

    if (prefersReducedMotion) {
      drawStatic();
      const roStatic = new ResizeObserver(() => {
        resize();
        drawStatic();
      });
      roStatic.observe(host);
      return () => roStatic.disconnect();
    }

    const stepAndRender = (now: number) => {
      if (isHidden || !isVisible) {
        rafId = 0;
        return;
      }

      rafId = window.requestAnimationFrame(stepAndRender);

      const elapsed = now - lastNow;
      // Gentle adaptive FPS (~30-34 FPS on mobile) keeps Android super cool & silky
      const targetMs = window.innerWidth < 768 ? 30 : 22;
      if (elapsed < targetMs) return;
      const dt = Math.min(0.05, Math.max(0.004, elapsed * 0.001));
      lastNow = now;
      time += dt;

      gooCtx.clearRect(0, 0, width, height);
      glintCtx.clearRect(0, 0, width, height);

      // 1) Organic breathing viscous liquid skirt clinging to bottom edge
      const skirtGrad = gooCtx.createLinearGradient(0, 0, 0, 18);
      skirtGrad.addColorStop(0, palette.body);
      skirtGrad.addColorStop(1, palette.edge);
      gooCtx.fillStyle = skirtGrad;
      gooCtx.beginPath();
      gooCtx.moveTo(4, 0);
      gooCtx.lineTo(width - 4, 0);
      gooCtx.lineTo(width - 6, 11);
      const segs = 10;
      for (let i = segs; i >= 0; i--) {
        const f = i / segs;
        const x = 6 + f * (width - 12);
        const swell =
          Math.sin(f * Math.PI * 3.1 + time * 0.85) * 2.4 +
          Math.sin(f * Math.PI * 6.2 - time * 0.55) * 1.1;
        gooCtx.lineTo(x, 12.2 + swell);
      }
      gooCtx.closePath();
      gooCtx.fill();

      // 2) Update & draw each organic drop (swell -> surface-tension stretch -> gravity fall)
      const rimY = 11.5;
      for (let i = 0; i < drops.length; i++) {
        const d = drops[i];
        const x = d.xNorm * width;

        if (d.phase === 'wait') {
          d.timer += dt;
          if (d.timer >= d.waitDur) {
            d.phase = 'swell';
            d.timer = 0;
            d.radius = 2.0;
            d.maxRadius = (variant === 'card' ? 4.4 : 3.9) + Math.random() * 2.4;
            d.y = rimY;
            d.vy = 0;
          }
        } else if (d.phase === 'swell') {
          d.timer += dt;
          const k = Math.min(1, d.timer / 1.45);
          d.radius = 2.0 + (d.maxRadius - 2.0) * (1 - Math.pow(1 - k, 2.2));
          d.y = rimY + k * 4.2;
          if (k >= 1) {
            d.phase = 'stretch';
            d.timer = 0;
          }
        } else if (d.phase === 'stretch') {
          d.timer += dt;
          const k = Math.min(1, d.timer / 0.92);
          // Elongate slowly as liquid weight overcomes surface tension
          d.y = rimY + 4.2 + Math.pow(k, 2.1) * 10.5;
          d.trailBottom = d.y - d.radius * 0.5;
          d.trailAlpha = 0.55 + k * 0.35;
          if (k >= 1) {
            d.phase = 'fall';
            d.vy = 26;
          }
        } else {
          // Gravity acceleration!
          d.vy += 175 * dt;
          d.y += d.vy * dt;
          d.trailAlpha = Math.max(0, d.trailAlpha - dt * 1.45);
          if (d.y > height + 10) {
            drops[i] = makeDrop(1.1 + Math.random() * 2.6);
            continue;
          }
        }

        // Fade out gently near bottom of strip
        const fade =
          d.phase === 'fall'
            ? Math.max(0, 1 - Math.max(0, d.y - (height - 16)) / 18)
            : 1;

        if (d.phase !== 'wait' && fade > 0.02) {
          gooCtx.globalAlpha = fade;

          // Surface-tension neck connecting swelling/stretching drop to skirt
          if (d.phase === 'swell' || d.phase === 'stretch') {
            const neckW = d.phase === 'stretch'
              ? Math.max(1.2, d.radius * (1 - Math.min(1, d.timer / 0.92) * 0.72))
              : d.radius * 0.9;
            gooCtx.fillStyle = palette.body;
            gooCtx.beginPath();
            gooCtx.moveTo(x - neckW * 1.45, rimY - 2);
            gooCtx.quadraticCurveTo(x - neckW * 0.45, (rimY + d.y) * 0.5, x - d.radius * 0.65, d.y);
            gooCtx.lineTo(x + d.radius * 0.65, d.y);
            gooCtx.quadraticCurveTo(x + neckW * 0.45, (rimY + d.y) * 0.5, x + neckW * 1.45, rimY - 2);
            gooCtx.closePath();
            gooCtx.fill();
          }

          // Heavy liquid droplet body (elongates subtly when falling fast)
          const stretchY = d.phase === 'fall' ? Math.min(1.65, 1 + d.vy * 0.004) : d.phase === 'stretch' ? 1.24 : 1.0;
          gooCtx.fillStyle = palette.edge;
          gooCtx.beginPath();
          gooCtx.ellipse(x, d.y, d.radius * (2 - Math.min(1.35, stretchY)), d.radius * stretchY, 0, 0, Math.PI * 2);
          gooCtx.fill();
          gooCtx.globalAlpha = 1;

          // Crisp wet glistening trail left behind falling drop (outside metaball blur)
          if (d.trailAlpha > 0.03) {
            const trailGrad = glintCtx.createLinearGradient(x, rimY, x, d.trailBottom);
            trailGrad.addColorStop(0, palette.trail);
            trailGrad.addColorStop(1, 'rgba(255,255,255,0)');
            glintCtx.globalAlpha = d.trailAlpha;
            glintCtx.strokeStyle = trailGrad;
            glintCtx.lineWidth = 1.4;
            glintCtx.lineCap = 'round';
            glintCtx.beginPath();
            glintCtx.moveTo(x, rimY - 1);
            glintCtx.lineTo(x, d.trailBottom);
            glintCtx.stroke();
            glintCtx.globalAlpha = 1;
          }

          // Specular sunlight highlight inside each drop simulating refraction
          const glintR = Math.max(1.2, d.radius * 0.36);
          glintCtx.globalAlpha = fade * 0.92;
          glintCtx.fillStyle = palette.specular;
          glintCtx.beginPath();
          glintCtx.ellipse(
            x - d.radius * 0.3,
            d.y - d.radius * 0.28,
            glintR,
            glintR * 1.4,
            -0.35,
            0,
            Math.PI * 2
          );
          glintCtx.fill();
          glintCtx.globalAlpha = 1;
        }
      }

      // Crisp specular meniscus shimmer along the bottom rim
      const rimGrad = glintCtx.createLinearGradient(width * 0.08, 0, width * 0.92, 0);
      rimGrad.addColorStop(0, 'rgba(255,255,255,0)');
      rimGrad.addColorStop(0.24, palette.trail);
      rimGrad.addColorStop(0.52, 'rgba(255,255,255,0.14)');
      rimGrad.addColorStop(0.78, palette.trail);
      rimGrad.addColorStop(1, 'rgba(255,255,255,0)');
      glintCtx.strokeStyle = rimGrad;
      glintCtx.lineWidth = 1.3;
      glintCtx.beginPath();
      glintCtx.moveTo(width * 0.08, 12);
      glintCtx.quadraticCurveTo(width * 0.5, 14.5 + Math.sin(time * 0.9) * 1.6, width * 0.92, 12);
      glintCtx.stroke();
    };

    const ro = new ResizeObserver(resize);
    ro.observe(host);

    const io = new IntersectionObserver(
      (entries) => {
        isVisible = Boolean(entries[0]?.isIntersecting);
        if (isVisible && !isHidden && !rafId) {
          lastNow = performance.now();
          rafId = window.requestAnimationFrame(stepAndRender);
        }
      },
      { threshold: 0.05 }
    );
    io.observe(host);

    const onVisibility = () => {
      isHidden = document.visibilityState === 'hidden';
      if (!isHidden && isVisible && !rafId) {
        lastNow = performance.now();
        rafId = window.requestAnimationFrame(stepAndRender);
      }
    };
    document.addEventListener('visibilitychange', onVisibility);

    rafId = window.requestAnimationFrame(stepAndRender);

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      ro.disconnect();
      io.disconnect();
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, [showMelt, tone, variant, prefersReducedMotion]);

  return (
    <div ref={hostRef} className={`weather-melt-host ${className}`}>
      {children}

      {showMelt && (
        <div aria-hidden="true" className="nm-melt-canvas-wrap">
          <canvas ref={gooCanvasRef} className="nm-melt-goo-canvas" />
          <canvas ref={glintCanvasRef} className="nm-melt-glint-canvas" />
        </div>
      )}
    </div>
  );
};
