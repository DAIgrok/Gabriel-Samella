import React, { useEffect, useRef } from 'react';
import { useReducedMotion } from 'motion/react';

// Strictly real buttons only — never random cards, links, or background clicks
const BUTTON_SELECTOR = 'button, [role="button"]';

const SPOTLIGHT_RADIUS = 96; // Medium-short focused range (px)
const CELL_SIZE = 18; // Spacing so each micro ASCII heart reads cleanly
const GLYPH_RAMP = ' .:-=+*#%@';

function heartImplicit(x: number, y: number): number {
  const a = x * x + y * y - 1;
  return a * a * a - x * x * y * y * y;
}

// Deterministic pseudo-random in [0, 1)
function hash2d(x: number, y: number): number {
  const n = Math.sin(x * 127.1 + y * 311.7) * 43758.5453123;
  return n - Math.floor(n);
}

interface HeartStampSet {
  small: [HTMLCanvasElement, HTMLCanvasElement, HTMLCanvasElement];
  micro: [HTMLCanvasElement, HTMLCanvasElement, HTMLCanvasElement];
}

/**
 * Pre-renders tiny ASCII-character heart stamps (matching AsciiLoveHeart's
 * implicit heart curve and glyph ramp) so trembling micro hearts render at 60fps
 * with zero latency on Android and desktop.
 */
