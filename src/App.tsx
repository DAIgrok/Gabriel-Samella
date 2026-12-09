import React from 'react';
import { AppProvider, useApp } from './context/AppContext';
import { BackgroundSlideshow } from './components/BackgroundSlideshow';
import { LoadingScreen } from './components/LoadingScreen';
import { LoginScreen } from './components/LoginScreen';
import { Navigation } from './components/Navigation';
import { SantaCompanion } from './components/SantaCompanion';
import { FloatingCoupleChat } from './components/FloatingCoupleChat';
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
import { MissionsView } from './components/views/MissionsView';
import { AdminSettingsModal } from './components/views/AdminSettingsModal';
import { PhotoVisualizerModal } from './components/PhotoVisualizerModal';
import { PermissionsModal } from './components/PermissionsModal';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { ArrowLeft, MessageCircle, X } from 'lucide-react';
import { DiamondGemIcon, VectorGlyphIcon } from './components/icons/CustomIcons';

const LoveTreeView = React.lazy(() => import('./components/views/LoveTreeView').then((module) => ({ default: module.LoveTreeView })));
const KittenView = React.lazy(() => import('./components/views/KittenView').then((module) => ({ default: module.KittenView })));
const DreamHouseView = React.lazy(() => import('./components/views/DreamHouseView').then((module) => ({ default: module.DreamHouseView })));
const AquariumView = React.lazy(() => import('./components/views/AquariumView').then((module) => ({ default: module.AquariumView })));

const MaintenanceView: React.FC<{ title: string; description: string }> = ({ title, description }) => (
  <main className="relative mx-auto flex min-h-[72svh] w-full max-w-3xl items-center justify-center px-5 py-16">
    <section className="w-full overflow-hidden rounded-[32px] border border-white/12 bg-gradient-to-br from-slate-950/90 via-[#17162b]/90 to-[#0d1d32]/90 p-7 text-center shadow-[0_28px_90px_rgba(0,0,0,.45)] backdrop-blur-2xl sm:p-10">
      <div className="mx-auto mb-5 grid h-16 w-16 place-items-center rounded-[22px] border border-sky-200/20 bg-gradient-to-br from-sky-300/20 via-violet-400/15 to-amber-200/15 text-2xl shadow-[inset_0_1px_0_rgba(255,255,255,.16),0_14px_36px_rgba(80,110,255,.16)]">✦</div>
      <p className="mb-2 text-[10px] font-semibold uppercase tracking-[.28em] text-sky-200/70">Nosso Mundo · em manutenção</p>
      <h1 className="mb-3 text-3xl font-semibold tracking-tight text-white">{title}</h1>
      <p className="mx-auto max-w-lg text-sm leading-7 text-slate-300/80">{description}</p>
      <div className="mx-auto mt-7 h-px max-w-xs bg-gradient-to-r from-transparent via-white/20 to-transparent" />
      <p className="mt-5 text-xs text-white/45">Estamos preparando uma nova versão deste espaço. Seus dados e progresso continuam guardados.</p>
    </section>
  </main>
);

