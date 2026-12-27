import React, { useMemo, useRef } from 'react';
import { AnimatePresence, motion, useReducedMotion, type PanInfo } from 'motion/react';
import { useApp } from '../context/AppContext';
import { ExtendedView } from '../types';
import { DiamondGemIcon } from './icons/CustomIcons';

interface PushItem {
  key: string;
  title: string;
  message: string;
  reward?: number;
  targetView?: ExtendedView;
  onDismiss: () => void;
  durationMs: number;
}

const VIEW_TITLES: Record<ExtendedView, string> = {
  inicio: 'Início',
  cartas: 'Cartas',
  fotos: 'Galeria',
  musica: 'Música',
  conversas: 'Mensagem',
  perfil: 'Perfil',
  arvore: 'Árvore do Amor',
  casa: 'Casa dos Sonhos',
  aquario: 'Aquário',
  missoes: 'Missões',
  conquistas: 'Conquista',
  jogos: 'Jogos',
  gatinho: 'Nosso Pet',
  loja: 'Loja',
  frases: 'Frases',
  metas: 'Planos',
  calendario: 'Calendário',
  perolas: 'Pérolas',
  perguntas: 'Perguntas',
  config: 'Ajustes',
};

function resolveDynamicTitleAndTarget(
  text: string,
  icon = 'sparkles',
  reward?: number,
  explicitView?: ExtendedView,
  explicitTitle?: string
): { title: string; targetView?: ExtendedView } {
  const lower = text.toLowerCase();
  const iconLower = icon.toLowerCase();

  let targetView = explicitView;
  let derivedTitle = explicitTitle?.trim() || '';

  if (lower.includes('conquista') || explicitView === 'conquistas') {
    targetView = targetView || 'conquistas';
    if (!derivedTitle) derivedTitle = 'Conquista';
  } else if (
    lower.includes('subiu para o nível') ||
    lower.includes('nivel ') ||
    lower.includes('nível ') ||
    explicitView === 'perfil'
  ) {
    targetView = targetView || 'perfil';
    if (!derivedTitle) derivedTitle = lower.includes('nível') || lower.includes('nivel') ? 'Novo Nível' : 'Perfil';
  } else if (lower.includes('missão') || lower.includes('missao') || lower.includes('desafio') || explicitView === 'missoes') {
    targetView = targetView || 'missoes';
    if (!derivedTitle) derivedTitle = 'Missões';
  } else if (iconLower === 'chat' || lower.includes('mensagem') || explicitView === 'conversas') {
    targetView = targetView || 'conversas';
    if (!derivedTitle) derivedTitle = 'Mensagem';
  } else if (iconLower === 'letter' || lower.includes('carta') || explicitView === 'cartas') {
    targetView = targetView || 'cartas';
    if (!derivedTitle) derivedTitle = 'Cartas';
  } else if (iconLower === 'camera' || iconLower === 'image' || lower.includes('foto') || lower.includes('álbum') || lower.includes('album') || explicitView === 'fotos') {
    targetView = targetView || 'fotos';
    if (!derivedTitle) derivedTitle = 'Galeria';
  } else if (iconLower === 'music' || lower.includes('música') || lower.includes('musica') || lower.includes('faixa') || lower.includes('mp3') || explicitView === 'musica') {
    targetView = targetView || 'musica';
    if (!derivedTitle) derivedTitle = 'Música';
  } else if (lower.includes('aquário') || lower.includes('aquario') || lower.includes('peix') || explicitView === 'aquario') {
    targetView = targetView || 'aquario';
    if (!derivedTitle) derivedTitle = 'Aquário';
  } else if (lower.includes('jogo') || lower.includes('minigame') || lower.includes('partida') || explicitView === 'jogos') {
    targetView = targetView || 'jogos';
    if (!derivedTitle) derivedTitle = 'Jogos';
  } else if (lower.includes('calendár') || lower.includes('data especial') || explicitView === 'calendario') {
    targetView = targetView || 'calendario';
    if (!derivedTitle) derivedTitle = 'Calendário';
  } else if (lower.includes('plano') || lower.includes('meta') || lower.includes('desejo') || explicitView === 'metas') {
    targetView = targetView || 'metas';
    if (!derivedTitle) derivedTitle = 'Planos';
  } else if (lower.includes('frase') || explicitView === 'frases') {
    targetView = targetView || 'frases';
    if (!derivedTitle) derivedTitle = 'Frases';
  } else if (
    iconLower === 'shop' ||
    iconLower === 'store' ||
    iconLower === 'gift' ||
    lower.includes('vale') ||
    lower.includes('comprou') ||
    lower.includes('adquiriu') ||
    explicitView === 'loja'
  ) {
    targetView = targetView || 'loja';
    if (!derivedTitle) derivedTitle = 'Loja';
  } else if (
    iconLower === 'diamond' ||
    lower.includes('diamante') ||
    (reward && reward > 0)
  ) {
    targetView = targetView || 'loja';
    if (!derivedTitle) derivedTitle = 'Diamantes';
  } else if (explicitView) {
    derivedTitle = derivedTitle || VIEW_TITLES[explicitView] || 'Nosso Mundo';
  }

  return {
    title: derivedTitle || 'Nosso Mundo',
    targetView,
  };
}

