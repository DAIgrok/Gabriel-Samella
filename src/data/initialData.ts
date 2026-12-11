import {
  Achievement,
  AquariumDecorInfo,
  AquariumSpeciesInfo,
  AquariumState,
  CalendarEvent,
  ChatMessage,
  CoupleConfig,
  CoupleGoal,
  DailyMessage,
  DailyWheelState,
  EasterEgg,
  IntegratedMission,
  KittenState,
  Letter,
  LoveTreeState,
  MemoryPhoto,
  MissionsState,
  PetSpeciesInfo,
  PetType,
  Phrase,
  SeasonalState,
  Song,
  StoreItem,
  TimeCapsuleItem,
} from '../types';
import { ROMANTIC_DAILY_MESSAGES } from './dailyMessages';
import {
  HOUSE_FURNITURE_CATALOG,
  HOUSE_WALL_THEMES,
  HOUSE_FLOOR_THEMES,
  HOUSE_STORE_ITEMS,
  HOUSE_CATEGORY_META,
  INITIAL_DREAM_HOUSE,
} from './houseFurnitureCatalog';

export {
  HOUSE_FURNITURE_CATALOG,
  HOUSE_WALL_THEMES,
  HOUSE_FLOOR_THEMES,
  HOUSE_STORE_ITEMS,
  HOUSE_CATEGORY_META,
  INITIAL_DREAM_HOUSE,
};

// Modelo 3D padrão do gatinho já salvo permanentemente para carregar automático na aba de pets
export const DEFAULT_PET_GLB_URLS: Partial<Record<PetType, string>> = {
  cat: 'https://res.cloudinary.com/r3vmqjwx/raw/upload/v1796813238/nosso-mundo/pets/cat-creations3d.glb',
};

export const DEFAULT_TREE_GLB_URL = '/glbbiel/tree-love.glb';
export const DEFAULT_HOUSE_GLB_URL = '/glbbiel/cozy-home-exterior.glb';
export const DEFAULT_GOLDEN_CARP_GLB_URL = '/glbbiel/golden-carp.glb';

