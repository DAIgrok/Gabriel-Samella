import React, { useEffect, useRef } from 'react';
import { useReducedMotion } from 'motion/react';

// Strictly real buttons only — never random cards, links, or background clicks
const BUTTON_SELECTOR = 'button, [role="button"]';

const SPOTLIGHT_RADIUS = 96; // Medium-short focused range (px)
const CELL_SIZE = 18; // Spacing so each micro ASCII heart reads cleanly
const GLYPH_RAMP = ' .:-=+*#%@';
const MAX_ACTIVE_BURSTS = 3;

type BurstMode = 'explode' | 'ragdoll' | 'shatter';
const BURST_MODES: BurstMode[] = ['explode', 'ragdoll', 'shatter'];
type CornerRadii = [number, number, number, number]; // TL, TR, BR, BL

interface ButtonMetrics {
  left: number;
  top: number;
  width: number;
  height: number;
  borderT: number;
  borderR: number;
  borderB: number;
  borderL: number;
  innerW: number;
  innerH: number;
  innerRadii: CornerRadii;
}

interface HeartStampSet {
  small: [HTMLCanvasElement, HTMLCanvasElement, HTMLCanvasElement];
  micro: [HTMLCanvasElement, HTMLCanvasElement, HTMLCanvasElement];
}

interface BurstParticle {
  kind: 'heart' | 'shard';
  x: number; // Local coords inside button inner box (padding box)
  y: number;
  vx: number;
  vy: number;
  angle: number;
  spin: number;
  scale: number;
  baseSize: number;
  tierIdx: 0 | 1 | 2;
  useSmall: boolean;
  delay: number;
  life: number;
  pts?: [number, number][];
  fill?: string;
  stroke?: string;
}

interface LocalBurst {
  mode: BurstMode;
  originX: number; // Local coords inside button inner box
  originY: number;
  startTime: number;
  duration: number;
  particles: BurstParticle[];
}

interface UnmountedBurst extends LocalBurst {
  snapLeft: number; // Viewport coords of inner box (used ONLY if button unmounts on click)
  snapTop: number;
  snapW: number;
  snapH: number;
  snapRadii: CornerRadii;
}

interface ButtonFxLayer {
  el: HTMLElement;
  host: HTMLSpanElement;
  canvas: HTMLCanvasElement;
  ctx: CanvasRenderingContext2D;
  mutatedPosition: boolean;
  width: number;
  height: number;
  dpr: number;
  innerRadii: CornerRadii;
  lastMetrics: ButtonMetrics;
  // Spotlight state anchored in LOCAL button coordinates (never drifts during scroll!)
  localX: number;
  localY: number;
  intensity: number;
  isHovered: boolean;
  isPressed: boolean;
  holdUntil: number;
  scrollFade: boolean;
  bursts: LocalBurst[];
}

function heartImplicit(x: number, y: number): number {
  const a = x * x + y * y - 1;
  return a * a * a - x * x * y * y * y;
}

function hash2d(x: number, y: number): number {
  const n = Math.sin(x * 127.1 + y * 311.7) * 43758.5453123;
  return n - Math.floor(n);
}

/**
 * Pre-renders tiny ASCII-character heart stamps (matching AsciiLoveHeart's
 * implicit heart curve and glyph ramp) for crisp 60fps rendering on Android.
 */
function buildAsciiHeartStamp(
  logicalW: number,
  logicalH: number,
  tier: 'core' | 'mid' | 'edge'
): HTMLCanvasElement {
  const scale = 3;
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(logicalW * scale);
  canvas.height = Math.round(logicalH * scale);
  const ctx = canvas.getContext('2d');
  if (!ctx) return canvas;

  ctx.scale(scale, scale);

  const cellW = logicalW < 13 ? 1.55 : 1.9;
  const cellH = logicalW < 13 ? 1.75 : 2.15;
  const cols = Math.floor(logicalW / cellW);
  const rows = Math.floor(logicalH / cellH);
  const cx = logicalW * 0.5;
  const cy = logicalH * 0.46;
  const rx = logicalW * 0.44;
  const ry = logicalH * 0.44;

  ctx.font = `700 ${(cellH * 1.18).toFixed(2)}px "JetBrains Mono", ui-monospace, monospace`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  for (let r = 0; r < rows; r++) {
    const py = (r + 0.5) * cellH;
    const ny = (cy - py) / Math.max(0.1, ry);
    for (let c = 0; c < cols; c++) {
      const px = (c + 0.5) * cellW;
      const nx = (px - cx) / Math.max(0.1, rx);
      const val = heartImplicit(nx, ny);
      if (val > 0) continue;

      const depth = Math.min(1, Math.pow(-val, 0.36) * 1.18);
      const rim = val > -0.22 ? 0.25 : 0;
      const lum = Math.min(1, depth * 0.78 + rim + 0.16);
      const idx = Math.min(
        GLYPH_RAMP.length - 1,
        Math.max(2, Math.floor(lum * (GLYPH_RAMP.length - 1)))
      );
      const ch = GLYPH_RAMP[idx];

      if (tier === 'core') {
        ctx.fillStyle =
          ny > 0.22 && lum > 0.65
            ? 'rgba(255, 250, 253, 0.99)'
            : lum > 0.68
            ? 'rgba(255, 224, 240, 0.96)'
            : 'rgba(249, 168, 212, 0.9)';
      } else if (tier === 'mid') {
        ctx.fillStyle =
          lum > 0.68
            ? 'rgba(253, 164, 175, 0.94)'
            : lum > 0.45
            ? 'rgba(244, 114, 182, 0.88)'
            : 'rgba(219, 39, 119, 0.82)';
      } else {
        ctx.fillStyle =
          lum > 0.6
            ? 'rgba(233, 213, 255, 0.88)'
            : 'rgba(192, 132, 252, 0.78)';
      }

      ctx.fillText(ch, px, py);
    }
  }

  return canvas;
}

