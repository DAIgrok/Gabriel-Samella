import { ExtendedView } from '../types';

export type DailyActionKind =
  | 'open_tab'
  | 'view_photo'
  | 'read_letter'
  | 'play_game'
  | 'play_music'
  | 'send_chat'
  | 'favorite_photo'
  | 'visit_perolas'
  | 'visit_questions'
  | 'visit_music'
  | 'visit_store'
  | 'visit_calendar'
  | 'visit_goals'
  | 'visit_phrases'
  | 'visit_achievements'
  | 'visit_aquarium'
  | 'scroll_story'
  | 'open_profile';

export interface DailyMissionDef {
  id: string;
  title: string;
  description: string;
  action: DailyActionKind;
  target: number;
  rewardCoins: number;
  rewardXp: number;
  targetView: ExtendedView;
}

export interface PlayerProgressionState {
  xp: number;
  level: number;
  streakDays: number;
  lastClaimDate: string | null;
  totalDailyClaimed: number;
  missionsHidden: boolean;
  retroBonusApplied: boolean;
}

export interface DailyProgressState {
  dateKey: string;
  counts: Partial<Record<DailyActionKind, number>>;
  visitedTabs: string[];
  claimedIds: string[];
}

const PROGRESSION_STORAGE_KEY = 'nm_player_progression_v1';
const DAILY_PROGRESS_STORAGE_KEY = 'nm_daily_progress_v1';
const UPDATE_EVENT = 'nm:progression-updated';
const LOCAL_MUTATION_EVENT = 'nm:progression-local-mutated';
export const CURRENT_LAUNCH_RESET_ID = 'launch-2026-12-24-final';
export const LAUNCH_RESET_SENTINEL_KEY = 'nm_launch_reset_done_id';

export function resetProgressionForLaunch(): void {
  if (typeof window === 'undefined') return;
  try {
    const cleanProgression: PlayerProgressionState = {
      xp: 0,
      level: 0,
      streakDays: 0,
      lastClaimDate: null,
      totalDailyClaimed: 0,
      missionsHidden: false,
      retroBonusApplied: true,
    };
    const cleanDaily: DailyProgressState = {
      dateKey: getTodayDateKey(),
      counts: {},
      visitedTabs: [],
      claimedIds: [],
    };
    window.localStorage.setItem(PROGRESSION_STORAGE_KEY, JSON.stringify(cleanProgression));
    window.localStorage.setItem(DAILY_PROGRESS_STORAGE_KEY, JSON.stringify(cleanDaily));
    // Clear one-time special letter and fireworks flags so they open fresh on launch day
    const keysToRemove: string[] = [];
    for (let i = 0; i < window.localStorage.length; i++) {
      const k = window.localStorage.key(i);
      if (
        k &&
        (k.startsWith('nm_special_fireworks_') ||
          k.startsWith('nm_fireworks_seen_') ||
          k.startsWith('nm_special_letter_seen_'))
      ) {
        keysToRemove.push(k);
      }
    }
    keysToRemove.forEach((k) => window.localStorage.removeItem(k));
    window.localStorage.setItem(LAUNCH_RESET_SENTINEL_KEY, CURRENT_LAUNCH_RESET_ID);
  } catch {
    // ignore storage errors
  }
  window.dispatchEvent(new CustomEvent(UPDATE_EVENT));
}

