import { initializeApp, getApps, getApp } from 'firebase/app';
import {
  getFirestore,
  initializeFirestore,
  doc,
  collection,
  getDoc,
  getDocs,
  getDocFromServer,
  onSnapshot,
  setDoc,
  updateDoc,
  deleteDoc,
  query,
  orderBy,
  limit,
  serverTimestamp,
  Timestamp,
  FieldValue,
} from 'firebase/firestore';
import firebaseConfig from '../../firebase-applet-config.json';
import { auth } from './firebaseAuth';
import {
  Achievement,
  AquariumState,
  CalendarEvent,
  ChatMessage,
  CoupleConfig,
  CoupleGoal,
  DailyWheelState,
  DreamHouseState,
  EasterEgg,
  KittenState,
  LegacyResetBackup,
  Letter,
  LoveTreeState,
  MemoryPhoto,
  MissionsState,
  PetType,
  Phrase,
  QuizQuestion,
  SeasonalState,
  Song,
  StoreItem,
  TimeCapsuleItem,
} from '../types';
import { DailyProgressState, PlayerProgressionState } from '../utils/progressionSystem';
import { isSafeToOverwriteRemote } from '../utils/nonDestructiveMerge';

const app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApp();

function createFirestoreInstance() {
  if (typeof window === 'undefined') {
    return getFirestore(app, firebaseConfig.firestoreDatabaseId);
  }
  try {
    return initializeFirestore(
      app,
      {
        // Avoid WebChannel streaming stalls/unavailable errors behind iframes, proxies, or mobile WebViews
        experimentalForceLongPolling: true,
        experimentalLongPollingOptions: {
          timeoutSeconds: 15,
        },
        ignoreUndefinedProperties: true,
      },
      firebaseConfig.firestoreDatabaseId
    );
  } catch {
    return getFirestore(app, firebaseConfig.firestoreDatabaseId);
  }
}

export const db = createFirestoreInstance();

const FIRESTORE_REQUEST_TIMEOUT_MS = 6000;
const FIRESTORE_QUOTA_COOLDOWN_MS = 30 * 60 * 1000; // 30 min pause after quota exhaustion
const FIRESTORE_BACKUP_MIN_INTERVAL_MS = 15 * 1000; // Max 1 world backup write per 15s unless forced
let lastOfflineNoticeAt = 0;
let firestoreQuotaPausedUntil = 0;
let lastFirestoreWorldBackupAt = 0;
let lastFirestoreWriteError: string | null = null;
let knownRemoteFirestoreRevision = 0;
let knownRemoteFirestoreUpdatedAtMs = 0;
let lastKnownRemoteFirestoreWorld: CloudWorldPayload | null = null;

export function isFirestoreQuotaPaused(): boolean {
  return Date.now() < firestoreQuotaPausedUntil;
}

export function getFirestoreSyncStatus(): {
  quotaPaused: boolean;
  lastWriteAt: number;
  lastError: string | null;
  knownRevision: number;
  knownUpdatedAtMs: number;
} {
  return {
    quotaPaused: isFirestoreQuotaPaused(),
    lastWriteAt: lastFirestoreWorldBackupAt,
    lastError: lastFirestoreWriteError,
    knownRevision: knownRemoteFirestoreRevision,
    knownUpdatedAtMs: knownRemoteFirestoreUpdatedAtMs,
  };
}

export function noteRemoteFirestoreMeta(revision?: number, updatedAtMs?: number): void {
  if (typeof revision === 'number' && Number.isFinite(revision)) {
    knownRemoteFirestoreRevision = Math.max(knownRemoteFirestoreRevision, Math.round(revision));
  }
  if (typeof updatedAtMs === 'number' && Number.isFinite(updatedAtMs)) {
    knownRemoteFirestoreUpdatedAtMs = Math.max(knownRemoteFirestoreUpdatedAtMs, Math.round(updatedAtMs));
  }
}

function isFirestoreQuotaError(error: unknown): boolean {
  if (!error) return false;
  const code =
    typeof error === 'object' && error !== null && 'code' in error
      ? String((error as { code?: unknown }).code || '')
      : '';
  const msg = error instanceof Error ? error.message : String(error);
  return (
    code === 'resource-exhausted' ||
    /quota exceeded|resource.?exhausted|free daily .* units|429/i.test(msg)
  );
}

