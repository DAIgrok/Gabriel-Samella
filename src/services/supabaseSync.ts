import {
  supabase,
  isSupabaseConfigured,
  SUPABASE_URL,
  SUPABASE_ANON_KEY,
} from './supabaseClient';
import { COUPLE_WORLD_ID, CloudWorldPayload, SaveCloudInput } from './cloudSync';
import { isSafeToOverwriteRemote } from '../utils/nonDestructiveMerge';
import { ChatMessage, CoupleConfig, MemoryPhoto, Song } from '../types';

export const SUPABASE_WORLD_TABLE = 'couple_worlds';
export const SUPABASE_MESSAGES_TABLE = 'couple_messages';
export const SUPABASE_PHOTOS_TABLE = 'couple_photos';
export const SUPABASE_SONGS_TABLE = 'couple_songs';

const DELETED_PHOTO_IDS_STORAGE_KEY = 'nm_deleted_photo_ids_v1';
const MAX_DELETED_PHOTO_IDS = 80;

export function readDeletedPhotoIds(): string[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(DELETED_PHOTO_IDS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((id): id is string => typeof id === 'string').slice(0, MAX_DELETED_PHOTO_IDS) : [];
  } catch {
    return [];
  }
}

function writeDeletedPhotoIds(ids: string[]): string[] {
  const unique = Array.from(new Set(ids.filter(Boolean))).slice(0, MAX_DELETED_PHOTO_IDS);
  if (typeof window !== 'undefined') {
    try {
      window.localStorage.setItem(DELETED_PHOTO_IDS_STORAGE_KEY, JSON.stringify(unique));
    } catch {
      // ignore storage quota errors
    }
  }
  return unique;
}

export function recordDeletedPhotoId(photoId: string): string[] {
  if (!photoId) return readDeletedPhotoIds();
  return writeDeletedPhotoIds([photoId, ...readDeletedPhotoIds()]);
}

export function clearDeletedPhotoId(photoId: string): string[] {
  if (!photoId) return readDeletedPhotoIds();
  return writeDeletedPhotoIds(readDeletedPhotoIds().filter((id) => id !== photoId));
}

export function mergeRemoteDeletedPhotoIds(remoteIds?: unknown): Set<string> {
  const local = readDeletedPhotoIds();
  const incoming = Array.isArray(remoteIds)
    ? remoteIds.filter((id): id is string => typeof id === 'string' && id.length > 0)
    : [];
  const merged = writeDeletedPhotoIds([...incoming, ...local]);
  return new Set(merged);
}

interface CoupleWorldRow {
  world_id: string;
  journey_started: boolean;
  coins: number;
  tree_level: number;
  tree_xp: number;
  tree_water_count: number;
  last_mystery_chest_at?: number;
  tree_state: Record<string, unknown>;
  pet_state: Record<string, unknown>;
  aquarium_state: Record<string, unknown>;
  dream_house_state: Record<string, unknown>;
  purchased_store_ids: string[];
  store_items_state: Record<
    string,
    { purchased: boolean; redeemed?: boolean; redeemedAt?: string; equipped?: boolean }
  >;
  full_state: Partial<CloudWorldPayload>;
  updated_at: string;
}

export interface CoupleMessageRow {
  id: string;
  world_id: string;
  sender_role: 'eu' | 'ela';
  sender_name: string;
  text: string;
  msg_type?: 'text' | 'audio' | 'image';
  media_url?: string | null;
  audio_duration?: string | null;
  has_heart: boolean;
  time_label: string;
  read_at?: string | null;
  created_at: string;
}

interface CouplePhotoRow {
  id: string;
  world_id: string;
  photo_index: number;
  title: string;
  subtitle: string;
  date_label: string;
  url: string;
  local_path?: string | null;
  aspect?: string | null;
  is_favorite?: boolean;
  in_home_loop?: boolean;
  caption?: string | null;
  added_by?: string | null;
  created_at?: string;
}

interface CoupleSongRow {
  id: string;
  world_id: string;
  title: string;
  artist: string;
  duration: number;
  duration_formatted: string;
  cover_url: string;
  audio_url?: string | null;
  source_type?: string | null;
  youtube_id?: string | null;
  lyrics?: string[] | null;
  is_favorite?: boolean;
  added_by?: string | null;
  created_at?: string;
}

let lastKnownRemoteCustomPhotos: MemoryPhoto[] = [];
let lastKnownRemoteSupabaseWorld: CloudWorldPayload | null = null;
let knownRemoteSupabaseRevision = 0;
let knownRemoteSupabaseUpdatedAtMs = 0;
let lastSupabaseWriteAt = 0;
let lastSupabaseWriteError: string | null = null;

export function getSupabaseSyncStatus(): {
  configured: boolean;
  lastWriteAt: number;
  lastError: string | null;
  knownRevision: number;
  knownUpdatedAtMs: number;
  photosTableReady: boolean | null;
  mediaBucketReady: boolean | null;
} {
  return {
    configured: Boolean(supabase && isSupabaseConfigured),
    lastWriteAt: lastSupabaseWriteAt,
    lastError: lastSupabaseWriteError,
    knownRevision: knownRemoteSupabaseRevision,
    knownUpdatedAtMs: knownRemoteSupabaseUpdatedAtMs,
    photosTableReady: couplePhotosTableAvailable,
    mediaBucketReady: coupleMediaBucketAvailable,
  };
}

export function noteRemoteSupabaseMeta(revision?: number, updatedAtMs?: number): void {
  if (typeof revision === 'number' && Number.isFinite(revision)) {
    knownRemoteSupabaseRevision = Math.max(knownRemoteSupabaseRevision, Math.round(revision));
  }
  if (typeof updatedAtMs === 'number' && Number.isFinite(updatedAtMs)) {
    knownRemoteSupabaseUpdatedAtMs = Math.max(knownRemoteSupabaseUpdatedAtMs, Math.round(updatedAtMs));
  }
}

