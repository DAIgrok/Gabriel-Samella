export type DateBudgetFilter = 'todos' | 'gratis' | 'barato' | 'shopping';

export interface LocalDateIdea {
  id: string;
  title: string;
  shortLabel: string;
  description: string;
  placeHint: string;
  budgetTag: 'gratis' | 'barato' | 'shopping';
  budgetText: string;
  category: string;
  icon: string;
  color: string;
}

export interface PassportPlaceDef {
  id: string;
  name: string;
  neighborhood: string;
  category: string;
  icon: string;
  stampCode: string;
}

export type MoodId =
  | 'feliz'
  | 'saudade'
  | 'cansado'
  | 'carinho'
  | 'animado'
  | 'de_boa';

export interface MoodOption {
  id: MoodId;
  label: string;
  shortNote: string;
  accentHex: string;
  glowClass: string;
}

export const MOOD_OPTIONS: MoodOption[] = [
  {
    id: 'feliz',
    label: 'Feliz',
    shortNote: 'Dia leve e sorriso fácil',
    accentHex: '#f472b6',
    glowClass: 'border-pink-400/55 bg-pink-500/20 text-pink-100',
  },
  {
    id: 'saudade',
    label: 'Com saudade',
    shortNote: 'Querendo colar ai logo',
    accentHex: '#e11d74',
    glowClass: 'border-rose-400/55 bg-rose-500/20 text-rose-100',
  },
  {
    id: 'carinho',
    label: 'Querendo carinho',
    shortNote: 'Vale um abraço bem apertado',
    accentHex: '#c084fc',
    glowClass: 'border-purple-400/55 bg-purple-500/22 text-purple-100',
  },
  {
    id: 'animado',
    label: 'Animado',
    shortNote: 'Topando qualquer rolê',
    accentHex: '#e8c589',
    glowClass: 'border-amber-300/55 bg-amber-400/18 text-amber-100',
  },
  {
    id: 'cansado',
    label: 'Cansado',
    shortNote: 'Só queria ficar de boa contigo',
    accentHex: '#818cf8',
    glowClass: 'border-indigo-400/50 bg-indigo-500/18 text-indigo-100',
  },
  {
    id: 'de_boa',
    label: 'De boa',
    shortNote: 'Tranquilo por aqui',
    accentHex: '#38bdf8',
    glowClass: 'border-sky-400/45 bg-sky-500/16 text-sky-100',
  },
];

