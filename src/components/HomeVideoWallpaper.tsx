import React, { useState } from 'react';
import { useReducedMotion } from 'motion/react';
import { BackgroundSlideshow } from './BackgroundSlideshow';

const PARIS_WALLPAPER_VIDEO_URL =
  '/assets/aistudio/nosso_mundo_paris_wallpaper_loop_f4fe6ddb.mp4';

/**
 * Full-bleed edge-to-edge Paris video wallpaper on BOTH mobile and desktop.
 * Uses pure GPU-accelerated object-cover with zero rectangular borders or Canvas blur lag.
 */
export const HomeVideoWallpaper: React.FC = () => {
  const prefersReducedMotion = useReducedMotion();
  const [hasVideoError, setHasVideoError] = useState(false);

  if (hasVideoError) {
    return <BackgroundSlideshow />;
  }

  return (
    <div
      className="fixed inset-0 w-full h-[100dvh] min-h-[100dvh] pointer-events-none z-0 overflow-hidden select-none bg-[#050816]"
      aria-hidden="true"
    >
      <video
        src={PARIS_WALLPAPER_VIDEO_URL}
        autoPlay={!prefersReducedMotion}
        muted
        loop={!prefersReducedMotion}
        playsInline
        preload="auto"
        onError={() => setHasVideoError(true)}
        className="w-full h-full object-cover object-center opacity-86 scale-[1.01]"
      />

      {/* Subtle violet-sapphire editorial veil preserving full readability */}
      <div className="absolute inset-0 bg-gradient-to-b from-[#050816]/52 via-[#090218]/20 to-[#050816]/72" />
      <div
        className="absolute inset-0 opacity-24"
        style={{
          background:
            'radial-gradient(ellipse 88% 60% at 50% 42%, rgba(124, 58, 237, 0.24) 0%, rgba(225, 29, 116, 0.14) 52%, transparent 100%)',
        }}
      />
    </div>
  );
};