function pauseFirestoreForQuota(context: string): void {
  const alreadyPaused = isFirestoreQuotaPaused();
  firestoreQuotaPausedUntil = Date.now() + FIRESTORE_QUOTA_COOLDOWN_MS;
  if (!alreadyPaused) {
    console.warn(
      `[CloudSync] Cota diária gratuita do Firestore atingida (${context}). Pausando backup por 30 min e mantendo Supabase como principal.`
    );
  }
}

function isBrowserOffline(): boolean {
  return typeof navigator !== 'undefined' && navigator.onLine === false;
}

function isFirestoreUnavailableError(error: unknown): boolean {
  if (!error) return false;
  if (isFirestoreQuotaError(error)) return true;
  const code =
    typeof error === 'object' && error !== null && 'code' in error
      ? String((error as { code?: unknown }).code || '')
      : '';
  const msg = error instanceof Error ? error.message : String(error);
  return (
    code === 'unavailable' ||
    code === 'deadline-exceeded' ||
    /client is offline|could not reach cloud firestore|unavailable|timed out|failed to fetch|network/i.test(
      msg
    )
  );
}

function warnFirestoreOfflineOnce(context: string): void {
  const now = Date.now();
  if (now - lastOfflineNoticeAt < 60_000) return;
  lastOfflineNoticeAt = now;
  console.warn(
    `[CloudSync] Firestore em modo espera (${context}); mantendo Supabase principal.`
  );
}

async function withFirestoreTimeout<T>(promise: Promise<T>, ms: number, context: string): Promise<T> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  try {
    return await Promise.race([
      promise,
      new Promise<never>((_, reject) => {
        timer = setTimeout(() => {
          const timeoutErr = new Error(`Firestore request timed out (${context})`);
          (timeoutErr as { code?: string }).code = 'deadline-exceeded';
          reject(timeoutErr);
        }, ms);
      }),
    ]);
  } finally {
    if (timer !== undefined) clearTimeout(timer);
  }
}

export const COUPLE_WORLD_COLLECTION = 'couple_worlds';
export const COUPLE_WORLD_ID = 'gabriel-samella-1206';
export const PHOTOS_SUBCOLLECTION = 'photos';

enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

function handleFirestoreError(error: unknown, operationType: OperationType, path: string | null): never {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid ?? null,
      email: auth.currentUser?.email ?? null,
      emailVerified: auth.currentUser?.emailVerified ?? null,
      isAnonymous: auth.currentUser?.isAnonymous ?? null,
      tenantId: auth.currentUser?.tenantId ?? null,
      providerInfo:
        auth.currentUser?.providerData?.map((provider) => ({
          providerId: provider.providerId,
          email: provider.email,
        })) || [],
    },
    operationType,
    path,
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

export interface GameRecords {
  bestHearts: number;
  bestMemoryMoves: number;
  bestQuizScore: number;
  ticTacToeWins: number;
  gamesPlayed?: number;
  highestScore?: number;
  dailyPlayDate?: string;
  dailyRewardsCount?: Record<string, number>;
  lastRewardAt?: Record<string, number>;
}

export interface CloudWorldPayload {
  worldId: string;
  journeyStarted: boolean;
  coins: number;
  treeWaterCount: number;
  currentDailyIndex: number;
  config: CoupleConfig;
  treeState: LoveTreeState;
  kitten: KittenState;
  lettersState: {
    readIds: string[];
    favoriteIds: string[];
    unsealedMap: Record<string, string>;
    customLetters: Letter[];
  };
  achievementsState: Record<
    string,
    { unlocked: boolean; unlockedAt?: string; rewardClaimed?: boolean; progress: number }
  >;
  storeItemsState: Record<
    string,
    { purchased: boolean; redeemed?: boolean; redeemedAt?: string; equipped?: boolean }
  >;
  easterEggsState: Record<
    string,
    { discovered: boolean; discoveredAt?: string; rewardClaimed?: boolean }
  >;
  phrasesState: Record<string, boolean>;
  chatMessages: ChatMessage[];
  gameRecords: GameRecords;
  customPhotos: MemoryPhoto[];
  customSongs: Song[];
  customQuizQuestions?: QuizQuestion[];
  timeCapsules?: TimeCapsuleItem[];
  coupleGoals?: CoupleGoal[];
  calendarEvents?: CalendarEvent[];
  dailyWheelState?: DailyWheelState;
  dreamHouseState?: DreamHouseState;
  aquariumState?: AquariumState;
  seasonalState?: SeasonalState;
  missionsState?: MissionsState;
  playerProgression?: PlayerProgressionState;
  dailyProgress?: DailyProgressState;
  lastMysteryChestAt?: number;
  legacyResetBackup?: LegacyResetBackup;
  launchResetId?: string;
  syncRevision?: number;
  updatedAtMs?: number;
  createdAt?: Timestamp | ReturnType<typeof serverTimestamp>;
  updatedAt?: Timestamp | ReturnType<typeof serverTimestamp>;
}

