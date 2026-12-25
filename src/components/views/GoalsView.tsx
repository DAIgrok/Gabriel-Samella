import React, { useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  Target,
  Plus,
  Check,
  Trash2,
  Pencil,
  Calendar,
  X,
  Sparkles,
  Archive,
  Camera,
  Music,
  Image as ImageIcon,
  PiggyBank,
  RotateCw,
  Stamp,
  MapPin,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { usePlayerLevel } from '../../hooks/usePlayerLevel';
import { CoupleGoal, GoalPriority } from '../../types';
import { motion, useReducedMotion } from 'motion/react';
import { formatDateBR } from '../../utils/calendarHelpers';
import { LEGACY_ARCHIVE_GOALS } from '../../data/initialData';
import { compressPhotoSafe } from '../../utils/zipPhotoExtractor';
import { SmartPhoto } from '../SmartPhoto';
import { DiamondGemIcon, VectorGlyphIcon } from '../icons/CustomIcons';
import { LocalDateRoulette } from '../goals/LocalDateRoulette';
import { CouplePassport } from '../goals/CouplePassport';
import { LevelBadge } from '../LevelBadge';
import { LevelLockCard } from '../LevelLockCard';

type GoalsMainTab = 'planos' | 'roleta' | 'passaporte';

const GOAL_ICONS = [
  'utensils',
  'coffee',
  'gift',
  'star',
  'heart',
  'camera',
  'sun',
  'moon',
  'music',
  'compass',
  'house',
  'sparkles',
];
const GOAL_CATEGORIES = [
  'Rolê barato',
  'Lanche',
  'Shopping',
  'Em casa',
  'Bairro',
  'Momentos',
  'Memórias',
  'Futuro',
];

const PRIORITY_OPTIONS: { id: GoalPriority; label: string; dot: string; text: string }[] = [
  { id: 'alta', label: 'Quero logo', dot: 'bg-pink-400', text: 'text-pink-300' },
  { id: 'media', label: 'Plano nosso', dot: 'bg-purple-400', text: 'text-purple-200' },
  { id: 'suave', label: 'Quando der', dot: 'bg-sky-400', text: 'text-sky-200' },
];

export const GoalsView: React.FC = () => {
  const {
    coupleGoals,
    addCoupleGoal,
    updateCoupleGoal,
    toggleCoupleGoal,
    removeCoupleGoal,
    contributeToGoalPiggy,
    addCalendarEvent,
    photos,
    addPhoto,
    songs,
    playSong,
    setExtendedView,
    config,
    legacyResetBackup,
    isSpectator,
    coins,
    showToast,
  } = useApp();
  const { level, canAccess } = usePlayerLevel();
  const prefersReducedMotion = useReducedMotion();

  const [mainTab, setMainTab] = useState<GoalsMainTab>('planos');
  const [statusFilter, setStatusFilter] = useState<'todos' | 'pendentes' | 'realizados'>('todos');
  const [filterCat, setFilterCat] = useState<string>('Todas');
  const [showArchiveModal, setShowArchiveModal] = useState(false);

  // Proof / Diário modal state
  const [proofGoal, setProofGoal] = useState<CoupleGoal | null>(null);
  const [proofNote, setProofNote] = useState('');
  const [proofPhotoUrl, setProofPhotoUrl] = useState('');
  const [showProofGallery, setShowProofGallery] = useState(false);
  const [uploadingProof, setUploadingProof] = useState(false);
  const proofFileRef = useRef<HTMLInputElement>(null);

  const archivedGoals =
    legacyResetBackup?.coupleGoals && legacyResetBackup.coupleGoals.length > 0
      ? legacyResetBackup.coupleGoals
      : LEGACY_ARCHIVE_GOALS;

  const [showForm, setShowForm] = useState(false);
  const [editingGoalId, setEditingGoalId] = useState<string | null>(null);
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('Rolê barato');
  const [icon, setIcon] = useState('utensils');
  const [priority, setPriority] = useState<GoalPriority>('media');
  const [targetDate, setTargetDate] = useState('');
  const [placeTag, setPlaceTag] = useState('');
  const [piggyTarget, setPiggyTarget] = useState('');
  const [linkedSongId, setLinkedSongId] = useState('');
  const [notes, setNotes] = useState('');
  const currentAuthor: 'Samella' | 'Gabriel' = isSpectator ? 'Gabriel' : 'Samella';

  const completedCount = coupleGoals.filter((g) => g.completed).length;
  const totalCount = coupleGoals.length;
  const pendingCount = Math.max(0, totalCount - completedCount);
  const pct = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;

  const filtered = useMemo(() => {
    return coupleGoals.filter((g) => {
      if (statusFilter === 'pendentes' && g.completed) return false;
      if (statusFilter === 'realizados' && !g.completed) return false;
      if (filterCat !== 'Todas' && g.category !== filterCat) return false;
      return true;
    });
  }, [coupleGoals, statusFilter, filterCat]);

  const resetForm = () => {
    setEditingGoalId(null);
    setTitle('');
    setCategory('Rolê barato');
    setIcon('utensils');
    setPriority('media');
    setTargetDate('');
    setPlaceTag('');
    setPiggyTarget('');
    setLinkedSongId('');
    setNotes('');
    setShowForm(false);
  };

  const openCreateForm = () => {
    resetForm();
    setShowForm(true);
  };

  const openEditForm = (goal: CoupleGoal) => {
    setEditingGoalId(goal.id);
    setTitle(goal.title);
    setCategory(GOAL_CATEGORIES.includes(goal.category) ? goal.category : 'Momentos');
    setIcon(goal.icon || 'utensils');
    setPriority(goal.priority || 'media');
    setTargetDate(goal.targetDate || '');
    setPlaceTag(goal.placeTag || '');
    setPiggyTarget(goal.piggyTarget ? String(goal.piggyTarget) : '');
    setLinkedSongId(goal.linkedSongId || '');
    setNotes(goal.notes || '');
    setShowForm(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    const parsedTarget = Math.max(0, Math.min(500, Math.round(Number(piggyTarget) || 0)));

    const payload = {
      title: title.trim(),
      category,
      icon,
      priority,
      targetDate: targetDate || undefined,
      placeTag: placeTag.trim() || undefined,
      piggyTarget: parsedTarget > 0 ? parsedTarget : undefined,
      linkedSongId: linkedSongId || undefined,
      notes: notes.trim() || undefined,
      addedBy: currentAuthor,
    };

    if (editingGoalId) {
      const { addedBy: _ignoreAuthor, ...updates } = payload;
      updateCoupleGoal(editingGoalId, updates);
    } else {
      addCoupleGoal(payload);
    }
    resetForm();
  };

  const openProofModal = (goal: CoupleGoal) => {
    setProofGoal(goal);
    setProofNote(goal.completedNote || '');
    setProofPhotoUrl(goal.completedPhotoUrl || '');
    setShowProofGallery(false);
  };

  const handleUploadProofPhoto = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !proofGoal) return;
    try {
      setUploadingProof(true);
      const { dataUrl, aspect } = await compressPhotoSafe(file);
      setProofPhotoUrl(dataUrl);
      addPhoto({
        url: dataUrl,
        caption: `Plano feito: ${proofGoal.title}`,
        date: new Date().toLocaleDateString('pt-BR'),
        category: 'Momentos',
        isFavorite: true,
        aspect,
      });
      showToast('Foto real anexada ao comprovante!', 'camera');
    } catch {
      showToast('Não deu pra carregar essa foto.', 'sparkles');
    } finally {
      setUploadingProof(false);
      if (proofFileRef.current) proofFileRef.current.value = '';
    }
  };

  const handleSaveProof = () => {
    if (!proofGoal) return;
    updateCoupleGoal(proofGoal.id, {
      completedNote: proofNote.trim() || undefined,
      completedPhotoUrl: proofPhotoUrl || undefined,
    });
    if (!proofGoal.completed) {
      toggleCoupleGoal(proofGoal.id);
    }
    setProofGoal(null);
    showToast('Diário do plano salvo!', 'heart');
  };

  const handleMarkGoalInCalendar = (goal: CoupleGoal) => {
    const dateKey =
      goal.targetDate ||
      new Date(Date.now() + 86400000 * 3).toISOString().slice(0, 10);
    addCalendarEvent({
      title: goal.title,
      date: dateKey,
      category: 'encontro',
      color: 'pink',
      location: goal.placeTag || 'Parelheiros / Zona Sul SP',
      description: goal.notes || 'Meta batida no Cofrinho! Bora marcar ♡',
      createdBy: currentAuthor,
    });
    showToast('Plano jogado no Calendário!', 'sparkles', undefined, {
      title: 'Calendário',
      targetView: 'calendario',
    });
  };

  const getPriorityMeta = (p?: GoalPriority) =>
    PRIORITY_OPTIONS.find((opt) => opt.id === (p || 'media')) || PRIORITY_OPTIONS[1];

  return (
    <motion.div
      initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -10 }}
      transition={{ duration: 0.22 }}
      className="space-y-5 pb-32 sm:pb-24 max-w-2xl mx-auto"
    >
      {/* Header */}
      <div className="text-center space-y-1.5">
        <p className="text-xs text-pink-300/90 font-medium inline-flex items-center gap-1.5">
          <Target className="w-3.5 h-3.5" />
          <span>
            {config.myName} & {config.partnerName} · Parelheiros / Zona Sul SP
          </span>
        </p>
        <h2 className="text-2xl md:text-3xl font-bold text-white font-display">
          Nossos Planos & Rolês ♡
        </h2>
        <p className="text-xs md:text-sm text-purple-200/75 flex items-center justify-center gap-1 flex-wrap">
          <span>McLanche, Shopping, açaí, cinema ou sofá. Concluir rende +3</span>
          <DiamondGemIcon className="w-3.5 h-3.5 inline-block" />
          <span>e +40 XP.</span>
        </p>
      </div>

      {/* Main 3 Segmented Tabs: Planos / Roleta SP / Passaporte */}
      <div className="grid grid-cols-3 gap-1.5 p-1.5 rounded-2xl bg-[#100422] border border-purple-500/25">
        <button
          type="button"
          onClick={() => setMainTab('planos')}
          className={`min-h-[44px] px-2 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition cursor-pointer whitespace-nowrap ${
            mainTab === 'planos'
              ? 'bg-gradient-to-r from-[#7c3aed] to-[#e11d74] text-white shadow'
              : 'text-purple-200/75 hover:text-white'
          }`}
        >
          <Target className="w-3.5 h-3.5 shrink-0" />
          <span>Planos</span>
        </button>

        <button
          type="button"
          onClick={() => setMainTab('roleta')}
          className={`min-h-[44px] px-2 rounded-xl text-xs font-bold flex items-center justify-center gap-1 transition cursor-pointer whitespace-nowrap ${
            mainTab === 'roleta'
              ? 'bg-gradient-to-r from-[#7c3aed] to-[#e11d74] text-white shadow'
              : 'text-purple-200/75 hover:text-white'
          }`}
        >
          <RotateCw className="w-3.5 h-3.5 shrink-0" />
          <span>Roleta</span>
          <LevelBadge gateId="goals_roleta" currentLevel={level} isSpectator={isSpectator} compact />
        </button>

        <button
          type="button"
          onClick={() => setMainTab('passaporte')}
          className={`min-h-[44px] px-2 rounded-xl text-xs font-bold flex items-center justify-center gap-1 transition cursor-pointer whitespace-nowrap ${
            mainTab === 'passaporte'
              ? 'bg-gradient-to-r from-[#7c3aed] to-[#e11d74] text-white shadow'
              : 'text-purple-200/75 hover:text-white'
          }`}
        >
          <Stamp className="w-3.5 h-3.5 shrink-0" />
          <span>Passaporte</span>
          <LevelBadge
            gateId="goals_passaporte"
            currentLevel={level}
            isSpectator={isSpectator}
            compact
          />
        </button>
      </div>

      {/* Tab Content: Roleta SP */}
      {mainTab === 'roleta' &&
        (canAccess('goals_roleta') ? (
          <LocalDateRoulette />
        ) : (
          <LevelLockCard gateId="goals_roleta" inline />
        ))}

      {/* Tab Content: Passaporte SP */}
      {mainTab === 'passaporte' &&
        (canAccess('goals_passaporte') ? (
          <CouplePassport />
        ) : (
          <LevelLockCard gateId="goals_passaporte" inline />
        ))}

      {/* Tab Content: Planos + Cofrinho + Diário + Playlist */}
      {mainTab === 'planos' && (
        <div className="space-y-4">
          {/* Progress Summary Card */}
          <div className="rounded-3xl p-4 sm:p-5 bg-gradient-to-br from-[#190933]/95 to-[#0d031c]/95 border border-purple-500/25 space-y-3.5 shadow-lg">
            <div className="flex items-center justify-between gap-3">
              <div>
                <span className="text-xs text-purple-300/80 block">Progresso Total dos Planos</span>
                <strong className="text-lg sm:text-xl text-white tabular-nums">
                  {completedCount} de {totalCount} realizados
                </strong>
                <p className="text-xs text-purple-200/70 tabular-nums mt-0.5">
                  Saldo pro cofrinho: <strong className="text-pink-200">{coins}</strong> diamantes
                </p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => setShowArchiveModal(true)}
                  className="min-h-[44px] px-3 rounded-2xl bg-purple-950/70 hover:bg-purple-900/70 border border-purple-500/30 text-purple-200 text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
                  title="Ver sugestões anteriores"
                >
                  <Archive className="w-4 h-4 text-pink-300" />
                  <span className="hidden sm:inline">Arquivo</span>
                </button>
                <button
                  type="button"
                  onClick={() => (showForm ? resetForm() : openCreateForm())}
                  className="min-h-[44px] px-4 rounded-2xl bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-500 hover:to-pink-500 text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer shadow-md whitespace-nowrap active:scale-[0.98] transition"
                >
                  {showForm ? <X className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
                  <span>{showForm ? 'Fechar' : 'Novo Plano'}</span>
                </button>
              </div>
            </div>

            <div className="space-y-1.5">
              <div className="w-full h-3 bg-purple-950 rounded-full overflow-hidden border border-purple-500/25">
                <div
                  className="h-full bg-gradient-to-r from-purple-500 via-pink-500 to-rose-400 rounded-full transition-all duration-300"
                  style={{ width: `${pct}%` }}
                />
              </div>
              <div className="flex items-center justify-between text-[11px] text-purple-300/80 tabular-nums">
                <span>{completedCount} concluídos</span>
                <span className="font-mono font-bold text-pink-200">{pct}% completo</span>
              </div>
            </div>
          </div>

          {/* Add / Edit Plan Form */}
          {showForm && (
            <form
              onSubmit={handleSubmit}
              className="rounded-3xl p-4 sm:p-5 bg-[#15072c] border border-pink-400/40 space-y-3.5 shadow-xl"
            >
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold text-white flex items-center gap-1.5">
                  <Sparkles className="w-4 h-4 text-pink-400" />
                  <span>{editingGoalId ? 'Editar Plano' : 'Novo Plano Real'}</span>
                </h3>
                <button
                  type="button"
                  onClick={resetForm}
                  aria-label="Cancelar formulário"
                  className="min-w-[40px] min-h-[40px] rounded-xl text-purple-300/70 hover:text-white flex items-center justify-center cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Ex: Ir no McLanche e dividir um sorvete..."
                className="w-full min-h-[44px] px-4 rounded-xl bg-purple-950/70 border border-purple-500/30 text-sm text-white placeholder:text-purple-300/40 focus:outline-none focus:border-pink-400"
              />

              <div className="space-y-1.5">
                <span className="text-xs text-purple-200/80 block">Ícone</span>
                <div className="flex flex-wrap gap-1.5">
                  {GOAL_ICONS.map((em) => (
                    <button
                      key={em}
                      type="button"
                      onClick={() => setIcon(em)}
                      className={`min-w-[44px] min-h-[44px] rounded-xl border text-pink-200 cursor-pointer flex items-center justify-center transition ${
                        icon === em
                          ? 'bg-pink-500/30 border-pink-400 scale-105 text-white'
                          : 'bg-purple-950/60 border-purple-500/25 hover:border-purple-400/50'
                      }`}
                    >
                      <VectorGlyphIcon name={em} className="w-4 h-4" />
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-xs text-purple-200/80 block">Categoria</label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="w-full min-h-[44px] px-3 rounded-xl bg-purple-950/70 border border-purple-500/30 text-xs text-white focus:outline-none focus:border-pink-400"
                  >
                    {GOAL_CATEGORIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-xs text-purple-200/80 block">Prioridade</label>
                  <select
                    value={priority}
                    onChange={(e) => setPriority(e.target.value as GoalPriority)}
                    className="w-full min-h-[44px] px-3 rounded-xl bg-purple-950/70 border border-purple-500/30 text-xs text-white focus:outline-none focus:border-pink-400"
                  >
                    {PRIORITY_OPTIONS.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-xs text-purple-200/80 block">Lugar / Bairro (opcional)</label>
                  <input
                    type="text"
                    value={placeTag}
                    onChange={(e) => setPlaceTag(e.target.value)}
                    placeholder="Ex: Shopping Interlagos"
                    className="w-full min-h-[44px] px-3 rounded-xl bg-purple-950/70 border border-purple-500/30 text-xs text-white placeholder:text-purple-300/40 focus:outline-none focus:border-pink-400"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs text-purple-200/80 block">
                    Meta do Cofrinho (diamantes, opcional)
                  </label>
                  <input
                    type="number"
                    min={0}
                    max={500}
                    value={piggyTarget}
                    onChange={(e) => setPiggyTarget(e.target.value)}
                    placeholder="Ex: 20"
                    className="w-full min-h-[44px] px-3 rounded-xl bg-purple-950/70 border border-purple-500/30 text-xs text-white placeholder:text-purple-300/40 focus:outline-none focus:border-pink-400"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs text-purple-200/80 block">Data prevista (opcional)</label>
                  <input
                    type="date"
                    value={targetDate}
                    onChange={(e) => setTargetDate(e.target.value)}
                    className="w-full min-h-[44px] px-3 rounded-xl bg-purple-950/70 border border-purple-500/30 text-xs text-white focus:outline-none focus:border-pink-400"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs text-purple-200/80 block">Música do plano (opcional)</label>
                  <select
                    value={linkedSongId}
                    onChange={(e) => setLinkedSongId(e.target.value)}
                    className="w-full min-h-[44px] px-3 rounded-xl bg-purple-950/70 border border-purple-500/30 text-xs text-white focus:outline-none focus:border-pink-400"
                  >
                    <option value="">Sem música</option>
                    {songs.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.title} — {s.artist}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <textarea
                rows={2}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Detalhe simples desse rolê (ex: pegar casquinha no fim)..."
                className="w-full p-3 rounded-xl bg-purple-950/70 border border-purple-500/30 text-xs text-white placeholder:text-purple-300/40 focus:outline-none focus:border-pink-400 resize-none"
              />

              <div className="flex justify-end gap-2 pt-1">
                <button
                  type="button"
                  onClick={resetForm}
                  className="min-h-[44px] px-4 rounded-xl bg-white/5 hover:bg-white/10 text-xs text-purple-200 cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="min-h-[44px] px-5 rounded-xl bg-gradient-to-r from-purple-600 to-pink-600 text-white text-xs font-bold cursor-pointer shadow-md"
                >
                  {editingGoalId ? 'Salvar Alterações' : 'Salvar Plano'}
                </button>
              </div>
            </form>
          )}

          {/* Status Segmented Filter */}
          <div className="grid grid-cols-3 gap-1.5 p-1 rounded-2xl bg-[#110424] border border-purple-500/20">
            {(
              [
                { id: 'todos', label: `Todos (${totalCount})` },
                { id: 'pendentes', label: `A realizar (${pendingCount})` },
                { id: 'realizados', label: `Feitos (${completedCount})` },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setStatusFilter(tab.id)}
                className={`min-h-[40px] px-2 rounded-xl text-xs font-semibold whitespace-nowrap transition cursor-pointer tabular-nums ${
                  statusFilter === tab.id
                    ? 'bg-gradient-to-r from-purple-600/80 to-pink-600/80 text-white shadow'
                    : 'text-purple-200/70 hover:text-white'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {/* Category Filter */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
            {['Todas', ...GOAL_CATEGORIES].map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setFilterCat(cat)}
                className={`min-h-[40px] px-3.5 rounded-xl text-xs font-semibold whitespace-nowrap shrink-0 border cursor-pointer transition ${
                  filterCat === cat
                    ? 'bg-pink-600/30 border-pink-400/60 text-white'
                    : 'bg-purple-950/40 border-purple-500/20 text-purple-200/75 hover:text-white'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          {/* Plan Cards */}
          {filtered.length === 0 ? (
            <div className="rounded-3xl p-8 bg-[#120524]/80 border border-purple-500/20 text-center space-y-2">
              <p className="text-sm font-semibold text-white">Nenhum plano por aqui</p>
              <p className="text-xs text-purple-200/70">
                Crie um plano novo ou gire a Roleta SP pra pegar uma ideia barata.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {filtered.map((goal) => {
                const pMeta = getPriorityMeta(goal.priority);
                const linkedSong = goal.linkedSongId
                  ? songs.find((s) => s.id === goal.linkedSongId)
                  : undefined;
                const pTarget = goal.piggyTarget || 0;
                const pSaved = goal.piggySaved || 0;
                const pPct = pTarget > 0 ? Math.min(100, Math.round((pSaved / pTarget) * 100)) : 0;
                const pDone = pTarget > 0 && pSaved >= pTarget;

                return (
                  <div
                    key={goal.id}
                    className={`rounded-2xl p-3.5 sm:p-4 border transition-colors space-y-3 ${
                      goal.completed
                        ? 'bg-emerald-950/25 border-emerald-400/35'
                        : 'bg-purple-950/45 border-purple-500/25'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2.5">
                      <button
                        type="button"
                        onClick={() => toggleCoupleGoal(goal.id)}
                        className="flex items-start gap-3 flex-1 min-w-0 text-left cursor-pointer"
                      >
                        <div
                          className={`w-11 h-11 rounded-xl border flex items-center justify-center shrink-0 transition-colors mt-0.5 ${
                            goal.completed
                              ? 'bg-emerald-500 border-emerald-300 text-white'
                              : 'bg-purple-900/50 border-purple-400/30 text-pink-200'
                          }`}
                        >
                          {goal.completed ? (
                            <Check className="w-5 h-5" />
                          ) : (
                            <VectorGlyphIcon name={goal.icon || 'heart'} className="w-5 h-5" />
                          )}
                        </div>

                        <div className="min-w-0 flex-1 space-y-1">
                          <p
                            className={`text-sm font-semibold leading-snug ${
                              goal.completed ? 'line-through text-emerald-200/80' : 'text-white'
                            }`}
                          >
                            {goal.title}
                          </p>

                          <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px] text-purple-200/75">
                            <span>{goal.category}</span>
                            <span aria-hidden="true">·</span>
                            <span className={`inline-flex items-center gap-1 ${pMeta.text}`}>
                              <span className={`w-1.5 h-1.5 rounded-full ${pMeta.dot}`} />
                              {pMeta.label}
                            </span>
                            {goal.placeTag && (
                              <>
                                <span aria-hidden="true">·</span>
                                <span className="inline-flex items-center gap-1 text-pink-200/85">
                                  <MapPin className="w-3 h-3" />
                                  {goal.placeTag}
                                </span>
                              </>
                            )}
                            {goal.targetDate && (
                              <>
                                <span aria-hidden="true">·</span>
                                <span className="inline-flex items-center gap-1 tabular-nums">
                                  <Calendar className="w-3 h-3" />
                                  {formatDateBR(goal.targetDate)}
                                </span>
                              </>
                            )}
                          </div>

                          {goal.notes && (
                            <p className="text-xs text-purple-200/80 leading-relaxed pt-0.5">
                              {goal.notes}
                            </p>
                          )}
                        </div>
                      </button>

                      <div className="flex items-center shrink-0">
                        <button
                          type="button"
                          onClick={() => openEditForm(goal)}
                          aria-label="Editar plano"
                          className="min-w-[40px] min-h-[40px] rounded-xl text-purple-300/60 hover:text-white hover:bg-white/10 flex items-center justify-center cursor-pointer"
                        >
                          <Pencil className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => removeCoupleGoal(goal.id)}
                          aria-label="Remover plano"
                          className="min-w-[40px] min-h-[40px] rounded-xl text-purple-300/50 hover:text-rose-300 hover:bg-rose-500/10 flex items-center justify-center cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>

                    {/* Cofrinho de Planos Reais */}
                    {pTarget > 0 && (
                      <div className="rounded-xl p-3 bg-black/35 border border-white/10 space-y-2">
                        <div className="flex items-center justify-between gap-2 text-xs">
                          <span className="font-semibold text-[#fde68a] inline-flex items-center gap-1.5">
                            <PiggyBank className="w-4 h-4" />
                            <span>{pDone ? 'Meta batida! Bora marcar' : 'Cofrinho do plano'}</span>
                          </span>
                          <span className="font-mono font-bold text-white tabular-nums inline-flex items-center gap-1">
                            {pSaved}/{pTarget}
                            <DiamondGemIcon className="w-3.5 h-3.5" />
                          </span>
                        </div>

                        <div className="w-full h-2 rounded-full bg-purple-950 overflow-hidden">
                          <div
                            className={`h-full rounded-full transition-all duration-300 ${
                              pDone
                                ? 'bg-gradient-to-r from-emerald-400 to-[#fde68a]'
                                : 'bg-gradient-to-r from-[#e11d74] to-[#e8c589]'
                            }`}
                            style={{ width: `${pPct}%` }}
                          />
                        </div>

                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="text-[10px] text-purple-200/70 tabular-nums">
                            Gabriel: {goal.piggyContributors?.Gabriel || 0} · Samella:{' '}
                            {goal.piggyContributors?.Samella || 0}
                          </span>
                          {pDone ? (
                            <button
                              type="button"
                              onClick={() => handleMarkGoalInCalendar(goal)}
                              className="min-h-[36px] px-3 rounded-lg bg-emerald-500/25 border border-emerald-400/45 text-emerald-100 text-[11px] font-bold flex items-center gap-1 cursor-pointer"
                            >
                              <Calendar className="w-3.5 h-3.5" />
                              <span>Marcar data</span>
                            </button>
                          ) : (
                            <div className="flex items-center gap-1.5">
                              {[1, 5, 10].map((amt) => (
                                <button
                                  key={amt}
                                  type="button"
                                  onClick={() => contributeToGoalPiggy(goal.id, amt)}
                                  className="min-h-[34px] px-2.5 rounded-lg bg-pink-600/25 hover:bg-pink-600/45 border border-pink-400/40 text-[11px] font-bold text-pink-100 cursor-pointer tabular-nums"
                                >
                                  +{amt}
                                </button>
                              ))}
                            </div>
                          )}
                        </div>
                      </div>
                    )}

                    {/* Completed Diário / Polaroid Memory */}
                    {(goal.completedPhotoUrl || goal.completedNote) && (
                      <div className="rounded-xl p-3 bg-black/35 border border-emerald-400/25 space-y-2">
                        {goal.completedPhotoUrl && (
                          <div className="w-full h-40 rounded-lg overflow-hidden border border-white/10">
                            <SmartPhoto
                              src={goal.completedPhotoUrl}
                              alt={goal.title}
                              className="w-full h-full"
                              imgClassName="w-full h-full object-cover"
                              hideDetails
                            />
                          </div>
                        )}
                        {goal.completedNote && (
                          <p className="text-xs text-emerald-100/90 italic">
                            “{goal.completedNote}”
                          </p>
                        )}
                      </div>
                    )}

                    {/* Action Row: Playlist & Comprovante */}
                    <div className="flex flex-wrap items-center gap-2 pt-0.5">
                      {linkedSong && (
                        <button
                          type="button"
                          onClick={() => {
                            playSong(linkedSong);
                            setExtendedView('musica');
                          }}
                          className="min-h-[38px] px-3 rounded-xl bg-indigo-500/20 hover:bg-indigo-500/35 border border-indigo-400/35 text-[11px] font-semibold text-indigo-100 inline-flex items-center gap-1.5 cursor-pointer max-w-full"
                        >
                          <Music className="w-3.5 h-3.5 shrink-0" />
                          <span className="truncate max-w-[160px]">{linkedSong.title}</span>
                        </button>
                      )}

                      <button
                        type="button"
                        onClick={() => openProofModal(goal)}
                        className="min-h-[38px] px-3 rounded-xl bg-white/8 hover:bg-white/14 border border-white/15 text-[11px] font-semibold text-pink-200 inline-flex items-center gap-1.5 cursor-pointer"
                      >
                        <Camera className="w-3.5 h-3.5" />
                        <span>
                          {goal.completedPhotoUrl || goal.completedNote
                            ? 'Editar comprovante'
                            : 'Comprovante / foto'}
                        </span>
                      </button>

                      {goal.completedAt && (
                        <span className="text-[10px] text-emerald-200/75 ml-auto tabular-nums">
                          Feito em {goal.completedAt}
                        </span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* Proof / Diário Modal */}
      {proofGoal &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            className="fixed inset-0 z-[95] flex items-center justify-center p-4 bg-black/85 backdrop-blur-md"
            onClick={() => setProofGoal(null)}
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-md max-h-[88vh] overflow-y-auto rounded-3xl p-5 bg-[#120526] border border-pink-400/40 shadow-2xl space-y-4"
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <span className="text-[10px] uppercase tracking-wider text-pink-300 font-semibold">
                    Diário / Comprovante
                  </span>
                  <h3 className="text-base font-bold text-white leading-snug">
                    {proofGoal.title}
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setProofGoal(null)}
                  className="min-w-[40px] min-h-[40px] rounded-full bg-white/10 text-purple-200 flex items-center justify-center cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {proofPhotoUrl && (
                <div className="relative w-full h-44 rounded-2xl overflow-hidden border border-white/15">
                  <SmartPhoto
                    src={proofPhotoUrl}
                    alt={proofGoal.title}
                    className="w-full h-full"
                    imgClassName="w-full h-full object-cover"
                    hideDetails
                  />
                  <button
                    type="button"
                    onClick={() => setProofPhotoUrl('')}
                    className="absolute top-2 right-2 min-w-[36px] min-h-[36px] rounded-full bg-black/75 text-white flex items-center justify-center cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              )}

              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  disabled={uploadingProof}
                  onClick={() => proofFileRef.current?.click()}
                  className="min-h-[44px] px-3 rounded-xl bg-purple-900/60 border border-purple-400/35 text-xs font-semibold text-white flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <Camera className="w-4 h-4 text-pink-300" />
                  <span>{uploadingProof ? 'Enviando...' : 'Foto real'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => setShowProofGallery((p) => !p)}
                  className="min-h-[44px] px-3 rounded-xl bg-white/8 border border-white/15 text-xs font-semibold text-purple-100 flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <ImageIcon className="w-4 h-4 text-[#e8c589]" />
                  <span>Da galeria</span>
                </button>
              </div>
              <input
                ref={proofFileRef}
                type="file"
                accept="image/*"
                onChange={handleUploadProofPhoto}
                className="hidden"
              />

              {showProofGallery && photos.length > 0 && (
                <div className="grid grid-cols-4 gap-1.5 max-h-36 overflow-y-auto">
                  {photos.slice(0, 16).map((p) => (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => {
                        setProofPhotoUrl(p.url);
                        setShowProofGallery(false);
                      }}
                      className="aspect-square rounded-lg overflow-hidden border border-white/15 hover:border-pink-400 cursor-pointer"
                    >
                      <img src={p.url} alt={p.caption} className="w-full h-full object-cover" />
                    </button>
                  ))}
                </div>
              )}

              <textarea
                rows={3}
                value={proofNote}
                onChange={(e) => setProofNote(e.target.value)}
                placeholder="Conta como foi esse dia juntos..."
                className="w-full p-3 rounded-xl bg-black/45 border border-white/15 text-xs text-white placeholder:text-purple-300/45 focus:outline-none focus:border-pink-400 resize-none"
              />

              <button
                type="button"
                onClick={handleSaveProof}
                className="w-full min-h-[44px] px-5 rounded-xl bg-gradient-to-r from-[#7c3aed] to-[#e11d74] text-white text-xs font-bold cursor-pointer nm-tactile"
              >
                {proofGoal.completed ? 'Salvar memória' : 'Salvar e marcar como feito'}
              </button>
            </div>
          </div>,
          document.body
        )}

      {/* Archive Modal */}
      {showArchiveModal &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            className="fixed inset-0 z-[90] flex items-center justify-center p-4 bg-black/85 backdrop-blur-md"
            onClick={() => setShowArchiveModal(false)}
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-lg max-h-[85vh] overflow-y-auto rounded-3xl p-5 bg-[#120628] border border-purple-500/35 space-y-4 shadow-2xl"
            >
              <div className="flex items-center justify-between border-b border-purple-500/20 pb-3">
                <div>
                  <h3 className="text-sm font-bold text-white flex items-center gap-2">
                    <Archive className="w-4 h-4 text-pink-300" />
                    <span>Lista Anterior Preservada ({archivedGoals.length})</span>
                  </h3>
                  <p className="text-[11px] text-purple-300/75 mt-0.5">
                    Você pode trazer de volta qualquer item se desejar.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setShowArchiveModal(false)}
                  className="min-w-[40px] min-h-[40px] rounded-full bg-white/10 text-purple-200 flex items-center justify-center cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="space-y-2.5">
                {archivedGoals.map((item) => (
                  <div
                    key={item.id}
                    className="p-3 rounded-2xl bg-purple-950/55 border border-purple-500/25 flex items-center justify-between gap-3"
                  >
                    <div className="min-w-0 flex items-center gap-2.5">
                      <VectorGlyphIcon
                        name={item.icon || 'sparkles'}
                        className="w-4 h-4 text-pink-300 shrink-0"
                      />
                      <div className="min-w-0">
                        <p className="text-xs font-bold text-white truncate">{item.title}</p>
                        <span className="text-[10px] text-purple-300/75">{item.category}</span>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        addCoupleGoal({
                          title: item.title,
                          category: item.category,
                          icon: item.icon || 'sparkles',
                          priority: item.priority || 'media',
                          notes: item.notes,
                          addedBy: currentAuthor,
                        });
                      }}
                      className="min-h-[36px] px-3 rounded-xl bg-pink-600/35 hover:bg-pink-600/55 border border-pink-400/40 text-[11px] font-bold text-white shrink-0 cursor-pointer"
                    >
                      + Adicionar
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>,
          document.body
        )}
    </motion.div>
  );
};
