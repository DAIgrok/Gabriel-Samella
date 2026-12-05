import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Heart, Lock, Sparkles, ArrowRight } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { soundEngine } from '../utils/audioSynth';
import { getCouplePhotoUrl, REAL_PHOTO_SLOTS } from '../data/mediaAssets';

export const LoginScreen: React.FC = () => {
  const { unlockWithPasscode, config, photos, triggerHeartExplosion } = useApp();
  const [passcode, setPasscode] = useState('');
  const [error, setError] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const coverPhoto = getCouplePhotoUrl(photos, 0);

  const handleUnlock = (overridePass?: string) => {
    const input = (overridePass !== undefined ? overridePass : passcode).trim();
    if (!input) {
      soundEngine.playHeartPop();
      setError(true);
      return;
    }

    setIsSubmitting(true);
    setError(false);

    setTimeout(() => {
      const res = unlockWithPasscode(input);
      if (res.ok) {
        soundEngine.playSparkle();
        if (res.role !== 'gabriel_spectator') {
          triggerHeartExplosion(0.5, 0.5);
        }
      } else {
        soundEngine.playHeartPop();
        setError(true);
        setIsSubmitting(false);
        setPasscode('');
      }
    }, 240);
  };

  const handleKeyPress = (num: string) => {
    if (isSubmitting) return;
    soundEngine.playHeartPop();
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
    soundEngine.playHeartPop();
    setPasscode((prev) => prev.slice(0, -1));
    setError(false);
  };

  return (
    <div
      id="login-screen"
      className="login-screen-shell fixed inset-0 z-40 flex items-center justify-center px-4 py-8 select-none bg-[#071126] overflow-y-auto"
    >
      {coverPhoto && (
        <div className="login-backdrop" aria-hidden="true">
          <img src={coverPhoto} alt="" />
        </div>
      )}
      <div className="login-backdrop-shade" aria-hidden="true" />
      {/* Background romantic glow */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-80 h-80 rounded-full bg-[#b79ad8]/16 blur-3xl pointer-events-none" />
      <div className="absolute bottom-1/4 left-1/2 -translate-x-1/2 w-80 h-80 rounded-full bg-[#d8bd88]/10 blur-3xl pointer-events-none" />

      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.6, ease: 'easeOut' }}
        className="login-card w-full max-w-sm glass-card-glow rounded-3xl p-6 md:p-8 text-center border border-purple-400/25 relative z-10 my-auto shadow-[0_20px_60px_rgba(0,0,0,0.7)]"
      >
        {/* Real Couple Portrait or Glowing Heart Badge */}
        <div className="relative mx-auto w-20 h-20 mb-4">
          <div className="w-20 h-20 rounded-full p-1 bg-gradient-to-tr from-[#76578f] via-[#b79ad8] to-[#d8bd88] shadow-[0_0_25px_rgba(167,139,250,0.34)] overflow-hidden flex items-center justify-center bg-[#0b1730]">
            {getCouplePhotoUrl(photos, 0) ? (
              <img
                src={getCouplePhotoUrl(photos, 0)}
                alt="Gabriel e Samella"
                className="w-full h-full object-cover rounded-full"
              />
            ) : (
              <Heart className="w-9 h-9 text-amber-200 fill-amber-300/40 animate-pulse" />
            )}
          </div>
          <div className="absolute -bottom-1 -right-1 w-7 h-7 rounded-full bg-[#0b1730] border border-amber-200/40 flex items-center justify-center shadow-md">
            <Heart className="w-3.5 h-3.5 text-amber-200 fill-amber-200 animate-pulse" />
          </div>
        </div>

        {/* Title */}
        <h1 className="font-romantic text-4xl text-[#f3e9f6] neon-title-glow mb-1">
          Nosso Mundo <span className="text-amber-200">♡</span>
        </h1>
        <p className="text-[10px] uppercase tracking-[0.28em] text-[#d9cbea]/75 mb-2">Um universo só nosso</p>
        <p className="text-xs text-slate-200/90 mb-6">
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
                    ? 'bg-amber-200 border-amber-100 shadow-[0_0_12px_rgba(214,181,109,0.65)]'
                    : 'bg-slate-950/70 border-[#cdb8de]/25'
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
              className="text-xs text-rose-200 mb-4 bg-rose-950/45 py-1.5 px-3 rounded-lg border border-rose-300/25"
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
              className="h-12 rounded-2xl glass-panel-interactive flex items-center justify-center text-lg font-medium text-white/90 active:scale-95 transition-transform border border-[#cdb8de]/15 cursor-pointer"
            >
              {num}
            </button>
          ))}
          <button
            type="button"
            id="keypad-clear"
            onClick={handleDelete}
            className="h-12 rounded-2xl glass-panel-interactive flex items-center justify-center text-xs text-sky-200 active:scale-95 transition-transform cursor-pointer"
          >
            Apagar
          </button>
          <button
            type="button"
            id="keypad-0"
            onClick={() => handleKeyPress('0')}
            className="h-12 rounded-2xl glass-panel-interactive flex items-center justify-center text-lg font-medium text-white/90 active:scale-95 transition-transform border border-sky-300/15 cursor-pointer"
          >
            0
          </button>
          <button
            type="button"
            id="keypad-confirm"
            onClick={() => handleUnlock()}
            title="Confirmar senha"
            className="h-12 rounded-2xl glass-panel-interactive flex items-center justify-center text-xs font-bold text-amber-200 active:scale-95 transition-transform border border-pink-500/30 cursor-pointer"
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
          className="w-full py-3.5 px-4 rounded-2xl bg-gradient-to-r from-[#76578f] via-[#9a78b2] to-[#b99c6c] text-white font-medium text-sm flex items-center justify-center gap-2 shadow-[0_0_25px_rgba(96,165,250,0.28)] active:scale-[0.98] transition-all hover:brightness-110 cursor-pointer"
        >
          <Sparkles className="w-4 h-4 text-amber-100" />
          <span>Entrar no Nosso Mundo</span>
          <ArrowRight className="w-4 h-4 text-white/80" />
        </button>

        <p className="text-[11px] text-slate-300/55 mt-4 flex items-center justify-center gap-1">
          <Lock className="w-3 h-3 text-amber-200/70" />
          Acesso privado e exclusivo para Samella & Gabriel
        </p>
      </motion.div>
    </div>
  );
};
