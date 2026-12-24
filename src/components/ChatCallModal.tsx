import React, { useCallback, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  Mic,
  MicOff,
  Phone,
  PhoneIncoming,
  PhoneOff,
  Video,
  VideoOff,
  Heart,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useApp } from '../context/AppContext';
import { CallSignalPayload } from '../services/supabaseSync';
import { isSupabaseConfigured } from '../services/supabaseClient';
import { getCouplePhotoUrl } from '../data/mediaAssets';

const ICE_SERVERS: RTCConfiguration = {
  iceServers: [
    { urls: 'stun:stun.l.google.com:19302' },
    { urls: 'stun:stun1.l.google.com:19302' },
  ],
};

export function startCoupleCall(mode: 'audio' | 'video'): void {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent('nossomundo:start-call', { detail: { mode } }));
  }
}

type CallStatus = 'idle' | 'calling' | 'ringing' | 'connecting' | 'connected' | 'ended';

export const ChatCallModal: React.FC = () => {
  const {
    isLoggedIn,
    isSpectator,
    config,
    photos,
    onlinePeers,
    chatLockConfig,
    isChatUnlocked,
    incomingCallSignal,
    clearIncomingCallSignal,
    sendCallSignal,
    subscribeCallSignals,
    showToast,
  } = useApp();

  const myPresenceRole: 'Gabriel' | 'Samella' = isSpectator ? 'Gabriel' : 'Samella';
  const peerRoleKey: 'Gabriel' | 'Samella' = isSpectator ? 'Samella' : 'Gabriel';
  const peerDisplayName = isSpectator ? config.partnerName || 'Samella' : config.myName || 'Gabriel';

  const [status, setStatus] = useState<CallStatus>('idle');
  const [callMode, setCallMode] = useState<'audio' | 'video'>('audio');
  const [activeCallId, setActiveCallId] = useState<string | null>(null);
  const [pendingOfferSignal, setPendingOfferSignal] = useState<CallSignalPayload | null>(null);
  const [isMicMuted, setIsMicMuted] = useState(false);
  const [isCameraOff, setIsCameraOff] = useState(false);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [statusNote, setStatusNote] = useState<string>('');

  const pcRef = useRef<RTCPeerConnection | null>(null);
  const localStreamRef = useRef<MediaStream | null>(null);
  const remoteStreamRef = useRef<MediaStream | null>(null);
  const pendingIceRef = useRef<RTCIceCandidateInit[]>([]);
  const activeCallIdRef = useRef<string | null>(null);
  const statusRef = useRef<CallStatus>('idle');

  const localVideoRef = useRef<HTMLVideoElement | null>(null);
  const remoteVideoRef = useRef<HTMLVideoElement | null>(null);
  const remoteAudioRef = useRef<HTMLAudioElement | null>(null);

  statusRef.current = status;
  activeCallIdRef.current = activeCallId;

  const cleanupMediaAndPc = useCallback(() => {
    if (pcRef.current) {
      try {
        pcRef.current.onicecandidate = null;
        pcRef.current.ontrack = null;
        pcRef.current.onconnectionstatechange = null;
        pcRef.current.close();
      } catch {
        // ignore close errors
      }
      pcRef.current = null;
    }
    if (localStreamRef.current) {
      localStreamRef.current.getTracks().forEach((t) => t.stop());
      localStreamRef.current = null;
    }
    remoteStreamRef.current = null;
    pendingIceRef.current = [];
    if (localVideoRef.current) localVideoRef.current.srcObject = null;
    if (remoteVideoRef.current) remoteVideoRef.current.srcObject = null;
    if (remoteAudioRef.current) remoteAudioRef.current.srcObject = null;
  }, []);

  const endCallSession = useCallback(
    (notifyPeer: boolean, customMessage?: string) => {
      const currentId = activeCallIdRef.current || pendingOfferSignal?.callId;
      if (notifyPeer && currentId) {
        sendCallSignal({
          type: 'hangup',
          callId: currentId,
          callMode,
          from: myPresenceRole,
          to: peerRoleKey,
        });
      }
      cleanupMediaAndPc();
      clearIncomingCallSignal();
      setPendingOfferSignal(null);
      setActiveCallId(null);
      setIsMicMuted(false);
      setIsCameraOff(false);
      setElapsedSeconds(0);
      setStatus('idle');
      setStatusNote('');
      if (customMessage) {
        showToast(customMessage, 'chat');
      }
    },
    [
      callMode,
      cleanupMediaAndPc,
      clearIncomingCallSignal,
      myPresenceRole,
      peerRoleKey,
      pendingOfferSignal?.callId,
      sendCallSignal,
      showToast,
    ]
  );

  // Elapsed timer when connected
  useEffect(() => {
    if (status !== 'connected') {
      setElapsedSeconds(0);
      return;
    }
    const timer = window.setInterval(() => {
      setElapsedSeconds((prev) => prev + 1);
    }, 1000);
    return () => window.clearInterval(timer);
  }, [status]);

  const createPeerConnection = useCallback(
    (callId: string, mode: 'audio' | 'video') => {
      const pc = new RTCPeerConnection(ICE_SERVERS);
      const remoteStream = new MediaStream();
      remoteStreamRef.current = remoteStream;

      pc.onicecandidate = (event) => {
        if (event.candidate) {
          sendCallSignal({
            type: 'ice',
            callId,
            callMode: mode,
            from: myPresenceRole,
            to: peerRoleKey,
            candidate: event.candidate.toJSON(),
          });
        }
      };

      pc.ontrack = (event) => {
        const inboundStream = event.streams?.[0];
        if (inboundStream) {
          inboundStream.getTracks().forEach((track) => {
            if (!remoteStream.getTracks().some((t) => t.id === track.id)) {
              remoteStream.addTrack(track);
            }
          });
        } else {
          remoteStream.addTrack(event.track);
        }
        if (remoteVideoRef.current) {
          remoteVideoRef.current.srcObject = remoteStream;
          remoteVideoRef.current.play().catch(() => {});
        }
        if (remoteAudioRef.current) {
          remoteAudioRef.current.srcObject = remoteStream;
          remoteAudioRef.current.play().catch(() => {});
        }
        setStatus('connected');
        setStatusNote('Em chamada');
      };

      pc.onconnectionstatechange = () => {
        if (pc.connectionState === 'connected') {
          setStatus('connected');
          setStatusNote('Em chamada');
        } else if (pc.connectionState === 'failed' || pc.connectionState === 'disconnected') {
          endCallSession(false, 'Conexão da chamada encerrada.');
        }
      };

      pcRef.current = pc;
      return pc;
    },
    [endCallSession, myPresenceRole, peerRoleKey, sendCallSignal]
  );

  // Start outgoing call
  const beginOutgoingCall = useCallback(
    async (mode: 'audio' | 'video') => {
      if (!isLoggedIn || (chatLockConfig.enabled && !isChatUnlocked)) return;
      if (!isSupabaseConfigured) {
        showToast('Chamada em tempo real indisponível sem conexão configurada.', 'chat');
        return;
      }
      if (!onlinePeers[peerRoleKey]) {
        showToast(`${peerDisplayName} está offline no momento.`, 'chat');
        return;
      }
      if (!navigator.mediaDevices?.getUserMedia || typeof RTCPeerConnection === 'undefined') {
        showToast('Este navegador não suporta chamadas de áudio ou vídeo.', 'chat');
        return;
      }
      if (statusRef.current !== 'idle') return;

      const callId = `call-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      setCallMode(mode);
      setActiveCallId(callId);
      setStatus('calling');
      setStatusNote(`Chamando ${peerDisplayName}...`);

      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          audio: true,
          video: mode === 'video',
        });
        localStreamRef.current = stream;
        if (localVideoRef.current && mode === 'video') {
          localVideoRef.current.srcObject = stream;
          localVideoRef.current.play().catch(() => {});
        }

        const pc = createPeerConnection(callId, mode);
        stream.getTracks().forEach((track) => pc.addTrack(track, stream));

        const offer = await pc.createOffer();
        await pc.setLocalDescription(offer);

        sendCallSignal({
          type: 'offer',
          callId,
          callMode: mode,
          from: myPresenceRole,
          to: peerRoleKey,
          sdp: offer,
        });
      } catch {
        endCallSession(false, 'Permita o uso de microfone/câmera para fazer chamadas.');
      }
    },
    [
      chatLockConfig.enabled,
      createPeerConnection,
      endCallSession,
      isChatUnlocked,
      isLoggedIn,
      myPresenceRole,
      onlinePeers,
      peerDisplayName,
      peerRoleKey,
      sendCallSignal,
      showToast,
    ]
  );

  // Listen for outgoing call trigger events from ChatView
  useEffect(() => {
    const onStartCall = (e: Event) => {
      const custom = e as CustomEvent<{ mode?: 'audio' | 'video' }>;
      void beginOutgoingCall(custom.detail?.mode === 'video' ? 'video' : 'audio');
    };
    window.addEventListener('nossomundo:start-call', onStartCall);
    return () => window.removeEventListener('nossomundo:start-call', onStartCall);
  }, [beginOutgoingCall]);

  // Listen for incoming offer signal from AppContext
  useEffect(() => {
    if (!incomingCallSignal || incomingCallSignal.type !== 'offer') return;
    if (statusRef.current !== 'idle') {
      // Busy: politely reject new offer if another call is active
      if (incomingCallSignal.callId !== activeCallIdRef.current) {
        sendCallSignal({
          type: 'reject',
          callId: incomingCallSignal.callId,
          callMode: incomingCallSignal.callMode,
          from: myPresenceRole,
          to: incomingCallSignal.from,
        });
      }
      clearIncomingCallSignal();
      return;
    }

    setCallMode(incomingCallSignal.callMode);
    setPendingOfferSignal(incomingCallSignal);
    setActiveCallId(incomingCallSignal.callId);
    setStatus('ringing');
    setStatusNote(
      incomingCallSignal.callMode === 'video'
        ? 'Chamada de vídeo recebida'
        : 'Chamada de voz recebida'
    );
  }, [clearIncomingCallSignal, incomingCallSignal, myPresenceRole, sendCallSignal]);

  // Subscribe to ongoing signaling messages (answer, ice, hangup, reject)
  useEffect(() => {
    const unsub = subscribeCallSignals(async (signal) => {
      if (signal.type === 'ice' && signal.candidate) {
        if (signal.callId !== activeCallIdRef.current) return;
        const pc = pcRef.current;
        if (pc && pc.remoteDescription) {
          try {
            await pc.addIceCandidate(new RTCIceCandidate(signal.candidate));
          } catch {
            // ignore stale ICE
          }
        } else {
          pendingIceRef.current.push(signal.candidate);
        }
        return;
      }

      if (signal.type === 'answer' && signal.sdp) {
        if (signal.callId !== activeCallIdRef.current || !pcRef.current) return;
        try {
          setStatus('connecting');
          setStatusNote('Conectando...');
          await pcRef.current.setRemoteDescription(new RTCSessionDescription(signal.sdp));
          for (const ice of pendingIceRef.current) {
            try {
              await pcRef.current.addIceCandidate(new RTCIceCandidate(ice));
            } catch {
              // ignore
            }
          }
          pendingIceRef.current = [];
        } catch {
          endCallSession(true, 'Não foi possível conectar a chamada.');
        }
        return;
      }

      if (signal.type === 'reject') {
        if (signal.callId === activeCallIdRef.current) {
          endCallSession(false, `${peerDisplayName} recusou a chamada.`);
        }
        return;
      }

      if (signal.type === 'hangup') {
        if (signal.callId === activeCallIdRef.current) {
          endCallSession(false, 'Chamada encerrada.');
        }
      }
    });

    return unsub;
  }, [endCallSession, peerDisplayName, subscribeCallSignals]);

  // Re-attach video streams when modal opens/switches mode
  useEffect(() => {
    if (localVideoRef.current && localStreamRef.current && callMode === 'video') {
      localVideoRef.current.srcObject = localStreamRef.current;
    }
    if (remoteVideoRef.current && remoteStreamRef.current && callMode === 'video') {
      remoteVideoRef.current.srcObject = remoteStreamRef.current;
    }
    if (remoteAudioRef.current && remoteStreamRef.current) {
      remoteAudioRef.current.srcObject = remoteStreamRef.current;
    }
  }, [status, callMode]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      cleanupMediaAndPc();
    };
  }, [cleanupMediaAndPc]);

  const handleAcceptIncoming = async () => {
    if (!pendingOfferSignal?.sdp) return;
    const offerSignal = pendingOfferSignal;
    if (!navigator.mediaDevices?.getUserMedia || typeof RTCPeerConnection === 'undefined') {
      showToast('Este navegador não suporta chamadas.', 'chat');
      endCallSession(true);
      return;
    }

    setStatus('connecting');
    setStatusNote('Conectando...');
    clearIncomingCallSignal();

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: true,
        video: offerSignal.callMode === 'video',
      });
      localStreamRef.current = stream;
      if (localVideoRef.current && offerSignal.callMode === 'video') {
        localVideoRef.current.srcObject = stream;
        localVideoRef.current.play().catch(() => {});
      }

      const pc = createPeerConnection(offerSignal.callId, offerSignal.callMode);
      stream.getTracks().forEach((track) => pc.addTrack(track, stream));

      await pc.setRemoteDescription(new RTCSessionDescription(offerSignal.sdp));
      for (const ice of pendingIceRef.current) {
        try {
          await pc.addIceCandidate(new RTCIceCandidate(ice));
        } catch {
          // ignore
        }
      }
      pendingIceRef.current = [];

      const answer = await pc.createAnswer();
      await pc.setLocalDescription(answer);

      sendCallSignal({
        type: 'answer',
        callId: offerSignal.callId,
        callMode: offerSignal.callMode,
        from: myPresenceRole,
        to: offerSignal.from,
        sdp: answer,
      });
    } catch {
      endCallSession(true, 'Permita o microfone/câmera para atender.');
    }
  };

  const handleRejectIncoming = () => {
    if (pendingOfferSignal) {
      sendCallSignal({
        type: 'reject',
        callId: pendingOfferSignal.callId,
        callMode: pendingOfferSignal.callMode,
        from: myPresenceRole,
        to: pendingOfferSignal.from,
      });
    }
    endCallSession(false);
  };

  const toggleMuteMic = () => {
    if (!localStreamRef.current) return;
    const nextMuted = !isMicMuted;
    localStreamRef.current.getAudioTracks().forEach((t) => {
      t.enabled = !nextMuted;
    });
    setIsMicMuted(nextMuted);
  };

  const toggleCamera = () => {
    if (!localStreamRef.current) return;
    const nextOff = !isCameraOff;
    localStreamRef.current.getVideoTracks().forEach((t) => {
      t.enabled = !nextOff;
    });
    setIsCameraOff(nextOff);
  };

  const formatDuration = (sec: number) => {
    const mins = Math.floor(sec / 60);
    const rem = sec % 60;
    return `${mins < 10 ? '0' : ''}${mins}:${rem < 10 ? '0' : ''}${rem}`;
  };

  if (!isLoggedIn || status === 'idle') return null;
  if (typeof document === 'undefined') return null;

  const avatarUrl = getCouplePhotoUrl(photos, 0);

  return createPortal(
    <>
      {/* Hidden audio tag ensures remote audio always plays cleanly in voice mode */}
      <audio ref={remoteAudioRef} autoPlay playsInline className="hidden" />

      <AnimatePresence>
        {status === 'ringing' && (
          <motion.div
            initial={{ opacity: 0, y: -32 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -24 }}
            className="fixed top-4 left-1/2 -translate-x-1/2 z-[120] w-[94vw] max-w-md rounded-3xl bg-[#130629]/95 border border-pink-400/45 shadow-[0_20px_50px_rgba(0,0,0,0.85)] backdrop-blur-xl p-4"
          >
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-purple-600 to-pink-500 flex items-center justify-center shrink-0">
                  {callMode === 'video' ? (
                    <Video className="w-6 h-6 text-white" />
                  ) : (
                    <PhoneIncoming className="w-6 h-6 text-white" />
                  )}
                </div>
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-pink-200">{statusNote}</p>
                  <p className="text-sm font-bold text-white truncate">{peerDisplayName}</p>
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={handleRejectIncoming}
                  aria-label="Recusar chamada"
                  className="w-11 h-11 rounded-2xl bg-rose-600 hover:bg-rose-500 text-white flex items-center justify-center shadow cursor-pointer transition"
                >
                  <PhoneOff className="w-5 h-5" />
                </button>
                <button
                  type="button"
                  onClick={handleAcceptIncoming}
                  aria-label="Atender chamada"
                  className="w-11 h-11 rounded-2xl bg-emerald-500 hover:bg-emerald-400 text-white flex items-center justify-center shadow cursor-pointer transition"
                >
                  <Phone className="w-5 h-5" />
                </button>
              </div>
            </div>
          </motion.div>
        )}

        {(status === 'calling' || status === 'connecting' || status === 'connected') && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[120] bg-[#06030f]/92 backdrop-blur-xl flex items-center justify-center p-4"
          >
            <div className="w-full max-w-lg rounded-[2.2rem] bg-[#120726]/95 border border-purple-400/35 shadow-[0_24px_70px_rgba(0,0,0,0.9)] overflow-hidden flex flex-col">
              {/* Video / Voice Stage */}
              <div className="relative h-80 sm:h-96 bg-gradient-to-b from-[#1d0b3a] to-[#080312] flex flex-col items-center justify-center overflow-hidden">
                {callMode === 'video' ? (
                  <>
                    <video
                      ref={remoteVideoRef}
                      autoPlay
                      playsInline
                      className="w-full h-full object-cover"
                    />
                    <video
                      ref={localVideoRef}
                      autoPlay
                      muted
                      playsInline
                      className="absolute bottom-3 right-3 w-24 h-32 rounded-2xl object-cover border border-white/30 shadow-lg bg-black"
                    />
                    {status !== 'connected' && (
                      <div className="absolute inset-0 bg-[#0d051c]/75 flex flex-col items-center justify-center text-center p-4">
                        <p className="text-lg font-bold text-white font-display">
                          {peerDisplayName}
                        </p>
                        <p className="text-xs text-pink-200 mt-1">{statusNote}</p>
                      </div>
                    )}
                  </>
                ) : (
                  <div className="flex flex-col items-center text-center px-6 space-y-4">
                    <div className="w-24 h-24 rounded-full p-1 bg-gradient-to-tr from-purple-500 via-pink-500 to-[#e8c589] shadow-[0_0_32px_rgba(225,29,116,0.45)]">
                      {avatarUrl ? (
                        <img
                          src={avatarUrl}
                          alt={peerDisplayName}
                          className="w-full h-full rounded-full object-cover"
                        />
                      ) : (
                        <div className="w-full h-full rounded-full bg-[#1a0a36] flex items-center justify-center">
                          <Heart className="w-9 h-9 text-pink-300 fill-pink-300" />
                        </div>
                      )}
                    </div>
                    <div>
                      <h3 className="text-xl font-bold text-white font-display">
                        {peerDisplayName}
                      </h3>
                      <p className="text-xs text-pink-200/90 mt-1 font-medium">
                        {status === 'connected'
                          ? formatDuration(elapsedSeconds)
                          : statusNote}
                      </p>
                    </div>
                  </div>
                )}

                {callMode === 'video' && status === 'connected' && (
                  <div className="absolute top-3 left-3 px-3 py-1 rounded-full bg-black/55 backdrop-blur-md border border-white/15 text-xs font-mono text-white">
                    {peerDisplayName} • {formatDuration(elapsedSeconds)}
                  </div>
                )}
              </div>

              {/* Call Controls Bar */}
              <div className="p-5 flex items-center justify-center gap-4 bg-[#0d041d]">
                <button
                  type="button"
                  onClick={toggleMuteMic}
                  aria-label={isMicMuted ? 'Ativar microfone' : 'Silenciar microfone'}
                  className={`w-12 h-12 rounded-2xl border flex items-center justify-center cursor-pointer transition ${
                    isMicMuted
                      ? 'bg-amber-500/20 border-amber-400/50 text-amber-200'
                      : 'bg-white/10 border-white/20 text-white hover:bg-white/15'
                  }`}
                >
                  {isMicMuted ? <MicOff className="w-5 h-5" /> : <Mic className="w-5 h-5" />}
                </button>

                {callMode === 'video' && (
                  <button
                    type="button"
                    onClick={toggleCamera}
                    aria-label={isCameraOff ? 'Ligar câmera' : 'Desligar câmera'}
                    className={`w-12 h-12 rounded-2xl border flex items-center justify-center cursor-pointer transition ${
                      isCameraOff
                        ? 'bg-amber-500/20 border-amber-400/50 text-amber-200'
                        : 'bg-white/10 border-white/20 text-white hover:bg-white/15'
                    }`}
                  >
                    {isCameraOff ? (
                      <VideoOff className="w-5 h-5" />
                    ) : (
                      <Video className="w-5 h-5" />
                    )}
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => endCallSession(true, 'Chamada encerrada.')}
                  aria-label="Encerrar chamada"
                  className="w-14 h-12 rounded-2xl bg-rose-600 hover:bg-rose-500 text-white flex items-center justify-center shadow-lg cursor-pointer transition"
                >
                  <PhoneOff className="w-5 h-5" />
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>,
    document.body
  );
};
