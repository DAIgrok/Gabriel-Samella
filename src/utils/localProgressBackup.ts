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
export const AUTO_PROGRESS_SNAPSHOTS_KEY = 'nm_world_auto_snapshots_v1';
const MAX_AUTO_SNAPSHOTS = 10;
const MIN_AUTO_SNAPSHOT_INTERVAL_MS = 2 * 60 * 1000;

export interface LocalProgressSnapshot {
  version: 1;
  syncRevision?: number;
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
      syncRevision:
        typeof parsed.syncRevision === 'number' && Number.isFinite(parsed.syncRevision)
          ? Math.max(0, Math.round(parsed.syncRevision))
          : 0,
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

export interface AutoProgressSnapshot {
  id: string;
  savedAtMs: number;
  label: string;
  coins: number;
  xp: number;
  level: number;
  unlockedAchievements: number;
  claimedMissions: number;
  purchasedItems: number;
  photosCount: number;
  syncRevision: number;
  snapshot: LocalProgressSnapshot;
}

function isSnapshotMeaningful(snapshot: LocalProgressSnapshot): boolean {
  const xp = snapshot.playerProgression?.xp || 0;
  const achUnlocked = Object.values(snapshot.achievementsState || {}).filter((a) => a?.unlocked).length;
  const missions = snapshot.missionsState?.claimedIds?.length || 0;
  const items = Object.values(snapshot.storeItemsState || {}).filter((s) => s?.purchased).length;
  return Boolean(
    snapshot.journeyStarted ||
      snapshot.coins > 0 ||
      xp > 0 ||
      achUnlocked > 0 ||
      missions > 0 ||
      items > 0 ||
      (snapshot.treeWaterCount || 0) > 0
  );
}

function computeSnapshotDigest(s: LocalProgressSnapshot): string {
  const ach = Object.values(s.achievementsState || {}).filter((a) => a?.unlocked).length;
  const mis = s.missionsState?.claimedIds?.length || 0;
  const items = Object.values(s.storeItemsState || {}).filter((i) => i?.purchased).length;
  return `${s.coins}:${s.playerProgression?.xp || 0}:${s.playerProgression?.level || 0}:${ach}:${mis}:${items}:${s.treeWaterCount || 0}`;
}

export function listAutoProgressSnapshots(): AutoProgressSnapshot[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(AUTO_PROGRESS_SNAPSHOTS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter((item): item is AutoProgressSnapshot => Boolean(item && item.id && item.snapshot))
      .sort((a, b) => (b.savedAtMs || 0) - (a.savedAtMs || 0))
      .slice(0, MAX_AUTO_SNAPSHOTS);
  } catch {
    return [];
  }
}

export function getAutoProgressSnapshot(id: string): AutoProgressSnapshot | null {
  return listAutoProgressSnapshots().find((item) => item.id === id) || null;
}

export function recordAutoProgressSnapshot(
  snapshot: LocalProgressSnapshot,
  photosCount = 0,
  options?: { force?: boolean; label?: string }
): void {
  if (typeof window === 'undefined') return;
  if (!isSnapshotMeaningful(snapshot)) return;
  try {
    const existing = listAutoProgressSnapshots();
    const latest = existing[0];
    const now = Date.now();
    const nextDigest = computeSnapshotDigest(snapshot);

    if (
      !options?.force &&
      latest &&
      computeSnapshotDigest(latest.snapshot) === nextDigest &&
      now - latest.savedAtMs < MIN_AUTO_SNAPSHOT_INTERVAL_MS * 5
    ) {
      return;
    }
    if (!options?.force && latest && now - latest.savedAtMs < MIN_AUTO_SNAPSHOT_INTERVAL_MS) {
      return;
    }

    const entry: AutoProgressSnapshot = {
      id: `snap-${now}-${Math.random().toString(36).slice(2, 6)}`,
      savedAtMs: now,
      label: options?.label || 'Ponto automático',
      coins: snapshot.coins || 0,
      xp: snapshot.playerProgression?.xp || 0,
      level: snapshot.playerProgression?.level || 0,
      unlockedAchievements: Object.values(snapshot.achievementsState || {}).filter((a) => a?.unlocked).length,
      claimedMissions: snapshot.missionsState?.claimedIds?.length || 0,
      purchasedItems: Object.values(snapshot.storeItemsState || {}).filter((s) => s?.purchased).length,
      photosCount: Math.max(0, Math.round(photosCount)),
      syncRevision: snapshot.syncRevision || 0,
      snapshot: { ...snapshot, pendingCloudSync: false },
    };

    const nextList = [entry, ...existing].slice(0, MAX_AUTO_SNAPSHOTS);
    window.localStorage.setItem(AUTO_PROGRESS_SNAPSHOTS_KEY, JSON.stringify(nextList));
  } catch {
    // If storage is tight, trim older snapshots and keep only the latest 3
    try {
      const existing = listAutoProgressSnapshots().slice(0, 2);
      const now = Date.now();
      const entry: AutoProgressSnapshot = {
        id: `snap-${now}`,
        savedAtMs: now,
        label: options?.label || 'Ponto automático',
        coins: snapshot.coins || 0,
        xp: snapshot.playerProgression?.xp || 0,
        level: snapshot.playerProgression?.level || 0,
        unlockedAchievements: Object.values(snapshot.achievementsState || {}).filter((a) => a?.unlocked).length,
        claimedMissions: snapshot.missionsState?.claimedIds?.length || 0,
        purchasedItems: Object.values(snapshot.storeItemsState || {}).filter((s) => s?.purchased).length,
        photosCount: Math.max(0, Math.round(photosCount)),
        syncRevision: snapshot.syncRevision || 0,
        snapshot: {
          version: 1,
          syncRevision: snapshot.syncRevision || 0,
          updatedAtMs: snapshot.updatedAtMs,
          pendingCloudSync: false,
          journeyStarted: snapshot.journeyStarted,
          coins: snapshot.coins,
          treeWaterCount: snapshot.treeWaterCount,
          currentDailyIndex: snapshot.currentDailyIndex,
          lastMysteryChestAt: snapshot.lastMysteryChestAt,
          ...(snapshot.playerProgression ? { playerProgression: snapshot.playerProgression } : {}),
          ...(snapshot.missionsState ? { missionsState: snapshot.missionsState } : {}),
          ...(snapshot.achievementsState ? { achievementsState: snapshot.achievementsState } : {}),
          ...(snapshot.storeItemsState ? { storeItemsState: snapshot.storeItemsState } : {}),
          ...(snapshot.easterEggsState ? { easterEggsState: snapshot.easterEggsState } : {}),
          ...(snapshot.seasonalState ? { seasonalState: snapshot.seasonalState } : {}),
        },
      };
      window.localStorage.setItem(AUTO_PROGRESS_SNAPSHOTS_KEY, JSON.stringify([entry, ...existing]));
    } catch {
      // ignore unrecoverable storage quota errors
    }
  }
}

export interface ExportedWorldBackup {
  app: 'nosso-mundo';
  formatVersion: 1;
  exportedAt: string;
  snapshot: LocalProgressSnapshot;
  photosMeta?: Array<{
    id: string;
    index: number;
    title: string;
    subtitle: string;
    date: string;
    url?: string;
    isFavorite?: boolean;
    inHomeLoop?: boolean;
    caption?: string;
  }>;
  songsMeta?: Array<{
    id: string;
    title: string;
    artist: string;
    youtubeId?: string;
    audioUrl?: string;
    isFavorite?: boolean;
  }>;
}

export function buildExportBackupJson(
  snapshot: LocalProgressSnapshot,
  photosMeta?: ExportedWorldBackup['photosMeta'],
  songsMeta?: ExportedWorldBackup['songsMeta']
): string {
  const payload: ExportedWorldBackup = {
    app: 'nosso-mundo',
    formatVersion: 1,
    exportedAt: new Date().toISOString(),
    snapshot: { ...snapshot, pendingCloudSync: false },
    ...(Array.isArray(photosMeta) && photosMeta.length > 0 ? { photosMeta } : {}),
    ...(Array.isArray(songsMeta) && songsMeta.length > 0 ? { songsMeta } : {}),
  };
  return JSON.stringify(payload, null, 2);
}

export function parseImportBackupJson(raw: string): ExportedWorldBackup | null {
  try {
    const parsed = JSON.parse(raw) as Partial<ExportedWorldBackup>;
    if (!parsed || typeof parsed !== 'object') return null;
    if (parsed.app !== 'nosso-mundo' || !parsed.snapshot || typeof parsed.snapshot !== 'object') {
      return null;
    }
    const snap = parsed.snapshot as Partial<LocalProgressSnapshot>;
    const normalized: LocalProgressSnapshot = {
      version: 1,
      syncRevision:
        typeof snap.syncRevision === 'number' && Number.isFinite(snap.syncRevision)
          ? Math.max(0, Math.round(snap.syncRevision))
          : 0,
      updatedAtMs:
        typeof snap.updatedAtMs === 'number' && Number.isFinite(snap.updatedAtMs)
          ? snap.updatedAtMs
          : Date.now(),
      pendingCloudSync: true,
      journeyStarted: Boolean(snap.journeyStarted),
      coins:
        typeof snap.coins === 'number' && Number.isFinite(snap.coins)
          ? Math.max(0, Math.min(500000, Math.round(snap.coins)))
          : 0,
      treeWaterCount:
        typeof snap.treeWaterCount === 'number' && Number.isFinite(snap.treeWaterCount)
          ? Math.max(0, Math.min(500000, Math.round(snap.treeWaterCount)))
          : 0,
      currentDailyIndex:
        typeof snap.currentDailyIndex === 'number' && Number.isFinite(snap.currentDailyIndex)
          ? Math.max(0, Math.round(snap.currentDailyIndex))
          : 0,
      lastMysteryChestAt:
        typeof snap.lastMysteryChestAt === 'number' && Number.isFinite(snap.lastMysteryChestAt)
          ? Math.max(0, Math.round(snap.lastMysteryChestAt))
          : 0,
      ...(snap.treeState ? { treeState: snap.treeState } : {}),
      ...(snap.kitten ? { kitten: snap.kitten } : {}),
      ...(snap.gameRecords ? { gameRecords: snap.gameRecords } : {}),
      ...(snap.dailyWheelState ? { dailyWheelState: snap.dailyWheelState } : {}),
      ...(snap.dreamHouseState ? { dreamHouseState: snap.dreamHouseState } : {}),
      ...(snap.aquariumState ? { aquariumState: snap.aquariumState } : {}),
      ...(snap.seasonalState ? { seasonalState: snap.seasonalState } : {}),
      ...(snap.missionsState ? { missionsState: snap.missionsState } : {}),
      ...(snap.playerProgression ? { playerProgression: snap.playerProgression } : {}),
      ...(snap.dailyProgress ? { dailyProgress: snap.dailyProgress } : {}),
      ...(snap.achievementsState ? { achievementsState: snap.achievementsState } : {}),
      ...(snap.storeItemsState ? { storeItemsState: snap.storeItemsState } : {}),
      ...(snap.easterEggsState ? { easterEggsState: snap.easterEggsState } : {}),
      ...(snap.phrasesState ? { phrasesState: snap.phrasesState } : {}),
      ...(snap.lettersState ? { lettersState: snap.lettersState } : {}),
      ...(Array.isArray(snap.coupleGoals) ? { coupleGoals: snap.coupleGoals } : {}),
      ...(Array.isArray(snap.calendarEvents) ? { calendarEvents: snap.calendarEvents } : {}),
      ...(Array.isArray(snap.timeCapsules) ? { timeCapsules: snap.timeCapsules } : {}),
      ...(Array.isArray(snap.customQuizQuestions)
        ? { customQuizQuestions: snap.customQuizQuestions }
        : {}),
      ...(snap.legacyResetBackup ? { legacyResetBackup: snap.legacyResetBackup } : {}),
    };
    return {
      app: 'nosso-mundo',
      formatVersion: 1,
      exportedAt: typeof parsed.exportedAt === 'string' ? parsed.exportedAt : new Date().toISOString(),
      snapshot: normalized,
      ...(Array.isArray(parsed.photosMeta) ? { photosMeta: parsed.photosMeta } : {}),
      ...(Array.isArray(parsed.songsMeta) ? { songsMeta: parsed.songsMeta } : {}),
    };
  } catch {
    return null;
  }
}
