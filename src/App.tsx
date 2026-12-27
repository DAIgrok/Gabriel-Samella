import React, { useEffect, useRef } from 'react';
import { AppProvider, useApp } from './context/AppContext';
import { BackgroundSlideshow } from './components/BackgroundSlideshow';
import { HomeVideoWallpaper } from './components/HomeVideoWallpaper';
import { LoadingScreen } from './components/LoadingScreen';
import { LoginScreen } from './components/LoginScreen';
import { Navigation } from './components/Navigation';
import { FloatingCoupleChat } from './components/FloatingCoupleChat';
import { FloatingMissionsMenu } from './components/FloatingMissionsMenu';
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
import { WeatherEffectsOverlay } from './components/weather/WeatherEffectsOverlay';
import { WeatherProvider } from './hooks/useWeatherState';
import { SeasonalDecorOverlay } from './components/SeasonalDecorOverlay';
import { Sidebar } from './components/Sidebar';
import { AquariumView } from './components/views/AquariumView';
import { MissionsView } from './components/views/MissionsView';
import { MaintenanceView } from './components/views/MaintenanceView';
import { AdminSettingsModal } from './components/views/AdminSettingsModal';
import { PhotoVisualizerModal } from './components/PhotoVisualizerModal';
import { PermissionsModal } from './components/PermissionsModal';
import { FivemNotificationStack } from './components/FivemNotificationStack';
import { UpdateNoticeModal } from './components/UpdateNoticeModal';
import { PerolasView } from './components/views/PerolasView';
import { PerguntasView } from './components/views/PerguntasView';
import { DailyQuestionPopup } from './components/DailyQuestionPopup';
import { PhotoChallengeModal } from './components/PhotoChallengeModal';
import { SaudadeOvertakeBanner } from './components/SaudadeOvertakeBanner';
import { MorseTouchGlowOverlay } from './components/MorseTouchGlowOverlay';
import { LevelLockCard } from './components/LevelLockCard';
import { usePlayerLevel } from './hooks/usePlayerLevel';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { ArrowLeft } from 'lucide-react';
import { trackDailyAction } from './utils/progressionSystem';

