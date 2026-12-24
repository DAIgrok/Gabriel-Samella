import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { X } from 'lucide-react';
import { SeasonalEventId } from '../types';

interface SpecialDateFireworksProps {
  eventId: SeasonalEventId;
  eventLabel: string;
}

interface Spark {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  color: string;
  size: number;
}

interface Shell {
  x: number;
  y: number;
  vy: number;
  targetY: number;
  color: string;
  exploded: boolean;
}

const FIREWORK_PALETTE = [
  '#fde68a',
  '#e8c589',
  '#f472b6',
  '#e11d74',
  '#c084fc',
  '#ffffff',
  '#93c5fd',
];

function getLocalDateKey(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export const SpecialDateFireworks: React.FC<SpecialDateFireworksProps> = ({
  eventId,
  eventLabel,
}) => {
  const prefersReducedMotion = useReducedMotion();
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [active, setActive] = useState(false);
  const [bannerText, setBannerText] = useState('');

  useEffect(() => {
    const isSpecialDate = eventId === 'aniversario' || eventId === 'ano_novo';
    if (!isSpecialDate || prefersReducedMotion) return;

    const dateKey = getLocalDateKey();
    const storageKey = `nm_fireworks_seen_${eventId}_${dateKey}`;
    try {
      if (window.localStorage.getItem(storageKey) === '1') return;
      window.localStorage.setItem(storageKey, '1');
    } catch {
      // Ignore storage access errors in restricted browsers
    }

    const now = new Date();
    const isDec24 = now.getMonth() === 11 && now.getDate() === 24;
    if (isDec24) {
      setBannerText('Feliz aniversário, meu amor ♡');
    } else if (eventId === 'ano_novo') {
      setBannerText('Feliz Ano Novo para nós dois ♡');
    } else {
      setBannerText(`${eventLabel} ♡`);
    }

    setActive(true);
    const hideTimer = window.setTimeout(() => {
      setActive(false);
    }, 6800);

    return () => {
      window.clearTimeout(hideTimer);
    };
  }, [eventId, eventLabel, prefersReducedMotion]);

  useEffect(() => {
    if (!active) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const resize = () => {
      canvas.width = window.innerWidth * dpr;
      canvas.height = window.innerHeight * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener('resize', resize, { passive: true });

    const shells: Shell[] = [];
    const sparks: Spark[] = [];

    const launchShell = (customX?: number) => {
      const w = window.innerWidth;
      const h = window.innerHeight;
      const color = FIREWORK_PALETTE[Math.floor(Math.random() * FIREWORK_PALETTE.length)];
      shells.push({
        x: customX ?? w * (0.16 + Math.random() * 0.68),
        y: h + 12,
        vy: -(8.5 + Math.random() * 3.8),
        targetY: h * (0.16 + Math.random() * 0.34),
        color,
        exploded: false,
      });
    };

    const explode = (x: number, y: number, primaryColor: string) => {
      const count = window.innerWidth < 640 ? 44 : 68;
      for (let i = 0; i < count; i++) {
        const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.14;
        const speed = 1.6 + Math.random() * 4.4;
        const secondary =
          i % 4 === 0
            ? FIREWORK_PALETTE[Math.floor(Math.random() * FIREWORK_PALETTE.length)]
            : primaryColor;
        sparks.push({
          x,
          y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          life: 0,
          maxLife: 46 + Math.random() * 34,
          color: secondary,
          size: 1.4 + Math.random() * 1.9,
        });
      }
    };

    // Initial celebratory salvo
    launchShell(window.innerWidth * 0.32);
    window.setTimeout(() => launchShell(window.innerWidth * 0.68), 260);
    window.setTimeout(() => launchShell(window.innerWidth * 0.5), 620);

    const interval = window.setInterval(() => {
      launchShell();
    }, 820);

    const stopLaunching = window.setTimeout(() => {
      window.clearInterval(interval);
    }, 4500);

    let rafId = 0;
    const tick = () => {
      const w = window.innerWidth;
      const h = window.innerHeight;
      ctx.clearRect(0, 0, w, h);

      for (let i = shells.length - 1; i >= 0; i--) {
        const sh = shells[i];
        sh.y += sh.vy;
        sh.vy += 0.14;

        ctx.beginPath();
        ctx.arc(sh.x, sh.y, 2.5, 0, Math.PI * 2);
        ctx.fillStyle = '#fff7d6';
        ctx.fill();

        if (sh.y <= sh.targetY || sh.vy >= -0.8) {
          explode(sh.x, sh.y, sh.color);
          shells.splice(i, 1);
        }
      }

      for (let i = sparks.length - 1; i >= 0; i--) {
        const sp = sparks[i];
        sp.life += 1;
        sp.x += sp.vx;
        sp.y += sp.vy;
        sp.vx *= 0.98;
        sp.vy = sp.vy * 0.98 + 0.065;

        const alpha = Math.max(0, 1 - sp.life / sp.maxLife);
        if (alpha <= 0) {
          sparks.splice(i, 1);
          continue;
        }

        ctx.globalAlpha = alpha;
        ctx.fillStyle = sp.color;
        ctx.beginPath();
        ctx.arc(sp.x, sp.y, sp.size, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;

      rafId = window.requestAnimationFrame(tick);
    };
    rafId = window.requestAnimationFrame(tick);

    return () => {
      window.removeEventListener('resize', resize);
      window.clearInterval(interval);
      window.clearTimeout(stopLaunching);
      window.cancelAnimationFrame(rafId);
    };
  }, [active]);

  return (
    <AnimatePresence>
      {active && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.45 }}
          className="fixed inset-0 z-[75] pointer-events-none"
        >
          <canvas
            ref={canvasRef}
            className="w-full h-full block"
            aria-hidden="true"
          />

          <div className="absolute top-14 left-1/2 -translate-x-1/2 px-5 py-2.5 text-center pointer-events-auto flex items-center gap-3">
            <span className="font-serif text-lg sm:text-2xl text-amber-100 drop-shadow-[0_2px_18px_rgba(225,29,116,0.85)] whitespace-nowrap">
              {bannerText}
            </span>
            <button
              type="button"
              onClick={() => setActive(false)}
              aria-label="Fechar fogos"
              className="w-8 h-8 rounded-full bg-black/45 border border-white/25 text-white/85 hover:text-white flex items-center justify-center backdrop-blur-md cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
