export interface SpecialDateOccasion {
  /** Unique key per occasion and celebrating year so it only opens once. */
  seenKey: string;
  id:
    | 'bday_samella'
    | 'anniversary_couple'
    | 'christmas'
    | 'newyear'
    | 'bday_gabriel'
    | 'valentines_intl';
  dateLabel: string;
  envelopeTag: string;
  envelopePrompt: string;
  headline: string;
  salutation: string;
  paragraphs: string[];
  signature: string;
  hasFireworks: boolean;
  accentFrom: string;
  accentTo: string;
}

export const SPECIAL_LETTER_STORAGE_PREFIX = 'nm_special_letter_seen_';
export const SPECIAL_FIREWORKS_STORAGE_PREFIX = 'nm_fireworks_seen_';

function parseMonthDay(iso?: string): { month: number; day: number; year?: number } | null {
  if (!iso) return null;
  const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(iso.trim());
  if (match) {
    return {
      year: Number(match[1]),
      month: Number(match[2]),
      day: Number(match[3]),
    };
  }
  const parsed = new Date(iso);
  if (Number.isNaN(parsed.getTime())) return null;
  return {
    year: parsed.getFullYear(),
    month: parsed.getMonth() + 1,
    day: parsed.getDate(),
  };
}

const MONTH_NAMES_PT = [
  'janeiro',
  'fevereiro',
  'março',
  'abril',
  'maio',
  'junho',
  'julho',
  'agosto',
  'setembro',
  'outubro',
  'novembro',
  'dezembro',
];

/**
 * Resolves at most ONE separated special occasion for the current local date.
 * Each date has its own strict boundary and its own once-per-year seenKey so
 * messages never overlap or reappear unnecessarily.
 */
