import {
  Achievement,
  AquariumState,
  CoupleGoal,
  DailyWheelState,
  DreamHouseState,
  Letter,
  LoveTreeState,
  MemoryPhoto,
  MissionsState,
  SeasonalState,
  Song,
  TimeCapsuleItem,
  QuizQuestion,
  CalendarEvent,
} from '../types';
import { CloudWorldPayload, GameRecords } from '../services/cloudSync';
import {
  computeLevelFromXp,
  DailyProgressState,
  getTodayDateKey,
  PlayerProgressionState,
} from './progressionSystem';

function mergeById<T extends { id: string }>(preferred: T[] = [], fallback: T[] = []): T[] {
  const map = new Map<string, T>();
  for (const item of fallback) {
    if (item && item.id) map.set(item.id, item);
  }
  for (const item of preferred) {
    if (item && item.id) {
      const existing = map.get(item.id);
      map.set(item.id, existing ? { ...existing, ...item } : item);
    }
  }
  return Array.from(map.values());
}

function uniqueStrings(a: string[] = [], b: string[] = []): string[] {
  return Array.from(new Set([...a, ...b].filter(Boolean)));
}

export function hasMeaningfulWorldProgress(w?: CloudWorldPayload | null): boolean {
  if (!w) return false;
  if (w.journeyStarted) return true;
  if ((w.coins || 0) > 0) return true;
  if ((w.treeWaterCount || 0) > 0) return true;
  if ((w.playerProgression?.xp || 0) > 0) return true;
  if ((w.missionsState?.claimedIds?.length || 0) > 0) return true;
  if (w.missionsState?.restore99DiamondsApplied) return true;
  if (w.achievementsState && Object.values(w.achievementsState).some((a) => a.unlocked || a.progress > 0)) {
    return true;
  }
  if (w.storeItemsState && Object.values(w.storeItemsState).some((s) => s.purchased || s.redeemed)) {
    return true;
  }
  if (w.easterEggsState && Object.values(w.easterEggsState).some((e) => e.discovered)) {
    return true;
  }
  return false;
}

export function mergeAchievementsState(
  a: CloudWorldPayload['achievementsState'] = {},
  b: CloudWorldPayload['achievementsState'] = {}
): CloudWorldPayload['achievementsState'] {
  const out: CloudWorldPayload['achievementsState'] = {};
  const keys = new Set([...Object.keys(a), ...Object.keys(b)]);
  keys.forEach((id) => {
    const x = a[id];
    const y = b[id];
    if (!x && y) {
      out[id] = { ...y };
      return;
    }
    if (x && !y) {
      out[id] = { ...x };
      return;
    }
    if (!x || !y) return;
    const unlocked = Boolean(x.unlocked || y.unlocked);
    const rewardClaimed = Boolean(x.rewardClaimed || y.rewardClaimed || unlocked);
    const unlockedAt = x.unlockedAt || y.unlockedAt;
    out[id] = {
      unlocked,
      progress: Math.max(x.progress || 0, y.progress || 0),
      ...(rewardClaimed ? { rewardClaimed: true } : {}),
      ...(unlockedAt ? { unlockedAt } : {}),
    };
  });
  return out;
}

export function mergeStoreItemsState(
  a: CloudWorldPayload['storeItemsState'] = {},
  b: CloudWorldPayload['storeItemsState'] = {}
): CloudWorldPayload['storeItemsState'] {
  const out: CloudWorldPayload['storeItemsState'] = {};
  const keys = new Set([...Object.keys(a), ...Object.keys(b)]);
  keys.forEach((id) => {
    const x = a[id];
    const y = b[id];
    if (!x && y) {
      out[id] = { ...y };
      return;
    }
    if (x && !y) {
      out[id] = { ...x };
      return;
    }
    if (!x || !y) return;
    const purchased = Boolean(x.purchased || y.purchased);
    const redeemed = Boolean(x.redeemed || y.redeemed);
    const redeemedAt = x.redeemedAt || y.redeemedAt;
    const equipped = x.equipped !== undefined ? x.equipped : y.equipped;
    out[id] = {
      purchased,
      ...(x.redeemed !== undefined || y.redeemed !== undefined ? { redeemed } : {}),
      ...(redeemedAt ? { redeemedAt } : {}),
      ...(equipped !== undefined ? { equipped } : {}),
    };
  });
  return out;
}

