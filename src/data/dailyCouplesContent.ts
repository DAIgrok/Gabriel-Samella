export interface DailyQuestionDef {
  id: string;
  text: string;
}

export interface DailyPhotoPromptDef {
  id: string;
  text: string;
  hint: string;
  rewardCoins: number;
  rewardXp: number;
}

export const DAILY_QUESTIONS_POOL: DailyQuestionDef[] = [
  { id: 'dq-01', text: 'Qual foi o momento mais engraçado que a gente viveu recentemente?' },
  { id: 'dq-02', text: 'Se a gente fosse comer agora no Mc, açaí ou padaria, o que você ia pedir?' },
  { id: 'dq-03', text: 'Qual música tocou esses dias que te fez lembrar de mim na hora?' },
  { id: 'dq-04', text: 'Qual mania minha você acha engraçada ou fofa?' },
  { id: 'dq-05', text: 'Qual foi a melhor parte do seu dia de hoje até agora?' },
  { id: 'dq-06', text: 'Se hoje desse pra assistir um filme no sofá, qual seria o gênero?' },
  { id: 'dq-07', text: 'O que te deixou mais feliz essa semana?' },
  { id: 'dq-08', text: 'Qual apelido ou frase nossa te faz rir toda vez?' },
  { id: 'dq-09', text: 'Qual lugar daqui da região você tá com vontade de ir comigo logo?' },
  { id: 'dq-10', text: 'O que você mais gosta quando a gente fica conversando sem perceber a hora passar?' },
  { id: 'dq-11', text: 'Qual foi o detalhe de hoje que te lembrou de mim?' },
  { id: 'dq-12', text: 'Se a gente pudesse ganhar um vale agora, você ia querer lanche, cinema ou dengo?' },
  { id: 'dq-13', text: 'Qual é a foto nossa que você mais gosta e por quê?' },
  { id: 'dq-14', text: 'Que coisa simples que eu faço que ganha seu coração?' },
  { id: 'dq-15', text: 'Qual sobremesa ou doce você dividiria comigo hoje?' },
  { id: 'dq-16', text: 'Qual foi a risada mais gostosa que a gente já deu junto?' },
  { id: 'dq-17', text: 'Se fosse pra mandar uma mensagem pro nosso eu de daqui a 1 ano, o que diria?' },
  { id: 'dq-18', text: 'O que você gosta de fazer quando a gente tá de boa sem gastar nada?' },
  { id: 'dq-19', text: 'Qual cor ou roupa minha você mais acha bonita?' },
  { id: 'dq-20', text: 'Qual foi a conversa mais marcante que a gente teve?' },
  { id: 'dq-21', text: 'Qual pizza ou esfiha você escolheria pra gente dividir hoje?' },
  { id: 'dq-22', text: 'O que te faz sentir mais segura e tranquila comigo?' },
  { id: 'dq-23', text: 'Se você pudesse repetir um dia nosso inteiro, qual seria?' },
  { id: 'dq-24', text: 'Que música você quer muito colocar na Trilha da Semana?' },
  { id: 'dq-25', text: 'Qual é a coisa que você mais quer viver comigo ainda esse ano?' },
  { id: 'dq-26', text: 'Qual brincadeira ou piada nossa nunca perde a graça?' },
  { id: 'dq-27', text: 'O que você sente quando a gente se encontra rápido mesmo que seja por poucos minutos?' },
  { id: 'dq-28', text: 'Complete a frase: "O melhor de namorar meu vizinho é..."' },
];

