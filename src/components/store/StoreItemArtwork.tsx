import React from 'react';
import { StoreItem } from '../../types';

interface StoreItemArtworkProps {
  item: StoreItem;
  colorHex: string;
  compact?: boolean;
}

function clampHex(hex?: string, fallback = '#f472b6'): string {
  if (!hex || !/^#[0-9a-fA-F]{6}$/.test(hex)) return fallback;
  return hex;
}

export const StoreItemArtwork: React.FC<StoreItemArtworkProps> = ({
  item,
  colorHex,
  compact = false,
}) => {
  const c = clampHex(colorHex, item.defaultColor || '#f472b6');
  const t = (item.targetId || item.id || '').toLowerCase();
  const hCat = item.houseCategory;

  const renderIllustration = () => {
    // --- PETS ---
    if (item.category === 'pets') {
      const p = item.petTypeTarget || 'cat';
      if (p === 'shark' || p === 'dolphin' || p === 'whale') {
        return (
          <g>
            <ellipse cx="80" cy="84" rx="46" ry="8" fill="#0284c7" opacity="0.35" />
            <path
              d="M36 58c10-20 34-26 56-16 14 6 24 14 34 14-6 10-14 14-26 14-14 14-46 12-64-12Z"
              fill={c}
              stroke="#ffffff"
              strokeOpacity="0.4"
              strokeWidth="2"
            />
            <path d="M72 34l8-14 12 16Z" fill={c} />
            <circle cx="54" cy="54" r="4" fill="#0f172a" />
            <circle cx="52.8" cy="52.5" r="1.4" fill="#ffffff" />
            <path d="M44 63c6 4 14 4 20 0" stroke="#fff5fa" strokeWidth="2" strokeLinecap="round" fill="none" />
          </g>
        );
      }
      if (p === 'snake') {
        return (
          <g>
            <path
              d="M38 78c18 0 18-32 38-32s18 32 38 32"
              stroke={c}
              strokeWidth="14"
              strokeLinecap="round"
              fill="none"
            />
            <circle cx="114" cy="70" r="13" fill={c} stroke="#ffffff" strokeOpacity="0.35" strokeWidth="2" />
            <circle cx="118" cy="67" r="3" fill="#0f172a" />
            <circle cx="117" cy="66" r="1" fill="#ffffff" />
            <path d="M126 73l8-3m0 3-4 2" stroke="#fb7185" strokeWidth="2" strokeLinecap="round" />
          </g>
        );
      }
      if (p === 'bee') {
        return (
          <g>
            <ellipse cx="66" cy="34" rx="14" ry="18" fill="#e0f2fe" opacity="0.8" transform="rotate(-18 66 34)" />
            <ellipse cx="94" cy="34" rx="14" ry="18" fill="#e0f2fe" opacity="0.8" transform="rotate(18 94 34)" />
            <ellipse cx="80" cy="60" rx="28" ry="20" fill={c} />
            <rect x="66" y="42" width="7" height="36" rx="3" fill="#1e1b4b" />
            <rect x="82" y="41" width="7" height="38" rx="3" fill="#1e1b4b" />
            <circle cx="56" cy="56" r="3.5" fill="#0f172a" />
            <circle cx="55" cy="54.8" r="1.2" fill="#ffffff" />
          </g>
        );
      }
      // Mammal/fluffy chibi pet (cat, dog, bunny, fox, panda, bear, penguin, pig, mouse)
      const longEars = p === 'bunny';
      const roundEars = p === 'bear' || p === 'panda' || p === 'mouse' || p === 'pig';
      return (
        <g>
          <ellipse cx="80" cy="88" rx="32" ry="7" fill="#000000" opacity="0.28" />
          <ellipse cx="80" cy="72" rx="26" ry="18" fill={c} />
          <ellipse cx="80" cy="73" rx="15" ry="12" fill="#fff5fa" opacity="0.82" />
          {longEars ? (
            <>
              <ellipse cx="64" cy="24" rx="7" ry="18" fill={c} />
              <ellipse cx="96" cy="24" rx="7" ry="18" fill={c} />
              <ellipse cx="64" cy="25" rx="3.5" ry="12" fill="#f9a8d4" />
              <ellipse cx="96" cy="25" rx="3.5" ry="12" fill="#f9a8d4" />
            </>
          ) : roundEars ? (
            <>
              <circle cx="57" cy="30" r="10" fill={p === 'panda' ? '#1e1b4b' : c} />
              <circle cx="103" cy="30" r="10" fill={p === 'panda' ? '#1e1b4b' : c} />
              <circle cx="57" cy="30" r="5" fill="#f9a8d4" opacity="0.6" />
              <circle cx="103" cy="30" r="5" fill="#f9a8d4" opacity="0.6" />
            </>
          ) : (
            <>
              <path d="M53 40 58 18 73 34Z" fill={c} />
              <path d="M107 40 102 18 87 34Z" fill={c} />
              <path d="M57 37 60 24 69 34Z" fill="#f9a8d4" opacity="0.7" />
              <path d="M103 37 100 24 91 34Z" fill="#f9a8d4" opacity="0.7" />
            </>
          )}
          <circle cx="80" cy="48" r="24" fill={c} stroke="#ffffff" strokeOpacity="0.25" strokeWidth="1.5" />
          {p === 'panda' && (
            <>
              <ellipse cx="70" cy="47" rx="6" ry="7" fill="#1e1b4b" />
              <ellipse cx="90" cy="47" rx="6" ry="7" fill="#1e1b4b" />
            </>
          )}
          <circle cx="70" cy="47" r="3.4" fill="#0f172a" />
          <circle cx="90" cy="47" r="3.4" fill="#0f172a" />
          <circle cx="69" cy="45.8" r="1.3" fill="#ffffff" />
          <circle cx="89" cy="45.8" r="1.3" fill="#ffffff" />
          <ellipse cx="80" cy="54" rx="5.5" ry="4" fill="#f472b6" />
          <path d="M75 59c2.5 2.5 7.5 2.5 10 0" stroke="#1e1b4b" strokeWidth="1.8" strokeLinecap="round" fill="none" />
        </g>
      );
    }

    // --- HOUSE PET BOWL ---
    if (t.includes('pet-bowl')) {
      return (
        <g>
          <rect x="28" y="64" width="104" height="22" rx="10" fill={c} stroke="#ffffff" strokeOpacity="0.35" strokeWidth="1.5" />
          <ellipse cx="56" cy="64" rx="22" ry="9" fill="#311042" stroke="#fbcfe8" strokeWidth="2" />
          <circle cx="49" cy="62" r="4" fill="#d97706" />
          <circle cx="57" cy="60" r="4.2" fill="#b45309" />
          <circle cx="63" cy="63" r="3.8" fill="#f59e0b" />
          <circle cx="53" cy="66" r="3.6" fill="#92400e" />
          <ellipse cx="104" cy="64" rx="22" ry="9" fill="#0e7490" stroke="#bae6fd" strokeWidth="2" />
          <ellipse cx="104" cy="63" rx="16" ry="6" fill="#38bdf8" opacity="0.85" />
          <path d="M98 61c4-2 8-2 12 0" stroke="#ffffff" strokeWidth="1.5" strokeLinecap="round" fill="none" />
        </g>
      );
    }

    // --- HOUSE WALLS / FLOORS ---
    if (item.slotType === 'house-wall' || hCat === 'paredes') {
      return (
        <g>
          <rect x="26" y="18" width="108" height="72" rx="10" fill={c} stroke="#ffffff" strokeOpacity="0.3" strokeWidth="2" />
          <rect x="38" y="18" width="8" height="50" fill="#ffffff" opacity="0.16" />
          <rect x="60" y="18" width="8" height="50" fill="#ffffff" opacity="0.16" />
          <rect x="82" y="18" width="8" height="50" fill="#ffffff" opacity="0.16" />
          <rect x="104" y="18" width="8" height="50" fill="#ffffff" opacity="0.16" />
          <rect x="26" y="68" width="108" height="4" fill="#fde047" opacity="0.7" />
          <rect x="26" y="72" width="108" height="18" rx="4" fill="#1e0b36" opacity="0.45" />
        </g>
      );
    }
    if (item.slotType === 'house-floor' || hCat === 'pisos') {
      return (
        <g>
          <polygon points="34,78 80,28 126,78 80,94" fill={c} stroke="#ffffff" strokeOpacity="0.4" strokeWidth="2" />
          <line x1="57" y1="53" x2="103" y2="86" stroke="#1e0b36" strokeOpacity="0.35" strokeWidth="2" />
          <line x1="80" y1="28" x2="80" y2="94" stroke="#ffffff" strokeOpacity="0.22" strokeWidth="1.5" />
          <line x1="52" y1="68" x2="108" y2="68" stroke="#ffffff" strokeOpacity="0.2" strokeWidth="1.5" />
        </g>
      );
    }

    // --- HOUSE FURNITURE CATEGORIES ---
    if (hCat === 'sofas' && t.includes('lshape')) {
      return (
        <g>
          <path d="M30 38Q30 29 40 29H112Q124 29 124 41V58H104V47H48V78H30Z" fill={c} stroke="#ffffff" strokeOpacity="0.3" strokeWidth="2" />
          <path d="M48 47H104V67H48Z" fill="#ffffff" fillOpacity="0.17" />
          <rect x="22" y="48" width="14" height="32" rx="7" fill={c} />
          <rect x="104" y="56" width="30" height="22" rx="8" fill={c} />
          <rect x="54" y="34" width="32" height="11" rx="5" fill="#fff5fa" />
          <rect x="36" y="79" width="7" height="10" rx="2" fill="#d6b56d" />
          <rect x="118" y="79" width="7" height="10" rx="2" fill="#d6b56d" />
        </g>
      );
    }
    if (hCat === 'sofas' && t.includes('loveseat')) {
      return (
        <g>
          <rect x="38" y="38" width="84" height="36" rx="15" fill={c} stroke="#ffffff" strokeOpacity="0.3" strokeWidth="2" />
          <rect x="30" y="48" width="16" height="29" rx="8" fill={c} />
          <rect x="114" y="48" width="16" height="29" rx="8" fill={c} />
          <path d="M48 51Q64 43 80 51Q96 43 112 51V70H48Z" fill="#ffffff" fillOpacity="0.18" />
          <path d="M55 39Q62 31 70 40L68 53H55Z" fill="#fff5fa" />
          <path d="M90 40Q98 31 105 39L105 53H92Z" fill="#fbcfe8" />
          <rect x="43" y="77" width="6" height="10" rx="2" fill="#d6b56d" />
          <rect x="111" y="77" width="6" height="10" rx="2" fill="#d6b56d" />
        </g>
      );
    }
    if (hCat === 'sofas' && t.includes('beanbag')) {
      return (
        <g>
          <path d="M47 78Q27 65 39 45Q45 28 68 30Q91 21 109 38Q131 57 111 77Q91 94 66 88Z" fill={c} stroke="#ffffff" strokeOpacity="0.34" strokeWidth="2" />
          <path d="M51 58Q66 43 91 48Q103 51 112 62" stroke="#ffffff" strokeOpacity="0.24" strokeWidth="3" fill="none" strokeLinecap="round" />
          <ellipse cx="76" cy="38" rx="13" ry="5" fill="#fff5fa" opacity="0.62" />
          <circle cx="59" cy="66" r="3" fill="#ffffff" opacity="0.3" />
          <circle cx="96" cy="72" r="3" fill="#ffffff" opacity="0.3" />
          <ellipse cx="78" cy="88" rx="31" ry="5" fill="#000000" opacity="0.18" />
        </g>
      );
    }
    if (hCat === 'sofas' && t.includes('chaise')) {
      return (
        <g>
          <path d="M28 64Q32 42 52 40H117Q132 40 134 56L130 72H35Q25 72 28 64Z" fill={c} stroke="#ffffff" strokeOpacity="0.3" strokeWidth="2" />
          <path d="M34 55Q39 34 57 32H73V48H51Q42 48 41 62Z" fill={c} />
          <path d="M73 49H121V65H73Z" fill="#ffffff" fillOpacity="0.18" />
          <path d="M52 35Q62 26 72 35L72 49H52Z" fill="#fff5fa" />
          <rect x="39" y="73" width="7" height="13" rx="2" fill="#d6b56d" />
          <rect x="117" y="73" width="7" height="13" rx="2" fill="#d6b56d" />
        </g>
      );
    }
    if (hCat === 'sofas') {
      return (
        <g>
          <rect x="30" y="34" width="100" height="38" rx="12" fill={c} />
          <rect x="24" y="50" width="16" height="28" rx="7" fill={c} stroke="#ffffff" strokeOpacity="0.25" />
          <rect x="120" y="50" width="16" height="28" rx="7" fill={c} stroke="#ffffff" strokeOpacity="0.25" />
          <rect x="38" y="54" width="40" height="22" rx="7" fill="#ffffff" fillOpacity="0.18" />
          <rect x="82" y="54" width="40" height="22" rx="7" fill="#ffffff" fillOpacity="0.18" />
          <rect x="44" y="42" width="18" height="14" rx="5" fill="#fff5fa" transform="rotate(-8 53 49)" />
          <rect x="98" y="42" width="18" height="14" rx="5" fill="#fbcfe8" transform="rotate(8 107 49)" />
          <rect x="36" y="78" width="6" height="10" rx="2" fill="#fcd34d" />
          <rect x="118" y="78" width="6" height="10" rx="2" fill="#fcd34d" />
        </g>
      );
    }

    if (hCat === 'camas') {
      return (
        <g>
          <rect x="32" y="24" width="96" height="38" rx="12" fill={c} />
          <rect x="44" y="34" width="32" height="16" rx="6" fill="#fff5fa" />
          <rect x="84" y="34" width="32" height="16" rx="6" fill="#fff5fa" />
          <rect x="26" y="52" width="108" height="32" rx="10" fill={c} stroke="#ffffff" strokeOpacity="0.3" strokeWidth="1.5" />
          <rect x="26" y="52" width="108" height="12" rx="6" fill="#ffffff" opacity="0.22" />
          <rect x="34" y="84" width="7" height="8" rx="2" fill="#fcd34d" />
          <rect x="119" y="84" width="7" height="8" rx="2" fill="#fcd34d" />
        </g>
      );
    }

    if (hCat === 'tvs' || hCat === 'pcs') {
      return (
        <g>
          <rect x="32" y="22" width="96" height="52" rx="8" fill="#0f172a" stroke={c} strokeWidth="3.5" />
          <rect x="38" y="28" width="84" height="40" rx="5" fill={c} opacity="0.35" />
          <circle cx="80" cy="48" r="11" fill="#f472b6" opacity="0.85" />
          <polygon points="77,43 87,48 77,53" fill="#ffffff" />
          <rect x="72" y="74" width="16" height="8" fill="#cbd5e1" />
          <rect x="54" y="82" width="52" height="6" rx="3" fill="#7c4a2d" />
        </g>
      );
    }

    if (hCat === 'banheiro') {
      return (
        <g>
          <path d="M30 48h100v16c0 14-12 22-26 22H56c-14 0-26-8-26-22V48Z" fill={c} stroke="#ffffff" strokeOpacity="0.35" strokeWidth="2" />
          <ellipse cx="80" cy="48" rx="48" ry="10" fill="#7dd3fc" opacity="0.85" />
          <circle cx="52" cy="43" r="8" fill="#ffffff" opacity="0.9" />
          <circle cx="64" cy="40" r="10" fill="#ffffff" opacity="0.9" />
          <circle cx="76" cy="44" r="7" fill="#ffffff" opacity="0.85" />
          <circle cx="104" cy="42" r="7" fill="#fbbf24" />
          <rect x="44" y="85" width="7" height="7" rx="2" fill="#fcd34d" />
          <rect x="109" y="85" width="7" height="7" rx="2" fill="#fcd34d" />
        </g>
      );
    }

    if (hCat === 'cozinha') {
      return (
        <g>
          <rect x="40" y="20" width="80" height="68" rx="10" fill={c} stroke="#ffffff" strokeOpacity="0.3" strokeWidth="2" />
          <rect x="48" y="28" width="64" height="22" rx="6" fill="#ffffff" opacity="0.2" />
          <rect x="52" y="56" width="56" height="22" rx="5" fill="#0f172a" opacity="0.55" />
          <circle cx="80" cy="67" r="6" fill="#fb923c" opacity="0.9" />
        </g>
      );
    }

    if (hCat === 'mesas' || hCat === 'cadeiras') {
      return (
        <g>
          <ellipse cx="80" cy="46" rx="46" ry="14" fill={c} stroke="#ffffff" strokeOpacity="0.35" strokeWidth="2" />
          <rect x="74" y="56" width="12" height="28" rx="4" fill="#fcd34d" />
          <ellipse cx="80" cy="86" rx="22" ry="5" fill="#fcd34d" />
          <circle cx="66" cy="41" r="7" fill="#fff5fa" />
          <rect x="88" y="34" width="10" height="13" rx="3" fill="#f472b6" />
        </g>
      );
    }

    if (hCat === 'iluminacao') {
      return (
        <g>
          <circle cx="80" cy="44" r="24" fill={c} opacity="0.28" />
          <path d="M58 46h44l-8-22H66l-8 22Z" fill={c} stroke="#ffffff" strokeOpacity="0.4" strokeWidth="1.5" />
          <rect x="77" y="46" width="6" height="36" fill="#fcd34d" />
          <ellipse cx="80" cy="84" rx="18" ry="5" fill="#fcd34d" />
        </g>
      );
    }

    if (hCat === 'plantas' || item.category === 'arvore') {
      return (
        <g>
          <polygon points="62,62 98,62 92,88 68,88" fill="#fff5fa" stroke={c} strokeWidth="2" />
          <circle cx="80" cy="38" r="20" fill={c} />
          <circle cx="63" cy="46" r="14" fill={c} opacity="0.9" />
          <circle cx="97" cy="46" r="14" fill={c} opacity="0.9" />
          <rect x="76" y="48" width="8" height="16" fill="#7c4a2d" />
          <circle cx="72" cy="34" r="3" fill="#fef08a" />
          <circle cx="89" cy="40" r="3" fill="#f472b6" />
        </g>
      );
    }

    if (hCat === 'varanda') {
      return (
        <g>
          <circle cx="80" cy="24" r="8" fill="#fef08a" opacity="0.85" />
          <rect x="34" y="42" width="92" height="40" rx="10" fill={c} fillOpacity="0.28" stroke={c} strokeWidth="2.5" />
          <rect x="44" y="58" width="72" height="16" rx="6" fill={c} />
          <line x1="56" y1="42" x2="56" y2="58" stroke="#fcd34d" strokeWidth="2.5" />
          <line x1="104" y1="42" x2="104" y2="58" stroke="#fcd34d" strokeWidth="2.5" />
        </g>
      );
    }

    if (hCat === 'decoracao') {
      if (t.includes('piano')) {
        return (
          <g>
            <rect x="34" y="28" width="92" height="44" rx="12" fill={c} />
            <rect x="40" y="54" width="80" height="14" rx="4" fill="#fff5fa" />
            <rect x="44" y="72" width="7" height="14" fill="#7c4a2d" />
            <rect x="109" y="72" width="7" height="14" fill="#7c4a2d" />
          </g>
        );
      }
      return (
        <g>
          <rect x="38" y="24" width="84" height="60" rx="12" fill={c} fillOpacity="0.28" stroke={c} strokeWidth="2.5" />
          <path d="M80 68s-18-11-18-23a10 10 0 0 1 18-6 10 10 0 0 1 18 6c0 12-18 23-18 23Z" fill={c} />
        </g>
      );
    }

    // --- ROUPAS & ACESSÓRIOS ---
    if (item.slotType === 'hat') {
      if (t.includes('ribbon')) {
        return (
          <g>
            <path d="M80 57C62 31 39 34 42 52Q45 69 76 64Z" fill={c} stroke="#fff5fa" strokeWidth="2.5" />
            <path d="M80 57C98 31 121 34 118 52Q115 69 84 64Z" fill={c} stroke="#fff5fa" strokeWidth="2.5" />
            <circle cx="80" cy="59" r="9" fill="#fef3c7" stroke="#ffffff" strokeWidth="2" />
            <path d="M75 66 67 88 81 78 93 88 85 66Z" fill={c} stroke="#fff5fa" strokeWidth="1.5" />
            <path d="M52 48Q63 42 72 53M108 48Q97 42 88 53" stroke="#ffffff" strokeOpacity=".55" strokeWidth="2" fill="none" />
          </g>
        );
      }
      if (t.includes('crown')) {
        return (
          <g>
            <path d="M37 43 55 58 67 30 80 56 94 30 106 58 123 43 115 82H45Z" fill={c} stroke="#fef3c7" strokeWidth="2.5" />
            <path d="M45 70H115" stroke="#fff5fa" strokeOpacity=".6" strokeWidth="3" />
            {[55,80,105].map((x) => <circle key={x} cx={x} cy={37} r="4" fill="#fde68a" />)}
            <path d="M49 82H111" stroke="#d6b56d" strokeWidth="4" strokeLinecap="round" />
          </g>
        );
      }
      if (t.includes('wizard')) {
        return (
          <g>
            <path d="M48 72 74 18Q80 8 86 18L112 72Z" fill={c} stroke="#fef08a" strokeWidth="2.5" />
            <path d="M63 48 98 48" stroke="#fef08a" strokeWidth="3" strokeLinecap="round" />
            <path d="m80 28 3 6 7 1-5 5 1 7-6-3-6 3 1-7-5-5 7-1Z" fill="#fde68a" />
            <ellipse cx="80" cy="74" rx="43" ry="8" fill={c} stroke="#ffffff" strokeOpacity=".55" strokeWidth="2" />
            <circle cx="108" cy="25" r="4" fill="#fff7c2" />
          </g>
        );
      }
      if (t.includes('cowboy')) {
        return (
          <g>
            <path d="M34 67Q42 54 52 56L58 34Q80 22 102 34L108 56Q118 54 126 67Q80 87 34 67Z" fill={c} stroke="#f5d0a5" strokeWidth="2.5" />
            <path d="M58 39Q80 31 102 39" stroke="#fef3c7" strokeOpacity=".8" strokeWidth="3" fill="none" />
            <path d="M76 31 80 43 84 31" stroke="#fef3c7" strokeWidth="2" fill="none" />
          </g>
        );
      }
      if (t.includes('beanie')) {
        return (
          <g>
            <path d="M42 66Q42 24 80 22Q118 24 118 66Z" fill={c} stroke="#ffffff" strokeOpacity=".5" strokeWidth="2" />
            <path d="M42 60Q80 68 118 60V75Q80 83 42 75Z" fill={c} stroke="#fbcfe8" strokeWidth="2" />
            <path d="M58 39 64 32M78 34l5-8M96 39l6-7" stroke="#ffffff" strokeOpacity=".65" strokeWidth="3" strokeLinecap="round" />
            <circle cx="80" cy="19" r="9" fill="#fff5fa" />
          </g>
        );
      }
      if (t.includes('beret')) {
        return (
          <g>
            <path d="M37 63Q40 30 77 27Q111 24 124 57Q100 71 59 68Z" fill={c} stroke="#ffffff" strokeOpacity=".45" strokeWidth="2" />
            <path d="M78 27Q80 19 88 19" stroke="#fef3c7" strokeWidth="4" strokeLinecap="round" />
            <path d="M42 62Q81 72 120 59" stroke="#fef3c7" strokeOpacity=".55" strokeWidth="2" fill="none" />
          </g>
        );
      }
      if (t.includes('party')) {
        return (
          <g>
            <path d="M48 75 80 19 112 75Z" fill={c} stroke="#ffffff" strokeWidth="2" />
            <path d="m65 47 5 4m21-15 5 4m-23 22 5 4" stroke="#fde68a" strokeWidth="4" strokeLinecap="round" />
            <path d="M42 76Q80 85 118 76" stroke="#fbcfe8" strokeWidth="5" strokeLinecap="round" />
            <circle cx="80" cy="17" r="7" fill="#fde68a" />
          </g>
        );
      }
      if (t.includes('flower')) {
        return (
          <g>
            <path d="M34 68Q80 38 126 68" stroke={c} strokeWidth="8" fill="none" strokeLinecap="round" />
            {[48,64,80,96,112].map((x, i) => (
              <g key={x} transform={`translate(${x} ${i % 2 ? 48 : 55})`}>
                <circle cy="-7" r="5" fill="#fff5fa" />
                <circle cx="7" r="5" fill="#fff5fa" />
                <circle cy="7" r="5" fill="#fff5fa" />
                <circle cx="-7" r="5" fill="#fff5fa" />
                <circle r="4" fill="#fbbf24" />
              </g>
            ))}
          </g>
        );
      }
      if (t.includes('cap')) {
        return (
          <g>
            <path d="M43 64Q46 31 80 29Q111 29 116 61L84 68Z" fill={c} stroke="#ffffff" strokeOpacity=".5" strokeWidth="2" />
            <path d="M80 64Q111 55 133 69Q111 82 78 73Z" fill={c} stroke="#fef3c7" strokeWidth="2" />
            <path d="M78 34V54" stroke="#ffffff" strokeOpacity=".4" strokeWidth="2" />
          </g>
        );
      }
      return (
        <g>
          <path d="M40 66 50 30 68 48 80 24 92 48 110 30 120 66Z" fill={c} stroke="#fef08a" strokeWidth="2" />
          <rect x="38" y="66" width="84" height="10" rx="5" fill={c} stroke="#ffffff" strokeOpacity="0.4" />
        </g>
      );
    }
    if (item.slotType === 'glasses') {
      if (t.includes('sunglasses')) {
        return (
          <g>
            <path d="M31 43Q52 31 75 44L71 65Q65 79 49 74Q35 70 31 43Z" fill={c} fillOpacity=".28" stroke={c} strokeWidth="5" />
            <path d="M129 43Q108 31 85 44L89 65Q95 79 111 74Q125 70 129 43Z" fill={c} fillOpacity=".28" stroke={c} strokeWidth="5" />
            <path d="M75 48Q80 42 85 48M31 45 21 39M129 45l10-6" stroke="#fef3c7" strokeWidth="3.5" fill="none" strokeLinecap="round" />
            <path d="M42 48Q53 43 65 49M95 49Q107 43 118 48" stroke="#ffffff" strokeOpacity=".65" strokeWidth="2" fill="none" />
            <path d="M39 39 45 35M121 39l-6-4" stroke="#ffffff" strokeWidth="2" strokeLinecap="round" />
          </g>
        );
      }
      if (t.includes('heart') && !t.includes('collar')) {
        return (
          <g>
            <path d="M38 48Q38 32 54 38Q68 31 72 48Q72 62 55 73Q38 62 38 48Z" fill={c} fillOpacity=".65" stroke="#ffffff" strokeWidth="2.5" />
            <path d="M88 48Q88 32 104 38Q118 31 122 48Q122 62 105 73Q88 62 88 48Z" fill={c} fillOpacity=".65" stroke="#ffffff" strokeWidth="2.5" />
            <path d="M72 51Q80 45 88 51M38 48 28 43M122 48l10-5" stroke="#ffffff" strokeWidth="3" fill="none" strokeLinecap="round" />
          </g>
        );
      }
      if (t.includes('round')) {
        return (
          <g>
            <circle cx="57" cy="54" r="19" fill={c} fillOpacity=".35" stroke={c} strokeWidth="5" />
            <circle cx="103" cy="54" r="19" fill={c} fillOpacity=".35" stroke={c} strokeWidth="5" />
            <path d="M76 54Q80 48 84 54M38 50 27 45M122 50l11-5" stroke="#fef3c7" strokeWidth="3" fill="none" />
            <path d="M49 45 59 42M95 45l10-3" stroke="#ffffff" strokeOpacity=".7" strokeWidth="2" />
          </g>
        );
      }
      return (
        <g>
          <path d="M34 44Q56 34 76 48L72 67Q52 77 39 64Z" fill={c} fillOpacity=".45" stroke={c} strokeWidth="4" />
          <path d="M126 44Q104 34 84 48L88 67Q108 77 121 64Z" fill={c} fillOpacity=".45" stroke={c} strokeWidth="4" />
          <path d="M76 51Q80 46 84 51M34 46 25 41M126 46l9-5" stroke="#ffffff" strokeWidth="3" fill="none" />
          <path d="M44 48 64 45M96 45l20 3" stroke="#ffffff" strokeOpacity=".65" strokeWidth="2" />
        </g>
      );
    }
    if (item.slotType === 'collar') {
      if (t.includes('heart-collar')) {
        return (
          <g>
            <path d="M39 42Q80 83 121 42" stroke={c} strokeWidth="12" fill="none" strokeLinecap="round" />
            <path d="M80 57 89 66 80 82 71 66Z" fill="#d6b56d" stroke="#fff5fa" strokeWidth="2" />
            <path d="M80 74s-8-5-8-10a4.5 4.5 0 0 1 8-3 4.5 4.5 0 0 1 8 3c0 5-8 10-8 10Z" fill="#fff5fa" />
            <circle cx="80" cy="42" r="3" fill="#fde68a" />
          </g>
        );
      }
      if (t.includes('bowtie')) {
        return (
          <g>
            <path d="M80 51 47 32Q39 28 39 42L43 68Q46 77 80 57Z" fill={c} stroke="#ffffff" strokeOpacity=".6" strokeWidth="2" />
            <path d="M80 51 113 32Q121 28 121 42L117 68Q114 77 80 57Z" fill={c} stroke="#ffffff" strokeOpacity=".6" strokeWidth="2" />
            <circle cx="80" cy="54" r="9" fill="#fef3c7" stroke="#ffffff" strokeWidth="2" />
          </g>
        );
      }
      if (t.includes('necktie')) {
        return (
          <g>
            <path d="M65 26 80 39 95 26 89 45 101 78 80 91 59 78 71 45Z" fill={c} stroke="#ffffff" strokeOpacity=".6" strokeWidth="2" />
            <path d="m72 47 8 7 8-7-8 35Z" fill="#ffffff" fillOpacity=".18" />
          </g>
        );
      }
      if (t.includes('scarf')) {
        return (
          <g>
            <path d="M45 40Q80 58 115 40L111 57Q80 74 49 57Z" fill={c} stroke="#ffffff" strokeWidth="2" />
            <path d="M95 55 111 52 119 86 101 89Z" fill={c} stroke="#ffffff" strokeOpacity=".5" strokeWidth="2" />
            <path d="M103 65l10-2m-8 10 10-2m-8 10 10-2" stroke="#fff5fa" strokeWidth="2" />
          </g>
        );
      }
      if (t.includes('pearls')) {
        return (
          <g>
            <path d="M39 42Q80 91 121 42" stroke="#e5e7eb" strokeWidth="5" fill="none" />
            {Array.from({length: 11}, (_, i) => {
              const x = 42 + i * 7.6;
              const y = 45 + Math.sin((i / 10) * Math.PI) * 38;
              return <circle key={i} cx={x} cy={y} r="5.2" fill={c} stroke="#ffffff" strokeWidth="1.5" />;
            })}
          </g>
        );
      }
      return (
        <g>
          <path d="M43 40Q80 78 117 40" stroke={c} strokeWidth="11" fill="none" strokeLinecap="round" />
          <path d="M80 66s-12-8-12-16a7 7 0 0 1 12-4 7 7 0 0 1 12 4c0 8-12 16-12 16Z" fill="#fbbf24" stroke="#fff5fa" strokeWidth="2" />
        </g>
      );
    }
    if (item.slotType === 'outfit') {
      if (t.includes('tshirt')) {
        return (
          <g>
            <path d="M45 34 63 25H97L115 34 130 56 111 67 102 51V91H58V51L49 67 30 56Z" fill={c} stroke="#ffffff" strokeOpacity=".6" strokeWidth="2" />
            <path d="M68 29Q80 39 92 29" stroke="#fff5fa" strokeWidth="4" fill="none" />
            <path d="M80 55s-9-6-9-12a5 5 0 0 1 9-3 5 5 0 0 1 9 3c0 6-9 12-9 12Z" fill="#fff5fa" />
            <text x="80" y="78" textAnchor="middle" fontSize="8" fontWeight="700" fill="#fff5fa">12·06</text>
          </g>
        );
      }
      if (t.includes('dress')) {
        return (
          <g>
            <path d="M61 25 72 34H88L99 25 108 43 96 52 119 88H41L64 52 52 43Z" fill={c} stroke="#ffffff" strokeOpacity=".6" strokeWidth="2" />
            <path d="M64 52Q80 61 96 52L119 88Q80 98 41 88Z" fill="#fff5fa" fillOpacity=".18" />
            <path d="M72 34 80 47 88 34" stroke="#fef3c7" strokeWidth="3" fill="none" />
            <path d="M80 59 84 64 80 69 76 64Z" fill="#fef3c7" />
          </g>
        );
      }
      if (t.includes('tuxedo')) {
        return (
          <g>
            <path d="M44 33 63 23H97L116 33 128 55 111 65 103 52V91H57V52L49 65 32 55Z" fill={c} stroke="#ffffff" strokeOpacity=".55" strokeWidth="2" />
            <path d="m63 24 17 23 17-23-8 42H72Z" fill="#fff5fa" />
            <path d="m80 47 8 9-8 22-8-22Z" fill="#991b1b" />
            <circle cx="80" cy="82" r="2" fill="#fef08a" />
          </g>
        );
      }
      if (t.includes('pajama')) {
        return (
          <g>
            <path d="M44 33 62 24H98L116 33 128 55 111 65 103 52V91H57V52L49 65 32 55Z" fill={c} stroke="#ffffff" strokeOpacity=".55" strokeWidth="2" />
            {[58,80,102].map((x) => <path key={x} d={`m${x} 39 2 5 5 1-4 3 1 5-4-2-4 2 1-5-4-3 5-1Z`} fill="#fde68a" />)}
            <path d="M80 60v27" stroke="#ffffff" strokeOpacity=".25" strokeWidth="2" />
          </g>
        );
      }
      if (t.includes('jacket')) {
        return (
          <g>
            <path d="M44 33 62 24H98L116 33 128 55 111 65 103 52V91H57V52L49 65 32 55Z" fill={c} stroke="#ffffff" strokeOpacity=".55" strokeWidth="2" />
            <path d="m80 26 0 64" stroke="#fbbf24" strokeWidth="3" />
            <path d="m64 27 16 20 16-20" stroke="#ffffff" strokeWidth="3" fill="none" />
            <circle cx="86" cy="62" r="2.5" fill="#fef08a" />
          </g>
        );
      }
      if (t.includes('sweater')) {
        return (
          <g>
            <path d="M44 33 62 24H98L116 33 128 55 111 65 103 52V91H57V52L49 65 32 55Z" fill={c} stroke="#ffffff" strokeOpacity=".55" strokeWidth="2" />
            <path d="M61 28Q80 40 99 28M57 77H103M60 84H100" stroke="#fff5fa" strokeOpacity=".55" strokeWidth="2" fill="none" />
            {[68,80,92].map((x) => <path key={x} d={`M${x} 49c-5-5-10 2 0 8 10-6 5-13 0-8Z`} fill="#fff5fa" />)}
          </g>
        );
      }
      // Hoodie / casual T-shirt
      return (
        <g>
          <path d="M44 34 62 24H98L116 34 130 56 112 66 103 52V91H57V52L48 66 30 56Z" fill={c} stroke="#ffffff" strokeOpacity=".55" strokeWidth="2" />
          {t.includes('hoodie') && <path d="M65 27Q80 45 95 27" stroke="#fff5fa" strokeWidth="4" fill="none" />}
          <path d="M80 62s-9-5-9-11a5 5 0 0 1 9-3 5 5 0 0 1 9 3c0 6-9 11-9 11Z" fill="#fff5fa" />
        </g>
      );
    }
    if (item.slotType === 'accessory') {
      if (t.includes('wings')) {
        return (
          <g>
            <path d="M73 48Q48 18 29 34Q23 54 65 79L78 62Z" fill={c} stroke="#ffffff" strokeWidth="2" />
            <path d="M87 48Q112 18 131 34Q137 54 95 79L82 62Z" fill={c} stroke="#ffffff" strokeWidth="2" />
            <path d="M43 40Q54 43 65 65M117 40Q106 43 95 65" stroke="#ffffff" strokeOpacity=".65" strokeWidth="2" fill="none" />
          </g>
        );
      }
      if (t.includes('backpack')) {
        return (
          <g>
            <path d="M52 40Q52 24 80 24Q108 24 108 40V82Q108 91 98 91H62Q52 91 52 82Z" fill={c} stroke="#ffffff" strokeWidth="2" />
            <path d="M60 51Q80 43 100 51V76H60Z" fill="#ffffff" fillOpacity=".18" stroke="#ffffff" strokeOpacity=".5" strokeWidth="1.5" />
            <path d="M80 70s-10-6-10-13a6 6 0 0 1 10-4 6 6 0 0 1 10 4c0 7-10 13-10 13Z" fill="#fff5fa" />
          </g>
        );
      }
      if (t.includes('headphone')) {
        return (
          <g>
            <path d="M42 62V53Q42 20 80 20Q118 20 118 53V62" stroke={c} strokeWidth="11" fill="none" strokeLinecap="round" />
            <rect x="34" y="53" width="22" height="35" rx="9" fill={c} stroke="#ffffff" strokeWidth="2" />
            <rect x="104" y="53" width="22" height="35" rx="9" fill={c} stroke="#ffffff" strokeWidth="2" />
            <path d="M80 40v18m-7-9 7-9 7 9" stroke="#fff5fa" strokeWidth="2.5" fill="none" />
          </g>
        );
      }
      if (t.includes('cape')) {
        return (
          <g>
            <path d="M58 31Q80 44 102 31L124 88Q80 101 36 88Z" fill={c} stroke="#ffffff" strokeWidth="2" />
            <path d="M62 38Q80 51 98 38" stroke="#fef3c7" strokeWidth="4" fill="none" />
            <path d="m80 57 4 8 9 1-7 6 2 9-8-4-8 4 2-9-7-6 9-1Z" fill="#fef3c7" />
          </g>
        );
      }
      return (
        <g>
          <path d="M44 34 62 24h36l18 10 12 20-16 10-8-10v34H56V54l-8 10-16-10 12-20Z" fill={c} stroke="#ffffff" strokeOpacity=".35" strokeWidth="2" />
          <path d="M80 62s-9-5-9-11a5 5 0 0 1 9-3 5 5 0 0 1 9 3c0 6-9 11-9 11Z" fill="#fff5fa" />
        </g>
      );
    }

    // --- AQUÁRIO ---
    if (item.category === 'aquario') {
      return (
        <g>
          <rect x="28" y="22" width="104" height="64" rx="14" fill="#0c4a6e" stroke="#38bdf8" strokeWidth="2" />
          <path
            d="M58 54c12-14 28-14 40 0 8-8 15-10 20-7-3 7-3 13 0 20-5 3-12 1-20-7-12 14-28 14-40 0l-12 8V46l12 8Z"
            fill={c}
          />
          <circle cx="62" cy="36" r="3" fill="#bae6fd" opacity="0.8" />
          <circle cx="106" cy="34" r="4" fill="#bae6fd" opacity="0.6" />
        </g>
      );
    }

    // --- VALES DO AMOR ---
    if (item.category === 'vales' || Boolean(item.voucherCode)) {
      return (
        <g>
          <rect x="26" y="24" width="108" height="60" rx="14" fill="#4c1d95" stroke="#f472b6" strokeWidth="2.5" />
          <rect x="34" y="32" width="92" height="44" rx="9" fill="none" stroke="#fde047" strokeOpacity="0.45" strokeDasharray="4 4" strokeWidth="1.5" />
          <path d="M80 67s-14-9-14-18a8 8 0 0 1 14-5 8 8 0 0 1 14 5c0 9-14 18-14 18Z" fill="#f472b6" />
        </g>
      );
    }

    // --- MOLDURAS, TEMAS, SAZONAL, EFEITOS ---
    return (
      <g>
        <rect x="34" y="20" width="92" height="68" rx="14" fill="#2e1065" stroke={c} strokeWidth="3" />
        <circle cx="62" cy="44" r="10" fill={c} opacity="0.8" />
        <path d="M46 74 68 54 84 68 98 52 114 74Z" fill={c} opacity="0.65" />
        <circle cx="106" cy="34" r="4" fill="#fef08a" />
      </g>
    );
  };

  return (
    <div
      className={`relative w-full overflow-hidden rounded-2xl border border-purple-400/25 bg-gradient-to-br from-[#230c3d] via-[#150629] to-[#0a0216] ${
        compact ? 'aspect-[4/3]' : 'aspect-[4/3]'
      }`}
    >
      <div
        className="pointer-events-none absolute -top-6 left-1/2 -translate-x-1/2 w-28 h-20 rounded-full blur-2xl opacity-35"
        style={{ backgroundColor: c }}
      />
      <svg
        viewBox="0 0 160 108"
        className="relative z-10 w-full h-full"
        aria-hidden="true"
      >
        <defs>
          <radialGradient id={`bg-${item.id}`} cx="50%" cy="40%" r="70%">
            <stop offset="0%" stopColor={c} stopOpacity="0.2" />
            <stop offset="100%" stopColor="#080214" stopOpacity="0" />
          </radialGradient>
        </defs>
        <rect width="160" height="108" fill={`url(#bg-${item.id})`} />
        {renderIllustration()}
      </svg>
    </div>
  );
};
