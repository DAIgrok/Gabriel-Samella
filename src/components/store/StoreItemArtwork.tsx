import React from 'react';
import { StoreItem } from '../../types';

interface StoreItemArtworkProps {
  item: StoreItem;
  colorHex: string;
  compact?: boolean;
}

function clampHex(hex?: string, fallback = '#ec4899'): string {
  if (!hex || !/^#[0-9a-fA-F]{6}$/.test(hex)) return fallback;
  return hex;
}

function getEditionCode(item: StoreItem): string {
  const code = item.voucherCode || '';
  const parts = code.split('-').filter(Boolean);
  return parts.length >= 2 ? parts.slice(1).join(' · ') : 'EDIÇÃO ESPECIAL';
}

export const StoreItemArtwork: React.FC<StoreItemArtworkProps> = ({
  item,
  colorHex,
  compact = false,
}) => {
  const accent = clampHex(colorHex, item.defaultColor || '#ec4899');
  const id = (item.id || '').toLowerCase();
  const gradId = `nm-art-${item.id}`;
  const foilId = `nm-foil-${item.id}`;

  const renderRomanticScene = () => {
    // Abraço de urso
    if (id.includes('hug')) {
      return (
        <g>
          <circle cx="88" cy="54" r="34" fill={`url(#${gradId})`} opacity="0.55" />
          {/* Interlocking warm embrace arcs */}
          <path
            d="M52 58c0-18 14-30 30-30 9 0 17 4 22 10"
            stroke={`url(#${foilId})`}
            strokeWidth="4.5"
            strokeLinecap="round"
            fill="none"
          />
          <path
            d="M124 50c0 18-14 30-30 30-9 0-17-4-22-10"
            stroke="#f9a8d4"
            strokeWidth="4.5"
            strokeLinecap="round"
            fill="none"
            opacity="0.9"
          />
          <path
            d="M88 73s-19-12-19-24a10.5 10.5 0 0 1 19-6.2A10.5 10.5 0 0 1 107 49c0 12-19 24-19 24Z"
            fill={`url(#${foilId})`}
          />
          <circle cx="82" cy="46" r="2.2" fill="#fff7fb" opacity="0.85" />
          <text x="88" y="92" textAnchor="middle" fill="#e8c589" fontSize="8" fontWeight="700" letterSpacing="2.4">
            5 MINUTOS SEM PRESSA
          </text>
        </g>
      );
    }

    // Chuva de beijos
    if (id.includes('kisses-10')) {
      return (
        <g>
          <circle cx="88" cy="52" r="36" fill={`url(#${gradId})`} opacity="0.5" />
          {/* Stylized romantic lips + floating mini hearts */}
          <path
            d="M58 56c10-12 21-15 30-7 9-8 20-5 30 7-11 11-21 17-30 17s-19-6-30-17Z"
            fill={accent}
            stroke="#fde68a"
            strokeOpacity="0.65"
            strokeWidth="1.8"
          />
          <path
            d="M64 56c8 3 16 4 24 1 8 3 16 2 24-1"
            stroke="#3b0724"
            strokeWidth="2"
            strokeLinecap="round"
            fill="none"
            opacity="0.65"
          />
          <path d="M54 34c-4-4-10-1-8 4 1.5 3.5 8 7 8 7s6.5-3.5 8-7c2-5-4-8-8-4Z" fill="#fbcfe8" />
          <path d="M122 30c-3.5-3.5-8.5-.8-6.8 3.4 1.2 3 6.8 5.8 6.8 5.8s5.6-2.8 6.8-5.8c1.7-4.2-3.3-6.9-6.8-3.4Z" fill="#fde68a" />
          <path d="M88 26c-2.5-2.5-6-.6-4.8 2.4.8 2 4.8 4 4.8 4s4-2 4.8-4c1.2-3-2.3-4.9-4.8-2.4Z" fill="#f472b6" />
          <text x="88" y="92" textAnchor="middle" fill="#e8c589" fontSize="8" fontWeight="700" letterSpacing="2.4">
            DEZ BEIJOS ESPECIAIS
          </text>
        </g>
      );
    }

    // Beijo na testa & cheirinho
    if (id.includes('forehead')) {
      return (
        <g>
          <path d="M88 18a30 30 0 1 0 28 40 24 24 0 1 1-28-40Z" fill={`url(#${foilId})`} opacity="0.92" />
          <circle cx="114" cy="30" r="2.2" fill="#fff7d6" />
          <circle cx="128" cy="46" r="1.6" fill="#fbcfe8" />
          <circle cx="52" cy="38" r="1.8" fill="#e9d5ff" />
          <path
            d="M88 68s-12-7.5-12-15a6.5 6.5 0 0 1 12-3.8 6.5 6.5 0 0 1 12 3.8c0 7.5-12 15-12 15Z"
            fill="#f472b6"
            opacity="0.95"
          />
          <text x="88" y="92" textAnchor="middle" fill="#e8c589" fontSize="8" fontWeight="700" letterSpacing="2.4">
            ABRAÇO & CHEIRINHO
          </text>
        </g>
      );
    }

    // Cafuné até dormir
    if (id.includes('cafune')) {
      return (
        <g>
          <circle cx="88" cy="48" r="32" fill={`url(#${gradId})`} opacity="0.48" />
          <path d="M96 24a24 24 0 1 0 22 33 19 19 0 1 1-22-33Z" fill="#e8c589" opacity="0.94" />
          <path d="M46 66c14-9 28-9 42 0s28 9 42 0" stroke="#c084fc" strokeWidth="2.5" strokeLinecap="round" fill="none" opacity="0.7" />
          <path d="M54 74c12-6 22-6 34 0s22 6 34 0" stroke="#f472b6" strokeWidth="1.8" strokeLinecap="round" fill="none" opacity="0.55" />
          <circle cx="58" cy="32" r="2" fill="#fff7d6" />
          <circle cx="122" cy="28" r="2.4" fill="#fde68a" />
          <circle cx="132" cy="44" r="1.5" fill="#e9d5ff" />
          <text x="88" y="92" textAnchor="middle" fill="#e8c589" fontSize="8" fontWeight="700" letterSpacing="2.4">
            PAZ ATÉ PEGAR NO SONO
          </text>
        </g>
      );
    }

    // Massagem & cafuné ilimitado
    if (id.includes('love-voucher')) {
      return (
        <g>
          <circle cx="88" cy="50" r="34" fill={`url(#${gradId})`} opacity="0.5" />
          {/* Lotus serenity motif */}
          <path d="M88 26c11 10 14 23 0 38-14-15-11-28 0-38Z" fill={`url(#${foilId})`} />
          <path d="M88 64c-16-4-24-16-22-28 10 4 18 14 22 28Z" fill={accent} opacity="0.82" />
          <path d="M88 64c16-4 24-16 22-28-10 4-18 14-22 28Z" fill={accent} opacity="0.82" />
          <path d="M54 68c11-4 22-2 34 3 12-5 23-7 34-3" stroke="#e8c589" strokeWidth="2" strokeLinecap="round" fill="none" opacity="0.7" />
          <text x="88" y="92" textAnchor="middle" fill="#e8c589" fontSize="8" fontWeight="700" letterSpacing="2.4">
            RELAXAMENTO VIP
          </text>
        </g>
      );
    }

    // Banho de elogios
    if (id.includes('praise')) {
      return (
        <g>
          <circle cx="88" cy="48" r="32" fill={`url(#${gradId})`} opacity="0.45" />
          <polygon
            points="88,20 96,38 116,40 101,53 106,72 88,62 70,72 75,53 60,40 80,38"
            fill={`url(#${foilId})`}
            stroke="#fff7d6"
            strokeOpacity="0.65"
            strokeWidth="1.2"
          />
          <circle cx="52" cy="30" r="2.2" fill="#fde68a" />
          <circle cx="126" cy="30" r="2" fill="#f9a8d4" />
          <circle cx="128" cy="64" r="1.8" fill="#fde68a" />
          <text x="88" y="92" textAnchor="middle" fill="#e8c589" fontSize="8" fontWeight="700" letterSpacing="2.4">
            15 MOTIVOS REAIS
          </text>
        </g>
      );
    }

    // Dança lenta
    if (id.includes('slow-dance')) {
      return (
        <g>
          <circle cx="88" cy="48" r="30" fill="#0b041a" stroke="#e8c589" strokeWidth="1.6" strokeOpacity="0.7" />
          <circle cx="88" cy="48" r="22" fill="none" stroke="#c084fc" strokeWidth="1" strokeDasharray="3 4" opacity="0.7" />
          <circle cx="88" cy="48" r="14" fill="none" stroke={accent} strokeWidth="1.4" opacity="0.85" />
          <circle cx="88" cy="48" r="6" fill={`url(#${foilId})`} />
          <path d="M116 26v24a6 6 0 1 1-4-5.6V32l14-4v18a6 6 0 1 1-4-5.6V24l-6 2Z" fill="#fbcfe8" opacity="0.95" />
          <text x="88" y="92" textAnchor="middle" fill="#e8c589" fontSize="8" fontWeight="700" letterSpacing="2.4">
            AO SOM DE TE VIVO
          </text>
        </g>
      );
    }

    // Noite de cinema
    if (id.includes('cinema')) {
      return (
        <g>
          <rect x="44" y="28" width="88" height="44" rx="10" fill="#1e0a3c" stroke={`url(#${foilId})`} strokeWidth="2.2" />
          <rect x="52" y="34" width="72" height="32" rx="6" fill={`url(#${gradId})`} opacity="0.7" />
          <circle cx="88" cy="50" r="11" fill="#e11d74" stroke="#fff7d6" strokeWidth="1.5" />
          <polygon points="85,45 94,50 85,55" fill="#fff7fb" />
          <line x1="44" y1="38" x2="50" y2="38" stroke="#e8c589" strokeWidth="2" opacity="0.7" />
          <line x1="44" y1="62" x2="50" y2="62" stroke="#e8c589" strokeWidth="2" opacity="0.7" />
          <line x1="126" y1="38" x2="132" y2="38" stroke="#e8c589" strokeWidth="2" opacity="0.7" />
          <line x1="126" y1="62" x2="132" y2="62" stroke="#e8c589" strokeWidth="2" opacity="0.7" />
          <text x="88" y="92" textAnchor="middle" fill="#e8c589" fontSize="8" fontWeight="700" letterSpacing="2.4">
            FILME & PIPOCA VIP
          </text>
        </g>
      );
    }

    // Passeio pôr do sol
    if (id.includes('sunset')) {
      return (
        <g>
          <circle cx="88" cy="50" r="24" fill={`url(#${foilId})`} opacity="0.92" />
          <path d="M40 62c16-8 32-8 48 0s32 8 48 0v14H40Z" fill="#2e1065" opacity="0.95" />
          <line x1="42" y1="60" x2="134" y2="60" stroke="#fde68a" strokeOpacity="0.65" strokeWidth="1.4" />
          <line x1="68" y1="66" x2="108" y2="66" stroke="#f9a8d4" strokeOpacity="0.55" strokeWidth="1.6" strokeLinecap="round" />
          <line x1="76" y1="71" x2="100" y2="71" stroke="#fde68a" strokeOpacity="0.45" strokeWidth="1.4" strokeLinecap="round" />
          <text x="88" y="92" textAnchor="middle" fill="#e8c589" fontSize="8" fontWeight="700" letterSpacing="2.4">
            DE MÃOS DADAS
          </text>
        </g>
      );
    }

    // Ensaio de fotos
    if (id.includes('photos')) {
      return (
        <g>
          <rect x="48" y="28" width="80" height="44" rx="11" fill="#1d0b3a" stroke={`url(#${foilId})`} strokeWidth="2.2" />
          <rect x="74" y="22" width="28" height="8" rx="4" fill="#e8c589" opacity="0.85" />
          <circle cx="88" cy="50" r="14" fill="#0b041a" stroke="#f472b6" strokeWidth="2.4" />
          <circle cx="88" cy="50" r="7" fill={accent} opacity="0.85" />
          <circle cx="85.5" cy="47.5" r="2.2" fill="#fff7fb" opacity="0.9" />
          <circle cx="116" cy="36" r="2.5" fill="#fde68a" />
          <text x="88" y="92" textAnchor="middle" fill="#e8c589" fontSize="8" fontWeight="700" letterSpacing="2.4">
            MEMÓRIAS EM FOTOS
          </text>
        </g>
      );
    }

    // Noite de jogos
    if (id.includes('game')) {
      return (
        <g>
          <rect x="46" y="34" width="84" height="36" rx="18" fill="#1d0e42" stroke={`url(#${foilId})`} strokeWidth="2.2" />
          <rect x="64" y="45" width="4" height="14" rx="2" fill="#e8c589" />
          <rect x="59" y="50" width="14" height="4" rx="2" fill="#e8c589" />
          <circle cx="106" cy="48" r="3" fill="#f472b6" />
          <circle cx="114" cy="54" r="3" fill="#38bdf8" />
          <circle cx="99" cy="55" r="2.6" fill="#fde68a" />
          <path d="M88 42s-6-3.8-6-7.6a3.4 3.4 0 0 1 6-2 3.4 3.4 0 0 1 6 2c0 3.8-6 7.6-6 7.6Z" fill="#f472b6" />
          <text x="88" y="92" textAnchor="middle" fill="#e8c589" fontSize="8" fontWeight="700" letterSpacing="2.4">
            APOSTA DE BEIJOS
          </text>
        </g>
      );
    }

    // Jantar romântico
    if (id.includes('dinner')) {
      return (
        <g>
          <circle cx="88" cy="36" r="22" fill="#fbbf24" opacity="0.22" />
          {/* Two glowing candles */}
          <rect x="78" y="44" width="8" height="28" rx="3" fill="#fef3c7" opacity="0.92" />
          <path d="M82 28c4 6 5 10 0 14-5-4-4-8 0-14Z" fill="#fbbf24" />
          <rect x="92" y="50" width="8" height="22" rx="3" fill="#fde68a" opacity="0.88" />
          <path d="M96 36c3.5 5 4.2 8.5 0 12-4.2-3.5-3.5-7 0-12Z" fill="#fb923c" />
          <ellipse cx="88" cy="73" rx="32" ry="5" fill="none" stroke="#e8c589" strokeWidth="1.8" />
          <text x="88" y="92" textAnchor="middle" fill="#e8c589" fontSize="8" fontWeight="700" letterSpacing="2.4">
            À LUZ DE VELAS
          </text>
        </g>
      );
    }

    // Sorvete / Açaí
    if (id.includes('icecream')) {
      return (
        <g>
          <polygon points="72,48 104,48 88,78" fill="#d9a45f" stroke="#fde68a" strokeOpacity="0.6" strokeWidth="1.4" />
          <circle cx="88" cy="40" r="14" fill="#a855f7" />
          <circle cx="77" cy="45" r="10" fill="#f472b6" />
          <circle cx="99" cy="45" r="10" fill="#38bdf8" />
          <circle cx="92" cy="24" r="4.5" fill="#fb7185" />
          <text x="88" y="92" textAnchor="middle" fill="#e8c589" fontSize="8" fontWeight="700" letterSpacing="2.4">
            DOCE GELADINHO
          </text>
        </g>
      );
    }

    // Pizza & sobremesa
    if (id.includes('pizza')) {
      return (
        <g>
          <path d="M88 22 120 70c-20 8-44 8-64 0Z" fill="#fbbf24" stroke="#92400e" strokeWidth="2.2" />
          <path d="M56 70c20 8 44 8 64 0" stroke="#b45309" strokeWidth="6" strokeLinecap="round" fill="none" />
          <circle cx="88" cy="48" r="5" fill="#e11d48" />
          <circle cx="77" cy="60" r="4.5" fill="#e11d48" />
          <circle cx="99" cy="61" r="4.5" fill="#e11d48" />
          <circle cx="92" cy="37" r="3.2" fill="#e11d48" />
          <text x="88" y="92" textAnchor="middle" fill="#e8c589" fontSize="8" fontWeight="700" letterSpacing="2.4">
            PIZZA & SOBREMESA
          </text>
        </g>
      );
    }

    // Café da manhã na cama
    if (id.includes('breakfast')) {
      return (
        <g>
          <path d="M58 46h52v12c0 12-10 20-26 20s-26-8-26-20V46Z" fill="#fff7ec" stroke="#e8c589" strokeWidth="2" />
          <path d="M110 50h8a7 7 0 0 1 0 14h-8" stroke="#e8c589" strokeWidth="3" fill="none" />
          <ellipse cx="84" cy="79" rx="34" ry="4.5" fill="#e8c589" opacity="0.55" />
          <path d="M74 38c0-5 5-5 5-10" stroke="#fde68a" strokeWidth="2" strokeLinecap="round" fill="none" opacity="0.8" />
          <path d="M86 36c0-5 5-5 5-10" stroke="#f9a8d4" strokeWidth="2" strokeLinecap="round" fill="none" opacity="0.8" />
          <path d="M98 38c0-5 5-5 5-10" stroke="#fde68a" strokeWidth="2" strokeLinecap="round" fill="none" opacity="0.8" />
          <text x="88" y="92" textAnchor="middle" fill="#e8c589" fontSize="8" fontWeight="700" letterSpacing="2.4">
            SERVIDO NA CAMA
          </text>
        </g>
      );
    }

    // Carta escrita à mão
    if (id.includes('handwritten')) {
      return (
        <g>
          <rect x="46" y="28" width="84" height="46" rx="8" fill="#fef3e2" stroke="#e8c589" strokeWidth="2" />
          <path d="M48 31 88 56l40-25" stroke="#c084fc" strokeWidth="2" fill="none" strokeOpacity="0.65" />
          <circle cx="88" cy="54" r="10" fill="#e11d74" stroke="#fde68a" strokeWidth="1.5" />
          <path d="M88 59s-5-3.2-5-6.2a2.7 2.7 0 0 1 5-1.6 2.7 2.7 0 0 1 5 1.6c0 3-5 6.2-5 6.2Z" fill="#fff7fb" />
          <text x="88" y="92" textAnchor="middle" fill="#e8c589" fontSize="8" fontWeight="700" letterSpacing="2.4">
            PAPEL & CANETA REAL
          </text>
        </g>
      );
    }

    // Domingo de preguiça
    if (id.includes('lazy-sunday')) {
      return (
        <g>
          <circle cx="88" cy="48" r="32" fill={`url(#${gradId})`} opacity="0.5" />
          <path
            d="M52 54h72a10 10 0 0 1 10 10v10H42V64a10 10 0 0 1 10-10Z"
            fill="#6d28d9"
            stroke="#e8c589"
            strokeOpacity="0.65"
            strokeWidth="1.8"
          />
          <rect x="54" y="42" width="30" height="16" rx="7" fill="#fbcfe8" opacity="0.92" />
          <rect x="92" y="42" width="30" height="16" rx="7" fill="#e9d5ff" opacity="0.92" />
          <circle cx="118" cy="27" r="6" fill="#fde68a" opacity="0.9" />
          <text x="88" y="92" textAnchor="middle" fill="#e8c589" fontSize="8" fontWeight="700" letterSpacing="2.4">
            DIA DE RAINHA
          </text>
        </g>
      );
    }

    // Desejo real supremo
    if (id.includes('wish-master')) {
      return (
        <g>
          <circle cx="88" cy="48" r="34" fill="#fbbf24" opacity="0.22" />
          <path
            d="M50 64 56 30l20 18 12-24 12 24 20-18 6 34Z"
            fill={`url(#${foilId})`}
            stroke="#fff7d6"
            strokeWidth="1.5"
            strokeLinejoin="round"
          />
          <rect x="50" y="64" width="76" height="8" rx="4" fill="#e8c589" />
          <circle cx="88" cy="52" r="4.5" fill="#e11d74" />
          <circle cx="56" cy="28" r="3" fill="#fff7d6" />
          <circle cx="88" cy="22" r="3.4" fill="#fff7d6" />
          <circle cx="120" cy="28" r="3" fill="#fff7d6" />
          <text x="88" y="92" textAnchor="middle" fill="#fde68a" fontSize="8" fontWeight="700" letterSpacing="2.4">
            VALE RARO SUPREMO
          </text>
        </g>
      );
    }

    // Default elegant romantic crest
    return (
      <g>
        <circle cx="88" cy="48" r="28" fill={`url(#${gradId})`} opacity="0.55" />
        <path
          d="M88 68s-18-11-18-23a10 10 0 0 1 18-6 10 10 0 0 1 18 6c0 12-18 23-18 23Z"
          fill={`url(#${foilId})`}
        />
        <text x="88" y="92" textAnchor="middle" fill="#e8c589" fontSize="8" fontWeight="700" letterSpacing="2.2">
          {getEditionCode(item)}
        </text>
      </g>
    );
  };

  return (
    <div
      className={`nm-voucher-foil-frame relative w-full overflow-hidden rounded-2xl ${
        compact ? 'aspect-[16/10]' : 'aspect-[16/9]'
      }`}
    >
      {/* Subtle architectural corner marks */}
      <span className="pointer-events-none absolute top-2 left-2 w-3 h-3 border-t border-l border-[#e8c589]/55" />
      <span className="pointer-events-none absolute top-2 right-2 w-3 h-3 border-t border-r border-[#e8c589]/55" />
      <span className="pointer-events-none absolute bottom-2 left-2 w-3 h-3 border-b border-l border-[#e8c589]/55" />
      <span className="pointer-events-none absolute bottom-2 right-2 w-3 h-3 border-b border-r border-[#e8c589]/55" />

      {/* Top micro edition label */}
      <div className="pointer-events-none absolute top-2.5 inset-x-0 flex justify-center">
        <span className="text-[9px] font-semibold tracking-[0.26em] uppercase text-[#e8c589]/80">
          G &amp; S · VALE REAL
        </span>
      </div>

      {/* Ambient colored light bloom */}
      <div
        className="pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-32 h-24 rounded-full blur-2xl opacity-30"
        style={{ backgroundColor: accent }}
      />

      <svg viewBox="0 0 176 106" className="relative z-10 w-full h-full" aria-hidden="true">
        <defs>
          <radialGradient id={gradId} cx="50%" cy="46%" r="58%">
            <stop offset="0%" stopColor={accent} stopOpacity="0.65" />
            <stop offset="100%" stopColor="#080214" stopOpacity="0" />
          </radialGradient>
          <linearGradient id={foilId} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#fff2d6" />
            <stop offset="48%" stopColor={accent} />
            <stop offset="100%" stopColor="#e8c589" />
          </linearGradient>
        </defs>
        {renderRomanticScene()}
      </svg>
    </div>
  );
};