// 38 unique real-action daily missions rotated deterministically each day (tighter rewards, richer variety)
export const DAILY_MISSIONS_POOL: DailyMissionDef[] = [
  {
    id: 'daily-photos-3',
    title: 'Rever três fotos nossas',
    description: 'Abra o álbum e mate um pouquinho da saudade com três fotos.',
    action: 'view_photo',
    target: 3,
    rewardCoins: 1,
    rewardXp: 20,
    targetView: 'fotos',
  },
  {
    id: 'daily-photos-6',
    title: 'Passeio pela galeria',
    description: 'Reviva seis lembranças diferentes nas nossas fotos hoje.',
    action: 'view_photo',
    target: 6,
    rewardCoins: 2,
    rewardXp: 30,
    targetView: 'fotos',
  },
  {
    id: 'daily-photos-10',
    title: 'Maratona de memórias',
    description: 'Abra dez fotos nossas na galeria para matar a saudade.',
    action: 'view_photo',
    target: 10,
    rewardCoins: 3,
    rewardXp: 42,
    targetView: 'fotos',
  },
  {
    id: 'daily-fav-photo-1',
    title: 'Favoritar uma lembrança',
    description: 'Marque uma foto especial como favorita na galeria hoje.',
    action: 'favorite_photo',
    target: 1,
    rewardCoins: 1,
    rewardXp: 18,
    targetView: 'fotos',
  },
  {
    id: 'daily-fav-photo-3',
    title: 'Curadora do álbum',
    description: 'Favorite três fotos lindas nossas na galeria hoje.',
    action: 'favorite_photo',
    target: 3,
    rewardCoins: 2,
    rewardXp: 28,
    targetView: 'fotos',
  },
  {
    id: 'daily-tabs-5',
    title: 'Dar uma volta pelo nosso mundo',
    description: 'Visite cinco abas diferentes do aplicativo hoje.',
    action: 'open_tab',
    target: 5,
    rewardCoins: 1,
    rewardXp: 22,
    targetView: 'inicio',
  },
  {
    id: 'daily-tabs-8',
    title: 'Passeio completo por aqui',
    description: 'Passe por oito cantinhos diferentes do app hoje.',
    action: 'open_tab',
    target: 8,
    rewardCoins: 2,
    rewardXp: 34,
    targetView: 'inicio',
  },
  {
    id: 'daily-tabs-11',
    title: 'Rota inteira do casal',
    description: 'Explore onze áreas diferentes do nosso universo hoje.',
    action: 'open_tab',
    target: 11,
    rewardCoins: 3,
    rewardXp: 46,
    targetView: 'inicio',
  },
  {
    id: 'daily-games-3',
    title: 'Jogar três rodadas',
    description: 'Abra os jogos e complete três partidas rápidas.',
    action: 'play_game',
    target: 3,
    rewardCoins: 1,
    rewardXp: 24,
    targetView: 'jogos',
  },
  {
    id: 'daily-games-6',
    title: 'Tarde de jogos a dois',
    description: 'Complete seis partidas no espaço de jogos hoje.',
    action: 'play_game',
    target: 6,
    rewardCoins: 2,
    rewardXp: 35,
    targetView: 'jogos',
  },
  {
    id: 'daily-games-10',
    title: 'Maratona de dez partidas',
    description: 'Jogue dez partidas no espaço de jogos hoje.',
    action: 'play_game',
    target: 10,
    rewardCoins: 3,
    rewardXp: 48,
    targetView: 'jogos',
  },
  {
    id: 'daily-games-15',
    title: 'Desafio supremo dos jogos',
    description: 'Complete quinze partidas hoje para mostrar quem manda.',
    action: 'play_game',
    target: 15,
    rewardCoins: 4,
    rewardXp: 58,
    targetView: 'jogos',
  },
  {
    id: 'daily-music-1',
    title: 'Ouvir uma música nossa',
    description: 'Dê o play no nosso player e curta a trilha.',
    action: 'play_music',
    target: 1,
    rewardCoins: 1,
    rewardXp: 16,
    targetView: 'musica',
  },
  {
    id: 'daily-music-3',
    title: 'Sessão de trilha sonora',
    description: 'Toque três faixas diferentes no nosso player hoje.',
    action: 'play_music',
    target: 3,
    rewardCoins: 2,
    rewardXp: 26,
    targetView: 'musica',
  },
  {
    id: 'daily-music-visit',
    title: 'Conferir a playlist',
    description: 'Entre na área de músicas e escolha a vibe de hoje.',
    action: 'visit_music',
    target: 1,
    rewardCoins: 1,
    rewardXp: 12,
    targetView: 'musica',
  },
  {
    id: 'daily-letter-2',
    title: 'Ler duas cartas de carinho',
    description: 'Abra duas cartas guardadas para ler com calma hoje.',
    action: 'read_letter',
    target: 2,
    rewardCoins: 1,
    rewardXp: 22,
    targetView: 'cartas',
  },
  {
    id: 'daily-letter-4',
    title: 'Hora da leitura romântica',
    description: 'Releia quatro cartas especiais guardadas aqui.',
    action: 'read_letter',
    target: 4,
    rewardCoins: 2,
    rewardXp: 34,
    targetView: 'cartas',
  },
  {
    id: 'daily-chat-3',
    title: 'Mandar três recadinhos',
    description: 'Envie três mensagens no chat do casal hoje.',
    action: 'send_chat',
    target: 3,
    rewardCoins: 1,
    rewardXp: 20,
    targetView: 'conversas',
  },
  {
    id: 'daily-chat-8',
    title: 'Papo em dia com seu amor',
    description: 'Troque oito mensagens carinhosas no nosso chat hoje.',
    action: 'send_chat',
    target: 8,
    rewardCoins: 2,
    rewardXp: 32,
    targetView: 'conversas',
  },
  {
    id: 'daily-chat-15',
    title: 'Conversa boa hoje',
    description: 'Envie quinze mensagens para deixar o dia ainda mais leve.',
    action: 'send_chat',
    target: 15,
    rewardCoins: 3,
    rewardXp: 44,
    targetView: 'conversas',
  },
  {
    id: 'daily-perolas-1',
    title: 'Dar boas risadas nas pérolas',
    description: 'Entre no mural de pérolas do casal hoje.',
    action: 'visit_perolas',
    target: 1,
    rewardCoins: 1,
    rewardXp: 14,
    targetView: 'perolas',
  },
  {
    id: 'daily-questions-1',
    title: 'Espiar as perguntas do casal',
    description: 'Visite a área de perguntas e respostas de vocês dois.',
    action: 'visit_questions',
    target: 1,
    rewardCoins: 1,
    rewardXp: 14,
    targetView: 'perguntas',
  },
  {
    id: 'daily-store-1',
    title: 'Planejar o próximo vale',
    description: 'Dê uma olhadinha nos vales reais de beijo, abraço e encontros.',
    action: 'visit_store',
    target: 1,
    rewardCoins: 1,
    rewardXp: 12,
    targetView: 'loja',
  },
  {
    id: 'daily-calendar-1',
    title: 'Conferir nossas datas',
    description: 'Abra as datas marcadas para ver o que vem por aí.',
    action: 'visit_calendar',
    target: 1,
    rewardCoins: 1,
    rewardXp: 12,
    targetView: 'calendario',
  },
  {
    id: 'daily-goals-1',
    title: 'Lembrar dos nossos planos',
    description: 'Visite a lista de planos e rolês que queremos viver.',
    action: 'visit_goals',
    target: 1,
    rewardCoins: 1,
    rewardXp: 14,
    targetView: 'metas',
  },
  {
    id: 'daily-phrases-1',
    title: 'Ler coisas que eu te diria',
    description: 'Passe lá para ler um recadinho leve quando quiser sorrir.',
    action: 'visit_phrases',
    target: 1,
    rewardCoins: 1,
    rewardXp: 12,
    targetView: 'frases',
  },
  {
    id: 'daily-achievements-1',
    title: 'Checar seus desafios',
    description: 'Veja quais conquistas faltam para completar a coleção.',
    action: 'visit_achievements',
    target: 1,
    rewardCoins: 1,
    rewardXp: 12,
    targetView: 'conquistas',
  },
  {
    id: 'daily-aquarium-1',
    title: 'Visitar nosso aquário',
    description: 'Dê um pulo no aquário para ver os peixinhos nadando.',
    action: 'visit_aquarium',
    target: 1,
    rewardCoins: 1,
    rewardXp: 16,
    targetView: 'aquario',
  },
  {
    id: 'daily-aquarium-2',
    title: 'Cuidado duplo no aquário',
    description: 'Visite o aquário duas vezes hoje para conferir a água.',
    action: 'visit_aquarium',
    target: 2,
    rewardCoins: 2,
    rewardXp: 24,
    targetView: 'aquario',
  },
  {
    id: 'daily-story-1',
    title: 'Rolar até o fim do início',
    description: 'Desça até o jardim e coração girável no final da tela inicial.',
    action: 'scroll_story',
    target: 1,
    rewardCoins: 1,
    rewardXp: 20,
    targetView: 'inicio',
  },
  {
    id: 'daily-profile-1',
    title: 'Conferir sua sequência',
    description: 'Entre no seu perfil para acompanhar nível e dias seguidos.',
    action: 'open_profile',
    target: 1,
    rewardCoins: 1,
    rewardXp: 12,
    targetView: 'perfil',
  },
  {
    id: 'daily-photos-15',
    title: 'Baú de saudades',
    description: 'Abra quinze fotos diferentes na galeria em um só dia.',
    action: 'view_photo',
    target: 15,
    rewardCoins: 4,
    rewardXp: 52,
    targetView: 'fotos',
  },
  {
    id: 'daily-chat-25',
    title: 'Noite inteira de conversa',
    description: 'Envie vinte e cinco mensagens no chat do casal hoje.',
    action: 'send_chat',
    target: 25,
    rewardCoins: 4,
    rewardXp: 54,
    targetView: 'conversas',
  },
  {
    id: 'daily-music-5',
    title: 'Show particular',
    description: 'Ouça cinco faixas no player durante o dia.',
    action: 'play_music',
    target: 5,
    rewardCoins: 2,
    rewardXp: 32,
    targetView: 'musica',
  },
  {
    id: 'daily-letter-6',
    title: 'Colecionadora de palavras',
    description: 'Releia seis cartas especiais hoje com todo carinho.',
    action: 'read_letter',
    target: 6,
    rewardCoins: 3,
    rewardXp: 42,
    targetView: 'cartas',
  },
  {
    id: 'daily-tabs-14',
    title: 'Exploradora total do dia',
    description: 'Passe por quatorze áreas diferentes do app em um só dia.',
    action: 'open_tab',
    target: 14,
    rewardCoins: 4,
    rewardXp: 52,
    targetView: 'inicio',
  },
  {
    id: 'daily-fav-photo-5',
    title: 'Seleção de ouro do dia',
    description: 'Favorite cinco fotos da nossa galeria hoje.',
    action: 'favorite_photo',
    target: 5,
    rewardCoins: 3,
    rewardXp: 38,
    targetView: 'fotos',
  },
  {
    id: 'daily-games-20',
    title: 'Campeã imbatível do dia',
    description: 'Encare vinte partidas nos jogos do casal em um só dia.',
    action: 'play_game',
    target: 20,
    rewardCoins: 4,
    rewardXp: 60,
    targetView: 'jogos',
  },
];