function rowToCloudPayload(row: CoupleWorldRow): CloudWorldPayload {
  const full = (row.full_state || {}) as Partial<CloudWorldPayload>;
  if (Array.isArray(full.customPhotos) && full.customPhotos.length > 0) {
    lastKnownRemoteCustomPhotos = full.customPhotos.filter((p) => Boolean(p && p.id && p.url));
  }
  const parsedTs =
    typeof full.updatedAtMs === 'number' && Number.isFinite(full.updatedAtMs)
      ? full.updatedAtMs
      : row.updated_at
      ? Date.parse(row.updated_at) || 0
      : 0;
  const parsedRev =
    typeof full.syncRevision === 'number' && Number.isFinite(full.syncRevision)
      ? Math.max(0, Math.round(full.syncRevision))
      : 0;
  noteRemoteSupabaseMeta(parsedRev, parsedTs);

  const mergedStoreState: CloudWorldPayload['storeItemsState'] = {
    ...(full.storeItemsState || {}),
    ...(row.store_items_state || {}),
  };

  if (Array.isArray(row.purchased_store_ids)) {
    row.purchased_store_ids.forEach((id) => {
      if (!mergedStoreState[id]) {
        mergedStoreState[id] = { purchased: true };
      } else {
        mergedStoreState[id] = { ...mergedStoreState[id], purchased: true };
      }
    });
  }

  const mapped: CloudWorldPayload = {
    worldId: row.world_id || COUPLE_WORLD_ID,
    journeyStarted: Boolean(row.journey_started),
    coins: typeof row.coins === 'number' ? row.coins : (full.coins ?? 0),
    treeWaterCount:
      typeof row.tree_water_count === 'number'
        ? row.tree_water_count
        : (full.treeWaterCount ?? 0),
    lastMysteryChestAt:
      typeof row.last_mystery_chest_at === 'number' && row.last_mystery_chest_at > 0
        ? row.last_mystery_chest_at
        : (full.lastMysteryChestAt ?? 0),
    currentDailyIndex: full.currentDailyIndex ?? 0,
    config: full.config!,
    treeState: (row.tree_state && Object.keys(row.tree_state).length > 0
      ? row.tree_state
      : full.treeState) as CloudWorldPayload['treeState'],
    kitten: (row.pet_state && Object.keys(row.pet_state).length > 0
      ? row.pet_state
      : full.kitten) as CloudWorldPayload['kitten'],
    lettersState: full.lettersState || {
      readIds: [],
      favoriteIds: [],
      unsealedMap: {},
      customLetters: [],
    },
    achievementsState: full.achievementsState || {},
    storeItemsState: mergedStoreState,
    easterEggsState: full.easterEggsState || {},
    phrasesState: full.phrasesState || {},
    chatMessages: full.chatMessages || [],
    gameRecords: full.gameRecords || {
      bestHearts: 0,
      bestMemoryMoves: 0,
      bestQuizScore: 0,
      ticTacToeWins: 0,
    },
    customPhotos: (() => {
      const deletedSet = mergeRemoteDeletedPhotoIds(
        (full as { deletedPhotoIds?: unknown }).deletedPhotoIds
      );
      return (full.customPhotos || []).filter((p) => p && !deletedSet.has(p.id));
    })(),
    customSongs: full.customSongs || [],
    customQuizQuestions: full.customQuizQuestions,
    timeCapsules: full.timeCapsules,
    coupleGoals: full.coupleGoals,
    calendarEvents: full.calendarEvents,
    dailyWheelState: full.dailyWheelState,
    dreamHouseState: (row.dream_house_state && Object.keys(row.dream_house_state).length > 0
      ? row.dream_house_state
      : full.dreamHouseState) as CloudWorldPayload['dreamHouseState'],
    aquariumState: (row.aquarium_state && Object.keys(row.aquarium_state).length > 0
      ? row.aquarium_state
      : full.aquariumState) as CloudWorldPayload['aquariumState'],
    seasonalState: full.seasonalState,
    missionsState: full.missionsState,
    playerProgression: full.playerProgression,
    dailyProgress: full.dailyProgress,
    legacyResetBackup: full.legacyResetBackup,
    launchResetId: full.launchResetId,
    syncRevision: parsedRev,
    updatedAtMs: parsedTs,
  };
  return cacheRemoteSupabaseWorld(mapped);
}

function cacheRemoteSupabaseWorld(world: CloudWorldPayload): CloudWorldPayload {
  lastKnownRemoteSupabaseWorld = world;
  noteRemoteSupabaseMeta(world.syncRevision, world.updatedAtMs);
  return world;
}

function buildCompactFullState(input: SaveCloudInput): Partial<CloudWorldPayload> {
  const lettersState = {
    readIds: input.letters.filter((l) => l.read).map((l) => l.id),
    favoriteIds: input.letters.filter((l) => l.isFavorite).map((l) => l.id),
    unsealedMap: input.letters.reduce<Record<string, string>>((acc, l) => {
      if (l.unsealedAt) acc[l.id] = l.unsealedAt;
      return acc;
    }, {}),
    customLetters: input.letters.slice(0, 120),
  };

  const achievementsState: CloudWorldPayload['achievementsState'] = {};
  input.achievements.forEach((a) => {
    if (a.unlocked || a.rewardClaimed || a.progress > 0) {
      achievementsState[a.id] = {
        unlocked: a.unlocked,
        progress: a.progress,
        ...(a.unlockedAt ? { unlockedAt: a.unlockedAt } : {}),
        ...(a.unlocked || a.rewardClaimed ? { rewardClaimed: true } : {}),
      };
    }
  });

  const easterEggsState: CloudWorldPayload['easterEggsState'] = {};
  input.easterEggs.forEach((e) => {
    if (e.discovered || e.rewardClaimed) {
      easterEggsState[e.id] = {
        discovered: true,
        rewardClaimed: true,
        ...(e.discoveredAt ? { discoveredAt: e.discoveredAt } : {}),
      };
    }
  });

  const phrasesState: Record<string, boolean> = {};
  input.phrases.forEach((p) => {
    if (p.isFavorite) phrasesState[p.id] = true;
  });

  const deletedPhotoIds = readDeletedPhotoIds();
  const deletedSet = new Set(deletedPhotoIds);

  const builtCustomPhotos = input.photos
    .filter(
      (p) =>
        !input.initialPhotoIds.has(p.id) &&
        !deletedSet.has(p.id) &&
        !p.url.startsWith('idb://') &&
        (!p.url.startsWith('data:') || p.url.length < 220000)
    )
    .slice(0, 120);

  // Never accidentally wipe real photos already stored in Supabase if a client saves before photos hydrate
  const customPhotos =
    builtCustomPhotos.length > 0
      ? builtCustomPhotos
      : lastKnownRemoteCustomPhotos.filter((p) => p && !deletedSet.has(p.id)).slice(0, 120);

  const customSongs = input.songs
    .filter(
      (s) =>
        !input.initialSongIds.has(s.id) &&
        !s.audioUrl?.startsWith('idb://') &&
        (!s.audioUrl?.startsWith('data:') || s.audioUrl.length < 120000)
    )
    .slice(0, 60);

  return {
    worldId: COUPLE_WORLD_ID,
    journeyStarted: Boolean(input.journeyStarted),
    coins: input.coins,
    treeWaterCount: input.treeWaterCount,
    lastMysteryChestAt: input.lastMysteryChestAt ?? 0,
    currentDailyIndex: input.currentDailyIndex,
    config: input.config,
    lettersState,
    achievementsState,
    easterEggsState,
    phrasesState,
    gameRecords: input.gameRecords,
    customPhotos,
    customSongs,
    customQuizQuestions: input.customQuizQuestions.slice(0, 80),
    timeCapsules: input.timeCapsules.slice(0, 30),
    coupleGoals: input.coupleGoals.slice(0, 90),
    calendarEvents: input.calendarEvents.slice(0, 140),
    dailyWheelState: input.dailyWheelState,
    seasonalState: input.seasonalState,
    missionsState: input.missionsState,
    ...(input.playerProgression ? { playerProgression: input.playerProgression } : {}),
    ...(input.dailyProgress ? { dailyProgress: input.dailyProgress } : {}),
    ...(deletedPhotoIds.length > 0 ? { deletedPhotoIds } : {}),
    syncRevision: Math.max(0, Math.round(input.syncRevision ?? 0)),
    updatedAtMs: input.updatedAtMs ?? Date.now(),
    ...(input.legacyResetBackup ? { legacyResetBackup: input.legacyResetBackup } : {}),
    ...(input.launchResetId ? { launchResetId: input.launchResetId } : {}),
  } as Partial<CloudWorldPayload>;
}

let lastSavedWorldSignature = '';

