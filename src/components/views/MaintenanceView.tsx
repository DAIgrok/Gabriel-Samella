import React from 'react';
import { ArrowLeft, Cat, Home, ShieldCheck, Trees, Wrench } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { PET_SPECIES_CATALOG } from '../../data/initialData';
import { AquariumCoralIcon, DreamHouseCrestIcon } from '../icons/CustomIcons';

export type MaintenanceModuleId = 'casa' | 'arvore' | 'gatinho';

interface MaintenanceViewProps {
  moduleId: MaintenanceModuleId;
}

const ROOM_LABELS: Record<string, string> = {
  sala: 'Sala de Estar',
  quarto: 'Quarto do Casal',
  cozinha: 'Cozinha',
  banheiro: 'Banheiro',
  varanda: 'Varanda',
};

export const MaintenanceView: React.FC<MaintenanceViewProps> = ({ moduleId }) => {
  const { setExtendedView, dreamHouse, treeState, loveTree, kitten } = useApp();

  const activeTree = treeState || loveTree;
  const currentSpecies =
    PET_SPECIES_CATALOG.find((s) => s.type === (kitten.petType || 'cat')) || PET_SPECIES_CATALOG[0];
  const petDisplayName = kitten.name?.trim() || currentSpecies.name;

  const moduleMeta =
    moduleId === 'casa'
      ? {
          title: 'Nosso Lar 3D',
          subtitle: 'Estamos preparando melhorias visuais e nos móveis para o nosso cantinho.',
          icon: DreamHouseCrestIcon,
          accentBorder: 'border-pink-400/35',
          badgeColor: 'text-pink-200 bg-pink-500/15 border-pink-400/35',
          stats: [
            { label: 'Cômodo salvo', value: ROOM_LABELS[dreamHouse.activeRoom] || dreamHouse.activeRoom },
            { label: 'Conforto', value: `Nível ${dreamHouse.comfortLevel}` },
            { label: 'Cômodos liberados', value: `${dreamHouse.unlockedRooms.length}` },
          ],
        }
      : moduleId === 'arvore'
      ? {
          title: 'Árvore do Amor',
          subtitle: 'Nossa árvore está passando por ajustes e cuidados especiais para voltar ainda mais bonita.',
          icon: Trees,
          accentBorder: 'border-teal-400/35',
          badgeColor: 'text-teal-200 bg-teal-500/15 border-teal-400/35',
          stats: [
            { label: 'Estágio atual', value: `Nível ${activeTree?.level ?? 1}` },
            { label: 'Fitas de promessa', value: `${activeTree?.ribbons?.length ?? 0}` },
            { label: 'Frutos colhidos', value: `${activeTree?.harvestedCount ?? 0}` },
          ],
        }
      : {
          title: `Mascote (${petDisplayName})`,
          subtitle: 'O espaço do nosso mascote está em manutenção para receber animações e visual ainda melhores.',
          icon: Cat,
          accentBorder: 'border-purple-400/35',
          badgeColor: 'text-purple-200 bg-purple-500/15 border-purple-400/35',
          stats: [
            { label: 'Companheiro', value: petDisplayName },
            { label: 'Nível salvo', value: `Nível ${kitten.level || 1}` },
            { label: 'Humor atual', value: kitten.mood || 'feliz' },
          ],
        };

  const Icon = moduleMeta.icon;

  return (
    <div className="max-w-2xl mx-auto pb-28 sm:pb-24 pt-2">
      <div
        className={`glass-card-glow rounded-3xl p-6 sm:p-8 border ${moduleMeta.accentBorder} bg-gradient-to-br from-[#190832]/95 via-[#110424]/95 to-[#080214]/98 shadow-2xl space-y-6`}
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3.5">
            <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-purple-700/60 to-pink-600/50 border border-white/15 flex items-center justify-center text-pink-200 shadow-[0_0_24px_rgba(236,72,153,0.28)] shrink-0">
              <Icon className="w-7 h-7" />
            </div>
            <div>
              <span
                className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold border ${moduleMeta.badgeColor} mb-1`}
              >
                <Wrench className="w-3 h-3" />
                <span>Em manutenção</span>
              </span>
              <h1 className="text-xl sm:text-2xl font-bold text-white leading-tight">
                {moduleMeta.title}
              </h1>
            </div>
          </div>
        </div>

        <p className="text-sm text-purple-100/85 leading-relaxed">
          {moduleMeta.subtitle}
        </p>

        {/* Preserved state summary */}
        <div className="rounded-2xl bg-black/35 border border-emerald-400/25 p-4 space-y-3">
          <div className="flex items-center gap-2 text-xs font-semibold text-emerald-200">
            <ShieldCheck className="w-4 h-4 text-emerald-300 shrink-0" />
            <span>Todo o seu progresso, itens e memórias continuam salvos com segurança</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            {moduleMeta.stats.map((stat) => (
              <div
                key={stat.label}
                className="rounded-xl bg-white/5 border border-white/10 px-3 py-2.5"
              >
                <span className="text-[11px] text-purple-200/70 block">{stat.label}</span>
                <span className="text-sm font-bold text-white capitalize truncate block mt-0.5">
                  {stat.value}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Navigation Actions */}
        <div className="flex flex-col sm:flex-row gap-3 pt-1">
          <button
            type="button"
            onClick={() => setExtendedView('inicio')}
            className="flex-1 min-h-[46px] px-5 rounded-2xl bg-gradient-to-r from-purple-700 to-pink-600 hover:brightness-110 text-white text-xs sm:text-sm font-bold flex items-center justify-center gap-2 shadow-lg cursor-pointer transition-all"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Voltar para a Tela Inicial</span>
          </button>

          <button
            type="button"
            onClick={() => setExtendedView('aquario')}
            className="min-h-[46px] px-5 rounded-2xl bg-cyan-950/60 hover:bg-cyan-900/60 border border-cyan-400/35 text-cyan-100 text-xs sm:text-sm font-semibold flex items-center justify-center gap-2 cursor-pointer transition-all"
          >
            <AquariumCoralIcon className="w-4 h-4 text-cyan-300" />
            <span>Visitar Aquário 3D</span>
          </button>
        </div>

        <div className="pt-1 text-center">
          <button
            type="button"
            onClick={() => setExtendedView('conversas')}
            className="inline-flex items-center gap-1.5 text-xs text-pink-300/85 hover:text-pink-200 cursor-pointer"
          >
            <Home className="w-3.5 h-3.5" />
            <span>Ou ir conversar no Chat do Casal ♡</span>
          </button>
        </div>
      </div>
    </div>
  );
};