export function mergeEasterEggsState(
  a: CloudWorldPayload['easterEggsState'] = {},
  b: CloudWorldPayload['easterEggsState'] = {}
): CloudWorldPayload['easterEggsState'] {
  const out: CloudWorldPayload['easterEggsState'] = {};
  const keys = new Set([...Object.keys(a), ...Object.keys(b)]);
  keys.forEach((id) => {
    const x = a[id];
    const y = b[id];
    if (!x && y) {
      out[id] = { ...y };
      return;
    }
    if (x && !y) {
      out[id] = { ...x };
      return;
    }
    if (!x || !y) return;
    const discovered = Boolean(x.discovered || y.discovered);
    const rewardClaimed = Boolean(x.rewardClaimed || y.rewardClaimed || discovered);
    const discoveredAt = x.discoveredAt || y.discoveredAt;
    out[id] = {
      discovered,
      rewardClaimed,
      ...(discoveredAt ? { discoveredAt } : {}),
    };
  });
  return out;
}

export function mergeMissionsState(
  a?: MissionsState,
  b?: MissionsState
): MissionsState | undefined {
  if (!a && !b) return undefined;
  if (!a) return b;
  if (!b) return a;
  return {
    ...b,
    ...a,
    claimedIds: uniqueStrings(a.claimedIds, b.claimedIds),
    virtualSnapshotsTaken: Math.max(a.virtualSnapshotsTaken || 0, b.virtualSnapshotsTaken || 0),
    houseVisits: Math.max(a.houseVisits || 0, b.houseVisits || 0),
    aquariumFeeds: Math.max(a.aquariumFeeds || 0, b.aquariumFeeds || 0),
    twoWayLettersSent: Math.max(a.twoWayLettersSent || 0, b.twoWayLettersSent || 0),
    restore99DiamondsApplied: Boolean(
      a.restore99DiamondsApplied || b.restore99DiamondsApplied
    ),
  };
}

export function mergePlayerProgression(
  a?: Partial<PlayerProgressionState> | null,
  b?: Partial<PlayerProgressionState> | null
): PlayerProgressionState | undefined {
  if (!a && !b) return undefined;
  const xp = Math.max(
    0,
    Math.round(Number(a?.xp) || 0),
    Math.round(Number(b?.xp) || 0)
  );
  const { level } = computeLevelFromXp(xp);
  const lastClaimDate =
    a?.lastClaimDate && b?.lastClaimDate
      ? a.lastClaimDate >= b.lastClaimDate
        ? a.lastClaimDate
        : b.lastClaimDate
      : a?.lastClaimDate || b?.lastClaimDate || null;
  return {
    xp,
    level,
    streakDays: Math.max(
      0,
      Math.round(Number(a?.streakDays) || 0),
      Math.round(Number(b?.streakDays) || 0)
    ),
    lastClaimDate,
    totalDailyClaimed: Math.max(
      0,
      Math.round(Number(a?.totalDailyClaimed) || 0),
      Math.round(Number(b?.totalDailyClaimed) || 0)
    ),
    missionsHidden: Boolean(a?.missionsHidden ?? b?.missionsHidden ?? false),
    retroBonusApplied: Boolean(a?.retroBonusApplied || b?.retroBonusApplied),
  };
}

