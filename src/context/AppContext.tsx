import React, {
  createContext,
  useContext,
  useEffect,
  useState,
  useRef,
  ReactNode,
} from 'react';
import { User } from 'firebase/auth';
import {
  Achievement,
  ActiveTab,
  ActivityFeedCategory,
  AquariumLightMode,
  AquariumState,
  CalendarEvent,
  ChatMessage,
  CoupleConfig,
  CoupleGoal,
  CouplePerson,
  DailyMessage,
  DailyWheelState,
  DreamHouseState,
  EasterEgg,
  ExtendedView,
  HouseFloorTheme,
  HouseFurnitureTransform,
  HouseRoomId,
  HouseWallTheme,
  KittenState,
  LegacyResetBackup,
  Letter,
  LoveTreeState,
  MemoryPhoto,
  MissionsState,
  NeighborStatusId,
  PerolaItem,
  PerolaType,
  PetType,
  Phrase,
  QuizQuestion,
  SaudadeOvertakeEvent,
  SeasonalEventId,
  SeasonalState,
  Song,
  StoreItem,
  TimeCapsuleItem,
  ViewerRole,
} from '../types';
import {
  AQUARIUM_SPECIES_CATALOG,
  COOLDOWN_MS,
  HOUSE_FLOOR_THEMES,
  HOUSE_FURNITURE_CATALOG,
  HOUSE_WALL_THEMES,
  INITIAL_ACHIEVEMENTS,
  INITIAL_AQUARIUM_STATE,
  INITIAL_CALENDAR_EVENTS,
  INITIAL_CHAT_MESSAGES,
  INITIAL_COUPLE_CONFIG,
  INITIAL_COUPLE_GOALS,
  INITIAL_DAILY_MESSAGES,
  INITIAL_DAILY_WHEEL,
  INITIAL_DREAM_HOUSE,
  INITIAL_EASTER_EGGS,
  INITIAL_KITTEN,
  INITIAL_LETTERS,
  INITIAL_MISSIONS_STATE,
  INITIAL_PHOTOS,
  INITIAL_PHRASES,
  INITIAL_SEASONAL_STATE,
  INITIAL_SONGS,
  INITIAL_STORE_ITEMS,
  INITIAL_TIME_CAPSULES,
  INITIAL_TREE_STATE,
  INTEGRATED_MISSIONS_CATALOG,
  LEGACY_ARCHIVE_GOALS,
  LEGACY_ARCHIVE_LETTERS,
  PET_SPECIES_CATALOG,
} from '../data/initialData';
import { soundEngine } from '../utils/audioSynth';
import { resolveActiveSeasonalEvent, SeasonalThemeMeta } from '../utils/seasonalEngine';
import { captureCanvasSnapshotWithFrame } from '../utils/virtualCamera';
import {
  applyRemoteProgression,
  CURRENT_LAUNCH_RESET_ID,
  getLevelTitle,
  grantPlayerXp,
  LAUNCH_RESET_SENTINEL_KEY,
  loadDailyProgress,
  loadProgressionState,
  resetProgressionForLaunch,
  subscribeLocalProgressionMutations,
  trackDailyAction,
} from '../utils/progressionSystem';
import { realAudio } from '../services/realAudio';
import { deleteMediaBlob } from '../services/localMediaStore';
import {
  initAuth,
  googleSignIn,
  googleLogout,
  getAccessToken,
} from '../services/firebaseAuth';
import { fetchDriveFolderPhotos, TARGET_DRIVE_FOLDER_ID } from '../services/googleDrive';
import { HOUSE_ROOM_PRICES } from '../data/houseFurnitureCatalog';
import { findPetFoodById } from '../data/petFoodsCatalog';
import {
  clearCloudWorld,
  CloudWorldPayload,
  deleteCloudPhoto,
  GameRecords,
  getFirestoreSyncStatus,
  loadCloudPhotos,
  loadCloudWorld,
  noteRemoteFirestoreMeta,
  saveCloudPhoto,
  saveCloudPhotosBatch,
  saveCloudWorld,
  subscribeCloudWorld,
} from '../services/cloudSync';
import { isSupabaseConfigured } from '../services/supabaseClient';
import {
  buildWorldSignature,
  CallSignalPayload,
  checkSupabasePhotosReady,
  clearLastSavedWorldSignature,
  clearSupabaseWorld,
  deleteSupabaseMessageForEveryone,
  deleteSupabasePhoto,
  deleteSupabaseSong,
  ensurePhotoSyncedToSupabase,
  getLastSavedWorldSignature,
  getSupabaseSyncStatus,
  loadSupabaseMessages,
  loadSupabasePhotos,
  loadSupabaseSongs,
  loadSupabaseWorld,
  LovePulsePayload,
  markSupabaseMessagesRead,
  noteRemoteSupabaseMeta,
  readDeletedPhotoIds,
  recordDeletedPhotoId,
  saveSupabaseWorld,
  saveSupabaseWorldKeepalive,
  sendSupabaseMessage,
  subscribeChatPresence,
  subscribeSupabaseMessages,
  subscribeSupabasePhotos,
  subscribeSupabaseSongs,
  subscribeSupabaseWorld,
  upsertSupabasePhoto,
  upsertSupabaseSong,
} from '../services/supabaseSync';
import {
  AutoProgressSnapshot,
  buildExportBackupJson,
  clearLocalProgressSnapshot,
  getAutoProgressSnapshot,
  listAutoProgressSnapshots,
  LocalProgressSnapshot,
  markLocalProgressSynced,
  parseImportBackupJson,
  readLocalProgressSnapshot,
  recordAutoProgressSnapshot,
  writeLocalProgressSnapshot,
} from '../utils/localProgressBackup';
import {
  dequeuePendingPhoto,
  dequeuePendingSong,
  enqueuePendingPhoto,
  enqueuePendingSong,
  readPendingPhotosQueue,
  readPendingSongsQueue,
} from '../utils/mediaSyncQueue';
import {
  mergeCloudWorlds,
  mergeGameRecords,
  mergeMissionsState,
  mergeSeasonalState,
} from '../utils/nonDestructiveMerge';
import { getTodayDateKey } from '../utils/progressionSystem';
import {
  COMPLETED_GOAL_XP,
  getAchievementXpReward,
  getMissionXpReward,
  getNewlyUnlockedFeatures,
  PASSPORT_STAMP_XP,
} from '../utils/levelUnlocks';
import { SAUDADE_ACTIONS, SaudadeActionId, MoodId } from '../data/parelheirosDates';

export function getCooldownRemaining(cooldowns: Record<string, number> | undefined, key: string): number {
  const until = cooldowns?.[key] || 0;
  return Math.max(0, until - Date.now());
}

export function formatCooldownMs(ms: number): string {
  if (ms <= 0) return '';
  const totalSec = Math.ceil(ms / 1000);
  const hrs = Math.floor(totalSec / 3600);
  const mins = Math.floor((totalSec % 3600) / 60);
  const secs = totalSec % 60;
  if (hrs > 0) {
    return `${hrs}h ${mins < 10 ? '0' : ''}${mins}m`;
  }
  return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
}

const INITIAL_PHOTO_IDS = new Set(INITIAL_PHOTOS.map((p) => p.id));
const INITIAL_SONG_IDS = new Set(INITIAL_SONGS.map((s) => s.id));

const LEGACY_STOCK_PHOTO_IDS = new Set(['photo-1', 'photo-2', 'photo-3', 'photo-4']);

function getPhotoContentKey(url: string): string {
  const clean = (url || '').trim();
  if (!clean) return '';
  if (!clean.startsWith('data:')) return clean;
  const len = clean.length;
  const mid = Math.floor(len / 2);
  return `data:${len}:${clean.slice(0, 64)}:${clean.slice(mid, mid + 48)}:${clean.slice(-64)}`;
}

function filterRealCouplePhotos(list: MemoryPhoto[] | undefined | null): MemoryPhoto[] {
  if (!Array.isArray(list)) return [];
  const deletedSet = new Set(readDeletedPhotoIds());
  const seenKeys = new Set<string>();
  return list.filter((p) => {
    if (!p || !p.url) return false;
    if (deletedSet.has(p.id)) return false;
    if (LEGACY_STOCK_PHOTO_IDS.has(p.id) && p.url.startsWith('/assets/img/')) return false;
    if (p.url.startsWith('/assets/img/')) return false;
    const key = getPhotoContentKey(p.url);
    if (key) {
      if (seenKeys.has(key)) return false;
      seenKeys.add(key);
    }
    return true;
  });
}

const DEFAULT_GAME_RECORDS: GameRecords = {
  bestHearts: 0,
  bestMemoryMoves: 0,
  bestQuizScore: 0,
  ticTacToeWins: 0,
  gamesPlayed: 0,
};

export function getTreeStageName(level: number): string {
  switch (level) {
    case 1:
      return 'Semente do Amor';
    case 2:
      return 'Primeiro Broto';
    case 3:
      return 'Muda Jovem';
    case 4:
      return 'Árvore em Botão';
    case 5:
      return 'Copa Florida';
    case 6:
      return 'Cerejeira Encantada';
    case 7:
      return 'Árvore das Promessas';
    case 8:
      return 'Frutos Sagrados';
    case 9:
      return 'Guardiã Estrelada';
    case 10:
    default:
      return 'Árvore Cósmica da Eternidade';
  }
}

interface AppContextType {
  // State
  config: CoupleConfig;
  coins: number;
  activeTab: ActiveTab;
  extendedView: ExtendedView;
  isDrawerOpen: boolean;
  isSettingsOpen: boolean;
  isLoggedIn: boolean;
  isLoadingDone: boolean;
  isLoading: boolean;
  isLocked: boolean;
  viewerRole: ViewerRole;
  isSpectator: boolean;
  journeyStarted: boolean;
  isCloudSynced: boolean;
  phrases: Phrase[];
  dailyMessages: DailyMessage[];
  currentDailyIndex: number;
  letters: Letter[];
  selectedLetter: Letter | null;
  photos: MemoryPhoto[];
  selectedPhoto: MemoryPhoto | null;
  songs: Song[];
  currentSong: Song | null;
  isPlaying: boolean;
  isShuffle: boolean;
  isLoop: boolean;
  playbackTime: number;
  achievements: Achievement[];
  storeItems: StoreItem[];
  kitten: KittenState;
  chatMessages: ChatMessage[];
  onlinePeers: Record<'Gabriel' | 'Samella', boolean>;
  typingPeers: Record<'Gabriel' | 'Samella', boolean>;
  lastSeenPeers: Record<'Gabriel' | 'Samella', string | null>;
  notifyTyping: (isTyping: boolean) => void;
  incomingCallSignal: CallSignalPayload | null;
  clearIncomingCallSignal: () => void;
  sendCallSignal: (signal: CallSignalPayload) => void;
  subscribeCallSignals: (listener: (signal: CallSignalPayload) => void) => () => void;
  inAppChatToast: (ChatMessage & { durationMs?: number }) | null;
  dismissInAppChatToast: () => void;
  notificationPermission: NotificationPermission | 'unsupported';
  requestNotificationPermission: () => Promise<NotificationPermission | 'unsupported'>;
  easterEggs: EasterEgg[];
  recentEasterEgg: (EasterEgg & { justDiscovered?: boolean }) | null;
  toastMessage: { id?: number; title?: string; text: string; icon?: string; reward?: number; targetView?: ExtendedView; durationMs?: number } | null;
  dismissToast: () => void;
  treeWaterCount: number;
  treeState: LoveTreeState;
  loveTree: LoveTreeState;
  hasSeenIntro: boolean;
  gameRecords: GameRecords;
  customQuizQuestions: QuizQuestion[];
  timeCapsules: TimeCapsuleItem[];
  coupleGoals: CoupleGoal[];
  calendarEvents: CalendarEvent[];
  dailyWheel: DailyWheelState;
  lastMysteryChestAt: number;
  dreamHouse: DreamHouseState;
  aquarium: AquariumState;
  seasonalState: SeasonalState;
  missionsState: MissionsState;
  legacyResetBackup?: LegacyResetBackup;
  activeSeasonalEvent: SeasonalEventId;
  activeSeasonalMeta: SeasonalThemeMeta;
  isSeasonalPreview: boolean;

  // Google Drive & Auth
  isGoogleConnected: boolean;
  googleUser: User | null;
  isDriveSyncing: boolean;
  driveSyncProgress: { current: number; total: number } | null;
  driveSyncError: string | null;
  connectGoogleDrive: () => Promise<void>;
  disconnectGoogleDrive: () => Promise<void>;
  syncDrivePhotos: () => Promise<void>;

  // Actions
  setActiveTab: (tab: ActiveTab) => void;
  setExtendedView: (view: ExtendedView) => void;
  goBack: () => void;
  setIsDrawerOpen: (open: boolean) => void;
  setIsSettingsOpen: (open: boolean) => void;
  isPermissionsModalOpen: boolean;
  setIsPermissionsModalOpen: (open: boolean) => void;
  dismissPermissionsPrompt: () => void;
  setIsLoggedIn: (loggedIn: boolean) => void;
  lockApp: () => void;
  verifyPasscode: (code: string) => { ok: boolean; role?: ViewerRole };
  unlockWithPasscode: (code: string) => { ok: boolean; role?: ViewerRole };
  setIsLoadingDone: (done: boolean) => void;
  addCoins: (amount: number, reason?: string, targetView?: ExtendedView) => void;
  spendCoins: (amount: number) => boolean;
  nextDailyMessage: () => void;
  prevDailyMessage: () => void;
  toggleFavoritePhrase: (id: string) => void;
  markLetterRead: (id: string) => void;
  toggleFavoriteLetter: (id: string) => void;
  setSelectedLetter: (letter: Letter | null) => void;
  addCustomLetter: (letter: Omit<Letter, 'id' | 'read' | 'isFavorite'>) => void;
  sendTwoWayLetter: (payload: {
    sender: CouplePerson;
    recipient: CouplePerson;
    title: string;
    excerpt?: string;
    content: string;
    isPrivate?: boolean;
    tags?: string[];
  }) => void;
  deleteLetter: (id: string) => void;
  toggleFavoritePhoto: (id: string) => void;
  setSelectedPhoto: (photo: MemoryPhoto | null) => void;
  updatePhotoUrl: (id: string, url: string, title?: string) => void;
  editPhoto: (id: string, updates: Partial<MemoryPhoto>) => void;
  togglePhotoInLoop: (id: string) => void;
  addPhoto: (photo: Omit<MemoryPhoto, 'id' | 'index'>) => void;
  removePhoto: (id: string) => void;
  playSong: (song?: Song) => void;
  pauseSong: () => void;
  togglePlay: () => void;
  nextSong: () => void;
  prevSong: () => void;
  seekSong: (time: number) => void;
  toggleShuffle: () => void;
  toggleLoop: () => void;
  toggleFavoriteSong: (id: string) => void;
  addSong: (song: Omit<Song, 'id'>) => Song;
  editSong: (id: string, updates: Partial<Song>) => void;
  removeSong: (id: string) => void;
  unlockAchievement: (id: string) => void;
  buyStoreItem: (id: string, customColor?: string) => boolean;
  buyPetFood: (foodId: string, quantity?: number) => boolean;
  redeemVoucher: (id: string) => void;
  petKitten: (part?: 'head' | 'belly' | 'paw') => void;
  feedKitten: (foodName?: string, hungerBoost?: number, happyBoost?: number, foodId?: string) => boolean;
  giveWaterKitten: (foodId?: string, thirstBoost?: number) => boolean;
  batheKitten: (boostAmount?: number) => boolean;
  toggleSleepKitten: () => boolean;
  playWithKitten: (toyName?: string, source?: 'toy' | 'dance') => boolean;
  equipKittenItem: (itemId: string, category: 'hat' | 'accessory' | 'outfit' | 'collar' | 'glasses') => void;
  switchPet: (petType: PetType) => void;
  renamePet: (newName: string) => void;
  adoptPet: (petType: PetType, customColor?: string) => void;
  setPetColor: (petType: PetType, hex: string) => void;
  setPetPartColor: (petType: PetType, partKey: string, hex: string) => void;
  setPetPartColorsBatch: (petType: PetType, parts: Record<string, string>, toastMessage?: string) => void;
  clearPetPartColors: (petType: PetType) => void;
  setAccessoryColor: (itemId: string, hex: string) => void;
  waterLoveTree: () => boolean;
  sunLoveTree: () => boolean;
  pruneLoveTree: () => boolean;
  addPromiseRibbon: (promiseText: string) => boolean;
  harvestTreeFruit: (index: number) => string | null;
  plantLoveSeed: () => boolean;
  sendChatMessage: (
    textOrPayload:
      | string
      | {
          text: string;
          senderRole?: 'eu' | 'ela';
          msgType?: 'text' | 'audio' | 'image';
          mediaUrl?: string;
          audioDuration?: string;
        },
    senderRole?: 'eu' | 'ela'
  ) => Promise<void>;
  isFloatingChatOpen: boolean;
  setIsFloatingChatOpen: (open: boolean) => void;
  unreadChatCount: number;
  markChatRead: () => void;
  deletedForMeIds: string[];
  deleteChatMessageForMe: (msgId: string) => void;
  deleteChatMessageForEveryone: (msgId: string) => Promise<void>;
  chatLockConfig: { enabled: boolean; customPin: string };
  isChatUnlocked: boolean;
  unlockChat: (pin: string) => boolean;
  lockChat: () => void;
  updateChatLockConfig: (next: { enabled?: boolean; customPin?: string }) => void;
  triggerEasterEgg: (id: string) => void;
  closeEasterEggModal: () => void;
  showToast: (
    text: string,
    icon?: string,
    reward?: number,
    options?: { targetView?: ExtendedView; title?: string }
  ) => void;
  updateConfig: (newConfig: Partial<CoupleConfig>) => void;
  updateGameRecord: (partial: Partial<GameRecords>) => void;
  claimGameReward: (
    gameId: string,
    baseDiamonds: number,
    reason: string,
    score?: number
  ) => { rewarded: number; capped: boolean; cooldownSec?: number };
  addQuizQuestion: (q: Omit<QuizQuestion, 'id' | 'isCustom'>) => void;
  removeQuizQuestion: (id: string) => void;
  addTimeCapsule: (capsule: Omit<TimeCapsuleItem, 'id' | 'createdAt'>) => void;
  removeTimeCapsule: (id: string) => void;
  addCoupleGoal: (goal: Omit<CoupleGoal, 'id' | 'completed'>) => void;
  updateCoupleGoal: (id: string, updates: Partial<CoupleGoal>) => void;
  toggleCoupleGoal: (id: string) => void;
  removeCoupleGoal: (id: string) => void;
  contributeToGoalPiggy: (goalId: string, amount: number) => boolean;
  setMoodCheckIn: (mood: MoodId, note?: string) => void;
  sendLovePulseAction: (actionId: SaudadeActionId, customText?: string, customTitle?: string) => void;
  tapSaudadeDuel: () => void;
  saudadeOvertake: SaudadeOvertakeEvent | null;
  dismissSaudadeOvertake: () => void;
  stampPassportPlace: (
    placeId: string,
    entry: { note?: string; photoUrl?: string; linkedSongId?: string }
  ) => void;
  unmarkPassportPlace: (placeId: string) => void;
  logActivityEvent: (
    category: ActivityFeedCategory,
    title: string,
    detail: string,
    opts?: { diamonds?: number; levelReached?: number; notifyTitle?: string; forceActor?: CouplePerson }
  ) => void;
  markActivityFeedSeen: () => void;
  setNeighborStatus: (status: NeighborStatusId) => void;
  setWeeklySongPick: (
    songId: string,
    note?: string,
    meta?: { youtubeId?: string; title?: string; artist?: string; coverUrl?: string }
  ) => void;
  addCoupleBet: (title: string, stake: string) => void;
  resolveCoupleBet: (betId: string, winner: CouplePerson) => void;
  removeCoupleBet: (betId: string) => void;
  updateRealSavings: (updates: { label: string; targetReais: number; savedReais: number }) => void;
  addPerola: (item: { type: PerolaType; text: string; mediaUrl?: string }) => PerolaItem;
  toggleFavoritePerola: (id: string) => void;
  removePerola: (id: string) => void;
  answerDailyQuestion: (dateKey: string, questionId: string, questionText: string, answerText: string) => void;
  toggleFavoriteDailyQuestion: (dateKey: string) => void;
  startPhotoChallenge: (dateKey: string, promptId: string, promptText: string) => void;
  recordPhotoChallengeAttempt: (dateKey: string, aiReason: string) => void;
  expirePhotoChallenge: (dateKey: string) => void;
  completePhotoChallenge: (
    dateKey: string,
    promptText: string,
    photoUrl: string,
    aiReason: string,
    rewardCoins: number,
    rewardXp: number
  ) => void;
  addCalendarEvent: (ev: Omit<CalendarEvent, 'id' | 'createdAt'>) => void;
  updateCalendarEvent: (id: string, updates: Partial<CalendarEvent>) => void;
  removeCalendarEvent: (id: string) => void;
  spinDailyWheel: (prizeLabel: string, coinReward: number) => boolean;
  openMysteryChest: () => { ok: boolean; coins?: number; prizeText?: string; remainingMs?: number };
  // Dream House 3D
  setHouseRoom: (room: HouseRoomId) => void;
  unlockHouseRoom: (room: HouseRoomId) => boolean;
  setHouseWallTheme: (theme: HouseWallTheme) => void;
  setHouseFloorTheme: (theme: HouseFloorTheme) => void;
  setHouseCustomWallHex: (hex: string) => void;
  setHouseCustomFloorHex: (hex: string) => void;
  setHouseFurnitureColor: (furnitureId: string, hex: string) => void;
  toggleHouseLights: () => void;
  toggleHouseFireplace: () => void;
  toggleHouseFurniturePlacement: (furnitureId: string) => void;
  setHouseFurnitureTransform: (furnitureId: string, transform: HouseFurnitureTransform) => void;
  resetHouseFurnitureTransform: (furnitureId: string) => void;
  recordHouseVisit: () => void;
  interactHouseFurniture: (furnitureId: string) => void;
  // Aquarium 3D
  feedAquarium: () => boolean;
  cleanAquarium: () => boolean;
  toggleAquariumBubbles: () => void;
  setAquariumLightMode: (mode: AquariumLightMode) => void;
  toggleAquariumFish: (fishId: string) => void;
  toggleAquariumDecor: (decorId: string) => void;
  // Seasonal & Missions & Virtual Camera
  setSeasonalMode: (mode: 'auto' | 'preview', previewEvent?: SeasonalEventId) => void;
  claimSeasonalProp: (propId: string, rewardCoins: number, label: string) => boolean;
  markSpecialDateSeen: (seenKey: string) => void;
  claimIntegratedMission: (missionId: string) => boolean;
  captureVirtualPhoto: (containerEl: HTMLElement | null, sceneTitle: string, subtitle: string) => boolean;
  triggerHeartExplosion: (x?: number, y?: number) => void;
  heartRainTriggerCount: number;
  syncHealth: {
    supabaseOk: boolean | null;
    firestoreOk: boolean | null;
    lastConfirmedAt: number;
    pendingSync: boolean;
    syncRevision: number;
    photosInCloud: number;
    supabaseError: string | null;
    firestoreError: string | null;
  };
  exportBackupJson: () => string;
  importBackupJson: (raw: string) => Promise<{ ok: boolean; message: string }>;
  listAutoSnapshots: () => AutoProgressSnapshot[];
  restoreAutoSnapshot: (id: string) => Promise<{ ok: boolean; message: string }>;
  forceCloudSyncNow: () => Promise<{ supaOk: boolean; fireOk: boolean }>;
  resetAllData: () => Promise<void>;
}

const AppContext = createContext<AppContextType | null>(null);