/**
 * Strip undefined values recursively so Firestore never rejects payloads with undefined fields
 */
function stripUndefined<T>(value: T): T {
  if (value === null || value === undefined) return value;
  if (value instanceof Timestamp || value instanceof FieldValue) {
    return value;
  }
  if (Array.isArray(value)) {
    return value.map((item) => stripUndefined(item)) as unknown as T;
  }
  if (typeof value === 'object') {
    const cleaned: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(value as Record<string, unknown>)) {
      if (v !== undefined) {
        cleaned[k] = stripUndefined(v);
      }
    }
    return cleaned as T;
  }
  return value;
}

/**
 * Validate Firestore connectivity on application boot.
 */
export async function testFirestoreConnection(): Promise<boolean> {
  if (isBrowserOffline() || isFirestoreQuotaPaused()) {
    return false;
  }
  try {
    await withFirestoreTimeout(
      getDocFromServer(doc(db, COUPLE_WORLD_COLLECTION, COUPLE_WORLD_ID)),
      FIRESTORE_REQUEST_TIMEOUT_MS,
      'testFirestoreConnection'
    );
    return true;
  } catch (error) {
    if (isFirestoreQuotaError(error)) {
      pauseFirestoreForQuota('testFirestoreConnection');
      return false;
    }
    if (isFirestoreUnavailableError(error)) {
      warnFirestoreOfflineOnce('testFirestoreConnection');
      return false;
    }
    return false;
  }
}

export async function loadCloudWorld(): Promise<CloudWorldPayload | null> {
  if (isBrowserOffline() || isFirestoreQuotaPaused()) {
    return null;
  }
  try {
    const snap = await withFirestoreTimeout(
      getDoc(doc(db, COUPLE_WORLD_COLLECTION, COUPLE_WORLD_ID)),
      FIRESTORE_REQUEST_TIMEOUT_MS,
      'loadCloudWorld'
    );
    if (!snap.exists()) return null;
    const raw = snap.data() as CloudWorldPayload;
    const tsMs =
      typeof raw.updatedAtMs === 'number' && Number.isFinite(raw.updatedAtMs)
        ? raw.updatedAtMs
        : raw.updatedAt && typeof (raw.updatedAt as { toMillis?: () => number }).toMillis === 'function'
        ? (raw.updatedAt as { toMillis: () => number }).toMillis()
        : 0;
    const normalized: CloudWorldPayload = {
      ...raw,
      syncRevision:
        typeof raw.syncRevision === 'number' && Number.isFinite(raw.syncRevision)
          ? Math.max(0, Math.round(raw.syncRevision))
          : 0,
      updatedAtMs: tsMs,
    };
    noteRemoteFirestoreMeta(normalized.syncRevision, tsMs);
    lastKnownRemoteFirestoreWorld = normalized;
    return normalized;
  } catch (error) {
    if (isFirestoreQuotaError(error)) {
      pauseFirestoreForQuota('loadCloudWorld');
      return null;
    }
    if (isFirestoreUnavailableError(error)) {
      warnFirestoreOfflineOnce('loadCloudWorld');
      return null;
    }
    lastFirestoreWriteError = error instanceof Error ? error.message : String(error);
    console.warn('Firestore loadCloudWorld notice:', error);
    return null;
  }
}

