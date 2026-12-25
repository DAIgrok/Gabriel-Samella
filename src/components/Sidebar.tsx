import React from 'react';
import {
  Menu,
  Home,
  Cat,
  Trees,
  ShoppingBag,
  Mail,
  Gamepad2,
  Trophy,
  MessageCircle,
  Target,
  CalendarDays,
  Laugh,
  MessageCircleQuestion,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { ExtendedView } from '../types';
import {
  AquariumCoralIcon,
  DreamHouseCrestIcon,
  MissionCompassIcon,
} from './icons/CustomIcons';
import { LevelBadge } from './LevelBadge';
import { usePlayerLevel } from '../hooks/usePlayerLevel';

export const Sidebar: React.FC = () => {
  const { extendedView, setExtendedView, isDrawerOpen, setIsDrawerOpen, unreadChatCount, isSpectator } = useApp();
  const { level } = usePlayerLevel();

  const navItems: { id: ExtendedView; label: string; icon: React.ElementType; maintenance?: boolean }[] = [
    { id: 'inicio', label: 'Início', icon: Home },
    { id: 'conversas', label: 'Chat', icon: MessageCircle },
    { id: 'casa', label: 'Nosso Lar', icon: DreamHouseCrestIcon, maintenance: true },
    { id: 'aquario', label: 'Aquário', icon: AquariumCoralIcon },
    { id: 'gatinho', label: 'Mascote', icon: Cat, maintenance: true },
    { id: 'arvore', label: 'Árvore', icon: Trees, maintenance: true },
    { id: 'missoes', label: 'Desafios', icon: MissionCompassIcon },
    { id: 'loja', label: 'Vales', icon: ShoppingBag },
    { id: 'cartas', label: 'Cartas', icon: Mail },
    { id: 'jogos', label: 'Jogos', icon: Gamepad2 },
    { id: 'metas', label: 'Planos', icon: Target },
    { id: 'calendario', label: 'Datas', icon: CalendarDays },
    { id: 'perolas', label: 'Pérolas', icon: Laugh },
    { id: 'perguntas', label: 'Perguntas', icon: MessageCircleQuestion },
    { id: 'conquistas', label: 'Momentos', icon: Trophy },
  ];

  return (
    <aside
      className="hidden lg:flex flex-col items-center justify-between w-24 flex-shrink-0 min-h-screen py-5 border-r border-purple-500/20 bg-[#090314]/90 backdrop-blur-xl z-30 select-none sticky top-0"
      style={{ maxHeight: '100vh' }}
    >
      {/* Top: Hamburger Menu */}
      <div className="w-full flex justify-center pb-3">
        <button
          onClick={() => setIsDrawerOpen(!isDrawerOpen)}
          className="w-12 h-12 rounded-2xl flex items-center justify-center text-pink-300 hover:text-white hover:bg-purple-900/40 border border-purple-500/20 transition-all cursor-pointer"
          title="Abrir Menu Completo"
        >
          <Menu className="w-6 h-6" />
        </button>
      </div>

      {/* Center: Nav Items List */}
      <nav className="flex flex-col items-center gap-2 w-full px-2 my-auto overflow-y-auto no-scrollbar">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive =
            extendedView === item.id ||
            (item.id === 'inicio' && ['inicio', 'fotos', 'musica', 'perfil'].includes(extendedView) && extendedView === 'inicio');

          return (
            <button
              key={item.id}
              onClick={() => setExtendedView(item.id)}
              title={item.maintenance ? `${item.label} (Em manutenção)` : item.label}
              className={`relative w-full py-2 px-1 rounded-2xl flex flex-col items-center justify-center gap-1 transition-all duration-200 cursor-pointer ${
                isActive
                  ? 'bg-gradient-to-b from-[#6b21a8] to-[#9333ea] border border-pink-400/40 shadow-[0_0_15px_rgba(236,72,153,0.35)] text-white'
                  : 'text-purple-200/75 hover:text-white hover:bg-purple-900/30'
              }`}
            >
              <Icon
                className={`w-5 h-5 ${
                  isActive
                    ? 'text-white drop-shadow-[0_0_8px_rgba(255,255,255,0.7)]'
                    : 'text-purple-200/80'
                }`}
              />
              {item.id === 'conversas' && unreadChatCount > 0 && (
                <span className="absolute top-1.5 right-2.5 min-w-[16px] h-4 px-1 rounded-full bg-pink-500 text-white text-[9px] font-bold flex items-center justify-center shadow">
                  {unreadChatCount > 9 ? '9+' : unreadChatCount}
                </span>
              )}
              <span className="text-[10px] font-medium leading-tight text-center">
                {item.label}
              </span>
              <LevelBadge gateId={item.id} currentLevel={level} isSpectator={isSpectator} compact />
              {item.maintenance && (
                <span className="text-[8px] font-semibold uppercase tracking-wide text-amber-300/85">
                  Manutenção
                </span>
              )}
            </button>
          );
        })}
      </nav>

      {/* Bottom: Romantic Vertical Handwritten Script matching photo */}
      <div className="pt-4 flex flex-col items-center text-center">
        <div className="font-romantic text-base text-pink-300/80 leading-tight space-y-0.5 select-none drop-shadow-[0_0_8px_rgba(244,114,182,0.4)]">
          <div>Você</div>
          <div>é o meu</div>
          <div>lugar</div>
          <div>favorito</div>
          <div className="text-pink-400 text-sm">♡</div>
        </div>
      </div>
    </aside>
  );
};