export function buildWorldSignature(input: SaveCloudInput): string {
  return JSON.stringify({
    journeyStarted: input.journeyStarted,
    coins: input.coins,
    treeWaterCount: input.treeWaterCount,
    lastMysteryChestAt: input.lastMysteryChestAt ?? 0,
    currentDailyIndex: input.currentDailyIndex,
    config: input.config,
    treeState: input.treeState,
    kitten: input.kitten,
    aquariumState: input.aquariumState,
    dreamHouseState: input.dreamHouseState,
    store: input.storeItems.map((s) => `${s.id}:${s.purchased ? 1 : 0}:${s.redeemed ? 1 : 0}:${s.equipped ? 1 : 0}`),
    achievements: input.achievements.filter((a) => a.unlocked || a.progress > 0).map((a) => `${a.id}:${a.progress}:${a.unlocked ? 1 : 0}`),
    easterEggs: input.easterEggs.filter((e) => e.discovered).map((e) => e.id),
    letters: input.letters.map((l) => `${l.id}:${l.read ? 1 : 0}:${l.isFavorite ? 1 : 0}`),
    goals: input.coupleGoals.map((g) => `${g.id}:${g.completed ? 1 : 0}:${g.title}`),
    calendar: input.calendarEvents.map((c) => `${c.id}:${c.date}:${c.title}`),
    wheel: input.dailyWheelState.lastSpinAt,
    seasonal: input.seasonalState,
    missions: input.missionsState,
    playerProgression: input.playerProgression,
    dailyProgress: input.dailyProgress,
    photosSig: input.photos.map(
      (p) =>
        `${p.id}:${p.isFavorite ? 1 : 0}:${p.inHomeLoop ? 1 : 0}:${p.title || ''}:${
          p.url.startsWith('http') ? p.url : p.url.length
        }`
    ),
    deletedPhotosCount: readDeletedPhotoIds().length,
    songsCount: input.songs.length,
    quizCount: input.customQuizQuestions.length,
    capsulesCount: input.timeCapsules.length,
    gameRecords: input.gameRecords,
  });
}

export async function loadSupabaseWorld(): Promise<CloudWorldPayload | null> {
  if (!supabase || !isSupabaseConfigured) return null;

  const { data, error } = await supabase
    .from(SUPABASE_WORLD_TABLE)
    .select('*')
    .eq('world_id', COUPLE_WORLD_ID)
    .maybeSingle();

  if (error) {
    console.warn('Supabase loadSupabaseWorld aviso:', error.message);
    return null;
  }

  if (!data) return null;
  return rowToCloudPayload(data as CoupleWorldRow);
}

export async function saveSupabaseWorld(input: SaveCloudInput, force = false): Promise<boolean> {
  if (!supabase || !isSupabaseConfigured) return false;

  const sig = buildWorldSignature(input);
  if (!force && sig === lastSavedWorldSignature) {
    return true;
  }

  const outgoingRev = Math.max(0, Math.round(input.syncRevision ?? 0));
  const outgoingTs = Math.max(0, Math.round(input.updatedAtMs ?? Date.now()));
  const guardRemote: CloudWorldPayload | null = lastKnownRemoteSupabaseWorld
    ? {
        ...lastKnownRemoteSupabaseWorld,
        syncRevision: Math.max(lastKnownRemoteSupabaseWorld.syncRevision || 0, knownRemoteSupabaseRevision),
        updatedAtMs: Math.max(lastKnownRemoteSupabaseWorld.updatedAtMs || 0, knownRemoteSupabaseUpdatedAtMs),
      }
    : knownRemoteSupabaseRevision > 0 || knownRemoteSupabaseUpdatedAtMs > 0
    ? ({
        syncRevision: knownRemoteSupabaseRevision,
        updatedAtMs: knownRemoteSupabaseUpdatedAtMs,
      } as CloudWorldPayload)
    : null;
  const safety = isSafeToOverwriteRemote(
    {
      journeyStarted: Boolean(input.journeyStarted),
      syncRevision: outgoingRev,
      updatedAtMs: outgoingTs,
      treeWaterCount: Math.max(0, Math.round(input.treeWaterCount || 0)),
      xp: input.playerProgression?.xp,
      level: input.playerProgression?.level,
    },
    guardRemote
  );
  if (!safety.safe) {
    lastSupabaseWriteError = `Sobrescrita antiga bloqueada (${safety.reason || 'estado_regredido'})`;
    console.warn('[SupabaseSync] Bloqueado overwrite antigo:', lastSupabaseWriteError);
    return false;
  }

  const storeItemsState: CoupleWorldRow['store_items_state'] = {
    ...(input.legacyStoreItemsState || {}),
  };
  const purchasedStoreIds: string[] = [];
  Object.entries(storeItemsState).forEach(([id, st]) => {
    if (st?.purchased) purchasedStoreIds.push(id);
  });
  input.storeItems.forEach((item) => {
    if (item.purchased && !purchasedStoreIds.includes(item.id)) purchasedStoreIds.push(item.id);
    if (item.purchased || item.redeemed || item.equipped) {
      storeItemsState[item.id] = {
        purchased: item.purchased,
        ...(item.redeemed !== undefined ? { redeemed: item.redeemed } : {}),
        ...(item.redeemedAt ? { redeemedAt: item.redeemedAt } : {}),
        ...(item.equipped !== undefined ? { equipped: item.equipped } : {}),
      };
    }
  });

  const safeRev = Math.max(outgoingRev, knownRemoteSupabaseRevision);
  const safeTs = Math.max(outgoingTs, knownRemoteSupabaseUpdatedAtMs);
  const payload = {
    world_id: COUPLE_WORLD_ID,
    journey_started: Boolean(input.journeyStarted),
    coins: Math.max(0, Math.min(500000, Math.round(Number.isFinite(input.coins) ? input.coins : 0))),
    tree_level: Math.max(1, Math.min(10, input.treeState.level || 1)),
    tree_xp: Math.max(0, Math.round(input.treeState.xp || 0)),
    tree_water_count: Math.max(0, Math.round(input.treeWaterCount || 0)),
    tree_state: input.treeState,
    pet_state: input.kitten,
    aquarium_state: input.aquariumState,
    dream_house_state: input.dreamHouseState,
    purchased_store_ids: purchasedStoreIds,
    store_items_state: storeItemsState,
    full_state: buildCompactFullState({ ...input, syncRevision: safeRev, updatedAtMs: safeTs }),
    updated_at: new Date().toISOString(),
  };

  const { error } = await supabase
    .from(SUPABASE_WORLD_TABLE)
    .upsert(payload, { onConflict: 'world_id' });

  if (error) {
    lastSupabaseWriteError = `${error.code || ''} ${error.message}`.trim();
    console.error('Supabase saveSupabaseWorld erro:', error.code || '', error.message);
    return false;
  }

  lastSavedWorldSignature = sig;
  lastSupabaseWriteAt = Date.now();
  lastSupabaseWriteError = null;
  cacheRemoteSupabaseWorld({
    ...(lastKnownRemoteSupabaseWorld || ({} as CloudWorldPayload)),
    journeyStarted: Boolean(input.journeyStarted),
    treeWaterCount: Math.max(0, Math.round(input.treeWaterCount || 0)),
    ...(input.playerProgression ? { playerProgression: input.playerProgression } : {}),
    syncRevision: safeRev,
    updatedAtMs: safeTs,
  });
  return true;
}

export function clearLastSavedWorldSignature(): void {
  lastSavedWorldSignature = '';
}

