import React from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { Lock, Sparkles, Trophy, ArrowRight } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { usePlayerLevel } from '../hooks/usePlayerLevel';
import { DIFFICULTY_META, getLevelUnlockDef, LevelGateId } from '../utils/levelUnlocks';
import { getXpForLevel } from '../utils/progressionSystem';
import { MissionCompassIcon } from './icons/CustomIcons';

interface LevelLockCardProps {
  gateId: LevelGateId;
  inline?: boolean;
}

export const LevelLockCard: React.FC<LevelLockCardProps> = ({ gateId, inline = false }) => {
  const prefersReducedMotion = useReducedMotion();
  const { setExtendedView } = useApp();
  const { xp, level, rankTitle } = usePlayerLevel();

  const def = getLevelUnlockDef(gateId);
  const reqLevel = def?.requiredLevel ?? 1;
  const diffMeta = def ? DIFFICULTY_META[def.difficulty] : DIFFICULTY_META.medio;
  const isSpecial = def?.difficulty === 'especial';

  let requiredTotalXp = 0;
  for (let lv = 0; lv < reqLevel; lv++) {
    requiredTotalXp += getXpForLevel(lv);
  }
  const missingXp = Math.max(0, requiredTotalXp - xp);
  const pct = Math.min(100, Math.round((xp / Math.max(1, requiredTotalXp)) * 100));

  return (
    <motion.div
      initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25 }}
      className={`mx-auto ${
        inline ? 'w-full' : 'max-w-lg py-6 sm:py-10'
      }`}
    >
      <div
        className={`rounded-[28px] p-6 sm:p-8 nm-surface-luxury text-center space-y-5 border ${
          isSpecial ? 'border-[#e8c589]/45 shadow-[0_24px_60px_-20px_rgba(232,197,137,0.28)]' : 'border-purple-400/30'
        }`}
      >
        <div
          className={`w-16 h-16 rounded-2xl mx-auto flex items-center justify-center border shadow-lg ${
            isSpecial
              ? 'bg-gradient-to-tr from-amber-500/25 via-pink-500/25 to-purple-700/40 border-[#e8c589]/60 text-[#fde68a]'
              : 'bg-purple-950/80 border-pink-400/35 text-pink-300'
          }`}
        >
          <Lock className="w-7 h-7" />
        </div>

        <div className="space-y-2">
          <div className="flex items-center justify-center gap-2 flex-wrap">
            <span
              className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${diffMeta.badgeClass}`}
            >
              {diffMeta.label} · Nível {reqLevel}
            </span>
            <span className="px-2.5 py-0.5 rounded-full text-[11px] font-mono bg-white/8 border border-white/15 text-purple-200 tabular-nums">
              Seu nível: {level}
            </span>
          </div>

          <h2 className="text-xl sm:text-2xl font-bold font-display text-white">
            {def?.title || 'Área Bloqueada'}
          </h2>
          <p className="text-xs sm:text-sm text-purple-200/80 leading-relaxed max-w-sm mx-auto">
            {def?.description ||
              'Continue completando missões e conquistas para desbloquear esta função.'}
          </p>
        </div>

        <div className="space-y-2 bg-black/35 rounded-2xl p-4 border border-white/10">
          <div className="flex items-center justify-between text-xs tabular-nums">
            <span className="text-purple-200/80 font-medium">{rankTitle}</span>
            <span className={isSpecial ? 'text-[#fde68a] font-bold' : 'text-pink-200 font-bold'}>
              {xp} / {requiredTotalXp} XP ({pct}%)
            </span>
          </div>
          <div className="w-full h-2.5 rounded-full bg-purple-950 overflow-hidden border border-white/10">
            <div
              className={`h-full rounded-full transition-all duration-500 ${
                isSpecial
                  ? 'bg-gradient-to-r from-pink-500 via-amber-300 to-[#e8c589]'
                  : 'bg-gradient-to-r from-purple-500 via-pink-500 to-rose-400'
              }`}
              style={{ width: `${pct}%` }}
            />
          </div>
          <p className="text-[11px] text-purple-200/70 tabular-nums">
            Faltam <strong className="text-white">{missingXp} XP</strong> pra liberar{' '}
            {def?.title || 'esta função'}.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
          <button
            type="button"
            onClick={() => setExtendedView('missoes')}
            className="min-h-[44px] px-3 rounded-2xl bg-gradient-to-r from-[#7c3aed] to-[#e11d74] text-white text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer nm-tactile"
          >
            <MissionCompassIcon className="w-4 h-4" />
            <span>Missões</span>
          </button>

          <button
            type="button"
            onClick={() => setExtendedView('conquistas')}
            className="min-h-[44px] px-3 rounded-2xl bg-white/10 hover:bg-white/16 border border-white/15 text-amber-200 text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer nm-tactile"
          >
            <Trophy className="w-4 h-4" />
            <span>Conquistas</span>
          </button>

          <button
            type="button"
            onClick={() => setExtendedView('perfil')}
            className="min-h-[44px] px-3 rounded-2xl bg-purple-950/75 hover:bg-purple-900/75 border border-purple-400/35 text-purple-100 text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer nm-tactile"
          >
            <Sparkles className="w-4 h-4 text-pink-300" />
            <span>Diárias</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </motion.div>
  );
};
