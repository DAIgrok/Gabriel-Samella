import React, { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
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
    eyebrow: 'Logo ali perto',
    title: 'Ter você como vizinha virou a minha melhor sorte.',
    body: 'No meio de São Norberto inteiro, o destino acertou em colocar a gente tão perto.',
    align: 'right',
  },
  {
    id: 'beat-3',
    eyebrow: 'No meio dos dias comuns',
    title: 'Você virou a minha parte favorita da rotina.',
    body: 'Uma risada aleatória, uma foto boba, uma conversa que estica até a madrugada.',
    align: 'center',
  },
  {
    id: 'beat-4',
    eyebrow: 'Sem filtro e sem ensaio',
    title: 'Do seu lado eu posso simplesmente ser eu.',
    body: 'A gente brinca, reclama do dia, fala besteira e ainda assim se entende no olhar.',
    align: 'left',
  },
  {
    id: 'beat-5',
    eyebrow: 'Os nossos rolês',
    title: 'Um lanche simples vira memória grande com você.',
    body: 'Shopping, cinema, uma volta sem pressa — o lugar nunca foi o mais importante.',
    align: 'right',
  },
  {
    id: 'beat-6',
    eyebrow: 'Pequenos detalhes',
    title: 'Até ida ao mercado vira história pra contar.',
    body: 'Escolhendo besteira, rindo à toa nos corredores e fingindo que a gente é maduro.',
    align: 'center',
  },
  {
    id: 'beat-7',
    eyebrow: 'Seu sorriso',
    title: 'É a cena mais bonita que eu conheço.',
    body: 'Principalmente quando você tenta ficar séria e perde a linha dois segundos depois.',
    align: 'left',
  },
  {
    id: 'beat-8',
    eyebrow: 'Madrugadas e mensagens',
    title: 'A gente nunca fica sem assunto de verdade.',
    body: 'Sempre aparece mais uma fofoca, mais um meme, mais um “ei, olha isso aqui”.',
    align: 'right',
  },
  {
    id: 'beat-9',
    eyebrow: 'As nossas pérolas',
    title: 'Metade das minhas risadas tem a sua culpa.',
    body: 'Coisa que mais ninguém ia entender, mas entre nós vira piada eterna.',
    align: 'center',
  },
  {
    id: 'beat-10',
    eyebrow: 'Quando o dia pesa',
    title: 'Você deixa tudo mais leve sem nem perceber.',
    body: 'Às vezes bastam cinco minutos perto de você pra eu esquecer o resto inteiro.',
    align: 'left',
  },
  {
    id: 'beat-11',
    eyebrow: 'Sua presença',
    title: 'Meu lugar favorito não é um ponto no mapa.',
    body: 'É qualquer calçada, qualquer banco, qualquer sala onde você esteja junto.',
    align: 'right',
  },
  {
    id: 'beat-12',
    eyebrow: 'Nossas músicas',
    title: 'Tem som que agora só me lembra a gente.',
    body: 'Basta tocar os primeiros segundos pra você aparecer na minha cabeça.',
    align: 'center',
  },
  {
    id: 'beat-13',
    eyebrow: 'O que eu admiro',
    title: 'Eu reparo no jeito bonito que você cuida das coisas.',
    body: 'No seu carinho, na sua força, nas pequenas atitudes que valem muito mais que discurso.',
    align: 'left',
  },
  {
    id: 'beat-14',
    eyebrow: 'Crescendo juntos',
    title: 'A gente ainda está descobrindo o mundo lado a lado.',
    body: 'Aprendendo com cada erro, comemorando cada passo e ficando mais forte a cada mês.',
    align: 'right',
  },
  {
    id: 'beat-15',
    eyebrow: 'Sem prometer impossível',
    title: 'O que eu tenho para te oferecer é de verdade.',
    body: 'Lealdade, paciência, respeito, ombro amigo e um abraço que sempre vai te esperar.',
    align: 'center',
  },
  {
    id: 'beat-16',
    eyebrow: 'Cada pedacinho desse site',
    title: 'Eu fiz pensando no seu jeito de sorrir.',
    body: 'Cada cor, cada carta, cada surpresa aqui é só um jeito de guardar o que eu sinto.',
    align: 'left',
  },
  {
    id: 'beat-17',
    eyebrow: 'Mesmo longe das viagens caras',
    title: 'A melhor fase já está acontecendo agora.',
    body: 'A gente não precisa esperar o futuro perfeito pra aproveitar o que já construiu.',
    align: 'right',
  },
  {
    id: 'beat-18',
    eyebrow: '24 de dezembro',
    title: 'Hoje o dia é todo seu.',
    body: 'Que você nunca esqueça o quanto ilumina a minha vida só por existir do jeitinho que é.',
    align: 'center',
  },
  {
    id: 'beat-19',
    eyebrow: 'O meu pedido mais simples',
    title: 'Que a gente continue se escolhendo nos dias bons e nos difíceis.',
    body: 'Que nunca falte conversa sincera, risada boba e vontade de estar perto.',
    align: 'left',
  },
  {
    id: 'beat-20',
    eyebrow: 'Daqui para frente',
    title: 'Ainda temos muita coisa bonita para viver juntos.',
    body: 'Esse espaço é só o começo. O melhor mesmo acontece fora da tela, lado a lado — eu te amo, Samella ♡',
    align: 'center',
  },
];

