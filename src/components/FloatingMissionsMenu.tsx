import React, { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowRight, CheckCircle2, Compass, Minus, Sparkles } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { INTEGRATED_MISSIONS_CATALOG } from '../data/initialData';
import {
  claimDailyMissionReward,
  getDailyMissionsForDate,
  getMissionCurrentCount,
  getTodayDateKey,
  loadDailyProgress,
  loadProgressionState,
  subscribeProgressionUpdates,
} from '../utils/progressionSystem';
import { DiamondGemIcon } from './icons/CustomIcons';
import { ExtendedView } from '../types';

const STORAGE_KEY = 'nm_floating_missions_open_v1';

export const FloatingMissionsMenu: React.FC = () => {
  const {
    extendedView,
    setExtendedView,
    isSpectator,
    isLoggedIn,
    addCoins,
    claimIntegratedMission,
    missionsState,
    letters,
    coupleGoals,
    photos,
    songs,
    chatMessages,
    gameRecords,
    calendarEvents,
    seasonalState,
    triggerHeartExplosion,
    logActivityEvent,
    unlockAchievement,
    showToast,
  } = useApp();

  // Starts collapsed (tiny button) by default so it never crowds mobile screens
  const [isOpen, setIsOpen] = useState<boolean>(() => {
    try {
      return window.localStorage.getItem(STORAGE_KEY) === '1';
    } catch {
      return false;
    }
  });
  const [tick, setTick] = useState(0);

  useEffect(() => {
    return subscribeProgressionUpdates(() => setTick((n) => n + 1));
  }, []);

  const toggleOpen = (next: boolean) => {
    setIsOpen(next);
    try {
      window.localStorage.setItem(STORAGE_KEY, next ? '1' : '0');
    } catch {
      // ignore storage errors
    }
  };

  const todayKey = getTodayDateKey();
  const dailyMissions = useMemo(() => getDailyMissionsForDate(todayKey), [todayKey]);
  const dailyProgress = useMemo(() => loadDailyProgress(), [tick, todayKey]);
  const prog = useMemo(() => loadProgressionState(), [tick]);

  const getIntegratedCount = (missionId: string): number => {
    switch (missionId) {
      case 'mis-two-way-letter':
      case 'mis-two-way-letter-10':
        return Math.max(missionsState.twoWayLettersSent, letters.length);
      case 'mis-wishlist-dream':
        return coupleGoals.length;
      case 'mis-goals-done-3':
        return coupleGoals.filter((g) => g.completed).length;
      case 'mis-chat-25':
      case 'mis-chat-100':
        return chatMessages.filter((m) => m.sender === 'partner').length;
      case 'mis-photos-fav-10':
        return photos.filter((p) => p.isFavorite).length;
      case 'mis-songs-5':
        return songs.length;
      case 'mis-games-15':
      case 'mis-games-50':
        return gameRecords.gamesPlayed || 0;
      case 'mis-calendar-3':
        return calendarEvents.length;
      case 'mis-daily-10':
        return prog.totalDailyClaimed || 0;
      case 'mis-streak-7':
        return prog.streakDays || 0;
      case 'mis-house-decorator':
        return missionsState.houseVisits;
      case 'mis-aquarium-keeper':
        return missionsState.aquariumFeeds;
      case 'mis-virtual-photo':
        return missionsState.virtualSnapshotsTaken;
      case 'mis-christmas-spirit':
        return seasonalState.claimedProps.includes('santa-counter-topper') ||
          seasonalState.claimedProps.includes('santa-counter-gift')
          ? 1
          : 0;
      case 'mis-halloween-secret':
        return seasonalState.claimedProps.some((p) => p.startsWith('halloween-pumpkin')) ? 1 : 0;
      case 'mis-valentines-bloom':
        return seasonalState.claimedProps.some((p) => p.startsWith('valentines-rose')) ? 1 : 0;
      default:
        return 0;
    }
  };

  const navigateIntegrated = (missionId: string) => {
    const viewMap: Record<string, ExtendedView> = {
      'mis-two-way-letter': 'cartas',
      'mis-two-way-letter-10': 'cartas',
      'mis-wishlist-dream': 'metas',
      'mis-goals-done-3': 'metas',
      'mis-chat-25': 'conversas',
      'mis-chat-100': 'conversas',
      'mis-photos-fav-10': 'fotos',
      'mis-songs-5': 'musica',
      'mis-games-15': 'jogos',
      'mis-games-50': 'jogos',
      'mis-calendar-3': 'calendario',
      'mis-daily-10': 'perfil',
      'mis-streak-7': 'perfil',
      'mis-house-decorator': 'casa',
      'mis-aquarium-keeper': 'aquario',
      'mis-virtual-photo': 'casa',
    };
    setExtendedView(viewMap[missionId] || 'missoes');
    toggleOpen(false);
  };

  const dailyReadyCount = dailyMissions.filter(
    (m) => !dailyProgress.claimedIds.includes(m.id) && getMissionCurrentCount(m, dailyProgress) >= m.target
  ).length;

  const integratedPending = useMemo(() => {
    return INTEGRATED_MISSIONS_CATALOG.filter(
      (m) => !m.seasonalOnly && !missionsState.claimedIds.includes(m.id)
    )
      .map((m) => ({
        mission: m,
        cur: Math.min(m.targetCount, getIntegratedCount(m.id)),
      }))
      .sort((a, b) => b.cur / b.mission.targetCount - a.cur / a.mission.targetCount);
  }, [missionsState, letters, coupleGoals, photos, songs, chatMessages, gameRecords, calendarEvents, seasonalState, prog]);

  const integratedReadyCount = integratedPending.filter(
    (item) => item.cur >= item.mission.targetCount
  ).length;

  const totalReady = dailyReadyCount + integratedReadyCount;

  const handleClaimDaily = (missionId: string) => {
    if (isSpectator) {
      showToast('Somente a Samella pode resgatar desafios diários.', 'sparkles');
      return;
    }
    const mission = dailyMissions.find((m) => m.id === missionId);
    if (!mission) return;
    const res = claimDailyMissionReward(mission);
    if (!res.ok) return;
    addCoins(mission.rewardCoins, `${mission.title} · +${mission.rewardXp} XP`, 'perfil');
    logActivityEvent('missao', 'Desafio diário feito', mission.title, {
      diamonds: mission.rewardCoins,
      notifyTitle: 'Missão Concluída',
    });
    const updated = loadProgressionState();
    if (updated.totalDailyClaimed >= 1) unlockAchievement('ach-daily-first');
    triggerHeartExplosion(0.25, 0.72);
    setTick((n) => n + 1);
  };

  if (!isLoggedIn || extendedView === 'missoes') {
    return null;
  }

  return (
    <div className="fixed bottom-24 left-4 md:bottom-6 md:left-6 z-40 flex flex-col items-start gap-2 pointer-events-none">
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 12, scale: 0.94 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.94 }}
            transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
            className="pointer-events-auto w-[min(300px,calc(100vw-2rem))] max-h-[62vh] flex flex-col rounded-3xl border border-purple-400/30 bg-[#0f0522]/95 shadow-[0_18px_46px_-12px_rgba(225,29,116,0.35)] backdrop-blur-md overflow-hidden"
          >
            {/* Header */}
            <div className="px-3.5 py-2.5 border-b border-purple-500/20 flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 min-w-0">
                <Compass className="w-4 h-4 text-pink-300 shrink-0" />
                <span className="text-xs font-bold text-white truncate">
                  Missões {totalReady > 0 ? `(${totalReady} prontas)` : ''}
                </span>
              </div>
              <button
                type="button"
                onClick={() => toggleOpen(false)}
                aria-label="Ocultar menu de missões"
                title="Ocultar"
                className="min-w-[36px] min-h-[36px] rounded-full bg-white/10 hover:bg-white/20 text-purple-100 flex items-center justify-center cursor-pointer"
              >
                <Minus className="w-3.5 h-3.5" />
              </button>
            </div>

            {/* Content */}
            <div className="p-3 space-y-3 overflow-y-auto">
              {/* Today's daily missions */}
              <div className="space-y-1.5">
                <span className="text-[10px] font-semibold uppercase tracking-wider text-purple-300/80 block px-0.5">
                  Hoje ({dailyProgress.claimedIds.length}/{dailyMissions.length})
                </span>
                {dailyMissions.map((m) => {
                  const cur = Math.min(m.target, getMissionCurrentCount(m, dailyProgress));
                  const pct = Math.min(100, Math.round((cur / m.target) * 100));
                  const claimed = dailyProgress.claimedIds.includes(m.id);
                  const ready = !claimed && cur >= m.target;
                  return (
                    <div
                      key={m.id}
                      className={`rounded-2xl p-2.5 border space-y-1.5 ${
                        claimed
                          ? 'bg-emerald-950/20 border-emerald-400/25 opacity-75'
                          : ready
                          ? 'bg-pink-950/35 border-pink-400/45'
                          : 'bg-black/30 border-purple-500/20'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <span className="text-[11px] font-semibold text-white leading-tight line-clamp-1">
                          {m.title}
                        </span>
                        <span className="text-[10px] font-mono text-amber-200 tabular-nums shrink-0 inline-flex items-center gap-0.5">
                          +{m.rewardCoins}
                          <DiamondGemIcon className="w-2.5 h-2.5" />
                        </span>
                      </div>
                      <div className="flex items-center gap-2">
                        <div className="flex-1 h-1.5 bg-purple-950 rounded-full overflow-hidden">
                          <div
                            className={`h-full rounded-full ${
                              claimed ? 'bg-emerald-400' : 'bg-gradient-to-r from-purple-400 to-pink-400'
                            }`}
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                        <span className="text-[10px] font-mono text-purple-200/80 tabular-nums">
                          {cur}/{m.target}
                        </span>
                        {claimed ? (
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-300 shrink-0" />
                        ) : ready ? (
                          <button
                            type="button"
                            disabled={isSpectator}
                            onClick={() => handleClaimDaily(m.id)}
                            className="px-2 py-0.5 rounded-lg bg-gradient-to-r from-amber-500 to-pink-600 text-[10px] font-bold text-white cursor-pointer disabled:opacity-50"
                          >
                            Resgatar
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={() => {
                              setExtendedView(m.targetView);
                              toggleOpen(false);
                            }}
                            className="px-2 py-0.5 rounded-lg bg-white/10 hover:bg-white/20 text-[10px] font-semibold text-pink-200 cursor-pointer"
                          >
                            Ir
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Next 3 integrated couple missions */}
              {integratedPending.length > 0 && (
                <div className="space-y-1.5">
                  <span className="text-[10px] font-semibold uppercase tracking-wider text-amber-200/80 block px-0.5 flex items-center gap-1">
                    <Sparkles className="w-3 h-3" />
                    Próximas do casal
                  </span>
                  {integratedPending.slice(0, 3).map(({ mission, cur }) => {
                    const pct = Math.min(100, Math.round((cur / mission.targetCount) * 100));
                    const ready = cur >= mission.targetCount;
                    return (
                      <div
                        key={mission.id}
                        className={`rounded-2xl p-2.5 border space-y-1.5 ${
                          ready ? 'bg-pink-950/35 border-pink-400/45' : 'bg-black/30 border-purple-500/20'
                        }`}
                      >
                        <div className="flex items-start justify-between gap-2">
                          <span className="text-[11px] font-semibold text-white leading-tight line-clamp-1">
                            {mission.title}
                          </span>
                          <span className="text-[10px] font-mono text-amber-200 tabular-nums shrink-0 inline-flex items-center gap-0.5">
                            +{mission.rewardCoins}
                            <DiamondGemIcon className="w-2.5 h-2.5" />
                          </span>
                        </div>
                        <div className="flex items-center gap-2">
                          <div className="flex-1 h-1.5 bg-purple-950 rounded-full overflow-hidden">
                            <div
                              className="h-full rounded-full bg-gradient-to-r from-amber-400 to-pink-500"
                              style={{ width: `${pct}%` }}
                            />
                          </div>
                          <span className="text-[10px] font-mono text-purple-200/80 tabular-nums">
                            {cur}/{mission.targetCount}
                          </span>
                          {ready ? (
                            <button
                              type="button"
                              disabled={isSpectator}
                              onClick={() => claimIntegratedMission(mission.id)}
                              className="px-2 py-0.5 rounded-lg bg-gradient-to-r from-amber-500 to-pink-600 text-[10px] font-bold text-white cursor-pointer disabled:opacity-50"
                            >
                              Resgatar
                            </button>
                          ) : (
                            <button
                              type="button"
                              onClick={() => navigateIntegrated(mission.id)}
                              className="px-2 py-0.5 rounded-lg bg-white/10 hover:bg-white/20 text-[10px] font-semibold text-pink-200 cursor-pointer"
                            >
                              Ir
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Footer shortcut */}
            <button
              type="button"
              onClick={() => {
                setExtendedView('missoes');
                toggleOpen(false);
              }}
              className="px-3.5 py-2.5 border-t border-purple-500/20 bg-purple-950/60 hover:bg-purple-900/60 text-xs font-semibold text-pink-200 hover:text-white flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <span>Ver todas as {INTEGRATED_MISSIONS_CATALOG.length} missões</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Tiny minimized floating button */}
      <button
        type="button"
        onClick={() => toggleOpen(!isOpen)}
        aria-label={isOpen ? 'Recolher missões' : 'Abrir missões'}
        title="Missões"
        className="pointer-events-auto relative w-10 h-10 rounded-full bg-[#170930]/92 hover:bg-[#25104a] border border-purple-400/40 text-pink-200 hover:text-white shadow-[0_8px_22px_-6px_rgba(225,29,116,0.45)] flex items-center justify-center cursor-pointer transition-transform active:scale-95"
      >
        <Compass className="w-4 h-4" />
        {!isOpen && totalReady > 0 && (
          <span className="absolute -top-1 -right-1 min-w-[16px] h-[16px] px-1 rounded-full bg-gradient-to-r from-amber-400 to-pink-500 text-[9px] font-bold text-[#14041e] flex items-center justify-center tabular-nums shadow">
            {totalReady > 9 ? '9+' : totalReady}
          </span>
        )}
      </button>
    </div>
  );
};
