import React, { useState } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'motion/react';
import { Heart, Music, Check, Play } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { MOOD_OPTIONS, MoodId, SAUDADE_ACTIONS, SaudadeActionId } from '../../data/parelheirosDates';
import { getTodayDateKey } from '../../utils/progressionSystem';

type HubTab = 'agora' | 'trilha';

export const CoupleLivePulseBar: React.FC = () => {
  const prefersReducedMotion = useReducedMotion();
  const {
    seasonalState,
    setMoodCheckIn,
    sendLovePulseAction,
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
  const [justSentId, setJustSentId] = useState<SaudadeActionId | null>(null);

  const myEntry = seasonalState.moodCheckIn?.[myRole];
  const partnerEntry = seasonalState.moodCheckIn?.[partnerRole];
  const myMoodMeta = MOOD_OPTIONS.find((m) => m.id === myEntry?.mood);
  const partnerMoodMeta = MOOD_OPTIONS.find((m) => m.id === partnerEntry?.mood);

  const pulse = seasonalState.saudadePulse;
  const todayPulseCount = pulse?.todayDate === todayKey ? pulse.countToday || 0 : 0;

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

  const handleSendPulse = (actionId: SaudadeActionId) => {
    sendLovePulseAction(actionId);
    setJustSentId(actionId);
    window.setTimeout(() => setJustSentId((prev) => (prev === actionId ? null : prev)), 1100);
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
                ] as const).map(({ role, entry, meta, isMe }) => (
                  <button
                    key={role}
                    type="button"
                    onClick={() => {
                      if (!isMe) return;
                      setSelectedMood((myEntry?.mood as MoodId) || 'feliz');
                      setMoodNote(myEntry?.note || '');
                      setEditingMood((p) => !p);
                    }}
                    className={`min-h-[64px] text-left rounded-2xl p-3 border transition ${
                      isMe ? 'cursor-pointer hover:border-pink-400/50' : 'cursor-default'
                    } ${
                      meta ? meta.glowClass : 'bg-black/30 border-white/10 text-purple-200/75'
                    }`}
                  >
                    <span className="text-[11px] font-medium opacity-80 block">
                      {isMe ? `${role} · toque` : role}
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
                ))}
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

              {/* Saudade Agora */}
              <div className="space-y-2 pt-1 border-t border-white/10">
                <div className="flex items-center justify-between text-xs pt-1">
                  <span className="font-semibold text-pink-200 inline-flex items-center gap-1.5">
                    <Heart className="w-3.5 h-3.5 fill-pink-400/70 text-pink-400" />
                    Saudade Agora
                  </span>
                  <span className="text-purple-200/70 tabular-nums">{todayPulseCount} hoje</span>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {SAUDADE_ACTIONS.map((action) => {
                    const sent = justSentId === action.id;
                    return (
                      <button
                        key={action.id}
                        type="button"
                        onClick={() => handleSendPulse(action.id)}
                        className={`min-h-[44px] px-2 rounded-xl border text-xs font-bold transition cursor-pointer active:scale-95 ${
                          sent
                            ? 'bg-pink-600/45 border-pink-300 text-white'
                            : 'bg-purple-950/60 hover:bg-pink-900/40 border-white/15 text-pink-100'
                        }`}
                      >
                        {sent ? 'Foi!' : action.label}
                      </button>
                    );
                  })}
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
