import React, { useEffect, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { Heart } from 'lucide-react';
import { useApp } from '../context/AppContext';

const PARIS_WALLPAPER_VIDEO_URL =
  '/assets/aistudio/nosso_mundo_paris_wallpaper_loop_f4fe6ddb.mp4';

function withTimeout<T>(promise: Promise<T>, ms: number, fallback: T): Promise<T> {
  return new Promise((resolve) => {
    let settled = false;
    const timer = window.setTimeout(() => {
      if (!settled) {
        settled = true;
        resolve(fallback);
      }
    }, ms);
    promise
      .then((value) => {
        if (!settled) {
          settled = true;
          window.clearTimeout(timer);
          resolve(value);
        }
      })
      .catch(() => {
        if (!settled) {
          settled = true;
          window.clearTimeout(timer);
          resolve(fallback);
        }
      });
  });
}

function preloadImage(url: string, timeoutMs = 4000): Promise<void> {
  return new Promise((resolve) => {
    let settled = false;
    const finish = () => {
      if (!settled) {
        settled = true;
        window.clearTimeout(timer);
        resolve();
      }
    };
    const timer = window.setTimeout(finish, timeoutMs);
    const img = new Image();
    img.decoding = 'async';
    img.onload = () => {
      if (typeof img.decode === 'function') {
        img.decode().then(finish).catch(finish);
      } else {
        finish();
      }
    };
    img.onerror = finish;
    img.src = url;
  });
}

function preloadVideoFrame(url: string, timeoutMs = 6000): Promise<void> {
  return new Promise((resolve) => {
    let settled = false;
    const video = document.createElement('video');
    video.preload = 'auto';
    video.muted = true;
    video.playsInline = true;

    const finish = () => {
      if (!settled) {
        settled = true;
        window.clearTimeout(timer);
        video.removeEventListener('loadeddata', finish);
        video.removeEventListener('canplay', finish);
        video.removeEventListener('error', finish);
        video.src = '';
        resolve();
      }
    };

    const timer = window.setTimeout(finish, timeoutMs);
    video.addEventListener('loadeddata', finish, { once: true });
    video.addEventListener('canplay', finish, { once: true });
    video.addEventListener('error', finish, { once: true });
    video.src = url;
    try {
      video.load();
    } catch {
      finish();
    }
  });
}

function preloadAudioMeta(url: string, timeoutMs = 3500): Promise<void> {
  return new Promise((resolve) => {
    let settled = false;
    const audio = new Audio();
    audio.preload = 'metadata';

    const finish = () => {
      if (!settled) {
        settled = true;
        window.clearTimeout(timer);
        audio.removeEventListener('loadedmetadata', finish);
        audio.removeEventListener('error', finish);
        audio.src = '';
        resolve();
      }
    };

    const timer = window.setTimeout(finish, timeoutMs);
    audio.addEventListener('loadedmetadata', finish, { once: true });
    audio.addEventListener('error', finish, { once: true });
    audio.src = url;
    try {
      audio.load();
    } catch {
      finish();
    }
  });
}

export const LoadingScreen: React.FC = () => {
  const { setIsLoadingDone, config, isCloudSynced, photos, songs } = useApp();
  const prefersReducedMotion = useReducedMotion();
  const [progress, setProgress] = useState(0);
  const [stageLabel, setStageLabel] = useState('Carregando nosso universo...');

  const isCloudSyncedRef = useRef(isCloudSynced);
  const photosRef = useRef(photos);
  const songsRef = useRef(songs);
  const configRef = useRef(config);
  const setIsLoadingDoneRef = useRef(setIsLoadingDone);
  const reducedMotionRef = useRef(prefersReducedMotion);

  isCloudSyncedRef.current = isCloudSynced;
  photosRef.current = photos;
  songsRef.current = songs;
  configRef.current = config;
  setIsLoadingDoneRef.current = setIsLoadingDone;
  reducedMotionRef.current = prefersReducedMotion;

  useEffect(() => {
    let cancelled = false;
    let finished = false;
    let displayedProgress = 0;

    // Weighted parallel progress buckets (total = 100)
    const weights = {
      cloud: 25,
      fonts: 10,
      photos: 35,
      video: 15,
      engine: 15,
    };
    const buckets = {
      cloud: 0,
      fonts: 0,
      photos: 0,
      video: 0,
      engine: 0,
    };

    const syncProgress = (label?: string) => {
      if (cancelled || finished) return;
      const weighted =
        buckets.cloud * weights.cloud +
        buckets.fonts * weights.fonts +
        buckets.photos * weights.photos +
        buckets.video * weights.video +
        buckets.engine * weights.engine;
      const next = Math.max(displayedProgress, Math.min(100, Math.round(weighted)));
      displayedProgress = next;
      setProgress(next);
      if (label) setStageLabel(label);
    };

    const completeLoading = () => {
      if (cancelled || finished) return;
      finished = true;
      displayedProgress = 100;
      setProgress(100);
      setStageLabel('Tudo pronto!');
      window.setTimeout(() => {
        if (!cancelled) setIsLoadingDoneRef.current(true);
      }, reducedMotionRef.current ? 80 : 180);
    };

    // Hard safety deadline so mobile 4G/offline/slow assets can never trap the screen
    const hardDeadline = window.setTimeout(() => {
      completeLoading();
    }, 5000);

    // Gentle visual tick while parallel downloads run so bar feels alive and responsive
    const aliveTick = window.setInterval(() => {
      if (cancelled || finished) return;
      if (buckets.cloud < 0.85 && !isCloudSyncedRef.current) {
        buckets.cloud = Math.min(0.85, buckets.cloud + 0.08);
      }
      if (buckets.video < 0.75) {
        buckets.video = Math.min(0.75, buckets.video + 0.07);
      }
      if (buckets.engine < 0.75) {
        buckets.engine = Math.min(0.75, buckets.engine + 0.09);
      }
      syncProgress();
    }, 180);

    const runCloudTask = async () => {
      await new Promise<void>((resolve) => {
        if (isCloudSyncedRef.current) {
          resolve();
          return;
        }
        const startedAt = Date.now();
        const poll = window.setInterval(() => {
          if (cancelled || finished || isCloudSyncedRef.current || Date.now() - startedAt >= 2200) {
            window.clearInterval(poll);
            resolve();
          }
        }, 80);
      });
      buckets.cloud = 1;
      syncProgress('Preparando fotos e memórias...');
    };

    const runFontsTask = async () => {
      if (typeof document !== 'undefined' && document.fonts?.ready) {
        await withTimeout(document.fonts.ready, 1200, undefined);
      }
      buckets.fonts = 1;
      syncProgress();
    };

    const runPhotosTask = async () => {
      const uniquePhotoUrls: string[] = Array.from(
        new Set<string>(
          photosRef.current
            .map((p) => p.url?.trim() || '')
            .filter((u) => Boolean(u) && !u.startsWith('idb://'))
        )
      );

      // Priority-load the visible core batch first for fast unlock; warm remaining silently
      const priorityBatch = uniquePhotoUrls.slice(0, 18);
      const deferredBatch = uniquePhotoUrls.slice(18);

      if (priorityBatch.length === 0) {
        buckets.photos = 1;
        syncProgress();
        return;
      }

      let completed = 0;
      const concurrency = 8;
      const loadBatch = async (urls: string[], perImgTimeout: number, trackProgress: boolean) => {
        let cursor = 0;
        const workers = Array.from({ length: Math.min(concurrency, urls.length) }, async () => {
          while (!cancelled && cursor < urls.length) {
            const target = urls[cursor++];
            await preloadImage(target, perImgTimeout);
            if (trackProgress && !finished) {
              completed += 1;
              buckets.photos = Math.min(1, completed / urls.length);
              syncProgress('Carregando fotos e memórias...');
            }
          }
        });
        await Promise.all(workers);
      };

      await withTimeout(loadBatch(priorityBatch, 2200, true), 3400, undefined);
      buckets.photos = 1;
      syncProgress('Preparando cenário e trilha...');

      // Warm any remaining photos in background without delaying login
      if (deferredBatch.length > 0 && !cancelled) {
        void loadBatch(deferredBatch, 3500, false);
      }
    };

    const runMediaTask = async () => {
      const audioUrls: string[] = Array.from(
        new Set<string>(
          songsRef.current
            .map((s) => s.audioUrl?.trim() || '')
            .filter(
              (u) =>
                Boolean(u) && /^https?:\/\//i.test(u) && !u.includes('youtube.com') && !u.includes('youtu.be')
            )
        )
      ).slice(0, 1);

      await Promise.allSettled([
        preloadVideoFrame(PARIS_WALLPAPER_VIDEO_URL, 2800),
        ...audioUrls.map((url) => preloadAudioMeta(url, 2000)),
      ]);
      buckets.video = 1;
      syncProgress();
    };

    const runEngineTask = async () => {
      const customPetGlbs: string[] = Object.values(configRef.current.customGlbModels?.pets || {}).filter(
        (u): u is string => typeof u === 'string' && /^https?:\/\//i.test(u)
      );
      await Promise.allSettled([
        withTimeout(import('three'), 2500, null),
        ...customPetGlbs.slice(0, 2).map((url) =>
          withTimeout(fetch(url, { method: 'HEAD', mode: 'cors' }), 1800, null)
        ),
      ]);
      buckets.engine = 1;
      syncProgress();
    };

    syncProgress('Sincronizando e preparando tudo...');

    Promise.allSettled([
      runCloudTask(),
      runFontsTask(),
      runPhotosTask(),
      runMediaTask(),
      runEngineTask(),
    ]).then(() => {
      window.clearTimeout(hardDeadline);
      window.clearInterval(aliveTick);
      completeLoading();
    });

    return () => {
      cancelled = true;
      window.clearTimeout(hardDeadline);
      window.clearInterval(aliveTick);
    };
  }, []);

  const radius = 54;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference * (1 - progress / 100);

  return (
    <motion.div
      id="loading-screen"
      initial={{ opacity: 1 }}
      exit={{ opacity: 0, scale: 1.04 }}
      transition={{ duration: 0.65, ease: 'easeInOut' }}
      className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#050816] px-6 text-center select-none overflow-hidden"
    >
      {/* Background atmospheric glow */}
      <div className="absolute w-[26rem] h-[26rem] rounded-full bg-purple-600/20 blur-3xl pointer-events-none" />
      <div className="absolute w-72 h-72 rounded-full bg-pink-500/15 blur-2xl pointer-events-none" />

      {/* Progress Ring + Shape Morph Center Emblem */}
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
            className="transition-[stroke-dashoffset] duration-200 ease-out"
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
        transition={{ delay: 0.15 }}
        className="font-romantic text-5xl md:text-6xl text-pink-200 neon-title-glow tracking-wide mb-2"
      >
        Nosso Mundo <span className="text-pink-400">♡</span>
      </motion.h1>

      <motion.p
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.28 }}
        className="text-purple-200/80 text-sm md:text-base font-light max-w-xs mb-7"
      >
        Um universo particular feito para {config.partnerName} &amp; {config.myName}
      </motion.p>

      {/* Progress Bar + Real Stage Label */}
      <div className="w-64 max-w-full space-y-3">
        <div className="h-1.5 w-full bg-purple-950/80 rounded-full overflow-hidden border border-purple-500/20">
          <div
            className="h-full bg-gradient-to-r from-[#7c3aed] via-[#e11d74] to-[#e8c589] rounded-full shadow-[0_0_12px_rgba(244,114,182,0.65)] transition-[width] duration-200 ease-out"
            style={{ width: `${progress}%` }}
          />
        </div>

        <div className="flex items-center justify-between gap-2 text-xs font-mono tabular-nums">
          <span className="nm-ai-shimmer font-sans font-medium tracking-wide truncate text-left">
            {stageLabel}
          </span>
          <span className="text-[#e8c589]/90 font-semibold shrink-0">{progress}%</span>
        </div>
      </div>
    </motion.div>
  );
};