export const LOCAL_DATE_IDEAS: LocalDateIdea[] = [
  {
    id: 'date-mc',
    title: 'Ir no McDonald’s dividir batata e sorvete',
    shortLabel: 'McLanche',
    description: 'Pega um combo, divide a batata bem quentinha e fecha com casquinha ou McFlurry sem pressa.',
    placeHint: 'Shopping ou av. mais próxima',
    budgetTag: 'barato',
    budgetText: 'Lanche em conta',
    category: 'Lanche',
    icon: 'utensils',
    color: '#e11d74',
  },
  {
    id: 'date-acai',
    title: 'Tomar um açaí caprichado no bairro',
    shortLabel: 'Açaí',
    description: 'Escolher os adicionais juntos e sentar pra conversar rindo até acabar o copo.',
    placeHint: 'Parelheiros / Jd. São Norberto',
    budgetTag: 'barato',
    budgetText: 'Rolê barato',
    category: 'Lanche',
    icon: 'coffee',
    color: '#7c3aed',
  },
  {
    id: 'date-interlagos',
    title: 'Dar um rolê no Shopping Interlagos',
    shortLabel: 'Interlagos',
    description: 'Andar de mãos dadas pelas lojas, ver as vitrines, tirar foto no espelho e comer algo bom.',
    placeHint: 'Shopping Interlagos',
    budgetTag: 'shopping',
    budgetText: 'Econômico / Shopping',
    category: 'Shopping',
    icon: 'gift',
    color: '#a855f7',
  },
  {
    id: 'date-cinema',
    title: 'Sessão de cinema juntos (Cinemark)',
    shortLabel: 'Cinema',
    description: 'Pegar um dia de promoção, pipoca pra dividir e escolher o filme juntos na fila.',
    placeHint: 'Interlagos ou SP Market',
    budgetTag: 'shopping',
    budgetText: 'Cinema + pipoca',
    category: 'Shopping',
    icon: 'star',
    color: '#ec4899',
  },
  {
    id: 'date-mercado',
    title: 'Ir no mercado escolher besteiras pro filme',
    shortLabel: 'Mercado',
    description: 'Cada um escolhe um salgadinho, um doce e um refri pro cinema em casa depois.',
    placeHint: 'Mercado do bairro',
    budgetTag: 'barato',
    budgetText: 'Lanchinho em casa',
    category: 'Rotina',
    icon: 'heart',
    color: '#db2777',
  },
  {
    id: 'date-loja-roupa',
    title: 'Ver lojas de roupa e montar look um pro outro',
    shortLabel: 'Lojas',
    description: 'Entrar nas lojas só pra se divertir, experimentar peça engraçada ou escolher uma roupa combinando.',
    placeHint: 'Shopping ou centrinho',
    budgetTag: 'gratis',
    budgetText: 'Só passear / grátis',
    category: 'Shopping',
    icon: 'sparkles',
    color: '#9333ea',
  },
  {
    id: 'date-parque-linear',
    title: 'Caminhada de tarde no Parque Linear Parelheiros',
    shortLabel: 'Parque',
    description: 'Pegar o ar fresco, andar tranquilo sem olhar pro celular e tirar fotos da luz do fim de tarde.',
    placeHint: 'Parque Linear Parelheiros',
    budgetTag: 'gratis',
    budgetText: 'Totalmente grátis',
    category: 'Bairro',
    icon: 'sun',
    color: '#c084fc',
  },
  {
    id: 'date-sofa',
    title: 'Filme + pipoca agarradinhos no sofá',
    shortLabel: 'Sofá',
    description: 'Fechar a cortina, escolher filme bom ou série nossa e ficar de boa juntos sem gastar quase nada.',
    placeHint: 'Em casa (nosso cantinho)',
    budgetTag: 'gratis',
    budgetText: 'Em casa · grátis',
    category: 'Em casa',
    icon: 'moon',
    color: '#6d28d9',
  },
  {
    id: 'date-pastel',
    title: 'Comer pastel e caldo de cana na feira',
    shortLabel: 'Pastel',
    description: 'Aquele clássico paulista de manhã: pastel bem recheado, caldo de cana gelado e risada garantida.',
    placeHint: 'Feira do bairro',
    budgetTag: 'barato',
    budgetText: 'Super em conta',
    category: 'Lanche',
    icon: 'utensils',
    color: '#e8c589',
  },
  {
    id: 'date-sp-market',
    title: 'Passeio tranquilo no Shopping SP Market',
    shortLabel: 'SP Market',
    description: 'Andar pela praça, dar uma olhada nas lojas diferentes e fechar com um sorvete ou lanche.',
    placeHint: 'Shopping SP Market',
    budgetTag: 'shopping',
    budgetText: 'Passeio / Shopping',
    category: 'Shopping',
    icon: 'compass',
    color: '#f472b6',
  },
  {
    id: 'date-miojo-gourmet',
    title: 'Cozinhar alguma coisa simples juntos em casa',
    shortLabel: 'Cozinhar',
    description: 'Macarrão, misto quente caprichado ou brigadeiro de panela enquanto toca a nossa música.',
    placeHint: 'Em casa',
    budgetTag: 'gratis',
    budgetText: 'Praticamente grátis',
    category: 'Em casa',
    icon: 'coffee',
    color: '#be185d',
  },
  {
    id: 'date-sorvete',
    title: 'Pegar uma casquinha e andar de mãos dadas',
    shortLabel: 'Sorvete',
    description: 'Rolê simples perto de casa só pra ver o outro, conversar das coisas da semana e tomar um geladinho.',
    placeHint: 'Sorveteria perto de casa',
    budgetTag: 'barato',
    budgetText: 'Bem baratinho',
    category: 'Bairro',
    icon: 'heart',
    color: '#a21caf',
  },
  {
    id: 'date-padaria',
    title: 'Café da manhã ou lanche da tarde na padaria',
    shortLabel: 'Padaria',
    description: 'Pão na chapa, café com leite ou achocolatado e aquele papo gostoso sem pressa nenhuma.',
    placeHint: 'Padaria do bairro',
    budgetTag: 'barato',
    budgetText: 'Simples e gostoso',
    category: 'Lanche',
    icon: 'coffee',
    color: '#9f1239',
  },
  {
    id: 'date-esfiha',
    title: 'Dividir esfiha ou pizza no fim de semana',
    shortLabel: 'Esfiha',
    description: 'Pedir ou buscar perto de casa, sentar junto e assistir alguma coisa engraçada.',
    placeHint: 'Perto de casa',
    budgetTag: 'barato',
    budgetText: 'Bom custo-benefício',
    category: 'Lanche',
    icon: 'utensils',
    color: '#7e22ce',
  },
  {
    id: 'date-jogos',
    title: 'Tarde de videogame ou joguinho no celular',
    shortLabel: 'Jogos',
    description: 'Fazer duplinha, apostar quem perde paga o próximo açaí e rir bastante.',
    placeHint: 'Em casa',
    budgetTag: 'gratis',
    budgetText: 'Totalmente grátis',
    category: 'Em casa',
    icon: 'music',
    color: '#5b21b6',
  },
  {
    id: 'date-pista',
    title: 'Caminhada no Parque Interlagos fim de tarde',
    shortLabel: 'Pista',
    description: 'Esticar as pernas perto do autódromo, ouvir música dividida no fone e aproveitar o clima fresco.',
    placeHint: 'Parque Interlagos',
    budgetTag: 'gratis',
    budgetText: 'Totalmente grátis',
    category: 'Bairro',
    icon: 'camera',
    color: '#c026d3',
  },
];

