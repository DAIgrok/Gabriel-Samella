import React, { useMemo, useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { Calendar, Plus, Send, Sparkles, RotateCw } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import {
  DateBudgetFilter,
  LOCAL_DATE_IDEAS,
  LocalDateIdea,
} from '../../data/parelheirosDates';
import { VectorGlyphIcon } from '../icons/CustomIcons';

const BUDGET_TABS: { id: DateBudgetFilter; label: string }[] = [
  { id: 'todos', label: 'Todos' },
  { id: 'gratis', label: 'Grátis / Casa' },
  { id: 'barato', label: 'Lanche barato' },
  { id: 'shopping', label: 'Shopping' },
];

export const LocalDateRoulette: React.FC = () => {
  const prefersReducedMotion = useReducedMotion();
  const { addCoupleGoal, addCalendarEvent, sendLovePulseAction, showToast, isSpectator } = useApp();

  const [filter, setFilter] = useState<DateBudgetFilter>('todos');
  const [rotationDeg, setRotationDeg] = useState(0);
  const [spinning, setSpinning] = useState(false);
  const [result, setResult] = useState<LocalDateIdea | null>(null);
  const [pickDate, setPickDate] = useState('');

  const author: 'Gabriel' | 'Samella' = isSpectator ? 'Gabriel' : 'Samella';

  const pool = useMemo(() => {
    if (filter === 'todos') return LOCAL_DATE_IDEAS;
    return LOCAL_DATE_IDEAS.filter((item) => item.budgetTag === filter);
  }, [filter]);

  const wheelBackground = useMemo(() => {
    if (pool.length === 0) return '#2a0f4d';
    const step = 360 / pool.length;
    const stops = pool.map(
      (item, idx) =>
        `${item.color} ${(idx * step).toFixed(2)}deg ${((idx + 1) * step).toFixed(2)}deg`
    );
    return `conic-gradient(${stops.join(', ')})`;
  }, [pool]);

  const handleSpin = () => {
    if (spinning || pool.length === 0) return;
    setSpinning(true);
    const winnerIdx = Math.floor(Math.random() * pool.length);
    const step = 360 / pool.length;
    const targetSliceCenter = winnerIdx * step + step / 2;
    const desiredMod = (360 - targetSliceCenter) % 360;
    const currentMod = ((rotationDeg % 360) + 360) % 360;
    const delta = (desiredMod - currentMod + 360) % 360;
    const spins = prefersReducedMotion ? 1 : 5;
    const nextDeg = rotationDeg + spins * 360 + delta;
    setRotationDeg(nextDeg);

    window.setTimeout(
      () => {
        setResult(pool[winnerIdx]);
        setSpinning(false);
      },
      prefersReducedMotion ? 120 : 2850
    );
  };

  const handleSaveToGoals = () => {
    if (!result) return;
    addCoupleGoal({
      title: result.title,
      category: result.category,
      icon: result.icon,
      priority: 'media',
      notes: `${result.description} (${result.placeHint})`,
      placeTag: result.placeHint,
      addedBy: author,
    });
  };

  const handleAddToCalendar = () => {
    if (!result) return;
    const dateKey =
      pickDate ||
      new Date(Date.now() + 86400000 * 2).toISOString().slice(0, 10);
    addCalendarEvent({
      title: result.title,
      date: dateKey,
      category: 'encontro',
      color: 'pink',
      location: result.placeHint,
      description: result.description,
      createdBy: author,
    });
    showToast('Rolê marcado no Calendário do Casal!', 'sparkles', undefined, {
      title: 'Calendário',
      targetView: 'calendario',
    });
  };

  const handleSendSuggestion = () => {
    if (!result) return;
    sendLovePulseAction(
      'cola',
      `Que tal: ${result.title}? (${result.budgetText})`,
      'Rolê sugerido'
    );
  };

  return (
    <div className="space-y-4">
      <div className="rounded-[26px] p-4 sm:p-5 nm-surface-luxury text-center space-y-2">
        <span className="text-[11px] font-semibold uppercase tracking-wider text-pink-300 inline-flex items-center gap-1.5">
          <Sparkles className="w-3.5 h-3.5" />
          <span>Parelheiros · Jd. São Norberto · Zona Sul SP</span>
        </span>
        <h3 className="text-lg sm:text-xl font-bold font-display text-white">
          Roleta de Rolê Barato
        </h3>
        <p className="text-xs text-purple-200/75 max-w-md mx-auto">
          Sem ideia do que fazer hoje? Filtra o bolso e gira pra escolher nosso próximo rolê real.
        </p>

        {/* Budget Filter Tabs */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5 pt-2">
          {BUDGET_TABS.map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => {
                setFilter(tab.id);
                setResult(null);
              }}
              className={`min-h-[44px] px-2.5 rounded-xl text-xs font-semibold border transition cursor-pointer ${
                filter === tab.id
                  ? 'bg-pink-600/35 border-pink-400/60 text-white'
                  : 'bg-purple-950/50 border-white/10 text-purple-200/75 hover:text-white'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Wheel Container */}
      <div className="rounded-[28px] p-6 nm-surface-luxury flex flex-col items-center gap-5">
        <div className="relative w-64 h-64 sm:w-72 sm:h-72 flex items-center justify-center">
          {/* Pointer */}
          <div
            aria-hidden="true"
            className="absolute -top-2.5 left-1/2 -translate-x-1/2 z-20 w-0 h-0 border-l-[12px] border-l-transparent border-r-[12px] border-r-transparent border-t-[20px] border-t-[#fde68a] drop-shadow-[0_4px_10px_rgba(253,230,138,0.65)]"
          />

          {/* Wheel Disk */}
          <div
            className="w-full h-full rounded-full border-4 border-[#e8c589]/55 shadow-[0_0_45px_rgba(225,29,116,0.3)] relative will-change-transform"
            style={{
              background: wheelBackground,
              transform: `rotate(${rotationDeg}deg)`,
              transition: prefersReducedMotion
                ? 'transform 0.12s linear'
                : 'transform 2.8s cubic-bezier(0.16, 1, 0.3, 1)',
            }}
          >
            {pool.map((item, idx) => {
              const angle = (idx + 0.5) * (360 / pool.length);
              return (
                <div
                  key={item.id}
                  className="absolute inset-0 flex justify-center pt-3 pointer-events-none"
                  style={{ transform: `rotate(${angle}deg)` }}
                >
                  <span className="text-[10px] sm:text-[11px] font-bold text-white drop-shadow-[0_1px_3px_rgba(0,0,0,0.95)] tracking-tight max-w-[68px] truncate">
                    {item.shortLabel}
                  </span>
                </div>
              );
            })}
          </div>

          {/* Center Spin Button */}
          <button
            type="button"
            disabled={spinning}
            onClick={handleSpin}
            className="absolute z-10 w-20 h-20 rounded-full bg-[#120426] border-2 border-[#e8c589]/80 shadow-[0_0_24px_rgba(225,29,116,0.5)] text-white flex flex-col items-center justify-center gap-0.5 cursor-pointer hover:scale-105 active:scale-95 transition disabled:opacity-80"
          >
            <RotateCw className={`w-5 h-5 text-pink-300 ${spinning ? 'animate-spin' : ''}`} />
            <span className="text-[11px] font-bold tracking-wide">
              {spinning ? 'Girando' : 'GIRAR'}
            </span>
          </button>
        </div>

        <button
          type="button"
          disabled={spinning}
          onClick={handleSpin}
          className="min-h-[46px] px-7 rounded-2xl bg-gradient-to-r from-[#7c3aed] to-[#e11d74] text-white text-sm font-bold shadow-lg cursor-pointer nm-tactile disabled:opacity-60"
        >
          {spinning ? 'Escolhendo o rolê...' : 'Sortear nosso próximo rolê'}
        </button>
      </div>

      {/* Result Card */}
      {result && (
        <motion.div
          initial={prefersReducedMotion ? false : { opacity: 0, y: 12, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          className="rounded-[26px] p-5 nm-surface-luxury border border-pink-400/45 space-y-4"
        >
          <div className="flex items-start gap-3">
            <div className="w-12 h-12 rounded-2xl bg-pink-500/20 border border-pink-400/40 flex items-center justify-center text-pink-200 shrink-0">
              <VectorGlyphIcon name={result.icon} className="w-6 h-6" />
            </div>
            <div className="min-w-0 flex-1 space-y-1">
              <span className="text-[10px] uppercase tracking-wider font-bold text-[#fde68a]">
                {result.budgetText} · {result.placeHint}
              </span>
              <h4 className="text-base sm:text-lg font-bold text-white leading-snug">
                {result.title}
              </h4>
              <p className="text-xs text-purple-200/80 leading-relaxed">
                {result.description}
              </p>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-2">
            <input
              type="date"
              value={pickDate}
              onChange={(e) => setPickDate(e.target.value)}
              className="min-h-[44px] px-3 rounded-xl bg-black/45 border border-white/15 text-xs text-white focus:outline-none focus:border-pink-400"
              aria-label="Data para marcar o rolê"
            />
            <button
              type="button"
              onClick={handleSaveToGoals}
              className="flex-1 min-h-[44px] px-3.5 rounded-xl bg-purple-600/40 hover:bg-purple-600/60 border border-purple-400/40 text-xs font-bold text-white flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Salvar nos Planos</span>
            </button>
            <button
              type="button"
              onClick={handleAddToCalendar}
              className="flex-1 min-h-[44px] px-3.5 rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 text-xs font-semibold text-pink-100 flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <Calendar className="w-4 h-4" />
              <span>Calendário</span>
            </button>
          </div>

          <button
            type="button"
            onClick={handleSendSuggestion}
            className="w-full min-h-[44px] px-4 rounded-xl bg-gradient-to-r from-[#e11d74] to-[#7c3aed] text-white text-xs font-bold flex items-center justify-center gap-2 cursor-pointer nm-tactile"
          >
            <Send className="w-4 h-4" />
            <span>Mandar esse rolê pro celular do outro</span>
          </button>
        </motion.div>
      )}
    </div>
  );
};
