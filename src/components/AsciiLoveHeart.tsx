import React, { useEffect, useRef, useState } from 'react';
import { useReducedMotion } from 'motion/react';

const GLYPH_RAMP = ' .:-=+*#%@';
const LOVE_PHRASES = [
  'Eu te amo',
  'I love you',
  "T'estimo",
  'Ti amo',
  'Wo ai ni',
  "Je t'aime",
  'Te quiero',
  'Ami tomake bhalobashi',
  'Aishiteru',
  'Ich liebe dich',
];

function heartImplicit(x: number, y: number): number {
  // Classic heart implicit curve (x^2 + y^2 - 1)^3 - x^2 * y^3 <= 0
  const a = x * x + y * y - 1;
  return a * a * a - x * x * y * y * y;
}

interface AsciiLoveHeartProps {
  className?: string;
}

export const AsciiLoveHeart: React.FC<AsciiLoveHeartProps> = ({ className = '' }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const pulseBoostRef = useRef(0);
  const prefersReducedMotion = useReducedMotion();
  const [activePhraseIdx, setActivePhraseIdx] = useState(0);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    let disposed = false;

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const w = Math.max(120, Math.round(rect.width || 180));
      const h = Math.max(100, Math.round(rect.height || 145));
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();

    const ro = new ResizeObserver(resize);
    ro.observe(canvas);

    const draw = (nowMs: number) => {
      if (disposed) return;
      const rect = canvas.getBoundingClientRect();
      const w = Math.max(120, rect.width || 180);
      const h = Math.max(100, rect.height || 145);
      const t = nowMs * 0.001;

      ctx.clearRect(0, 0, w, h);

      // Authentic ~72 BPM double-beat lub-dub pulse
      const bpm = 72;
      const cycle = ((t * bpm) / 60) % 1;
      const beat1 = Math.exp(-Math.pow((cycle - 0.14) / 0.06, 2));
      const beat2 = 0.65 * Math.exp(-Math.pow((cycle - 0.31) / 0.075, 2));
      const lubDub = prefersReducedMotion ? 0.25 : beat1 + beat2;

      const boost = pulseBoostRef.current;
      if (boost > 0.005) {
        pulseBoostRef.current *= 0.92;
      } else {
        pulseBoostRef.current = 0;
      }

      const scaleBeat = 1 + lubDub * 0.075 + boost * 0.14;

      // Soft crimson-violet inner halo
      const halo = ctx.createRadialGradient(w * 0.5, h * 0.5, 4, w * 0.5, h * 0.5, Math.min(w, h) * 0.54);
      halo.addColorStop(0, `rgba(244, 114, 182, ${0.28 + lubDub * 0.16 + boost * 0.2})`);
      halo.addColorStop(0.55, `rgba(192, 38, 211, ${0.14 + lubDub * 0.06})`);
      halo.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = halo;
      ctx.fillRect(0, 0, w, h);

      // Compact glyph grid adapted to canvas resolution
      const cellW = w < 160 ? 5.2 : 6.0;
      const cellH = w < 160 ? 6.2 : 7.0;
      const cols = Math.floor(w / cellW);
      const rows = Math.floor(h / cellH);

      ctx.font = `600 ${Math.max(5.5, cellH * 0.95).toFixed(1)}px "JetBrains Mono", ui-monospace, monospace`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';

      const cx = w * 0.5;
      const cy = h * 0.48;
      const rx = w * 0.36 * scaleBeat;
      const ry = h * 0.38 * scaleBeat;

      // Highlighted multilingual love lines nested harmoniously inside the heart
      const phraseSlots = [
        { rowNorm: -0.26, xShift: -0.22, idx: activePhraseIdx % LOVE_PHRASES.length },
        { rowNorm: 0.0, xShift: 0.24, idx: (activePhraseIdx + 1) % LOVE_PHRASES.length },
        { rowNorm: 0.28, xShift: -0.1, idx: (activePhraseIdx + 2) % LOVE_PHRASES.length },
      ];

      for (let r = 0; r < rows; r++) {
        const py = (r + 0.5) * cellH;
        const ny = (cy - py) / Math.max(1, ry);

        for (let c = 0; c < cols; c++) {
          const px = (c + 0.5) * cellW;
          const nx = (px - cx) / Math.max(1, rx);

          const val = heartImplicit(nx, ny);
          if (val <= 0) {
            const depth = Math.min(1, Math.pow(-val, 0.35) * 1.15);
            const shimmer = prefersReducedMotion
              ? 0.5
              : 0.5 + 0.5 * Math.sin(t * 2.4 + c * 0.38 - r * 0.42);
            const rimHighlight = val > -0.18 ? 0.32 : 0;
            const lum = Math.min(1, depth * 0.72 + shimmer * 0.22 + lubDub * 0.16 + rimHighlight + boost * 0.35);

            const glyphIdx = Math.min(
              GLYPH_RAMP.length - 1,
              Math.max(1, Math.floor(lum * (GLYPH_RAMP.length - 1)))
            );
            const ch = GLYPH_RAMP[glyphIdx];

            // Palette blending champagne white highlight at upper lobes into neon rose & magenta core
            const isTopSpec = ny > 0.28 && depth > 0.52;
            if (isTopSpec && shimmer > 0.55) {
              ctx.fillStyle = `rgba(255, 232, 245, ${0.72 + lum * 0.28})`;
            } else if (lum > 0.72) {
              ctx.fillStyle = `rgba(253, 164, 175, ${0.65 + lum * 0.35})`;
            } else if (lum > 0.45) {
              ctx.fillStyle = `rgba(244, 114, 182, ${0.52 + lum * 0.4})`;
            } else {
              ctx.fillStyle = `rgba(190, 24, 93, ${0.35 + lum * 0.45})`;
            }

            ctx.fillText(ch, px, py);
          } else if (val < 0.55) {
            // Delicate floating outer spark glyphs on tap / beat
            const edgeFade = (1 - val / 0.55) * (0.22 + lubDub * 0.18 + boost * 0.38);
            if ((c + r) % 3 === 0 && edgeFade > 0.1) {
              ctx.fillStyle = `rgba(232, 121, 249, ${edgeFade.toFixed(2)})`;
              ctx.fillText(val < 0.22 ? '+' : '.', px, py);
            }
          }
        }
      }

      // Draw crisp glowing multilingual love labels layered across the pulsing heart
      ctx.save();
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.shadowColor = 'rgba(244, 114, 182, 0.95)';
      ctx.shadowBlur = 7;
      for (const slot of phraseSlots) {
        const label = LOVE_PHRASES[slot.idx];
        const fontSize = Math.max(8, Math.min(10.5, w * 0.056));
        ctx.font = `700 ${fontSize}px "Plus Jakarta Sans", sans-serif`;
        ctx.fillStyle = `rgba(255, 245, 250, ${0.86 + lubDub * 0.14})`;
        ctx.fillText(label, cx + slot.xShift * rx * 0.48, cy + slot.rowNorm * ry);
      }
      ctx.restore();

      if (!prefersReducedMotion && !document.hidden) {
        rafId = window.requestAnimationFrame(draw);
      }
    };

    const onVisibility = () => {
      if (!document.hidden && !prefersReducedMotion && !disposed) {
        window.cancelAnimationFrame(rafId);
        rafId = window.requestAnimationFrame(draw);
      }
    };
    document.addEventListener('visibilitychange', onVisibility);

    rafId = window.requestAnimationFrame(draw);

    return () => {
      disposed = true;
      window.cancelAnimationFrame(rafId);
      ro.disconnect();
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, [prefersReducedMotion, activePhraseIdx]);

  const handleTap = () => {
    pulseBoostRef.current = 1.0;
    setActivePhraseIdx((i) => (i + 1) % LOVE_PHRASES.length);
  };

  return (
    <button
      type="button"
      onClick={handleTap}
      aria-label="Coração animado de caracteres com frases de amor em vários idiomas. Toque para alternar as frases."
      title={`Toque para trocar a frase (${LOVE_PHRASES[activePhraseIdx]})`}
      data-no-button-glow
      data-no-sculpt
      className={`group relative flex flex-col items-center justify-center rounded-2xl cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pink-400/70 select-none ${className}`}
    >
      <canvas
        ref={canvasRef}
        className="w-full h-full block transition-transform duration-200 group-active:scale-95"
      />
      <span className="sr-only">{LOVE_PHRASES[activePhraseIdx]}</span>
    </button>
  );
};