export function saveSupabaseWorldKeepalive(input: SaveCloudInput): void {
  if (!isSupabaseConfigured || !SUPABASE_URL || !SUPABASE_ANON_KEY || typeof fetch === 'undefined') {
    return;
  }
  try {
    const storeItemsState: CoupleWorldRow['store_items_state'] = {
      ...(input.legacyStoreItemsState || {}),
    };
    const purchasedStoreIds: string[] = [];
    Object.entries(storeItemsState).forEach(([id, st]) => {
      if (st?.purchased) purchasedStoreIds.push(id);
    });
    input.storeItems.forEach((item) => {
      if (item.purchased && !purchasedStoreIds.includes(item.id)) purchasedStoreIds.push(item.id);
      if (item.purchased || item.redeemed || item.equipped) {
        storeItemsState[item.id] = {
          purchased: item.purchased,
          ...(item.redeemed !== undefined ? { redeemed: item.redeemed } : {}),
          ...(item.redeemedAt ? { redeemedAt: item.redeemedAt } : {}),
          ...(item.equipped !== undefined ? { equipped: item.equipped } : {}),
        };
      }
    });

    const lightFields = {
      journey_started: Boolean(input.journeyStarted),
      coins: Math.max(0, Math.min(500000, Math.round(Number.isFinite(input.coins) ? input.coins : 0))),
      tree_level: Math.max(1, Math.min(10, input.treeState.level || 1)),
      tree_xp: Math.max(0, Math.round(input.treeState.xp || 0)),
      tree_water_count: Math.max(0, Math.round(input.treeWaterCount || 0)),
      tree_state: input.treeState,
      pet_state: input.kitten,
      aquarium_state: input.aquariumState,
      dream_house_state: input.dreamHouseState,
      purchased_store_ids: purchasedStoreIds,
      store_items_state: storeItemsState,
      updated_at: new Date().toISOString(),
    };

    const fullBody = JSON.stringify({
      world_id: COUPLE_WORLD_ID,
      ...lightFields,
      full_state: buildCompactFullState(input),
    });

    // Browser keepalive fetch payload cap is ~64KB.
    // When full_state holds large inline photos (>60KB), PATCH only lightweight progress columns
    // so coins, tree, pet, store purchases, aquarium & dream house save immediately WITHOUT touching photos!
    if (fullBody.length <= 60_000) {
      fetch(`${SUPABASE_URL}/rest/v1/${SUPABASE_WORLD_TABLE}?on_conflict=world_id`, {
        method: 'POST',
        keepalive: true,
        headers: {
          apikey: SUPABASE_ANON_KEY,
          Authorization: `Bearer ${SUPABASE_ANON_KEY}`,
          'Content-Type': 'application/json',
          Prefer: 'resolution=merge-duplicates,return=minimal',
        },
        body: fullBody,
      }).catch(() => {});
      return;
    }

    const lightBody = JSON.stringify(lightFields);
    if (lightBody.length <= 60_000) {
      fetch(`${SUPABASE_URL}/rest/v1/${SUPABASE_WORLD_TABLE}?world_id=eq.${COUPLE_WORLD_ID}`, {
        method: 'PATCH',
        keepalive: true,
        headers: {
          apikey: SUPABASE_ANON_KEY,
          Authorization: `Bearer ${SUPABASE_ANON_KEY}`,
          'Content-Type': 'application/json',
          Prefer: 'return=minimal',
        },
        body: lightBody,
      }).catch(() => {});
    }
  } catch {
    // ignore keepalive serialization errors
  }
}

export function subscribeSupabaseWorld(
  onRemoteUpdate: (payload: CloudWorldPayload) => void,
  onStatus?: (status: string) => void
): () => void {
  if (!supabase || !isSupabaseConfigured) return () => {};

  const channel = supabase
    .channel(`world-sync-${COUPLE_WORLD_ID}`)
    .on(
      'postgres_changes',
      {
        event: '*',
        schema: 'public',
        table: SUPABASE_WORLD_TABLE,
        filter: `world_id=eq.${COUPLE_WORLD_ID}`,
      },
      (payload) => {
        const nextRow = payload.new as CoupleWorldRow | undefined;
        if (!nextRow) return;
        const mapped = rowToCloudPayload(nextRow);
        onRemoteUpdate(mapped);
      }
    )
    .subscribe((status) => {
      onStatus?.(status);
    });

  return () => {
    supabase?.removeChannel(channel);
  };
}

export async function clearSupabaseWorld(
  preservedCustomGlbModels?: CoupleConfig['customGlbModels'],
  options?: { launchResetId?: string; preservedConfig?: CoupleConfig }
): Promise<void> {
  if (!supabase || !isSupabaseConfigured) return;

  let configToKeep: Partial<CoupleConfig> | undefined = options?.preservedConfig;
  let customGlbToKeep = preservedCustomGlbModels;
  let photosToKeep: MemoryPhoto[] = lastKnownRemoteCustomPhotos;
  let songsToKeep: Song[] = [];
  if (!configToKeep || !customGlbToKeep || !photosToKeep.length) {
    try {
      const { data } = await supabase
        .from(SUPABASE_WORLD_TABLE)
        .select('full_state')
        .eq('world_id', COUPLE_WORLD_ID)
        .maybeSingle();
      const existingFull = (data as { full_state?: Partial<CloudWorldPayload> } | null)?.full_state;
      if (!configToKeep && existingFull?.config) {
        configToKeep = existingFull.config;
      }
      if (!customGlbToKeep && existingFull?.config?.customGlbModels) {
        customGlbToKeep = existingFull.config.customGlbModels;
      }
      if (Array.isArray(existingFull?.customPhotos) && existingFull.customPhotos.length > 0) {
        photosToKeep = existingFull.customPhotos;
      }
      if (Array.isArray(existingFull?.customSongs) && existingFull.customSongs.length > 0) {
        songsToKeep = existingFull.customSongs;
      }
    } catch {
      // ignore read failure
    }
  }

  const nextConfig =
    configToKeep || customGlbToKeep
      ? {
          ...(configToKeep || {}),
          ...(customGlbToKeep ? { customGlbModels: customGlbToKeep } : {}),
        }
      : undefined;

  await supabase
    .from(SUPABASE_WORLD_TABLE)
    .upsert(
      {
        world_id: COUPLE_WORLD_ID,
        journey_started: false,
        coins: 0,
        tree_level: 1,
        tree_xp: 0,
        tree_water_count: 0,
        tree_state: {},
        pet_state: {},
        aquarium_state: {},
        dream_house_state: {},
        purchased_store_ids: [],
        store_items_state: {},
        full_state: {
          ...(nextConfig ? { config: nextConfig } : {}),
          ...(photosToKeep.length > 0 ? { customPhotos: photosToKeep } : {}),
          ...(songsToKeep.length > 0 ? { customSongs: songsToKeep } : {}),
          ...(options?.launchResetId ? { launchResetId: options.launchResetId } : {}),
          updatedAtMs: Date.now(),
        },
        updated_at: new Date().toISOString(),
      },
      { onConflict: 'world_id' }
    );
}

// --- CHAT DO CASAL (WHATSAPP REALTIME + PRESENCE + ÁUDIO + FOTO + VISUALIZAÇÃO ÚNICA + VISTO) ---
export const VIEW_ONCE_PREFIX = '__VIEW_ONCE__';
export const VIEW_ONCE_OPENED_MARKER = '__VIEW_ONCE_OPENED__';
export const DELETED_FOR_ALL_MARKER = '__MSG_DELETED_FOR_ALL__';