interface PushCardProps {
  item: PushItem;
  onNavigate: (view?: ExtendedView) => void;
  reducedMotion: boolean;
}

const FivemNeonPushCard: React.FC<PushCardProps> = ({ item, onNavigate, reducedMotion }) => {
  const dragMovedRef = useRef(false);

  const handleDragStart = () => {
    dragMovedRef.current = false;
  };

  const handleDrag = (_: MouseEvent | TouchEvent | PointerEvent, info: PanInfo) => {
    if (Math.abs(info.offset.x) > 8) {
      dragMovedRef.current = true;
    }
  };

  const handleDragEnd = (_: MouseEvent | TouchEvent | PointerEvent, info: PanInfo) => {
    if (Math.abs(info.offset.x) > 52 || Math.abs(info.velocity.x) > 300) {
      item.onDismiss();
    }
  };

  const handleClick = () => {
    if (dragMovedRef.current) {
      dragMovedRef.current = false;
      return;
    }
    item.onDismiss();
    if (item.targetView) {
      onNavigate(item.targetView);
    }
  };

  return (
    <motion.div
      layout={!reducedMotion}
      role="status"
      aria-live="polite"
      initial={reducedMotion ? { opacity: 0 } : { opacity: 0, x: -28, scale: 0.96 }}
      animate={reducedMotion ? { opacity: 1 } : { opacity: 1, x: 0, scale: 1 }}
      exit={reducedMotion ? { opacity: 0 } : { opacity: 0, x: -56, scale: 0.94 }}
      transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
      drag="x"
      dragConstraints={{ left: -260, right: 260 }}
      dragElastic={0.65}
      dragSnapToOrigin
      whileDrag={{ opacity: 0.82, scale: 0.98 }}
      onDragStart={handleDragStart}
      onDrag={handleDrag}
      onDragEnd={handleDragEnd}
      onClick={handleClick}
      title={item.targetView ? 'Toque para abrir · Arraste para fechar' : 'Arraste para fechar'}
      className="pointer-events-auto relative w-full cursor-pointer select-none touch-pan-y flex flex-col items-center active:scale-[0.985] transition-transform"
    >
      {/* Centered glowing neon title above the divider */}
      <div className="mb-1.5 px-2 max-w-full flex items-center justify-center gap-1.5">
        <span
          className="text-[13.5px] font-semibold tracking-[0.02em] text-[#f9a8d4] text-center truncate"
          style={{
            textShadow:
              '0 0 10px rgba(244, 114, 182, 0.92), 0 0 22px rgba(168, 85, 247, 0.72), 0 1px 2px rgba(0, 0, 0, 0.9)',
          }}
        >
          {item.title}
        </span>
        {item.reward && item.reward > 0 ? (
          <span
            className="inline-flex items-center gap-0.5 text-[11px] font-mono font-semibold text-[#f3d9a4] tabular-nums shrink-0"
            style={{ textShadow: '0 0 10px rgba(243, 217, 164, 0.65)' }}
          >
            +{item.reward}
            <DiamondGemIcon className="w-2.5 h-2.5 text-[#f3d9a4]" />
          </span>
        ) : null}
      </div>

      {/* Thin horizontal line with glowing neon pink/purple center segment (matches reference screenshot) */}
      <div className="relative w-full h-[3px] flex items-center justify-center mb-1.5" aria-hidden="true">
        <div className="w-full h-[1px] bg-gradient-to-r from-transparent via-purple-200/45 to-transparent" />
        <div
          className="absolute inset-x-0 mx-auto w-[46%] h-[3px] rounded-full overflow-hidden bg-gradient-to-r from-[#a855f7]/30 via-[#f472b6]/35 to-[#a855f7]/30"
          style={{
            boxShadow:
              '0 0 12px rgba(244, 114, 182, 0.85), 0 0 24px rgba(168, 85, 247, 0.6)',
          }}
        >
          {reducedMotion ? (
            <div className="w-full h-full bg-gradient-to-r from-[#c084fc] via-[#f472b6] to-[#c084fc]" />
          ) : (
            <motion.div
              initial={{ scaleX: 1 }}
              animate={{ scaleX: 0 }}
              transition={{ duration: item.durationMs / 1000, ease: 'linear' }}
              className="w-full h-full origin-center bg-gradient-to-r from-[#c084fc] via-[#f472b6] to-[#c084fc]"
            />
          )}
        </div>
      </div>

      {/* Compact translucent frosted rectangular box with centered readable message */}
      <div className="w-full min-h-[46px] px-3.5 py-2.5 rounded-[4px] border border-white/25 bg-[#0c0618]/68 backdrop-blur-md shadow-[0_12px_28px_-12px_rgba(0,0,0,0.88)] flex items-center justify-center">
        <p className="text-[11.5px] leading-[1.42] font-medium text-white/95 text-center line-clamp-3 break-words">
          {item.message}
        </p>
      </div>
    </motion.div>
  );
};

