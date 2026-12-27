import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { MessageCircle, Send, Sparkles, X } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { VISUAL_ASSETS } from '../data/visualAssets';
import { pickNextSeasonalDialogue } from '../utils/seasonalEngine';
import type { MascotPose } from './3d/SeasonalMascot3D';

const SeasonalMascot3D = React.lazy(() =>
  import('./3d/SeasonalMascot3D').then((module) => ({ default: module.SeasonalMascot3D }))
);
import { SpecialDateFireworks } from './SpecialDateFireworks';
import { DiamondGemIcon } from './icons/CustomIcons';

const POSE_CYCLE: MascotPose[] = ['waving', 'dancing', 'walking', 'sitting', 'sleeping'];

function inferPoseFromReply(reply: string): MascotPose {
  const lower = reply.toLowerCase();
  if (/danç|festa|animad|alegria|celebr|músic/.test(lower)) return 'dancing';
  if (/dorm|sono|cochil|descans|boa noite|paz/.test(lower)) return 'sleeping';
  if (/sent|histór|convers|café|abraç|quentinh/.test(lower)) return 'sitting';
  if (/caminh|passei|viag|cheg|trenó|renas/.test(lower)) return 'walking';
  return 'waving';
}

export const SeasonalDecorOverlay: React.FC = () => {
  const {
    activeSeasonalEvent,
    activeSeasonalMeta,
    seasonalState,
    claimSeasonalProp,
    isSpectator,
    extendedView,
  } = useApp();

  const [pose, setPose] = useState<MascotPose>('waving');
  const [boostToken, setBoostToken] = useState(0);
  const [seenLines, setSeenLines] = useState<string[]>([]);
  const [speechText, setSpeechText] = useState<string>('');
  const [speechVisible, setSpeechVisible] = useState(false);
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [prompt, setPrompt] = useState('');
  const [loading, setLoading] = useState(false);
  const [isDesktop, setIsDesktop] = useState<boolean>(() =>
    typeof window !== 'undefined' ? window.innerWidth >= 768 : false
  );
  const [reducedMotion, setReducedMotion] = useState<boolean>(() =>
    typeof window !== 'undefined' &&
    window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
  );
  const [canLoadMascot3D, setCanLoadMascot3D] = useState(false);

  const speechTimerRef = useRef<number | null>(null);
  const chatHistoryRef = useRef<{ role: 'user' | 'assistant'; text: string }[]>([]);

  useEffect(() => {
    if (!activeSeasonalEvent) {
      setCanLoadMascot3D(false);
      return;
    }
    const timer = window.setTimeout(() => setCanLoadMascot3D(true), 900);
    return () => window.clearTimeout(timer);
  }, [activeSeasonalEvent]);

  useEffect(() => {
    const mq = window.matchMedia?.('(prefers-reduced-motion: reduce)');
    const onMq = () => {
      if (mq) setReducedMotion(mq.matches);
    };
    const onResize = () => setIsDesktop(window.innerWidth >= 768);
    mq?.addEventListener?.('change', onMq);
    window.addEventListener('resize', onResize, { passive: true });
    return () => {
      mq?.removeEventListener?.('change', onMq);
      window.removeEventListener('resize', onResize);
      if (speechTimerRef.current) window.clearTimeout(speechTimerRef.current);
    };
  }, []);

  useEffect(() => {
    const first = pickNextSeasonalDialogue(activeSeasonalEvent, []);
    setSeenLines(first.nextSeen);
    setSpeechText('');
    setSpeechVisible(false);
    setIsChatOpen(false);
    chatHistoryRef.current = [];
  }, [activeSeasonalEvent]);

  const showFloatingSpeech = (text: string, ms = 4200) => {
    setSpeechText(text);
    setSpeechVisible(true);
    if (speechTimerRef.current) window.clearTimeout(speechTimerRef.current);
    speechTimerRef.current = window.setTimeout(() => {
      setSpeechVisible(false);
      speechTimerRef.current = null;
    }, ms);
  };

  const activeMascot = activeSeasonalMeta.mascotKind;
  const halloweenClaimed = seasonalState.claimedProps.includes('halloween-pumpkin-2026');
  const newYearClaimed = seasonalState.claimedProps.includes('newyear-toast-2026');

  // Interactive game character tap: cycles real-life physical reaction & shows tiny speech pill
  const handleMascotTap = () => {
    const nextIdx = (POSE_CYCLE.indexOf(pose) + 1) % POSE_CYCLE.length;
    setPose(POSE_CYCLE[nextIdx]);
    setBoostToken((t) => t + 1);

    const next = pickNextSeasonalDialogue(activeSeasonalEvent, seenLines);
    setSeenLines(next.nextSeen);
    if (!isChatOpen) {
      showFloatingSpeech(next.line, 4000);
    }

    if (activeSeasonalEvent === 'natal' && !seasonalState.claimedProps.includes('santa-counter-topper')) {
      claimSeasonalProp('santa-counter-topper', 6, 'Presente do Papai Noel!');
    } else if (activeSeasonalEvent === 'namorados' && !seasonalState.claimedProps.includes('valentines-rose-2026')) {
      claimSeasonalProp('valentines-rose-2026', 6, 'Mimo do Coração dos Namorados!');
    } else if (activeSeasonalEvent === 'ano_novo' && !newYearClaimed) {
      claimSeasonalProp('newyear-toast-2026', 4, 'Brinde da Virada!');
    }
  };

  const handleSendQuickAi = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = prompt.trim();
    if (!trimmed || loading) return;

    setPrompt('');
    setLoading(true);
    setBoostToken((t) => t + 1);

    const recentHistory = chatHistoryRef.current.slice(-4);
    try {
      const res = await fetch('/api/companion/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: trimmed,
          season: activeSeasonalMeta.label,
          personName: isSpectator ? 'Gabriel' : 'Samella',
          history: recentHistory,
        }),
      });
      const payload = (await res.json()) as { reply?: string; error?: string };
      if (res.ok && payload.reply) {
        chatHistoryRef.current = [
          ...recentHistory,
          { role: 'user', text: trimmed },
          { role: 'assistant', text: payload.reply },
        ].slice(-8);
        setPose(inferPoseFromReply(payload.reply));
        setIsChatOpen(false);
        showFloatingSpeech(payload.reply, 6500);
      } else {
        setIsChatOpen(false);
        showFloatingSpeech(
          payload.error || 'Ho ho ho! Estou aquecendo as renas agora, tenta de novo em instantes.',
          4500
        );
      }
    } catch {
      setIsChatOpen(false);
      showFloatingSpeech('Sem conexão agora, mas continuo aqui torcendo por vocês!', 4200);
    } finally {
      setLoading(false);
    }
  };

  // Hide mascot on full-screen Chat and Store so it never distracts or overlaps interactive controls
  const hideMascot = extendedView === 'conversas';

  return (
    <div className="fixed inset-0 pointer-events-none z-30">
      {/* Halloween corner glowing pumpkin when mascotKind === 'none' */}
      {activeSeasonalEvent === 'halloween' && !hideMascot && (
        <button
          type="button"
          onClick={() =>
            claimSeasonalProp(
              'halloween-pumpkin-2026',
              5,
              'Mimo de Halloween: Abóbora Mística encontrada!'
            )
          }
          aria-label="Abóbora Mística de Halloween"
          className="pointer-events-auto fixed bottom-24 md:bottom-6 left-3 md:left-28 group flex items-center gap-2 p-1.5 rounded-2xl bg-[#1a0a1f]/95 border border-orange-500/45 shadow-[0_0_24px_rgba(249,115,22,0.45)] hover:scale-105 transition-transform cursor-pointer"
        >
          <img
            src={VISUAL_ASSETS.halloweenPumpkinOrnament}
            alt="Abóbora de Halloween"
            className="w-11 h-11 rounded-xl object-cover border border-orange-400/40"
          />
          {!halloweenClaimed && !isSpectator && (
            <span className="pr-2 text-[11px] font-bold text-orange-200 inline-flex items-center gap-1">
              <span>Toque (+5</span>
              <DiamondGemIcon className="w-3 h-3" />
              <span>)</span>
            </span>
          )}
        </button>
      )}

      {/* Clean, Minimal Interactive 3D Character positioned cleanly above the Chat FAB */}
      {activeMascot !== 'none' && !hideMascot && (
        <div
          className="pointer-events-auto fixed right-2.5 md:right-6 flex flex-col items-end"
          style={{
            bottom: isDesktop
              ? '6.2rem'
              : 'calc(10.5rem + env(safe-area-inset-bottom, 0px))',
          }}
        >
          {/* Floating auto-fading reaction speech bubble */}
          <AnimatePresence>
            {speechVisible && speechText && !isChatOpen && (
              <motion.div
                initial={reducedMotion ? { opacity: 0 } : { opacity: 0, y: 8, scale: 0.94 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={reducedMotion ? { opacity: 0 } : { opacity: 0, y: 4, scale: 0.96 }}
                transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
                onClick={() => setSpeechVisible(false)}
                className="mb-1.5 mr-1 max-w-[235px] sm:max-w-[260px] px-3.5 py-2 rounded-2xl rounded-br-sm bg-[#120624]/88 border border-white/22 backdrop-blur-xl text-[11px] sm:text-xs text-purple-50 leading-snug shadow-[0_12px_32px_rgba(0,0,0,0.62)] cursor-pointer"
              >
                {speechText}
              </motion.div>
            )}
          </AnimatePresence>

          {/* Ultra-minimal single-line Liquid Glass AI bubble */}
          <AnimatePresence>
            {isChatOpen && (
              <motion.form
                onSubmit={handleSendQuickAi}
                initial={reducedMotion ? { opacity: 0 } : { opacity: 0, y: 10, scale: 0.94 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={reducedMotion ? { opacity: 0 } : { opacity: 0, y: 6, scale: 0.96 }}
                transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
                className="mb-2 mr-1 w-[256px] max-w-[82vw] p-2 rounded-2xl nm-liquid-card flex items-center gap-1.5"
              >
                <Sparkles className="w-3.5 h-3.5 text-[#fde68a] shrink-0 ml-1" />
                <input
                  type="text"
                  autoFocus
                  value={prompt}
                  onChange={(e) => setPrompt(e.target.value)}
                  maxLength={220}
                  disabled={loading}
                  placeholder={`Falar com ${activeSeasonalMeta.mascotName.replace(' 3D', '')}...`}
                  className="flex-1 min-w-0 bg-transparent text-xs text-white placeholder:text-purple-200/65 focus:outline-none py-1.5"
                />
                <button
                  type="submit"
                  disabled={loading || !prompt.trim()}
                  aria-label="Enviar"
                  className="w-8 h-8 rounded-xl bg-gradient-to-tr from-[#e11d74] to-[#7c3aed] text-white disabled:opacity-45 flex items-center justify-center shrink-0 cursor-pointer"
                >
                  {loading ? (
                    <span className="w-3 h-3 rounded-full border-2 border-white/40 border-t-white animate-spin" />
                  ) : (
                    <Send className="w-3.5 h-3.5" />
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => setIsChatOpen(false)}
                  aria-label="Fechar"
                  className="w-7 h-7 rounded-lg text-purple-200/80 hover:text-white flex items-center justify-center shrink-0 cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </motion.form>
            )}
          </AnimatePresence>

          {/* Character Stage + Single Tiny Speech Button */}
          <div className="relative flex items-end justify-end">
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setIsChatOpen((v) => !v);
                setSpeechVisible(false);
              }}
              aria-label={`Conversar com ${activeSeasonalMeta.mascotName}`}
              title="Conversar"
              className="absolute -left-2 bottom-3 z-20 w-8 h-8 rounded-full bg-[#16082e]/90 border border-white/25 backdrop-blur-md text-pink-200 hover:text-white hover:scale-110 active:scale-95 transition-transform flex items-center justify-center shadow-[0_6px_18px_rgba(0,0,0,0.55)] cursor-pointer"
            >
              <MessageCircle className="w-3.5 h-3.5" />
            </button>

            {canLoadMascot3D && (
              <React.Suspense fallback={null}>
                <SeasonalMascot3D
                  kind={activeMascot}
                  pose={pose}
                  boostToken={boostToken}
                  reducedMotion={reducedMotion}
                  onTap={handleMascotTap}
                  className="w-[96px] h-[112px] sm:w-[116px] sm:h-[136px]"
                />
              </React.Suspense>
            )}
          </div>
        </div>
      )}

      {/* Automatic once-per-special-date screen fireworks (no star mascot, no button) */}
      <SpecialDateFireworks
        eventId={activeSeasonalEvent}
        eventLabel={activeSeasonalMeta.label}
      />
    </div>
  );
};
