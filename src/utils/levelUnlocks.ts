import { ExtendedView } from '../types';

export type UnlockDifficulty = 'inicial' | 'facil' | 'medio' | 'dificil' | 'especial';

export type LevelGateId =
  | ExtendedView
  | 'goals_roleta'
  | 'goals_passaporte';

export interface LevelUnlockDef {
  id: LevelGateId;
  title: string;
  description: string;
  requiredLevel: number;
  difficulty: UnlockDifficulty;
  navigateView: ExtendedView;
}

export const DIFFICULTY_META: Record<
  UnlockDifficulty,
  { label: string; badgeClass: string; textClass: string }
> = {
  inicial: {
    label: 'Liberado',
    badgeClass: 'bg-emerald-500/15 border-emerald-400/35 text-emerald-200',
    textClass: 'text-emerald-300',
  },
  facil: {
    label: 'Fácil',
    badgeClass: 'bg-sky-500/15 border-sky-400/35 text-sky-200',
    textClass: 'text-sky-300',
  },
  medio: {
    label: 'Médio',
    badgeClass: 'bg-purple-500/20 border-purple-400/40 text-purple-200',
    textClass: 'text-purple-300',
  },
  dificil: {
    label: 'Difícil',
    badgeClass: 'bg-pink-500/20 border-pink-400/45 text-pink-200',
    textClass: 'text-pink-300',
  },
  especial: {
    label: 'Especial',
    badgeClass: 'bg-amber-400/20 border-[#e8c589]/60 text-amber-100',
    textClass: 'text-[#e8c589]',
  },
};

export const LEVEL_UNLOCKS: LevelUnlockDef[] = [
  {
    id: 'inicio',
    title: 'Início & Pulso do Casal',
    description: 'Check-in de humor, Saudade Agora, Roleta Diária e resumo do mês.',
    requiredLevel: 0,
    difficulty: 'inicial',
    navigateView: 'inicio',
  },
  {
    id: 'perfil',
    title: 'Perfil, Nível & Desafios de Hoje',
    description: 'Acompanhe seu nível, XP e missões diárias sincronizadas.',
    requiredLevel: 0,
    difficulty: 'inicial',
    navigateView: 'perfil',
  },
  {
    id: 'conversas',
    title: 'Nossa Conversa',
    description: 'Chat em tempo real, áudio, fotos e chamada juntos.',
    requiredLevel: 0,
    difficulty: 'inicial',
    navigateView: 'conversas',
  },
  {
    id: 'missoes',
    title: 'Desafios & Datas',
    description: 'Missões integradas que dão diamantes e XP pro seu nível.',
    requiredLevel: 0,
    difficulty: 'inicial',
    navigateView: 'missoes',
  },
  {
    id: 'conquistas',
    title: 'Momentos Desbloqueados',
    description: 'Conquistas ligadas direto ao seu nível e ao progresso real.',
    requiredLevel: 0,
    difficulty: 'inicial',
    navigateView: 'conquistas',
  },
  {
    id: 'perolas',
    title: 'Pérolas do Casal',
    description: 'Mural de fotos, vídeos curtos e frases engraçadas de vocês dois.',
    requiredLevel: 0,
    difficulty: 'inicial',
    navigateView: 'perolas',
  },
  {
    id: 'perguntas',
    title: 'Pergunta do Dia',
    description: 'Histórico das perguntas e respostas de vocês dois.',
    requiredLevel: 0,
    difficulty: 'inicial',
    navigateView: 'perguntas',
  },
  {
    id: 'fotos',
    title: 'Nossas Fotos',
    description: 'Galeria com nossas lembranças reais.',
    requiredLevel: 0,
    difficulty: 'inicial',
    navigateView: 'fotos',
  },
  {
    id: 'frases',
    title: 'Coisas que eu te diria',
    description: 'Recadinhos leves pra ler quando quiser sorrir.',
    requiredLevel: 0,
    difficulty: 'inicial',
    navigateView: 'frases',
  },
  {
    id: 'musica',
    title: 'Nossas Músicas',
    description: 'Player com as nossas músicas e trilha dos rolês.',
    requiredLevel: 0,
    difficulty: 'inicial',
    navigateView: 'musica',
  },
  {
    id: 'calendario',
    title: 'Datas Marcadas',
    description: 'Calendário do casal com aniversários e planos.',
    requiredLevel: 0,
    difficulty: 'inicial',
    navigateView: 'calendario',
  },
  {
    id: 'metas',
    title: 'Planos & Cofrinho',
    description: 'Lista de rolês reais, cofrinho de diamantes e comprovante de foto.',
    requiredLevel: 0,
    difficulty: 'inicial',
    navigateView: 'metas',
  },
  {
    id: 'jogos',
    title: 'Hora de Jogar',
    description: 'Quiz do casal, jogo da memória e desafios pra farmar XP.',
    requiredLevel: 0,
    difficulty: 'inicial',
    navigateView: 'jogos',
  },
  {
    id: 'goals_roleta',
    title: 'Roleta SP (Parelheiros & Zona Sul)',
    description: 'Sorteie rolê barato: McLanche, açaí, Shopping, cinema ou sofá.',
    requiredLevel: 0,
    difficulty: 'inicial',
    navigateView: 'metas',
  },
  {
    id: 'aquario',
    title: 'Aquário Mágico',
    description: 'Cuide dos peixinhos e desbloqueie itens no nosso aquário.',
    requiredLevel: 5,
    difficulty: 'dificil',
    navigateView: 'aquario',
  },
  {
    id: 'goals_passaporte',
    title: 'Passaporte do Casal SP',
    description: 'Carimbe os 10 lugares nossos com data, nota e foto real.',
    requiredLevel: 0,
    difficulty: 'inicial',
    navigateView: 'metas',
  },
  {
    id: 'loja',
    title: 'Vales do Casal',
    description: 'Troque diamantes por vales reais de beijo, abraço e encontros.',
    requiredLevel: 0,
    difficulty: 'inicial',
    navigateView: 'loja',
  },
  {
    id: 'cartas',
    title: 'Cartas Especiais',
    description: 'A parte mais especial do nosso mundo: declarações guardadas só pra você.',
    requiredLevel: 0,
    difficulty: 'inicial',
    navigateView: 'cartas',
  },
];