function createHeartStamps(): HeartStampSet {
  return {
    small: [
      buildAsciiHeartStamp(14.5, 13, 'core'),
      buildAsciiHeartStamp(14.5, 13, 'mid'),
      buildAsciiHeartStamp(14.5, 13, 'edge'),
    ],
    micro: [
      buildAsciiHeartStamp(11.2, 10, 'core'),
      buildAsciiHeartStamp(11.2, 10, 'mid'),
      buildAsciiHeartStamp(11.2, 10, 'edge'),
    ],
  };
}

function parseSingleRadius(raw: string, w: number, h: number): number {
  const token = raw.trim().split(/\s+/)[0] || '0';
  const num = parseFloat(token);
  if (!Number.isFinite(num) || num <= 0) return 0;
  if (token.endsWith('%')) {
    return (num / 100) * Math.min(w, h);
  }
  return num;
}

function normalizeCornerRadii(radii: CornerRadii, w: number, h: number): CornerRadii {
  const [tl, tr, br, bl] = radii.map((r) => Math.max(0, r)) as CornerRadii;
  if (w <= 0 || h <= 0) return [0, 0, 0, 0];
  const f = Math.min(
    1,
    tl + tr > 0 ? w / (tl + tr) : 1,
    bl + br > 0 ? w / (bl + br) : 1,
    tl + bl > 0 ? h / (tl + bl) : 1,
    tr + br > 0 ? h / (tr + br) : 1
  );
  return [tl * f, tr * f, br * f, bl * f];
}

function measureButtonMetrics(el: HTMLElement): ButtonMetrics | null {
  const rect = el.getBoundingClientRect();
  if (rect.width < 12 || rect.height < 12) return null;

  const cs = window.getComputedStyle(el);
  const borderT = Math.max(0, parseFloat(cs.borderTopWidth || '0') || 0);
  const borderR = Math.max(0, parseFloat(cs.borderRightWidth || '0') || 0);
  const borderB = Math.max(0, parseFloat(cs.borderBottomWidth || '0') || 0);
  const borderL = Math.max(0, parseFloat(cs.borderLeftWidth || '0') || 0);

  const innerW = Math.max(1, el.clientWidth || rect.width - borderL - borderR);
  const innerH = Math.max(1, el.clientHeight || rect.height - borderT - borderB);

  const outerRadii = normalizeCornerRadii(
    [
      parseSingleRadius(cs.borderTopLeftRadius || '16', rect.width, rect.height),
      parseSingleRadius(cs.borderTopRightRadius || '16', rect.width, rect.height),
      parseSingleRadius(cs.borderBottomRightRadius || '16', rect.width, rect.height),
      parseSingleRadius(cs.borderBottomLeftRadius || '16', rect.width, rect.height),
    ],
    rect.width,
    rect.height
  );

  const innerRadii = normalizeCornerRadii(
    [
      Math.max(0, outerRadii[0] - Math.max(borderT, borderL)),
      Math.max(0, outerRadii[1] - Math.max(borderT, borderR)),
      Math.max(0, outerRadii[2] - Math.max(borderB, borderR)),
      Math.max(0, outerRadii[3] - Math.max(borderB, borderL)),
    ],
    innerW,
    innerH
  );

  return {
    left: rect.left,
    top: rect.top,
    width: rect.width,
    height: rect.height,
    borderT,
    borderR,
    borderB,
    borderL,
    innerW,
    innerH,
    innerRadii,
  };
}

function traceRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  radii: CornerRadii
) {
  const [tl, tr, br, bl] = radii;
  ctx.beginPath();
  if (typeof ctx.roundRect === 'function') {
    ctx.roundRect(x, y, w, h, [tl, tr, br, bl]);
  } else {
    ctx.moveTo(x + tl, y);
    ctx.lineTo(x + w - tr, y);
    ctx.arcTo(x + w, y, x + w, y + tr, tr);
    ctx.lineTo(x + w, y + h - br);
    ctx.arcTo(x + w, y + h, x + w - br, y + h, br);
    ctx.lineTo(x + bl, y + h);
    ctx.arcTo(x, y + h, x, y + h - bl, bl);
    ctx.lineTo(x, y + tl);
    ctx.arcTo(x, y, x + tl, y, tl);
    ctx.closePath();
  }
}

function isEligibleButton(el: Element | null): HTMLElement | null {
  if (!el || !(el instanceof HTMLElement)) return null;
  if (el.closest('input, textarea, select, [data-no-button-glow]')) return null;

  const candidate = el.closest(BUTTON_SELECTOR);
  if (!candidate || !(candidate instanceof HTMLElement)) return null;
  if (candidate.hasAttribute('data-no-button-glow')) return null;
  if (candidate instanceof HTMLButtonElement && candidate.disabled) return null;
  if (candidate.getAttribute('aria-disabled') === 'true') return null;

  const rect = candidate.getBoundingClientRect();
  if (rect.width < 28 || rect.height < 28) return null;
  if (rect.width > window.innerWidth * 0.96 && rect.height > window.innerHeight * 0.55) {
    return null;
  }

  return candidate;
}

function createShardPolygon(size: number): [number, number][] {
  const count = Math.random() > 0.45 ? 3 : 4;
  const pts: [number, number][] = [];
  for (let i = 0; i < count; i++) {
    const a = (i / count) * Math.PI * 2 + (Math.random() - 0.5) * 0.9;
    const rad = size * (0.48 + Math.random() * 0.72);
    pts.push([Math.cos(a) * rad, Math.sin(a) * rad]);
  }
  return pts;
}

