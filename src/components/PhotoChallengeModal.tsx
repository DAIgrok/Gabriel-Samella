import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { motion, AnimatePresence, useReducedMotion } from 'motion/react';
import {
  Camera,
  RefreshCw,
  Timer,
  CheckCircle2,
  AlertCircle,
  Loader2,
  X,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { getTodayDateKey } from '../utils/progressionSystem';
import { getDailyPhotoChallengeForDate } from '../data/dailyCouplesContent';
import { CURRENT_APP_UPDATE, hasSeenUpdateLocally } from '../data/appUpdates';
import { saveMediaBlob } from '../services/localMediaStore';
import { uploadSupabaseMediaFile } from '../services/supabaseSync';

function formatCountdown(msRemaining: number): string {
  const totalSec = Math.max(0, Math.ceil(msRemaining / 1000));
  const m = Math.floor(totalSec / 60);
  const s = totalSec % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

function dataUrlToBlob(dataUrl: string): Blob {
  const [header, b64] = dataUrl.split(',');
  const mimeMatch = header.match(/data:([^;]+);base64/);
  const mime = mimeMatch ? mimeMatch[1] : 'image/jpeg';
  const binary = atob(b64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return new Blob([bytes], { type: mime });
}

export const PhotoChallengeModal: React.FC = () => {
  const prefersReducedMotion = useReducedMotion();
  const {
    isLoggedIn,
    isSpectator,
    seasonalState,
    startPhotoChallenge,
    recordPhotoChallengeAttempt,
    expirePhotoChallenge,
    completePhotoChallenge,
  } = useApp();

  const todayKey = getTodayDateKey();
  const promptDef = useMemo(() => getDailyPhotoChallengeForDate(todayKey), [todayKey]);

  const updateCloudSeen = (seasonalState.seenSpecialDates || []).includes(`upd:${CURRENT_APP_UPDATE.id}`);
  const updateSeen = updateCloudSeen || hasSeenUpdateLocally(CURRENT_APP_UPDATE.id);

  const challenge = seasonalState.coupleHub?.photoChallenge;
  const isTodayChallenge = challenge?.dateKey === todayKey;

  const [isOpen, setIsOpen] = useState(false);
  const [remainingMs, setRemainingMs] = useState(5 * 60_000);
  const [facingMode, setFacingMode] = useState<'environment' | 'user'>('environment');
  const [cameraError, setCameraError] = useState('');
  const [isStartingCam, setIsStartingCam] = useState(false);
  const [isVerifying, setIsVerifying] = useState(false);
  const [feedback, setFeedback] = useState<{ kind: 'error' | 'rejected' | 'approved'; text: string } | null>(null);
  const [capturedPreview, setCapturedPreview] = useState<string>('');

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const stopCamera = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
  }, []);

  const startCamera = useCallback(
    async (mode: 'environment' | 'user') => {
      stopCamera();
      setCameraError('');
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        setCameraError('Este navegador não liberou acesso à câmera ao vivo.');
        return;
      }
      setIsStartingCam(true);
      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: { ideal: mode }, width: { ideal: 1280 }, height: { ideal: 960 } },
          audio: false,
        });
        streamRef.current = stream;
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          await videoRef.current.play().catch(() => {});
        }
      } catch {
        setCameraError(
          'Precisamos da câmera ao vivo liberada para este desafio (não vale foto da galeria). Autorize nas configurações do navegador e toque em Tentar de novo.'
        );
      } finally {
        setIsStartingCam(false);
      }
    },
    [stopCamera]
  );

  // Trigger daily challenge strictly for Samella once UpdateNoticeModal has been seen
  useEffect(() => {
    if (!isLoggedIn || isSpectator || !updateSeen) {
      setIsOpen(false);
      stopCamera();
      return;
    }

    if (!isTodayChallenge) {
      startPhotoChallenge(todayKey, promptDef.id, promptDef.text);
      setIsOpen(true);
      return;
    }

    if (challenge.status === 'active') {
      const expMs = new Date(challenge.expiresAt).getTime();
      if (Date.now() >= expMs) {
        expirePhotoChallenge(todayKey);
        setIsOpen(false);
        stopCamera();
      } else {
        setIsOpen(true);
      }
    } else {
      setIsOpen(false);
      stopCamera();
    }
  }, [
    isLoggedIn,
    isSpectator,
    updateSeen,
    isTodayChallenge,
    challenge?.status,
    challenge?.expiresAt,
    todayKey,
    promptDef.id,
    promptDef.text,
    startPhotoChallenge,
    expirePhotoChallenge,
    stopCamera,
  ]);

  // Countdown tick
  useEffect(() => {
    if (!isOpen || !isTodayChallenge || challenge?.status !== 'active') return;
    const expMs = new Date(challenge.expiresAt).getTime();

    const updateTick = () => {
      const diff = expMs - Date.now();
      setRemainingMs(Math.max(0, diff));
      if (diff <= 0) {
        expirePhotoChallenge(todayKey);
        stopCamera();
      }
    };
    updateTick();
    const id = window.setInterval(updateTick, 500);
    return () => window.clearInterval(id);
  }, [isOpen, isTodayChallenge, challenge?.status, challenge?.expiresAt, todayKey, expirePhotoChallenge, stopCamera]);

  // Open live camera when modal is active and not showing a captured frame
  useEffect(() => {
    if (isOpen && challenge?.status === 'active' && !capturedPreview && !isVerifying) {
      void startCamera(facingMode);
    }
    return () => {
      if (!isOpen) stopCamera();
    };
  }, [isOpen, challenge?.status, facingMode, capturedPreview, isVerifying, startCamera, stopCamera]);

  const handleFlipCamera = () => {
    setFacingMode((prev) => (prev === 'environment' ? 'user' : 'environment'));
  };

  const handleCaptureAndVerify = async () => {
    const video = videoRef.current;
    if (!video || !video.videoWidth || !video.videoHeight) {
      setCameraError('Aguarde a câmera carregar antes de tirar a foto.');
      return;
    }

    const maxSide = 640;
    const scale = Math.min(1, maxSide / Math.max(video.videoWidth, video.videoHeight));
    const canvas = document.createElement('canvas');
    canvas.width = Math.max(1, Math.round(video.videoWidth * scale));
    canvas.height = Math.max(1, Math.round(video.videoHeight * scale));
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);

    const dataUrl = canvas.toDataURL('image/jpeg', 0.72);
    setCapturedPreview(dataUrl);
    stopCamera();
    setFeedback(null);
    setIsVerifying(true);

    const controller = new AbortController();
    const clientTimeout = window.setTimeout(() => controller.abort(), 22_000);

    try {
      const response = await fetch('/api/photo-challenge/verify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          imageBase64: dataUrl,
          mimeType: 'image/jpeg',
          challengePrompt: promptDef.text,
        }),
        signal: controller.signal,
      });

      const payload = (await response.json().catch(() => ({}))) as {
        approved?: boolean;
        reason?: string;
        error?: string;
      };

      if (!response.ok) {
        setFeedback({
          kind: 'error',
          text:
            payload.error ||
            'Não deu para conferir agora. Tente de novo ou pule por hoje.',
        });
        return;
      }

      const reason = payload.reason || 'Conferido!';
      if (payload.approved) {
        const key = `challenge-${todayKey}`;
        const blob = dataUrlToBlob(dataUrl);
        const uploaded = await uploadSupabaseMediaFile('challenges', key, blob, 'jpg', 'image/jpeg');
        const photoUrl = uploaded.publicUrl || (await saveMediaBlob(key, blob));

        setFeedback({ kind: 'approved', text: reason });
        completePhotoChallenge(
          todayKey,
          promptDef.text,
          photoUrl,
          reason,
          promptDef.rewardCoins,
          promptDef.rewardXp
        );
        window.setTimeout(() => {
          setIsOpen(false);
          setCapturedPreview('');
        }, 1600);
      } else {
        recordPhotoChallengeAttempt(todayKey, reason);
        setFeedback({ kind: 'rejected', text: reason });
      }
    } catch (err) {
      const isAbort = err instanceof DOMException && err.name === 'AbortError';
      setFeedback({
        kind: 'error',
        text: isAbort
          ? 'Demorou demais para conferir. Tente de novo ou pule por hoje.'
          : 'Sem conexão agora. Tente de novo ou pule por hoje.',
      });
    } finally {
      window.clearTimeout(clientTimeout);
      setIsVerifying(false);
    }
  };

  const handleRetake = () => {
    setCapturedPreview('');
    setFeedback(null);
    void startCamera(facingMode);
  };

  const handleCloseExpired = () => {
    stopCamera();
    setCapturedPreview('');
    setIsOpen(false);
  };

  const handleSkipToday = () => {
    stopCamera();
    setCapturedPreview('');
    setFeedback(null);
    expirePhotoChallenge(todayKey);
    setIsOpen(false);
  };

  if (typeof document === 'undefined') return null;

  const isExpired = challenge?.dateKey === todayKey && challenge?.status === 'expired';
  const isApproved = feedback?.kind === 'approved' || (challenge?.dateKey === todayKey && challenge?.status === 'approved');
  const lowTime = remainingMs <= 60_000;

  return createPortal(
    <AnimatePresence>
      {isOpen && (
        <div
          className="fixed inset-0 z-[115] bg-black/92 backdrop-blur-md flex items-center justify-center p-3 sm:p-5"
          role="dialog"
          aria-modal="true"
          aria-labelledby="photo-challenge-title"
        >
          <motion.div
            initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.96 }}
            transition={{ duration: 0.2 }}
            className="w-full max-w-md max-h-[94vh] overflow-y-auto rounded-[28px] bg-[#110524] border border-pink-400/45 p-5 space-y-4 shadow-2xl"
          >
            {/* Header + Countdown + Fechar */}
            <div className="flex items-start justify-between gap-2.5">
              <div className="space-y-1 min-w-0 flex-1">
                <span className="text-xs text-[#e8c589] font-medium inline-flex items-center gap-1.5">
                  <Camera className="w-3.5 h-3.5" />
                  Foto do Dia
                </span>
                <h2
                  id="photo-challenge-title"
                  className="text-lg sm:text-xl font-bold text-white font-display leading-snug"
                >
                  {promptDef.text}
                </h2>
                <p className="text-xs text-purple-200/75">{promptDef.hint}</p>
              </div>

              <div className="shrink-0 flex items-center gap-1.5">
                <div
                  className={`px-2.5 py-1.5 rounded-xl font-mono text-xs font-bold tabular-nums inline-flex items-center gap-1 ${
                    lowTime
                      ? 'bg-rose-500/25 border border-rose-400/50 text-rose-100'
                      : 'bg-white/10 border border-white/15 text-white'
                  }`}
                >
                  <Timer className="w-3.5 h-3.5" />
                  {formatCountdown(remainingMs)}
                </div>
                {!isApproved && (
                  <button
                    type="button"
                    onClick={handleSkipToday}
                    aria-label="Pular por hoje"
                    title="Pular por hoje"
                    className="min-w-[36px] min-h-[36px] rounded-xl bg-white/10 hover:bg-white/20 text-purple-100 hover:text-white flex items-center justify-center cursor-pointer active:scale-95"
                  >
                    <X className="w-4 h-4" />
                  </button>
                )}
              </div>
            </div>

            {/* Camera / Preview Viewport */}
            <div className="relative rounded-2xl overflow-hidden bg-black aspect-[4/3] border border-white/10 flex items-center justify-center">
              {capturedPreview ? (
                <img
                  src={capturedPreview}
                  alt="Foto capturada"
                  className="w-full h-full object-cover"
                />
              ) : cameraError ? (
                <div className="p-5 text-center space-y-3">
                  <AlertCircle className="w-8 h-8 text-amber-300 mx-auto" />
                  <p className="text-xs text-amber-100 leading-relaxed">{cameraError}</p>
                  <button
                    type="button"
                    onClick={() => startCamera(facingMode)}
                    className="min-h-[44px] px-4 rounded-xl bg-white/15 text-white text-xs font-semibold cursor-pointer"
                  >
                    Tentar de novo
                  </button>
                </div>
              ) : (
                <>
                  <video
                    ref={videoRef}
                    autoPlay
                    playsInline
                    muted
                    className={`w-full h-full object-cover ${facingMode === 'user' ? 'scale-x-[-1]' : ''}`}
                  />
                  {isStartingCam && (
                    <div className="absolute inset-0 bg-black/60 flex items-center justify-center">
                      <Loader2 className="w-7 h-7 text-pink-300 animate-spin" />
                    </div>
                  )}
                </>
              )}

              {isVerifying && (
                <div className="absolute inset-0 bg-black/65 backdrop-blur-xs flex flex-col items-center justify-center gap-2 text-center p-4">
                  <Loader2 className="w-8 h-8 text-pink-300 animate-spin" />
                  <span className="text-sm font-bold text-white">Conferindo foto...</span>
                </div>
              )}
            </div>

            {/* Verdict / Status Feedback */}
            {feedback && (
              <div
                className={`rounded-2xl p-3.5 border text-xs leading-relaxed flex items-start gap-2.5 ${
                  feedback.kind === 'approved'
                    ? 'bg-emerald-500/15 border-emerald-400/45 text-emerald-100'
                    : feedback.kind === 'rejected'
                    ? 'bg-amber-500/15 border-amber-400/40 text-amber-100'
                    : 'bg-rose-500/15 border-rose-400/40 text-rose-100'
                }`}
              >
                {feedback.kind === 'approved' ? (
                  <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
                ) : (
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                )}
                <span>{feedback.text}</span>
              </div>
            )}

            {/* Expired Notice */}
            {isExpired && !isApproved ? (
              <div className="space-y-3 text-center">
                <p className="text-xs text-purple-200/80">
                  O tempo de 5 minutos acabou por hoje! Amanhã aparece um novo desafio ao vivo.
                </p>
                <button
                  type="button"
                  onClick={handleCloseExpired}
                  className="w-full min-h-[46px] rounded-2xl bg-white/15 text-white text-sm font-bold inline-flex items-center justify-center gap-2 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                  <span>Fechar por hoje</span>
                </button>
              </div>
            ) : isApproved ? (
              <div className="text-center text-xs font-semibold text-emerald-200 tabular-nums">
                +{promptDef.rewardCoins} diamantes · +{promptDef.rewardXp} XP garantidos
              </div>
            ) : capturedPreview ? (
              <div className="flex gap-2.5">
                <button
                  type="button"
                  onClick={handleSkipToday}
                  disabled={isVerifying}
                  className="px-4 min-h-[48px] rounded-2xl bg-white/10 hover:bg-white/20 disabled:opacity-50 text-purple-100 text-xs font-semibold cursor-pointer"
                >
                  Pular hoje
                </button>
                <button
                  type="button"
                  onClick={handleRetake}
                  disabled={isVerifying}
                  className="flex-1 min-h-[48px] rounded-2xl bg-gradient-to-r from-[#7c3aed] to-[#e11d74] disabled:opacity-50 text-white text-sm font-bold cursor-pointer"
                >
                  Tirar outra foto
                </button>
              </div>
            ) : (
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={handleFlipCamera}
                  disabled={isStartingCam}
                  aria-label="Trocar câmera"
                  className="min-w-[48px] min-h-[48px] rounded-2xl bg-white/10 hover:bg-white/20 text-purple-100 flex items-center justify-center cursor-pointer"
                >
                  <RefreshCw className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={handleCaptureAndVerify}
                  disabled={Boolean(cameraError) || isStartingCam}
                  className="flex-1 min-h-[48px] rounded-2xl bg-gradient-to-r from-[#7c3aed] to-[#e11d74] disabled:opacity-45 text-white text-sm font-bold inline-flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Camera className="w-4 h-4" />
                  <span>Tirar foto</span>
                </button>
                <button
                  type="button"
                  onClick={handleSkipToday}
                  className="px-3.5 min-h-[48px] rounded-2xl bg-white/10 hover:bg-white/20 text-purple-100 text-xs font-semibold cursor-pointer"
                >
                  Pular
                </button>
              </div>
            )}

            <p className="text-[11px] text-purple-200/60 text-center">
              Câmera ao vivo · +{promptDef.rewardCoins} diamantes e +{promptDef.rewardXp} XP
            </p>
          </motion.div>
        </div>
      )}
    </AnimatePresence>,
    document.body
  );
};
