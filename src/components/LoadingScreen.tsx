import React, { useEffect, useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { Heart } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { COUPLE_LOGIN_ROOM_URL } from './LoginRoomBackdrop';

export const LoadingScreen: React.FC = () => {
  const { setIsLoadingDone, isInitialDataReady, config } = useApp();
  const prefersReducedMotion = useReducedMotion();
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    let disposed = false;
    let progressTimer = 0;
    let finishTimer = 0;
    const startedAt = performance.now();
    const minimumDisplayMs = 3200;
    const maximumWaitMs = 12000;

    // Preload the actual login-room wallpaper before revealing the next screen.
    const wallpaperReady = new Promise<void>((resolve) => {
      const image = new Image();
      const timeout = window.setTimeout(resolve, 4200);
      image.onload = () => { window.clearTimeout(timeout); resolve(); };
      image.onerror = () => { window.clearTimeout(timeout); resolve(); };
      image.src = COUPLE_LOGIN_ROOM_URL;
      if (image.complete) { window.clearTimeout(timeout); resolve(); }
    });

    // Progress deliberately pauses near completion until initial cloud hydration is settled.
    progressTimer = window.setInterval(() => {
      setProgress((current) => Math.min(92, current + (current < 70 ? 2.2 : 0.8)));
    }, 55);

    const finishWhenReady = async () => {
      await Promise.all([
        wallpaperReady,
        document.fonts?.ready ?? Promise.resolve(),
        new Promise<void>((resolve) => {
          const check = () => {
            if (disposed) return resolve();
            if (isInitialDataReady && performance.now() - startedAt >= minimumDisplayMs) return resolve();
            if (performance.now() - startedAt >= maximumWaitMs) return resolve();
            window.setTimeout(check, 100);
          };
          check();
        }),
      ]);
      if (disposed) return;
      window.clearInterval(progressTimer);
      setProgress(100);
      finishTimer = window.setTimeout(() => {
        if (!disposed) setIsLoadingDone(true);
      }, 520);
    };

    void finishWhenReady();
    return () => {
      disposed = true;
      window.clearInterval(progressTimer);
      window.clearTimeout(finishTimer);
    };
  }, [isInitialDataReady, setIsLoadingDone]);

  const radius = 54;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference * (1 - progress / 100);

  return (
    <motion.div
      id="loading-screen"
      initial={{ opacity: 1 }}
      exit={{ opacity: 0, scale: 1.04 }}
      transition={{ duration: 0.72, ease: 'easeInOut' }}
      className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#050816] px-6 text-center select-none overflow-hidden"
    >
      {/* Background atmospheric glow */}
      <div className="absolute w-[26rem] h-[26rem] rounded-full bg-purple-600/20 blur-3xl pointer-events-none" />
      <div className="absolute w-72 h-72 rounded-full bg-pink-500/15 blur-2xl pointer-events-none" />

      {/* Progress Ring + Shape Morph Center Emblem (Loader Styles 06 & 08) */}
      <div className="relative mb-8 w-32 h-32 flex items-center justify-center">
        <svg className="absolute inset-0 w-32 h-32 -rotate-90" viewBox="0 0 128 128" aria-hidden="true">
          <defs>
            <linearGradient id="nmLoadRingGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#7c3aed" />
              <stop offset="55%" stopColor="#e11d74" />
              <stop offset="100%" stopColor="#e8c589" />
            </linearGradient>
          </defs>
          <circle
            cx="64"
            cy="64"
            r={radius}
            fill="none"
            stroke="rgba(168, 85, 247, 0.18)"
            strokeWidth="3"
          />
          <circle
            cx="64"
            cy="64"
            r={radius}
            fill="none"
            stroke="url(#nmLoadRingGrad)"
            strokeWidth="3.5"
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={strokeDashoffset}
            className="transition-[stroke-dashoffset] duration-150 ease-out"
          />
        </svg>

        <motion.div
          animate={
            prefersReducedMotion
              ? undefined
              : {
                  scale: [1, 1.09, 1],
                  rotate: [0, -2.5, 2.5, 0],
                }
          }
          transition={{
            duration: 2.2,
            repeat: Infinity,
            ease: 'easeInOut',
          }}
          className="relative z-10 w-[82px] h-[82px] nm-shape-morph glass-card-glow flex items-center justify-center border border-[#e8c589]/40 shadow-[0_0_38px_rgba(225,29,116,0.38)]"
        >
          <Heart className="w-10 h-10 text-pink-300 fill-pink-500/80 neon-glow-pink drop-shadow-[0_0_15px_rgba(244,114,182,0.9)]" />
        </motion.div>
      </div>

      {/* App Title */}
      <motion.h1
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.18 }}
        className="font-romantic text-5xl md:text-6xl text-pink-200 neon-title-glow tracking-wide mb-2"
      >
        Nosso Mundo <span className="text-pink-400">♡</span>
      </motion.h1>

      <motion.p
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.32 }}
        className="text-purple-200/80 text-sm md:text-base font-light max-w-xs mb-7"
      >
        Um universo particular feito para {config.partnerName} &amp; {config.myName}
      </motion.p>

      {/* Progress Bar + Shimmer label (Loader Styles 03 & 05) */}
      <div className="w-64 max-w-full space-y-3">
        <div className="h-1.5 w-full bg-purple-950/80 rounded-full overflow-hidden border border-purple-500/20">
          <div
            className="h-full bg-gradient-to-r from-[#7c3aed] via-[#e11d74] to-[#e8c589] rounded-full shadow-[0_0_12px_rgba(244,114,182,0.65)] transition-[width] duration-150 ease-out"
            style={{ width: `${progress}%` }}
          />
        </div>

        <div className="flex items-center justify-between text-xs font-mono tabular-nums">
          <span className="nm-ai-shimmer font-sans font-medium tracking-wide">
            Carregando imagens, memórias e detalhes...
          </span>
          <span className="text-[#e8c589]/90 font-semibold">{progress}%</span>
        </div>
      </div>
    </motion.div>
  );
};