export function subscribeCloudWorld(onUpdate: (data: CloudWorldPayload) => void): () => void {
  const docRef = doc(db, COUPLE_WORLD_COLLECTION, COUPLE_WORLD_ID);
  return onSnapshot(
    docRef,
    (snap) => {
      if (snap.metadata.hasPendingWrites || !snap.exists()) return;
      const raw = snap.data() as CloudWorldPayload;
      const tsMs =
        typeof raw.updatedAtMs === 'number' && Number.isFinite(raw.updatedAtMs)
          ? raw.updatedAtMs
          : raw.updatedAt && typeof (raw.updatedAt as { toMillis?: () => number }).toMillis === 'function'
          ? (raw.updatedAt as { toMillis: () => number }).toMillis()
          : 0;
      const normalized: CloudWorldPayload = {
        ...raw,
        syncRevision:
          typeof raw.syncRevision === 'number' && Number.isFinite(raw.syncRevision)
            ? Math.max(0, Math.round(raw.syncRevision))
            : 0,
        updatedAtMs: tsMs,
      };
      noteRemoteFirestoreMeta(normalized.syncRevision, tsMs);
      lastKnownRemoteFirestoreWorld = normalized;
      onUpdate(normalized);
    },
    (err) => {
      if (isFirestoreUnavailableError(err)) {
        warnFirestoreOfflineOnce('subscribeCloudWorld');
        return;
      }
      lastFirestoreWriteError = err instanceof Error ? err.message : String(err);
      console.warn('Firestore live sync notice:', err);
    }
  );
}

export function sanitizePhotoId(id: string): string {
  const cleaned = id.replace(/[^a-zA-Z0-9_-]/g, '-').slice(0, 64);
  return cleaned || `photo-${Date.now()}`;
}

export async function loadCloudPhotos(): Promise<MemoryPhoto[]> {
  if (isBrowserOffline() || isFirestoreQuotaPaused()) {
    return [];
  }
  try {
    const colRef = collection(db, COUPLE_WORLD_COLLECTION, COUPLE_WORLD_ID, PHOTOS_SUBCOLLECTION);
    const q = query(colRef, orderBy('index', 'asc'), limit(120));
    const snap = await withFirestoreTimeout(
      getDocs(q),
      FIRESTORE_REQUEST_TIMEOUT_MS,
      'loadCloudPhotos'
    );
    return snap.docs.map((d) => {
      const data = d.data() as MemoryPhoto;
      return {
        id: data.id || d.id,
        index: typeof data.index === 'number' ? data.index : 0,
        title: data.title || 'Memória ♡',
        subtitle: data.subtitle || '',
        date: data.date || '',
        url: data.url,
        ...(data.localPath ? { localPath: data.localPath } : {}),
        ...(data.driveUrl ? { driveUrl: data.driveUrl } : {}),
        ...(data.driveFileId ? { driveFileId: data.driveFileId } : {}),
        ...(data.sourceType ? { sourceType: data.sourceType } : {}),
        ...(data.aspect ? { aspect: data.aspect } : {}),
        ...(data.isFavorite !== undefined ? { isFavorite: data.isFavorite } : {}),
        ...(data.inHomeLoop !== undefined ? { inHomeLoop: data.inHomeLoop } : {}),
        ...(data.caption ? { caption: data.caption } : {}),
      };
    });
  } catch (error) {
    if (isFirestoreQuotaError(error)) {
      pauseFirestoreForQuota('loadCloudPhotos');
      return [];
    }
    if (isFirestoreUnavailableError(error)) {
      warnFirestoreOfflineOnce('loadCloudPhotos');
      return [];
    }
    console.warn('Erro ao carregar subcoleção de fotos compartilhadas:', error);
    return [];
  }
}