export function mergeDailyProgress(
  a?: Partial<DailyProgressState> | null,
  b?: Partial<DailyProgressState> | null
): DailyProgressState | undefined {
  if (!a && !b) return undefined;
  const today = getTodayDateKey();
  const aValid = a && a.dateKey === today;
  const bValid = b && b.dateKey === today;

  if (aValid && !bValid) {
    return {
      dateKey: today,
      counts: { ...(a.counts || {}) },
      visitedTabs: uniqueStrings(a.visitedTabs || [], []),
      claimedIds: uniqueStrings(a.claimedIds || [], []),
    };
  }
  if (!aValid && bValid) {
    return {
      dateKey: today,
      counts: { ...(b.counts || {}) },
      visitedTabs: uniqueStrings(b.visitedTabs || [], []),
      claimedIds: uniqueStrings(b.claimedIds || [], []),
    };
  }
  if (!aValid && !bValid) {
    return undefined;
  }

  const mergedCounts: DailyProgressState['counts'] = { ...(b!.counts || {}) };
  Object.entries(a!.counts || {}).forEach(([key, val]) => {
    const k = key as keyof DailyProgressState['counts'];
    mergedCounts[k] = Math.max(Number(mergedCounts[k]) || 0, Number(val) || 0);
  });

  return {
    dateKey: today,
    counts: mergedCounts,
    visitedTabs: uniqueStrings(a!.visitedTabs || [], b!.visitedTabs || []),
    claimedIds: uniqueStrings(a!.claimedIds || [], b!.claimedIds || []),
  };
}

export function mergeGameRecords(a?: GameRecords, b?: GameRecords): GameRecords | undefined {
  if (!a && !b) return undefined;
  if (!a) return b;
  if (!b) return a;
  const minPositive = (x: number, y: number) => {
    if (x > 0 && y > 0) return Math.min(x, y);
    return Math.max(x, y);
  };
  return {
    bestHearts: Math.max(a.bestHearts || 0, b.bestHearts || 0),
    bestMemoryMoves: minPositive(a.bestMemoryMoves || 0, b.bestMemoryMoves || 0),
    bestQuizScore: Math.max(a.bestQuizScore || 0, b.bestQuizScore || 0),
    ticTacToeWins: Math.max(a.ticTacToeWins || 0, b.ticTacToeWins || 0),
    gamesPlayed: Math.max(a.gamesPlayed || 0, b.gamesPlayed || 0),
    highestScore: Math.max(a.highestScore || 0, b.highestScore || 0),
    dailyPlayDate:
      a.dailyPlayDate && b.dailyPlayDate
        ? a.dailyPlayDate >= b.dailyPlayDate
          ? a.dailyPlayDate
          : b.dailyPlayDate
        : a.dailyPlayDate || b.dailyPlayDate,
    dailyRewardsCount: { ...(b.dailyRewardsCount || {}), ...(a.dailyRewardsCount || {}) },
    lastRewardAt: { ...(b.lastRewardAt || {}), ...(a.lastRewardAt || {}) },
  };
}

function mergeTreeState(preferred?: LoveTreeState, fallback?: LoveTreeState): LoveTreeState | undefined {
  if (!preferred && !fallback) return undefined;
  if (!preferred) return fallback;
  if (!fallback) return preferred;
  const pickFresher =
    (preferred.level || 1) > (fallback.level || 1) ||
    ((preferred.level || 1) === (fallback.level || 1) && (preferred.xp || 0) >= (fallback.xp || 0));
  const base = pickFresher ? preferred : fallback;
  const other = pickFresher ? fallback : preferred;
  return {
    ...other,
    ...base,
    level: Math.max(preferred.level || 1, fallback.level || 1),
    xp: Math.max(preferred.xp || 0, fallback.xp || 0),
  };
}

function mergeDreamHouse(
  preferred?: DreamHouseState,
  fallback?: DreamHouseState
): DreamHouseState | undefined {
  if (!preferred && !fallback) return undefined;
  if (!preferred) return fallback;
  if (!fallback) return preferred;
  return {
    ...fallback,
    ...preferred,
    unlockedRooms: uniqueStrings(
      preferred.unlockedRooms || [],
      fallback.unlockedRooms || []
    ) as DreamHouseState['unlockedRooms'],
    unlockedFurnitureIds: uniqueStrings(
      preferred.unlockedFurnitureIds || [],
      fallback.unlockedFurnitureIds || []
    ),
    placedFurniture: {
      sala: preferred.placedFurniture?.sala ?? fallback.placedFurniture?.sala ?? [],
      quarto: preferred.placedFurniture?.quarto ?? fallback.placedFurniture?.quarto ?? [],
      cozinha: preferred.placedFurniture?.cozinha ?? fallback.placedFurniture?.cozinha ?? [],
      varanda: preferred.placedFurniture?.varanda ?? fallback.placedFurniture?.varanda ?? [],
      banheiro: preferred.placedFurniture?.banheiro ?? fallback.placedFurniture?.banheiro ?? [],
    },
    furnitureTransforms: {
      ...(fallback.furnitureTransforms || {}),
      ...(preferred.furnitureTransforms || {}),
    },
    customColors: {
      ...(fallback.customColors || {}),
      ...(preferred.customColors || {}),
    },
  };
}

