import React, { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  Bell,
  BellRing,
  Camera,
  Check,
  CheckCheck,
  Heart,
  KeyRound,
  Lock,
  Mic,
  MoreVertical,
  Pause,
  Phone,
  Play,
  Send,
  Shield,
  Sparkles,
  Square,
  Trash2,
  Unlock,
  Video,
  X,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { AnimatePresence, motion } from 'motion/react';
import { getCouplePhotoUrl } from '../../data/mediaAssets';
import { startCoupleCall } from '../ChatCallModal';

const QUICK_REPLIES = [
  'Te amo demais ♡',
  'Tô com saudade de você!',
  'Pensei em você agora ♡',
  'Você é meu lugar favorito ♡',
];

function formatLastSeen(iso: string | null | undefined): string {
  if (!iso) return 'Offline no momento';
  try {
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return 'Offline no momento';
    const hrs = d.getHours().toString().padStart(2, '0');
    const mins = d.getMinutes().toString().padStart(2, '0');
    return `Visto por último às ${hrs}:${mins}`;
  } catch {
    return 'Offline no momento';
  }
}

async function compressChatImage(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const maxDim = 820;
        let { width, height } = img;
        if (width > maxDim || height > maxDim) {
          if (width > height) {
            height = Math.round((height * maxDim) / width);
            width = maxDim;
          } else {
            width = Math.round((width * maxDim) / height);
            height = maxDim;
          }
        }
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(reader.result as string);
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL('image/jpeg', 0.78));
      };
      img.onerror = reject;
      img.src = reader.result as string;
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

