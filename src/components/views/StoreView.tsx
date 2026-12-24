import React, { useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  Check,
  Clock,
  Copy,
  Gift,
  Heart,
  Lock,
  Search,
  Sparkles,
  Ticket,
  X,
} from 'lucide-react';
import { motion, AnimatePresence, useReducedMotion } from 'motion/react';
import { useApp } from '../../context/AppContext';
import { StoreItem } from '../../types';
import { DiamondGemIcon, VectorGlyphIcon } from '../icons/CustomIcons';
import { StoreItemArtwork } from '../store/StoreItemArtwork';

type VoucherFilter = 'todos' | 'carinho' | 'encontros' | 'mimos' | 'meus';

const CARINHO_IDS = new Set([
  'item-gift-hug-5min',
  'item-gift-kisses-10',
  'item-gift-forehead-kiss',
  'item-gift-cafune-vip',
  'item-gift-love-voucher',
  'item-gift-praise-bath',
  'item-gift-slow-dance',
]);

const ENCONTROS_IDS = new Set([
  'item-gift-cinema-night',
  'item-gift-sunset-walk',
  'item-gift-couple-photos',
  'item-gift-game-night',
  'item-gift-romantic-dinner',
]);

function getVoucherGroupLabel(id: string): string {
  if (CARINHO_IDS.has(id)) return 'Beijos & Abraços';
  if (ENCONTROS_IDS.has(id)) return 'Encontro a Dois';
  return 'Mimo Real';
}

