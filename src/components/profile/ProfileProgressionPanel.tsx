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
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import {
  claimDailyMissionReward,
  computeLevelFromXp,
  DailyMissionDef,
  ensureRetroactiveXp,
  getDailyMissionsForDate,
  getLevelTitle,
  getMissionCurrentCount,
  getTodayDateKey,
  loadDailyProgress,
  loadProgressionState,
  setDailyMissionsHidden,
  subscribeProgressionUpdates,
} from '../../utils/progressionSystem';
import { DiamondGemIcon } from '../icons/CustomIcons';

export const ProfileProgressionPanel: React.FC = () => {
  const prefersReducedMotion = useReducedMotion();
  const {
    achievements,
    missionsState,
    addCoins,
    showToast,
    unlockAchievement,
    setExtendedView,
    triggerHeartExplosion,
    isSpectator,
  } = useApp();

  const [todayKey] = useState(() => getTodayDateKey());
  const [dailyMissions] = useState<DailyMissionDef[]>(() => getDailyMissionsForDate(todayKey));
  const [progression, setProgression] = useState(() => loadProgressionState());
  const [dailyProgress, setDailyProgress] = useState(() => loadDailyProgress());

  const unlockedAchCount = achievements.filter((a) => a.unlocked).length;

  useEffect(() => {
    const synced = ensureRetroactiveXp(
      unlockedAchCount,
      missionsState.claimedIds.length
    );
    setProgression(synced);
    setDailyProgress(loadDailyProgress());

    return subscribeProgressionUpdates(() => {
      setProgression(loadProgressionState());
      setDailyProgress(loadDailyProgress());
    });
  }, [unlockedAchCount, missionsState.claimedIds.length]);

  const levelInfo = computeLevelFromXp(progression.xp);
  const rankTitle = getLevelTitle(levelInfo.level);
  const claimedTodayCount = dailyMissions.filter((m) =>
    dailyProgress.claimedIds.includes(m.id)
  ).length;

  const handleToggleHidden = () => {
    setDailyMissionsHidden(!progression.missionsHidden);
  };

  const handleClaim = (mission: DailyMissionDef) => {
    if (isSpectator) {
      showToast('Só a Samella pode resgatar esses desafios ♡', 'heart');
      return;
    }

    const res = claimDailyMissionReward(mission);
    if (!res.ok) return;

    addCoins(mission.rewardCoins, `${mission.title} · +${mission.rewardXp} XP`);
    triggerHeartExplosion(0.5, 0.35);

    const updated = loadProgressionState();
    // Unlock progression achievements safely
    if (updated.totalDailyClaimed >= 1) unlockAchievement('ach-daily-first');
    if (updated.totalDailyClaimed >= 5) unlockAchievement('ach-daily-5');
    if (updated.totalDailyClaimed >= 15) unlockAchievement('ach-daily-15');
    if (res.streakDays >= 3) unlockAchievement('ach-streak-3');
    if (res.streakDays >= 7) unlockAchievement('ach-streak-7');
    if (res.newLevel >= 3) unlockAchievement('ach-level-3');
    if (res.newLevel >= 5) unlockAchievement('ach-level-5');
    if (res.newLevel >= 10) unlockAchievement('ach-level-10');

    if (res.leveledUp) {
      window.setTimeout(() => {
        showToast(
          `Você subiu para o nível ${res.newLevel}: ${getLevelTitle(res.newLevel)}!`,
          'sparkles'
        );
      }, 650);
    }
  };

  return (
    <div className="space-y-4">
      {/* Game-style Level & XP Card */}
      <section className="rounded-3xl p-5 bg-gradient-to-br from-[#1d0a3b]/95 via-[#110526]/95 to-[#090218]/95 border border-purple-400/35 shadow-[0_14px_40px_rgba(0,0,0,0.55)] space-y-4">
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-3.5 min-w-0">
            <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-[#7c3aed] via-[#e11d74] to-[#e8c589] p-[2px] shadow-[0_0_24px_rgba(225,29,116,0.4)] shrink-0">
              <div className="w-full h-full rounded-[14px] bg-[#0e0420] flex flex-col items-center justify-center leading-none">
                <span className="text-[9px] uppercase tracking-wider text-purple-200/75 font-semibold">
                  Nível
                </span>
                <span className="text-2xl font-bold text-white tabular-nums mt-0.5">
                  {levelInfo.level}
                </span>
              </div>
            </div>

            <div className="min-w-0">
              <h3 className="text-base sm:text-lg font-bold text-white truncate">
                {rankTitle}
              </h3>
              <p className="text-xs text-purple-200/80 tabular-nums mt-0.5 flex flex-wrap items-center gap-x-2">
                <span>{levelInfo.currentLevelXp} / {levelInfo.nextLevelXp} XP</span>
                <span aria-hidden="true">·</span>
                <span className="inline-flex items-center gap-1 text-amber-200">
                  <Flame className="w-3.5 h-3.5 text-amber-300" />
                  <span>{progression.streakDays} {progression.streakDays === 1 ? 'dia seguido' : 'dias seguidos'}</span>
                </span>
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setExtendedView('conquistas')}
            className="min-h-[44px] px-3.5 rounded-2xl bg-white/8 hover:bg-white/14 border border-white/15 text-xs font-semibold text-amber-200 flex items-center gap-1.5 shrink-0 cursor-pointer transition-colors"
          >
            <Trophy className="w-4 h-4 text-amber-300" />
            <span className="tabular-nums">{unlockedAchCount}/{achievements.length}</span>
          </button>
        </div>

        {/* XP Bar */}
        <div className="space-y-1.5">
          <div className="w-full h-2.5 rounded-full bg-purple-950/90 border border-purple-400/20 overflow-hidden">
            <motion.div
              initial={false}
              animate={{ width: `${levelInfo.progressPct}%` }}
              transition={prefersReducedMotion ? { duration: 0 } : { duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
              className="h-full rounded-full bg-gradient-to-r from-[#7c3aed] via-[#e11d74] to-[#fde68a]"
            />
          </div>
          <div className="flex items-center justify-between text-[11px] text-purple-200/70 tabular-nums">
            <span>Progresso até o nível {levelInfo.level + 1}</span>
            <span>{levelInfo.progressPct}%</span>
          </div>
        </div>
      </section>

      {/* Hideable Daily Rotating Missions Panel */}
      <section className="rounded-3xl bg-[#120524]/88 border border-purple-500/25 shadow-lg overflow-hidden">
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
            aria-expanded={!progression.missionsHidden}
            className="min-h-[44px] px-3.5 rounded-2xl bg-purple-950/70 hover:bg-purple-900/70 border border-purple-400/30 text-xs font-semibold text-purple-100 flex items-center gap-1.5 shrink-0 cursor-pointer transition-colors"
          >
            {progression.missionsHidden ? (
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
          {!progression.missionsHidden && (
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