export async function saveCloudPhoto(photo: MemoryPhoto): Promise<boolean> {
  if (!photo.url || photo.url.startsWith('idb://') || photo.url.length > 740_000) {
    return false;
  }
  if (isBrowserOffline() || isFirestoreQuotaPaused()) {
    return false;
  }
  const safeId = sanitizePhotoId(photo.id);
  const path = `${COUPLE_WORLD_COLLECTION}/${COUPLE_WORLD_ID}/${PHOTOS_SUBCOLLECTION}/${safeId}`;
  const docRef = doc(db, COUPLE_WORLD_COLLECTION, COUPLE_WORLD_ID, PHOTOS_SUBCOLLECTION, safeId);

  try {
    const mutableFields = stripUndefined({
      index: Math.max(0, Math.min(10000, Math.round(Number.isFinite(photo.index) ? photo.index : 0))),
      title: String(photo.title || '').slice(0, 158),
      subtitle: String(photo.subtitle || '').slice(0, 298),
      date: String(photo.date || '').slice(0, 78),
      url: photo.url,
      ...(photo.localPath ? { localPath: photo.localPath.slice(0, 298) } : {}),
      ...(photo.driveUrl ? { driveUrl: photo.driveUrl.slice(0, 498) } : {}),
      ...(photo.driveFileId ? { driveFileId: photo.driveFileId.slice(0, 126) } : {}),
      ...(photo.sourceType ? { sourceType: photo.sourceType.slice(0, 22) } : {}),
      ...(photo.aspect ? { aspect: photo.aspect.slice(0, 22) } : {}),
      ...(photo.isFavorite !== undefined ? { isFavorite: Boolean(photo.isFavorite) } : {}),
      ...(photo.inHomeLoop !== undefined ? { inHomeLoop: Boolean(photo.inHomeLoop) } : {}),
      ...(photo.caption ? { caption: photo.caption.slice(0, 398) } : {}),
      updatedAt: serverTimestamp(),
    });

    // Save with updateDoc first (0 extra read!) and fall back to setDoc only if doc does not exist.
    try {
      await withFirestoreTimeout(
        updateDoc(docRef, mutableFields),
        FIRESTORE_REQUEST_TIMEOUT_MS,
        'saveCloudPhoto:update'
      );
      return true;
    } catch (updateErr) {
      if (isFirestoreQuotaError(updateErr)) {
        pauseFirestoreForQuota('saveCloudPhoto');
        return false;
      }
      const code =
        typeof updateErr === 'object' && updateErr !== null && 'code' in updateErr
          ? String((updateErr as { code?: unknown }).code || '')
          : '';
      if (code === 'not-found') {
        await withFirestoreTimeout(
          setDoc(docRef, {
            id: safeId,
            ...mutableFields,
            createdAt: serverTimestamp(),
          }),
          FIRESTORE_REQUEST_TIMEOUT_MS,
          'saveCloudPhoto:create'
        );
        return true;
      } else {
        throw updateErr;
      }
    }
  } catch (error) {
    if (isFirestoreQuotaError(error)) {
      pauseFirestoreForQuota('saveCloudPhoto');
      return false;
    }
    if (isFirestoreUnavailableError(error)) {
      warnFirestoreOfflineOnce('saveCloudPhoto');
      return false;
    }
    lastFirestoreWriteError = error instanceof Error ? error.message : String(error);
    console.warn('Firestore saveCloudPhoto notice:', path, error);
    return false;
  }
}

export async function saveCloudPhotosBatch(photos: MemoryPhoto[]): Promise<void> {
  if (isBrowserOffline() || isFirestoreQuotaPaused()) {
    return;
  }
  const validPhotos = photos.filter((p) => p.url && !p.url.startsWith('idb://') && p.url.length <= 740_000);
  // Save sequentially in small chunks of 4 to avoid overwhelming mobile network / quota
  for (let i = 0; i < validPhotos.length; i += 4) {
    if (isFirestoreQuotaPaused()) break;
    const chunk = validPhotos.slice(i, i + 4);
    await Promise.allSettled(chunk.map((photo) => saveCloudPhoto(photo)));
  }
}

export async function deleteCloudPhoto(photoId: string): Promise<void> {
  if (isBrowserOffline() || isFirestoreQuotaPaused()) {
    return;
  }
  const safeId = sanitizePhotoId(photoId);
  const path = `${COUPLE_WORLD_COLLECTION}/${COUPLE_WORLD_ID}/${PHOTOS_SUBCOLLECTION}/${safeId}`;
  try {
    await withFirestoreTimeout(
      deleteDoc(doc(db, COUPLE_WORLD_COLLECTION, COUPLE_WORLD_ID, PHOTOS_SUBCOLLECTION, safeId)),
      FIRESTORE_REQUEST_TIMEOUT_MS,
      'deleteCloudPhoto'
    );
  } catch (error) {
    if (isFirestoreQuotaError(error)) {
      pauseFirestoreForQuota('deleteCloudPhoto');
      return;
    }
    if (isFirestoreUnavailableError(error)) {
      warnFirestoreOfflineOnce('deleteCloudPhoto');
      return;
    }
    console.warn('Firestore deleteCloudPhoto notice:', path, error);
  }
}