export function rowToChatMessage(row: CoupleMessageRow): ChatMessage {
  const msgType = row.msg_type || 'text';
  const rawText = row.text || '';
  const isDeletedForAll = rawText === DELETED_FOR_ALL_MARKER;

  if (isDeletedForAll) {
    return {
      id: row.id,
      sender: row.sender_role === 'ela' ? 'partner' : 'me',
      senderName: row.sender_name,
      text: 'Mensagem apagada',
      msgType: 'text',
      time: row.time_label,
      createdAt: row.created_at,
      readAt: row.read_at || null,
      status: row.read_at ? 'read' : 'delivered',
      hasHeart: false,
      deletedForAll: true,
    };
  }

  const cleanLegacyText =
    msgType === 'image' && rawText === VIEW_ONCE_OPENED_MARKER
      ? 'Fotografia'
      : msgType === 'image' && rawText.startsWith(`${VIEW_ONCE_PREFIX}|`)
      ? rawText.slice(VIEW_ONCE_PREFIX.length + 1)
      : msgType === 'image' && rawText === VIEW_ONCE_PREFIX
      ? 'Fotografia'
      : rawText;

  return {
    id: row.id,
    sender: row.sender_role === 'ela' ? 'partner' : 'me',
    senderName: row.sender_name,
    text: cleanLegacyText,
    msgType,
    mediaUrl: row.media_url || undefined,
    attachmentImg: msgType === 'image' ? row.media_url || undefined : undefined,
    isAudio: msgType === 'audio',
    audioDuration: row.audio_duration || undefined,
    time: row.time_label,
    createdAt: row.created_at,
    readAt: row.read_at || null,
    status: row.read_at ? 'read' : 'delivered',
    hasHeart: row.has_heart,
  };
}

export async function loadSupabaseMessages(): Promise<ChatMessage[]> {
  if (!supabase || !isSupabaseConfigured) return [];

  const { data, error } = await supabase
    .from(SUPABASE_MESSAGES_TABLE)
    .select('*')
    .eq('world_id', COUPLE_WORLD_ID)
    .order('created_at', { ascending: true })
    .limit(250);

  if (error) {
    console.warn('Supabase loadSupabaseMessages aviso:', error.message);
    return [];
  }

  return ((data || []) as CoupleMessageRow[]).map(rowToChatMessage);
}

export async function sendSupabaseMessage(params: {
  id: string;
  senderRole: 'eu' | 'ela';
  senderName: string;
  text: string;
  msgType?: 'text' | 'audio' | 'image';
  mediaUrl?: string;
  audioDuration?: string;
  timeLabel: string;
}): Promise<ChatMessage | null> {
  if (!supabase || !isSupabaseConfigured) return null;

  const row = {
    id: params.id,
    world_id: COUPLE_WORLD_ID,
    sender_role: params.senderRole,
    sender_name: params.senderName,
    text: params.text,
    msg_type: params.msgType || 'text',
    media_url: params.mediaUrl || null,
    audio_duration: params.audioDuration || null,
    has_heart: true,
    time_label: params.timeLabel,
    read_at: null,
    created_at: new Date().toISOString(),
  };

  const { data, error } = await supabase
    .from(SUPABASE_MESSAGES_TABLE)
    .insert(row)
    .select()
    .single();

  if (error) {
    console.warn('Supabase sendSupabaseMessage erro:', error.message);
    return null;
  }

  return rowToChatMessage(data as CoupleMessageRow);
}

export async function consumeSupabaseViewOnceMessage(msgId: string): Promise<void> {
  if (!supabase || !isSupabaseConfigured || !msgId) return;

  const { error } = await supabase
    .from(SUPABASE_MESSAGES_TABLE)
    .update({
      media_url: null,
      text: VIEW_ONCE_OPENED_MARKER,
      read_at: new Date().toISOString(),
    })
    .eq('world_id', COUPLE_WORLD_ID)
    .eq('id', msgId);

  if (error) {
    console.warn('Supabase consumeSupabaseViewOnceMessage aviso:', error.message);
  }
}

export async function deleteSupabaseMessageForEveryone(msgId: string): Promise<boolean> {
  if (!supabase || !isSupabaseConfigured || !msgId) return false;

  const { error } = await supabase
    .from(SUPABASE_MESSAGES_TABLE)
    .update({
      media_url: null,
      audio_duration: null,
      text: DELETED_FOR_ALL_MARKER,
      has_heart: false,
    })
    .eq('world_id', COUPLE_WORLD_ID)
    .eq('id', msgId);

  if (error) {
    console.warn('Supabase deleteSupabaseMessageForEveryone aviso:', error.message);
    return false;
  }
  return true;
}

export async function markSupabaseMessagesRead(incomingSenderRole: 'eu' | 'ela'): Promise<void> {
  if (!supabase || !isSupabaseConfigured) return;

  const { error } = await supabase
    .from(SUPABASE_MESSAGES_TABLE)
    .update({ read_at: new Date().toISOString() })
    .eq('world_id', COUPLE_WORLD_ID)
    .eq('sender_role', incomingSenderRole)
    .is('read_at', null);

  if (error) {
    console.warn('Supabase markSupabaseMessagesRead aviso:', error.message);
  }
}

export function subscribeSupabaseMessages(
  onInsertMessage: (msg: ChatMessage) => void,
  onUpdateMessage?: (msg: ChatMessage) => void,
  onDeleteMessage?: (msgId: string) => void
): () => void {
  if (!supabase || !isSupabaseConfigured) return () => {};

  const channel = supabase
    .channel(`chat-realtime-${COUPLE_WORLD_ID}`)
    .on(
      'postgres_changes',
      {
        event: 'INSERT',
        schema: 'public',
        table: SUPABASE_MESSAGES_TABLE,
        filter: `world_id=eq.${COUPLE_WORLD_ID}`,
      },
      (payload) => {
        const row = payload.new as CoupleMessageRow | undefined;
        if (!row || !row.id) return;
        onInsertMessage(rowToChatMessage(row));
      }
    )
    .on(
      'postgres_changes',
      {
        event: 'UPDATE',
        schema: 'public',
        table: SUPABASE_MESSAGES_TABLE,
        filter: `world_id=eq.${COUPLE_WORLD_ID}`,
      },
      (payload) => {
        const row = payload.new as CoupleMessageRow | undefined;
        if (!row || !row.id) return;
        onUpdateMessage?.(rowToChatMessage(row));
      }
    )
    .on(
      'postgres_changes',
      {
        event: 'DELETE',
        schema: 'public',
        table: SUPABASE_MESSAGES_TABLE,
        filter: `world_id=eq.${COUPLE_WORLD_ID}`,
      },
      (payload) => {
        const oldRow = payload.old as { id?: string } | undefined;
        if (oldRow?.id) {
          onDeleteMessage?.(oldRow.id);
        }
      }
    )
    .subscribe();

  return () => {
    supabase?.removeChannel(channel);
  };
}

export interface OnlinePeerPresence {
  role: 'Gabriel' | 'Samella';
  onlineAt: string;
}

export interface CallSignalPayload {
  type: 'offer' | 'answer' | 'ice' | 'hangup' | 'reject';
  callId: string;
  callMode: 'audio' | 'video';
  from: 'Gabriel' | 'Samella';
  to: 'Gabriel' | 'Samella';
  sdp?: RTCSessionDescriptionInit;
  candidate?: RTCIceCandidateInit;
}