export function getTodayDateKey(date: Date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function getYesterdayDateKey(): string {
  const d = new Date();
  d.setDate(d.getDate() - 1);
  return getTodayDateKey(d);
}

// Escalating XP curve starting at Level 0: meaningful progression that takes days and weeks instead of hours
export function getXpForLevel(level: number): number {
  const lv = Math.max(0, level);
  return Math.round(130 + lv * 75 + Math.pow(lv, 1.72) * 34);
}

export function computeLevelFromXp(totalXp: number): {
  level: number;
  currentLevelXp: number;
  nextLevelXp: number;
  progressPct: number;
} {
  let remaining = Math.max(0, Math.floor(totalXp));
  let level = 0;
  let need = getXpForLevel(level);

  while (remaining >= need && level < 99) {
    remaining -= need;
    level += 1;
    need = getXpForLevel(level);
  }

  return {
    level,
    currentLevelXp: remaining,
    nextLevelXp: need,
    progressPct: Math.min(100, Math.round((remaining / Math.max(1, need)) * 100)),
  };
}

export function getLevelTitle(level: number): string {
  if (level >= 30) return 'Lenda do Nosso Mundo';
  if (level >= 20) return 'Amor da vida inteira';
  if (level >= 15) return 'Dona de cada plano nosso';
  if (level >= 12) return 'Estrela favorita do meu céu';
  if (level >= 9) return 'Parceria de verdade';
  if (level >= 8) return 'Coração especial liberado';
  if (level >= 6) return 'Coração de ouro';
  if (level >= 5) return 'Exploradora de Parelheiros';
  if (level >= 4) return 'Colecionadora de memórias';
  if (level >= 3) return 'Dona do meu sorriso';
  if (level >= 2) return 'Fã número um do casal';
  if (level >= 1) return 'Chegando no nosso mundo';
  return 'Primeiros passos no nosso mundo';
}

// Deterministic seeded shuffle based on YYYY-MM-DD so missions change daily and stay consistent all day
function seededRandom(seed: number): () => number {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

function hashDateKey(dateKey: string): number {
  let h = 2166136261;
  for (let i = 0; i < dateKey.length; i++) {
    h ^= dateKey.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return Math.abs(h) + 17;
}

export function getDailyMissionsForDate(dateKey: string = getTodayDateKey()): DailyMissionDef[] {
  const rand = seededRandom(hashDateKey(dateKey));
  const pool = [...DAILY_MISSIONS_POOL];

  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }

  // Ensure diverse action types on the same day (no duplicate action types side-by-side)
  const picked: DailyMissionDef[] = [];
  const usedActions = new Set<DailyActionKind>();

  for (const m of pool) {
    if (picked.length >= 5) break;
    if (usedActions.has(m.action)) continue;
    picked.push(m);
    usedActions.add(m.action);
  }

  // Keep a fun challenge variation by rotating 1 game mission into slot 5 every odd day
  const hasGame = picked.some((m) => m.action === 'play_game');
  if (!hasGame) {
    const dayNum = Number(dateKey.slice(-2)) || 1;
    const gameMission =
      dayNum % 3 === 0
        ? DAILY_MISSIONS_POOL.find((m) => m.id === 'daily-games-10')
        : DAILY_MISSIONS_POOL.find((m) => m.id === 'daily-games-3');
    if (gameMission && picked.length >= 5) {
      picked[4] = gameMission;
    }
  }

  return picked;
}

export function loadProgressionState(): PlayerProgressionState {
  try {
    const raw = window.localStorage.getItem(PROGRESSION_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<PlayerProgressionState>;
      const xp = Math.max(0, Number(parsed.xp) || 0);
      const { level } = computeLevelFromXp(xp);
      return {
        xp,
        level,
        streakDays: Math.max(0, Number(parsed.streakDays) || 0),
        lastClaimDate: parsed.lastClaimDate || null,
        totalDailyClaimed: Math.max(0, Number(parsed.totalDailyClaimed) || 0),
        missionsHidden: Boolean(parsed.missionsHidden),
        retroBonusApplied: Boolean(parsed.retroBonusApplied),
      };
    }
  } catch {
    // ignore storage errors
  }
  return {
    xp: 0,
    level: 0,
    streakDays: 0,
    lastClaimDate: null,
    totalDailyClaimed: 0,
    missionsHidden: false,
    retroBonusApplied: false,
  };
}

export function saveProgressionState(state: PlayerProgressionState, isRemote = false): void {
  try {
    window.localStorage.setItem(PROGRESSION_STORAGE_KEY, JSON.stringify(state));
  } catch {
    // ignore storage errors
  }
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent(UPDATE_EVENT));
    if (!isRemote) {
      window.dispatchEvent(new CustomEvent(LOCAL_MUTATION_EVENT));
    }
  }
}

