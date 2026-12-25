import { useEffect, useMemo, useState } from 'react';
import { useApp } from '../context/AppContext';
import { INTEGRATED_MISSIONS_CATALOG } from '../data/initialData';
import {
  COMPLETED_GOAL_XP,
  getAchievementXpReward,
  getMissionXpReward,
  isFeatureUnlocked,
  LevelGateId,
  PASSPORT_STAMP_XP,
} from '../utils/levelUnlocks';
import {
  computeLevelFromXp,
  ensureRetroactiveXp,
  getLevelTitle,
  loadProgressionState,
  subscribeProgressionUpdates,
} from '../utils/progressionSystem';

export function usePlayerLevel() {
  const {
    achievements,
    missionsState,
    coupleGoals,
    seasonalState,
    isSpectator,
  } = useApp();

  const [progression, setProgression] = useState(() => loadProgressionState());

  const milestoneXpFloor = useMemo(() => {
    const achXp = achievements
      .filter((a) => a.unlocked)
      .reduce((acc, a) => acc + getAchievementXpReward(a.rewardCoins), 0);

    const missionXp = missionsState.claimedIds.reduce((acc, id) => {
      const m = INTEGRATED_MISSIONS_CATALOG.find((item) => item.id === id);
      return acc + getMissionXpReward(m?.rewardCoins || 4);
    }, 0);

    const goalsXp = coupleGoals.filter((g) => g.completed).length * COMPLETED_GOAL_XP;
    const passportXp =
      Object.keys(seasonalState.passportStamps || {}).length * PASSPORT_STAMP_XP;

    return achXp + missionXp + goalsXp + passportXp;
  }, [achievements, missionsState.claimedIds, coupleGoals, seasonalState.passportStamps]);

  const unlockedAchCount = useMemo(
    () => achievements.filter((a) => a.unlocked).length,
    [achievements]
  );

  useEffect(() => {
    const synced = ensureRetroactiveXp(
      unlockedAchCount,
      missionsState.claimedIds.length,
      milestoneXpFloor
    );
    setProgression(synced);
    return subscribeProgressionUpdates(() => {
      setProgression(loadProgressionState());
    });
  }, [unlockedAchCount, missionsState.claimedIds.length, milestoneXpFloor]);

  const effectiveXp = Math.max(progression.xp, milestoneXpFloor);
  const levelInfo = useMemo(() => computeLevelFromXp(effectiveXp), [effectiveXp]);
  const rankTitle = getLevelTitle(levelInfo.level);

  const canAccess = (gateId: LevelGateId) =>
    isFeatureUnlocked(gateId, levelInfo.level, isSpectator);

  return {
    xp: effectiveXp,
    level: levelInfo.level,
    currentLevelXp: levelInfo.currentLevelXp,
    nextLevelXp: levelInfo.nextLevelXp,
    progressPct: levelInfo.progressPct,
    rankTitle,
    streakDays: progression.streakDays,
    totalDailyClaimed: progression.totalDailyClaimed,
    missionsHidden: progression.missionsHidden,
    milestoneXpFloor,
    canAccess,
  };
}