export const LEVEL_UNLOCKS_MAP: Partial<Record<LevelGateId, LevelUnlockDef>> =
  LEVEL_UNLOCKS.reduce((acc, item) => {
    acc[item.id] = item;
    return acc;
  }, {} as Partial<Record<LevelGateId, LevelUnlockDef>>);

export function getRequiredLevel(id: LevelGateId): number {
  return LEVEL_UNLOCKS_MAP[id]?.requiredLevel ?? 0;
}

export function getLevelUnlockDef(id: LevelGateId): LevelUnlockDef | undefined {
  return LEVEL_UNLOCKS_MAP[id];
}

export function isFeatureUnlocked(id: LevelGateId, currentLevel: number, isSpectator = false): boolean {
  if (isSpectator) return true;
  return currentLevel >= getRequiredLevel(id);
}

export function getNewlyUnlockedFeatures(prevLevel: number, nextLevel: number): LevelUnlockDef[] {
  if (nextLevel <= prevLevel) return [];
  return LEVEL_UNLOCKS.filter(
    (item) => item.requiredLevel > prevLevel && item.requiredLevel <= nextLevel
  );
}

export function getAchievementXpReward(rewardCoins: number): number {
  const base = Math.max(0, Math.round(rewardCoins || 0));
  return Math.max(30, Math.min(180, base * 12));
}

export function getMissionXpReward(rewardCoins: number): number {
  const base = Math.max(0, Math.round(rewardCoins || 0));
  return Math.max(45, Math.min(200, base * 12));
}

export const PASSPORT_STAMP_XP = 55;
export const COMPLETED_GOAL_XP = 40;