export function loadDailyProgress(): DailyProgressState {
  const today = getTodayDateKey();
  try {
    const raw = window.localStorage.getItem(DAILY_PROGRESS_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<DailyProgressState>;
      if (parsed.dateKey === today) {
        return {
          dateKey: today,
          counts: parsed.counts || {},
          visitedTabs: Array.isArray(parsed.visitedTabs) ? parsed.visitedTabs : [],
          claimedIds: Array.isArray(parsed.claimedIds) ? parsed.claimedIds : [],
        };
      }
    }
  } catch {
    // ignore storage errors
  }
  return {
    dateKey: today,
    counts: {},
    visitedTabs: [],
    claimedIds: [],
  };
}

export function saveDailyProgress(progress: DailyProgressState, isRemote = false): void {
  try {
    window.localStorage.setItem(DAILY_PROGRESS_STORAGE_KEY, JSON.stringify(progress));
  } catch {
    // ignore storage errors
  }
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent(UPDATE_EVENT));
    if (!isRemote) {
      window.dispatchEvent(new CustomEvent(LOCAL_MUTATION_EVENT));
    }
  }
}

export function applyRemoteProgression(
  progression?: Partial<PlayerProgressionState> | null,
  daily?: Partial<DailyProgressState> | null,
  options?: { authoritative?: boolean }
): void {
  if (typeof window === 'undefined') return;
  const authoritative = Boolean(options?.authoritative);
  let changed = false;

  if (progression && typeof progression === 'object') {
    if (authoritative) {
      const xp = Math.max(0, Math.round(Number(progression.xp) || 0));
      const { level } = computeLevelFromXp(xp);
      const normalized: PlayerProgressionState = {
        xp,
        level,
        streakDays: Math.max(0, Math.round(Number(progression.streakDays) || 0)),
        lastClaimDate:
          typeof progression.lastClaimDate === 'string' ? progression.lastClaimDate : null,
        totalDailyClaimed: Math.max(0, Math.round(Number(progression.totalDailyClaimed) || 0)),
        missionsHidden: Boolean(progression.missionsHidden),
        retroBonusApplied: Boolean(progression.retroBonusApplied),
      };
      try {
        window.localStorage.setItem(PROGRESSION_STORAGE_KEY, JSON.stringify(normalized));
        changed = true;
      } catch {
        // ignore storage errors
      }
    } else {
      const local = loadProgressionState();
      const xp = Math.max(
        0,
        Math.round(Number(local.xp) || 0),
        Math.round(Number(progression.xp) || 0)
      );
      const { level } = computeLevelFromXp(xp);
      const remoteClaimDate =
        typeof progression.lastClaimDate === 'string' ? progression.lastClaimDate : null;
      const lastClaimDate =
        local.lastClaimDate && remoteClaimDate
          ? local.lastClaimDate >= remoteClaimDate
            ? local.lastClaimDate
            : remoteClaimDate
          : local.lastClaimDate || remoteClaimDate;

      const normalized: PlayerProgressionState = {
        xp,
        level,
        streakDays: Math.max(
          0,
          Math.round(Number(local.streakDays) || 0),
          Math.round(Number(progression.streakDays) || 0)
        ),
        lastClaimDate,
        totalDailyClaimed: Math.max(
          0,
          Math.round(Number(local.totalDailyClaimed) || 0),
          Math.round(Number(progression.totalDailyClaimed) || 0)
        ),
        missionsHidden:
          progression.missionsHidden !== undefined
            ? Boolean(progression.missionsHidden)
            : local.missionsHidden,
        retroBonusApplied: Boolean(local.retroBonusApplied || progression.retroBonusApplied),
      };
      try {
        window.localStorage.setItem(PROGRESSION_STORAGE_KEY, JSON.stringify(normalized));
        changed = true;
      } catch {
        // ignore storage errors
      }
    }
  }

  const today = getTodayDateKey();
  if (daily && typeof daily === 'object' && typeof daily.dateKey === 'string') {
    if (daily.dateKey === today) {
      if (authoritative) {
        const cleanCounts: DailyProgressState['counts'] = {};
        if (daily.counts && typeof daily.counts === 'object') {
          Object.entries(daily.counts).forEach(([k, v]) => {
            const key = k as keyof DailyProgressState['counts'];
            cleanCounts[key] = Math.max(0, Number(v) || 0);
          });
        }
        const normalizedDaily: DailyProgressState = {
          dateKey: today,
          counts: cleanCounts,
          visitedTabs: Array.isArray(daily.visitedTabs)
            ? Array.from(new Set(daily.visitedTabs)).slice(0, 40)
            : [],
          claimedIds: Array.isArray(daily.claimedIds)
            ? Array.from(new Set(daily.claimedIds)).slice(0, 40)
            : [],
        };
        try {
          window.localStorage.setItem(DAILY_PROGRESS_STORAGE_KEY, JSON.stringify(normalizedDaily));
          changed = true;
        } catch {
          // ignore storage errors
        }
      } else {
        const localDaily = loadDailyProgress();
        const mergedCounts: DailyProgressState['counts'] = { ...(localDaily.counts || {}) };
        if (daily.counts && typeof daily.counts === 'object') {
          Object.entries(daily.counts).forEach(([k, v]) => {
            const key = k as keyof DailyProgressState['counts'];
            mergedCounts[key] = Math.max(Number(mergedCounts[key]) || 0, Number(v) || 0);
          });
        }
        const normalizedDaily: DailyProgressState = {
          dateKey: today,
          counts: mergedCounts,
          visitedTabs: Array.from(
            new Set([
              ...(localDaily.visitedTabs || []),
              ...(Array.isArray(daily.visitedTabs) ? daily.visitedTabs : []),
            ])
          ).slice(0, 40),
          claimedIds: Array.from(
            new Set([
              ...(localDaily.claimedIds || []),
              ...(Array.isArray(daily.claimedIds) ? daily.claimedIds : []),
            ])
          ).slice(0, 40),
        };
        try {
          window.localStorage.setItem(DAILY_PROGRESS_STORAGE_KEY, JSON.stringify(normalizedDaily));
          changed = true;
        } catch {
          // ignore storage errors
        }
      }
    } else if (authoritative) {
      const emptyToday: DailyProgressState = {
        dateKey: today,
        counts: {},
        visitedTabs: [],
        claimedIds: [],
      };
      try {
        window.localStorage.setItem(DAILY_PROGRESS_STORAGE_KEY, JSON.stringify(emptyToday));
        changed = true;
      } catch {
        // ignore storage errors
      }
    }
  }

  if (changed) {
    window.dispatchEvent(new CustomEvent(UPDATE_EVENT));
  }
}