function isDirectModelSource(value?: string): boolean {
  const source = value?.trim();
  if (!source) return false;
  if (source.startsWith('/') || source.startsWith('./')) {
    return /\.(glb|gltf)(?:[?#]|$)/i.test(source);
  }
  if (!source.startsWith('https://') && !source.startsWith('http://')) return false;
  const path = source.split(/[?#]/, 1)[0].toLowerCase();
  return path.endsWith('.glb') || path.endsWith('.gltf') || path.includes('/raw/upload/');
}

export function resolveTreeGlbUrl(config?: CoupleConfig): string | undefined {
  const custom = config?.customGlbModels?.tree?.trim();
  return isDirectModelSource(custom) ? custom : DEFAULT_TREE_GLB_URL;
}

export function resolveHouseGlbUrl(config?: CoupleConfig): string | undefined {
  const custom = config?.customGlbModels?.house?.trim();
  return isDirectModelSource(custom) ? custom : DEFAULT_HOUSE_GLB_URL;
}
export const DEFAULT_FURNITURE_GLB_URLS: Record<string, string> = {};

function isDirectPetGlbSource(value?: string): boolean {
  const source = value?.trim();
  if (!source) return false;
  if (source.startsWith('idb://')) return true;
  const isHttp = source.startsWith('https://') || source.startsWith('http://');
  const path = source.split(/[?#]/, 1)[0].toLowerCase();
  const hasGlbExtension = path.endsWith('.glb') || path.endsWith('.gltf');
  return isHttp && hasGlbExtension;
}

const LEGACY_CAT_GLB_URL = 'https://nigimqjplcczxcbygjba.supabase.co/storage/v1/object/public/Cat/cat__toon_animated.glb';
const LEGACY_LOCAL_CAT_GLB_URL = '/glbbiel/cat_toon_animated_pbr.glb';
const CREATIONS3D_CAT_GLB_URL = 'https://res.cloudinary.com/r3vmqjwx/raw/upload/v1796813238/nosso-mundo/pets/cat-creations3d.glb';

export function resolvePetGlbUrl(petType: PetType, config?: CoupleConfig): string | undefined {
  const custom = config?.customGlbModels?.pets?.[petType]?.trim();
  // Migrate existing saved configurations away from the legacy required Specular/Glossiness extension.
  if (petType === 'cat' && (custom === LEGACY_CAT_GLB_URL || custom === LEGACY_LOCAL_CAT_GLB_URL)) return CREATIONS3D_CAT_GLB_URL;
  if (isDirectPetGlbSource(custom)) return custom;
  const fallback = DEFAULT_PET_GLB_URLS[petType]?.trim();
  return isDirectPetGlbSource(fallback) ? fallback : undefined;
}

export function resolveFurnitureGlbUrl(furnitureId: string, config?: CoupleConfig): string | undefined {
  const custom = config?.customGlbModels?.furniture?.[furnitureId]?.trim();
  if (custom) return custom;
  const def = DEFAULT_FURNITURE_GLB_URLS[furnitureId]?.trim();
  return def || undefined;
}

export const INITIAL_COUPLE_CONFIG: CoupleConfig = {
  partnerName: 'Samella',
  myName: 'Gabriel',
  anniversaryDate: '2023-06-12T00:00:00',
  subtitle: 'Que bom ter você aqui de novo ♡',
  passcode: '120623', // 12/06/2023
  creatorPasscode: '2010', // Modo Espectador oculto do Gabriel
  themeGlowColor: '#a78bfa',
  customGlbModels: {
    pets: { cat: 'https://res.cloudinary.com/r3vmqjwx/raw/upload/v1796813238/nosso-mundo/pets/cat-creations3d.glb' },
    tree: DEFAULT_TREE_GLB_URL,
    house: DEFAULT_HOUSE_GLB_URL,
    furniture: {},
  },
};

// 60+ Authentic Heartfelt Romantic Phrases & Poems
export const INITIAL_PHRASES: Phrase[] = [
  { id: 'p1', text: 'Eu não sabia que os sonhos existiam, até o dia que você chegou.', category: 'romantica' },
  { id: 'p2', text: 'Se eu pudesse escolher de novo, escolheria você em todas as vidas possíveis.', category: 'romantica' },
  { id: 'p3', text: 'O amor é paciente, o amor é bondoso. Não inveja, não se vangloria, não se orgulha.', category: 'biblica', reference: '1 Coríntios 13:4' },
  { id: 'p4', text: 'Bom dia, meu amor! Acordei pensando no quanto seu sorriso ilumina meu mundo.', category: 'bom-dia' },
  { id: 'p5', text: 'Boa noite, minha princesa. Que os seus sonhos sejam tão doces quanto a sua presença.', category: 'boa-noite' },
  { id: 'p6', text: 'O seu abraço é o único lugar do mundo onde tudo faz sentido e o silêncio é paz.', category: 'carinho' },
  { id: 'p7', text: 'Estar com você é como ouvir minha música favorita pela primeira vez todos os dias.', category: 'romantica' },
  { id: 'p8', text: 'Caminhar com você torna qualquer tempestade suave e qualquer caminho mais bonito.', category: 'companheirismo' },
  { id: 'p9', text: 'Acima de tudo, porém, revistam-se do amor, que é o elo perfeito.', category: 'biblica', reference: 'Colossenses 3:14' },
  { id: 'p10', text: 'Você não é apenas o meu amor, é meu porto seguro, meu riso fácil e minha melhor escolha.', category: 'carinho' },
  { id: 'p11', text: 'Amo o jeito como você ri das minhas piadas bobas e como seus olhos brilham quando está feliz.', category: 'carinho' },
  { id: 'p12', text: 'Bom dia para a pessoa que transformou a minha vida em uma poesia diária.', category: 'bom-dia' },
  { id: 'p13', text: 'Durma bem, meu coração. Lembre-se sempre de que estarei aqui amanhã e sempre por você.', category: 'boa-noite' },
  { id: 'p14', text: 'Quando olho nos seus olhos, vejo todo o meu futuro refletido neles.', category: 'romantica' },
  { id: 'p15', text: 'Obrigado por ser minha parceira de vida, minha melhor ouvinte e meu maior incentivo.', category: 'companheirismo' },
  { id: 'p16', text: 'O meu amado é meu, e eu sou dele.', category: 'biblica', reference: 'Cânticos 2:16' },
  { id: 'p17', text: 'Você é a resposta mais bonita das minhas orações.', category: 'biblica' },
  { id: 'p18', text: 'Mesmo nos dias mais difíceis, um minuto ao seu lado recarrega toda a minha alma.', category: 'carinho' },
  { id: 'p19', text: 'Não importa a distância ou a rotina, o que sinto por você só cresce a cada pôr do sol.', category: 'romantica' },
  { id: 'p20', text: 'Você tem um jeitinho único de fazer tudo ficar mais leve e mais colorido.', category: 'carinho' },
  { id: 'p21', text: 'Prometo segurar a sua mão em cada passo do nosso caminho.', category: 'companheirismo' },
  { id: 'p22', text: 'Bom dia! Lembre-se hoje do quanto você é forte, admirável e incrivelmente linda.', category: 'bom-dia' },
  { id: 'p23', text: 'Boa noite. Deita a cabeça no travesseiro com a certeza de que você é amada além das palavras.', category: 'boa-noite' },
  { id: 'p24', text: 'Tudo sofre, tudo crê, tudo espera, tudo suporta. O amor jamais acaba.', category: 'biblica', reference: '1 Coríntios 13:7-8' },
  { id: 'p25', text: 'Eu te amo não apenas pelo que você é, mas pelo que sou quando estou com você.', category: 'romantica' },
  { id: 'p26', text: 'Nossa história é a minha favorita de todas as que o universo já escreveu.', category: 'romantica' },
  { id: 'p27', text: 'Adoro quando você me olha de canto de olho e dá aquele sorrisinho que só você sabe dar.', category: 'carinho' },
  { id: 'p28', text: 'Você é o melhor capítulo da minha história.', category: 'romantica' },
  { id: 'p29', text: 'Nas curvas do tempo, meu coração sempre vai encontrar o caminho de volta para você.', category: 'romantica' },
  { id: 'p30', text: 'É maravilhoso saber que posso ser 100% eu mesmo ao seu lado, sem medos.', category: 'companheirismo' },
  { id: 'p31', text: 'Bom dia, meu raio de sol. Que seu dia seja tão radiante e especial quanto você.', category: 'bom-dia' },
  { id: 'p32', text: 'Que a paz do céu guarde seu sono nesta noite, meu amor.', category: 'boa-noite' },
  { id: 'p33', text: 'As muitas águas não podem apagar este amor, nem os rios afogá-lo.', category: 'biblica', reference: 'Cânticos 8:7' },
  { id: 'p34', text: 'A cada dia que passa, descubro um novo motivo para me apaixonar de novo por você.', category: 'romantica' },
  { id: 'p35', text: 'Minha parte favorita do dia é qualquer momento em que posso ouvir a sua voz.', category: 'carinho' },
  { id: 'p36', text: 'Você me ensinou o que é amar com respeito, admiração e carinho de verdade.', category: 'romantica' },
  { id: 'p37', text: 'Juntos somos mais fortes, mais felizes e infinitamente mais completos.', category: 'companheirismo' },
  { id: 'p38', text: 'Espero que você nunca se esqueça do valor imenso que tem na minha vida.', category: 'carinho' },
  { id: 'p39', text: 'Seu cheiro tem gosto de lar e calma no meio do caos.', category: 'carinho' },
  { id: 'p40', text: 'Bom dia! Só passei para te lembrar que você é a dona do meu coração.', category: 'bom-dia' },
  { id: 'p41', text: 'Feche os olhos e sinta o meu beijo de boa noite onde quer que você esteja.', category: 'boa-noite' },
  { id: 'p42', text: 'Quem encontra uma esposa encontra algo excelente; recebeu uma bênção do Senhor.', category: 'biblica', reference: 'Provérbios 18:22' },
  { id: 'p43', text: 'Com você, até os dias mais simples viram memórias inesquecíveis.', category: 'companheirismo' },
  { id: 'p44', text: 'Meu amor por você não cabe em medidas, não tem prazo e nunca perde o brilho.', category: 'romantica' },
  { id: 'p45', text: 'Eu conto os segundos até a hora de te ver de novo.', category: 'carinho' },
  { id: 'p46', text: 'Você tem a alma mais linda que já conheci neste mundo.', category: 'carinho' },
  { id: 'p47', text: 'Obrigado por cada abraço apertado quando eu mais precisei.', category: 'carinho' },
  { id: 'p48', text: 'Deus foi generoso demais quando cruzou os nossos caminhos naquele dia.', category: 'biblica' },
  { id: 'p49', text: 'Meu lugar preferido no universo é dentro do seu abraço quentinho.', category: 'carinho' },
  { id: 'p50', text: 'Te amo ontem, te amo hoje e te amarei por todos os amanhãs que virão.', category: 'romantica' },
  { id: 'p51', text: '“Que não seja imortal, posto que é chama / Mas que seja infinito enquanto dure.”', category: 'poema', reference: 'Vinicius de Moraes' },
  { id: 'p52', text: '“Eu amo tudo o que foi / Tudo o que já não é / A dor que já me não dói / A antiga e errônea fé...” Mas você é meu presente eterno.', category: 'poema', reference: 'Fernando Pessoa' },
  { id: 'p53', text: '“Há um doce mistério no modo como a sua mão se encaixa perfeitamente na minha.”', category: 'romantica' },
  { id: 'p54', text: '“Se o amor é uma arte, você é a mais sublime das obras-primas.”', category: 'poema' },
  { id: 'p55', text: '“Em você encontrei meu lar, meu refúgio e o início de todos os meus melhores dias.”', category: 'romantica' },
  { id: 'p56', text: 'Bom dia, amor da minha vida! Que hoje você encontre motivos para sorrir a cada esquina.', category: 'bom-dia' },
  { id: 'p57', text: 'Boa noite, minha Samella. Descansa que amanhã teremos mais um dia para nos amarmos.', category: 'boa-noite' },
  { id: 'p58', text: '“Onde quer que fores, irei eu; e onde quer que pousares à noite, ali pousarei eu.”', category: 'biblica', reference: 'Rute 1:16' },
  { id: 'p59', text: '“Para o mundo você pode ser uma pessoa, mas para mim você é o mundo inteiro.”', category: 'romantica' },
  { id: 'p60', text: '“E no meio de tanta gente, foi no seu abraço que encontrei a paz que o mundo não me deu.”', category: 'carinho' },
];

// 200+ Curated Romantic Daily Messages for Gabriel & Samella
export const INITIAL_DAILY_MESSAGES: DailyMessage[] = ROMANTIC_DAILY_MESSAGES;

// Classic archived letters preserved for pre-reset backup & optional reading
export const LEGACY_ARCHIVE_LETTERS: Letter[] = [
  {
    id: 'l1',
    title: 'O dia em que você mudou o meu mundo',
    date: '12 de Junho de 2023',
    excerpt: 'Lembro como se fosse ontem do momento em que percebi que minha vida nunca mais seria a mesma...',
    content: `Minha Samella,

Lembro com absoluta clareza de como as coisas pareciam normais antes de você, e de como tudo ganhou cor e intensidade quando nossos caminhos se cruzaram. Desde aquele 12 de Junho, aprendi o verdadeiro significado de ter alguém ao lado não por acaso, mas por escolha diária e profunda.

Você trouxe leveza para os meus dias pesados, risadas para os momentos tensos e uma paz que eu sequer sabia que existia. Olhar para você é ter a certeza de que Deus foi infinitamente bom comigo.

Obrigado por ser essa mulher tão doce, forte, inteligente e que me inspira a ser alguém melhor a cada amanhecer.

Com todo o meu amor,
Gabriel ♡`,
    read: false,
    isFavorite: false,
    rewardCoins: 5,
    tags: ['Início', 'Nosso Dia', 'Especial'],
    hiddenSecret: 'Dica Secreta: Tocar no coração do contador revela uma surpresa! ♡',
  },
  {
    id: 'l2',
    title: 'Para quando você tiver um dia difícil',
    date: 'Para qualquer momento',
    excerpt: 'Se as coisas estiverem pesadas hoje, abra esta carta e respire fundo...',
    content: `Meu amor,

Se você está lendo isso em um dia em que as coisas não saíram como o planejado, quero que pare tudo por um minuto, feche os olhos e respire bem fundo.

Lembre-se de quem você é: uma mulher incrivelmente capaz, batalhadora, bondosa e cheia de luz. Os dias ruins passam, o cansaço passa, mas a sua essência brilhante permanece intacta.

Não se cobre tanto. Você já faz o seu melhor e eu sinto um orgulho indescritível de cada pequeno passo que você dá. Estou aqui segurando a sua mão, mesmo quando estivermos longe um do outro fisicamente.

Você nunca estará sozinha. Logo, logo estarei te abraçando bem apertado.

Amo você infinitamente! ♡`,
    read: false,
    isFavorite: false,
    rewardCoins: 5,
    tags: ['Apoio', 'Carinho', 'Sempre Juntos'],
  },
  {
    id: 'l3',
    title: 'Promessas que guardo no meu coração',
    date: 'Eterno',
    excerpt: 'Existem coisas que não mudam com o tempo, e o meu compromisso com você é uma delas...',
    content: `Samella, minha vida,

Prometo continuar te ouvindo com a mesma atenção do primeiro dia.
Prometo rir das suas piadas, te fazer cafuné até você dormir e secar qualquer lágrima que ousar cair dos seus olhos.
Prometo sonhar os seus sonhos junto com você e comemorar cada conquista sua como se fosse a minha maior vitória.
Prometo ser o seu refúgio, seu melhor amigo e seu companheiro leal em todas as estações da vida.

O que sinto por você não é passageiro; é uma construção diária feita de respeito, carinho e oração.

Você é o meu amor para sempre.`,
    read: false,
    isFavorite: false,
    rewardCoins: 5,
    tags: ['Promessas', 'Futuro', 'Amor'],
  },
  {
    id: 'l4',
    title: 'Sobre as pequenas coisas que amo em você',
    date: 'Detalhes',
    excerpt: 'Não são só as grandes coisas; é o jeito como você arruma o cabelo e fala sobre o que gosta...',
    content: `Eu amo quando você fica empolgada contando sobre o seu dia.
Amo quando você coloca a cabeça no meu ombro sem dizer nada.
Amo o som da sua risada espontânea quando algo é muito engraçado.
Amo seu coração generoso que sempre se preocupa com as pessoas ao seu redor.
Amo o fato de você tornar qualquer lugar especial simplesmente por estar nele.

Você é linda de um jeito que vai muito além do que um espelho pode mostrar.

Com todo carinho do universo,
Seu amor ♡`,
    read: false,
    isFavorite: false,
    rewardCoins: 5,
    tags: ['Detalhes', 'Elogios', 'Denguinho'],
  },
  {
    id: 'l5',
    title: 'Nosso futuro e nossos sonhos',
    date: 'Visão',
    excerpt: 'Quando fecho os olhos e penso em daqui a 10, 20 ou 50 anos, você sempre está lá...',
    content: `Minha princesa,

Quando penso no futuro, não vejo apenas dias comuns; vejo nossa casa com o nosso cheiro, nossas viagens planejadas no meio da noite, nossos momentos de silêncio compartilhado no sofá e todas as histórias que ainda vamos colecionar.

A vida é curta demais para não viver um amor de verdade, e tenho a maior certeza do mundo de que encontrei a pessoa certa para caminhar lado a lado até ficarmos bem velhinhos.

Obrigado por sonhar junto comigo!`,
    read: false,
    isFavorite: false,
    rewardCoins: 5,
    tags: ['Futuro', 'Sonhos', 'Família'],
  },
  {
    id: 'l6',
    title: 'Para quando você sentir saudades',
    date: 'Saudade',
    excerpt: 'A distância física nunca diminui um sentimento que mora no fundo do peito...',
    content: `Samella,

Se a saudade bater forte hoje, lembre-se de que a distância física nada pode contra o laço que construímos. Quando fecho os olhos, sinto o seu abraço quentinho e escuto o timbre suave da sua voz.

Cada minuto longe é apenas uma contagem regressiva para estarmos juntos de novo. Não deixe o silêncio pesar; olhe para as nossas fotos, lembre das nossas conversas até tarde e saiba que meu pensamento está com você em cada batida do meu peito.

Logo estaremos juntinhos. Te amo mais do que ontem! ♡`,
    read: false,
    isFavorite: false,
    rewardCoins: 5,
    tags: ['Saudade', 'Carinho', 'Conexão'],
  },
  {
    id: 'l7',
    title: 'A mulher extraordinária que você é',
    date: 'Admiração',
    excerpt: 'Às vezes você esquece a força gigante e a beleza rara que carrega...',
    content: `Minha linda Samella,

Às vezes, na correria do dia a dia, a gente esquece de olhar no espelho e reconhecer a nossa própria grandiosidade. Mas eu nunca esqueço de admirar a mulher admirável que você é.

Sua determinação, sua delicadeza mesmo em meio a tempestades, sua honestidade e sua ternura são coisas que me deixam sem palavras. Você não é apenas a mulher que eu amo; é a pessoa que eu mais respeito neste mundo.

Nunca duvide do seu potencial. O mundo é pequeno demais para o tamanho da sua luz! ♡`,
    read: false,
    isFavorite: false,
    rewardCoins: 5,
    tags: ['Admiração', 'Força', 'Autoestima'],
  },
  {
    id: 'l8',
    title: 'Nossos domingos preguiçosos e o valor da paz',
    date: 'Simplicidade',
    excerpt: 'Os melhores momentos da minha vida são os mais simples ao seu lado...',
    content: `Meu dengo,

A gente não precisa de grandes festas ou de viagens cinematográficas todos os dias para ser feliz. Meu momento mais precioso é aquele domingo simples em que a gente não faz quase nada: apenas divide um café, assiste a uma série boba e fica trocando carinho no sofá.

A paz que sinto ao deitar a cabeça no seu peito vale mais do que qualquer riqueza do mundo. Com você, o simples se torna o paraíso.

Obrigado por ser minha calmaria diária. ♡`,
    read: false,
    isFavorite: false,
    rewardCoins: 5,
    tags: ['Paz', 'Simplicidade', 'Lar'],
  },
  {
    id: 'l9',
    title: 'O poder do seu abraço',
    date: 'Refúgio',
    excerpt: 'Existe uma cura que remédio nenhum traz, mas que seu abraço resolve em segundos...',
    content: `Samella,

Não sei que mágica você faz, mas quando você me abraça apertado, todas as preocupações do mundo parecem perder a força. Seu abraço é meu escudo contra o estresse, o cansaço e os medos.

É o lugar onde posso desarmar todas as minhas defesas e simplesmente descansar. Prometo sempre ser esse mesmo abrigo para você quando os ventos soprarem forte.

Você é o meu refúgio seguro! ♡`,
    read: false,
    isFavorite: false,
    rewardCoins: 5,
    tags: ['Abraço', 'Proteção', 'Cuidado'],
  },
  {
    id: 'l10',
    title: 'Uma oração de gratidão por nós',
    date: 'Fé & Amor',
    excerpt: 'Agradeço todos os dias a Deus pelo presente precioso que é ter você...',
    content: `Minha princesa,

Todas as noites, quando fecho os olhos e converso com Deus, a primeira palavra que sai dos meus lábios é gratidão. Gratidão por Ele ter cruzado os nossos caminhos, por ter guardado o seu coração e por permitir que a gente construa um amor alicerçado no respeito, na fé e na verdade.

Que o Senhor continue abençoando nossos passos, protegendo nossos planos e fortalecendo nosso vínculo a cada novo dia.

Com todo o meu amor e minhas bênçãos,
Gabriel ♡`,
    read: false,
    isFavorite: false,
    rewardCoins: 5,
    tags: ['Fé', 'Gratidão', 'Deus'],
  },
  {
    id: 'l11',
    title: 'O som da sua risada',
    date: 'Alegria',
    excerpt: 'Se eu pudesse escolher um som para ouvir pela eternidade, seria a sua risada...',
    content: `Minha Samella,

Nada no mundo tem mais graça do que quando eu consigo te fazer rir daquela piada sem sentido ou daquela careta boba. A sua risada sincera é o som mais gostoso do universo. Ela ilumina o ambiente e faz qualquer tristeza ir embora num estalar de dedos.

Prometo fazer de tudo, todos os dias, para que você tenha sempre motivos para sorrir assim.

Seu bobo apaixonado,
Gabriel ♡`,
    read: false,
    isFavorite: false,
    rewardCoins: 5,
    tags: ['Alegria', 'Sorriso', 'Leveza'],
  },
  {
    id: 'l12',
    title: 'Pacto de Amor Eterno: Nós dois contra o mundo',
    date: 'Para Sempre',
    excerpt: 'Um pacto selado na lealdade, no respeito e na certeza de que somos um só...',
    content: `Samella,

Esta carta é um lembrete solene e apaixonado do nosso pacto:
Não importa o que aconteça lá fora, não importam as mudanças do mundo ou os desafios que a vida colocar à nossa frente, nós somos uma equipe. Nós conversamos, nós nos perdoamos, nós aprendemos juntos e nós nunca soltamos a mão um do outro.

Eu escolho você hoje, escolho amanhã e escolherei em cada dia que Deus me conceder fôlego.

Você é o meu amor eterno. ♡`,
    read: false,
    isFavorite: false,
    rewardCoins: 8,
    tags: ['Pacto', 'Lealdade', 'Eternidade'],
  },
];

// Controlled Reset: Letters start completely clean so Gabriel & Samella write real two-way letters to each other
export const INITIAL_LETTERS: Letter[] = [];

// Galeria começa limpa (zero fotos estáticas ou de IA); apenas fotos reais adicionadas pelo casal permanecem salvas para sempre
export const INITIAL_PHOTOS: MemoryPhoto[] = [];

// Seleção inicial: somente as músicas que a Samella pediu, com capas oficiais do YouTube
export const INITIAL_SONGS: Song[] = [
  {
    id: 'song-incondicional-luan',
    title: 'Incondicional',
    artist: 'Luan Santana',
    duration: 190,
    durationFormatted: '3:10',
    coverUrl: 'https://img.youtube.com/vi/36W_wRuPYbs/hqdefault.jpg',
    audioUrl: 'https://www.youtube.com/watch?v=36W_wRuPYbs',
    youtubeId: '36W_wRuPYbs',
    sourceType: 'youtube',
    lyrics: [],
  },
  {
    id: 'song-na-hora-da-raiva',
    title: 'Na Hora da Raiva',
    artist: 'Henrique & Juliano',
    duration: 174,
    durationFormatted: '2:54',
    coverUrl: 'https://img.youtube.com/vi/X8jD3F9PI7Q/hqdefault.jpg',
    audioUrl: 'https://www.youtube.com/watch?v=X8jD3F9PI7Q',
    youtubeId: 'X8jD3F9PI7Q',
    sourceType: 'youtube',
    lyrics: [],
  },
  {
    id: 'song-na-linha-do-tempo',
    title: 'Na Linha do Tempo',
    artist: 'Victor & Leo',
    duration: 248,
    durationFormatted: '4:08',
    coverUrl: 'https://img.youtube.com/vi/DULQudMe7vA/hqdefault.jpg',
    audioUrl: 'https://www.youtube.com/watch?v=DULQudMe7vA',
    youtubeId: 'DULQudMe7vA',
    sourceType: 'youtube',
    lyrics: [],
  },
  {
    id: 'song-te-esperando',
    title: 'Te Esperando',
    artist: 'Luan Santana',
    duration: 262,
    durationFormatted: '4:22',
    coverUrl: 'https://img.youtube.com/vi/tPmS-CfIeNk/hqdefault.jpg',
    audioUrl: 'https://www.youtube.com/watch?v=tPmS-CfIeNk',
    youtubeId: 'tPmS-CfIeNk',
    sourceType: 'youtube',
    lyrics: [],
  },
  {
    id: 'song-te-vivo',
    title: 'Te Vivo',
    artist: 'Luan Santana',
    duration: 210,
    durationFormatted: '3:30',
    coverUrl: 'https://img.youtube.com/vi/dWpGsK8Md28/hqdefault.jpg',
    audioUrl: 'https://www.youtube.com/watch?v=dWpGsK8Md28',
    youtubeId: 'dWpGsK8Md28',
    sourceType: 'youtube',
    lyrics: [],
  },
  {
    id: 'song-chuva-de-arroz',
    title: 'Chuva de Arroz',
    artist: 'Luan Santana',
    duration: 203,
    durationFormatted: '3:23',
    coverUrl: 'https://img.youtube.com/vi/xfwXJxf839w/hqdefault.jpg',
    audioUrl: 'https://www.youtube.com/watch?v=xfwXJxf839w',
    youtubeId: 'xfwXJxf839w',
    sourceType: 'youtube',
    lyrics: [],
  },
];

// Initial Achievements — 50 balanced milestones without emojis
export const INITIAL_ACHIEVEMENTS: Achievement[] = [
  {
    id: 'ach-welcome',
    title: 'Primeiro Acesso',
    description: 'Entrou no pequeno universo feito com amor para nós dois.',
    icon: 'sparkles',
    category: 'special',
    rewardCoins: 3,
    unlocked: false,
    progress: 0,
    maxProgress: 1,
  },
  {
    id: 'ach-first-letter',
    title: 'Primeira Carta Aberta',
    description: 'Abriu e leu uma carta com palavras do coração.',
    icon: 'letter',
    category: 'letters',
    rewardCoins: 3,
    unlocked: false,
    progress: 0,
    maxProgress: 1,
  },
  {
    id: 'ach-letters-5',
    title: 'Tinta & Sentimento',
    description: 'Enviou ou leu 5 cartas verdadeiras entre Gabriel & Samella.',
    icon: 'wax',
    category: 'letters',
    rewardCoins: 6,
    unlocked: false,
    progress: 0,
    maxProgress: 5,
  },
  {
    id: 'ach-letters-10',
    title: 'Cronista do Nosso Amor',
    description: 'Enviou ou leu 10 cartas apaixonadas entre o casal.',
    icon: 'letter',
    category: 'letters',
    rewardCoins: 10,
    unlocked: false,
    progress: 0,
    maxProgress: 10,
  },
  {
    id: 'ach-first-memory',
    title: 'Primeira Memória',
    description: 'Abriu uma foto em tela cheia na nossa galeria.',
    icon: 'camera',
    category: 'memories',
    rewardCoins: 2,
    unlocked: false,
    progress: 0,
    maxProgress: 1,
  },
  {
    id: 'ach-photo-album',
    title: 'Guardiã das Memórias',
    description: 'Adicionou uma nova fotografia especial ao nosso álbum.',
    icon: 'image',
    category: 'memories',
    rewardCoins: 4,
    unlocked: false,
    progress: 0,
    maxProgress: 1,
  },
  {
    id: 'ach-photos-fav5',
    title: 'Galeria Dourada',
    description: 'Favoritou 5 fotos especiais da nossa história.',
    icon: 'star',
    category: 'memories',
    rewardCoins: 5,
    unlocked: false,
    progress: 0,
    maxProgress: 5,
  },
  {
    id: 'ach-first-song',
    title: 'Melodia do Coração',
    description: 'Tocou e ouviu uma música no nosso player.',
    icon: 'music',
    category: 'music',
    rewardCoins: 3,
    unlocked: false,
    progress: 0,
    maxProgress: 1,
  },
  {
    id: 'ach-music-collector',
    title: 'Trilha Sonora Nossa',
    description: 'Adicionou 3 músicas românticas à playlist do casal.',
    icon: 'music',
    category: 'music',
    rewardCoins: 6,
    unlocked: false,
    progress: 0,
    maxProgress: 3,
  },
  {
    id: 'ach-chat-first',
    title: 'Alô, Meu Amor',
    description: 'Trocou a primeira mensagem instantânea no Chat do Casal.',
    icon: 'chat',
    category: 'chat',
    rewardCoins: 3,
    unlocked: false,
    progress: 0,
    maxProgress: 1,
  },
  {
    id: 'ach-chat-10',
    title: 'Conversa Sem Fim',
    description: 'Enviou 10 mensagens carinhosas no Chat do Casal.',
    icon: 'chat',
    category: 'chat',
    rewardCoins: 6,
    unlocked: false,
    progress: 0,
    maxProgress: 10,
  },
  {
    id: 'ach-chat-voice',
    title: 'Voz Pertinho do Ouvido',
    description: 'Enviou uma mensagem de áudio carinhosa pelo chat.',
    icon: 'chat',
    category: 'chat',
    rewardCoins: 5,
    unlocked: false,
    progress: 0,
    maxProgress: 1,
  },
  {
    id: 'ach-chat-photo',
    title: 'Momento ao Vivo',
    description: 'Compartilhou uma foto instantânea dentro do Chat do Casal.',
    icon: 'camera',
    category: 'chat',
    rewardCoins: 5,
    unlocked: false,
    progress: 0,
    maxProgress: 1,
  },
  {
    id: 'ach-pet-cat',
    title: 'Amiga dos Bichinhos',
    description: 'Fez carinho no seu mascote virtual 10 vezes.',
    icon: 'paw',
    category: 'pets',
    rewardCoins: 4,
    unlocked: false,
    progress: 0,
    maxProgress: 10,
  },
  {
    id: 'ach-pet-lover50',
    title: 'Coração de Protetora',
    description: 'Cuidou e deu carinho aos seus mascotes 50 vezes.',
    icon: 'heart',
    category: 'pets',
    rewardCoins: 10,
    unlocked: false,
    progress: 0,
    maxProgress: 50,
  },
  {
    id: 'ach-pet-collector',
    title: 'Família Completa',
    description: 'Adotou pelo menos 3 espécies diferentes de mascotes 3D.',
    icon: 'paw',
    category: 'pets',
    rewardCoins: 10,
    unlocked: false,
    progress: 1,
    maxProgress: 3,
  },
  {
    id: 'ach-pet-level5',
    title: 'Companheiro Fiel',
    description: 'Evoluiu seu mascote até o Nível 5 com muito cuidado.',
    icon: 'star',
    category: 'pets',
    rewardCoins: 9,
    unlocked: false,
    progress: 0,
    maxProgress: 1,
  },
  {
    id: 'ach-pet-dress',
    title: 'Estilista dos Bichinhos',
    description: 'Comprou e vestiu um chapéu, roupinha ou acessório no mascote.',
    icon: 'sparkles',
    category: 'pets',
    rewardCoins: 5,
    unlocked: false,
    progress: 0,
    maxProgress: 1,
  },
  {
    id: 'ach-tree-water',
    title: 'Jardineira do Amor',
    description: 'Regou a nossa árvore do amor para fazê-la crescer.',
    icon: 'seed',
    category: 'tree',
    rewardCoins: 3,
    unlocked: false,
    progress: 0,
    maxProgress: 1,
  },
  {
    id: 'ach-tree-lvl2',
    title: 'Primeiro Broto',
    description: 'Cuidou da Árvore do Amor até evoluir para o Nível 2.',
    icon: 'tree',
    category: 'tree',
    rewardCoins: 5,
    unlocked: false,
    progress: 0,
    maxProgress: 1,
  },
  {
    id: 'ach-tree-lvl5',
    title: 'Copa Florida',
    description: 'Fez a Árvore do Amor florescer plenamente no Nível 5.',
    icon: 'flower',
    category: 'tree',
    rewardCoins: 10,
    unlocked: false,
    progress: 0,
    maxProgress: 1,
  },
  {
    id: 'ach-tree-lvl8',
    title: 'Frutos Sagrados',
    description: 'Alcançou o Nível 8 da Árvore com frutos e fitas de promessa.',
    icon: 'award',
    category: 'tree',
    rewardCoins: 14,
    unlocked: false,
    progress: 0,
    maxProgress: 1,
  },
  {
    id: 'ach-tree-lvl10',
    title: 'Árvore da Eternidade',
    description: 'Elevou a Árvore do Amor ao Nível Máximo 10 com seu carinho!',
    icon: 'crown',
    category: 'tree',
    rewardCoins: 18,
    unlocked: false,
    progress: 0,
    maxProgress: 1,
  },
  {
    id: 'ach-tree-fruits5',
    title: 'Colheita Doce',
    description: 'Colheu 5 frutos maduros da nossa Árvore do Amor.',
    icon: 'flower',
    category: 'tree',
    rewardCoins: 7,
    unlocked: false,
    progress: 0,
    maxProgress: 5,
  },
  {
    id: 'ach-tree-ribbons5',
    title: 'Fitas da Eternidade',
    description: 'Amarrou 5 fitas de promessa nos galhos da nossa árvore.',
    icon: 'award',
    category: 'tree',
    rewardCoins: 7,
    unlocked: false,
    progress: 0,
    maxProgress: 5,
  },
  {
    id: 'ach-house-first',
    title: 'Primeiro Móvel do Lar',
    description: 'Comprou e posicionou o primeiro móvel na Casa dos Sonhos.',
    icon: 'sofa',
    category: 'house',
    rewardCoins: 4,
    unlocked: false,
    progress: 0,
    maxProgress: 1,
  },
  {
    id: 'ach-house-architect',
    title: 'Arquiteta dos Sonhos',
    description: 'Decorou a Casa dos Sonhos com 5 móveis comprados na loja.',
    icon: 'house',
    category: 'house',
    rewardCoins: 9,
    unlocked: false,
    progress: 0,
    maxProgress: 5,
  },
  {
    id: 'ach-house-palace',
    title: 'Mansão do Amor',
    description: 'Colecionou 12 móveis diferentes na Casa dos Sonhos.',
    icon: 'crown',
    category: 'house',
    rewardCoins: 15,
    unlocked: false,
    progress: 0,
    maxProgress: 12,
  },
  {
    id: 'ach-house-full25',
    title: 'Palácio Completo',
    description: 'Mobiliou a Casa dos Sonhos com 25 peças exclusivas!',
    icon: 'house',
    category: 'house',
    rewardCoins: 22,
    unlocked: false,
    progress: 0,
    maxProgress: 25,
  },
  {
    id: 'ach-house-wall',
    title: 'Toque de Decoração',
    description: 'Personalizou a cor ou textura das paredes da Casa dos Sonhos.',
    icon: 'sparkles',
    category: 'house',
    rewardCoins: 4,
    unlocked: false,
    progress: 0,
    maxProgress: 1,
  },
  {
    id: 'ach-aqua-keeper',
    title: 'Brisa do Oceano',
    description: 'Cuidou do Aquário Mágico alimentando ou limpando a água 5 vezes.',
    icon: 'aqua',
    category: 'special',
    rewardCoins: 5,
    unlocked: false,
    progress: 0,
    maxProgress: 5,
  },
  {
    id: 'ach-aqua-decor',
    title: 'Recife Encantado',
    description: 'Adquiriu um peixinho ou decoração especial para o Aquário 3D.',
    icon: 'aqua',
    category: 'special',
    rewardCoins: 6,
    unlocked: false,
    progress: 0,
    maxProgress: 1,
  },
  {
    id: 'ach-easter-egg',
    title: 'Detetive Apaixonada',
    description: 'Descobriu um dos Easter eggs secretos no aplicativo.',
    icon: 'heart',
    category: 'secrets',
    rewardCoins: 4,
    unlocked: false,
    progress: 0,
    maxProgress: 1,
  },
  {
    id: 'ach-eggs-all',
    title: 'Mestra dos Segredos',
    description: 'Encontrou 5 Easter eggs escondidos pelo universo.',
    icon: 'sparkles',
    category: 'secrets',
    rewardCoins: 10,
    unlocked: false,
    progress: 0,
    maxProgress: 5,
  },
  {
    id: 'ach-memory-game',
    title: 'Mente Brilhante',
    description: 'Completou uma partida vencedora no salão de minigames.',
    icon: 'game',
    category: 'games',
    rewardCoins: 3,
    unlocked: false,
    progress: 0,
    maxProgress: 1,
  },
  {
    id: 'ach-tictac-win',
    title: 'Rainha da Velha',
    description: 'Venceu uma partida no Jogo da Velha Romântico.',
    icon: 'trophy',
    category: 'games',
    rewardCoins: 4,
    unlocked: false,
    progress: 0,
    maxProgress: 1,
  },
  {
    id: 'ach-arcade-10',
    title: 'Campeã do Salão',
    description: 'Concluiu 10 partidas vencedoras nos minigames.',
    icon: 'trophy',
    category: 'games',
    rewardCoins: 8,
    unlocked: false,
    progress: 0,
    maxProgress: 10,
  },
  {
    id: 'ach-arcade-25',
    title: 'Lenda do Fliperama',
    description: 'Alcançou 25 vitórias no salão de 25 jogos do casal!',
    icon: 'crown',
    category: 'games',
    rewardCoins: 14,
    unlocked: false,
    progress: 0,
    maxProgress: 25,
  },
  {
    id: 'ach-quiz-master',
    title: 'Especialista em Nós',
    description: 'Respondeu o Quiz do Amor com maestria.',
    icon: 'trophy',
    category: 'games',
    rewardCoins: 4,
    unlocked: false,
    progress: 0,
    maxProgress: 1,
  },
  {
    id: 'ach-quiz-perfect',
    title: 'Sintonia 100%',
    description: 'Acertou 8 ou mais perguntas seguidas no Quiz do Amor!',
    icon: 'crown',
    category: 'games',
    rewardCoins: 8,
    unlocked: false,
    progress: 0,
    maxProgress: 1,
  },
  {
    id: 'ach-first-purchase',
    title: 'Presentinho Especial',
    description: 'Comprou seu primeiro item na Loja do Amor.',
    icon: 'shop',
    category: 'special',
    rewardCoins: 3,
    unlocked: false,
    progress: 0,
    maxProgress: 1,
  },
  {
    id: 'ach-voucher-first',
    title: 'Vale Realizado',
    description: 'Resgatou seu primeiro Vale do Amor especial para cobrar do Gabriel.',
    icon: 'heart',
    category: 'special',
    rewardCoins: 5,
    unlocked: false,
    progress: 0,
    maxProgress: 1,
  },
  {
    id: 'ach-voucher-3',
    title: 'Mimos Colecionados',
    description: 'Resgatou 3 vales diferentes do amor verdadeiro.',
    icon: 'gift',
    category: 'special',
    rewardCoins: 9,
    unlocked: false,
    progress: 0,
    maxProgress: 3,
  },
  {
    id: 'ach-wheel-first',
    title: 'Roleta da Sorte',
    description: 'Girou a Roleta Diária pela primeira vez.',
    icon: 'sparkles',
    category: 'special',
    rewardCoins: 3,
    unlocked: false,
    progress: 0,
    maxProgress: 1,
  },
  {
    id: 'ach-chest-first',
    title: 'Caçadora de Tesouros',
    description: 'Abriu o Baú Misterioso de 24 horas na tela inicial.',
    icon: 'shop',
    category: 'special',
    rewardCoins: 4,
    unlocked: false,
    progress: 0,
    maxProgress: 1,
  },
  {
    id: 'ach-mission-3',
    title: 'Cumpridora de Missões',
    description: 'Resgatou 3 missões integradas do universo do casal.',
    icon: 'award',
    category: 'special',
    rewardCoins: 6,
    unlocked: false,
    progress: 0,
    maxProgress: 3,
  },
  {
    id: 'ach-mission-all',
    title: 'Exploradora Completa',
    description: 'Completou e resgatou 6 missões especiais do casal.',
    icon: 'crown',
    category: 'special',
    rewardCoins: 12,
    unlocked: false,
    progress: 0,
    maxProgress: 6,
  },
  {
    id: 'ach-goal-first',
    title: 'Sonho Registrado',
    description: 'Adicionou o primeiro sonho à Lista de Desejos do casal.',
    icon: 'star',
    category: 'special',
    rewardCoins: 3,
    unlocked: false,
    progress: 0,
    maxProgress: 1,
  },
  {
    id: 'ach-goal-done3',
    title: 'Sonhos Realizados',
    description: 'Concluiu 3 desejos marcantes da lista de sonhos juntos.',
    icon: 'heart',
    category: 'special',
    rewardCoins: 8,
    unlocked: false,
    progress: 0,
    maxProgress: 3,
  },
  {
    id: 'ach-cal-first',
    title: 'Agenda do Coração',
    description: 'Salvou uma data ou encontro especial no Calendário do Casal.',
    icon: 'calendar',
    category: 'special',
    rewardCoins: 3,
    unlocked: false,
    progress: 0,
    maxProgress: 1,
  },
];

// Species Catalog for all Pets (User chooses custom names & colors)
export const PET_SPECIES_CATALOG: PetSpeciesInfo[] = [
  { type: 'cat', name: 'Gatinho', defaultName: 'Gatinho', emoji: 'paw', description: 'Carinhoso, ronrona quando recebe cafuné e ama sonecas ao sol.', personality: 'Doce & Carinhoso', favFood: 'Peixinho Grelhado', soundType: 'meow', rarity: 'comum' },
  { type: 'dog', name: 'Cachorrinho', defaultName: 'Cachorrinho', emoji: 'paw', description: 'Leal, brincalhão e abana o rabinho sempre que vê o casal!', personality: 'Animado & Protetor', favFood: 'Biscoitinho de Osso', soundType: 'bark', rarity: 'comum' },
  { type: 'bunny', name: 'Coelhinha', defaultName: 'Coelhinha', emoji: 'paw', description: 'Pula de alegria por todo canto e ama carinho nas orelhinhas.', personality: 'Tímida & Fofa', favFood: 'Cenourinha Doce', soundType: 'squeak', rarity: 'comum' },
  { type: 'pig', name: 'Porquinho', defaultName: 'Porquinho', emoji: 'paw', description: 'Rechonchudo, adora trotar com seu rabinho espiral e rolar de felicidade.', personality: 'Carinhoso & Brincalhão', favFood: 'Maçã Fresquinha', soundType: 'grunt', rarity: 'comum' },
  { type: 'mouse', name: 'Ratinho', defaultName: 'Ratinho', emoji: 'paw', description: 'Pequenino com grandes orelhas e bigodes curiosos que exploram tudo.', personality: 'Esperto & Curioso', favFood: 'Queijinho Especial', soundType: 'squeak', rarity: 'comum' },
  { type: 'snake', name: 'Cobrinha', defaultName: 'Cobrinha', emoji: 'sparkles', description: 'Serpente graciosa de escamas brilhantes que desliza em ondas suaves.', personality: 'Mansa & Protetora', favFood: 'Ovo Dourado', soundType: 'hiss', rarity: 'raro' },
  { type: 'bee', name: 'Abelhinha', defaultName: 'Abelhinha', emoji: 'flower', description: 'Paira no ar com asinhas cintilantes e produz o mel mais doce do amor.', personality: 'Trabalhadora & Doce', favFood: 'Néctar de Flores', soundType: 'buzz', rarity: 'raro' },
  { type: 'fox', name: 'Raposinha', defaultName: 'Raposinha', emoji: 'sparkles', description: 'Esperta e curiosa, adora esconder corações pelo aplicativo.', personality: 'Curiosa & Esperta', favFood: 'Frutinhas Silvestres', soundType: 'chirp', rarity: 'raro' },
  { type: 'panda', name: 'Ursinho Panda', defaultName: 'Panda', emoji: 'paw', description: 'Fofinho e comilão, ama rolar pela grama e receber abraços.', personality: 'Calmo & Comilão', favFood: 'Bambu Doce', soundType: 'growl_soft', rarity: 'raro' },
  { type: 'koala', name: 'Coala', defaultName: 'Coala', emoji: 'paw', description: 'Adora tirar sonecas aconchegantes abraçado num galho de eucalipto.', personality: 'Aconchegante & Zen', favFood: 'Folhas de Eucalipto', soundType: 'purr', rarity: 'raro' },
  { type: 'penguin', name: 'Pinguim', defaultName: 'Pinguim', emoji: 'snow', description: 'Desfila elegante de smoking e escorrega no gelo do amor.', personality: 'Elegante & Trapalhão', favFood: 'Picolé de Peixe', soundType: 'quack', rarity: 'raro' },
  { type: 'bear', name: 'Ursinho', defaultName: 'Ursinho', emoji: 'heart', description: 'Especialista nos melhores abraços de urso do mundo.', personality: 'Carinhoso & Quentinho', favFood: 'Pote de Mel Puro', soundType: 'growl_soft', rarity: 'raro' },
  { type: 'hamster', name: 'Hamster', defaultName: 'Hamster', emoji: 'paw', description: 'Guarda sementinhas nas bochechas e corre na rodinha veloz.', personality: 'Hiperativo & Fofo', favFood: 'Sementes de Girassol', soundType: 'squeak', rarity: 'comum' },
  { type: 'shark', name: 'Tubarãozinho', defaultName: 'Tubarãozinho', emoji: 'aqua', description: 'Um tubarãozinho fofo que nada pelos mares de amor sem morder ninguém.', personality: 'Radical & Protetor', favFood: 'Algas Crocantes', soundType: 'splash', rarity: 'lendario' },
  { type: 'dolphin', name: 'Golfinho', defaultName: 'Golfinho', emoji: 'aqua', description: 'Faz acrobacias na água e traz conchas do fundo do oceano.', personality: 'Alegre & Companheiro', favFood: 'Camarãozinho', soundType: 'click', rarity: 'lendario' },
  { type: 'whale', name: 'Baleia', defaultName: 'Baleia', emoji: 'aqua', description: 'Solta jatos d’água em formato de coração nas noites estreladas.', personality: 'Majestosa & Mansa', favFood: 'Plâncton Mágico', soundType: 'song', rarity: 'mitico' },
  { type: 'lion', name: 'Leãozinho', defaultName: 'Leãozinho', emoji: 'crown', description: 'Com juba dourada, protege o amor de Gabriel & Samella com bravura.', personality: 'Corajoso & Nobre', favFood: 'Bife Suculento', soundType: 'roar', rarity: 'lendario' },
  { type: 'tiger', name: 'Tigrezinho', defaultName: 'Tigrezinho', emoji: 'sparkles', description: 'Ágil e veloz, adora brincar de esconde-esconde no bosque.', personality: 'Aventureiro & Brincalhão', favFood: 'Petisco Especial', soundType: 'growl_soft', rarity: 'lendario' },
  { type: 'frog', name: 'Sapinho', defaultName: 'Sapinho', emoji: 'seed', description: 'Pula nas vitórias-régias e canta serenatas na chuva.', personality: 'Cantor & Tranquilo', favFood: 'Mosquitinho Doce', soundType: 'ribbit', rarity: 'comum' },
  { type: 'hedgehog', name: 'Ouriço', defaultName: 'Ouriço', emoji: 'paw', description: 'Vira uma bolinha quando fica tímido, mas adora carinho na barriga.', personality: 'Sensível & Doce', favFood: 'Frutas Vermelhas', soundType: 'sniff', rarity: 'raro' },
  { type: 'parrot', name: 'Papagaio', defaultName: 'Papagaio', emoji: 'music', description: 'Repete "Eu te amo Samella!" o dia inteirinho sem parar.', personality: 'Tagarela & Festivo', favFood: 'Castanhas do Brasil', soundType: 'chirp', rarity: 'raro' },
  { type: 'turtle', name: 'Tartaruga', defaultName: 'Tartaruga', emoji: 'seed', description: 'Vive devagar, com paciência, lembrando que o amor verdadeiro é eterno.', personality: 'Sábia & Paciente', favFood: 'Folhas Frescas', soundType: 'sniff', rarity: 'raro' },
];

// Initial Tree State (100% Zeroed: grows and matures with real care + relationship journey)
export const INITIAL_TREE_STATE: LoveTreeState = {
  level: 1,
  xp: 0,
  maxXp: 100,
  stageName: 'Semente do Amor',
  waterCount: 0,
  sunCount: 0,
  pruneCount: 0,
  fruitsHarvested: 0,
  promiseRibbons: [],
  lightsEnabled: false,
  creaturesUnlocked: [],
  lastWatered: undefined,
  cooldowns: {},
};

// Initial Store Items (Zero emojis, custom colors, rebalanced economy + full categorized Dream House)
export const INITIAL_STORE_ITEMS: StoreItem[] = [
  // --- Vales do Amor Interativos ---
  {
    id: 'item-gift-love-voucher',
    title: 'Vale Massagem & Cafuné Ilimitado',
    description: 'Sessão completa de massagem relaxante nos pés e ombros com cafuné até dormir.',
    longDescription: 'Este cupom garante a Samella uma sessão de massagem relaxante com óleos essenciais, massagem nos pés, ombros e cafuné sem limite de tempo até ela pegar no sono! Válido a qualquer momento.',
    price: 38,
    icon: 'heart',
    category: 'vales',
    purchased: false,
    voucherCode: 'AMOR-MASSAGEM-2023',
    actionLabel: 'Resgatar Massagem',
  },
  {
    id: 'item-gift-cinema-night',
    title: 'Vale Noite de Cinema & Pipoca Gourmet',
    description: 'Você escolhe o filme, a sobremesa e o lugar do sofá sem discussão!',
    longDescription: 'Direito a maratona dos seus filmes favoritos, com pipoca doce e salgada quentinha, doces que você mais ama e cobertor no sofá.',
    price: 30,
    icon: 'tv',
    category: 'vales',
    purchased: false,
    voucherCode: 'AMOR-CINEMA-VIP',
    actionLabel: 'Iniciar Sessão Pipoca',
  },
  {
    id: 'item-gift-breakfast-bed',
    title: 'Vale Café da Manhã dos Sonhos na Cama',
    description: 'Café, frutas cortadinhas, suco e pão na chapa servidos na cama com bilhetinho.',
    longDescription: 'Você acorda como a rainha que é: café quentinho, frutas frescas, pãozinho especial e um bilhete romântico servidos na cama.',
    price: 42,
    icon: 'coffee',
    category: 'vales',
    purchased: false,
    voucherCode: 'AMOR-CAFE-CAMA',
    actionLabel: 'Pedir Café na Cama',
  },
  {
    id: 'item-gift-pizza-night',
    title: 'Vale Rodada de Pizza & Sobremesa',
    description: 'Seus sabores de pizza prediletos + sobremesa especial por minha conta.',
    longDescription: 'Vale uma noite inteira de pizza com borda recheada, seus sabores preferidos e uma sobremesa deliciosa para comermos juntinhos.',
    price: 34,
    icon: 'table',
    category: 'vales',
    purchased: false,
    voucherCode: 'AMOR-PIZZA-NIGHT',
    actionLabel: 'Pedir Minha Pizza',
  },
  {
    id: 'item-gift-hug-5min',
    title: 'Vale Abraço de Urso de 5 Minutos',
    description: 'Aquele abraço quentinho, apertado e silencioso para recarregar todas as energias.',
    longDescription: 'Para aqueles momentos de cansaço ou pura saudade: 5 minutos ininterruptos de abraço bem apertado.',
    price: 16,
    icon: 'heart',
    category: 'vales',
    purchased: false,
    voucherCode: 'AMOR-ABRACO-RECARGA',
    actionLabel: 'Cobrar Meu Abraço',
  },
  {
    id: 'item-gift-romantic-dinner',
    title: 'Vale Jantar Romântico à Luz de Velas',
    description: 'Uma noite mágica com mesa posta, velas, nossa playlist tocando e jantar especial.',
    longDescription: 'Mesa arrumada com velas perfumadas, prato principal caprichado, nossa playlist ao fundo e muita conversa boa a sós.',
    price: 55,
    icon: 'fire',
    category: 'vales',
    purchased: false,
    voucherCode: 'AMOR-JANTAR-LUZ-VELAS',
    actionLabel: 'Agendar Jantar Especial',
  },
  {
    id: 'item-gift-wish-master',
    title: 'Vale Desejo Real: Qualquer Pedido Meu',
    description: 'O Gabriel terá que realizar um desejo seu (com bom senso, claro!).',
    longDescription: 'O vale mais valioso de todos: você tem o direito de fazer qualquer pedido ao Gabriel e ele terá que cumprir com um sorriso!',
    price: 68,
    icon: 'crown',
    category: 'vales',
    purchased: false,
    voucherCode: 'AMOR-DESEJO-REAL-SUPREMO',
    actionLabel: 'Exigir Meu Desejo!',
  },

  // --- Novos Mascotes (Com suporte a cor livre no ato da adoção!) ---
  { id: 'pet-adopt-dog', title: 'Adoção: Cachorrinho', description: 'Cachorrinho leal para cuidar juntinhos e escolher cor e nome!', price: 28, icon: 'paw', category: 'pets', supportsCustomColor: true, defaultColor: '#e5a973', purchased: false, petTypeTarget: 'dog' },
  { id: 'pet-adopt-bunny', title: 'Adoção: Coelhinha', description: 'Coelhinha fofíssima que pula de alegria. Escolha a cor da pelagem!', price: 24, icon: 'paw', category: 'pets', supportsCustomColor: true, defaultColor: '#f8fafc', purchased: false, petTypeTarget: 'bunny' },
  { id: 'pet-adopt-pig', title: 'Adoção: Porquinho', description: 'Porquinho rechonchudo e animado com rabinho espiral.', price: 24, icon: 'paw', category: 'pets', supportsCustomColor: true, defaultColor: '#f9a8d4', purchased: false, petTypeTarget: 'pig' },
  { id: 'pet-adopt-mouse', title: 'Adoção: Ratinho', description: 'Ratinho pequenino e curioso com orelhinhas redondas fofas.', price: 20, icon: 'paw', category: 'pets', supportsCustomColor: true, defaultColor: '#cbd5e1', purchased: false, petTypeTarget: 'mouse' },
  { id: 'pet-adopt-snake', title: 'Adoção: Cobrinha', description: 'Cobrinha graciosa de escamas brilhantes na cor que você escolher.', price: 28, icon: 'sparkles', category: 'pets', supportsCustomColor: true, defaultColor: '#4ade80', purchased: false, petTypeTarget: 'snake' },
  { id: 'pet-adopt-bee', title: 'Adoção: Abelhinha', description: 'Abelhinha encantada de asinhas cintilantes.', price: 28, icon: 'flower', category: 'pets', supportsCustomColor: true, defaultColor: '#facc15', purchased: false, petTypeTarget: 'bee' },
  { id: 'pet-adopt-fox', title: 'Adoção: Raposinha', description: 'Raposinha esperta e mágica de pelagem personalizável.', price: 36, icon: 'sparkles', category: 'pets', supportsCustomColor: true, defaultColor: '#fb923c', purchased: false, petTypeTarget: 'fox' },
  { id: 'pet-adopt-panda', title: 'Adoção: Ursinho Panda', description: 'Panda fofinho que adora abraços e bambu doce.', price: 40, icon: 'paw', category: 'pets', supportsCustomColor: true, defaultColor: '#f8fafc', purchased: false, petTypeTarget: 'panda' },
  { id: 'pet-adopt-penguin', title: 'Adoção: Pinguim', description: 'Pinguim elegante que adora escorregar no gelo.', price: 32, icon: 'snow', category: 'pets', supportsCustomColor: true, defaultColor: '#334155', purchased: false, petTypeTarget: 'penguin' },
  { id: 'pet-adopt-bear', title: 'Adoção: Ursinho', description: 'Um urso carinhoso feito para os melhores abraços.', price: 36, icon: 'heart', category: 'pets', supportsCustomColor: true, defaultColor: '#b45309', purchased: false, petTypeTarget: 'bear' },
  { id: 'pet-adopt-shark', title: 'Adoção: Tubarãozinho', description: 'Tubarão lendário amigável que nada pelos oceanos do casal.', price: 48, icon: 'aqua', category: 'pets', supportsCustomColor: true, defaultColor: '#38bdf8', purchased: false, petTypeTarget: 'shark' },
  { id: 'pet-adopt-dolphin', title: 'Adoção: Golfinho', description: 'Golfinho brincalhão que salta trazendo felicidade.', price: 52, icon: 'aqua', category: 'pets', supportsCustomColor: true, defaultColor: '#22d3ee', purchased: false, petTypeTarget: 'dolphin' },

  // --- Roupas, Chapéus, Gravatas & Acessórios (Com seletor de cor livre!) ---
  { id: 'item-cat-crown', title: 'Coroa Imperial Dourada', description: 'Coroa real reluzente personalizável em qualquer tom.', price: 24, icon: 'crown', category: 'roupas', supportsCustomColor: true, defaultColor: '#fbbf24', purchased: false, slotType: 'hat' },
  { id: 'item-cat-ribbon', title: 'Laço de Cetim Encantado', description: 'Lacinho super charmoso para enfeitar seu bichinho na cor favorita.', price: 14, icon: 'sparkles', category: 'roupas', supportsCustomColor: true, defaultColor: '#f472b6', purchased: false, slotType: 'hat' },
  { id: 'item-pet-flower-crown', title: 'Tiara de Flores Silvestres', description: 'Coroa de flores delicadas para os dias de primavera.', price: 18, icon: 'flower', category: 'roupas', supportsCustomColor: true, defaultColor: '#fb7185', purchased: false, slotType: 'hat' },
  { id: 'item-pet-cap', title: 'Boné Estiloso Street', description: 'Boné esportivo cheio de atitude na cor que quiser.', price: 16, icon: 'crown', category: 'roupas', supportsCustomColor: true, defaultColor: '#a855f7', purchased: false, slotType: 'hat' },
  { id: 'item-pet-beret', title: 'Boina Francesa Romântica', description: 'Boina parisiense delicada para encontros cheios de charme.', price: 17, icon: 'palette', category: 'roupas', supportsCustomColor: true, defaultColor: '#e11d48', purchased: false, slotType: 'hat' },
  { id: 'item-pet-party-hat', title: 'Chapeuzinho de Festa Estrelado', description: 'Chapéu festivo com pompom para comemorar cada dia juntos.', price: 14, icon: 'star', category: 'roupas', supportsCustomColor: true, defaultColor: '#ec4899', purchased: false, slotType: 'hat' },
  { id: 'item-pet-cowboy-hat', title: 'Chapéu de Cowboy Aventureiro', description: 'Chapéu sertanejo estiloso para o mascote mais valente.', price: 20, icon: 'star', category: 'roupas', supportsCustomColor: true, defaultColor: '#92400e', purchased: false, slotType: 'hat' },
  { id: 'item-pet-beanie', title: 'Gorrinho Quentinho de Tricô', description: 'Toca de lã macia com pompom para noites frias.', price: 15, icon: 'snow', category: 'roupas', supportsCustomColor: true, defaultColor: '#f472b6', purchased: false, slotType: 'hat' },
  { id: 'item-pet-wizard-hat', title: 'Chapéu de Mago das Estrelas', description: 'Chapéu encantado com detalhes dourados e magia do amor.', price: 24, icon: 'sparkles', category: 'roupas', supportsCustomColor: true, defaultColor: '#7e22ce', purchased: false, slotType: 'hat' },
  { id: 'item-cat-sunglasses', title: 'Óculos Aviador VIP Estiloso', description: 'Óculos escuros para o pet desfilar cheio de charme.', price: 18, icon: 'glasses', category: 'acessorios', supportsCustomColor: true, defaultColor: '#1e1b4b', purchased: false, slotType: 'glasses' },
  { id: 'item-pet-heart-glasses', title: 'Óculos de Coração', description: 'Armação romântica em formato de coração na cor que escolher.', price: 19, icon: 'glasses', category: 'acessorios', supportsCustomColor: true, defaultColor: '#ec4899', purchased: false, slotType: 'glasses' },
  { id: 'item-pet-round-glasses', title: 'Óculos Redondinhos Retrô', description: 'Armação delicada para um visual intelectual fofo.', price: 16, icon: 'glasses', category: 'acessorios', supportsCustomColor: true, defaultColor: '#fbbf24', purchased: false, slotType: 'glasses' },
  { id: 'item-cat-bowtie', title: 'Gravata Borboleta Elegante', description: 'Gravatinha borboleta personalizável para eventos de gala.', price: 15, icon: 'shirt', category: 'roupas', supportsCustomColor: true, defaultColor: '#a855f7', purchased: false, slotType: 'collar' },
  { id: 'item-pet-necktie', title: 'Gravata Social Executiva', description: 'Gravatinha clássica super charmosa e arrumadinha.', price: 16, icon: 'shirt', category: 'roupas', supportsCustomColor: true, defaultColor: '#be185d', purchased: false, slotType: 'collar' },
  { id: 'item-pet-heart-collar', title: 'Coleira com Pingente Coração', description: 'Coleira macia com medalhinha dourada em formato de coração.', price: 14, icon: 'heart', category: 'roupas', supportsCustomColor: true, defaultColor: '#e11d48', purchased: false, slotType: 'collar' },
  { id: 'item-pet-scarf', title: 'Cachecol Tricotado do Amor', description: 'Cachecol quentinho enrolado no pescoço do mascote.', price: 18, icon: 'shirt', category: 'roupas', supportsCustomColor: true, defaultColor: '#f472b6', purchased: false, slotType: 'collar' },
  { id: 'item-pet-pearls', title: 'Colar de Pérolas Reais', description: 'Colar delicado de pérolas cintilantes para ocasiões especiais.', price: 22, icon: 'sparkles', category: 'roupas', supportsCustomColor: true, defaultColor: '#fdf2f8', purchased: false, slotType: 'collar' },
  { id: 'item-pet-hoodie', title: 'Moletom do Casal Gabriel & Samella', description: 'Moletom quentinho com bordado de coração na cor que preferir.', price: 24, icon: 'shirt', category: 'roupas', supportsCustomColor: true, defaultColor: '#7e22ce', purchased: false, slotType: 'outfit' },
  { id: 'item-pet-dress', title: 'Vestidinho de Princesa', description: 'Vestido rodado com babados delicados e laço na cintura.', price: 26, icon: 'shirt', category: 'roupas', supportsCustomColor: true, defaultColor: '#f472b6', purchased: false, slotType: 'outfit' },
  { id: 'item-pet-tuxedo', title: 'Smoking de Gala Clássico', description: 'Traje completo de festa chique para noites inesquecíveis.', price: 28, icon: 'shirt', category: 'roupas', supportsCustomColor: true, defaultColor: '#1e1b4b', purchased: false, slotType: 'outfit' },
  { id: 'item-pet-pajamas', title: 'Pijama Estrelado Confortável', description: 'Conjuntinho confortável com estrelinhas para dormir bem.', price: 20, icon: 'moon', category: 'roupas', supportsCustomColor: true, defaultColor: '#312e81', purchased: false, slotType: 'outfit' },
  { id: 'item-pet-jacket', title: 'Jaqueta Streetwear Moderna', description: 'Jaquetinha estilosa com zíper dourado e cor livre.', price: 25, icon: 'shirt', category: 'roupas', supportsCustomColor: true, defaultColor: '#9333ea', purchased: false, slotType: 'outfit' },
  { id: 'item-pet-sweater', title: 'Suéter de Corações Tricô', description: 'Suéter macio perfeito para abraços quentinhos.', price: 22, icon: 'shirt', category: 'roupas', supportsCustomColor: true, defaultColor: '#fbcfe8', purchased: false, slotType: 'outfit' },
  { id: 'item-pet-tshirt', title: 'Camiseta Love 12/06', description: 'Camiseta casual estampada com o nosso amor.', price: 18, icon: 'shirt', category: 'roupas', supportsCustomColor: true, defaultColor: '#ec4899', purchased: false, slotType: 'outfit' },
  { id: 'item-pet-cape', title: 'Capa Real de Super-Pet', description: 'Capa esvoaçante e dourada para o guardião do amor.', price: 24, icon: 'crown', category: 'acessorios', supportsCustomColor: true, defaultColor: '#e11d48', purchased: false, slotType: 'accessory' },
  { id: 'item-cat-angel-wings', title: 'Asinhas de Anjo Cupido', description: 'Par de asinhas celestiais que batem suavemente nas costas do pet.', price: 28, icon: 'sparkles', category: 'acessorios', supportsCustomColor: true, defaultColor: '#f8fafc', purchased: false, slotType: 'accessory' },
  { id: 'item-pet-heart-backpack', title: 'Mochilinha de Coração', description: 'Mochila fofa em formato de coração para guardar bilhetinhos.', price: 20, icon: 'heart', category: 'acessorios', supportsCustomColor: true, defaultColor: '#f43f5e', purchased: false, slotType: 'accessory' },
  { id: 'item-pet-headphones', title: 'Fones de Ouvido Neon Music', description: 'Headset estiloso para o mascote curtir música.', price: 22, icon: 'music', category: 'acessorios', supportsCustomColor: true, defaultColor: '#ec4899', purchased: false, slotType: 'accessory' },

  // --- Enfeites da Árvore do Amor ---
  { id: 'item-tree-fairy-lights', title: 'Luzes de Fada Douradas', description: 'Cordão de microlâmpadas cintilantes que iluminam os galhos à noite.', price: 20, icon: 'sparkles', category: 'arvore', purchased: false, slotType: 'tree' },
  { id: 'item-tree-golden-apples', title: 'Maçãs Douradas do Amor', description: 'Frutos sagrados reluzentes que nascem entre os galhos da árvore.', price: 24, icon: 'star', category: 'arvore', purchased: false, slotType: 'tree' },
  { id: 'item-tree-swing', title: 'Balanço Romântico nos Galhos', description: 'Um balanço de madeira e flores pendurado suavemente no galho principal.', price: 26, icon: 'tree', category: 'arvore', purchased: false, slotType: 'tree' },
  { id: 'item-tree-lanterns', title: 'Lanternas Mágicas Flutuantes', description: 'Lanternas quentes douradas penduradas iluminando a copa em 360°.', price: 22, icon: 'lamp', category: 'arvore', purchased: false, slotType: 'tree' },
  { id: 'item-tree-crystals', title: 'Cristais de Quartzo Rosa', description: 'Cristais brilhantes brotando ao redor das raízes e pedras da árvore.', price: 21, icon: 'diamond', category: 'arvore', purchased: false, slotType: 'tree' },
  { id: 'item-tree-magic-butterfly', title: 'Borboleta Lilás Encantada', description: 'Uma borboleta luminosa que voa ao redor das folhas trazendo sorte.', price: 18, icon: 'sparkles', category: 'arvore', purchased: false, slotType: 'tree' },
  { id: 'item-tree-songbird', title: 'Passarinho Cantor do Amor', description: 'Um passarinho melodioso que pousa e canta nos galhos mais altos.', price: 22, icon: 'music', category: 'arvore', purchased: false, slotType: 'tree' },
  { id: 'item-tree-promise-ribbon', title: 'Fita Dourada de Promessas', description: 'Enfeita os galhos da árvore com fitas luminosas de eternidade.', price: 14, icon: 'award', category: 'arvore', purchased: false, slotType: 'tree' },

  // --- Molduras das Fotos ---

  // --- Temas & Efeitos Visuais ---

  // --- Casa dos Sonhos 3D (Catálogo Completo & Categorizado) ---
  ...HOUSE_STORE_ITEMS,

  // --- Aquário Mágico 3D ---
  { id: 'item-aqua-seahorse', title: 'Cavalo-marinho', description: 'Criatura encantada que dança delicadamente entre os corais.', price: 24, icon: 'aqua', category: 'aquario', purchased: false, slotType: 'aquarium-fish', targetId: 'seahorse' },
  { id: 'item-aqua-jellyfish', title: 'Água-Viva Bioluminescente', description: 'Flutua em ondas rosadas e violetas iluminando o aquário à noite.', price: 32, icon: 'aqua', category: 'aquario', purchased: false, slotType: 'aquarium-fish', targetId: 'jellyfish' },
  { id: 'item-aqua-koi', title: 'Carpa Koi', description: 'Peixe oriental elegante símbolo de amor e harmonia eterna.', price: 28, icon: 'aqua', category: 'aquario', purchased: false, slotType: 'aquarium-fish', targetId: 'koifish' },
  { id: 'item-aqua-ship', title: 'Navio Miniatura Submerso', description: 'Navio fantástico com velas em miniatura no fundo do aquário.', price: 30, icon: 'aqua', category: 'aquario', purchased: false, slotType: 'aquarium-decor', targetId: 'ship' },
  { id: 'item-aqua-crystal', title: 'Cristal Atlante Luminoso', description: 'Aglomerado de cristais azuis e magenta que brilha sob a água.', price: 24, icon: 'diamond', category: 'aquario', purchased: false, slotType: 'aquarium-decor', targetId: 'crystal' },

  // --- Trajes Sazonais Exclusivos para Mascotes ---
];

// Initial Virtual Pet State (Zeroed progress; user chooses pet name & custom colors)
export const INITIAL_KITTEN: KittenState = {
  name: '',
  petType: 'cat',
  mood: 'feliz',
  happiness: 60,
  hunger: 55,
  thirst: 55,
  energy: 75,
  hygiene: 70,
  fun: 55,
  affectionLevel: 0,
  petCount: 0,
  isSleeping: false,
  isBathing: false,
  isEating: false,
  isDrinking: false,
  isPlayMode: false,
  level: 1,
  xp: 0,
  maxXp: 100,
  equippedHat: '',
  equippedAccessory: '',
  equippedOutfit: '',
  equippedCollar: '',
  equippedGlasses: '',
  ownedPets: ['cat'],
  deadPets: [],
  customNames: {},
  petColors: {},
  petPartColors: {},
  accessoryColors: {},
  cooldowns: {},
};

// Chat começa 100% vazio; apenas mensagens reais enviadas no Chat do Casal aparecem
export const INITIAL_CHAT_MESSAGES: ChatMessage[] = [];

// Initial Easter Eggs list (Balanced 2 to 5 diamonds)
export const INITIAL_EASTER_EGGS: EasterEgg[] = [
  {
    id: 'egg-time-heart',
    title: 'Coração do Tempo',
    description: 'Clique no coração flutuante do contador de dias na tela inicial.',
    rewardCoins: 2,
    discovered: false,
  },
  {
    id: 'egg-kitten-nose',
    title: 'Focinho do Mascote',
    description: 'Dê um toque no narizinho do mascote virtual na aba de Mascotes.',
    rewardCoins: 2,
    discovered: false,
  },
  {
    id: 'egg-passcode-love',
    title: 'Código Secreto do Amor',
    description: 'Digite a data do nosso aniversário (120623) nas configurações.',
    rewardCoins: 4,
    discovered: false,
  },
  {
    id: 'egg-konami-love',
    title: 'Dança dos Corações',
    description: 'Clique 5 vezes seguidas na logo "Nosso Mundo" no cabeçalho.',
    rewardCoins: 4,
    discovered: false,
  },
  {
    id: 'egg-photo-12',
    title: 'Memória Especial #12',
    description: 'Abra a foto #12 na Galeria de Memórias para ver um segredo.',
    rewardCoins: 5,
    discovered: false,
  },
  {
    id: 'egg-vinyl-spin',
    title: 'Disco Encantado',
    description: 'Toque no disco de vinil girando na tela de música.',
    rewardCoins: 3,
    discovered: false,
  },
  {
    id: 'egg-tree-fruit',
    title: 'Fruto Dourado',
    description: 'Colha um fruto maduro na Árvore do Amor.',
    rewardCoins: 4,
    discovered: false,
  },
  {
    id: 'egg-store-gift',
    title: 'Caixa de Mimos',
    description: 'Toque no ícone de presente no topo da Loja.',
    rewardCoins: 2,
    discovered: false,
  },
  {
    id: 'egg-chest',
    title: 'Baú de Surpresas do Início',
    description: 'Abriu o Baú de Surpresas de 24h na tela inicial.',
    rewardCoins: 3,
    discovered: false,
  },
];

// Light Cooldowns for Pet Care, Tree Care & 24h Daily Wheel / Mystery Chest
export const COOLDOWN_MS = {
  pet_pet: 5 * 60 * 1000,
  pet_water: 5 * 60 * 1000,
  pet_play: 6 * 60 * 1000,
  pet_dance: 6 * 60 * 1000,
  pet_feed: 8 * 60 * 1000,
  pet_sleep: 10 * 60 * 1000,
  pet_bath: 12 * 60 * 1000,
  tree_sun: 8 * 60 * 1000,
  tree_water: 10 * 60 * 1000,
  tree_ribbon: 10 * 60 * 1000,
  tree_prune: 12 * 60 * 1000,
  tree_fruit: 15 * 60 * 1000,
  wheel_spin: 24 * 60 * 60 * 1000,
  mystery_chest: 24 * 60 * 60 * 1000,
} as const;

export const INITIAL_TIME_CAPSULES: TimeCapsuleItem[] = [
  {
    id: 'capsule-natal-2028',
    title: 'Natal de 5+ Anos Juntos',
    message:
      'Minha Samella, se estamos abrindo esta cápsula juntos hoje, quero que você lembre de cada passo lindo que demos desde 12 de Junho de 2023. Você continua sendo a melhor escolha da minha vida inteira. Eu te amo além do tempo!',
    unlockDate: '2028-12-25',
    author: 'Gabriel',
    createdAt: '2025-06-12',
  },
  {
    id: 'capsule-aniversario-4anos',
    title: 'Nosso Dia 12 de Junho Especial',
    message:
      'Mais um ano celebrando o dia em que nossos caminhos se tornaram um só. Obrigado por cada risada, cada abraço nos dias difíceis e por construir nosso mundo com tanto carinho.',
    unlockDate: '2027-06-12',
    author: 'Gabriel',
    createdAt: '2025-06-12',
  },
];

export const LEGACY_ARCHIVE_GOALS: CoupleGoal[] = [
  { id: 'goal-1', title: 'Fazer uma viagem romântica só nós dois', category: 'Viagens', icon: 'compass', completed: false, priority: 'alta' },
  { id: 'goal-2', title: 'Assistir ao pôr do sol abraçadinhos na praia', category: 'Momentos', icon: 'sun', completed: false, priority: 'alta' },
  { id: 'goal-3', title: 'Montar nosso álbum físico com fotos favoritas', category: 'Memórias', icon: 'camera', completed: false, priority: 'media' },
  { id: 'goal-4', title: 'Cozinhar um jantar especial à luz de velas juntos', category: 'Casa', icon: 'coffee', completed: false, priority: 'media' },
  { id: 'goal-5', title: 'Fazer um piquenique no parque em um domingo', category: 'Encontros', icon: 'heart', completed: false, priority: 'suave' },
  { id: 'goal-6', title: 'Escolher e decorar o nosso cantinho do amor', category: 'Futuro', icon: 'house', completed: false, priority: 'alta' },
  { id: 'goal-7', title: 'Ir a um show ou evento para cantar nossa música', category: 'Momentos', icon: 'music', completed: false, priority: 'media' },
  { id: 'goal-8', title: 'Olhar as estrelas longe das luzes da cidade', category: 'Momentos', icon: 'moon', completed: false, priority: 'suave' },
];

// Controlled Reset: Wishlist starts completely clean so Gabriel & Samella add real shared dreams
export const INITIAL_COUPLE_GOALS: CoupleGoal[] = [];

export const INITIAL_CALENDAR_EVENTS: CalendarEvent[] = [
  {
    id: 'cal-anniversary-1206',
    title: 'Nosso Aniversário de Namoro ♡',
    date: '2023-06-12',
    category: 'aniversario',
    color: 'pink',
    notes: 'O dia em que a nossa história começou — para comemorar todos os anos juntos (e Dia dos Namorados no Brasil)!',
    isAnnualRecurring: true,
    createdBy: 'Gabriel',
    createdAt: '2023-06-12',
  },
  {
    id: 'cal-bday-gabriel',
    title: 'Aniversário do Gabriel (09/04) ♡',
    date: '2000-04-09',
    category: 'aniversario',
    color: 'purple',
    notes: 'Dia de celebrar a vida do Gabriel com muito amor e abraços apertados!',
    isAnnualRecurring: true,
    createdBy: 'Samella',
    createdAt: '2023-06-12',
  },
  {
    id: 'cal-bday-samella',
    title: 'Aniversário da Samella (24/12) ♡',
    date: '2000-12-24',
    category: 'aniversario',
    color: 'rose',
    notes: 'O maior presente de Natal do mundo nasceu nesse dia: minha Samella!',
    isAnnualRecurring: true,
    createdBy: 'Gabriel',
    createdAt: '2023-06-12',
  },
  {
    id: 'cal-ano-novo',
    title: 'Ano Novo Juntinhos',
    date: '2024-01-01',
    category: 'especial',
    color: 'amber',
    notes: 'Mais um ano inteiro de planos, bênçãos e conquistas lado a lado.',
    isAnnualRecurring: true,
    createdBy: 'Gabriel',
    createdAt: '2023-06-12',
  },
  {
    id: 'cal-valentine',
    title: 'Valentine\'s Day (Amor Sem Fronteiras)',
    date: '2024-02-14',
    category: 'especial',
    color: 'pink',
    notes: 'Mais um pretexto gostoso para trocar declarações e mimos especiais.',
    isAnnualRecurring: true,
    createdBy: 'Gabriel',
    createdAt: '2023-06-12',
  },
  {
    id: 'cal-dia-mulher',
    title: 'Dia Internacional da Mulher',
    date: '2024-03-08',
    category: 'especial',
    color: 'rose',
    notes: 'Celebrando a mulher incrível, forte e maravilhosa que é a Samella.',
    isAnnualRecurring: true,
    createdBy: 'Gabriel',
    createdAt: '2023-06-12',
  },
  {
    id: 'cal-dia-beijo',
    title: 'Dia do Beijo',
    date: '2024-04-13',
    category: 'encontro',
    color: 'pink',
    notes: 'Proibido passar esse dia sem dezenas de beijos apaixonados!',
    isAnnualRecurring: true,
    createdBy: 'Gabriel',
    createdAt: '2023-06-12',
  },
  {
    id: 'cal-halloween',
    title: 'Noite de Halloween Mágica',
    date: '2024-10-31',
    category: 'especial',
    color: 'purple',
    notes: 'Modo Halloween encantado ativado automaticamente na nossa casa e na tela inicial.',
    isAnnualRecurring: true,
    createdBy: 'Gabriel',
    createdAt: '2023-06-12',
  },
  {
    id: 'cal-natal',
    title: 'Noite de Natal em Família',
    date: '2024-12-25',
    category: 'especial',
    color: 'emerald',
    notes: 'Neve mágica, árvore iluminada e paz ao lado de quem amamos.',
    isAnnualRecurring: true,
    createdBy: 'Gabriel',
    createdAt: '2023-06-12',
  },
  {
    id: 'cal-reveillon',
    title: 'Véspera de Ano Novo (Réveillon)',
    date: '2024-12-31',
    category: 'especial',
    color: 'sky',
    notes: 'Contagem regressiva abraçadinhos para o novo ciclo.',
    isAnnualRecurring: true,
    createdBy: 'Gabriel',
    createdAt: '2023-06-12',
  },
];

export const INITIAL_DAILY_WHEEL: DailyWheelState = {
  lastSpinAt: 0,
  totalSpins: 0,
};

// --- AQUÁRIO MÁGICO 3D CATALOGS ---
export const AQUARIUM_SPECIES_CATALOG: AquariumSpeciesInfo[] = [
  {
    id: 'clownfish',
    name: 'Peixe-palhaço',
    rarity: 'comum',
    colorHex: '#f97316',
    accentHex: '#ffffff',
    scale: 1,
    unlockedByDefault: true,
    description: 'Alegre e brincalhão, adora nadar perto dos corais cor-de-rosa.',
  },
  {
    id: 'betta',
    name: 'Peixe Betta',
    rarity: 'raro',
    colorHex: '#a855f7',
    accentHex: '#f472b6',
    scale: 1.05,
    unlockedByDefault: true,
    description: 'Nadadeiras esvoaçantes dignas da realeza do oceano.',
  },
  {
    id: 'angelfish',
    name: 'Acará-bandeira',
    rarity: 'comum',
    colorHex: '#facc15',
    accentHex: '#0f172a',
    scale: 1.15,
    unlockedByDefault: true,
    description: 'Desliza serenamente exibindo listras elegantes.',
  },
  {
    id: 'koifish',
    name: 'Carpa Koi',
    rarity: 'raro',
    colorHex: '#fb7185',
    accentHex: '#fef3c7',
    scale: 1.25,
    unlockedByDefault: false,
    description: 'Símbolo de perseverança e amor duradouro.',
  },
  {
    id: 'seahorse',
    name: 'Cavalo-marinho',
    rarity: 'raro',
    colorHex: '#fbbf24',
    accentHex: '#fde68a',
    scale: 0.95,
    unlockedByDefault: false,
    description: 'Paira suavemente como um pequeno guardião encantado.',
  },
  {
    id: 'jellyfish',
    name: 'Água-viva',
    rarity: 'lendario',
    colorHex: '#e879f9',
    accentHex: '#38bdf8',
    scale: 1.15,
    unlockedByDefault: false,
    description: 'Pulsa luz neon lilás e turquesa na água profunda.',
  },
  {
    id: 'shark',
    name: 'Tubarão',
    rarity: 'lendario',
    colorHex: '#38bdf8',
    accentHex: '#f8fafc',
    scale: 1.55,
    linkedPetType: 'shark',
    unlockedByDefault: false,
    description: 'Aparece automaticamente quando adotado na aba Mascotes!',
  },
  {
    id: 'dolphin',
    name: 'Golfinho',
    rarity: 'lendario',
    colorHex: '#22d3ee',
    accentHex: '#f0fdfa',
    scale: 1.65,
    linkedPetType: 'dolphin',
    unlockedByDefault: false,
    description: 'Salta e gira feliz quando adotado na aba Mascotes!',
  },
  {
    id: 'whale',
    name: 'Baleia-azul',
    rarity: 'mitico',
    colorHex: '#60a5fa',
    accentHex: '#e0f2fe',
    scale: 2.1,
    linkedPetType: 'whale',
    unlockedByDefault: false,
    description: 'Guardiã majestosa dos mares do Nosso Mundo.',
  },
];

export const AQUARIUM_DECOR_CATALOG: AquariumDecorInfo[] = [
  {
    id: 'coral',
    name: 'Recife de corais',
    description: 'Corais coloridos que abrigam peixinhos.',
    unlockedByDefault: true,
    accentHex: '#f472b6',
  },
  {
    id: 'castle',
    name: 'Castelo de Pérolas',
    description: 'Miniatura de castelo medieval com uma pérola brilhante.',
    unlockedByDefault: true,
    accentHex: '#c084fc',
  },
  {
    id: 'ship',
    name: 'Navio Miniatura Submerso',
    description: 'Navio antigo de madeira explorado pelos peixes.',
    unlockedByDefault: false,
    accentHex: '#b45309',
  },
  {
    id: 'crystal',
    name: 'Cristal Atlante Luminoso',
    description: 'Cristais mágicos que irradiam luz turquesa.',
    unlockedByDefault: false,
    accentHex: '#22d3ee',
  },
];

export const INITIAL_AQUARIUM_STATE: AquariumState = {
  waterClarity: 92,
  fishHunger: 78,
  lightMode: 'bioluminescent',
  bubblesActive: true,
  unlockedFishIds: AQUARIUM_SPECIES_CATALOG.filter((f) => f.unlockedByDefault).map((f) => f.id),
  activeFishIds: AQUARIUM_SPECIES_CATALOG.filter((f) => f.unlockedByDefault).map((f) => f.id),
  unlockedDecorIds: AQUARIUM_DECOR_CATALOG.filter((d) => d.unlockedByDefault).map((d) => d.id),
  activeDecorIds: AQUARIUM_DECOR_CATALOG.filter((d) => d.unlockedByDefault).map((d) => d.id),
  feedCount: 0,
};

// --- EVENTOS SAZONAIS & MISSÕES INTEGRADAS ---
export const INITIAL_SEASONAL_STATE: SeasonalState = {
  mode: 'auto',
  previewEvent: 'normal',
  claimedProps: [],
  memoriesSeen: [],
};

export const INTEGRATED_MISSIONS_CATALOG: IntegratedMission[] = [
  {
    id: 'mis-two-way-letter',
    title: 'Correspondência do Coração',
    description: 'Envie 1 carta verdadeira de Gabriel para Samella ou de Samella para Gabriel.',
    category: 'casal',
    rewardCoins: 4,
    targetCount: 1,
  },
  {
    id: 'mis-wishlist-dream',
    title: 'Construindo Sonhos Reais',
    description: 'Adicione pelo menos 1 desejo novo na Lista de Desejos do casal.',
    category: 'casal',
    rewardCoins: 4,
    targetCount: 1,
  },
  {
    id: 'mis-house-decorator',
    title: 'Anfitriões da Casa dos Sonhos',
    description: 'Explore e decore cômodos da Casa dos Sonhos 3D (visite 2 vezes).',
    category: 'casa',
    rewardCoins: 6,
    rewardUnlockLabel: '+ Estante Encantada como presente especial',
    targetCount: 2,
  },
  {
    id: 'mis-aquarium-keeper',
    title: 'Guardiões do Aquário Mágico',
    description: 'Alimente os peixinhos do Aquário Mágico 3 vezes.',
    category: 'aquario',
    rewardCoins: 5,
    rewardUnlockLabel: '+ Brilho na Água',
    targetCount: 3,
  },
  {
    id: 'mis-virtual-photo',
    title: 'Fotógrafos do Nosso Universo',
    description: 'Tire 1 foto usando a Câmera Virtual na Casa, Aquário, Mascote ou Árvore.',
    category: 'casal',
    rewardCoins: 5,
    targetCount: 1,
  },
  {
    id: 'mis-christmas-spirit',
    title: 'Magia de Natal no Contador',
    description: 'Encontre o Papai Noel no topo do contador durante a temporada de Natal.',
    category: 'sazonal',
    rewardCoins: 8,
    targetCount: 1,
    seasonalOnly: 'natal',
  },
  {
    id: 'mis-halloween-secret',
    title: 'Caça às Abóboras Místicas',
    description: 'Toque em uma abóbora iluminada durante o evento de Halloween.',
    category: 'sazonal',
    rewardCoins: 8,
    targetCount: 1,
    seasonalOnly: 'halloween',
  },
  {
    id: 'mis-valentines-bloom',
    title: 'Chuva de Pétalas Apaixonadas',
    description: 'Celebre o Dia dos Namorados resgatando o mimo da rosa encantada.',
    category: 'sazonal',
    rewardCoins: 10,
    targetCount: 1,
    seasonalOnly: 'namorados',
  },
];

export const INITIAL_MISSIONS_STATE: MissionsState = {
  claimedIds: [],
  virtualSnapshotsTaken: 0,
  houseVisits: 0,
  aquariumFeeds: 0,
  twoWayLettersSent: 0,
};