function buildBurstParticles(
  mode: BurstMode,
  originX: number,
  originY: number,
  innerW: number,
  innerH: number
): { particles: BurstParticle[]; duration: number } {
  const particles: BurstParticle[] = [];
  const compact = Math.min(innerW, innerH) < 52;
  const speedScale = compact ? 0.65 : 1.0;

  if (mode === 'explode') {
    const count = compact ? 13 : 18;
    for (let i = 0; i < count; i++) {
      const baseAngle = (i / count) * Math.PI * 2 + (Math.random() - 0.5) * 0.42;
      const speed = (105 + Math.random() * 190) * speedScale;
      const useSmall = Math.random() > 0.45;
      particles.push({
        kind: 'heart',
        x: originX + (Math.random() - 0.5) * 8,
        y: originY + (Math.random() - 0.5) * 8,
        vx: Math.cos(baseAngle) * speed,
        vy: Math.sin(baseAngle) * speed - 18 * speedScale,
        angle: (Math.random() - 0.5) * 0.6,
        spin: (Math.random() - 0.5) * 8.5,
        scale: 0.9 + Math.random() * 0.35,
        baseSize: useSmall ? 14.5 : 11.2,
        tierIdx: i % 3 === 0 ? 0 : i % 3 === 1 ? 1 : 2,
        useSmall,
        delay: 0,
        life: 0.38 + Math.random() * 0.14,
      });
    }
    return { particles, duration: 500 };
  }

  if (mode === 'ragdoll') {
    const count = compact ? 11 : 16;
    for (let i = 0; i < count; i++) {
      const spreadX = (Math.random() - 0.5) * Math.min(innerW * 0.68, 120);
      const useSmall = Math.random() > 0.4;
      particles.push({
        kind: 'heart',
        x: Math.max(6, Math.min(innerW - 6, originX + spreadX)),
        y: Math.max(6, Math.min(innerH - 8, originY + (Math.random() - 0.5) * 14)),
        vx: (Math.random() - 0.5) * 155 * speedScale,
        vy: -(80 + Math.random() * 125) * speedScale,
        angle: (Math.random() - 0.5) * 1.4,
        spin: (Math.random() > 0.5 ? 1 : -1) * (5 + Math.random() * 9),
        scale: 0.95 + Math.random() * 0.25,
        baseSize: useSmall ? 14.5 : 11.2,
        tierIdx: i % 4 === 0 ? 0 : i % 2 === 0 ? 1 : 2,
        useSmall,
        delay: Math.random() * 0.04,
        life: 0.6 + Math.random() * 0.16,
      });
    }
    return { particles, duration: 760 };
  }

  // mode === 'shatter'
  const shardColors: Array<{ fill: string; stroke: string }> = [
    { fill: 'rgba(255, 250, 255, 0.92)', stroke: 'rgba(255, 255, 255, 1)' },
    { fill: 'rgba(249, 168, 212, 0.85)', stroke: 'rgba(255, 232, 246, 0.98)' },
    { fill: 'rgba(216, 180, 254, 0.82)', stroke: 'rgba(245, 235, 255, 0.95)' },
    { fill: 'rgba(253, 230, 138, 0.78)', stroke: 'rgba(255, 251, 235, 0.95)' },
  ];
  const shardCount = compact ? 16 : 24;
  for (let i = 0; i < shardCount; i++) {
    const a = (i / shardCount) * Math.PI * 2 + (Math.random() - 0.5) * 0.35;
    const speed = (130 + Math.random() * 210) * speedScale;
    const sz = 2.6 + Math.random() * 3.8;
    const color = shardColors[i % shardColors.length];
    particles.push({
      kind: 'shard',
      x: originX + (Math.random() - 0.5) * 6,
      y: originY + (Math.random() - 0.5) * 6,
      vx: Math.cos(a) * speed,
      vy: Math.sin(a) * speed,
      angle: Math.random() * Math.PI * 2,
      spin: (Math.random() - 0.5) * 16,
      scale: 1,
      baseSize: sz,
      tierIdx: 0,
      useSmall: false,
      delay: 0,
      life: 0.36 + Math.random() * 0.2,
      pts: createShardPolygon(sz),
      fill: color.fill,
      stroke: color.stroke,
    });
  }
  const heartEchoes = compact ? 4 : 6;
  for (let i = 0; i < heartEchoes; i++) {
    const a = Math.random() * Math.PI * 2;
    const speed = (75 + Math.random() * 115) * speedScale;
    particles.push({
      kind: 'heart',
      x: originX,
      y: originY,
      vx: Math.cos(a) * speed,
      vy: Math.sin(a) * speed,
      angle: (Math.random() - 0.5) * 0.9,
      spin: (Math.random() - 0.5) * 12,
      scale: 0.95,
      baseSize: 11.2,
      tierIdx: i % 2 === 0 ? 0 : 1,
      useSmall: false,
      delay: 0,
      life: 0.26 + Math.random() * 0.1,
    });
  }
  return { particles, duration: 560 };
}

