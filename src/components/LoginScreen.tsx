import React, { useEffect, useMemo, useRef, useState } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'motion/react';
import {
  ArrowRight,
  Check,
  Eye,
  EyeOff,
  HelpCircle,
  Lock,
  Sparkles,
  X,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { ViewerRole } from '../types';
import { LoginRoomBackdrop } from './LoginRoomBackdrop';

const InfinityCrownEmblem: React.FC<{ approved?: boolean }> = ({ approved }) => (
  <svg
    viewBox="0 0 120 76"
    className="w-20 h-14 mx-auto overflow-visible"
    aria-hidden="true"
  >
    <defs>
      <linearGradient id="nmGoldGrad" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#fde68a" />
        <stop offset="50%" stopColor="#e8c589" />
        <stop offset="100%" stopColor="#f472b6" />
      </linearGradient>
      <linearGradient id="nmInfGrad" x1="0%" y1="0%" x2="100%" y2="0%">
        <stop offset="0%" stopColor="#c084fc" />
        <stop offset="50%" stopColor="#f472b6" />
        <stop offset="100%" stopColor="#60a5fa" />
      </linearGradient>
      <filter id="nmGlow" x="-30%" y="-30%" width="160%" height="160%">
        <feGaussianBlur stdDeviation="2.4" result="blur" />
        <feMerge>
          <feMergeNode in="blur" />
          <feMergeNode in="SourceGraphic" />
        </feMerge>
      </filter>
    </defs>

    {/* Royal Crown */}
    <motion.g
      animate={approved ? { y: -3, scale: 1.06 } : { y: [0, -1.6, 0] }}
      transition={
        approved
          ? { duration: 0.45, ease: 'easeOut' }
          : { duration: 3.6, repeat: Infinity, ease: 'easeInOut' }
      }
      filter="url(#nmGlow)"
    >
      <path
        d="M38 28 L42 11 L53 20 L60 6 L67 20 L78 11 L82 28 Z"
        fill="url(#nmGoldGrad)"
        fillOpacity={0.3}
        stroke="url(#nmGoldGrad)"
        strokeWidth="2.1"
        strokeLinejoin="round"
      />
      <circle cx="42" cy="9.5" r="2.2" fill="#fde68a" />
      <circle cx="60" cy="4.5" r="2.8" fill="#f9a8d4" />
      <circle cx="78" cy="9.5" r="2.2" fill="#fde68a" />
      <path
        d="M40 32 H80"
        stroke="url(#nmGoldGrad)"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
    </motion.g>

    {/* Intertwined Infinity Ribbon */}
    <motion.path
      d="M60 52 C49 38, 24 38, 24 52 C24 66, 49 66, 60 52 C71 38, 96 38, 96 52 C96 66, 71 66, 60 52 Z"
      fill="none"
      stroke="url(#nmInfGrad)"
      strokeWidth="3.8"
      strokeLinecap="round"
      filter="url(#nmGlow)"
      initial={{ pathLength: 0.25, opacity: 0.85 }}
      animate={{ pathLength: 1, opacity: 1 }}
      transition={{ duration: 1.15, ease: 'easeInOut' }}
    />

    {/* Center heart jewel */}
    <path
      d="M60 57.5 C57.5 55.5, 55.5 53.5, 55.5 51.5 C55.5 50, 56.7 48.8, 58.1 48.8 C59 48.8, 59.7 49.3, 60 50 C60.3 49.3, 61 48.8, 61.9 48.8 C63.3 48.8, 64.5 50, 64.5 51.5 C64.5 53.5, 62.5 55.5, 60 57.5 Z"
      fill="#f472b6"
      filter="url(#nmGlow)"
    />
  </svg>
);

const ButterflyGlyph: React.FC<{ className?: string }> = ({ className = 'w-5 h-5' }) => (
  <svg viewBox="0 0 36 32" className={className} aria-hidden="true">
    <path
      d="M18 16 C14 6, 4 5, 4 12 C4 16, 10 18, 17 17 C11 19, 7 24, 11 27 C14 29, 17 24, 18 18 Z"
      fill="currentColor"
      fillOpacity="0.65"
    />
    <path
      d="M18 16 C22 6, 32 5, 32 12 C32 16, 26 18, 19 17 C25 19, 29 24, 25 27 C22 29, 19 24, 18 18 Z"
      fill="currentColor"
      fillOpacity="0.82"
    />
    <path d="M18 9 V23" stroke="#fde68a" strokeWidth="1.4" strokeLinecap="round" />
  </svg>
);

export const LoginScreen: React.FC = () => {
  const { verifyPasscode, unlockWithPasscode, config, triggerHeartExplosion } = useApp();
  const prefersReducedMotion = useReducedMotion();

  const [passcode, setPasscode] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [status, setStatus] = useState<'idle' | 'checking' | 'approved' | 'error'>('idle');
  const [approvedRole, setApprovedRole] = useState<ViewerRole>('samella');
  const [showForgotModal, setShowForgotModal] = useState(false);
  const [isPortraitMode, setIsPortraitMode] = useState<boolean>(() =>
    typeof window !== 'undefined' ? window.innerWidth / Math.max(1, window.innerHeight) < 1.2 : false
  );

  const dustCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const cardRef = useRef<HTMLElement | null>(null);
  const btnRef = useRef<HTMLButtonElement | null>(null);

  // Clear-glass refraction map: generated at reduced resolution to keep mobile GPU/CPU cost low.
  useEffect(() => {
    const card = cardRef.current;
    const mapImage = document.getElementById('nm-clear-glass-map') as SVGImageElement | null;
    if (!card || !mapImage) return;

    const supportsSvgBackdrop =
      CSS.supports('backdrop-filter', 'url("#nm-clear-glass-filter") blur(1px)') ||
      CSS.supports('-webkit-backdrop-filter', 'url("#nm-clear-glass-filter") blur(1px)');
    if (!supportsSvgBackdrop) return;

    let resizeFrame = 0;
    let disposed = false;

    const renderMap = () => {
      if (disposed) return;
      const rect = card.getBoundingClientRect();
      if (rect.width < 2 || rect.height < 2) return;

      // Half-resolution displacement map avoids a full-size per-pixel loop on phones.
      const scale = Math.min(0.5, 420 / Math.max(rect.width, rect.height));
      const width = Math.max(1, Math.round(rect.width * scale));
      const height = Math.max(1, Math.round(rect.height * scale));
      const canvas = document.createElement('canvas');
      canvas.width = width;
      canvas.height = height;
      const context = canvas.getContext('2d');
      if (!context) return;

      const pixels = context.createImageData(width, height);
      const data = pixels.data;
      const edge = Math.max(5, Math.round(14 * scale));

      for (let y = 0; y < height; y += 1) {
        for (let x = 0; x < width; x += 1) {
          const dx = Math.min(x, width - 1 - x);
          const dy = Math.min(y, height - 1 - y);
          const distance = Math.min(dx, dy);
          const curve = distance < edge ? Math.pow(1 - distance / edge, 2) : 0;
          const index = (y * width + x) * 4;
          data[index] = Math.round(128 + (x < width / 2 ? -1 : 1) * curve * 72);
          data[index + 1] = Math.round(128 + (y < height / 2 ? -1 : 1) * curve * 72);
          data[index + 2] = 128;
          data[index + 3] = 255;
        }
      }

      context.putImageData(pixels, 0, 0);
      mapImage.setAttribute('width', String(width));
      mapImage.setAttribute('height', String(height));
      mapImage.setAttribute('href', canvas.toDataURL('image/png'));
      card.classList.add('nm-has-clear-refraction');
    };

    const scheduleRender = () => {
      window.cancelAnimationFrame(resizeFrame);
      resizeFrame = window.requestAnimationFrame(renderMap);
    };

    const observer = new ResizeObserver(scheduleRender);
    observer.observe(card);
    scheduleRender();

    return () => {
      disposed = true;
      observer.disconnect();
      window.cancelAnimationFrame(resizeFrame);
      card.classList.remove('nm-has-clear-refraction');
    };
  }, []);

  useEffect(() => {
    const onResize = () => {
      setIsPortraitMode(window.innerWidth / Math.max(1, window.innerHeight) < 1.2);
    };
    onResize();
    window.addEventListener('resize', onResize);
    window.addEventListener('orientationchange', onResize);
    return () => {
      window.removeEventListener('resize', onResize);
      window.removeEventListener('orientationchange', onResize);
    };
  }, []);

  const butterflies = useMemo(
    () => [
      { id: 'bf1', left: '14%', top: '12%', color: 'text-pink-300/72', dur: 11, dx: 20, dy: -12 },
      { id: 'bf2', left: '84%', top: '20%', color: 'text-purple-200/70', dur: 13, dx: -16, dy: -14 },
    ],
    []
  );

  // Subtle ambient firefly dust sparkles layered gently over the scene
  useEffect(() => {
    const canvas = dustCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId = 0;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    const resize = () => {
      canvas.width = window.innerWidth * dpr;
      canvas.height = window.innerHeight * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener('resize', resize);

    const count = prefersReducedMotion ? 18 : 38;
    const motes = Array.from({ length: count }, (_, i) => ({
      x: Math.random() * window.innerWidth,
      y: Math.random() * window.innerHeight,
      r: 0.7 + (i % 3) * 0.52,
      phase: Math.random() * Math.PI * 2,
      speed: 0.008 + Math.random() * 0.013,
      hue: i % 4 === 0 ? '#fde68a' : i % 3 === 0 ? '#f472b6' : '#d8b4fe',
    }));

    const render = () => {
      ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
      for (const s of motes) {
        if (!prefersReducedMotion) s.phase += s.speed;
        const alpha = 0.2 + (Math.sin(s.phase) + 1) * 0.28;
        ctx.globalAlpha = alpha;
        ctx.fillStyle = s.hue;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
      if (!prefersReducedMotion && !document.hidden) {
        animId = window.requestAnimationFrame(render);
      }
    };

    const onVisibility = () => {
      if (!document.hidden && !prefersReducedMotion) {
        window.cancelAnimationFrame(animId);
        animId = window.requestAnimationFrame(render);
      }
    };
    document.addEventListener('visibilitychange', onVisibility);
    render();

    return () => {
      window.removeEventListener('resize', resize);
      document.removeEventListener('visibilitychange', onVisibility);
      if (animId) window.cancelAnimationFrame(animId);
    };
  }, [prefersReducedMotion]);

  // Ambient liquid specular drift exclusively on the Login screen (lightweight GPU vars, respects reduced motion)
  useEffect(() => {
    const el = cardRef.current;
    if (!el || prefersReducedMotion) return;
    let frame = 0;
    let t = 0;
    let pointerActive = false;

    const onDown = () => {
      pointerActive = true;
    };
    const onUp = () => {
      pointerActive = false;
    };
    el.addEventListener('pointerenter', onDown);
    el.addEventListener('pointerleave', onUp);

    const drift = () => {
      if (!pointerActive && !document.hidden) {
        t += 0.012;
        const gx = 50 + Math.sin(t) * 28;
        const gy = 26 + Math.cos(t * 0.8) * 18;
        el.style.setProperty('--gx', `${gx.toFixed(1)}%`);
        el.style.setProperty('--gy', `${gy.toFixed(1)}%`);
        el.style.setProperty('--g-opacity', '0.55');
        el.style.setProperty('--tilt-x', `${(Math.sin(t * 0.65) * 1.4).toFixed(2)}deg`);
        el.style.setProperty('--tilt-y', `${(Math.cos(t * 0.55) * 1.8).toFixed(2)}deg`);
      }
      frame = window.requestAnimationFrame(drift);
    };
    frame = window.requestAnimationFrame(drift);
    return () => {
      el.removeEventListener('pointerenter', onDown);
      el.removeEventListener('pointerleave', onUp);
      window.cancelAnimationFrame(frame);
    };
  }, [prefersReducedMotion]);

  // Direct DOM pointer tracking (60fps GPU-only specular sheen + micro 3D tilt, zero React re-renders)
  const handleCardPointerMove = (e: React.PointerEvent<HTMLElement>) => {
    const el = cardRef.current;
    if (!el || prefersReducedMotion) return;
    const rect = el.getBoundingClientRect();
    const xPct = Math.max(0, Math.min(1, (e.clientX - rect.left) / Math.max(1, rect.width)));
    const yPct = Math.max(0, Math.min(1, (e.clientY - rect.top) / Math.max(1, rect.height)));
    el.style.setProperty('--gx', `${(xPct * 100).toFixed(1)}%`);
    el.style.setProperty('--gy', `${(yPct * 100).toFixed(1)}%`);
    el.style.setProperty('--g-opacity', '0.95');
    const tiltY = (xPct - 0.5) * 6;
    const tiltX = (0.5 - yPct) * 5;
    el.style.setProperty('--tilt-x', `${tiltX.toFixed(2)}deg`);
    el.style.setProperty('--tilt-y', `${tiltY.toFixed(2)}deg`);
  };

  const handleCardPointerLeave = () => {
    const el = cardRef.current;
    if (!el) return;
    el.style.setProperty('--g-opacity', '0.45');
    el.style.setProperty('--tilt-x', '0deg');
    el.style.setProperty('--tilt-y', '0deg');
  };

  const handleBtnPointerMove = (e: React.PointerEvent<HTMLButtonElement>) => {
    const el = btnRef.current;
    if (!el || prefersReducedMotion) return;
    const rect = el.getBoundingClientRect();
    const xPct = ((e.clientX - rect.left) / Math.max(1, rect.width)) * 100;
    const yPct = ((e.clientY - rect.top) / Math.max(1, rect.height)) * 100;
    el.style.setProperty('--bx', `${xPct.toFixed(1)}%`);
    el.style.setProperty('--by', `${yPct.toFixed(1)}%`);
    el.style.setProperty('--b-spot', '1');
  };

  const handleBtnPointerLeave = () => {
    btnRef.current?.style.setProperty('--b-spot', '0');
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (status === 'checking' || status === 'approved') return;

    const clean = passcode.trim();
    if (!clean) {
      setStatus('error');
      inputRef.current?.focus();
      return;
    }

    setStatus('checking');

    window.setTimeout(() => {
      const verified = verifyPasscode(clean);
      if (verified.ok && verified.role) {
        setApprovedRole(verified.role);
        setStatus('approved');
        window.setTimeout(
          () => {
            const unlocked = unlockWithPasscode(clean);
            if (unlocked.ok && unlocked.role !== 'gabriel_spectator') {
              triggerHeartExplosion(0.5, 0.5);
            }
          },
          prefersReducedMotion ? 320 : 1100
        );
      } else {
        setStatus('error');
        setPasscode('');
        inputRef.current?.focus();
      }
    }, 280);
  };

  return (
    <main
      id="login-screen"
      aria-label="Tela de login do Nosso Mundo"
      className={`fixed inset-0 z-40 w-full h-[100dvh] min-h-[100dvh] flex select-none bg-[#050816] overflow-hidden nm-liquid-stage ${
        isPortraitMode
          ? 'items-end justify-center px-4 pb-5 pt-4'
          : 'items-end justify-start px-5 pb-6 pt-5 lg:px-10 lg:pb-9'
      }`}
      style={{
        paddingTop: 'max(1rem, env(safe-area-inset-top, 1rem))',
        paddingBottom: 'max(1.25rem, env(safe-area-inset-bottom, 1.25rem))',
      }}
    >
      {/* Hidden SVG Optical Refraction Definition (used strictly on glass rim where supported) */}
      <svg width="0" height="0" className="absolute pointer-events-none" aria-hidden="true">
        <defs>
          <filter id="nm-clear-glass-filter" x="-8%" y="-8%" width="116%" height="116%" color-interpolation-filters="sRGB">
            <feImage id="nm-clear-glass-map" x="0" y="0" width="100%" height="100%" preserveAspectRatio="none" result="nm-glass-map" />
            <feDisplacementMap in="SourceGraphic" in2="nm-glass-map" scale="16" xChannelSelector="R" yChannelSelector="G" />
          </filter>
        </defs>
      </svg>

      {/* Official Couple Room Backdrop (Desktop full-bleed / Portrait seamless Canvas with zero side crops) */}
      <LoginRoomBackdrop isPortraitMode={isPortraitMode} />

      {/* Subtle Ambient Dust Canvas */}
      <canvas
        ref={dustCanvasRef}
        className="fixed inset-0 w-full h-full pointer-events-none"
        aria-hidden="true"
      />

      {/* Delicate Floating SVG Butterflies */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden" aria-hidden="true">
        {butterflies.map((bf) => (
          <motion.div
            key={bf.id}
            style={{ left: bf.left, top: bf.top }}
            className={`absolute ${bf.color} drop-shadow-[0_0_12px_rgba(244,114,182,0.55)]`}
            animate={
              prefersReducedMotion
                ? undefined
                : {
                    x: [0, bf.dx, 0],
                    y: [0, bf.dy, 0],
                    rotate: [-6, 8, -6],
                    opacity: [0.38, 0.88, 0.38],
                  }
            }
            transition={{
              duration: bf.dur,
              repeat: Infinity,
              ease: 'easeInOut',
            }}
          >
            <ButterflyGlyph className="w-5 h-5 sm:w-6 sm:h-6" />
          </motion.div>
        ))}
      </div>

      {/* Optical Liquid Glass Login Card (Single Password Only — Leaves Center Monitor Faces Unobstructed) */}
      <motion.div
        initial={{ opacity: 0, y: 24, scale: 0.96 }}
        animate={
          status === 'error'
            ? { opacity: 1, y: 0, scale: 1, x: [-8, 8, -6, 6, -3, 3, 0] }
            : status === 'approved'
              ? { opacity: 1, y: 0, scale: 1.02, x: 0 }
              : { opacity: 1, y: 0, scale: 1, x: 0 }
        }
        transition={{ duration: status === 'error' ? 0.36 : 0.65, ease: [0.22, 1, 0.36, 1] }}
        className={`relative z-10 w-full ${
          isPortraitMode ? 'max-w-[368px]' : 'max-w-[342px] xl:max-w-[360px]'
        }`}
      >
        <section
          ref={cardRef}
          aria-labelledby="login-heading"
          onPointerMove={handleCardPointerMove}
          onPointerLeave={handleCardPointerLeave}
          className="nm-liquid-card nm-luxury-login-card w-full max-h-[82dvh] overflow-y-auto px-5 py-4 sm:px-6 sm:py-5"
        >
          {/* Multi-layer Optical Glass Interiors */}
          <div className="nm-liquid-refract-rim" aria-hidden="true" />
          <div className="nm-liquid-meniscus" aria-hidden="true" />
          <div className="nm-liquid-grain" aria-hidden="true" />
          <div className="nm-login-prism-glow" aria-hidden="true" />
          <div className="nm-login-vfx-stars" aria-hidden="true" />
          <div className="nm-login-edge-glint" aria-hidden="true" />

          {/* Top luminous champagne-white hairline gleam */}
          <div
            className="absolute top-0 left-9 right-9 h-px bg-gradient-to-r from-transparent via-white/85 to-transparent pointer-events-none z-10"
            aria-hidden="true"
          />

          {/* Celebratory Approval Overlay */}
          <AnimatePresence>
            {status === 'approved' && (
              <motion.div
                role="status"
                aria-live="polite"
                initial={{ opacity: 0, scale: 0.94 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.42, ease: 'easeOut' }}
                className="absolute inset-0 z-30 bg-[#070316]/90 backdrop-blur-2xl flex flex-col items-center justify-center p-6 text-center rounded-[30px]"
              >
                <motion.div
                  initial={{ scale: 0.5, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ type: 'spring', stiffness: 320, damping: 20 }}
                  className="relative mb-4"
                >
                  <motion.div
                    animate={
                      prefersReducedMotion
                        ? undefined
                        : { scale: [1, 1.48, 1.75], opacity: [0.75, 0.25, 0] }
                    }
                    transition={{ duration: 1.05, ease: 'easeOut' }}
                    className="absolute inset-0 rounded-full border-2 border-[#e8c589]"
                  />
                  <div className="w-16 h-16 rounded-full bg-gradient-to-tr from-[#7c3aed] via-[#e11d74] to-[#e8c589] p-[2px] shadow-[0_0_38px_rgba(232,197,137,0.55)]">
                    <div className="w-full h-full rounded-full bg-[#0c051e] flex items-center justify-center">
                      <Check className="w-8 h-8 text-[#e8c589]" strokeWidth={2.6} />
                    </div>
                  </div>
                </motion.div>

                <p className="text-[11px] uppercase tracking-[0.2em] text-[#e8c589] font-semibold mb-1">
                  Chave Confirmada
                </p>
                <h2 className="font-serif text-xl text-white mb-1.5">Acesso Aprovado</h2>
                <p className="text-xs text-purple-100/90 leading-relaxed max-w-[240px]">
                  {approvedRole === 'gabriel_spectator'
                    ? `Bem-vindo de volta, ${config.myName || 'Gabriel'}. Abrindo nosso universo...`
                    : `Bem-vinda de volta, ${config.partnerName || 'Samella'} ♡`}
                </p>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Compact Header keeping content balanced & art unobstructed */}
          <div className="nm-luxury-login-heading relative z-10 text-center mb-3.5">
            <InfinityCrownEmblem approved={status === 'approved'} />

            <h1
              id="login-heading"
              className="font-romantic text-[36px] sm:text-[40px] text-white neon-title-glow leading-tight"
            >
              Nosso <span className="text-fuchsia-200">Mundo</span>{' '}
              <span className="text-pink-300">♡</span>
            </h1>
            <p className="text-[11px] text-purple-50/85 tracking-[0.14em] mt-0.5">
              Código · Amor · Eternidade
            </p>
            <p className="text-xs font-medium text-white/95 mt-1.5">
              Bem-vinda ao nosso cantinho ♡
            </p>
          </div>

          {/* Semantic HTML5 Single-Password Form (Zero Email / Zero Social Buttons) */}
          <form onSubmit={handleSubmit} noValidate className="relative z-10 space-y-3">
            <div className="space-y-1.5">
              <label htmlFor="login-single-password" className="sr-only">
                Sua senha
              </label>

              <div className="relative group">
                <div className="absolute left-3.5 top-1/2 -translate-y-1/2 text-purple-100/80 group-focus-within:text-[#fde68a] transition-colors pointer-events-none z-10">
                  <Lock className="w-4 h-4" />
                </div>

                <input
                  ref={inputRef}
                  id="login-single-password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  enterKeyHint="go"
                  aria-invalid={status === 'error'}
                  aria-describedby={status === 'error' ? 'login-error-msg' : undefined}
                  value={passcode}
                  onChange={(e) => {
                    setPasscode(e.target.value);
                    if (status === 'error') setStatus('idle');
                  }}
                  placeholder="Sua senha"
                  className="nm-liquid-input nm-luxury-login-input w-full min-h-[54px] pl-11 pr-12 py-3 rounded-2xl text-white placeholder:text-purple-100/65 text-sm tracking-wider"
                />

                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Ocultar senha' : 'Mostrar senha'}
                  className="absolute right-1.5 top-1/2 -translate-y-1/2 min-w-[44px] min-h-[44px] rounded-xl flex items-center justify-center text-purple-100/80 hover:text-white hover:bg-white/12 transition-colors cursor-pointer z-10"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>

              {/* Luminous progress filament */}
              <div className="h-[3px] w-full rounded-full bg-white/12 overflow-hidden">
                <motion.div
                  className="h-full bg-gradient-to-r from-[#c084fc] via-[#f472b6] to-[#fde68a]"
                  initial={false}
                  animate={{
                    width: `${Math.min(100, passcode.length * 16.7)}%`,
                    opacity: passcode.length > 0 ? 1 : 0.3,
                  }}
                  transition={{ duration: 0.2, ease: 'easeOut' }}
                />
              </div>
            </div>

            <AnimatePresence>
              {status === 'error' && (
                <motion.p
                  id="login-error-msg"
                  role="alert"
                  aria-live="polite"
                  initial={{ opacity: 0, y: -4 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -4 }}
                  className="text-xs text-rose-50 bg-rose-950/70 backdrop-blur-md border border-rose-300/45 rounded-xl px-3.5 py-2 text-center"
                >
                  Senha não reconhecida. Tente novamente ♡
                </motion.p>
              )}
            </AnimatePresence>

            {/* Convex Liquid Glass Submit Button */}
            <button
              ref={btnRef}
              type="submit"
              id="btn-direct-login"
              disabled={status === 'checking' || status === 'approved'}
              onPointerMove={handleBtnPointerMove}
              onPointerLeave={handleBtnPointerLeave}
              className="nm-liquid-btn nm-luxury-login-submit w-full min-h-[54px] text-white font-semibold text-sm tracking-wide flex items-center justify-center gap-2 cursor-pointer disabled:opacity-75"
            >
              {!prefersReducedMotion && (
                <motion.span
                  aria-hidden="true"
                  className="absolute inset-y-0 -left-1/2 w-1/2 bg-gradient-to-r from-transparent via-white/30 to-transparent skew-x-[-22deg] pointer-events-none"
                  animate={{ x: ['-100%', '340%'] }}
                  transition={{
                    duration: 3.1,
                    repeat: Infinity,
                    repeatDelay: 2.2,
                    ease: 'easeInOut',
                  }}
                />
              )}

              <Sparkles className="w-4 h-4 text-[#fde68a] relative z-10" />
              <span className="relative z-10">
                {status === 'checking' ? 'Validando chave...' : 'Entrar'}
              </span>
              <ArrowRight className="w-4 h-4 text-white/95 relative z-10" />
            </button>

            <div className="flex justify-center">
              <button
                type="button"
                onClick={() => setShowForgotModal(true)}
                className="min-h-[44px] px-4 py-1.5 rounded-xl text-xs font-medium text-white/85 hover:text-[#fde68a] hover:bg-white/10 flex items-center gap-1.5 transition-colors cursor-pointer"
              >
                <HelpCircle className="w-3.5 h-3.5 text-pink-200/90" />
                <span>Esqueceu sua senha?</span>
              </button>
            </div>
          </form>

          {/* Subtle footer attribution */}
          <p className="relative z-10 mt-1.5 pt-2 border-t border-white/18 text-[10.5px] text-white/75 text-center leading-snug">
            Feito com amor por {config.myName || 'Gabriel'} para{' '}
            {config.partnerName || 'Samella'} ♡
          </p>

          {/* Forgot Password Glass Sheet */}
          <AnimatePresence>
            {showForgotModal && (
              <motion.div
                role="dialog"
                aria-modal="true"
                aria-labelledby="forgot-title"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="absolute inset-0 z-40 bg-[#070316]/94 backdrop-blur-2xl p-5 flex flex-col justify-between text-center rounded-[30px]"
              >
                <div className="flex justify-end">
                  <button
                    type="button"
                    onClick={() => setShowForgotModal(false)}
                    aria-label="Fechar ajuda de senha"
                    className="min-w-[44px] min-h-[44px] rounded-full bg-white/10 border border-white/20 flex items-center justify-center text-purple-100 hover:text-white cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                <div className="space-y-2.5 my-auto px-1">
                  <div className="w-11 h-11 rounded-2xl mx-auto bg-gradient-to-tr from-[#7c3aed]/40 to-[#e11d74]/40 border border-[#e8c589]/45 flex items-center justify-center">
                    <HelpCircle className="w-5 h-5 text-[#e8c589]" />
                  </div>
                  <h2 id="forgot-title" className="font-serif text-lg text-white">
                    Lembrando nossa chave
                  </h2>
                  <p className="text-xs text-purple-100/85 leading-relaxed">
                    Por segurança, a senha não aparece na tela. Dica carinhosa: tente a data especial que marcou o começo da nossa história, ou fale com {config.myName || 'Gabriel'} para receber o código.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    setShowForgotModal(false);
                    inputRef.current?.focus();
                  }}
                  className="nm-liquid-btn w-full min-h-[46px] text-white text-xs font-semibold cursor-pointer"
                >
                  Voltar e digitar a senha
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </section>
      </motion.div>
    </main>
  );
};
