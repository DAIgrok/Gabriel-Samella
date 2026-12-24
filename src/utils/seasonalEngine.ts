import { CalendarEvent, SeasonalEventId, SeasonalState } from '../types';

export type SeasonalMascotKind = 'santa3d' | 'heart3d' | 'newyear3d' | 'none';
export type SeasonalParticleMode =
  | 'snow'
  | 'fireworks'
  | 'ember-mist'
  | 'petals'
  | 'confetti'
  | 'fireflies'
  | 'leaves'
  | 'sunbeams';

export interface SeasonalThemeMeta {
  id: SeasonalEventId;
  label: string;
  badge: string;
  subtitle: string;
  accentHex: string;
  glowRgba: string;
  borderClass: string;
  particleMode: SeasonalParticleMode;
  mascotKind: SeasonalMascotKind;
  mascotName: string;
  memoryNote: string;
  dialogues: string[];
}

export const SEASONAL_THEMES: Record<SeasonalEventId, SeasonalThemeMeta> = {
  normal: {
    id: 'normal',
    label: 'Céu de Veludo',
    badge: 'Atmosfera Padrão',
    subtitle: 'Noite romântica com vagalumes violeta e rosa-magenta.',
    accentHex: '#f472b6',
    glowRgba: 'rgba(244, 114, 182, 0.35)',
    borderClass: 'border-purple-500/25',
    particleMode: 'fireflies',
    mascotKind: 'none',
    mascotName: 'Guardião Estelar',
    memoryNote: 'Clima clássico estrelado do universo de Gabriel & Samella.',
    dialogues: [
      'Cada segundo aqui guarda uma lembrança especial de Gabriel e Samella.',
      'Sob este céu violeta, o carinho de vocês continua brilhando forte.',
      'Abra uma carta antiga ou ouça a trilha principal quando bater saudade.',
    ],
  },
  natal: {
    id: 'natal',
    label: 'Natal Encantado',
    badge: 'Evento Especial · Dezembro',
    subtitle: 'Neve suave e Papai Noel 3D exclusivo caminhando pelo Nosso Mundo.',
    accentHex: '#fbbf24',
    glowRgba: 'rgba(251, 191, 36, 0.42)',
    borderClass: 'border-amber-400/40',
    particleMode: 'snow',
    mascotKind: 'santa3d',
    mascotName: 'Papai Noel 3D',
    memoryNote: 'Temporada natalina com neve contínua e um Papai Noel 3D interativo.',
    dialogues: [
      'Ho ho ho! Trouxe desejos de paz, abraços quentinhos e um Natal lindo para vocês dois.',
      'Mesmo na noite mais fria de dezembro, o amor de Gabriel e Samella aquece tudo aqui.',
      'Toque em mim quando quiser uma dança festiva — já separei o presente da temporada!',
      'Que este dezembro renda novas fotos, risadas e planos para o próximo ano inteiro.',
      'Faltam poucos instantes para o Natal perfeito: basta estarem juntos!',
    ],
  },
  ano_novo: {
    id: 'ano_novo',
    label: 'Virada Luminosa',
    badge: 'Evento Especial · Ano Novo',
    subtitle: 'Fogos dourados automáticos na chegada ao app para celebrar mais um ano juntos.',
    accentHex: '#e8c589',
    glowRgba: 'rgba(232, 197, 137, 0.45)',
    borderClass: 'border-amber-300/45',
    particleMode: 'fireworks',
    mascotKind: 'none',
    mascotName: 'Virada',
    memoryNote: 'Temporada de Ano Novo com fogos dourados automáticos na primeira visita do dia.',
    dialogues: [
      'Feliz Ano Novo! Que o próximo capítulo seja ainda mais leve, doce e cheio de conquistas.',
      'Cada faísca dourada hoje celebra tudo o que vocês construíram lado a lado.',
      'Um novo ano inteiro pela frente para realizar metas, viagens e sonhos do casal!',
      'Brindem juntos: os melhores dias da história de vocês ainda estão chegando.',
    ],
  },
  namorados: {
    id: 'namorados',
    label: 'Dia dos Namorados',
    badge: 'Romance em Alta',
    subtitle: 'Pétalas de rosa flutuantes e Coração 3D expressivo celebrando o casal.',
    accentHex: '#fb7185',
    glowRgba: 'rgba(251, 113, 133, 0.45)',
    borderClass: 'border-rose-400/45',
    particleMode: 'petals',
    mascotKind: 'heart3d',
    mascotName: 'Coração dos Namorados 3D',
    memoryNote: 'Pétalas românticas caindo em profundidade e Coração 3D interativo.',
    dialogues: [
      'Hoje o universo inteiro pulsa mais forte por Gabriel e Samella!',
      'Pequenos gestos diários transformam qualquer data comum em Dia dos Namorados.',
      'Que nunca falte motivo para sorrir ao abrir este cantinho secreto.',
      'Toque no coração 3D para celebrar mais um capítulo dessa história linda.',
    ],
  },
  halloween: {
    id: 'halloween',
    label: 'Noite de Halloween',
    badge: 'Evento Especial · Outubro',
    subtitle: 'Abóboras iluminadas, névoa violeta e brasas mágicas pelo universo.',
    accentHex: '#f97316',
    glowRgba: 'rgba(249, 115, 22, 0.4)',
    borderClass: 'border-orange-500/40',
    particleMode: 'ember-mist',
    mascotKind: 'none',
    mascotName: 'Guardião de Outubro',
    memoryNote: 'Temporada mística com abóboras iluminadas interativas espalhadas pelo app.',
    dialogues: [
      'Doces ou abraços? Por aqui o único feitiço permitido é o carinho entre vocês!',
      'A névoa violeta chegou para deixar a noite mais misteriosa e aconchegante.',
      'Encontre a abóbora cintilante no canto da tela para guardar o mimo de outubro.',
    ],
  },
  aniversario: {
    id: 'aniversario',
    label: 'Dia Especial',
    badge: 'Celebração Especial',
    subtitle: 'Fogos na tela uma única vez nesta data especial para comemorar com carinho.',
    accentHex: '#eab308',
    glowRgba: 'rgba(234, 179, 8, 0.45)',
    borderClass: 'border-amber-300/45',
    particleMode: 'confetti',
    mascotKind: 'none',
    mascotName: 'Celebração',
    memoryNote: 'Dispara fogos uma única vez no aniversário dela (24/12), aniversário de namoro (12/06) e datas especiais.',
    dialogues: [
      'Feliz dia especial! Cada instante juntos multiplica os motivos para comemorar.',
      'Hoje merece sorriso solto, música boa e uma lembrança nova guardada nas fotos.',
      'Olhe para o contador na tela inicial: cada hora vivida juntos vale ouro!',
    ],
  },
  primavera: {
    id: 'primavera',
    label: 'Jardim de Primavera',
    badge: 'Estação · Primavera',
    subtitle: 'Pétalas suaves e brilho floral renovando a atmosfera do Nosso Mundo.',
    accentHex: '#f472b6',
    glowRgba: 'rgba(244, 114, 182, 0.38)',
    borderClass: 'border-pink-400/35',
    particleMode: 'petals',
    mascotKind: 'none',
    mascotName: 'Brisa da Primavera',
    memoryNote: 'Estação das flores trazendo pétalas rosadas e leveza para o casal.',
    dialogues: [
      'A primavera chegou trazendo flores e dias mais coloridos para vocês dois.',
      'Tudo o que é cuidado com amor floresce no tempo certo.',
    ],
  },
  verao: {
    id: 'verao',
    label: 'Noite Dourada de Verão',
    badge: 'Estação · Verão',
    subtitle: 'Partículas solares champanhe e brisa quente de fim de tarde.',
    accentHex: '#f59e0b',
    glowRgba: 'rgba(245, 158, 11, 0.36)',
    borderClass: 'border-amber-400/30',
    particleMode: 'sunbeams',
    mascotKind: 'none',
    mascotName: 'Brilho de Verão',
    memoryNote: 'Estação solar com poeira dourada e atmosfera luminosa.',
    dialogues: [
      'Verão pede música boa, passeio juntos e lembranças cheias de luz.',
      'O brilho dourado de hoje combina perfeitamente com o sorriso de vocês.',
    ],
  },
  outono: {
    id: 'outono',
    label: 'Brisa de Outono',
    badge: 'Estação · Outono',
    subtitle: 'Folhas âmbar e luz suave de entardecer acolhendo o aplicativo.',
    accentHex: '#fb923c',
    glowRgba: 'rgba(251, 146, 60, 0.34)',
    borderClass: 'border-orange-400/30',
    particleMode: 'leaves',
    mascotKind: 'none',
    mascotName: 'Folhas de Outono',
    memoryNote: 'Estação aconchegante com folhas douradas flutuando pelo céu.',
    dialogues: [
      'O outono deixa tudo mais calmo e perfeito para conversas sem pressa.',
      'Cada folha no vento lembra que todas as estações ficam melhores a dois.',
    ],
  },
  inverno: {
    id: 'inverno',
    label: 'Inverno Sob as Estrelas',
    badge: 'Estação · Inverno',
    subtitle: 'Cristais suaves de geada e noites serenas para ficarem bem pertinho.',
    accentHex: '#93c5fd',
    glowRgba: 'rgba(147, 197, 253, 0.35)',
    borderClass: 'border-sky-400/30',
    particleMode: 'snow',
    mascotKind: 'none',
    mascotName: 'Geada Estelar',
    memoryNote: 'Estação fria com flocos serenos e brilho azul-safira.',
    dialogues: [
      'Noite fria lá fora é só desculpa para um abraço mais apertado aqui dentro.',
      'O inverno brilha em tons de safira e violeta esperando o próximo encontro.',
    ],
  },
};