export const StoreView: React.FC = () => {
  const {
    storeItems,
    buyStoreItem,
    redeemVoucher,
    coins,
    showToast,
    triggerEasterEgg,
    triggerHeartExplosion,
    isSpectator,
  } = useApp();

  const prefersReducedMotion = useReducedMotion();
  const [selectedFilter, setSelectedFilter] = useState<VoucherFilter>('todos');
  const [searchQuery, setSearchQuery] = useState('');
  const [activeModalItem, setActiveModalItem] = useState<StoreItem | null>(null);

  // Strictly show real-life romantic interaction vouchers only
  const voucherItems = useMemo(
    () => storeItems.filter((item) => item.category === 'vales' || Boolean(item.voucherCode)),
    [storeItems]
  );

  const ownedCount = voucherItems.filter((i) => i.purchased).length;
  const redeemedCount = voucherItems.filter((i) => i.redeemed).length;
  const pendingFulfillment = voucherItems.filter((i) => i.purchased && !i.redeemed).length;

  const filters: { id: VoucherFilter; label: string; count?: number }[] = [
    { id: 'todos', label: 'Todos', count: voucherItems.length },
    { id: 'carinho', label: 'Beijos & Abraços' },
    { id: 'encontros', label: 'Encontros' },
    { id: 'mimos', label: 'Mimos' },
    { id: 'meus', label: 'Meus Vales', count: ownedCount },
  ];

  const filteredItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return voucherItems.filter((item) => {
      if (q) {
        const hay = `${item.title} ${item.description} ${item.voucherCode || ''}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      if (selectedFilter === 'todos') return true;
      if (selectedFilter === 'carinho') return CARINHO_IDS.has(item.id);
      if (selectedFilter === 'encontros') return ENCONTROS_IDS.has(item.id);
      if (selectedFilter === 'mimos') {
        return !CARINHO_IDS.has(item.id) && !ENCONTROS_IDS.has(item.id);
      }
      if (selectedFilter === 'meus') return item.purchased;
      return true;
    });
  }, [voucherItems, selectedFilter, searchQuery]);

  // Keep modal synced with live real-time state updates (2010 <-> 120623)
  const liveModalItem = activeModalItem
    ? voucherItems.find((i) => i.id === activeModalItem.id) || activeModalItem
    : null;

  const handleCopyCode = (code: string) => {
    navigator.clipboard?.writeText(code);
    showToast('Código do vale copiado para mandar ao Gabriel!', 'heart');
  };

  const handleHeaderHeart = () => {
    if (isSpectator) return;
    triggerHeartExplosion(0.5, 0.18);
    triggerEasterEgg('egg-store-gift');
  };

  return (
    <div className="space-y-5 pb-32 sm:pb-24 max-w-5xl xl:max-w-6xl mx-auto">
      {/* Header */}
      <header className="text-center space-y-1.5 pt-1">
        <button
          type="button"
          onClick={handleHeaderHeart}
          className="inline-flex items-center gap-1.5 text-[11px] font-semibold tracking-[0.22em] uppercase text-[#e8c589]/90 hover:text-[#fde68a] transition-colors cursor-pointer"
          title="Toque para uma surpresa"
        >
          <Gift className="w-3.5 h-3.5 text-pink-300" />
          <span>Boutique Real · Gabriel &amp; Samella</span>
        </button>
        <h2 className="text-2xl md:text-3xl font-bold text-white font-display tracking-tight">
          Loja de Carinhos &amp; Vales Reais
        </h2>
        <p className="text-xs md:text-sm text-purple-200/75 max-w-lg mx-auto">
          Troque seus diamantes por abraços, beijos, cafuné, encontros e desejos que eu cumpro na vida real.
        </p>
      </header>

      {/* Real-time status bar for Gabriel (2010) */}
      {isSpectator && (
        <div className="rounded-2xl px-4 py-3 bg-[#170930]/85 border border-[#e8c589]/35 text-xs text-[#f6e4bc] flex items-center gap-3 backdrop-blur-md">
          <Lock className="w-4 h-4 text-[#e8c589] shrink-0" />
          <span className="leading-snug">
            Visão ao vivo do Gabriel: acompanhe os vales que a Samella comprou ou resgatou para cumprir na vida real
            {pendingFulfillment > 0 ? ` (${pendingFulfillment} aguardando você!).` : '.'}
          </span>
        </div>
      )}

      {/* Balance, Progress & Search */}
      <section className="glass-card-glow rounded-3xl p-4 sm:p-5 border border-[#e8c589]/25 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <div className="w-12 h-12 rounded-2xl nm-wax-seal flex items-center justify-center shrink-0">
            <DiamondGemIcon className="w-5 h-5 text-white" />
          </div>
          <div>
            <span className="text-[11px] text-[#e8c589]/85 uppercase tracking-[0.16em] font-semibold block">
              Seu Tesouro
            </span>
            <h3 className="text-2xl font-bold text-white font-display tabular-nums leading-tight">
              {coins} <span className="text-sm font-medium text-pink-200">Diamantes</span>
            </h3>
            <span className="text-[11px] text-purple-200/70 tabular-nums">
              {ownedCount} adquiridos · {redeemedCount} cumpridos
            </span>
          </div>
        </div>

        <div className="relative flex-1 sm:max-w-xs">
          <Search className="w-4 h-4 text-purple-300/70 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Buscar beijo, abraço, jantar..."
            aria-label="Buscar vales"
            className="w-full min-h-[44px] pl-10 pr-3 rounded-2xl bg-[#0c051e]/80 border border-purple-400/25 text-xs text-white placeholder:text-purple-300/50 focus:outline-none focus:border-[#e8c589]/70 transition-colors"
          />
        </div>
      </section>

      {/* Filter Segmented Strip */}
      <nav aria-label="Categorias de vales" className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar">
        {filters.map((f) => {
          const active = selectedFilter === f.id;
          return (
            <button
              key={f.id}
              type="button"
              onClick={() => setSelectedFilter(f.id)}
              className={`px-4 min-h-[42px] rounded-2xl text-xs font-semibold whitespace-nowrap transition-all flex items-center gap-1.5 cursor-pointer border ${
                active
                  ? 'bg-gradient-to-r from-[#e11d74] to-[#7c3aed] text-white border-white/25 shadow-[0_8px_22px_-6px_rgba(225,29,116,0.65)]'
                  : 'bg-[#120828]/70 text-purple-200/80 hover:text-white border-purple-400/20 hover:border-purple-300/40'
              }`}
            >
              <span>{f.label}</span>
              {typeof f.count === 'number' && (
                <span className={`text-[10px] font-mono tabular-nums ${active ? 'text-white/85' : 'text-purple-300/65'}`}>
                  {f.count}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      {/* Ticket Grid */}
      {filteredItems.length === 0 ? (
        <div className="rounded-3xl p-10 glass-panel border border-purple-400/20 text-center space-y-2">
          <Ticket className="w-7 h-7 text-[#e8c589]/70 mx-auto" />
          <p className="text-sm font-bold text-white">
            {selectedFilter === 'meus' ? 'Você ainda não adquiriu nenhum vale' : 'Nenhum vale encontrado'}
          </p>
          <p className="text-xs text-purple-200/70">
            {selectedFilter === 'meus'
              ? 'Escolha um abraço, beijo ou encontro especial na aba Todos.'
              : 'Tente buscar por outra palavra ou troque de categoria.'}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredItems.map((item) => {
            const accent = item.defaultColor || '#ec4899';
            const canAfford = coins >= item.price;

            return (
              <motion.article
                key={item.id}
                layout={!prefersReducedMotion}
                onClick={() => setActiveModalItem(item)}
                style={{ ['--v-accent' as string]: accent }}
                className="nm-voucher-card p-4 flex flex-col justify-between cursor-pointer overflow-hidden"
              >
                <div className="space-y-3 relative z-10">
                  <div className="relative">
                    <StoreItemArtwork item={item} colorHex={accent} compact />

                    {/* Status Wax Seal */}
                    {item.purchased && (
                      <div
                        className={`absolute top-2.5 right-2.5 z-20 px-2.5 py-1 rounded-full text-[10px] font-bold text-white flex items-center gap-1 shadow-lg border border-white/25 ${
                          item.redeemed ? 'nm-wax-seal-redeemed' : 'nm-wax-seal-ready'
                        }`}
                      >
                        {item.redeemed ? (
                          <>
                            <Check className="w-3 h-3" />
                            <span>Resgatado</span>
                          </>
                        ) : (
                          <>
                            <Heart className="w-3 h-3 fill-white" />
                            <span>Pronto p/ usar</span>
                          </>
                        )}
                      </div>
                    )}
                  </div>

                  <div className="space-y-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[10px] uppercase tracking-[0.18em] font-semibold text-[#e8c589]/85">
                        {getVoucherGroupLabel(item.id)}
                      </span>
                      {item.voucherCode && (
                        <span className="text-[9px] font-mono text-purple-200/55 truncate">
                          {item.voucherCode.replace('AMOR-', '#')}
                        </span>
                      )}
                    </div>

                    <h4 className="text-[15px] font-bold text-white leading-snug font-display">
                      {item.title}
                    </h4>

                    <p className="text-xs text-purple-200/78 line-clamp-2 leading-relaxed">
                      {item.description}
                    </p>
                  </div>
                </div>

                {/* Perforated Tear Line & Footer Action */}
                <div className="nm-voucher-tear mt-4 pt-3.5 flex items-center justify-between gap-3 relative z-10">
                  <div className="flex items-center gap-1.5">
                    <DiamondGemIcon className="w-4 h-4 text-[#e8c589]" />
                    <span className="text-base font-bold text-white font-mono tabular-nums">
                      {item.price}
                    </span>
                  </div>

                  <button
                    type="button"
                    disabled={isSpectator && !item.purchased}
                    onClick={(e) => {
                      e.stopPropagation();
                      if (isSpectator || (item.purchased && !item.redeemed)) {
                        setActiveModalItem(item);
                        return;
                      }
                      if (item.redeemed && !canAfford) {
                        setActiveModalItem(item);
                        return;
                      }
                      if (buyStoreItem(item.id)) {
                        setActiveModalItem({ ...item, purchased: true, redeemed: false });
                      }
                    }}
                    className={`px-4 min-h-[40px] rounded-xl text-xs font-bold transition-all active:scale-95 cursor-pointer flex items-center gap-1.5 ${
                      isSpectator
                        ? 'bg-white/6 text-purple-200 border border-white/15'
                        : item.purchased && !item.redeemed
                        ? 'bg-emerald-600 hover:bg-emerald-500 text-white shadow-[0_6px_18px_-4px_rgba(16,185,129,0.55)]'
                        : canAfford
                        ? 'bg-gradient-to-r from-[#e11d74] to-[#7c3aed] hover:brightness-110 text-white shadow-[0_8px_20px_-6px_rgba(225,29,116,0.65)]'
                        : 'bg-white/5 text-purple-200/75 border border-white/12'
                    }`}
                  >
                    {isSpectator ? (
                      <span>Ver detalhes</span>
                    ) : item.purchased && !item.redeemed ? (
                      <>
                        <Sparkles className="w-3.5 h-3.5" />
                        <span>Resgatar</span>
                      </>
                    ) : item.redeemed ? (
                      <span>{canAfford ? 'Comprar de novo' : `Faltam ${item.price - coins}`}</span>
                    ) : (
                      <span>{canAfford ? 'Garantir vale' : `Faltam ${item.price - coins}`}</span>
                    )}
                  </button>
                </div>
              </motion.article>
            );
          })}
        </div>
      )}

      {/* Detailed Holographic Voucher Modal */}
      {typeof document !== 'undefined' &&
        createPortal(
          <AnimatePresence>
            {liveModalItem && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.18 }}
                className="fixed inset-0 z-[90] bg-black/82 backdrop-blur-md flex items-center justify-center p-4"
                onClick={() => setActiveModalItem(null)}
              >
                <motion.div
                  initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.94, y: 12 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.95, y: 8 }}
                  transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
                  onClick={(e) => e.stopPropagation()}
                  style={{ ['--v-accent' as string]: liveModalItem.defaultColor || '#ec4899' }}
                  className="nm-voucher-card w-full max-w-md max-h-[90vh] overflow-y-auto p-5 sm:p-6 space-y-4"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-11 h-11 rounded-2xl nm-wax-seal flex items-center justify-center text-white shrink-0">
                        <VectorGlyphIcon name={liveModalItem.icon} className="w-5 h-5" />
                      </div>
                      <div className="min-w-0">
                        <span className="text-[10px] uppercase tracking-[0.2em] text-[#e8c589] font-semibold block">
                          {getVoucherGroupLabel(liveModalItem.id)}
                        </span>
                        <h3 className="text-base font-bold text-white font-display leading-snug">
                          {liveModalItem.title}
                        </h3>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => setActiveModalItem(null)}
                      aria-label="Fechar vale"
                      className="min-w-[38px] min-h-[38px] rounded-xl text-purple-200 hover:text-white hover:bg-white/10 flex items-center justify-center cursor-pointer"
                    >
                      <X className="w-5 h-5" />
                    </button>
                  </div>

                  <StoreItemArtwork
                    item={liveModalItem}
                    colorHex={liveModalItem.defaultColor || '#ec4899'}
                  />

                  <p className="text-xs sm:text-[13px] text-purple-100/88 leading-relaxed">
                    {liveModalItem.longDescription || liveModalItem.description}
                  </p>

                  {liveModalItem.voucherCode && (
                    <div className="p-3.5 rounded-2xl bg-[#070312]/80 border border-[#e8c589]/30 space-y-2">
                      <div className="flex items-center justify-between text-[11px]">
                        <span className="text-[#e8c589]/90 font-semibold uppercase tracking-wider">
                          Código do Cupom
                        </span>
                        <button
                          type="button"
                          onClick={() => handleCopyCode(liveModalItem.voucherCode!)}
                          className="inline-flex items-center gap-1 text-pink-300 hover:text-pink-200 font-bold cursor-pointer"
                        >
                          <Copy className="w-3.5 h-3.5" />
                          <span>Copiar</span>
                        </button>
                      </div>
                      <div className="font-mono text-center text-sm font-bold text-white bg-white/5 py-2.5 rounded-xl border border-white/10 tracking-widest">
                        {liveModalItem.voucherCode}
                      </div>
                      {liveModalItem.redeemedAt && (
                        <p className="text-[11px] text-emerald-300 flex items-center gap-1 justify-center">
                          <Clock className="w-3.5 h-3.5" />
                          <span>Resgatado em: {liveModalItem.redeemedAt}</span>
                        </p>
                      )}
                      {liveModalItem.purchased && !liveModalItem.redeemed && (
                        <p className="text-[11px] text-amber-200/90 text-center">
                          {isSpectator
                            ? 'Comprado pela Samella — aguardando ela resgatar!'
                            : 'Toque em resgatar quando quiser cobrar na vida real.'}
                        </p>
                      )}
                    </div>
                  )}

                  <div className="nm-voucher-tear pt-4 flex gap-3">
                    <button
                      type="button"
                      onClick={() => setActiveModalItem(null)}
                      className="flex-1 min-h-[44px] rounded-xl bg-white/6 border border-white/15 text-xs font-semibold text-purple-100 hover:bg-white/12 cursor-pointer"
                    >
                      Fechar
                    </button>

                    {isSpectator ? (
                      <div className="flex-1 min-h-[44px] rounded-xl bg-[#e8c589]/12 border border-[#e8c589]/35 text-[11px] font-semibold text-[#f6e4bc] flex items-center justify-center gap-1.5 px-3">
                        <Lock className="w-3.5 h-3.5" />
                        <span>
                          {liveModalItem.redeemed
                            ? 'Resgatado'
                            : liveModalItem.purchased
                            ? 'Comprado'
                            : 'Somente Samella'}
                        </span>
                      </div>
                    ) : !liveModalItem.purchased ? (
                      <button
                        type="button"
                        disabled={coins < liveModalItem.price}
                        onClick={() => {
                          if (buyStoreItem(liveModalItem.id)) {
                            setActiveModalItem({ ...liveModalItem, purchased: true });
                          }
                        }}
                        className="flex-1 min-h-[44px] rounded-xl bg-gradient-to-r from-[#e11d74] to-[#7c3aed] hover:brightness-110 text-white text-xs font-bold shadow-lg disabled:opacity-45 cursor-pointer inline-flex items-center justify-center gap-1.5"
                      >
                        <span>Garantir por</span>
                        <DiamondGemIcon className="w-3.5 h-3.5" />
                        <span>{liveModalItem.price}</span>
                      </button>
                    ) : !liveModalItem.redeemed ? (
                      <button
                        type="button"
                        onClick={() => {
                          redeemVoucher(liveModalItem.id);
                          setActiveModalItem({ ...liveModalItem, redeemed: true });
                        }}
                        className="flex-1 min-h-[44px] rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold shadow-lg cursor-pointer"
                      >
                        {liveModalItem.actionLabel || 'Resgatar Agora'}
                      </button>
                    ) : (
                      <button
                        type="button"
                        disabled={coins < liveModalItem.price}
                        onClick={() => {
                          if (buyStoreItem(liveModalItem.id)) {
                            setActiveModalItem({ ...liveModalItem, purchased: true, redeemed: false });
                          }
                        }}
                        className="flex-1 min-h-[44px] rounded-xl bg-gradient-to-r from-[#e11d74] to-[#7c3aed] hover:brightness-110 text-white text-xs font-bold shadow-lg disabled:opacity-45 cursor-pointer inline-flex items-center justify-center gap-1.5"
                      >
                        <span>{coins >= liveModalItem.price ? 'Comprar de novo' : `Faltam ${liveModalItem.price - coins}`}</span>
                        <DiamondGemIcon className="w-3.5 h-3.5" />
                        <span>{liveModalItem.price}</span>
                      </button>
                    )}
                  </div>
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>,
          document.body
        )}
    </div>
  );
};