function buildAsciiHeartStamp(
  logicalW: number,
  logicalH: number,
  tier: 'core' | 'mid' | 'edge'
): HTMLCanvasElement {
  const scale = 3; // Crisp retina oversampling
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
            ? 'rgba(255, 224, 240, 0.95)'
            : 'rgba(249, 168, 212, 0.88)';
      } else if (tier === 'mid') {
        ctx.fillStyle =
          lum > 0.68
            ? 'rgba(253, 164, 175, 0.92)'
            : lum > 0.45
            ? 'rgba(244, 114, 182, 0.86)'
            : 'rgba(219, 39, 119, 0.78)';
      } else {
        ctx.fillStyle =
          lum > 0.6
            ? 'rgba(233, 213, 255, 0.86)'
            : 'rgba(192, 132, 252, 0.76)';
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

function getBorderRadius(el: HTMLElement, rect: DOMRect): number {
  const cs = window.getComputedStyle(el);
  const raw = parseFloat(cs.borderTopLeftRadius || '16');
  const safe = Number.isFinite(raw) ? raw : 16;
  return Math.max(0, Math.min(safe, rect.width * 0.5, rect.height * 0.5));
}

function traceRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  ctx.beginPath();
  if (typeof ctx.roundRect === 'function') {
    ctx.roundRect(x, y, w, h, r);
  } else {
    const rr = Math.min(r, w * 0.5, h * 0.5);
    ctx.moveTo(x + rr, y);
    ctx.arcTo(x + w, y, x + w, y + h, rr);
    ctx.arcTo(x + w, y + h, x, y + h, rr);
    ctx.arcTo(x, y + h, x, y, rr);
    ctx.arcTo(x, y, x + w, y, rr);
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

/**
 * Global zero-delay button spotlight overlay.
 * Activates STRICTLY on buttons (<button> / [role="button"]).
 * Instantly reveals trembling micro ASCII-character hearts (matching the Home
 * banner heart) under a focused radial light clipped cleanly to the button shape.
 * Cancels its animation loop completely when idle (0% CPU).
 */
export const MorseTouchGlowOverlay: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const prefersReducedMotion = useReducedMotion();

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const stamps = createHeartStamps();

    let dpr = 1;
    let width = 0;
    let height = 0;
    let rafId = 0;
    let disposed = false;

    let activeEl: HTMLElement | null = null;
    let pointerX = -999;
    let pointerY = -999;
    let isPointerActive = false;
    let isPressed = false;
    let intensity = 0;
    let lastFrameTime = 0;
    let fadeHoldUntil = 0;

    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.max(1, Math.round(width * dpr));
      canvas.height = Math.max(1, Math.round(height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();

    const stopLoop = () => {
      if (rafId) {
        window.cancelAnimationFrame(rafId);
        rafId = 0;
      }
      ctx.clearRect(0, 0, width, height);
    };

    const drawFrame = (now: number) => {
      ctx.clearRect(0, 0, width, height);

      if (!activeEl || !activeEl.isConnected || intensity <= 0.01) {
        return false;
      }

      const rect = activeEl.getBoundingClientRect();
      if (rect.width < 12 || rect.height < 12) {
        return false;
      }

      const radius = getBorderRadius(activeEl, rect);
      const t = now * 0.001;
      const beamRadius = SPOTLIGHT_RADIUS * (isPressed ? 1.08 : 1.0);

      ctx.save();
      traceRoundedRect(ctx, rect.left, rect.top, rect.width, rect.height, radius);
      ctx.clip();

      // 1. Focused bright radial spotlight centered directly at pointer/finger
      ctx.globalCompositeOperation = 'lighter';
      const light = ctx.createRadialGradient(
        pointerX,
        pointerY,
        1,
        pointerX,
        pointerY,
        beamRadius
      );
      light.addColorStop(0, `rgba(255, 244, 251, ${(0.5 * intensity).toFixed(3)})`);
      light.addColorStop(0.24, `rgba(244, 114, 182, ${(0.28 * intensity).toFixed(3)})`);
      light.addColorStop(0.58, `rgba(168, 85, 247, ${(0.11 * intensity).toFixed(3)})`);
      light.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = light;
      ctx.fillRect(
        Math.max(rect.left, pointerX - beamRadius),
        Math.max(rect.top, pointerY - beamRadius),
        beamRadius * 2,
        beamRadius * 2
      );

      // 2. Micro ASCII-character hearts (same equation & glyph ramp as Home banner)
      ctx.globalCompositeOperation = 'source-over';
      const minCol = Math.max(0, Math.floor((pointerX - beamRadius - rect.left) / CELL_SIZE));
      const maxCol = Math.min(
        Math.ceil(rect.width / CELL_SIZE),
        Math.ceil((pointerX + beamRadius - rect.left) / CELL_SIZE)
      );
      const minRow = Math.max(0, Math.floor((pointerY - beamRadius - rect.top) / CELL_SIZE));
      const maxRow = Math.min(
        Math.ceil(rect.height / CELL_SIZE),
        Math.ceil((pointerY + beamRadius - rect.top) / CELL_SIZE)
      );

      for (let row = minRow; row <= maxRow; row++) {
        const baseY = rect.top + (row + 0.5) * CELL_SIZE;
        for (let col = minCol; col <= maxCol; col++) {
          const baseX = rect.left + (col + 0.5) * CELL_SIZE;
          const seed = hash2d(col, row);

          // Organic offset anchored to the button surface so light glides over etched hearts
          const ox = (seed - 0.5) * 6;
          const oy = (hash2d(row + 17, col + 11) - 0.5) * 6;
          const gx = baseX + ox;
          const gy = baseY + oy;

          const dist = Math.hypot(gx - pointerX, gy - pointerY);
          if (dist >= beamRadius) continue;

          // Brightest center → smooth radial transparency falloff to edge
          const norm = 1 - dist / beamRadius;
          const falloff = Math.pow(norm, 1.38);
          const alpha = Math.min(1, falloff * intensity * 1.25);
          if (alpha < 0.04) continue;

          // Gentle trembling wobble ("tremedeira suave"), strongest at touch/click center
          let wobX = 0;
          let wobY = 0;
          if (!prefersReducedMotion) {
            const amp = 1.75 * (0.35 + 0.65 * norm);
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
          const drawW = (useSmall ? 14.5 : 11.2) * (0.88 + norm * 0.24);
          const drawH = (useSmall ? 13 : 10) * (0.88 + norm * 0.24);

          ctx.globalAlpha = alpha;
          ctx.drawImage(
            stamp,
            gx + wobX - drawW * 0.5,
            gy + wobY - drawH * 0.5,
            drawW,
            drawH
          );
        }
      }

      ctx.globalAlpha = 1;
      ctx.restore();

      // 3. Crisp specular border highlight where the light touches the button rim
      ctx.save();
      traceRoundedRect(ctx, rect.left + 0.5, rect.top + 0.5, rect.width - 1, rect.height - 1, radius);
      const borderGlow = ctx.createRadialGradient(
        pointerX,
        pointerY,
        4,
        pointerX,
        pointerY,
        beamRadius * 1.08
      );
      borderGlow.addColorStop(0, `rgba(255, 240, 248, ${(0.62 * intensity).toFixed(3)})`);
      borderGlow.addColorStop(0.42, `rgba(232, 197, 137, ${(0.32 * intensity).toFixed(3)})`);
      borderGlow.addColorStop(1, 'rgba(244, 114, 182, 0)');
      ctx.strokeStyle = borderGlow;
      ctx.lineWidth = 1.4;
      ctx.stroke();
      ctx.restore();

      return true;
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

      const stillHeld = isPointerActive || now < fadeHoldUntil;
      if (stillHeld) {
        // Immediate 0ms activation — never lag behind the finger or cursor
        intensity = isPressed ? 1.0 : 0.9;
      } else {
        // Soft quick fade-out only after leaving/releasing
        intensity -= Math.min(intensity, 4.4 * dt);
      }

      if (!drawFrame(now)) {
        intensity = 0;
        activeEl = null;
        return; // Stop rAF loop completely when idle
      }

      rafId = window.requestAnimationFrame(render);
    };

    // Draw synchronously immediately on input for true 0ms response
    const activateNow = (eligible: HTMLElement, x: number, y: number, pressed: boolean) => {
      activeEl = eligible;
      pointerX = x;
      pointerY = y;
      isPointerActive = true;
      isPressed = pressed;
      intensity = pressed ? 1.0 : 0.9;
      drawFrame(performance.now());
      startLoop();
    };

    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType === 'touch') {
        if (!isPressed) return;
      }
      const target = document.elementFromPoint(e.clientX, e.clientY);
      const eligible = isEligibleButton(target);
      if (eligible) {
        activateNow(eligible, e.clientX, e.clientY, isPressed);
      } else {
        isPointerActive = false;
        if (activeEl && intensity > 0.01) {
          startLoop();
        }
      }
    };

    const onPointerDown = (e: PointerEvent) => {
      const eligible = isEligibleButton(e.target as Element | null);
      if (!eligible) {
        isPointerActive = false;
        isPressed = false;
        return;
      }
      fadeHoldUntil = performance.now() + (e.pointerType === 'touch' ? 240 : 120);
      activateNow(eligible, e.clientX, e.clientY, true);
    };

    const onPointerUpOrCancel = () => {
      isPressed = false;
      isPointerActive = false;
      if (activeEl && intensity > 0.01) {
        startLoop();
      }
    };

    const onPointerLeave = () => {
      isPressed = false;
      isPointerActive = false;
    };

    const onVisibilityChange = () => {
      if (document.hidden) {
        stopLoop();
      }
    };

    window.addEventListener('resize', resize, { passive: true });
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('pointerdown', onPointerDown, { passive: true });
    window.addEventListener('pointerup', onPointerUpOrCancel, { passive: true });
    window.addEventListener('pointercancel', onPointerUpOrCancel, { passive: true });
    document.addEventListener('pointerleave', onPointerLeave, { passive: true });
    document.addEventListener('visibilitychange', onVisibilityChange);

    return () => {
      disposed = true;
      stopLoop();
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointerup', onPointerUpOrCancel);
      window.removeEventListener('pointercancel', onPointerUpOrCancel);
      document.removeEventListener('pointerleave', onPointerLeave);
      document.removeEventListener('visibilitychange', onVisibilityChange);
    };
  }, [prefersReducedMotion]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="fixed inset-0 w-full h-full pointer-events-none z-[95]"
    />
  );
};
