import React from 'react';
import { Lock } from 'lucide-react';
import { DIFFICULTY_META, getLevelUnlockDef, LevelGateId } from '../utils/levelUnlocks';

interface LevelBadgeProps {
  gateId?: LevelGateId;
  requiredLevel?: number;
  currentLevel?: number;
  isSpectator?: boolean;
  compact?: boolean;
  className?: string;
}

export const LevelBadge: React.FC<LevelBadgeProps> = ({
  gateId,
  requiredLevel,
  currentLevel = 0,
  isSpectator = false,
  compact = false,
  className = '',
}) => {
  const def = gateId ? getLevelUnlockDef(gateId) : undefined;
  const req = requiredLevel ?? def?.requiredLevel ?? 0;

  if (req <= 0) return null;

  const unlocked = isSpectator || currentLevel >= req;
  const isSpecial = def?.difficulty === 'especial';
  const diffMeta = def ? DIFFICULTY_META[def.difficulty] : undefined;

  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full border font-mono font-bold tabular-nums whitespace-nowrap ${
        compact ? 'px-1.5 py-0.5 text-[9px] leading-none' : 'px-2 py-0.5 text-[10px] leading-tight'
      } ${
        unlocked
          ? isSpecial
            ? 'bg-amber-400/18 border-[#e8c589]/55 text-[#fde68a]'
            : 'bg-purple-500/20 border-purple-400/35 text-purple-100'
          : isSpecial
          ? 'bg-black/65 border-[#e8c589]/50 text-[#e8c589]'
          : 'bg-black/60 border-white/20 text-purple-200/85'
      } ${className}`}
      title={
        unlocked
          ? `Liberado (Nv. ${req}${diffMeta ? ` · ${diffMeta.label}` : ''})`
          : `Desbloqueia no Nível ${req}${diffMeta ? ` · ${diffMeta.label}` : ''}`
      }
    >
      {!unlocked && <Lock className={compact ? 'w-2.5 h-2.5 shrink-0' : 'w-3 h-3 shrink-0'} />}
      <span>Nv.{req}</span>
    </span>
  );
};