export function subscribeLocalProgressionMutations(listener: () => void): () => void {
  if (typeof window === 'undefined') return () => undefined;
  window.addEventListener(LOCAL_MUTATION_EVENT, listener);
  return () => {
    window.removeEventListener(LOCAL_MUTATION_EVENT, listener);
  };
}

export function trackDailyAction(
  kind: DailyActionKind,
  amount = 1,
  tabId?: string
): void {
  if (typeof window === 'undefined') return;
  const progress = loadDailyProgress();
  const todaysMissions = getDailyMissionsForDate(progress.dateKey);
  const beforeCounts = new Map<string, number>();
  for (const m of todaysMissions) {
    beforeCounts.set(m.id, getMissionCurrentCount(m, progress));
  }

  if (kind === 'open_tab' && tabId) {
    if (!progress.visitedTabs.includes(tabId)) {
      progress.visitedTabs = [...progress.visitedTabs, tabId];
    }
    progress.counts.open_tab = progress.visitedTabs.length;
  } else {
    progress.counts[kind] = (progress.counts[kind] || 0) + amount;
  }

  saveDailyProgress(progress);

  for (const m of todaysMissions) {
    if (progress.claimedIds.includes(m.id)) continue;
    const before = beforeCounts.get(m.id) ?? 0;
    const after = getMissionCurrentCount(m, progress);
    if (before < m.target && after >= m.target) {
      window.dispatchEvent(
        new CustomEvent('nm:daily-mission-ready', { detail: { id: m.id, title: m.title } })
      );
    }
  }
}

