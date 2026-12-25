export interface AppUpdateEntry {
  id: string;
  versionLabel: string;
  title: string;
  subtitle: string;
  items: { title: string; detail: string }[];
}

/**
 * Atualize o campo `id` sempre que publicar uma novidade nova.
 * A Samella vê o aviso UMA ÚNICA VEZ por `id`, sem timer automático.
 */
export const CURRENT_APP_UPDATE: AppUpdateEntry = {
  id: '2026-12-25-v5',
  versionLabel: 'Atualização de hoje',
  title: 'Novidades no Nosso Mundo ♡',
  subtitle: 'Tudo o que você já tinha (diamantes, nível, fotos, músicas e conquistas) continua salvo.',
  items: [
    {
      title: 'Nova aba Pérolas',
      detail:
        'Guarde fotos, vídeos curtos, piadas e frases engraçadas de vocês dois com busca e favoritas.',
    },
    {
      title: 'Desafio de Foto do Dia (com IA)',
      detail:
        'Todo dia uma missão rápida de 5 minutos usando só a câmera ao vivo. A IA confere a foto na hora e libera diamantes e XP.',
    },
    {
      title: 'Pergunta do Dia e aba Perguntas',
      detail:
        'Responda a pergunta que aparece ao entrar e releia as respostas dos dois no histórico.',
    },
    {
      title: 'Início mais limpo e Trilha no Player',
      detail:
        'A tela inicial agora foca em Humor, Saudade e Trilha da Semana. Para escolher a música por link do YouTube, use a aba Música.',
    },
  ],
};

export const SEEN_UPDATES_STORAGE_KEY = 'nm_seen_update_ids_v1';

export function hasSeenUpdateLocally(updateId: string): boolean {
  if (typeof window === 'undefined') return false;
  try {
    const raw = window.localStorage.getItem(SEEN_UPDATES_STORAGE_KEY);
    if (!raw) return false;
    const parsed = JSON.parse(raw) as unknown;
    return Array.isArray(parsed) && parsed.includes(updateId);
  } catch {
    return false;
  }
}

export function markUpdateSeenLocally(updateId: string): void {
  if (typeof window === 'undefined') return;
  try {
    const raw = window.localStorage.getItem(SEEN_UPDATES_STORAGE_KEY);
    const prev = raw ? (JSON.parse(raw) as unknown) : [];
    const list = Array.isArray(prev) ? prev.filter((v): v is string => typeof v === 'string') : [];
    if (!list.includes(updateId)) {
      window.localStorage.setItem(SEEN_UPDATES_STORAGE_KEY, JSON.stringify([...list, updateId].slice(-30)));
    }
  } catch {
    // ignore storage errors
  }
}