export interface CoupleCallSignal {
  type: 'offer' | 'answer' | 'ice' | 'hangup' | 'reject';
  callKind?: 'audio' | 'video';
  from?: 'Gabriel' | 'Samella';
  sdp?: RTCSessionDescriptionInit;
  candidate?: RTCIceCandidateInit;
}

export function subscribeCoupleCalls(
  myRole: 'Gabriel' | 'Samella',
  onSignal: (signal: CoupleCallSignal) => void
): {
  ready: Promise<void>;
  send: (signal: CoupleCallSignal) => Promise<void>;
  close: () => void;
} {
  if (!supabase || !isSupabaseConfigured) {
    return {
      ready: Promise.resolve(),
      send: async () => {},
      close: () => {},
    };
  }

  const channel = supabase.channel(`couple-calls-${COUPLE_WORLD_ID}`, {
    config: { broadcast: { self: false } },
  });

  channel.on('broadcast', { event: 'call-signal' }, ({ payload }) => {
    const signal = payload as CoupleCallSignal | undefined;
    if (!signal || signal.from === myRole) return;
    onSignal(signal);
  });

  const ready = new Promise<void>((resolve, reject) => {
    channel.subscribe((status) => {
      if (status === 'SUBSCRIBED') resolve();
      else if (status === 'CHANNEL_ERROR' || status === 'TIMED_OUT') {
        reject(new Error(`Call channel error: ${status}`));
      }
    });
  });

  return {
    ready,
    send: async (signal: CoupleCallSignal) => {
      await channel.send({
        type: 'broadcast',
        event: 'call-signal',
        payload: { ...signal, from: myRole },
      });
    },
    close: () => {
      supabase?.removeChannel(channel);
    },
  };
}

export interface LovePulsePayload {
  id: string;
  from: 'Gabriel' | 'Samella';
  to: 'Gabriel' | 'Samella';
  actionId: 'saudade' | 'abraco' | 'beijo' | 'cola';
  text: string;
  title?: string;
  sentAt: string;
}

export function subscribeChatPresence(
  myRole: 'Gabriel' | 'Samella',
  onPeersChange: (peers: Record<'Gabriel' | 'Samella', boolean>) => void,
  onTypingChange?: (typing: Record<'Gabriel' | 'Samella', boolean>) => void,
  onLastSeenChange?: (lastSeen: Record<'Gabriel' | 'Samella', string | null>) => void,
  onCallSignal?: (signal: CallSignalPayload) => void,
  onLovePulse?: (pulse: LovePulsePayload) => void
): {
  unsubscribe: () => void;
  sendTyping: (isTyping: boolean) => void;
  sendCallSignal: (signal: CallSignalPayload) => void;
  sendLovePulse: (pulse: LovePulsePayload) => void;
} {
  if (!supabase || !isSupabaseConfigured) {
    return {
      unsubscribe: () => {},
      sendTyping: () => {},
      sendCallSignal: () => {},
      sendLovePulse: () => {},
    };
  }

  const presenceChannel = supabase.channel(`presence-${COUPLE_WORLD_ID}`, {
    config: {
      presence: {
        key: `${myRole}-${Math.random().toString(36).slice(2, 6)}`,
      },
    },
  });

  const lastOnlineRef: Record<'Gabriel' | 'Samella', boolean> = {
    Gabriel: false,
    Samella: false,
  };
  const lastSeenMap: Record<'Gabriel' | 'Samella', string | null> = {
    Gabriel: null,
    Samella: null,
  };

  const syncPeers = () => {
    const state = presenceChannel.presenceState<OnlinePeerPresence>();
    let gabrielOnline = false;
    let samellaOnline = false;
    Object.values(state).forEach((entries) => {
      entries.forEach((entry) => {
        if (entry.role === 'Gabriel') gabrielOnline = true;
        if (entry.role === 'Samella') samellaOnline = true;
      });
    });

    const nowIso = new Date().toISOString();
    if (lastOnlineRef.Gabriel && !gabrielOnline) lastSeenMap.Gabriel = nowIso;
    if (lastOnlineRef.Samella && !samellaOnline) lastSeenMap.Samella = nowIso;
    lastOnlineRef.Gabriel = gabrielOnline;
    lastOnlineRef.Samella = samellaOnline;

    onPeersChange({ Gabriel: gabrielOnline, Samella: samellaOnline });
    onLastSeenChange?.({ ...lastSeenMap });
  };

  const typingState: Record<'Gabriel' | 'Samella', boolean> = {
    Gabriel: false,
    Samella: false,
  };
  const typingTimers: Partial<Record<'Gabriel' | 'Samella', number>> = {};

  presenceChannel
    .on('presence', { event: 'sync' }, syncPeers)
    .on('presence', { event: 'join' }, syncPeers)
    .on('presence', { event: 'leave' }, (payload) => {
      const leftPresences =
        (payload as unknown as { leftPresences?: OnlinePeerPresence[] }).leftPresences || [];
      leftPresences.forEach((entry) => {
        if (entry.role === 'Gabriel' || entry.role === 'Samella') {
          lastSeenMap[entry.role] = new Date().toISOString();
        }
      });
      syncPeers();
    })
    .on('broadcast', { event: 'typing' }, (msg) => {
      const payload = msg.payload as { role?: 'Gabriel' | 'Samella'; isTyping?: boolean } | undefined;
      if (!payload?.role || payload.role === myRole) return;
      const peer = payload.role;
      typingState[peer] = Boolean(payload.isTyping);
      onTypingChange?.({ ...typingState });
      if (typingTimers[peer]) window.clearTimeout(typingTimers[peer]);
      if (payload.isTyping) {
        typingTimers[peer] = window.setTimeout(() => {
          typingState[peer] = false;
          onTypingChange?.({ ...typingState });
        }, 3200);
      }
    })
    .on('broadcast', { event: 'webrtc-signal' }, (msg) => {
      const signal = msg.payload as CallSignalPayload | undefined;
      if (!signal || signal.to !== myRole) return;
      onCallSignal?.(signal);
    })
    .on('broadcast', { event: 'love-pulse' }, (msg) => {
      const pulse = msg.payload as LovePulsePayload | undefined;
      if (!pulse || pulse.from === myRole) return;
      onLovePulse?.(pulse);
    })
    .subscribe(async (status) => {
      if (status === 'SUBSCRIBED') {
        await presenceChannel.track({
          role: myRole,
          onlineAt: new Date().toISOString(),
        });
      }
    });

  return {
    unsubscribe: () => {
      Object.values(typingTimers).forEach((t) => t && window.clearTimeout(t));
      supabase?.removeChannel(presenceChannel);
    },
    sendTyping: (isTyping: boolean) => {
      presenceChannel
        .send({
          type: 'broadcast',
          event: 'typing',
          payload: { role: myRole, isTyping },
        })
        .catch(() => {});
    },
    sendCallSignal: (signal: CallSignalPayload) => {
      presenceChannel
        .send({
          type: 'broadcast',
          event: 'webrtc-signal',
          payload: signal,
        })
        .catch(() => {});
    },
    sendLovePulse: (pulse: LovePulsePayload) => {
      presenceChannel
        .send({
          type: 'broadcast',
          event: 'love-pulse',
          payload: pulse,
        })
        .catch(() => {});
    },
  };
}

