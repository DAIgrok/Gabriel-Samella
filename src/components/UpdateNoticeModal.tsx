import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { motion, AnimatePresence, useReducedMotion } from 'motion/react';
import { Sparkles, Check, X } from 'lucide-react';
import { useApp } from '../context/AppContext';
import {
  CURRENT_APP_UPDATE,
  hasSeenUpdateLocally,
  markUpdateSeenLocally,
} from '../data/appUpdates';

interface UpdateNoticeModalProps {
  forceOpen?: boolean;
  onForceClose?: () => void;
}

export const UpdateNoticeModal: React.FC<UpdateNoticeModalProps> = ({
  forceOpen = false,
  onForceClose,
}) => {
  const prefersReducedMotion = useReducedMotion();
  const { isLoggedIn, isSpectator, seasonalState, markSpecialDateSeen } = useApp();
  const [isOpen, setIsOpen] = useState(false);

  const cloudSeenKey = `upd:${CURRENT_APP_UPDATE.id}`;
  const seenInCloud = (seasonalState.seenSpecialDates || []).includes(cloudSeenKey);

  useEffect(() => {
    if (forceOpen) {
      setIsOpen(true);
      return;
    }
    if (!isLoggedIn || isSpectator) {
      setIsOpen(false);
      return;
    }
    if (seenInCloud || hasSeenUpdateLocally(CURRENT_APP_UPDATE.id)) {
      if (!hasSeenUpdateLocally(CURRENT_APP_UPDATE.id)) {
        markUpdateSeenLocally(CURRENT_APP_UPDATE.id);
      }
      setIsOpen(false);
      return;
    }
    setIsOpen(true);
  }, [forceOpen, isLoggedIn, isSpectator, seenInCloud]);

  const handleDismiss = () => {
    if (!isSpectator && !forceOpen) {
      markUpdateSeenLocally(CURRENT_APP_UPDATE.id);
      markSpecialDateSeen(cloudSeenKey);
    }
    setIsOpen(false);
    onForceClose?.();
  };

  if (typeof document === 'undefined') return null;

  return createPortal(
    <AnimatePresence>
      {isOpen && (
        <div
          className="fixed inset-0 z-[120] flex items-center justify-center p-4 bg-black/80 backdrop-blur-md"
          role="dialog"
          aria-modal="true"
          aria-labelledby="update-notice-title"
        >
          <motion.div
            initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.94, y: 14 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.95, y: 10 }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            className="relative w-full max-w-md max-h-[86vh] overflow-y-auto rounded-[28px] p-5 sm:p-6 bg-gradient-to-br from-[#1d0a38] via-[#110424] to-[#080212] border border-pink-400/45 shadow-[0_24px_70px_rgba(225,29,116,0.28)] space-y-4"
          >
            {/* Accent Neon Top Bar */}
            <div className="h-[2px] w-20 mx-auto rounded-full bg-gradient-to-r from-purple-400 via-pink-400 to-[#fde68a]" />

            <button
              type="button"
              onClick={handleDismiss}
              aria-label="Fechar novidades"
              className="absolute top-4 right-4 min-w-[40px] min-h-[40px] rounded-full bg-white/10 hover:bg-white/20 text-purple-200 hover:text-white flex items-center justify-center cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="text-center space-y-1.5 pt-1">
              <div className="w-12 h-12 rounded-2xl mx-auto bg-gradient-to-tr from-[#7c3aed] to-[#e11d74] flex items-center justify-center text-white shadow-[0_0_24px_rgba(225,29,116,0.45)]">
                <Sparkles className="w-6 h-6" />
              </div>
              <span className="text-[10px] uppercase tracking-[0.18em] font-semibold text-[#e8c589] block">
                {CURRENT_APP_UPDATE.versionLabel}
              </span>
              <h2
                id="update-notice-title"
                className="text-xl font-bold font-display text-white"
              >
                {CURRENT_APP_UPDATE.title}
              </h2>
              <p className="text-xs text-purple-200/80 leading-relaxed">
                {CURRENT_APP_UPDATE.subtitle}
              </p>
            </div>

            <div className="space-y-2.5 pt-1">
              {CURRENT_APP_UPDATE.items.map((item, idx) => (
                <div
                  key={idx}
                  className="rounded-2xl p-3 bg-black/35 border border-white/10 flex items-start gap-2.5"
                >
                  <div className="w-5 h-5 rounded-full bg-pink-500/20 border border-pink-400/45 flex items-center justify-center text-pink-200 shrink-0 mt-0.5">
                    <Check className="w-3 h-3" />
                  </div>
                  <div className="min-w-0">
                    <h3 className="text-xs font-bold text-white leading-snug">{item.title}</h3>
                    <p className="text-[11px] text-purple-200/75 leading-relaxed mt-0.5">
                      {item.detail}
                    </p>
                  </div>
                </div>
              ))}
            </div>

            <button
              type="button"
              onClick={handleDismiss}
              className="w-full min-h-[46px] rounded-2xl bg-gradient-to-r from-[#7c3aed] to-[#e11d74] text-white text-sm font-bold shadow-lg cursor-pointer nm-tactile"
            >
              Entendi, aproveitar ♡
            </button>
          </motion.div>
        </div>
      )}
    </AnimatePresence>,
    document.body
  );
};
