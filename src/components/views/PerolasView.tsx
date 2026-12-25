import React, { useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { motion, AnimatePresence, useReducedMotion } from 'motion/react';
import {
  Laugh,
  Image as ImageIcon,
  Video,
  MessageSquareQuote,
  Plus,
  Heart,
  Trash2,
  Search,
  X,
  Upload,
  Loader2,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { PerolaItem, PerolaType } from '../../types';
import { saveMediaBlob, useResolvedMediaUrl } from '../../services/localMediaStore';
import { uploadSupabaseMediaFile } from '../../services/supabaseSync';
import { compressPhotoSafe } from '../../utils/zipPhotoExtractor';

type PerolaFilter = 'todas' | 'foto' | 'video' | 'frase' | 'favoritas';

const MAX_VIDEO_BYTES = 18 * 1024 * 1024; // 18MB for mobile quick uploads

function formatPerolaDate(iso: string): string {
  const ts = new Date(iso).getTime();
  if (!Number.isFinite(ts)) return '';
  return new Date(ts).toLocaleDateString('pt-BR', {
    day: '2-digit',
    month: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  });
}

function dataUrlToBlob(dataUrl: string): Blob {
  const [header, b64] = dataUrl.split(',');
  const mimeMatch = header.match(/data:([^;]+);base64/);
  const mime = mimeMatch ? mimeMatch[1] : 'image/jpeg';
  const binary = atob(b64);
  const len = binary.length;
  const bytes = new Uint8Array(len);
  for (let i = 0; i < len; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return new Blob([bytes], { type: mime });
}

interface PerolaCardProps {
  item: PerolaItem;
  canDelete: boolean;
  onToggleFavorite: (id: string) => void;
  onDelete: (id: string) => void;
}

const PerolaCard: React.FC<PerolaCardProps> = ({
  item,
  canDelete,
  onToggleFavorite,
  onDelete,
}) => {
  const resolvedMedia = useResolvedMediaUrl(item.mediaUrl || '');

  return (
    <article className="rounded-3xl bg-[#120624]/85 border border-white/10 overflow-hidden flex flex-col">
      {item.type === 'foto' && resolvedMedia && (
        <div className="bg-black/45">
          <img
            src={resolvedMedia}
            alt={item.text || 'Pérola do casal'}
            referrerPolicy="no-referrer"
            className="w-full max-h-80 object-cover"
          />
        </div>
      )}

      {item.type === 'video' && resolvedMedia && (
        <div className="bg-black">
          <video
            src={resolvedMedia}
            controls
            playsInline
            preload="metadata"
            className="w-full max-h-80 object-contain"
          />
        </div>
      )}

      <div className="p-4 sm:p-5 flex-1 flex flex-col justify-between gap-3">
        {item.text && (
          <p
            className={`text-purple-50 leading-relaxed whitespace-pre-wrap break-words ${
              item.type === 'frase' ? 'text-base italic font-light' : 'text-sm'
            }`}
          >
            {item.type === 'frase' ? `“${item.text}”` : item.text}
          </p>
        )}

        <div className="pt-2.5 border-t border-white/10 flex items-center justify-between gap-2">
          <span className="text-xs text-purple-200/70 tabular-nums truncate">
            {item.author} · {item.type === 'video' ? 'Vídeo' : item.type === 'foto' ? 'Foto' : 'Frase'} ·{' '}
            {formatPerolaDate(item.createdAt)}
          </span>

          <div className="flex items-center gap-1 shrink-0">
            <button
              type="button"
              onClick={() => onToggleFavorite(item.id)}
              aria-label={item.isFavorite ? 'Desfavoritar pérola' : 'Favoritar pérola'}
              className="min-w-[44px] min-h-[44px] -my-2 flex items-center justify-center text-purple-300 hover:text-pink-300 cursor-pointer"
            >
              <Heart
                className={`w-4 h-4 ${item.isFavorite ? 'text-pink-400 fill-pink-400' : ''}`}
              />
            </button>
            {canDelete && (
              <button
                type="button"
                onClick={() => onDelete(item.id)}
                aria-label="Apagar pérola"
                className="min-w-[44px] min-h-[44px] -my-2 -mr-2 flex items-center justify-center text-purple-300/60 hover:text-rose-300 cursor-pointer"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>
      </div>
    </article>
  );
};

export const PerolasView: React.FC = () => {
  const prefersReducedMotion = useReducedMotion();
  const {
    seasonalState,
    addPerola,
    toggleFavoritePerola,
    removePerola,
    isSpectator,
    showToast,
  } = useApp();

  const myRole = isSpectator ? 'Gabriel' : 'Samella';
  const perolas = seasonalState.coupleHub?.perolas || [];

  const [filter, setFilter] = useState<PerolaFilter>('todas');
  const [search, setSearch] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);

  // Composer state
  const [newType, setNewType] = useState<PerolaType>('frase');
  const [newText, setNewText] = useState('');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const [formError, setFormError] = useState('');
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return perolas.filter((item) => {
      const matchType =
        filter === 'todas'
          ? true
          : filter === 'favoritas'
          ? Boolean(item.isFavorite)
          : item.type === filter;
      const matchSearch =
        !q ||
        item.text.toLowerCase().includes(q) ||
        item.author.toLowerCase().includes(q);
      return matchType && matchSearch;
    });
  }, [perolas, filter, search]);

  const resetComposer = () => {
    if (previewUrl.startsWith('blob:')) {
      URL.revokeObjectURL(previewUrl);
    }
    setNewType('frase');
    setNewText('');
    setSelectedFile(null);
    setPreviewUrl('');
    setFormError('');
  };

  const handleCloseModal = () => {
    if (isSaving) return;
    resetComposer();
    setIsModalOpen(false);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    setFormError('');
    if (!file) return;

    if (newType === 'video') {
      if (!file.type.startsWith('video/')) {
        setFormError('Escolha um arquivo de vídeo válido (MP4, WebM ou MOV).');
        return;
      }
      if (file.size > MAX_VIDEO_BYTES) {
        setFormError('O vídeo precisa ter no máximo 18 MB para abrir rápido no celular.');
        return;
      }
    } else if (!file.type.startsWith('image/')) {
      setFormError('Escolha uma foto válida (JPG, PNG ou WebP).');
      return;
    }

    if (previewUrl.startsWith('blob:')) {
      URL.revokeObjectURL(previewUrl);
    }
    setSelectedFile(file);
    setPreviewUrl(URL.createObjectURL(file));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');

    if (newType === 'frase' && !newText.trim()) {
      setFormError('Escreva a frase ou piada antes de salvar.');
      return;
    }
    if ((newType === 'foto' || newType === 'video') && !selectedFile) {
      setFormError(
        newType === 'foto'
          ? 'Selecione uma foto para essa pérola.'
          : 'Selecione um vídeo curto para essa pérola.'
      );
      return;
    }

    setIsSaving(true);
    try {
      let mediaUrl: string | undefined;

      if (newType === 'foto' && selectedFile) {
        const key = `perola-img-${Date.now()}`;
        const compressed = await compressPhotoSafe(selectedFile);
        const blob = dataUrlToBlob(compressed.dataUrl);
        const uploaded = await uploadSupabaseMediaFile('perolas', key, blob, 'jpg', 'image/jpeg');
        if (uploaded.publicUrl) {
          mediaUrl = uploaded.publicUrl;
        } else {
          mediaUrl = await saveMediaBlob(key, blob);
          showToast(
            'Foto salva neste aparelho. Ative o bucket couple_media no Supabase para sincronizar nos dois celulares.',
            'sparkles',
            undefined,
            { title: 'Pérolas', targetView: 'perolas' }
          );
        }
      } else if (newType === 'video' && selectedFile) {
        const key = `perola-vid-${Date.now()}`;
        const extMatch = selectedFile.name.match(/\.([a-zA-Z0-9]{2,5})$/);
        const ext = extMatch ? extMatch[1].toLowerCase() : 'mp4';
        const uploaded = await uploadSupabaseMediaFile(
          'perolas',
          key,
          selectedFile,
          ext,
          selectedFile.type || 'video/mp4'
        );
        if (uploaded.publicUrl) {
          mediaUrl = uploaded.publicUrl;
        } else {
          mediaUrl = await saveMediaBlob(key, selectedFile);
          showToast(
            'Vídeo salvo neste aparelho. Ative o bucket couple_media no Supabase para sincronizar nos dois celulares.',
            'sparkles',
            undefined,
            { title: 'Pérolas', targetView: 'perolas' }
          );
        }
      }

      addPerola({
        type: newType,
        text: newText,
        mediaUrl,
      });

      resetComposer();
      setIsModalOpen(false);
    } catch {
      setFormError('Não foi possível salvar essa pérola agora. Tente novamente.');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <motion.div
      initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -8 }}
      transition={{ duration: 0.2 }}
      className="space-y-6 pb-28 max-w-4xl mx-auto"
    >
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="space-y-1">
          <span className="text-xs text-[#e8c589] font-medium inline-flex items-center gap-1.5">
            <Laugh className="w-3.5 h-3.5" />
            Mural de memes, risadas e momentos aleatórios
          </span>
          <h2 className="text-2xl sm:text-3xl font-bold text-white font-display">
            Pérolas ♡
          </h2>
          <p className="text-xs sm:text-sm text-purple-200/75 tabular-nums">
            {perolas.length} {perolas.length === 1 ? 'pérola guardada' : 'pérolas guardadas'}
          </p>
        </div>

        <button
          type="button"
          onClick={() => setIsModalOpen(true)}
          className="min-h-[46px] px-5 rounded-2xl bg-gradient-to-r from-[#7c3aed] to-[#e11d74] text-white text-sm font-bold inline-flex items-center justify-center gap-2 shadow-lg cursor-pointer shrink-0 whitespace-nowrap hover:brightness-110 active:scale-[0.98] transition"
        >
          <Plus className="w-4 h-4" />
          <span>Nova Pérola</span>
        </button>
      </div>

      {/* Search + Segmented Filters */}
      <div className="space-y-3">
        <div className="relative">
          <Search className="w-4 h-4 text-purple-300/70 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Procurar uma piada, frase ou autor..."
            className="w-full min-h-[44px] pl-10 pr-4 rounded-2xl bg-[#120624]/85 border border-white/10 text-sm text-white placeholder:text-purple-200/45 focus:outline-none focus:border-pink-400"
          />
        </div>

        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 no-scrollbar">
          {(
            [
              { id: 'todas', label: 'Tudo' },
              { id: 'foto', label: 'Fotos' },
              { id: 'video', label: 'Vídeos' },
              { id: 'frase', label: 'Frases' },
              { id: 'favoritas', label: 'Favoritas' },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setFilter(tab.id)}
              className={`min-h-[44px] px-4 rounded-xl text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer transition ${
                filter === tab.id
                  ? 'bg-pink-600/35 text-white border border-pink-400/50'
                  : 'bg-[#120624]/70 text-purple-200/75 hover:text-white border border-white/10'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Feed */}
      {filtered.length === 0 ? (
        <div className="rounded-3xl p-8 bg-[#120624]/70 border border-white/10 text-center space-y-2">
          <Laugh className="w-8 h-8 text-pink-300/60 mx-auto" />
          <h3 className="text-base font-bold text-white">
            {perolas.length === 0 ? 'Nenhuma pérola ainda' : 'Nada encontrado com esse filtro'}
          </h3>
          <p className="text-xs text-purple-200/70 max-w-sm mx-auto">
            {perolas.length === 0
              ? 'Toque em “Nova Pérola” para guardar a primeira foto, vídeo curto ou piada interna de vocês dois.'
              : 'Tente limpar a busca ou escolher outra categoria acima.'}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-start">
          {filtered.map((item) => (
            <PerolaCard
              key={item.id}
              item={item}
              canDelete={isSpectator || item.author === myRole}
              onToggleFavorite={toggleFavoritePerola}
              onDelete={removePerola}
            />
          ))}
        </div>
      )}

      {/* Composer Modal */}
      {typeof document !== 'undefined' &&
        createPortal(
          <AnimatePresence>
            {isModalOpen && (
              <div
                className="fixed inset-0 z-[100] bg-black/80 backdrop-blur-md flex items-end sm:items-center justify-center p-0 sm:p-4"
                onClick={handleCloseModal}
              >
                <motion.form
                  onSubmit={handleSubmit}
                  initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 24 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 24 }}
                  transition={{ duration: 0.2 }}
                  onClick={(e) => e.stopPropagation()}
                  className="w-full sm:max-w-md max-h-[90vh] overflow-y-auto rounded-t-[28px] sm:rounded-[28px] bg-[#120624] border border-pink-400/35 p-5 sm:p-6 space-y-5 shadow-2xl"
                >
                  <div className="flex items-center justify-between">
                    <h3 className="text-lg font-bold text-white font-display">Nova Pérola</h3>
                    <button
                      type="button"
                      onClick={handleCloseModal}
                      aria-label="Fechar"
                      className="min-w-[44px] min-h-[44px] rounded-full bg-white/10 hover:bg-white/20 text-purple-200 flex items-center justify-center cursor-pointer"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>

                  {/* Type selector */}
                  <div className="grid grid-cols-3 gap-2">
                    {(
                      [
                        { id: 'frase', label: 'Frase', icon: MessageSquareQuote },
                        { id: 'foto', label: 'Foto', icon: ImageIcon },
                        { id: 'video', label: 'Vídeo', icon: Video },
                      ] as const
                    ).map((opt) => {
                      const Icon = opt.icon;
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => {
                            if (previewUrl.startsWith('blob:')) URL.revokeObjectURL(previewUrl);
                            setNewType(opt.id);
                            setSelectedFile(null);
                            setPreviewUrl('');
                            setFormError('');
                          }}
                          className={`min-h-[44px] rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 border cursor-pointer transition ${
                            newType === opt.id
                              ? 'bg-pink-600/35 border-pink-400/60 text-white'
                              : 'bg-black/35 border-white/10 text-purple-200/75 hover:text-white'
                          }`}
                        >
                          <Icon className="w-4 h-4" />
                          <span>{opt.label}</span>
                        </button>
                      );
                    })}
                  </div>

                  {/* File input for foto / video */}
                  {(newType === 'foto' || newType === 'video') && (
                    <div className="space-y-2.5">
                      <input
                        ref={fileInputRef}
                        type="file"
                        accept={newType === 'foto' ? 'image/*' : 'video/*'}
                        onChange={handleFileChange}
                        className="hidden"
                      />
                      <button
                        type="button"
                        onClick={() => fileInputRef.current?.click()}
                        className="w-full min-h-[48px] px-4 rounded-2xl bg-black/40 border border-dashed border-purple-400/45 text-xs font-semibold text-purple-100 hover:border-pink-400 flex items-center justify-center gap-2 cursor-pointer"
                      >
                        <Upload className="w-4 h-4 text-pink-300" />
                        <span>
                          {selectedFile
                            ? `Trocar ${newType === 'foto' ? 'foto' : 'vídeo'}`
                            : newType === 'foto'
                            ? 'Escolher foto do celular'
                            : 'Escolher vídeo curto (máx. 18 MB)'}
                        </span>
                      </button>

                      {previewUrl && newType === 'foto' && (
                        <img
                          src={previewUrl}
                          alt="Prévia"
                          className="w-full max-h-52 object-cover rounded-2xl border border-white/10"
                        />
                      )}
                      {previewUrl && newType === 'video' && (
                        <video
                          src={previewUrl}
                          controls
                          playsInline
                          className="w-full max-h-52 rounded-2xl bg-black border border-white/10"
                        />
                      )}
                    </div>
                  )}

                  {/* Text / Caption */}
                  <div className="space-y-1.5">
                    <label
                      htmlFor="perola-text"
                      className="text-xs font-medium text-purple-200/85 block"
                    >
                      {newType === 'frase'
                        ? 'Frase, piada ou momento engraçado *'
                        : 'Legenda engraçada (opcional)'}
                    </label>
                    <textarea
                      id="perola-text"
                      rows={newType === 'frase' ? 4 : 2}
                      maxLength={500}
                      value={newText}
                      onChange={(e) => setNewText(e.target.value)}
                      placeholder={
                        newType === 'frase'
                          ? 'Escreva exatamente o que rolou ou foi falado...'
                          : 'Conta o contexto dessa pérola...'
                      }
                      className="w-full p-3.5 rounded-2xl bg-black/45 border border-white/15 text-sm text-white placeholder:text-purple-200/40 focus:outline-none focus:border-pink-400 resize-none"
                    />
                  </div>

                  {formError && (
                    <p className="text-xs text-rose-300 leading-snug">{formError}</p>
                  )}

                  <div className="flex gap-2.5">
                    <button
                      type="button"
                      onClick={handleCloseModal}
                      disabled={isSaving}
                      className="flex-1 min-h-[46px] rounded-2xl bg-white/10 text-purple-100 text-xs font-semibold cursor-pointer"
                    >
                      Cancelar
                    </button>
                    <button
                      type="submit"
                      disabled={isSaving}
                      className="flex-1 min-h-[46px] rounded-2xl bg-gradient-to-r from-[#7c3aed] to-[#e11d74] text-white text-xs font-bold inline-flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
                    >
                      {isSaving ? (
                        <>
                          <Loader2 className="w-4 h-4 animate-spin" />
                          <span>Salvando...</span>
                        </>
                      ) : (
                        <span>Publicar</span>
                      )}
                    </button>
                  </div>
                </motion.form>
              </div>
            )}
          </AnimatePresence>,
          document.body
        )}
    </motion.div>
  );
};