// --- FOTOS COMPARTILHADAS NO SUPABASE ---
function rowToMemoryPhoto(row: CouplePhotoRow): MemoryPhoto {
  return {
    id: row.id,
    index: row.photo_index,
    title: row.title,
    subtitle: row.subtitle || '',
    date: row.date_label || '',
    url: row.url,
    localPath: row.local_path || undefined,
    sourceType: row.url.startsWith('data:') ? 'upload' : 'url',
    aspect: (row.aspect as MemoryPhoto['aspect']) || 'portrait',
    isFavorite: Boolean(row.is_favorite),
    inHomeLoop: Boolean(row.in_home_loop),
    caption: row.caption || undefined,
  };
}

const SUPABASE_PHOTO_STORAGE_PREFIX = 'storage:couple_media:';
let couplePhotosTableAvailable: boolean | null = null;
let coupleMediaBucketAvailable: boolean | null = null;

function dataUrlToBlob(dataUrl: string): { blob: Blob; ext: string; contentType: string } | null {
  try {
    const match = dataUrl.match(/^data:([^;]+);base64,(.+)$/);
    if (!match) return null;
    const contentType = match[1].toLowerCase();
    const base64 = match[2];
    const byteChars = atob(base64);
    const bytes = new Uint8Array(byteChars.length);
    for (let i = 0; i < byteChars.length; i++) {
      bytes[i] = byteChars.charCodeAt(i);
    }
    const ext = contentType.includes('png')
      ? 'png'
      : contentType.includes('webp')
      ? 'webp'
      : contentType.includes('gif')
      ? 'gif'
      : 'jpg';
    return { blob: new Blob([bytes], { type: contentType }), ext, contentType };
  } catch {
    return null;
  }
}

export async function checkSupabasePhotosReady(): Promise<{
  tableReady: boolean;
  bucketReady: boolean;
}> {
  if (!supabase || !isSupabaseConfigured) {
    return { tableReady: false, bucketReady: false };
  }
  try {
    const { error } = await supabase
      .from(SUPABASE_PHOTOS_TABLE)
      .select('id')
      .eq('world_id', COUPLE_WORLD_ID)
      .limit(1);
    couplePhotosTableAvailable = !error;
  } catch {
    couplePhotosTableAvailable = false;
  }

  try {
    const { error } = await supabase.storage.from(SUPABASE_MEDIA_BUCKET).list('photos', { limit: 1 });
    coupleMediaBucketAvailable = !error;
  } catch {
    coupleMediaBucketAvailable = false;
  }

  return {
    tableReady: Boolean(couplePhotosTableAvailable),
    bucketReady: Boolean(coupleMediaBucketAvailable),
  };
}

export async function uploadSupabasePhotoDataUrl(
  photoId: string,
  dataUrl: string
): Promise<{ publicUrl: string | null; storagePath: string | null; error?: string }> {
  if (!supabase || !isSupabaseConfigured) {
    return { publicUrl: null, storagePath: null, error: 'Supabase não configurado.' };
  }
  if (coupleMediaBucketAvailable === false) {
    return { publicUrl: null, storagePath: null, error: 'Bucket couple_media ainda não criado.' };
  }
  const parsed = dataUrlToBlob(dataUrl);
  if (!parsed) {
    return { publicUrl: null, storagePath: null, error: 'Formato de imagem inválido.' };
  }
  const safeKey = photoId.replace(/[^a-zA-Z0-9_-]/g, '-').slice(0, 64);
  const storagePath = `photos/${safeKey}.${parsed.ext}`;

  const uploaded = await uploadSupabaseMediaFile(
    'photos',
    safeKey,
    parsed.blob,
    parsed.ext,
    parsed.contentType
  );

  if (!uploaded.publicUrl) {
    if (uploaded.error && /bucket.*not found|404/i.test(uploaded.error)) {
      coupleMediaBucketAvailable = false;
    }
    return { publicUrl: null, storagePath: null, error: uploaded.error };
  }

  coupleMediaBucketAvailable = true;
  return {
    publicUrl: uploaded.publicUrl,
    storagePath: `${SUPABASE_PHOTO_STORAGE_PREFIX}${storagePath}`,
  };
}

export async function ensurePhotoSyncedToSupabase(
  photo: MemoryPhoto,
  addedBy = 'Casal'
): Promise<{ ok: boolean; syncedPhoto: MemoryPhoto; uploadedToStorage: boolean }> {
  if (!supabase || !isSupabaseConfigured || !photo.url || photo.url.startsWith('idb://')) {
    return { ok: false, syncedPhoto: photo, uploadedToStorage: false };
  }

  let candidate: MemoryPhoto = photo;
  let uploadedToStorage = false;

  if (photo.url.startsWith('data:image/')) {
    const upload = await uploadSupabasePhotoDataUrl(photo.id, photo.url);
    if (upload.publicUrl) {
      candidate = {
        ...photo,
        url: upload.publicUrl,
        localPath: upload.storagePath || photo.localPath,
        sourceType: photo.sourceType || 'upload',
      };
      uploadedToStorage = true;
    }
  }

  const ok = await upsertSupabasePhoto(candidate, addedBy);
  return { ok, syncedPhoto: candidate, uploadedToStorage };
}

export async function loadSupabasePhotos(): Promise<MemoryPhoto[]> {
  if (!supabase || !isSupabaseConfigured) return [];
  const { data, error } = await supabase
    .from(SUPABASE_PHOTOS_TABLE)
    .select('*')
    .eq('world_id', COUPLE_WORLD_ID)
    .order('photo_index', { ascending: true })
    .limit(250);

  if (error) {
    couplePhotosTableAvailable = false;
    console.warn('Supabase loadSupabasePhotos aviso:', error.message);
    return [];
  }
  couplePhotosTableAvailable = true;
  return ((data || []) as CouplePhotoRow[]).map(rowToMemoryPhoto);
}

export async function upsertSupabasePhoto(photo: MemoryPhoto, addedBy = 'Casal'): Promise<boolean> {
  if (!supabase || !isSupabaseConfigured || !photo.url || photo.url.startsWith('idb://')) {
    return false;
  }
  if (couplePhotosTableAvailable === false) {
    return false;
  }

  const row = {
    id: photo.id,
    world_id: COUPLE_WORLD_ID,
    photo_index: photo.index,
    title: photo.title || '',
    subtitle: photo.subtitle || '',
    date_label: photo.date || '',
    url: photo.url,
    local_path: photo.localPath || null,
    aspect: photo.aspect || 'portrait',
    is_favorite: Boolean(photo.isFavorite),
    in_home_loop: Boolean(photo.inHomeLoop),
    caption: photo.caption || null,
    added_by: addedBy,
  };

  const { error } = await supabase
    .from(SUPABASE_PHOTOS_TABLE)
    .upsert(row, { onConflict: 'id' });

  if (error) {
    if (/not find the table|does not exist|404/i.test(error.message)) {
      couplePhotosTableAvailable = false;
    }
    console.warn('Supabase upsertSupabasePhoto aviso:', error.message);
    return false;
  }
  couplePhotosTableAvailable = true;
  return true;
}

