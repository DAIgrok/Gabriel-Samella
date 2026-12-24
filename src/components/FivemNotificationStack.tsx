import React, { useRef } from 'react';
import { AnimatePresence, motion, useReducedMotion, type PanInfo } from 'motion/react';
import {
  Award,
  Bell,
  Camera,
  CheckCircle2,
  Gamepad2,
  Heart,
  Mail,
  MessageCircle,
  Music,
  ShoppingBag,
  Sparkles,
  Target,
  CalendarDays,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { ExtendedView } from '../types';
import { DiamondGemIcon } from './icons/CustomIcons';

type AccentTone = 'gold' | 'pink' | 'violet' | 'cyan';

interface PushItem {
  key: string;
  title: string;
  message: string;
  tone: AccentTone;
  icon: React.ReactNode;
  reward?: number;
  targetView?: ExtendedView;
  onDismiss: () => void;
  durationMs: number;
}

const TONE_STYLES: Record<AccentTone, { bar: string; label: string; progress: string }> = {
  gold: {
    bar: 'bg-[#e8c589]',
    label: 'text-[#f3d9a4]',
    progress: 'bg-[#e8c589]/75',
  },
  pink: {
    bar: 'bg-pink-400',
    label: 'text-pink-300',
    progress: 'bg-pink-400/75',
  },
  violet: {
    bar: 'bg-purple-400',
    label: 'text-purple-200',
    progress: 'bg-purple-400/75',
  },
  cyan: {
    bar: 'bg-cyan-300',
    label: 'text-cyan-200',
    progress: 'bg-cyan-300/75',
  },
};

function inferTargetAndTone(
  text: string,
  icon = 'sparkles',
  reward?: number,
  explicitView?: ExtendedView
): { targetView?: ExtendedView; tone: AccentTone; iconNode: React.ReactNode } {
  const lower = text.toLowerCase();
  const iconLower = icon.toLowerCase();

  // Explicit view takes priority
  if (explicitView === 'conquistas' || lower.includes('conquista')) {
    return {
      targetView: explicitView || 'conquistas',
      tone: 'gold',
      iconNode: <Award className="w-3.5 h-3.5 text-[#f3d9a4]" />,
    };
  }
  if (explicitView === 'conversas' || iconLower === 'chat' || lower.includes('mensagem')) {
    return {
      targetView: explicitView || 'conversas',
      tone: 'pink',
      iconNode: <MessageCircle className="w-3.5 h-3.5 text-pink-300" />,
    };
  }
  if (
    explicitView === 'perfil' ||
    lower.includes('nível') ||
    lower.includes('nivel') ||
    lower.includes(' xp') ||
    lower.includes('diári') ||
    lower.includes('diari')
  ) {
    return {
      targetView: explicitView || 'perfil',
      tone: 'violet',
      iconNode: <CheckCircle2 className="w-3.5 h-3.5 text-purple-200" />,
    };
  }
  if (explicitView === 'missoes' || lower.includes('missão') || lower.includes('missao') || lower.includes('desafio')) {
    return {
      targetView: explicitView || 'missoes',
      tone: 'violet',
      iconNode: <Sparkles className="w-3.5 h-3.5 text-purple-200" />,
    };
  }
  if (explicitView === 'cartas' || iconLower === 'letter' || lower.includes('carta')) {
    return {
      targetView: explicitView || 'cartas',
      tone: 'pink',
      iconNode: <Mail className="w-3.5 h-3.5 text-pink-300" />,
    };
  }
  if (explicitView === 'fotos' || iconLower === 'camera' || iconLower === 'image' || lower.includes('foto') || lower.includes('álbum') || lower.includes('album')) {
    return {
      targetView: explicitView || 'fotos',
      tone: 'violet',
      iconNode: <Camera className="w-3.5 h-3.5 text-purple-200" />,
    };
  }
  if (explicitView === 'musica' || iconLower === 'music' || lower.includes('música') || lower.includes('musica') || lower.includes('faixa') || lower.includes('mp3')) {
    return {
      targetView: explicitView || 'musica',
      tone: 'cyan',
      iconNode: <Music className="w-3.5 h-3.5 text-cyan-200" />,
    };
  }
  if (explicitView === 'aquario' || lower.includes('aquário') || lower.includes('aquario') || lower.includes('peix')) {
    return {
      targetView: explicitView || 'aquario',
      tone: 'cyan',
      iconNode: <Sparkles className="w-3.5 h-3.5 text-cyan-200" />,
    };
  }
  if (explicitView === 'jogos' || lower.includes('jogo') || lower.includes('minigame') || lower.includes('partida')) {
    return {
      targetView: explicitView || 'jogos',
      tone: 'violet',
      iconNode: <Gamepad2 className="w-3.5 h-3.5 text-purple-200" />,
    };
  }
  if (explicitView === 'calendario' || lower.includes('calendár') || lower.includes('data especial')) {
    return {
      targetView: explicitView || 'calendario',
      tone: 'pink',
      iconNode: <CalendarDays className="w-3.5 h-3.5 text-pink-300" />,
    };
  }
  if (explicitView === 'metas' || lower.includes('meta') || lower.includes('plano')) {
    return {
      targetView: explicitView || 'metas',
      tone: 'violet',
      iconNode: <Target className="w-3.5 h-3.5 text-purple-200" />,
    };
  }
  if (explicitView === 'frases' || lower.includes('frase')) {
    return {
      targetView: explicitView || 'frases',
      tone: 'pink',
      iconNode: <Heart className="w-3.5 h-3.5 text-pink-300" />,
    };
  }
  if (
    explicitView === 'loja' ||
    iconLower === 'diamond' ||
    iconLower === 'shop' ||
    iconLower === 'store' ||
    iconLower === 'gift' ||
    lower.includes('diamante') ||
    lower.includes('vale') ||
    lower.includes('adquiriu') ||
    (reward && reward > 0)
  ) {
    return {
      targetView: explicitView || 'loja',
      tone: 'gold',
      iconNode:
        iconLower === 'diamond' || lower.includes('diamante') || (reward && reward > 0) ? (
          <DiamondGemIcon className="w-3.5 h-3.5 text-[#f3d9a4]" />
        ) : (
          <ShoppingBag className="w-3.5 h-3.5 text-[#f3d9a4]" />
        ),
    };
  }

  return {
    targetView: explicitView,
    tone: iconLower === 'heart' ? 'pink' : 'violet',
    iconNode:
      iconLower === 'heart' ? (
        <Heart className="w-3.5 h-3.5 text-pink-300" />
      ) : (
        <Bell className="w-3.5 h-3.5 text-purple-200" />
      ),
  };
}

interface PushCardProps {
  item: PushItem;
  onNavigate: (view?: ExtendedView) => void;
  reducedMotion: boolean;
}

const FivemPushCard: React.FC<PushCardProps> = ({ item, onNavigate, reducedMotion }) => {
  const dragMovedRef = useRef(false);
  const style = TONE_STYLES[item.tone];

  const handleDragStart = () => {
    dragMovedRef.current = false;
  };

  const handleDrag = (_: MouseEvent | TouchEvent | PointerEvent, info: PanInfo) => {
    if (Math.abs(info.offset.x) > 8) {
      dragMovedRef.current = true;
    }
  };

  const handleDragEnd = (_: MouseEvent | TouchEvent | PointerEvent, info: PanInfo) => {
    if (Math.abs(info.offset.x) > 54 || Math.abs(info.velocity.x) > 320) {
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
      initial={reducedMotion ? { opacity: 0 } : { opacity: 0, x: -24, scale: 0.96 }}
      animate={reducedMotion ? { opacity: 1 } : { opacity: 1, x: 0, scale: 1 }}
      exit={reducedMotion ? { opacity: 0 } : { opacity: 0, x: -48, scale: 0.94 }}
      transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
      drag="x"
      dragConstraints={{ left: -240, right: 240 }}
      dragElastic={0.65}
      dragSnapToOrigin
      whileDrag={{ opacity: 0.85, scale: 0.98 }}
      onDragStart={handleDragStart}
      onDrag={handleDrag}
      onDragEnd={handleDragEnd}
      onClick={handleClick}
      title={item.targetView ? 'Toque para abrir · Arraste para fechar' : 'Arraste para fechar'}
      className="pointer-events-auto relative w-full rounded-lg overflow-hidden bg-[#0c0618]/92 border border-white/12 shadow-[0_14px_30px_-10px_rgba(0,0,0,0.86)] backdrop-blur-md cursor-pointer select-none touch-pan-y active:scale-[0.985] transition-transform"
    >
      {/* Classic FiveM vertical left accent bar */}
      <span
        aria-hidden="true"
        className={`absolute left-0 top-0 bottom-0 w-[3px] ${style.bar}`}
      />

      <div className="pl-3 pr-2.5 py-2 flex items-start gap-2">
        <div className="mt-0.5 shrink-0 opacity-95">{item.icon}</div>

        <div className="min-w-0 flex-1">
          <div className="flex items-center justify-between gap-2">
            <span className={`text-[10.5px] font-bold leading-tight tracking-wide ${style.label}`}>
              {item.title}
            </span>
            {item.reward && item.reward > 0 ? (
              <span className="shrink-0 inline-flex items-center gap-0.5 text-[10px] font-mono font-semibold text-[#f3d9a4] tabular-nums">
                +{item.reward}
                <DiamondGemIcon className="w-2.5 h-2.5 text-[#f3d9a4]" />
              </span>
            ) : null}
          </div>
          <p className="text-[11px] text-slate-100/95 leading-[1.35] mt-0.5 line-clamp-2 break-words">
            {item.message}
          </p>
        </div>
      </div>

      {/* Subtle auto-dismiss timer bar */}
      {!reducedMotion && (
        <motion.div
          aria-hidden="true"
          initial={{ scaleX: 1 }}
          animate={{ scaleX: 0 }}
          transition={{ duration: item.durationMs / 1000, ease: 'linear' }}
          className={`h-[1.5px] w-full origin-left ${style.progress}`}
        />
      )}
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
      title: 'Atenção',
      message: previewText,
      tone: 'pink',
      icon: <MessageCircle className="w-3.5 h-3.5 text-pink-300" />,
      targetView: 'conversas',
      onDismiss: dismissInAppChatToast,
      durationMs: 4200,
    });
  }

  if (toastMessage) {
    const resolved = inferTargetAndTone(
      toastMessage.text,
      toastMessage.icon,
      toastMessage.reward,
      toastMessage.targetView
    );
    items.push({
      key: `toast-${toastMessage.id ?? toastMessage.text}`,
      title: toastMessage.title || 'Atenção',
      message: toastMessage.text,
      tone: resolved.tone,
      icon: resolved.iconNode,
      reward: toastMessage.reward,
      targetView: resolved.targetView,
      onDismiss: dismissToast,
      durationMs: 4200,
    });
  }

  return (
    <aside
      aria-label="Avisos do aplicativo"
      className="fixed left-3 bottom-[calc(env(safe-area-inset-bottom,0px)+92px)] lg:left-6 lg:bottom-6 z-50 flex flex-col gap-2 pointer-events-none w-[min(256px,calc(100vw-24px))]"
    >
      <AnimatePresence initial={false}>
        {items.map((item) => (
          <FivemPushCard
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
