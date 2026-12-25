import React, { useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Camera, Check, Music, Stamp, Trash2, X, Image as ImageIcon } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { PASSPORT_PLACES, PassportPlaceDef } from '../../data/parelheirosDates';
import { compressPhotoSafe } from '../../utils/zipPhotoExtractor';
import { SmartPhoto } from '../SmartPhoto';
import { VectorGlyphIcon } from '../icons/CustomIcons';
import { PASSPORT_STAMP_XP } from '../../utils/levelUnlocks';

export const CouplePassport: React.FC = () => {
  const {
    seasonalState,
    stampPassportPlace,
    unmarkPassportPlace,
    photos,
    addPhoto,
    songs,
    playSong,
    setExtendedView,
    showToast,
  } = useApp();

  const stamps = seasonalState.passportStamps || {};
  const stampedCount = PASSPORT_PLACES.filter((p) => Boolean(stamps[p.id])).length;
  const pct = Math.round((stampedCount / PASSPORT_PLACES.length) * 100);

  const [activePlace, setActivePlace] = useState<PassportPlaceDef | null>(null);
  const [note, setNote] = useState('');
  const [selectedPhotoUrl, setSelectedPhotoUrl] = useState('');
  const [selectedSongId, setSelectedSongId] = useState('');
  const [showGalleryPicker, setShowGalleryPicker] = useState(false);
  const [uploading, setUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const openPlaceModal = (place: PassportPlaceDef) => {
    const existing = stamps[place.id];
    setActivePlace(place);
    setNote(existing?.note || '');
    setSelectedPhotoUrl(existing?.photoUrl || '');
    setSelectedSongId(existing?.linkedSongId || '');
    setShowGalleryPicker(false);
  };

  const handleUploadRealPhoto = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !activePlace) return;
    try {
      setUploading(true);
      const { dataUrl, aspect } = await compressPhotoSafe(file);
      setSelectedPhotoUrl(dataUrl);
      addPhoto({
        url: dataUrl,
        caption: `Passaporte: ${activePlace.name}`,
        date: new Date().toLocaleDateString('pt-BR'),
        category: 'Momentos',
        isFavorite: true,
        aspect,
      });
      showToast('Foto real anexada e salva na galeria!', 'camera');
    } catch {
      showToast('Não deu pra abrir essa foto. Tente outra.', 'sparkles');
    } finally {
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleSaveStamp = () => {
    if (!activePlace) return;
    stampPassportPlace(activePlace.id, {
      note,
      photoUrl: selectedPhotoUrl || undefined,
      linkedSongId: selectedSongId || undefined,
    });
    setActivePlace(null);
  };

  return (
    <div className="space-y-4">
      {/* Dark-Velvet Passport Header Card */}
      <div className="rounded-[26px] p-5 bg-gradient-to-br from-[#1b0836] via-[#0e0320] to-[#080212] border border-[#e8c589]/35 shadow-xl space-y-3">
        <div className="flex items-start justify-between gap-3">
          <div>
            <span className="text-[10px] uppercase tracking-[0.2em] text-[#e8c589] font-semibold block">
              Passaporte do Casal · SP
            </span>
            <h3 className="text-lg sm:text-xl font-bold font-display text-white mt-0.5">
              Parelheiros & Zona Sul
            </h3>
            <p className="text-xs text-purple-200/75 mt-0.5">
              Carimbe cada lugar real nosso com foto, nota e música. +{PASSPORT_STAMP_XP} XP por carimbo novo.
            </p>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-[#e8c589]/12 border border-[#e8c589]/40 flex items-center justify-center text-[#fde68a] shrink-0">
            <Stamp className="w-6 h-6" />
          </div>
        </div>

        <div className="space-y-1.5">
          <div className="w-full h-2.5 rounded-full bg-black/50 border border-white/10 overflow-hidden">
            <div
              className="h-full rounded-full bg-gradient-to-r from-[#e11d74] via-[#c084fc] to-[#e8c589] transition-all duration-500"
              style={{ width: `${pct}%` }}
            />
          </div>
          <div className="flex items-center justify-between text-[11px] tabular-nums">
            <span className="text-purple-200/75">
              {stampedCount} de {PASSPORT_PLACES.length} lugares carimbados
            </span>
            <span className="font-mono font-bold text-[#fde68a]">{pct}%</span>
          </div>
        </div>
      </div>

      {/* Places Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {PASSPORT_PLACES.map((place) => {
          const entry = stamps[place.id];
          const linkedSong = entry?.linkedSongId
            ? songs.find((s) => s.id === entry.linkedSongId)
            : undefined;

          return (
            <button
              key={place.id}
              type="button"
              onClick={() => openPlaceModal(place)}
              className={`relative text-left rounded-[24px] p-4 border transition cursor-pointer overflow-hidden flex flex-col justify-between gap-3 ${
                entry
                  ? 'bg-gradient-to-br from-[#23093c] to-[#110424] border-[#e8c589]/45 shadow-[0_12px_30px_-14px_rgba(232,197,137,0.3)]'
                  : 'bg-[#120524]/80 border-purple-500/20 hover:border-pink-400/40'
              }`}
            >
              {/* Rotated Stamp Seal */}
              {entry && (
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute top-3 right-3 px-2 py-1 rounded-lg border-2 border-pink-400/75 text-pink-300/90 font-mono text-[9px] font-bold tracking-widest rotate-[-10deg] bg-pink-950/35"
                >
                  {place.stampCode}
                </div>
              )}

              <div className="flex items-start gap-3 pr-14">
                <div
                  className={`w-11 h-11 rounded-2xl flex items-center justify-center shrink-0 border ${
                    entry
                      ? 'bg-pink-500/20 border-pink-400/45 text-pink-200'
                      : 'bg-purple-950/70 border-white/10 text-purple-300/75'
                  }`}
                >
                  <VectorGlyphIcon name={place.icon} className="w-5 h-5" />
                </div>
                <div className="min-w-0">
                  <h4 className="text-sm font-bold text-white leading-snug">{place.name}</h4>
                  <p className="text-[11px] text-purple-200/70">{place.neighborhood}</p>
                </div>
              </div>

              {entry?.photoUrl && (
                <div className="w-full h-32 rounded-xl overflow-hidden border border-white/10">
                  <SmartPhoto
                    src={entry.photoUrl}
                    alt={place.name}
                    className="w-full h-full"
                    imgClassName="w-full h-full object-cover"
                    hideDetails
                  />
                </div>
              )}

              <div className="flex items-center justify-between gap-2 text-[11px]">
                {entry ? (
                  <span className="text-[#fde68a] font-semibold inline-flex items-center gap-1">
                    <Check className="w-3.5 h-3.5" />
                    <span>{entry.visitedAt}</span>
                  </span>
                ) : (
                  <span className="text-purple-300/65">Toque para carimbar</span>
                )}

                {linkedSong && (
                  <span className="text-pink-200 inline-flex items-center gap-1 truncate max-w-[140px]">
                    <Music className="w-3 h-3 shrink-0" />
                    <span className="truncate">{linkedSong.title}</span>
                  </span>
                )}
              </div>

              {entry?.note && (
                <p className="text-xs text-purple-100/80 italic line-clamp-2">
                  “{entry.note}”
                </p>
              )}
            </button>
          );
        })}
      </div>

      {/* Stamp Modal */}
      {activePlace &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            className="fixed inset-0 z-[95] flex items-center justify-center p-4 bg-black/85 backdrop-blur-md"
            onClick={() => setActivePlace(null)}
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-md max-h-[88vh] overflow-y-auto rounded-3xl p-5 bg-[#120526] border border-[#e8c589]/40 shadow-2xl space-y-4"
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <span className="text-[10px] font-mono uppercase tracking-widest text-[#e8c589]">
                    {activePlace.stampCode} · {activePlace.neighborhood}
                  </span>
                  <h3 className="text-lg font-bold text-white">{activePlace.name}</h3>
                </div>
                <button
                  type="button"
                  onClick={() => setActivePlace(null)}
                  className="min-w-[40px] min-h-[40px] rounded-full bg-white/10 text-purple-200 flex items-center justify-center cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Photo Proof */}
              <div className="space-y-2">
                <span className="text-xs text-purple-200/85 font-semibold block">
                  Foto real desse rolê (opcional)
                </span>
                {selectedPhotoUrl && (
                  <div className="relative w-full h-44 rounded-2xl overflow-hidden border border-white/15">
                    <SmartPhoto
                      src={selectedPhotoUrl}
                      alt={activePlace.name}
                      className="w-full h-full"
                      imgClassName="w-full h-full object-cover"
                      hideDetails
                    />
                    <button
                      type="button"
                      onClick={() => setSelectedPhotoUrl('')}
                      className="absolute top-2 right-2 min-w-[36px] min-h-[36px] rounded-full bg-black/75 text-white flex items-center justify-center cursor-pointer"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                )}
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    disabled={uploading}
                    onClick={() => fileInputRef.current?.click()}
                    className="min-h-[44px] px-3 rounded-xl bg-purple-900/60 hover:bg-purple-800/60 border border-purple-400/35 text-xs font-semibold text-white flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <Camera className="w-4 h-4 text-pink-300" />
                    <span>{uploading ? 'Enviando...' : 'Enviar foto'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowGalleryPicker((p) => !p)}
                    className="min-h-[44px] px-3 rounded-xl bg-white/8 hover:bg-white/14 border border-white/15 text-xs font-semibold text-purple-100 flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <ImageIcon className="w-4 h-4 text-[#e8c589]" />
                    <span>Da galeria</span>
                  </button>
                </div>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleUploadRealPhoto}
                  className="hidden"
                />

                {showGalleryPicker && photos.length > 0 && (
                  <div className="grid grid-cols-4 gap-1.5 max-h-40 overflow-y-auto pt-1">
                    {photos.slice(0, 16).map((p) => (
                      <button
                        key={p.id}
                        type="button"
                        onClick={() => {
                          setSelectedPhotoUrl(p.url);
                          setShowGalleryPicker(false);
                        }}
                        className="aspect-square rounded-lg overflow-hidden border border-white/15 hover:border-pink-400 cursor-pointer"
                      >
                        <img src={p.url} alt={p.caption} className="w-full h-full object-cover" />
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {/* Note */}
              <div className="space-y-1">
                <label className="text-xs text-purple-200/85 font-semibold block">
                  Lembrança desse dia
                </label>
                <textarea
                  rows={3}
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  placeholder="O que aconteceu de engraçado ou especial lá..."
                  className="w-full p-3 rounded-xl bg-black/45 border border-white/15 text-xs text-white placeholder:text-purple-300/45 focus:outline-none focus:border-pink-400 resize-none"
                />
              </div>

              {/* Linked Song */}
              {songs.length > 0 && (
                <div className="space-y-1">
                  <label className="text-xs text-purple-200/85 font-semibold block">
                    Música que marcou esse rolê (opcional)
                  </label>
                  <div className="flex gap-2">
                    <select
                      value={selectedSongId}
                      onChange={(e) => setSelectedSongId(e.target.value)}
                      className="flex-1 min-h-[44px] px-3 rounded-xl bg-black/45 border border-white/15 text-xs text-white focus:outline-none focus:border-pink-400"
                    >
                      <option value="">Nenhuma música</option>
                      {songs.map((s) => (
                        <option key={s.id} value={s.id}>
                          {s.title} — {s.artist}
                        </option>
                      ))}
                    </select>
                    {selectedSongId && (
                      <button
                        type="button"
                        onClick={() => {
                          const found = songs.find((s) => s.id === selectedSongId);
                          if (found) {
                            playSong(found);
                            setActivePlace(null);
                            setExtendedView('musica');
                          }
                        }}
                        className="min-h-[44px] px-3 rounded-xl bg-pink-600/35 border border-pink-400/45 text-white cursor-pointer"
                        title="Tocar música"
                      >
                        <Music className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                </div>
              )}

              <div className="flex items-center gap-2 pt-1">
                {stamps[activePlace.id] && (
                  <button
                    type="button"
                    onClick={() => {
                      unmarkPassportPlace(activePlace.id);
                      setActivePlace(null);
                    }}
                    className="min-h-[44px] px-3.5 rounded-xl bg-rose-500/15 border border-rose-400/35 text-rose-200 text-xs font-semibold flex items-center gap-1 cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                    <span>Tirar</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={handleSaveStamp}
                  className="flex-1 min-h-[44px] px-5 rounded-xl bg-gradient-to-r from-[#7c3aed] to-[#e11d74] text-white text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer nm-tactile"
                >
                  <Stamp className="w-4 h-4" />
                  <span>{stamps[activePlace.id] ? 'Atualizar carimbo' : 'Carimbar agora!'}</span>
                </button>
              </div>
            </div>
          </div>,
          document.body
        )}
    </div>
  );
};
