import React, { useEffect, useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import { motion, AnimatePresence, useReducedMotion } from 'motion/react';
import { MessageCircleQuestion, X, Send } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { getTodayDateKey } from '../utils/progressionSystem';
import { getDailyQuestionForDate } from '../data/dailyCouplesContent';
import { CURRENT_APP_UPDATE, hasSeenUpdateLocally } from '../data/appUpdates';

const DISMISSED_QUESTION_PREFIX = 'nm_dq_dismissed_';

export const DailyQuestionPopup: React.FC = () => {
  const prefersReducedMotion = useReducedMotion();
  const {
    isLoggedIn,
    isSpectator,
    seasonalState,
    answerDailyQuestion,
    setExtendedView,
  } = useApp();

  const todayKey = getTodayDateKey();
  const todayPrompt = useMemo(() => getDailyQuestionForDate(todayKey), [todayKey]);

  const [isOpen, setIsOpen] = useState(false);
  const [answerText, setAnswerText] = useState('');

  const updateCloudSeen = (seasonalState.seenSpecialDates || []).includes(`upd:${CURRENT_APP_UPDATE.id}`);
  const updateSeen = updateCloudSeen || hasSeenUpdateLocally(CURRENT_APP_UPDATE.id);

  const challenge = seasonalState.coupleHub?.photoChallenge;
  const challengeActiveNow =
    Boolean(challenge && challenge.dateKey === todayKey && challenge.status === 'active');

  const alreadyAnsweredToday = Boolean(
    seasonalState.coupleHub?.dailyQuestions?.find((r) => r.dateKey === todayKey)?.answers?.Samella
  );

  useEffect(() => {
    if (!isLoggedIn || isSpectator || alreadyAnsweredToday || !updateSeen || challengeActiveNow) {
      setIsOpen(false);
      return;
    }
    try {
      if (window.sessionStorage.getItem(`${DISMISSED_QUESTION_PREFIX}${todayKey}`) === '1') {
        return;
      }
    } catch {
      // ignore sessionStorage restrictions
    }
    const timer = window.setTimeout(() => setIsOpen(true), 600);
    return () => window.clearTimeout(timer);
  }, [isLoggedIn, isSpectator, alreadyAnsweredToday, updateSeen, challengeActiveNow, todayKey]);

  const handleDismiss = () => {
    try {
      window.sessionStorage.setItem(`${DISMISSED_QUESTION_PREFIX}${todayKey}`, '1');
    } catch {
      // ignore
    }
    setIsOpen(false);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!answerText.trim()) return;
    answerDailyQuestion(todayKey, todayPrompt.id, todayPrompt.text, answerText);
    setAnswerText('');
    setIsOpen(false);
    setExtendedView('perguntas');
  };

  if (typeof document === 'undefined') return null;

  return createPortal(
    <AnimatePresence>
      {isOpen && (
        <div
          className="fixed inset-0 z-[110] flex items-center justify-center p-4 bg-black/80 backdrop-blur-md"
          role="dialog"
          aria-modal="true"
          aria-labelledby="daily-question-title"
        >
          <motion.form
            onSubmit={handleSubmit}
            initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.94, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.95, y: 10 }}
            transition={{ duration: 0.2 }}
            className="relative w-full max-w-md rounded-[28px] p-5 sm:p-6 bg-gradient-to-br from-[#1d0a38] via-[#120624] to-[#080212] border border-pink-400/40 shadow-2xl space-y-5"
          >
            <button
              type="button"
              onClick={handleDismiss}
              aria-label="Responder depois"
              className="absolute top-3.5 right-3.5 min-w-[44px] min-h-[44px] rounded-full bg-white/10 hover:bg-white/20 text-purple-200 flex items-center justify-center cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="space-y-2 pr-10">
              <span className="text-xs text-[#e8c589] font-medium inline-flex items-center gap-1.5">
                <MessageCircleQuestion className="w-4 h-4" />
                Pergunta do Dia
              </span>
              <h2
                id="daily-question-title"
                className="text-xl font-bold text-white font-display leading-snug"
              >
                {todayPrompt.text}
              </h2>
              <p className="text-xs text-purple-200/75">
                Sua resposta fica salva na aba Perguntas para vocês dois relerem juntos.
              </p>
            </div>

            <textarea
              rows={3}
              maxLength={400}
              value={answerText}
              onChange={(e) => setAnswerText(e.target.value)}
              placeholder="Escreve o que vier no coração..."
              className="w-full p-3.5 rounded-2xl bg-black/45 border border-white/15 text-sm text-white placeholder:text-purple-200/40 focus:outline-none focus:border-pink-400 resize-none"
            />

            <div className="flex gap-2.5">
              <button
                type="button"
                onClick={handleDismiss}
                className="min-h-[46px] px-4 rounded-2xl bg-white/10 text-purple-100 text-xs font-semibold cursor-pointer"
              >
                Depois
              </button>
              <button
                type="submit"
                disabled={!answerText.trim()}
                className="flex-1 min-h-[46px] rounded-2xl bg-gradient-to-r from-[#7c3aed] to-[#e11d74] disabled:opacity-45 text-white text-sm font-bold inline-flex items-center justify-center gap-2 cursor-pointer"
              >
                <Send className="w-4 h-4" />
                <span>Salvar resposta</span>
              </button>
            </div>
          </motion.form>
        </div>
      )}
    </AnimatePresence>,
    document.body
  );
};
