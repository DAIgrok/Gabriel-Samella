import React, { useEffect, useRef } from 'react';
import { AppProvider, useApp } from './context/AppContext';
import { BackgroundSlideshow } from './components/BackgroundSlideshow';
import { HomeVideoWallpaper } from './components/HomeVideoWallpaper';
import { LoadingScreen } from './components/LoadingScreen';
import { LoginScreen } from './components/LoginScreen';
import { Navigation } from './components/Navigation';
import { FloatingCoupleChat } from './components/FloatingCoupleChat';
import { ChatCallModal } from './components/ChatCallModal';
import { HomeView } from './components/HomeView';
import { LettersView } from './components/views/LettersView';
import { PhotosView } from './components/views/PhotosView';
import { MusicView } from './components/views/MusicView';
import { PhrasesView } from './components/views/PhrasesView';
import { AchievementsView } from './components/views/AchievementsView';
import { GamesView } from './components/views/GamesView';
import { StoreView } from './components/views/StoreView';
import { ChatView } from './components/views/ChatView';
import { ProfileView } from './components/views/ProfileView';
import { GoalsView } from './components/views/GoalsView';
import { CalendarView } from './components/views/CalendarView';
import { EasterEggModal } from './components/EasterEggModal';
import { HeartRain } from './components/HeartRain';
import { AmbientParticlesCanvas } from './components/AmbientParticlesCanvas';
import { SeasonalDecorOverlay } from './components/SeasonalDecorOverlay';
import { Sidebar } from './components/Sidebar';
import { AquariumView } from './components/views/AquariumView';
import { MissionsView } from './components/views/MissionsView';
import { MaintenanceView } from './components/views/MaintenanceView';
import { AdminSettingsModal } from './components/views/AdminSettingsModal';
import { PhotoVisualizerModal } from './components/PhotoVisualizerModal';
import { PermissionsModal } from './components/PermissionsModal';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { ArrowLeft, MessageCircle, X } from 'lucide-react';
import { DiamondGemIcon, VectorGlyphIcon } from './components/icons/CustomIcons';
import { trackDailyAction } from './utils/progressionSystem';