function mergeAquarium(
  preferred?: AquariumState,
  fallback?: AquariumState
): AquariumState | undefined {
  if (!preferred && !fallback) return undefined;
  if (!preferred) return fallback;
  if (!fallback) return preferred;
  return {
    ...fallback,
    ...preferred,
    unlockedFishIds: uniqueStrings(
      preferred.unlockedFishIds || [],
      fallback.unlockedFishIds || []
    ),
    unlockedDecorIds: uniqueStrings(
      preferred.unlockedDecorIds || [],
      fallback.unlockedDecorIds || []
    ),
    feedCount: Math.max(preferred.feedCount || 0, fallback.feedCount || 0),
  };
}

export function mergeSeasonalState(
  preferred?: SeasonalState,
  fallback?: SeasonalState
): SeasonalState | undefined {
  if (!preferred && !fallback) return undefined;
  if (!preferred) return fallback;
  if (!fallback) return preferred;

  const pickMood = (person: 'Gabriel' | 'Samella') => {
    const a = preferred.moodCheckIn?.[person];
    const b = fallback.moodCheckIn?.[person];
    if (a && !b) return a;
    if (!a && b) return b;
    if (!a || !b) return undefined;
    return (a.updatedAt || '') >= (b.updatedAt || '') ? a : b;
  };
  const gabMood = pickMood('Gabriel');
  const samMood = pickMood('Samella');
  const moodCheckIn =
    gabMood || samMood
      ? {
          ...(gabMood ? { Gabriel: gabMood } : {}),
          ...(samMood ? { Samella: samMood } : {}),
        }
      : undefined;

  const pa = preferred.saudadePulse;
  const pb = fallback.saudadePulse;
  let saudadePulse: SeasonalState['saudadePulse'] | undefined;
  if (pa && pb) {
    const dateA = pa.todayDate || '';
    const dateB = pb.todayDate || '';
    const newestDate = dateA >= dateB ? dateA : dateB;
    const sameDay = dateA === dateB;
    const pickDaySide = (p: typeof pa) => ({
      Gabriel: p.scoresToday?.Gabriel || 0,
      Samella: p.scoresToday?.Samella || 0,
    });
    const scoresA = pickDaySide(pa);
    const scoresB = pickDaySide(pb);
    const mergedScores = sameDay
      ? {
          Gabriel: Math.max(scoresA.Gabriel, scoresB.Gabriel),
          Samella: Math.max(scoresA.Samella, scoresB.Samella),
        }
      : dateA > dateB
        ? scoresA
        : scoresB;
    const mergedWins = {
      Gabriel: Math.max(pa.saudadeWins?.Gabriel || 0, pb.saudadeWins?.Gabriel || 0),
      Samella: Math.max(pa.saudadeWins?.Samella || 0, pb.saudadeWins?.Samella || 0),
    };
    const wa = pa.lastWinner;
    const wb = pb.lastWinner;
    const mergedLastWinner =
      wa && wb
        ? (wa.date || '') === (wb.date || '')
          ? {
              ...(wa.gabrielScore + wa.samellaScore >= wb.gabrielScore + wb.samellaScore ? wa : wb),
              rewardClaimed: Boolean(wa.rewardClaimed || wb.rewardClaimed),
            }
          : (wa.date || '') > (wb.date || '')
            ? wa
            : wb
        : wa || wb;
    const oa = pa.lastOvertake;
    const ob = pb.lastOvertake;
    const mergedLastOvertake =
      oa && ob ? ((oa.at || '') >= (ob.at || '') ? oa : ob) : oa || ob;
    const sumToday = mergedScores.Gabriel + mergedScores.Samella;
    const legacyCountToday = sameDay
      ? Math.max(pa.countToday || 0, pb.countToday || 0)
      : dateA > dateB
        ? pa.countToday || 0
        : pb.countToday || 0;

    saudadePulse = {
      ...(pa.lastAt && pb.lastAt && pa.lastAt >= pb.lastAt ? pa : pb),
      todayDate: newestDate,
      scoresToday: mergedScores,
      countToday: Math.max(sumToday, legacyCountToday),
      totalCount: Math.max(pa.totalCount || 0, pb.totalCount || 0),
      saudadeWins: mergedWins,
      ...(mergedLastWinner ? { lastWinner: mergedLastWinner } : {}),
      ...(mergedLastOvertake ? { lastOvertake: mergedLastOvertake } : {}),
    };
  } else {
    saudadePulse = pa || pb;
  }

  const passportStamps =
    preferred.passportStamps || fallback.passportStamps
      ? {
          ...(fallback.passportStamps || {}),
          ...(preferred.passportStamps || {}),
        }
      : undefined;

  const ha = preferred.coupleHub;
  const hb = fallback.coupleHub;
  let coupleHub: SeasonalState['coupleHub'] | undefined;
  if (ha || hb) {
    const logMap = new Map<string, NonNullable<NonNullable<SeasonalState['coupleHub']>['activityLog']>[number]>();
    [...(hb?.activityLog || []), ...(ha?.activityLog || [])].forEach((entry) => {
      if (entry && entry.id) logMap.set(entry.id, entry);
    });
    const mergedLog = Array.from(logMap.values())
      .sort((x, y) => (y.createdAt || '').localeCompare(x.createdAt || ''))
      .slice(0, 50);

    const lastSeenActivityAt =
      ha?.lastSeenActivityAt && hb?.lastSeenActivityAt
        ? ha.lastSeenActivityAt >= hb.lastSeenActivityAt
          ? ha.lastSeenActivityAt
          : hb.lastSeenActivityAt
        : ha?.lastSeenActivityAt || hb?.lastSeenActivityAt;

    const pickNeighbor = (person: 'Gabriel' | 'Samella') => {
      const a = ha?.neighborStatus?.[person];
      const b = hb?.neighborStatus?.[person];
      if (a && !b) return a;
      if (!a && b) return b;
      if (!a || !b) return undefined;
      return (a.updatedAt || '') >= (b.updatedAt || '') ? a : b;
    };
    const gabN = pickNeighbor('Gabriel');
    const samN = pickNeighbor('Samella');
    const neighborStatus =
      gabN || samN
        ? {
            ...(gabN ? { Gabriel: gabN } : {}),
            ...(samN ? { Samella: samN } : {}),
          }
        : undefined;

    const weeklySong =
      ha?.weeklySong && hb?.weeklySong
        ? (ha.weeklySong.pickedAt || '') >= (hb.weeklySong.pickedAt || '')
          ? ha.weeklySong
          : hb.weeklySong
        : ha?.weeklySong || hb?.weeklySong;

    const betsMap = new Map<string, NonNullable<NonNullable<SeasonalState['coupleHub']>['bets']>[number]>();
    [...(hb?.bets || []), ...(ha?.bets || [])].forEach((bet) => {
      if (!bet || !bet.id) return;
      const prev = betsMap.get(bet.id);
      if (!prev) {
        betsMap.set(bet.id, bet);
      } else if (bet.winner && !prev.winner) {
        betsMap.set(bet.id, bet);
      } else if (prev.winner && !bet.winner) {
        betsMap.set(bet.id, prev);
      } else {
        betsMap.set(bet.id, bet);
      }
    });
    const mergedBets = Array.from(betsMap.values())
      .sort((x, y) => (y.createdAt || '').localeCompare(x.createdAt || ''))
      .slice(0, 30);

    const realSavings =
      ha?.realSavings && hb?.realSavings
        ? (ha.realSavings.updatedAt || '') >= (hb.realSavings.updatedAt || '')
          ? ha.realSavings
          : hb.realSavings
        : ha?.realSavings || hb?.realSavings;

    // Pérolas: deduped union preferring favorite flag, newest-first capped at 80
    const perolasMap = new Map<string, NonNullable<NonNullable<SeasonalState['coupleHub']>['perolas']>[number]>();
    [...(hb?.perolas || []), ...(ha?.perolas || [])].forEach((item) => {
      if (!item || !item.id) return;
      const prev = perolasMap.get(item.id);
      if (!prev) {
        perolasMap.set(item.id, item);
      } else {
        perolasMap.set(item.id, {
          ...prev,
          ...item,
          isFavorite: Boolean(prev.isFavorite || item.isFavorite),
          mediaUrl: item.mediaUrl || prev.mediaUrl,
        });
      }
    });
    const mergedPerolas = Array.from(perolasMap.values())
      .sort((x, y) => (y.createdAt || '').localeCompare(x.createdAt || ''))
      .slice(0, 80);

    // Daily Questions: merge per dateKey ALWAYS keeping both Gabriel and Samella answers
    const dqMap = new Map<string, NonNullable<NonNullable<SeasonalState['coupleHub']>['dailyQuestions']>[number]>();
    [...(hb?.dailyQuestions || []), ...(ha?.dailyQuestions || [])].forEach((rec) => {
      if (!rec || !rec.dateKey) return;
      const prev = dqMap.get(rec.dateKey);
      if (!prev) {
        dqMap.set(rec.dateKey, {
          ...rec,
          answers: { ...(rec.answers || {}) },
        });
      } else {
        const pickAns = (person: 'Gabriel' | 'Samella') => {
          const pa = prev.answers?.[person];
          const na = rec.answers?.[person];
          if (pa && !na) return pa;
          if (!pa && na) return na;
          if (!pa || !na) return undefined;
          return (na.answeredAt || '') >= (pa.answeredAt || '') ? na : pa;
        };
        const gAns = pickAns('Gabriel');
        const sAns = pickAns('Samella');
        dqMap.set(rec.dateKey, {
          ...prev,
          ...rec,
          isFavorite: Boolean(prev.isFavorite || rec.isFavorite),
          answers: {
            ...(gAns ? { Gabriel: gAns } : {}),
            ...(sAns ? { Samella: sAns } : {}),
          },
        });
      }
    });
    const mergedDailyQuestions = Array.from(dqMap.values())
      .sort((x, y) => (y.dateKey || '').localeCompare(x.dateKey || ''))
      .slice(0, 90);

    // Photo Challenge: prefer newer dateKey; same date prefers approved > expired > more attempts
    const pickPhotoChallenge = () => {
      const ca = ha?.photoChallenge;
      const cb = hb?.photoChallenge;
      if (ca && !cb) return ca;
      if (!ca && cb) return cb;
      if (!ca || !cb) return undefined;
      if (ca.dateKey !== cb.dateKey) {
        return ca.dateKey > cb.dateKey ? ca : cb;
      }
      const rank = (s: string) => (s === 'approved' ? 3 : s === 'expired' ? 2 : 1);
      if (rank(ca.status) !== rank(cb.status)) {
        return rank(ca.status) > rank(cb.status) ? ca : cb;
      }
      return (ca.attempts || 0) >= (cb.attempts || 0) ? ca : cb;
    };
    const mergedPhotoChallenge = pickPhotoChallenge();

    const pcHistMap = new Map<string, NonNullable<NonNullable<SeasonalState['coupleHub']>['photoChallengeHistory']>[number]>();
    [...(hb?.photoChallengeHistory || []), ...(ha?.photoChallengeHistory || [])].forEach((entry) => {
      if (!entry || !entry.id) return;
      pcHistMap.set(entry.id, entry);
    });
    const mergedPhotoChallengeHistory = Array.from(pcHistMap.values())
      .sort((x, y) => (y.completedAt || '').localeCompare(x.completedAt || ''))
      .slice(0, 30);

    coupleHub = {
      ...(mergedLog.length > 0 ? { activityLog: mergedLog } : {}),
      ...(lastSeenActivityAt ? { lastSeenActivityAt } : {}),
      ...(neighborStatus ? { neighborStatus } : {}),
      ...(weeklySong ? { weeklySong } : {}),
      ...(mergedBets.length > 0 ? { bets: mergedBets } : {}),
      ...(realSavings ? { realSavings } : {}),
      ...(mergedPerolas.length > 0 ? { perolas: mergedPerolas } : {}),
      ...(mergedDailyQuestions.length > 0 ? { dailyQuestions: mergedDailyQuestions } : {}),
      ...(mergedPhotoChallenge ? { photoChallenge: mergedPhotoChallenge } : {}),
      ...(mergedPhotoChallengeHistory.length > 0 ? { photoChallengeHistory: mergedPhotoChallengeHistory } : {}),
    };
  }

  return {
    ...fallback,
    ...preferred,
    claimedProps: uniqueStrings(preferred.claimedProps || [], fallback.claimedProps || []),
    memoriesSeen: uniqueStrings(
      (preferred.memoriesSeen || []) as string[],
      (fallback.memoriesSeen || []) as string[]
    ) as SeasonalState['memoriesSeen'],
    seenSpecialDates: uniqueStrings(
      preferred.seenSpecialDates || [],
      fallback.seenSpecialDates || []
    ),
    ...(moodCheckIn ? { moodCheckIn } : {}),
    ...(saudadePulse ? { saudadePulse } : {}),
    ...(passportStamps ? { passportStamps } : {}),
    ...(coupleHub ? { coupleHub } : {}),
  };
}

