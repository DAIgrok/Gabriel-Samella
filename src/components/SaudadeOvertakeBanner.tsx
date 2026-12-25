import React, { useEffect } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { Heart, X } from 'lucide-react';
import { useApp } from '../context/AppContext';

export const SaudadeOvertakeBanner: React.FC = () => {
  const prefersReducedMotion = useReducedMotion();
  const { saudadeOvertake, dismissSaudadeOvertake, isSpectator, isLoggedIn } = useApp();

  useEffect(() => {
    if (!saudadeOvertake) return;
    const timer = window.setTimeout(() => {
      dismissSaudadeOvertake();
    }, 5200);
    return () => window.clearTimeout(timer);
  }, [saudadeOvertake, dismissSaudadeOvertake]);

  if (!isLoggedIn || typeof document === 'undefined') return null;

  const myRole: 'Gabriel' | 'Samella' = isSpectator ? 'Gabriel' : 'Samella';

  const renderMessage = () => {
    if (!saudadeOvertake) return null;
    const byGabriel = saudadeOvertake.by === 'Gabriel';
    const isMe = saudadeOvertake.by === myRole;
    const ptsLabel = saudadeOvertake.score === 1 ? '1 ponto' : `${saudadeOvertake.score} pontos`;

    if (isMe) {
      return {
        kicker: 'Liderança no Duelo de Saudade',
        headline: `Você ultrapassou ${byGabriel ? 'a Samella' : 'o Gabriel'}`,
        subline: `com ${ptsLabel} hoje`,
      };
    }

    return {
      kicker: 'Duelo de Saudade',
      headline: `${byGabriel ? 'O Gabriel' : 'A Samella'} te ultrapassou`,
      subline: `com ${ptsLabel}`,
    };
  };

  const copy = renderMessage();

  return createPortal(
    <AnimatePresence>
      {saudadeOvertake && copy && (
        <motion.div
          key={saudadeOvertake.id}
          role="status"
          aria-live="polite"
          initial={
            prefersReducedMotion
              ? { opacity: 0 }
              : { opacity: 0, y: -28, scale: 0.94 }
          }
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={
            prefersReducedMotion
              ? { opacity: 0 }
              : { opacity: 0, y: -20, scale: 0.96 }
          }
          transition={
            prefersReducedMotion
              ? { duration: 0.16 }
              : { type: 'spring', stiffness: 320, damping: 26 }
          }
          className="fixed top-4 sm:top-6 left-1/2 -translate-x-1/2 z-[120] w-[calc(100%-24px)] max-w-md pointer-events-auto"
        >
          <div className="relative overflow-hidden rounded-[24px] px-5 py-4 bg-gradient-to-br from-[#230b42]/95 via-[#140529]/95 to-[#090216]/95 border border-[#e8c589]/45 shadow-[0_20px_50px_-14px_rgba(0,0,0,0.85),0_0_32px_-8px_rgba(225,29,116,0.55)] backdrop-blur-xl">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -top-10 -right-10 w-28 h-28 rounded-full bg-pink-500/25 blur-2xl"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -bottom-10 -left-10 w-28 h-28 rounded-full bg-amber-300/15 blur-2xl"
            />

            <button
              type="button"
              onClick={dismissSaudadeOvertake}
              aria-label="Fechar aviso de ultrapassagem"
              className="absolute top-2.5 right-2.5 min-w-[36px] min-h-[36px] rounded-full text-purple-200/75 hover:text-white flex items-center justify-center cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="relative flex items-center gap-3.5 pr-7">
              <div className="w-11 h-11 rounded-2xl bg-gradient-to-tr from-[#7c3aed] to-[#e11d74] border border-white/20 flex items-center justify-center text-white shrink-0 shadow-[0_8px_20px_-6px_rgba(225,29,116,0.75)]">
                <Heart className="w-5 h-5 fill-white/85" />
              </div>

              <div className="min-w-0">
                <p className="text-[11px] font-sans tracking-[0.14em] text-[#fde68a]/90">
                  {copy.kicker}
                </p>
                <p
                  className="text-2xl sm:text-[26px] leading-tight text-white font-semibold tracking-tight drop-shadow-[0_2px_12px_rgba(244,114,182,0.45)]"
                  style={{ fontFamily: "'Cormorant Garamond', 'Playfair Display', serif" }}
                >
                  {copy.headline}
                </p>
                <p className="font-romantic text-xl leading-snug text-pink-200 drop-shadow-[0_0_10px_rgba(244,114,182,0.5)]">
                  {copy.subline} ♡
                </p>
              </div>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body
  );
};