export async function deleteSupabasePhoto(
  photoId: string,
  localPath?: string
): Promise<boolean> {
  if (!supabase || !isSupabaseConfigured) return false;

  if (localPath?.startsWith(SUPABASE_PHOTO_STORAGE_PREFIX)) {
    const storagePath = localPath.slice(SUPABASE_PHOTO_STORAGE_PREFIX.length);
    if (storagePath) {
      await supabase.storage
        .from(SUPABASE_MEDIA_BUCKET)
        .remove([storagePath])
        .catch(() => {});
    }
  }

  if (couplePhotosTableAvailable === false) return false;
  const { error } = await supabase.from(SUPABASE_PHOTOS_TABLE).delete().eq('id', photoId);
  if (error) {
    console.warn('Supabase deleteSupabasePhoto aviso:', error.message);
    return false;
  }
  return true;
}

export function subscribeSupabasePhotos(
  onPhotoChange: (photos: MemoryPhoto[], eventType?: string, deletedId?: string) => void
): () => void {
  if (!supabase || !isSupabaseConfigured) return () => {};
  const channel = supabase
    .channel(`photos-sync-${COUPLE_WORLD_ID}`)
    .on(
      'postgres_changes',
      { event: '*', schema: 'public', table: SUPABASE_PHOTOS_TABLE, filter: `world_id=eq.${COUPLE_WORLD_ID}` },
      async (payload) => {
        const eventType = payload.eventType;
        const deletedId =
          eventType === 'DELETE'
            ? (payload.old as { id?: string } | undefined)?.id
            : undefined;
        const latest = await loadSupabasePhotos();
        onPhotoChange(latest, eventType, deletedId);
      }
    )
    .subscribe();
  return () => {
    supabase?.removeChannel(channel);
  };
}

// --- MÚSICAS COMPARTILHADAS NO SUPABASE ---
function rowToSong(row: CoupleSongRow): Song {
  return {
    id: row.id,
    title: row.title,
    artist: row.artist || 'Gabriel & Samella',
    duration: row.duration || 200,
    durationFormatted: row.duration_formatted || '3:20',
    coverUrl: row.cover_url || '',
    audioUrl: row.audio_url || undefined,
    sourceType: (row.source_type as Song['sourceType']) || 'youtube',
    youtubeId: row.youtube_id || undefined,
    lyrics: Array.isArray(row.lyrics) ? row.lyrics : undefined,
    isFavorite: Boolean(row.is_favorite),
    isLocalAvailable: true,
  };
}

export async function loadSupabaseSongs(): Promise<Song[]> {
  if (!supabase || !isSupabaseConfigured) return [];
  const { data, error } = await supabase
    .from(SUPABASE_SONGS_TABLE)
    .select('*')
    .eq('world_id', COUPLE_WORLD_ID)
    .order('created_at', { ascending: true })
    .limit(120);

  if (error) {
    console.warn('Supabase loadSupabaseSongs aviso:', error.message);
    return [];
  }
  return ((data || []) as CoupleSongRow[]).map(rowToSong);
}

export async function upsertSupabaseSong(song: Song, addedBy = 'Casal'): Promise<boolean> {
  if (!supabase || !isSupabaseConfigured) return false;

  const row = {
    id: song.id,
    world_id: COUPLE_WORLD_ID,
    title: song.title,
    artist: song.artist || 'Gabriel & Samella',
    duration: song.duration || 200,
    duration_formatted: song.durationFormatted || '3:20',
    cover_url: song.coverUrl || '',
    audio_url: song.audioUrl || null,
    source_type: song.sourceType || 'youtube',
    youtube_id: song.youtubeId || null,
    lyrics: song.lyrics || [],
    is_favorite: Boolean(song.isFavorite),
    added_by: addedBy,
  };

  const { error } = await supabase
    .from(SUPABASE_SONGS_TABLE)
    .upsert(row, { onConflict: 'id' });

  if (error) {
    console.warn('Supabase upsertSupabaseSong aviso:', error.message);
    return false;
  }
  return true;
}

export async function deleteSupabaseSong(songId: string): Promise<boolean> {
  if (!supabase || !isSupabaseConfigured) return false;
  const { error } = await supabase.from(SUPABASE_SONGS_TABLE).delete().eq('id', songId);
  if (error) {
    console.warn('Supabase deleteSupabaseSong aviso:', error.message);
    return false;
  }
  return true;
}

export function subscribeSupabaseSongs(
  onSongsChange: (songs: Song[]) => void
): () => void {
  if (!supabase || !isSupabaseConfigured) return () => {};
  const channel = supabase
    .channel(`songs-sync-${COUPLE_WORLD_ID}`)
    .on(
      'postgres_changes',
      { event: '*', schema: 'public', table: SUPABASE_SONGS_TABLE, filter: `world_id=eq.${COUPLE_WORLD_ID}` },
      async () => {
        const latest = await loadSupabaseSongs();
        onSongsChange(latest);
      }
    )
    .subscribe();
  return () => {
    supabase?.removeChannel(channel);
  };
}

export const SUPABASE_MEDIA_BUCKET = 'couple_media';

export async function uploadSupabaseAudioFile(
  songKey: string,
  file: File
): Promise<{ publicUrl: string | null; error?: string }> {
  if (!supabase || !isSupabaseConfigured) {
    return { publicUrl: null, error: 'Supabase não configurado.' };
  }
  try {
    const extMatch = file.name.match(/\.([a-zA-Z0-9]{2,5})$/);
    const ext = extMatch ? extMatch[1].toLowerCase() : 'mp3';
    const safeKey = songKey.replace(/[^a-zA-Z0-9_-]/g, '-').slice(0, 64);
    const storagePath = `songs/${safeKey}.${ext}`;

    const { error: uploadError } = await supabase.storage
      .from(SUPABASE_MEDIA_BUCKET)
      .upload(storagePath, file, {
        contentType: file.type || 'audio/mpeg',
        upsert: true,
        cacheControl: '31536000',
      });

    if (uploadError) {
      console.warn('Supabase Storage upload áudio aviso:', uploadError.message);
      return { publicUrl: null, error: uploadError.message };
    }

    const { data } = supabase.storage.from(SUPABASE_MEDIA_BUCKET).getPublicUrl(storagePath);
    return { publicUrl: data?.publicUrl || null };
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    return { publicUrl: null, error: msg };
  }
}

export async function uploadSupabaseMediaFile(
  folder: 'perolas' | 'challenges' | 'photos',
  itemKey: string,
  blob: Blob,
  ext: string,
  contentType: string
): Promise<{ publicUrl: string | null; error?: string }> {
  if (!supabase || !isSupabaseConfigured) {
    return { publicUrl: null, error: 'Supabase não configurado.' };
  }
  try {
    const safeExt = ext.replace(/[^a-zA-Z0-9]/g, '').toLowerCase() || 'jpg';
    const safeKey = itemKey.replace(/[^a-zA-Z0-9_-]/g, '-').slice(0, 64);
    const storagePath = `${folder}/${safeKey}.${safeExt}`;

    const { error: uploadError } = await supabase.storage
      .from(SUPABASE_MEDIA_BUCKET)
      .upload(storagePath, blob, {
        contentType: contentType || blob.type || 'application/octet-stream',
        upsert: true,
        cacheControl: '31536000',
      });

    if (uploadError) {
      console.warn('Supabase Storage upload mídia aviso:', uploadError.message);
      return { publicUrl: null, error: uploadError.message };
    }

    const { data } = supabase.storage.from(SUPABASE_MEDIA_BUCKET).getPublicUrl(storagePath);
    return { publicUrl: data?.publicUrl || null };
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    return { publicUrl: null, error: msg };
  }
}

export function getLastSavedWorldSignature(): string {
  return lastSavedWorldSignature;
}
