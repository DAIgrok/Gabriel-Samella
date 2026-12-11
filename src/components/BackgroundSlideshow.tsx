import React, { useEffect, useState, useMemo } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'motion/react';
import { useApp } from '../context/AppContext';
import { useResolvedMediaUrl } from '../services/localMediaStore';

export const BackgroundSlideshow: React.FC = () => {
  const { photos } = useApp();
  const prefersReducedMotion = useReducedMotion();
  const [currentIndex, setCurrentIndex] = useState(0);

  const validPhotos = useMemo(() => {
    const allValid = photos.filter(
      (p) =>
        p.url &&
        !p.url.startsWith('/assets/img/') &&
        (p.url.startsWith('http') || p.url.startsWith('data:') || p.url.startsWith('idb://'))
    );
    const loopMarked = allValid.filter((p) => p.inHomeLoop !== false);
    return loopMarked.length > 0 ? loopMarked : allValid;
  }, [photos]);

  useEffect(() => {
    if (prefersReducedMotion || validPhotos.length <= 1) return;

    const interval = window.setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % validPhotos.length);
    }, 12000);

    return () => window.clearInterval(interval);
  }, [prefersReducedMotion, validPhotos.length]);

  const activePhoto = validPhotos[currentIndex % Math.max(1, validPhotos.length)];
  const resolvedUrl = useResolvedMediaUrl(activePhoto?.url);

  return (
    <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden select-none bg-[#0a0512]">
      <AnimatePresence mode="sync">
        {activePhoto && resolvedUrl ? (
          <motion.div
            key={activePhoto.id}
            initial={{ opacity: 0, scale: prefersReducedMotion ? 1 : 1.035 }}
            animate={
              prefersReducedMotion
                ? { opacity: 1, scale: 1 }
                : { opacity: 1, scale: [1.015, 1.075, 1.015], x: ['0%', '-0.45%', '0%'] }
            }
            exit={{ opacity: 0 }}
            transition={{
              opacity: { duration: 2.8, ease: 'easeInOut' },
              scale: { duration: 30, ease: 'easeInOut', repeat: Infinity },
              x: { duration: 30, ease: 'easeInOut', repeat: Infinity },
            }}
            className="absolute inset-0"
          >
            <img
              src={resolvedUrl}
              alt="Foto do casal ao fundo"
              className="w-full h-full object-cover object-center opacity-50"
            />
          </motion.div>
        ) : (
          <div className="absolute inset-0 bg-gradient-to-br from-[#1c0836] via-[#2d0a4e] to-[#4c0d5a] opacity-55" />
        )}
      </AnimatePresence>

      {/* Camadas cinematográficas: preservam o contraste sem apagar as fotos reais. */}
      <div className="absolute inset-0 bg-[linear-gradient(90deg,rgba(5,3,14,0.72)_0%,rgba(8,3,20,0.38)_48%,rgba(7,3,16,0.58)_100%)]" />
      <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(5,3,14,0.48)_0%,transparent_30%,rgba(5,3,14,0.42)_72%,rgba(3,2,10,0.86)_100%)]" />

      {/* Luz ambiente em violeta e dourado, estática e leve para não pesar no celular. */}
      <div
        className="absolute inset-0 opacity-70"
        style={{
          background:
            'radial-gradient(ellipse 46% 38% at 12% 18%, rgba(91, 54, 168, 0.20) 0%, transparent 100%), radial-gradient(ellipse 34% 30% at 88% 76%, rgba(184, 126, 53, 0.10) 0%, transparent 100%)',
        }}
      />
      <div className="absolute inset-0 shadow-[inset_0_0_140px_rgba(0,0,0,0.48)]" />
    </div>
  );
};
