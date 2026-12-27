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
        (p.url.startsWith('http') ||
          p.url.startsWith('data:') ||
          p.url.startsWith('idb://') ||
          p.url.startsWith('/assets/aistudio/'))
    );
    const loopMarked = allValid.filter((p) => p.inHomeLoop !== false);
    return loopMarked.length > 0 ? loopMarked : allValid;
  }, [photos]);

  useEffect(() => {
    if (validPhotos.length <= 1) return;

    const interval = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % validPhotos.length);
    }, 8500);

    return () => clearInterval(interval);
  }, [validPhotos.length]);

  const activePhoto = validPhotos[currentIndex % Math.max(1, validPhotos.length)];
  const resolvedUrl = useResolvedMediaUrl(activePhoto?.url);

  return (
    <div
      className="fixed inset-0 w-full h-[100dvh] min-h-[100dvh] pointer-events-none z-0 overflow-hidden select-none bg-[#050816]"
      aria-hidden="true"
    >
      <AnimatePresence mode="sync">
        {activePhoto && resolvedUrl ? (
          <motion.div
            key={activePhoto.id}
            initial={{ opacity: 0, scale: prefersReducedMotion ? 1 : 1.05 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            transition={{
              opacity: { duration: 2.2, ease: 'easeInOut' },
              scale: { duration: 16, ease: 'linear' },
            }}
            className="absolute inset-0 w-full h-full"
          >
            <img
              src={resolvedUrl}
              alt="Foto do casal ao fundo"
              draggable={false}
              className="w-full h-full object-cover object-center opacity-55 pointer-events-none select-none"
            />
          </motion.div>
        ) : (
          <div className="absolute inset-0 bg-gradient-to-br from-[#050816] via-[#120624] to-[#2e0b46] opacity-90" />
        )}
      </AnimatePresence>

      {/* Vinheta equilibrada mantendo legibilidade da UI */}
      <div className="absolute inset-0 bg-gradient-to-t from-[#050816]/85 via-[#090218]/45 to-[#050816]/72" />

      {/* Brilho violeta e magenta sutil */}
      <div
        className="absolute inset-0 mix-blend-screen opacity-25"
        style={{
          background:
            'radial-gradient(ellipse 80% 50% at 50% 45%, rgba(124, 58, 237, 0.35) 0%, rgba(225, 29, 116, 0.2) 55%, transparent 100%)',
        }}
      />
    </div>
  );
};
