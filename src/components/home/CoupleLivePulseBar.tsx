import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'motion/react';
import { Heart, Music, Check, Play, Trophy } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { MOOD_OPTIONS, MoodId } from '../../data/parelheirosDates';
import { getTodayDateKey } from '../../utils/progressionSystem';

type HubTab = 'agora' | 'trilha';

interface TapPop {
  id: number;
  offsetX: number;
}

function formatTimeUntilMidnight(nowMs: number): string {
  const now = new Date(nowMs);
  const midnight = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1, 0, 0, 0, 0);
  const diffSec = Math.max(0, Math.floor((midnight.getTime() - nowMs) / 1000));
  const h = Math.floor(diffSec / 3600);
  const m = Math.floor((diffSec % 3600) / 60);
  const s = diffSec % 60;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

function formatRelativeTime(iso?: string, nowMs: number = Date.now()): string {
  if (!iso) return '';
  const ts = new Date(iso).getTime();
  if (!Number.isFinite(ts)) return '';
  const diffMin = Math.floor(Math.max(0, nowMs - ts) / 60000);
  if (diffMin < 1) return 'agora';
  if (diffMin < 60) return `há ${diffMin} min`;
  const diffH = Math.floor(diffMin / 60);
  if (diffH < 24) return `há ${diffH}h`;
  return `há ${Math.floor(diffH / 24)}d`;
}

