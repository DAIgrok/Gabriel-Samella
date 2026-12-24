import React, { useEffect, useState } from 'react';
import {
  Play,
  Pause,
  SkipBack,
  SkipForward,
  Shuffle,
  Repeat,
  Heart,
  Music,
  Plus,
  Loader2,
  Disc3,
  ExternalLink,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { realAudio, getYouTubeWatchUrl } from '../services/realAudio';
import { getCouplePhotoUrl } from '../data/mediaAssets';
import { useResolvedMediaUrl } from '../services/localMediaStore';

export const MiniMusicPlayer: React.FC = () => {
  const {
    currentSong,
    songs,
    photos,
    playbackTime,
    nextSong,
    prevSong,
    isPlaying,
    isShuffle,
    isLoop,
    toggleShuffle,
    toggleLoop,
    togglePlay,
    toggleFavoriteSong,
    setExtendedView,
  } = useApp();
  const [audioState, setAudioState] = useState(realAudio.getState());
  const resolvedCoverUrl = useResolvedMediaUrl(
    currentSong?.coverUrl || getCouplePhotoUrl(photos, 0)
  );

  useEffect(() => {
    const unsubscribe = realAudio.subscribe(() => {
      setAudioState(realAudio.getState());
    });
    return unsubscribe;
  }, []);

  const formatTime = (seconds: number) => {
    const safe = Number.isFinite(seconds) && seconds >= 0 ? seconds : 0;
    const mins = Math.floor(safe / 60);
    const secs = Math.floor(safe % 60);
    return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
  };

  if (!currentSong || songs.length === 0) {
    return (
      <div
        onClick={() => setExtendedView('musica')}
        role="button"
        tabIndex={0}
        className="rounded-3xl p-4 sm:p-5 bg-gradient-to-br from-[#160a2c]/90 via-[#0e051c]/90 to-[#070210]/95 border border-purple-500/25 shadow-[0_10px_35px_rgba(0,0,0,0.6)] relative overflow-hidden backdrop-blur-xl cursor-pointer group hover:border-pink-400/45 transition-all"
      >
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl bg-gradient-to-tr from-purple-900/70 to-pink-700/40 border border-pink-400/30 flex items-center justify-center flex-shrink-0 shadow-inner">
            <Music className="w-7 h-7 text-pink-300" />
          </div>
          <div className="flex-1 min-w-0">
            <h3 className="text-sm sm:text-base font-bold text-white tracking-tight">
              Nossa Trilha Sonora ♡
            </h3>
            <p className="text-xs text-purple-200/75 mt-0.5 line-clamp-2">
              Adicione músicas pelo link do YouTube ou MP3 para tocar aqui e em todo o app.
            </p>
            <div className="mt-2.5 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-gradient-to-r from-pink-600 to-purple-600 text-white text-xs font-bold shadow-md group-hover:scale-105 transition-transform">
              <Plus className="w-3.5 h-3.5" />
              <span>Adicionar Música</span>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const activeDuration = audioState.duration || currentSong.duration || 214;
  const activeCurrentTime = audioState.currentTime || playbackTime || 0;
  const progressPercent =
    activeDuration > 0 ? Math.min(100, (activeCurrentTime / activeDuration) * 100) : 0;

  const handleRangeSeek = (e: React.ChangeEvent<HTMLInputElement>) => {
    e.stopPropagation();
    const val = parseFloat(e.target.value);
    if (Number.isFinite(val)) {
      realAudio.seek(val);
    }
  };

  const handlePlayToggle = (e: React.MouseEvent) => {
    e.stopPropagation();
    togglePlay();
  };

  return (
    <div className="rounded-3xl p-4 sm:p-5 bg-gradient-to-br from-[#160a2c]/92 via-[#0e051c]/92 to-[#070210]/95 border border-purple-500/25 shadow-[0_12px_36px_rgba(0,0,0,0.6)] relative overflow-hidden backdrop-blur-xl">
      <div className="flex items-start gap-4">
        {/* Album Artwork Cover */}
        <div
          onClick={() => setExtendedView('musica')}
          className="w-20 h-20 sm:w-24 sm:h-24 rounded-2xl overflow-hidden flex-shrink-0 relative border border-purple-500/30 shadow-md bg-gradient-to-tr from-purple-900/80 to-pink-700/40 flex items-center justify-center cursor-pointer"
        >
          {resolvedCoverUrl ? (
            <img
              src={resolvedCoverUrl}
              alt={currentSong.title}
              referrerPolicy="no-referrer"
              className={`w-full h-full object-cover transition-transform duration-500 ${
                audioState.isPlaying || isPlaying ? 'scale-105' : ''
              }`}
            />
          ) : (
            <Music className="w-8 h-8 text-pink-300" />
          )}
        </div>

        {/* Right Info: Title, Artist, Heart, Scrubber */}
        <div className="flex-1 min-w-0 flex flex-col justify-between h-full">
          <div className="flex items-start justify-between gap-2 mb-1.5">
            <div
              onClick={() => setExtendedView('musica')}
              className="min-w-0 flex-1 cursor-pointer"
            >
              <div className="flex items-center gap-1.5">
                <h3 className="text-sm sm:text-base font-bold text-white tracking-tight truncate">
                  {currentSong.title}
                </h3>
                {currentSong.id === 'song-te-vivo' && (
                  <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-[#e8c589]/15 border border-[#e8c589]/35 text-[9px] font-bold text-[#f3dcb1] shrink-0">
                    <Disc3 className="w-2.5 h-2.5" />
                    <span>Principal</span>
                  </span>
                )}
              </div>
              <p className="text-xs text-purple-200/80 truncate mt-0.5">
                {currentSong.artist}
              </p>
            </div>

            <button
              type="button"
              onClick={() => toggleFavoriteSong(currentSong.id)}
              className="p-1.5 text-pink-400 hover:scale-110 active:scale-95 transition-transform cursor-pointer"
              title="Favoritar"
            >
              <Heart
                className={`w-4 h-4 ${
                  currentSong.isFavorite ? 'fill-pink-400 text-pink-400' : 'text-pink-300/80'
                }`}
              />
            </button>
          </div>

          {(audioState.fileNotFoundNotice || !audioState.isFileAvailable) && (
            <div className="flex items-center justify-between gap-2 mb-1">
              <p className="text-[11px] text-amber-200/90 truncate">
                {audioState.fileNotFoundNotice || 'Áudio bloqueado aqui.'}
              </p>
              {getYouTubeWatchUrl(currentSong) && (
                <a
                  href={getYouTubeWatchUrl(currentSong)!}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={(e) => e.stopPropagation()}
                  className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-rose-500/25 border border-rose-300/40 text-[10px] font-bold text-rose-100 shrink-0"
                >
                  <ExternalLink className="w-2.5 h-2.5" />
                  <span>YouTube</span>
                </a>
              )}
            </div>
          )}

          {/* Scrubbable Range Slider */}
          <div className="w-full my-1" onClick={(e) => e.stopPropagation()}>
            <input
              type="range"
              min={0}
              max={Math.max(1, activeDuration)}
              step={1}
              value={Math.min(activeCurrentTime, Math.max(1, activeDuration))}
              onChange={handleRangeSeek}
              aria-label="Progresso da música"
              className="w-full h-1.5 rounded-full appearance-none cursor-pointer accent-pink-400"
              style={{
                background: `linear-gradient(to right, #e11d74 ${progressPercent}%, rgba(59, 7, 100, 0.75) ${progressPercent}%)`,
              }}
            />

            <div className="flex justify-between items-center text-[10px] text-purple-200/70 font-mono mt-1 tabular-nums">
              <span>{formatTime(activeCurrentTime)}</span>
              <span>{formatTime(activeDuration)}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Control Buttons Row */}
      <div className="flex items-center justify-between pt-3 mt-1 px-2 border-t border-purple-500/15">
        <button
          type="button"
          onClick={toggleShuffle}
          className={`p-2 min-w-[40px] min-h-[40px] flex items-center justify-center transition-colors cursor-pointer ${
            isShuffle ? 'text-pink-400' : 'text-purple-300/75 hover:text-white'
          }`}
          title="Aleatório"
        >
          <Shuffle className="w-4 h-4" />
        </button>

        <button
          type="button"
          onClick={prevSong}
          className="p-2 min-w-[40px] min-h-[40px] flex items-center justify-center text-white/90 hover:text-pink-300 transition-colors cursor-pointer"
          title="Anterior"
        >
          <SkipBack className="w-4 h-4 fill-current" />
        </button>

        <button
          type="button"
          onClick={handlePlayToggle}
          className="w-11 h-11 rounded-full bg-gradient-to-tr from-[#3b0764] to-[#6b21a8] border-2 border-pink-500/80 text-white flex items-center justify-center shadow-[0_0_18px_rgba(225,29,116,0.55)] hover:scale-105 active:scale-95 transition-all cursor-pointer"
          title={audioState.isPlaying || isPlaying ? 'Pausar' : 'Tocar'}
        >
          {audioState.isBuffering ? (
            <Loader2 className="w-5 h-5 animate-spin" />
          ) : audioState.isPlaying || isPlaying ? (
            <Pause className="w-5 h-5 fill-current" />
          ) : (
            <Play className="w-5 h-5 fill-current ml-0.5" />
          )}
        </button>

        <button
          type="button"
          onClick={nextSong}
          className="p-2 min-w-[40px] min-h-[40px] flex items-center justify-center text-white/90 hover:text-pink-300 transition-colors cursor-pointer"
          title="Próxima"
        >
          <SkipForward className="w-4 h-4 fill-current" />
        </button>

        <button
          type="button"
          onClick={toggleLoop}
          className={`p-2 min-w-[40px] min-h-[40px] flex items-center justify-center transition-colors cursor-pointer ${
            isLoop ? 'text-pink-400' : 'text-purple-300/75 hover:text-white'
          }`}
          title="Repetir"
        >
          <Repeat className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};