export function getMissionCurrentCount(
  mission: DailyMissionDef,
  progress: DailyProgressState
): number {
  if (mission.action === 'open_tab') {
    return progress.visitedTabs.length;
  }
  return progress.counts[mission.action] || 0;
}

export function grantPlayerXp(amount: number): {
  nextState: PlayerProgressionState;
  leveledUp: boolean;
  previousLevel: number;
} {
  const prev = loadProgressionState();
  const previousLevel = computeLevelFromXp(prev.xp).level;
  const nextXp = Math.max(0, prev.xp + Math.max(0, Math.round(amount)));
  const nextLevel = computeLevelFromXp(nextXp).level;
  const nextState: PlayerProgressionState = {
    ...prev,
    xp: nextXp,
    level: nextLevel,
  };
  saveProgressionState(nextState);
  return {
    nextState,
    leveledUp: nextLevel > previousLevel,
    previousLevel,
  };
}

export function claimDailyMissionReward(mission: DailyMissionDef): {
  ok: boolean;
  leveledUp: boolean;
  newLevel: number;
  streakDays: number;
} {
  const daily = loadDailyProgress();
  if (daily.claimedIds.includes(mission.id)) {
    const st = loadProgressionState();
    return { ok: false, leveledUp: false, newLevel: st.level, streakDays: st.streakDays };
  }

  const current = getMissionCurrentCount(mission, daily);
  if (current < mission.target) {
    const st = loadProgressionState();
    return { ok: false, leveledUp: false, newLevel: st.level, streakDays: st.streakDays };
  }

  daily.claimedIds = [...daily.claimedIds, mission.id];
  saveDailyProgress(daily);

  const prev = loadProgressionState();
  const today = getTodayDateKey();
  const yesterday = getYesterdayDateKey();
  let nextStreak = prev.streakDays;
  if (prev.lastClaimDate === today) {
    nextStreak = Math.max(1, prev.streakDays);
  } else if (prev.lastClaimDate === yesterday) {
    nextStreak = prev.streakDays + 1;
  } else {
    nextStreak = 1;
  }

  const prevLevel = computeLevelFromXp(prev.xp).level;
  const nextXp = prev.xp + mission.rewardXp;
  const nextLevel = computeLevelFromXp(nextXp).level;

  saveProgressionState({
    ...prev,
    xp: nextXp,
    level: nextLevel,
    streakDays: nextStreak,
    lastClaimDate: today,
    totalDailyClaimed: prev.totalDailyClaimed + 1,
  });

  return {
    ok: true,
    leveledUp: nextLevel > prevLevel,
    newLevel: nextLevel,
    streakDays: nextStreak,
  };
}