export const CoupleLivePulseBar: React.FC = () => {
  const prefersReducedMotion = useReducedMotion();
  const {
    seasonalState,
    setMoodCheckIn,
    tapSaudadeDuel,
    songs,
    playSong,
    isSpectator,
    setExtendedView,
  } = useApp();

  const myRole: 'Gabriel' | 'Samella' = isSpectator ? 'Gabriel' : 'Samella';
  const partnerRole: 'Gabriel' | 'Samella' = isSpectator ? 'Samella' : 'Gabriel';
  const todayKey = getTodayDateKey();

  const [activeTab, setActiveTab] = useState<HubTab>('agora');
  const [editingMood, setEditingMood] = useState(false);
  const [selectedMood, setSelectedMood] = useState<MoodId>(
    (seasonalState.moodCheckIn?.[myRole]?.mood as MoodId) || 'feliz'
  );
  const [moodNote, setMoodNote] = useState(seasonalState.moodCheckIn?.[myRole]?.note || '');
  const [nowMs, setNowMs] = useState(() => Date.now());
  const [tapPops, setTapPops] = useState<TapPop[]>([]);

  useEffect(() => {
    const id = window.setInterval(() => setNowMs(Date.now()), 1000);
    return () => window.clearInterval(id);
  }, []);

  const myEntry = seasonalState.moodCheckIn?.[myRole];
  const partnerEntry = seasonalState.moodCheckIn?.[partnerRole];
  const myMoodMeta = MOOD_OPTIONS.find((m) => m.id === myEntry?.mood);
  const partnerMoodMeta = MOOD_OPTIONS.find((m) => m.id === partnerEntry?.mood);

  const pulse = seasonalState.saudadePulse;
  const isToday = pulse?.todayDate === todayKey;
  const gabrielScore = isToday ? pulse?.scoresToday?.Gabriel || 0 : 0;
  const samellaScore = isToday ? pulse?.scoresToday?.Samella || 0 : 0;
  const totalToday = gabrielScore + samellaScore;
  const gabrielPct = totalToday === 0 ? 50 : Math.round((gabrielScore / totalToday) * 100);
  const samellaPct = 100 - gabrielPct;
  const gabrielWins = pulse?.saudadeWins?.Gabriel || 0;
  const samellaWins = pulse?.saudadeWins?.Samella || 0;
  const lastWinner = pulse?.lastWinner;
  const resetCountdown = formatTimeUntilMidnight(nowMs);

  const leader: 'Gabriel' | 'Samella' | 'empate' =
    gabrielScore === samellaScore ? 'empate' : gabrielScore > samellaScore ? 'Gabriel' : 'Samella';

  const weeklyPick = seasonalState.coupleHub?.weeklySong;
  const weeklySongObj = weeklyPick?.songId
    ? songs.find((s) => s.id === weeklyPick.songId)
    : undefined;
  const weeklyTitle = weeklySongObj?.title || weeklyPick?.title;
  const weeklyArtist = weeklySongObj?.artist || weeklyPick?.artist;
  const weeklyCover = weeklySongObj?.coverUrl || weeklyPick?.coverUrl;

  const handleSaveMood = () => {
    setMoodCheckIn(selectedMood, moodNote);
    setEditingMood(false);
  };

  const handleTapDuel = () => {
    tapSaudadeDuel();
    if (!prefersReducedMotion) {
      const popId = Date.now() + Math.random();
      const offsetX = Math.round((Math.random() - 0.5) * 80);
      setTapPops((prev) => [...prev.slice(-7), { id: popId, offsetX }]);
      window.setTimeout(() => {
        setTapPops((prev) => prev.filter((item) => item.id !== popId));
      }, 650);
    }
  };

  return (
    <section className="rounded-[26px] nm-surface-luxury overflow-hidden">
      {/* Clean 2-Tab Segmented Switcher */}
      <div className="grid grid-cols-2 gap-1.5 p-1.5 bg-black/30 border-b border-white/10">
        {(
          [
            { id: 'agora', label: 'Humor e Saudade', icon: Heart },
            { id: 'trilha', label: 'Trilha da Semana', icon: Music },
          ] as const
        ).map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`min-h-[44px] px-2 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition cursor-pointer whitespace-nowrap ${
                active
                  ? 'bg-gradient-to-r from-[#7c3aed] to-[#e11d74] text-white shadow'
                  : 'text-purple-200/75 hover:text-white'
              }`}
            >
              <Icon className="w-3.5 h-3.5 shrink-0" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Panel Body */}
      <div className="p-4 sm:p-5">
        <AnimatePresence mode="wait" initial={false}>
          {activeTab === 'agora' ? (
            <motion.div
              key="tab-agora"
              initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -4 }}
              transition={{ duration: 0.16 }}
              className="space-y-4"
            >
              {/* Humor Row */}
              <div className="grid grid-cols-2 gap-3">
                {([
                  { role: myRole, entry: myEntry, meta: myMoodMeta, isMe: true },
                  { role: partnerRole, entry: partnerEntry, meta: partnerMoodMeta, isMe: false },
                ] as const).map(({ role, entry, meta, isMe }) => {
                  const rel = formatRelativeTime(entry?.updatedAt, nowMs);
                  return (
                    <button
                      key={role}
                      type="button"
                      onClick={() => {
                        if (!isMe) return;
                        setSelectedMood((myEntry?.mood as MoodId) || 'feliz');
                        setMoodNote(myEntry?.note || '');
                        setEditingMood((p) => !p);
                      }}
                      className={`min-h-[68px] text-left rounded-2xl p-3 border transition ${
                        isMe ? 'cursor-pointer hover:border-pink-400/50' : 'cursor-default'
                      } ${
                        meta ? meta.glowClass : 'bg-black/30 border-white/10 text-purple-200/75'
                      }`}
                    >
                      <span className="text-[11px] font-medium opacity-80 flex items-center justify-between gap-1">
                        <span className="truncate">{isMe ? `${role} · toque` : role}</span>
                        {rel && <span className="opacity-70 text-[10px] shrink-0">{rel}</span>}
                      </span>
                      <span className="text-sm font-bold text-white block truncate mt-0.5">
                        {meta ? meta.label : 'Marcar humor'}
                      </span>
                      {entry?.note && (
                        <span className="text-[11px] opacity-85 block truncate mt-0.5">
                          “{entry.note}”
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>

              {editingMood && (
                <div className="pt-2 space-y-2.5 border-t border-white/10">
                  <div className="grid grid-cols-3 gap-1.5">
                    {MOOD_OPTIONS.map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => setSelectedMood(opt.id)}
                        className={`min-h-[42px] px-2 rounded-xl border text-[11px] font-semibold cursor-pointer ${
                          selectedMood === opt.id
                            ? opt.glowClass
                            : 'bg-purple-950/50 border-white/10 text-purple-200/75'
                        }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      maxLength={80}
                      value={moodNote}
                      onChange={(e) => setMoodNote(e.target.value)}
                      placeholder="Nota rápida (opcional)..."
                      className="flex-1 min-w-0 min-h-[44px] px-3 rounded-xl bg-black/45 border border-white/15 text-xs text-white focus:outline-none focus:border-pink-400"
                    />
                    <button
                      type="button"
                      onClick={handleSaveMood}
                      className="min-h-[44px] px-4 rounded-xl bg-gradient-to-r from-[#7c3aed] to-[#e11d74] text-white text-xs font-bold flex items-center gap-1 cursor-pointer shrink-0"
                    >
                      <Check className="w-4 h-4" />
                      <span>Ok</span>
                    </button>
                  </div>
                </div>
              )}

              {/* Duelo Diário de Saudade (estilo Widgetable) */}
              <div className="space-y-3 pt-3 border-t border-white/10">
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="font-semibold text-pink-100 inline-flex items-center gap-1.5">
                    <Heart className="w-3.5 h-3.5 fill-pink-400/80 text-pink-400" />
                    Duelo de Saudade
                  </span>
                  <span className="text-[11px] text-purple-200/70 font-mono tabular-nums">
                    Zera em {resetCountdown}
                  </span>
                </div>

                {/* Clean Gabriel x Samella Scoreboard */}
                <div className="space-y-2.5">
                  <div className="grid grid-cols-2 gap-4 items-end">
                    <div className="text-left">
                      <span className="text-[11px] text-purple-200/80 block">
                        Gabriel
                        {leader === 'Gabriel' && (
                          <span className="text-[#fde68a]"> · na frente</span>
                        )}
                      </span>
                      <span
                        className={`text-3xl font-bold font-mono tabular-nums leading-tight block transition-colors ${
                          leader === 'Gabriel' ? 'text-[#fde68a]' : 'text-white'
                        }`}
                      >
                        {gabrielScore}
                      </span>
                    </div>

                    <div className="text-right">
                      <span className="text-[11px] text-purple-200/80 block">
                        {leader === 'Samella' && (
                          <span className="text-pink-300">na frente · </span>
                        )}
                        Samella
                      </span>
                      <span
                        className={`text-3xl font-bold font-mono tabular-nums leading-tight block transition-colors ${
                          leader === 'Samella' ? 'text-pink-300' : 'text-white'
                        }`}
                      >
                        {samellaScore}
                      </span>
                    </div>
                  </div>

                  {/* Proportional tug-of-war bar */}
                  <div className="w-full h-2 rounded-full bg-black/50 overflow-hidden flex">
                    <div
                      className="h-full bg-gradient-to-r from-[#7c3aed] to-[#c084fc] transition-[width] duration-200"
                      style={{ width: `${gabrielPct}%` }}
                    />
                    <div
                      className="h-full bg-gradient-to-r from-[#f472b6] to-[#e11d74] transition-[width] duration-200"
                      style={{ width: `${samellaPct}%` }}
                    />
                  </div>

                  <div className="flex items-center justify-between gap-2 text-[11px] text-purple-200/70">
                    <span className="truncate">
                      {leader === 'empate'
                        ? totalToday === 0
                          ? 'Ninguém tocou ainda hoje'
                          : 'Empatado agora'
                        : `${leader} liderando por ${Math.abs(gabrielScore - samellaScore)}`}
                    </span>
                    <span className="shrink-0 tabular-nums inline-flex items-center gap-1">
                      <Trophy className="w-3 h-3 text-[#e8c589]/85" />
                      G {gabrielWins} · S {samellaWins}
                    </span>
                  </div>
                </div>

                {/* Single Unlimited Tactile Saudade Button */}
                <div className="relative pt-0.5">
                  <AnimatePresence>
                    {tapPops.map((pop) => (
                      <motion.span
                        key={pop.id}
                        aria-hidden="true"
                        initial={{ opacity: 1, y: 0, x: pop.offsetX, scale: 0.9 }}
                        animate={{ opacity: 0, y: -48, x: pop.offsetX, scale: 1.25 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
                        className="pointer-events-none select-none absolute left-1/2 -top-1 -translate-x-1/2 z-10 font-romantic text-xl text-pink-200 drop-shadow-[0_0_8px_rgba(244,114,182,0.8)]"
                      >
                        +1 ♡
                      </motion.span>
                    ))}
                  </AnimatePresence>

                  <button
                    type="button"
                    onClick={handleTapDuel}
                    className="w-full min-h-[54px] px-5 rounded-2xl bg-gradient-to-r from-[#6d28d9] via-[#a21caf] to-[#e11d74] hover:from-[#7c3aed] hover:via-[#c026d3] hover:to-[#f43f5e] border border-white/20 text-white font-semibold text-base flex items-center justify-center gap-2 shadow-[0_14px_30px_-10px_rgba(225,29,116,0.55),inset_0_1px_0_rgba(255,255,255,0.28)] active:scale-[0.97] transition-transform cursor-pointer select-none"
                  >
                    <Heart className="w-5 h-5 fill-white/85" />
                    <span style={{ fontFamily: "'Cormorant Garamond', 'Playfair Display', serif" }} className="text-2xl leading-none font-semibold tracking-wide">
                      Saudade
                    </span>
                  </button>
                </div>

                {/* Quiet yesterday result & reward reminder */}
                <div className="flex flex-wrap items-center justify-between gap-x-2 gap-y-0.5 text-[11px] text-purple-200/65">
                  <span>
                    {lastWinner
                      ? lastWinner.winner === 'empate'
                        ? `Ontem: empate (${lastWinner.gabrielScore} × ${lastWinner.samellaScore})`
                        : `Ontem: ${lastWinner.winner} venceu (${lastWinner.gabrielScore} × ${lastWinner.samellaScore})`
                      : 'Quem vencer o dia leva o placar'}
                  </span>
                  <span className="text-[#fde68a]/80">
                    Vitória da Samella vale 5 diamantes
                  </span>
                </div>
              </div>
            </motion.div>
          ) : (
            <motion.div
              key="tab-trilha"
              initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -4 }}
              transition={{ duration: 0.16 }}
              className="space-y-3.5"
            >
              <div className="flex items-center justify-between gap-2">
                <div>
                  <h4 className="text-sm font-bold text-white">Trilha da Semana</h4>
                  <p className="text-xs text-purple-200/70">
                    Por link do YouTube na aba Música
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setExtendedView('musica')}
                  className="min-h-[44px] px-3.5 rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 text-xs font-semibold text-pink-200 cursor-pointer shrink-0 whitespace-nowrap"
                >
                  {weeklyTitle ? 'Trocar no Player' : 'Escolher no Player'}
                </button>
              </div>

              {weeklyTitle ? (
                <div className="rounded-2xl p-3.5 bg-black/35 border border-indigo-400/30 flex items-center gap-3">
                  {weeklyCover && (
                    <img
                      src={weeklyCover}
                      alt={weeklyTitle}
                      referrerPolicy="no-referrer"
                      className="w-12 h-12 rounded-xl object-cover shrink-0 border border-white/15"
                    />
                  )}
                  <div className="min-w-0 flex-1">
                    <span className="text-sm font-bold text-white block truncate">
                      {weeklyTitle}
                    </span>
                    <span className="text-xs text-purple-200/75 block truncate">
                      {weeklyArtist || 'YouTube'} · por {weeklyPick?.pickedBy}
                    </span>
                    {weeklyPick?.note && (
                      <p className="text-xs text-pink-200/90 italic mt-1 line-clamp-2">
                        “{weeklyPick.note}”
                      </p>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      if (weeklySongObj) {
                        playSong(weeklySongObj);
                      }
                      setExtendedView('musica');
                    }}
                    className="min-w-[44px] min-h-[44px] rounded-xl bg-gradient-to-tr from-[#7c3aed] to-[#e11d74] text-white flex items-center justify-center shrink-0 cursor-pointer"
                    aria-label="Abrir trilha da semana no player"
                  >
                    <Play className="w-4 h-4 fill-white" />
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => setExtendedView('musica')}
                  className="w-full min-h-[52px] text-left text-xs text-purple-200/80 hover:text-white bg-black/25 hover:bg-black/35 p-4 rounded-xl border border-white/10 transition cursor-pointer"
                >
                  Nenhuma música escolhida ainda. Toque aqui para abrir a aba Música e colar o link do YouTube.
                </button>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </section>
  );
};