export function resolveTodaySpecialOccasion(options: {
  now?: Date;
  partnerName?: string;
  myName?: string;
  anniversaryIso?: string;
}): SpecialDateOccasion | null {
  const now = options.now ?? new Date();
  const year = now.getFullYear();
  const month = now.getMonth() + 1; // 1..12
  const day = now.getDate(); // 1..31
  const partner = (options.partnerName || 'Samella').trim();
  const sender = (options.myName || 'Gabriel').trim();

  // 1. Aniversário da Samella — exclusivamente em 24/12
  if (month === 12 && day === 24) {
    return {
      seenKey: `bday-samella-${year}`,
      id: 'bday_samella',
      dateLabel: '24 de dezembro',
      envelopeTag: 'Uma carta pra hoje',
      envelopePrompt: `Deixei uma carta aqui pra você abrir no seu dia, ${partner}.`,
      headline: 'Feliz aniversário, meu amor',
      salutation: `Oi, ${partner},`,
      paragraphs: [
        'Hoje o dia inteiro é seu. Fiz esse cantinho pensando em você e quis deixar essa carta pronta pra quando chegasse o dia 24.',
        'Valeu por cada risada, cada conversa e por deixar meus dias bem mais leves do seu lado. Você é de longe a melhor parte da minha vida.',
        'Que esse novo ano seu venha com muita saúde, paz, planos dando certo e motivo pra sorrir. Eu vou continuar aqui torcendo por você e comemorando tudo junto.',
      ],
      signature: `Te amo demais, ${sender} ♡`,
      hasFireworks: true,
      accentFrom: '#e11d74',
      accentTo: '#c084fc',
    };
  }

  // 2. Natal — exclusivamente em 25/12 (separado do aniversário dela em 24/12)
  if (month === 12 && day === 25) {
    return {
      seenKey: `christmas-${year}`,
      id: 'christmas',
      dateLabel: '25 de dezembro',
      envelopeTag: 'Carta de Natal',
      envelopePrompt: 'Um recadinho pra guardar esse Natal.',
      headline: 'Feliz Natal, amor',
      salutation: `Oi, ${partner},`,
      paragraphs: [
        'Depois de comemorar o seu dia ontem, hoje só queria desejar um Natal bem tranquilo e gostoso pra nós dois.',
        'Valeu por estar comigo esse ano inteiro. Que nunca falte saúde, paz e momento bom perto de quem a gente gosta.',
      ],
      signature: `Te amo muito, ${sender} ♡`,
      hasFireworks: false,
      accentFrom: '#d97706',
      accentTo: '#e11d74',
    };
  }

  // 3. Virada / Ano Novo — uma única vez entre 31/12 e 01/01 (mesma chave do ano que chega)
  if ((month === 12 && day === 31) || (month === 1 && day === 1)) {
    const celebratingYear = month === 12 ? year + 1 : year;
    return {
      seenKey: `newyear-${celebratingYear}`,
      id: 'newyear',
      dateLabel: month === 12 ? '31 de dezembro' : `1 de janeiro de ${celebratingYear}`,
      envelopeTag: `Virada para ${celebratingYear}`,
      envelopePrompt: 'Antes de começar o ano novo, abre essa carta.',
      headline: `Feliz ${celebratingYear} pra nós dois`,
      salutation: `${partner},`,
      paragraphs: [
        `Mais um ano acabando e eu só tenho que agradecer por ter passado tudo isso com você.`,
        `Que ${celebratingYear} venha com ainda mais conquista, viagem, risada e calma pra gente continuar firme junto.`,
      ],
      signature: `Te amo demais, ${sender} ♡`,
      hasFireworks: true,
      accentFrom: '#eab308',
      accentTo: '#e11d74',
    };
  }

  // 4. Aniversário de Namoro — data configurada (padrão 12/06)
  const anniv = parseMonthDay(options.anniversaryIso) ?? { month: 6, day: 12, year: 2023 };
  if (month === anniv.month && day === anniv.day) {
    const yearsTogether = anniv.year ? Math.max(1, year - anniv.year) : 1;
    const yearWord = yearsTogether === 1 ? 'ano' : 'anos';
    const monthName = MONTH_NAMES_PT[anniv.month - 1] || 'junho';
    return {
      seenKey: `anniversary-couple-${year}`,
      id: 'anniversary_couple',
      dateLabel: `${anniv.day} de ${monthName}`,
      envelopeTag: 'Nosso dia',
      envelopePrompt: `Uma carta pelos nossos ${yearsTogether} ${yearWord} juntos.`,
      headline: 'Feliz nosso dia, amor',
      salutation: `Oi, ${partner},`,
      paragraphs: [
        `Hoje faz ${yearsTogether} ${yearWord} desde que a gente começou, e eu escolheria você de novo sem nem pensar duas vezes.`,
        'Cada foto, cada risada boba e até os dias normais do seu lado viram coisa boa que eu não troco por nada.',
        'Valeu por tá comigo até aqui. Que venham muitos outros anos de parceria e paciência.',
      ],
      signature: `Com amor, ${sender} ♡`,
      hasFireworks: true,
      accentFrom: '#e11d74',
      accentTo: '#9333ea',
    };
  }

  // 5. Aniversário do Gabriel — exclusivamente em 09/04
  if (month === 4 && day === 9) {
    return {
      seenKey: `bday-gabriel-${year}`,
      id: 'bday_gabriel',
      dateLabel: '9 de abril',
      envelopeTag: 'Hoje é meu dia',
      envelopePrompt: 'Deixei um recadinho rápido pra você ler hoje.',
      headline: 'Valeu por comemorar comigo',
      salutation: `Oi, ${partner},`,
      paragraphs: [
        'Hoje é meu aniversário, mas quem sai ganhando todo dia sou eu por ter você comigo.',
        'Valeu por fazer mais um ano meu ficar tão bom de viver. Bora aproveitar hoje!',
      ],
      signature: `Te amo, ${sender} ♡`,
      hasFireworks: false,
      accentFrom: '#9333ea',
      accentTo: '#f472b6',
    };
  }

  // 6. Dia de São Valentim — exclusivamente em 14/02
  if (month === 2 && day === 14) {
    return {
      seenKey: `valentines-intl-${year}`,
      id: 'valentines_intl',
      dateLabel: '14 de fevereiro',
      envelopeTag: 'Um bilhete para hoje',
      envelopePrompt: 'Só um motivo a mais para te lembrar que eu te amo.',
      headline: 'Mais um dia pensando em você',
      salutation: `${partner},`,
      paragraphs: [
        'Mesmo sem precisar de data para isso, passei aqui só para deixar registrado que eu amo dividir a vida com você.',
        'Obrigado por ser minha pessoa favorita em qualquer dia do calendário.',
      ],
      signature: `Com carinho, ${sender} ♡`,
      hasFireworks: false,
      accentFrom: '#fb7185',
      accentTo: '#c084fc',
    };
  }

  return null;
}

export function hasSpecialLetterBeenSeenLocal(seenKey: string): boolean {
  if (typeof window === 'undefined') return false;
  try {
    return window.localStorage.getItem(`${SPECIAL_LETTER_STORAGE_PREFIX}${seenKey}`) === '1';
  } catch {
    return false;
  }
}

export function markSpecialLetterSeenLocal(seenKey: string): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(`${SPECIAL_LETTER_STORAGE_PREFIX}${seenKey}`, '1');
    window.localStorage.setItem(`${SPECIAL_FIREWORKS_STORAGE_PREFIX}${seenKey}`, '1');
  } catch {
    // ignore storage access errors
  }
}
