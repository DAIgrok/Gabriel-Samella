import React from 'react';
import {
  Home,
  Mail,
  Image as ImageIcon,
  Music,
  User,
  Trees,
  Trophy,
  Gamepad2,
  Cat,
  ShoppingBag,
  MessageCircle,
  BookHeart,
  Settings,
  X,
  ChevronRight,
  Target,
  CalendarDays,
  Bell,
  Laugh,
  MessageCircleQuestion,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { motion, AnimatePresence } from 'motion/react';
import { ActiveTab, ExtendedView } from '../types';
import { PET_SPECIES_CATALOG } from '../data/initialData';
import { getCouplePhotoUrl, REAL_PHOTO_SLOTS } from '../data/mediaAssets';
import { SmartPhoto } from './SmartPhoto';
import {
  AquariumCoralIcon,
  DiamondGemIcon,
  DreamHouseCrestIcon,
  MissionCompassIcon,
} from './icons/CustomIcons';
import { LevelBadge } from './LevelBadge';
import { usePlayerLevel } from '../hooks/usePlayerLevel';
import { getRequiredLevel } from '../utils/levelUnlocks';

export const Navigation: React.FC = () => {
  const {
    activeTab,
    extendedView,
    setActiveTab,
    setExtendedView,
    isDrawerOpen,
    setIsDrawerOpen,
    coins,
    config,
    kitten,
    photos,
    unreadChatCount,
    setIsPermissionsModalOpen,
    isSpectator,
  } = useApp();
  const { level } = usePlayerLevel();

  const currentSpecies = PET_SPECIES_CATALOG.find((s) => s.type === (kitten.petType || 'cat')) || PET_SPECIES_CATALOG[0];
  const petDisplayName = kitten.name?.trim() || currentSpecies.name;

  const navItems: { id: ActiveTab; label: string; icon: React.ElementType; badge?: number }[] = [
    { id: 'inicio', label: 'Início', icon: Home },
    { id: 'cartas', label: 'Cartas', icon: Mail },
    { id: 'fotos', label: 'Fotos', icon: ImageIcon },
    { id: 'conversas', label: 'Chat', icon: MessageCircle, badge: unreadChatCount },
    { id: 'musica', label: 'Música', icon: Music },
    { id: 'perfil', label: 'Perfil', icon: User },
  ];

  const allDrawerItems: { id: ExtendedView; label: string; icon: React.ElementType; color: string; badge?: string }[] = [
    { id: 'inicio', label: 'Início', icon: Home, color: 'text-pink-400' },
    { id: 'conversas', label: 'Nossa conversa', icon: MessageCircle, color: 'text-pink-300', badge: unreadChatCount > 0 ? String(unreadChatCount) : undefined },
    { id: 'casa', label: 'Nosso Lar 3D', icon: DreamHouseCrestIcon, color: 'text-pink-300', badge: 'Manutenção' },
    { id: 'aquario', label: 'Aquário 3D', icon: AquariumCoralIcon, color: 'text-cyan-300', badge: '3D' },
    { id: 'missoes', label: 'Desafios e datas', icon: MissionCompassIcon, color: 'text-amber-300' },
    { id: 'cartas', label: 'Cartas para você', icon: Mail, color: 'text-pink-400' },
    { id: 'fotos', label: 'Nossas fotos', icon: ImageIcon, color: 'text-purple-400' },
    { id: 'musica', label: 'Nossas músicas', icon: Music, color: 'text-indigo-400' },
    { id: 'arvore', label: 'Árvore do Amor', icon: Trees, color: 'text-teal-300', badge: 'Manutenção' },
    { id: 'conquistas', label: 'Momentos desbloqueados', icon: Trophy, color: 'text-amber-300' },
    { id: 'metas', label: 'Planos que a gente quer viver', icon: Target, color: 'text-pink-300' },
    { id: 'calendario', label: 'Datas marcadas', icon: CalendarDays, color: 'text-pink-300' },
    { id: 'jogos', label: 'Hora de jogar', icon: Gamepad2, color: 'text-indigo-400' },
    { id: 'gatinho', label: `Mascote (${petDisplayName})`, icon: Cat, color: 'text-pink-300', badge: 'Manutenção' },
    { id: 'loja', label: 'Vales do casal', icon: ShoppingBag, color: 'text-rose-400', badge: `${coins}` },
    { id: 'frases', label: 'Coisas que eu te diria', icon: BookHeart, color: 'text-pink-300' },
    { id: 'perolas', label: 'Pérolas', icon: Laugh, color: 'text-pink-300' },
    { id: 'perguntas', label: 'Perguntas', icon: MessageCircleQuestion, color: 'text-purple-300' },
    { id: 'config', label: 'Cantinho do Gabriel', icon: Settings, color: 'text-amber-200' },
  ];

  const drawerItems = allDrawerItems.filter((item) => item.id !== 'config' || isSpectator);

  return (
    <>
      {/* Bottom Liquid Glass Navigation Bar (Mobile & Landscape Phones/Tablets) */}
      <nav
        aria-label="Navegação principal"
        className="fixed bottom-0 left-0 right-0 z-30 pointer-events-auto select-none lg:hidden"
      >
        <div className="max-w-xl mx-auto px-3 pb-safe pb-2 pt-1">
          <div className="relative liquid-glass-nav rounded-[26px] px-1.5 py-1.5">
            {/* Nav icons row */}
            <div className="flex items-center justify-around relative z-10">
              {navItems.map((item) => {
                const Icon = item.icon;
                const isActive =
                  activeTab === item.id &&
                  ['inicio', 'cartas', 'fotos', 'conversas', 'musica', 'perfil'].includes(extendedView);

                return (
                  <button
                    key={item.id}
                    id={`nav-tab-${item.id}`}
                    onClick={() => setActiveTab(item.id)}
                    className={`min-h-[44px] min-w-[44px] flex-1 flex flex-col items-center justify-center py-1 px-1.5 rounded-[20px] transition-all duration-300 relative cursor-pointer ${
                      isActive
                        ? 'text-white'
                        : 'text-purple-100/70 hover:text-white active:scale-95'
                    }`}
                  >
                    {isActive && (
                      <motion.div
                        layoutId="activeNavBubble"
                        className="absolute inset-0 bg-gradient-to-b from-white/20 via-purple-500/25 to-pink-500/25 rounded-[20px] border border-white/25 shadow-[inset_0_1px_0_rgba(255,255,255,0.4),0_4px_14px_rgba(225,29,116,0.28)]"
                        transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                      />
                    )}

                    <div className="relative">
                      <Icon
                        className={`w-[19px] h-[19px] mb-0.5 relative z-10 ${
                          isActive ? 'text-pink-200 stroke-[2.2]' : 'stroke-[1.75]'
                        }`}
                      />
                      {item.badge !== undefined && item.badge > 0 && (
                        <span className="absolute -top-1.5 -right-2 min-w-[16px] h-4 px-1 rounded-full bg-pink-600 text-white text-[9px] font-bold flex items-center justify-center shadow-[0_0_8px_rgba(225,29,116,0.85)]">
                          {item.badge > 9 ? '9+' : item.badge}
                        </span>
                      )}
                      {!isSpectator && getRequiredLevel(item.id) > level && (
                        <span className="absolute -top-2 -right-3 px-1 py-[1px] rounded-full bg-black/80 border border-[#e8c589]/55 text-[8px] font-mono font-bold text-[#fde68a] leading-none">
                          {getRequiredLevel(item.id)}
                        </span>
                      )}
                    </div>

                    <span
                      className={`text-[10px] tracking-tight relative z-10 ${
                        isActive ? 'text-white font-semibold' : 'text-purple-100/75 font-medium'
                      }`}
                    >
                      {item.label}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </nav>

      {/* Side Drawer Menu Modal */}
      <AnimatePresence>
        {isDrawerOpen && (
          <div className="fixed inset-0 z-50 overflow-hidden">
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsDrawerOpen(false)}
              className="absolute inset-0 bg-black/80 backdrop-blur-md"
            />

            {/* Drawer Content */}
            <motion.div
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 300 }}
              className="absolute top-0 bottom-0 left-0 w-80 max-w-[85vw] bg-[#050208] border-r border-white/10 shadow-2xl flex flex-col p-5 z-10 overflow-y-auto"
            >
              {/* Drawer Header */}
              <div className="flex items-center justify-between pb-4 border-b border-purple-500/20">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-full p-0.5 bg-gradient-to-tr from-purple-600 via-pink-500 to-rose-400 shadow-[0_0_15px_rgba(244,114,182,0.5)] overflow-hidden">
                    <SmartPhoto
                      photo={photos[3]}
                      photoIndex={4}
                      src={getCouplePhotoUrl(photos, 3, REAL_PHOTO_SLOTS.drawerAvatar)}
                      alt="Gabriel e Samella"
                      className="w-full h-full rounded-full"
                      hideDetails
                    />
                  </div>
                  <div>
                    <h2 className="font-romantic text-2xl text-pink-200 neon-title-glow tracking-wide flex items-center gap-1">
                      Nosso Mundo <span className="text-pink-400 font-sans text-base">♡</span>
                    </h2>
                    <p className="text-xs text-purple-300/70 font-medium">
                      {config.partnerName} & {config.myName}
                    </p>
                  </div>
                </div>

                <button
                  id="btn-close-drawer"
                  onClick={() => setIsDrawerOpen(false)}
                  className="w-8 h-8 rounded-full glass-panel flex items-center justify-center text-purple-200 hover:text-white cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Balance Box */}
              <div className="my-4 p-3.5 rounded-2xl glass border border-white/10 flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <DiamondGemIcon className="w-5 h-5 text-pink-300" />
                  <div>
                    <span className="text-[10px] text-white/40 block uppercase tracking-wider">
                      Nível {level} · Saldo de Amor
                    </span>
                    <span className="text-sm font-semibold text-white tabular-nums">{coins} Diamantes</span>
                  </div>
                </div>

                <button
                  onClick={() => setExtendedView('loja')}
                  className="px-3 py-1 rounded-xl glass hover:bg-white/10 border border-white/10 text-xs font-semibold text-purple-300 cursor-pointer"
                >
                  Loja
                </button>
              </div>

              {/* Navigation List */}
              <div className="space-y-1.5 flex-1 py-1">
                {drawerItems.map((item) => {
                  const Icon = item.icon;
                  const isSelected = extendedView === item.id;

                  return (
                    <button
                      key={item.id}
                      id={`drawer-item-${item.id}`}
                      onClick={() => setExtendedView(item.id)}
                      className={`w-full flex items-center justify-between p-3 rounded-2xl transition-all cursor-pointer ${
                        isSelected
                          ? 'glass border border-purple-500/40 text-white shadow-md'
                          : 'text-white/70 hover:bg-white/5 hover:text-white'
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <Icon className={`w-5 h-5 ${item.color}`} />
                        <span className="text-sm font-medium">{item.label}</span>
                      </div>

                      <div className="flex items-center gap-1.5">
                        <LevelBadge gateId={item.id} currentLevel={level} isSpectator={isSpectator} compact />
                        {item.badge && (
                          <span className="text-[10px] bg-purple-500/20 text-purple-200 px-2 py-0.5 rounded-full border border-purple-400/30">
                            {item.badge}
                          </span>
                        )}
                        <ChevronRight className="w-4 h-4 text-white/30" />
                      </div>
                    </button>
                  );
                })}
                <div className="pt-2 space-y-1.5 border-t border-white/10 mt-2">
                  <button
                    type="button"
                    onClick={() => {
                      setIsDrawerOpen(false);
                      setIsPermissionsModalOpen(true);
                    }}
                    className="w-full flex items-center justify-between p-3 rounded-2xl text-pink-200 hover:bg-white/5 hover:text-white transition-all cursor-pointer"
                  >
                    <div className="flex items-center gap-3">
                      <Bell className="w-5 h-5 text-pink-300" />
                      <span className="text-sm font-medium">Permissões do Aparelho</span>
                    </div>
                    <ChevronRight className="w-4 h-4 text-white/30" />
                  </button>
                </div>
              </div>

              {/* Drawer Footer with romantic quote */}
              <div className="pt-4 border-t border-white/10 text-center">
                <p className="text-xs text-white/40 italic font-serif leading-relaxed">
                  "O amor não se mede em dias, mas na intensidade de cada segundo ao seu lado."
                </p>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
};