function drawBurstIntoContext(
  ctx: CanvasRenderingContext2D,
  stamps: HeartStampSet,
  burst: LocalBurst,
  innerW: number,
  innerH: number,
  originOffsetX: number,
  originOffsetY: number,
  now: number,
  dt: number,
  prefersReducedMotion: boolean
): boolean {
  const elapsedMs = now - burst.startTime;
  if (elapsedMs >= burst.duration) return false;

  const progress = Math.max(0, Math.min(1, elapsedMs / burst.duration));

  // Impact flash inside button at t = 0..180ms
  const flashNorm = Math.max(0, 1 - elapsedMs / (burst.mode === 'shatter' ? 210 : 170));
  if (flashNorm > 0.01) {
    const ox = originOffsetX + burst.originX;
    const oy = originOffsetY + burst.originY;
    const maxR = Math.max(innerW, innerH) * (burst.mode === 'shatter' ? 0.92 : 0.72);
    ctx.globalCompositeOperation = 'lighter';
    const fGrad = ctx.createRadialGradient(
      ox,
      oy,
      1,
      ox,
      oy,
      maxR * (0.45 + 0.55 * (1 - flashNorm))
    );
    if (burst.mode === 'shatter') {
      fGrad.addColorStop(0, `rgba(255, 255, 255, ${(0.72 * flashNorm).toFixed(3)})`);
      fGrad.addColorStop(0.32, `rgba(253, 230, 138, ${(0.34 * flashNorm).toFixed(3)})`);
      fGrad.addColorStop(0.7, `rgba(244, 114, 182, ${(0.18 * flashNorm).toFixed(3)})`);
      fGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
    } else {
      fGrad.addColorStop(0, `rgba(255, 240, 248, ${(0.62 * flashNorm).toFixed(3)})`);
      fGrad.addColorStop(0.45, `rgba(244, 114, 182, ${(0.28 * flashNorm).toFixed(3)})`);
      fGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
    }
    ctx.fillStyle = fGrad;
    ctx.fillRect(originOffsetX, originOffsetY, innerW, innerH);

    if (burst.mode !== 'ragdoll' && !prefersReducedMotion) {
      const ringR = 6 + (1 - flashNorm) * Math.min(innerW, innerH) * 0.95;
      ctx.beginPath();
      ctx.arc(ox, oy, ringR, 0, Math.PI * 2);
      ctx.strokeStyle =
        burst.mode === 'shatter'
          ? `rgba(255, 250, 255, ${(0.55 * flashNorm).toFixed(3)})`
          : `rgba(249, 168, 212, ${(0.48 * flashNorm).toFixed(3)})`;
      ctx.lineWidth = burst.mode === 'shatter' ? 1.6 : 1.2;
      ctx.stroke();
    }
    ctx.globalCompositeOperation = 'source-over';
  }

  if (prefersReducedMotion) return true;

  const elapsedSec = elapsedMs * 0.001;
  for (let pIdx = 0; pIdx < burst.particles.length; pIdx++) {
    const p = burst.particles[pIdx];
    if (elapsedSec < p.delay) continue;
    const localAge = elapsedSec - p.delay;
    if (localAge >= p.life) continue;

    if (dt > 0) {
      if (burst.mode === 'explode') {
        const drag = Math.exp(-3.4 * dt);
        p.vx *= drag;
        p.vy *= drag;
        p.vy += 45 * dt;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.angle += p.spin * dt;
      } else if (burst.mode === 'ragdoll') {
        p.vy += 680 * dt;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.angle += p.spin * dt;

        const pad = p.baseSize * 0.36;
        const floorY = Math.max(pad, innerH - pad);
        if (p.y > floorY) {
          p.y = floorY;
          p.vy = -Math.abs(p.vy) * 0.42;
          p.vx *= 0.78;
          p.spin *= 0.72;
          if (Math.abs(p.vy) < 18) p.vy = 0;
        }
        if (p.x < pad) {
          p.x = pad;
          p.vx = Math.abs(p.vx) * 0.55;
        } else if (p.x > innerW - pad) {
          p.x = Math.max(pad, innerW - pad);
          p.vx = -Math.abs(p.vx) * 0.55;
        }
      } else {
        const drag = Math.exp(-2.1 * dt);
        p.vx *= drag;
        p.vy *= drag;
        p.vy += 170 * dt;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.angle += p.spin * dt;
      }
    }

    const normAge = localAge / p.life;
    const alpha = Math.pow(1 - normAge, burst.mode === 'ragdoll' ? 1.15 : 1.45);
    if (alpha < 0.03) continue;

    ctx.save();
    ctx.translate(originOffsetX + p.x, originOffsetY + p.y);
    ctx.rotate(p.angle);
    ctx.globalAlpha = Math.min(1, alpha * (1 - progress * 0.15));

    if (p.kind === 'heart') {
      const stamp = p.useSmall ? stamps.small[p.tierIdx] : stamps.micro[p.tierIdx];
      const s =
        burst.mode === 'explode'
          ? p.scale * (1.12 - normAge * 0.45)
          : burst.mode === 'shatter'
          ? p.scale * (1.0 - normAge * 0.3)
          : p.scale;
      const w = (p.useSmall ? 14.5 : 11.2) * s;
      const h = (p.useSmall ? 13 : 10) * s;
      ctx.drawImage(stamp, -w * 0.5, -h * 0.5, w, h);
    } else if (p.pts) {
      const s = Math.max(0.45, 1.08 - normAge * 0.42);
      ctx.scale(s, s);
      ctx.beginPath();
      ctx.moveTo(p.pts[0][0], p.pts[0][1]);
      for (let k = 1; k < p.pts.length; k++) {
        ctx.lineTo(p.pts[k][0], p.pts[k][1]);
      }
      ctx.closePath();
      ctx.fillStyle = p.fill || 'rgba(255,255,255,0.9)';
      ctx.fill();
      ctx.strokeStyle = p.stroke || 'rgba(255,255,255,1)';
      ctx.lineWidth = 0.7;
      ctx.stroke();
    }

    ctx.restore();
  }

  ctx.globalAlpha = 1;
  return true;
}

