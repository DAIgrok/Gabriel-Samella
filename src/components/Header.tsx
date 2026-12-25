import React, { useState } from 'react';
import { Menu, Settings, Award } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { usePlayerLevel } from '../hooks/usePlayerLevel';
import { DiamondGemIcon } from './icons/CustomIcons';

export const Header: React.FC = () => {
  const {
    isDrawerOpen,
    setIsDrawerOpen,
    setIsSettingsOpen,
    coins,
    setExtendedView,
    triggerEasterEgg,
    triggerHeartExplosion,
    config,
    isSpectator,
  } = useApp();
  const { level } = usePlayerLevel();
  const [logoTapCount, setLogoTapCount] = useState(0);

  const handleLogoClick = () => {
    triggerHeartExplosion();
    const nextCount = logoTapCount + 1;
    setLogoTapCount(nextCount);
    if (nextCount >= 5) {
      triggerEasterEgg('egg-konami-love');
      setLogoTapCount(0);
    }
  };

  return (
    <header className="w-full flex items-center justify-between py-2 px-1 select-none gap-2">
      {/* Mobile Menu trigger & Left Title Info */}
      <div className="flex items-center gap-3 min-w-0">
        <button
          onClick={() => setIsDrawerOpen(!isDrawerOpen)}
          className="md:hidden min-w-[44px] min-h-[44px] rounded-2xl bg-[#16092d]/85 border border-white/15 shadow-[0_8px_22px_-8px_rgba(0,0,0,0.75),inset_0_1px_0_rgba(255,255,255,0.2)] flex items-center justify-center text-pink-200 hover:text-white hover:border-[#e8c589]/40 nm-tactile cursor-pointer shrink-0"
          title="Abrir Menu"
          aria-label="Abrir Menu"
        >
          <Menu className="w-5 h-5" />
        </button>

        <div onClick={handleLogoClick} className="cursor-pointer group min-w-0">
          <div className="flex items-center gap-1.5">
            <h1 className="font-romantic text-3xl md:text-4xl text-pink-100 neon-title-glow tracking-wide truncate">
              Nosso Mundo
            </h1>
            <span className="text-pink-300 text-2xl font-light drop-shadow-[0_0_10px_rgba(244,114,182,0.8)] shrink-0">
              ♡
            </span>
          </div>
          <p className="text-xs md:text-sm text-purple-200/80 font-sans tracking-wider flex items-center gap-1.5 mt-0.5">
            <span>{config.myName || 'Gabriel'}</span>
            <span className="text-pink-400 text-xs">♡</span>
            <span>{config.partnerName || 'Samella'}</span>
          </p>
        </div>
      </div>

      {/* Right Side: Level, Diamonds & Creator Settings (Gabriel only) */}
      <div className="flex items-center gap-2 shrink-0">
        <button
          onClick={() => setExtendedView('perfil')}
          title="Seu Nível & Desbloqueios"
          className="flex items-center gap-1 px-2.5 min-h-[44px] rounded-full bg-gradient-to-b from-[#2a0f4d]/90 to-[#140529]/95 border border-[#e8c589]/40 text-xs font-bold text-[#fde68a] shadow-[0_10px_24px_-10px_rgba(0,0,0,0.8)] nm-tactile cursor-pointer tabular-nums"
        >
          <Award className="w-3.5 h-3.5 text-[#e8c589]" />
          <span className="font-mono">Nv.{level}</span>
        </button>

        <button
          onClick={() => setExtendedView('loja')}
          title="Loja — Seus Diamantes"
          className="flex items-center gap-2 px-3 min-h-[44px] rounded-full bg-gradient-to-b from-[#230e44]/90 to-[#120626]/95 hover:from-[#30145c]/95 hover:to-[#190935]/95 border border-white/15 hover:border-[#e8c589]/45 text-xs font-semibold text-pink-100 shadow-[0_12px_28px_-10px_rgba(0,0,0,0.82),0_0_18px_-8px_rgba(225,29,116,0.35),inset_0_1px_0_rgba(255,255,255,0.22)] nm-tactile cursor-pointer group"
        >
          <DiamondGemIcon className="w-4 h-4 text-pink-300 group-hover:scale-110 transition-transform" />
          <span className="font-mono text-sm tabular-nums">{coins}</span>
        </button>

        {isSpectator ? (
          <button
            onClick={() => setIsSettingsOpen(true)}
            title="Cantinho do Gabriel"
            aria-label="Cantinho do Gabriel"
            className="min-w-[44px] min-h-[44px] rounded-full bg-[#170a2c]/85 hover:bg-[#2a124d] border border-[#e8c589]/40 shadow-[0_10px_24px_-8px_rgba(0,0,0,0.8),inset_0_1px_0_rgba(255,255,255,0.2)] flex items-center justify-center text-[#e8c589] hover:text-white nm-tactile cursor-pointer"
          >
            <Settings className="w-4 h-4" />
          </button>
        ) : (
          <div
            aria-hidden="true"
            className="min-w-[44px] min-h-[44px] rounded-full bg-[#170a2c]/70 border border-[#e8c589]/25 shadow-[0_10px_24px_-8px_rgba(0,0,0,0.8),inset_0_1px_0_rgba(255,255,255,0.12)] flex items-center justify-center text-[#e8c589]/65 pointer-events-none select-none"
          >
            <Settings className="w-4 h-4" />
          </div>
        )}
      </div>
    </header>
  );
};
