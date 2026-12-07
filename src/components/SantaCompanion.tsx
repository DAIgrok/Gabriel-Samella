import React, { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { useApp } from '../context/AppContext';

type Anchor = { left: string; top: string };
const ANCHORS: Record<string, Anchor> = {
  inicio: { left: 'calc(100vw - 88px)', top: '48vh' },
  arvore: { left: '12px', top: '38vh' },
  gatinho: { left: 'calc(100vw - 88px)', top: '34vh' },
  aquario: { left: '12px', top: '31vh' },
  casa: { left: 'calc(100vw - 88px)', top: '42vh' },
  default: { left: 'calc(100vw - 88px)', top: '52vh' },
};
const DIALOGUES: Record<string, string[]> = {
  inicio: ['Olá! Vamos descobrir algo especial por aqui?', 'Posso guiar vocês pelas memórias e surpresas.'],
  arvore: ['Cada cuidado faz nossa árvore florescer.', 'Olhe os detalhes: ela guarda a história de vocês.'],
  gatinho: ['Acho que alguém está esperando carinho!', 'Que tal alimentar, brincar ou fazer cafuné?'],
  aquario: ['Os peixinhos adoram uma visita tranquila.', 'Vamos observar os pequenos detalhes do aquário?'],
  casa: ['Esta casa é cheia de pequenos mundos.', 'Vamos explorar um cômodo de cada vez?'],
  default: ['Estou por aqui para ajudar.', 'Toque em mim quando quiser uma dica.'],
};

export const SantaCompanion: React.FC = () => {
  const { extendedView, isLocked, isDrawerOpen, isSettingsOpen, selectedPhoto } = useApp();
  const reduceMotion = useReducedMotion();
  const [bubble, setBubble] = useState<string | null>(null);
  const [walking, setWalking] = useState(false);
  const [typing, setTyping] = useState(false);
  const lineIndex = useRef(0);
  const moveTimer = useRef<number | null>(null);
  const bubbleTimer = useRef<number | null>(null);
  const key = ANCHORS[extendedView] ? extendedView : 'default';
  const anchor = ANCHORS[key];
  const lines = useMemo(() => DIALOGUES[key] || DIALOGUES.default, [key]);
  const paused = isLocked || isDrawerOpen || isSettingsOpen || Boolean(selectedPhoto) || typing;

  useEffect(() => {
    const onFocusIn = (event: FocusEvent) => {
      const target = event.target as HTMLElement | null;
      setTyping(Boolean(target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable)));
    };
    const onFocusOut = () => {
      window.setTimeout(() => {
        const active = document.activeElement as HTMLElement | null;
        setTyping(Boolean(active && (active.tagName === 'INPUT' || active.tagName === 'TEXTAREA' || active.isContentEditable)));
      }, 0);
    };
    document.addEventListener('focusin', onFocusIn);
    document.addEventListener('focusout', onFocusOut);
    return () => {
      document.removeEventListener('focusin', onFocusIn);
      document.removeEventListener('focusout', onFocusOut);
    };
  }, []);

  useEffect(() => {
    if (moveTimer.current) window.clearTimeout(moveTimer.current);
    if (bubbleTimer.current) window.clearTimeout(bubbleTimer.current);
    if (paused) {
      setWalking(false);
      setBubble(null);
      return;
    }
    setWalking(!reduceMotion);
    setBubble(lines[0] || null);
    lineIndex.current = 0;
    moveTimer.current = window.setTimeout(() => setWalking(false), reduceMotion ? 0 : 2200);
    bubbleTimer.current = window.setTimeout(() => setBubble(null), 4800);
    return () => {
      if (moveTimer.current) window.clearTimeout(moveTimer.current);
      if (bubbleTimer.current) window.clearTimeout(bubbleTimer.current);
    };
  }, [key, paused, reduceMotion, lines]);

  useEffect(() => () => {
    if (moveTimer.current) window.clearTimeout(moveTimer.current);
    if (bubbleTimer.current) window.clearTimeout(bubbleTimer.current);
  }, []);

  const speak = () => {
    lineIndex.current = (lineIndex.current + 1) % lines.length;
    setBubble(lines[lineIndex.current] || DIALOGUES.default[0]);
    if (bubbleTimer.current) window.clearTimeout(bubbleTimer.current);
    bubbleTimer.current = window.setTimeout(() => setBubble(null), 5200);
  };

  if (paused) return null;

  return (
    <motion.div
      className="nm-santa-companion pointer-events-none fixed z-[38]"
      initial={false}
      animate={{ left: anchor.left, top: anchor.top }}
      transition={reduceMotion ? { duration: 0 } : { type: 'tween', duration: 2.35, ease: [0.22, 1, 0.36, 1] }}
      style={{ width: 76 }}
    >
      <AnimatePresence>
        {bubble && (
          <motion.div
            initial={{ opacity: 0, y: 8, scale: 0.92 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 5, scale: 0.96 }}
            transition={{ duration: 0.22 }}
            className={`nm-santa-bubble absolute bottom-[calc(100%+10px)] ${anchor.left === '12px' ? 'left-0' : 'right-0'} w-[min(220px,calc(100vw-32px))] rounded-2xl px-3.5 py-2.5 text-[11px] leading-relaxed text-white`}
            role="status"
          >
            <span>{bubble}</span>
            <span className="mt-1 block text-[9px] text-white/50">Toque no Papai Noel para conversar</span>
          </motion.div>
        )}
      </AnimatePresence>
      <motion.button
        type="button"
        aria-label="Conversar com o Papai Noel"
        onClick={speak}
        className="pointer-events-auto block w-[70px] h-[84px] rounded-2xl focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-200"
        animate={reduceMotion ? { y: 0 } : walking ? { y: [0, -3, 0, -2, 0] } : { y: [0, -1.5, 0] }}
        transition={walking ? { duration: 0.45, repeat: 4, ease: 'easeInOut' } : { duration: 3.2, repeat: Infinity, ease: 'easeInOut' }}
      >
        <svg viewBox="0 0 72 86" className="h-full w-full overflow-visible" aria-hidden="true">
          <defs>
            <linearGradient id="santa-coat" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#f45c67"/><stop offset=".55" stopColor="#bd263f"/><stop offset="1" stopColor="#74182f"/></linearGradient>
            <linearGradient id="santa-fur" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#fff"/><stop offset="1" stopColor="#dce5f6"/></linearGradient>
            <linearGradient id="santa-gold" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#ffe6a1"/><stop offset="1" stopColor="#b98539"/></linearGradient>
            <filter id="santa-shadow" x="-40%" y="-40%" width="180%" height="180%"><feGaussianBlur stdDeviation="2.2"/></filter>
          </defs>
          <ellipse cx="36" cy="81" rx="21" ry="3.5" fill="#050814" opacity=".38" filter="url(#santa-shadow)"/>
          <g>
            <path d="M17 48 Q10 56 13 76 L27 77 Q30 67 29 57 Z" fill="#241f2b"/>
            <path d="M43 57 Q42 67 47 77 L60 76 Q61 57 51 48 Z" fill="#241f2b"/>
            <path d="M11 74 Q19 70 29 75 L29 81 Q17 84 8 80 Z" fill="#151521"/>
            <path d="M44 75 Q53 70 62 75 L64 80 Q53 84 43 81 Z" fill="#151521"/>
            <path d="M17 39 Q9 44 10 59 Q11 72 18 76 L53 76 Q62 68 61 56 Q60 43 51 39 Z" fill="url(#santa-coat)" stroke="#ffd6db" strokeOpacity=".5"/>
            <path d="M18 48 Q36 55 54 48" fill="none" stroke="#fff4f0" strokeWidth="3.2" strokeLinecap="round"/>
            <path d="M34 44 L34 74" stroke="#f7e7d2" strokeWidth="2.4" opacity=".9"/>
            <rect x="18" y="60" width="36" height="5" rx="2.5" fill="#4b3428"/>
            <rect x="32" y="58.5" width="9" height="8" rx="1.8" fill="url(#santa-gold)" stroke="#ffe9b8" strokeWidth=".8"/>
            <path d="M16 49 Q10 50 8 57 Q7 62 11 63 Q17 61 19 55" fill="url(#santa-coat)" stroke="#eaa5ab"/>
            <path d="M54 49 Q62 50 64 57 Q65 62 61 63 Q55 61 53 55" fill="url(#santa-coat)" stroke="#eaa5ab"/>
            <circle cx="11" cy="64" r="3.5" fill="url(#santa-fur)"/><circle cx="61" cy="64" r="3.5" fill="url(#santa-fur)"/>
            <ellipse cx="36" cy="31" rx="17" ry="18" fill="#f1c7a6"/>
            <path d="M18 33 Q18 46 36 53 Q54 46 54 33 Q52 45 36 45 Q20 45 18 33Z" fill="url(#santa-fur)"/>
            <path d="M24 34 Q36 40 48 34 Q47 50 36 51 Q25 49 24 34Z" fill="url(#santa-fur)"/>
            <path d="M23 29 Q28 25 32 29 M40 29 Q44 25 49 29" fill="none" stroke="#6b3b2e" strokeWidth="2" strokeLinecap="round"/>
            <circle cx="28" cy="32" r="1.7" fill="#243047"/><circle cx="44" cy="32" r="1.7" fill="#243047"/>
            <ellipse cx="36" cy="37" rx="3" ry="2.2" fill="#d97872"/>
            <path d="M29 42 Q36 46 43 42" fill="none" stroke="#9b5a4c" strokeWidth="1.4" strokeLinecap="round"/>
            <path d="M17 25 Q14 12 29 8 Q43 3 54 15 Q59 21 53 27 Q37 22 17 25Z" fill="url(#santa-coat)" stroke="#9e2438" strokeWidth="1"/>
            <path d="M18 24 Q34 19 54 25 L54 30 Q34 25 18 30Z" fill="url(#santa-fur)"/>
            <circle cx="55" cy="13" r="6" fill="url(#santa-fur)" stroke="#d7e0ed"/>
            <path d="M22 12 Q34 2 46 9" fill="none" stroke="#ffb0b8" strokeWidth="2" opacity=".6"/>
            <path d="M24 37 Q36 44 48 37" fill="none" stroke="#fff" strokeWidth="1.5" opacity=".55"/>
          </g>
          <circle cx="58" cy="47" r="2" fill="#f5d28b" opacity=".9"/>
          <circle cx="14" cy="42" r="1.5" fill="#b7c8ff" opacity=".9"/>
        </svg>
      </motion.button>
    </motion.div>
  );
};
