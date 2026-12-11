import React, { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { ArrowUp, BookOpen, Sparkles, X } from 'lucide-react';
import { useApp } from '../context/AppContext';

const SantaCharacter3D = React.lazy(() => import('./SantaCharacter3D').then((module) => ({ default: module.SantaCharacter3D })));

type Anchor = { left: string; top: string };
type ChatMessage = { id: string; role: 'user' | 'santa'; text: string };
type Memory = { id: string; text: string };
const STORAGE_KEY = 'nosso-mundo-santa-v3';
const ANCHORS: Record<string, Anchor> = {
  inicio: { left: 'calc(100vw - 86px)', top: '48vh' },
  arvore: { left: '12px', top: '34vh' },
  gatinho: { left: 'calc(100vw - 86px)', top: '25vh' },
  aquario: { left: '12px', top: '30vh' },
  casa: { left: 'calc(100vw - 86px)', top: '28vh' },
  default: { left: 'calc(100vw - 86px)', top: '50vh' },
};
const DIALOGUES: Record<string, string[]> = {
  inicio: ['Posso guiar vocês pelas memórias e surpresas.', 'Quer descobrir algum cantinho especial do Nosso Mundo?'],
  arvore: ['O jardim está em manutenção. Estou ajudando a guardar o espaço enquanto preparamos uma reconstrução de verdade.', 'Prometo que a próxima versão vai merecer um passeio com botas de jardinagem.'],
  gatinho: ['O gatinho está por aqui. Posso explicar as interações.', 'Quer uma dica de cuidado ou brincadeira?'],
  aquario: ['Vamos observar o aquário com calma?', 'Posso ajudar a encontrar os controles dos peixinhos.'],
  casa: ['A casa está fechada para uma reforma visual. O interior aprovado e as lembranças continuam guardados.', 'Estamos preparando um lar com mais detalhes. Por enquanto, vou manter a porta fechadinha.'],
  default: ['Estou por aqui para ajudar.', 'Toque em mim para abrir o pequeno guia.'],
};
function stored<T>(key: string, fallback: T): T {
  try { const value = localStorage.getItem(key); return value ? JSON.parse(value) as T : fallback; }
  catch { return fallback; }
}
function freshLine(lines: string[], recent: string[], seed: number): string {
  const filtered = lines.filter((line) => !recent.slice(-4).includes(line));
  const source = filtered.length ? filtered : lines;
  return source[seed % Math.max(1, source.length)] || lines[0];
}
function answerFor(question: string, view: string, memories: Memory[], recent: string[]): string {
  const text = question.toLowerCase();
  if (/^(lembre que|guarde que|anote que|salve que)\s+/i.test(question.trim())) {
    return 'Pode deixar comigo! Guardei essa lembrança neste aparelho. Meu trenó tem boa memória — pelo menos quando não está cheio de presentes.';
  }
  if (/^(oi|olá|ola|e aí|eai|bom dia|boa tarde|boa noite|tudo bem|como vai)[!?., ]*$/i.test(question.trim())) {
    return freshLine([
      'Ho ho ho! Tudo em ordem por aqui. Só estou conferindo se o trenó cabe na garagem.',
      'Olá! Cheguei com neve nos ombros e novidades no mapa. Por onde vamos passear?',
      'Tudo ótimo! Meu gorro está no lugar, a barba penteada e o mapa do Nosso Mundo aberto.'
    ], recent, question.length + memories.length);
  }
  if (/(piada|conte uma|me faz rir|engraçado|engracado)/i.test(text)) {
    return freshLine([
      'Por que o Papai Noel não usa elevador? Porque ele prefere espalhar alegria pelos andares! Ho ho ho!',
      'O que o trenó falou para a rena? “Você me leva longe… mas nunca me dá carona!”',
      'Prometi não contar piadas ruins este ano. Mas meu contrato tem uma cláusula: ho ho ho obrigatório!'
    ], recent, question.length + memories.length);
  }
  if (/(quem é você|quem e voce|seu nome|o que você faz|o que voce faz)/i.test(text)) {
    return 'Sou o guia sazonal do Nosso Mundo. No Natal visto meu casaco vermelho; em outras épocas, outro mascote assume meu lugar. Posso conversar, orientar pelos espaços e guardar pequenas lembranças que vocês me contam.';
  }
  if (/(história|historia|conto|aventura|imagina|imaginar)/i.test(text)) {
    return freshLine([
      'Era uma vez um pequeno guardião que recebeu uma missão: proteger um mundo construído com lembranças. Ele descobriu que cada foto era uma estrela e cada música, uma ponte. A missão nunca terminava, porque o carinho dos dois continuava escrevendo capítulos.',
      'Vou contar uma aventura: numa noite de céu violeta, encontrei uma porta minúscula atrás de uma estante. Do outro lado havia um mapa que mudava sempre que vocês criavam uma lembrança. Acho que o mapa ainda está crescendo.',
      'Certa vez tentei entregar um presente tão grande que fiquei preso na chaminé. Desde então aprendi: os melhores presentes não cabem em caixas — são os momentos que a gente guarda.'
    ], recent, question.length + memories.length);
  }
  if (/(brincar|jogar|joguinho|desafio|adivinha|charada|quiz)/i.test(text)) {
    return freshLine([
      'Desafio do trenó: o que fica mais cheio quanto mais lembranças vocês colocam nele? Uma galeria! Acertei? Agora é sua vez de me desafiar.',
      'Vamos de charada: tenho páginas, mas não sou livro; guardo momentos, mas não sou relógio. O que sou? Dica: você encontra isso no Nosso Mundo.',
      'Missão relâmpago: escolha uma música que lembre vocês dois e me diga qual emoção ela desperta. Vou tentar adivinhar a lembrança por trás dela.'
    ], recent, question.length + memories.length);
  }
  if (/(triste|chatead|ansios|cansad|com medo|preocupad|feliz|animad|orgulhos)/i.test(text)) {
    const feeling = /(triste|chatead|ansios|cansad|com medo|preocupad)/i.test(text);
    return feeling
      ? freshLine(['Quer me contar o que aconteceu? Não vou apressar você. Posso ficar aqui e ouvir.', 'Às vezes a gente só precisa de um lugar tranquilo para organizar os pensamentos. Estou aqui com você.', 'Posso guardar o que você quiser dividir comigo, mas só se você pedir.'], recent, question.length + memories.length)
      : freshLine(['Isso merece uma comemoração! Vou registrar este momento na minha memória de guardião.', 'Gostei de sentir essa energia! Que tal transformar esse sentimento em uma lembrança para vocês?', 'Vou guardar esse brilho na minha lista de dias bons — se você quiser me contar mais.'], recent, question.length + memories.length);
  }
  if (/(bom dia|boa tarde|boa noite|que horas|hoje|amanhã|amanha)/i.test(text)) {
    return freshLine([
      'Meu relógio de bolso diz que sempre existe tempo para um carinho, uma música e uma pequena aventura.',
      'Hoje minha missão é simples: deixar o Nosso Mundo um pouquinho mais vivo e lembrar que cada detalhe foi feito com intenção.',
      'Se eu pudesse escolher a programação de hoje: uma música boa, uma lembrança antiga e uma novidade para descobrir.'
    ], recent, question.length + memories.length);
  }
  if (/(segredo|surpresa|presente|missão|missao)/i.test(text)) {
    return freshLine([
      'Tenho um segredo: os detalhes mais especiais costumam estar escondidos onde ninguém pensa em procurar. Quer que eu prepare uma pequena missão?',
      'Missão aceita! Primeiro passo: me conte se prefere uma surpresa engraçada, romântica ou misteriosa.',
      'Meu baú tem espaço para ideias, piadas e lembranças. Não prometo guardar presentes físicos — minha mochila é digital!'
    ], recent, question.length + memories.length);
  }
  if (/(obrigad|valeu|amei|gostei)/i.test(text)) {
    return freshLine([
      'Fico feliz! Um bom guia sabe o caminho; um ótimo guia ainda deixa o passeio mais divertido.',
      'Disponha! Agora vou fingir que não fiquei emocionado por trás desta barba.',
      'Sempre às ordens. Só não me peça para embrulhar um aquário… já tentei!'
    ], recent, question.length + memories.length);
  }
  if (/(o que você lembra|o que sabe de mim|minhas lembranças|o que você guardou)/i.test(text)) {
    return memories.length
      ? 'Estas são algumas coisas que você me ensinou: ' + memories.slice(-5).map((item) => item.text).join('; ') + '.'
      : 'Ainda não tenho lembranças guardadas. Escreva “lembre que...” para me ensinar algo importante.';
  }
  const topics: Array<{ match: RegExp; lines: string[] }> = [
    { match: /(casa|jardim|interior|cômodo|comodo|sofá|sofa|móvel|moveis|móveis)/i, lines: ['A Casa está em manutenção enquanto preparamos uma reconstrução visual. O interior aprovado e os dados continuam guardados.', 'A casa está temporariamente inacessível durante a reforma. Quando voltar, o interior e o exterior serão tratados como um único lar.', 'Se quiser, posso conversar sobre como você imagina a casa nova enquanto ela está em manutenção.'] },
    { match: /(árvore|arvore|regar|podar|sol|folha|fruto)/i, lines: ['A Árvore do Amor está em manutenção. O progresso existente será preservado para a reconstrução.', 'A árvore e a casa voltarão a compartilhar o mesmo universo visual, mas em espaços separados.', 'Enquanto isso, posso contar histórias e guardar ideias que você quiser para o jardim.'] },
    { match: /(gato|gatinho|pet|comida|ração|racao|banho|brincar|dormir)/i, lines: ['Na área Pet, a bandeja inferior troca entre brincar, comida, banho e quarto. O menu de ações abre os gestos rápidos.', 'O gato responde às ações de carinho, alimentação, água, banho e brincadeira. O sono impede ações incompatíveis.', 'Posso ajudar a cuidar do pet. Diga se você quer brincar, alimentar, dar água, dar banho ou colocá-lo para dormir.'] },
    { match: /(aquário|aquario|peixe|peixes)/i, lines: ['O Aquário tem uma visualização própria. Dentro da casa, ele também pode ser encontrado na sala.', 'Abra Aquário pelo menu lateral ou pela sala da casa. A experiência é a mesma, em uma opção separada.'] },
    { match: /(foto|galeria|imagem|memória|memoria)/i, lines: ['A galeria guarda apenas fotos reais do casal. Ilustrações e ícones dos menus ficam separados dela.', 'As fotos do casal ficam na aba Fotos. O conteúdo decorativo do site não entra na galeria.'] },
  ];
  const topic = topics.find((item) => item.match.test(text));
  if (topic) return freshLine(topic.lines, recent, memories.length + question.length);
  const fallback = DIALOGUES[view]?.[0] || DIALOGUES.default[0];
  return freshLine([
    'Entendi. ' + fallback + ' Pode me perguntar sobre a casa, a árvore, o gato, o aquário ou a galeria.',
    'Ainda estou aprendendo a ajudar por aqui. Diga qual parte do site você está explorando e vou orientar com o que já existe.',
    'Posso orientar sobre as funções atuais do Nosso Mundo. Também posso guardar algo quando você escrever “lembre que...”.',
  ], recent, question.length + memories.length);
}

export const SantaCompanion: React.FC = () => {
  const { extendedView, isLocked, isDrawerOpen, isSettingsOpen, selectedPhoto, activeSeasonalEvent } = useApp();
  const reducedMotion = useReducedMotion();
  const [bubble, setBubble] = useState<string | null>(null);
  const [walking, setWalking] = useState(false);
  const [typingOutside, setTypingOutside] = useState(false);
  const [chatOpen, setChatOpen] = useState(false);
  const [draft, setDraft] = useState('');
  const [memories, setMemories] = useState<Memory[]>(() => stored<Memory[]>(STORAGE_KEY + ':memory', []));
  const [messages, setMessages] = useState<ChatMessage[]>(() => stored<ChatMessage[]>(STORAGE_KEY + ':messages', []));
  const moveTimer = useRef<number | null>(null);
  const bubbleTimer = useRef<number | null>(null);
  const chatEnd = useRef<HTMLDivElement>(null);
  const key = ANCHORS[extendedView] ? extendedView : 'default';
  const anchor = ANCHORS[key];
  const lines = useMemo(() => DIALOGUES[key] || DIALOGUES.default, [key]);
  const paused = isLocked || isDrawerOpen || isSettingsOpen || Boolean(selectedPhoto) || (typingOutside && !chatOpen);

  useEffect(() => {
    try { localStorage.setItem(STORAGE_KEY + ':memory', JSON.stringify(memories.slice(-60))); } catch { /* storage unavailable */ }
  }, [memories]);
  useEffect(() => {
    try { localStorage.setItem(STORAGE_KEY + ':messages', JSON.stringify(messages.slice(-40))); } catch { /* storage unavailable */ }
  }, [messages]);
  useEffect(() => {
    const focusIn = (event: FocusEvent) => {
      const target = event.target as HTMLElement | null;
      setTypingOutside(Boolean(target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable)));
    };
    const focusOut = () => window.setTimeout(() => {
      const active = document.activeElement as HTMLElement | null;
      setTypingOutside(Boolean(active && (active.tagName === 'INPUT' || active.tagName === 'TEXTAREA' || active.isContentEditable)));
    }, 0);
    document.addEventListener('focusin', focusIn);
    document.addEventListener('focusout', focusOut);
    return () => { document.removeEventListener('focusin', focusIn); document.removeEventListener('focusout', focusOut); };
  }, []);
  useEffect(() => {
    if (moveTimer.current) window.clearTimeout(moveTimer.current);
    if (bubbleTimer.current) window.clearTimeout(bubbleTimer.current);
    if (paused || chatOpen) { setWalking(false); if (paused) setBubble(null); return; }
    setWalking(!reducedMotion);
    setBubble(freshLine(lines, messages.filter((item) => item.role === 'santa').map((item) => item.text), messages.length));
    moveTimer.current = window.setTimeout(() => setWalking(false), reducedMotion ? 0 : 2200);
    bubbleTimer.current = window.setTimeout(() => setBubble(null), 4800);
    return () => {
      if (moveTimer.current) window.clearTimeout(moveTimer.current);
      if (bubbleTimer.current) window.clearTimeout(bubbleTimer.current);
    };
  }, [key, paused, chatOpen, reducedMotion, lines, messages.length]);
  useEffect(() => () => {
    if (moveTimer.current) window.clearTimeout(moveTimer.current);
    if (bubbleTimer.current) window.clearTimeout(bubbleTimer.current);
  }, []);
  useEffect(() => {
    if (chatOpen) chatEnd.current?.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth', block: 'end' });
  }, [chatOpen, messages, reducedMotion]);

  const send = (event: React.FormEvent) => {
    event.preventDefault();
    const question = draft.trim();
    if (!question) return;
    const now = Date.now();
    const userMessage: ChatMessage = { id: 'u-' + now, role: 'user', text: question };
    setMessages((previous) => [...previous.slice(-38), userMessage]);
    setDraft('');
    const match = question.match(/^(?:lembre que|guarde que|anote que|salve que)\s+(.+)$/i);
    if (match?.[1]) {
      const fact = match[1].trim().slice(0, 220);
      setMemories((previous) => [...previous.filter((item) => item.text !== fact), { id: 'm-' + now, text: fact }].slice(-60));
    }
    const reply = answerFor(question, key, memories, messages.filter((item) => item.role === 'santa').map((item) => item.text));
    const botMessage: ChatMessage = { id: 's-' + (now + 1), role: 'santa', text: reply };
    window.setTimeout(() => setMessages((previous) => [...previous.slice(-38), botMessage]), 220);
  };
  // O Papai Noel só existe durante o Natal; cada evento terá seu próprio mascote 3D.
  if (activeSeasonalEvent !== 'natal' || paused) return null;

  return (
    <>
      <motion.div
        className="nm-santa-companion pointer-events-none fixed z-[82]"
        initial={false}
        animate={{ left: anchor.left, top: anchor.top }}
        transition={reducedMotion ? { duration: 0 } : { type: 'tween', duration: 2.35, ease: [0.22, 1, 0.36, 1] }}
        style={{ width: 76 }}
      >
        <AnimatePresence>
          {bubble && !chatOpen && (
            <motion.div
              initial={{ opacity: 0, y: 8, scale: 0.92 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 5, scale: 0.96 }}
              transition={{ duration: 0.22 }}
              className={"nm-santa-bubble absolute bottom-[calc(100%+8px)] " + (anchor.left === '12px' ? 'left-0 ' : 'right-0 ') + "w-[min(220px,calc(100vw-32px))] rounded-2xl px-3.5 py-2.5 text-[11px] leading-relaxed text-white"}
              role="status"
            >
              <span>{bubble}</span>
              <span className="mt-1 block text-[9px] text-white/50">Toque para abrir meu guia</span>
            </motion.div>
          )}
        </AnimatePresence>
        <motion.button
          type="button"
          aria-label="Abrir o guia interativo do Papai Noel"
          onClick={() => { setBubble(null); setChatOpen((open) => !open); }}
          whileTap={{ scale: 0.94 }}
          className="pointer-events-auto block h-[88px] w-[76px] rounded-2xl focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-200"
          animate={reducedMotion ? { y: 0 } : walking ? { y: [0, -2, 0, -1, 0] } : { y: [0, -1, 0] }}
          transition={walking ? { duration: 0.48, repeat: 4, ease: 'easeInOut' } : { duration: 3.4, repeat: Infinity, ease: 'easeInOut' }}
        >
          <React.Suspense fallback={<span className="block h-full w-full rounded-2xl bg-white/5" />}>
            <SantaCharacter3D walking={walking} reducedMotion={Boolean(reducedMotion)} />
          </React.Suspense>
        </motion.button>
      </motion.div>

      <AnimatePresence>
        {chatOpen && (
          <motion.section
            initial={{ opacity: 0, y: 14, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.98 }}
            transition={{ duration: 0.2 }}
            className="nm-santa-chat fixed bottom-[calc(env(safe-area-inset-bottom)+5.8rem)] right-3 z-[150] flex max-h-[min(72svh,560px)] w-[min(360px,calc(100vw-24px))] flex-col overflow-hidden rounded-[26px] border border-white/20 bg-[#0e1426]/92 text-white shadow-[0_24px_70px_rgba(0,0,0,.58)] backdrop-blur-2xl"
            aria-label="Conversa com o Papai Noel"
          >
            <header className="flex items-center gap-3 border-b border-white/10 px-4 py-3">
              <div className="grid h-11 w-11 shrink-0 place-items-center rounded-xl border border-amber-100/25 bg-gradient-to-br from-red-500/25 to-amber-300/10 text-amber-100 shadow-inner">
                <Sparkles className="h-5 w-5" />
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-xs font-extrabold">Papai Noel</p>
                <p className="text-[10px] text-sky-100/60">Seu guia natalino · curioso, brincalhão e prestativo</p>
              </div>
              <button type="button" onClick={() => setChatOpen(false)} aria-label="Fechar conversa" className="flex h-8 w-8 items-center justify-center rounded-full border border-white/10 bg-white/5 text-white/70">
                <X className="h-4 w-4" />
              </button>
            </header>
            <div className="flex flex-wrap items-center gap-1.5 border-b border-white/10 px-3 py-2">
              <span className="inline-flex items-center gap-1 rounded-full border border-sky-200/15 bg-sky-300/10 px-2 py-1 text-[9px] text-sky-100/80"><BookOpen className="h-3 w-3" /> Guia do site</span>
              <span className="inline-flex items-center gap-1 rounded-full border border-amber-200/15 bg-amber-200/10 px-2 py-1 text-[9px] text-amber-100/80"><Sparkles className="h-3 w-3" /> {memories.length} lembranças</span>
              <button type="button" onClick={() => setDraft('O que você lembra de mim?')} className="rounded-full border border-white/10 bg-white/5 px-2 py-1 text-[9px] text-white/75">Minhas lembranças</button>
            </div>
            <div className="min-h-0 flex-1 space-y-2 overflow-y-auto px-3 py-3">
              {messages.length === 0 && (
                <div className="rounded-2xl border border-white/10 bg-white/[0.045] p-3 text-[11px] leading-relaxed text-white/70">
                  Ho ho… eu sou o guia daqui! Posso mostrar a casa, acompanhar o gatinho, explicar a árvore e ajudar a encontrar as lembranças de vocês. E prometo não contar onde escondi os presentes.
                </div>
              )}
              {messages.slice(-24).map((message) => (
                <div key={message.id} className={"flex " + (message.role === 'user' ? 'justify-end' : 'justify-start')}>
                  <p className={"max-w-[88%] rounded-2xl px-3 py-2 text-[11px] leading-relaxed " + (message.role === 'user' ? 'rounded-br-md bg-violet-400/20 text-violet-50' : 'rounded-bl-md border border-white/10 bg-white/[0.07] text-slate-100')}>
                    {message.text}
                  </p>
                </div>
              ))}
              <div ref={chatEnd} />
            </div>
            <div className="space-y-2 border-t border-white/10 px-3 py-3">
              <div className="flex gap-1.5 overflow-x-auto pb-0.5">
                {['Como entro na casa?', 'Como cuido da árvore?', 'Como brinco com o gato?'].map((question) => (
                  <button key={question} type="button" onClick={() => setDraft(question)} className="shrink-0 rounded-full border border-white/10 bg-white/5 px-2.5 py-1.5 text-[9px] text-white/70">{question}</button>
                ))}
              </div>
              <form onSubmit={send} className="flex items-center gap-2">
                <input value={draft} onChange={(event) => setDraft(event.target.value)} placeholder="Escreva para mim..." maxLength={500} className="min-w-0 flex-1 rounded-full border border-white/15 bg-black/25 px-3.5 py-2.5 text-[11px] text-white outline-none placeholder:text-white/35 focus:border-violet-200/50" />
                <button type="submit" disabled={!draft.trim()} aria-label="Enviar mensagem" className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-amber-100/30 bg-gradient-to-br from-violet-400/30 to-amber-200/20 text-amber-50 disabled:opacity-35">
                  <ArrowUp className="h-4 w-4" />
                </button>
              </form>
              <p className="text-[9px] text-white/35">As lembranças ficam salvas neste aparelho. Este guia ainda não está conectado a uma IA online.</p>
            </div>
          </motion.section>
        )}
      </AnimatePresence>
    </>
  );
};
