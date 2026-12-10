import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Heart, Lock, Sparkles, ArrowRight } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { getCouplePhotoUrl, REAL_PHOTO_SLOTS } from '../data/mediaAssets';

export const LoginScreen: React.FC = () => {
  const { unlockWithPasscode, config, photos, triggerHeartExplosion } = useApp();
  const [passcode, setPasscode] = useState('');
  const [error, setError] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const coverPhoto = getCouplePhotoUrl(photos, 0);\n  const wallpaperVideoUrl = import.meta.env.VITE_LOGIN_WALLPAPER_URL?.trim();\n  const [wallpaperVideoFailed, setWallpaperVideoFailed] = useState(false);

  const handleUnlock = (overridePass?: string) => {
    const input = (overridePass !== undefined ? overridePass : passcode).trim();
    if (!input) {
      
      setError(true);
      return;
    }

    setIsSubmitting(true);
    setError(false);

    setTimeout(() => {
      const res = unlockWithPasscode(input);
      if (res.ok) {
        
        if (res.role !== 'gabriel_spectator') {
          triggerHeartExplosion(0.5, 0.5);
        }
      } else {
        
        setError(true);
        setIsSubmitting(false);
        setPasscode('');
      }
    }, 240);
  };

  const handleKeyPress = (num: string) => {
    if (isSubmitting) return;
    
    if (error) setError(false);
    if (passcode.length < 6) {
      const next = passcode + num;
      setPasscode(next);
      // Hidden creator spectator code triggers silently at 4 digits; regular PIN triggers at 6 digits
      if ((config.creatorPasscode && next === config.creatorPasscode) || next.length === 6) {
        handleUnlock(next);
      }
    }
  };

  const handleDelete = () => {
    if (isSubmitting) return;
    
    setPasscode((prev) => prev.slice(0, -1));
    setError(false);
  };

  return (
    <div
      id="login-screen"
      className="login-screen-shell fixed inset-0 z-40 flex items-center justify-center px-4 py-8 select-none overflow-y-auto"
    >
      <div className="login-backdrop" aria-hidden="true">
        {wallpaperVideoUrl && !wallpaperVideoFailed ? (
          <>
            <video
              className="login-wallpaper-video login-wallpaper-video--ambient"
              src={wallpaperVideoUrl}
              autoPlay
              muted
              loop
              playsInline
              preload="metadata"
              tabIndex={-1}
              onError={() => setWallpaperVideoFailed(true)}
            />
            <video
              className="login-wallpaper-video login-wallpaper-video--full"
              src={wallpaperVideoUrl}
              autoPlay
              muted
              loop
              playsInline
              preload="metadata"
              tabIndex={-1}
              aria-hidden="true"
            />
          </>
        ) : coverPhoto ? (
          <img src={coverPhoto} alt="" />
        ) : null}
      </div>
      <div className="login-backdrop-shade" aria-hidden="true" />
      <div aria-hidden="true" className="pointer-events-none absolute -left-28 -top-24 h-[26rem] w-[26rem] rounded-full" style={{ background: 'radial-gradient(circle, rgba(55,130,255,.24), transparent 68%)' }} />
      <div aria-hidden="true" className="pointer-events-none absolute -bottom-44 -right-24 h-[30rem] w-[30rem] rounded-full" style={{ background: 'radial-gradient(circle, rgba(143,76,255,.22), transparent 70%)' }} />

      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.6, ease: 'easeOut' }}
        className="login-card w-full max-w-sm rounded-[2rem] p-6 md:p-8 text-center relative z-10 my-auto"
      >
        {/* Real Couple Portrait or Glowing Heart Badge */}
        <div className="relative mx-auto w-20 h-20 mb-4">
          <div className="w-20 h-20 rounded-full p-1 bg-gradient-to-tr from-sky-300 via-violet-400 to-amber-200 shadow-[0_0_32px_rgba(139,111,255,0.42)] overflow-hidden flex items-center justify-center bg-[#101525]">
            {getCouplePhotoUrl(photos, 0) ? (
              <img
                src={coverPhoto || undefined}
                alt="Gabriel e Samella"
                className="w-full h-full object-cover rounded-full"
              />
            ) : (
              <Heart className="w-9 h-9 text-[#d6c08e] fill-amber-300/40 animate-pulse" />
            )}
          </div>
          <div className="absolute -bottom-1 -right-1 w-7 h-7 rounded-full bg-[#11172b] border border-violet-200/50 flex items-center justify-center shadow-[0_5px_18px_rgba(0,0,0,.45)]">
            <Heart className="w-3.5 h-3.5 text-amber-200 fill-amber-200 animate-pulse" />
          </div>
        </div>

        {/* Title */}
        <h1 className="font-romantic text-5xl text-white neon-title-glow mb-1">
          Nosso Mundo <span className="text-amber-200">♡</span>
        </h1>
        <p className="text-[10px] uppercase tracking-[0.32em] text-sky-100/65 mb-3">Um universo só nosso</p>
        <p className="text-sm text-slate-200/80 mb-6">
          Bem-vinda, minha princesa <strong className="text-amber-200">{config.partnerName}</strong>
        </p>

        {/* 6 Passcode Circles */}
        <div className="flex justify-center items-center gap-2.5 mb-6">
          {[0, 1, 2, 3, 4, 5].map((idx) => {
            const isFilled = passcode.length > idx;
            return (
              <motion.div
                key={idx}
                animate={
                  error
                    ? { x: [-10, 10, -8, 8, -4, 4, 0] }
                    : { scale: isFilled ? [1, 1.25, 1] : 1 }
                }
                transition={{ duration: 0.3 }}
                className={`w-3.5 h-3.5 rounded-full border transition-all duration-200 ${
                  isFilled
                    ? 'bg-gradient-to-br from-sky-200 via-violet-300 to-amber-200 border-white shadow-[0_0_16px_rgba(167,139,250,.7)]'
                    : 'bg-slate-950/80 border-white/25'
                }`}
              />
            );
          })}
        </div>

        {/* Error message */}
        <AnimatePresence>
          {error && (
            <motion.p
              initial={{ opacity: 0, y: -6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="text-xs text-rose-100 mb-4 bg-rose-950/55 py-1.5 px-3 rounded-lg border border-rose-300/25"
            >
              Senha incorreta! Dica: a data especial do nosso amor ♡
            </motion.p>
          )}
        </AnimatePresence>

        {/* Numeric Keypad */}
        <div className="grid grid-cols-3 gap-2.5 mb-6 max-w-[240px] mx-auto">
          {['1', '2', '3', '4', '5', '6', '7', '8', '9'].map((num) => (
            <button
              key={num}
              type="button"
              id={`keypad-${num}`}
              onClick={() => handleKeyPress(num)}
              className="login-keypad-key h-12 rounded-2xl flex items-center justify-center text-lg font-semibold text-white active:scale-[.94] transition-all cursor-pointer"
            >
              {num}
            </button>
          ))}
          <button
            type="button"
            id="keypad-clear"
            onClick={handleDelete}
            className="login-keypad-action h-12 rounded-2xl flex items-center justify-center text-xs font-semibold text-slate-200 active:scale-[.94] transition-all cursor-pointer"
          >
            Apagar
          </button>
          <button
            type="button"
            id="keypad-0"
            onClick={() => handleKeyPress('0')}
            className="login-keypad-key h-12 rounded-2xl flex items-center justify-center text-lg font-semibold text-white active:scale-[.94] transition-all cursor-pointer"
          >
            0
          </button>
          <button
            type="button"
            id="keypad-confirm"
            onClick={() => handleUnlock()}
            title="Confirmar senha"
            className="login-keypad-confirm h-12 rounded-2xl flex items-center justify-center text-xs font-bold text-white active:scale-[.94] transition-all cursor-pointer"
          >
            OK ♡
          </button>
        </div>

        {/* Unlock Submit Button */}
        <button
          type="button"
          id="btn-direct-login"
          onClick={() => handleUnlock()}
          disabled={isSubmitting}
          className="login-enter-button w-full py-3.5 px-4 rounded-2xl text-white font-semibold text-sm flex items-center justify-center gap-2 active:scale-[.98] transition-all cursor-pointer"
        >
          <Sparkles className="w-4 h-4 text-amber-100" />
          <span>Entrar no Nosso Mundo</span>
          <ArrowRight className="w-4 h-4 text-white/80" />
        </button>

        <p className="text-[11px] text-slate-300/65 mt-4 flex items-center justify-center gap-1">
          <Lock className="w-3 h-3 text-sky-200/80" />
          Acesso privado e exclusivo para Samella & Gabriel
        </p>
      </motion.div>
    </div>
  );
};