export interface SaveCloudInput {
  journeyStarted: boolean;
  coins: number;
  treeWaterCount: number;
  currentDailyIndex: number;
  config: CoupleConfig;
  treeState: LoveTreeState;
  kitten: KittenState;
  letters: Letter[];
  achievements: Achievement[];
  storeItems: StoreItem[];
  easterEggs: EasterEgg[];
  phrases: Phrase[];
  chatMessages: ChatMessage[];
  gameRecords: GameRecords;
  photos: MemoryPhoto[];
  songs: Song[];
  customQuizQuestions: QuizQuestion[];
  timeCapsules: TimeCapsuleItem[];
  coupleGoals: CoupleGoal[];
  calendarEvents: CalendarEvent[];
  dailyWheelState: DailyWheelState;
  dreamHouseState: DreamHouseState;
  aquariumState: AquariumState;
  seasonalState: SeasonalState;
  missionsState: MissionsState;
  playerProgression?: PlayerProgressionState;
  dailyProgress?: DailyProgressState;
  lastMysteryChestAt?: number;
  legacyResetBackup?: LegacyResetBackup;
  launchResetId?: string;
  syncRevision?: number;
  updatedAtMs?: number;
  initialPhotoIds: Set<string>;
  initialSongIds: Set<string>;
  legacyStoreItemsState?: CloudWorldPayload['storeItemsState'];
}

function sanitizeConfigForFirestore(cfg: CoupleConfig): CoupleConfig {
  if (!cfg.customGlbModels) return cfg;
  const cleanPets: Partial<Record<PetType, string>> = {};
  Object.entries(cfg.customGlbModels.pets || {}).forEach(([k, v]) => {
    if (!v) return;
    // Large binary data: URLs live in localStorage + IndexedDB + Supabase full_state to respect Firestore's 1MB doc limit
    cleanPets[k as PetType] = v.startsWith('data:') && v.length > 80_000 ? 'supabase-synced' : v;
  });
  const cleanFurniture: Record<string, string> = {};
  Object.entries(cfg.customGlbModels.furniture || {}).forEach(([k, v]) => {
    if (!v) return;
    cleanFurniture[k] = v.startsWith('data:') && v.length > 80_000 ? 'supabase-synced' : v;
  });
  return {
    ...cfg,
    customGlbModels: {
      pets: cleanPets,
      furniture: cleanFurniture,
    },
  };
}