/**
 * Non-destructively merges two CloudWorldPayload records so deploying a new version,
 * syncing with GitHub, or having one cloud database lag behind the other can NEVER
 * overwrite earned diamonds, level, XP, missions, achievements, store purchases,
 * letters, goals, photos, or songs.
 */
export function mergeCloudWorlds(
  supaWorld: CloudWorldPayload | null,
  fireWorld: CloudWorldPayload | null
): CloudWorldPayload | null {
  if (!supaWorld && !fireWorld) return null;
  if (supaWorld && !fireWorld) return supaWorld;
  if (!supaWorld && fireWorld) return fireWorld;

  const a = supaWorld!;
  const b = fireWorld!;
  const aMeaningful = hasMeaningfulWorldProgress(a);
  const bMeaningful = hasMeaningfulWorldProgress(b);

  let fresher: CloudWorldPayload;
  let older: CloudWorldPayload;

  if (aMeaningful && !bMeaningful) {
    fresher = a;
    older = b;
  } else if (!aMeaningful && bMeaningful) {
    fresher = b;
    older = a;
  } else {
    const aTs = a.updatedAtMs || 0;
    const bTs = b.updatedAtMs || 0;
    if (aTs > bTs) {
      fresher = a;
      older = b;
    } else if (bTs > aTs) {
      fresher = b;
      older = a;
    } else {
      fresher = (a.coins || 0) >= (b.coins || 0) ? a : b;
      older = fresher === a ? b : a;
    }
  }

  const mergedPhrases: Record<string, boolean> = { ...(older.phrasesState || {}) };
  Object.entries(fresher.phrasesState || {}).forEach(([k, v]) => {
    if (v) mergedPhrases[k] = true;
  });

  const mergedLetters = mergeById<Letter>(
    fresher.lettersState?.customLetters || [],
    older.lettersState?.customLetters || []
  );
  const mergedDailyWheel: DailyWheelState | undefined =
    fresher.dailyWheelState && older.dailyWheelState
      ? {
          ...older.dailyWheelState,
          ...fresher.dailyWheelState,
          lastSpinAt: Math.max(
            fresher.dailyWheelState.lastSpinAt || 0,
            older.dailyWheelState.lastSpinAt || 0
          ),
        }
      : fresher.dailyWheelState || older.dailyWheelState;

  return {
    ...older,
    ...fresher,
    journeyStarted: Boolean(fresher.journeyStarted || older.journeyStarted),
    coins: typeof fresher.coins === 'number' ? fresher.coins : (older.coins ?? 0),
    treeWaterCount: Math.max(fresher.treeWaterCount || 0, older.treeWaterCount || 0),
    currentDailyIndex: Math.max(fresher.currentDailyIndex || 0, older.currentDailyIndex || 0),
    lastMysteryChestAt: Math.max(fresher.lastMysteryChestAt || 0, older.lastMysteryChestAt || 0),
    config: fresher.config || older.config,
    treeState: mergeTreeState(fresher.treeState, older.treeState) as LoveTreeState,
    kitten: fresher.kitten || older.kitten,
    lettersState: {
      readIds: uniqueStrings(fresher.lettersState?.readIds, older.lettersState?.readIds),
      favoriteIds: uniqueStrings(fresher.lettersState?.favoriteIds, older.lettersState?.favoriteIds),
      unsealedMap: {
        ...(older.lettersState?.unsealedMap || {}),
        ...(fresher.lettersState?.unsealedMap || {}),
      },
      customLetters: mergedLetters,
    },
    achievementsState: mergeAchievementsState(fresher.achievementsState, older.achievementsState),
    storeItemsState: mergeStoreItemsState(fresher.storeItemsState, older.storeItemsState),
    easterEggsState: mergeEasterEggsState(fresher.easterEggsState, older.easterEggsState),
    phrasesState: mergedPhrases,
    chatMessages:
      (fresher.chatMessages?.length || 0) >= (older.chatMessages?.length || 0)
        ? fresher.chatMessages || []
        : older.chatMessages || [],
    gameRecords: (mergeGameRecords(fresher.gameRecords, older.gameRecords) ||
      fresher.gameRecords) as GameRecords,
    customPhotos: mergeById<MemoryPhoto>(fresher.customPhotos || [], older.customPhotos || []),
    customSongs: mergeById<Song>(fresher.customSongs || [], older.customSongs || []),
    customQuizQuestions: mergeById<QuizQuestion>(
      fresher.customQuizQuestions || [],
      older.customQuizQuestions || []
    ),
    timeCapsules: mergeById<TimeCapsuleItem>(fresher.timeCapsules || [], older.timeCapsules || []),
    coupleGoals: mergeById<CoupleGoal>(fresher.coupleGoals || [], older.coupleGoals || []),
    calendarEvents: mergeById<CalendarEvent>(
      fresher.calendarEvents || [],
      older.calendarEvents || []
    ),
    dailyWheelState: mergedDailyWheel,
    dreamHouseState: mergeDreamHouse(fresher.dreamHouseState, older.dreamHouseState),
    aquariumState: mergeAquarium(fresher.aquariumState, older.aquariumState),
    seasonalState: mergeSeasonalState(fresher.seasonalState, older.seasonalState),
    missionsState: mergeMissionsState(fresher.missionsState, older.missionsState),
    playerProgression: mergePlayerProgression(fresher.playerProgression, older.playerProgression),
    dailyProgress: mergeDailyProgress(fresher.dailyProgress, older.dailyProgress),
    legacyResetBackup: fresher.legacyResetBackup || older.legacyResetBackup,
    launchResetId: fresher.launchResetId || older.launchResetId,
    updatedAtMs: Math.max(fresher.updatedAtMs || 0, older.updatedAtMs || 0),
  };
}

export function mergeAchievementsArray(
  current: Achievement[],
  incoming: CloudWorldPayload['achievementsState'] = {}
): Achievement[] {
  return current.map((a) => {
    const st = incoming[a.id];
    if (!st) return a;
    const unlocked = Boolean(a.unlocked || st.unlocked);
    const rewardClaimed = Boolean(a.rewardClaimed || st.rewardClaimed || unlocked);
    return {
      ...a,
      unlocked,
      rewardClaimed,
      unlockedAt: a.unlockedAt || st.unlockedAt,
      progress: Math.max(a.progress || 0, st.progress || 0),
    };
  });
}