/**
 * GPU-locked per-button spotlight & click physics controller.
 * - Mounts a tiny clipped `<span data-nm-btn-fx><canvas /></span>` DIRECTLY inside
 *   each active button so CSS `overflow: hidden` + `border-radius: inherit` locks
 *   every single pixel to the button on the GPU compositor thread (0px scroll lag,
 *   physically impossible to escape outside the button or overlap fixed headers/nav!).
 * - Never touches the button's own `overflow`, so external badges remain intact.
 * - Smoothly fades out spotlight (~140ms) the instant scrolling begins.
 * - Keeps the 3 random click modes (explode / ragdoll / glass shatter) with zero cooldown.
 * - Uses the fallback fixed canvas strictly for unmounted-on-click bursts (and clears
 *   it immediately on any scroll!).
 */
export const MorseTouchGlowOverlay: React.FC = () => {
  const fallbackCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const prefersReducedMotion = Boolean(useReducedMotion());

  useEffect(() => {
    const fallbackCanvas = fallbackCanvasRef.current;
    const fallbackCtx = fallbackCanvas?.getContext('2d') || null;
    const stamps = createHeartStamps();

    let vw = window.innerWidth;
    let vh = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);
    let rafId = 0;
    let disposed = false;
    let lastFrameTime = 0;

    let activeEl: HTMLElement | null = null;
    let isPressed = false;
    let isTouching = false;
    let isScrolling = false;
    let touchStartX = 0;
    let touchStartY = 0;
    let lastBurstMode: BurstMode | null = null;

    const layers = new Map<HTMLElement, ButtonFxLayer>();
    const unmountedBursts: UnmountedBurst[] = [];

    const resizeFallback = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      vw = window.innerWidth;
      vh = window.innerHeight;
      if (fallbackCanvas && fallbackCtx) {
        fallbackCanvas.width = Math.max(1, Math.round(vw * dpr));
        fallbackCanvas.height = Math.max(1, Math.round(vh * dpr));
        fallbackCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
      }
    };
    resizeFallback();

    const pickRandomMode = (): BurstMode => {
      const pool = lastBurstMode ? BURST_MODES.filter((m) => m !== lastBurstMode) : BURST_MODES;
      const chosen = pool[Math.floor(Math.random() * pool.length)];
      lastBurstMode = chosen;
      return chosen;
    };

    const syncLayerSize = (layer: ButtonFxLayer, metrics: ButtonMetrics) => {
      const nextDpr = Math.min(window.devicePixelRatio || 1, 2);
      const nextW = Math.max(1, Math.round(metrics.innerW));
      const nextH = Math.max(1, Math.round(metrics.innerH));
      layer.innerRadii = metrics.innerRadii;
      layer.lastMetrics = metrics;

      if (layer.width !== nextW || layer.height !== nextH || layer.dpr !== nextDpr) {
        layer.width = nextW;
        layer.height = nextH;
        layer.dpr = nextDpr;
        layer.canvas.width = Math.max(1, Math.round(nextW * nextDpr));
        layer.canvas.height = Math.max(1, Math.round(nextH * nextDpr));
        layer.ctx.setTransform(nextDpr, 0, 0, nextDpr, 0, 0);
      }
    };

    const getOrCreateLayer = (el: HTMLElement): ButtonFxLayer | null => {
      const existing = layers.get(el);
      if (existing && existing.host.parentElement === el) {
        return existing;
      }

      const metrics = measureButtonMetrics(el);
      if (!metrics) return null;

      let mutatedPosition = false;
      const cs = window.getComputedStyle(el);
      if (cs.position === 'static') {
        el.style.position = 'relative';
        mutatedPosition = true;
      }

      const host = document.createElement('span');
      host.setAttribute('data-nm-btn-fx', '1');
      host.setAttribute('aria-hidden', 'true');
      // GPU-composited containment strictly inside the button's padding box & corner radii
      host.style.cssText =
        'position:absolute;inset:0;overflow:hidden;border-radius:inherit;pointer-events:none;z-index:20;display:block;contain:layout style paint;';

      const canvas = document.createElement('canvas');
      canvas.style.cssText = 'width:100%;height:100%;display:block;pointer-events:none;';
      host.appendChild(canvas);

      const ctx = canvas.getContext('2d');
      if (!ctx) return null;

      el.appendChild(host);

      const layer: ButtonFxLayer = {
        el,
        host,
        canvas,
        ctx,
        mutatedPosition,
        width: 0,
        height: 0,
        dpr: 1,
        innerRadii: metrics.innerRadii,
        lastMetrics: metrics,
        localX: metrics.innerW * 0.5,
        localY: metrics.innerH * 0.5,
        intensity: 0,
        isHovered: false,
        isPressed: false,
        holdUntil: 0,
        scrollFade: false,
        bursts: [],
      };
      syncLayerSize(layer, metrics);
      layers.set(el, layer);
      return layer;
    };

    const removeLayer = (el: HTMLElement, layer: ButtonFxLayer) => {
      if (layer.host.parentElement === el) {
        el.removeChild(layer.host);
      }
      if (layer.mutatedPosition && el.style.position === 'relative') {
        el.style.position = '';
      }
      layers.delete(el);
      if (activeEl === el) activeEl = null;
    };

    const clearFallback = () => {
      if (fallbackCtx) {
        fallbackCtx.clearRect(0, 0, vw, vh);
      }
    };

    const stopLoop = () => {
      if (rafId) {
        window.cancelAnimationFrame(rafId);
        rafId = 0;
      }
      clearFallback();
    };

    const drawLayerFrame = (layer: ButtonFxLayer, now: number, dt: number): boolean => {
      const { ctx, width: w, height: h } = layer;
      ctx.clearRect(0, 0, w, h);

      // Update spotlight intensity
      const stillHeld = !layer.scrollFade && (layer.isHovered || now < layer.holdUntil);
      if (stillHeld) {
        layer.intensity = layer.isPressed ? 1.0 : 0.92;
      } else if (dt > 0) {
        // Fast ~140ms smooth fade on scroll, gentle ~220ms fade on hover leave
        const fadeSpeed = layer.scrollFade ? 7.4 : 4.6;
        layer.intensity -= Math.min(layer.intensity, fadeSpeed * dt);
      }

      const drawSpotlight = layer.intensity > 0.01;
      const hasBursts = layer.bursts.length > 0;
      if (!drawSpotlight && !hasBursts) {
        return false;
      }

      ctx.save();
      traceRoundedRect(ctx, 0, 0, w, h, layer.innerRadii);
      ctx.clip();

      if (drawSpotlight) {
        const t = now * 0.001;
        const beamRadius = SPOTLIGHT_RADIUS * (layer.isPressed ? 1.08 : 1.0);
        const px = layer.localX;
        const py = layer.localY;

        // 1. Focused radial spotlight centered right under pointer/finger (local coords)
        ctx.globalCompositeOperation = 'lighter';
        const light = ctx.createRadialGradient(px, py, 1, px, py, beamRadius);
        light.addColorStop(0, `rgba(255, 244, 251, ${(0.5 * layer.intensity).toFixed(3)})`);
        light.addColorStop(0.24, `rgba(244, 114, 182, ${(0.28 * layer.intensity).toFixed(3)})`);
        light.addColorStop(0.58, `rgba(168, 85, 247, ${(0.11 * layer.intensity).toFixed(3)})`);
        light.addColorStop(1, 'rgba(0, 0, 0, 0)');
        ctx.fillStyle = light;
        ctx.fillRect(0, 0, w, h);

        // 2. Micro ASCII-character hearts strictly inside local button box
        ctx.globalCompositeOperation = 'source-over';
        const minCol = Math.max(0, Math.floor((px - beamRadius) / CELL_SIZE));
        const maxCol = Math.min(Math.ceil(w / CELL_SIZE), Math.ceil((px + beamRadius) / CELL_SIZE));
        const minRow = Math.max(0, Math.floor((py - beamRadius) / CELL_SIZE));
        const maxRow = Math.min(Math.ceil(h / CELL_SIZE), Math.ceil((py + beamRadius) / CELL_SIZE));

        for (let row = minRow; row <= maxRow; row++) {
          const baseY = (row + 0.5) * CELL_SIZE;
          for (let col = minCol; col <= maxCol; col++) {
            const baseX = (col + 0.5) * CELL_SIZE;
            const seed = hash2d(col, row);
            const gx = baseX + (seed - 0.5) * 5;
            const gy = baseY + (hash2d(row + 17, col + 11) - 0.5) * 5;

            const dist = Math.hypot(gx - px, gy - py);
            if (dist >= beamRadius) continue;

            const norm = 1 - dist / beamRadius;
            const falloff = Math.pow(norm, 1.35);
            const alpha = Math.min(1, falloff * layer.intensity * 1.25);
            if (alpha < 0.04) continue;

            let wobX = 0;
            let wobY = 0;
            if (!prefersReducedMotion) {
              const amp = 1.6 * (0.35 + 0.65 * norm);
              const phase = seed * Math.PI * 2;
              const speed = 12.0 + seed * 7.0;
              wobX =
                Math.sin(t * speed + phase) * amp * 0.72 +
                Math.cos(t * (speed * 1.65) + phase * 1.3) * amp * 0.28;
              wobY =
                Math.cos(t * (speed * 1.18) + phase * 0.9) * amp * 0.72 +
                Math.sin(t * (speed * 1.85) + phase) * amp * 0.28;
            }

            const tierIdx = norm > 0.62 ? 0 : norm > 0.32 ? 1 : 2;
            const useSmall = seed > 0.52;
            const stamp = useSmall ? stamps.small[tierIdx] : stamps.micro[tierIdx];
            const drawW = (useSmall ? 14.5 : 11.2) * (0.86 + norm * 0.22);
            const drawH = (useSmall ? 13 : 10) * (0.86 + norm * 0.22);

            ctx.globalAlpha = alpha;
            ctx.drawImage(stamp, gx + wobX - drawW * 0.5, gy + wobY - drawH * 0.5, drawW, drawH);
          }
        }
        ctx.globalAlpha = 1;

        // 3. Delicate inner specular rim highlight locked inside the button border
        traceRoundedRect(ctx, 0.7, 0.7, Math.max(1, w - 1.4), Math.max(1, h - 1.4), layer.innerRadii);
        const rim = ctx.createRadialGradient(px, py, 4, px, py, beamRadius * 1.04);
        rim.addColorStop(0, `rgba(255, 240, 248, ${(0.55 * layer.intensity).toFixed(3)})`);
        rim.addColorStop(0.42, `rgba(232, 197, 137, ${(0.28 * layer.intensity).toFixed(3)})`);
        rim.addColorStop(1, 'rgba(244, 114, 182, 0)');
        ctx.strokeStyle = rim;
        ctx.lineWidth = 1.3;
        ctx.stroke();
      }

      // 4. Local click bursts (explode / ragdoll / shatter) strictly clipped inside button
      for (let i = layer.bursts.length - 1; i >= 0; i--) {
        const alive = drawBurstIntoContext(
          ctx,
          stamps,
          layer.bursts[i],
          w,
          h,
          0,
          0,
          now,
          dt,
          prefersReducedMotion
        );
        if (!alive) {
          layer.bursts.splice(i, 1);
        }
      }

      ctx.restore();
      return layer.intensity > 0.01 || layer.bursts.length > 0;
    };

    const drawAll = (now: number, dt: number): boolean => {
      let anyAlive = false;

      // Update per-button GPU-locked local layers
      for (const [el, layer] of Array.from(layers.entries())) {
        if (!el.isConnected) {
          // If a button unmounted while a burst was playing, hand it off briefly
          // to the fallback canvas ONLY if the user isn't scrolling
          if (!isScrolling && layer.bursts.length > 0) {
            const metrics = layer.lastMetrics;
            if (metrics && metrics.width >= 16) {
              for (const b of layer.bursts) {
                unmountedBursts.push({
                  ...b,
                  snapLeft: metrics.left + metrics.borderL,
                  snapTop: metrics.top + metrics.borderT,
                  snapW: metrics.innerW,
                  snapH: metrics.innerH,
                  snapRadii: metrics.innerRadii,
                });
              }
              while (unmountedBursts.length > MAX_ACTIVE_BURSTS) {
                unmountedBursts.shift();
              }
              anyAlive = true;
            }
          }
          removeLayer(el, layer);
          continue;
        }

        const alive = drawLayerFrame(layer, now, dt);
        if (alive) {
          anyAlive = true;
        } else {
          removeLayer(el, layer);
        }
      }

      // Draw unmounted-on-click snapshot bursts ONLY while not scrolling
      if (fallbackCtx) {
        fallbackCtx.clearRect(0, 0, vw, vh);
        if (!isScrolling && unmountedBursts.length > 0) {
          for (let i = unmountedBursts.length - 1; i >= 0; i--) {
            const ub = unmountedBursts[i];
            fallbackCtx.save();
            traceRoundedRect(fallbackCtx, ub.snapLeft, ub.snapTop, ub.snapW, ub.snapH, ub.snapRadii);
            fallbackCtx.clip();
            const alive = drawBurstIntoContext(
              fallbackCtx,
              stamps,
              ub,
              ub.snapW,
              ub.snapH,
              ub.snapLeft,
              ub.snapTop,
              now,
              dt,
              prefersReducedMotion
            );
            fallbackCtx.restore();
            if (!alive) {
              unmountedBursts.splice(i, 1);
            } else {
              anyAlive = true;
            }
          }
        } else if (isScrolling) {
          unmountedBursts.length = 0;
        }
      }

      return anyAlive;
    };

    const startLoop = () => {
      if (rafId || disposed || document.hidden) return;
      lastFrameTime = performance.now();
      rafId = window.requestAnimationFrame(render);
    };

    const render = (now: number) => {
      rafId = 0;
      if (disposed) return;

      const dt = Math.min(0.05, Math.max(0.008, (now - lastFrameTime) * 0.001));
      lastFrameTime = now;

      if (!drawAll(now, dt)) {
        return; // Stop rAF completely when idle (0% CPU)
      }

      rafId = window.requestAnimationFrame(render);
    };

    const releasePreviousSpotlight = (nextEl: HTMLElement | null) => {
      if (activeEl && activeEl !== nextEl) {
        const prev = layers.get(activeEl);
        if (prev) {
          prev.isHovered = false;
          prev.isPressed = false;
        }
      }
      activeEl = nextEl;
    };

    const cancelSpotlightForScroll = () => {
      isScrolling = true;
      unmountedBursts.length = 0;
      clearFallback();

      for (const layer of layers.values()) {
        layer.isHovered = false;
        layer.isPressed = false;
        layer.holdUntil = 0;
        layer.scrollFade = true;
      }

      if (layers.size > 0) {
        startLoop();
      }
    };

    const activateSpotlightAt = (x: number, y: number, pressed: boolean) => {
      if (isScrolling) return;
      const target = document.elementFromPoint(x, y);
      const eligible = isEligibleButton(target);

      if (!eligible) {
        releasePreviousSpotlight(null);
        if (layers.size > 0) startLoop();
        return;
      }

      const metrics = measureButtonMetrics(eligible);
      if (!metrics) return;

      const layer = getOrCreateLayer(eligible);
      if (!layer) return;

      syncLayerSize(layer, metrics);
      releasePreviousSpotlight(eligible);

      layer.localX = x - metrics.left - metrics.borderL;
      layer.localY = y - metrics.top - metrics.borderT;
      layer.isHovered = true;
      layer.isPressed = pressed;
      layer.scrollFade = false;
      layer.intensity = pressed ? 1.0 : 0.92;

      drawLayerFrame(layer, performance.now(), 0);
      startLoop();
    };

    const spawnClickBurst = (el: HTMLElement, clientX: number, clientY: number) => {
      const metrics = measureButtonMetrics(el);
      if (!metrics) return;

      const useCenter = clientX === 0 && clientY === 0;
      const rawX = useCenter ? metrics.innerW * 0.5 : clientX - metrics.left - metrics.borderL;
      const rawY = useCenter ? metrics.innerH * 0.5 : clientY - metrics.top - metrics.borderT;
      const originX = Math.max(0, Math.min(metrics.innerW, rawX));
      const originY = Math.max(0, Math.min(metrics.innerH, rawY));

      const mode = pickRandomMode();
      const { particles, duration } = buildBurstParticles(
        mode,
        originX,
        originY,
        metrics.innerW,
        metrics.innerH
      );
      const burst: LocalBurst = {
        mode,
        originX,
        originY,
        startTime: performance.now(),
        duration: prefersReducedMotion ? 240 : duration,
        particles,
      };

      // Attach burst directly inside the button's GPU-locked local layer
      const layer = getOrCreateLayer(el);
      if (layer) {
        syncLayerSize(layer, metrics);
        layer.bursts.push(burst);
        while (layer.bursts.length > MAX_ACTIVE_BURSTS) {
          layer.bursts.shift();
        }
        drawLayerFrame(layer, performance.now(), 0);
        startLoop();
      }
    };

    // Mouse / Pen listeners (touch handled separately below)
    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType === 'touch') return;
      isScrolling = false;
      activateSpotlightAt(e.clientX, e.clientY, isPressed);
    };

    const onPointerDown = (e: PointerEvent) => {
      if (e.pointerType === 'touch') return;
      isScrolling = false;
      const eligible = isEligibleButton(e.target as Element | null);
      if (!eligible) {
        isPressed = false;
        releasePreviousSpotlight(null);
        return;
      }
      isPressed = true;
      activateSpotlightAt(e.clientX, e.clientY, true);
    };

    const onPointerUp = (e: PointerEvent) => {
      if (e.pointerType === 'touch') return;
      isPressed = false;
      if (activeEl) {
        const layer = layers.get(activeEl);
        if (layer) layer.isPressed = false;
      }
    };

    const onPointerLeave = () => {
      if (!isTouching) {
        isPressed = false;
        releasePreviousSpotlight(null);
      }
    };

    // Passive Android / iOS touch listeners — NEVER block page scrolling!
    const onTouchStart = (e: TouchEvent) => {
      if (e.touches.length === 0) return;
      const t = e.touches[0];
      isTouching = true;
      isScrolling = false;
      touchStartX = t.clientX;
      touchStartY = t.clientY;

      const eligible = isEligibleButton(document.elementFromPoint(t.clientX, t.clientY));
      if (eligible) {
        const metrics = measureButtonMetrics(eligible);
        const layer = metrics ? getOrCreateLayer(eligible) : null;
        if (layer && metrics) {
          syncLayerSize(layer, metrics);
          releasePreviousSpotlight(eligible);
          layer.localX = t.clientX - metrics.left - metrics.borderL;
          layer.localY = t.clientY - metrics.top - metrics.borderT;
          layer.isHovered = true;
          layer.isPressed = true;
          layer.scrollFade = false;
          layer.holdUntil = performance.now() + 200;
          layer.intensity = 1.0;
          drawLayerFrame(layer, performance.now(), 0);
          startLoop();
        }
      } else {
        releasePreviousSpotlight(null);
      }
    };

    const onTouchMove = (e: TouchEvent) => {
      if (e.touches.length === 0) return;
      const t = e.touches[0];
      const dx = t.clientX - touchStartX;
      const dy = t.clientY - touchStartY;

      // Vertical scroll intent detected — immediately trigger soft fade-out (~140ms)
      if (!isScrolling && Math.abs(dy) > 10 && Math.abs(dy) >= Math.abs(dx) * 1.1) {
        cancelSpotlightForScroll();
        return;
      }
      if (isScrolling) return;

      activateSpotlightAt(t.clientX, t.clientY, true);
    };

    const onTouchEndOrCancel = (e: TouchEvent) => {
      if (e.touches.length > 0) return;
      isTouching = false;
      isScrolling = false;
      releasePreviousSpotlight(null);
      if (layers.size > 0) {
        startLoop();
      }
    };

    // Capture phase scroll listener catches window AND any inner scrollable drawer/modal/list
    const onAnyScroll = () => {
      cancelSpotlightForScroll();
    };

    const onClickCapture = (e: MouseEvent) => {
      const eligible = isEligibleButton(e.target as Element | null);
      if (!eligible) return;
      isScrolling = false;
      spawnClickBurst(eligible, e.clientX, e.clientY);
    };

    const onVisibilityChange = () => {
      if (document.hidden) {
        stopLoop();
      }
    };

    window.addEventListener('resize', resizeFallback, { passive: true });
    window.addEventListener('scroll', onAnyScroll, { capture: true, passive: true });
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('pointerdown', onPointerDown, { passive: true });
    window.addEventListener('pointerup', onPointerUp, { passive: true });
    window.addEventListener('touchstart', onTouchStart, { passive: true });
    window.addEventListener('touchmove', onTouchMove, { passive: true });
    window.addEventListener('touchend', onTouchEndOrCancel, { passive: true });
    window.addEventListener('touchcancel', onTouchEndOrCancel, { passive: true });
    window.addEventListener('click', onClickCapture, { capture: true, passive: true });
    document.addEventListener('pointerleave', onPointerLeave, { passive: true });
    document.addEventListener('visibilitychange', onVisibilityChange);

    return () => {
      disposed = true;
      stopLoop();
      for (const [el, layer] of Array.from(layers.entries())) {
        removeLayer(el, layer);
      }
      window.removeEventListener('resize', resizeFallback);
      window.removeEventListener('scroll', onAnyScroll, { capture: true });
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointerup', onPointerUp);
      window.removeEventListener('touchstart', onTouchStart);
      window.removeEventListener('touchmove', onTouchMove);
      window.removeEventListener('touchend', onTouchEndOrCancel);
      window.removeEventListener('touchcancel', onTouchEndOrCancel);
      window.removeEventListener('click', onClickCapture, { capture: true });
      document.removeEventListener('pointerleave', onPointerLeave);
      document.removeEventListener('visibilitychange', onVisibilityChange);
    };
  }, [prefersReducedMotion]);

  return (
    <canvas
      ref={fallbackCanvasRef}
      aria-hidden="true"
      className="fixed inset-0 w-full h-full pointer-events-none z-[45]"
    />
  );
};