const MainAppContent: React.FC = () => {
  const prefersReducedMotion = useReducedMotion();
  const {
    isLoading,
    isLoggedIn,
    isSpectator,
    extendedView,
    setExtendedView,
    goBack,
    toastMessage,
    inAppChatToast,
    dismissInAppChatToast,
    isSettingsOpen,
    setIsSettingsOpen,
    selectedPhoto,
    setSelectedPhoto,
    selectedLetter,
    isPlaying,
    gameRecords,
    unlockAchievement,
    photos,
    chatLockConfig,
    isChatUnlocked,
    isDrawerOpen,
  } = useApp();

  const lastPhotoIdRef = useRef<string | null>(null);
  const lastLetterIdRef = useRef<string | null>(null);
  const wasPlayingRef = useRef(false);
  const lastGamesPlayedRef = useRef<number | null>(null);

  useEffect(() => {
    if (!isLoggedIn) return;
    trackDailyAction('open_tab', 1, extendedView);
    if (extendedView === 'loja') trackDailyAction('visit_store', 1);
    if (extendedView === 'calendario') trackDailyAction('visit_calendar', 1);
    if (extendedView === 'metas') trackDailyAction('visit_goals', 1);
    if (extendedView === 'frases') {
      trackDailyAction('visit_phrases', 1);
      unlockAchievement('ach-phrases-visit');
    }
    if (extendedView === 'conquistas') trackDailyAction('visit_achievements', 1);
    if (extendedView === 'aquario') trackDailyAction('visit_aquarium', 1);
    if (extendedView === 'perfil') trackDailyAction('open_profile', 1);
  }, [isLoggedIn, extendedView, unlockAchievement]);

  useEffect(() => {
    if (!isLoggedIn || !selectedPhoto) {
      lastPhotoIdRef.current = null;
      return;
    }
    if (lastPhotoIdRef.current !== selectedPhoto.id) {
      lastPhotoIdRef.current = selectedPhoto.id;
      trackDailyAction('view_photo', 1);
    }
  }, [isLoggedIn, selectedPhoto]);

  useEffect(() => {
    if (!isLoggedIn || !selectedLetter) {
      lastLetterIdRef.current = null;
      return;
    }
    if (lastLetterIdRef.current !== selectedLetter.id) {
      lastLetterIdRef.current = selectedLetter.id;
      trackDailyAction('read_letter', 1);
    }
  }, [isLoggedIn, selectedLetter]);

  useEffect(() => {
    if (!isLoggedIn) return;
    if (isPlaying && !wasPlayingRef.current) {
      trackDailyAction('play_music', 1);
    }
    wasPlayingRef.current = isPlaying;
  }, [isLoggedIn, isPlaying]);

  useEffect(() => {
    const count = gameRecords?.gamesPlayed ?? 0;
    if (lastGamesPlayedRef.current === null) {
      lastGamesPlayedRef.current = count;
      return;
    }
    if (count > lastGamesPlayedRef.current) {
      trackDailyAction('play_game', count - lastGamesPlayedRef.current);
      lastGamesPlayedRef.current = count;
    }
  }, [gameRecords?.gamesPlayed]);

  if (isLoading) {
    return <LoadingScreen />;
  }

  if (!isLoggedIn) {
    return <LoginScreen />;
  }

  return (
    <div className="relative min-h-[100dvh] text-slate-100 font-sans selection:bg-pink-500/30 selection:text-pink-200 bg-[#050816] flex overflow-x-clip">

      {/* Heart Rain Overlay */}
      <HeartRain />

      {/* Seasonal Physics Particle Canvas (Snow, Ember Mist, Petals, Confetti, Fireflies) */}
      <AmbientParticlesCanvas />

      {/* Interactive Seasonal Decor Overlay (Halloween Pumpkins, Valentine Rose, Anniversary Banner) */}
      <SeasonalDecorOverlay />

      {/* Home Paris Eiffel Wallpaper on Home; Couple Memory Slideshow on other views */}
      {extendedView === 'inicio' ? <HomeVideoWallpaper /> : <BackgroundSlideshow />}

      {/* Persistent Left Sidebar on Desktop */}
      <Sidebar />

      {/* Main Content Area with subtle Reveal step-back when side drawer opens */}
      <motion.div
        animate={
          isDrawerOpen
            ? {
                scale: 0.94,
                x: 84,
                borderRadius: 28,
                opacity: 0.88,
              }
            : {
                scale: 1,
                x: 0,
                borderRadius: 0,
                opacity: 1,
              }
        }
        transition={{ type: 'spring', stiffness: 320, damping: 32 }}
        style={isDrawerOpen ? { transformOrigin: 'center right' } : { transform: 'none' }}
        className={`relative z-10 flex-1 min-w-0 min-h-screen px-3 sm:px-6 lg:px-8 pt-3 lg:pt-5 max-w-6xl xl:max-w-[1440px] mx-auto ${
          isDrawerOpen ? 'pointer-events-none overflow-hidden shadow-[0_24px_70px_rgba(0,0,0,0.8)]' : ''
        }`}
      >
        {/* If inside a sub-module, render top back button bar */}
        {extendedView !== 'inicio' && (
          <div className="flex items-center justify-between py-2 mb-2">
            <button
              onClick={goBack}
              className="flex items-center gap-1.5 px-3.5 min-h-[44px] rounded-2xl glass-panel-interactive text-purple-200 hover:text-white text-xs font-semibold border border-purple-500/30 shadow-md cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Voltar</span>
            </button>

            <span className="text-sm font-script text-pink-300">Nosso Mundo ♡</span>
          </div>
        )}

        {/* Smooth GPU-composited page transition between views */}
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={extendedView}
            initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 12, scale: 0.99 }}
            animate={prefersReducedMotion ? { opacity: 1 } : { opacity: 1, y: 0, scale: 1 }}
            exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -8, scale: 0.992 }}
            transition={{
              duration: prefersReducedMotion ? 0.12 : 0.22,
              ease: [0.22, 1, 0.36, 1],
            }}
            className="w-full h-full will-change-[transform,opacity]"
          >
            {extendedView === 'inicio' && <HomeView />}
            {extendedView === 'cartas' && <LettersView />}
            {extendedView === 'fotos' && <PhotosView />}
            {extendedView === 'musica' && <MusicView />}
            {extendedView === 'frases' && <PhrasesView />}
            {extendedView === 'arvore' && <MaintenanceView moduleId="arvore" />}
            {extendedView === 'casa' && <MaintenanceView moduleId="casa" />}
            {extendedView === 'aquario' && <AquariumView />}
            {extendedView === 'missoes' && <MissionsView />}
            {extendedView === 'conquistas' && <AchievementsView />}
            {extendedView === 'metas' && <GoalsView />}
            {extendedView === 'calendario' && <CalendarView />}
            {extendedView === 'jogos' && <GamesView />}
            {extendedView === 'gatinho' && <MaintenanceView moduleId="gatinho" />}
            {extendedView === 'loja' && <StoreView />}
            {extendedView === 'conversas' && <ChatView />}
            {(extendedView === 'perfil' || extendedView === 'config') && (
              <ProfileView />
            )}
          </motion.div>
        </AnimatePresence>
      </motion.div>

      {/* Persistent Bottom Floating Navigation & Side Drawer */}
      <Navigation />

      {/* Floating Couple Chat (hidden when already in full ChatView) */}
      {extendedView !== 'conversas' && <FloatingCoupleChat />}

      {/* WebRTC Voice & Video Call Overlay (only when chat lock is unlocked) */}
      {(!chatLockConfig.enabled || isChatUnlocked) && <ChatCallModal />}

      {/* Global Easter Egg Modal */}
      <EasterEggModal />

      {/* Global Settings Modal (Gabriel Creator Only) */}
      <AnimatePresence>
        {isSettingsOpen && isSpectator && (
          <AdminSettingsModal onClose={() => setIsSettingsOpen(false)} />
        )}
      </AnimatePresence>

      {/* Global Device Permissions Modal */}
      <PermissionsModal />

      {/* Global Photo Visualizer Modal */}
      <PhotoVisualizerModal
        photo={selectedPhoto}
        photos={photos}
        onClose={() => setSelectedPhoto(null)}
        onSelectPhoto={(p) => setSelectedPhoto(p)}
      />

      {/* WhatsApp-style 3-second clickable Chat Notification Banner */}
      <AnimatePresence>
        {inAppChatToast && (
          <motion.div
            initial={{ opacity: 0, y: -40, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -32, scale: 0.96 }}
            className="fixed top-4 left-1/2 -translate-x-1/2 z-50 w-[92vw] max-w-sm rounded-2xl bg-[#190830]/95 border border-pink-400/50 shadow-[0_12px_36px_rgba(236,72,153,0.45)] backdrop-blur-xl p-3 flex items-center gap-3 cursor-pointer"
            onClick={() => {
              dismissInAppChatToast();
              setExtendedView('conversas');
            }}
          >
            <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-purple-600 to-pink-500 flex items-center justify-center flex-shrink-0 border border-white/25">
              <MessageCircle className="w-5 h-5 text-white" />
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-bold text-pink-200 truncate">
                  Nova mensagem
                </span>
                <span className="text-[10px] text-purple-300/70">agora</span>
              </div>
              <p className="text-xs text-white/90 truncate">
                Você recebeu uma mensagem privada.
              </p>
            </div>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                dismissInAppChatToast();
              }}
              className="p-1 text-purple-300/70 hover:text-white cursor-pointer"
              aria-label="Fechar aviso"
            >
              <X className="w-4 h-4" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Global Toast Notification (Vector SVG icons, zero emojis) */}
      <AnimatePresence>
        {toastMessage && (
          <motion.div
            initial={{ opacity: 0, y: 30, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.9 }}
            className="fixed top-5 left-1/2 -translate-x-1/2 z-50 px-4 py-2.5 rounded-2xl bg-[#1c0836]/95 border border-pink-400/50 text-white text-xs font-semibold shadow-[0_0_25px_rgba(244,114,182,0.5)] backdrop-blur-md flex items-center gap-2 max-w-[90vw]"
          >
            <VectorGlyphIcon name={toastMessage.icon || 'sparkles'} className="w-4 h-4 text-pink-300 flex-shrink-0" />
            <span>{toastMessage.text}</span>
            {toastMessage.reward && toastMessage.reward > 0 && (
              <span className="px-2 py-0.5 rounded-full bg-pink-500/20 text-pink-300 border border-pink-400/40 text-[10px] font-mono inline-flex items-center gap-1">
                +{toastMessage.reward}
                <DiamondGemIcon className="w-3 h-3 text-pink-300" />
              </span>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export function App() {
  return (
    <AppProvider>
      <MainAppContent />
    </AppProvider>
  );
}

export default App;
