import React, { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import { useReducedMotion } from 'motion/react';
import { useApp } from '../../context/AppContext';
import { trackDailyAction } from '../../utils/progressionSystem';

gsap.registerPlugin(ScrollTrigger);

/**
 * =====================================================================
 * ESPAÇO PARA PERSONALIZAR O VÍDEO OU SEQUÊNCIA DE IMAGENS
 * ---------------------------------------------------------------------
 * 1) Se quiser usar um vídeo MP4 próprio, cole o link em CUSTOM_VIDEO_URL.
 * 2) Se quiser usar uma sequência de quadros (frame_0001.jpg ...),
 *    ative enabled: true e ajuste o caminho/quantidade.
 * Enquanto ambos estiverem vazios/desativados, o canvas exibe uma cena
 * cinematográfica desenhada em tempo real sincronizada com a rolagem.
 * =====================================================================
 */
const CUSTOM_VIDEO_URL = '';
const CUSTOM_FRAMES_CONFIG = {
  enabled: false,
  basePath: '/frames/frame_',
  ext: 'jpg',
  count: 120,
  pad: 4,
};

interface StoryBeat {
  id: string;
  eyebrow: string;
  title: string;
  body: string;
  align: 'left' | 'right' | 'center';
}

const STORY_BEATS: StoryBeat[] = [
  {
    id: 'beat-1',
    eyebrow: '12 de junho de 2023',
    title: 'Foi aí que tudo começou a fazer sentido.',
    body: 'Sem pressa, sem roteiro pronto. Só dois jeitos diferentes querendo ficar perto.',
    align: 'left',
  },
  {
    id: 'beat-2',
    eyebrow: 'No meio dos dias comuns',
    title: 'Você virou a minha parte favorita da rotina.',
    body: 'Uma risada aleatória, uma foto boba, uma conversa que estica até a madrugada.',
    align: 'right',
  },
  {
    id: 'beat-3',
    eyebrow: '24 de dezembro',
    title: 'Hoje o dia é todo seu.',
    body: 'Que você nunca esqueça o quanto deixa a minha vida mais leve só por estar aqui.',
    align: 'center',
  },
  {
    id: 'beat-4',
    eyebrow: 'Daqui para frente',
    title: 'Ainda temos muita coisa bonita para viver juntos.',
    body: 'Esse espaço é só o começo. O melhor mesmo acontece fora da tela, lado a lado.',
    align: 'center',
  },
];

export const HomeScrollytelling: React.FC = () => {
  const prefersReducedMotion = useReducedMotion();
  const { unlockAchievement } = useApp();

  const trackRef = useRef<HTMLElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const beatRefs = useRef<(HTMLDivElement | null)[]>([]);
  const progressBarRef = useRef<HTMLDivElement | null>(null);
  const storyAwardedRef = useRef(false);

  const [videoReady, setVideoReady] = useState(false);

  useEffect(() => {
    const track = trackRef.current;
    const canvas = canvasRef.current;
    if (!track || !canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const stars = Array.from({ length: 140 }, (_, i) => ({
      x: ((i * 73.13) % 100) / 100,
      y: ((i * 39.71 + 17) % 100) / 100,
      r: 0.6 + (i % 4) * 0.45,
      twinkle: i * 0.8,
      depth: 0.25 + (i % 5) * 0.18,
    }));

    // Optional image sequence preloader
    const frames: HTMLImageElement[] = [];
    if (CUSTOM_FRAMES_CONFIG.enabled && CUSTOM_FRAMES_CONFIG.count > 0) {
      for (let i = 1; i <= CUSTOM_FRAMES_CONFIG.count; i++) {
        const img = new Image();
        const num = String(i).padStart(CUSTOM_FRAMES_CONFIG.pad, '0');
        img.src = `${CUSTOM_FRAMES_CONFIG.basePath}${num}.${CUSTOM_FRAMES_CONFIG.ext}`;
        frames.push(img);
      }
    }

    const resizeCanvas = () => {
      const w = canvas.clientWidth || window.innerWidth;
      const h = canvas.clientHeight || window.innerHeight;
      canvas.width = Math.max(1, Math.floor(w * dpr));
      canvas.height = Math.max(1, Math.floor(h * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resizeCanvas();

    const drawCoverImage = (img: HTMLImageElement | HTMLVideoElement, w: number, h: number) => {
      const iw = img instanceof HTMLVideoElement ? img.videoWidth : img.naturalWidth;
      const ih = img instanceof HTMLVideoElement ? img.videoHeight : img.naturalHeight;
      if (!iw || !ih) return false;
      const scale = Math.max(w / iw, h / ih);
      const dw = iw * scale;
      const dh = ih * scale;
      ctx.drawImage(img, (w - dw) / 2, (h - dh) / 2, dw, dh);
      return true;
    };

    const drawProceduralScene = (p: number, w: number, h: number) => {
      // Deep velvet sky gradient evolving from midnight indigo to warm rose-gold horizon
      const sky = ctx.createLinearGradient(0, 0, 0, h);
      sky.addColorStop(0, `rgba(5, 8, 22, 1)`);
      sky.addColorStop(
        0.55,
        `rgba(${Math.round(18 + p * 34)}, ${Math.round(8 + p * 12)}, ${Math.round(44 + p * 22)}, 1)`
      );
      sky.addColorStop(
        1,
        `rgba(${Math.round(28 + p * 68)}, ${Math.round(10 + p * 16)}, ${Math.round(52 + p * 28)}, 1)`
      );
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, w, h);

      // Luminous drifting aurora orbs driven directly by scroll progress
      const cx = w * 0.5;
      const cy = h * (0.58 - p * 0.1);
      const orb1 = ctx.createRadialGradient(
        cx + Math.sin(p * Math.PI * 1.4) * w * 0.18,
        cy - h * 0.08,
        0,
        cx + Math.sin(p * Math.PI * 1.4) * w * 0.18,
        cy - h * 0.08,
        Math.max(w, h) * (0.34 + p * 0.12)
      );
      orb1.addColorStop(0, 'rgba(225, 29, 116, 0.34)');
      orb1.addColorStop(0.45, 'rgba(124, 58, 237, 0.22)');
      orb1.addColorStop(1, 'rgba(5, 8, 22, 0)');
      ctx.fillStyle = orb1;
      ctx.fillRect(0, 0, w, h);

      const orb2 = ctx.createRadialGradient(
        cx - Math.cos(p * Math.PI) * w * 0.22,
        cy + h * 0.12,
        0,
        cx - Math.cos(p * Math.PI) * w * 0.22,
        cy + h * 0.12,
        Math.max(w, h) * 0.32
      );
      orb2.addColorStop(0, `rgba(232, 197, 137, ${(0.12 + p * 0.22).toFixed(3)})`);
      orb2.addColorStop(0.55, 'rgba(168, 85, 247, 0.1)');
      orb2.addColorStop(1, 'rgba(5, 8, 22, 0)');
      ctx.fillStyle = orb2;
      ctx.fillRect(0, 0, w, h);

      // Parallax stars
      for (const s of stars) {
        const sx = s.x * w;
        const sy = ((s.y - p * s.depth * 0.42 + 1) % 1) * h;
        const alpha = 0.25 + 0.55 * (0.5 + 0.5 * Math.sin(s.twinkle + p * 8));
        ctx.globalAlpha = alpha;
        ctx.fillStyle = s.depth > 0.7 ? '#fde68a' : '#e9d5ff';
        ctx.beginPath();
        ctx.arc(sx, sy, s.r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;

      // Delicate expanding orbital rings
      ctx.save();
      ctx.translate(cx, h * 0.5);
      const minDim = Math.min(w, h);
      for (let i = 0; i < 3; i++) {
        const radius = minDim * (0.16 + i * 0.11 + p * 0.08);
        ctx.strokeStyle =
          i === 1
            ? `rgba(232, 197, 137, ${(0.16 + p * 0.16).toFixed(3)})`
            : `rgba(244, 114, 182, ${(0.12 + p * 0.14).toFixed(3)})`;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.ellipse(
          0,
          0,
          radius,
          radius * (0.64 + Math.sin(p * Math.PI + i) * 0.12),
          p * 0.55 * (i % 2 === 0 ? 1 : -1),
          0,
          Math.PI * 2
        );
        ctx.stroke();
      }

      // Luminous constellation heart unfolding smoothly as user scrolls toward the finale
      const heartScale = (minDim * 0.0085) * (0.55 + p * 0.6);
      const drawAmt = Math.max(0.08, Math.min(1, p * 1.15));
      const steps = Math.floor(110 * drawAmt);
      ctx.beginPath();
      for (let i = 0; i <= steps; i++) {
        const t = (i / 110) * Math.PI * 2;
        const hx = 16 * Math.pow(Math.sin(t), 3) * heartScale;
        const hy =
          -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)) *
          heartScale;
        if (i === 0) ctx.moveTo(hx, hy);
        else ctx.lineTo(hx, hy);
      }
      ctx.strokeStyle = `rgba(253, 230, 138, ${(0.18 + p * 0.58).toFixed(3)})`;
      ctx.lineWidth = 1.6;
      ctx.stroke();
      ctx.restore();

      // Subtle vignette ensuring high editorial text contrast
      const vig = ctx.createRadialGradient(cx, h * 0.5, minDim * 0.18, cx, h * 0.5, Math.max(w, h) * 0.72);
      vig.addColorStop(0, 'rgba(5, 8, 22, 0)');
      vig.addColorStop(1, 'rgba(5, 8, 22, 0.58)');
      ctx.fillStyle = vig;
      ctx.fillRect(0, 0, w, h);
    };

    const renderProgress = (rawProgress: number) => {
      const p = Math.max(0, Math.min(1, rawProgress));
      const w = canvas.clientWidth || window.innerWidth;
      const h = canvas.clientHeight || window.innerHeight;

      if (progressBarRef.current) {
        progressBarRef.current.style.transform = `scaleX(${p.toFixed(4)})`;
      }

      // Priority 1: Custom MP4 video scrubbed smoothly by scroll progress
      const video = videoRef.current;
      if (CUSTOM_VIDEO_URL && video && videoReady && Number.isFinite(video.duration) && video.duration > 0) {
        const targetTime = p * video.duration;
        if (Math.abs(video.currentTime - targetTime) > 0.03) {
          video.currentTime = targetTime;
        }
        if (drawCoverImage(video, w, h)) {
          ctx.fillStyle = 'rgba(5, 8, 22, 0.34)';
          ctx.fillRect(0, 0, w, h);
        }
      } else if (CUSTOM_FRAMES_CONFIG.enabled && frames.length > 0) {
        // Priority 2: Custom image frame sequence
        const idx = Math.min(frames.length - 1, Math.floor(p * (frames.length - 1)));
        const frameImg = frames[idx];
        if (frameImg && frameImg.complete && drawCoverImage(frameImg, w, h)) {
          ctx.fillStyle = 'rgba(5, 8, 22, 0.3)';
          ctx.fillRect(0, 0, w, h);
        } else {
          drawProceduralScene(p, w, h);
        }
      } else {
        // Default: Built-in cinematic procedural canvas scene
        drawProceduralScene(p, w, h);
      }

      // Reveal minimal editorial story beats smoothly with opacity + translateY
      const seg = 1 / STORY_BEATS.length;
      beatRefs.current.forEach((el, idx) => {
        if (!el) return;
        const start = idx * seg;
        const end = start + seg;
        const center = start + seg * 0.5;
        let opacity = 0;
        let yOffset = 28;

        if (p >= start - 0.04 && p <= end + 0.04) {
          const dist = Math.abs(p - center) / (seg * 0.56);
          opacity = Math.max(0, Math.min(1, 1 - Math.pow(dist, 1.85)));
          yOffset = p < center ? (center - p) * 90 : (p - center) * -60;
        }
        el.style.opacity = opacity.toFixed(3);
        el.style.transform = `translate3d(0, ${yOffset.toFixed(1)}px, 0)`;
      });

      if (p >= 0.85 && !storyAwardedRef.current) {
        storyAwardedRef.current = true;
        trackDailyAction('scroll_story', 1);
        unlockAchievement('ach-story-scroll');
      }
    };

    renderProgress(0);

    if (prefersReducedMotion) {
      // Static calm render for reduced-motion preference
      renderProgress(0.62);
      const firstBeat = beatRefs.current[2];
      if (firstBeat) {
        firstBeat.style.opacity = '1';
        firstBeat.style.transform = 'none';
      }
      window.addEventListener('resize', resizeCanvas, { passive: true });
      return () => {
        window.removeEventListener('resize', resizeCanvas);
      };
    }

    // Smooth scrolling via Lenis while on Home (cleaned up on unmount so other views stay native)
    let lenis: Lenis | null = null;
    let rafId = 0;
    try {
      lenis = new Lenis({
        duration: 1.05,
        smoothWheel: true,
        touchMultiplier: 1.2,
      });
      lenis.on('scroll', ScrollTrigger.update);
      const raf = (time: number) => {
        lenis?.raf(time);
        rafId = window.requestAnimationFrame(raf);
      };
      rafId = window.requestAnimationFrame(raf);
    } catch {
      lenis = null;
    }

    const trigger = ScrollTrigger.create({
      trigger: track,
      start: 'top top',
      end: 'bottom bottom',
      scrub: 0.35,
      onUpdate: (self) => renderProgress(self.progress),
    });

    const onResize = () => {
      resizeCanvas();
      renderProgress(trigger.progress);
      ScrollTrigger.refresh();
    };
    window.addEventListener('resize', onResize, { passive: true });

    return () => {
      window.removeEventListener('resize', onResize);
      trigger.kill();
      if (rafId) window.cancelAnimationFrame(rafId);
      if (lenis) lenis.destroy();
    };
  }, [prefersReducedMotion, unlockAchievement, videoReady]);

  return (
    <section
      ref={trackRef}
      aria-label="Nossa história em movimento"
      className="relative -mx-3 sm:-mx-6 lg:-mx-8 mt-6 rounded-[32px] overflow-x-clip"
      style={{ height: prefersReducedMotion ? '100vh' : '400vh' }}
    >
      {/* Hidden video element used exclusively when CUSTOM_VIDEO_URL is filled */}
      {CUSTOM_VIDEO_URL && (
        <video
          ref={videoRef}
          src={CUSTOM_VIDEO_URL}
          muted
          playsInline
          preload="auto"
          crossOrigin="anonymous"
          onLoadedMetadata={() => setVideoReady(true)}
          className="hidden"
          aria-hidden="true"
        />
      )}

      {/* Pinned 100vh Cinema Viewport */}
      <div className="sticky top-0 w-full h-[100dvh] overflow-hidden bg-[#050816] rounded-[32px]">
        <canvas
          ref={canvasRef}
          className="absolute inset-0 w-full h-full block"
          aria-hidden="true"
        />

        {/* Minimal hairline progress filament at bottom edge */}
        <div className="absolute bottom-20 lg:bottom-8 left-8 right-8 h-px bg-white/15 overflow-hidden pointer-events-none">
          <div
            ref={progressBarRef}
            className="h-full w-full origin-left bg-gradient-to-r from-[#c084fc] via-[#f472b6] to-[#fde68a]"
            style={{ transform: 'scaleX(0)' }}
          />
        </div>

        {/* Minimalist Editorial Copy Layers (No boxes, no thick borders) */}
        <div className="relative z-10 w-full h-full max-w-4xl mx-auto px-6 sm:px-12 flex items-center justify-center pointer-events-none">
          {STORY_BEATS.map((beat, idx) => {
            const alignClass =
              beat.align === 'left'
                ? 'items-start text-left mr-auto'
                : beat.align === 'right'
                ? 'items-end text-right ml-auto'
                : 'items-center text-center mx-auto';

            return (
              <div
                key={beat.id}
                ref={(el) => {
                  beatRefs.current[idx] = el;
                }}
                style={{ opacity: idx === 0 ? 1 : 0 }}
                className={`absolute inset-x-6 sm:inset-x-12 flex flex-col max-w-xl ${alignClass} will-change-[transform,opacity]`}
              >
                <span className="text-[11px] sm:text-xs uppercase tracking-[0.22em] text-amber-200/85 font-sans mb-3">
                  {beat.eyebrow}
                </span>
                <h3
                  className="text-3xl sm:text-5xl text-white font-semibold leading-[1.12] tracking-tight drop-shadow-[0_4px_24px_rgba(0,0,0,0.55)]"
                  style={{ fontFamily: "'Cormorant Garamond', 'Playfair Display', serif" }}
                >
                  {beat.title}
                </h3>
                <p className="mt-4 text-sm sm:text-base text-purple-100/85 font-sans leading-relaxed max-w-md drop-shadow-[0_2px_12px_rgba(0,0,0,0.5)]">
                  {beat.body}
                </p>
              </div>
            );
          })}
        </div>

        {/* Quiet scroll cue */}
        <div className="absolute bottom-24 lg:bottom-11 right-8 text-[10px] uppercase tracking-[0.2em] text-white/55 font-sans pointer-events-none">
          Role devagar
        </div>
      </div>
    </section>
  );
};