export async function saveCloudWorld(
  input: SaveCloudInput,
  options?: { force?: boolean }
): Promise<boolean> {
  if (isBrowserOffline() || isFirestoreQuotaPaused()) {
    return false;
  }
  const now = Date.now();
  if (!options?.force && now - lastFirestoreWorldBackupAt < FIRESTORE_BACKUP_MIN_INTERVAL_MS) {
    return false;
  }
  const docRef = doc(db, COUPLE_WORLD_COLLECTION, COUPLE_WORLD_ID);

  // Build compact diff-maps to keep Firestore document light (< 150KB)
  const lettersState = {
    readIds: input.letters.filter((l) => l.read).map((l) => l.id),
    favoriteIds: input.letters.filter((l) => l.isFavorite).map((l) => l.id),
    unsealedMap: input.letters.reduce<Record<string, string>>((acc, l) => {
      if (l.unsealedAt) acc[l.id] = l.unsealedAt;
      return acc;
    }, {}),
    customLetters: input.letters.slice(0, 100),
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

  const storeItemsState: CloudWorldPayload['storeItemsState'] = {
    ...(input.legacyStoreItemsState || {}),
  };
  input.storeItems.forEach((item) => {
    if (item.purchased || item.redeemed || item.equipped) {
      storeItemsState[item.id] = {
        purchased: item.purchased,
        ...(item.redeemed !== undefined ? { redeemed: item.redeemed } : {}),
        ...(item.redeemedAt ? { redeemedAt: item.redeemedAt } : {}),
        ...(item.equipped !== undefined ? { equipped: item.equipped } : {}),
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

  // Photos with compressed data URLs live in Supabase Storage / dedicated photos subcollection; keep only lightweight URL metadata here
  const customPhotos = input.photos
    .filter((p) => !input.initialPhotoIds.has(p.id) && !p.url.startsWith('idb://') && !p.url.startsWith('data:'))
    .slice(0, 50);

  const customSongs = input.songs
    .filter(
      (s) =>
        !input.initialSongIds.has(s.id) &&
        !s.audioUrl?.startsWith('idb://') &&
        (!s.audioUrl?.startsWith('data:') || s.audioUrl.length < 40000)
    )
    .slice(0, 35);

  const outgoingRev = Math.max(0, Math.round(input.syncRevision ?? 0));
  const outgoingTs = Math.max(0, Math.round(input.updatedAtMs ?? Date.now()));
  const guardRemote: CloudWorldPayload | null = lastKnownRemoteFirestoreWorld
    ? {
        ...lastKnownRemoteFirestoreWorld,
        syncRevision: Math.max(lastKnownRemoteFirestoreWorld.syncRevision || 0, knownRemoteFirestoreRevision),
        updatedAtMs: Math.max(lastKnownRemoteFirestoreWorld.updatedAtMs || 0, knownRemoteFirestoreUpdatedAtMs),
      }
    : knownRemoteFirestoreRevision > 0 || knownRemoteFirestoreUpdatedAtMs > 0
    ? ({
        syncRevision: knownRemoteFirestoreRevision,
        updatedAtMs: knownRemoteFirestoreUpdatedAtMs,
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
    lastFirestoreWriteError = `Sobrescrita antiga bloqueada (${safety.reason || 'estado_regredido'})`;
    console.warn('[CloudSync] Bloqueado overwrite antigo no Firestore:', lastFirestoreWriteError);
    return false;
  }

  try {
    const cleanedFields = stripUndefined({
      journeyStarted: Boolean(input.journeyStarted),
      coins: Math.max(0, Math.min(500000, Math.round(Number.isFinite(input.coins) ? input.coins : 0))),
      treeWaterCount: Math.max(0, Math.min(500000, Math.round(Number.isFinite(input.treeWaterCount) ? input.treeWaterCount : 0))),
      currentDailyIndex: Math.max(0, Math.min(5000, Math.round(Number.isFinite(input.currentDailyIndex) ? input.currentDailyIndex : 0))),
      config: sanitizeConfigForFirestore(input.config),
      treeState: input.treeState,
      kitten: input.kitten,
      lettersState,
      achievementsState,
      storeItemsState,
      easterEggsState,
      phrasesState,
      chatMessages: input.chatMessages.slice(-150),
      gameRecords: input.gameRecords,
      customPhotos,
      customSongs,
      customQuizQuestions: input.customQuizQuestions.slice(0, 80),
      timeCapsules: input.timeCapsules.slice(0, 30),
      coupleGoals: input.coupleGoals.slice(0, 90),
      calendarEvents: input.calendarEvents.slice(0, 140),
      dailyWheelState: input.dailyWheelState,
      dreamHouseState: input.dreamHouseState,
      aquariumState: input.aquariumState,
      seasonalState: input.seasonalState,
      missionsState: input.missionsState,
      ...(input.playerProgression
        ? {
            playerProgression: {
              xp: Math.max(0, Math.round(input.playerProgression.xp || 0)),
              level: Math.max(0, Math.round(input.playerProgression.level || 0)),
              streakDays: Math.max(0, Math.round(input.playerProgression.streakDays || 0)),
              lastClaimDate: input.playerProgression.lastClaimDate || null,
              totalDailyClaimed: Math.max(0, Math.round(input.playerProgression.totalDailyClaimed || 0)),
              missionsHidden: Boolean(input.playerProgression.missionsHidden),
              retroBonusApplied: Boolean(input.playerProgression.retroBonusApplied),
            },
          }
        : {}),
      ...(input.dailyProgress
        ? {
            dailyProgress: {
              dateKey: String(input.dailyProgress.dateKey || '').slice(0, 16),
              counts: input.dailyProgress.counts || {},
              visitedTabs: Array.isArray(input.dailyProgress.visitedTabs)
                ? input.dailyProgress.visitedTabs.slice(0, 40)
                : [],
              claimedIds: Array.isArray(input.dailyProgress.claimedIds)
                ? input.dailyProgress.claimedIds.slice(0, 40)
                : [],
            },
          }
        : {}),
      lastMysteryChestAt: Math.max(0, Math.round(Number.isFinite(input.lastMysteryChestAt) ? (input.lastMysteryChestAt || 0) : 0)),
      syncRevision: Math.max(outgoingRev, knownRemoteFirestoreRevision),
      updatedAtMs: Math.max(outgoingTs, knownRemoteFirestoreUpdatedAtMs),
      ...(input.legacyResetBackup ? { legacyResetBackup: input.legacyResetBackup } : {}),
      ...(input.launchResetId ? { launchResetId: input.launchResetId } : {}),
    });

    const mutableFields = {
      ...cleanedFields,
      updatedAt: serverTimestamp(),
    };

    // Economical backup: try updateDoc directly (0 extra read!) and only call setDoc if not-found
    try {
      await withFirestoreTimeout(
        updateDoc(docRef, mutableFields),
        FIRESTORE_REQUEST_TIMEOUT_MS,
        'saveCloudWorld:update'
      );
    } catch (updateErr) {
      if (isFirestoreQuotaError(updateErr)) {
        pauseFirestoreForQuota('saveCloudWorld');
        return false;
      }
      const code =
        typeof updateErr === 'object' && updateErr !== null && 'code' in updateErr
          ? String((updateErr as { code?: unknown }).code || '')
          : '';
      if (code === 'not-found') {
        await withFirestoreTimeout(
          setDoc(docRef, {
            worldId: COUPLE_WORLD_ID,
            ...mutableFields,
            createdAt: serverTimestamp(),
          }),
          FIRESTORE_REQUEST_TIMEOUT_MS,
          'saveCloudWorld:create'
        );
      } else {
        throw updateErr;
      }
    }
    lastFirestoreWorldBackupAt = Date.now();
    lastFirestoreWriteError = null;
    const confirmedRev = Math.max(outgoingRev, knownRemoteFirestoreRevision);
    const confirmedTs = Math.max(outgoingTs, knownRemoteFirestoreUpdatedAtMs);
    noteRemoteFirestoreMeta(confirmedRev, confirmedTs);
    lastKnownRemoteFirestoreWorld = {
      ...(lastKnownRemoteFirestoreWorld || ({} as CloudWorldPayload)),
      journeyStarted: Boolean(input.journeyStarted),
      treeWaterCount: Math.max(0, Math.round(input.treeWaterCount || 0)),
      ...(input.playerProgression ? { playerProgression: input.playerProgression } : {}),
      syncRevision: confirmedRev,
      updatedAtMs: confirmedTs,
    };
    return true;
  } catch (error) {
    if (isFirestoreQuotaError(error)) {
      pauseFirestoreForQuota('saveCloudWorld');
      return false;
    }
    if (isFirestoreUnavailableError(error)) {
      warnFirestoreOfflineOnce('saveCloudWorld');
      return false;
    }
    lastFirestoreWriteError = error instanceof Error ? error.message : String(error);
    const code =
      typeof error === 'object' && error !== null && 'code' in error
        ? String((error as { code?: unknown }).code || '')
        : '';
    if (code === 'permission-denied') {
      try {
        handleFirestoreError(error, OperationType.UPDATE, `${COUPLE_WORLD_COLLECTION}/${COUPLE_WORLD_ID}`);
      } catch {
        // Logged structured FirestoreErrorInfo without crashing the romantic app UI
      }
    } else {
      console.warn('Firestore saveCloudWorld notice:', error);
    }
    return false;
  }
}

export async function clearCloudWorld(
  _preservedCustomGlbModels?: CoupleConfig['customGlbModels']
): Promise<void> {
  // Security hardening: firestore.rules now forbids client-side deletion or regression of couple_worlds
  // to make it impossible for stale tabs or accidental resets to erase progress.
  console.warn(
    '[CloudSync] Exclusão automática do mundo no Firestore está bloqueada pela blindagem de segurança. Para zerar definitivamente, use o Console do Firebase.'
  );
}
