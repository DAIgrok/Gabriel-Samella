import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'motion/react';
import {
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  ChevronUp,
  Eye,
  EyeOff,
  Flame,
  Lock,
  Sparkles,
  Trophy,
  Unlock,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { usePlayerLevel } from '../../hooks/usePlayerLevel';
import {
  claimDailyMissionReward,
  DailyMissionDef,
  getDailyMissionsForDate,
  getLevelTitle,
  getMissionCurrentCount,
  getTodayDateKey,
  loadDailyProgress,
  loadProgressionState,
  setDailyMissionsHidden,
  subscribeProgressionUpdates,
} from '../../utils/progressionSystem';
import {
  DIFFICULTY_META,
  getNewlyUnlockedFeatures,
  LEVEL_UNLOCKS,
} from '../../utils/levelUnlocks';
import { DiamondGemIcon } from '../icons/CustomIcons';

export const ProfileProgressionPanel: React.FC = () => {
  const prefersReducedMotion = useReducedMotion();
  const {
    achievements,
    addCoins,
    showToast,
    unlockAchievement,
    setExtendedView,
    triggerHeartExplosion,
    logActivityEvent,
    isSpectator,
  } = useApp();
  const {
    level,
    currentLevelXp,
    nextLevelXp,
    progressPct,
    rankTitle,
    streakDays,
    missionsHidden,
  } = usePlayerLevel();

  const [todayKey] = useState(() => getTodayDateKey());
  const [dailyMissions] = useState<DailyMissionDef[]>(() => getDailyMissionsForDate(todayKey));
  const [dailyProgress, setDailyProgress] = useState(() => loadDailyProgress());
  const [showUnlockMap, setShowUnlockMap] = useState(false);

  const unlockedAchCount = achievements.filter((a) => a.unlocked).length;

  useEffect(() => {
    setDailyProgress(loadDailyProgress());
    return subscribeProgressionUpdates(() => {
      setDailyProgress(loadDailyProgress());
    });
  }, []);

  const claimedTodayCount = dailyMissions.filter((m) =>
    dailyProgress.claimedIds.includes(m.id)
  ).length;

  const handleToggleHidden = () => {
    setDailyMissionsHidden(!missionsHidden);
  };

  const handleClaim = (mission: DailyMissionDef) => {
    if (isSpectator) {
      showToast('Só a Samella pode resgatar esses desafios ♡', 'heart');
      return;
    }

    const prevLevel = level;
    const res = claimDailyMissionReward(mission);
    if (!res.ok) return;

    addCoins(mission.rewardCoins, `${mission.title} · +${mission.rewardXp} XP`, 'perfil');
    logActivityEvent('missao', 'Desafio diário feito', mission.title, {
      diamonds: mission.rewardCoins,
      notifyTitle: 'Missão Concluída',
    });
    triggerHeartExplosion(0.5, 0.35);

    const updated = loadProgressionState();
    if (updated.totalDailyClaimed >= 1) unlockAchievement('ach-daily-first');
    if (updated.totalDailyClaimed >= 5) unlockAchievement('ach-daily-5');
    if (updated.totalDailyClaimed >= 15) unlockAchievement('ach-daily-15');
    if (res.streakDays >= 3) unlockAchievement('ach-streak-3');
    if (res.streakDays >= 7) unlockAchievement('ach-streak-7');
    if (res.newLevel >= 3) unlockAchievement('ach-level-3');
    if (res.newLevel >= 5) unlockAchievement('ach-level-5');
    if (res.newLevel >= 10) unlockAchievement('ach-level-10');

    if (res.leveledUp) {
      logActivityEvent(
        'nivel',
        `Subiu para o Nível ${res.newLevel}`,
        getLevelTitle(res.newLevel),
        { levelReached: res.newLevel, notifyTitle: 'Novo Nível!' }
      );
      const unlockedList = getNewlyUnlockedFeatures(prevLevel, res.newLevel);
      const unlockHint =
        unlockedList.length > 0
          ? ` Desbloqueou: ${unlockedList.map((u) => u.title).join(', ')}.`
          : '';
      window.setTimeout(() => {
        showToast(
          `Você subiu para o nível ${res.newLevel}: ${getLevelTitle(res.newLevel)}.${unlockHint}`,
          'sparkles',
          undefined,
          { targetView: unlockedList[0]?.navigateView || 'perfil' }
        );
      }, 650);
    }
  };

  const unlockedFeaturesCount = LEVEL_UNLOCKS.filter((u) => u.requiredLevel <= level).length;

  return (
    <div className="space-y-4">
      {/* Game-style Level & XP Card (starts at Level 0, synced with achievements & missions) */}
      <section className="rounded-[26px] p-5 sm:p-6 nm-surface-luxury space-y-4">
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-3.5 min-w-0">
            <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-[#7c3aed] via-[#e11d74] to-[#e8c589] p-[1.5px] shadow-[0_12px_28px_-8px_rgba(225,29,116,0.45)] shrink-0">
              <div className="w-full h-full rounded-[14.5px] bg-[#0e0420] flex flex-col items-center justify-center leading-none">
                <span className="text-[9px] uppercase tracking-wider text-purple-200/75 font-semibold">
                  Nível
                </span>
                <span className="text-2xl font-bold text-white tabular-nums mt-0.5">
                  {level}
                </span>
              </div>
            </div>

            <div className="min-w-0">
              <h3 className="text-base sm:text-lg font-bold font-display text-white truncate">
                {rankTitle}
              </h3>
              <p className="text-xs text-purple-200/80 tabular-nums mt-0.5 flex flex-wrap items-center gap-x-2">
                <span>{currentLevelXp} / {nextLevelXp} XP</span>
                <span aria-hidden="true">·</span>
                <span className="inline-flex items-center gap-1 text-amber-200">
                  <Flame className="w-3.5 h-3.5 text-amber-300" />
                  <span>{streakDays} {streakDays === 1 ? 'dia seguido' : 'dias seguidos'}</span>
                </span>
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setExtendedView('conquistas')}
            className="min-h-[44px] px-3.5 rounded-2xl bg-white/8 hover:bg-white/14 border border-white/15 text-xs font-semibold text-amber-200 flex items-center gap-1.5 shrink-0 cursor-pointer nm-tactile"
          >
            <Trophy className="w-4 h-4 text-amber-300" />
            <span className="tabular-nums">{unlockedAchCount}/{achievements.length}</span>
          </button>
        </div>

        {/* XP Bar */}
        <div className="space-y-1.5">
          <div className="w-full h-2.5 rounded-full bg-purple-950/90 border border-white/10 overflow-hidden shadow-[inset_0_1px_4px_rgba(0,0,0,0.55)]">
            <motion.div
              initial={false}
              animate={{ width: `${progressPct}%` }}
              transition={prefersReducedMotion ? { duration: 0 } : { duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
              className="h-full rounded-full bg-gradient-to-r from-[#7c3aed] via-[#e11d74] to-[#fde68a]"
            />
          </div>
          <div className="flex items-center justify-between text-[11px] text-purple-200/70 tabular-nums">
            <span>Sincronizado com conquistas e missões</span>
            <span>{progressPct}% pro Nv.{level + 1}</span>
          </div>
        </div>

        {/* Level Unlock Roadmap Toggle */}
        <div className="pt-1 border-t border-white/10">
          <button
            type="button"
            onClick={() => setShowUnlockMap((p) => !p)}
            className="w-full min-h-[42px] px-3 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 flex items-center justify-between text-xs font-semibold text-purple-100 cursor-pointer"
          >
            <span>
              Desbloqueios por nível ({unlockedFeaturesCount}/{LEVEL_UNLOCKS.length})
            </span>
            {showUnlockMap ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          </button>

          <AnimatePresence initial={false}>
            {showUnlockMap && (
              <motion.div
                initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, height: 0 }}
                className="overflow-hidden"
              >
                <div className="pt-3 space-y-2">
                  {LEVEL_UNLOCKS.map((item) => {
                    const unlocked = isSpectator || level >= item.requiredLevel;
                    const diffMeta = DIFFICULTY_META[item.difficulty];
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => setExtendedView(item.navigateView)}
                        className={`w-full text-left rounded-2xl p-3 border flex items-center justify-between gap-3 cursor-pointer transition ${
                          unlocked
                            ? 'bg-purple-950/45 border-white/15 hover:border-pink-400/40'
                            : 'bg-black/35 border-white/10 opacity-85'
                        }`}
                      >
                        <div className="flex items-start gap-2.5 min-w-0">
                          <div
                            className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 border ${
                              unlocked
                                ? 'bg-emerald-500/15 border-emerald-400/35 text-emerald-300'
                                : item.difficulty === 'especial'
                                ? 'bg-amber-400/15 border-[#e8c589]/55 text-[#fde68a]'
                                : 'bg-purple-950/80 border-white/15 text-purple-300'
                            }`}
                          >
                            {unlocked ? (
                              <Unlock className="w-4 h-4" />
                            ) : (
                              <Lock className="w-4 h-4" />
                            )}
                          </div>
                          <div className="min-w-0">
                            <div className="flex items-center gap-1.5 flex-wrap">
                              <span className="text-xs font-bold text-white truncate">
                                {item.title}
                              </span>
                              <span
                                className={`px-1.5 py-0.5 rounded-full text-[9px] font-bold border ${diffMeta.badgeClass}`}
                              >
                                {item.requiredLevel > 0
                                  ? `Nv.${item.requiredLevel} · ${diffMeta.label}`
                                  : diffMeta.label}
                              </span>
                            </div>
                            <p className="text-[11px] text-purple-200/70 leading-snug mt-0.5">
                              {item.description}
                            </p>
                          </div>
                        </div>
                        <ChevronRight className="w-4 h-4 text-purple-300/60 shrink-0" />
                      </button>
                    );
                  })}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </section>

      {/* Hideable Daily Rotating Missions Panel */}
      <section className="rounded-[26px] nm-surface-luxury overflow-hidden">
        <div className="p-4 sm:p-5 flex items-center justify-between gap-3">
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-pink-300 shrink-0" />
              <h3 className="text-sm sm:text-base font-bold text-white truncate">
                Desafios de hoje
              </h3>
            </div>
            <p className="text-xs text-purple-200/70 mt-0.5 tabular-nums">
              {claimedTodayCount} de {dailyMissions.length} concluídos · Muda todo dia
            </p>
          </div>

          <button
            type="button"
            onClick={handleToggleHidden}
            aria-expanded={!missionsHidden}
            className="min-h-[44px] px-3.5 rounded-2xl bg-purple-950/70 hover:bg-purple-900/70 border border-purple-400/30 text-xs font-semibold text-purple-100 flex items-center gap-1.5 shrink-0 cursor-pointer transition-colors"
          >
            {missionsHidden ? (
              <>
                <Eye className="w-3.5 h-3.5 text-pink-300" />
                <span>Mostrar</span>
                <ChevronDown className="w-3.5 h-3.5" />
              </>
            ) : (
              <>
                <EyeOff className="w-3.5 h-3.5 text-purple-300" />
                <span>Ocultar</span>
                <ChevronUp className="w-3.5 h-3.5" />
              </>
            )}
          </button>
        </div>

        <AnimatePresence initial={false}>
          {!missionsHidden && (
            <motion.div
              key="daily-list"
              initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, height: 0 }}
              transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
              className="overflow-hidden"
            >
              <div className="px-4 pb-4 sm:px-5 sm:pb-5 space-y-2.5 border-t border-purple-500/15 pt-3.5">
                {dailyMissions.map((mission) => {
                  const current = Math.min(
                    mission.target,
                    getMissionCurrentCount(mission, dailyProgress)
                  );
                  const pct = Math.round((current / Math.max(1, mission.target)) * 100);
                  const claimed = dailyProgress.claimedIds.includes(mission.id);
                  const ready = !claimed && current >= mission.target;

                  return (
                    <div
                      key={mission.id}
                      className={`rounded-2xl p-3.5 border transition-colors ${
                        claimed
                          ? 'bg-emerald-950/20 border-emerald-400/30'
                          : ready
                          ? 'bg-pink-950/25 border-pink-400/45'
                          : 'bg-purple-950/40 border-purple-500/20'
                      }`}
                    >
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                        <div className="space-y-1 flex-1 min-w-0">
                          <div className="flex items-center justify-between gap-2">
                            <h4 className="text-sm font-semibold text-white truncate">
                              {mission.title}
                            </h4>
                            <span className="text-[11px] font-mono text-purple-200/80 tabular-nums shrink-0">
                              {current}/{mission.target}
                            </span>
                          </div>
                          <p className="text-xs text-purple-200/75 leading-relaxed">
                            {mission.description}
                          </p>
                          <div className="flex items-center gap-2 pt-1">
                            <div className="flex-1 h-1.5 rounded-full bg-purple-950/90 overflow-hidden">
                              <div
                                className={`h-full rounded-full transition-all duration-300 ${
                                  claimed
                                    ? 'bg-emerald-400'
                                    : 'bg-gradient-to-r from-[#7c3aed] to-[#f472b6]'
                                }`}
                                style={{ width: `${pct}%` }}
                              />
                            </div>
                            <span className="text-[10px] font-semibold text-amber-200 tabular-nums inline-flex items-center gap-1 shrink-0">
                              <span>+{mission.rewardCoins}</span>
                              <DiamondGemIcon className="w-3 h-3" />
                              <span aria-hidden="true">·</span>
                              <span>+{mission.rewardXp} XP</span>
                            </span>
                          </div>
                        </div>

                        <div className="shrink-0">
                          {claimed ? (
                            <span className="min-h-[44px] px-3.5 rounded-xl bg-emerald-500/15 border border-emerald-400/35 text-emerald-200 text-xs font-semibold inline-flex items-center gap-1.5">
                              <CheckCircle2 className="w-4 h-4" />
                              <span>Feito</span>
                            </span>
                          ) : ready ? (
                            <button
                              type="button"
                              onClick={() => handleClaim(mission)}
                              className="w-full sm:w-auto min-h-[44px] px-4 rounded-xl bg-gradient-to-r from-[#e11d74] to-[#7c3aed] text-white text-xs font-bold inline-flex items-center justify-center gap-1.5 shadow-md cursor-pointer hover:brightness-110 active:scale-[0.98] transition"
                            >
                              {isSpectator && <Lock className="w-3.5 h-3.5" />}
                              <span>{isSpectator ? 'Só Samella' : 'Resgatar'}</span>
                            </button>
                          ) : (
                            <button
                              type="button"
                              onClick={() => setExtendedView(mission.targetView)}
                              className="w-full sm:w-auto min-h-[44px] px-3.5 rounded-xl bg-purple-900/50 hover:bg-purple-800/60 border border-purple-400/30 text-pink-200 hover:text-white text-xs font-semibold inline-flex items-center justify-center gap-1 cursor-pointer transition-colors"
                            >
                              <span>Ir lá</span>
                              <ChevronRight className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </section>
    </div>
  );
};