const MainAppContent: React.FC = () => {
  const prefersReducedMotion = useReducedMotion();
  const {
    isLoading,
    isLoggedIn,
    isSpectator,
    journeyStarted,
    extendedView,
    setExtendedView,
    goBack,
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
    showToast,
  } = useApp();
  const { canAccess } = usePlayerLevel();
  const canAccessAquarium = canAccess('aquario');

  const lastPhotoIdRef = useRef<string | null>(null);
  const lastLetterIdRef = useRef<string | null>(null);
  const wasPlayingRef = useRef(false);
  const lastGamesPlayedRef = useRef<number | null>(null);

  useEffect(() => {
    if (!isLoggedIn || isSpectator || !journeyStarted) return;
    // Locked modules must not count toward daily visit missions or grant visit rewards.
    if (extendedView === 'aquario' && !canAccessAquarium) return;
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
    if (extendedView === 'perolas') trackDailyAction('visit_perolas', 1);
    if (extendedView === 'perguntas') trackDailyAction('visit_questions', 1);
    if (extendedView === 'musica') trackDailyAction('visit_music', 1);
    if (extendedView === 'perfil') trackDailyAction('open_profile', 1);
  }, [isLoggedIn, isSpectator, journeyStarted, extendedView, unlockAchievement, canAccessAquarium]);

  useEffect(() => {
    if (!isLoggedIn || isSpectator || !journeyStarted || !selectedPhoto) {
      lastPhotoIdRef.current = null;
      return;
    }
    if (lastPhotoIdRef.current !== selectedPhoto.id) {
      lastPhotoIdRef.current = selectedPhoto.id;
      trackDailyAction('view_photo', 1);
    }
  }, [isLoggedIn, isSpectator, journeyStarted, selectedPhoto]);

  useEffect(() => {
    if (!isLoggedIn || isSpectator || !journeyStarted || !selectedLetter) {
      lastLetterIdRef.current = null;
      return;
    }
    if (lastLetterIdRef.current !== selectedLetter.id) {
      lastLetterIdRef.current = selectedLetter.id;
      trackDailyAction('read_letter', 1);
    }
  }, [isLoggedIn, isSpectator, journeyStarted, selectedLetter]);

  useEffect(() => {
    if (!isLoggedIn || isSpectator || !journeyStarted) return;
    if (isPlaying && !wasPlayingRef.current) {
      trackDailyAction('play_music', 1);
    }
    wasPlayingRef.current = isPlaying;
  }, [isLoggedIn, isSpectator, journeyStarted, isPlaying]);

  useEffect(() => {
    if (!isLoggedIn || isSpectator || !journeyStarted) return;
    const count = gameRecords?.gamesPlayed ?? 0;
    if (lastGamesPlayedRef.current === null) {
      lastGamesPlayedRef.current = count;
      return;
    }
    if (count > lastGamesPlayedRef.current) {
      trackDailyAction('play_game', count - lastGamesPlayedRef.current);
      lastGamesPlayedRef.current = count;
    }
  }, [isLoggedIn, isSpectator, journeyStarted, gameRecords?.gamesPlayed]);

  useEffect(() => {
    if (!isLoggedIn || isSpectator) return;
    const onMissionReady = (event: Event) => {
      const detail = (event as CustomEvent<{ id?: string; title?: string }>).detail;
      if (!detail?.title) return;
      showToast(`Missão pronta: ${detail.title}.`, 'sparkles', undefined, {
        targetView: 'perfil',
      });
    };
    window.addEventListener('nm:daily-mission-ready', onMissionReady);
    return () => window.removeEventListener('nm:daily-mission-ready', onMissionReady);
  }, [isLoggedIn, isSpectator, showToast]);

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

      {/* Seasonal Physics Particle Canvas (yields cleanly to weather canvas during rain/storm/snow) */}
      <AmbientParticlesCanvas />

      {/* Dynamic Real-Time Weather Overlay (Parelheiros, SP: clear, rain, storm, snow) */}
      <WeatherEffectsOverlay />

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
              className="flex items-center gap-1.5 px-4 min-h-[44px] rounded-full nm-btn-smoked-chrome text-purple-100 hover:text-white text-xs font-semibold cursor-pointer"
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
            {extendedView === 'cartas' && (canAccess('cartas') ? <LettersView /> : <LevelLockCard gateId="cartas" />)}
            {extendedView === 'fotos' && (canAccess('fotos') ? <PhotosView /> : <LevelLockCard gateId="fotos" />)}
            {extendedView === 'musica' && (canAccess('musica') ? <MusicView /> : <LevelLockCard gateId="musica" />)}
            {extendedView === 'frases' && (canAccess('frases') ? <PhrasesView /> : <LevelLockCard gateId="frases" />)}
            {extendedView === 'arvore' && <MaintenanceView moduleId="arvore" />}
            {extendedView === 'casa' && <MaintenanceView moduleId="casa" />}
            {extendedView === 'aquario' && (canAccess('aquario') ? <AquariumView /> : <LevelLockCard gateId="aquario" />)}
            {extendedView === 'missoes' && <MissionsView />}
            {extendedView === 'conquistas' && <AchievementsView />}
            {extendedView === 'metas' && (canAccess('metas') ? <GoalsView /> : <LevelLockCard gateId="metas" />)}
            {extendedView === 'calendario' && (canAccess('calendario') ? <CalendarView /> : <LevelLockCard gateId="calendario" />)}
            {extendedView === 'jogos' && (canAccess('jogos') ? <GamesView /> : <LevelLockCard gateId="jogos" />)}
            {extendedView === 'gatinho' && <MaintenanceView moduleId="gatinho" />}
            {extendedView === 'loja' && (canAccess('loja') ? <StoreView /> : <LevelLockCard gateId="loja" />)}
            {extendedView === 'perolas' && <PerolasView />}
            {extendedView === 'perguntas' && <PerguntasView />}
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

      {/* Tiny collapsible Floating Missions Menu (opposite side of chat button) */}
      <FloatingMissionsMenu />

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

      {/* Compact FiveM-style bottom-left push notifications (swipe to dismiss, click to navigate) */}
      <FivemNotificationStack />

      {/* One-time update changelog modal (no timer, shown once per update ID) */}
      <UpdateNoticeModal />

      {/* Daily live-camera AI photo challenge (5 min window for Samella) */}
      <PhotoChallengeModal />

      {/* Daily question popup (queued after update notice & active photo challenge) */}
      <DailyQuestionPopup />

      {/* Animated romantic Saudade duel overtake alert for both Gabriel & Samella */}
      <SaudadeOvertakeBanner />

      {/* Focused Morse/ASCII heart light spotlight on buttons, clickable cards & menu */}
      <MorseTouchGlowOverlay />
    </div>
  );
};

export function App() {
  return (
    <WeatherProvider>
      <AppProvider>
        <MainAppContent />
      </AppProvider>
    </WeatherProvider>
  );
}

export default App;