const AudioBubblePlayer: React.FC<{ src: string; duration?: string }> = ({ src, duration }) => {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [playing, setPlaying] = useState(false);

  const toggle = () => {
    const el = audioRef.current;
    if (!el) return;
    if (playing) {
      el.pause();
      setPlaying(false);
    } else {
      el.play().catch(() => {});
      setPlaying(true);
    }
  };

  return (
    <div className="flex items-center gap-2.5 min-w-[175px] py-0.5">
      <audio
        ref={audioRef}
        src={src}
        preload="metadata"
        onEnded={() => setPlaying(false)}
        onPause={() => setPlaying(false)}
      />
      <button
        type="button"
        onClick={toggle}
        className="w-8 h-8 rounded-full bg-white/20 hover:bg-white/30 flex items-center justify-center text-white flex-shrink-0 cursor-pointer"
        aria-label={playing ? 'Pausar áudio' : 'Ouvir áudio'}
      >
        {playing ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5 ml-0.5" />}
      </button>
      <div className="flex-1 flex flex-col gap-1">
        <div className="flex items-center gap-0.5 h-3.5">
          {[35, 65, 95, 50, 80, 100, 60, 45, 85, 70, 50, 90, 40].map((h, i) => (
            <span
              key={i}
              style={{ height: `${h}%` }}
              className={`w-1 rounded-full transition-colors ${
                playing ? 'bg-pink-300' : 'bg-white/60'
              }`}
            />
          ))}
        </div>
        <span className="text-[10px] text-white/75 font-mono">{duration || '0:05'}</span>
      </div>
    </div>
  );
};

export const ChatView: React.FC = () => {
  const {
    chatMessages,
    sendChatMessage,
    config,
    photos,
    triggerHeartExplosion,
    markChatRead,
    isSpectator,
    onlinePeers,
    typingPeers,
    lastSeenPeers,
    notifyTyping,
    deletedForMeIds,
    deleteChatMessageForMe,
    deleteChatMessageForEveryone,
    chatLockConfig,
    isChatUnlocked,
    unlockChat,
    lockChat,
    updateChatLockConfig,
    notificationPermission,
    requestNotificationPermission,
    showToast,
  } = useApp();

  const [inputText, setInputText] = useState('');
  const [senderRole, setSenderRole] = useState<'eu' | 'ela'>(isSpectator ? 'eu' : 'ela');
  const [isSending, setIsSending] = useState(false);
  const [lightboxImage, setLightboxImage] = useState<string | null>(null);
  const [activeMenuMsgId, setActiveMenuMsgId] = useState<string | null>(null);

  // PIN gate & lock config state
  const [pinInput, setPinInput] = useState('');
  const [pinError, setPinError] = useState(false);
  const [isLockSettingsOpen, setIsLockSettingsOpen] = useState(false);
  const [customPinDraft, setCustomPinDraft] = useState(chatLockConfig.customPin || '');

  // Voice recording state
  const [isRecording, setIsRecording] = useState(false);
  const [recordSeconds, setRecordSeconds] = useState(0);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const recordTimerRef = useRef<number | null>(null);
  const recordCancelledRef = useRef<boolean>(false);
  const typingTimeoutRef = useRef<number | null>(null);

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const bottomRef = useRef<HTMLDivElement | null>(null);

  const effectiveRole: 'eu' | 'ela' = isSpectator ? 'eu' : senderRole;
  const peerRoleKey: 'Gabriel' | 'Samella' = isSpectator ? 'Samella' : 'Gabriel';
  const isPeerOnline = Boolean(onlinePeers?.[peerRoleKey]);
  const isPeerTyping = Boolean(typingPeers?.[peerRoleKey]);
  const peerLastSeen = lastSeenPeers?.[peerRoleKey];
  const peerDisplayName = isSpectator ? config.partnerName || 'Samella' : config.myName || 'Gabriel';
  const isLocked = chatLockConfig.enabled && !isChatUnlocked;

  const visibleMessages = chatMessages.filter((m) => !deletedForMeIds.includes(m.id));

  useEffect(() => {
    if (!isLocked) {
      markChatRead();
    }
  }, [chatMessages.length, isLocked]);

  useEffect(() => {
    if (!isLocked) {
      bottomRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
    }
  }, [visibleMessages.length, isLocked]);

  useEffect(() => {
    return () => {
      notifyTyping(false);
      if (typingTimeoutRef.current) window.clearTimeout(typingTimeoutRef.current);
      if (recordTimerRef.current) window.clearInterval(recordTimerRef.current);
      if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
        mediaRecorderRef.current.stop();
      }
    };
  }, []);

  const handleUnlockSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (unlockChat(pinInput)) {
      setPinInput('');
      setPinError(false);
    } else {
      setPinError(true);
      setPinInput('');
    }
  };

  const handleSaveCustomPin = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = customPinDraft.replace(/\D/g, '').slice(0, 6);
    if (cleaned && cleaned.length < 4) {
      showToast('Use de 4 a 6 números para o PIN do chat.', 'chat');
      return;
    }
    updateChatLockConfig({ customPin: cleaned });
    setCustomPinDraft(cleaned);
    setIsLockSettingsOpen(false);
    showToast(
      cleaned ? 'PIN do chat atualizado com sucesso.' : 'PIN personalizado removido.',
      'chat'
    );
  };

  const handleTextChange = (value: string) => {
    setInputText(value);
    if (value.trim()) {
      notifyTyping(true);
      if (typingTimeoutRef.current) window.clearTimeout(typingTimeoutRef.current);
      typingTimeoutRef.current = window.setTimeout(() => {
        notifyTyping(false);
      }, 2200);
    } else {
      notifyTyping(false);
    }
  };

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    const clean = inputText.trim();
    if (!clean || isSending) return;

    setIsSending(true);
    setInputText('');
    notifyTyping(false);
    if (typingTimeoutRef.current) window.clearTimeout(typingTimeoutRef.current);
    triggerHeartExplosion();
    try {
      await sendChatMessage({ text: clean, senderRole: effectiveRole, msgType: 'text' });
    } finally {
      setIsSending(false);
    }
  };

  const handleQuickSend = async (preset: string) => {
    if (isSending) return;
    setIsSending(true);
    notifyTyping(false);
    triggerHeartExplosion();
    try {
      await sendChatMessage({ text: preset, senderRole: effectiveRole, msgType: 'text' });
    } finally {
      setIsSending(false);
    }
  };

  const handleImagePick = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file || isSending) return;
    setIsSending(true);
    try {
      const compressedUrl = await compressChatImage(file);
      await sendChatMessage({
        text: 'Fotografia',
        senderRole: effectiveRole,
        msgType: 'image',
        mediaUrl: compressedUrl,
      });
      triggerHeartExplosion();
    } catch {
      showToast('Não foi possível enviar esta foto.', 'camera');
    } finally {
      setIsSending(false);
    }
  };

  const startVoiceRecording = async () => {
    if (!navigator.mediaDevices?.getUserMedia) {
      showToast('Microfone não suportado neste navegador.', 'chat');
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mimeType = MediaRecorder.isTypeSupported('audio/webm;codecs=opus')
        ? 'audio/webm;codecs=opus'
        : MediaRecorder.isTypeSupported('audio/mp4')
        ? 'audio/mp4'
        : 'audio/webm';
      const recorder = new MediaRecorder(stream, { mimeType });
      mediaRecorderRef.current = recorder;
      audioChunksRef.current = [];
      recordCancelledRef.current = false;
      setRecordSeconds(0);
      setIsRecording(true);

      const startedAt = Date.now();
      recordTimerRef.current = window.setInterval(() => {
        setRecordSeconds(Math.floor((Date.now() - startedAt) / 1000));
      }, 400);

      recorder.ondataavailable = (ev) => {
        if (ev.data.size > 0) audioChunksRef.current.push(ev.data);
      };

      recorder.onstop = () => {
        stream.getTracks().forEach((t) => t.stop());
        if (recordTimerRef.current) {
          window.clearInterval(recordTimerRef.current);
          recordTimerRef.current = null;
        }
        setIsRecording(false);
        if (recordCancelledRef.current) return;

        const blob = new Blob(audioChunksRef.current, { type: mimeType });
        if (blob.size < 400) return;

        const durSec = Math.max(1, Math.round((Date.now() - startedAt) / 1000));
        const durLabel = `0:${durSec < 10 ? '0' : ''}${durSec}`;
        const reader = new FileReader();
        reader.onloadend = async () => {
          const base64Audio = reader.result as string;
          setIsSending(true);
          try {
            await sendChatMessage({
              text: 'Mensagem de voz',
              senderRole: effectiveRole,
              msgType: 'audio',
              mediaUrl: base64Audio,
              audioDuration: durLabel,
            });
          } finally {
            setIsSending(false);
          }
        };
        reader.readAsDataURL(blob);
      };

      recorder.start();
    } catch {
      showToast('Permita o acesso ao microfone para enviar áudio.', 'chat');
      setIsRecording(false);
    }
  };

  const stopAndSendVoice = () => {
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      recordCancelledRef.current = false;
      mediaRecorderRef.current.stop();
    }
  };

  const cancelVoice = () => {
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      recordCancelledRef.current = true;
      mediaRecorderRef.current.stop();
    }
    setIsRecording(false);
  };

  // PIN Lock Gate — zero leakage before unlocking
  if (isLocked) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        className="pb-24 max-w-md mx-auto pt-8 px-2"
      >
        <div className="liquid-glass-nav rounded-[2.2rem] p-7 border border-purple-400/30 shadow-2xl text-center space-y-5 bg-[#100622]/90">
          <div className="w-16 h-16 rounded-2xl mx-auto bg-gradient-to-tr from-purple-700/60 to-pink-600/50 border border-pink-400/40 flex items-center justify-center shadow-lg">
            <Lock className="w-7 h-7 text-pink-200" />
          </div>

          <div className="space-y-1.5">
            <h2 className="text-xl font-bold text-white font-display">Conversa Protegida</h2>
            <p className="text-xs text-purple-200/75 leading-relaxed">
              Digite o código de acesso para abrir as mensagens privadas do casal.
            </p>
          </div>

          <form onSubmit={handleUnlockSubmit} className="space-y-3">
            <div className="relative">
              <KeyRound className="w-4 h-4 text-purple-300/70 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="password"
                inputMode="numeric"
                maxLength={8}
                autoFocus
                value={pinInput}
                onChange={(e) => {
                  setPinInput(e.target.value);
                  if (pinError) setPinError(false);
                }}
                placeholder="Digite o código"
                aria-label="Código de acesso do chat"
                className="w-full min-h-[48px] pl-10 pr-4 rounded-2xl bg-[#070312]/90 border border-purple-400/35 text-center tracking-[0.25em] text-sm text-white placeholder:tracking-normal placeholder-purple-300/40 focus:outline-none focus:border-pink-400"
              />
            </div>

            {pinError && (
              <p className="text-xs font-medium text-rose-300">
                Código incorreto. Tente novamente.
              </p>
            )}

            <button
              type="submit"
              className="w-full min-h-[48px] rounded-2xl bg-gradient-to-r from-purple-600 via-pink-600 to-rose-500 text-white text-sm font-bold shadow-lg hover:brightness-110 active:scale-[0.98] transition cursor-pointer flex items-center justify-center gap-2"
            >
              <Unlock className="w-4 h-4" />
              <span>Desbloquear Chat</span>
            </button>
          </form>
        </div>
      </motion.div>
    );
  }

  const mySenderMarker = isSpectator ? 'me' : 'partner';
  const statusText = isPeerTyping
    ? 'Digitando...'
    : isPeerOnline
    ? 'Online agora'
    : formatLastSeen(peerLastSeen);

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -12 }}
      transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
      className="pb-24 sm:pb-20 max-w-2xl mx-auto flex flex-col h-[calc(100dvh-118px)] min-h-[480px]"
    >
      {/* Top Header Bar */}
      <div className="rounded-t-3xl px-3.5 sm:px-4 py-3 bg-[#15072b]/95 border border-purple-500/30 border-b-0 flex items-center justify-between gap-2 shadow-lg flex-shrink-0 relative">
        <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
          <div className="relative flex-shrink-0">
            {getCouplePhotoUrl(photos, 0) ? (
              <img
                src={getCouplePhotoUrl(photos, 0)}
                alt={peerDisplayName}
                className="w-10 h-10 rounded-full object-cover border border-pink-400/50"
              />
            ) : (
              <div className="w-10 h-10 rounded-full border border-pink-400/50 bg-gradient-to-tr from-purple-700 to-pink-600 flex items-center justify-center">
                <Heart className="w-4 h-4 text-white fill-white" />
              </div>
            )}
            <span
              className={`absolute bottom-0 right-0 w-3 h-3 rounded-full border-2 border-[#15072b] ${
                isPeerOnline ? 'bg-emerald-400' : 'bg-slate-500'
              }`}
            />
          </div>

          <div className="min-w-0">
            <h2 className="text-sm font-bold text-white truncate flex items-center gap-1.5">
              <span>{peerDisplayName}</span>
              <Heart className="w-3.5 h-3.5 text-pink-400 fill-pink-400 flex-shrink-0" />
            </h2>
            <p className="text-[11px] font-medium truncate">
              <span
                className={
                  isPeerTyping
                    ? 'text-pink-300 font-semibold'
                    : isPeerOnline
                    ? 'text-emerald-300'
                    : 'text-purple-300/70'
                }
              >
                {statusText}
              </span>
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1.5 flex-shrink-0">
          {/* Sender Switcher hidden automatically in Spectator Mode (locked to Gabriel) */}
          {!isSpectator && (
            <div className="hidden sm:flex items-center p-0.5 rounded-xl bg-purple-950/90 border border-purple-400/25">
              <button
                type="button"
                onClick={() => setSenderRole('ela')}
                className={`px-2 py-1 rounded-lg text-[10px] font-bold cursor-pointer transition ${
                  senderRole === 'ela'
                    ? 'bg-gradient-to-r from-pink-600 to-rose-500 text-white'
                    : 'text-purple-300/75 hover:text-white'
                }`}
              >
                {config.partnerName}
              </button>
              <button
                type="button"
                onClick={() => setSenderRole('eu')}
                className={`px-2 py-1 rounded-lg text-[10px] font-bold cursor-pointer transition ${
                  senderRole === 'eu'
                    ? 'bg-gradient-to-r from-purple-600 to-indigo-600 text-white'
                    : 'text-purple-300/75 hover:text-white'
                }`}
              >
                {config.myName}
              </button>
            </div>
          )}

          {/* Voice Call Button */}
          <button
            type="button"
            onClick={() => startCoupleCall('audio')}
            title="Chamada de voz"
            aria-label="Chamada de voz"
            className="min-w-[38px] min-h-[38px] rounded-xl bg-purple-950/80 hover:bg-purple-900 border border-purple-400/30 text-purple-100 hover:text-pink-200 flex items-center justify-center cursor-pointer transition"
          >
            <Phone className="w-4 h-4" />
          </button>

          {/* Video Call Button */}
          <button
            type="button"
            onClick={() => startCoupleCall('video')}
            title="Chamada de vídeo"
            aria-label="Chamada de vídeo"
            className="min-w-[38px] min-h-[38px] rounded-xl bg-purple-950/80 hover:bg-purple-900 border border-purple-400/30 text-purple-100 hover:text-pink-200 flex items-center justify-center cursor-pointer transition"
          >
            <Video className="w-4 h-4" />
          </button>

          {/* Browser Notification Trigger */}
          {notificationPermission !== 'unsupported' && (
            <button
              type="button"
              onClick={() => requestNotificationPermission()}
              title={
                notificationPermission === 'granted'
                  ? 'Notificações ativadas'
                  : 'Ativar notificações'
              }
              aria-label="Notificações"
              className={`min-w-[38px] min-h-[38px] px-2 rounded-xl border text-[11px] font-semibold flex items-center justify-center gap-1 cursor-pointer transition ${
                notificationPermission === 'granted'
                  ? 'bg-emerald-500/20 border-emerald-400/40 text-emerald-200'
                  : 'bg-pink-500/20 hover:bg-pink-500/30 border-pink-400/45 text-pink-200'
              }`}
            >
              {notificationPermission === 'granted' ? (
                <BellRing className="w-4 h-4" />
              ) : (
                <Bell className="w-4 h-4" />
              )}
            </button>
          )}

          {/* PIN Settings Popover Trigger */}
          <button
            type="button"
            onClick={() => setIsLockSettingsOpen((prev) => !prev)}
            title="Privacidade do chat"
            aria-label="Configurar bloqueio do chat"
            className="min-w-[38px] min-h-[38px] rounded-xl bg-purple-950/80 hover:bg-purple-900 border border-purple-400/30 text-purple-200 hover:text-white flex items-center justify-center cursor-pointer transition"
          >
            <Shield className="w-4 h-4" />
          </button>

          {/* Quick Lock Button */}
          {chatLockConfig.enabled && (
            <button
              type="button"
              onClick={lockChat}
              title="Trancar conversa"
              aria-label="Trancar chat"
              className="min-w-[38px] min-h-[38px] rounded-xl bg-pink-600/25 hover:bg-pink-600/40 border border-pink-400/40 text-pink-200 flex items-center justify-center cursor-pointer transition"
            >
              <Lock className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Privacy / PIN Settings Popover */}
        <AnimatePresence>
          {isLockSettingsOpen && (
            <motion.div
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              className="absolute right-3 top-14 z-30 w-72 rounded-2xl bg-[#14072b]/98 border border-pink-400/40 shadow-2xl p-4 space-y-3"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-white">Privacidade do Chat</span>
                <button
                  type="button"
                  onClick={() => setIsLockSettingsOpen(false)}
                  className="text-purple-300 hover:text-white cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <label className="flex items-center justify-between gap-2 text-xs text-purple-100 cursor-pointer">
                <span>Exigir PIN ao abrir chat</span>
                <input
                  type="checkbox"
                  checked={chatLockConfig.enabled}
                  onChange={(e) => updateChatLockConfig({ enabled: e.target.checked })}
                  className="accent-pink-500 w-4 h-4"
                />
              </label>

              <form onSubmit={handleSaveCustomPin} className="space-y-2 pt-1 border-t border-purple-500/20">
                <label className="text-[11px] text-purple-200/80 block">
                  PIN exclusivo do chat (4 a 6 números)
                </label>
                <div className="flex gap-1.5">
                  <input
                    type="password"
                    inputMode="numeric"
                    maxLength={6}
                    value={customPinDraft}
                    onChange={(e) => setCustomPinDraft(e.target.value.replace(/\D/g, '').slice(0, 6))}
                    placeholder="Novo PIN"
                    className="flex-1 px-2.5 py-1.5 rounded-xl bg-purple-950/80 border border-purple-500/35 text-xs text-white focus:outline-none focus:border-pink-400"
                  />
                  <button
                    type="submit"
                    className="px-3 py-1.5 rounded-xl bg-pink-600 hover:bg-pink-500 text-white text-xs font-bold cursor-pointer"
                  >
                    Salvar
                  </button>
                </div>
              </form>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Messages Feed */}
      <div
        className="relative flex-1 overflow-hidden border-x border-purple-500/30 bg-[#0d051a]"
        onClick={() => activeMenuMsgId && setActiveMenuMsgId(null)}
      >
        <svg
          viewBox="0 0 400 700"
          preserveAspectRatio="xMidYMid slice"
          className="absolute inset-0 w-full h-full pointer-events-none select-none scale-105 blur-[5px] opacity-75"
          aria-hidden="true"
        >
          <defs>
            <linearGradient id="chatBeachSky" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#1e0b36" />
              <stop offset="32%" stopColor="#581c5c" />
              <stop offset="56%" stopColor="#be346b" />
              <stop offset="72%" stopColor="#f97352" />
              <stop offset="100%" stopColor="#fbbf77" />
            </linearGradient>
            <linearGradient id="chatBeachSea" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#431c53" />
              <stop offset="45%" stopColor="#271242" />
              <stop offset="100%" stopColor="#0f071f" />
            </linearGradient>
            <radialGradient id="chatBeachSun" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#fff3c4" />
              <stop offset="45%" stopColor="#fca55c" />
              <stop offset="100%" stopColor="#f43f7f" stopOpacity="0" />
            </radialGradient>
          </defs>
          <rect width="400" height="440" fill="url(#chatBeachSky)" />
          <circle cx="205" cy="370" r="105" fill="url(#chatBeachSun)" />
          <circle cx="205" cy="370" r="44" fill="#ffe6a7" opacity="0.92" />
          <rect y="395" width="400" height="190" fill="url(#chatBeachSea)" />
          <path d="M0 570 Q180 545 400 585 L400 700 L0 700 Z" fill="#180a29" />
          <path d="M25 700 Q48 520 75 430" stroke="#11041d" strokeWidth="14" fill="none" strokeLinecap="round" />
        </svg>

        <div className="absolute inset-0 bg-[#0c041a]/50 backdrop-blur-[2px] pointer-events-none" />

        {/* Scrollable Chat Thread */}
        <div className="relative z-10 h-full overflow-y-auto p-3.5 sm:p-4 space-y-2.5">
          {visibleMessages.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center text-purple-100/80 space-y-2 py-8">
              <Sparkles className="w-7 h-7 text-pink-300" />
              <p className="text-sm font-medium bg-black/35 px-4 py-2 rounded-2xl border border-white/10">
                Envie uma mensagem, áudio ou foto para conversar ♡
              </p>
            </div>
          ) : (
            visibleMessages.map((msg) => {
              const isFromMeOnScreen = msg.sender === mySenderMarker;
              const isGabriel = msg.sender === 'me';
              const displayName = msg.senderName || (isGabriel ? config.myName : config.partnerName);
              const isRead = msg.status === 'read' || Boolean(msg.readAt);
              const isMenuOpen = activeMenuMsgId === msg.id;

              return (
                <motion.div
                  key={msg.id}
                  initial={{ opacity: 0, y: 6, scale: 0.98 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  transition={{ duration: 0.18 }}
                  className={`flex flex-col relative ${isFromMeOnScreen ? 'items-end' : 'items-start'}`}
                >
                  <div
                    className={`max-w-[84%] rounded-2xl px-3.5 py-2 shadow-lg backdrop-blur-md relative ${
                      msg.deletedForAll
                        ? 'bg-[#17092b]/75 border border-purple-400/20 text-purple-200/70'
                        : isFromMeOnScreen
                        ? 'bg-gradient-to-tr from-[#6d28d9]/92 to-[#a21caf]/92 border border-pink-300/35 text-white rounded-tr-sm'
                        : 'bg-[#1a0b33]/92 border border-purple-400/30 text-white rounded-tl-sm'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-3 mb-0.5">
                      <span className="text-[10px] font-bold text-pink-200/90">
                        {displayName}
                      </span>

                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setActiveMenuMsgId(isMenuOpen ? null : msg.id);
                        }}
                        aria-label="Opções da mensagem"
                        className="p-0.5 rounded text-white/60 hover:text-white cursor-pointer"
                      >
                        <MoreVertical className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    {msg.deletedForAll ? (
                      <p className="text-xs italic text-purple-200/70">Mensagem apagada</p>
                    ) : (
                      <>
                        {msg.msgType === 'image' && msg.mediaUrl && (
                          <button
                            type="button"
                            onClick={() => setLightboxImage(msg.mediaUrl!)}
                            className="relative block rounded-xl overflow-hidden mb-1.5 border border-white/20 cursor-pointer max-w-[230px]"
                          >
                            <img
                              src={msg.mediaUrl}
                              alt="Foto no chat"
                              className="w-full max-h-60 object-cover"
                            />
                          </button>
                        )}

                        {msg.msgType === 'audio' && msg.mediaUrl ? (
                          <AudioBubblePlayer src={msg.mediaUrl} duration={msg.audioDuration} />
                        ) : (
                          msg.text &&
                          !(msg.msgType === 'image' && msg.text === 'Fotografia' && msg.mediaUrl) && (
                            <p className="text-xs sm:text-sm leading-relaxed break-words">{msg.text}</p>
                          )
                        )}
                      </>
                    )}

                    <div className="flex items-center justify-end gap-1 mt-1 text-[10px] text-white/70">
                      <span>{msg.time}</span>
                      {!msg.deletedForAll &&
                        isFromMeOnScreen &&
                        (isRead ? (
                          <CheckCheck className="w-3.5 h-3.5 text-cyan-300" aria-label="Visto" />
                        ) : msg.status === 'delivered' ? (
                          <CheckCheck className="w-3.5 h-3.5 text-white/60" aria-label="Entregue" />
                        ) : (
                          <Check className="w-3.5 h-3.5 text-white/60" aria-label="Enviada" />
                        ))}
                    </div>

                    {/* Message Delete Actions Popover */}
                    {isMenuOpen && (
                      <div
                        onClick={(e) => e.stopPropagation()}
                        className={`absolute top-7 z-30 w-44 rounded-xl bg-[#130628]/98 border border-pink-400/40 shadow-2xl p-1.5 flex flex-col gap-1 ${
                          isFromMeOnScreen ? 'right-0' : 'left-0'
                        }`}
                      >
                        <button
                          type="button"
                          onClick={() => {
                            deleteChatMessageForMe(msg.id);
                            setActiveMenuMsgId(null);
                          }}
                          className="w-full text-left px-2.5 py-2 rounded-lg text-xs text-purple-100 hover:bg-purple-800/40 flex items-center gap-2 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5 text-purple-300" />
                          <span>Apagar para mim</span>
                        </button>
                        {!msg.deletedForAll && (
                          <button
                            type="button"
                            onClick={() => {
                              void deleteChatMessageForEveryone(msg.id);
                              setActiveMenuMsgId(null);
                            }}
                            className="w-full text-left px-2.5 py-2 rounded-lg text-xs text-rose-200 hover:bg-rose-500/20 flex items-center gap-2 cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5 text-rose-300" />
                            <span>Apagar para todos</span>
                          </button>
                        )}
                      </div>
                    )}
                  </div>
                </motion.div>
              );
            })
          )}
          <div ref={bottomRef} />
        </div>
      </div>

      {/* Bottom Input Dock */}
      <div className="rounded-b-3xl bg-[#15072b]/95 border border-purple-500/30 border-t-purple-500/20 p-2.5 space-y-2 flex-shrink-0">
        {/* Quick Presets */}
        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
          {QUICK_REPLIES.map((preset) => (
            <button
              key={preset}
              type="button"
              onClick={() => handleQuickSend(preset)}
              className="px-3 py-1 rounded-full bg-purple-950/80 hover:bg-pink-500/25 border border-purple-400/25 text-[11px] font-medium text-purple-200 hover:text-white whitespace-nowrap transition cursor-pointer shrink-0"
            >
              {preset}
            </button>
          ))}
        </div>

        {/* Hidden Image Input */}
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          onChange={handleImagePick}
          className="hidden"
        />

        {isRecording ? (
          <div className="flex items-center justify-between gap-2 px-3 py-2 rounded-2xl bg-rose-950/60 border border-rose-400/40">
            <div className="flex items-center gap-2 text-xs font-bold text-rose-200">
              <span className="w-2.5 h-2.5 rounded-full bg-rose-400" />
              <span>Gravando áudio... {recordSeconds}s</span>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={cancelVoice}
                className="p-2 rounded-xl bg-white/10 text-rose-200 hover:text-white cursor-pointer"
                aria-label="Cancelar áudio"
              >
                <Trash2 className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={stopAndSendVoice}
                className="px-3 py-2 rounded-xl bg-gradient-to-r from-pink-500 to-rose-500 text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer"
              >
                <Square className="w-3.5 h-3.5 fill-white" />
                <span>Enviar Áudio</span>
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSend} className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => {
                fileInputRef.current?.click();
              }}
              disabled={isSending}
              aria-label="Enviar foto"
              className="w-11 h-11 rounded-2xl bg-purple-950/80 hover:bg-purple-900 border border-purple-400/30 flex items-center justify-center text-pink-300 flex-shrink-0 cursor-pointer transition"
            >
              <Camera className="w-5 h-5" />
            </button>

            <input
              type="text"
              value={inputText}
              onChange={(e) => handleTextChange(e.target.value)}
              placeholder={`Mensagem como ${effectiveRole === 'eu' ? config.myName : config.partnerName}...`}
              className="flex-1 min-h-[44px] px-3.5 py-2.5 rounded-2xl bg-purple-950/85 border border-purple-500/30 text-sm text-white placeholder-purple-400/50 focus:outline-none focus:border-pink-400"
            />

            {inputText.trim() ? (
              <button
                type="submit"
                disabled={isSending}
                aria-label="Enviar mensagem"
                className="w-11 h-11 rounded-2xl bg-gradient-to-r from-purple-600 to-pink-600 flex items-center justify-center text-white shadow-md active:scale-95 transition flex-shrink-0 cursor-pointer"
              >
                <Send className="w-4 h-4" />
              </button>
            ) : (
              <button
                type="button"
                onClick={startVoiceRecording}
                disabled={isSending}
                aria-label="Gravar mensagem de voz"
                className="w-11 h-11 rounded-2xl bg-gradient-to-r from-pink-600 to-rose-500 flex items-center justify-center text-white shadow-md active:scale-95 transition flex-shrink-0 cursor-pointer"
              >
                <Mic className="w-5 h-5" />
              </button>
            )}
          </form>
        )}
      </div>

      {/* Photo Lightbox Modal */}
      {typeof document !== 'undefined' &&
        createPortal(
          <AnimatePresence>
            {lightboxImage && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={() => setLightboxImage(null)}
                className="fixed inset-0 z-[95] bg-black/92 backdrop-blur-md flex items-center justify-center p-4"
              >
                <button
                  type="button"
                  onClick={() => setLightboxImage(null)}
                  className="absolute top-5 right-5 z-20 w-10 h-10 rounded-full bg-white/15 hover:bg-pink-600 text-white flex items-center justify-center cursor-pointer transition"
                  aria-label="Fechar imagem"
                >
                  <X className="w-5 h-5" />
                </button>
                <img
                  src={lightboxImage}
                  alt="Foto do chat"
                  onClick={(e) => e.stopPropagation()}
                  className="max-w-[92vw] max-h-[85vh] object-contain rounded-2xl shadow-2xl"
                />
              </motion.div>
            )}
          </AnimatePresence>,
          document.body
        )}
    </motion.div>
  );
};
