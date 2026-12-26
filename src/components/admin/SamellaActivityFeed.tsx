import React, { useMemo, useState } from 'react';
import {
  ShoppingBag,
  Award,
  Trophy,
  Target,
  Stamp,
  Music,
  Home,
  CheckCheck,
  Sparkles,
  Clock,
  Dices,
  Laugh,
  MessageCircleQuestion,
  Camera,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { ActivityFeedCategory } from '../../types';
import { DiamondGemIcon, MissionCompassIcon } from '../icons/CustomIcons';

type FeedFilter = 'todos' | 'loja' | 'nivel' | 'conquista' | 'missao' | 'roles';

function formatRelativeTime(iso: string): string {
  const ts = new Date(iso).getTime();
  if (!Number.isFinite(ts)) return '';
  const diffMin = Math.floor((Date.now() - ts) / 60000);
  if (diffMin < 1) return 'agora';
  if (diffMin < 60) return `há ${diffMin}min`;
  const diffHr = Math.floor(diffMin / 60);
  if (diffHr < 24) return `há ${diffHr}h`;
  return new Date(ts).toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' });
}

function getCategoryMeta(cat: ActivityFeedCategory) {
  switch (cat) {
    case 'loja':
      return { icon: ShoppingBag, color: 'text-pink-200 bg-pink-500/20 border-pink-400/40', label: 'Loja' };
    case 'nivel':
      return { icon: Award, color: 'text-[#fde68a] bg-amber-400/18 border-[#e8c589]/50', label: 'Nível' };
    case 'conquista':
      return { icon: Trophy, color: 'text-amber-200 bg-amber-500/20 border-amber-400/35', label: 'Conquista' };
    case 'missao':
      return { icon: MissionCompassIcon, color: 'text-purple-200 bg-purple-500/20 border-purple-400/35', label: 'Missão' };
    case 'plano':
      return { icon: Target, color: 'text-emerald-200 bg-emerald-500/18 border-emerald-400/35', label: 'Plano' };
    case 'passaporte':
      return { icon: Stamp, color: 'text-rose-200 bg-rose-500/20 border-rose-400/35', label: 'Passaporte' };
    case 'trilha':
      return { icon: Music, color: 'text-indigo-200 bg-indigo-500/20 border-indigo-400/35', label: 'Trilha' };
    case 'aposta':
      return { icon: Dices, color: 'text-fuchsia-200 bg-fuchsia-500/20 border-fuchsia-400/35', label: 'Aposta' };
    case 'perola':
      return { icon: Laugh, color: 'text-pink-200 bg-pink-500/20 border-pink-400/35', label: 'Pérola' };
    case 'pergunta':
      return { icon: MessageCircleQuestion, color: 'text-violet-200 bg-violet-500/20 border-violet-400/35', label: 'Pergunta' };
    case 'foto_desafio':
      return { icon: Camera, color: 'text-emerald-200 bg-emerald-500/20 border-emerald-400/35', label: 'Foto do Dia' };
    default:
      return { icon: Home, color: 'text-sky-200 bg-sky-500/18 border-sky-400/35', label: 'Vizinhos' };
  }
}

export const SamellaActivityFeed: React.FC = () => {
  const { seasonalState, markActivityFeedSeen, storeItems, achievements, missionsState } = useApp();
  const [filter, setFilter] = useState<FeedFilter>('todos');

  const log = seasonalState.coupleHub?.activityLog || [];
  const lastSeenAt = seasonalState.coupleHub?.lastSeenActivityAt || '';

  const unreadCount = useMemo(
    () => log.filter((item) => !lastSeenAt || item.createdAt > lastSeenAt).length,
    [log, lastSeenAt]
  );

  // Also summarize purchased vouchers right from live state so Gabriel never misses older purchases
  const boughtVouchers = useMemo(
    () => storeItems.filter((item) => item.purchased && (item.category === 'vales' || item.voucherCode)),
    [storeItems]
  );

  const filtered = useMemo(() => {
    if (filter === 'todos') return log;
    if (filter === 'roles') {
      return log.filter((item) =>
        ['plano', 'passaporte', 'vizinhos', 'trilha', 'aposta', 'perola', 'pergunta', 'foto_desafio'].includes(item.category)
      );
    }
    return log.filter((item) => item.category === filter);
  }, [log, filter]);

  const unlockedAchCount = achievements.filter((a) => a.unlocked).length;

  return (
    <div className="space-y-4">
      {/* Compact Live Snapshot */}
      <div className="grid grid-cols-3 gap-2.5">
        <div className="rounded-2xl p-3 bg-purple-950/60 border border-pink-400/25 text-center">
          <span className="text-lg font-bold text-pink-200 tabular-nums block">
            {boughtVouchers.length}
          </span>
          <span className="text-[10px] text-purple-200/75">Vales comprados</span>
        </div>
        <div className="rounded-2xl p-3 bg-purple-950/60 border border-amber-400/25 text-center">
          <span className="text-lg font-bold text-[#fde68a] tabular-nums block">
            {unlockedAchCount}
          </span>
          <span className="text-[10px] text-purple-200/75">Conquistas</span>
        </div>
        <div className="rounded-2xl p-3 bg-purple-950/60 border border-purple-400/25 text-center">
          <span className="text-lg font-bold text-white tabular-nums block">
            {missionsState.claimedIds.length}
          </span>
          <span className="text-[10px] text-purple-200/75">Missões feitas</span>
        </div>
      </div>

      {/* Header + Mark Seen */}
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <Sparkles className="w-4 h-4 text-[#e8c589] shrink-0" />
          <span className="text-xs font-bold text-white truncate">
            Novidades da Samella {unreadCount > 0 ? `(${unreadCount} novas)` : ''}
          </span>
        </div>
        {unreadCount > 0 && (
          <button
            type="button"
            onClick={markActivityFeedSeen}
            className="min-h-[36px] px-3 rounded-xl bg-emerald-500/20 border border-emerald-400/35 text-emerald-100 text-[11px] font-semibold inline-flex items-center gap-1 cursor-pointer shrink-0"
          >
            <CheckCheck className="w-3.5 h-3.5" />
            <span>Marcar visto</span>
          </button>
        )}
      </div>

      {/* Filter Chips */}
      <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1">
        {(
          [
            { id: 'todos', label: 'Tudo' },
            { id: 'loja', label: 'Loja' },
            { id: 'nivel', label: 'Níveis' },
            { id: 'conquista', label: 'Conquistas' },
            { id: 'missao', label: 'Missões' },
            { id: 'roles', label: 'Rolês' },
          ] as const
        ).map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setFilter(tab.id)}
            className={`min-h-[36px] px-3 rounded-xl text-[11px] font-semibold whitespace-nowrap border cursor-pointer transition ${
              filter === tab.id
                ? 'bg-pink-600/35 border-pink-400/60 text-white'
                : 'bg-purple-950/50 border-white/10 text-purple-200/75 hover:text-white'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Timeline List */}
      {filtered.length === 0 ? (
        <div className="rounded-2xl p-5 bg-black/30 border border-white/10 text-center space-y-1.5">
          <p className="text-xs font-semibold text-white">Nenhuma novidade nessa categoria ainda</p>
          <p className="text-[11px] text-purple-200/70">
            Assim que a Samella comprar na loja, subir de nível ou concluir missões, aparece aqui e avisa na sua tela.
          </p>
        </div>
      ) : (
        <div className="space-y-2 max-h-72 overflow-y-auto pr-1">
          {filtered.map((item) => {
            const meta = getCategoryMeta(item.category);
            const Icon = meta.icon;
            const isUnread = !lastSeenAt || item.createdAt > lastSeenAt;

            return (
              <div
                key={item.id}
                className={`rounded-2xl p-3 border flex items-start gap-3 transition ${
                  isUnread
                    ? 'bg-pink-950/30 border-pink-400/45 shadow-[0_0_16px_-6px_rgba(244,114,182,0.45)]'
                    : 'bg-black/30 border-white/10'
                }`}
              >
                <div className={`w-9 h-9 rounded-xl border flex items-center justify-center shrink-0 ${meta.color}`}>
                  <Icon className="w-4 h-4" />
                </div>

                <div className="min-w-0 flex-1 space-y-0.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold text-white truncate">
                      {item.title}
                    </span>
                    <span className="text-[10px] text-purple-300/70 inline-flex items-center gap-1 shrink-0 tabular-nums">
                      <Clock className="w-2.5 h-2.5" />
                      {formatRelativeTime(item.createdAt)}
                    </span>
                  </div>
                  <p className="text-[11px] text-purple-100/80 leading-snug">{item.detail}</p>
                  <div className="flex items-center gap-2 pt-0.5">
                    <span className="text-[10px] text-purple-300/75">{meta.label}</span>
                    {typeof item.diamonds === 'number' && item.diamonds !== 0 && (
                      <span
                        className={`text-[10px] font-mono font-bold inline-flex items-center gap-0.5 tabular-nums ${
                          item.diamonds > 0 ? 'text-emerald-300' : 'text-pink-300'
                        }`}
                      >
                        {item.diamonds > 0 ? `+${item.diamonds}` : item.diamonds}
                        <DiamondGemIcon className="w-2.5 h-2.5" />
                      </span>
                    )}
                    {isUnread && (
                      <span className="text-[9px] uppercase tracking-wider font-bold text-pink-200 ml-auto">
                        Novo
                      </span>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Existing Vouchers Purchased Summary */}
      {boughtVouchers.length > 0 && (
        <div className="rounded-2xl p-3.5 bg-purple-950/45 border border-pink-400/25 space-y-2">
          <span className="text-[11px] font-bold text-pink-200 flex items-center gap-1.5">
            <ShoppingBag className="w-3.5 h-3.5" />
            Vales que ela já comprou ({boughtVouchers.length})
          </span>
          <div className="space-y-1.5">
            {boughtVouchers.map((v) => (
              <div
                key={v.id}
                className="flex items-center justify-between gap-2 text-[11px] text-purple-100/90"
              >
                <span className="truncate">{v.title}</span>
                <span
                  className={`shrink-0 font-semibold ${
                    v.redeemed ? 'text-emerald-300' : 'text-[#fde68a]'
                  }`}
                >
                  {v.redeemed ? 'Resgatado' : 'Guardado'}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