export const AppProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const savedData: Record<string, any> | null = null;

  const mergeInitialItems = <T extends { id: string }>(
    savedList: T[] | undefined,
    initialList: T[]
  ): T[] => {
    if (!savedList || savedList.length === 0) return initialList;
    const existingIds = new Set(savedList.map((item) => item.id));
    const newItems = initialList.filter((item) => !existingIds.has(item.id));
    return [...savedList, ...newItems];
  };

  const achTarget = (id: string): number =>
    INITIAL_ACHIEVEMENTS.find((a) => a.id === id)?.maxProgress ?? 1;

  const DEVICE_AUTH_STORAGE_KEY = 'nosso-mundo-device-auth';
  const DEVICE_PERM_PROMPT_KEY = 'nosso-mundo-perm-prompt-v1';
  const CUSTOM_GLB_STORAGE_KEY = 'nosso-mundo-custom-glb-v1';
  const CHAT_HIDDEN_IDS_KEY = 'nosso-mundo-chat-hidden-v1';
  const CHAT_LOCK_CONFIG_KEY = 'nosso-mundo-chat-lock-v1';

  const readLocalStringArray = (key: string): string[] => {
    if (typeof window === 'undefined') return [];
    try {
      const raw = window.localStorage.getItem(key);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed.filter((v): v is string => typeof v === 'string') : [];
    } catch {
      return [];
    }
  };

  const readLocalChatLockConfig = (): { enabled: boolean; customPin: string } => {
    if (typeof window === 'undefined') return { enabled: true, customPin: '' };
    try {
      const raw = window.localStorage.getItem(CHAT_LOCK_CONFIG_KEY);
      if (!raw) return { enabled: true, customPin: '' };
      const parsed = JSON.parse(raw) as { enabled?: boolean; customPin?: string };
      return {
        enabled: parsed?.enabled !== false,
        customPin: typeof parsed?.customPin === 'string' ? parsed.customPin : '',
      };
    } catch {
      return { enabled: true, customPin: '' };
    }
  };

  const readLocalCustomGlbModels = (): CoupleConfig['customGlbModels'] | undefined => {
    if (typeof window === 'undefined') return undefined;
    try {
      const raw = window.localStorage.getItem(CUSTOM_GLB_STORAGE_KEY);
      if (!raw) return undefined;
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed === 'object') {
        return {
          pets: parsed.pets && typeof parsed.pets === 'object' ? parsed.pets : {},
          furniture: parsed.furniture && typeof parsed.furniture === 'object' ? parsed.furniture : {},
        };
      }
      return undefined;
    } catch {
      return undefined;
    }
  };

  const writeLocalCustomGlbModels = (models?: CoupleConfig['customGlbModels']) => {
    if (typeof window === 'undefined') return;
    try {
      window.localStorage.setItem(
        CUSTOM_GLB_STORAGE_KEY,
        JSON.stringify({
          pets: models?.pets || {},
          furniture: models?.furniture || {},
        })
      );
    } catch {
      // Ignore storage quota errors
    }
  };

  const readDeviceAuth = (): { unlocked: boolean; role: ViewerRole } => {
    if (typeof window === 'undefined') return { unlocked: false, role: 'samella' };
    try {
      const raw = window.localStorage.getItem(DEVICE_AUTH_STORAGE_KEY);
      if (!raw) return { unlocked: false, role: 'samella' };
      const parsed = JSON.parse(raw) as { unlocked?: boolean; role?: ViewerRole };
      return {
        unlocked: false,
        role: parsed?.role === 'gabriel_spectator' ? 'gabriel_spectator' : 'samella',
      };
    } catch {
      return { unlocked: false, role: 'samella' };
    }
  };

  const initialDeviceAuth = readDeviceAuth();
  const initialLocalGlbModels = readLocalCustomGlbModels();
  // Hydrate immediately from local durable snapshot (always merged monotonically with cloud on boot)
  const initialSnapshotRef = useRef<LocalProgressSnapshot | null>(readLocalProgressSnapshot());
  const initialSnap = initialSnapshotRef.current;
  const restoredBootProgressionRef = useRef(false);
  if (!restoredBootProgressionRef.current && (initialSnap?.playerProgression || initialSnap?.dailyProgress)) {
    restoredBootProgressionRef.current = true;
    applyRemoteProgression(initialSnap.playerProgression, initialSnap.dailyProgress);
  }

  const [journeyStarted, setJourneyStarted] = useState<boolean>(
    Boolean(initialSnap?.journeyStarted ?? savedData?.journeyStarted)
  );
  const [isCloudSynced, setIsCloudSynced] = useState<boolean>(false);
  const [viewerRole, setViewerRole] = useState<ViewerRole>(initialDeviceAuth.role);
  const isSpectator = viewerRole === 'gabriel_spectator';

  const [config, setConfig] = useState<CoupleConfig>(() => {
    const rawCfg = savedData?.config || INITIAL_COUPLE_CONFIG;
    const baseCfg: CoupleConfig = {
      ...rawCfg,
      passcode:
        !rawCfg.passcode || rawCfg.passcode === '1206' || rawCfg.passcode === '1111'
          ? '120623'
          : rawCfg.passcode,
      creatorPasscode:
        !rawCfg.creatorPasscode ||
        rawCfg.creatorPasscode === '2023' ||
        rawCfg.creatorPasscode === '0000'
          ? '2010'
          : rawCfg.creatorPasscode,
    };
    if (!initialLocalGlbModels) return baseCfg;
    return {
      ...baseCfg,
      customGlbModels: {
        pets: {
          ...(baseCfg.customGlbModels?.pets || {}),
          ...(initialLocalGlbModels.pets || {}),
        },
        furniture: {
          ...(baseCfg.customGlbModels?.furniture || {}),
          ...(initialLocalGlbModels.furniture || {}),
        },
      },
    };
  });
  const [coins, setCoins] = useState<number>(initialSnap?.coins ?? savedData?.coins ?? 0);
  const [activeTab, setActiveTabState] = useState<ActiveTab>('inicio');
  const [extendedView, setExtendedViewState] = useState<ExtendedView>('inicio');
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [isSettingsOpen, setIsSettingsOpenState] = useState(false);
  const [isPermissionsModalOpen, setIsPermissionsModalOpen] = useState(false);
  const [isLoggedIn, setIsLoggedInState] = useState<boolean>(initialDeviceAuth.unlocked);
  const [isLoadingDone, setIsLoadingDone] = useState<boolean>(false);
  const [hasSeenIntro] = useState(false);

  const [phrases, setPhrases] = useState<Phrase[]>(() => {
    const base = mergeInitialItems(savedData?.phrases, INITIAL_PHRASES);
    if (!initialSnap?.phrasesState) return base;
    return base.map((p) => ({ ...p, isFavorite: Boolean(initialSnap.phrasesState?.[p.id]) }));
  });
  const [dailyMessages] = useState<DailyMessage[]>(INITIAL_DAILY_MESSAGES);
  const [currentDailyIndex, setCurrentDailyIndex] = useState<number>(
    initialSnap?.currentDailyIndex ?? savedData?.currentDailyIndex ?? 0
  );

  // One-time idempotent backup & controlled reset for pre-existing local data
  const initialLegacyBackup: LegacyResetBackup | undefined = (() => {
    if (initialSnap?.legacyResetBackup) {
      return initialSnap.legacyResetBackup;
    }
    if (savedData?.legacyResetBackup) {
      return savedData.legacyResetBackup as LegacyResetBackup;
    }
    if (savedData && (Array.isArray(savedData.letters) || Array.isArray(savedData.coupleGoals))) {
      return {
        version: 1,
        backedUpAt: new Date().toISOString(),
        letters: Array.isArray(savedData.letters) ? savedData.letters : LEGACY_ARCHIVE_LETTERS,
        coupleGoals: Array.isArray(savedData.coupleGoals) ? savedData.coupleGoals : LEGACY_ARCHIVE_GOALS,
      };
    }
    return undefined;
  })();

  const shouldRunInitialLocalReset = Boolean(savedData && !savedData.legacyResetBackup);

  const [legacyResetBackup, setLegacyResetBackup] = useState<LegacyResetBackup | undefined>(
    initialLegacyBackup
  );

  const [letters, setLetters] = useState<Letter[]>(() => {
    if (initialSnap?.lettersState?.customLetters) {
      return initialSnap.lettersState.customLetters;
    }
    return shouldRunInitialLocalReset ? INITIAL_LETTERS : (savedData?.letters || INITIAL_LETTERS);
  });
  const [selectedLetter, setSelectedLetterState] = useState<Letter | null>(null);

  const [photos, setPhotos] = useState<MemoryPhoto[]>(
    filterRealCouplePhotos(mergeInitialItems(savedData?.photos, INITIAL_PHOTOS))
  );
  const [selectedPhoto, setSelectedPhotoState] = useState<MemoryPhoto | null>(null);

  const [songs, setSongs] = useState<Song[]>(
    mergeInitialItems(savedData?.songs, INITIAL_SONGS)
  );
  const [currentSong, setCurrentSong] = useState<Song | null>(
    savedData?.songs?.[0] || INITIAL_SONGS[0] || null
  );
  const [isPlaying, setIsPlaying] = useState(false);
  const [isShuffle, setIsShuffle] = useState(false);
  const [isLoop, setIsLoop] = useState(false);
  const [playbackTime, setPlaybackTime] = useState(0);

  const [achievements, setAchievements] = useState<Achievement[]>(() => {
    const base = mergeInitialItems(savedData?.achievements, INITIAL_ACHIEVEMENTS);
    if (!initialSnap?.achievementsState) return base;
    return base.map((a) => {
      const st = initialSnap.achievementsState?.[a.id];
      if (!st) return a;
      return {
        ...a,
        unlocked: Boolean(st.unlocked),
        rewardClaimed: Boolean(st.unlocked || st.rewardClaimed),
        unlockedAt: st.unlockedAt ?? a.unlockedAt,
        progress: typeof st.progress === 'number' ? st.progress : a.progress,
      };
    });
  });
  const [storeItems, setStoreItems] = useState<StoreItem[]>(() => {
    const savedMap = new Map<string, StoreItem>(
      Array.isArray(savedData?.storeItems)
        ? savedData.storeItems.map((it) => [it.id, it])
        : []
    );
    return INITIAL_STORE_ITEMS.map((item) => {
      const snapSt = initialSnap?.storeItemsState?.[item.id];
      if (snapSt) {
        return {
          ...item,
          purchased: Boolean(snapSt.purchased),
          redeemed: snapSt.redeemed ?? item.redeemed,
          redeemedAt: snapSt.redeemedAt ?? item.redeemedAt,
          equipped: snapSt.equipped ?? item.equipped,
        };
      }
      const saved = savedMap.get(item.id);
      if (!saved) return item;
      return {
        ...item,
        purchased: Boolean(saved.purchased),
        redeemed: saved.redeemed ?? item.redeemed,
        redeemedAt: saved.redeemedAt ?? item.redeemedAt,
        equipped: saved.equipped ?? item.equipped,
      };
    });
  });
  const [kitten, setKitten] = useState<KittenState>(
    initialSnap?.kitten || savedData?.kitten || INITIAL_KITTEN
  );
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>(
    savedData?.chatMessages || INITIAL_CHAT_MESSAGES
  );
  const [easterEggs, setEasterEggs] = useState<EasterEgg[]>(() => {
    const base = mergeInitialItems(savedData?.easterEggs, INITIAL_EASTER_EGGS);
    if (!initialSnap?.easterEggsState) return base;
    return base.map((egg) => {
      const st = initialSnap.easterEggsState?.[egg.id];
      if (!st) return egg;
      return {
        ...egg,
        discovered: Boolean(st.discovered),
        rewardClaimed: Boolean(st.discovered || st.rewardClaimed),
        discoveredAt: st.discoveredAt ?? egg.discoveredAt,
      };
    });
  });
  const [recentEasterEgg, setRecentEasterEgg] = useState<(EasterEgg & { justDiscovered?: boolean }) | null>(null);

  const [treeWaterCount, setTreeWaterCount] = useState<number>(
    initialSnap?.treeWaterCount ?? savedData?.treeWaterCount ?? 0
  );
  const [treeState, setTreeState] = useState<LoveTreeState>(
    initialSnap?.treeState || savedData?.treeState || INITIAL_TREE_STATE
  );
  const [gameRecords, setGameRecords] = useState<GameRecords>(() => ({
    ...DEFAULT_GAME_RECORDS,
    ...(savedData?.gameRecords || {}),
    ...(initialSnap?.gameRecords || {}),
  }));
  const [customQuizQuestions, setCustomQuizQuestions] = useState<QuizQuestion[]>(
    initialSnap?.customQuizQuestions || savedData?.customQuizQuestions || []
  );
  const [timeCapsules, setTimeCapsules] = useState<TimeCapsuleItem[]>(
    mergeInitialItems(initialSnap?.timeCapsules || savedData?.timeCapsules, INITIAL_TIME_CAPSULES)
  );
  const [coupleGoals, setCoupleGoals] = useState<CoupleGoal[]>(() => {
    if (Array.isArray(initialSnap?.coupleGoals)) return initialSnap.coupleGoals;
    return shouldRunInitialLocalReset ? INITIAL_COUPLE_GOALS : (savedData?.coupleGoals || INITIAL_COUPLE_GOALS);
  });
  const [calendarEvents, setCalendarEvents] = useState<CalendarEvent[]>(
    mergeInitialItems(initialSnap?.calendarEvents || savedData?.calendarEvents, INITIAL_CALENDAR_EVENTS)
  );
  const [dailyWheel, setDailyWheel] = useState<DailyWheelState>(() => ({
    ...INITIAL_DAILY_WHEEL,
    ...(initialSnap?.dailyWheelState || {}),
  }));
  const [lastMysteryChestAt, setLastMysteryChestAt] = useState<number>(
    initialSnap?.lastMysteryChestAt ?? 0
  );
  const [dreamHouse, setDreamHouse] = useState<DreamHouseState>(() => ({
    ...INITIAL_DREAM_HOUSE,
    ...(initialSnap?.dreamHouseState || {}),
    placedFurniture: {
      ...INITIAL_DREAM_HOUSE.placedFurniture,
      ...(initialSnap?.dreamHouseState?.placedFurniture || {}),
    },
    furnitureTransforms: {
      ...(initialSnap?.dreamHouseState?.furnitureTransforms || {}),
    },
  }));
  const dreamHouseRef = useRef(dreamHouse);
  dreamHouseRef.current = dreamHouse;
  const [aquarium, setAquarium] = useState<AquariumState>(() => ({
    ...INITIAL_AQUARIUM_STATE,
    ...(initialSnap?.aquariumState || {}),
  }));
  const [seasonalState, setSeasonalState] = useState<SeasonalState>(() => ({
    ...INITIAL_SEASONAL_STATE,
    ...(initialSnap?.seasonalState || {}),
  }));
  const [missionsState, setMissionsState] = useState<MissionsState>(() => ({
    ...INITIAL_MISSIONS_STATE,
    ...(initialSnap?.missionsState || {}),
  }));
  const [isFloatingChatOpen, setIsFloatingChatOpenState] = useState(false);
  const [unreadChatCount, setUnreadChatCount] = useState(0);
  const [deletedForMeIds, setDeletedForMeIds] = useState<string[]>(() =>
    readLocalStringArray(CHAT_HIDDEN_IDS_KEY)
  );
  const [chatLockConfig, setChatLockConfig] = useState<{ enabled: boolean; customPin: string }>(() =>
    readLocalChatLockConfig()
  );
  const [isChatUnlocked, setIsChatUnlocked] = useState<boolean>(
    () => !readLocalChatLockConfig().enabled
  );
  const chatLockEnabledRef = useRef<boolean>(chatLockConfig.enabled);
  chatLockEnabledRef.current = chatLockConfig.enabled;
  const isChatUnlockedRef = useRef<boolean>(isChatUnlocked);
  isChatUnlockedRef.current = isChatUnlocked;
  const [onlinePeers, setOnlinePeers] = useState<Record<'Gabriel' | 'Samella', boolean>>({
    Gabriel: false,
    Samella: false,
  });
  const [typingPeers, setTypingPeers] = useState<Record<'Gabriel' | 'Samella', boolean>>({
    Gabriel: false,
    Samella: false,
  });
  const [lastSeenPeers, setLastSeenPeers] = useState<Record<'Gabriel' | 'Samella', string | null>>({
    Gabriel: null,
    Samella: null,
  });
  const [incomingCallSignal, setIncomingCallSignal] = useState<CallSignalPayload | null>(null);
  const presenceBridgeRef = useRef<{
    sendTyping: (isTyping: boolean) => void;
    sendCallSignal: (signal: CallSignalPayload) => void;
    sendLovePulse: (pulse: LovePulsePayload) => void;
  }>({
    sendTyping: () => {},
    sendCallSignal: () => {},
    sendLovePulse: () => {},
  });
  const callSignalListenersRef = useRef<Set<(signal: CallSignalPayload) => void>>(new Set());
  const [inAppChatToast, setInAppChatToast] = useState<(ChatMessage & { durationMs?: number }) | null>(null);
  const [notificationPermission, setNotificationPermission] = useState<
    NotificationPermission | 'unsupported'
  >(() => (typeof window !== 'undefined' && 'Notification' in window ? Notification.permission : 'unsupported'));
  const [toastMessage, setToastMessage] = useState<{
    id?: number;
    title?: string;
    text: string;
    icon?: string;
    reward?: number;
    targetView?: ExtendedView;
    durationMs?: number;
  } | null>(null);

  // Google Drive & Auth States
  const [googleUser, setGoogleUser] = useState<User | null>(null);
  const [isGoogleConnected, setIsGoogleConnected] = useState(false);
  const [isDriveSyncing, setIsDriveSyncing] = useState(false);
  const [driveSyncProgress, setDriveSyncProgress] = useState<{ current: number; total: number } | null>(null);
  const [driveSyncError, setDriveSyncError] = useState<string | null>(null);

  const cloudHydratedRef = useRef(false);
  const isApplyingRemoteRef = useRef(false);
  const lastSyncedSignatureRef = useRef<string>('');
  const syncRevisionRef = useRef<number>(initialSnap?.syncRevision ?? 0);
  const legacyStoreItemsStateRef = useRef<CloudWorldPayload['storeItemsState']>({});
  const lastAppliedUpdatedAtMsRef = useRef<number>(initialSnap?.updatedAtMs ?? 0);
  const lastLocalMutationAtMsRef = useRef<number>(
    initialSnap?.pendingCloudSync ? (initialSnap.updatedAtMs || Date.now()) : 0
  );
  const hasPendingLocalSyncRef = useRef<boolean>(Boolean(initialSnap?.pendingCloudSync));
  const consecutiveSyncFailuresRef = useRef<number>(0);
  const lastSyncFailureToastAtRef = useRef<number>(0);
  const lastRefreshAtRef = useRef<number>(0);
  const lastFirestoreRefreshAtRef = useRef<number>(0);
  const hasSubscribedOnceRef = useRef<boolean>(false);
  const refreshCloudWorldRef = useRef<((force?: boolean) => Promise<void>) | null>(null);
  const pendingPersistFnRef = useRef<(() => void) | null>(null);
  const pendingKeepaliveFnRef = useRef<(() => void) | null>(null);
  const [progressionSyncVersion, setProgressionSyncVersion] = useState(0);
  const [cloudRetryTick, setCloudRetryTick] = useState(0);
  const [syncHealth, setSyncHealth] = useState<{
    supabaseOk: boolean | null;
    firestoreOk: boolean | null;
    lastConfirmedAt: number;
    pendingSync: boolean;
    syncRevision: number;
    photosInCloud: number;
    supabaseError: string | null;
    firestoreError: string | null;
  }>({
    supabaseOk: null,
    firestoreOk: null,
    lastConfirmedAt: 0,
    pendingSync: Boolean(initialSnap?.pendingCloudSync),
    syncRevision: initialSnap?.syncRevision ?? 0,
    photosInCloud: 0,
    supabaseError: null,
    firestoreError: null,
  });
  const isFloatingChatOpenRef = useRef(false);
  const extendedViewRef = useRef<ExtendedView>('inicio');
  const viewStackRef = useRef<ExtendedView[]>([]);
  const scrollPositionsRef = useRef<Partial<Record<ExtendedView, number>>>({});
  const selectedPhotoRef = useRef<MemoryPhoto | null>(null);
  selectedPhotoRef.current = selectedPhoto;
  const selectedLetterRef = useRef<Letter | null>(null);
  selectedLetterRef.current = selectedLetter;
  const isDrawerOpenRef = useRef<boolean>(false);
  isDrawerOpenRef.current = isDrawerOpen;
  const isSettingsOpenRef = useRef<boolean>(false);
  isSettingsOpenRef.current = isSettingsOpen;
  const isSpectatorRef = useRef<boolean>(false);
  isSpectatorRef.current = isSpectator;
  const isLoggedInRef = useRef<boolean>(false);
  isLoggedInRef.current = isLoggedIn;
  const syncTimeoutRef = useRef<number | null>(null);
  const toastTimeoutRef = useRef<number | null>(null);
  const chatPopupTimeoutRef = useRef<number | null>(null);
  const lastMysteryChestRef = useRef<number>(lastMysteryChestAt || 0);
  const allowSpectatorWorldSaveRef = useRef<boolean>(false);
  const invalidSkippedIdsRef = useRef<Set<string>>(new Set());
  const saudadePulseRef = useRef<SeasonalState['saudadePulse']>(seasonalState.saudadePulse);
  saudadePulseRef.current = seasonalState.saudadePulse;
  const [saudadeOvertake, setSaudadeOvertake] = useState<SaudadeOvertakeEvent | null>(null);
  const lastSeenOvertakeIdRef = useRef<string | null>(
    (() => {
      try {
        return typeof window !== 'undefined' ? window.localStorage.getItem('nm_seen_saudade_overtake_id') : null;
      } catch {
        return null;
      }
    })()
  );
  const claimedSaudadeWinDateRef = useRef<string | null>(null);
  const lastSaudadeSoundAtRef = useRef<number>(0);
  const lastSaudadeVibrateAtRef = useRef<number>(0);
  const dismissSaudadeOvertake = () => setSaudadeOvertake(null);

  // Synchronous idempotency guards against duplicate/spam diamond claims
  const claimedAchievementIdsRef = useRef<Set<string>>(
    new Set(
      achievements
        .filter((a: Achievement) => a.unlocked || a.rewardClaimed)
        .map((a: Achievement) => a.id)
    )
  );
  const claimedEasterEggIdsRef = useRef<Set<string>>(
    new Set(
      easterEggs
        .filter((e: EasterEgg) => e.discovered || e.rewardClaimed)
        .map((e: EasterEgg) => e.id)
    )
  );
  const claimedLetterIdsRef = useRef<Set<string>>(
    new Set(
      INITIAL_LETTERS
        .filter((l: Letter) => l.read || l.rewardClaimed)
        .map((l: Letter) => l.id)
    )
  );
  const claimedGoalIdsRef = useRef<Set<string>>(
    new Set(
      INITIAL_COUPLE_GOALS
        .filter((g: CoupleGoal) => g.completed || g.rewardClaimed)
        .map((g: CoupleGoal) => g.id)
    )
  );
  const lastWheelSpinRef = useRef<number>(0);
  const petBonusThrottleRef = useRef<Record<string, number>>({});

  const songsRef = useRef<Song[]>(songs);
  songsRef.current = songs;
  const currentSongRef = useRef<Song | null>(currentSong);
  currentSongRef.current = currentSong;
  const isPlayingRef = useRef<boolean>(isPlaying);
  isPlayingRef.current = isPlaying;
  const isShuffleRef = useRef<boolean>(isShuffle);
  isShuffleRef.current = isShuffle;
  const isLoopRef = useRef<boolean>(isLoop);
  isLoopRef.current = isLoop;

  const getSpeciesDisplayName = (petType?: PetType, customName?: string) => {
    if (customName && customName.trim()) return customName.trim();
    const spec = PET_SPECIES_CATALOG.find((s) => s.type === (petType || 'cat'));
    return spec ? spec.name : 'Gatinho';
  };

  const applyCloudPayload = (cloud: CloudWorldPayload, isLiveUpdate = false) => {
    if (!cloud) return;

    const incomingTs =
      typeof cloud.updatedAtMs === 'number' && Number.isFinite(cloud.updatedAtMs)
        ? cloud.updatedAtMs
        : 0;
    const incomingRev =
      typeof cloud.syncRevision === 'number' && Number.isFinite(cloud.syncRevision)
        ? Math.max(0, Math.round(cloud.syncRevision))
        : 0;
    // Never let an older/stale remote snapshot overwrite fresher local or already-applied progress
    if (
      isLiveUpdate &&
      incomingRev > 0 &&
      syncRevisionRef.current > 0 &&
      incomingRev < syncRevisionRef.current
    ) {
      return;
    }
    if (
      isLiveUpdate &&
      !isSpectatorRef.current &&
      hasPendingLocalSyncRef.current &&
      incomingTs <= lastLocalMutationAtMsRef.current &&
      incomingRev <= syncRevisionRef.current
    ) {
      return;
    }
    if (
      isLiveUpdate &&
      incomingTs > 0 &&
      lastAppliedUpdatedAtMsRef.current > 0 &&
      incomingTs < lastAppliedUpdatedAtMsRef.current &&
      incomingRev <= syncRevisionRef.current
    ) {
      return;
    }

    if (isLiveUpdate) {
      isApplyingRemoteRef.current = true;
    }
    if (incomingRev > 0) {
      syncRevisionRef.current = Math.max(syncRevisionRef.current, incomingRev);
      noteRemoteFirestoreMeta(syncRevisionRef.current, incomingTs || undefined);
      noteRemoteSupabaseMeta(syncRevisionRef.current, incomingTs || undefined);
    }
    if (incomingTs > 0) {
      lastAppliedUpdatedAtMsRef.current = Math.max(lastAppliedUpdatedAtMsRef.current, incomingTs);
    }
    if (!isLiveUpdate || incomingTs >= lastLocalMutationAtMsRef.current || incomingRev > syncRevisionRef.current) {
      hasPendingLocalSyncRef.current = false;
    }

    setJourneyStarted(Boolean(cloud.journeyStarted));
    if (cloud.config) {
      const normalizedPasscode =
        !cloud.config.passcode ||
        cloud.config.passcode === '1206' ||
        cloud.config.passcode === '1111'
          ? '120623'
          : cloud.config.passcode;
      const normalizedCreator =
        !cloud.config.creatorPasscode ||
        cloud.config.creatorPasscode === '2023' ||
        cloud.config.creatorPasscode === '0000'
          ? '2010'
          : cloud.config.creatorPasscode;
      const localGlb = readLocalCustomGlbModels();
      const cloudPets = cloud.config.customGlbModels?.pets || {};
      const localPets = localGlb?.pets || {};
      const mergedPets: Partial<Record<PetType, string>> = {};
      const isValidGlbRef = (u?: string) =>
        Boolean(u && u !== 'supabase-synced' && !u.toLowerCase().includes('skfb.ly/'));
      (Object.entries(cloudPets) as [PetType, string | undefined][]).forEach(([petK, val]) => {
        if (isValidGlbRef(val)) mergedPets[petK] = val;
      });
      // Preserve local idb://, data: uploads and locally saved custom URLs
      (Object.entries(localPets) as [PetType, string | undefined][]).forEach(([petK, localVal]) => {
        if (!localVal || !isValidGlbRef(localVal)) return;
        const cloudVal = mergedPets[petK];
        if (
          localVal.startsWith('idb://') ||
          localVal.startsWith('data:') ||
          !cloudVal ||
          cloudVal === INITIAL_COUPLE_CONFIG.customGlbModels?.pets?.[petK]
        ) {
          mergedPets[petK] = localVal;
        }
      });
      const mergedFurniture: Record<string, string> = {};
      Object.entries(cloud.config.customGlbModels?.furniture || {}).forEach(([k, v]) => {
        if (isValidGlbRef(v)) mergedFurniture[k] = v;
      });
      Object.entries(localGlb?.furniture || {}).forEach(([k, v]) => {
        if (isValidGlbRef(v)) mergedFurniture[k] = v;
      });
      setConfig({
        ...INITIAL_COUPLE_CONFIG,
        ...cloud.config,
        passcode: normalizedPasscode,
        creatorPasscode: normalizedCreator,
        customGlbModels: {
          pets: mergedPets,
          furniture: mergedFurniture,
        },
      });
    }
    if (typeof cloud.coins === 'number') setCoins(cloud.coins);
    if (typeof cloud.treeWaterCount === 'number') {
      setTreeWaterCount((prev) =>
        isSpectatorRef.current ? cloud.treeWaterCount : Math.max(prev, cloud.treeWaterCount)
      );
    }
    if (typeof cloud.currentDailyIndex === 'number') {
      setCurrentDailyIndex((prev) =>
        isSpectatorRef.current ? cloud.currentDailyIndex : Math.max(prev, cloud.currentDailyIndex)
      );
    }
    if (typeof cloud.lastMysteryChestAt === 'number') {
      const mergedChestAt = isSpectatorRef.current
        ? cloud.lastMysteryChestAt
        : Math.max(cloud.lastMysteryChestAt, lastMysteryChestRef.current);
      lastMysteryChestRef.current = mergedChestAt;
      setLastMysteryChestAt(mergedChestAt);
    }
    if (cloud.treeState) {
      setTreeState((prev) => {
        if (isSpectatorRef.current) return cloud.treeState;
        const nextLevel = Math.max(prev.level || 1, cloud.treeState.level || 1);
        const nextXp = Math.max(prev.xp || 0, cloud.treeState.xp || 0);
        const base =
          (cloud.treeState.level || 1) >= (prev.level || 1) &&
          (cloud.treeState.xp || 0) >= (prev.xp || 0)
            ? cloud.treeState
            : prev;
        return { ...base, level: nextLevel, xp: nextXp };
      });
    }
    if (cloud.kitten) setKitten(cloud.kitten);
    if (cloud.gameRecords) {
      setGameRecords((prev) =>
        isSpectatorRef.current
          ? { ...DEFAULT_GAME_RECORDS, ...cloud.gameRecords }
          : {
              ...DEFAULT_GAME_RECORDS,
              ...(mergeGameRecords(cloud.gameRecords, prev) || cloud.gameRecords),
            }
      );
    }
    if (cloud.chatMessages && cloud.chatMessages.length > 0) {
      setChatMessages(cloud.chatMessages);
    }

    if (cloud.legacyResetBackup) {
      setLegacyResetBackup(cloud.legacyResetBackup);
      const incomingLetters = cloud.lettersState?.customLetters || [];
      if (incomingLetters.length > 0) {
        setLetters((prev) => {
          const merged = mergeInitialItems(incomingLetters, prev);
          merged.forEach((l) => {
            if (l.read || l.rewardClaimed) claimedLetterIdsRef.current.add(l.id);
          });
          return merged;
        });
      }

      if (Array.isArray(cloud.coupleGoals) && cloud.coupleGoals.length > 0) {
        setCoupleGoals((prev) => {
          const merged = mergeInitialItems(cloud.coupleGoals!, prev);
          merged.forEach((g) => {
            if (g.completed || g.rewardClaimed) claimedGoalIdsRef.current.add(g.id);
          });
          return merged;
        });
      }
    } else {
      const readSet = new Set(cloud.lettersState?.readIds || []);
      const favSet = new Set(cloud.lettersState?.favoriteIds || []);
      const unsealedMap = cloud.lettersState?.unsealedMap || {};
      const archivedClassic = LEGACY_ARCHIVE_LETTERS.map((l) => ({
        ...l,
        read: readSet.has(l.id),
        rewardClaimed: readSet.has(l.id) || l.rewardClaimed,
        isFavorite: favSet.has(l.id),
        unsealedAt: unsealedMap[l.id] || l.unsealedAt,
      }));
      const archivedLetters = [
        ...(cloud.lettersState?.customLetters || []),
        ...archivedClassic,
      ];
      const archivedGoals =
        cloud.coupleGoals && cloud.coupleGoals.length > 0
          ? cloud.coupleGoals
          : LEGACY_ARCHIVE_GOALS;

      const migrationBackup: LegacyResetBackup = {
        version: 1,
        backedUpAt: new Date().toISOString(),
        letters: archivedLetters,
        coupleGoals: archivedGoals,
      };
      setLegacyResetBackup((prev) => prev || migrationBackup);
      // Never wipe existing non-empty letters or couple goals during an update/migration
      if (Array.isArray(cloud.lettersState?.customLetters) && cloud.lettersState.customLetters.length > 0) {
        setLetters((prev) => mergeInitialItems(cloud.lettersState.customLetters, prev));
      }
      if (Array.isArray(cloud.coupleGoals) && cloud.coupleGoals.length > 0) {
        setCoupleGoals((prev) => mergeInitialItems(cloud.coupleGoals!, prev));
      }
    }

    if (cloud.achievementsState) {
      setAchievements((prev) =>
        INITIAL_ACHIEVEMENTS.map((base) => {
          const st = cloud.achievementsState[base.id];
          if (isSpectatorRef.current) {
            if (!st) return { ...base, unlocked: false, rewardClaimed: false, progress: 0 };
            const unlocked = Boolean(st.unlocked);
            const rewardClaimed = Boolean(st.rewardClaimed || unlocked);
            if (rewardClaimed) claimedAchievementIdsRef.current.add(base.id);
            return {
              ...base,
              unlocked,
              rewardClaimed,
              unlockedAt: st.unlockedAt,
              progress: typeof st.progress === 'number' ? st.progress : 0,
            };
          }
          const cur = prev.find((p) => p.id === base.id) || base;
          if (!st) return cur;
          const unlocked = Boolean(cur.unlocked || st.unlocked);
          const rewardClaimed = Boolean(cur.rewardClaimed || st.rewardClaimed || unlocked);
          if (rewardClaimed) claimedAchievementIdsRef.current.add(base.id);
          return {
            ...cur,
            unlocked,
            rewardClaimed,
            unlockedAt: cur.unlockedAt || st.unlockedAt,
            progress: Math.max(cur.progress || 0, st.progress ?? 0),
          };
        })
      );
    }

    if (cloud.storeItemsState) {
      const knownIds = new Set(INITIAL_STORE_ITEMS.map((item) => item.id));
      const preservedLegacy: CloudWorldPayload['storeItemsState'] = {
        ...legacyStoreItemsStateRef.current,
      };
      Object.entries(cloud.storeItemsState).forEach(([id, st]) => {
        if (!knownIds.has(id) && st && (st.purchased || st.redeemed || st.equipped)) {
          preservedLegacy[id] = { ...(preservedLegacy[id] || {}), ...st };
        }
      });
      legacyStoreItemsStateRef.current = preservedLegacy;
      setStoreItems((prev) =>
        INITIAL_STORE_ITEMS.map((base) => {
          const st = cloud.storeItemsState[base.id];
          if (isSpectatorRef.current) {
            if (!st) return base;
            return {
              ...base,
              purchased: Boolean(st.purchased),
              redeemed: Boolean(st.redeemed),
              redeemedAt: st.redeemedAt,
              equipped: st.equipped !== undefined ? st.equipped : base.equipped,
            };
          }
          const cur = prev.find((p) => p.id === base.id) || base;
          if (!st) return cur;
          return {
            ...cur,
            purchased: Boolean(cur.purchased || st.purchased),
            redeemed: Boolean(cur.redeemed || st.redeemed),
            redeemedAt: cur.redeemedAt ?? st.redeemedAt,
            equipped: st.equipped !== undefined ? st.equipped : cur.equipped,
          };
        })
      );
    }

    if (cloud.easterEggsState) {
      setEasterEggs((prev) =>
        INITIAL_EASTER_EGGS.map((base) => {
          const st = cloud.easterEggsState[base.id];
          if (isSpectatorRef.current) {
            if (!st) return { ...base, discovered: false, rewardClaimed: false };
            const discovered = Boolean(st.discovered);
            const rewardClaimed = Boolean(st.rewardClaimed || discovered);
            if (rewardClaimed) claimedEasterEggIdsRef.current.add(base.id);
            return {
              ...base,
              discovered,
              rewardClaimed,
              discoveredAt: st.discoveredAt,
            };
          }
          const cur = prev.find((p) => p.id === base.id) || base;
          if (!st) return cur;
          const discovered = Boolean(cur.discovered || st.discovered);
          const rewardClaimed = Boolean(cur.rewardClaimed || st.rewardClaimed || discovered);
          if (rewardClaimed) claimedEasterEggIdsRef.current.add(base.id);
          return {
            ...cur,
            discovered,
            rewardClaimed,
            discoveredAt: cur.discoveredAt || st.discoveredAt,
          };
        })
      );
    }

    if (cloud.phrasesState) {
      setPhrases((prev) =>
        INITIAL_PHRASES.map((base) => {
          const cur = prev.find((p) => p.id === base.id) || base;
          return {
            ...cur,
            isFavorite: isSpectatorRef.current
              ? Boolean(cloud.phrasesState[base.id])
              : Boolean(cur.isFavorite || cloud.phrasesState[base.id]),
          };
        })
      );
    }

    {
      const deletedSet = new Set(readDeletedPhotoIds());
      const cleanCustomPhotos = filterRealCouplePhotos(cloud.customPhotos || []);
      setPhotos((prev) => {
        const survivingLocal = filterRealCouplePhotos(prev).filter((p) => !deletedSet.has(p.id));
        const withCustom =
          cleanCustomPhotos.length > 0
            ? mergeInitialItems(cleanCustomPhotos, survivingLocal)
            : survivingLocal;
        return filterRealCouplePhotos(mergeInitialItems(withCustom, INITIAL_PHOTOS));
      });
    }

    if (cloud.customSongs && cloud.customSongs.length > 0) {
      setSongs((prev) => {
        const merged = mergeInitialItems(prev, cloud.customSongs);
        const withPrimary = mergeInitialItems(merged, INITIAL_SONGS);
        setCurrentSong((cur) => cur || withPrimary.find((s) => s.id === 'song-te-vivo') || withPrimary[0] || null);
        return withPrimary;
      });
    }

    if (cloud.customQuizQuestions && cloud.customQuizQuestions.length > 0) {
      setCustomQuizQuestions(cloud.customQuizQuestions);
    }

    if (cloud.timeCapsules && cloud.timeCapsules.length > 0) {
      setTimeCapsules((prev) => mergeInitialItems(cloud.timeCapsules, prev));
    }

    if (cloud.calendarEvents && cloud.calendarEvents.length > 0) {
      setCalendarEvents(mergeInitialItems(cloud.calendarEvents, INITIAL_CALENDAR_EVENTS));
    }

    if (cloud.dailyWheelState) {
      const mergedSpinAt = Math.max(
        cloud.dailyWheelState.lastSpinAt || 0,
        lastWheelSpinRef.current
      );
      lastWheelSpinRef.current = mergedSpinAt;
      setDailyWheel({
        ...cloud.dailyWheelState,
        lastSpinAt: mergedSpinAt,
      });
    }

    if (cloud.dreamHouseState) {
      const mergedPlaced = {
        ...INITIAL_DREAM_HOUSE.placedFurniture,
        ...(cloud.dreamHouseState.placedFurniture || {}),
      };
      const unlockedSet = new Set<HouseRoomId>([
        'sala',
        ...(cloud.dreamHouseState.unlockedRooms || []),
      ]);
      (Object.keys(mergedPlaced) as HouseRoomId[]).forEach((roomKey) => {
        if ((mergedPlaced[roomKey] || []).length > 0) {
          unlockedSet.add(roomKey);
        }
      });
      const resolvedUnlocked = Array.from(unlockedSet);
      const safeActive = unlockedSet.has(cloud.dreamHouseState.activeRoom)
        ? cloud.dreamHouseState.activeRoom
        : 'sala';
      setDreamHouse({
        ...INITIAL_DREAM_HOUSE,
        ...cloud.dreamHouseState,
        activeRoom: safeActive,
        unlockedRooms: resolvedUnlocked,
        unlockedFurnitureIds: Array.from(new Set(cloud.dreamHouseState.unlockedFurnitureIds || [])),
        placedFurniture: mergedPlaced,
        furnitureTransforms: {
          ...(cloud.dreamHouseState.furnitureTransforms || {}),
        },
        customColors: {
          ...(cloud.dreamHouseState.customColors || {}),
        },
      });
    }

    if (cloud.aquariumState) {
      setAquarium({
        ...INITIAL_AQUARIUM_STATE,
        ...cloud.aquariumState,
      });
    }

    if (cloud.seasonalState) {
      setSeasonalState((prev) => ({
        ...INITIAL_SEASONAL_STATE,
        ...(mergeSeasonalState(cloud.seasonalState, prev) || cloud.seasonalState),
      }));
    }

    if (cloud.missionsState) {
      setMissionsState((prev) =>
        isSpectatorRef.current
          ? { ...INITIAL_MISSIONS_STATE, ...cloud.missionsState }
          : {
              ...INITIAL_MISSIONS_STATE,
              ...(mergeMissionsState(cloud.missionsState, prev) || cloud.missionsState),
            }
      );
    }

    if (cloud.playerProgression || cloud.dailyProgress) {
      applyRemoteProgression(cloud.playerProgression, cloud.dailyProgress, {
        authoritative: isSpectatorRef.current,
      });
    }

    // Mirror accepted merged cloud snapshot locally so reopening offline or closing the tab keeps progress
    const mirroredSnap: LocalProgressSnapshot = {
      version: 1,
      syncRevision: syncRevisionRef.current,
      updatedAtMs: incomingTs || Date.now(),
      pendingCloudSync: false,
      journeyStarted: Boolean(cloud.journeyStarted),
      coins: typeof cloud.coins === 'number' ? cloud.coins : 0,
      treeWaterCount: typeof cloud.treeWaterCount === 'number' ? cloud.treeWaterCount : 0,
      currentDailyIndex: typeof cloud.currentDailyIndex === 'number' ? cloud.currentDailyIndex : 0,
      lastMysteryChestAt: typeof cloud.lastMysteryChestAt === 'number' ? cloud.lastMysteryChestAt : 0,
      ...(cloud.treeState ? { treeState: cloud.treeState } : {}),
      ...(cloud.kitten ? { kitten: cloud.kitten } : {}),
      ...(cloud.gameRecords ? { gameRecords: { ...DEFAULT_GAME_RECORDS, ...cloud.gameRecords } } : {}),
      ...(cloud.dailyWheelState ? { dailyWheelState: cloud.dailyWheelState } : {}),
      ...(cloud.dreamHouseState ? { dreamHouseState: cloud.dreamHouseState } : {}),
      ...(cloud.aquariumState ? { aquariumState: cloud.aquariumState } : {}),
      ...(cloud.seasonalState ? { seasonalState: cloud.seasonalState } : {}),
      ...(cloud.missionsState ? { missionsState: cloud.missionsState } : {}),
      playerProgression: loadProgressionState(),
      dailyProgress: loadDailyProgress(),
      ...(cloud.achievementsState ? { achievementsState: cloud.achievementsState } : {}),
      ...(cloud.storeItemsState ? { storeItemsState: cloud.storeItemsState } : {}),
      ...(cloud.easterEggsState ? { easterEggsState: cloud.easterEggsState } : {}),
      ...(cloud.phrasesState ? { phrasesState: cloud.phrasesState } : {}),
      ...(cloud.lettersState ? { lettersState: cloud.lettersState } : {}),
      ...(Array.isArray(cloud.coupleGoals) ? { coupleGoals: cloud.coupleGoals } : {}),
      ...(Array.isArray(cloud.calendarEvents) ? { calendarEvents: cloud.calendarEvents } : {}),
      ...(Array.isArray(cloud.timeCapsules) ? { timeCapsules: cloud.timeCapsules } : {}),
      ...(Array.isArray(cloud.customQuizQuestions) ? { customQuizQuestions: cloud.customQuizQuestions } : {}),
      ...(cloud.legacyResetBackup ? { legacyResetBackup: cloud.legacyResetBackup } : {}),
      ...(cloud.launchResetId ? { launchResetId: cloud.launchResetId } : {}),
    };
    writeLocalProgressSnapshot(mirroredSnap);
    recordAutoProgressSnapshot(mirroredSnap, cloud.customPhotos?.length || 0);
  };

  const triggerChatNotificationAlert = (incomingMsg: ChatMessage) => {
    const myExpectedSender = isSpectatorRef.current ? 'me' : 'partner';
    if (incomingMsg.sender === myExpectedSender) return;

    const viewingUnlockedChat =
      (isFloatingChatOpenRef.current || extendedViewRef.current === 'conversas') &&
      (!chatLockEnabledRef.current || isChatUnlockedRef.current);

    if (viewingUnlockedChat) {
      // Auto mark incoming message as read immediately while viewing
      markSupabaseMessagesRead(incomingMsg.sender === 'me' ? 'eu' : 'ela').catch(() => {});
      return;
    }

    setUnreadChatCount((c) => c + 1);

    // Show in-app FiveM-style lateral popup with randomized duration (3.5s – 7.5s)
    if (isLoggedInRef.current) {
      const durationMs = 3500 + Math.floor(Math.random() * 4001);
      setInAppChatToast({ ...incomingMsg, durationMs });
      if (chatPopupTimeoutRef.current) window.clearTimeout(chatPopupTimeoutRef.current);
      chatPopupTimeoutRef.current = window.setTimeout(() => {
        setInAppChatToast(null);
        chatPopupTimeoutRef.current = null;
      }, durationMs);
    }

    // Fire native browser Notification with zero sender/message content leakage
    if (typeof window !== 'undefined' && 'Notification' in window && Notification.permission === 'granted') {
      try {
        const notif = new Notification('Nosso Mundo', {
          body: 'Você recebeu uma nova mensagem privada.',
        });
        window.setTimeout(() => notif.close(), 4500);
      } catch {
        // Ignore browser notification errors in restricted iframes
      }
    }
  };

  // Hydrate from Supabase on initial boot & subscribe for live Realtime sync between devices
  useEffect(() => {
    let active = true;
    let unsubscribeWorldLive: (() => void) | null = null;
    let unsubscribeFirestoreLive: (() => void) | null = null;
    let unsubscribeMessagesLive: (() => void) | null = null;
    let unsubscribePhotosLive: (() => void) | null = null;
    let unsubscribeSongsLive: (() => void) | null = null;

    const pickFreshestWorld = (
      supaWorld: CloudWorldPayload | null,
      fireWorld: CloudWorldPayload | null
    ): CloudWorldPayload | null => mergeCloudWorlds(supaWorld, fireWorld);

    const refreshCloudWorld = async (force = false) => {
      const now = Date.now();
      if (!force && now - lastRefreshAtRef.current < 1500) return;
      lastRefreshAtRef.current = now;
      try {
        // Sempre consulta Supabase e, quando necessário (ou a cada 5 min), compara com Firestore para poupar cota diária sem perder proteção
        const supaWorld = isSupabaseConfigured ? await loadSupabaseWorld().catch(() => null) : null;
        const shouldCheckFirestore =
          !supaWorld || force || now - lastFirestoreRefreshAtRef.current >= 5 * 60_000;
        let backupWorld: CloudWorldPayload | null = null;
        if (shouldCheckFirestore) {
          lastFirestoreRefreshAtRef.current = now;
          backupWorld = await loadCloudWorld().catch(() => null);
        }
        if (!active) return;
        const freshest = pickFreshestWorld(supaWorld, backupWorld);
        if (freshest) {
          applyCloudPayload(freshest, true);
        }
      } catch {
        // Ignore transient offline errors on resume
      }
    };

    refreshCloudWorldRef.current = refreshCloudWorld;

    let migrationStarted = false;
    const migrateInlinePhotosToStorage = async (sourcePhotos: MemoryPhoto[]) => {
      if (migrationStarted || !active) return;
      const inlineTargets = sourcePhotos.filter(
        (p) => p && !INITIAL_PHOTO_IDS.has(p.id) && p.url?.startsWith('data:image/')
      );
      if (inlineTargets.length === 0) return;
      migrationStarted = true;
      try {
        const readiness = await checkSupabasePhotosReady();
        if (!active || !readiness.tableReady || !readiness.bucketReady) {
          return;
        }
        // Migra em lotes pequenos (2 por vez) sem nunca apagar o original antes da confirmação
        for (let i = 0; i < inlineTargets.length; i += 2) {
          if (!active) break;
          const chunk = inlineTargets.slice(i, i + 2);
          const results = await Promise.all(
            chunk.map((photo) => ensurePhotoSyncedToSupabase(photo, 'Casal'))
          );
          if (!active) break;
          const migratedMap = new Map<string, MemoryPhoto>();
          results.forEach((res) => {
            if (res.ok && res.uploadedToStorage && res.syncedPhoto.url.startsWith('http')) {
              migratedMap.set(res.syncedPhoto.id, res.syncedPhoto);
              dequeuePendingPhoto(res.syncedPhoto.id);
            }
          });
          if (migratedMap.size > 0) {
            setPhotos((prev) => prev.map((p) => migratedMap.get(p.id) || p));
          }
        }
      } catch {
        // Mantém fotos intactas em couple_worlds / localStorage caso falhe
      }
    };

    const bootstrapCloud = async () => {
      try {
        // Consulta Supabase e o documento principal do Firestore em paralelo (1 leitura só no Firestore)
        lastFirestoreRefreshAtRef.current = Date.now();
        const [supaWorld, supaMessages, supaPhotos, supaSongs, fireWorld] = await Promise.all([
          isSupabaseConfigured ? loadSupabaseWorld().catch(() => null) : Promise.resolve(null),
          isSupabaseConfigured ? loadSupabaseMessages().catch(() => [] as ChatMessage[]) : Promise.resolve([] as ChatMessage[]),
          isSupabaseConfigured ? loadSupabasePhotos().catch(() => [] as MemoryPhoto[]) : Promise.resolve([] as MemoryPhoto[]),
          isSupabaseConfigured ? loadSupabaseSongs().catch(() => [] as Song[]) : Promise.resolve([] as Song[]),
          loadCloudWorld().catch(() => null),
        ]);
        if (!active) return;

        // Lê a subcoleção /photos do Firestore apenas quando o Supabase não retornou fotos (evita até 120 leituras/boot)
        const supaHasPhotos = Boolean(
          (supaPhotos && supaPhotos.length > 0) ||
            (supaWorld?.customPhotos && supaWorld.customPhotos.length > 0)
        );
        const cloudPhotos: MemoryPhoto[] = supaHasPhotos
          ? []
          : await loadCloudPhotos().catch(() => [] as MemoryPhoto[]);
        if (!active) return;

        // NEVER auto-reset on open! Only Gabriel's manual "Zerar para lançamento" button resets progress.
        const freshestWorld = pickFreshestWorld(supaWorld, fireWorld);
        const supaRev = supaWorld?.syncRevision || 0;
        const fireRev = fireWorld?.syncRevision || 0;
        const supabaseIsBehindFirestore = Boolean(
          isSupabaseConfigured &&
            fireWorld &&
            (!supaWorld ||
              fireRev > supaRev ||
              (fireRev === supaRev && (fireWorld.updatedAtMs || 0) > (supaWorld.updatedAtMs || 0) + 2000))
        );
        const firestoreIsBehindSupabase = Boolean(
          supaWorld &&
            (!fireWorld ||
              supaRev > fireRev ||
              (supaRev === fireRev && (supaWorld.updatedAtMs || 0) > (fireWorld.updatedAtMs || 0) + 2000))
        );
        const localSnap = readLocalProgressSnapshot();
        const cloudTs = freshestWorld?.updatedAtMs || 0;
        const cloudRev = freshestWorld?.syncRevision || 0;
        const localIsNewerOrUnsynced = Boolean(
          !isSpectatorRef.current &&
            localSnap &&
            (localSnap.pendingCloudSync ||
              !freshestWorld ||
              (localSnap.syncRevision || 0) > cloudRev ||
              ((localSnap.syncRevision || 0) === cloudRev &&
                localSnap.updatedAtMs > 0 &&
                localSnap.updatedAtMs > cloudTs))
        );

        if (localIsNewerOrUnsynced && localSnap) {
          // NEVER skip cloud state blindly: merge cloud progress non-destructively so local
          // tabs/deploys can never erase achievements, XP, level, missions, or diamonds stored in the DB.
          if (freshestWorld) {
            const localAsPayload: CloudWorldPayload = {
              ...freshestWorld,
              journeyStarted: Boolean(localSnap.journeyStarted || freshestWorld.journeyStarted),
              coins:
                (localSnap.syncRevision || 0) > cloudRev ||
                (localSnap.updatedAtMs > cloudTs && localSnap.journeyStarted)
                  ? localSnap.coins
                  : Math.max(localSnap.coins, freshestWorld.coins || 0),
              treeWaterCount: Math.max(localSnap.treeWaterCount || 0, freshestWorld.treeWaterCount || 0),
              currentDailyIndex: Math.max(localSnap.currentDailyIndex || 0, freshestWorld.currentDailyIndex || 0),
              lastMysteryChestAt: Math.max(localSnap.lastMysteryChestAt || 0, freshestWorld.lastMysteryChestAt || 0),
              ...(localSnap.treeState ? { treeState: localSnap.treeState } : {}),
              ...(localSnap.kitten ? { kitten: localSnap.kitten } : {}),
              ...(localSnap.dailyWheelState ? { dailyWheelState: localSnap.dailyWheelState } : {}),
              ...(localSnap.dreamHouseState ? { dreamHouseState: localSnap.dreamHouseState } : {}),
              ...(localSnap.aquariumState ? { aquariumState: localSnap.aquariumState } : {}),
              ...(localSnap.seasonalState ? { seasonalState: localSnap.seasonalState } : {}),
              ...(localSnap.gameRecords ? { gameRecords: localSnap.gameRecords } : {}),
              ...(localSnap.missionsState ? { missionsState: localSnap.missionsState } : {}),
              ...(localSnap.playerProgression ? { playerProgression: localSnap.playerProgression } : {}),
              ...(localSnap.dailyProgress ? { dailyProgress: localSnap.dailyProgress } : {}),
              ...(localSnap.achievementsState ? { achievementsState: localSnap.achievementsState } : {}),
              ...(localSnap.storeItemsState ? { storeItemsState: localSnap.storeItemsState } : {}),
              ...(localSnap.easterEggsState ? { easterEggsState: localSnap.easterEggsState } : {}),
              ...(localSnap.phrasesState ? { phrasesState: localSnap.phrasesState } : {}),
              ...(localSnap.lettersState ? { lettersState: localSnap.lettersState } : {}),
              ...(localSnap.coupleGoals ? { coupleGoals: localSnap.coupleGoals } : {}),
              ...(localSnap.calendarEvents ? { calendarEvents: localSnap.calendarEvents } : {}),
              ...(localSnap.timeCapsules ? { timeCapsules: localSnap.timeCapsules } : {}),
              ...(localSnap.customQuizQuestions ? { customQuizQuestions: localSnap.customQuizQuestions } : {}),
              syncRevision: Math.max(localSnap.syncRevision || 0, cloudRev),
              updatedAtMs: Math.max(localSnap.updatedAtMs || 0, cloudTs),
            };
            const merged = mergeCloudWorlds(localAsPayload, freshestWorld);
            if (merged) {
              applyCloudPayload(merged, false);
            }
          }
          // Re-upload the complete merged state to Supabase + Firestore backup
          hasPendingLocalSyncRef.current = true;
          lastLocalMutationAtMsRef.current = Math.max(
            lastLocalMutationAtMsRef.current,
            localSnap.updatedAtMs || Date.now()
          );
          lastSyncedSignatureRef.current = '';
          clearLastSavedWorldSignature();
          setCloudRetryTick((t) => t + 1);
        } else if (freshestWorld) {
          applyCloudPayload(freshestWorld, !supabaseIsBehindFirestore && !firestoreIsBehindSupabase);
          if ((supabaseIsBehindFirestore || firestoreIsBehindSupabase) && !isSpectatorRef.current) {
            // Auto-heal whichever database lagged behind with the fresher merged cloud snapshot
            hasPendingLocalSyncRef.current = true;
            lastSyncedSignatureRef.current = '';
            clearLastSavedWorldSignature();
            setCloudRetryTick((t) => t + 1);
          }
          if (freshestWorld.launchResetId) {
            try {
              window.localStorage.setItem(LAUNCH_RESET_SENTINEL_KEY, freshestWorld.launchResetId);
            } catch {
              // ignore storage errors
            }
          }
        }

        const combinedRealPhotos = filterRealCouplePhotos([
          ...(supaPhotos || []),
          ...(cloudPhotos || []),
        ]);
        setPhotos((prev) =>
          filterRealCouplePhotos(
            mergeInitialItems(
              combinedRealPhotos.length > 0
                ? mergeInitialItems(combinedRealPhotos, filterRealCouplePhotos(prev))
                : filterRealCouplePhotos(prev),
              INITIAL_PHOTOS
            )
          )
        );
        const totalProtectedPhotos = filterRealCouplePhotos([
          ...(freshestWorld?.customPhotos || []),
          ...combinedRealPhotos,
          ...INITIAL_PHOTOS,
        ]).length;
        setSyncHealth((prev) => ({
          ...prev,
          supabaseOk: isSupabaseConfigured ? Boolean(supaWorld) : null,
          firestoreOk: Boolean(fireWorld),
          lastConfirmedAt: freshestWorld?.updatedAtMs || prev.lastConfirmedAt || 0,
          pendingSync: Boolean(localIsNewerOrUnsynced || supabaseIsBehindFirestore || firestoreIsBehindSupabase),
          syncRevision: syncRevisionRef.current,
          photosInCloud: totalProtectedPhotos,
          supabaseError: getSupabaseSyncStatus().lastError,
          firestoreError: getFirestoreSyncStatus().lastError,
        }));

        if (supaSongs && supaSongs.length > 0) {
          setSongs((prev) => {
            const merged = mergeInitialItems(supaSongs, prev);
            const withPrimary = mergeInitialItems(INITIAL_SONGS, merged);
            setCurrentSong((cur) => cur || withPrimary.find((s) => s.id === 'song-te-vivo') || withPrimary[0] || null);
            return withPrimary;
          });
        }

        if (supaMessages && supaMessages.length > 0) {
          setChatMessages(supaMessages);
        }

        const pendingPhotos = readPendingPhotosQueue();
        if (pendingPhotos.length > 0) {
          setPhotos((prev) => mergeInitialItems(filterRealCouplePhotos(pendingPhotos), filterRealCouplePhotos(prev)));
        }
        const pendingSongs = readPendingSongsQueue();
        if (pendingSongs.length > 0) {
          setSongs((prev) => mergeInitialItems(pendingSongs, prev));
        }
        flushPendingMediaQueue();

        // Se houver fotos reais inline em couple_worlds e o Storage/couple_photos estiverem prontos, migra com segurança
        const worldInlinePhotos = filterRealCouplePhotos(freshestWorld?.customPhotos || []);
        if (isSupabaseConfigured && worldInlinePhotos.length > 0 && !isSpectatorRef.current) {
          void migrateInlinePhotosToStorage(worldInlinePhotos);
        }

        setIsCloudSynced(true);
      } catch (err) {
        console.warn('Sincronização inicial aguardando:', err);
      } finally {
        cloudHydratedRef.current = true;
        if (active) {
          if (isSupabaseConfigured) {
            unsubscribeWorldLive = subscribeSupabaseWorld(
              (remoteWorld) => {
                if (!active || !cloudHydratedRef.current) return;
                applyCloudPayload(remoteWorld, true);
              },
              (status) => {
                if (status === 'SUBSCRIBED') {
                  if (hasSubscribedOnceRef.current) {
                    // Catch up any events missed while Android backgrounded or offline
                    refreshCloudWorld(true);
                  } else {
                    hasSubscribedOnceRef.current = true;
                  }
                }
              }
            );
          } else {
            // Firestore listener só entra se o Supabase não estiver configurado (poupa cota diária gratuita)
            unsubscribeFirestoreLive = subscribeCloudWorld((remoteWorld) => {
              if (!active || !cloudHydratedRef.current) return;
              applyCloudPayload(remoteWorld, true);
            });
          }
          unsubscribeMessagesLive = subscribeSupabaseMessages(
            (incomingMsg) => {
              if (!active) return;
              setChatMessages((prev) => {
                if (prev.some((m) => m.id === incomingMsg.id)) return prev;
                return [...prev, incomingMsg];
              });
              triggerChatNotificationAlert(incomingMsg);
            },
            (updatedMsg) => {
              if (!active) return;
              setChatMessages((prev) =>
                prev.map((m) => (m.id === updatedMsg.id ? updatedMsg : m))
              );
            },
            (deletedMsgId) => {
              if (!active) return;
              setChatMessages((prev) => prev.filter((m) => m.id !== deletedMsgId));
            }
          );
          unsubscribePhotosLive = subscribeSupabasePhotos((remotePhotos, eventType, deletedId) => {
            if (!active) return;
            if (eventType === 'DELETE' && deletedId) {
              recordDeletedPhotoId(deletedId);
              setPhotos((prev) => prev.filter((p) => p.id !== deletedId));
              return;
            }
            if (!remotePhotos.length) return;
            const cleanRemote = filterRealCouplePhotos(remotePhotos);
            if (!cleanRemote.length) return;
            setPhotos((prev) =>
              filterRealCouplePhotos(
                mergeInitialItems(
                  mergeInitialItems(cleanRemote, filterRealCouplePhotos(prev)),
                  INITIAL_PHOTOS
                )
              )
            );
          });
          unsubscribeSongsLive = subscribeSupabaseSongs((remoteSongs) => {
            if (!active || !remoteSongs.length) return;
            setSongs((prev) => {
              const merged = mergeInitialItems(remoteSongs, prev);
              const withPrimary = mergeInitialItems(INITIAL_SONGS, merged);
              setCurrentSong((cur) => cur || withPrimary.find((s) => s.id === 'song-te-vivo') || withPrimary[0] || null);
              return withPrimary;
            });
          });
        }
      }
    };

    const flushPendingMediaQueue = () => {
      const pendingPhotos = readPendingPhotosQueue();
      pendingPhotos.forEach((photo) => {
        if (!photo.url || photo.url.startsWith('idb://')) return;
        ensurePhotoSyncedToSupabase(photo, isSpectatorRef.current ? 'Gabriel' : 'Samella')
          .catch(() => ({
            ok: false,
            syncedPhoto: photo,
            uploadedToStorage: false,
          }))
          .then(async (res) => {
            const bestPhoto = res.syncedPhoto;
            if (res.uploadedToStorage && bestPhoto.url.startsWith('http')) {
              setPhotos((prev) => prev.map((p) => (p.id === bestPhoto.id ? bestPhoto : p)));
            }
            // Grava no cofre do Firestore uma única vez, já com a melhor URL (HTTP se subiu pro Storage)
            const firePhotoOk =
              bestPhoto.url && !bestPhoto.url.startsWith('idb://') && bestPhoto.url.length <= 740_000
                ? await saveCloudPhoto(bestPhoto).catch(() => false)
                : false;
            if (res.ok || firePhotoOk) {
              dequeuePendingPhoto(photo.id);
            }
          });
      });

      const pendingSongs = readPendingSongsQueue();
      pendingSongs.forEach((song) => {
        if (song.audioUrl?.startsWith('idb://')) return;
        upsertSupabaseSong(song)
          .then((ok) => {
            if (ok) dequeuePendingSong(song.id);
          })
          .catch(() => {});
      });
    };

    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible') {
        if (hasPendingLocalSyncRef.current) {
          pendingPersistFnRef.current?.();
          setCloudRetryTick((t) => t + 1);
        }
        flushPendingMediaQueue();
        refreshCloudWorld(false);
      } else if (document.visibilityState === 'hidden') {
        pendingKeepaliveFnRef.current?.();
        pendingPersistFnRef.current?.();
      }
    };
    const handleFocus = () => {
      if (hasPendingLocalSyncRef.current) {
        pendingPersistFnRef.current?.();
        setCloudRetryTick((t) => t + 1);
      }
      refreshCloudWorld(false);
    };
    const handleOnline = () => {
      pendingPersistFnRef.current?.();
      if (hasPendingLocalSyncRef.current) {
        setCloudRetryTick((t) => t + 1);
      }
      flushPendingMediaQueue();
      refreshCloudWorld(true);
    };
    const handlePageHide = () => {
      pendingKeepaliveFnRef.current?.();
      pendingPersistFnRef.current?.();
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    window.addEventListener('focus', handleFocus);
    window.addEventListener('online', handleOnline);
    window.addEventListener('pagehide', handlePageHide);

    const spectatorPollId = window.setInterval(() => {
      if (!active || !isSpectatorRef.current || !isLoggedInRef.current) return;
      if (document.visibilityState !== 'visible') return;
      void refreshCloudWorld(false);
    }, 12_000);

    bootstrapCloud();
    return () => {
      active = false;
      refreshCloudWorldRef.current = null;
      window.clearInterval(spectatorPollId);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      window.removeEventListener('focus', handleFocus);
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('pagehide', handlePageHide);
      if (unsubscribeWorldLive) unsubscribeWorldLive();
      if (unsubscribeFirestoreLive) unsubscribeFirestoreLive();
      if (unsubscribeMessagesLive) unsubscribeMessagesLive();
      if (unsubscribePhotosLive) unsubscribePhotosLive();
      if (unsubscribeSongsLive) unsubscribeSongsLive();
    };
  }, []);

  // Trigger cloud save immediately whenever Samella earns XP, levels up, or advances a daily mission
  useEffect(() => {
    return subscribeLocalProgressionMutations(() => {
      if (isSpectatorRef.current) return;
      setJourneyStarted(true);
      setProgressionSyncVersion((v) => v + 1);
    });
  }, []);

  // Track Realtime Online Presence, Typing, Last Seen & WebRTC Call Signaling after unlock
  useEffect(() => {
    if (!isLoggedIn) return;
    const myPresenceRole = viewerRole === 'gabriel_spectator' ? 'Gabriel' : 'Samella';
    const bridge = subscribeChatPresence(
      myPresenceRole,
      setOnlinePeers,
      setTypingPeers,
      setLastSeenPeers,
      (signal) => {
        if (signal.type === 'offer') {
          setIncomingCallSignal(signal);
        }
        callSignalListenersRef.current.forEach((cb) => {
          try {
            cb(signal);
          } catch {
            // ignore listener errors
          }
        });
      },
      (pulse: LovePulsePayload) => {
        if (pulse.from === myPresenceRole) return;
        soundEngine.playHeartPop();
        if (typeof navigator !== 'undefined' && 'vibrate' in navigator) {
          try {
            navigator.vibrate([90, 60, 120]);
          } catch {
            // ignore vibrate restrictions
          }
        }
        triggerHeartExplosion(0.5, 0.35);
        const pulseTitle = pulse.title || 'Saudade';
        if (pulseTitle === 'Ultrapassagem!') {
          const matchScore = (pulse.text || '').match(/com\s+(\d+)\s+ponto/i);
          const parsedScore = matchScore ? Number(matchScore[1]) : 0;
          const overtakeId = pulse.id || `ot-${Date.now()}`;
          if (overtakeId !== lastSeenOvertakeIdRef.current && parsedScore > 0) {
            lastSeenOvertakeIdRef.current = overtakeId;
            try {
              window.localStorage.setItem('nm_seen_saudade_overtake_id', overtakeId);
            } catch {
              // ignore storage restrictions
            }
            setSaudadeOvertake({
              id: overtakeId,
              by: pulse.from,
              score: parsedScore,
              at: pulse.sentAt || new Date().toISOString(),
            });
          }
          return;
        }
        const targetView: ExtendedView =
          pulseTitle === 'Rolê sugerido'
            ? 'metas'
            : pulseTitle === 'Compra na Loja' || pulseTitle === 'Vale Resgatado'
            ? 'loja'
            : pulseTitle === 'Novo Nível!'
            ? 'perfil'
            : pulseTitle === 'Conquista'
            ? 'conquistas'
            : pulseTitle === 'Missão Concluída'
            ? 'missoes'
            : pulseTitle === 'Nova Pérola'
            ? 'perolas'
            : pulseTitle === 'Pergunta do Dia'
            ? 'perguntas'
            : 'inicio';
        showToast(pulse.text, pulseTitle === 'Compra na Loja' || pulseTitle === 'Vale Resgatado' ? 'gift' : pulseTitle === 'Novo Nível!' ? 'sparkles' : 'heart', undefined, {
          title: pulseTitle,
          targetView,
        });
      }
    );
    presenceBridgeRef.current = {
      sendTyping: bridge.sendTyping,
      sendCallSignal: bridge.sendCallSignal,
      sendLovePulse: bridge.sendLovePulse,
    };
    return () => {
      bridge.unsubscribe();
      presenceBridgeRef.current = {
        sendTyping: () => {},
        sendCallSignal: () => {},
        sendLovePulse: () => {},
      };
    };
  }, [isLoggedIn, viewerRole]);

  // Auto-open device permissions prompt once per device when Samella unlocks
  useEffect(() => {
    if (!isLoggedIn || isSpectator || typeof window === 'undefined') return;
    try {
      const dismissed = window.localStorage.getItem(DEVICE_PERM_PROMPT_KEY);
      if (!dismissed) {
        const timer = window.setTimeout(() => {
          setIsPermissionsModalOpen(true);
        }, 1200);
        return () => window.clearTimeout(timer);
      }
    } catch {
      // Ignore storage failures
    }
  }, [isLoggedIn, isSpectator]);

  // Init Google Auth listener (Drive auto-sync intentionally disabled — gallery uses couple photos only)
  useEffect(() => {
    const unsubscribe = initAuth(
      (user) => {
        setGoogleUser(user);
        setIsGoogleConnected(true);
      },
      () => {
        setGoogleUser(null);
        setIsGoogleConnected(false);
      }
    );
    return () => unsubscribe();
  }, []);

  const syncDrivePhotosWithToken = async (token: string) => {
    try {
      setIsDriveSyncing(true);
      setDriveSyncProgress(null);
      setDriveSyncError(null);
      const drivePhotos = await fetchDriveFolderPhotos(
        TARGET_DRIVE_FOLDER_ID,
        token,
        (current, total) => setDriveSyncProgress({ current, total })
      );
      if (drivePhotos && drivePhotos.length > 0) {
        setPhotos((prev) => {
          const nonDrive = prev.filter((p) => !p.id.startsWith('drive-') && p.sourceType !== 'drive');
          return mergeInitialItems(drivePhotos, nonDrive);
        });
        await saveCloudPhotosBatch(drivePhotos);
        soundEngine.playSparkle();
        showToast(`${drivePhotos.length} fotos do Drive salvas para vocês dois!`, 'camera', 20);
      } else {
        showToast('Nenhuma imagem encontrada na pasta do Drive.', 'image');
      }
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Erro ao sincronizar pasta do Google Drive';
      console.warn('Sync drive folder notice:', err);
      setDriveSyncError(msg);
      showToast('Erro ao sincronizar fotos do Google Drive.', 'bell');
    } finally {
      setIsDriveSyncing(false);
      setDriveSyncProgress(null);
    }
  };

  const connectGoogleDrive = async () => {
    try {
      setIsDriveSyncing(true);
      setDriveSyncError(null);
      const result = await googleSignIn();
      if (result) {
        setGoogleUser(result.user);
        setIsGoogleConnected(true);
        await syncDrivePhotosWithToken(result.accessToken);
        soundEngine.playSparkle();
        showToast('Google Drive conectado com sucesso! ♡', 'sparkles');
      }
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Não foi possível conectar ao Google Drive';
      console.error('Google drive sign in failed:', err);
      setDriveSyncError(msg);
      showToast('Erro ao conectar Google Drive. Tente novamente.', 'bell');
    } finally {
      setIsDriveSyncing(false);
    }
  };

  const disconnectGoogleDrive = async () => {
    await googleLogout();
    setGoogleUser(null);
    setIsGoogleConnected(false);
    showToast('Google Drive desconectado.', 'heart');
  };

  const syncDrivePhotos = async () => {
    const token = await getAccessToken();
    if (!token) {
      await connectGoogleDrive();
      return;
    }
    await syncDrivePhotosWithToken(token);
  };

  // Persist world progress synchronously to localStorage (never lost on instant close) + dual-write to Supabase & Firestore
  useEffect(() => {
    // Wait until initial cloud boot finishes merging before writing back to Supabase/Firestore
    if (!cloudHydratedRef.current) return;
    if (!journeyStarted && !allowSpectatorWorldSaveRef.current) return;
    if (isSpectator && !allowSpectatorWorldSaveRef.current) return;
    const isSpectatorSharedWrite = Boolean(isSpectator && allowSpectatorWorldSaveRef.current);
    if (allowSpectatorWorldSaveRef.current) {
      allowSpectatorWorldSaveRef.current = false;
    }

    const mutationTs = Date.now();
    const saveInput = {
      journeyStarted,
      coins,
      treeWaterCount,
      currentDailyIndex,
      config,
      treeState,
      kitten,
      letters,
      achievements,
      storeItems,
      easterEggs,
      phrases,
      chatMessages,
      gameRecords,
      photos,
      songs,
      customQuizQuestions,
      timeCapsules,
      coupleGoals,
      calendarEvents,
      dailyWheelState: dailyWheel,
      lastMysteryChestAt,
      dreamHouseState: dreamHouse,
      aquariumState: aquarium,
      seasonalState,
      missionsState,
      playerProgression: loadProgressionState(),
      dailyProgress: loadDailyProgress(),
      legacyResetBackup,
      launchResetId: CURRENT_LAUNCH_RESET_ID,
      syncRevision: syncRevisionRef.current,
      updatedAtMs: mutationTs,
      initialPhotoIds: INITIAL_PHOTO_IDS,
      initialSongIds: INITIAL_SONG_IDS,
      legacyStoreItemsState: legacyStoreItemsStateRef.current,
    };

    const nextSignature = buildWorldSignature(saveInput);

    if (isApplyingRemoteRef.current) {
      isApplyingRemoteRef.current = false;
      if (!hasPendingLocalSyncRef.current) {
        lastSyncedSignatureRef.current = nextSignature;
        pendingPersistFnRef.current = null;
        pendingKeepaliveFnRef.current = null;
        return;
      }
    }

    if (
      !isSpectatorSharedWrite &&
      !hasPendingLocalSyncRef.current &&
      (nextSignature === lastSyncedSignatureRef.current ||
        nextSignature === getLastSavedWorldSignature())
    ) {
      return;
    }

    // Advance monotonic revision on every real local mutation so older tabs/builds can never overwrite it
    const nextRev = Math.max(
      syncRevisionRef.current,
      getSupabaseSyncStatus().knownRevision,
      getFirestoreSyncStatus().knownRevision
    ) + 1;
    if (!isSpectatorSharedWrite) {
      syncRevisionRef.current = nextRev;
    }
    saveInput.syncRevision = nextRev;

    // Build compact snapshot and persist SYNCHRONOUSLY before any async cloud call
    const snapAchievements: LocalProgressSnapshot['achievementsState'] = {};
    achievements.forEach((a) => {
      if (a.unlocked || a.rewardClaimed || a.progress > 0) {
        snapAchievements[a.id] = {
          unlocked: a.unlocked,
          progress: a.progress,
          ...(a.unlockedAt ? { unlockedAt: a.unlockedAt } : {}),
          ...(a.unlocked || a.rewardClaimed ? { rewardClaimed: true } : {}),
        };
      }
    });
    const snapStore: LocalProgressSnapshot['storeItemsState'] = {
      ...legacyStoreItemsStateRef.current,
    };
    storeItems.forEach((item) => {
      if (item.purchased || item.redeemed || item.equipped) {
        snapStore[item.id] = {
          purchased: item.purchased,
          ...(item.redeemed !== undefined ? { redeemed: item.redeemed } : {}),
          ...(item.redeemedAt ? { redeemedAt: item.redeemedAt } : {}),
          ...(item.equipped !== undefined ? { equipped: item.equipped } : {}),
        };
      }
    });
    const snapEggs: LocalProgressSnapshot['easterEggsState'] = {};
    easterEggs.forEach((e) => {
      if (e.discovered || e.rewardClaimed) {
        snapEggs[e.id] = {
          discovered: true,
          rewardClaimed: true,
          ...(e.discoveredAt ? { discoveredAt: e.discoveredAt } : {}),
        };
      }
    });
    const snapPhrases: Record<string, boolean> = {};
    phrases.forEach((p) => {
      if (p.isFavorite) snapPhrases[p.id] = true;
    });

    if (!isSpectatorSharedWrite) {
      hasPendingLocalSyncRef.current = true;
      lastLocalMutationAtMsRef.current = Math.max(lastLocalMutationAtMsRef.current, mutationTs);
      const localSnapshot: LocalProgressSnapshot = {
        version: 1,
        syncRevision: nextRev,
        updatedAtMs: mutationTs,
        pendingCloudSync: true,
        journeyStarted: Boolean(journeyStarted),
        coins: Math.max(0, Math.round(Number.isFinite(coins) ? coins : 0)),
        treeWaterCount,
        currentDailyIndex,
        lastMysteryChestAt,
        treeState,
        kitten,
        gameRecords,
        dailyWheelState: dailyWheel,
        dreamHouseState: dreamHouse,
        aquariumState: aquarium,
        seasonalState,
        missionsState,
        playerProgression: loadProgressionState(),
        dailyProgress: loadDailyProgress(),
        achievementsState: snapAchievements,
        storeItemsState: snapStore,
        easterEggsState: snapEggs,
        phrasesState: snapPhrases,
        lettersState: {
          readIds: letters.filter((l) => l.read).map((l) => l.id),
          favoriteIds: letters.filter((l) => l.isFavorite).map((l) => l.id),
          unsealedMap: letters.reduce<Record<string, string>>((acc, l) => {
            if (l.unsealedAt) acc[l.id] = l.unsealedAt;
            return acc;
          }, {}),
          customLetters: letters.slice(0, 120),
        },
        coupleGoals: coupleGoals.slice(0, 90),
        calendarEvents: calendarEvents.slice(0, 140),
        timeCapsules: timeCapsules.slice(0, 30),
        customQuizQuestions: customQuizQuestions.slice(0, 80),
        ...(legacyResetBackup ? { legacyResetBackup } : {}),
        launchResetId: CURRENT_LAUNCH_RESET_ID,
      };
      writeLocalProgressSnapshot(localSnapshot);
      recordAutoProgressSnapshot(localSnapshot, photos.length);
    }

    if (syncTimeoutRef.current) {
      window.clearTimeout(syncTimeoutRef.current);
    }

    const flushSave = () => {
      if (syncTimeoutRef.current) {
        window.clearTimeout(syncTimeoutRef.current);
        syncTimeoutRef.current = null;
      }
      pendingPersistFnRef.current = null;
      const writeTs = Math.max(Date.now(), mutationTs, lastAppliedUpdatedAtMsRef.current);
      const writeRev = Math.max(nextRev, syncRevisionRef.current);
      const basePayload = { ...saveInput, syncRevision: writeRev, updatedAtMs: writeTs };
      if (!isSpectatorSharedWrite) {
        lastSyncedSignatureRef.current = nextSignature;
        lastAppliedUpdatedAtMsRef.current = Math.max(lastAppliedUpdatedAtMsRef.current, writeTs);
      }
      const persistCloud = async () => {
        let payloadToSave = basePayload;
        if (isSpectatorSharedWrite) {
          // Gabriel (2010) NEVER writes Samella's personal progress fields from local state:
          // fetch her latest remote world first and pin every progress field from the cloud.
          const remoteWorld =
            (isSupabaseConfigured ? await loadSupabaseWorld().catch(() => null) : null) ||
            (await loadCloudWorld().catch(() => null));
          if (!remoteWorld) {
            return;
          }
          const pinnedAchievements = INITIAL_ACHIEVEMENTS.map((base) => {
            const st = remoteWorld.achievementsState?.[base.id];
            if (!st) return { ...base, unlocked: false, rewardClaimed: false, progress: 0 };
            const unlocked = Boolean(st.unlocked);
            return {
              ...base,
              unlocked,
              rewardClaimed: Boolean(st.rewardClaimed || unlocked),
              unlockedAt: st.unlockedAt,
              progress: typeof st.progress === 'number' ? st.progress : 0,
            };
          });
          const pinnedStoreItems = INITIAL_STORE_ITEMS.map((base) => {
            const st = remoteWorld.storeItemsState?.[base.id];
            if (!st) return base;
            return {
              ...base,
              purchased: Boolean(st.purchased),
              redeemed: Boolean(st.redeemed),
              redeemedAt: st.redeemedAt,
              equipped: st.equipped !== undefined ? st.equipped : base.equipped,
            };
          });
          const pinnedEasterEggs = INITIAL_EASTER_EGGS.map((base) => {
            const st = remoteWorld.easterEggsState?.[base.id];
            if (!st) return { ...base, discovered: false, rewardClaimed: false };
            const discovered = Boolean(st.discovered);
            return {
              ...base,
              discovered,
              rewardClaimed: Boolean(st.rewardClaimed || discovered),
              discoveredAt: st.discoveredAt,
            };
          });
          const pinnedPhrases = INITIAL_PHRASES.map((base) => ({
            ...base,
            isFavorite: Boolean(remoteWorld.phrasesState?.[base.id]),
          }));
          const pinnedRev = Math.max(writeRev, (remoteWorld.syncRevision || 0) + 1);
          const pinnedTs = Math.max(Date.now(), (remoteWorld.updatedAtMs || 0) + 1);
          payloadToSave = {
            ...basePayload,
            journeyStarted: Boolean(remoteWorld.journeyStarted),
            coins: typeof remoteWorld.coins === 'number' ? remoteWorld.coins : 0,
            treeWaterCount:
              typeof remoteWorld.treeWaterCount === 'number' ? remoteWorld.treeWaterCount : 0,
            currentDailyIndex:
              typeof remoteWorld.currentDailyIndex === 'number' ? remoteWorld.currentDailyIndex : 0,
            lastMysteryChestAt:
              typeof remoteWorld.lastMysteryChestAt === 'number'
                ? remoteWorld.lastMysteryChestAt
                : 0,
            treeState: remoteWorld.treeState || basePayload.treeState,
            kitten: remoteWorld.kitten || basePayload.kitten,
            gameRecords: remoteWorld.gameRecords || basePayload.gameRecords,
            dailyWheelState: remoteWorld.dailyWheelState || basePayload.dailyWheelState,
            dreamHouseState: remoteWorld.dreamHouseState || basePayload.dreamHouseState,
            aquariumState: remoteWorld.aquariumState || basePayload.aquariumState,
            missionsState: remoteWorld.missionsState || basePayload.missionsState,
            playerProgression: remoteWorld.playerProgression || basePayload.playerProgression,
            dailyProgress: remoteWorld.dailyProgress || basePayload.dailyProgress,
            seasonalState:
              mergeSeasonalState(remoteWorld.seasonalState, basePayload.seasonalState) ||
              basePayload.seasonalState,
            achievements: pinnedAchievements,
            storeItems: pinnedStoreItems,
            easterEggs: pinnedEasterEggs,
            phrases: pinnedPhrases,
            legacyStoreItemsState: {
              ...legacyStoreItemsStateRef.current,
              ...(remoteWorld.storeItemsState || {}),
            },
            syncRevision: pinnedRev,
            updatedAtMs: pinnedTs,
          };
          syncRevisionRef.current = pinnedRev;
          lastAppliedUpdatedAtMsRef.current = pinnedTs;
        }
        const supaOk = isSupabaseConfigured
          ? await saveSupabaseWorld(payloadToSave).catch(() => false)
          : false;
        // Force immediate Firestore backup whenever Supabase write fails so no progress is ever lost
        const fireOk = await saveCloudWorld(
          payloadToSave,
          supaOk ? undefined : { force: true }
        ).catch(() => false);
        const anyOk = Boolean(supaOk || fireOk);
        setIsCloudSynced(anyOk);
        setSyncHealth({
          supabaseOk: isSupabaseConfigured ? supaOk : null,
          firestoreOk: fireOk,
          lastConfirmedAt: anyOk ? Date.now() : 0,
          pendingSync: isSpectatorSharedWrite ? false : !anyOk,
          syncRevision: payloadToSave.syncRevision || writeRev,
          photosInCloud: photos.filter((p) => p.url && !p.url.startsWith('idb://')).length,
          supabaseError: getSupabaseSyncStatus().lastError,
          firestoreError: getFirestoreSyncStatus().lastError,
        });
        if (isSpectatorSharedWrite) return;
        if (anyOk) {
          consecutiveSyncFailuresRef.current = 0;
          markLocalProgressSynced(writeTs);
          if (lastLocalMutationAtMsRef.current <= mutationTs) {
            hasPendingLocalSyncRef.current = false;
            pendingKeepaliveFnRef.current = null;
          }
        } else {
          consecutiveSyncFailuresRef.current += 1;
          // Keep pendingCloudSync=true and allow retry on next reconnect/focus
          lastSyncedSignatureRef.current = '';
          hasPendingLocalSyncRef.current = true;
          const nowMs = Date.now();
          if (
            consecutiveSyncFailuresRef.current >= 2 &&
            nowMs - lastSyncFailureToastAtRef.current > 120_000
          ) {
            lastSyncFailureToastAtRef.current = nowMs;
            showToast(
              'Progresso salvo no aparelho — reenviaremos à nuvem assim que a conexão voltar.',
              'bell'
            );
          }
        }
      };
      persistCloud().catch((err) => {
        if (!isSpectatorSharedWrite) {
          lastSyncedSignatureRef.current = '';
          hasPendingLocalSyncRef.current = true;
        }
        console.warn('Cloud sync deferred:', err);
      });
    };

    const flushKeepalive = () => {
      if (isSpectator || isSpectatorSharedWrite || !isSupabaseConfigured) return;
      saveSupabaseWorldKeepalive({ ...saveInput, syncRevision: nextRev, updatedAtMs: mutationTs });
    };

    pendingPersistFnRef.current = flushSave;
    pendingKeepaliveFnRef.current = flushKeepalive;
    syncTimeoutRef.current = window.setTimeout(flushSave, 60);

    return () => {
      if (syncTimeoutRef.current) {
        window.clearTimeout(syncTimeoutRef.current);
      }
    };
  }, [
    journeyStarted,
    isSpectator,
    config,
    coins,
    currentDailyIndex,
    letters,
    photos,
    songs,
    achievements,
    storeItems,
    kitten,
    chatMessages,
    easterEggs,
    treeWaterCount,
    treeState,
    phrases,
    gameRecords,
    customQuizQuestions,
    timeCapsules,
    coupleGoals,
    calendarEvents,
    dailyWheel,
    lastMysteryChestAt,
    dreamHouse,
    aquarium,
    seasonalState,
    missionsState,
    progressionSyncVersion,
    cloudRetryTick,
    legacyResetBackup,
  ]);

  // Keep progression, mission, dream, and all 24 new achievements strictly coupled to live game progress
  useEffect(() => {
    if (isSpectator || !cloudHydratedRef.current) return;
    const prog = loadProgressionState();
    const totalDaily = Math.max(0, prog.totalDailyClaimed || 0);
    const streak = Math.max(0, prog.streakDays || 0);
    const level = Math.max(0, prog.level || 0);
    const integratedClaimed = missionsState.claimedIds.length;
    const goalsTotal = coupleGoals.length;
    const goalsCompleted = coupleGoals.filter((g) => g.completed).length;
    const photosTotal = photos.length;
    const photosFavCount = photos.filter((p) => p.isFavorite).length;
    const lettersActivity =
      letters.filter((l) => l.read).length + (missionsState.twoWayLettersSent || 0);
    const lettersFavCount = letters.filter((l) => l.isFavorite).length;
    const songsTotal = songs.length;
    const songsFavCount = songs.filter((s) => s.isFavorite).length;
    const phrasesFavCount = phrases.filter((p) => p.isFavorite).length;
    const calendarTotal = calendarEvents.length;
    const capsulesTotal = timeCapsules.length;
    const perolasCount = seasonalState.coupleHub?.perolas?.length || 0;
    const questionsAnswered = (seasonalState.coupleHub?.dailyQuestions || []).filter((q) =>
      Boolean(q.answers?.Samella?.text?.trim())
    ).length;
    const saudadeCount = Math.max(
      seasonalState.saudadePulse?.totalCount || 0,
      seasonalState.saudadePulse?.scoresToday?.Samella || 0
    );
    const chatTotal = chatMessages.length;
    const vouchersRedeemed = storeItems.filter((item) => item.redeemed).length;
    const gamesPlayed = gameRecords.gamesPlayed || 0;

    const progressTargets: Record<string, number> = {
      'ach-daily-first': totalDaily,
      'ach-daily-5': totalDaily,
      'ach-daily-15': totalDaily,
      'ach-daily-30': totalDaily,
      'ach-daily-75': totalDaily,
      'ach-daily-150': totalDaily,
      'ach-streak-3': streak,
      'ach-streak-7': streak,
      'ach-streak-14': streak,
      'ach-streak-30': streak,
      'ach-streak-60': streak,
      'ach-level-3': level,
      'ach-level-5': level,
      'ach-level-10': level,
      'ach-level-15': level,
      'ach-level-20': level,
      'ach-level-30': level,
      'ach-mission-3': integratedClaimed,
      'ach-mission-all': integratedClaimed,
      'ach-goal-first': goalsTotal,
      'ach-goal-5': goalsTotal,
      'ach-goal-done3': goalsCompleted,
      'ach-goal-done10': goalsCompleted,
      // 24 novos marcos equilibrados (total: 100)
      'ach-photos-35': photosTotal,
      'ach-photos-50': photosTotal,
      'ach-photos-fav10': photosFavCount,
      'ach-photos-fav50': photosFavCount,
      'ach-letters-3': lettersActivity,
      'ach-letters-20': lettersActivity,
      'ach-letters-fav3': lettersFavCount,
      'ach-music-3': songsTotal,
      'ach-music-20': songsTotal,
      'ach-music-fav3': songsFavCount,
      'ach-phrases-fav3': phrasesFavCount,
      'ach-phrases-fav10': phrasesFavCount,
      'ach-cal-5': calendarTotal,
      'ach-cal-12': calendarTotal,
      'ach-capsule-1': capsulesTotal,
      'ach-perola-1': perolasCount,
      'ach-perola-10': perolasCount,
      'ach-question-5': questionsAnswered,
      'ach-saudade-10': saudadeCount,
      'ach-chat-50': chatTotal,
      'ach-chat-100': chatTotal,
      'ach-voucher-10': vouchersRedeemed,
      'ach-arcade-50': gamesPlayed,
    };

    const idsToUnlock: string[] = [];
    let shouldUpdateProgress = false;

    for (const ach of achievements) {
      const rawVal = progressTargets[ach.id];
      if (rawVal === undefined) continue;
      const clamped = Math.min(ach.maxProgress, rawVal);
      if (!ach.unlocked && clamped > ach.progress) {
        shouldUpdateProgress = true;
      }
      if (!ach.unlocked && !ach.rewardClaimed && rawVal >= ach.maxProgress) {
        idsToUnlock.push(ach.id);
      }
    }

    if (shouldUpdateProgress) {
      setAchievements((prev) =>
        prev.map((ach) => {
          const rawVal = progressTargets[ach.id];
          if (rawVal === undefined || ach.unlocked) return ach;
          const clamped = Math.min(ach.maxProgress, rawVal);
          if (clamped <= ach.progress) return ach;
          return { ...ach, progress: clamped };
        })
      );
    }

    idsToUnlock.forEach((id) => {
      unlockAchievement(id);
    });
  }, [
    isSpectator,
    progressionSyncVersion,
    missionsState.claimedIds.length,
    missionsState.twoWayLettersSent,
    coupleGoals,
    photos,
    letters,
    songs,
    phrases,
    calendarEvents,
    timeCapsules,
    seasonalState,
    chatMessages,
    storeItems,
    gameRecords,
    achievements,
    isCloudSynced,
  ]);

  // One-time idempotent restoration of Samella's 99 diamonds lost before cloud persistence fix.
  // Guarded permanently by missionsState.restore99DiamondsApplied so future spending/earning is never overwritten.
  useEffect(() => {
    if (!isLoggedIn || isSpectator || !isCloudSynced || !cloudHydratedRef.current) return;
    if (missionsState.restore99DiamondsApplied) return;

    const nowTs = Date.now();
    hasPendingLocalSyncRef.current = true;
    lastLocalMutationAtMsRef.current = Math.max(lastLocalMutationAtMsRef.current, nowTs);
    setJourneyStarted(true);
    setMissionsState((prev) => ({
      ...prev,
      restore99DiamondsApplied: true,
    }));
    setCoins((prev) => (prev < 99 ? 99 : prev));
    showToast('Seus 99 diamantes foram restaurados ♡', 'diamond', undefined, {
      title: 'Diamantes',
      targetView: 'loja',
    });
  }, [isLoggedIn, isSpectator, isCloudSynced, missionsState.restore99DiamondsApplied]);

  // Passive gentle energy recharge while pet sleeps in Quarto
  useEffect(() => {
    if (!kitten.isSleeping) return;
    const sleepTimer = window.setInterval(() => {
      setKitten((prev) => {
        if (!prev.isSleeping || prev.energy >= 100) return prev;
        return {
          ...prev,
          energy: Math.min(100, prev.energy + 3),
        };
      });
    }, 2500);
    return () => clearInterval(sleepTimer);
  }, [kitten.isSleeping]);

  // Passive gradual hunger, thirst & hygiene decay for interactive Pet Needs System
  useEffect(() => {
    if (isSpectator || !isLoggedIn) return;
    const hungerTimer = window.setInterval(() => {
      const dh = dreamHouseRef.current;
      const unlocked = dh.unlockedRooms || ['sala'];
      const hasKitchenAndBowl =
        unlocked.includes('cozinha') &&
        (dh.placedFurniture?.cozinha || []).includes('house-pet-bowl');

      setKitten((prev) => {
        if (prev.isSleeping || prev.isEating) return prev;
        const activeType = (prev.petType || 'cat') as PetType;
        const deadList = prev.deadPets || [];
        if (deadList.includes(activeType)) return prev;

        const minFloor = hasKitchenAndBowl ? 12 : 0;
        const nextHunger = Math.max(minFloor, (prev.hunger ?? 70) - 1);
        const nextThirst = Math.max(minFloor, (prev.thirst ?? 70) - 1);
        const nextHygiene = Math.max(10, (prev.hygiene ?? 75) - 1);
        const diedNow = !hasKitchenAndBowl && (nextHunger <= 0 || nextThirst <= 0);
        const nextMood =
          nextHunger <= 30
            ? 'com-fome'
            : nextThirst <= 30
            ? 'com-sede'
            : nextHygiene <= 30
            ? 'sujinho'
            : prev.mood;

        return {
          ...prev,
          hunger: nextHunger,
          thirst: nextThirst,
          hygiene: nextHygiene,
          mood: nextMood,
          deadPets: diedNow ? Array.from(new Set([...deadList, activeType])) : deadList,
        };
      });
    }, 90000);
    return () => clearInterval(hungerTimer);
  }, [isSpectator, isLoggedIn]);

  // Sync realAudio engine state (YouTube IFrame + HTML5 audio) & auto-advance / auto-skip invalid
  useEffect(() => {
    const unsubscribe = realAudio.subscribe(() => {
      const st = realAudio.getState();
      setPlaybackTime(st.currentTime);
      setIsPlaying(st.isPlaying);
      if (st.duration > 0 && currentSongRef.current && Math.abs(st.duration - (currentSongRef.current.duration || 0)) > 1.5) {
        const trueDur = Math.round(st.duration);
        const mins = Math.floor(trueDur / 60);
        const secs = trueDur % 60;
        const formatted = `${mins}:${secs < 10 ? '0' : ''}${secs}`;
        const songId = currentSongRef.current.id;
        setCurrentSong((prev) => (prev && prev.id === songId ? { ...prev, duration: trueDur, durationFormatted: formatted } : prev));
        setSongs((prev) => prev.map((s) => (s.id === songId ? { ...s, duration: trueDur, durationFormatted: formatted } : s)));
      }
    });

    const handleEnded = () => {
      const list = songsRef.current;
      const cur = currentSongRef.current;
      if (!cur || list.length === 0) {
        setIsPlaying(false);
        return;
      }
      if (isLoopRef.current) {
        realAudio.seek(0);
        realAudio.play();
        return;
      }
      if (list.length === 1) {
        setIsPlaying(false);
        setPlaybackTime(0);
        return;
      }
      const curIdx = list.findIndex((s) => s.id === cur.id);
      let nextIdx = (curIdx + 1) % list.length;
      if (isShuffleRef.current && list.length > 1) {
        let pick = Math.floor(Math.random() * list.length);
        if (pick === curIdx) pick = (pick + 1) % list.length;
        nextIdx = pick;
      }
      const nextItem = list[nextIdx];
      setCurrentSong(nextItem);
      setPlaybackTime(0);
      setIsPlaying(true);
      realAudio.playSong(nextItem, true);
    };

    const handleInvalid = (ev: Event) => {
      const customEv = ev as CustomEvent<{ songId?: string }>;
      const badId = customEv.detail?.songId || currentSongRef.current?.id;
      if (badId) {
        invalidSkippedIdsRef.current.add(badId);
      }
      const list = songsRef.current;
      const cur = currentSongRef.current;
      const curIdx = cur ? list.findIndex((s) => s.id === cur.id) : -1;

      let candidate: Song | null = null;
      for (let offset = 1; offset <= list.length; offset++) {
        const idx = (curIdx + offset + list.length) % list.length;
        const item = list[idx];
        if (item && !invalidSkippedIdsRef.current.has(item.id)) {
          candidate = item;
          break;
        }
      }

      if (candidate) {
        setCurrentSong(candidate);
        setPlaybackTime(0);
        realAudio.playSong(candidate, true);
      } else {
        setIsPlaying(false);
        realAudio.pause();
        invalidSkippedIdsRef.current.clear();
        showToast(
          list.length <= 1
            ? 'Este vídeo bloqueou o player aqui. Abra no YouTube ou envie um MP3.'
            : 'Nenhuma faixa válida pronta para tocar. Abra no YouTube ou envie um MP3!',
          'music'
        );
      }
    };

    window.addEventListener('realaudio:ended', handleEnded);
    window.addEventListener('realaudio:invalid', handleInvalid as EventListener);
    return () => {
      unsubscribe();
      window.removeEventListener('realaudio:ended', handleEnded);
      window.removeEventListener('realaudio:invalid', handleInvalid as EventListener);
    };
  }, []);

  const dismissToast = () => {
    if (toastTimeoutRef.current) {
      window.clearTimeout(toastTimeoutRef.current);
      toastTimeoutRef.current = null;
    }
    setToastMessage(null);
  };

  const showToast = (
    text: string,
    icon = 'sparkles',
    reward?: number,
    options?: { targetView?: ExtendedView; title?: string }
  ) => {
    if (toastTimeoutRef.current) {
      window.clearTimeout(toastTimeoutRef.current);
    }
    const durationMs = 3500 + Math.floor(Math.random() * 4001);
    setToastMessage({
      id: Date.now() + Math.random(),
      title: options?.title,
      text,
      icon,
      reward,
      targetView: options?.targetView,
      durationMs,
    });
    toastTimeoutRef.current = window.setTimeout(() => {
      setToastMessage(null);
      toastTimeoutRef.current = null;
    }, durationMs);
  };

  const guardSpectator = (): boolean => {
    if (!isSpectator) return false;
    showToast('Modo Espectador: você pode ver tudo, escrever cartas, mandar mensagens e enviar fotos/músicas.', 'heart');
    return true;
  };

  const dismissInAppChatToast = () => {
    setInAppChatToast(null);
    if (chatPopupTimeoutRef.current) {
      window.clearTimeout(chatPopupTimeoutRef.current);
      chatPopupTimeoutRef.current = null;
    }
  };

  const requestNotificationPermission = async (): Promise<NotificationPermission | 'unsupported'> => {
    if (typeof window === 'undefined' || !('Notification' in window)) {
      setNotificationPermission('unsupported');
      return 'unsupported';
    }
    try {
      const res = await Notification.requestPermission();
      setNotificationPermission(res);
      if (res === 'granted') {
        showToast('Notificações do chat ativadas neste aparelho.', 'chat');
      } else {
        showToast('Notificações não permitidas pelo navegador.', 'sparkles');
      }
      return res;
    } catch {
      return Notification.permission;
    }
  };

  const [heartRainTriggerCount, setHeartRainTriggerCount] = useState(0);

  const triggerHeartExplosion = (_x = 0.5, _y = 0.5) => {
    soundEngine.playHeartPop();
    setHeartRainTriggerCount((prev) => prev + 1);
  };

  const persistDeviceAuth = (unlocked: boolean, role: ViewerRole) => {
    if (typeof window === 'undefined') return;
    try {
      if (unlocked) {
        window.localStorage.setItem(DEVICE_AUTH_STORAGE_KEY, JSON.stringify({ unlocked: true, role }));
      } else {
        window.localStorage.removeItem(DEVICE_AUTH_STORAGE_KEY);
      }
    } catch {
      // Ignore storage quota errors
    }
  };

  const dismissPermissionsPrompt = () => {
    setIsPermissionsModalOpen(false);
    if (typeof window !== 'undefined') {
      try {
        window.localStorage.setItem(DEVICE_PERM_PROMPT_KEY, '1');
      } catch {
        // Ignore storage errors
      }
    }
  };

  const setIsSettingsOpen = (open: boolean) => {
    if (open && !isSpectatorRef.current) return;
    setIsSettingsOpenState(open);
  };

  const setIsLoggedIn = (loggedIn: boolean) => {
    setIsLoggedInState(loggedIn);
    if (loggedIn) {
      setIsLoadingDone(true);
      persistDeviceAuth(true, viewerRole);
      if (!journeyStarted && !isSpectator) {
        setJourneyStarted(true);
        setTimeout(() => {
          unlockAchievement('ach-welcome');
        }, 500);
      }
    } else {
      setIsDrawerOpen(false);
      setIsSettingsOpenState(false);
      setSelectedPhoto(null);
      setSelectedLetter(null);
      setIsFloatingChatOpenState(false);
      isFloatingChatOpenRef.current = false;
      setInAppChatToast(null);
      persistDeviceAuth(false, viewerRole);
    }
  };

  const lockApp = () => {
    setIsDrawerOpen(false);
    setIsSettingsOpenState(false);
    setSelectedPhoto(null);
    setSelectedLetter(null);
    setIsFloatingChatOpenState(false);
    isFloatingChatOpenRef.current = false;
    setInAppChatToast(null);
    setIsLoggedInState(false);
    persistDeviceAuth(false, viewerRole);
  };

  const verifyPasscode = (code: string): { ok: boolean; role?: ViewerRole } => {
    const clean = code.trim();
    if (!clean) return { ok: false };
    const samellaExpected =
      config.passcode && config.passcode !== '1206' && config.passcode !== '1111'
        ? config.passcode
        : '120623';
    const creatorPin =
      config.creatorPasscode &&
      config.creatorPasscode !== '2023' &&
      config.creatorPasscode !== '0000'
        ? config.creatorPasscode
        : '2010';
    if (clean === '2010' || clean === creatorPin) {
      return { ok: true, role: 'gabriel_spectator' };
    }
    if (clean === '120623' || clean === samellaExpected) {
      return { ok: true, role: 'samella' };
    }
    return { ok: false };
  };

  const unlockWithPasscode = (code: string): { ok: boolean; role?: ViewerRole } => {
    const verified = verifyPasscode(code);
    if (!verified.ok || !verified.role) return { ok: false };
    if (verified.role === 'gabriel_spectator') {
      setViewerRole('gabriel_spectator');
      isSpectatorRef.current = true;
      setIsLoggedInState(true);
      setIsLoadingDone(true);
      persistDeviceAuth(true, 'gabriel_spectator');
      window.setTimeout(() => {
        void refreshCloudWorldRef.current?.(true);
      }, 120);
      return { ok: true, role: 'gabriel_spectator' };
    }
    setViewerRole('samella');
    setIsSettingsOpenState(false);
    setIsDrawerOpen(false);
    setIsLoggedInState(true);
    setIsLoadingDone(true);
    persistDeviceAuth(true, 'samella');
    if (!journeyStarted) {
      setJourneyStarted(true);
      setTimeout(() => {
        unlockAchievement('ach-welcome');
      }, 500);
    }
    return { ok: true, role: 'samella' };
  };

  const pushModalHistoryEntry = (modalName: string) => {
    if (typeof window === 'undefined') return;
    try {
      if (window.history.state?.nmModal !== modalName) {
        window.history.pushState(
          { nmView: extendedViewRef.current, nmModal: modalName },
          ''
        );
      }
    } catch {
      // Ignore history API restrictions
    }
  };

  const setSelectedPhoto = (photo: MemoryPhoto | null) => {
    const wasClosed = !selectedPhotoRef.current;
    setSelectedPhotoState(photo);
    selectedPhotoRef.current = photo;
    if (photo && wasClosed) {
      pushModalHistoryEntry('photo');
    }
  };

  const setSelectedLetter = (letter: Letter | null) => {
    const wasClosed = !selectedLetterRef.current;
    setSelectedLetterState(letter);
    selectedLetterRef.current = letter;
    if (letter && wasClosed) {
      pushModalHistoryEntry('letter');
    }
  };

  const markChatRead = () => {
    if (chatLockEnabledRef.current && !isChatUnlockedRef.current) return;
    setUnreadChatCount(0);
    setInAppChatToast(null);
    markSupabaseMessagesRead(isSpectator ? 'ela' : 'eu').catch(() => {});
  };

  const unlockChat = (pin: string): boolean => {
    const cleaned = pin.trim();
    const validPins = [
      chatLockConfig.customPin.trim(),
      config.passcode?.trim() || '120623',
      config.creatorPasscode?.trim() || '2010',
    ].filter(Boolean);

    if (validPins.includes(cleaned)) {
      isChatUnlockedRef.current = true;
      setIsChatUnlocked(true);
      setUnreadChatCount(0);
      setInAppChatToast(null);
      markSupabaseMessagesRead(isSpectator ? 'ela' : 'eu').catch(() => {});
      return true;
    }
    return false;
  };

  const lockChat = () => {
    isChatUnlockedRef.current = false;
    setIsChatUnlocked(false);
  };

  const updateChatLockConfig = (next: { enabled?: boolean; customPin?: string }) => {
    setChatLockConfig((prev) => {
      const updated = {
        enabled: next.enabled !== undefined ? next.enabled : prev.enabled,
        customPin:
          next.customPin !== undefined
            ? next.customPin.replace(/\D/g, '').slice(0, 6)
            : prev.customPin,
      };
      if (typeof window !== 'undefined') {
        try {
          window.localStorage.setItem(CHAT_LOCK_CONFIG_KEY, JSON.stringify(updated));
        } catch {
          // Ignore storage error
        }
      }
      if (!updated.enabled) {
        isChatUnlockedRef.current = true;
        setIsChatUnlocked(true);
      }
      return updated;
    });
  };

  const setIsFloatingChatOpen = (open: boolean) => {
    const wasClosed = !isFloatingChatOpenRef.current;
    isFloatingChatOpenRef.current = open;
    setIsFloatingChatOpenState(open);
    if (open) {
      markChatRead();
      if (wasClosed) pushModalHistoryEntry('floatingChat');
    }
  };

  const navigateToView = (view: ExtendedView, fromHistory = false) => {
    if (view === 'config') {
      setIsDrawerOpen(false);
      if (!isSpectatorRef.current) return;
      setIsSettingsOpenState(true);
      pushModalHistoryEntry('settings');
      return;
    }

    const prevView = extendedViewRef.current;
    if (typeof window !== 'undefined' && prevView !== view) {
      scrollPositionsRef.current[prevView] = window.scrollY;
    }

    if (!fromHistory && prevView !== view) {
      viewStackRef.current = [...viewStackRef.current.slice(-29), prevView];
    }

    setExtendedViewState(view);
    extendedViewRef.current = view;
    setIsDrawerOpen(false);
    if (view === 'conversas') {
      markChatRead();
    }
    if (['inicio', 'cartas', 'fotos', 'musica', 'conversas', 'perfil'].includes(view)) {
      setActiveTabState(view as ActiveTab);
    }

    if (typeof window !== 'undefined') {
      if (!fromHistory && prevView !== view) {
        try {
          window.history.pushState({ nmView: view, nmModal: null }, '');
        } catch {
          // Ignore history API restrictions
        }
      }
      const restoredScroll = scrollPositionsRef.current[view] ?? 0;
      window.requestAnimationFrame(() => {
        window.scrollTo({ top: restoredScroll, behavior: 'auto' });
      });
    }
  };

  const goBack = () => {
    if (selectedPhotoRef.current) {
      setSelectedPhotoState(null);
      selectedPhotoRef.current = null;
      return;
    }
    if (selectedLetterRef.current) {
      setSelectedLetterState(null);
      selectedLetterRef.current = null;
      return;
    }
    if (isSettingsOpenRef.current) {
      setIsSettingsOpenState(false);
      return;
    }
    if (isDrawerOpenRef.current) {
      setIsDrawerOpen(false);
      return;
    }
    if (isFloatingChatOpenRef.current) {
      isFloatingChatOpenRef.current = false;
      setIsFloatingChatOpenState(false);
      return;
    }

    const prev = viewStackRef.current.pop() || 'inicio';
    navigateToView(prev, true);
  };

  const setActiveTab = (tab: ActiveTab) => {
    navigateToView(tab);
  };

  const setExtendedView = (view: ExtendedView) => {
    navigateToView(view);
  };

  useEffect(() => {
    if (typeof window === 'undefined') return;
    if (!window.history.state?.nmView) {
      try {
        window.history.replaceState({ nmView: extendedViewRef.current, nmModal: null }, '');
      } catch {
        // Ignore
      }
    }

    const handlePopState = (ev: PopStateEvent) => {
      if (selectedPhotoRef.current) {
        setSelectedPhotoState(null);
        selectedPhotoRef.current = null;
        return;
      }
      if (selectedLetterRef.current) {
        setSelectedLetterState(null);
        selectedLetterRef.current = null;
        return;
      }
      if (isSettingsOpenRef.current) {
        setIsSettingsOpenState(false);
        return;
      }
      if (isDrawerOpenRef.current) {
        setIsDrawerOpen(false);
        return;
      }
      if (isFloatingChatOpenRef.current) {
        isFloatingChatOpenRef.current = false;
        setIsFloatingChatOpenState(false);
        return;
      }

      const targetView = (ev.state?.nmView as ExtendedView | undefined) || viewStackRef.current.pop();
      if (targetView && targetView !== extendedViewRef.current) {
        navigateToView(targetView, true);
      } else if (extendedViewRef.current !== 'inicio') {
        navigateToView('inicio', true);
      }
    };

    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  const addCoins = (amount: number, reason?: string, targetView?: ExtendedView) => {
    if (isSpectator || amount <= 0) return;
    soundEngine.playSparkle();
    setJourneyStarted(true);
    setCoins((prev) => prev + amount);
    showToast(
      reason ? `${reason} (+${amount})` : `Você ganhou ${amount} diamantes.`,
      'diamond',
      amount,
      { targetView: targetView || 'loja' }
    );
  };

  const spendCoins = (amount: number): boolean => {
    if (guardSpectator()) return false;
    if (coins >= amount) {
      soundEngine.playSparkle();
      setJourneyStarted(true);
      setCoins((prev) => prev - amount);
      return true;
    }
    showToast('Diamantes insuficientes! Complete momentos ou minigames para ganhar.', 'diamond');
    return false;
  };

  const unlockAchievement = (id: string) => {
    if (isSpectator) return;
    if (claimedAchievementIdsRef.current.has(id)) return;
    const target = achievements.find((a) => a.id === id);
    if (!target || target.unlocked || target.rewardClaimed) {
      claimedAchievementIdsRef.current.add(id);
      return;
    }

    claimedAchievementIdsRef.current.add(id);
    const rewardToGrant = target.rewardCoins;
    const unlockedTitle = target.title;

    setAchievements((prev) =>
      prev.map((ach) => {
        if (ach.id !== id) return ach;
        if (ach.unlocked || ach.rewardClaimed) return ach;
        return {
          ...ach,
          unlocked: true,
          rewardClaimed: true,
          unlockedAt: ach.unlockedAt || new Date().toLocaleDateString('pt-BR'),
          progress: ach.maxProgress,
        };
      })
    );

    if (rewardToGrant > 0) {
      addCoins(rewardToGrant, `Conquista liberada: ${unlockedTitle}`, 'conquistas');
      triggerHeartExplosion();
    } else {
      showToast(`Conquista liberada: ${unlockedTitle}`, 'sparkles', undefined, {
        targetView: 'conquistas',
      });
    }
    const xpGain = getAchievementXpReward(rewardToGrant);
    const xpRes = grantPlayerXp(xpGain);
    logActivityEvent('conquista', 'Conquista desbloqueada', unlockedTitle, {
      diamonds: rewardToGrant > 0 ? rewardToGrant : undefined,
      notifyTitle: 'Conquista',
    });
    if (xpRes.leveledUp) {
      logActivityEvent(
        'nivel',
        `Subiu para o Nível ${xpRes.nextState.level}`,
        getLevelTitle(xpRes.nextState.level),
        { levelReached: xpRes.nextState.level, notifyTitle: 'Novo Nível!' }
      );
      const unlockedList = getNewlyUnlockedFeatures(xpRes.previousLevel, xpRes.nextState.level);
      const unlockHint =
        unlockedList.length > 0
          ? ` Desbloqueou: ${unlockedList.map((u) => u.title).join(', ')}.`
          : '';
      window.setTimeout(() => {
        showToast(
          `Você subiu para o nível ${xpRes.nextState.level}: ${getLevelTitle(xpRes.nextState.level)}.${unlockHint}`,
          'sparkles',
          undefined,
          { targetView: unlockedList[0]?.navigateView || 'perfil' }
        );
      }, 750);
    }
  };

  const nextDailyMessage = () => {
    soundEngine.playHeartPop();
    if (dailyMessages.length <= 1) return;
    let nextIdx = Math.floor(Math.random() * dailyMessages.length);
    let attempts = 0;
    while (nextIdx === currentDailyIndex && attempts < 10) {
      nextIdx = Math.floor(Math.random() * dailyMessages.length);
      attempts++;
    }
    setCurrentDailyIndex(nextIdx);
  };

  const prevDailyMessage = () => {
    soundEngine.playHeartPop();
    setCurrentDailyIndex((prev) => (prev - 1 + dailyMessages.length) % dailyMessages.length);
  };

  const toggleFavoritePhrase = (id: string) => {
    if (guardSpectator()) return;
    soundEngine.playHeartPop();
    setPhrases((prev) =>
      prev.map((p) => (p.id === id ? { ...p, isFavorite: !p.isFavorite } : p))
    );
  };

  const markLetterRead = (id: string) => {
    if (isSpectator) return;
    const target = letters.find((l) => l.id === id);
    if (!target) return;

    const alreadyClaimed =
      target.read || target.rewardClaimed || claimedLetterIdsRef.current.has(id);
    claimedLetterIdsRef.current.add(id);

    const readLettersCount = letters.filter((l) => l.read || l.id === id).length;

    setLetters((prev) =>
      prev.map((l) => {
        if (l.id !== id) return l;
        return {
          ...l,
          read: true,
          rewardClaimed: true,
          unsealedAt: l.unsealedAt || new Date().toLocaleDateString('pt-BR'),
        };
      })
    );

    if (!alreadyClaimed && target.rewardCoins > 0) {
      addCoins(Math.min(3, target.rewardCoins), `Carta lida: "${target.title}"`);
      const xpRes = grantPlayerXp(20);
      if (xpRes.leveledUp) {
        window.setTimeout(() => {
          showToast(
            `Você subiu para o nível ${xpRes.nextState.level}: ${getLevelTitle(xpRes.nextState.level)}.`,
            'sparkles',
            undefined,
            { targetView: 'perfil' }
          );
        }, 750);
      }
      unlockAchievement('ach-first-letter');
      setAchievements((prev) =>
        prev.map((a) =>
          (a.id === 'ach-letters-5' || a.id === 'ach-letters-10') && !a.unlocked
            ? { ...a, progress: Math.min(a.maxProgress, readLettersCount) }
            : a
        )
      );
      if (readLettersCount >= achTarget('ach-letters-5')) unlockAchievement('ach-letters-5');
      if (readLettersCount >= achTarget('ach-letters-10')) unlockAchievement('ach-letters-10');
    }
  };

  const toggleFavoriteLetter = (id: string) => {
    if (guardSpectator()) return;
    soundEngine.playHeartPop();
    setLetters((prev) =>
      prev.map((l) => (l.id === id ? { ...l, isFavorite: !l.isFavorite } : l))
    );
  };

  const addCustomLetter = (newLetterData: Omit<Letter, 'id' | 'read' | 'isFavorite'>) => {
    allowSpectatorWorldSaveRef.current = true;
    const newLetter: Letter = {
      ...newLetterData,
      id: `letter-${Date.now()}`,
      read: true,
      isFavorite: false,
      sentAt: newLetterData.sentAt || new Date().toISOString(),
    };
    setLetters((prev) => [newLetter, ...prev]);
    showToast('Nova carta adicionada com sucesso!', 'letter');
  };

  const sendTwoWayLetter = ({
    sender,
    recipient,
    title,
    excerpt,
    content,
    isPrivate = false,
    tags = ['Com Amor'],
  }: {
    sender: CouplePerson;
    recipient: CouplePerson;
    title: string;
    excerpt?: string;
    content: string;
    isPrivate?: boolean;
    tags?: string[];
  }) => {
    const cleanTitle = title.trim();
    const cleanContent = content.trim();
    if (!cleanTitle || !cleanContent) return;

    const effectiveSender: CouplePerson = isSpectator ? 'Gabriel' : 'Samella';
    const effectiveRecipient: CouplePerson = isSpectator ? 'Samella' : 'Gabriel';
    allowSpectatorWorldSaveRef.current = true;

    soundEngine.playSparkle();
    const now = new Date();
    const formattedDate = now.toLocaleString('pt-BR', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });

    const autoExcerpt =
      excerpt && excerpt.trim()
        ? excerpt.trim()
        : cleanContent.slice(0, 110) + (cleanContent.length > 110 ? '...' : '');

    const newLetter: Letter = {
      id: `letter-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      title: cleanTitle,
      date: formattedDate,
      sentAt: now.toISOString(),
      excerpt: autoExcerpt,
      content: cleanContent,
      read: false,
      isFavorite: false,
      rewardCoins: 2,
      tags,
      authorName: effectiveSender,
      sender: effectiveSender,
      recipient: effectiveRecipient,
      isPrivate,
    };

    const nextCount = (missionsState.twoWayLettersSent || 0) + 1;
    const totalActivity = letters.filter((l) => l.read).length + nextCount;
    setLetters((prev) => [newLetter, ...prev]);
    if (!isSpectator) {
      setMissionsState((prev) => ({
        ...prev,
        twoWayLettersSent: nextCount,
      }));
      setAchievements((prev) =>
        prev.map((a) =>
          (a.id === 'ach-letters-5' || a.id === 'ach-letters-10') && !a.unlocked
            ? { ...a, progress: Math.min(a.maxProgress, totalActivity) }
            : a
        )
      );
      if (totalActivity >= achTarget('ach-letters-5')) unlockAchievement('ach-letters-5');
      if (totalActivity >= achTarget('ach-letters-10')) unlockAchievement('ach-letters-10');
    }
    triggerHeartExplosion(0.5, 0.45);
    showToast(`Carta de ${effectiveSender} enviada para ${effectiveRecipient}!`, 'letter');
  };

  const deleteLetter = (id: string) => {
    if (guardSpectator()) return;
    soundEngine.playHeartPop();
    setLetters((prev) => prev.filter((l) => l.id !== id));
    setSelectedLetterState((cur) => (cur?.id === id ? null : cur));
    showToast('Carta removida da caixa de correspondência.', 'letter');
  };

  const toggleFavoritePhoto = (id: string) => {
    if (guardSpectator()) return;
    soundEngine.playHeartPop();
    let favTotal = 0;
    let becameFav = false;
    setPhotos((prev) => {
      const next = prev.map((p) => {
        if (p.id !== id) return p;
        const updated = { ...p, isFavorite: !p.isFavorite };
        if (updated.isFavorite) becameFav = true;
        upsertSupabasePhoto(updated).catch(() => {});
        if (!INITIAL_PHOTO_IDS.has(id) && !updated.url.startsWith('idb://') && updated.url.length <= 740_000) {
          saveCloudPhoto(updated).catch(() => {});
        }
        return updated;
      });
      favTotal = next.filter((p) => p.isFavorite).length;
      return next;
    });
    if (becameFav) {
      trackDailyAction('favorite_photo', 1);
    }
    setAchievements((prev) =>
      prev.map((a) =>
        (a.id === 'ach-photos-fav5' || a.id === 'ach-photos-fav25') && !a.unlocked
          ? { ...a, progress: Math.min(a.maxProgress, favTotal) }
          : a
      )
    );
    if (favTotal >= achTarget('ach-photos-fav5')) {
      unlockAchievement('ach-photos-fav5');
    }
    if (favTotal >= achTarget('ach-photos-fav25')) {
      unlockAchievement('ach-photos-fav25');
    }
  };

  const updatePhotoUrl = (id: string, url: string, title?: string) => {
    if (guardSpectator()) return;
    let nextPhoto: MemoryPhoto | null = null;
    setPhotos((prev) =>
      prev.map((p) => {
        if (p.id !== id) return p;
        const updated = { ...p, url, title: title || p.title };
        nextPhoto = updated;
        return updated;
      })
    );
    if (nextPhoto) {
      const captured: MemoryPhoto = nextPhoto;
      ensurePhotoSyncedToSupabase(captured, 'Samella')
        .then((res) => {
          if (res.uploadedToStorage && res.syncedPhoto.url.startsWith('http')) {
            setPhotos((prev) => prev.map((p) => (p.id === id ? res.syncedPhoto : p)));
          }
          if (!INITIAL_PHOTO_IDS.has(id) && !res.syncedPhoto.url.startsWith('idb://') && res.syncedPhoto.url.length <= 740_000) {
            saveCloudPhoto(res.syncedPhoto).catch(() => false);
          }
        })
        .catch(() => {});
    }
    showToast('Foto atualizada com sucesso!', 'camera');
  };

  const editPhoto = (id: string, updates: Partial<MemoryPhoto>) => {
    allowSpectatorWorldSaveRef.current = true;
    setPhotos((prev) =>
      prev.map((p) => {
        if (p.id !== id) return p;
        const updated = { ...p, ...updates };
        upsertSupabasePhoto(updated).catch(() => {});
        if (!INITIAL_PHOTO_IDS.has(id) && !updated.url.startsWith('idb://') && updated.url.length <= 740_000) {
          saveCloudPhoto(updated).catch(() => {});
        }
        return updated;
      })
    );
    showToast('Detalhes da foto atualizados!', 'sparkles');
  };

  const togglePhotoInLoop = (id: string) => {
    allowSpectatorWorldSaveRef.current = true;
    soundEngine.playHeartPop();
    setPhotos((prev) =>
      prev.map((p) => {
        if (p.id !== id) return p;
        const updated = { ...p, inHomeLoop: !p.inHomeLoop };
        upsertSupabasePhoto(updated).catch(() => {});
        if (!INITIAL_PHOTO_IDS.has(id) && !updated.url.startsWith('idb://') && updated.url.length <= 740_000) {
          saveCloudPhoto(updated).catch(() => {});
        }
        return updated;
      })
    );
  };

  const addPhoto = (newPhotoData: Omit<MemoryPhoto, 'id' | 'index'>) => {
    const incomingKey = getPhotoContentKey(newPhotoData.url || '');
    if (incomingKey && photos.some((p) => getPhotoContentKey(p.url) === incomingKey)) {
      showToast('Essa foto já está na galeria ♡', 'camera', undefined, {
        title: 'Galeria',
        targetView: 'fotos',
      });
      return;
    }
    allowSpectatorWorldSaveRef.current = true;
    soundEngine.playSparkle();
    const uniqueSuffix = Math.random().toString(36).slice(2, 6);
    const newPhoto: MemoryPhoto = {
      ...newPhotoData,
      title: newPhotoData.title ?? '',
      subtitle: newPhotoData.subtitle ?? '',
      date: newPhotoData.date ?? '',
      id: `photo-${Date.now()}-${uniqueSuffix}`,
      index: photos.length + 1,
      isFavorite: false,
      inHomeLoop: newPhotoData.inHomeLoop ?? true,
    };
    setPhotos((prev) => {
      if (incomingKey && prev.some((p) => getPhotoContentKey(p.url) === incomingKey)) return prev;
      return [newPhoto, ...prev];
    });
    if (newPhoto.url && !newPhoto.url.startsWith('idb://')) {
      enqueuePendingPhoto(newPhoto);
      const addedBy = isSpectator ? 'Gabriel' : 'Samella';
      ensurePhotoSyncedToSupabase(newPhoto, addedBy)
        .catch(() => ({
          ok: false,
          syncedPhoto: newPhoto,
          uploadedToStorage: false,
        }))
        .then(async (res) => {
          const bestPhoto = res.syncedPhoto;
          if (res.uploadedToStorage && bestPhoto.url.startsWith('http')) {
            setPhotos((prev) => prev.map((p) => (p.id === newPhoto.id ? bestPhoto : p)));
          }
          // Uma única escrita no cofre Firestore com a melhor URL (HTTP se disponível, senão data: comprimida)
          const firePhotoOk =
            bestPhoto.url && !bestPhoto.url.startsWith('idb://') && bestPhoto.url.length <= 740_000
              ? await saveCloudPhoto(bestPhoto).catch(() => false)
              : false;
          if (res.ok || firePhotoOk) {
            dequeuePendingPhoto(newPhoto.id);
            showToast(
              res.uploadedToStorage || (res.ok && firePhotoOk)
                ? 'Nova foto salva nos dois cofres da nuvem!'
                : 'Nova foto salva com segurança na nuvem do casal!',
              'camera',
              undefined,
              { title: 'Galeria', targetView: 'fotos' }
            );
          } else {
            showToast(
              'Foto guardada e aguardando sincronização na nuvem.',
              'camera',
              undefined,
              { title: 'Galeria', targetView: 'fotos' }
            );
          }
        })
        .catch(() => {
          showToast(
            'Foto guardada e aguardando sincronização na nuvem.',
            'camera',
            undefined,
            { title: 'Galeria', targetView: 'fotos' }
          );
        });
    } else {
      showToast('Foto salva neste aparelho.', 'camera', undefined, {
        title: 'Galeria',
        targetView: 'fotos',
      });
    }
    if (!isSpectator) {
      unlockAchievement('ach-photo-album');
    }
  };

  const removePhoto = (id: string) => {
    allowSpectatorWorldSaveRef.current = true;
    soundEngine.playHeartPop();
    const target = photos.find((p) => p.id === id);
    if (target?.url.startsWith('idb://')) {
      deleteMediaBlob(target.url).catch(() => {});
    }
    recordDeletedPhotoId(id);
    dequeuePendingPhoto(id);
    deleteSupabasePhoto(id, target?.localPath).catch(() => {});
    if (!INITIAL_PHOTO_IDS.has(id)) {
      deleteCloudPhoto(id).catch(() => {});
    }
    setPhotos((prev) => prev.filter((p) => p.id !== id));
    showToast('Foto removida da galeria.', 'image');
  };

  const playSong = (song?: Song) => {
    const target = song || currentSong || songs[0] || null;
    if (!target) {
      showToast('Adicione uma música pelo YouTube ou arquivo para ouvir ♡', 'music');
      return;
    }
    invalidSkippedIdsRef.current.clear();
    setCurrentSong(target);
    setIsPlaying(true);
    realAudio.playSong(target, true);
    if (!isSpectator) {
      unlockAchievement('ach-first-song');
    }
  };

  const pauseSong = () => {
    setIsPlaying(false);
    realAudio.pause();
    soundEngine.pauseCustomAudio();
  };

  const togglePlay = () => {
    if (isPlaying) {
      pauseSong();
    } else {
      playSong(currentSong || songs[0]);
    }
  };

  const nextSong = () => {
    if (songs.length === 0) return;
    const curIdx = currentSong ? songs.findIndex((s) => s.id === currentSong.id) : -1;
    let nextIdx = (curIdx + 1) % songs.length;
    if (isShuffle && songs.length > 1) {
      let pick = Math.floor(Math.random() * songs.length);
      if (pick === curIdx) pick = (pick + 1) % songs.length;
      nextIdx = pick;
    }
    const nextItem = songs[nextIdx];
    setCurrentSong(nextItem);
    setPlaybackTime(0);
    if (isPlaying) {
      realAudio.playSong(nextItem, true);
    }
  };

  const prevSong = () => {
    if (songs.length === 0) return;
    const curIdx = currentSong ? songs.findIndex((s) => s.id === currentSong.id) : 0;
    const prevIdx = (curIdx - 1 + songs.length) % songs.length;
    const prevItem = songs[prevIdx];
    setCurrentSong(prevItem);
    setPlaybackTime(0);
    if (isPlaying) {
      realAudio.playSong(prevItem, true);
    }
  };

  const seekSong = (time: number) => {
    setPlaybackTime(time);
    realAudio.seek(time);
  };

  const toggleShuffle = () => {
    soundEngine.playHeartPop();
    setIsShuffle((prev) => !prev);
  };

  const toggleLoop = () => {
    soundEngine.playHeartPop();
    setIsLoop((prev) => !prev);
  };

  const toggleFavoriteSong = (id: string) => {
    if (guardSpectator()) return;
    soundEngine.playHeartPop();
    setSongs((prev) =>
      prev.map((s) => {
        if (s.id !== id) return s;
        const updated = { ...s, isFavorite: !s.isFavorite };
        upsertSupabaseSong(updated).catch(() => {});
        return updated;
      })
    );
  };

  const addSong = (newSongData: Omit<Song, 'id'>) => {
    allowSpectatorWorldSaveRef.current = true;
    soundEngine.playSparkle();
    invalidSkippedIdsRef.current.clear();
    const newSong: Song = {
      ...newSongData,
      id: `song-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
      isFavorite: false,
    };
    const nextTotal = songs.length + 1;
    setSongs((prev) => [...prev, newSong]);
    setCurrentSong((prev) => prev || newSong);
    const isLocalOnlyAudio = Boolean(newSong.audioUrl?.startsWith('idb://'));
    if (!isLocalOnlyAudio) {
      enqueuePendingSong(newSong);
      upsertSupabaseSong(newSong)
        .then((ok) => {
          if (ok) dequeuePendingSong(newSong.id);
        })
        .catch(() => {});
    }
    if (!isSpectator) {
      setAchievements((prev) =>
        prev.map((a) =>
          a.id === 'ach-music-collector' && !a.unlocked
            ? { ...a, progress: Math.min(a.maxProgress, nextTotal) }
            : a
        )
      );
      if (nextTotal >= achTarget('ach-music-collector')) {
        unlockAchievement('ach-music-collector');
      }
    }
    if (!isLocalOnlyAudio) {
      showToast(`Música "${newSong.title}" salva na nuvem para o casal!`, 'music', undefined, {
        title: 'Música',
        targetView: 'musica',
      });
    }
    return newSong;
  };

  const editSong = (id: string, updates: Partial<Song>) => {
    allowSpectatorWorldSaveRef.current = true;
    setSongs((prev) =>
      prev.map((s) => {
        if (s.id !== id) return s;
        const updated = { ...s, ...updates };
        upsertSupabaseSong(updated).catch(() => {});
        return updated;
      })
    );
    setCurrentSong((prev) => (prev && prev.id === id ? { ...prev, ...updates } : prev));
    showToast('Música atualizada!', 'music');
  };

  const removeSong = (id: string) => {
    allowSpectatorWorldSaveRef.current = true;
    soundEngine.playHeartPop();
    const target = songs.find((s) => s.id === id);
    if (target?.audioUrl?.startsWith('idb://')) {
      deleteMediaBlob(target.audioUrl).catch(() => {});
    }
    deleteSupabaseSong(id).catch(() => {});
    const remaining = songs.filter((s) => s.id !== id);
    setSongs(remaining);
    if (currentSong?.id === id) {
      const next = remaining[0] || null;
      setCurrentSong(next);
      setPlaybackTime(0);
      if (!next) {
        setIsPlaying(false);
        realAudio.stopAll();
      } else if (isPlaying) {
        realAudio.playSong(next, true);
      }
    }
    showToast('Música removida da playlist.', 'music');
  };

  const buyStoreItem = (id: string, customColor?: string): boolean => {
    if (guardSpectator()) return false;
    const item = storeItems.find((i) => i.id === id);
    if (!item) return false;
    const isDeadPetRevival =
      item.category === 'pets' &&
      Boolean(item.petTypeTarget) &&
      (kitten.deadPets || []).includes(item.petTypeTarget as PetType);

    const isVoucherRepurchase =
      (item.category === 'vales' || Boolean(item.voucherCode)) && Boolean(item.redeemed);

    if (item.purchased && !isDeadPetRevival && !isVoucherRepurchase) {
      showToast('Item já adquirido e ativo!', 'shop');
      return true;
    }
    if (spendCoins(item.price)) {
      const chosenHex = customColor || item.customColor || item.defaultColor;

      setStoreItems((prev) =>
        prev.map((i) =>
          i.id === id
            ? {
                ...i,
                purchased: true,
                equipped: true,
                redeemed: isVoucherRepurchase ? false : i.redeemed,
                redeemedAt: isVoucherRepurchase ? undefined : i.redeemedAt,
                customColor: chosenHex || i.customColor,
              }
            : i
        )
      );

      // Handle pet adoption / revival + custom color
      if (item.category === 'pets' || (item.petTypeTarget && item.petTypeTarget !== 'all')) {
        const targetType = (item.petTypeTarget || 'cat') as PetType;
        const nextOwnedCount = (kitten.ownedPets || ['cat']).includes(targetType)
          ? (kitten.ownedPets || ['cat']).length
          : (kitten.ownedPets || ['cat']).length + 1;

        setKitten((prev) => {
          const owned = prev.ownedPets || ['cat'];
          const newOwned = owned.includes(targetType) ? owned : [...owned, targetType];
          const existingCustom = prev.customNames?.[targetType] || '';
          const nextDead = (prev.deadPets || []).filter((p) => p !== targetType);
          return {
            ...prev,
            ownedPets: newOwned,
            deadPets: nextDead,
            petType: targetType,
            name: existingCustom,
            hunger: 85,
            thirst: 85,
            hygiene: 85,
            happiness: 85,
            energy: 85,
            mood: 'feliz',
            petColors: chosenHex
              ? { ...(prev.petColors || {}), [targetType]: chosenHex }
              : prev.petColors,
          };
        });

        setAchievements((prev) =>
          prev.map((a) =>
            a.id === 'ach-pet-collector' && !a.unlocked
              ? { ...a, progress: Math.min(a.maxProgress, nextOwnedCount) }
              : a
          )
        );
        if (nextOwnedCount >= 3) {
          unlockAchievement('ach-pet-collector');
        }
      }

      // Handle accessory / hat / outfit custom color
      if (
        item.slotType === 'hat' ||
        item.slotType === 'accessory' ||
        item.slotType === 'outfit' ||
        item.slotType === 'collar' ||
        item.slotType === 'glasses'
      ) {
        setKitten((prev) => ({
          ...prev,
          accessoryColors: chosenHex
            ? { ...(prev.accessoryColors || {}), [item.id]: chosenHex }
            : prev.accessoryColors,
          ...(item.slotType === 'hat' ? { equippedHat: item.id } : {}),
          ...(item.slotType === 'accessory' ? { equippedAccessory: item.id } : {}),
          ...(item.slotType === 'outfit' ? { equippedOutfit: item.id } : {}),
          ...(item.slotType === 'collar' ? { equippedCollar: item.id } : {}),
          ...(item.slotType === 'glasses' ? { equippedGlasses: item.id } : {}),
        }));
        unlockAchievement('ach-pet-dress');
      }

      // Handle tree unlocks
      if (item.slotType === 'tree') {
        setTreeState((prev) => {
          if (item.id === 'item-tree-fairy-lights') {
            return { ...prev, lightsEnabled: true };
          }
          if (
            item.id === 'item-tree-magic-butterfly' &&
            !prev.creaturesUnlocked.includes('Borboleta Lilás')
          ) {
            return {
              ...prev,
              creaturesUnlocked: [...prev.creaturesUnlocked, 'Borboleta Lilás'],
            };
          }
          if (
            item.id === 'item-tree-songbird' &&
            !prev.creaturesUnlocked.includes('Passarinho Cantor')
          ) {
            return {
              ...prev,
              creaturesUnlocked: [...prev.creaturesUnlocked, 'Passarinho Cantor'],
            };
          }
          return prev;
        });
      }

      // Handle Dream House 3D furniture, walls & floors
      if (item.slotType === 'house-furniture' && item.targetId) {
        const furnId = item.targetId;
        const furnInfo = HOUSE_FURNITURE_CATALOG.find((f) => f.id === furnId);
        const totalAfter = dreamHouse.unlockedFurnitureIds.includes(furnId)
          ? dreamHouse.unlockedFurnitureIds.length
          : dreamHouse.unlockedFurnitureIds.length + 1;

        setDreamHouse((prev) => {
          const unlocked = prev.unlockedFurnitureIds.includes(furnId)
            ? prev.unlockedFurnitureIds
            : [...prev.unlockedFurnitureIds, furnId];
          const room = furnInfo?.room || 'sala';
          const currentRoomPlaced = prev.placedFurniture[room] || [];
          const nextRoomPlaced = currentRoomPlaced.includes(furnId)
            ? currentRoomPlaced
            : [...currentRoomPlaced, furnId];
          return {
            ...prev,
            unlockedFurnitureIds: unlocked,
            placedFurniture: {
              ...prev.placedFurniture,
              [room]: nextRoomPlaced,
            },
            customColors: chosenHex
              ? { ...(prev.customColors || {}), [furnId]: chosenHex }
              : prev.customColors,
            comfortLevel: Math.min(10, totalAfter),
          };
        });

        setAchievements((prev) =>
          prev.map((a) => {
            if (a.unlocked) return a;
            if (
              a.id === 'ach-house-architect' ||
              a.id === 'ach-house-palace' ||
              a.id === 'ach-house-full25'
            ) {
              return { ...a, progress: Math.min(a.maxProgress, totalAfter) };
            }
            return a;
          })
        );
        if (totalAfter >= 1) unlockAchievement('ach-house-first');
        if (totalAfter >= 5) unlockAchievement('ach-house-architect');
        if (totalAfter >= 12) unlockAchievement('ach-house-palace');
        if (totalAfter >= 25) unlockAchievement('ach-house-full25');
      }

      if (item.slotType === 'house-wall' && item.targetId) {
        const wallId = item.targetId as HouseWallTheme;
        setDreamHouse((prev) => ({
          ...prev,
          wallTheme: wallId,
          customWallHex: chosenHex || prev.customWallHex,
        }));
        unlockAchievement('ach-house-wall');
      }

      if (item.slotType === 'house-floor' && item.targetId) {
        const floorId = item.targetId as HouseFloorTheme;
        setDreamHouse((prev) => ({
          ...prev,
          floorTheme: floorId,
          customFloorHex: chosenHex || prev.customFloorHex,
        }));
      }

      // Handle Aquarium 3D fish & decor unlocks
      if (item.slotType === 'aquarium-fish' && item.targetId) {
        const fishId = item.targetId;
        setAquarium((prev) => ({
          ...prev,
          unlockedFishIds: prev.unlockedFishIds.includes(fishId)
            ? prev.unlockedFishIds
            : [...prev.unlockedFishIds, fishId],
          activeFishIds: prev.activeFishIds.includes(fishId)
            ? prev.activeFishIds
            : [...prev.activeFishIds, fishId],
        }));
        unlockAchievement('ach-aqua-decor');
      }

      if (item.slotType === 'aquarium-decor' && item.targetId) {
        const decorId = item.targetId;
        setAquarium((prev) => ({
          ...prev,
          unlockedDecorIds: prev.unlockedDecorIds.includes(decorId)
            ? prev.unlockedDecorIds
            : [...prev.unlockedDecorIds, decorId],
          activeDecorIds: prev.activeDecorIds.includes(decorId)
            ? prev.activeDecorIds
            : [...prev.activeDecorIds, decorId],
        }));
        unlockAchievement('ach-aqua-decor');
      }

      soundEngine.playSparkle();
      unlockAchievement('ach-first-purchase');
      logActivityEvent(
        'loja',
        'Comprou na Loja',
        `${item.title} (-${item.price} diamantes)`,
        { diamonds: -item.price, notifyTitle: 'Compra na Loja' }
      );
      triggerHeartExplosion();
      showToast(`Adquiriu "${item.title}"!`, item.icon);
      return true;
    }
    return false;
  };

  const redeemVoucher = (id: string) => {
    if (guardSpectator()) return;
    soundEngine.playSparkle();
    triggerHeartExplosion();
    const redeemedAfter = storeItems.filter(
      (i) => i.category === 'vales' && (i.redeemed || i.id === id)
    ).length;

    setStoreItems((prev) =>
      prev.map((item) =>
        item.id === id
          ? {
              ...item,
              redeemed: true,
              redeemedAt: new Date().toLocaleDateString('pt-BR', {
                day: '2-digit',
                month: '2-digit',
                hour: '2-digit',
                minute: '2-digit',
              }),
            }
          : item
      )
    );
    setAchievements((prev) =>
      prev.map((a) =>
        a.id === 'ach-voucher-3' && !a.unlocked
          ? { ...a, progress: Math.min(a.maxProgress, redeemedAfter) }
          : a
      )
    );
    unlockAchievement('ach-voucher-first');
    if (redeemedAfter >= achTarget('ach-voucher-3')) unlockAchievement('ach-voucher-3');
    const redeemedItem = storeItems.find((i) => i.id === id);
    if (redeemedItem) {
      logActivityEvent('loja', 'Vale resgatado', redeemedItem.title, {
        notifyTitle: 'Vale Resgatado',
      });
    }
    showToast('Vale Amoroso resgatado com sucesso! Gabriel já foi notificado.', 'gift');
  };

  const gainKittenXp = (amount: number) => {
    if (isSpectator) return;
    let leveledUpTo = 0;
    let displayPet = '';

    setKitten((prev) => {
      let newXp = (prev.xp || 0) + amount;
      let newLevel = prev.level || 1;
      let newMaxXp = prev.maxXp || 100;

      while (newXp >= newMaxXp) {
        newXp -= newMaxXp;
        newLevel += 1;
        newMaxXp = Math.round(newMaxXp * 1.35);
        leveledUpTo = newLevel;
      }

      displayPet = getSpeciesDisplayName(prev.petType, prev.name);

      return {
        ...prev,
        xp: newXp,
        level: newLevel,
        maxXp: newMaxXp,
      };
    });

    if (leveledUpTo > 0) {
      soundEngine.playSparkle();
      triggerHeartExplosion();
      addCoins(5, `${displayPet} subiu para o Nível ${leveledUpTo}!`);
      if (leveledUpTo >= 5) {
        unlockAchievement('ach-pet-level5');
      }
    }
  };

  const canGrantPetBonus = (key: string, minIntervalMs = 90_000): boolean => {
    const now = Date.now();
    const last = petBonusThrottleRef.current[key] || 0;
    if (now - last < minIntervalMs) return false;
    petBonusThrottleRef.current[key] = now;
    return true;
  };

  const buyPetFood = (foodId: string, quantity = 1): boolean => {
    if (guardSpectator()) return false;
    const food = findPetFoodById(foodId);
    if (!food) return false;
    const qty = Math.max(1, Math.floor(quantity));
    const totalCost = food.price * qty;
    if (!spendCoins(totalCost)) {
      showToast(`Você precisa de ${totalCost} Diamante(s) para comprar ${food.name}!`, 'store');
      return false;
    }
    soundEngine.playCoin();
    setKitten((prev) => ({
      ...prev,
      foodInventory: {
        ...(prev.foodInventory || {}),
        [food.id]: Math.max(0, (prev.foodInventory?.[food.id] || 0) + qty),
      },
    }));
    showToast(`Comprou ${qty}x ${food.name} para o seu pet!`, 'store');
    return true;
  };

  const petKitten = (_part?: 'head' | 'belly' | 'paw') => {
    if (guardSpectator()) return;
    const activeType = (kitten.petType || 'cat') as PetType;
    if ((kitten.deadPets || []).includes(activeType)) {
      showToast('Este pet virou estrelinha. Adote um novo mascote na Loja ♡', 'paw');
      return;
    }
    soundEngine.playPurr();
    triggerHeartExplosion(0.5, 0.4);

    let reached10 = false;
    let reached50 = false;
    let nextPetCount = 0;
    let petLabel = 'seu mascote';

    setKitten((prev) => {
      nextPetCount = (prev.petCount || 0) + 1;
      petLabel = getSpeciesDisplayName(prev.petType, prev.name);
      if (nextPetCount >= achTarget('ach-pet-cat')) reached10 = true;
      if (nextPetCount >= achTarget('ach-pet-lover50')) reached50 = true;

      return {
        ...prev,
        happiness: Math.min(100, (prev.happiness || 50) + 8),
        fun: Math.min(100, (prev.fun || 50) + 6),
        affectionLevel: (prev.affectionLevel || 0) + 1,
        mood: 'ronronando',
        petCount: nextPetCount,
      };
    });

    setAchievements((prev) =>
      prev.map((a) => {
        if (a.unlocked) return a;
        if (a.id === 'ach-pet-cat' || a.id === 'ach-pet-lover50') {
          return { ...a, progress: Math.min(a.maxProgress, nextPetCount) };
        }
        return a;
      })
    );

    if (reached10) unlockAchievement('ach-pet-cat');
    if (reached50) unlockAchievement('ach-pet-lover50');
    if (canGrantPetBonus('pet', 90_000)) {
      addCoins(1, `Carinho em ${petLabel}`);
      gainKittenXp(8);
    }
  };

  const feedKitten = (
    foodName = 'Comidinha Especial',
    hungerBoost = 30,
    happyBoost = 10,
    foodId?: string
  ): boolean => {
    if (guardSpectator()) return false;
    const activeType = (kitten.petType || 'cat') as PetType;
    if ((kitten.deadPets || []).includes(activeType)) {
      showToast('Este pet virou estrelinha. Adote um novo mascote na Loja ♡', 'paw');
      return false;
    }
    const unlockedRooms = dreamHouse.unlockedRooms || ['sala'];
    if (!unlockedRooms.includes('cozinha')) {
      showToast('Desbloqueie o cômodo Cozinha na Casa dos Sonhos para alimentar!', 'house');
      return false;
    }
    const kitchenPlaced = dreamHouse.placedFurniture?.cozinha || [];
    if (!kitchenPlaced.includes('house-pet-bowl')) {
      showToast('Compre e coloque o Pote de Ração & Água na Cozinha primeiro!', 'paw');
      return false;
    }

    if (foodId) {
      const currentQty = kitten.foodInventory?.[foodId] || 0;
      if (currentQty <= 0) {
        showToast(`Compre ${foodName} na tabela de comidas antes de servir!`, 'store');
        return false;
      }
    }

    const catalogFood = foodId ? findPetFoodById(foodId) : undefined;
    const thirstBonus = catalogFood?.thirstBoost || 0;

    soundEngine.playEat();
    triggerHeartExplosion(0.5, 0.4);
    const label = getSpeciesDisplayName(kitten.petType, kitten.name);
    setKitten((prev) => {
      const nextInventory = { ...(prev.foodInventory || {}) };
      if (foodId) {
        nextInventory[foodId] = Math.max(0, (nextInventory[foodId] || 0) - 1);
      }
      return {
        ...prev,
        hunger: Math.min(100, (prev.hunger || 50) + hungerBoost),
        thirst: Math.min(100, (prev.thirst || 50) + thirstBonus),
        happiness: Math.min(100, (prev.happiness || 50) + happyBoost),
        mood: 'feliz',
        isEating: true,
        lastFedTimestamp: Date.now(),
        lastFed: new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }),
        foodInventory: nextInventory,
      };
    });
    gainKittenXp(12);
    if (canGrantPetBonus('feed', 60_000)) {
      addCoins(1, `${label} saboreou ${foodName}`);
    }
    setTimeout(() => {
      setKitten((prev) => ({ ...prev, isEating: false }));
    }, 1800);
    return true;
  };

  const giveWaterKitten = (foodId?: string, thirstBoost = 35): boolean => {
    if (guardSpectator()) return false;
    const activeType = (kitten.petType || 'cat') as PetType;
    if ((kitten.deadPets || []).includes(activeType)) {
      showToast('Este pet virou estrelinha. Adote um novo mascote na Loja ♡', 'paw');
      return false;
    }
    const unlockedRooms = dreamHouse.unlockedRooms || ['sala'];
    if (!unlockedRooms.includes('cozinha')) {
      showToast('Desbloqueie o cômodo Cozinha na Casa dos Sonhos para dar água!', 'house');
      return false;
    }
    const kitchenPlaced = dreamHouse.placedFurniture?.cozinha || [];
    if (!kitchenPlaced.includes('house-pet-bowl')) {
      showToast('Compre e coloque o Pote de Ração & Água na Cozinha primeiro!', 'aqua');
      return false;
    }

    if (foodId) {
      const currentQty = kitten.foodInventory?.[foodId] || 0;
      if (currentQty <= 0) {
        const drinkInfo = findPetFoodById(foodId);
        showToast(`Compre ${drinkInfo?.name || 'a bebida'} na tabela primeiro!`, 'store');
        return false;
      }
    }

    const drinkInfo = foodId ? findPetFoodById(foodId) : undefined;
    soundEngine.playDrink();
    const label = getSpeciesDisplayName(kitten.petType, kitten.name);
    setKitten((prev) => {
      const nextInventory = { ...(prev.foodInventory || {}) };
      if (foodId) {
        nextInventory[foodId] = Math.max(0, (nextInventory[foodId] || 0) - 1);
      }
      return {
        ...prev,
        thirst: Math.min(100, (prev.thirst || 50) + thirstBoost),
        hunger: Math.min(100, (prev.hunger || 50) + (drinkInfo?.hungerBoost || 0)),
        happiness: Math.min(100, (prev.happiness || 50) + (drinkInfo?.happyBoost || 6)),
        mood: 'feliz',
        isDrinking: true,
        lastFedTimestamp: Date.now(),
        foodInventory: nextInventory,
      };
    });
    gainKittenXp(8);
    if (canGrantPetBonus('water', 60_000)) {
      addCoins(1, `${label} bebeu ${drinkInfo?.name || 'água fresquinha'}`);
    }
    setTimeout(() => {
      setKitten((prev) => ({ ...prev, isDrinking: false }));
    }, 1600);
    return true;
  };

  const batheKitten = (boostAmount = 100): boolean => {
    if (guardSpectator()) return false;
    const activeType = (kitten.petType || 'cat') as PetType;
    if ((kitten.deadPets || []).includes(activeType)) {
      showToast('Este pet virou estrelinha. Adote um novo mascote na Loja ♡', 'paw');
      return false;
    }
    const unlockedRooms = dreamHouse.unlockedRooms || ['sala'];
    if (!unlockedRooms.includes('banheiro')) {
      showToast('Construa o Banheiro na Casa dos Sonhos para dar banho no mascote!', 'bath');
      return false;
    }

    const rem = getCooldownRemaining(kitten.cooldowns, 'pet_bath');
    if (rem > 0) {
      showToast(`Limpinho! Próximo banho em ${formatCooldownMs(rem)}`, 'aqua');
      return false;
    }

    soundEngine.playBathSplash();
    triggerHeartExplosion(0.5, 0.4);
    const label = getSpeciesDisplayName(kitten.petType, kitten.name);
    setKitten((prev) => ({
      ...prev,
      hygiene: boostAmount >= 100 ? 100 : Math.min(100, (prev.hygiene || 50) + boostAmount),
      happiness: Math.min(100, (prev.happiness || 50) + 10),
      mood: 'feliz',
      isBathing: true,
      lastBathed: new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }),
      cooldowns: {
        ...(prev.cooldowns || {}),
        pet_bath: Date.now() + COOLDOWN_MS.pet_bath,
      },
    }));
    gainKittenXp(14);
    addCoins(1, `${label} tomou um banho cheiroso`);
    setTimeout(() => {
      setKitten((prev) => ({ ...prev, isBathing: false }));
    }, 2000);
    return true;
  };

  const toggleSleepKitten = (): boolean => {
    if (guardSpectator()) return false;
    const activeType = (kitten.petType || 'cat') as PetType;
    if ((kitten.deadPets || []).includes(activeType)) {
      showToast('Este pet virou estrelinha. Adote um novo mascote na Loja ♡', 'paw');
      return false;
    }
    const label = getSpeciesDisplayName(kitten.petType, kitten.name);
    if (!kitten.isSleeping) {
      const rem = getCooldownRemaining(kitten.cooldowns, 'pet_sleep');
      if (rem > 0) {
        showToast(`Sem soninho ainda! Descanso disponível em ${formatCooldownMs(rem)}`, 'clock');
        return false;
      }
      soundEngine.playSleepSnore();
      showToast(`${label} apagou o abajur para descansar...`, 'clock');
      setKitten((prev) => ({
        ...prev,
        isSleeping: true,
        mood: 'dormindo',
        energy: Math.min(100, (prev.energy || 50) + 15),
        lastSlept: new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }),
        cooldowns: {
          ...(prev.cooldowns || {}),
          pet_sleep: Date.now() + COOLDOWN_MS.pet_sleep,
        },
      }));
      return true;
    }

    soundEngine.playMeowHappy();
    showToast(`${label} acordou cheio de energia!`, 'sparkles');
    setKitten((prev) => ({
      ...prev,
      isSleeping: false,
      mood: 'feliz',
      energy: Math.min(100, (prev.energy || 50) + 25),
    }));
    return true;
  };

  const playWithKitten = (toyName = 'Novelo de Lã', source: 'toy' | 'dance' = 'toy'): boolean => {
    if (guardSpectator()) return false;
    const activeType = (kitten.petType || 'cat') as PetType;
    if ((kitten.deadPets || []).includes(activeType)) {
      showToast('Este pet virou estrelinha. Adote um novo mascote na Loja ♡', 'paw');
      return false;
    }

    soundEngine.playToyBoing();
    triggerHeartExplosion(0.5, 0.4);
    const label = getSpeciesDisplayName(kitten.petType, kitten.name);
    setKitten((prev) => ({
      ...prev,
      fun: Math.min(100, (prev.fun || 50) + 30),
      energy: Math.max(10, (prev.energy || 80) - 4),
      hygiene: Math.max(15, (prev.hygiene || 70) - 2),
      happiness: Math.min(100, (prev.happiness || 50) + 15),
      mood: 'brincalhao',
      isPlayMode: true,
      lastPlayed: new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }),
    }));
    gainKittenXp(12);
    if (canGrantPetBonus(source === 'dance' ? 'dance' : 'play', 90_000)) {
      addCoins(2, source === 'dance' ? `${label} arrasou na dança` : `${label} brincou com ${toyName}`);
    }
    setTimeout(() => {
      setKitten((prev) => ({ ...prev, isPlayMode: false }));
    }, 2000);
    return true;
  };

  const equipKittenItem = (
    itemId: string,
    category: 'hat' | 'accessory' | 'outfit' | 'collar' | 'glasses'
  ) => {
    if (guardSpectator()) return;
    soundEngine.playHeartPop();
    setKitten((prev) => {
      if (category === 'hat') {
        const isCurrent = prev.equippedHat === itemId;
        return { ...prev, equippedHat: isCurrent ? '' : itemId };
      } else if (category === 'collar') {
        const isCurrent = prev.equippedCollar === itemId;
        return { ...prev, equippedCollar: isCurrent ? '' : itemId };
      } else if (category === 'glasses') {
        const isCurrent = prev.equippedGlasses === itemId;
        return { ...prev, equippedGlasses: isCurrent ? '' : itemId };
      } else if (category === 'accessory') {
        const isCurrent = prev.equippedAccessory === itemId;
        return { ...prev, equippedAccessory: isCurrent ? '' : itemId };
      } else {
        const isCurrent = prev.equippedOutfit === itemId;
        return { ...prev, equippedOutfit: isCurrent ? '' : itemId };
      }
    });
    showToast('Look do mascote atualizado!', 'sparkles');
  };

  const switchPet = (petType: PetType) => {
    if (guardSpectator()) return;
    const species = PET_SPECIES_CATALOG.find((s) => s.type === petType);
    soundEngine.playSparkle();
    triggerHeartExplosion(0.5, 0.4);
    setKitten((prev) => {
      const savedName = prev.customNames?.[petType] || '';
      return {
        ...prev,
        petType,
        name: savedName,
        mood: 'feliz',
      };
    });
    const displayName = kitten.customNames?.[petType] || species?.name || 'Mascote';
    showToast(`Agora cuidando de ${displayName}!`, 'paw');
  };

  const renamePet = (newName: string) => {
    if (guardSpectator()) return;
    const cleaned = newName.trim();
    if (!cleaned) return;
    soundEngine.playHeartPop();
    setKitten((prev) => {
      const typeKey = (prev.petType || 'cat') as PetType;
      return {
        ...prev,
        name: cleaned,
        customNames: {
          ...(prev.customNames || {}),
          [typeKey]: cleaned,
        },
      };
    });
    showToast(`Nome salvo: "${cleaned}"!`, 'sparkles');
  };

  const adoptPet = (petType: PetType, customColor?: string) => {
    if (guardSpectator()) return;
    const species = PET_SPECIES_CATALOG.find((s) => s.type === petType);
    const nextOwnedCount = (kitten.ownedPets || ['cat']).includes(petType)
      ? (kitten.ownedPets || ['cat']).length
      : (kitten.ownedPets || ['cat']).length + 1;

    setKitten((prev) => {
      const currentOwned = prev.ownedPets || ['cat'];
      const newOwned = currentOwned.includes(petType) ? currentOwned : [...currentOwned, petType];
      const existingName = prev.customNames?.[petType] || '';
      const nextDead = (prev.deadPets || []).filter((p) => p !== petType);
      return {
        ...prev,
        ownedPets: newOwned,
        deadPets: nextDead,
        petType,
        name: existingName,
        hunger: 85,
        thirst: 85,
        hygiene: 85,
        happiness: 85,
        energy: 85,
        petColors: customColor
          ? { ...(prev.petColors || {}), [petType]: customColor }
          : prev.petColors,
      };
    });
    setAchievements((prev) =>
      prev.map((a) =>
        a.id === 'ach-pet-collector' && !a.unlocked
          ? { ...a, progress: Math.min(a.maxProgress, nextOwnedCount) }
          : a
      )
    );
    if (nextOwnedCount >= 3) {
      unlockAchievement('ach-pet-collector');
    }
    soundEngine.playSparkle();
    triggerHeartExplosion(0.5, 0.4);
    showToast(`Adotou ${species?.name || 'Novo Mascote'}! Escolha o nome dele(a)!`, 'paw');
  };

  const setPetColor = (petType: PetType, hex: string) => {
    if (guardSpectator()) return;
    soundEngine.playHeartPop();
    setKitten((prev) => {
      const nextPartColors = { ...(prev.petPartColors || {}) };
      delete nextPartColors[petType];
      return {
        ...prev,
        petColors: {
          ...(prev.petColors || {}),
          [petType]: hex,
        },
        petPartColors: nextPartColors,
      };
    });
    showToast('Cor personalizada aplicada ao mascote!', 'sparkles');
  };

  const setPetPartColor = (petType: PetType, partKey: string, hex: string) => {
    if (guardSpectator()) return;
    soundEngine.playHeartPop();
    setKitten((prev) => ({
      ...prev,
      petPartColors: {
        ...(prev.petPartColors || {}),
        [petType]: {
          ...(prev.petPartColors?.[petType] || {}),
          [partKey]: hex,
        },
      },
    }));
  };

  const setPetPartColorsBatch = (
    petType: PetType,
    parts: Record<string, string>,
    toastMessage?: string
  ) => {
    if (guardSpectator()) return;
    soundEngine.playHeartPop();
    setKitten((prev) => {
      const nextPetColors = { ...(prev.petColors || {}) };
      delete nextPetColors[petType];
      return {
        ...prev,
        petColors: nextPetColors,
        petPartColors: {
          ...(prev.petPartColors || {}),
          [petType]: { ...parts },
        },
      };
    });
    if (toastMessage) {
      showToast(toastMessage, 'sparkles');
    }
  };

  const clearPetPartColors = (petType: PetType) => {
    if (guardSpectator()) return;
    soundEngine.playHeartPop();
    setKitten((prev) => {
      const nextPartColors = { ...(prev.petPartColors || {}) };
      delete nextPartColors[petType];
      const nextPetColors = { ...(prev.petColors || {}) };
      delete nextPetColors[petType];
      return {
        ...prev,
        petColors: nextPetColors,
        petPartColors: nextPartColors,
      };
    });
    showToast('Cores originais do mascote restauradas!', 'sparkles');
  };

  const setAccessoryColor = (itemId: string, hex: string) => {
    if (guardSpectator()) return;
    soundEngine.playHeartPop();
    setKitten((prev) => ({
      ...prev,
      accessoryColors: {
        ...(prev.accessoryColors || {}),
        [itemId]: hex,
      },
    }));
    showToast('Cor do acessório atualizada!', 'sparkles');
  };

  const applyTreeXpGain = (xpGain: number, careType: 'water' | 'sun' | 'prune', cdKey: string, cdDuration: number) => {
    let evolvedTo = 0;

    setTreeState((prev) => {
      let newXp = (prev.xp || 0) + xpGain;
      let newLevel = prev.level || 1;
      let newMaxXp = prev.maxXp || 100;

      while (newXp >= newMaxXp && newLevel < 10) {
        newXp -= newMaxXp;
        newLevel += 1;
        newMaxXp = Math.round(newMaxXp * 1.25);
        evolvedTo = newLevel;
      }

      if (newLevel >= 10) {
        newXp = Math.min(newXp, newMaxXp);
      }

      return {
        ...prev,
        waterCount: careType === 'water' ? (prev.waterCount || 0) + 1 : prev.waterCount || 0,
        sunCount: careType === 'sun' ? (prev.sunCount || 0) + 1 : prev.sunCount || 0,
        pruneCount: careType === 'prune' ? (prev.pruneCount || 0) + 1 : prev.pruneCount || 0,
        xp: newXp,
        maxXp: newMaxXp,
        level: newLevel,
        stageName: getTreeStageName(newLevel),
        lastWatered:
          careType === 'water'
            ? new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })
            : prev.lastWatered,
        cooldowns: {
          ...(prev.cooldowns || {}),
          [cdKey]: Date.now() + cdDuration,
        },
      };
    });

    if (evolvedTo > 0) {
      addCoins(5, `Árvore do Amor evoluiu para Nv.${evolvedTo}`);
      if (evolvedTo >= 2) unlockAchievement('ach-tree-lvl2');
      if (evolvedTo >= 5) unlockAchievement('ach-tree-lvl5');
      if (evolvedTo >= 8) unlockAchievement('ach-tree-lvl8');
      if (evolvedTo >= 10) unlockAchievement('ach-tree-lvl10');
    }
  };

  const waterLoveTree = (): boolean => {
    if (guardSpectator()) return false;
    const rem = getCooldownRemaining(treeState.cooldowns, 'tree_water');
    if (rem > 0) {
      showToast(`Solo bem regado! Próxima rega em ${formatCooldownMs(rem)}`, 'aqua');
      return false;
    }
    soundEngine.playWaterDrop();
    setTreeWaterCount((prev) => prev + 1);
    applyTreeXpGain(25, 'water', 'tree_water', COOLDOWN_MS.tree_water);
    unlockAchievement('ach-tree-water');
    addCoins(1, 'Regou a Árvore do Amor');
    triggerHeartExplosion(0.5, 0.4);
    return true;
  };

  const sunLoveTree = (): boolean => {
    if (guardSpectator()) return false;
    const rem = getCooldownRemaining(treeState.cooldowns, 'tree_sun');
    if (rem > 0) {
      showToast(`Raios absorvidos! Novo banho de sol em ${formatCooldownMs(rem)}`, 'sparkles');
      return false;
    }
    soundEngine.playSparkle();
    applyTreeXpGain(20, 'sun', 'tree_sun', COOLDOWN_MS.tree_sun);
    triggerHeartExplosion(0.5, 0.3);
    addCoins(1, 'Banho de Sol na Árvore');
    return true;
  };

  const pruneLoveTree = (): boolean => {
    if (guardSpectator()) return false;
    const rem = getCooldownRemaining(treeState.cooldowns, 'tree_prune');
    if (rem > 0) {
      showToast(`Folhagem cuidada! Nova poda em ${formatCooldownMs(rem)}`, 'tree');
      return false;
    }
    soundEngine.playHeartPop();
    applyTreeXpGain(15, 'prune', 'tree_prune', COOLDOWN_MS.tree_prune);
    triggerHeartExplosion(0.5, 0.35);
    addCoins(1, 'Cuidado de Jardinagem');
    return true;
  };

  const addPromiseRibbon = (promiseText: string): boolean => {
    if (guardSpectator()) return false;
    if (!promiseText.trim()) return false;
    const rem = getCooldownRemaining(treeState.cooldowns, 'tree_ribbon');
    if (rem > 0) {
      showToast(`Aguarde ${formatCooldownMs(rem)} para amarrar outra fita`, 'clock');
      return false;
    }
    soundEngine.playSparkle();
    const nextRibbonsCount = (treeState.promiseRibbons || []).length + 1;
    setTreeState((prev) => ({
      ...prev,
      promiseRibbons: [...(prev.promiseRibbons || []), promiseText.trim()],
      cooldowns: {
        ...(prev.cooldowns || {}),
        tree_ribbon: Date.now() + COOLDOWN_MS.tree_ribbon,
      },
    }));
    setAchievements((prev) =>
      prev.map((a) =>
        a.id === 'ach-tree-ribbons5' && !a.unlocked
          ? { ...a, progress: Math.min(a.maxProgress, nextRibbonsCount) }
          : a
      )
    );
    if (nextRibbonsCount >= achTarget('ach-tree-ribbons5')) unlockAchievement('ach-tree-ribbons5');
    addCoins(2, 'Fita de Promessa amarrada nos galhos');
    triggerHeartExplosion(0.5, 0.4);
    return true;
  };

  const harvestTreeFruit = (index: number): string | null => {
    if (guardSpectator()) return null;
    const rem = getCooldownRemaining(treeState.cooldowns, 'tree_fruit');
    if (rem > 0) {
      showToast(`Novos frutos amadurecendo! Volte em ${formatCooldownMs(rem)}`, 'flower');
      return null;
    }
    const fruitMessages = [
      '“Você é o amor mais doce que a vida me deu.” ♡',
      '“Seu riso tem gosto de felicidade plena.” ♡',
      '“Amo a mulher forte e bondosa que você é.” ♡',
      '“Hoje e sempre, meu coração bate no compasso do seu.” ♡',
      '“Obrigado por ser minha melhor companhia de todos os dias.” ♡',
    ];
    soundEngine.playFruitHarvest();
    triggerHeartExplosion(0.5, 0.45);
    const nextFruits = (treeState.fruitsHarvested || 0) + 1;
    setTreeState((prev) => ({
      ...prev,
      fruitsHarvested: nextFruits,
      cooldowns: {
        ...(prev.cooldowns || {}),
        tree_fruit: Date.now() + COOLDOWN_MS.tree_fruit,
      },
    }));
    setAchievements((prev) =>
      prev.map((a) =>
        a.id === 'ach-tree-fruits5' && !a.unlocked
          ? { ...a, progress: Math.min(a.maxProgress, nextFruits) }
          : a
      )
    );
    if (nextFruits >= achTarget('ach-tree-fruits5')) unlockAchievement('ach-tree-fruits5');
    addCoins(1, 'Colheu um Fruto do Amor');
    return fruitMessages[index % fruitMessages.length];
  };

  const plantLoveSeed = (): boolean => {
    if (guardSpectator()) return false;
    const level = treeState.level || 1;
    if (level >= 10) {
      showToast('A Árvore do Amor já atingiu a plenitude no Nível 10!', 'tree');
      return false;
    }
    const seedCost = 100;
    if (!spendCoins(seedCost)) {
      return false;
    }
    soundEngine.playSparkle();
    applyTreeXpGain(50, 'water', 'tree_seed', 0);
    unlockAchievement('ach-tree-water');
    triggerHeartExplosion(0.5, 0.4);
    showToast('Nova semente plantada! A Árvore recebeu +50 XP', 'seed');
    return true;
  };

  const sendChatMessage = async (
    textOrPayload:
      | string
      | {
          text: string;
          senderRole?: 'eu' | 'ela';
          msgType?: 'text' | 'audio' | 'image';
          mediaUrl?: string;
          audioDuration?: string;
        },
    explicitRole: 'eu' | 'ela' = 'ela'
  ) => {
    const payload =
      typeof textOrPayload === 'string'
        ? { text: textOrPayload, senderRole: explicitRole }
        : textOrPayload;

    const cleanText = (payload.text || '').trim();
    const msgType = payload.msgType || 'text';
    if (!cleanText && !payload.mediaUrl) return;

    // Gabriel Spectator automatically sends as Gabriel ('eu')
    const senderRole: 'eu' | 'ela' = isSpectator
      ? 'eu'
      : payload.senderRole || explicitRole;

    soundEngine.playHeartPop();
    const senderName = senderRole === 'eu' ? config.myName : config.partnerName;
    const timeLabel = new Date().toLocaleTimeString('pt-BR', {
      hour: '2-digit',
      minute: '2-digit',
    });
    const msgId = `msg-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;

    const optimisticMsg: ChatMessage = {
      id: msgId,
      sender: senderRole === 'eu' ? 'me' : 'partner',
      senderName,
      text: cleanText,
      time: timeLabel,
      createdAt: new Date().toISOString(),
      status: 'sent',
      hasHeart: true,
      msgType,
      mediaUrl: payload.mediaUrl,
      attachmentImg: msgType === 'image' ? payload.mediaUrl : undefined,
      audioDuration: payload.audioDuration,
    };

    const totalSentAfter = chatMessages.filter((m) => m.sender === 'partner').length + 1;

    setChatMessages((prev) =>
      prev.some((m) => m.id === msgId) ? prev : [...prev, optimisticMsg]
    );

    if (!isSpectator) {
      trackDailyAction('send_chat', 1);
      unlockAchievement('ach-chat-first');
      setAchievements((prev) =>
        prev.map((a) =>
          (a.id === 'ach-chat-10' || a.id === 'ach-chat-250' || a.id === 'ach-chat-500') &&
          !a.unlocked
            ? { ...a, progress: Math.min(a.maxProgress, totalSentAfter) }
            : a
        )
      );
      if (totalSentAfter >= achTarget('ach-chat-10')) unlockAchievement('ach-chat-10');
      if (totalSentAfter >= achTarget('ach-chat-250')) unlockAchievement('ach-chat-250');
      if (totalSentAfter >= achTarget('ach-chat-500')) unlockAchievement('ach-chat-500');
      if (msgType === 'audio') {
        unlockAchievement('ach-chat-voice');
      }
      if (msgType === 'image') {
        unlockAchievement('ach-chat-photo');
      }
    }

    const saved = await sendSupabaseMessage({
      id: msgId,
      senderRole,
      senderName,
      text: cleanText,
      timeLabel,
      msgType,
      mediaUrl: payload.mediaUrl,
      audioDuration: payload.audioDuration,
    });

    if (saved) {
      setChatMessages((prev) =>
        prev.map((m) => (m.id === msgId ? { ...saved, status: m.readAt ? 'read' : 'delivered' } : m))
      );
    }
  };

  const deleteChatMessageForMe = (msgId: string) => {
    if (!msgId) return;
    setDeletedForMeIds((prev) => {
      if (prev.includes(msgId)) return prev;
      const next = [...prev, msgId].slice(-500);
      if (typeof window !== 'undefined') {
        try {
          window.localStorage.setItem(CHAT_HIDDEN_IDS_KEY, JSON.stringify(next));
        } catch {
          // Ignore storage quota errors
        }
      }
      return next;
    });
    showToast('Mensagem ocultada neste aparelho.', 'chat');
  };

  const deleteChatMessageForEveryone = async (msgId: string) => {
    if (!msgId) return;
    setChatMessages((prev) =>
      prev.map((m) =>
        m.id === msgId
          ? {
              ...m,
              text: 'Mensagem apagada',
              msgType: 'text',
              mediaUrl: undefined,
              attachmentImg: undefined,
              isAudio: false,
              audioDuration: undefined,
              hasHeart: false,
              deletedForAll: true,
            }
          : m
      )
    );
    const ok = await deleteSupabaseMessageForEveryone(msgId);
    showToast(ok ? 'Mensagem apagada para todos.' : 'Mensagem apagada localmente.', 'chat');
  };

  const triggerEasterEgg = (id: string) => {
    const egg = easterEggs.find((e) => e.id === id);
    if (!egg) return;

    if (isSpectator) {
      setRecentEasterEgg({ ...egg, discovered: true, rewardClaimed: true, justDiscovered: false });
      soundEngine.playHeartPop();
      return;
    }

    const alreadyClaimed =
      egg.discovered || egg.rewardClaimed || claimedEasterEggIdsRef.current.has(id);

    if (!alreadyClaimed) {
      claimedEasterEggIdsRef.current.add(id);
      const todayLabel = new Date().toLocaleDateString('pt-BR');
      const discoveredCount =
        easterEggs.filter((e) => e.discovered || e.id === id).length;

      setEasterEggs((prev) =>
        prev.map((e) =>
          e.id === id
            ? {
                ...e,
                discovered: true,
                rewardClaimed: true,
                discoveredAt: e.discoveredAt || todayLabel,
              }
            : e
        )
      );
      setAchievements((prev) =>
        prev.map((a) =>
          a.id === 'ach-eggs-all' && !a.unlocked
            ? { ...a, progress: Math.min(a.maxProgress, discoveredCount) }
            : a
        )
      );
      addCoins(egg.rewardCoins, `Easter Egg Descoberto!`);
      unlockAchievement('ach-easter-egg');
      if (discoveredCount >= 5) unlockAchievement('ach-eggs-all');
      setRecentEasterEgg({ ...egg, discovered: true, rewardClaimed: true, justDiscovered: true });
      triggerHeartExplosion();
    } else {
      setRecentEasterEgg({ ...egg, discovered: true, rewardClaimed: true, justDiscovered: false });
      soundEngine.playHeartPop();
    }
  };

  const closeEasterEggModal = () => {
    setRecentEasterEgg(null);
  };

  const updateConfig = (newConfig: Partial<CoupleConfig>) => {
    allowSpectatorWorldSaveRef.current = true;
    setConfig((prev) => {
      const next: CoupleConfig = {
        ...prev,
        ...newConfig,
        ...(newConfig.customGlbModels
          ? {
              customGlbModels: {
                pets: { ...(newConfig.customGlbModels.pets || {}) },
                furniture: { ...(newConfig.customGlbModels.furniture || {}) },
              },
            }
          : {}),
      };
      if (newConfig.customGlbModels !== undefined) {
        writeLocalCustomGlbModels(next.customGlbModels);
      }
      return next;
    });
    showToast('Configurações atualizadas!', 'sparkles');
  };

  const updateGameRecord = (partial: Partial<GameRecords>) => {
    if (isSpectator) return;
    const nextGamesCount = partial.gamesPlayed ?? (gameRecords.gamesPlayed || 0) + 1;
    setGameRecords((prev) => ({
      ...prev,
      ...partial,
      gamesPlayed: Math.max(prev.gamesPlayed || 0, nextGamesCount),
    }));
    setAchievements((prev) =>
      prev.map((a) =>
        (a.id === 'ach-arcade-10' ||
          a.id === 'ach-arcade-25' ||
          a.id === 'ach-arcade-75' ||
          a.id === 'ach-arcade-200') &&
        !a.unlocked
          ? { ...a, progress: Math.min(a.maxProgress, nextGamesCount) }
          : a
      )
    );
    if (nextGamesCount >= 1) unlockAchievement('ach-memory-game');
    if (nextGamesCount >= achTarget('ach-arcade-10')) unlockAchievement('ach-arcade-10');
    if (nextGamesCount >= achTarget('ach-arcade-25')) unlockAchievement('ach-arcade-25');
    if (nextGamesCount >= achTarget('ach-arcade-75')) unlockAchievement('ach-arcade-75');
    if (nextGamesCount >= achTarget('ach-arcade-200')) unlockAchievement('ach-arcade-200');
  };

  const claimGameReward = (
    gameId: string,
    baseDiamonds: number,
    reason: string,
    score?: number
  ): { rewarded: number; capped: boolean; cooldownSec?: number } => {
    if (isSpectator) {
      return { rewarded: 0, capped: false };
    }

    const now = Date.now();
    const todayKey = new Date().toISOString().split('T')[0];
    const sameDay = gameRecords.dailyPlayDate === todayKey;
    const prevCounts = sameDay ? gameRecords.dailyRewardsCount || {} : {};
    const prevTimestamps = sameDay ? gameRecords.lastRewardAt || {} : {};
    const countToday = prevCounts[gameId] || 0;
    const lastAt = prevTimestamps[gameId] || 0;
    const cooldownMs = 120_000;
    const maxDailyRewardsPerGame = 2;

    const nextGamesCount = (gameRecords.gamesPlayed || 0) + 1;
    const nextHighest = Math.max(gameRecords.highestScore || 0, score ?? 0);

    if (countToday >= maxDailyRewardsPerGame) {
      setGameRecords((prev) => ({
        ...prev,
        dailyPlayDate: todayKey,
        dailyRewardsCount: prevCounts,
        lastRewardAt: prevTimestamps,
        gamesPlayed: nextGamesCount,
        highestScore: nextHighest,
      }));
      showToast(
        'Partida concluída! Limite diário de diamantes neste jogo atingido — continue jogando por diversão!',
        'game'
      );
      return { rewarded: 0, capped: true };
    }

    if (lastAt > 0 && now - lastAt < cooldownMs) {
      const remSec = Math.ceil((cooldownMs - (now - lastAt)) / 1000);
      setGameRecords((prev) => ({
        ...prev,
        dailyPlayDate: todayKey,
        dailyRewardsCount: prevCounts,
        lastRewardAt: prevTimestamps,
        gamesPlayed: nextGamesCount,
        highestScore: nextHighest,
      }));
      showToast(
        `Vitória registrada! Próxima recompensa neste jogo em ${remSec}s.`,
        'clock'
      );
      return { rewarded: 0, capped: true, cooldownSec: remSec };
    }

    const granted = Math.max(1, Math.min(2, Math.round(baseDiamonds)));
    setGameRecords((prev) => ({
      ...prev,
      dailyPlayDate: todayKey,
      dailyRewardsCount: { ...prevCounts, [gameId]: countToday + 1 },
      lastRewardAt: { ...prevTimestamps, [gameId]: now },
      gamesPlayed: nextGamesCount,
      highestScore: nextHighest,
    }));

    setAchievements((prev) =>
      prev.map((a) =>
        (a.id === 'ach-arcade-10' ||
          a.id === 'ach-arcade-25' ||
          a.id === 'ach-arcade-75' ||
          a.id === 'ach-arcade-200') &&
        !a.unlocked
          ? { ...a, progress: Math.min(a.maxProgress, nextGamesCount) }
          : a
      )
    );
    unlockAchievement('ach-memory-game');
    if (nextGamesCount >= achTarget('ach-arcade-10')) unlockAchievement('ach-arcade-10');
    if (nextGamesCount >= achTarget('ach-arcade-25')) unlockAchievement('ach-arcade-25');
    if (nextGamesCount >= achTarget('ach-arcade-75')) unlockAchievement('ach-arcade-75');
    if (nextGamesCount >= achTarget('ach-arcade-200')) unlockAchievement('ach-arcade-200');
    addCoins(granted, reason);
    const xpRes = grantPlayerXp(8);
    if (xpRes.leveledUp) {
      window.setTimeout(() => {
        showToast(
          `Você subiu para o nível ${xpRes.nextState.level}: ${getLevelTitle(xpRes.nextState.level)}.`,
          'sparkles',
          undefined,
          { targetView: 'perfil' }
        );
      }, 750);
    }
    return { rewarded: granted, capped: false };
  };

  const addQuizQuestion = (q: Omit<QuizQuestion, 'id' | 'isCustom'>) => {
    allowSpectatorWorldSaveRef.current = true;
    soundEngine.playSparkle();
    const item: QuizQuestion = {
      ...q,
      id: `quiz-custom-${Date.now()}`,
      isCustom: true,
    };
    setCustomQuizQuestions((prev) => [item, ...prev]);
    showToast('Pergunta adicionada ao Mega Quiz!', 'trophy');
  };

  const removeQuizQuestion = (id: string) => {
    allowSpectatorWorldSaveRef.current = true;
    setCustomQuizQuestions((prev) => prev.filter((q) => q.id !== id));
    showToast('Pergunta removida do Quiz.', 'trophy');
  };

  const addTimeCapsule = (capsule: Omit<TimeCapsuleItem, 'id' | 'createdAt'>) => {
    allowSpectatorWorldSaveRef.current = true;
    soundEngine.playSparkle();
    const item: TimeCapsuleItem = {
      ...capsule,
      id: `capsule-${Date.now()}`,
      createdAt: new Date().toISOString().split('T')[0],
    };
    setTimeCapsules((prev) => [item, ...prev]);
    showToast('Nova mensagem guardada na Cápsula do Tempo!', 'clock');
  };

  const removeTimeCapsule = (id: string) => {
    allowSpectatorWorldSaveRef.current = true;
    setTimeCapsules((prev) => prev.filter((c) => c.id !== id));
    showToast('Cápsula removida.', 'clock');
  };

  const addCoupleGoal = (goal: Omit<CoupleGoal, 'id' | 'completed'>) => {
    allowSpectatorWorldSaveRef.current = true;
    const authorFromPasscode: 'Samella' | 'Gabriel' = isSpectator ? 'Gabriel' : 'Samella';
    soundEngine.playSparkle();
    const item: CoupleGoal = {
      ...goal,
      addedBy: authorFromPasscode,
      id: `goal-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
      completed: false,
      rewardClaimed: false,
    };
    setCoupleGoals((prev) => [item, ...prev]);
    if (!isSpectator) {
      unlockAchievement('ach-goal-first');
    }
    showToast(`Desejo salvo na lista por ${authorFromPasscode}!`, 'sparkles');
  };

  const updateCoupleGoal = (id: string, updates: Partial<CoupleGoal>) => {
    allowSpectatorWorldSaveRef.current = true;
    soundEngine.playHeartPop();
    setCoupleGoals((prev) =>
      prev.map((g) =>
        g.id === id ? { ...g, ...updates, addedBy: g.addedBy || updates.addedBy } : g
      )
    );
    showToast('Desejo atualizado!', 'sparkles');
  };

  const contributeToGoalPiggy = (goalId: string, amount: number): boolean => {
    const cleanAmt = Math.max(1, Math.round(amount));
    const target = coupleGoals.find((g) => g.id === goalId);
    if (!target) return false;
    const goalTarget = Math.max(1, target.piggyTarget || 0);
    if (goalTarget <= 0) return false;
    const currentSaved = Math.max(0, target.piggySaved || 0);
    if (currentSaved >= goalTarget) {
      showToast('O cofrinho deste plano já bateu 100%!', 'heart', undefined, {
        title: 'Planos',
        targetView: 'metas',
      });
      return false;
    }
    const effectiveAdd = Math.min(cleanAmt, goalTarget - currentSaved);
    if (!isSpectator) {
      if (coins < effectiveAdd) {
        showToast('Diamantes insuficientes. Faça missões pra guardar mais!', 'diamond', undefined, {
          title: 'Diamantes',
          targetView: 'missoes',
        });
        return false;
      }
      setCoins((prev) => Math.max(0, prev - effectiveAdd));
    }
    const contributor: CouplePerson = isSpectator ? 'Gabriel' : 'Samella';
    allowSpectatorWorldSaveRef.current = true;
    soundEngine.playSparkle();
    const nextSaved = currentSaved + effectiveAdd;
    setCoupleGoals((prev) =>
      prev.map((g) => {
        if (g.id !== goalId) return g;
        const prevContrib = g.piggyContributors || {};
        return {
          ...g,
          piggySaved: nextSaved,
          piggyContributors: {
            ...prevContrib,
            [contributor]: (prevContrib[contributor] || 0) + effectiveAdd,
          },
        };
      })
    );
    if (nextSaved >= goalTarget) {
      triggerHeartExplosion(0.5, 0.4);
      showToast(`Meta batida em "${target.title}"! Bora marcar o dia.`, 'heart', undefined, {
        title: 'Planos',
        targetView: 'metas',
      });
    } else {
      showToast(`+${effectiveAdd} no cofrinho de "${target.title}"!`, 'diamond', undefined, {
        title: 'Planos',
        targetView: 'metas',
      });
    }
    return true;
  };

  const setMoodCheckIn = (mood: MoodId, note?: string) => {
    const me: CouplePerson = isSpectator ? 'Gabriel' : 'Samella';
    allowSpectatorWorldSaveRef.current = true;
    soundEngine.playHeartPop();
    const nowIso = new Date().toISOString();
    setSeasonalState((prev) => ({
      ...prev,
      moodCheckIn: {
        ...(prev.moodCheckIn || {}),
        [me]: {
          mood,
          ...(note?.trim() ? { note: note.trim().slice(0, 80) } : {}),
          updatedAt: nowIso,
        },
      },
    }));
    showToast(`Humor atualizado pra ${me}.`, 'heart', undefined, {
      title: 'Check-in',
      targetView: 'inicio',
    });
  };

  const sendLovePulseAction = (
    actionId: SaudadeActionId,
    customText?: string,
    customTitle?: string
  ) => {
    const from: CouplePerson = isSpectator ? 'Gabriel' : 'Samella';
    const to: CouplePerson = from === 'Gabriel' ? 'Samella' : 'Gabriel';
    const def = SAUDADE_ACTIONS.find((a) => a.id === actionId) || SAUDADE_ACTIONS[0];
    const messageText = customText?.trim() || def.toastText(from);
    const titleText = customTitle?.trim() || 'Saudade';
    const today = getTodayDateKey();
    const nowIso = new Date().toISOString();

    allowSpectatorWorldSaveRef.current = true;
    soundEngine.playHeartPop();
    triggerHeartExplosion(0.5, 0.45);
    if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
      try {
        navigator.vibrate([25, 35, 45]);
      } catch {
        // ignore unsupported vibration
      }
    }

    setSeasonalState((prev) => {
      const cur = prev.saudadePulse;
      const sameDay = cur?.todayDate === today;
      return {
        ...prev,
        saudadePulse: {
          todayDate: today,
          countToday: sameDay ? (cur?.countToday || 0) + 1 : 1,
          totalCount: (cur?.totalCount || 0) + 1,
          lastFrom: from,
          lastActionId: actionId,
          lastText: messageText,
          lastAt: nowIso,
        },
      };
    });

    presenceBridgeRef.current.sendLovePulse({
      id: `pulse-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
      from,
      to,
      actionId,
      text: messageText,
      title: titleText,
      sentAt: nowIso,
    });

    showToast(`Sinal enviado pra ${to}!`, 'heart', undefined, {
      title: titleText,
      targetView: customTitle === 'Rolê sugerido' ? 'metas' : 'inicio',
    });
  };

  // Daily Saudade duel rollover (at 00:00 local) + one-time daily victory reward for Samella
  useEffect(() => {
    if (!isLoggedIn) return;

    const checkRolloverAndReward = () => {
      const todayKey = getTodayDateKey();
      const cur = saudadePulseRef.current;

      // 1) Roll over yesterday if date changed
      if (cur?.todayDate && cur.todayDate < todayKey) {
        const g = cur.scoresToday?.Gabriel || 0;
        const s = cur.scoresToday?.Samella || 0;
        const hasScores = g > 0 || s > 0;
        const winner: CouplePerson | 'empate' = g === s ? 'empate' : s > g ? 'Samella' : 'Gabriel';
        const nextWins = {
          Gabriel: (cur.saudadeWins?.Gabriel || 0) + (hasScores && winner === 'Gabriel' ? 1 : 0),
          Samella: (cur.saudadeWins?.Samella || 0) + (hasScores && winner === 'Samella' ? 1 : 0),
        };
        allowSpectatorWorldSaveRef.current = true;
        setSeasonalState((prev) => {
          const p = prev.saudadePulse;
          if (!p || p.todayDate >= todayKey) return prev;
          return {
            ...prev,
            saudadePulse: {
              ...p,
              todayDate: todayKey,
              scoresToday: { Gabriel: 0, Samella: 0 },
              countToday: 0,
              saudadeWins: nextWins,
              ...(hasScores
                ? {
                    lastWinner: {
                      date: p.todayDate,
                      winner,
                      gabrielScore: g,
                      samellaScore: s,
                      rewardClaimed: winner !== 'Samella',
                    },
                  }
                : {}),
            },
          };
        });
        return;
      }

      // 2) Grant Samella's daily victory reward once per won date
      const lw = cur?.lastWinner;
      if (
        !isSpectator &&
        lw &&
        lw.winner === 'Samella' &&
        !lw.rewardClaimed &&
        claimedSaudadeWinDateRef.current !== lw.date
      ) {
        claimedSaudadeWinDateRef.current = lw.date;
        setSeasonalState((prev) => {
          if (!prev.saudadePulse?.lastWinner || prev.saudadePulse.lastWinner.date !== lw.date) {
            return prev;
          }
          return {
            ...prev,
            saudadePulse: {
              ...prev.saudadePulse,
              lastWinner: {
                ...prev.saudadePulse.lastWinner,
                rewardClaimed: true,
              },
            },
          };
        });
        addCoins(5, `Vitória no Duelo de Saudade (${lw.samellaScore} × ${lw.gabrielScore})`, 'inicio');
        unlockAchievement('ach-saudade-win');
        showToast(
          `Você venceu o Gabriel por ${lw.samellaScore} × ${lw.gabrielScore} e ganhou 5 diamantes!`,
          'sparkles',
          undefined,
          { title: 'Campeã da Saudade', targetView: 'inicio' }
        );
      }
    };

    checkRolloverAndReward();
    const interval = window.setInterval(checkRolloverAndReward, 30000);
    return () => window.clearInterval(interval);
  }, [
    isLoggedIn,
    isSpectator,
    seasonalState.saudadePulse?.todayDate,
    seasonalState.saudadePulse?.lastWinner?.date,
    seasonalState.saudadePulse?.lastWinner?.rewardClaimed,
  ]);

  // Surface persisted overtake alert if the partner overtook while app was closed/backgrounded
  useEffect(() => {
    if (!isLoggedIn) return;
    const latest = seasonalState.saudadePulse?.lastOvertake;
    if (!latest?.id || latest.id === lastSeenOvertakeIdRef.current) return;
    const myRole: CouplePerson = isSpectator ? 'Gabriel' : 'Samella';
    if (latest.by === myRole) return;
    const ageMs = Date.now() - new Date(latest.at).getTime();
    if (!Number.isFinite(ageMs) || ageMs > 12 * 60 * 60 * 1000) return;
    lastSeenOvertakeIdRef.current = latest.id;
    try {
      window.localStorage.setItem('nm_seen_saudade_overtake_id', latest.id);
    } catch {
      // ignore storage restrictions
    }
    setSaudadeOvertake(latest);
  }, [isLoggedIn, isSpectator, seasonalState.saudadePulse?.lastOvertake?.id]);

  const tapSaudadeDuel = () => {
    const me: CouplePerson = isSpectator ? 'Gabriel' : 'Samella';
    const other: CouplePerson = me === 'Gabriel' ? 'Samella' : 'Gabriel';
    const today = getTodayDateKey();
    const nowIso = new Date().toISOString();

    const cur = saudadePulseRef.current;
    const needsRollover = Boolean(cur?.todayDate && cur.todayDate < today);
    const prevGabriel = needsRollover ? 0 : cur?.scoresToday?.Gabriel || 0;
    const prevSamella = needsRollover ? 0 : cur?.scoresToday?.Samella || 0;
    const prevMe = me === 'Gabriel' ? prevGabriel : prevSamella;
    const prevOther = me === 'Gabriel' ? prevSamella : prevGabriel;
    const nextMe = prevMe + 1;

    const nextScores = {
      Gabriel: me === 'Gabriel' ? nextMe : prevGabriel,
      Samella: me === 'Samella' ? nextMe : prevSamella,
    };

    let nextLastWinner = cur?.lastWinner;
    let nextWins = {
      Gabriel: cur?.saudadeWins?.Gabriel || 0,
      Samella: cur?.saudadeWins?.Samella || 0,
    };
    if (needsRollover && cur?.todayDate) {
      const oldG = cur.scoresToday?.Gabriel || 0;
      const oldS = cur.scoresToday?.Samella || 0;
      if (oldG > 0 || oldS > 0) {
        const winner: CouplePerson | 'empate' = oldG === oldS ? 'empate' : oldS > oldG ? 'Samella' : 'Gabriel';
        nextWins = {
          Gabriel: nextWins.Gabriel + (winner === 'Gabriel' ? 1 : 0),
          Samella: nextWins.Samella + (winner === 'Samella' ? 1 : 0),
        };
        nextLastWinner = {
          date: cur.todayDate,
          winner,
          gabrielScore: oldG,
          samellaScore: oldS,
          rewardClaimed: winner !== 'Samella',
        };
      }
    }

    const overtook = prevOther > 0 && prevMe <= prevOther && nextMe > prevOther;
    const overtakeEvent: SaudadeOvertakeEvent | undefined = overtook
      ? {
          id: `ot-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          by: me,
          score: nextMe,
          at: nowIso,
        }
      : undefined;

    const nextPulse: SeasonalState['saudadePulse'] = {
      ...(cur || { todayDate: today, countToday: 0, totalCount: 0 }),
      todayDate: today,
      scoresToday: nextScores,
      countToday: nextScores.Gabriel + nextScores.Samella,
      totalCount: (cur?.totalCount || 0) + 1,
      saudadeWins: nextWins,
      ...(nextLastWinner ? { lastWinner: nextLastWinner } : {}),
      ...(overtakeEvent ? { lastOvertake: overtakeEvent } : cur?.lastOvertake ? { lastOvertake: cur.lastOvertake } : {}),
      lastFrom: me,
      lastActionId: 'saudade',
      lastText: `${me} tocou em Saudade (${nextMe} hoje).`,
      lastAt: nowIso,
    };

    saudadePulseRef.current = nextPulse;
    allowSpectatorWorldSaveRef.current = true;

    const nowPerf = typeof performance !== 'undefined' ? performance.now() : Date.now();
    if (nowPerf - lastSaudadeSoundAtRef.current >= 95) {
      lastSaudadeSoundAtRef.current = nowPerf;
      soundEngine.playHeartPop();
    }
    if (overtook) {
      triggerHeartExplosion(0.5, 0.45);
    }
    if (
      typeof navigator !== 'undefined' &&
      typeof navigator.vibrate === 'function' &&
      nowPerf - lastSaudadeVibrateAtRef.current >= 120
    ) {
      lastSaudadeVibrateAtRef.current = nowPerf;
      try {
        navigator.vibrate(overtook ? [20, 30, 45] : 14);
      } catch {
        // ignore unsupported vibration
      }
    }

    setSeasonalState((prev) => ({
      ...prev,
      saudadePulse: nextPulse,
    }));

    if (overtakeEvent) {
      lastSeenOvertakeIdRef.current = overtakeEvent.id;
      try {
        window.localStorage.setItem('nm_seen_saudade_overtake_id', overtakeEvent.id);
      } catch {
        // ignore storage restrictions
      }
      setSaudadeOvertake(overtakeEvent);
      presenceBridgeRef.current.sendLovePulse({
        id: overtakeEvent.id,
        from: me,
        to: other,
        actionId: 'saudade',
        text: `${me === 'Gabriel' ? 'O Gabriel' : 'A Samella'} te ultrapassou com ${nextMe} pontos`,
        title: 'Ultrapassagem!',
        sentAt: nowIso,
      });
    }
  };

  const stampPassportPlace = (
    placeId: string,
    entry: { note?: string; photoUrl?: string; linkedSongId?: string }
  ) => {
    const by: CouplePerson = isSpectator ? 'Gabriel' : 'Samella';
    allowSpectatorWorldSaveRef.current = true;
    soundEngine.playSparkle();
    triggerHeartExplosion(0.5, 0.4);
    const visitedAt = new Date().toLocaleDateString('pt-BR');
    const isNewStamp = !(seasonalState.passportStamps && seasonalState.passportStamps[placeId]);
    setSeasonalState((prev) => ({
      ...prev,
      passportStamps: {
        ...(prev.passportStamps || {}),
        [placeId]: {
          visitedAt,
          stampedBy: by,
          ...(entry.note?.trim() ? { note: entry.note.trim().slice(0, 260) } : {}),
          ...(entry.photoUrl ? { photoUrl: entry.photoUrl } : {}),
          ...(entry.linkedSongId ? { linkedSongId: entry.linkedSongId } : {}),
        },
      },
    }));
    if (isNewStamp && !isSpectator) {
      logActivityEvent('passaporte', 'Novo carimbo SP', placeId.replace('place-', '').toUpperCase(), {
        notifyTitle: 'Passaporte SP',
      });
      const xpRes = grantPlayerXp(PASSPORT_STAMP_XP);
      if (xpRes.leveledUp) {
        logActivityEvent(
          'nivel',
          `Subiu para o Nível ${xpRes.nextState.level}`,
          getLevelTitle(xpRes.nextState.level),
          { levelReached: xpRes.nextState.level, notifyTitle: 'Novo Nível!' }
        );
        const unlockedList = getNewlyUnlockedFeatures(xpRes.previousLevel, xpRes.nextState.level);
        const unlockHint =
          unlockedList.length > 0
            ? ` Desbloqueou: ${unlockedList.map((u) => u.title).join(', ')}.`
            : '';
        window.setTimeout(() => {
          showToast(
            `Nível ${xpRes.nextState.level}! ${getLevelTitle(xpRes.nextState.level)}.${unlockHint}`,
            'sparkles',
            undefined,
            { targetView: unlockedList[0]?.navigateView || 'perfil' }
          );
        }, 700);
      }
    }
    showToast(
      isNewStamp && !isSpectator
        ? `Carimbo salvo! +${PASSPORT_STAMP_XP} XP no Passaporte.`
        : 'Carimbo salvo no Passaporte do Casal!',
      'camera',
      undefined,
      {
        title: 'Passaporte',
        targetView: 'metas',
      }
    );
  };

  const logActivityEvent = (
    category: ActivityFeedCategory,
    title: string,
    detail: string,
    opts?: {
      diamonds?: number;
      levelReached?: number;
      notifyTitle?: string;
      forceActor?: CouplePerson;
    }
  ) => {
    const actor: CouplePerson = opts?.forceActor || (isSpectator ? 'Gabriel' : 'Samella');
    const nowIso = new Date().toISOString();
    const newEntry = {
      id: `act-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      category,
      title: title.slice(0, 80),
      detail: detail.slice(0, 140),
      actor,
      createdAt: nowIso,
      ...(typeof opts?.diamonds === 'number' ? { diamonds: opts.diamonds } : {}),
      ...(typeof opts?.levelReached === 'number' ? { levelReached: opts.levelReached } : {}),
    };
    allowSpectatorWorldSaveRef.current = true;
    setSeasonalState((prev) => {
      const hub = prev.coupleHub || {};
      const nextLog = [newEntry, ...(hub.activityLog || [])].slice(0, 50);
      return {
        ...prev,
        coupleHub: {
          ...hub,
          activityLog: nextLog,
        },
      };
    });
    if (actor === 'Samella' && opts?.notifyTitle) {
      presenceBridgeRef.current.sendLovePulse({
        id: newEntry.id,
        from: 'Samella',
        to: 'Gabriel',
        actionId: 'saudade',
        text: `${title}: ${detail}`,
        title: opts.notifyTitle,
        sentAt: nowIso,
      });
    }
  };

  const markActivityFeedSeen = () => {
    allowSpectatorWorldSaveRef.current = true;
    const nowIso = new Date().toISOString();
    setSeasonalState((prev) => ({
      ...prev,
      coupleHub: {
        ...(prev.coupleHub || {}),
        lastSeenActivityAt: nowIso,
      },
    }));
  };

  const setNeighborStatus = (status: NeighborStatusId) => {
    const me: CouplePerson = isSpectator ? 'Gabriel' : 'Samella';
    const other: CouplePerson = me === 'Gabriel' ? 'Samella' : 'Gabriel';
    const labels: Record<NeighborStatusId, string> = {
      em_casa: 'Tô em casa',
      saindo: 'Tô saindo agora',
      indo_ai: 'Tô indo aí',
      descendo: 'Já tô descendo',
    };
    const nowIso = new Date().toISOString();
    allowSpectatorWorldSaveRef.current = true;
    soundEngine.playHeartPop();
    setSeasonalState((prev) => ({
      ...prev,
      coupleHub: {
        ...(prev.coupleHub || {}),
        neighborStatus: {
          ...(prev.coupleHub?.neighborStatus || {}),
          [me]: { status, updatedAt: nowIso },
        },
      },
    }));
    presenceBridgeRef.current.sendLovePulse({
      id: `nb-${Date.now()}`,
      from: me,
      to: other,
      actionId: 'cola',
      text: `${me}: ${labels[status]}`,
      title: me === 'Samella' ? 'Vizinha' : 'Vizinho',
      sentAt: nowIso,
    });
    if (me === 'Samella') {
      logActivityEvent('vizinhos', 'Status de vizinhos', labels[status]);
    }
    showToast(`Status atualizado: ${labels[status]}.`, 'sparkles', undefined, {
      title: 'Vizinhos',
      targetView: 'inicio',
    });
  };

  const setWeeklySongPick = (
    songId: string,
    note?: string,
    meta?: { youtubeId?: string; title?: string; artist?: string; coverUrl?: string }
  ) => {
    const me: CouplePerson = isSpectator ? 'Gabriel' : 'Samella';
    const song = songs.find((s) => s.id === songId);
    const resolvedTitle = meta?.title?.trim() || song?.title || 'Música da semana';
    const resolvedArtist = meta?.artist?.trim() || song?.artist;
    const resolvedYoutubeId = meta?.youtubeId || song?.youtubeId;
    const resolvedCover = meta?.coverUrl || song?.coverUrl;
    const nowIso = new Date().toISOString();
    allowSpectatorWorldSaveRef.current = true;
    soundEngine.playSparkle();
    setSeasonalState((prev) => ({
      ...prev,
      coupleHub: {
        ...(prev.coupleHub || {}),
        weeklySong: {
          songId,
          ...(note?.trim() ? { note: note.trim().slice(0, 120) } : {}),
          pickedBy: me,
          pickedAt: nowIso,
          ...(resolvedYoutubeId ? { youtubeId: resolvedYoutubeId } : {}),
          ...(resolvedTitle ? { title: resolvedTitle } : {}),
          ...(resolvedArtist ? { artist: resolvedArtist } : {}),
          ...(resolvedCover ? { coverUrl: resolvedCover } : {}),
        },
      },
    }));
    if (me === 'Samella') {
      logActivityEvent('trilha', 'Escolheu a Trilha da Semana', resolvedTitle);
    }
    showToast('Trilha da Semana atualizada!', 'music', undefined, {
      title: 'Trilha',
      targetView: 'musica',
    });
  };

  const addCoupleBet = (title: string, stake: string) => {
    const cleanTitle = title.trim();
    const cleanStake = stake.trim() || 'Um açaí ou casquinha';
    if (!cleanTitle) return;
    const me: CouplePerson = isSpectator ? 'Gabriel' : 'Samella';
    const nowIso = new Date().toISOString();
    allowSpectatorWorldSaveRef.current = true;
    soundEngine.playHeartPop();
    setSeasonalState((prev) => ({
      ...prev,
      coupleHub: {
        ...(prev.coupleHub || {}),
        bets: [
          {
            id: `bet-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
            title: cleanTitle.slice(0, 80),
            stake: cleanStake.slice(0, 60),
            createdBy: me,
            createdAt: nowIso,
          },
          ...(prev.coupleHub?.bets || []),
        ].slice(0, 30),
      },
    }));
    if (me === 'Samella') {
      logActivityEvent('aposta', 'Nova aposta do casal', `${cleanTitle} — vale: ${cleanStake}`);
    }
    showToast('Aposta criada! Quem perder paga ♡', 'sparkles', undefined, {
      title: 'Apostas',
      targetView: 'inicio',
    });
  };

  const resolveCoupleBet = (betId: string, winner: CouplePerson) => {
    const nowIso = new Date().toISOString();
    allowSpectatorWorldSaveRef.current = true;
    soundEngine.playSparkle();
    triggerHeartExplosion(0.5, 0.4);
    setSeasonalState((prev) => ({
      ...prev,
      coupleHub: {
        ...(prev.coupleHub || {}),
        bets: (prev.coupleHub?.bets || []).map((b) =>
          b.id === betId ? { ...b, winner, resolvedAt: nowIso } : b
        ),
      },
    }));
    showToast(`${winner} venceu a aposta!`, 'sparkles');
  };

  const removeCoupleBet = (betId: string) => {
    allowSpectatorWorldSaveRef.current = true;
    setSeasonalState((prev) => ({
      ...prev,
      coupleHub: {
        ...(prev.coupleHub || {}),
        bets: (prev.coupleHub?.bets || []).filter((b) => b.id !== betId),
      },
    }));
  };

  const updateRealSavings = (updates: {
    label: string;
    targetReais: number;
    savedReais: number;
  }) => {
    allowSpectatorWorldSaveRef.current = true;
    const nowIso = new Date().toISOString();
    const targetReais = Math.max(10, Math.min(2000, Math.round(updates.targetReais || 0)));
    const savedReais = Math.max(0, Math.min(targetReais * 2, Math.round(updates.savedReais || 0)));
    setSeasonalState((prev) => ({
      ...prev,
      coupleHub: {
        ...(prev.coupleHub || {}),
        realSavings: {
          label: updates.label.trim().slice(0, 60) || 'Próximo rolê (Shopping / lanche)',
          targetReais,
          savedReais,
          updatedAt: nowIso,
        },
      },
    }));
    showToast('Meta em R$ atualizada!', 'sparkles');
  };

  const addPerola = (item: { type: PerolaType; text: string; mediaUrl?: string }): PerolaItem => {
    const me: CouplePerson = isSpectator ? 'Gabriel' : 'Samella';
    const nowIso = new Date().toISOString();
    const created: PerolaItem = {
      id: `per-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      type: item.type,
      text: item.text.trim().slice(0, 500),
      ...(item.mediaUrl ? { mediaUrl: item.mediaUrl } : {}),
      author: me,
      createdAt: nowIso,
      isFavorite: false,
    };
    allowSpectatorWorldSaveRef.current = true;
    soundEngine.playSparkle();
    setSeasonalState((prev) => {
      const existing = prev.coupleHub?.perolas || [];
      return {
        ...prev,
        coupleHub: {
          ...(prev.coupleHub || {}),
          perolas: [created, ...existing].slice(0, 80),
        },
      };
    });
    if (me === 'Samella') {
      const typeLabel = item.type === 'video' ? 'vídeo' : item.type === 'foto' ? 'foto' : 'frase/piada';
      logActivityEvent(
        'perola',
        'Postou uma nova Pérola',
        created.text ? `${typeLabel}: "${created.text.slice(0, 60)}"` : `Nova ${typeLabel} no mural de Pérolas`,
        { notifyTitle: 'Nova Pérola' }
      );
    }
    showToast('Pérola salva no mural!', 'sparkles', undefined, {
      title: 'Pérolas',
      targetView: 'perolas',
    });
    return created;
  };

  const toggleFavoritePerola = (id: string) => {
    allowSpectatorWorldSaveRef.current = true;
    setSeasonalState((prev) => ({
      ...prev,
      coupleHub: {
        ...(prev.coupleHub || {}),
        perolas: (prev.coupleHub?.perolas || []).map((p) =>
          p.id === id ? { ...p, isFavorite: !p.isFavorite } : p
        ),
      },
    }));
  };

  const removePerola = (id: string) => {
    allowSpectatorWorldSaveRef.current = true;
    setSeasonalState((prev) => ({
      ...prev,
      coupleHub: {
        ...(prev.coupleHub || {}),
        perolas: (prev.coupleHub?.perolas || []).filter((p) => p.id !== id),
      },
    }));
    showToast('Pérola removida.', 'sparkles');
  };

  const answerDailyQuestion = (
    dateKey: string,
    questionId: string,
    questionText: string,
    answerText: string
  ) => {
    const clean = answerText.trim().slice(0, 400);
    if (!clean) return;
    const me: CouplePerson = isSpectator ? 'Gabriel' : 'Samella';
    const nowIso = new Date().toISOString();
    allowSpectatorWorldSaveRef.current = true;
    soundEngine.playHeartPop();
    setSeasonalState((prev) => {
      const list = prev.coupleHub?.dailyQuestions || [];
      const existing = list.find((q) => q.dateKey === dateKey);
      const nextRecord = existing
        ? {
            ...existing,
            answers: {
              ...existing.answers,
              [me]: { text: clean, answeredAt: nowIso },
            },
          }
        : {
            dateKey,
            questionId,
            questionText,
            answers: {
              [me]: { text: clean, answeredAt: nowIso },
            },
            isFavorite: false,
          };
      const nextList = [nextRecord, ...list.filter((q) => q.dateKey !== dateKey)]
        .sort((a, b) => b.dateKey.localeCompare(a.dateKey))
        .slice(0, 90);
      return {
        ...prev,
        coupleHub: {
          ...(prev.coupleHub || {}),
          dailyQuestions: nextList,
        },
      };
    });
    if (me === 'Samella') {
      logActivityEvent(
        'pergunta',
        'Respondeu a Pergunta do Dia',
        `"${clean.slice(0, 80)}${clean.length > 80 ? '...' : ''}"`,
        { notifyTitle: 'Pergunta do Dia' }
      );
      grantPlayerXp(25);
    }
    showToast('Resposta salva na aba Perguntas!', 'heart', undefined, {
      title: 'Perguntas',
      targetView: 'perguntas',
    });
  };

  const toggleFavoriteDailyQuestion = (dateKey: string) => {
    allowSpectatorWorldSaveRef.current = true;
    setSeasonalState((prev) => ({
      ...prev,
      coupleHub: {
        ...(prev.coupleHub || {}),
        dailyQuestions: (prev.coupleHub?.dailyQuestions || []).map((q) =>
          q.dateKey === dateKey ? { ...q, isFavorite: !q.isFavorite } : q
        ),
      },
    }));
  };

  const startPhotoChallenge = (dateKey: string, promptId: string, promptText: string) => {
    allowSpectatorWorldSaveRef.current = true;
    setSeasonalState((prev) => {
      const current = prev.coupleHub?.photoChallenge;
      if (current && current.dateKey === dateKey) return prev;
      const startedMs = Date.now();
      const startedAt = new Date(startedMs).toISOString();
      const expiresAt = new Date(startedMs + 5 * 60_000).toISOString();
      return {
        ...prev,
        coupleHub: {
          ...(prev.coupleHub || {}),
          photoChallenge: {
            dateKey,
            promptId,
            promptText,
            startedAt,
            expiresAt,
            status: 'active',
            attempts: 0,
          },
        },
      };
    });
  };

  const recordPhotoChallengeAttempt = (dateKey: string, aiReason: string) => {
    allowSpectatorWorldSaveRef.current = true;
    setSeasonalState((prev) => {
      const current = prev.coupleHub?.photoChallenge;
      if (!current || current.dateKey !== dateKey) return prev;
      return {
        ...prev,
        coupleHub: {
          ...(prev.coupleHub || {}),
          photoChallenge: {
            ...current,
            attempts: (current.attempts || 0) + 1,
            aiReason: aiReason.slice(0, 220),
          },
        },
      };
    });
  };

  const expirePhotoChallenge = (dateKey: string) => {
    allowSpectatorWorldSaveRef.current = true;
    setSeasonalState((prev) => {
      const current = prev.coupleHub?.photoChallenge;
      if (!current || current.dateKey !== dateKey || current.status !== 'active') return prev;
      return {
        ...prev,
        coupleHub: {
          ...(prev.coupleHub || {}),
          photoChallenge: {
            ...current,
            status: 'expired',
          },
        },
      };
    });
  };

  const completePhotoChallenge = (
    dateKey: string,
    promptText: string,
    photoUrl: string,
    aiReason: string,
    rewardCoins: number,
    rewardXp: number
  ) => {
    const nowIso = new Date().toISOString();
    allowSpectatorWorldSaveRef.current = true;
    soundEngine.playSparkle();
    setSeasonalState((prev) => {
      const current = prev.coupleHub?.photoChallenge;
      const prevHist = prev.coupleHub?.photoChallengeHistory || [];
      const newEntry = {
        id: `pch-${dateKey}`,
        dateKey,
        promptText,
        photoUrl,
        aiReason: aiReason.slice(0, 220),
        completedAt: nowIso,
      };
      return {
        ...prev,
        coupleHub: {
          ...(prev.coupleHub || {}),
          photoChallenge: {
            ...(current && current.dateKey === dateKey
              ? current
              : {
                  dateKey,
                  promptId: dateKey,
                  promptText,
                  startedAt: nowIso,
                  expiresAt: nowIso,
                  attempts: 1,
                }),
            status: 'approved',
            attempts: (current?.dateKey === dateKey ? current.attempts || 0 : 0) + 1,
            aiReason: aiReason.slice(0, 220),
            photoUrl,
            completedAt: nowIso,
          },
          photoChallengeHistory: [newEntry, ...prevHist.filter((h) => h.id !== newEntry.id)].slice(0, 30),
        },
      };
    });
    if (!isSpectator) {
      addCoins(rewardCoins, `Foto do Dia aprovada! +${rewardXp} XP`);
      const xpRes = grantPlayerXp(rewardXp);
      logActivityEvent(
        'foto_desafio',
        'Foto do Dia aprovada!',
        `${promptText} · +${rewardCoins} diamantes`,
        { diamonds: rewardCoins, notifyTitle: 'Foto do Dia' }
      );
      if (xpRes.leveledUp) {
        logActivityEvent(
          'nivel',
          `Subiu para o Nível ${xpRes.nextState.level}!`,
          getLevelTitle(xpRes.nextState.level),
          {
            levelReached: xpRes.nextState.level,
            notifyTitle: 'Novo Nível!',
          }
        );
      }
    }
    showToast(`Foto aprovada! +${rewardCoins} diamantes e +${rewardXp} XP`, 'sparkles', undefined, {
      title: 'Foto do Dia',
      targetView: 'inicio',
    });
  };

  const unmarkPassportPlace = (placeId: string) => {
    allowSpectatorWorldSaveRef.current = true;
    setSeasonalState((prev) => {
      const next = { ...(prev.passportStamps || {}) };
      delete next[placeId];
      return {
        ...prev,
        passportStamps: next,
      };
    });
    showToast('Carimbo removido.', 'sparkles', undefined, {
      title: 'Passaporte',
      targetView: 'metas',
    });
  };

  const toggleCoupleGoal = (id: string) => {
    allowSpectatorWorldSaveRef.current = true;
    soundEngine.playHeartPop();
    const target = coupleGoals.find((g) => g.id === id);
    if (!target) return;

    const nextCompleted = !target.completed;
    const canReward =
      !isSpectator &&
      nextCompleted &&
      !target.rewardClaimed &&
      !claimedGoalIdsRef.current.has(id);

    if (canReward) {
      claimedGoalIdsRef.current.add(id);
    }

    const doneAfter = coupleGoals.filter((g) =>
      g.id === id ? nextCompleted : g.completed
    ).length;

    setCoupleGoals((prev) =>
      prev.map((g) => {
        if (g.id !== id) return g;
        return {
          ...g,
          completed: nextCompleted,
          completedAt: nextCompleted ? new Date().toLocaleDateString('pt-BR') : undefined,
          rewardClaimed: g.rewardClaimed || canReward,
        };
      })
    );

    if (nextCompleted && !isSpectator) {
      setAchievements((prev) =>
        prev.map((a) =>
          a.id === 'ach-goal-done3' && !a.unlocked
            ? { ...a, progress: Math.min(a.maxProgress, doneAfter) }
            : a
        )
      );
      if (doneAfter >= 3) unlockAchievement('ach-goal-done3');
    }

    if (canReward) {
      triggerHeartExplosion();
      addCoins(3, `Plano realizado! +${COMPLETED_GOAL_XP} XP`);
      logActivityEvent('plano', 'Plano concluído', target.title, {
        diamonds: 3,
        notifyTitle: 'Plano Feito',
      });
      const xpRes = grantPlayerXp(COMPLETED_GOAL_XP);
      if (xpRes.leveledUp) {
        logActivityEvent(
          'nivel',
          `Subiu para o Nível ${xpRes.nextState.level}`,
          getLevelTitle(xpRes.nextState.level),
          { levelReached: xpRes.nextState.level, notifyTitle: 'Novo Nível!' }
        );
        const unlockedList = getNewlyUnlockedFeatures(xpRes.previousLevel, xpRes.nextState.level);
        const unlockHint =
          unlockedList.length > 0
            ? ` Desbloqueou: ${unlockedList.map((u) => u.title).join(', ')}.`
            : '';
        window.setTimeout(() => {
          showToast(
            `Nível ${xpRes.nextState.level}! ${getLevelTitle(xpRes.nextState.level)}.${unlockHint}`,
            'sparkles',
            undefined,
            { targetView: unlockedList[0]?.navigateView || 'perfil' }
          );
        }, 700);
      }
    } else if (nextCompleted) {
      showToast('Desejo marcado como feito!', 'heart');
    }
  };

  const removeCoupleGoal = (id: string) => {
    allowSpectatorWorldSaveRef.current = true;
    setCoupleGoals((prev) => prev.filter((g) => g.id !== id));
    showToast('Desejo tirado da lista.', 'sparkles');
  };

  const addCalendarEvent = (ev: Omit<CalendarEvent, 'id' | 'createdAt'>) => {
    if (guardSpectator()) return;
    soundEngine.playSparkle();
    const newEvent: CalendarEvent = {
      ...ev,
      id: `cal-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
      createdAt: new Date().toISOString().split('T')[0],
    };
    setCalendarEvents((prev) => [newEvent, ...prev]);
    unlockAchievement('ach-cal-first');
    triggerHeartExplosion();
    showToast(`Evento "${newEvent.title}" salvo no Calendário do Casal!`, 'calendar');
  };

  const updateCalendarEvent = (id: string, updates: Partial<CalendarEvent>) => {
    if (guardSpectator()) return;
    soundEngine.playHeartPop();
    setCalendarEvents((prev) =>
      prev.map((ev) => (ev.id === id ? { ...ev, ...updates } : ev))
    );
    showToast('Evento atualizado no calendário!', 'calendar');
  };

  const removeCalendarEvent = (id: string) => {
    if (guardSpectator()) return;
    soundEngine.playHeartPop();
    setCalendarEvents((prev) => prev.filter((ev) => ev.id !== id));
    showToast('Evento removido do calendário.', 'calendar');
  };

  const spinDailyWheel = (prizeLabel: string, coinReward: number): boolean => {
    if (guardSpectator()) return false;
    const now = Date.now();
    const effectiveLastSpin = Math.max(
      dailyWheel.lastSpinAt || 0,
      lastWheelSpinRef.current
    );
    const elapsed = now - effectiveLastSpin;
    if (effectiveLastSpin > 0 && elapsed < COOLDOWN_MS.wheel_spin) {
      const remMs = COOLDOWN_MS.wheel_spin - elapsed;
      const hrs = Math.floor(remMs / 3600000);
      const mins = Math.ceil((remMs % 3600000) / 60000);
      showToast(`Recompensa diária já resgatada! Volte em ${hrs}h ${mins}m`, 'clock');
      return false;
    }

    lastWheelSpinRef.current = now;

    setDailyWheel((prev) => ({
      lastSpinAt: now,
      lastPrize: prizeLabel,
      totalSpins: (prev.totalSpins || 0) + 1,
    }));
    const balancedReward = Math.min(4, Math.max(1, coinReward));
    unlockAchievement('ach-wheel-first');
    if (balancedReward > 0) {
      addCoins(balancedReward, `Roleta Diária: ${prizeLabel}`);
    } else {
      soundEngine.playSparkle();
      showToast(`Roleta Diária: ${prizeLabel}`, 'sparkles');
    }
    triggerHeartExplosion();
    return true;
  };

  const openMysteryChest = (): {
    ok: boolean;
    coins?: number;
    prizeText?: string;
    remainingMs?: number;
  } => {
    if (guardSpectator()) return { ok: false };
    const now = Date.now();
    const effectiveLast = Math.max(lastMysteryChestAt || 0, lastMysteryChestRef.current);
    const elapsed = now - effectiveLast;
    if (effectiveLast > 0 && elapsed < COOLDOWN_MS.mystery_chest) {
      const remMs = COOLDOWN_MS.mystery_chest - elapsed;
      showToast(`Baú Misterioso recarregando! Disponível em ${formatCooldownMs(remMs)}`, 'chest');
      return { ok: false, remainingMs: remMs };
    }

    lastMysteryChestRef.current = now;
    setLastMysteryChestAt(now);

    const rewards = [1, 1, 2, 2, 3];
    const roll = rewards[Math.floor(Math.random() * rewards.length)];
    const prizeText = `Tesouro diário de ${roll} diamantes para o casal!`;
    unlockAchievement('ach-chest-first');
    addCoins(roll, 'Baú Misterioso (24h)');
    triggerHeartExplosion(0.5, 0.35);
    return { ok: true, coins: roll, prizeText };
  };

  // --- DREAM HOUSE 3D ACTIONS ---
  const setHouseRoom = (room: HouseRoomId) => {
    const unlocked = dreamHouse.unlockedRooms || ['sala'];
    if (!unlocked.includes(room)) {
      const price = HOUSE_ROOM_PRICES[room] ?? 30;
      showToast(`Cômodo bloqueado! Desbloqueie por ${price} diamantes para construir.`, 'house');
      return;
    }
    soundEngine.playHeartPop();
    setDreamHouse((prev) => ({ ...prev, activeRoom: room }));
  };

  const unlockHouseRoom = (room: HouseRoomId): boolean => {
    if (guardSpectator()) return false;
    const unlocked = dreamHouse.unlockedRooms || ['sala'];
    if (unlocked.includes(room)) {
      setDreamHouse((prev) => ({ ...prev, activeRoom: room }));
      return true;
    }
    const price = HOUSE_ROOM_PRICES[room] ?? 30;
    if (!spendCoins(price)) return false;

    soundEngine.playSparkle();
    triggerHeartExplosion(0.5, 0.4);
    setDreamHouse((prev) => ({
      ...prev,
      activeRoom: room,
      unlockedRooms: Array.from(new Set([...(prev.unlockedRooms || ['sala']), room])),
    }));
    const roomLabels: Record<HouseRoomId, string> = {
      sala: 'Sala de Estar',
      quarto: 'Quarto Aconchegante',
      cozinha: 'Cozinha Gourmet',
      banheiro: 'Banheiro & Spa',
      varanda: 'Varanda Estrelada',
    };
    showToast(`${roomLabels[room]} desbloqueado! Agora decore do zero ♡`, 'house');
    return true;
  };

  const setHouseWallTheme = (theme: HouseWallTheme) => {
    if (guardSpectator()) return;
    const wallMeta = HOUSE_WALL_THEMES.find((w) => w.id === theme);
    const storeItem = storeItems.find((s) => s.slotType === 'house-wall' && s.targetId === theme);
    if (wallMeta && !wallMeta.unlockedByDefault && storeItem && !storeItem.purchased) {
      showToast(`Desbloqueie "${wallMeta.label}" na Loja ou Missões!`, 'house');
      return;
    }
    soundEngine.playSparkle();
    setDreamHouse((prev) => ({ ...prev, wallTheme: theme, customWallHex: undefined }));
    unlockAchievement('ach-house-wall');
  };

  const setHouseFloorTheme = (theme: HouseFloorTheme) => {
    if (guardSpectator()) return;
    const floorMeta = HOUSE_FLOOR_THEMES.find((f) => f.id === theme);
    const storeItem = storeItems.find((s) => s.slotType === 'house-floor' && s.targetId === theme);
    if (floorMeta && !floorMeta.unlockedByDefault && storeItem && !storeItem.purchased) {
      showToast(`Desbloqueie "${floorMeta.label}" na Loja do Amor!`, 'house');
      return;
    }
    soundEngine.playHeartPop();
    setDreamHouse((prev) => ({ ...prev, floorTheme: theme, customFloorHex: undefined }));
  };

  const setHouseCustomWallHex = (hex: string) => {
    if (guardSpectator()) return;
    soundEngine.playHeartPop();
    setDreamHouse((prev) => ({ ...prev, customWallHex: hex }));
    unlockAchievement('ach-house-wall');
  };

  const setHouseCustomFloorHex = (hex: string) => {
    if (guardSpectator()) return;
    soundEngine.playHeartPop();
    setDreamHouse((prev) => ({ ...prev, customFloorHex: hex }));
  };

  const setHouseFurnitureColor = (furnitureId: string, hex: string) => {
    if (guardSpectator()) return;
    soundEngine.playHeartPop();
    setDreamHouse((prev) => ({
      ...prev,
      customColors: {
        ...(prev.customColors || {}),
        [furnitureId]: hex,
      },
    }));
  };

  const toggleHouseLights = () => {
    if (guardSpectator()) return;
    soundEngine.playHeartPop();
    setDreamHouse((prev) => ({ ...prev, lightsOn: !prev.lightsOn }));
  };

  const toggleHouseFireplace = () => {
    if (guardSpectator()) return;
    soundEngine.playSparkle();
    setDreamHouse((prev) => ({ ...prev, fireplaceLit: !prev.fireplaceLit }));
  };

  const toggleHouseFurniturePlacement = (furnitureId: string) => {
    if (guardSpectator()) return;
    const item = HOUSE_FURNITURE_CATALOG.find((f) => f.id === furnitureId);
    if (!item) return;
    if (!dreamHouse.unlockedFurnitureIds.includes(furnitureId)) {
      showToast(`Adquira "${item.name}" na Loja do Amor primeiro!`, 'shop');
      return;
    }
    soundEngine.playHeartPop();
    setDreamHouse((prev) => {
      const current = prev.placedFurniture[item.room] || [];
      const exists = current.includes(furnitureId);
      const next = exists ? current.filter((id) => id !== furnitureId) : [...current, furnitureId];
      return {
        ...prev,
        placedFurniture: {
          ...prev.placedFurniture,
          [item.room]: next,
        },
        comfortLevel: Math.max(0, Math.min(10, next.length + Object.values(prev.placedFurniture).flat().length)),
      };
    });
  };

  const setHouseFurnitureTransform = (furnitureId: string, transform: HouseFurnitureTransform) => {
    if (guardSpectator()) return;
    setDreamHouse((prev) => ({
      ...prev,
      furnitureTransforms: {
        ...(prev.furnitureTransforms || {}),
        [furnitureId]: transform,
      },
    }));
  };

  const resetHouseFurnitureTransform = (furnitureId: string) => {
    if (guardSpectator()) return;
    soundEngine.playHeartPop();
    setDreamHouse((prev) => {
      const next = { ...(prev.furnitureTransforms || {}) };
      delete next[furnitureId];
      return {
        ...prev,
        furnitureTransforms: next,
      };
    });
  };

  const recordHouseVisit = () => {
    if (isSpectator) return;
    setMissionsState((prev) => ({
      ...prev,
      houseVisits: (prev.houseVisits || 0) + 1,
    }));
  };

  const interactHouseFurniture = (furnitureId: string) => {
    soundEngine.playSparkle();
    if (!isSpectator) {
      setDreamHouse((prev) => ({
        ...prev,
        lastInteractedAt: new Date().toISOString(),
        ...(furnitureId === 'house-fireplace' ? { fireplaceLit: !prev.fireplaceLit } : {}),
        ...(furnitureId === 'house-lamp' || furnitureId === 'house-heart-lamp'
          ? { lightsOn: !prev.lightsOn }
          : {}),
        ...(furnitureId === 'house-piano' ? { musicNoteGlow: !prev.musicNoteGlow } : {}),
      }));
    }
    const item = HOUSE_FURNITURE_CATALOG.find((f) => f.id === furnitureId);
    if (item) {
      showToast(`${item.name}: ${item.description}`, 'house');
    }
  };

  // --- AQUARIUM 3D ACTIONS ---
  useEffect(() => {
    const owned = kitten.ownedPets || [];
    const linked = AQUARIUM_SPECIES_CATALOG.filter(
      (f) => f.linkedPetType && owned.includes(f.linkedPetType)
    ).map((f) => f.id);
    if (linked.length === 0) return;

    setAquarium((prev) => {
      const missingUnlock = linked.filter((id) => !prev.unlockedFishIds.includes(id));
      const missingActive = linked.filter((id) => !prev.activeFishIds.includes(id));
      if (missingUnlock.length === 0 && missingActive.length === 0) return prev;
      return {
        ...prev,
        unlockedFishIds: [...prev.unlockedFishIds, ...missingUnlock],
        activeFishIds: [...prev.activeFishIds, ...missingActive],
      };
    });
  }, [kitten.ownedPets]);

  const feedAquarium = (): boolean => {
    if (guardSpectator()) return false;
    soundEngine.playEat();
    triggerHeartExplosion(0.5, 0.45);
    const nextFeeds = (aquarium.feedCount || 0) + 1;
    setAquarium((prev) => ({
      ...prev,
      fishHunger: Math.min(100, (prev.fishHunger || 60) + 25),
      lastFedAt: new Date().toISOString(),
      feedCount: nextFeeds,
    }));
    setMissionsState((prev) => ({
      ...prev,
      aquariumFeeds: (prev.aquariumFeeds || 0) + 1,
    }));
    setAchievements((prev) =>
      prev.map((a) =>
        a.id === 'ach-aqua-keeper' && !a.unlocked
          ? { ...a, progress: Math.min(a.maxProgress, nextFeeds) }
          : a
      )
    );
    if (nextFeeds >= achTarget('ach-aqua-keeper')) unlockAchievement('ach-aqua-keeper');
    addCoins(1, 'Alimentou os peixinhos do Aquário');
    return true;
  };

  const cleanAquarium = (): boolean => {
    if (guardSpectator()) return false;
    soundEngine.playWaterDrop();
    const nextFeeds = (aquarium.feedCount || 0) + 1;
    setAquarium((prev) => ({
      ...prev,
      waterClarity: 100,
      lastCleanedAt: new Date().toISOString(),
      feedCount: nextFeeds,
    }));
    setAchievements((prev) =>
      prev.map((a) =>
        a.id === 'ach-aqua-keeper' && !a.unlocked
          ? { ...a, progress: Math.min(a.maxProgress, nextFeeds) }
          : a
      )
    );
    if (nextFeeds >= achTarget('ach-aqua-keeper')) unlockAchievement('ach-aqua-keeper');
    addCoins(1, 'Água do Aquário cristalina');
    return true;
  };

  const toggleAquariumBubbles = () => {
    if (guardSpectator()) return;
    soundEngine.playHeartPop();
    setAquarium((prev) => ({ ...prev, bubblesActive: !prev.bubblesActive }));
  };

  const setAquariumLightMode = (mode: AquariumLightMode) => {
    if (guardSpectator()) return;
    soundEngine.playSparkle();
    setAquarium((prev) => ({ ...prev, lightMode: mode }));
  };

  const toggleAquariumFish = (fishId: string) => {
    if (guardSpectator()) return;
    if (!aquarium.unlockedFishIds.includes(fishId)) {
      const sp = AQUARIUM_SPECIES_CATALOG.find((f) => f.id === fishId);
      showToast(
        sp?.linkedPetType
          ? `Adote o ${sp.name} na Loja de Mascotes para vê-lo nadando aqui!`
          : `Desbloqueie "${sp?.name || 'Espécie'}" na Loja do Amor!`,
        'aqua'
      );
      return;
    }
    soundEngine.playHeartPop();
    setAquarium((prev) => {
      const active = prev.activeFishIds.includes(fishId);
      return {
        ...prev,
        activeFishIds: active
          ? prev.activeFishIds.filter((id) => id !== fishId)
          : [...prev.activeFishIds, fishId],
      };
    });
  };

  const toggleAquariumDecor = (decorId: string) => {
    if (guardSpectator()) return;
    if (!aquarium.unlockedDecorIds.includes(decorId)) {
      showToast('Adquira esta decoração na Loja do Amor!', 'aqua');
      return;
    }
    soundEngine.playHeartPop();
    setAquarium((prev) => {
      const active = prev.activeDecorIds.includes(decorId);
      return {
        ...prev,
        activeDecorIds: active
          ? prev.activeDecorIds.filter((id) => id !== decorId)
          : [...prev.activeDecorIds, decorId],
      };
    });
  };

  // --- SEASONAL EVENTS (STRICTLY AUTOMATIC) & MISSIONS & VIRTUAL CAMERA ---
  const resolvedSeasonal = resolveActiveSeasonalEvent(
    seasonalState,
    config.anniversaryDate,
    calendarEvents
  );

  const setSeasonalMode = (_mode: 'auto' | 'preview', _previewEvent: SeasonalEventId = 'normal') => {
    soundEngine.playHeartPop();
    setSeasonalState((prev) => ({
      ...prev,
      mode: 'auto',
      previewEvent: 'normal',
    }));
    showToast('Eventos sazonais sincronizados automaticamente com o calendário!', 'calendar');
  };

  const claimSeasonalProp = (propId: string, rewardCoins: number, label: string): boolean => {
    if (guardSpectator()) return false;
    if (seasonalState.claimedProps.includes(propId)) {
      soundEngine.playHeartPop();
      showToast(`${label} — mimo já coletado nesta temporada!`, 'sparkles');
      return false;
    }
    setSeasonalState((prev) => ({
      ...prev,
      claimedProps: prev.claimedProps.includes(propId) ? prev.claimedProps : [...prev.claimedProps, propId],
    }));
    triggerHeartExplosion(0.5, 0.3);
    addCoins(Math.min(4, rewardCoins), label);
    return true;
  };

  const markSpecialDateSeen = (seenKey: string) => {
    if (!seenKey || isSpectator) return;
    setSeasonalState((prev) => {
      const existing = prev.seenSpecialDates || [];
      if (existing.includes(seenKey)) return prev;
      return {
        ...prev,
        seenSpecialDates: [...existing, seenKey],
      };
    });
  };

  const claimIntegratedMission = (missionId: string): boolean => {
    if (guardSpectator()) return false;
    if (missionsState.claimedIds.includes(missionId)) return false;
    const mission = INTEGRATED_MISSIONS_CATALOG.find((m) => m.id === missionId);
    if (!mission) return false;

    const claimedAfter = missionsState.claimedIds.length + 1;
    setMissionsState((prev) => ({
      ...prev,
      claimedIds: [...prev.claimedIds, missionId],
    }));

    if (missionId === 'mis-house-decorator') {
      setDreamHouse((prev) => ({
        ...prev,
        unlockedFurnitureIds: prev.unlockedFurnitureIds.includes('house-bookshelf')
          ? prev.unlockedFurnitureIds
          : [...prev.unlockedFurnitureIds, 'house-bookshelf'],
      }));
    }

    if (missionId === 'mis-aquarium-keeper') {
      setAquarium((prev) => ({
        ...prev,
        waterClarity: 100,
      }));
    }

    setAchievements((prev) =>
      prev.map((a) =>
        (a.id === 'ach-mission-3' || a.id === 'ach-mission-all') && !a.unlocked
          ? { ...a, progress: Math.min(a.maxProgress, claimedAfter) }
          : a
      )
    );
    if (claimedAfter >= achTarget('ach-mission-3')) unlockAchievement('ach-mission-3');
    if (claimedAfter >= achTarget('ach-mission-all')) unlockAchievement('ach-mission-all');

    const xpGain = getMissionXpReward(mission.rewardCoins);
    const xpRes = grantPlayerXp(xpGain);
    logActivityEvent('missao', 'Missão concluída', mission.title, {
      diamonds: mission.rewardCoins,
      notifyTitle: 'Missão Concluída',
    });
    if (xpRes.leveledUp) {
      logActivityEvent(
        'nivel',
        `Subiu para o Nível ${xpRes.nextState.level}`,
        getLevelTitle(xpRes.nextState.level),
        { levelReached: xpRes.nextState.level, notifyTitle: 'Novo Nível!' }
      );
      const unlockedList = getNewlyUnlockedFeatures(xpRes.previousLevel, xpRes.nextState.level);
      const unlockHint =
        unlockedList.length > 0
          ? ` Desbloqueou: ${unlockedList.map((u) => u.title).join(', ')}.`
          : '';
      window.setTimeout(() => {
        showToast(
          `Você subiu para o nível ${xpRes.nextState.level}: ${getLevelTitle(xpRes.nextState.level)}.${unlockHint}`,
          'sparkles',
          undefined,
          { targetView: unlockedList[0]?.navigateView || 'perfil' }
        );
      }, 650);
    }

    triggerHeartExplosion(0.5, 0.4);
    addCoins(mission.rewardCoins, `Missão: ${mission.title} · +60 XP`, 'missoes');
    return true;
  };

  const captureVirtualPhoto = (
    containerEl: HTMLElement | null,
    sceneTitle: string,
    subtitle: string
  ): boolean => {
    const shot = captureCanvasSnapshotWithFrame(containerEl, sceneTitle, subtitle);
    if (!shot) {
      showToast('Aguarde a cena carregar para tirar a foto!', 'camera');
      return false;
    }
    addPhoto({
      title: `${sceneTitle} ♡`,
      subtitle,
      date: new Date().toLocaleDateString('pt-BR'),
      url: shot.dataUrl,
      sourceType: 'upload',
      aspect: shot.aspect,
      inHomeLoop: true,
      caption: `Registro do nosso universo — ${sceneTitle} ♡`,
    });
    if (!isSpectator) {
      setMissionsState((prev) => ({
        ...prev,
        virtualSnapshotsTaken: (prev.virtualSnapshotsTaken || 0) + 1,
      }));
    }
    triggerHeartExplosion(0.5, 0.4);
    return true;
  };

  const buildCurrentLocalSnapshot = (): LocalProgressSnapshot => {
    const snapAchievements: LocalProgressSnapshot['achievementsState'] = {};
    achievements.forEach((a) => {
      if (a.unlocked || a.rewardClaimed || a.progress > 0) {
        snapAchievements[a.id] = {
          unlocked: a.unlocked,
          progress: a.progress,
          ...(a.unlockedAt ? { unlockedAt: a.unlockedAt } : {}),
          ...(a.unlocked || a.rewardClaimed ? { rewardClaimed: true } : {}),
        };
      }
    });
    const snapStore: LocalProgressSnapshot['storeItemsState'] = {
      ...legacyStoreItemsStateRef.current,
    };
    storeItems.forEach((item) => {
      if (item.purchased || item.redeemed || item.equipped) {
        snapStore[item.id] = {
          purchased: item.purchased,
          ...(item.redeemed !== undefined ? { redeemed: item.redeemed } : {}),
          ...(item.redeemedAt ? { redeemedAt: item.redeemedAt } : {}),
          ...(item.equipped !== undefined ? { equipped: item.equipped } : {}),
        };
      }
    });
    const snapEggs: LocalProgressSnapshot['easterEggsState'] = {};
    easterEggs.forEach((e) => {
      if (e.discovered || e.rewardClaimed) {
        snapEggs[e.id] = {
          discovered: true,
          rewardClaimed: true,
          ...(e.discoveredAt ? { discoveredAt: e.discoveredAt } : {}),
        };
      }
    });
    const snapPhrases: Record<string, boolean> = {};
    phrases.forEach((p) => {
      if (p.isFavorite) snapPhrases[p.id] = true;
    });
    return {
      version: 1,
      syncRevision: syncRevisionRef.current,
      updatedAtMs: Date.now(),
      pendingCloudSync: hasPendingLocalSyncRef.current,
      journeyStarted: Boolean(journeyStarted),
      coins: Math.max(0, Math.round(Number.isFinite(coins) ? coins : 0)),
      treeWaterCount,
      currentDailyIndex,
      lastMysteryChestAt,
      treeState,
      kitten,
      gameRecords,
      dailyWheelState: dailyWheel,
      dreamHouseState: dreamHouse,
      aquariumState: aquarium,
      seasonalState,
      missionsState,
      playerProgression: loadProgressionState(),
      dailyProgress: loadDailyProgress(),
      achievementsState: snapAchievements,
      storeItemsState: snapStore,
      easterEggsState: snapEggs,
      phrasesState: snapPhrases,
      lettersState: {
        readIds: letters.filter((l) => l.read).map((l) => l.id),
        favoriteIds: letters.filter((l) => l.isFavorite).map((l) => l.id),
        unsealedMap: letters.reduce<Record<string, string>>((acc, l) => {
          if (l.unsealedAt) acc[l.id] = l.unsealedAt;
          return acc;
        }, {}),
        customLetters: letters.slice(0, 120),
      },
      coupleGoals: coupleGoals.slice(0, 90),
      calendarEvents: calendarEvents.slice(0, 140),
      timeCapsules: timeCapsules.slice(0, 30),
      customQuizQuestions: customQuizQuestions.slice(0, 80),
      ...(legacyResetBackup ? { legacyResetBackup } : {}),
      launchResetId: CURRENT_LAUNCH_RESET_ID,
    };
  };

  const exportBackupJson = (): string => {
    const snap = buildCurrentLocalSnapshot();
    const photosMeta = photos
      .filter((p) => !INITIAL_PHOTO_IDS.has(p.id))
      .map((p) => ({
        id: p.id,
        index: p.index,
        title: p.title,
        subtitle: p.subtitle,
        date: p.date,
        ...(p.url && p.url.startsWith('http') ? { url: p.url } : {}),
        ...(p.isFavorite !== undefined ? { isFavorite: p.isFavorite } : {}),
        ...(p.inHomeLoop !== undefined ? { inHomeLoop: p.inHomeLoop } : {}),
        ...(p.caption ? { caption: p.caption } : {}),
      }));
    const songsMeta = songs
      .filter((s) => !INITIAL_SONG_IDS.has(s.id))
      .map((s) => ({
        id: s.id,
        title: s.title,
        artist: s.artist,
        ...(s.youtubeId ? { youtubeId: s.youtubeId } : {}),
        ...(s.audioUrl && s.audioUrl.startsWith('http') ? { audioUrl: s.audioUrl } : {}),
        ...(s.isFavorite !== undefined ? { isFavorite: s.isFavorite } : {}),
      }));
    return buildExportBackupJson(snap, photosMeta, songsMeta);
  };

  const mergeAndApplyRestoredSnapshot = async (
    restored: LocalProgressSnapshot,
    sourceLabel: string
  ): Promise<{ ok: boolean; message: string }> => {
    try {
      const currentSnap = buildCurrentLocalSnapshot();
      const nextRev = Math.max(syncRevisionRef.current, restored.syncRevision || 0, currentSnap.syncRevision || 0) + 1;
      const nowTs = Date.now();
      const toPayload = (s: LocalProgressSnapshot): CloudWorldPayload => ({
        worldId: 'gabriel-samella-1206',
        journeyStarted: Boolean(s.journeyStarted),
        coins: s.coins || 0,
        treeWaterCount: s.treeWaterCount || 0,
        currentDailyIndex: s.currentDailyIndex || 0,
        lastMysteryChestAt: s.lastMysteryChestAt || 0,
        config,
        treeState: s.treeState || treeState,
        kitten: s.kitten || kitten,
        lettersState: s.lettersState || { readIds: [], favoriteIds: [], unsealedMap: {}, customLetters: [] },
        achievementsState: s.achievementsState || {},
        storeItemsState: s.storeItemsState || {},
        easterEggsState: s.easterEggsState || {},
        phrasesState: s.phrasesState || {},
        chatMessages,
        gameRecords: s.gameRecords || gameRecords,
        customPhotos: photos.filter((p) => !INITIAL_PHOTO_IDS.has(p.id) && p.url && !p.url.startsWith('idb://')),
        customSongs: songs.filter((sItem) => !INITIAL_SONG_IDS.has(sItem.id)),
        coupleGoals: s.coupleGoals,
        calendarEvents: s.calendarEvents,
        timeCapsules: s.timeCapsules,
        customQuizQuestions: s.customQuizQuestions,
        dailyWheelState: s.dailyWheelState,
        dreamHouseState: s.dreamHouseState,
        aquariumState: s.aquariumState,
        seasonalState: s.seasonalState,
        missionsState: s.missionsState,
        playerProgression: s.playerProgression,
        dailyProgress: s.dailyProgress,
        legacyResetBackup: s.legacyResetBackup,
        syncRevision: s.syncRevision || 0,
        updatedAtMs: s.updatedAtMs || nowTs,
      });

      const merged = mergeCloudWorlds(toPayload(restored), toPayload(currentSnap));
      if (!merged) {
        return { ok: false, message: 'Não foi possível preparar a restauração.' };
      }
      recordAutoProgressSnapshot(currentSnap, photos.length, {
        force: true,
        label: 'Antes de restaurar backup',
      });
      merged.syncRevision = nextRev;
      merged.updatedAtMs = nowTs;
      syncRevisionRef.current = nextRev;
      applyCloudPayload(merged, false);
      hasPendingLocalSyncRef.current = true;
      lastSyncedSignatureRef.current = '';
      clearLastSavedWorldSignature();
      setCloudRetryTick((t) => t + 1);
      showToast(`${sourceLabel} restaurado com mesclagem segura!`, 'sparkles');
      return { ok: true, message: `${sourceLabel} mesclado e salvo na nuvem!` };
    } catch (err) {
      console.warn('Erro ao restaurar backup:', err);
      return { ok: false, message: 'Erro ao restaurar o arquivo de backup.' };
    }
  };

  const importBackupJson = async (raw: string): Promise<{ ok: boolean; message: string }> => {
    const parsed = parseImportBackupJson(raw);
    if (!parsed) {
      return { ok: false, message: 'Arquivo inválido. Escolha um backup .json do Nosso Mundo.' };
    }
    return mergeAndApplyRestoredSnapshot(parsed.snapshot, 'Backup');
  };

  const listAutoSnapshots = () => listAutoProgressSnapshots();

  const restoreAutoSnapshot = async (id: string): Promise<{ ok: boolean; message: string }> => {
    const entry = getAutoProgressSnapshot(id);
    if (!entry) {
      return { ok: false, message: 'Ponto automático não encontrado neste aparelho.' };
    }
    return mergeAndApplyRestoredSnapshot(entry.snapshot, 'Ponto automático');
  };

  const forceCloudSyncNow = async (): Promise<{ supaOk: boolean; fireOk: boolean }> => {
    if (isSpectatorRef.current) {
      // Gabriel (2010) never pushes local state over Samella's progress; only refreshes live mirror
      const [supaWorld, fireWorld] = await Promise.all([
        isSupabaseConfigured ? loadSupabaseWorld().catch(() => null) : Promise.resolve(null),
        loadCloudWorld().catch(() => null),
      ]);
      const freshest = mergeCloudWorlds(supaWorld, fireWorld);
      if (freshest) applyCloudPayload(freshest, true);
      const anyOk = Boolean(supaWorld || fireWorld);
      setSyncHealth((prev) => ({
        ...prev,
        supabaseOk: isSupabaseConfigured ? Boolean(supaWorld) : null,
        firestoreOk: Boolean(fireWorld),
        lastConfirmedAt: anyOk ? Date.now() : prev.lastConfirmedAt,
        pendingSync: false,
        syncRevision: syncRevisionRef.current,
        photosInCloud: photos.filter((p) => p.url && !p.url.startsWith('idb://')).length,
        supabaseError: getSupabaseSyncStatus().lastError,
        firestoreError: getFirestoreSyncStatus().lastError,
      }));
      return { supaOk: Boolean(supaWorld), fireOk: Boolean(fireWorld) };
    }
    const nextRev = Math.max(
      syncRevisionRef.current,
      getSupabaseSyncStatus().knownRevision,
      getFirestoreSyncStatus().knownRevision
    ) + 1;
    syncRevisionRef.current = nextRev;
    const writeTs = Math.max(Date.now(), lastAppliedUpdatedAtMsRef.current);
    const saveInput = {
      journeyStarted,
      coins,
      treeWaterCount,
      currentDailyIndex,
      config,
      treeState,
      kitten,
      letters,
      achievements,
      storeItems,
      easterEggs,
      phrases,
      chatMessages,
      gameRecords,
      photos,
      songs,
      customQuizQuestions,
      timeCapsules,
      coupleGoals,
      calendarEvents,
      dailyWheelState: dailyWheel,
      lastMysteryChestAt,
      dreamHouseState: dreamHouse,
      aquariumState: aquarium,
      seasonalState,
      missionsState,
      playerProgression: loadProgressionState(),
      dailyProgress: loadDailyProgress(),
      legacyResetBackup,
      launchResetId: CURRENT_LAUNCH_RESET_ID,
      syncRevision: nextRev,
      updatedAtMs: writeTs,
      initialPhotoIds: INITIAL_PHOTO_IDS,
      initialSongIds: INITIAL_SONG_IDS,
      legacyStoreItemsState: legacyStoreItemsStateRef.current,
    };
    const [supaOk, fireOk, fireBackupPhotos] = await Promise.all([
      isSupabaseConfigured ? saveSupabaseWorld(saveInput, true).catch(() => false) : Promise.resolve(false),
      saveCloudWorld(saveInput, { force: true }).catch(() => false),
      loadCloudPhotos().catch(() => [] as MemoryPhoto[]),
    ]);
    // Reúne fotos que eventualmente só existam no cofre do Firestore e tenta reenviar fila pendente
    let mergedPhotoCount = photos.filter((p) => p.url && !p.url.startsWith('idb://')).length;
    if (fireBackupPhotos.length > 0) {
      const cleanFire = filterRealCouplePhotos(fireBackupPhotos);
      if (cleanFire.length > 0) {
        const mergedList = filterRealCouplePhotos(
          mergeInitialItems(
            mergeInitialItems(cleanFire, filterRealCouplePhotos(photos)),
            INITIAL_PHOTOS
          )
        );
        mergedPhotoCount = mergedList.filter((p) => p.url && !p.url.startsWith('idb://')).length;
        setPhotos((prev) =>
          filterRealCouplePhotos(
            mergeInitialItems(
              mergeInitialItems(cleanFire, filterRealCouplePhotos(prev)),
              INITIAL_PHOTOS
            )
          )
        );
      }
    }
    const pendingPhotos = readPendingPhotosQueue();
    if (pendingPhotos.length > 0) {
      await Promise.allSettled(
        pendingPhotos.map(async (photo) => {
          if (!photo.url || photo.url.startsWith('idb://')) return;
          const res = await ensurePhotoSyncedToSupabase(
            photo,
            isSpectatorRef.current ? 'Gabriel' : 'Samella'
          ).catch(() => ({ ok: false, syncedPhoto: photo, uploadedToStorage: false }));
          const bestPhoto = res.syncedPhoto;
          if (res.uploadedToStorage && bestPhoto.url.startsWith('http')) {
            setPhotos((prev) => prev.map((p) => (p.id === bestPhoto.id ? bestPhoto : p)));
          }
          const fOk =
            bestPhoto.url.length <= 740_000 ? await saveCloudPhoto(bestPhoto).catch(() => false) : false;
          if (res.ok || fOk) dequeuePendingPhoto(photo.id);
        })
      );
    }
    const pendingSongs = readPendingSongsQueue();
    if (pendingSongs.length > 0) {
      await Promise.allSettled(
        pendingSongs.map(async (song) => {
          if (song.audioUrl?.startsWith('idb://')) return;
          const ok = await upsertSupabaseSong(song).catch(() => false);
          if (ok) dequeuePendingSong(song.id);
        })
      );
    }
    const anyOk = Boolean(supaOk || fireOk);
    setIsCloudSynced(anyOk);
    setSyncHealth({
      supabaseOk: isSupabaseConfigured ? supaOk : null,
      firestoreOk: fireOk,
      lastConfirmedAt: anyOk ? Date.now() : 0,
      pendingSync: !anyOk,
      syncRevision: nextRev,
      photosInCloud: mergedPhotoCount,
      supabaseError: getSupabaseSyncStatus().lastError,
      firestoreError: getFirestoreSyncStatus().lastError,
    });
    if (anyOk) {
      markLocalProgressSynced(writeTs);
      hasPendingLocalSyncRef.current = false;
    }
    return { supaOk, fireOk };
  };

  const resetAllData = async () => {
    // Safety snapshot right before any creator reset so nothing is ever irretrievably lost
    recordAutoProgressSnapshot(buildCurrentLocalSnapshot(), photos.length, {
      force: true,
      label: 'Antes de zerar',
    });
    setJourneyStarted(false);
    lastAppliedUpdatedAtMsRef.current = 0;
    lastLocalMutationAtMsRef.current = 0;
    hasPendingLocalSyncRef.current = false;
    lastSyncedSignatureRef.current = '';
    clearLastSavedWorldSignature();
    clearLocalProgressSnapshot();
    setSeasonalState({ ...INITIAL_SEASONAL_STATE });
    resetProgressionForLaunch();
    const glbToPreserve = config.customGlbModels || readLocalCustomGlbModels();
    writeLocalCustomGlbModels(glbToPreserve);
    try {
      await clearSupabaseWorld(glbToPreserve, {
        launchResetId: CURRENT_LAUNCH_RESET_ID,
        preservedConfig: config,
      });
      await clearCloudWorld(glbToPreserve).catch(() => {});
    } catch (e) {
      console.warn('Erro ao limpar nuvem:', e);
    }
    try {
      window.localStorage.setItem(LAUNCH_RESET_SENTINEL_KEY, CURRENT_LAUNCH_RESET_ID);
    } catch {
      // ignore storage errors
    }
    window.location.reload();
  };

  return (
    <AppContext.Provider
      value={{
        config,
        coins,
        activeTab,
        extendedView,
        isDrawerOpen,
        isSettingsOpen,
        isLoggedIn,
        isLoadingDone,
        isLoading: !isLoadingDone,
        isLocked: !isLoggedIn,
        viewerRole,
        isSpectator,
        journeyStarted,
        isCloudSynced,
        phrases,
        dailyMessages,
        currentDailyIndex,
        letters,
        selectedLetter,
        photos,
        selectedPhoto,
        songs,
        currentSong,
        isPlaying,
        isShuffle,
        isLoop,
        playbackTime,
        achievements,
        storeItems,
        kitten,
        chatMessages,
        onlinePeers,
        typingPeers,
        lastSeenPeers,
        notifyTyping: (isTyping: boolean) => presenceBridgeRef.current.sendTyping(isTyping),
        incomingCallSignal,
        clearIncomingCallSignal: () => setIncomingCallSignal(null),
        sendCallSignal: (signal: CallSignalPayload) => presenceBridgeRef.current.sendCallSignal(signal),
        subscribeCallSignals: (listener: (signal: CallSignalPayload) => void) => {
          callSignalListenersRef.current.add(listener);
          return () => {
            callSignalListenersRef.current.delete(listener);
          };
        },
        inAppChatToast,
        dismissInAppChatToast,
        notificationPermission,
        requestNotificationPermission,
        easterEggs,
        recentEasterEgg,
        toastMessage,
        dismissToast,
        treeWaterCount,
        treeState,
        loveTree: treeState,
        hasSeenIntro,
        gameRecords,
        customQuizQuestions,
        timeCapsules,
        coupleGoals,
        calendarEvents,
        dailyWheel,
        lastMysteryChestAt,
        dreamHouse,
        aquarium,
        seasonalState,
        missionsState,
        legacyResetBackup,
        activeSeasonalEvent: resolvedSeasonal.activeEvent,
        activeSeasonalMeta: resolvedSeasonal.meta,
        isSeasonalPreview: resolvedSeasonal.isPreview,
        isGoogleConnected,
        googleUser,
        isDriveSyncing,
        driveSyncProgress,
        driveSyncError,
        connectGoogleDrive,
        disconnectGoogleDrive,
        syncDrivePhotos,
        setActiveTab,
        setExtendedView,
        goBack,
        setIsDrawerOpen,
        setIsSettingsOpen,
        isPermissionsModalOpen,
        setIsPermissionsModalOpen,
        dismissPermissionsPrompt,
        setIsLoggedIn,
        lockApp,
        verifyPasscode,
        unlockWithPasscode,
        setIsLoadingDone,
        addCoins,
        spendCoins,
        nextDailyMessage,
        prevDailyMessage,
        toggleFavoritePhrase,
        markLetterRead,
        toggleFavoriteLetter,
        setSelectedLetter,
        addCustomLetter,
        sendTwoWayLetter,
        deleteLetter,
        toggleFavoritePhoto,
        setSelectedPhoto,
        updatePhotoUrl,
        editPhoto,
        togglePhotoInLoop,
        addPhoto,
        removePhoto,
        playSong,
        pauseSong,
        togglePlay,
        nextSong,
        prevSong,
        seekSong,
        toggleShuffle,
        toggleLoop,
        toggleFavoriteSong,
        addSong,
        editSong,
        removeSong,
        unlockAchievement,
        buyStoreItem,
        buyPetFood,
        redeemVoucher,
        petKitten,
        feedKitten,
        giveWaterKitten,
        batheKitten,
        toggleSleepKitten,
        playWithKitten,
        equipKittenItem,
        switchPet,
        renamePet,
        adoptPet,
        setPetColor,
        setPetPartColor,
        setPetPartColorsBatch,
        clearPetPartColors,
        setAccessoryColor,
        waterLoveTree,
        sunLoveTree,
        pruneLoveTree,
        addPromiseRibbon,
        harvestTreeFruit,
        plantLoveSeed,
        sendChatMessage,
        isFloatingChatOpen,
        setIsFloatingChatOpen,
        unreadChatCount,
        markChatRead,
        deletedForMeIds,
        deleteChatMessageForMe,
        deleteChatMessageForEveryone,
        chatLockConfig,
        isChatUnlocked,
        unlockChat,
        lockChat,
        updateChatLockConfig,
        triggerEasterEgg,
        closeEasterEggModal,
        showToast,
        updateConfig,
        updateGameRecord,
        claimGameReward,
        addQuizQuestion,
        removeQuizQuestion,
        addTimeCapsule,
        removeTimeCapsule,
        addCoupleGoal,
        updateCoupleGoal,
        toggleCoupleGoal,
        removeCoupleGoal,
        contributeToGoalPiggy,
        setMoodCheckIn,
        sendLovePulseAction,
        tapSaudadeDuel,
        saudadeOvertake,
        dismissSaudadeOvertake,
        stampPassportPlace,
        unmarkPassportPlace,
        logActivityEvent,
        markActivityFeedSeen,
        setNeighborStatus,
        setWeeklySongPick,
        addCoupleBet,
        resolveCoupleBet,
        removeCoupleBet,
        updateRealSavings,
        addPerola,
        toggleFavoritePerola,
        removePerola,
        answerDailyQuestion,
        toggleFavoriteDailyQuestion,
        startPhotoChallenge,
        recordPhotoChallengeAttempt,
        expirePhotoChallenge,
        completePhotoChallenge,
        addCalendarEvent,
        updateCalendarEvent,
        removeCalendarEvent,
        spinDailyWheel,
        openMysteryChest,
        setHouseRoom,
        unlockHouseRoom,
        setHouseWallTheme,
        setHouseFloorTheme,
        setHouseCustomWallHex,
        setHouseCustomFloorHex,
        setHouseFurnitureColor,
        toggleHouseLights,
        toggleHouseFireplace,
        toggleHouseFurniturePlacement,
        setHouseFurnitureTransform,
        resetHouseFurnitureTransform,
        recordHouseVisit,
        interactHouseFurniture,
        feedAquarium,
        cleanAquarium,
        toggleAquariumBubbles,
        setAquariumLightMode,
        toggleAquariumFish,
        toggleAquariumDecor,
        setSeasonalMode,
        claimSeasonalProp,
        markSpecialDateSeen,
        claimIntegratedMission,
        captureVirtualPhoto,
        triggerHeartExplosion,
        heartRainTriggerCount,
        syncHealth,
        exportBackupJson,
        importBackupJson,
        listAutoSnapshots,
        restoreAutoSnapshot,
        forceCloudSyncNow,
        resetAllData,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};
