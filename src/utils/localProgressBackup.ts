import {
  AquariumState,
  CalendarEvent,
  CoupleGoal,
  DailyWheelState,
  DreamHouseState,
  KittenState,
  LegacyResetBackup,
  Letter,
  LoveTreeState,
  MissionsState,
  QuizQuestion,
  SeasonalState,
  TimeCapsuleItem,
} from '../types';
import { GameRecords } from '../services/cloudSync';
import { DailyProgressState, PlayerProgressionState } from './progressionSystem';

export const LOCAL_PROGRESS_SNAPSHOT_KEY = 'nm_world_progress_snapshot_v1';

export interface LocalProgressSnapshot {
  version: 1;
  updatedAtMs: number;
  pendingCloudSync: boolean;
  journeyStarted: boolean;
  coins: number;
  treeWaterCount: number;
  currentDailyIndex: number;
  lastMysteryChestAt: number;
  treeState?: LoveTreeState;
  kitten?: KittenState;
  gameRecords?: GameRecords;
  dailyWheelState?: DailyWheelState;
  dreamHouseState?: DreamHouseState;
  aquariumState?: AquariumState;
  seasonalState?: SeasonalState;
  missionsState?: MissionsState;
  playerProgression?: PlayerProgressionState;
  dailyProgress?: DailyProgressState;
  achievementsState?: Record<
    string,
    { unlocked: boolean; unlockedAt?: string; rewardClaimed?: boolean; progress: number }
  >;
  storeItemsState?: Record<
    string,
    { purchased: boolean; redeemed?: boolean; redeemedAt?: string; equipped?: boolean }
  >;
  easterEggsState?: Record<
    string,
    { discovered: boolean; discoveredAt?: string; rewardClaimed?: boolean }
  >;
  phrasesState?: Record<string, boolean>;
  lettersState?: {
    readIds: string[];
    favoriteIds: string[];
    unsealedMap: Record<string, string>;
    customLetters: Letter[];
  };
  coupleGoals?: CoupleGoal[];
  calendarEvents?: CalendarEvent[];
  timeCapsules?: TimeCapsuleItem[];
  customQuizQuestions?: QuizQuestion[];
  legacyResetBackup?: LegacyResetBackup;
  launchResetId?: string;
}

export function readLocalProgressSnapshot(): LocalProgressSnapshot | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem(LOCAL_PROGRESS_SNAPSHOT_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<LocalProgressSnapshot>;
    if (!parsed || typeof parsed !== 'object') return null;
    return {
      version: 1,
      updatedAtMs:
        typeof parsed.updatedAtMs === 'number' && Number.isFinite(parsed.updatedAtMs)
          ? parsed.updatedAtMs
          : 0,
      pendingCloudSync: Boolean(parsed.pendingCloudSync),
      journeyStarted: Boolean(parsed.journeyStarted),
      coins:
        typeof parsed.coins === 'number' && Number.isFinite(parsed.coins)
          ? Math.max(0, Math.round(parsed.coins))
          : 0,
      treeWaterCount:
        typeof parsed.treeWaterCount === 'number' && Number.isFinite(parsed.treeWaterCount)
          ? Math.max(0, Math.round(parsed.treeWaterCount))
          : 0,
      currentDailyIndex:
        typeof parsed.currentDailyIndex === 'number' && Number.isFinite(parsed.currentDailyIndex)
          ? Math.max(0, Math.round(parsed.currentDailyIndex))
          : 0,
      lastMysteryChestAt:
        typeof parsed.lastMysteryChestAt === 'number' && Number.isFinite(parsed.lastMysteryChestAt)
          ? Math.max(0, Math.round(parsed.lastMysteryChestAt))
          : 0,
      ...(parsed.treeState ? { treeState: parsed.treeState } : {}),
      ...(parsed.kitten ? { kitten: parsed.kitten } : {}),
      ...(parsed.gameRecords ? { gameRecords: parsed.gameRecords } : {}),
      ...(parsed.dailyWheelState ? { dailyWheelState: parsed.dailyWheelState } : {}),
      ...(parsed.dreamHouseState ? { dreamHouseState: parsed.dreamHouseState } : {}),
      ...(parsed.aquariumState ? { aquariumState: parsed.aquariumState } : {}),
      ...(parsed.seasonalState ? { seasonalState: parsed.seasonalState } : {}),
      ...(parsed.missionsState ? { missionsState: parsed.missionsState } : {}),
      ...(parsed.playerProgression ? { playerProgression: parsed.playerProgression } : {}),
      ...(parsed.dailyProgress ? { dailyProgress: parsed.dailyProgress } : {}),
      ...(parsed.achievementsState ? { achievementsState: parsed.achievementsState } : {}),
      ...(parsed.storeItemsState ? { storeItemsState: parsed.storeItemsState } : {}),
      ...(parsed.easterEggsState ? { easterEggsState: parsed.easterEggsState } : {}),
      ...(parsed.phrasesState ? { phrasesState: parsed.phrasesState } : {}),
      ...(parsed.lettersState ? { lettersState: parsed.lettersState } : {}),
      ...(Array.isArray(parsed.coupleGoals) ? { coupleGoals: parsed.coupleGoals } : {}),
      ...(Array.isArray(parsed.calendarEvents) ? { calendarEvents: parsed.calendarEvents } : {}),
      ...(Array.isArray(parsed.timeCapsules) ? { timeCapsules: parsed.timeCapsules } : {}),
      ...(Array.isArray(parsed.customQuizQuestions)
        ? { customQuizQuestions: parsed.customQuizQuestions }
        : {}),
      ...(parsed.legacyResetBackup ? { legacyResetBackup: parsed.legacyResetBackup } : {}),
      ...(typeof parsed.launchResetId === 'string' ? { launchResetId: parsed.launchResetId } : {}),
    };
  } catch {
    return null;
  }
}

