import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Heart, Lock, Sparkles, ArrowRight, Crown, Infinity as InfinityIcon } from 'lucide-react';
import { useApp } from '../context/AppContext';

export const LoginScreen: React.FC = () => {
  const { unlockWithPasscode, triggerHeartExplosion } = useApp();
  const [credential, setCredential] = useState('');
  const [error, setError] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showCredential, setShowCredential] = useState(false);

  const handleUnlock = () => {
    if (isSubmitting) return;
    const entered = credential.trim();
    if (!entered) { setError(true); return; }
    const normalized = entered.toLowerCase().replace(/\s+/g, '');
    const accessCode = normalized === '1206(23)<samella>' ? '120623'
      : normalized === '2010<gabriel>' ? '2010'
      : entered;
    setIsSubmitting(true);
    setError(false);
    window.setTimeout(() => {
      const result = unlockWithPasscode(accessCode);
      if (result.ok) {
        if (result.role !== 'gabriel_spectator') triggerHeartExplosion(0.5, 0.5);
      } else {
        setError(true);
        setIsSubmitting(false);
        setCredential('');
      }
    }, 180);
  };

  return (
    <main id="login-screen" className="nm-login fixed inset-0 z-50 overflow-hidden">
      <div className="nm-login-scene" aria-hidden="true">
        <div className="nm-login-scene__stars" />
        <div className="nm-login-scene__moon" />
        <div className="nm-login-scene__cloud nm-login-scene__cloud--one" />
        <div className="nm-login-scene__cloud nm-login-scene__cloud--two" />
        <div className="nm-login-scene__city" />
        <div className="nm-login-scene__tower"><span /><i /><b /></div>
        <div className="nm-login-scene__shelf nm-login-scene__shelf--left" />
        <div className="nm-login-scene__shelf nm-login-scene__shelf--right" />
        <div className="nm-login-scene__plant nm-login-scene__plant--left"><i /><i /><i /><i /><i /></div>
        <div className="nm-login-scene__plant nm-login-scene__plant--right"><i /><i /><i /><i /><i /></div>
        <div className="nm-login-scene__butterfly nm-login-scene__butterfly--one">✧</div>
        <div className="nm-login-scene__butterfly nm-login-scene__butterfly--two">✧</div>
        <div className="nm-login-scene__leaf nm-login-scene__leaf--one">✦</div>
        <div className="nm-login-scene__leaf nm-login-scene__leaf--two">✦</div>
        <div className="nm-login-scene__robot"><div className="nm-login-scene__robot-head"><span /><span /></div><div className="nm-login-scene__robot-body" /></div>
        <div className="nm-login-scene__cat"><i /><b /><span /></div>
        <div className="nm-login-scene__desk-glow" />
        <div className="nm-login-scene__vignette" />
      </div>
      <div className="nm-login-layout relative z-10 flex min-h-full items-center justify-center px-4 py-7">
        <motion.section initial={{ opacity: 0, y: 22, scale: .97 }} animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: .75, ease: [0.2, 0.75, 0.25, 1] }}
          className="nm-login-card w-full max-w-[430px] text-center" aria-label="Entrar no Nosso Mundo">
          <div className="nm-login-emblem mx-auto"><Crown className="nm-login-crown" /><InfinityIcon className="nm-login-infinity" /></div>
          <p className="nm-login-kicker">CÓDIGO · AMOR · ETERNIDADE</p>
          <h1 className="nm-login-title">Nosso <span>Mundo</span><b>♡</b></h1>
          <p className="nm-login-welcome">Bem-vinda de volta, meu amor <span>♡</span></p>
          <p className="nm-login-subtitle">Continue escrevendo nossa história...</p>
          <form className="nm-login-form" onSubmit={(event) => { event.preventDefault(); handleUnlock(); }}>
            <label className="nm-login-input-wrap" htmlFor="nm-login-code">
              <Lock aria-hidden="true" />
              <input id="nm-login-code" type={showCredential ? 'text' : 'password'} autoComplete="current-password"
                value={credential} onChange={(event) => { setCredential(event.target.value); setError(false); }}
                placeholder="Seu código de acesso" aria-invalid={error}
                aria-describedby={error ? 'nm-login-error' : undefined} maxLength={40}
                autoCapitalize="none" spellCheck={false} />
              <button type="button" className="nm-login-reveal" onClick={() => setShowCredential((value) => !value)}
                aria-label={showCredential ? 'Ocultar código' : 'Mostrar código'}>{showCredential ? 'Ocultar' : 'Mostrar'}</button>
            </label>
            <AnimatePresence>{error && <motion.p id="nm-login-error" role="alert" initial={{ opacity: 0, y: -5 }}
              animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="nm-login-error">
              Código não reconhecido. Tente novamente.
            </motion.p>}</AnimatePresence>
            <button type="submit" className="nm-login-submit" disabled={isSubmitting}>
              <span>{isSubmitting ? 'Abrindo nosso mundo…' : 'Entrar'}</span><ArrowRight aria-hidden="true" />
            </button>
          </form>
          <div className="nm-login-divider"><span /><Heart /><span /></div>
          <p className="nm-login-private"><Lock aria-hidden="true" /> Um universo só nosso</p>
        </motion.section>
        <p className="nm-login-signature">Nosso Mundo ♡ — feito com amor por Gabriel para Samella ♡</p>
      </div>
    </main>
  );
};