export const DAILY_PHOTO_CHALLENGES_POOL: DailyPhotoPromptDef[] = [
  { id: 'pc-01', text: 'Tire uma foto do céu agora', hint: 'Mostre o céu pela janela, portão ou rua', rewardCoins: 20, rewardXp: 65 },
  { id: 'pc-02', text: 'Algo rosa ou roxo perto de você', hint: 'Pode ser objeto, roupa, caderno ou parede', rewardCoins: 18, rewardXp: 60 },
  { id: 'pc-03', text: 'Um carro ou moto na rua', hint: 'Aponte a câmera pra rua e registre um passando ou parado', rewardCoins: 22, rewardXp: 70 },
  { id: 'pc-04', text: 'O que você está bebendo ou comendo agora', hint: 'Copo de água, suco, café, lanche ou fruta', rewardCoins: 18, rewardXp: 60 },
  { id: 'pc-05', text: 'Seu tênis, chinelo ou sapato agora', hint: 'Vale foto dos pés onde você está', rewardCoins: 15, rewardXp: 55 },
  { id: 'pc-06', text: 'Uma árvore, planta ou flor por perto', hint: 'No quintal, na janela ou na calçada', rewardCoins: 18, rewardXp: 60 },
  { id: 'pc-07', text: 'Algo amarelo ou dourado', hint: 'Procure rapidinho qualquer coisa dessa cor', rewardCoins: 18, rewardXp: 60 },
  { id: 'pc-08', text: 'O lugar onde você está sentada ou deitada agora', hint: 'Cama, sofá, cadeira ou banco', rewardCoins: 16, rewardXp: 55 },
  { id: 'pc-09', text: 'Algo azul perto de você', hint: 'Pode ser tecido, tampa, caderno ou o céu', rewardCoins: 18, rewardXp: 60 },
  { id: 'pc-10', text: 'Sua mão fazendo um coração ou joinha', hint: 'Mostre a mão claramente na câmera', rewardCoins: 20, rewardXp: 65 },
  { id: 'pc-11', text: 'Uma luz, lâmpada ou janela acesa', hint: 'Qualquer ponto de luz de onde você estiver', rewardCoins: 16, rewardXp: 55 },
  { id: 'pc-12', text: 'Um caderno, livro ou caneta', hint: 'Qualquer coisa de estudar ou escrever', rewardCoins: 18, rewardXp: 60 },
  { id: 'pc-13', text: 'Algo vermelho bem visível', hint: 'Objeto, embalagem, roupa ou detalhe vermelho', rewardCoins: 18, rewardXp: 60 },
  { id: 'pc-14', text: 'A rua, muro ou telhado visto da sua casa', hint: 'Mostre um pedacinho de Parelheiros aí de onde tá', rewardCoins: 22, rewardXp: 70 },
  { id: 'pc-15', text: 'Um fone de ouvido, controle ou carregador', hint: 'Coisa que a gente sempre usa todo dia', rewardCoins: 16, rewardXp: 55 },
  { id: 'pc-16', text: 'Algo verde ao seu redor', hint: 'Planta, objeto, roupa ou embalagem verde', rewardCoins: 18, rewardXp: 60 },
  { id: 'pc-17', text: 'Seu sorriso agora (selfie rápida)', hint: 'Vire pra câmera frontal e sorria ♡', rewardCoins: 25, rewardXp: 80 },
  { id: 'pc-18', text: 'Um espelho ou reflexo', hint: 'Pode ser no espelho, vidro ou janela', rewardCoins: 18, rewardXp: 60 },
  { id: 'pc-19', text: 'Algo bem pequeno na palma da sua mão', hint: 'Chave, anel, tampinha, brinco ou moeda', rewardCoins: 20, rewardXp: 65 },
  { id: 'pc-20', text: 'A porta ou portão mais perto de você', hint: 'Vale a porta do quarto ou portão da rua', rewardCoins: 15, rewardXp: 55 },
  { id: 'pc-21', text: 'Algo branco ou preto', hint: 'Qualquer objeto bem visível dessas cores', rewardCoins: 15, rewardXp: 55 },
];

function dateKeyHash(dateKey: string, salt = 0): number {
  let h = salt + 17;
  for (let i = 0; i < dateKey.length; i++) {
    h = (h * 31 + dateKey.charCodeAt(i)) >>> 0;
  }
  return h;
}

export function getDailyQuestionForDate(dateKey: string): DailyQuestionDef {
  const idx = dateKeyHash(dateKey, 7) % DAILY_QUESTIONS_POOL.length;
  return DAILY_QUESTIONS_POOL[idx];
}

export function getDailyPhotoChallengeForDate(dateKey: string): DailyPhotoPromptDef {
  const idx = dateKeyHash(dateKey, 41) % DAILY_PHOTO_CHALLENGES_POOL.length;
  return DAILY_PHOTO_CHALLENGES_POOL[idx];
}