export const PASSPORT_PLACES: PassportPlaceDef[] = [
  {
    id: 'place-mc',
    name: 'McDonald’s juntos',
    neighborhood: 'Lanche clássico',
    category: 'Lanche',
    icon: 'utensils',
    stampCode: 'MC-SP',
  },
  {
    id: 'place-interlagos',
    name: 'Shopping Interlagos',
    neighborhood: 'Zona Sul SP',
    category: 'Shopping',
    icon: 'gift',
    stampCode: 'INT-01',
  },
  {
    id: 'place-cinema',
    name: 'Cinema (Cinemark)',
    neighborhood: 'Interlagos / SP Market',
    category: 'Filme',
    icon: 'star',
    stampCode: 'CINE-2',
  },
  {
    id: 'place-spmarket',
    name: 'Shopping SP Market',
    neighborhood: 'Zona Sul SP',
    category: 'Shopping',
    icon: 'compass',
    stampCode: 'SPM-03',
  },
  {
    id: 'place-roupas',
    name: 'Loja de roupas',
    neighborhood: 'Ver looks juntos',
    category: 'Passeio',
    icon: 'sparkles',
    stampCode: 'LOOK-4',
  },
  {
    id: 'place-mercado',
    name: 'Mercado juntos',
    neighborhood: 'Escolher besteiras',
    category: 'Rotina',
    icon: 'heart',
    stampCode: 'MRC-05',
  },
  {
    id: 'place-acai',
    name: 'Açaí do bairro',
    neighborhood: 'Parelheiros',
    category: 'Doce',
    icon: 'coffee',
    stampCode: 'ACA-06',
  },
  {
    id: 'place-parque-linear',
    name: 'Parque Linear Parelheiros',
    neighborhood: 'Parelheiros',
    category: 'Ar livre',
    icon: 'sun',
    stampCode: 'PRL-07',
  },
  {
    id: 'place-sorvete',
    name: 'Sorveteria perto de casa',
    neighborhood: 'Jd. São Norberto',
    category: 'Doce',
    icon: 'camera',
    stampCode: 'SRT-08',
  },
  {
    id: 'place-sofa',
    name: 'Nosso sofá (filme + pipoca)',
    neighborhood: 'Em casa',
    category: 'Em casa',
    icon: 'moon',
    stampCode: 'CASA-9',
  },
];

export const SAUDADE_ACTIONS = [
  {
    id: 'saudade',
    label: 'Saudade',
    toastText: (from: string) => `${from} tá morrendo de saudade agora.`,
  },
  {
    id: 'abraco',
    label: 'Abraço',
    toastText: (from: string) => `${from} te mandou um abraço bem apertado.`,
  },
  {
    id: 'beijo',
    label: 'Beijo',
    toastText: (from: string) => `${from} deixou um beijo aqui pra você.`,
  },
  {
    id: 'cola',
    label: 'Cola aqui',
    toastText: (from: string) => `${from} tá te chamando pra ficar junto.`,
  },
] as const;

export type SaudadeActionId = (typeof SAUDADE_ACTIONS)[number]['id'];
