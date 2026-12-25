import React, { useMemo, useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { MessageCircleQuestion, Heart, Check } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { getTodayDateKey } from '../../utils/progressionSystem';
import { getDailyQuestionForDate } from '../../data/dailyCouplesContent';

function formatDatePtBr(dateKey: string): string {
  const parts = dateKey.split('-');
  if (parts.length !== 3) return dateKey;
  return `${parts[2]}/${parts[1]}/${parts[0]}`;
}

export const PerguntasView: React.FC = () => {
  const prefersReducedMotion = useReducedMotion();
  const {
    seasonalState,
    answerDailyQuestion,
    toggleFavoriteDailyQuestion,
    isSpectator,
  } = useApp();

  const myRole: 'Gabriel' | 'Samella' = isSpectator ? 'Gabriel' : 'Samella';
  const todayKey = getTodayDateKey();
  const todayPrompt = useMemo(() => getDailyQuestionForDate(todayKey), [todayKey]);

  const records = seasonalState.coupleHub?.dailyQuestions || [];
  const todayRecord = records.find((r) => r.dateKey === todayKey);
  const myTodayAnswer = todayRecord?.answers?.[myRole]?.text || '';

  const [draft, setDraft] = useState(myTodayAnswer);
  const [editingToday, setEditingToday] = useState(!myTodayAnswer);
  const [filter, setFilter] = useState<'todas' | 'favoritas'>('todas');

  const history = useMemo(() => {
    return records
      .filter((r) => r.dateKey !== todayKey)
      .filter((r) => (filter === 'favoritas' ? Boolean(r.isFavorite) : true));
  }, [records, todayKey, filter]);

  const handleSaveToday = (e: React.FormEvent) => {
    e.preventDefault();
    if (!draft.trim()) return;
    answerDailyQuestion(todayKey, todayPrompt.id, todayPrompt.text, draft);
    setEditingToday(false);
  };

  return (
    <motion.div
      initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -8 }}
      transition={{ duration: 0.2 }}
      className="space-y-8 pb-28 max-w-3xl mx-auto"
    >
      {/* Header */}
      <div className="space-y-1">
        <span className="text-xs text-[#e8c589] font-medium inline-flex items-center gap-1.5">
          <MessageCircleQuestion className="w-3.5 h-3.5" />
          Diário compartilhado do casal
        </span>
        <h2 className="text-2xl sm:text-3xl font-bold text-white font-display">
          Perguntas do Dia ♡
        </h2>
        <p className="text-xs sm:text-sm text-purple-200/75 tabular-nums">
          {records.length} {records.length === 1 ? 'dia registrado' : 'dias registrados'}
        </p>
      </div>

      {/* Today's Featured Question */}
      <section className="rounded-[28px] p-5 sm:p-6 bg-gradient-to-br from-[#1d0a38] via-[#120624] to-[#0a0317] border border-pink-400/35 space-y-5">
        <div className="flex items-start justify-between gap-3">
          <div className="space-y-1">
            <span className="text-xs text-pink-200/80 tabular-nums">
              Hoje · {formatDatePtBr(todayKey)}
            </span>
            <h3 className="text-lg sm:text-xl font-bold text-white font-display leading-snug">
              {todayPrompt.text}
            </h3>
          </div>
          {todayRecord && (
            <button
              type="button"
              onClick={() => toggleFavoriteDailyQuestion(todayKey)}
              aria-label="Favoritar pergunta de hoje"
              className="min-w-[44px] min-h-[44px] -mr-2 -mt-1 flex items-center justify-center text-purple-300 hover:text-pink-300 cursor-pointer shrink-0"
            >
              <Heart
                className={`w-5 h-5 ${
                  todayRecord.isFavorite ? 'text-pink-400 fill-pink-400' : ''
                }`}
              />
            </button>
          )}
        </div>

        {/* Both answers displayed side by side */}
        {(todayRecord?.answers?.Samella || todayRecord?.answers?.Gabriel) && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
            {(['Samella', 'Gabriel'] as const).map((person) => {
              const ans = todayRecord?.answers?.[person];
              return (
                <div
                  key={person}
                  className="rounded-2xl p-3.5 bg-black/35 border border-white/10 space-y-1"
                >
                  <span className="text-[11px] font-semibold text-pink-200/90 block">
                    {person}
                  </span>
                  {ans ? (
                    <p className="text-sm text-purple-50 leading-relaxed whitespace-pre-wrap break-words">
                      {ans.text}
                    </p>
                  ) : (
                    <p className="text-xs text-purple-200/50 italic">Ainda não respondeu</p>
                  )}
                </div>
              );
            })}
          </div>
        )}

        {/* My Answer Form */}
        {editingToday ? (
          <form onSubmit={handleSaveToday} className="space-y-3 pt-2 border-t border-white/10">
            <textarea
              rows={3}
              maxLength={400}
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              placeholder={`Escreva sua resposta, ${myRole}...`}
              className="w-full p-3.5 rounded-2xl bg-black/45 border border-white/15 text-sm text-white placeholder:text-purple-200/40 focus:outline-none focus:border-pink-400 resize-none"
            />
            <div className="flex items-center justify-end gap-2">
              {myTodayAnswer && (
                <button
                  type="button"
                  onClick={() => {
                    setDraft(myTodayAnswer);
                    setEditingToday(false);
                  }}
                  className="min-h-[44px] px-4 rounded-xl bg-white/10 text-purple-100 text-xs font-semibold cursor-pointer"
                >
                  Cancelar
                </button>
              )}
              <button
                type="submit"
                disabled={!draft.trim()}
                className="min-h-[44px] px-5 rounded-xl bg-gradient-to-r from-[#7c3aed] to-[#e11d74] disabled:opacity-45 text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Check className="w-4 h-4" />
                <span>Salvar resposta</span>
              </button>
            </div>
          </form>
        ) : (
          <div className="flex justify-end">
            <button
              type="button"
              onClick={() => {
                setDraft(myTodayAnswer);
                setEditingToday(true);
              }}
              className="min-h-[44px] px-4 rounded-xl bg-white/10 hover:bg-white/15 text-xs font-semibold text-pink-200 cursor-pointer"
            >
              Editar minha resposta
            </button>
          </div>
        )}
      </section>

      {/* Past History */}
      <section className="space-y-4">
        <div className="flex items-center justify-between gap-2">
          <h3 className="text-base font-bold text-white">Histórico</h3>
          <div className="flex items-center gap-1.5">
            {(['todas', 'favoritas'] as const).map((tab) => (
              <button
                key={tab}
                type="button"
                onClick={() => setFilter(tab)}
                className={`min-h-[40px] px-3.5 rounded-xl text-xs font-semibold cursor-pointer transition ${
                  filter === tab
                    ? 'bg-pink-600/35 text-white border border-pink-400/50'
                    : 'bg-[#120624]/70 text-purple-200/75 border border-white/10'
                }`}
              >
                {tab === 'todas' ? 'Todas' : 'Favoritas'}
              </button>
            ))}
          </div>
        </div>

        {history.length === 0 ? (
          <div className="rounded-3xl p-6 bg-[#120624]/65 border border-white/10 text-center text-xs text-purple-200/70">
            {filter === 'favoritas'
              ? 'Nenhuma pergunta favoritada ainda.'
              : 'As perguntas dos próximos dias vão aparecer salvas aqui para vocês dois relerem quando quiserem.'}
          </div>
        ) : (
          <div className="space-y-4">
            {history.map((rec) => (
              <article
                key={rec.dateKey}
                className="rounded-3xl p-5 bg-[#120624]/80 border border-white/10 space-y-3"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="space-y-0.5">
                    <span className="text-xs text-purple-200/65 tabular-nums">
                      {formatDatePtBr(rec.dateKey)}
                    </span>
                    <h4 className="text-sm sm:text-base font-bold text-white leading-snug">
                      {rec.questionText}
                    </h4>
                  </div>
                  <button
                    type="button"
                    onClick={() => toggleFavoriteDailyQuestion(rec.dateKey)}
                    aria-label="Favoritar pergunta"
                    className="min-w-[44px] min-h-[44px] -mr-2 -mt-2 flex items-center justify-center text-purple-300 hover:text-pink-300 cursor-pointer shrink-0"
                  >
                    <Heart
                      className={`w-4 h-4 ${rec.isFavorite ? 'text-pink-400 fill-pink-400' : ''}`}
                    />
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {(['Samella', 'Gabriel'] as const).map((person) => {
                    const ans = rec.answers?.[person];
                    if (!ans) return null;
                    return (
                      <div
                        key={person}
                        className="rounded-2xl p-3 bg-black/35 border border-white/10 space-y-1"
                      >
                        <span className="text-[11px] font-semibold text-pink-200/85 block">
                          {person}
                        </span>
                        <p className="text-xs sm:text-sm text-purple-50 leading-relaxed whitespace-pre-wrap break-words">
                          {ans.text}
                        </p>
                      </div>
                    );
                  })}
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </motion.div>
  );
};