export const FivemNotificationStack: React.FC = () => {
  const prefersReducedMotion = Boolean(useReducedMotion());
  const {
    toastMessage,
    dismissToast,
    inAppChatToast,
    dismissInAppChatToast,
    setExtendedView,
    chatLockConfig,
    isChatUnlocked,
    config,
  } = useApp();

  // Stable randomized display duration per toast instance (3.5s – 7.5s)
  const chatDurationMs = useMemo(() => {
    if (!inAppChatToast) return 4500;
    return inAppChatToast.durationMs ?? 3500 + Math.floor(Math.random() * 4001);
  }, [inAppChatToast?.id]);

  const toastDurationMs = useMemo(() => {
    if (!toastMessage) return 4500;
    return toastMessage.durationMs ?? 3500 + Math.floor(Math.random() * 4001);
  }, [toastMessage?.id, toastMessage?.text]);

  const items: PushItem[] = [];

  if (inAppChatToast) {
    const isLocked = chatLockConfig.enabled && !isChatUnlocked;
    const sender =
      inAppChatToast.senderName?.trim() ||
      (inAppChatToast.sender === 'me' ? config.myName || 'Gabriel' : config.partnerName || 'Samella');
    const previewText = isLocked
      ? `Nova mensagem de ${sender}.`
      : inAppChatToast.msgType === 'audio'
        ? `${sender} mandou um áudio.`
        : inAppChatToast.msgType === 'image'
          ? `${sender} mandou uma foto.`
          : inAppChatToast.text?.trim()
            ? `${sender}: ${inAppChatToast.text.trim()}`
            : `Nova mensagem de ${sender}.`;

    items.push({
      key: `chat-${inAppChatToast.id}`,
      title: 'Mensagem',
      message: previewText,
      targetView: 'conversas',
      onDismiss: dismissInAppChatToast,
      durationMs: chatDurationMs,
    });
  }

  if (toastMessage) {
    const resolved = resolveDynamicTitleAndTarget(
      toastMessage.text,
      toastMessage.icon,
      toastMessage.reward,
      toastMessage.targetView,
      toastMessage.title
    );
    items.push({
      key: `toast-${toastMessage.id ?? toastMessage.text}`,
      title: resolved.title,
      message: toastMessage.text,
      reward: toastMessage.reward,
      targetView: resolved.targetView,
      onDismiss: dismissToast,
      durationMs: toastDurationMs,
    });
  }

  return (
    <aside
      aria-label="Avisos do aplicativo"
      className="fixed left-3 bottom-[calc(env(safe-area-inset-bottom,0px)+144px)] lg:left-6 lg:bottom-20 z-50 flex flex-col gap-3 pointer-events-none w-[min(258px,calc(100vw-28px))]"
    >
      <AnimatePresence initial={false}>
        {items.map((item) => (
          <FivemNeonPushCard
            key={item.key}
            item={item}
            reducedMotion={prefersReducedMotion}
            onNavigate={(view) => {
              if (view) setExtendedView(view);
            }}
          />
        ))}
      </AnimatePresence>
    </aside>
  );
};
