import React, { useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { Heart, X } from 'lucide-react';
import { SeasonalEventId } from '../types';
import { useApp } from '../context/AppContext';
import { soundEngine } from '../utils/audioSynth';
import { WaxSealIcon } from './icons/CustomIcons';
import {
  hasSpecialLetterBeenSeenLocal,
  markSpecialLetterSeenLocal,
  resolveTodaySpecialOccasion,
  SpecialDateOccasion,
} from '../utils/specialDates';

interface SpecialDateFireworksProps {
  eventId?: SeasonalEventId;
  eventLabel?: string;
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
}

const FIREWORK_PALETTE = [
  '#fde68a',
  '#e8c589',
  '#f472b6',
  '#e11d74',
  '#c084fc',
  '#f8fafc',
];

export const SpecialDateFireworks: React.FC<SpecialDateFireworksProps> = () => {
  const { isLoggedIn, isSpectator, config, seasonalState, markSpecialDateSeen } = useApp();
  const prefersReducedMotion = useReducedMotion();
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const [occasion, setOccasion] = useState<SpecialDateOccasion | null>(null);
  const [stage, setStage] = useState<'sealed' | 'open' | 'closed'>('closed');
  const [fireworksActive, setFireworksActive] = useState(false);

  const seenRemote = useMemo(
    () => seasonalState?.seenSpecialDates || [],
    [seasonalState?.seenSpecialDates]
  );

  // Strict once-per-special-date gating:
  // - Only after login, never during login screen
  // - Never in Gabriel's spectator/admin mode (so previews never trigger or consume her surprise)
  // - Never again once recorded locally OR in cloud seasonalState.seenSpecialDates
  useEffect(() => {
    if (!isLoggedIn || isSpectator) return;

    const todayOccasion = resolveTodaySpecialOccasion({
      partnerName: config.partnerName,
      myName: config.myName,
      anniversaryIso: config.anniversaryDate,
    });
    if (!todayOccasion) return;

    const alreadySeen =
      seenRemote.includes(todayOccasion.seenKey) ||
      hasSpecialLetterBeenSeenLocal(todayOccasion.seenKey);

    if (alreadySeen) {
      // If cloud already saw it on another device, sync local sentinel silently
      if (seenRemote.includes(todayOccasion.seenKey)) {
        markSpecialLetterSeenLocal(todayOccasion.seenKey);
      }
      setStage((prev) => (prev === 'sealed' ? 'closed' : prev));
      setOccasion((prev) => (prev && prev.seenKey === todayOccasion.seenKey ? null : prev));
      setFireworksActive(false);
      return;
    }

    setOccasion(todayOccasion);
    setStage('sealed');

    if (todayOccasion.hasFireworks && !prefersReducedMotion) {
      setFireworksActive(true);
    }
  }, [
    isLoggedIn,
    isSpectator,
    config.partnerName,
    config.myName,
    config.anniversaryDate,
    seenRemote,
    prefersReducedMotion,
  ]);

  // Subtle celebratory fireworks behind the letter (stops automatically after ~6s)
  useEffect(() => {
    if (!fireworksActive || prefersReducedMotion) return;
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
        vy: -(8.2 + Math.random() * 3.4),
        targetY: h * (0.15 + Math.random() * 0.32),
        color,
      });
    };

    const explode = (x: number, y: number, primaryColor: string) => {
      const count = window.innerWidth < 640 ? 38 : 58;
      for (let i = 0; i < count; i++) {
        const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.14;
        const speed = 1.4 + Math.random() * 4.0;
        const color =
          i % 4 === 0
            ? FIREWORK_PALETTE[Math.floor(Math.random() * FIREWORK_PALETTE.length)]
            : primaryColor;
        sparks.push({
          x,
          y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          life: 0,
          maxLife: 44 + Math.random() * 30,
          color,
          size: 1.2 + Math.random() * 1.7,
        });
      }
    };

    launchShell(window.innerWidth * 0.3);
    const t1 = window.setTimeout(() => launchShell(window.innerWidth * 0.7), 280);
    const t2 = window.setTimeout(() => launchShell(window.innerWidth * 0.5), 620);
    const interval = window.setInterval(() => launchShell(), 950);
    const stopLaunching = window.setTimeout(() => window.clearInterval(interval), 4200);
    const hideCanvas = window.setTimeout(() => setFireworksActive(false), 6800);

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
        ctx.arc(sh.x, sh.y, 2.2, 0, Math.PI * 2);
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
        sp.vy = sp.vy * 0.98 + 0.06;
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
      window.clearTimeout(t1);
      window.clearTimeout(t2);
      window.clearInterval(interval);
      window.clearTimeout(stopLaunching);
      window.clearTimeout(hideCanvas);
      window.cancelAnimationFrame(rafId);
    };
  }, [fireworksActive, prefersReducedMotion]);

  const persistSeenOnce = (seenKey: string) => {
    markSpecialLetterSeenLocal(seenKey);
    markSpecialDateSeen(seenKey);
  };

  const handleOpenEnvelope = () => {
    if (!occasion) return;
    soundEngine.playEnvelopeOpen();
    persistSeenOnce(occasion.seenKey);
    setStage('open');
  };

  const handleClose = () => {
    if (occasion) {
      persistSeenOnce(occasion.seenKey);
    }
    setStage('closed');
    setFireworksActive(false);
    setOccasion(null);
  };

  if (typeof document === 'undefined') return null;

  return createPortal(
    <>
      {/* Optional delicate fireworks layer — only plays once behind the letter */}
      <AnimatePresence>
        {fireworksActive && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.5 }}
            className="fixed inset-0 z-[88] pointer-events-none"
          >
            <canvas ref={canvasRef} className="w-full h-full block" aria-hidden="true" />
          </motion.div>
        )}
      </AnimatePresence>

      {/* Romantic One-Time Special Date Letter Modal (Sealed Envelope -> Velvet Letter Card) */}
      <AnimatePresence>
        {occasion && stage !== 'closed' && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.32 }}
            onClick={handleClose}
            className="fixed inset-0 z-[90] flex items-center justify-center p-4 sm:p-6 bg-black/72 backdrop-blur-md"
            role="dialog"
            aria-modal="true"
            aria-label={occasion.headline}
          >
            <motion.div
              onClick={(e) => e.stopPropagation()}
              initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.94, y: 18 }}
              animate={prefersReducedMotion ? { opacity: 1 } : { opacity: 1, scale: 1, y: 0 }}
              exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.96, y: 10 }}
              transition={{ duration: 0.38, ease: [0.22, 1, 0.36, 1] }}
              className="relative w-full max-w-[400px]"
            >
              {/* Soft outer ambient glow */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -inset-4 rounded-[36px] blur-3xl opacity-35"
                style={{
                  background: `radial-gradient(circle at 50% 30%, ${occasion.accentFrom}, ${occasion.accentTo} 55%, transparent 78%)`,
                }}
              />

              {stage === 'sealed' ? (
                <div className="relative rounded-[28px] overflow-hidden bg-gradient-to-b from-[#1a0b2e] via-[#10061f] to-[#080211] border border-pink-300/25 shadow-[0_28px_80px_rgba(0,0,0,0.85),inset_0_1px_0_rgba(255,255,255,0.18)] p-7 sm:p-8 text-center">
                  {/* Top subtle hairline sheen */}
                  <div
                    aria-hidden="true"
                    className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-pink-300/55 to-transparent"
                  />

                  <button
                    type="button"
                    onClick={handleClose}
                    aria-label="Fechar carta"
                    className="absolute top-3.5 right-3.5 w-10 h-10 rounded-full bg-white/[0.06] hover:bg-white/[0.12] border border-white/12 text-purple-200/80 hover:text-white flex items-center justify-center transition-colors cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>

                  <p className="text-[11px] uppercase tracking-[0.22em] text-pink-200/80 font-medium mb-1.5">
                    {occasion.dateLabel}
                  </p>
                  <p className="text-xs text-purple-200/70 mb-6">
                    {occasion.envelopeTag}
                  </p>

                  {/* Envelope Visual */}
                  <button
                    type="button"
                    onClick={handleOpenEnvelope}
                    className="group relative mx-auto w-full max-w-[260px] h-[164px] rounded-2xl bg-gradient-to-br from-[#281242] via-[#19092d] to-[#11051f] border border-pink-300/28 shadow-[0_18px_42px_rgba(0,0,0,0.6),inset_0_1px_0_rgba(255,255,255,0.16)] flex flex-col items-center justify-center cursor-pointer transition-transform duration-300 hover:-translate-y-1 active:scale-[0.98]"
                    aria-label="Abrir carta especial"
                  >
                    {/* Subtle diagonal flap folds */}
                    <div
                      aria-hidden="true"
                      className="absolute inset-x-0 top-0 h-[82px] overflow-hidden rounded-t-2xl pointer-events-none"
                    >
                      <div
                        className="w-full h-full border-b border-pink-200/20 bg-gradient-to-b from-white/[0.06] to-transparent"
                        style={{
                          clipPath: 'polygon(0 0, 100% 0, 50% 100%)',
                        }}
                      />
                    </div>

                    {/* Wax seal center */}
                    <div className="relative z-10 w-14 h-14 rounded-full bg-gradient-to-br from-[#e11d74] to-[#9333ea] border border-pink-200/55 shadow-[0_0_28px_rgba(225,29,116,0.55),inset_0_1px_2px_rgba(255,255,255,0.45)] flex items-center justify-center transition-transform duration-300 group-hover:scale-105">
                      <WaxSealIcon className="w-6 h-6 text-pink-50" />
                    </div>

                    <span className="mt-4 text-[11px] font-medium tracking-[0.16em] uppercase text-pink-100/85">
                      Toque para abrir
                    </span>
                  </button>

                  <p className="mt-5 text-xs text-purple-200/75 leading-relaxed max-w-[260px] mx-auto">
                    {occasion.envelopePrompt}
                  </p>
                </div>
              ) : (
                <div className="relative rounded-[28px] overflow-hidden bg-gradient-to-b from-[#1a0a2e] via-[#10051f] to-[#080212] border border-pink-300/28 shadow-[0_28px_90px_rgba(0,0,0,0.88),inset_0_1px_0_rgba(255,255,255,0.18)] max-h-[82dvh] flex flex-col">
                  {/* Top delicate accent hairline */}
                  <div
                    aria-hidden="true"
                    className="h-[2px] w-full shrink-0"
                    style={{
                      background: `linear-gradient(90deg, transparent, ${occasion.accentFrom}, ${occasion.accentTo}, transparent)`,
                    }}
                  />

                  <button
                    type="button"
                    onClick={handleClose}
                    aria-label="Fechar carta"
                    className="absolute top-3.5 right-3.5 z-10 w-10 h-10 rounded-full bg-white/[0.06] hover:bg-white/[0.12] border border-white/12 text-purple-200/80 hover:text-white flex items-center justify-center transition-colors cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>

                  <div className="p-6 sm:p-8 overflow-y-auto space-y-5">
                    <div className="space-y-1.5 pr-8">
                      <p className="text-[11px] uppercase tracking-[0.22em] text-pink-300/80 font-medium">
                        {occasion.dateLabel}
                      </p>
                      <h2 className="font-serif text-[28px] sm:text-[32px] leading-[1.12] text-amber-50 font-medium tracking-tight">
                        {occasion.headline}
                      </h2>
                    </div>

                    <div className="h-px w-16 bg-gradient-to-r from-pink-400/70 to-transparent" />

                    <div className="space-y-3.5 text-[14px] leading-[1.7] text-purple-50/90 font-sans">
                      <p className="font-medium text-pink-100">{occasion.salutation}</p>
                      {occasion.paragraphs.map((paragraph, idx) => (
                        <p key={idx}>{paragraph}</p>
                      ))}
                      <p className="pt-2 font-serif italic text-[19px] text-pink-200">
                        {occasion.signature}
                      </p>
                    </div>
                  </div>

                  <div className="px-6 pb-6 pt-2 shrink-0">
                    <button
                      type="button"
                      onClick={handleClose}
                      className="w-full min-h-[46px] rounded-2xl bg-gradient-to-r from-[#e11d74] to-[#9333ea] text-white text-sm font-semibold shadow-[0_10px_28px_rgba(225,29,116,0.35),inset_0_1px_0_rgba(255,255,255,0.28)] hover:brightness-110 active:scale-[0.985] transition-all flex items-center justify-center gap-2 cursor-pointer"
                    >
                      <Heart className="w-4 h-4 fill-current" />
                      <span>Guardar comigo</span>
                    </button>
                  </div>
                </div>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>,
    document.body
  );
};
