import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ArrowRight, Crown, Eye, EyeOff, Heart, LockKeyhole, Sparkles } from 'lucide-react';
import { useApp } from '../context/AppContext';

export const LoginScreen: React.FC = () => {
  const { unlockWithPasscode, config, triggerHeartExplosion } = useApp();
  const [passcode, setPasscode] = useState('');
  const [showPasscode, setShowPasscode] = useState(false);
  const [error, setError] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleUnlock = (event?: React.FormEvent<HTMLFormElement>) => {
    event?.preventDefault();
    if (isSubmitting) return;

    const clean = passcode.trim();
    if (!clean) {
      setError(true);
      return;
    }

    setIsSubmitting(true);
    setError(false);
    const result = unlockWithPasscode(clean);

    if (result.ok) {
      if (result.role !== 'gabriel_spectator') triggerHeartExplosion(0.5, 0.5);
      return;
    }

    setError(true);
    setIsSubmitting(false);
    setPasscode('');
  };

  return (
    <main
      id="login-screen"
      className="nm-login-scene fixed inset-0 z-[200] flex min-h-[100svh] items-center justify-center overflow-y-auto px-4 py-8 text-white"
    >
      <div className="nm-login-atmosphere" aria-hidden="true">
        <span className="nm-login-orb nm-login-orb-one" />
        <span className="nm-login-orb nm-login-orb-two" />
        <span className="nm-login-orb nm-login-orb-three" />
        <span className="nm-login-stars" />
        <span className="nm-login-horizon" />
        <span className="nm-login-heart nm-login-heart-one">♡</span>
        <span className="nm-login-heart nm-login-heart-two">♡</span>
        <span className="nm-login-heart nm-login-heart-three">✦</span>
      </div>

      <motion.section
        initial={{ opacity: 0, y: 22, scale: 0.975 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
        className="nm-login-card relative z-10 my-auto w-full max-w-[430px] rounded-[30px] px-6 pb-7 pt-8 text-center sm:px-10 sm:pb-9 sm:pt-10"
        aria-labelledby="nm-login-title"
      >
        <div className="nm-login-card-shine" aria-hidden="true" />
        <div className="relative z-10">
          <div className="nm-login-emblem mx-auto mb-5 flex flex-col items-center">
            <Crown className="nm-login-crown h-6 w-6" strokeWidth={1.7} />
            <svg className="nm-login-infinity" viewBox="0 0 120 52" fill="none" aria-hidden="true">
              <path d="M35 12C20 12 10 20 10 26C10 32 20 40 35 40C50 40 70 12 85 12C100 12 110 20 110 26C110 32 100 40 85 40C70 40 50 12 35 12Z" />
            </svg>
            <span className="nm-login-ecg" aria-hidden="true">
              <svg viewBox="0 0 220 24" preserveAspectRatio="none">
                <path d="M0 12H65L75 12L83 5L91 19L101 2L111 21L120 12H220" />
              </svg>
              <Heart className="h-3.5 w-3.5" fill="currentColor" />
            </span>
          </div>

          <p className="nm-login-eyebrow mb-2">Código · Amor · Eternidade</p>
          <h1 id="nm-login-title" className="nm-login-title mb-2">
            Nosso <span>Mundo</span><i>♡</i>
          </h1>
          <p className="mb-1 text-[15px] font-medium text-white/90">
            Bem-vinda de volta, meu amor <span className="text-fuchsia-300">♡</span>
          </p>
          <p className="mb-7 text-xs tracking-wide text-violet-100/65">
            Continue escrevendo nossa história...
          </p>

          <form onSubmit={handleUnlock} className="relative z-10">
            <label htmlFor="nm-passcode" className="sr-only">Sua senha</label>
            <div className={`nm-login-input-wrap mb-4 ${error ? 'is-error' : ''}`}>
              <LockKeyhole className="nm-login-lock h-[18px] w-[18px]" aria-hidden="true" />
              <input
                id="nm-passcode"
                name="passcode"
                type={showPasscode ? 'text' : 'password'}
                inputMode="numeric"
                autoComplete="current-password"
                pattern="[0-9]*"
                maxLength={6}
                value={passcode}
                onChange={(event) => {
                  setPasscode(event.target.value.replace(/[^0-9]/g, '').slice(0, 6));
                  if (error) setError(false);
                }}
                placeholder="Digite sua chave secreta"
                aria-invalid={error}
                aria-describedby={error ? 'nm-login-error' : undefined}
                className="min-w-0 flex-1 bg-transparent text-[15px] text-white outline-none placeholder:text-violet-100/40"
                autoFocus={false}
              />
              <button
                type="button"
                className="nm-login-visibility"
                onClick={() => setShowPasscode((value) => !value)}
                aria-label={showPasscode ? 'Ocultar senha' : 'Mostrar senha'}
              >
                {showPasscode ? <EyeOff className="h-[18px] w-[18px]" /> : <Eye className="h-[18px] w-[18px]" />}
              </button>
            </div>

            <AnimatePresence mode="wait">
              {error && (
                <motion.p
                  id="nm-login-error"
                  role="alert"
                  initial={{ opacity: 0, y: -5 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -5 }}
                  className="mb-3 rounded-xl border border-rose-300/20 bg-rose-950/35 px-3 py-2 text-xs text-rose-100"
                >
                  Essa chave não abriu nosso mundo. Tente novamente.
                </motion.p>
              )}
            </AnimatePresence>

            <motion.button
              type="submit"
              disabled={isSubmitting || !passcode}
              whileHover={{ y: -1, scale: 1.012 }}
              whileTap={{ scale: 0.985 }}
              className="nm-login-submit group flex w-full items-center justify-center gap-2.5 rounded-2xl px-5 py-[15px] text-[15px] font-semibold text-white disabled:cursor-not-allowed disabled:opacity-60"
            >
              <Sparkles className="h-4 w-4 text-fuchsia-100" />
              <span>{isSubmitting ? 'Abrindo nosso mundo...' : 'Entrar'}</span>
              <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
            </motion.button>
          </form>

          <div className="nm-login-divider my-6" aria-hidden="true"><span>um mundo só nosso</span></div>
          <p className="flex items-center justify-center gap-1.5 text-[11px] text-violet-100/55">
            <Heart className="h-3 w-3 text-fuchsia-300/80" fill="currentColor" />
            Feito com amor por Gabriel para Samella
            <Heart className="h-3 w-3 text-fuchsia-300/80" fill="currentColor" />
          </p>
        </div>
      </motion.section>
    </main>
  );
};