export function writeLocalProgressSnapshot(snapshot: LocalProgressSnapshot): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(LOCAL_PROGRESS_SNAPSHOT_KEY, JSON.stringify(snapshot));
  } catch {
    // Retry with minimal critical fields (diamonds, missions, achievements, store) if storage is tight
    try {
      const compact: LocalProgressSnapshot = {
        version: 1,
        updatedAtMs: snapshot.updatedAtMs,
        pendingCloudSync: snapshot.pendingCloudSync,
        journeyStarted: snapshot.journeyStarted,
        coins: snapshot.coins,
        treeWaterCount: snapshot.treeWaterCount,
        currentDailyIndex: snapshot.currentDailyIndex,
        lastMysteryChestAt: snapshot.lastMysteryChestAt,
        ...(snapshot.missionsState ? { missionsState: snapshot.missionsState } : {}),
        ...(snapshot.playerProgression ? { playerProgression: snapshot.playerProgression } : {}),
        ...(snapshot.dailyProgress ? { dailyProgress: snapshot.dailyProgress } : {}),
        ...(snapshot.achievementsState ? { achievementsState: snapshot.achievementsState } : {}),
        ...(snapshot.storeItemsState ? { storeItemsState: snapshot.storeItemsState } : {}),
        ...(snapshot.easterEggsState ? { easterEggsState: snapshot.easterEggsState } : {}),
        ...(snapshot.seasonalState ? { seasonalState: snapshot.seasonalState } : {}),
        ...(snapshot.gameRecords ? { gameRecords: snapshot.gameRecords } : {}),
        ...(snapshot.dailyWheelState ? { dailyWheelState: snapshot.dailyWheelState } : {}),
        ...(snapshot.launchResetId ? { launchResetId: snapshot.launchResetId } : {}),
      };
      window.localStorage.setItem(LOCAL_PROGRESS_SNAPSHOT_KEY, JSON.stringify(compact));
    } catch {
      // ignore unrecoverable storage quota errors
    }
  }
}

export function markLocalProgressSynced(syncedAtMs: number): void {
  if (typeof window === 'undefined') return;
  const current = readLocalProgressSnapshot();
  if (!current) return;
  if (current.updatedAtMs <= syncedAtMs && current.pendingCloudSync) {
    writeLocalProgressSnapshot({
      ...current,
      pendingCloudSync: false,
    });
  }
}

export function clearLocalProgressSnapshot(): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.removeItem(LOCAL_PROGRESS_SNAPSHOT_KEY);
  } catch {
    // ignore storage errors
  }
}