const MainAppContent: React.FC = () => {
  const {
    isLoading,
    isLocked,
    extendedView,
    setExtendedView,
    toastMessage,
    inAppChatToast,
    dismissInAppChatToast,
    isSettingsOpen,
    setIsSettingsOpen,
    selectedPhoto,
    setSelectedPhoto,
    photos,
  } = useApp();

  const prefersReducedMotion = useReducedMotion();
  const navigationHistory = React.useRef<typeof extendedView[]>([]);

  // Scroll-responsive glass depth: only glass surfaces are softened, not gallery photos.
  React.useEffect(() => {
    if (isLoading || isLocked) return;
    const root = document.querySelector('.nm-app-shell');
    if (!root) return;
    const cards = Array.from(root.querySelectorAll<HTMLElement>(
      '.glass-panel, .glass-panel-interactive, .glass-card-glow'
    ));
    if (prefersReducedMotion || !('IntersectionObserver' in window)) {
      cards.forEach((card) => {
        card.classList.remove('nm-scroll-soft');
        card.style.removeProperty('--nm-scroll-opacity');
        card.style.removeProperty('--nm-scroll-blur');
        card.style.removeProperty('--nm-scroll-shift');
      });
      return;
    }
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        const card = entry.target as HTMLElement;
        const ratio = entry.intersectionRatio;
        const distance = 1 - ratio;
        card.classList.add('nm-scroll-soft');
        card.style.setProperty('--nm-scroll-opacity', String(0.82 + ratio * 0.18));
        card.style.setProperty('--nm-scroll-blur', `${distance * 0.55}px`);
        card.style.setProperty('--nm-scroll-shift', `${distance * 3}px`);
      });
    }, { threshold: [0, 0.1, 0.25, 0.5, 0.75, 1], rootMargin: '-8% 0px -8% 0px' });
    cards.forEach((card) => observer.observe(card));
    return () => observer.disconnect();
  }, [extendedView, isLoading, isLocked, prefersReducedMotion]);
  const lastExtendedView = React.useRef(extendedView);
  const navigatingBack = React.useRef(false);

  // Mantém o histórico de telas dentro do app sem acrescentar hashes ou IDs à URL.
  React.useEffect(() => {
    window.history.replaceState(
      { ...(window.history.state || {}), nmApp: true, nmView: extendedView },
      '',
      window.location.pathname + window.location.search
    );
  }, []);

  React.useEffect(() => {
    if (lastExtendedView.current !== extendedView) {
      if (navigatingBack.current) {
        navigatingBack.current = false;
      } else {
        navigationHistory.current.push(lastExtendedView.current);
        window.history.pushState(
          { nmApp: true, nmView: extendedView },
          '',
          window.location.pathname + window.location.search
        );
      }
      lastExtendedView.current = extendedView;
    }
  }, [extendedView]);

  React.useEffect(() => {
    const handleBrowserBack = (event: PopStateEvent) => {
      // Close an open photo first; the next back action can then navigate between app views.
      if (selectedPhoto) {
        setSelectedPhoto(null);
        window.history.pushState(
          { ...(event.state || {}), nmApp: true, nmView: extendedView },
          '',
          window.location.pathname + window.location.search
        );
        lastExtendedView.current = extendedView;
        return;
      }

      const previousView = event.state?.nmApp ? event.state.nmView : 'inicio';
      navigationHistory.current.pop();
      navigatingBack.current = true;
      setExtendedView(previousView || 'inicio');
    };
    window.addEventListener('popstate', handleBrowserBack);
    return () => window.removeEventListener('popstate', handleBrowserBack);
  }, [extendedView, selectedPhoto, setExtendedView, setSelectedPhoto]);

  const handleBackNavigation = () => {
    if (navigationHistory.current.length > 0 && window.history.state?.nmApp) {
      window.history.back();
      return;
    }
    const previousView = navigationHistory.current.pop();
    navigatingBack.current = true;
    setExtendedView(previousView || 'inicio');
  };

  if (isLoading) {
    return <LoadingScreen />;
  }

  if (isLocked) {
    return <LoginScreen />;
  }

  return (
    <div className="nm-app-shell relative min-h-screen text-slate-100 font-sans selection:bg-pink-500/30 selection:text-pink-200 bg-[#070210] flex overflow-x-hidden">
      {/* Heart Rain Overlay */}
      <HeartRain />

      {/* Seasonal Physics Particle Canvas (Snow, Ember Mist, Petals, Confetti, Fireflies) */}
      <AmbientParticlesCanvas />

      {/* Interactive Seasonal Decor Overlay (Halloween Pumpkins, Valentine Rose, Anniversary Banner) */}
      <SeasonalDecorOverlay />

      {/* Dynamic Romantic Memory Slideshow Background */}
      <BackgroundSlideshow />

      {/* Cinematic post-login reveal */}
      <motion.div
        className="nm-login-opening pointer-events-none fixed inset-0 z-[150]"
        initial={{ opacity: 0, scale: 1.025 }}
        animate={{ opacity: [0, 1, 0], scale: [1.025, 1, 1] }}
        transition={{ duration: 1.35, ease: 'easeInOut' }}
        key={isLocked ? 'locked' : 'unlocked'}
        aria-hidden="true"
      />

      {/* Persistent Left Sidebar on Desktop matching reference screenshot */}
      {extendedView !== 'gatinho' && <Sidebar />}

      {/* Main Content Area */}
      <div className={`relative z-10 flex-1 min-w-0 min-h-[100svh] w-full max-w-[1840px] mx-auto ${extendedView === 'gatinho' ? 'p-0 m-0' : 'px-3 sm:px-6 lg:px-10 2xl:px-14 pt-3 md:pt-5'}`}>
        {/* If inside a sub-module, render top back button bar */}
        {extendedView !== 'inicio' && extendedView !== 'gatinho' && (
          <div className="flex items-center justify-between py-2 mb-2">
            <button
              onClick={handleBackNavigation}
              className="flex items-center gap-1.5 px-3.5 min-h-[44px] rounded-2xl glass-panel-interactive text-purple-200 hover:text-white text-xs font-semibold border border-purple-500/30 shadow-md cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Voltar</span>
            </button>

            <span className="text-sm font-script text-pink-300">Nosso Mundo ♡</span>
          </div>
        )}

        {/* Dynamic View Router with smooth compositor transitions */}
        <AnimatePresence mode="sync" initial={false}>
          <motion.div
            key={extendedView}
            initial={prefersReducedMotion ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: prefersReducedMotion ? 0 : 0.22, ease: 'easeOut' }}
            className="w-full h-full"
          >
            <React.Suspense
              fallback={
                <div className="flex min-h-[48vh] items-center justify-center">
                  <div className="rounded-full border border-white/15 bg-white/[0.06] px-4 py-2 text-[11px] text-white/60 backdrop-blur-xl">
                    Preparando este espaço…
                  </div>
                </div>
              }
            >
            {extendedView === 'inicio' && <HomeView />}
            {extendedView === 'cartas' && <LettersView />}
            {extendedView === 'fotos' && <PhotosView />}
            {extendedView === 'musica' && <MusicView />}
            {extendedView === 'frases' && <PhrasesView />}
            {extendedView === 'arvore' && <MaintenanceView title="Árvore do Amor" description="Este jardim está temporariamente fechado enquanto preparamos uma reconstrução visual completa. A árvore e seu progresso estão preservados." />}
            {extendedView === 'casa' && <MaintenanceView title="Nossa Casa" description="A casa está temporariamente fechada para uma reconstrução 3D mais fiel às referências. O interior aprovado e os dados existentes serão preservados." />}
            {extendedView === 'aquario' && <AquariumView />}
            {extendedView === 'missoes' && <MissionsView />}
            {extendedView === 'conquistas' && <AchievementsView />}
            {extendedView === 'metas' && <GoalsView />}
            {extendedView === 'calendario' && <CalendarView />}
            {extendedView === 'jogos' && <GamesView />}
            {extendedView === 'gatinho' && <KittenView />}
            {extendedView === 'loja' && <StoreView />}
            {extendedView === 'conversas' && <ChatView />}
            {(extendedView === 'perfil' || extendedView === 'config') && (
              <ProfileView />
            )}            </React.Suspense>
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Persistent Bottom Floating Navigation & Side Drawer */}
      {extendedView !== 'gatinho' && <Navigation />}
      <SantaCompanion />

      {/* Floating Couple Chat (hidden when already in full ChatView) */}
      {extendedView !== 'conversas' && extendedView !== 'gatinho' && <FloatingCoupleChat />}

      {/* Global Easter Egg Modal */}
      <EasterEggModal />

      {/* Global Settings Modal (Creator PIN 2010 or Gabriel Spectator) */}
      <AnimatePresence>
        {isSettingsOpen && (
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
