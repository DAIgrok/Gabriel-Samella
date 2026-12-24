import React, { useState } from 'react';

export const COUPLE_LOGIN_ROOM_URL =
  '/assets/aistudio/file_00000000cd04820eba8bd6e3b7d9af85_e49cbff5.png';

interface LoginRoomBackdropProps {
  isPortraitMode: boolean;
}

/**
 * True edge-to-edge full-screen couple room illustration on BOTH mobile and desktop.
 * Uses pure CSS object-cover (zero rectangular strip, zero Canvas blur frame drops on Android).
 */
export const LoginRoomBackdrop: React.FC<LoginRoomBackdropProps> = ({ isPortraitMode }) => {
  const [imageFailed, setImageFailed] = useState(false);

  if (imageFailed) {
    return (
      <div
        className="fixed inset-0 pointer-events-none"
        style={{
          background:
            'radial-gradient(ellipse 75% 60% at 72% 28%, rgba(124, 58, 237, 0.42), transparent 65%), radial-gradient(ellipse 65% 55% at 24% 72%, rgba(225, 29, 116, 0.34), transparent 65%), #050816',
        }}
        aria-hidden="true"
      />
    );
  }

  return (
    <div
      className="fixed inset-0 w-full h-[100dvh] min-h-[100dvh] pointer-events-none bg-[#050816] overflow-hidden"
      aria-hidden="true"
    >
      <img
        src={COUPLE_LOGIN_ROOM_URL}
        alt=""
        referrerPolicy="no-referrer"
        onError={() => setImageFailed(true)}
        className={`w-full h-full object-cover ${
          isPortraitMode ? 'object-[50%_38%]' : 'object-center'
        }`}
      />
      {/* Gentle atmospheric vignette keeping monitor faces, Eiffel Tower & G+S glowing clearly */}
      <div
        className="absolute inset-0"
        style={{
          background: isPortraitMode
            ? 'linear-gradient(180deg, rgba(4, 4, 18, 0.14) 0%, rgba(5, 3, 18, 0.08) 42%, rgba(5, 3, 18, 0.56) 100%)'
            : 'radial-gradient(ellipse 46% 64% at 18% 72%, rgba(6, 3, 20, 0.52) 0%, rgba(5, 3, 18, 0.18) 56%, rgba(4, 2, 14, 0.06) 100%)',
        }}
      />
    </div>
  );
};