export function setDailyMissionsHidden(hidden: boolean): void {
  const prev = loadProgressionState();
  saveProgressionState({ ...prev, missionsHidden: hidden });
}

export function ensureRetroactiveXp(
  unlockedAchievementsCount: number,
  claimedIntegratedMissions: number,
  milestoneXpFloor = 0
): PlayerProgressionState {
  const state = loadProgressionState();
  const baseFloor = Math.max(
    0,
    Math.round(milestoneXpFloor) ||
      unlockedAchievementsCount * 35 + claimedIntegratedMissions * 45
  );
  const nextXp = Math.max(state.xp, baseFloor);
  const { level } = computeLevelFromXp(nextXp);
  if (state.retroBonusApplied && nextXp === state.xp && level === state.level) {
    return state;
  }
  const nextState: PlayerProgressionState = {
    ...state,
    xp: nextXp,
    level,
    retroBonusApplied: true,
  };
  saveProgressionState(nextState, nextXp === state.xp);
  return nextState;
}

export function subscribeProgressionUpdates(listener: () => void): () => void {
  if (typeof window === 'undefined') return () => undefined;
  window.addEventListener(UPDATE_EVENT, listener);
  window.addEventListener('storage', listener);
  return () => {
    window.removeEventListener(UPDATE_EVENT, listener);
    window.removeEventListener('storage', listener);
  };
}
