import React, { useState, useEffect, useRef, useCallback } from 'react';
import { createPortal } from 'react-dom';
import { motion, AnimatePresence, useReducedMotion } from 'motion/react';
import {
  X,
  ChevronLeft,
  ChevronRight,
  Heart,
  Play,
  Pause,
  ZoomIn,
  ZoomOut,
  RotateCw,
  Music,
  Trash2,
} from 'lucide-react';
import { MemoryPhoto } from '../types';
import { SmartPhoto } from './SmartPhoto';
import { useApp } from '../context/AppContext';

interface PhotoVisualizerModalProps {
  photo: MemoryPhoto | null;
  photos: MemoryPhoto[];
  onClose: () => void;
  onSelectPhoto: (photo: MemoryPhoto) => void;
}

export const PhotoVisualizerModal: React.FC<PhotoVisualizerModalProps> = ({
  photo,
  photos,
  onClose,
  onSelectPhoto,
}) => {
  const prefersReducedMotion = useReducedMotion();
  const { toggleFavoritePhoto, removePhoto, triggerHeartExplosion, isPlaying, togglePlay, currentSong } = useApp();
  const [zoom, setZoom] = useState(1);
  const [rotation, setRotation] = useState(0);
  const [isSlideshow, setIsSlideshow] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const thumbnailsRef = useRef<HTMLDivElement>(null);
  const touchStartRef = useRef<{ x: number; y: number } | null>(null);

  const safePhotos = Array.isArray(photos) ? photos : [];
  const rawIndex = photo ? safePhotos.findIndex((p) => p.id === photo.id) : -1;
  const currentIndex = rawIndex >= 0 ? rawIndex : 0;

  const handleNext = useCallback(
    (e?: React.MouseEvent) => {
      if (e) e.stopPropagation();
      if (safePhotos.length === 0) return;
      const nextIdx = (currentIndex + 1) % safePhotos.length;
      const nextPhoto = safePhotos[nextIdx];
      if (!nextPhoto) return;
      onSelectPhoto(nextPhoto);
      setZoom(1);
      setRotation(0);
    },
    [currentIndex, safePhotos, onSelectPhoto]
  );

  const handlePrev = useCallback(
    (e?: React.MouseEvent) => {
      if (e) e.stopPropagation();
      if (safePhotos.length === 0) return;
      const prevIdx = (currentIndex - 1 + safePhotos.length) % safePhotos.length;
      const prevPhoto = safePhotos[prevIdx];
      if (!prevPhoto) return;
      onSelectPhoto(prevPhoto);
      setZoom(1);
      setRotation(0);
    },
    [currentIndex, safePhotos, onSelectPhoto]
  );

  useEffect(() => {
    setConfirmDelete(false);
    if (!photo) {
      setIsSlideshow(false);
      setZoom(1);
      setRotation(0);
      return;
    }
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight') {
        handleNext();
      } else if (e.key === 'ArrowLeft') {
        handlePrev();
      } else if (e.key === 'Escape') {
        onClose();
      } else if (e.key === ' ') {
        e.preventDefault();
        setIsSlideshow((prev) => !prev);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [photo, handleNext, handlePrev, onClose]);

  useEffect(() => {
    if (!isSlideshow || !photo || safePhotos.length <= 1) return;
    const timer = window.setInterval(() => {
      handleNext();
    }, 4000);
    return () => window.clearInterval(timer);
  }, [isSlideshow, photo, safePhotos.length, handleNext]);

  useEffect(() => {
    if (photo && thumbnailsRef.current && currentIndex >= 0) {
      const activeThumb = thumbnailsRef.current.children[currentIndex] as HTMLElement | undefined;
      activeThumb?.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'center' });
    }
  }, [photo, currentIndex]);

  const handleZoomIn = (e: React.MouseEvent) => {
    e.stopPropagation();
    setZoom((z) => Math.min(2.5, Number((z + 0.3).toFixed(2))));
  };

  const handleZoomOut = (e: React.MouseEvent) => {
    e.stopPropagation();
    setZoom((z) => Math.max(1, Number((z - 0.3).toFixed(2))));
  };

  const handleRotate = (e: React.MouseEvent) => {
    e.stopPropagation();
    setRotation((r) => (r + 90) % 360);
  };

  const handleToggleFavorite = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!photo) return;
    toggleFavoritePhoto(photo.id);
    triggerHeartExplosion(0.5, 0.5);
  };

  const handleConfirmDelete = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!photo) return;
    const remaining = safePhotos.filter((p) => p.id !== photo.id);
    removePhoto(photo.id);
    setConfirmDelete(false);
    if (remaining.length === 0) {
      onClose();
    } else {
      const nextIdx = Math.min(currentIndex, remaining.length - 1);
      onSelectPhoto(remaining[nextIdx]);
    }
  };

  if (typeof document === 'undefined') return null;

  return createPortal(
    <AnimatePresence>
      {photo && (
        <motion.div
          key="photo-visualizer-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: prefersReducedMotion ? 0.1 : 0.22 }}
          className="fixed inset-0 z-[90] bg-[#03020a]/96 backdrop-blur-2xl flex flex-col justify-between select-none overflow-hidden"
          onClick={() => {
            if (!isSlideshow) onClose();
          }}
        >
          {/* Ambient soft velvet glows */}
          <div className="absolute inset-0 overflow-hidden pointer-events-none opacity-45">
            <div className="absolute -top-40 -left-40 w-96 h-96 bg-purple-700/28 rounded-full blur-3xl" />
            <div className="absolute -bottom-40 -right-40 w-96 h-96 bg-pink-600/24 rounded-full blur-3xl" />
          </div>

          {/* Clean Top Bar */}
          <header
            className="relative z-30 px-4 py-3 flex items-center justify-between bg-gradient-to-b from-black/80 via-black/40 to-transparent"
            style={{ paddingTop: 'max(0.75rem, env(safe-area-inset-top, 0.75rem))' }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center gap-2">
              <span className="px-3 py-1.5 rounded-full bg-white/8 border border-white/15 text-xs font-mono font-medium text-purple-100 tabular-nums">
                {currentIndex + 1} / {Math.max(1, safePhotos.length)}
              </span>

              {safePhotos.length > 1 && (
                <button
                  type="button"
                  onClick={() => setIsSlideshow((prev) => !prev)}
                  className={`min-h-[40px] flex items-center gap-1.5 px-3.5 rounded-full text-xs font-medium transition-all cursor-pointer active:scale-95 ${
                    isSlideshow
                      ? 'bg-[#e11d74] text-white shadow-[0_8px_24px_-6px_rgba(225,29,116,0.65)]'
                      : 'bg-white/8 text-white hover:bg-white/16 border border-white/15'
                  }`}
                >
                  {isSlideshow ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5 fill-current" />}
                  <span>{isSlideshow ? 'Pausar' : 'Cinema'}</span>
                </button>
              )}
            </div>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={handleZoomOut}
                disabled={zoom <= 1}
                className="min-w-[40px] min-h-[40px] rounded-xl bg-white/8 hover:bg-white/16 border border-white/10 text-purple-100 hover:text-white flex items-center justify-center transition-all disabled:opacity-30 cursor-pointer active:scale-95"
                title="Diminuir zoom"
                aria-label="Diminuir zoom"
              >
                <ZoomOut className="w-4 h-4" />
              </button>

              <button
                type="button"
                onClick={handleZoomIn}
                disabled={zoom >= 2.5}
                className="min-w-[40px] min-h-[40px] rounded-xl bg-white/8 hover:bg-white/16 border border-white/10 text-purple-100 hover:text-white flex items-center justify-center transition-all disabled:opacity-30 cursor-pointer active:scale-95"
                title="Aumentar zoom"
                aria-label="Aumentar zoom"
              >
                <ZoomIn className="w-4 h-4" />
              </button>

              <button
                type="button"
                onClick={handleRotate}
                className="min-w-[40px] min-h-[40px] rounded-xl bg-white/8 hover:bg-white/16 border border-white/10 text-purple-100 hover:text-white flex items-center justify-center transition-all cursor-pointer active:scale-95"
                title="Girar 90 graus"
                aria-label="Girar foto"
              >
                <RotateCw className="w-4 h-4" />
              </button>

              <button
                type="button"
                onClick={handleToggleFavorite}
                className="min-w-[40px] min-h-[40px] rounded-xl bg-white/8 hover:bg-white/16 border border-white/10 text-purple-100 hover:text-pink-300 flex items-center justify-center transition-all cursor-pointer active:scale-95"
                title="Favoritar"
                aria-label="Favoritar foto"
              >
                <Heart
                  className={`w-4 h-4 ${
                    photo.isFavorite ? 'text-pink-400 fill-pink-400' : ''
                  }`}
                />
              </button>

              {confirmDelete ? (
                <div className="flex items-center gap-1 px-2 py-1 rounded-xl bg-rose-950/90 border border-rose-400/50">
                  <button
                    type="button"
                    onClick={handleConfirmDelete}
                    className="min-h-[30px] px-2.5 rounded-lg bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold cursor-pointer active:scale-95"
                  >
                    Apagar
                  </button>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setConfirmDelete(false);
                    }}
                    className="min-h-[30px] px-2 rounded-lg bg-white/10 hover:bg-white/20 text-purple-100 text-xs font-medium cursor-pointer active:scale-95"
                  >
                    Não
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setConfirmDelete(true);
                  }}
                  className="min-w-[40px] min-h-[40px] rounded-xl bg-white/8 hover:bg-rose-500/30 border border-white/10 hover:border-rose-400/40 text-purple-100 hover:text-rose-200 flex items-center justify-center transition-all cursor-pointer active:scale-95"
                  title="Apagar foto"
                  aria-label="Apagar foto"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              )}

              <button
                type="button"
                onClick={onClose}
                className="min-w-[40px] min-h-[40px] rounded-xl bg-[#e11d74]/85 hover:bg-[#e11d74] text-white flex items-center justify-center transition-all ml-1 shadow-[0_8px_22px_-6px_rgba(225,29,116,0.55)] cursor-pointer active:scale-95"
                title="Fechar visualizador"
                aria-label="Fechar visualizador"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </header>

          {/* Main Photo Stage */}
          <main
            className="relative flex-1 flex items-center justify-center p-3 sm:p-6 overflow-hidden touch-pan-y"
            onClick={(e) => e.stopPropagation()}
            onTouchStart={(e) => {
              if (e.touches.length === 1 && zoom <= 1.05) {
                touchStartRef.current = { x: e.touches[0].clientX, y: e.touches[0].clientY };
              } else {
                touchStartRef.current = null;
              }
            }}
            onTouchEnd={(e) => {
              if (!touchStartRef.current || e.changedTouches.length === 0) return;
              const dx = e.changedTouches[0].clientX - touchStartRef.current.x;
              const dy = e.changedTouches[0].clientY - touchStartRef.current.y;
              touchStartRef.current = null;
              if (Math.abs(dx) > 55 && Math.abs(dx) > Math.abs(dy) * 1.25) {
                if (dx < 0) handleNext();
                else handlePrev();
              } else if (dy > 90 && Math.abs(dy) > Math.abs(dx) * 1.5) {
                onClose();
              }
            }}
          >
            {safePhotos.length > 1 && (
              <>
                <button
                  type="button"
                  onClick={handlePrev}
                  className="absolute left-3 sm:left-6 z-30 min-w-[46px] min-h-[46px] rounded-full bg-black/60 hover:bg-[#e11d74] text-white/90 hover:text-white border border-white/15 backdrop-blur-xl flex items-center justify-center transition-all duration-200 shadow-[0_14px_34px_rgba(0,0,0,0.7)] active:scale-90 cursor-pointer"
                  aria-label="Foto anterior"
                >
                  <ChevronLeft className="w-6 h-6" />
                </button>

                <button
                  type="button"
                  onClick={handleNext}
                  className="absolute right-3 sm:right-6 z-30 min-w-[46px] min-h-[46px] rounded-full bg-black/60 hover:bg-[#e11d74] text-white/90 hover:text-white border border-white/15 backdrop-blur-xl flex items-center justify-center transition-all duration-200 shadow-[0_14px_34px_rgba(0,0,0,0.7)] active:scale-90 cursor-pointer"
                  aria-label="Próxima foto"
                >
                  <ChevronRight className="w-6 h-6" />
                </button>
              </>
            )}

            <motion.div
              key={photo.id}
              initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.96 }}
              transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
              className="relative max-w-full max-h-[68vh] sm:max-h-[75vh] rounded-[26px] overflow-hidden shadow-[0_32px_90px_-20px_rgba(0,0,0,0.95)] border border-white/15 flex items-center justify-center bg-black/50"
              style={{
                transform: `scale(${zoom}) rotate(${rotation}deg)`,
                transition: prefersReducedMotion ? 'none' : 'transform 0.25s cubic-bezier(0.22, 1, 0.36, 1)',
              }}
            >
              <SmartPhoto
                photo={photo}
                alt="Foto do casal"
                className="w-auto h-auto max-w-full max-h-[68vh] sm:max-h-[75vh] object-contain rounded-[22px] select-none pointer-events-auto"
                hideDetails
              />
            </motion.div>
          </main>

          {/* Clean Footer with Thumbnails */}
          <footer
            className="relative z-30 px-4 py-3 bg-gradient-to-t from-black/95 via-black/75 to-transparent border-t border-white/10 flex flex-col gap-2.5"
            style={{ paddingBottom: 'max(0.75rem, env(safe-area-inset-bottom, 0.75rem))' }}
            onClick={(e) => e.stopPropagation()}
          >
            {currentSong && (
              <div className="flex items-center justify-center">
                <div className="flex items-center gap-2.5 px-3.5 py-1.5 rounded-full bg-white/8 border border-white/15 backdrop-blur-md">
                  <Music className="w-3.5 h-3.5 text-pink-300" />
                  <span className="text-xs text-white truncate max-w-[180px] font-medium">
                    {currentSong.title}
                  </span>
                  <button
                    type="button"
                    onClick={togglePlay}
                    className="w-7 h-7 rounded-full bg-[#e11d74] text-white hover:brightness-110 flex items-center justify-center transition-transform active:scale-95 cursor-pointer"
                    title="Tocar trilha"
                    aria-label={isPlaying ? 'Pausar música' : 'Tocar música'}
                  >
                    {isPlaying ? <Pause className="w-3 h-3" /> : <Play className="w-3 h-3 fill-current ml-0.5" />}
                  </button>
                </div>
              </div>
            )}

            <div
              ref={thumbnailsRef}
              className="flex items-center gap-2 overflow-x-auto py-1 px-2 no-scrollbar max-w-4xl mx-auto w-full"
            >
              {safePhotos.map((p) => {
                const isActive = p.id === photo.id;
                return (
                  <button
                    type="button"
                    key={p.id}
                    onClick={() => {
                      onSelectPhoto(p);
                      setZoom(1);
                      setRotation(0);
                    }}
                    className={`relative flex-shrink-0 w-12 h-12 rounded-xl overflow-hidden border-2 transition-all duration-200 cursor-pointer ${
                      isActive
                        ? 'border-[#e8c589] scale-105 shadow-[0_0_16px_rgba(232,197,137,0.5)] z-10'
                        : 'border-white/15 opacity-55 hover:opacity-100 hover:border-white/40'
                    }`}
                  >
                    <SmartPhoto
                      photo={p}
                      alt="Miniatura"
                      className="w-full h-full object-cover pointer-events-none"
                      hideDetails
                    />
                  </button>
                );
              })}
            </div>
          </footer>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body
  );
};
