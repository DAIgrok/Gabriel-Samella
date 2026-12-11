import React, { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  Bath,
  Camera,
  Check,
  ChevronDown,
  ChevronUp,
  ArrowLeft,
  Droplets,
  Flame,
  Home,
  Lightbulb,
  Lock,
  Maximize2,
  Minimize2,
  Move,
  Palette,
  PawPrint,
  RotateCcw,
  RotateCw,
  ShoppingBag,
  Sofa,
  Sparkles,
  Utensils,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { playUiClickFromEvent } from '../../utils/audioSynth';
import {
  DEFAULT_FURNITURE_TRANSFORMS,
  DreamHouseCanvas3D,
  DreamHouseSkyMode,
} from '../3d/DreamHouseCanvas3D';
import {
  HOUSE_FLOOR_THEMES,
  HOUSE_FURNITURE_CATALOG,
  HOUSE_WALL_THEMES,
  resolveFurnitureGlbUrl,
  resolvePetGlbUrl,
  resolveHouseGlbUrl,
  resolveTreeGlbUrl,
} from '../../data/initialData';
import { HOUSE_CATEGORY_META, HOUSE_ROOM_PRICES } from '../../data/houseFurnitureCatalog';
import { HouseFurnitureCategory, HouseRoomId } from '../../types';
import { DreamHouseWorld3D } from '../3d/DreamHouseWorld3D';
import { GlbModelStage } from '../3d/GlbModelStage';
import {
  DiamondGemIcon,
  DreamHouseCrestIcon,
    VectorGlyphIcon,
} from '../icons/CustomIcons';

const ROOMS: { id: HouseRoomId; label: string }[] = [
  { id: 'sala', label: 'Sala' },
  { id: 'quarto', label: 'Quarto' },
  { id: 'cozinha', label: 'Cozinha' },
  { id: 'banheiro', label: 'Banheiro' },
  { id: 'varanda', label: 'Varanda' },
];

function getRealtimeSkyLabel(): string {
  const h = new Date().getHours();
  if (h >= 5 && h < 7) return 'Amanhecer';
  if (h >= 7 && h < 17) return 'Dia Ensolarado';
  if (h >= 17 && h < 19) return 'Pôr do Sol';
  return 'Noite Estrelada';
}

export const DreamHouseView: React.FC = () => {
  const {
    isSpectator,
    config,
    dreamHouse,
    kitten,
    aquarium,
    treeState,
    activeSeasonalEvent,
    setHouseRoom,
    setHouseRoomTransform,
    unlockHouseRoom,
    expandHousePlot,
    setHouseWallTheme,
    setHouseFloorTheme,
    setHouseCustomWallHex,
    setHouseCustomFloorHex,
    setHouseFurnitureColor,
    toggleHouseLights,
    toggleHouseFireplace,
    toggleHouseFurniturePlacement,
    setHouseFurnitureTransform,
    resetHouseFurnitureTransform,
    recordHouseVisit,
    interactHouseFurniture,
    feedKitten,
    giveWaterKitten,
    batheKitten,
    captureVirtualPhoto,
    setExtendedView,
    storeItems,
  } = useApp();
  const houseGlbUrl = resolveHouseGlbUrl(config);

  const stageRef = useRef<HTMLDivElement>(null);
  const [dockTab, setDockTab] = useState<'moveis' | 'paredes' | 'pisos'>('moveis');
  const [catFilter, setCatFilter] = useState<'all' | HouseFurnitureCategory>('all');
  const skyMode: DreamHouseSkyMode = 'auto';
  const [hudExpanded, setHudExpanded] = useState(true);
  const [isEditMode, setIsEditMode] = useState(false);
  const [selectedFurnitureId, setSelectedFurnitureId] = useState<string | null>(null);
  const [isBuildMenuOpen, setIsBuildMenuOpen] = useState(false);
  const [isWorldView, setIsWorldView] = useState(true);
  const [isHouseGlbFullscreen, setIsHouseGlbFullscreen] = useState(true);
  const [isHouseInterior, setIsHouseInterior] = useState(false);
  const [isOpeningHouse, setIsOpeningHouse] = useState(false);

  useEffect(() => {
    recordHouseVisit();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const unlockedRooms = dreamHouse.unlockedRooms || [];
  const currentRoom = unlockedRooms.includes(dreamHouse.activeRoom) ? dreamHouse.activeRoom : 'sala';
  const placedInRoom = dreamHouse.placedFurniture?.[currentRoom] || [];
  const totalPlacedAllRooms = Object.values(dreamHouse.placedFurniture || {}).flat().length;
  const roomFurniture = HOUSE_FURNITURE_CATALOG.filter((f) => f.room === currentRoom);
  const filteredRoomFurniture =
    catFilter === 'all' ? roomFurniture : roomFurniture.filter((f) => f.category === catFilter);

  const roomCategories = Array.from(new Set(roomFurniture.map((f) => f.category)));
  const roomLabel = unlockedRooms.length === 0 ? 'Terreno vazio' : ROOMS.find((r) => r.id === currentRoom)?.label || 'Sala';

  const petType = kitten.petType || 'cat';
  const isPetDead = Boolean(kitten.deadPets?.includes(petType));
  const petHunger = Math.round(kitten.hunger ?? 80);
  const petThirst = Math.round(kitten.thirst ?? 80);
  const petHygiene = Math.round(kitten.hygiene ?? 85);
  const hasKitchenAndBowl =
    unlockedRooms.includes('cozinha') &&
    Boolean(dreamHouse.placedFurniture?.cozinha?.includes('house-pet-bowl'));
  const hasBathroomUnlocked = unlockedRooms.includes('banheiro');
  const catGlbUrl = useMemo(() => resolvePetGlbUrl('cat', config), [config]);

  useEffect(() => {
    setSelectedFurnitureId(null);
    setCatFilter('all');
  }, [currentRoom]);

  useEffect(() => {
    if (isSpectator && isEditMode) setIsEditMode(false);
  }, [isSpectator, isEditMode]);

  const furnitureGlbUrls = useMemo(() => {
    const map: Record<string, string> = {};
    placedInRoom.forEach((fId) => {
      const resolved = resolveFurnitureGlbUrl(fId, config);
      if (resolved) map[fId] = resolved;
    });
    return map;
  }, [placedInRoom, config]);

  const selectedFurnitureInfo = selectedFurnitureId
    ? HOUSE_FURNITURE_CATALOG.find((f) => f.id === selectedFurnitureId)
    : null;

  const handleEnterHouse = async () => {
    if (isOpeningHouse) return;
    setIsOpeningHouse(true);
    const placedIds: string[] = Object.values(dreamHouse.placedFurniture || {}).flatMap((ids) => Array.isArray(ids) ? ids.filter((id): id is string => typeof id === 'string') : []);
    const assetUrls = Array.from(new Set([
      catGlbUrl,
      '/glbbiel/golden-carp.glb',
      ...placedIds.map((id) => resolveFurnitureGlbUrl(id, config)),
    ].filter((url): url is string => Boolean(url) && (url!.startsWith('/') || url!.startsWith('https://')))));
    try {
      // Prepare the active home, pet and aquarium assets together before entering.
      await Promise.allSettled(assetUrls.map(async (url) => {
        const response = await fetch(url, { cache: 'force-cache' });
        if (response.ok) await response.arrayBuffer();
      }));
    } finally {
      setIsWorldView(false);
      setIsEditMode(false);
      setSelectedFurnitureId(null);
      setIsHouseInterior(true);
      setIsOpeningHouse(false);
    }
  };

  const handleRotateSelected = (deltaRad: number) => {
    if (!selectedFurnitureId || isSpectator) return;
    const base =
      dreamHouse.furnitureTransforms?.[selectedFurnitureId] ||
      DEFAULT_FURNITURE_TRANSFORMS[selectedFurnitureId] || { x: 0, z: 0, rotY: 0 };
    setHouseFurnitureTransform(selectedFurnitureId, {
      ...base,
      rotY: Number((base.rotY + deltaRad).toFixed(4)),
    });
  };

  if (houseGlbUrl && !isHouseInterior) {
    return (
      <motion.div onClickCapture={(event) => playUiClickFromEvent(event.target)}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className={isHouseGlbFullscreen ? "fixed inset-0 z-[90] h-[100dvh] w-screen overflow-hidden bg-[#100923]" : "w-full pb-24"}
      >
        <div ref={stageRef} className={isHouseGlbFullscreen ? "relative h-[100dvh] w-full overflow-hidden bg-[#100923]" : "relative overflow-hidden rounded-3xl border border-violet-300/20 bg-[#100923] shadow-2xl"}>
          <GlbModelStage
            src={houseGlbUrl}
            label="Exterior da casa"
            seasonalEvent={activeSeasonalEvent}
            sceneMode="house"
            companionSrc={resolveTreeGlbUrl(config)}
            className={isHouseGlbFullscreen ? "h-[100dvh] min-h-0 rounded-none" : "h-[min(78vh,760px)] min-h-[420px] rounded-none"}
          />
          <div className="absolute inset-x-0 top-0 z-30 flex items-center justify-between gap-3 bg-gradient-to-b from-[#090414]/80 to-transparent px-4 pb-8 pt-[max(env(safe-area-inset-top),1rem)]">
            <div className="min-w-0">
              <p className="truncate text-sm font-extrabold text-white">Nossa Casa ♡</p>
              <p className="text-[10px] text-violet-100/65">Exterior em 3D · visualização 360°</p>
            </div>
            <div className="flex shrink-0 items-center gap-2">
              <button type="button" onClick={() => captureVirtualPhoto(stageRef.current, 'Exterior da Nossa Casa', 'Nosso Mundo ♡')} aria-label="Fotografar casa" className="flex h-10 w-10 items-center justify-center rounded-full border border-white/15 bg-black/45 text-white shadow-lg backdrop-blur-xl"><Camera className="h-4 w-4" /></button>
              <button type="button" onClick={() => setIsHouseGlbFullscreen((value) => !value)} aria-label={isHouseGlbFullscreen ? "Sair da tela cheia" : "Expandir para tela cheia"} className="flex h-10 w-10 items-center justify-center rounded-full border border-white/15 bg-black/45 text-white shadow-lg backdrop-blur-xl">{isHouseGlbFullscreen ? <Minimize2 className="h-4 w-4" /> : <Maximize2 className="h-4 w-4" />}</button>
            </div>
          </div>

          <motion.button
            type="button"
            onClick={() => void handleEnterHouse()}
            whileTap={{ scale: 0.96 }}
            className="absolute bottom-[calc(env(safe-area-inset-bottom)+6.8rem)] left-1/2 z-40 flex -translate-x-1/2 items-center gap-2 rounded-full border border-amber-100/45 bg-gradient-to-r from-amber-100/95 via-[#d9bd8b]/95 to-violet-200/90 px-6 py-3 text-xs font-extrabold text-[#1d2432] shadow-[0_12px_36px_rgba(0,0,0,.42),0_0_28px_rgba(231,203,150,.22)] backdrop-blur-2xl"
          >
            <Home className="h-4 w-4" />
            Entrar na casa
            <span className="text-[9px] font-semibold opacity-65">INTERIOR 3D</span>
          </motion.button>

          <AnimatePresence>
            {isOpeningHouse && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="absolute inset-0 z-[60] flex items-center justify-center bg-[#0c1426]/90 px-6 backdrop-blur-xl"
              >
                <motion.div
                  initial={{ opacity: 0, y: 12, scale: .96 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  className="w-full max-w-xs rounded-[28px] border border-white/20 bg-white/[0.08] p-6 text-center shadow-2xl"
                >
                  <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl border border-amber-100/30 bg-amber-100/10 text-amber-100">
                    <Sofa className="h-7 w-7" />
                  </div>
                  <p className="text-sm font-bold text-white">Preparando nossa casa</p>
                  <p className="mt-2 text-xs leading-relaxed text-white/65">Carregando os cômodos, os móveis e os modelos do gatinho e do aquário em conjunto.</p>
                  <div className="mt-5 h-1.5 overflow-hidden rounded-full bg-white/10">
                    <motion.div className="h-full w-1/3 rounded-full bg-gradient-to-r from-sky-300 via-violet-300 to-amber-200" animate={{ x: ['-100%', '300%'] }} transition={{ duration: 1.35, repeat: Infinity, ease: 'easeInOut' }} />
                  </div>
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </motion.div>
    );
  }

  if (!houseGlbUrl) {
    return (
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="min-h-[72dvh] w-full px-4 py-8 flex items-center justify-center">
        <div className="relative w-full max-w-xl overflow-hidden rounded-[32px] border border-violet-200/15 bg-[radial-gradient(ellipse_at_50%_25%,rgba(168,85,247,.2),transparent_55%),linear-gradient(160deg,#1a1030,#0b1021_72%)] p-7 text-center shadow-2xl">
          <div className="pointer-events-none absolute -right-12 -top-12 h-48 w-48 rounded-full border border-violet-100/10" />
          <div className="pointer-events-none absolute -bottom-16 -left-10 h-48 w-48 rounded-full border border-pink-100/10" />
          <div className="relative mx-auto mb-5 flex h-20 w-20 items-center justify-center rounded-[26px] border border-violet-100/20 bg-violet-300/10 text-violet-100 shadow-[0_0_55px_rgba(168,85,247,.18)]"><DreamHouseCrestIcon className="h-10 w-10" /></div>
          <p className="mb-2 text-[10px] font-black uppercase tracking-[.24em] text-violet-200/60">Nosso Mundo ♡</p>
          <h2 className="text-xl font-extrabold text-white">Nossa casa está aguardando o modelo 3D</h2>
          <p className="mx-auto mt-3 max-w-sm text-sm leading-relaxed text-violet-100/65">O GLB completo ainda não foi conectado ao site. Por enquanto, não vamos mostrar uma casa procedural no lugar do arquivo que você escolheu.</p>
          <div className="mt-6 inline-flex items-center gap-2 rounded-full border border-violet-100/15 bg-black/20 px-4 py-2 text-[10px] font-bold text-violet-100/75"><Lock className="h-3.5 w-3.5" /> Seus cômodos, móveis e progresso continuam guardados</div>
        </div>
      </motion.div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -10 }}
      className="space-y-4 pb-28 sm:pb-24 max-w-3xl mx-auto"
    >
      {/* Header Banner */}
      <div className="glass-card-glow rounded-3xl p-4 sm:p-5 border border-pink-400/25 flex items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-pink-500/25 to-purple-600/35 border border-pink-400/35 flex items-center justify-center shrink-0">
            <DreamHouseCrestIcon className="w-6 h-6 text-pink-300" />
          </div>
          <div className="min-w-0">
            <h2 className="text-lg sm:text-xl font-bold text-white truncate">
              Casa
            </h2>
            <p className="text-xs text-purple-200/75 truncate">
              {isSpectator
                ? 'Modo Espectador: explore os cômodos em tempo real'
                : isEditMode
                ? 'Modo Decorar: arraste móveis na grade e personalize cores'
                : `Arraste para girar · Toque nos móveis para interagir · Conforto Nv.${dreamHouse.comfortLevel || 1}`}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setExtendedView('loja')}
          className="min-h-[42px] px-3.5 rounded-2xl bg-pink-500/20 hover:bg-pink-500/30 border border-pink-400/35 text-pink-200 text-xs font-bold flex items-center gap-1.5 shrink-0 cursor-pointer"
        >
          <ShoppingBag className="w-4 h-4" />
          <span className="hidden sm:inline">Móveis na Loja</span>
        </button>
      </div>

      {isSpectator && (
        <div className="px-4 py-2.5 rounded-2xl bg-purple-950/60 border border-amber-400/30 text-amber-200 text-xs font-semibold flex items-center gap-2">
          <Lock className="w-4 h-4 shrink-0 text-amber-300" />
          <span>Modo Espectador ativo: apenas Samella pode mover, pintar ou comprar móveis.</span>
        </div>
      )}

      {/* 3D Viewport Stage with Real-Time Climatic Sky Backdrop */}
      <div className="relative rounded-3xl border border-purple-500/30 shadow-2xl overflow-hidden">
        <div ref={stageRef} className="w-full">
          {config.customGlbModels?.house?.trim() && !isHouseInterior ? (
            <GlbModelStage src={config.customGlbModels.house.trim()} label="Casa" sceneMode="house" companionSrc={resolveTreeGlbUrl(config)} />
          ) : isWorldView ? (
            <DreamHouseWorld3D
              rooms={unlockedRooms}
              roomTransforms={dreamHouse.roomTransforms}
              plotSize={dreamHouse.plotSize || 12}
              isEditMode={isEditMode && !isSpectator}
              onOpenRoom={(room) => {
                setHouseRoom(room);
                setIsWorldView(false);
                setIsEditMode(false);
              }}
              onMoveRoom={setHouseRoomTransform}
            />
          ) : (
            <DreamHouseCanvas3D
              activeRoom={currentRoom}
              wallTheme={dreamHouse.wallTheme}
              floorTheme={dreamHouse.floorTheme}
              customWallHex={dreamHouse.customWallHex}
              customFloorHex={dreamHouse.customFloorHex}
              furnitureColors={dreamHouse.customColors}
              skyMode={skyMode}
              lightsOn={dreamHouse.lightsOn}
              fireplaceLit={dreamHouse.fireplaceLit}
              placedFurnitureIds={placedInRoom}
              treeLevel={treeState.level || 1}
              activeSeasonalEvent={activeSeasonalEvent}
              furnitureTransforms={dreamHouse.furnitureTransforms}
              isEditMode={isEditMode && !isSpectator}
              selectedFurnitureId={selectedFurnitureId}
              furnitureGlbUrls={furnitureGlbUrls}
              ownedPets={kitten.ownedPets}
              deadPets={kitten.deadPets}
              petColors={kitten.petColors}
              petGlbUrl={catGlbUrl}
              petHunger={petHunger}
              petThirst={petThirst}
              petLastFedTimestamp={kitten.lastFedAt}
              aquarium={aquarium}
              onTapAquarium={() => setExtendedView('aquario')}
              onInteractFurniture={interactHouseFurniture}
              onSelectFurniture={setSelectedFurnitureId}
              onMoveFurniture={setHouseFurnitureTransform}
            />
          )}        </div>

        {/* Top-Left Room & Sky Spec Badge */}
        <div className="absolute top-3 left-3 z-20 flex flex-wrap items-center gap-1.5">
          {!isWorldView && (
            <button
              type="button"
              onClick={() => { setIsWorldView(true); setIsEditMode(false); setSelectedFurnitureId(null); }}
              aria-label="Voltar à planta da casa"
              title="Planta da casa"
              className="w-8 h-8 rounded-full bg-[#071126]/90 border border-sky-300/30 text-sky-100 flex items-center justify-center shadow-lg"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>
          )}
          <div className="px-3 py-1.5 rounded-full bg-[#130627]/85 backdrop-blur-sm border border-pink-400/30 text-[11px] font-bold text-white flex items-center gap-1.5 pointer-events-none">
            <Sparkles className="w-3.5 h-3.5 text-pink-300" />
            <span>{isWorldView ? 'Casa · visão 360°' : roomLabel}</span>
            {currentRoom === 'varanda' && (
              <span className="text-teal-300">· Árvore Nv.{treeState.level || 1}</span>
            )}
          </div>



          {!isWorldView && currentRoom === 'sala' && (
            <button
              type="button"
              onClick={() => setExtendedView('aquario')}
              className="px-2.5 py-1.5 rounded-full bg-sky-500/25 hover:bg-sky-500/40 backdrop-blur-sm border border-sky-300/40 text-sky-100 text-[11px] font-bold flex items-center gap-1 cursor-pointer transition"
              title="Abrir Aquário 3D completo"
            >
              <span>Aquário</span>
            </button>
          )}
        </div>

        {/* Return to the same house exterior without leaving the home module. */}
        {isHouseInterior && (
          <button
            type="button"
            onClick={() => { setIsHouseInterior(false); setIsWorldView(true); setIsEditMode(false); setSelectedFurnitureId(null); }}
            className="absolute top-3 right-[8.4rem] z-20 flex min-h-[38px] items-center gap-1.5 rounded-full border border-white/20 bg-[#10182a]/85 px-3 text-[11px] font-bold text-amber-100 shadow-lg backdrop-blur-xl"
            aria-label="Voltar ao exterior da casa"
          >
            <Home className="h-3.5 w-3.5" />
            <span>Jardim</span>
          </button>
        )}

        {/* Snapshot Trigger Top-Right */}
        <button
          type="button"
          onClick={() =>
            captureVirtualPhoto(
              stageRef.current,
              `Casa dos Sonhos — ${roomLabel}`,
              `Estilo ${HOUSE_WALL_THEMES.find((w) => w.id === dreamHouse.wallTheme)?.label || 'Romântico'}`
            )
          }
          className="absolute top-3 right-3 z-20 min-h-[38px] px-3 rounded-full bg-[#130627]/85 backdrop-blur-sm border border-pink-400/35 text-pink-200 hover:text-white text-[11px] font-bold flex items-center gap-1.5 shadow-lg cursor-pointer"
          title="Fotografar para a Galeria"
        >
          <Camera className="w-3.5 h-3.5 text-pink-400" />
          <span className="hidden xs:inline">Foto Virtual</span>
        </button>
      </div>

      {/* Compact Pet Needs Bar inside Dream House */}
      <div className="glass-card-glow rounded-3xl px-3.5 py-2.5 border border-purple-500/25 flex flex-wrap items-center justify-between gap-2.5">
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <span className="inline-flex items-center gap-1.5 font-bold text-pink-200">
            <PawPrint className="w-3.5 h-3.5 text-pink-400" />
            <span>Pets na Casa:</span>
          </span>
          <span className={`px-2 py-0.5 rounded-full border text-[11px] font-bold ${petHunger < 35 ? 'bg-rose-500/20 border-rose-400/45 text-rose-200' : 'bg-purple-950/60 border-purple-500/25 text-purple-100'}`}>
            Fome {petHunger}%
          </span>
          <span className={`px-2 py-0.5 rounded-full border text-[11px] font-bold ${petThirst < 35 ? 'bg-rose-500/20 border-rose-400/45 text-rose-200' : 'bg-purple-950/60 border-purple-500/25 text-sky-200'}`}>
            Sede {petThirst}%
          </span>
          <span className={`px-2 py-0.5 rounded-full border text-[11px] font-bold ${petHygiene < 35 ? 'bg-amber-500/20 border-amber-400/45 text-amber-200' : 'bg-purple-950/60 border-purple-500/25 text-teal-200'}`}>
            Higiene {petHygiene}%
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {!isPetDead && !isSpectator && (
            <>
              <button
                type="button"
                onClick={feedKitten}
                disabled={!hasKitchenAndBowl}
                className="min-h-[34px] px-2.5 rounded-xl bg-pink-500/20 border border-pink-400/35 text-pink-100 text-[11px] font-bold flex items-center gap-1 cursor-pointer disabled:opacity-45"
                title={hasKitchenAndBowl ? 'Encher tigela com ração' : 'Desbloqueie a Cozinha e coloque a Tigela Dupla'}
              >
                <Utensils className="w-3 h-3" />
                <span>Ração</span>
              </button>
              <button
                type="button"
                onClick={giveWaterKitten}
                disabled={!hasKitchenAndBowl}
                className="min-h-[34px] px-2.5 rounded-xl bg-sky-500/20 border border-sky-400/35 text-sky-100 text-[11px] font-bold flex items-center gap-1 cursor-pointer disabled:opacity-45"
                title={hasKitchenAndBowl ? 'Encher tigela com água fresca' : 'Desbloqueie a Cozinha e coloque a Tigela Dupla'}
              >
                <Droplets className="w-3 h-3" />
                <span>Água</span>
              </button>
              <button
                type="button"
                onClick={batheKitten}
                disabled={!hasBathroomUnlocked}
                className="min-h-[34px] px-2.5 rounded-xl bg-teal-500/20 border border-teal-400/35 text-teal-100 text-[11px] font-bold flex items-center gap-1 cursor-pointer disabled:opacity-45"
                title={hasBathroomUnlocked ? 'Dar banho no Banheiro' : 'Desbloqueie o Banheiro'}
              >
                <Bath className="w-3 h-3" />
                <span>Banho</span>
              </button>
            </>
          )}
          {(!hasKitchenAndBowl || !hasBathroomUnlocked) && (
            <button
              type="button"
              onClick={() => setExtendedView('loja')}
              className="min-h-[34px] px-2.5 rounded-xl bg-amber-500/20 border border-amber-400/40 text-amber-200 text-[11px] font-bold cursor-pointer"
            >
              {!hasKitchenAndBowl ? 'Falta Cozinha/Tigela' : 'Falta Banheiro'}
            </button>
          )}
        </div>
      </div>

      {/* Empty House Welcome Banner */}
      {totalPlacedAllRooms === 0 && (
        <div className="glass-card-glow rounded-3xl p-4 border border-pink-400/35 bg-gradient-to-r from-purple-950/80 to-pink-950/60 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
          <div className="space-y-1">
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <Sofa className="w-4 h-4 text-pink-400" />
              Sua Casa dos Sonhos começou novinha e vazia!
            </h3>
            <p className="text-xs text-purple-200/80">
              Compre sofás, TVs, setup gamer, camas, móveis de cozinha, banheiro e decoração na Loja escolhendo a cor que quiser.
            </p>
          </div>
          {!isSpectator && (
            <button
              type="button"
              onClick={() => setExtendedView('loja')}
              className="min-h-[40px] px-4 rounded-2xl bg-gradient-to-r from-pink-600 to-purple-600 text-white text-xs font-bold flex items-center gap-1.5 shrink-0 cursor-pointer shadow-lg"
            >
              <ShoppingBag className="w-4 h-4" />
              <span>Ir para a Loja</span>
            </button>
          )}
        </div>
      )}

      {/* Mobile Decorate Bar */}
      <AnimatePresence>
        {isEditMode && !isSpectator && (
          <motion.div
            initial={{ opacity: 0, y: -8, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.98 }}
            transition={{ duration: 0.22, ease: 'easeOut' }}
            className="glass-card-glow rounded-3xl p-3 sm:p-3.5 border border-pink-400/40 bg-[#1a0b36]/95 flex flex-wrap items-center justify-between gap-2.5 shadow-lg"
          >
            <div className="flex items-center gap-2 min-w-0">
              <span className="w-2.5 h-2.5 rounded-full bg-pink-400 animate-pulse shrink-0" />
              <p className="text-xs font-bold text-white truncate">
                {selectedFurnitureInfo
                  ? `${selectedFurnitureInfo.name} selecionado`
                  : 'Toque em um móvel no cenário para mover'}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              {selectedFurnitureId && selectedFurnitureInfo && (
                <label className="min-h-[44px] px-3 rounded-2xl bg-purple-950/80 border border-pink-400/40 text-pink-100 text-xs font-bold flex items-center gap-2 cursor-pointer">
                  <span>Cor</span>
                  <input
                    type="color"
                    value={
                      dreamHouse.customColors?.[selectedFurnitureId] ||
                      selectedFurnitureInfo.accentHex
                    }
                    onChange={(e) => setHouseFurnitureColor(selectedFurnitureId, e.target.value)}
                    className="w-6 h-6 rounded-md bg-transparent border-0 cursor-pointer"
                    aria-label="Escolher cor do móvel"
                  />
                </label>
              )}
              <button
                type="button"
                disabled={!selectedFurnitureId}
                onClick={() => handleRotateSelected(-Math.PI / 4)}
                className="min-h-[44px] px-3 rounded-2xl bg-purple-950/80 border border-purple-400/35 text-purple-100 hover:text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer disabled:opacity-40 transition active:scale-95"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>-45°</span>
              </button>
              <button
                type="button"
                disabled={!selectedFurnitureId}
                onClick={() => handleRotateSelected(Math.PI / 4)}
                className="min-h-[44px] px-3 rounded-2xl bg-purple-950/80 border border-purple-400/35 text-purple-100 hover:text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer disabled:opacity-40 transition active:scale-95"
              >
                <RotateCw className="w-3.5 h-3.5" />
                <span>+45°</span>
              </button>
              {selectedFurnitureId && (
                <button
                  type="button"
                  onClick={() => resetHouseFurnitureTransform(selectedFurnitureId)}
                  className="min-h-[44px] px-3 rounded-2xl bg-amber-500/20 border border-amber-400/40 text-amber-200 hover:text-white text-xs font-bold cursor-pointer transition active:scale-95"
                >
                  Resetar
                </button>
              )}
              <button
                type="button"
                onClick={() => {
                  setIsEditMode(false);
                  setSelectedFurnitureId(null);
                }}
                className="min-h-[44px] px-4 rounded-2xl bg-gradient-to-r from-pink-600 to-purple-600 text-white text-xs font-bold flex items-center gap-1.5 shadow cursor-pointer transition active:scale-95"
              >
                <Check className="w-3.5 h-3.5" />
                <span>Concluir</span>
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Unified Bottom Control Dock */}
      <div className="glass-card-glow rounded-3xl border border-purple-500/25 overflow-hidden">
        <div className="p-3 sm:p-4 border-b border-purple-500/15 flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="px-3 py-2 rounded-xl bg-[#142440] border border-sky-300/15 text-slate-200 text-[11px] font-semibold">
              {unlockedRooms.length} {unlockedRooms.length === 1 ? 'espaço construído' : 'espaços construídos'}
            </span>

            {!isSpectator && (
              <button type="button" onClick={() => setIsBuildMenuOpen((open) => !open)} className="min-h-[40px] px-3.5 rounded-2xl text-xs font-bold bg-amber-300/15 border border-amber-200/35 text-amber-100">
                + Construir
              </button>
            )}
            {isBuildMenuOpen && !isSpectator && (
              <div className="w-full flex flex-wrap gap-1.5 rounded-2xl bg-[#0b1730] border border-sky-300/15 p-2">
                {ROOMS.filter((room) => !unlockedRooms.includes(room.id)).map((room) => (
                  <button key={room.id} type="button" onClick={() => { unlockHouseRoom(room.id); setIsBuildMenuOpen(false); }} className="px-3 py-2 rounded-xl bg-[#172747] border border-sky-300/15 text-slate-100 text-[11px] font-semibold">
                    {room.label} · {HOUSE_ROOM_PRICES[room.id] ?? 30}◆
                  </button>
                ))}
              </div>
            )}
            {unlockedRooms.length === 0 && (
              <p className="w-full text-[11px] text-slate-300/75">O terreno está vazio. Gire a câmera em 360° e comece a construir quando quiser.</p>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            {isWorldView && <button type="button" disabled={isSpectator || (dreamHouse.plotSize || 12) >= 24} onClick={expandHousePlot} className="min-h-[40px] px-3 rounded-2xl text-xs font-bold border border-amber-200/30 bg-amber-300/10 text-amber-100 disabled:opacity-40">
              Aumentar terreno · 20◆
            </button>}
            {unlockedRooms.length > 0 && (
              <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              disabled={isSpectator}
              onClick={() => {
                setIsEditMode((prev) => {
                  if (prev) setSelectedFurnitureId(null);
                  return !prev;
                });
              }}
              className={`min-h-[40px] px-3 rounded-2xl text-xs font-bold border flex items-center gap-1.5 cursor-pointer transition disabled:opacity-45 disabled:cursor-not-allowed ${
                isEditMode
                  ? 'bg-pink-500/30 border-pink-400 text-white shadow-md'
                  : 'bg-purple-950/60 border-purple-500/25 text-pink-200 hover:text-white'
              }`}
            >
              <Move className="w-3.5 h-3.5" />
              <span>{isEditMode ? 'Concluir organização' : isWorldView ? 'Organizar cômodos' : 'Modo Decorar'}</span>
            </button>

            {!isWorldView && <button
              type="button"
              disabled={isSpectator}
              onClick={toggleHouseLights}
              className={`min-h-[40px] px-3 rounded-2xl text-xs font-bold border flex items-center gap-1.5 cursor-pointer transition disabled:opacity-45 disabled:cursor-not-allowed ${
                dreamHouse.lightsOn
                  ? 'bg-amber-400/20 border-amber-300/45 text-amber-200'
                  : 'bg-purple-950/60 border-purple-500/25 text-purple-300'
              }`}
            >
              <Lightbulb className="w-3.5 h-3.5" />
              <span>{dreamHouse.lightsOn ? 'Luzes Acesas' : 'Penumbra'}</span>
            </button>}

            {!isWorldView && currentRoom === 'sala' && (
              <button
                type="button"
                disabled={isSpectator}
                onClick={toggleHouseFireplace}
                className={`min-h-[40px] px-3 rounded-2xl text-xs font-bold border flex items-center gap-1.5 cursor-pointer transition disabled:opacity-45 disabled:cursor-not-allowed ${
                  dreamHouse.fireplaceLit
                    ? 'bg-orange-500/25 border-orange-400/50 text-orange-200'
                    : 'bg-purple-950/60 border-purple-500/25 text-purple-300'
                }`}
              >
                <Flame className="w-3.5 h-3.5" />
                <span>Lareira</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => setHudExpanded((v) => !v)}
              className="min-w-[40px] min-h-[40px] rounded-2xl bg-purple-950/60 border border-purple-500/25 text-purple-200 flex items-center justify-center cursor-pointer"
              aria-label={hudExpanded ? 'Recolher opções' : 'Expandir opções'}
            >
              {hudExpanded ? <ChevronDown className="w-4 h-4" /> : <ChevronUp className="w-4 h-4" />}
            </button>
              </div>
            )}
          </div>
        </div>

        {!isWorldView && unlockedRooms.length > 0 && hudExpanded && (
          <div className="p-4 space-y-4">
            <div className="flex items-center gap-2 overflow-x-auto no-scrollbar">
              {[
                { id: 'moveis' as const, label: 'Móveis do Cômodo', icon: Sofa },
                { id: 'paredes' as const, label: 'Paredes', icon: Palette },
                { id: 'pisos' as const, label: 'Pisos', icon: Palette },
              ].map((t) => {
                const Icon = t.icon;
                return (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setDockTab(t.id)}
                    className={`min-h-[38px] px-3.5 rounded-xl text-xs font-bold flex items-center gap-1.5 border shrink-0 cursor-pointer transition ${
                      dockTab === t.id
                        ? 'bg-pink-500/25 border-pink-400/50 text-white'
                        : 'bg-purple-950/50 border-purple-500/20 text-purple-300 hover:text-white'
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5" />
                    <span>{t.label}</span>
                  </button>
                );
              })}
            </div>

            {dockTab === 'moveis' && (
              <div className="space-y-3">
                <div className="flex items-center gap-1.5 overflow-x-auto pb-1 no-scrollbar">
                  <button
                    type="button"
                    onClick={() => setCatFilter('all')}
                    className={`px-3 py-1.5 rounded-full text-[11px] font-bold border shrink-0 cursor-pointer ${
                      catFilter === 'all'
                        ? 'bg-pink-500 text-white border-pink-300'
                        : 'bg-purple-950/60 text-purple-200/80 border-purple-500/25'
                    }`}
                  >
                    Todos ({roomFurniture.length})
                  </button>
                  {HOUSE_CATEGORY_META.filter((c) => roomCategories.includes(c.id)).map((c) => (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() => setCatFilter(c.id)}
                      className={`px-3 py-1.5 rounded-full text-[11px] font-bold border shrink-0 flex items-center gap-1 cursor-pointer ${
                        catFilter === c.id
                          ? 'bg-pink-500 text-white border-pink-300'
                          : 'bg-purple-950/60 text-purple-200/80 border-purple-500/25'
                      }`}
                    >
                      <VectorGlyphIcon name={c.icon} className="w-3 h-3" />
                      <span>{c.label}</span>
                    </button>
                  ))}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {filteredRoomFurniture.map((item, idx) => {
                    const unlocked =
                      dreamHouse.unlockedFurnitureIds.includes(item.id) ||
                      Boolean(item.unlockedByDefault) ||
                      storeItems.some((s) => s.targetId === item.id && s.purchased);
                    const placed = placedInRoom.includes(item.id);
                    const activeHex = dreamHouse.customColors?.[item.id] || item.accentHex;

                    return (
                      <motion.div
                        key={item.id}
                        initial={{ opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.2, delay: Math.min(0.24, idx * 0.025) }}
                        className={`p-3 rounded-2xl border flex items-center justify-between gap-2.5 smooth-card-hover ${
                          placed
                            ? 'bg-pink-500/15 border-pink-400/45 shadow-sm'
                            : 'bg-purple-950/45 border-purple-500/20'
                        }`}
                      >
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-2">
                            <span
                              className="w-3 h-3 rounded-full shrink-0 border border-white/25"
                              style={{ backgroundColor: activeHex }}
                            />
                            <p className="text-xs font-bold text-white truncate">{item.name}</p>
                          </div>
                          <p className="text-[11px] text-purple-200/70 line-clamp-1 mt-0.5">
                            {item.description}
                          </p>
                        </div>

                        <div className="flex items-center gap-1.5 shrink-0">
                          {unlocked && !isSpectator && (
                            <label
                              className="w-8 h-8 rounded-xl bg-purple-900/70 border border-pink-400/30 flex items-center justify-center cursor-pointer"
                              title="Mudar cor do móvel"
                            >
                              <input
                                type="color"
                                value={activeHex}
                                onChange={(e) => setHouseFurnitureColor(item.id, e.target.value)}
                                className="w-5 h-5 rounded border-0 bg-transparent cursor-pointer"
                                aria-label={`Cor de ${item.name}`}
                              />
                            </label>
                          )}

                          {unlocked ? (
                            <button
                              type="button"
                              disabled={isSpectator}
                              onClick={() => toggleHouseFurniturePlacement(item.id)}
                              className={`min-h-[38px] px-3 rounded-xl text-xs font-bold shrink-0 cursor-pointer transition active:scale-95 disabled:opacity-45 ${
                                placed
                                  ? 'bg-purple-900/80 text-pink-200 border border-pink-400/35'
                                  : 'bg-gradient-to-r from-pink-600 to-purple-600 text-white shadow'
                              }`}
                            >
                              {placed ? 'Guardar' : 'Colocar'}
                            </button>
                          ) : (
                            <button
                              type="button"
                              onClick={() => setExtendedView('loja')}
                              className="min-h-[38px] px-3 rounded-xl bg-amber-500/15 border border-amber-400/40 text-amber-200 text-xs font-bold flex items-center gap-1 shrink-0 cursor-pointer transition active:scale-95"
                            >
                              <span>{item.price || 18}</span>
                              <DiamondGemIcon className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>
                      </motion.div>
                    );
                  })}
                </div>
              </div>
            )}

            {dockTab === 'paredes' && (
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-3 p-3 rounded-2xl bg-purple-950/55 border border-pink-400/30">
                  <div>
                    <p className="text-xs font-bold text-white">Cor Livre de Parede</p>
                    <p className="text-[11px] text-purple-200/75">
                      Escolha qualquer tonalidade para pintar as paredes deste cômodo
                    </p>
                  </div>
                  <input
                    type="color"
                    disabled={isSpectator}
                    value={dreamHouse.customWallHex || '#4c2887'}
                    onChange={(e) => setHouseCustomWallHex(e.target.value)}
                    className="w-10 h-10 rounded-xl border border-white/25 bg-transparent cursor-pointer disabled:opacity-45"
                    aria-label="Escolher cor livre da parede"
                  />
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                  {HOUSE_WALL_THEMES.map((w) => {
                    const unlocked =
                      Boolean(w.unlockedByDefault) ||
                      storeItems.some((s) => s.targetId === w.id && s.purchased);
                    const active = dreamHouse.wallTheme === w.id && !dreamHouse.customWallHex;
                    return (
                      <button
                        key={w.id}
                        type="button"
                        disabled={unlocked && isSpectator}
                        onClick={() => {
                          if (unlocked) setHouseWallTheme(w.id);
                          else setExtendedView('loja');
                        }}
                        className={`min-h-[48px] p-3 rounded-2xl border flex items-center justify-between gap-2 text-left cursor-pointer transition disabled:opacity-50 ${
                          active
                            ? 'bg-pink-500/20 border-pink-400 text-white'
                            : 'bg-purple-950/50 border-purple-500/25 text-purple-200'
                        }`}
                      >
                        <div className="flex items-center gap-2 min-w-0">
                          <span
                            className="w-4 h-4 rounded-full border border-white/30 shrink-0"
                            style={{ backgroundColor: w.colorHex }}
                          />
                          <span className="text-xs font-bold truncate">{w.label}</span>
                        </div>
                        {!unlocked && <span className="text-[10px] text-amber-300 font-bold">Loja</span>}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {dockTab === 'pisos' && (
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-3 p-3 rounded-2xl bg-purple-950/55 border border-pink-400/30">
                  <div>
                    <p className="text-xs font-bold text-white">Cor Livre de Piso</p>
                    <p className="text-[11px] text-purple-200/75">
                      Personalize o assoalho com qualquer cor que combine com seu estilo
                    </p>
                  </div>
                  <input
                    type="color"
                    disabled={isSpectator}
                    value={dreamHouse.customFloorHex || '#5c3419'}
                    onChange={(e) => setHouseCustomFloorHex(e.target.value)}
                    className="w-10 h-10 rounded-xl border border-white/25 bg-transparent cursor-pointer disabled:opacity-45"
                    aria-label="Escolher cor livre do piso"
                  />
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                  {HOUSE_FLOOR_THEMES.map((fl) => {
                    const unlocked =
                      Boolean(fl.unlockedByDefault) ||
                      storeItems.some((s) => s.targetId === fl.id && s.purchased);
                    const active = dreamHouse.floorTheme === fl.id && !dreamHouse.customFloorHex;
                    return (
                      <button
                        key={fl.id}
                        type="button"
                        disabled={unlocked && isSpectator}
                        onClick={() => {
                          if (unlocked) setHouseFloorTheme(fl.id);
                          else setExtendedView('loja');
                        }}
                        className={`min-h-[48px] p-3 rounded-2xl border flex items-center justify-between gap-2 text-left cursor-pointer transition disabled:opacity-50 ${
                          active
                            ? 'bg-pink-500/20 border-pink-400 text-white'
                            : 'bg-purple-950/50 border-purple-500/25 text-purple-200'
                        }`}
                      >
                        <div className="flex items-center gap-2 min-w-0">
                          <span
                            className="w-4 h-4 rounded-full border border-white/30 shrink-0"
                            style={{ backgroundColor: fl.colorHex }}
                          />
                          <span className="text-xs font-bold truncate">{fl.label}</span>
                        </div>
                        {!unlocked && <span className="text-[10px] text-amber-300 font-bold">Loja</span>}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </motion.div>
  );
};
