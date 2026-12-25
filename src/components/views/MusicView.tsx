import React, { useState, useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import {
  Music,
  Play,
  Pause,
  SkipBack,
  SkipForward,
  Heart,
  ListMusic,
  FileText,
  Volume2,
  VolumeX,
  Plus,
  X,
  Link as LinkIcon,
  Loader2,
  Youtube,
  Shuffle,
  Repeat,
  Check,
  Upload,
  AlertCircle,
  Disc3,
  ExternalLink,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { motion, AnimatePresence, useReducedMotion } from 'motion/react';
import { Song } from '../../types';
import {
  extractYouTubeId,
  fetchYouTubeMetadata,
  getYouTubeThumbnailUrl,
  getYouTubeWatchUrl,
  realAudio,
} from '../../services/realAudio';
import { saveMediaBlob, useResolvedMediaUrl } from '../../services/localMediaStore';
import { uploadSupabaseAudioFile } from '../../services/supabaseSync';

export const MusicView: React.FC = () => {
  const {
    config,
    songs,
    photos,
    currentSong,
    isPlaying,
    isShuffle,
    isLoop,
    playbackTime,
    playSong,
    togglePlay,
    nextSong,
    prevSong,
    toggleShuffle,
    toggleLoop,
    toggleFavoriteSong,
    addSong,
    triggerEasterEgg,
    triggerHeartExplosion,
    showToast,
    seasonalState,
    setWeeklySongPick,
  } = useApp();

  const prefersReducedMotion = useReducedMotion();
  const [activeTab, setActiveTab] = useState<'player' | 'letras' | 'playlist'>('player');
  const [desktopSideTab, setDesktopSideTab] = useState<'playlist' | 'letras'>('playlist');
  const [audioState, setAudioState] = useState(realAudio.getState());
  const [visualizerBars, setVisualizerBars] = useState<number[]>(new Array(16).fill(10));
  const resolvedCover = useResolvedMediaUrl(currentSong?.coverUrl || photos[0]?.url || '');
  const mp3InputRef = useRef<HTMLInputElement | null>(null);
  const [isUploadingMp3, setIsUploadingMp3] = useState(false);

  // Add Song Modal State
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [songUrlInput, setSongUrlInput] = useState('');
  const [songTitleInput, setSongTitleInput] = useState('');
  const [songArtistInput, setSongArtistInput] = useState('');
  const [songCoverPreview, setSongCoverPreview] = useState('');
  const [songLyricsInput, setSongLyricsInput] = useState('');
  const [isFetchingMeta, setIsFetchingMeta] = useState(false);
  const [detectedYtId, setDetectedYtId] = useState<string | null>(null);

  // Trilha da Semana (YouTube only, below player)
  const [weeklyUrlInput, setWeeklyUrlInput] = useState('');
  const [weeklyTitleInput, setWeeklyTitleInput] = useState('');
  const [weeklyArtistInput, setWeeklyArtistInput] = useState('');
  const [weeklyNoteInput, setWeeklyNoteInput] = useState('');
  const [weeklyCoverPreview, setWeeklyCoverPreview] = useState('');
  const [weeklyYtId, setWeeklyYtId] = useState<string | null>(null);
  const [isFetchingWeeklyMeta, setIsFetchingWeeklyMeta] = useState(false);
  const [weeklyError, setWeeklyError] = useState('');

  useEffect(() => {
    const unsubscribe = realAudio.subscribe(() => {
      setAudioState(realAudio.getState());
    });
    return unsubscribe;
  }, []);

  useEffect(() => {
    if (prefersReducedMotion) {
      setVisualizerBars([10, 16, 12, 20, 14, 24, 16, 12, 20, 16, 22, 14, 18, 12, 16, 10]);
      return;
    }
    let interval: number;
    if (audioState.isPlaying || isPlaying) {
      interval = window.setInterval(() => {
        setVisualizerBars(
          Array.from({ length: 16 }, () => Math.floor(Math.random() * 22) + 6)
        );
      }, 150);
    } else {
      setVisualizerBars(new Array(16).fill(6));
    }
    return () => clearInterval(interval);
  }, [audioState.isPlaying, isPlaying, prefersReducedMotion]);

  // Auto-detect YouTube links & fetch title/cover
  useEffect(() => {
    const ytId = extractYouTubeId(songUrlInput);
    setDetectedYtId(ytId);
    if (!ytId) {
      setSongCoverPreview('');
      return;
    }

    let active = true;
    setSongCoverPreview(getYouTubeThumbnailUrl(ytId));
    setIsFetchingMeta(true);
    fetchYouTubeMetadata(songUrlInput)
      .then((meta) => {
        if (!active || !meta) return;
        setSongTitleInput((prev) => prev.trim() || meta.title);
        setSongArtistInput((prev) => prev.trim() || meta.artist);
        setSongCoverPreview(meta.coverUrl);
      })
      .finally(() => {
        if (active) setIsFetchingMeta(false);
      });

    return () => {
      active = false;
    };
  }, [songUrlInput]);

  const parseStrictYouTubeUrl = (raw: string): string | null => {
    const trimmed = raw.trim();
    if (!trimmed) return null;
    if (!/(youtube\.com|youtu\.be|music\.youtube\.com|youtube-nocookie\.com)/i.test(trimmed)) {
      return null;
    }
    return extractYouTubeId(trimmed);
  };

  // Auto-detect YouTube link for Trilha da Semana
  useEffect(() => {
    const trimmed = weeklyUrlInput.trim();
    if (!trimmed) {
      setWeeklyYtId(null);
      setWeeklyTitleInput('');
      setWeeklyArtistInput('');
      setWeeklyCoverPreview('');
      setWeeklyError('');
      return;
    }
    const ytId = parseStrictYouTubeUrl(trimmed);
    setWeeklyYtId(ytId);
    if (!ytId) {
      setWeeklyTitleInput('');
      setWeeklyArtistInput('');
      setWeeklyCoverPreview('');
      setWeeklyError('Use apenas links válidos do YouTube (youtube.com, youtu.be ou music.youtube.com).');
      return;
    }

    setWeeklyError('');
    let active = true;
    setWeeklyCoverPreview(getYouTubeThumbnailUrl(ytId));
    setIsFetchingWeeklyMeta(true);
    fetchYouTubeMetadata(trimmed)
      .then((meta) => {
        if (!active || !meta) return;
        setWeeklyTitleInput(meta.title || '');
        setWeeklyArtistInput(meta.artist || '');
        setWeeklyCoverPreview(meta.coverUrl || getYouTubeThumbnailUrl(ytId));
      })
      .finally(() => {
        if (active) setIsFetchingWeeklyMeta(false);
      });

    return () => {
      active = false;
    };
  }, [weeklyUrlInput]);

  const weeklyPick = seasonalState.coupleHub?.weeklySong;
  const weeklySongObj = weeklyPick?.songId
    ? songs.find((s) => s.id === weeklyPick.songId)
    : undefined;
  const weeklyDisplayTitle = weeklySongObj?.title || weeklyPick?.title;
  const weeklyDisplayArtist = weeklySongObj?.artist || weeklyPick?.artist;
  const weeklyDisplayCover = weeklySongObj?.coverUrl || weeklyPick?.coverUrl;
  const weeklyWatchUrl =
    (weeklySongObj && getYouTubeWatchUrl(weeklySongObj)) ||
    (weeklyPick?.youtubeId ? `https://www.youtube.com/watch?v=${weeklyPick.youtubeId}` : null);

  const handleSaveWeeklyYouTube = (e: React.FormEvent) => {
    e.preventDefault();
    const raw = weeklyUrlInput.trim();
    const ytId = parseStrictYouTubeUrl(raw);
    if (!ytId) {
      setWeeklyError('Cole um link válido do YouTube (ex: https://www.youtube.com/watch?v=... ou https://youtu.be/...).');
      return;
    }

    const existing = songs.find(
      (s) => (s.youtubeId || extractYouTubeId(s.audioUrl)) === ytId
    );
    const title = weeklyTitleInput.trim() || existing?.title || 'Trilha da Semana (YouTube)';
    const artist = weeklyArtistInput.trim() || existing?.artist || `${config.myName} & ${config.partnerName}`;
    const coverUrl = weeklyCoverPreview || existing?.coverUrl || getYouTubeThumbnailUrl(ytId);

    const targetSongId = existing
      ? existing.id
      : addSong({
          title,
          artist,
          duration: 210,
          durationFormatted: '3:30',
          audioUrl: `https://www.youtube.com/watch?v=${ytId}`,
          youtubeId: ytId,
          sourceType: 'youtube',
          coverUrl,
          lyrics: weeklyNoteInput.trim()
            ? [weeklyNoteInput.trim()]
            : ['Trilha da Semana escolhida por link do YouTube ♡'],
        }).id;

    setWeeklySongPick(targetSongId, weeklyNoteInput, {
      youtubeId: ytId,
      title,
      artist,
      coverUrl,
    });

    setWeeklyUrlInput('');
    setWeeklyTitleInput('');
    setWeeklyArtistInput('');
    setWeeklyNoteInput('');
    setWeeklyCoverPreview('');
    setWeeklyYtId(null);
    setWeeklyError('');
  };

  const activeDuration = audioState.duration || currentSong?.duration || 214;
  const activeCurrentTime = audioState.isFileAvailable
    ? audioState.currentTime
    : audioState.currentTime || playbackTime || 0;
  const progressPercent = Math.min(100, (activeCurrentTime / Math.max(1, activeDuration)) * 100);

  const orderedSongs = [...songs].sort((a, b) => {
    if (a.id === 'song-te-vivo') return -1;
    if (b.id === 'song-te-vivo') return 1;
    return 0;
  });

  const formatTime = (seconds: number) => {
    const safe = Number.isFinite(seconds) && seconds >= 0 ? seconds : 0;
    const mins = Math.floor(safe / 60);
    const secs = Math.floor(safe % 60);
    return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
  };

  const handleRangeSeek = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!currentSong) return;
    const nextTime = parseFloat(e.target.value);
    if (Number.isFinite(nextTime)) {
      realAudio.seek(nextTime);
    }
  };

  const handleVolumeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    realAudio.setVolume(parseFloat(e.target.value));
  };

  const handleToggleMute = () => {
    realAudio.toggleMute();
  };

  const handlePlaySong = (song: Song) => {
    playSong(song);
  };

  const handleVinylClick = () => {
    triggerHeartExplosion(0.5, 0.4);
    triggerEasterEgg('egg-vinyl-spin');
    showToast('A nossa trilha continua girando para sempre.', 'music');
  };

  const handleMp3Pick = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setIsUploadingMp3(true);
    try {
      const cleanName = file.name.replace(/\.[^/.]+$/, '').replace(/[_-]+/g, ' ').trim();
      const songKey = `song-${Date.now()}`;
      const objectUrl = URL.createObjectURL(file);

      const dur = await new Promise<number>((resolve) => {
        const audio = new Audio(objectUrl);
        audio.addEventListener('loadedmetadata', () => {
          const val = Math.round(audio.duration) || 210;
          URL.revokeObjectURL(objectUrl);
          resolve(val);
        });
        audio.addEventListener('error', () => {
          URL.revokeObjectURL(objectUrl);
          resolve(210);
        });
      });

      const uploaded = await uploadSupabaseAudioFile(songKey, file);
      const finalAudioUrl = uploaded.publicUrl
        ? uploaded.publicUrl
        : await saveMediaBlob(songKey, file);

      const mins = Math.floor(dur / 60);
      const secs = dur % 60;
      const durFormatted = `${mins}:${secs < 10 ? '0' : ''}${secs}`;

      const newSongPayload: Omit<Song, 'id'> = {
        title: songTitleInput.trim() || cleanName || 'Nossa Canção',
        artist: songArtistInput.trim() || `${config.myName} & ${config.partnerName}`,
        duration: dur,
        durationFormatted: durFormatted,
        audioUrl: finalAudioUrl,
        sourceType: 'audio',
        coverUrl: photos[0]?.url || '',
        lyrics: ['Trilha adicionada diretamente do aparelho para o Nosso Mundo ♡'],
      };

      addSong(newSongPayload);
      setIsAddModalOpen(false);
      if (!uploaded.publicUrl) {
        showToast(
          'MP3 salvo neste aparelho. Para sincronizar o áudio nos dois celulares, ative o bucket couple_media no Supabase.',
          'music',
          undefined,
          { targetView: 'musica', title: 'Música' }
        );
      }
    } catch {
      showToast('Não foi possível importar este arquivo de áudio.', 'music', undefined, {
        targetView: 'musica',
        title: 'Música',
      });
    } finally {
      setIsUploadingMp3(false);
    }
  };

  const handleCreateSong = (e: React.FormEvent) => {
    e.preventDefault();
    const rawUrl = songUrlInput.trim();
    if (!rawUrl) {
      showToast('Cole o link do YouTube ou um link direto de áudio.', 'music');
      return;
    }

    const ytId = extractYouTubeId(rawUrl);
    const newSongPayload: Omit<Song, 'id'> = {
      title: songTitleInput.trim() || (ytId ? 'Nossa Música do YouTube' : 'Nossa Canção ♡'),
      artist: songArtistInput.trim() || `${config.myName} & ${config.partnerName}`,
      duration: 210,
      durationFormatted: '3:30',
      audioUrl: rawUrl,
      youtubeId: ytId || undefined,
      sourceType: ytId ? 'youtube' : 'audio',
      coverUrl: songCoverPreview || (ytId ? getYouTubeThumbnailUrl(ytId) : photos[0]?.url || ''),
      lyrics: songLyricsInput.trim()
        ? songLyricsInput.split('\n').map((l) => l.trim())
        : ['Trilha guardada com carinho para o Nosso Mundo ♡'],
    };

    addSong(newSongPayload);
    setSongUrlInput('');
    setSongTitleInput('');
    setSongArtistInput('');
    setSongCoverPreview('');
    setSongLyricsInput('');
    setIsAddModalOpen(false);
  };

  const emptyStateCard = (
    <motion.div
      initial={{ opacity: 0, scale: 0.97 }}
      animate={{ opacity: 1, scale: 1 }}
      className="glass-card-glow rounded-[2.2rem] p-8 border border-purple-400/25 shadow-2xl text-center space-y-4 bg-gradient-to-b from-[#160a2c]/90 to-[#080414]/95"
    >
      <div className="w-20 h-20 rounded-full mx-auto bg-gradient-to-tr from-purple-700/35 to-pink-600/35 border border-pink-400/40 flex items-center justify-center shadow-lg">
        <Music className="w-9 h-9 text-pink-300" />
      </div>
      <div className="space-y-1.5">
        <h3 className="text-xl font-bold text-white font-display">
          Nenhuma música adicionada ainda ♡
        </h3>
        <p className="text-xs text-purple-200/80 max-w-sm mx-auto leading-relaxed">
          Cole um link do YouTube ou envie um MP3 do celular para ouvir juntos em qualquer tela do site.
        </p>
      </div>
      <div className="flex flex-wrap items-center justify-center gap-2.5">
        <button
          type="button"
          onClick={() => setIsAddModalOpen(true)}
          className="inline-flex items-center gap-2 px-5 py-3 rounded-2xl bg-gradient-to-r from-pink-600 to-purple-600 text-white text-xs font-bold shadow-lg hover:brightness-110 active:scale-95 transition-all cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>Adicionar por Link</span>
        </button>
        <button
          type="button"
          onClick={() => mp3InputRef.current?.click()}
          disabled={isUploadingMp3}
          className="inline-flex items-center gap-2 px-5 py-3 rounded-2xl glass-panel border border-purple-400/35 text-purple-100 text-xs font-bold hover:border-pink-400/50 active:scale-95 transition-all cursor-pointer"
        >
          <Upload className="w-4 h-4" />
          <span>{isUploadingMp3 ? 'Enviando...' : 'Enviar MP3 do Celular'}</span>
        </button>
      </div>
    </motion.div>
  );

  const playerCard = !currentSong ? (
    emptyStateCard
  ) : (
    <motion.div
      initial={{ opacity: 0, scale: 0.97 }}
      animate={{ opacity: 1, scale: 1 }}
      className="glass-card-glow rounded-[2.4rem] p-5 sm:p-7 border border-purple-400/25 shadow-[0_20px_50px_-12px_rgba(225,29,116,0.22)] relative overflow-hidden flex flex-col items-center text-center bg-gradient-to-b from-[#160a2c]/92 to-[#070412]/96"
    >
      {/* Top Track Status Row */}
      <div className="w-full flex items-center justify-between gap-2 mb-2">
        {currentSong.id === 'song-te-vivo' ? (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#e8c589]/15 border border-[#e8c589]/35 text-[11px] font-semibold text-[#f3dcb1]">
            <Disc3 className="w-3.5 h-3.5" />
            <span>Faixa Principal</span>
          </span>
        ) : (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-purple-500/15 border border-purple-400/30 text-[11px] font-medium text-purple-200">
            <Music className="w-3.5 h-3.5" />
            <span>Tocando Agora</span>
          </span>
        )}

        {audioState.isBuffering && (
          <span className="inline-flex items-center gap-1.5 text-[11px] font-medium text-pink-200">
            <Loader2 className="w-3.5 h-3.5 animate-spin" />
            <span>Carregando áudio...</span>
          </span>
        )}
      </div>

      {/* Spinning Vinyl Album Cover */}
      <div className="relative my-4 cursor-pointer group z-10" onClick={handleVinylClick}>
        <motion.div
          animate={
            !prefersReducedMotion && (audioState.isPlaying || isPlaying)
              ? { rotate: 360 }
              : { rotate: 0 }
          }
          transition={{ duration: 18, repeat: Infinity, ease: 'linear' }}
          className="w-44 h-44 sm:w-52 sm:h-52 rounded-full p-2 bg-gradient-to-tr from-purple-600 via-pink-500 to-[#e8c589] shadow-[0_0_36px_rgba(225,29,116,0.35)] flex items-center justify-center relative group-hover:scale-[1.03] transition-transform"
        >
          {resolvedCover ? (
            <img
              src={resolvedCover}
              alt={currentSong.title}
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover rounded-full border-4 border-[#06030e]"
            />
          ) : (
            <div className="w-full h-full rounded-full border-4 border-[#06030e] bg-gradient-to-br from-[#2a0c4e] via-[#17062d] to-[#080214] flex items-center justify-center">
              <Music className="w-16 h-16 text-pink-300/40" />
            </div>
          )}
          <div className="absolute w-11 h-11 rounded-full bg-[#080214] border-2 border-[#e8c589]/55 flex items-center justify-center shadow-lg">
            <Heart className="w-4 h-4 text-pink-400 fill-pink-400" />
          </div>
        </motion.div>
      </div>

      {/* Honest Error / Notice Banner with Fallback Actions */}
      {(audioState.fileNotFoundNotice || !audioState.isFileAvailable) && (
        <div className="w-full mb-3 p-3 rounded-2xl bg-amber-500/12 border border-amber-400/35 text-left flex flex-col gap-2.5">
          <div className="flex items-start gap-2 text-xs text-amber-100">
            <AlertCircle className="w-4 h-4 text-amber-300 shrink-0 mt-0.5" />
            <span>
              {audioState.fileNotFoundNotice ||
                'Áudio indisponível no momento — você pode abrir no YouTube ou enviar um MP3.'}
            </span>
          </div>
          <div className="flex items-center gap-2 flex-wrap">
            {getYouTubeWatchUrl(currentSong) && (
              <a
                href={getYouTubeWatchUrl(currentSong)!}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-rose-500/25 hover:bg-rose-500/35 border border-rose-300/40 text-[11px] font-bold text-rose-100 whitespace-nowrap"
              >
                <ExternalLink className="w-3.5 h-3.5" />
                <span>Abrir no YouTube</span>
              </a>
            )}
            <button
              type="button"
              onClick={() => mp3InputRef.current?.click()}
              className="px-3 py-1.5 rounded-xl bg-amber-400/20 hover:bg-amber-400/30 border border-amber-300/40 text-[11px] font-bold text-amber-100 whitespace-nowrap cursor-pointer"
            >
              Enviar MP3
            </button>
          </div>
        </div>
      )}

      {/* Subtle Audio Waveform Visualizer */}
      <div className="flex items-end justify-center gap-1.5 h-7 my-1.5" aria-hidden="true">
        {visualizerBars.map((height, i) => (
          <div
            key={i}
            className="w-1.5 rounded-full bg-gradient-to-t from-purple-500 to-pink-400 transition-all duration-150"
            style={{ height: `${Math.max(4, height)}px` }}
          />
        ))}
      </div>

      {/* Song Title & Artist */}
      <div className="w-full mt-2 flex items-center justify-between gap-2">
        <div className="text-left flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <h3 className="text-lg md:text-xl font-bold text-white truncate font-display">
              {currentSong.title}
            </h3>
            {(currentSong.youtubeId || extractYouTubeId(currentSong.audioUrl)) && (
              <span className="px-2 py-0.5 rounded-full bg-rose-500/20 border border-rose-400/35 text-[10px] font-bold text-rose-200 shrink-0">
                YouTube
              </span>
            )}
          </div>
          <p className="text-xs text-purple-200/80 truncate">{currentSong.artist}</p>
        </div>

        <button
          type="button"
          onClick={() => toggleFavoriteSong(currentSong.id)}
          className="p-2.5 min-w-[44px] min-h-[44px] flex items-center justify-center text-purple-300 hover:text-pink-400 transition-colors cursor-pointer"
          aria-label="Favoritar música"
        >
          <Heart
            className={`w-5 h-5 ${
              currentSong.isFavorite
                ? 'text-pink-400 fill-pink-400'
                : 'text-purple-300'
            }`}
          />
        </button>
      </div>

      {/* Scrubbable Range Slider */}
      <div className="w-full my-3">
        <div className="relative flex items-center">
          <input
            type="range"
            min={0}
            max={Math.max(1, activeDuration)}
            step={1}
            value={Math.min(activeCurrentTime, Math.max(1, activeDuration))}
            onChange={handleRangeSeek}
            aria-label="Progresso da música"
            className="w-full h-2 rounded-full appearance-none cursor-pointer accent-pink-500 bg-purple-950/90 border border-purple-500/25"
            style={{
              background: `linear-gradient(to right, #e11d74 ${progressPercent}%, rgba(59, 7, 100, 0.75) ${progressPercent}%)`,
            }}
          />
        </div>

        <div className="flex items-center justify-between text-xs text-purple-200/75 font-mono mt-1.5 tabular-nums">
          <span>{formatTime(activeCurrentTime)}</span>
          <span>{formatTime(activeDuration)}</span>
        </div>
      </div>

      {/* Playback Controls */}
      <div className="flex items-center justify-center gap-3 sm:gap-4 my-2">
        <button
          type="button"
          onClick={toggleShuffle}
          aria-label="Aleatório"
          className={`p-2.5 min-w-[44px] min-h-[44px] flex items-center justify-center rounded-full glass-panel transition-all cursor-pointer ${
            isShuffle ? 'text-pink-300 border border-pink-400/40' : 'text-purple-300/75 hover:text-white'
          }`}
        >
          <Shuffle className="w-4 h-4" />
        </button>

        <button
          type="button"
          onClick={prevSong}
          aria-label="Música anterior"
          className="p-3 min-w-[44px] min-h-[44px] flex items-center justify-center rounded-full glass-panel text-purple-100 hover:text-pink-300 active:scale-90 transition-all cursor-pointer"
        >
          <SkipBack className="w-5 h-5 fill-current" />
        </button>

        <button
          type="button"
          onClick={togglePlay}
          aria-label={audioState.isPlaying || isPlaying ? 'Pausar' : 'Tocar'}
          className="w-16 h-16 rounded-full bg-gradient-to-tr from-purple-600 via-pink-600 to-rose-500 flex items-center justify-center text-white shadow-[0_0_28px_rgba(225,29,116,0.5)] active:scale-95 hover:brightness-110 transition-all cursor-pointer"
        >
          {audioState.isBuffering ? (
            <Loader2 className="w-7 h-7 animate-spin" />
          ) : audioState.isPlaying || isPlaying ? (
            <Pause className="w-7 h-7 fill-current" />
          ) : (
            <Play className="w-7 h-7 fill-current translate-x-0.5" />
          )}
        </button>

        <button
          type="button"
          onClick={nextSong}
          aria-label="Próxima música"
          className="p-3 min-w-[44px] min-h-[44px] flex items-center justify-center rounded-full glass-panel text-purple-100 hover:text-pink-300 active:scale-90 transition-all cursor-pointer"
        >
          <SkipForward className="w-5 h-5 fill-current" />
        </button>

        <button
          type="button"
          onClick={toggleLoop}
          aria-label="Repetir"
          className={`p-2.5 min-w-[44px] min-h-[44px] flex items-center justify-center rounded-full glass-panel transition-all cursor-pointer ${
            isLoop ? 'text-pink-300 border border-pink-400/40' : 'text-purple-300/75 hover:text-white'
          }`}
        >
          <Repeat className="w-4 h-4" />
        </button>
      </div>

      {/* Volume Control */}
      <div className="w-full max-w-xs flex items-center gap-3 mt-3 pt-3 border-t border-purple-500/15">
        <button
          type="button"
          onClick={handleToggleMute}
          className="text-purple-300 hover:text-white cursor-pointer p-1"
          title={audioState.isMuted ? 'Desmutar' : 'Mutar'}
        >
          {audioState.isMuted ? (
            <VolumeX className="w-4 h-4 text-rose-400" />
          ) : (
            <Volume2 className="w-4 h-4" />
          )}
        </button>
        <input
          type="range"
          min="0"
          max="1"
          step="0.05"
          value={audioState.isMuted ? 0 : audioState.volume}
          onChange={handleVolumeChange}
          aria-label="Volume"
          className="w-full accent-pink-500 cursor-pointer h-1.5 bg-purple-950 rounded-lg"
        />
        <span className="text-[11px] text-purple-200/80 font-mono w-9 tabular-nums">
          {audioState.isMuted ? '0%' : `${Math.round(audioState.volume * 100)}%`}
        </span>
      </div>
    </motion.div>
  );

  const lyricsPanel = !currentSong ? (
    emptyStateCard
  ) : (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="glass-card-glow rounded-3xl p-6 border border-purple-400/25 shadow-2xl space-y-4 max-h-[540px] overflow-y-auto text-center"
    >
      <div className="border-b border-purple-500/20 pb-3">
        <h3 className="text-lg font-bold text-white font-display">{currentSong.title}</h3>
        <p className="text-xs text-pink-300 font-medium">{currentSong.artist}</p>
      </div>

      <div className="space-y-3 py-2">
        {currentSong.lyrics && currentSong.lyrics.length > 0 ? (
          currentSong.lyrics.map((line, idx) => (
            <p
              key={idx}
              className={`text-sm md:text-base leading-relaxed transition-colors ${
                line === '' ? 'py-1' : 'text-purple-100/90 font-light hover:text-pink-200'
              }`}
            >
              {line}
            </p>
          ))
        ) : (
          <p className="text-xs text-purple-300/75 italic">
            Melodia especial guardada para vocês dois ♡
          </p>
        )}
      </div>
    </motion.div>
  );

  const playlistPanel =
    orderedSongs.length === 0 ? (
      emptyStateCard
    ) : (
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="glass-card-glow rounded-3xl p-4 sm:p-6 border border-purple-400/25 shadow-2xl space-y-3"
      >
        <div className="pb-2.5 border-b border-purple-500/20 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-base font-bold text-white font-display">
              Trilhas do Nosso Amor ♡
            </h3>
            <p className="text-xs text-purple-300/75">
              {orderedSongs.length} {orderedSongs.length === 1 ? 'faixa salva' : 'faixas salvas'}
            </p>
          </div>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => mp3InputRef.current?.click()}
              disabled={isUploadingMp3}
              className="px-3 py-1.5 rounded-xl glass-panel border border-purple-400/30 text-purple-100 hover:border-pink-400/45 text-xs font-semibold flex items-center gap-1 cursor-pointer"
            >
              <Upload className="w-3.5 h-3.5" />
              <span>{isUploadingMp3 ? 'Enviando...' : 'MP3'}</span>
            </button>
            <button
              type="button"
              onClick={() => setIsAddModalOpen(true)}
              className="px-3 py-1.5 rounded-xl bg-gradient-to-r from-pink-600 to-purple-600 text-white text-xs font-bold flex items-center gap-1 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Link</span>
            </button>
          </div>
        </div>

        <div className="space-y-2.5 max-h-[460px] overflow-y-auto pr-0.5">
          {orderedSongs.map((song, index) => {
            const isThis = currentSong?.id === song.id;
            const isYt = Boolean(song.youtubeId || extractYouTubeId(song.audioUrl));
            const isPrimary = song.id === 'song-te-vivo';
            return (
              <div
                key={song.id}
                onClick={() => handlePlaySong(song)}
                className={`p-3 rounded-2xl flex items-center justify-between gap-2 cursor-pointer transition-all ${
                  isThis
                    ? 'bg-pink-500/20 border border-pink-400/45 shadow-md'
                    : isPrimary
                    ? 'bg-[#e8c589]/8 border border-[#e8c589]/30 hover:bg-[#e8c589]/14'
                    : 'glass-panel hover:bg-purple-900/30 border border-purple-500/15'
                }`}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-10 h-10 rounded-xl bg-purple-950 flex items-center justify-center text-xs font-bold text-purple-200 flex-shrink-0 overflow-hidden border border-purple-500/25">
                    {isThis && audioState.isBuffering ? (
                      <Loader2 className="w-4 h-4 text-pink-300 animate-spin" />
                    ) : isThis && (audioState.isPlaying || isPlaying) ? (
                      <Disc3 className="w-4 h-4 text-pink-300 animate-spin" />
                    ) : song.coverUrl ? (
                      <img
                        src={song.coverUrl}
                        alt={song.title}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      index + 1
                    )}
                  </div>

                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <h4
                        className={`text-sm font-semibold truncate ${
                          isThis ? 'text-pink-200 font-bold' : 'text-white'
                        }`}
                      >
                        {song.title}
                      </h4>
                      {isPrimary && (
                        <span className="px-1.5 py-0.5 rounded bg-[#e8c589]/20 border border-[#e8c589]/40 text-[9px] font-bold text-[#f3dcb1] shrink-0">
                          Principal
                        </span>
                      )}
                      {isYt && (
                        <span className="px-1.5 py-0.5 rounded bg-rose-500/20 text-[9px] font-bold text-rose-200 shrink-0">
                          YT
                        </span>
                      )}
                    </div>
                    <p className="text-[11px] text-purple-200/75 truncate">{song.artist}</p>
                  </div>
                </div>

                <div className="flex items-center gap-2 flex-shrink-0">
                  <span className="text-xs text-purple-200/75 font-mono tabular-nums">
                    {song.durationFormatted}
                  </span>

                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      toggleFavoriteSong(song.id);
                    }}
                    title="Favoritar"
                    className="p-2 text-purple-300 hover:text-pink-400 transition-colors cursor-pointer"
                  >
                    <Heart
                      className={`w-4 h-4 ${
                        song.isFavorite ? 'text-pink-400 fill-pink-400' : ''
                      }`}
                    />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </motion.div>
    );

  const weeklyTrackCard = (
    <motion.section
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.24 }}
      className="mt-10 sm:mt-12 glass-card-glow rounded-[2rem] p-5 sm:p-7 border border-rose-400/25 shadow-[0_18px_46px_-14px_rgba(225,29,116,0.2)] space-y-6 bg-gradient-to-b from-[#17092e]/92 to-[#090414]/96"
    >
      <div className="space-y-1.5">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-rose-500/15 border border-rose-400/30 text-[11px] font-semibold text-rose-200">
          <Youtube className="w-3.5 h-3.5" />
          <span>Apenas YouTube</span>
        </div>
        <h3 className="text-lg sm:text-xl font-bold text-white font-display">
          Trilha da Semana ♡
        </h3>
        <p className="text-xs text-purple-200/75 leading-relaxed">
          Cole um link do YouTube abaixo para definir a música que tá marcando vocês dois nesta semana.
        </p>
      </div>

      {/* Current Weekly Track Preview */}
      {weeklyDisplayTitle && (
        <div className="rounded-2xl p-4 bg-black/40 border border-indigo-400/30 flex items-center gap-3.5">
          {weeklyDisplayCover && (
            <img
              src={weeklyDisplayCover}
              alt={weeklyDisplayTitle}
              referrerPolicy="no-referrer"
              className="w-14 h-14 rounded-xl object-cover shrink-0 border border-white/15"
            />
          )}
          <div className="min-w-0 flex-1 space-y-0.5">
            <span className="text-[10px] uppercase tracking-wider font-semibold text-[#e8c589] block">
              Atual · por {weeklyPick?.pickedBy}
            </span>
            <h4 className="text-sm font-bold text-white truncate">{weeklyDisplayTitle}</h4>
            <p className="text-[11px] text-purple-200/75 truncate">
              {weeklyDisplayArtist || 'YouTube'}
            </p>
            {weeklyPick?.note && (
              <p className="text-xs text-pink-200/90 italic pt-1 leading-snug">
                “{weeklyPick.note}”
              </p>
            )}
          </div>
          <div className="flex flex-col gap-2 shrink-0">
            {weeklySongObj && (
              <button
                type="button"
                onClick={() => handlePlaySong(weeklySongObj)}
                aria-label="Tocar trilha da semana"
                className="min-w-[44px] min-h-[44px] rounded-xl bg-gradient-to-tr from-[#7c3aed] to-[#e11d74] text-white flex items-center justify-center cursor-pointer shadow"
              >
                <Play className="w-4 h-4 fill-white" />
              </button>
            )}
            {weeklyWatchUrl && (
              <a
                href={weeklyWatchUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Abrir no YouTube"
                className="min-w-[44px] min-h-[34px] rounded-xl bg-rose-500/20 hover:bg-rose-500/30 border border-rose-400/35 text-rose-200 flex items-center justify-center"
              >
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            )}
          </div>
        </div>
      )}

      {/* YouTube-Only Form */}
      <form onSubmit={handleSaveWeeklyYouTube} className="space-y-4 pt-2 border-t border-white/10">
        <div className="space-y-1.5">
          <label
            htmlFor="weekly-yt-url"
            className="text-xs font-semibold text-pink-200 block"
          >
            Link do YouTube *
          </label>
          <div className="relative">
            <LinkIcon className="w-4 h-4 text-purple-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              id="weekly-yt-url"
              type="text"
              inputMode="url"
              autoCapitalize="none"
              autoCorrect="off"
              spellCheck={false}
              value={weeklyUrlInput}
              onChange={(e) => setWeeklyUrlInput(e.target.value)}
              placeholder="https://www.youtube.com/watch?v=... ou youtu.be/..."
              className="w-full min-h-[46px] pl-10 pr-3.5 rounded-2xl bg-black/45 border border-purple-400/30 text-white text-xs font-mono focus:outline-none focus:border-pink-400"
            />
          </div>
          {weeklyError && (
            <p className="text-[11px] text-rose-300 flex items-start gap-1.5 pt-1">
              <AlertCircle className="w-3.5 h-3.5 shrink-0 mt-0.5" />
              <span>{weeklyError}</span>
            </p>
          )}
        </div>

        {(weeklyYtId || isFetchingWeeklyMeta) && (
          <div className="p-3 rounded-2xl bg-purple-950/55 border border-pink-400/30 flex items-center gap-3">
            {weeklyCoverPreview && (
              <img
                src={weeklyCoverPreview}
                alt="Capa do YouTube"
                className="w-12 h-12 rounded-xl object-cover shrink-0 border border-white/15"
              />
            )}
            <div className="min-w-0 flex-1 text-xs">
              {isFetchingWeeklyMeta ? (
                <span className="flex items-center gap-1.5 text-pink-200">
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  <span>Buscando dados do YouTube...</span>
                </span>
              ) : (
                <div className="space-y-0.5">
                  <span className="text-emerald-300 font-semibold inline-flex items-center gap-1">
                    <Check className="w-3.5 h-3.5" />
                    <span>Link do YouTube reconhecido!</span>
                  </span>
                  {weeklyTitleInput && (
                    <p className="text-white font-semibold truncate">{weeklyTitleInput}</p>
                  )}
                </div>
              )}
            </div>
          </div>
        )}

        <div className="space-y-1.5">
          <label
            htmlFor="weekly-yt-note"
            className="text-xs font-medium text-purple-200/85 block"
          >
            Dedicatória rápida (opcional)
          </label>
          <input
            id="weekly-yt-note"
            type="text"
            maxLength={120}
            value={weeklyNoteInput}
            onChange={(e) => setWeeklyNoteInput(e.target.value)}
            placeholder="Por que essa música lembra a gente?"
            className="w-full min-h-[44px] px-3.5 rounded-2xl bg-black/45 border border-white/15 text-xs text-white focus:outline-none focus:border-pink-400"
          />
        </div>

        <button
          type="submit"
          disabled={!weeklyYtId}
          className="w-full min-h-[46px] rounded-2xl bg-gradient-to-r from-[#7c3aed] to-[#e11d74] disabled:opacity-45 disabled:cursor-not-allowed text-white text-xs sm:text-sm font-bold shadow-lg flex items-center justify-center gap-2 cursor-pointer transition hover:brightness-110 active:scale-[0.99]"
        >
          <Youtube className="w-4 h-4" />
          <span>Definir Trilha da Semana ♡</span>
        </button>
      </form>
    </motion.section>
  );

  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -12 }}
      transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
      className="space-y-6 pb-28 max-w-5xl mx-auto"
    >
      {/* Hidden Direct MP3 Input */}
      <input
        ref={mp3InputRef}
        type="file"
        accept="audio/*"
        onChange={handleMp3Pick}
        className="hidden"
      />

      {/* Header */}
      <div className="text-center space-y-1.5">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-purple-500/15 border border-purple-400/30 text-xs font-semibold text-purple-200 mb-1">
          <Music className="w-3.5 h-3.5 text-pink-300" />
          <span>Trilha Sonora do Casal</span>
        </div>
        <h2 className="text-2xl md:text-3xl font-bold text-white font-display">
          Músicas Que Falam de Nós ♡
        </h2>
        <p className="text-xs md:text-sm text-purple-200/75 max-w-lg mx-auto">
          Toque nossa faixa principal ou adicione canções pelo YouTube e arquivos MP3 do celular.
        </p>
      </div>

      {/* Action Controls Bar */}
      <div className="flex flex-wrap items-center justify-center gap-2">
        {/* Mobile Tab Switcher */}
        <div className="flex lg:hidden items-center gap-1 p-1 rounded-2xl glass-panel border border-purple-500/20">
          {[
            { id: 'player', label: 'Tocar', icon: Play },
            { id: 'letras', label: 'Letras', icon: FileText },
            { id: 'playlist', label: `Lista (${orderedSongs.length})`, icon: ListMusic },
          ].map((tab) => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id as 'player' | 'letras' | 'playlist')}
                className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-medium transition-all cursor-pointer ${
                  activeTab === tab.id
                    ? 'bg-pink-500/30 text-pink-100 shadow-md border border-pink-400/35'
                    : 'text-purple-200/75 hover:text-white'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        <button
          type="button"
          onClick={() => setIsAddModalOpen(true)}
          className="flex items-center gap-1.5 px-4 min-h-[40px] rounded-2xl bg-gradient-to-r from-pink-600 to-purple-600 text-white text-xs font-bold shadow-md hover:brightness-110 active:scale-95 transition-all cursor-pointer"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>Adicionar por Link</span>
        </button>

        <button
          type="button"
          onClick={() => mp3InputRef.current?.click()}
          disabled={isUploadingMp3}
          className="flex items-center gap-1.5 px-4 min-h-[40px] rounded-2xl glass-panel border border-purple-400/30 text-purple-100 hover:border-pink-400/45 text-xs font-semibold transition-all cursor-pointer"
        >
          <Upload className="w-3.5 h-3.5 text-pink-300" />
          <span>{isUploadingMp3 ? 'Salvando MP3...' : 'Enviar MP3 do Celular'}</span>
        </button>
      </div>

      {/* Desktop 2-Column Stage + Playlist/Lyrics */}
      <div className="hidden lg:grid lg:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)] gap-6 items-start">
        <div>
          {playerCard}
          {weeklyTrackCard}
        </div>
        <div className="space-y-3">
          <div className="flex items-center gap-1 p-1 rounded-2xl glass-panel border border-purple-500/20 w-fit">
            <button
              type="button"
              onClick={() => setDesktopSideTab('playlist')}
              className={`flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold cursor-pointer transition ${
                desktopSideTab === 'playlist'
                  ? 'bg-pink-500/30 text-pink-100 border border-pink-400/35'
                  : 'text-purple-200/75 hover:text-white'
              }`}
            >
              <ListMusic className="w-3.5 h-3.5" />
              <span>Lista ({orderedSongs.length})</span>
            </button>
            <button
              type="button"
              onClick={() => setDesktopSideTab('letras')}
              className={`flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold cursor-pointer transition ${
                desktopSideTab === 'letras'
                  ? 'bg-pink-500/30 text-pink-100 border border-pink-400/35'
                  : 'text-purple-200/75 hover:text-white'
              }`}
            >
              <FileText className="w-3.5 h-3.5" />
              <span>Letras & Dedicatória</span>
            </button>
          </div>
          {desktopSideTab === 'playlist' ? playlistPanel : lyricsPanel}
        </div>
      </div>

      {/* Mobile Tab Views */}
      <div className="lg:hidden max-w-lg mx-auto">
        {activeTab === 'player' && (
          <div>
            {playerCard}
            {weeklyTrackCard}
          </div>
        )}
        {activeTab === 'letras' && lyricsPanel}
        {activeTab === 'playlist' && playlistPanel}
      </div>

      {/* Add Music Modal */}
      {typeof document !== 'undefined' &&
        createPortal(
          <AnimatePresence>
            {isAddModalOpen && (
              <div
                className="fixed inset-0 z-[90] bg-black/85 backdrop-blur-md flex items-center justify-center p-4"
                onClick={() => setIsAddModalOpen(false)}
              >
                <motion.form
                  onSubmit={handleCreateSong}
                  initial={{ scale: 0.94, opacity: 0, y: 12 }}
                  animate={{ scale: 1, opacity: 1, y: 0 }}
                  exit={{ scale: 0.94, opacity: 0, y: 12 }}
                  onClick={(e) => e.stopPropagation()}
                  className="w-full max-w-md bg-[#110526] border border-pink-400/40 rounded-3xl p-5 sm:p-6 shadow-2xl space-y-4"
                >
                  <div className="flex items-center justify-between pb-2 border-b border-purple-500/20">
                    <div className="flex items-center gap-2">
                      <Youtube className="w-5 h-5 text-pink-400" />
                      <h3 className="text-base font-bold text-white font-display">
                        Adicionar Música ♡
                      </h3>
                    </div>
                    <button
                      type="button"
                      onClick={() => setIsAddModalOpen(false)}
                      className="p-1.5 rounded-full text-purple-300 hover:text-white cursor-pointer"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>

                  <p className="text-xs text-purple-200/80 leading-relaxed">
                    Cole um link do <strong>YouTube</strong>, <strong>YouTube Music</strong> ou link MP3 direto. Você também pode enviar um arquivo MP3 do aparelho.
                  </p>

                  <div className="space-y-3">
                    <div>
                      <label className="text-xs font-semibold text-pink-200 block mb-1">
                        Link do YouTube ou Áudio *
                      </label>
                      <div className="relative">
                        <LinkIcon className="w-4 h-4 text-purple-400 absolute left-3 top-1/2 -translate-y-1/2" />
                        <input
                          type="text"
                          required
                          autoFocus
                          value={songUrlInput}
                          onChange={(e) => setSongUrlInput(e.target.value)}
                          placeholder="https://www.youtube.com/watch?v=..."
                          className="w-full pl-9 pr-3 py-2.5 rounded-xl bg-purple-950/80 border border-purple-500/40 text-white text-xs font-mono focus:outline-none focus:border-pink-400"
                        />
                      </div>
                    </div>

                    {(detectedYtId || isFetchingMeta) && (
                      <div className="p-2.5 rounded-2xl bg-purple-950/60 border border-pink-400/30 flex items-center gap-3">
                        {songCoverPreview && (
                          <img
                            src={songCoverPreview}
                            alt="Capa YouTube"
                            className="w-12 h-12 rounded-xl object-cover shrink-0 border border-white/15"
                          />
                        )}
                        <div className="min-w-0 flex-1 text-xs">
                          {isFetchingMeta ? (
                            <span className="flex items-center gap-1.5 text-pink-300">
                              <Loader2 className="w-3.5 h-3.5 animate-spin" />
                              Buscando informações da música...
                            </span>
                          ) : (
                            <span className="text-emerald-300 font-semibold inline-flex items-center gap-1">
                              <Check className="w-3.5 h-3.5" />
                              <span>Link do YouTube reconhecido!</span>
                            </span>
                          )}
                        </div>
                      </div>
                    )}

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      <div>
                        <label className="text-xs text-purple-300 block mb-1">Nome da Música</label>
                        <input
                          type="text"
                          value={songTitleInput}
                          onChange={(e) => setSongTitleInput(e.target.value)}
                          placeholder="Ex: Te Vivo"
                          className="w-full px-3 py-2 rounded-xl bg-purple-950/70 border border-purple-500/30 text-white text-xs focus:outline-none focus:border-pink-400"
                        />
                      </div>
                      <div>
                        <label className="text-xs text-purple-300 block mb-1">Cantor / Artista</label>
                        <input
                          type="text"
                          value={songArtistInput}
                          onChange={(e) => setSongArtistInput(e.target.value)}
                          placeholder="Ex: Luan Santana"
                          className="w-full px-3 py-2 rounded-xl bg-purple-950/70 border border-purple-500/30 text-white text-xs focus:outline-none focus:border-pink-400"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="text-xs text-purple-300 block mb-1">
                        Letra / Dedicatória (opcional)
                      </label>
                      <textarea
                        rows={2}
                        value={songLyricsInput}
                        onChange={(e) => setSongLyricsInput(e.target.value)}
                        placeholder="Escreva a letra ou uma dedicatória..."
                        className="w-full px-3 py-2 rounded-xl bg-purple-950/70 border border-purple-500/30 text-white text-xs focus:outline-none focus:border-pink-400"
                      />
                    </div>
                  </div>

                  <div className="flex flex-col sm:flex-row gap-2 pt-2">
                    <button
                      type="button"
                      onClick={() => mp3InputRef.current?.click()}
                      className="py-2.5 px-3 rounded-xl glass-panel border border-purple-400/35 text-xs font-semibold text-purple-100 flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      <Upload className="w-3.5 h-3.5 text-pink-300" />
                      <span>Usar MP3</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setIsAddModalOpen(false)}
                      className="flex-1 py-2.5 rounded-xl glass-panel text-xs font-semibold text-purple-200 cursor-pointer"
                    >
                      Cancelar
                    </button>
                    <button
                      type="submit"
                      className="flex-1 py-2.5 rounded-xl bg-gradient-to-r from-pink-600 to-purple-600 text-white text-xs font-bold shadow-lg cursor-pointer"
                    >
                      Salvar ♡
                    </button>
                  </div>
                </motion.form>
              </div>
            )}
          </AnimatePresence>,
          document.body
        )}
    </motion.div>
  );
};
