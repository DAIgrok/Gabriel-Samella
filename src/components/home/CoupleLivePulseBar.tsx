import React, { useMemo, useState } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'motion/react';
import {
  Heart,
  MessageCircle,
  Sparkles,
  Check,
  ChevronDown,
  ChevronUp,
  CalendarDays,
  Target,
  MapPin,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { usePlayerLevel } from '../../hooks/usePlayerLevel';
import { MOOD_OPTIONS, MoodId, SAUDADE_ACTIONS, SaudadeActionId } from '../../data/parelheirosDates';
import { getTodayDateKey } from '../../utils/progressionSystem';
import { DiamondGemIcon } from '../icons/CustomIcons';

function getDaysUntilMonthDay(month: number, day: number): number {
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  let target = new Date(now.getFullYear(), month - 1, day);
  if (target < today) {
    target = new Date(now.getFullYear() + 1, month - 1, day);
  }
  return Math.round((target.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
}

export const CoupleLivePulseBar: React.FC = () => {
  const prefersReducedMotion = useReducedMotion();
  const {
    seasonalState,
    setMoodCheckIn,
    sendLovePulseAction,
    chatMessages,
    coupleGoals,
    coins,
    isSpectator,
    setExtendedView,
  } = useApp();
  const { level, rankTitle } = usePlayerLevel();

  const myRole: 'Gabriel' | 'Samella' = isSpectator ? 'Gabriel' : 'Samella';
  const partnerRole: 'Gabriel' | 'Samella' = isSpectator ? 'Samella' : 'Gabriel';
  const todayKey = getTodayDateKey();

  const [editingMood, setEditingMood] = useState(false);
  const [selectedMood, setSelectedMood] = useState<MoodId>(
    (seasonalState.moodCheckIn?.[myRole]?.mood as MoodId) || 'feliz'
  );
  const [moodNote, setMoodNote] = useState(
    seasonalState.moodCheckIn?.[myRole]?.note || ''
  );
  const [showRecap, setShowRecap] = useState(false);
  const [justSentId, setJustSentId] = useState<SaudadeActionId | null>(null);

  const myEntry = seasonalState.moodCheckIn?.[myRole];
  const partnerEntry = seasonalState.moodCheckIn?.[partnerRole];
  const myMoodMeta = MOOD_OPTIONS.find((m) => m.id === myEntry?.mood);
  const partnerMoodMeta = MOOD_OPTIONS.find((m) => m.id === partnerEntry?.mood);

  const pulse = seasonalState.saudadePulse;
  const todayPulseCount = pulse?.todayDateKey === todayKey ? pulse.todayCount || 0 : 0;
  const totalPulseCount = pulse?.totalCount || 0;

  const completedGoalsCount = coupleGoals.filter((g) => g.completed).length;
  const stampsCount = Object.keys(seasonalState.passportStamps || {}).length;

  const specialDates = useMemo(
    () => [
      { id: 'gabriel', label: 'Aniv. Gabriel', dateLabel: '09/04', days: getDaysUntilMonthDay(4, 9) },
      { id: 'namoro', label: 'Namoro', dateLabel: '12/06', days: getDaysUntilMonthDay(6, 12) },
      { id: 'samella', label: 'Aniv. Samella', dateLabel: '24/12', days: getDaysUntilMonthDay(12, 24) },
    ].sort((a, b) => a.days - b.days),
    []
  );

  const handleSaveMood = () => {
    setMoodCheckIn(selectedMood, moodNote);
    setEditingMood(false);
  };

  const handleSendPulse = (actionId: SaudadeActionId) => {
    sendLovePulseAction(actionId);
    setJustSentId(actionId);
    window.setTimeout(() => setJustSentId((prev) => (prev === actionId ? null : prev)), 1200);
  };

  return (
    <section className="space-y-3">
      {/* Main Row: Mood Check-in + Saudade Agora */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-3.5 items-stretch">
        {/* Check-in de Humor do Dia */}
        <div className="rounded-[26px] p-4 sm:p-5 nm-surface-luxury flex flex-col justify-between gap-3">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h3 className="text-sm font-bold font-display text-white">
                Check-in de Humor
              </h3>
              <p className="text-[11px] text-purple-200/70">
                Sincronizado ao vivo entre vocês dois
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                setSelectedMood((myEntry?.mood as MoodId) || 'feliz');
                setMoodNote(myEntry?.note || '');
                setEditingMood((prev) => !prev);
              }}
              className="min-h-[40px] px-3 rounded-xl bg-white/8 hover:bg-white/14 border border-white/15 text-xs font-semibold text-pink-200 cursor-pointer nm-tactile whitespace-nowrap"
            >
              {editingMood ? 'Fechar' : myEntry ? 'Atualizar' : 'Marcar humor'}
            </button>
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            {([
              { role: myRole, entry: myEntry, meta: myMoodMeta, isMe: true },
              { role: partnerRole, entry: partnerEntry, meta: partnerMoodMeta, isMe: false },
            ] as const).map(({ role, entry, meta, isMe }) => (
              <div
                key={role}
                className={`rounded-2xl p-3 border transition-colors ${
                  meta ? meta.glowClass : 'bg-black/30 border-white/10 text-purple-200/75'
                }`}
              >
                <div className="flex items-center justify-between gap-1">
                  <span className="text-[10px] uppercase tracking-wider font-semibold opacity-80">
                    {isMe ? `${role} (você)` : role}
                  </span>
                </div>
                <p className="text-sm font-bold text-white mt-0.5 truncate">
                  {meta ? meta.label : 'Ainda não marcou'}
                </p>
                {entry?.note ? (
                  <p className="text-[11px] text-purple-100/85 mt-0.5 line-clamp-2 leading-snug">
                    “{entry.note}”
                  </p>
                ) : (
                  <p className="text-[10px] opacity-65 mt-0.5 truncate">
                    {meta ? meta.shortNote : 'Toque para contar como tá hoje'}
                  </p>
                )}
              </div>
            ))}
          </div>

          <AnimatePresence initial={false}>
            {editingMood && (
              <motion.div
                initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, height: 0 }}
                className="overflow-hidden"
              >
                <div className="pt-2 border-t border-white/10 space-y-2.5">
                  <div className="grid grid-cols-3 gap-1.5">
                    {MOOD_OPTIONS.map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => setSelectedMood(opt.id)}
                        className={`min-h-[40px] px-2 rounded-xl border text-[11px] font-semibold transition cursor-pointer ${
                          selectedMood === opt.id
                            ? opt.glowClass
                            : 'bg-purple-950/50 border-white/10 text-purple-200/75 hover:text-white'
                        }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      maxLength={90}
                      value={moodNote}
                      onChange={(e) => setMoodNote(e.target.value)}
                      placeholder="Recadinho curto (opcional)..."
                      className="flex-1 min-w-0 min-h-[44px] px-3.5 rounded-xl bg-black/45 border border-white/15 text-xs text-white placeholder:text-purple-300/45 focus:outline-none focus:border-pink-400"
                    />
                    <button
                      type="button"
                      onClick={handleSaveMood}
                      className="min-h-[44px] px-4 rounded-xl bg-gradient-to-r from-[#7c3aed] to-[#e11d74] text-white text-xs font-bold flex items-center gap-1 cursor-pointer shrink-0 nm-tactile"
                    >
                      <Check className="w-4 h-4" />
                      <span>Salvar</span>
                    </button>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Modo Saudade Agora */}
        <div className="rounded-[26px] p-4 sm:p-5 nm-surface-luxury flex flex-col justify-between gap-3">
          <div className="flex items-start justify-between gap-2">
            <div>
              <h3 className="text-sm font-bold font-display text-white flex items-center gap-1.5">
                <Heart className="w-4 h-4 text-pink-400 fill-pink-400/70" />
                <span>Saudade Agora</span>
              </h3>
              <p className="text-[11px] text-purple-200/70 mt-0.5">
                Manda um aviso na tela do outro com vibração na hora
              </p>
            </div>
            <div className="text-right shrink-0 tabular-nums">
              <span className="text-xs font-bold text-pink-200 block">
                {todayPulseCount} hoje
              </span>
              <span className="text-[10px] text-purple-300/70 block">
                {totalPulseCount} total
              </span>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            {SAUDADE_ACTIONS.map((action) => {
              const sent = justSentId === action.id;
              return (
                <button
                  key={action.id}
                  type="button"
                  onClick={() => handleSendPulse(action.id)}
                  className={`min-h-[48px] px-2.5 rounded-2xl border text-xs font-bold flex flex-col items-center justify-center gap-0.5 transition cursor-pointer active:scale-[0.96] ${
                    sent
                      ? 'bg-pink-600/40 border-pink-300 text-white shadow-[0_0_20px_rgba(244,114,182,0.45)]'
                      : 'bg-gradient-to-b from-purple-900/55 to-[#16062c] hover:from-pink-900/50 border-white/15 hover:border-pink-400/45 text-pink-100'
                  }`}
                >
                  <span>{sent ? 'Enviado!' : action.label}</span>
                </button>
              );
            })}
          </div>

          {pulse?.lastBy && pulse.lastText && (
            <p className="text-[11px] text-purple-200/75 truncate">
              Último: <strong className="text-pink-200">{pulse.lastBy}</strong> — {pulse.lastText}
            </p>
          )}
        </div>
      </div>

      {/* Expandable Mini Retrospectiva & Próximas Datas */}
      <div className="rounded-[22px] nm-surface-luxury overflow-hidden">
        <button
          type="button"
          onClick={() => setShowRecap((p) => !p)}
          className="w-full min-h-[48px] px-4 sm:px-5 py-3 flex items-center justify-between gap-3 cursor-pointer text-left"
        >
          <div className="flex items-center gap-2.5 min-w-0">
            <Sparkles className="w-4 h-4 text-[#e8c589] shrink-0" />
            <div className="min-w-0">
              <span className="text-xs sm:text-sm font-bold text-white block truncate">
                Nível {level} · Resumo do Casal & Próximas Datas
              </span>
              <span className="text-[11px] text-purple-200/70 tabular-nums block truncate">
                {rankTitle} · Próx.: {specialDates[0].label} ({specialDates[0].days === 0 ? 'Hoje!' : `em ${specialDates[0].days}d`})
              </span>
            </div>
          </div>
          <span className="text-xs text-pink-200 font-semibold flex items-center gap-1 shrink-0">
            <span className="hidden sm:inline">{showRecap ? 'Recolher' : 'Ver tudo'}</span>
            {showRecap ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          </span>
        </button>

        <AnimatePresence initial={false}>
          {showRecap && (
            <motion.div
              initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, height: 0 }}
              className="overflow-hidden"
            >
              <div className="px-4 pb-4 sm:px-5 sm:pb-5 pt-2 border-t border-white/10 space-y-3.5">
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                  <button
                    type="button"
                    onClick={() => setExtendedView('conversas')}
                    className="rounded-2xl p-3 bg-black/35 border border-white/10 text-left hover:border-pink-400/35 transition cursor-pointer"
                  >
                    <MessageCircle className="w-4 h-4 text-pink-300 mb-1" />
                    <span className="text-base font-bold text-white tabular-nums block">
                      {chatMessages.length}
                    </span>
                    <span className="text-[10px] text-purple-200/70">Mensagens salvas</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setExtendedView('perfil')}
                    className="rounded-2xl p-3 bg-black/35 border border-white/10 text-left hover:border-pink-400/35 transition cursor-pointer"
                  >
                    <DiamondGemIcon className="w-4 h-4 text-pink-300 mb-1" />
                    <span className="text-base font-bold text-white tabular-nums block">
                      {coins}
                    </span>
                    <span className="text-[10px] text-purple-200/70">Diamantes</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setExtendedView('metas')}
                    className="rounded-2xl p-3 bg-black/35 border border-white/10 text-left hover:border-pink-400/35 transition cursor-pointer"
                  >
                    <Target className="w-4 h-4 text-purple-300 mb-1" />
                    <span className="text-base font-bold text-white tabular-nums block">
                      {completedGoalsCount}
                    </span>
                    <span className="text-[10px] text-purple-200/70">Planos feitos</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setExtendedView('metas')}
                    className="rounded-2xl p-3 bg-black/35 border border-white/10 text-left hover:border-amber-300/35 transition cursor-pointer"
                  >
                    <MapPin className="w-4 h-4 text-[#e8c589] mb-1" />
                    <span className="text-base font-bold text-white tabular-nums block">
                      {stampsCount}/10
                    </span>
                    <span className="text-[10px] text-purple-200/70">Carimbos SP</span>
                  </button>
                </div>

                <div className="grid grid-cols-3 gap-2">
                  {specialDates.map((d) => (
                    <div
                      key={d.id}
                      className="rounded-2xl p-2.5 bg-purple-950/55 border border-purple-400/20 text-center"
                    >
                      <CalendarDays className="w-3.5 h-3.5 text-pink-300 mx-auto mb-1" />
                      <span className="text-[11px] font-bold text-white block truncate">
                        {d.label}
                      </span>
                      <span className="text-[10px] font-mono text-pink-200 tabular-nums block">
                        {d.dateLabel} · {d.days === 0 ? 'Hoje!' : `${d.days}d`}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </section>
  );
};