export function detectAutoSeasonalEvent(
  now: Date,
  anniversaryIso: string,
  calendarEvents: CalendarEvent[]
): SeasonalEventId {
  const month = now.getMonth() + 1; // 1..12
  const day = now.getDate(); // 1..31
  const mmdd = `${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
  const yyyymmdd = `${now.getFullYear()}-${mmdd}`;

  // 1. Exact anniversary match or annual calendar birthday/anniversary match
  if (anniversaryIso) {
    const annivDate = new Date(anniversaryIso);
    if (!Number.isNaN(annivDate.getTime())) {
      const aMonth = annivDate.getMonth() + 1;
      const aDay = annivDate.getDate();
      if (aMonth === month && aDay === day) {
        return 'aniversario';
      }
    }
  }

  const hasBirthdayToday = calendarEvents.some((ev) => {
    if (ev.category !== 'aniversario' && ev.category !== 'especial') return false;
    if (ev.date === yyyymmdd) return true;
    return Boolean(ev.isAnnualRecurring && ev.date.slice(5) === mmdd);
  });
  if (hasBirthdayToday || (month === 12 && day === 24)) {
    return 'aniversario';
  }

  // 2. Natal (01/12 to 26/12)
  if (month === 12 && day >= 1 && day <= 26) {
    return 'natal';
  }

  // 3. Ano Novo (27/12 to 05/01)
  if ((month === 12 && day >= 27) || (month === 1 && day <= 5)) {
    return 'ano_novo';
  }

  // 4. Halloween (24/10 to 02/11)
  if ((month === 10 && day >= 24) || (month === 11 && day <= 2)) {
    return 'halloween';
  }

  // 5. Dia dos Namorados (10/06 to 14/06 & 14/02)
  if ((month === 6 && day >= 10 && day <= 14) || (month === 2 && day === 14)) {
    return 'namorados';
  }

  // 6. Real Southern Hemisphere Astronomical Seasons (Brazil)
  // Primavera: Sep 22 .. Nov 30
  if ((month === 9 && day >= 22) || month === 10 || month === 11) {
    return 'primavera';
  }
  // Inverno: Jun 21 .. Sep 21
  if ((month === 6 && day >= 21) || month === 7 || month === 8 || (month === 9 && day <= 21)) {
    return 'inverno';
  }
  // Outono: Mar 21 .. Jun 20
  if ((month === 3 && day >= 21) || month === 4 || month === 5 || (month === 6 && day <= 20)) {
    return 'outono';
  }
  // Verão: Jan 06 .. Mar 20
  if (month === 1 || month === 2 || (month === 3 && day <= 20)) {
    return 'verao';
  }

  return 'normal';
}

export function resolveActiveSeasonalEvent(
  _seasonalState: SeasonalState | undefined,
  anniversaryIso: string,
  calendarEvents: CalendarEvent[],
  now: Date = new Date()
): { activeEvent: SeasonalEventId; isPreview: boolean; meta: SeasonalThemeMeta } {
  const autoEvent = detectAutoSeasonalEvent(now, anniversaryIso, calendarEvents);

  return {
    activeEvent: autoEvent,
    isPreview: false,
    meta: SEASONAL_THEMES[autoEvent] || SEASONAL_THEMES.normal,
  };
}

/**
 * Picks a non-repeating seasonal dialogue line until the full pool has been cycled.
 */
export function pickNextSeasonalDialogue(
  eventId: SeasonalEventId,
  seenLines: string[]
): { line: string; nextSeen: string[] } {
  const meta = SEASONAL_THEMES[eventId] || SEASONAL_THEMES.normal;
  const pool = meta.dialogues.length > 0 ? meta.dialogues : SEASONAL_THEMES.normal.dialogues;

  const unseen = pool.filter((item) => !seenLines.includes(item));
  const candidates = unseen.length > 0 ? unseen : pool;
  const chosen = candidates[Math.floor(Math.random() * candidates.length)] || pool[0];

  const nextSeen =
    unseen.length > 0
      ? [...seenLines, chosen]
      : [chosen];

  return { line: chosen, nextSeen };
}