const TOTAL_BEATS = STORY_BEATS.length;
const SCROLL_TRACK_VH = TOTAL_BEATS * 85;

export const HomeScrollytelling: React.FC = () => {
  const prefersReducedMotion = useReducedMotion();
  const { unlockAchievement } = useApp();

  const trackRef = useRef<HTMLElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const beatRefs = useRef<(HTMLDivElement | null)[]>([]);
  const progressBarRef = useRef<HTMLDivElement | null>(null);
  const counterRef = useRef<HTMLSpanElement | null>(null);
  const cueRef = useRef<HTMLSpanElement | null>(null);
  const storyAwardedRef = useRef(false);
  const lastBeatIdxRef = useRef(-1);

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
      // Deep velvet sky breathing gently across 4 romantic moods over the 20 chapters
      const wave = Math.sin(p * Math.PI * 2);
      const sky = ctx.createLinearGradient(0, 0, 0, h);
      sky.addColorStop(0, `rgba(5, 8, 22, 1)`);
      sky.addColorStop(
        0.55,
        `rgba(${Math.round(24 + p * 28 + wave * 8)}, ${Math.round(8 + p * 10)}, ${Math.round(46 + (1 - p) * 18)}, 1)`
      );
      sky.addColorStop(
        1,
        `rgba(${Math.round(32 + p * 64)}, ${Math.round(10 + p * 16)}, ${Math.round(52 + Math.cos(p * Math.PI) * 20)}, 1)`
      );
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, w, h);

      // Luminous drifting aurora orbs driven directly by scroll progress
      const cx = w * 0.5;
      const cy = h * (0.56 - Math.sin(p * Math.PI) * 0.08);
      const orb1X = cx + Math.sin(p * Math.PI * 4) * w * 0.2;
      const orb1Y = cy - h * 0.08 + Math.cos(p * Math.PI * 3) * h * 0.05;
      const orb1 = ctx.createRadialGradient(
        orb1X,
        orb1Y,
        0,
        orb1X,
        orb1Y,
        Math.max(w, h) * (0.34 + p * 0.1)
      );
      orb1.addColorStop(0, 'rgba(225, 29, 116, 0.34)');
      orb1.addColorStop(0.45, 'rgba(124, 58, 237, 0.22)');
      orb1.addColorStop(1, 'rgba(5, 8, 22, 0)');
      ctx.fillStyle = orb1;
      ctx.fillRect(0, 0, w, h);

      const orb2X = cx - Math.cos(p * Math.PI * 3) * w * 0.22;
      const orb2Y = cy + h * 0.12;
      const orb2 = ctx.createRadialGradient(
        orb2X,
        orb2Y,
        0,
        orb2X,
        orb2Y,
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
        const sy = ((s.y - p * s.depth * 1.4) % 1 + 1) % 1 * h;
        const alpha = 0.25 + 0.55 * (0.5 + 0.5 * Math.sin(s.twinkle + p * 22));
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
        const radius = minDim * (0.16 + i * 0.11 + Math.sin(p * Math.PI) * 0.06);
        ctx.strokeStyle =
          i === 1
            ? `rgba(232, 197, 137, ${(0.14 + p * 0.18).toFixed(3)})`
            : `rgba(244, 114, 182, ${(0.11 + p * 0.14).toFixed(3)})`;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.ellipse(
          0,
          0,
          radius,
          radius * (0.64 + Math.sin(p * Math.PI * 3 + i) * 0.12),
          p * 1.4 * (i % 2 === 0 ? 1 : -1),
          0,
          Math.PI * 2
        );
        ctx.stroke();
      }

      // Luminous constellation heart unfolding smoothly across the 20 chapters
      const pulse = p > 0.9 ? 1 + Math.sin((p - 0.9) * Math.PI * 10) * 0.035 : 1;
      const heartScale = minDim * 0.0082 * (0.55 + p * 0.58) * pulse;
      const drawAmt = Math.max(0.06, Math.min(1, p * 1.08));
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
      ctx.strokeStyle = `rgba(253, 230, 138, ${(0.18 + p * 0.56).toFixed(3)})`;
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

      const activeIdx = Math.min(TOTAL_BEATS - 1, Math.floor(p * TOTAL_BEATS));
      if (activeIdx !== lastBeatIdxRef.current) {
        lastBeatIdxRef.current = activeIdx;
        if (counterRef.current) {
          counterRef.current.textContent = `${String(activeIdx + 1).padStart(2, '0')} / ${TOTAL_BEATS}`;
        }
        if (cueRef.current) {
          cueRef.current.textContent =
            activeIdx === TOTAL_BEATS - 1 ? 'Eu te amo ♡' : 'Role devagar';
        }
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

      // Proportional reveal window so only one chapter is crisp at a time across all 20 pages
      const seg = 1 / TOTAL_BEATS;
      beatRefs.current.forEach((el, idx) => {
        if (!el) return;
        const center = idx * seg + seg * 0.5;
        let opacity = 0;
        let yOffset = 24;

        if (idx === 0 && p <= center) {
          opacity = 1;
          yOffset = 0;
        } else if (idx === TOTAL_BEATS - 1 && p >= center) {
          opacity = 1;
          yOffset = 0;
        } else {
          const norm = Math.abs(p - center) / (seg * 0.5);
          if (norm <= 1.06) {
            if (norm <= 0.32) {
              opacity = 1;
            } else {
              const t = Math.min(1, (norm - 0.32) / (1.06 - 0.32));
              opacity = Math.pow(1 - t, 1.65);
            }
            yOffset = (p < center ? 1 : -1) * Math.min(1, norm) * 28;
          }
        }

        if (opacity <= 0.005) {
          if (el.style.visibility !== 'hidden') {
            el.style.opacity = '0';
            el.style.visibility = 'hidden';
          }
        } else {
          el.style.visibility = 'visible';
          el.style.opacity = opacity.toFixed(3);
          el.style.transform = `translate3d(0, ${yOffset.toFixed(1)}px, 0)`;
        }
      });

      if (p >= 0.85 && !storyAwardedRef.current) {
        storyAwardedRef.current = true;
        trackDailyAction('scroll_story', 1);
        unlockAchievement('ach-story-scroll');
      }
    };

    if (prefersReducedMotion) {
      drawProceduralScene(0.62, canvas.clientWidth || window.innerWidth, canvas.clientHeight || window.innerHeight);
      const onResizeCalm = () => {
        resizeCanvas();
        drawProceduralScene(0.62, canvas.clientWidth || window.innerWidth, canvas.clientHeight || window.innerHeight);
      };
      window.addEventListener('resize', onResizeCalm, { passive: true });
      return () => {
        window.removeEventListener('resize', onResizeCalm);
      };
    }

    renderProgress(0);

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
    };
  }, [prefersReducedMotion, unlockAchievement, videoReady]);

  if (prefersReducedMotion) {
    return (
      <section
        ref={trackRef}
        aria-label="Nossa história em 20 capítulos"
        className="relative -mx-3 sm:-mx-6 lg:-mx-8 mt-6 rounded-[32px] overflow-hidden bg-[#050816]"
      >
        <canvas
          ref={canvasRef}
          className="absolute inset-0 w-full h-full block pointer-events-none opacity-65"
          aria-hidden="true"
        />
        <div className="relative z-10 max-w-4xl mx-auto px-6 sm:px-12 py-16 space-y-20">
          {STORY_BEATS.map((beat, idx) => {
            const alignClass =
              beat.align === 'left'
                ? 'items-start text-left mr-auto'
                : beat.align === 'right'
                ? 'items-end text-right ml-auto'
                : 'items-center text-center mx-auto';

            return (
              <div key={beat.id} className={`flex flex-col max-w-xl ${alignClass}`}>
                <span className="text-[11px] sm:text-xs uppercase tracking-[0.22em] text-amber-200/85 font-sans mb-3">
                  {String(idx + 1).padStart(2, '0')} / {TOTAL_BEATS} · {beat.eyebrow}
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
      </section>
    );
  }

  return (
    <section
      ref={trackRef}
      aria-label="Nossa história em movimento"
      className="relative -mx-3 sm:-mx-6 lg:-mx-8 mt-6 rounded-[32px] overflow-x-clip"
      style={{ height: `${SCROLL_TRACK_VH}vh` }}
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
                style={{ opacity: idx === 0 ? 1 : 0, visibility: idx === 0 ? 'visible' : 'hidden' }}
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

        {/* Quiet chapter counter (left) & scroll cue (right) */}
        <span
          ref={counterRef}
          className="absolute bottom-24 lg:bottom-11 left-8 text-[10px] tracking-[0.2em] text-white/55 font-mono tabular-nums pointer-events-none"
        >
          01 / {TOTAL_BEATS}
        </span>
        <span
          ref={cueRef}
          className="absolute bottom-24 lg:bottom-11 right-8 text-[10px] uppercase tracking-[0.2em] text-white/55 font-sans pointer-events-none"
        >
          Role devagar
        </span>
      </div>
    </section>
  );
};
