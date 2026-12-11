import React, { useState } from 'react';
import { BackgroundSlideshow } from './BackgroundSlideshow';

/**
 * Full-screen background used only by the authenticated app shell.
 * The foreground video always preserves its complete frame (contain).
 * A blurred duplicate fills the remaining viewport area on portrait screens,
 * avoiding black bars without cropping or stretching the actual video.
 */
export const HomeVideoWallpaper: React.FC = () => {
  const videoUrl = import.meta.env.VITE_HOME_WALLPAPER_URL?.trim();
  const [failed, setFailed] = useState(false);

  if (!videoUrl || failed) return <BackgroundSlideshow />;

  return (
    <div className="nm-home-video-wallpaper fixed inset-0 z-0 overflow-hidden bg-[#11152a]" aria-hidden="true">
      <video
        className="nm-home-video-wallpaper__ambient"
        src={videoUrl}
        autoPlay
        muted
        loop
        playsInline
        preload="metadata"
        tabIndex={-1}
        onError={() => setFailed(true)}
      />
      <video
        className="nm-home-video-wallpaper__full"
        src={videoUrl}
        autoPlay
        muted
        loop
        playsInline
        preload="metadata"
        tabIndex={-1}
      />
      <div className="nm-home-video-wallpaper__shade" />
    </div>
  );
};
