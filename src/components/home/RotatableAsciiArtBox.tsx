import React, { useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, RotateCcw } from 'lucide-react';
import { useReducedMotion } from 'motion/react';

type FlowerMode = 'buque' | 'rosa';
type RosePalette = 'crimson' | 'magenta' | 'blush' | 'pearl' | 'mauve';

interface Vec3 {
  x: number;
  y: number;
  z: number;
}

// Each petal strip renders a curved, shaded ribbon + dense rotated text string along it
interface RosePetalStrip {
  x: number;
  y: number;
  z: number;
  nx: number;
  ny: number;
  nz: number;
  // Tangent direction along the petal curve so text hugs the surface naturally
  tx: number;
  ty: number;
  tz: number;
  s: number; // 0 deep shadow fold → 1 bright outer petal rim
  kNorm: number; // 0 inner whorl → 1 outer sweeping petal
  text: string;
}

interface BouquetRoseSpec {
  // Exact dome coordinates matching the reference bouquet photo layout
  bxTip: number;
  byTip: number;
  bzTip: number;
  bxBase: number;
  bzBase: number;
  gx: number;
  gz: number;
  gh: number;
  tiltX: number;
  tiltZ: number;
  scale: number;
  palette: RosePalette;
  startDelay: number;
  isBud?: boolean;
}

interface BouquetRosetteRing {
  ringNorm: number; // 0 deep center → 1 outer ruffled rim
  angle: number;
  radius: number;
  y: number;
  text: string;
  shadeBias: number;
}

interface LeafStrip {
  x: number;
  y: number;
  z: number;
  nx: number;
  ny: number;
  nz: number;
  tx: number;
  ty: number;
  tz: number;
  edge: number; // 0 midrib → 1 outer edge
  text: string;
}

interface PaperStrip {
  x: number;
  y: number;
  z: number;
  nx: number;
  ny: number;
  nz: number;
  tx: number;
  ty: number;
  tz: number;
  pleat: number;
  v: number;
  text: string;
}

interface RibbonStrip {
  x: number;
  y: number;
  z: number;
  nx: number;
  ny: number;
  nz: number;
  tx: number;
  ty: number;
  tz: number;
  role: 'band' | 'knot' | 'bow' | 'tail';
  v: number;
  text: string;
}

interface SoilStrip {
  x: number;
  y: number;
  z: number;
  nx: number;
  ny: number;
  nz: number;
  heightRatio: number;
  text: string;
}

interface HeartPoint {
  x: number;
  y: number;
  z: number;
  nx: number;
  ny: number;
  nz: number;
  kind: 'heart' | 'spark';
  phase: number;
  ch: string;
}

interface SparkPoint {
  baseX: number;
  baseY: number;
  baseZ: number;
  phase: number;
  speed: number;
  drift: number;
  ch: string;
  color: string;
}

interface PhraseNode {
  text: string;
  x: number;
  y: number;
  z: number;
  scale: number;
}

interface DrawItem {
  sx: number;
  sy: number;
  sz: number;
  color: string;
  bgColor?: string;
  text: string;
  size: number;
  alpha: number;
  angle: number;
  glow?: number;
  kind: 'text' | 'disc' | 'stem';
  radius?: number;
  ex?: number;
  ey?: number;
}

interface BouquetPetalFloat {
  baseX: number;
  baseY: number;
  baseZ: number;
  phase: number;
  speed: number;
  sway: number;
  size: number;
  rotSpeed: number;
  color: string;
}

// Flowing romantic & code-texture character chunks matching OBJECT_001 // DIGITAL ROSE
const ROSE_TEXT_CHUNKS = [
  'self.petal(t)',
  'amor.rosa(a)',
  'glow=bloom()',
  'pose(s,u,v)',
  'te.amo.sempre',
  'nossomundo()',
  'draw_sheet()',
  'light.rim(k)',
  'rose(x,y,z)',
  'frame.love()',
  '0(pr1e*k,s)',
  'h.i+m:a_r.e',
  'nosso.amor()',
  'velvet(r,g)',
];

// Dense spiral ASCII texture strings matching OBJECT_006 // THE DIGITAL BOUQUET
const BOUQUET_SPIRAL_CHUNKS = [
  '@@@###',
  '###%%%',
  '%%%&&&',
  '@@@***',
  '###===',
  '***+++',
  '%%@@@#',
  ':::===',
];

const LEAF_TEXT_CHUNKS = [
  'leaf(u,v)',
  'folha(t)',
  'verde.a()',
  'stem.grow',
  '01+=#;:.',
  'grow(t,s)',
];

const PAPER_TEXT_CHUNKS = ['////////', '||||||||', '========', '\\\\\\\\', '::::::::'];
const RIBBON_TEXT_CHUNKS = ['@@@@@@@@', '########', '========', '%%%%%%%%'];
const SOIL_TEXT_CHUNKS = ['@@@###', '###***', '+++===', '---:::'];
const HEART_RAMP = '.:-=+*?/%#@';
const RAIN_CHARS = ':+*/-=~?%';

const LOVE_PHRASES: PhraseNode[] = [
  { text: 'Eu te amo', x: 0.0, y: 0.12, z: 0.72, scale: 1.08 },
  { text: 'I love you', x: -0.78, y: 0.36, z: 0.25, scale: 0.92 },
  { text: "T'estimo", x: -0.92, y: -0.02, z: 0.18, scale: 0.92 },
  { text: 'Ti amo', x: -0.72, y: -0.34, z: 0.34, scale: 0.95 },
  { text: 'Wo ai ni', x: 0.88, y: 0.08, z: 0.22, scale: 0.95 },
  { text: "Je t'aime", x: 0.68, y: 0.42, z: -0.45, scale: 0.92 },
  { text: 'Te quiero', x: 0.72, y: -0.3, z: -0.32, scale: 0.9 },
  { text: 'Ami tomake bhalobashi', x: 0.0, y: -0.62, z: 0.56, scale: 0.86 },
  { text: 'Aishiteru', x: -0.58, y: 0.22, z: -0.68, scale: 0.88 },
  { text: 'Ich liebe dich', x: 0.28, y: 0.48, z: -0.68, scale: 0.88 },
];

const BOUQUET_TIE_Y = -0.32;
const BOUQUET_STEM_BOTTOM_Y = -0.96;
const GROW_SECONDS = 7.4;
const RESET_HIDDEN_MS = 3000;

function clamp01(v: number): number {
  return v < 0 ? 0 : v > 1 ? 1 : v;
}

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = clamp01((x - edge0) / (edge1 - edge0 || 1e-6));
  return t * t * (3 - 2 * t);
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function orientByTilt(x: number, y: number, z: number, tiltX: number, tiltZ: number): Vec3 {
  const len = Math.hypot(tiltX, 1, tiltZ) || 1;
  const ax = tiltX / len;
  const az = tiltZ / len;
  const angX = Math.asin(Math.max(-0.98, Math.min(0.98, az)));
  const angZ = -Math.asin(Math.max(-0.98, Math.min(0.98, ax)));
  const cx = Math.cos(angX);
  const sx = Math.sin(angX);
  const cz = Math.cos(angZ);
  const sz = Math.sin(angZ);
  const x1 = x * cz - y * sz;
  const y1 = x * sz + y * cz;
  return {
    x: x1,
    y: y1 * cx - z * sx,
    z: y1 * sx + z * cx,
  };
}

// High-fidelity flowing-code DIGITAL ROSE (OBJECT_001) — dense curved rotated text ribbons
function buildHeroDigitalRose(): RosePetalStrip[] {
  const strips: RosePetalStrip[] = [];
  const golden = 2.399963229728653;
  const petalCount = 30;
  const sSteps = 6; // radial rows per petal
  const uSteps = 2; // side-by-side text ribbons along petal width

  for (let k = 0; k < petalCount; k++) {
    const kNorm = k / (petalCount - 1);
    const centerAng = k * golden;
    const baseR = 0.025 + Math.pow(kNorm, 1.05) * 0.44;
    const reach = 0.14 + kNorm * 0.68;
    const halfW = lerp(1.0, 0.72, kNorm);
    const cupTilt = lerp(0.26, 1.04, Math.pow(kNorm, 0.85));
    const petalH = lerp(0.35, 0.25, kNorm);

    for (let is = 0; is < sSteps; is++) {
      const s = (is + 0.35) / sSteps;
      const lipCurl = s > 0.58 ? Math.pow((s - 0.58) / 0.42, 1.75) * lerp(0.05, 0.18, kNorm) : 0;
      const rLocal = baseR + Math.pow(s, 0.86) * reach * cupTilt;
      const yLocal = Math.sin(s * Math.PI * 0.68) * petalH - lipCurl * (0.65 + kNorm * 0.55) + (1 - kNorm) * 0.06;
      const wProfile = Math.sin(Math.pow(s, 0.66) * Math.PI * 0.94);

      for (let iu = 0; iu < uSteps; iu++) {
        const u = (iu === 0 ? -0.45 : 0.45);
        const a = centerAng + u * halfW * (0.55 + 0.55 * wProfile);
        const ripple = Math.sin(u * Math.PI * 1.6 + k * 0.8) * 0.014 * s * kNorm;
        const r = rLocal * (1 - u * u * 0.05);
        const x = Math.cos(a) * r;
        const z = Math.sin(a) * r;
        const y = yLocal + ripple;

        // Tangent runs circumferentially around the petal rim so code text curls like a velvet petal
        const tx = -Math.sin(a);
        const ty = Math.cos(u * 1.4) * 0.18 * (0.5 - s);
        const tz = Math.cos(a);
        const tl = Math.hypot(tx, ty, tz) || 1;

        const nx = Math.cos(a) * (0.42 + 0.5 * s);
        const ny = 0.74 - 0.28 * s;
        const nz = Math.sin(a) * (0.42 + 0.5 * s);
        const nl = Math.hypot(nx, ny, nz) || 1;

        strips.push({
          x,
          y,
          z,
          nx: nx / nl,
          ny: ny / nl,
          nz: nz / nl,
          tx: tx / tl,
          ty: ty / tl,
          tz: tz / tl,
          s,
          kNorm,
          text: ROSE_TEXT_CHUNKS[(k * 7 + is * 3 + iu) % ROSE_TEXT_CHUNKS.length],
        });
      }
    }
  }
  return strips;
}

// High-fidelity dense arched serrated leaf with flowing green code text
function buildDigitalLeaf(side: number, baseY: number, length: number, widthMax: number, archAngle: number): LeafStrip[] {
  const strips: LeafStrip[] = [];
  const lSteps = 12;
  const wSteps = 3;
  for (let il = 0; il < lSteps; il++) {
    const t = il / (lSteps - 1);
    const wProfile = Math.sin(Math.pow(t, 0.72) * Math.PI);
    const serrate = 1 + 0.08 * Math.sin(t * Math.PI * 10);
    const localW = widthMax * wProfile * serrate;

    const radial = t * length;
    const archY = baseY + Math.sin(t * Math.PI * 0.85) * 0.19 - t * t * 0.42;
    const cx = side * (0.04 + Math.cos(archAngle) * radial);
    const cz = Math.sin(archAngle) * radial * 0.42 + Math.sin(t * Math.PI) * 0.04;

    // Leaf tangent points outward down the blade
    const tx = side * Math.cos(archAngle);
    const ty = Math.cos(t * Math.PI * 0.85) * 0.45 - t * 0.7;
    const tz = Math.sin(archAngle) * 0.4;
    const tl = Math.hypot(tx, ty, tz) || 1;

    for (let iw = 0; iw < wSteps; iw++) {
      const u = (iw / (wSteps - 1)) * 2 - 1;
      const offset = u * localW * 0.82;
      strips.push({
        x: cx + side * offset * 0.16,
        y: archY + offset * 0.52 - Math.abs(u) * 0.025 * wProfile,
        z: cz + offset * 0.78,
        nx: side * 0.2,
        ny: 0.85,
        nz: u * 0.35 + 0.3,
        tx: tx / tl,
        ty: ty / tl,
        tz: tz / tl,
        edge: Math.abs(u),
        text: LEAF_TEXT_CHUNKS[(il * 3 + iw) % LEAF_TEXT_CHUNKS.length],
      });
    }
  }
  return strips;
}

// Dense concentric spiral ASCII rosette rings (matches OBJECT_006 bouquet photo!)
function buildBouquetRosetteRings(isBud: boolean): BouquetRosetteRing[] {
  const rings: BouquetRosetteRing[] = [];
  const tierCount = isBud ? 4 : 6;
  const maxR = isBud ? 0.16 : 0.285;
  for (let ir = 0; ir < tierCount; ir++) {
    const ringNorm = ir / Math.max(1, tierCount - 1);
    const radius = lerp(0.032, maxR, Math.pow(ringNorm, 0.92));
    // Deep cupped dark spiral center rising toward rounded outer rim
    const y = lerp(-0.015, 0.075, Math.sin(ringNorm * Math.PI * 0.78)) + (isBud ? (1 - ringNorm) * 0.045 : 0);
    const segs = isBud ? Math.max(4, Math.round(4 + ir * 1.4)) : Math.max(5, Math.round(5 + ir * 2.1));
    for (let ic = 0; ic < segs; ic++) {
      const a = (ic / segs) * Math.PI * 2 + ir * 0.65;
      // Authentic spiral rosette shading waves (distinct curved overlapping petal edges!)
      const shadeBias = 0.5 + 0.5 * Math.sin(a * (3 + (ir % 2)) + ir * 1.45);
      rings.push({
        ringNorm,
        angle: a,
        radius: radius + Math.sin(a * 4 + ir) * 0.012 * ringNorm,
        y,
        text: BOUQUET_SPIRAL_CHUNKS[(ir * 5 + ic) % BOUQUET_SPIRAL_CHUNKS.length],
        shadeBias,
      });
    }
  }
  return rings;
}

const HERO_ROSE_STRIPS = buildHeroDigitalRose();
const HERO_ROSE_LEAVES: LeafStrip[] = [
  ...buildDigitalLeaf(-1, -0.32, 0.88, 0.24, 0.16),
  ...buildDigitalLeaf(1, -0.42, 0.84, 0.23, -0.2),
];
const ROSETTE_RINGS = buildBouquetRosetteRings(false);
const BUD_RINGS = buildBouquetRosetteRings(true);

// Exact placement and color mapping from Screenshot_20261227_041823_Instagram_631d6c84.jpg!
const BOUQUET_ROSES: BouquetRoseSpec[] = [
  // Top-center deep crimson rose
  { bxTip: -0.02, byTip: 0.96, bzTip: -0.06, bxBase: 0.0, bzBase: -0.01, gx: -0.02, gz: -0.06, gh: 1.72, tiltX: -0.05, tiltZ: 0.25, scale: 1.0, palette: 'crimson', startDelay: 0.0 },
  // Center-left vibrant hot-pink magenta rose
  { bxTip: -0.32, byTip: 0.72, bzTip: 0.24, bxBase: -0.03, bzBase: 0.02, gx: -0.3, gz: 0.22, gh: 1.5, tiltX: -0.35, tiltZ: 0.52, scale: 1.04, palette: 'magenta', startDelay: 0.03 },
  // Center-right soft blush pink rose
  { bxTip: 0.3, byTip: 0.72, bzTip: 0.22, bxBase: 0.03, bzBase: 0.02, gx: 0.28, gz: 0.2, gh: 1.5, tiltX: 0.35, tiltZ: 0.5, scale: 1.06, palette: 'blush', startDelay: 0.05 },
  // Center focal hero pearl white rose (dark inner spiral!)
  { bxTip: 0.02, byTip: 0.48, bzTip: 0.36, bxBase: 0.0, bzBase: 0.04, gx: 0.02, gz: 0.36, gh: 1.28, tiltX: 0.0, tiltZ: 0.78, scale: 1.1, palette: 'pearl', startDelay: 0.07 },
  // Far-left middle soft blush pink rose
  { bxTip: -0.68, byTip: 0.54, bzTip: 0.16, bxBase: -0.05, bzBase: 0.02, gx: -0.64, gz: 0.16, gh: 1.34, tiltX: -0.68, tiltZ: 0.52, scale: 0.96, palette: 'blush', startDelay: 0.09 },
  // Far-right upper pearl white rose
  { bxTip: 0.68, byTip: 0.6, bzTip: 0.1, bxBase: 0.05, bzBase: 0.01, gx: 0.64, gz: 0.1, gh: 1.4, tiltX: 0.72, tiltZ: 0.48, scale: 0.96, palette: 'pearl', startDelay: 0.11 },
  // Mid-left lower deep crimson red rose
  { bxTip: -0.44, byTip: 0.26, bzTip: 0.38, bxBase: -0.04, bzBase: 0.04, gx: -0.42, gz: 0.38, gh: 1.06, tiltX: -0.48, tiltZ: 0.72, scale: 0.98, palette: 'crimson', startDelay: 0.13 },
  // Mid-right lower hot pink magenta rose
  { bxTip: 0.48, byTip: 0.32, bzTip: 0.34, bxBase: 0.04, bzBase: 0.03, gx: 0.46, gz: 0.34, gh: 1.12, tiltX: 0.52, tiltZ: 0.68, scale: 1.0, palette: 'magenta', startDelay: 0.15 },
  // Lower-left outer pearl white rose
  { bxTip: -0.68, byTip: 0.16, bzTip: 0.16, bxBase: -0.06, bzBase: 0.01, gx: -0.64, gz: 0.16, gh: 0.98, tiltX: -0.78, tiltZ: 0.55, scale: 0.9, palette: 'pearl', startDelay: 0.17 },
  // Lower-center soft blush pink rose
  { bxTip: -0.08, byTip: 0.1, bzTip: 0.42, bxBase: -0.01, bzBase: 0.05, gx: -0.06, gz: 0.4, gh: 0.92, tiltX: -0.1, tiltZ: 0.85, scale: 0.92, palette: 'blush', startDelay: 0.19 },
  // Lower-right deep crimson red rose
  { bxTip: 0.26, byTip: 0.06, bzTip: 0.4, bxBase: 0.03, bzBase: 0.04, gx: 0.26, gz: 0.38, gh: 0.88, tiltX: 0.3, tiltZ: 0.82, scale: 0.92, palette: 'crimson', startDelay: 0.21 },
  // Far-right lower mauve-blush rose
  { bxTip: 0.72, byTip: 0.18, bzTip: 0.12, bxBase: 0.06, bzBase: 0.01, gx: 0.68, gz: 0.12, gh: 1.0, tiltX: 0.78, tiltZ: 0.52, scale: 0.86, palette: 'mauve', startDelay: 0.22 },
  // Rear dome filler roses (so rotating to the back looks equally lush & complete!)
  { bxTip: -0.26, byTip: 0.74, bzTip: -0.34, bxBase: -0.02, bzBase: -0.03, gx: -0.26, gz: -0.34, gh: 1.52, tiltX: -0.32, tiltZ: -0.62, scale: 0.96, palette: 'blush', startDelay: 0.16 },
  { bxTip: 0.28, byTip: 0.7, bzTip: -0.34, bxBase: 0.02, bzBase: -0.03, gx: 0.28, gz: -0.34, gh: 1.48, tiltX: 0.35, tiltZ: -0.62, scale: 0.96, palette: 'magenta', startDelay: 0.18 },
  { bxTip: 0.0, byTip: 0.44, bzTip: -0.4, bxBase: 0.0, bzBase: -0.04, gx: 0.0, gz: -0.38, gh: 1.24, tiltX: 0.0, tiltZ: -0.78, scale: 0.98, palette: 'crimson', startDelay: 0.2 },
  { bxTip: -0.56, byTip: 0.42, bzTip: -0.26, bxBase: -0.05, bzBase: -0.02, gx: -0.52, gz: -0.24, gh: 1.22, tiltX: -0.68, tiltZ: -0.48, scale: 0.9, palette: 'pearl', startDelay: 0.22 },
  { bxTip: 0.56, byTip: 0.4, bzTip: -0.26, bxBase: 0.05, bzBase: -0.02, gx: 0.52, gz: -0.24, gh: 1.2, tiltX: 0.68, tiltZ: -0.48, scale: 0.9, palette: 'blush', startDelay: 0.23 },
  // 3 exact top peeking buds matching the photo!
  { bxTip: -0.5, byTip: 1.04, bzTip: -0.04, bxBase: -0.04, bzBase: -0.01, gx: -0.48, gz: -0.06, gh: 1.82, tiltX: -0.3, tiltZ: 0.2, scale: 0.85, palette: 'pearl', startDelay: 0.25, isBud: true },
  { bxTip: 0.48, byTip: 1.0, bzTip: -0.02, bxBase: 0.04, bzBase: -0.01, gx: 0.46, gz: -0.04, gh: 1.78, tiltX: 0.35, tiltZ: 0.22, scale: 0.95, palette: 'magenta', startDelay: 0.27, isBud: true },
  { bxTip: -0.82, byTip: 0.8, bzTip: 0.06, bxBase: -0.05, bzBase: 0.01, gx: -0.76, gz: 0.06, gh: 1.56, tiltX: -0.6, tiltZ: 0.28, scale: 0.82, palette: 'crimson', startDelay: 0.29, isBud: true },
];

function soilHeightAt(x: number, z: number): number {
  return 0.14 * Math.sin(x * 2.1 + 0.35) * Math.cos(z * 1.6 - 0.3) + 0.09 * Math.cos((x + z) * 1.9 - 0.65) - 0.92;
}

function buildSoilStrips(): SoilStrip[] {
  const strips: SoilStrip[] = [];
  const rows = 8;
  const cols = 10;
  for (let ir = 0; ir < rows; ir++) {
    const fz = (ir / (rows - 1)) * 2 - 1;
    for (let ic = 0; ic < cols; ic++) {
      const fx = (ic / (cols - 1)) * 2 - 1;
      const dist = Math.hypot(fx, fz);
      if (dist > 1.06) continue;
      const x = fx * 1.08;
      const z = fz * 0.92;
      const y = soilHeightAt(x, z);
      const nx = soilHeightAt(x - 0.08, z) - soilHeightAt(x + 0.08, z);
      const nz = soilHeightAt(x, z - 0.08) - soilHeightAt(x, z + 0.08);
      const nl = Math.hypot(nx, 0.16, nz) || 1;
      strips.push({
        x,
        y,
        z,
        nx: nx / nl,
        ny: 0.16 / nl,
        nz: nz / nl,
        heightRatio: clamp01(1 - dist),
        text: SOIL_TEXT_CHUNKS[(ir + ic) % SOIL_TEXT_CHUNKS.length],
      });
    }
  }
  return strips;
}

// Crisp pleated white-pink V-collar wrapping paper cone matching the bouquet photo
function buildPleatedPaperStrips(): PaperStrip[] {
  const strips: PaperStrip[] = [];
  const tiers = 7;
  const around = 26;
  for (let ir = 0; ir < tiers; ir++) {
    const v = ir / (tiers - 1);
    const y = lerp(BOUQUET_TIE_Y + 0.05, 0.24, v);
    const baseR = lerp(0.19, 0.72, Math.pow(v, 0.9));
    for (let ic = 0; ic < around; ic++) {
      const a = (ic / around) * Math.PI * 2;
      const wave = Math.sin(a * 8);
      const pleat = 0.5 + 0.5 * wave;
      const r = baseR + wave * lerp(0.012, 0.058, v);
      // Slight triangular flair higher on the left/right edges matching photo silhouette
      const wingLift = Math.pow(Math.abs(Math.cos(a)), 1.6) * 0.14 * v;
      const x = Math.cos(a) * r;
      const z = Math.sin(a) * r;
      // Tangent angled along crisp pleated hatch creases
      const tx = -Math.sin(a) * 0.7 + Math.cos(a) * 0.35;
      const ty = 0.72;
      const tz = Math.cos(a) * 0.7;
      const tl = Math.hypot(tx, ty, tz) || 1;
      const nl = Math.hypot(Math.cos(a), 0.35, Math.sin(a)) || 1;
      strips.push({
        x,
        y: y + wingLift,
        z,
        nx: Math.cos(a) / nl,
        ny: 0.35 / nl,
        nz: Math.sin(a) / nl,
        tx: tx / tl,
        ty: ty / tl,
        tz: tz / tl,
        pleat,
        v,
        text: PAPER_TEXT_CHUNKS[(ir + ic) % PAPER_TEXT_CHUNKS.length],
      });
    }
  }
  return strips;
}

// Wide velvety crimson red satin bow & flowing forked ribbon tails (exact photo style)
function buildCrimsonBowStrips(): RibbonStrip[] {
  const strips: RibbonStrip[] = [];
  // Thick waist band
  for (let row = 0; row < 3; row++) {
    const ry = BOUQUET_TIE_Y + (row - 1) * 0.042;
    const rr = 0.195;
    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * Math.PI * 2;
      strips.push({
        x: Math.cos(a) * rr,
        y: ry,
        z: Math.sin(a) * rr,
        nx: Math.cos(a),
        ny: 0.15,
        nz: Math.sin(a),
        tx: -Math.sin(a),
        ty: 0,
        tz: Math.cos(a),
        role: 'band',
        v: 0,
        text: RIBBON_TEXT_CHUNKS[row % RIBBON_TEXT_CHUNKS.length],
      });
    }
  }

  // Center velvet knot
  strips.push({
    x: 0,
    y: BOUQUET_TIE_Y + 0.01,
    z: 0.24,
    nx: 0,
    ny: 0.2,
    nz: 0.98,
    tx: 1,
    ty: 0,
    tz: 0,
    role: 'knot',
    v: 0.05,
    text: '@@@@',
  });

  // Two wide rounded velvety bow loops
  for (let side = -1; side <= 1; side += 2) {
    for (let row = -1; row <= 1; row++) {
      for (let i = 0; i < 8; i++) {
        const t = (i / 7) * Math.PI * 1.85;
        const flare = 0.5 - 0.5 * Math.cos(t);
        const bx = side * (0.05 + flare * 0.31);
        const by = BOUQUET_TIE_Y + 0.04 + Math.sin(t) * (0.1 + flare * 0.04) + row * 0.032;
        const bz = 0.23 + Math.sin(t * 0.5) * 0.04;
        strips.push({
          x: bx,
          y: by,
          z: bz,
          nx: side * 0.2,
          ny: row * 0.25 + 0.2,
          nz: 0.9,
          tx: side * Math.sin(t) * 0.6,
          ty: Math.cos(t) * 0.6,
          tz: 0,
          role: 'bow',
          v: 0.15 + flare * 0.25,
          text: '#####',
        });
      }
    }
  }

  // Two long tapering diagonal red ribbon tails draping cleanly past the stems
  for (let side = -1; side <= 1; side += 2) {
    for (let i = 0; i < 9; i++) {
      const v = i / 8;
      const tx = side * (0.075 + v * 0.3);
      const ty = BOUQUET_TIE_Y - 0.04 - v * 0.5;
      const tz = 0.23 + Math.sin(v * Math.PI * 0.8) * 0.06;
      strips.push({
        x: tx,
        y: ty,
        z: tz,
        nx: side * 0.2,
        ny: 0.1,
        nz: 0.96,
        tx: side * 0.5,
        ty: -0.86,
        tz: 0,
        role: 'tail',
        v,
        text: i === 8 ? '###' : '#####',
      });
    }
  }
  return strips;
}

function buildHeartCloud(): HeartPoint[] {
  const rand = mulberry32(120623);
  const pts: HeartPoint[] = [];
  const target = 980;
  let attempts = 0;
  const implicit = (x: number, y: number, z: number) => {
    const a = x * x + 2.25 * z * z + y * y - 1;
    return a * a * a - x * x * y * y * y - 0.1125 * z * z * y * y * y;
  };
  while (pts.length < target && attempts < 52000) {
    attempts += 1;
    const theta = rand() * Math.PI * 2;
    const phi = Math.acos(2 * rand() - 1);
    const dx = Math.sin(phi) * Math.cos(theta);
    const dy = Math.cos(phi);
    const dz = Math.sin(phi) * Math.sin(theta);
    let lo = 0;
    let hi = 1.65;
    if (implicit(dx * hi, dy * hi, dz * hi) <= 0) continue;
    for (let i = 0; i < 10; i++) {
      const mid = (lo + hi) * 0.5;
      if (implicit(dx * mid, dy * mid, dz * mid) <= 0) lo = mid;
      else hi = mid;
    }
    const r = lo;
    const x = dx * r;
    const y = dy * r;
    const z = dz * r;
    const eps = 0.025;
    const gx = implicit(x + eps, y, z) - implicit(x - eps, y, z);
    const gy = implicit(x, y + eps, z) - implicit(x, y - eps, z);
    const gz = implicit(x, y, z + eps) - implicit(x, y, z - eps);
    const gl = Math.hypot(gx, gy, gz) || 1;
    pts.push({
      x,
      y,
      z,
      nx: gx / gl,
      ny: gy / gl,
      nz: gz / gl,
      kind: 'heart',
      phase: rand() * Math.PI * 2,
      ch: HEART_RAMP[Math.floor(rand() * HEART_RAMP.length)],
    });
  }
  for (let i = 0; i < 105; i++) {
    const theta = rand() * Math.PI * 2;
    const phi = Math.acos(2 * rand() - 1);
    const rr = 1.28 + rand() * 0.42;
    pts.push({
      x: Math.sin(phi) * Math.cos(theta) * rr,
      y: Math.cos(phi) * rr * 0.92,
      z: Math.sin(phi) * Math.sin(theta) * rr,
      nx: 0,
      ny: 1,
      nz: 0,
      kind: 'spark',
      phase: rand() * Math.PI * 2,
      ch: rand() > 0.5 ? '+' : '.',
    });
  }
  return pts;
}

function buildSparks(seed: number, count: number): SparkPoint[] {
  const rand = mulberry32(seed);
  const colors = ['rgba(255, 224, 240, 1)', 'rgba(244, 63, 94, 1)', 'rgba(244, 114, 182, 1)', 'rgba(255, 245, 248, 1)'];
  return Array.from({ length: count }, (_, i) => {
    const a = rand() * Math.PI * 2;
    const r = 0.65 + rand() * 0.72;
    return {
      baseX: Math.cos(a) * r,
      baseY: -0.2 + rand() * 1.4,
      baseZ: Math.sin(a) * r,
      phase: rand() * Math.PI * 2,
      speed: 0.16 + rand() * 0.24,
      drift: 0.05 + rand() * 0.08,
      ch: rand() > 0.55 ? '✦' : rand() > 0.25 ? '+' : '.',
      color: colors[i % colors.length],
    };
  });
}

// Velvety solid base color for bouquet rosettes (eliminates dark empty gaps!)
function baseColorForRose(palette: RosePalette): string {
  if (palette === 'crimson') return '#450516';
  if (palette === 'magenta') return '#4c0a2a';
  if (palette === 'blush') return '#5c2640';
  if (palette === 'mauve') return '#442636';
  return '#2d242a'; // pearl white dark charcoal velvet core
}

// Authentic petal rim shading matching both Instagram reference screenshots
function textColorForRose(palette: RosePalette, s: number, light: number): string {
  const lum = clamp01(light * 0.48 + s * 0.66);
  if (palette === 'crimson') {
    if (lum > 0.82) return '#ffb4c4';
    if (lum > 0.58) return '#e11d48';
    if (lum > 0.36) return '#9f1239';
    return '#4c0519';
  }
  if (palette === 'magenta') {
    if (lum > 0.82) return '#ffe4f2';
    if (lum > 0.6) return '#f472b6';
    if (lum > 0.38) return '#db2777';
    return '#6b0f3e';
  }
  if (palette === 'blush') {
    if (lum > 0.78) return '#fff1f5';
    if (lum > 0.52) return '#f9a8d4';
    if (lum > 0.32) return '#c46c92';
    return '#5e243e';
  }
  if (palette === 'mauve') {
    if (lum > 0.76) return '#f5d0dc';
    if (lum > 0.48) return '#b8768e';
    return '#4e2636';
  }
  // Pearl white with dramatic charcoal-black spiral center folds (exact match to photo!)
  if (lum > 0.74) return '#ffffff';
  if (lum > 0.5) return '#e8dce2';
  if (lum > 0.3) return '#9c8c98';
  return '#2a2228';
}

const SOIL_STRIPS = buildSoilStrips();
const PAPER_STRIPS = buildPleatedPaperStrips();
const RIBBON_STRIPS = buildCrimsonBowStrips();
const HEART_CLOUD = buildHeartCloud();
const FLORAL_SPARKS = buildSparks(201023, 28);
const ROSE_SPARKS = buildSparks(99123, 30);

// ---------- PRE-BAKED LUSH BOTANICAL SPRITES (built once, GPU-blitted at 60 FPS on Android!) ----------
interface RosePaletteRamp {
  halo: string;
  core: string;
  deep: string;
  mid: string;
  bright: string;
  rim: string;
  ascii: string;
}

const ROSE_PALETTE_RAMPS: Record<RosePalette, RosePaletteRamp> = {
  crimson: {
    halo: 'rgba(225, 29, 72, 0.34)',
    core: '#24020b',
    deep: '#5c071e',
    mid: '#b9123c',
    bright: '#f43f5e',
    rim: '#fecdd3',
    ascii: 'rgba(255, 218, 228, 0.24)',
  },
  magenta: {
    halo: 'rgba(244, 114, 182, 0.36)',
    core: '#2d0419',
    deep: '#7c0f45',
    mid: '#db2777',
    bright: '#f472b6',
    rim: '#fce7f3',
    ascii: 'rgba(255, 232, 245, 0.24)',
  },
  blush: {
    halo: 'rgba(249, 168, 212, 0.32)',
    core: '#3a1426',
    deep: '#873d5e',
    mid: '#d97fa5',
    bright: '#fbcfe8',
    rim: '#fff5f8',
    ascii: 'rgba(255, 246, 250, 0.26)',
  },
  mauve: {
    halo: 'rgba(196, 132, 164, 0.30)',
    core: '#2c1421',
    deep: '#69344c',
    mid: '#a86481',
    bright: '#dfb0c4',
    rim: '#f9e6ee',
    ascii: 'rgba(252, 236, 244, 0.24)',
  },
  pearl: {
    halo: 'rgba(255, 245, 250, 0.32)',
    core: '#1d171c',
    deep: '#4c4048',
    mid: '#b8aab4',
    bright: '#f3ecef',
    rim: '#ffffff',
    ascii: 'rgba(72, 58, 68, 0.26)',
  },
};

const ROSE_SPRITE_CACHE = new Map<string, HTMLCanvasElement>();
const LEAF_SPRITE_CACHE = new Map<number, HTMLCanvasElement>();

function getRoseSprite(palette: RosePalette, isBud: boolean): HTMLCanvasElement | null {
  if (typeof document === 'undefined') return null;
  const key = `${palette}-${isBud ? 'bud' : 'full'}`;
  const existing = ROSE_SPRITE_CACHE.get(key);
  if (existing) return existing;

  const size = isBud ? 112 : 168;
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const g = c.getContext('2d');
  if (!g) return null;

  const ramp = ROSE_PALETTE_RAMPS[palette];
  const cx = size * 0.5;
  const cy = size * 0.5;
  const maxR = size * (isBud ? 0.36 : 0.44);

  // Soft living petal glow halo
  const halo = g.createRadialGradient(cx, cy, maxR * 0.15, cx, cy, size * 0.49);
  halo.addColorStop(0, ramp.halo);
  halo.addColorStop(1, 'rgba(0,0,0,0)');
  g.fillStyle = halo;
  g.beginPath();
  g.arc(cx, cy, size * 0.49, 0, Math.PI * 2);
  g.fill();

  // Bud emerald sepals cradling base
  if (isBud) {
    g.save();
    g.translate(cx, cy + maxR * 0.56);
    for (let s = -1; s <= 1; s++) {
      g.save();
      g.rotate(s * 0.55);
      const sg = g.createLinearGradient(0, 0, 0, -maxR * 0.9);
      sg.addColorStop(0, '#064e3b');
      sg.addColorStop(0.6, '#15803d');
      sg.addColorStop(1, '#4ade80');
      g.fillStyle = sg;
      g.beginPath();
      g.moveTo(0, maxR * 0.36);
      g.quadraticCurveTo(maxR * 0.24, 0, 0, -maxR * 0.65);
      g.quadraticCurveTo(-maxR * 0.24, 0, 0, maxR * 0.36);
      g.closePath();
      g.fill();
      g.restore();
    }
    g.restore();
  }

  // Deep velvety base shadow circle (prevents hollow gaps)
  const baseGrad = g.createRadialGradient(cx, cy, maxR * 0.05, cx, cy, maxR * 0.96);
  baseGrad.addColorStop(0, ramp.core);
  baseGrad.addColorStop(0.42, ramp.deep);
  baseGrad.addColorStop(1, ramp.mid);
  g.fillStyle = baseGrad;
  g.beginPath();
  g.arc(cx, cy, maxR * 0.92, 0, Math.PI * 2);
  g.fill();

  // Sculpted overlapping spiral petals drawn OUTER → INNER for true layered depth
  const petalCount = isBud ? 14 : 34;
  const golden = 2.399963229728653;
  const rand = mulberry32(palette.length * 919 + (isBud ? 13 : 97));

  for (let i = petalCount - 1; i >= 0; i--) {
    const t = i / Math.max(1, petalCount - 1); // 1 = outer wide petal, 0 = tight center whorl
    const ang = i * golden + (rand() - 0.5) * 0.08;
    const dist = maxR * (0.06 + Math.pow(t, 0.88) * 0.52);
    const px = cx + Math.cos(ang) * dist;
    const py = cy + Math.sin(ang) * dist;
    const pw = maxR * lerp(0.18, isBud ? 0.42 : 0.48, Math.pow(t, 0.72));
    const ph = maxR * lerp(0.14, isBud ? 0.30 : 0.34, Math.pow(t, 0.8));

    g.save();
    g.translate(px, py);
    g.rotate(ang + Math.PI * 0.5);

    // Subtle dark drop shadow behind each overlapping petal lip
    g.shadowColor = 'rgba(10, 0, 8, 0.55)';
    g.shadowBlur = lerp(2.5, 6.5, t);
    g.shadowOffsetY = 1.6;

    // Curved heart-notched rose petal shape
    g.beginPath();
    g.moveTo(0, ph * 0.58);
    g.bezierCurveTo(-pw * 0.96, ph * 0.42, -pw * 1.04, -ph * 0.54, -pw * 0.24, -ph * 0.68);
    g.quadraticCurveTo(0, -ph * 0.82, pw * 0.24, -ph * 0.68);
    g.bezierCurveTo(pw * 1.04, -ph * 0.54, pw * 0.96, ph * 0.42, 0, ph * 0.58);
    g.closePath();

    const pg = g.createLinearGradient(0, ph * 0.58, 0, -ph * 0.78);
    pg.addColorStop(0, ramp.core);
    pg.addColorStop(0.32, ramp.deep);
    pg.addColorStop(0.7, t > 0.35 ? ramp.mid : ramp.deep);
    pg.addColorStop(0.92, t > 0.2 ? ramp.bright : ramp.mid);
    pg.addColorStop(1, t > 0.32 ? ramp.rim : ramp.bright);
    g.fillStyle = pg;
    g.fill();

    // Crisp illuminated petal outer edge highlight
    g.shadowColor = 'transparent';
    g.shadowBlur = 0;
    g.strokeStyle = t > 0.28 ? ramp.rim : ramp.bright;
    g.globalAlpha = lerp(0.28, 0.82, t);
    g.lineWidth = lerp(0.7, 1.5, t);
    g.beginPath();
    g.moveTo(-pw * 0.64, -ph * 0.34);
    g.quadraticCurveTo(0, -ph * 0.82, pw * 0.64, -ph * 0.34);
    g.stroke();

    // Delicate digital ASCII grain etched subtly onto outer petals (keeps signature reference vibe!)
    if (t > 0.42 && i % 2 === 0) {
      g.globalAlpha = 1;
      g.fillStyle = ramp.ascii;
      g.font = `700 ${isBud ? 6 : 7}px "JetBrains Mono", ui-monospace, monospace`;
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      g.fillText(i % 4 === 0 ? '####' : '@@@@', 0, -ph * 0.28);
    }

    g.restore();
  }

  // Deep romantic center swirl shadow
  const swirl = g.createRadialGradient(cx, cy, 0, cx, cy, maxR * 0.28);
  swirl.addColorStop(0, ramp.core);
  swirl.addColorStop(0.65, ramp.deep);
  swirl.addColorStop(1, 'rgba(0,0,0,0)');
  g.fillStyle = swirl;
  g.beginPath();
  g.arc(cx, cy, maxR * 0.28, 0, Math.PI * 2);
  g.fill();

  // Tiny fresh dewdrop specular highlight on sunlit outer rim (for full roses)
  if (!isBud) {
    const dx = cx - maxR * 0.36;
    const dy = cy - maxR * 0.4;
    const dew = g.createRadialGradient(dx, dy, 0.4, dx, dy, 4.5);
    dew.addColorStop(0, 'rgba(255, 255, 255, 0.92)');
    dew.addColorStop(0.45, 'rgba(255, 240, 248, 0.45)');
    dew.addColorStop(1, 'rgba(255, 255, 255, 0)');
    g.fillStyle = dew;
    g.beginPath();
    g.arc(dx, dy, 4.5, 0, Math.PI * 2);
    g.fill();
  }

  ROSE_SPRITE_CACHE.set(key, c);
  return c;
}

function getLeafSprite(variant: number): HTMLCanvasElement | null {
  if (typeof document === 'undefined') return null;
  const v = variant % 3;
  const existing = LEAF_SPRITE_CACHE.get(v);
  if (existing) return existing;

  const w = 78;
  const h = 42;
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const g = c.getContext('2d');
  if (!g) return null;

  const palettes = [
    ['#052e1c', '#0f5c35', '#22c55e', '#86efac'], // deep lush emerald
    ['#063b24', '#15803d', '#34d399', '#a7f3d0'], // vibrant jade
    ['#0d3b20', '#1e7a34', '#4ade80', '#bbf7d0'], // sunlit fresh green
  ];
  const [dark, mid, bright, vein] = palettes[v];

  g.save();
  g.translate(6, h * 0.5);

  // Realistic pointed rose leaf silhouette
  g.beginPath();
  g.moveTo(0, 0);
  g.bezierCurveTo(18, -19, 44, -18, 66, 0);
  g.bezierCurveTo(44, 18, 18, 19, 0, 0);
  g.closePath();

  const lg = g.createLinearGradient(0, -16, 60, 14);
  lg.addColorStop(0, dark);
  lg.addColorStop(0.42, mid);
  lg.addColorStop(0.84, bright);
  lg.addColorStop(1, vein);
  g.fillStyle = lg;
  g.fill();

  // Soft sunlit edge rim
  g.strokeStyle = 'rgba(187, 247, 208, 0.55)';
  g.lineWidth = 1;
  g.stroke();

  // Central midrib & delicate side veins
  g.strokeStyle = 'rgba(209, 250, 229, 0.58)';
  g.lineWidth = 1.2;
  g.beginPath();
  g.moveTo(2, 0);
  g.quadraticCurveTo(32, -1.5, 62, 0);
  g.stroke();

  g.strokeStyle = 'rgba(167, 243, 208, 0.34)';
  g.lineWidth = 0.85;
  for (let i = 1; i <= 4; i++) {
    const vx = i * 11 + 4;
    const span = i === 4 ? 5 : 9;
    g.beginPath();
    g.moveTo(vx, 0);
    g.lineTo(vx + 7, -span);
    g.moveTo(vx, 0);
    g.lineTo(vx + 7, span);
    g.stroke();
  }
  g.restore();

  LEAF_SPRITE_CACHE.set(v, c);
  return c;
}

// Foliage collar leaves tucked around the roses, paper wrap & bow (eliminates dry bare look!)
const BOUQUET_COLLAR_LEAVES: Array<{
  x: number;
  y: number;
  z: number;
  angle: number;
  scale: number;
  variant: number;
  roseIdx: number;
}> = [
  // Lush green leaves peeking behind/around the outer rose dome
  { x: -0.78, y: 0.44, z: 0.04, angle: -2.65, scale: 1.05, variant: 0, roseIdx: 4 },
  { x: -0.74, y: 0.72, z: -0.02, angle: -2.25, scale: 0.92, variant: 2, roseIdx: 1 },
  { x: -0.34, y: 0.96, z: -0.1, angle: -1.9, scale: 0.88, variant: 1, roseIdx: 0 },
  { x: 0.3, y: 0.94, z: -0.08, angle: -1.25, scale: 0.9, variant: 0, roseIdx: 0 },
  { x: 0.76, y: 0.72, z: -0.04, angle: -0.82, scale: 0.96, variant: 2, roseIdx: 5 },
  { x: 0.82, y: 0.42, z: 0.04, angle: -0.45, scale: 1.05, variant: 1, roseIdx: 5 },
  { x: -0.78, y: 0.14, z: 0.14, angle: 2.85, scale: 0.86, variant: 1, roseIdx: 8 },
  { x: 0.78, y: 0.14, z: 0.12, angle: 0.3, scale: 0.88, variant: 0, roseIdx: 11 },
  // Fresh collar leaves flaring gracefully beneath the pleated paper & bow!
  { x: -0.22, y: -0.4, z: 0.14, angle: 2.6, scale: 0.96, variant: 2, roseIdx: 6 },
  { x: 0.22, y: -0.4, z: 0.14, angle: 0.54, scale: 0.96, variant: 1, roseIdx: 7 },
  { x: -0.16, y: -0.58, z: 0.08, angle: 2.38, scale: 0.82, variant: 0, roseIdx: 8 },
  { x: 0.16, y: -0.58, z: 0.08, angle: 0.76, scale: 0.82, variant: 2, roseIdx: 11 },
];

function buildFloatingPetals(seed: number, count: number): BouquetPetalFloat[] {
  const rand = mulberry32(seed);
  const colors = ['#fda4af', '#f9a8d4', '#fff1f5', '#f472b6', '#fecdd3'];
  return Array.from({ length: count }, (_, i) => {
    const a = rand() * Math.PI * 2;
    const r = 0.72 + rand() * 0.56;
    return {
      baseX: Math.cos(a) * r,
      baseY: -0.15 + rand() * 1.25,
      baseZ: Math.sin(a) * r * 0.6,
      phase: rand() * Math.PI * 2,
      speed: 0.12 + rand() * 0.16,
      sway: 0.07 + rand() * 0.1,
      size: 4.5 + rand() * 4.5,
      rotSpeed: (rand() > 0.5 ? 1 : -1) * (0.9 + rand() * 1.4),
      color: colors[i % colors.length],
    };
  });
}

const BOUQUET_FLOATING_PETALS = buildFloatingPetals(55219, 11);

function evalBouquetStem(
  spec: BouquetRoseSpec,
  u: number,
  growFrac: number,
  gatherT: number,
  springX: number,
  springZ: number,
  breeze: number
): Vec3 {
  const uu = u * growFrac;
  const soilY = soilHeightAt(spec.gx, spec.gz);
  const gy = soilY + uu * spec.gh;
  const yB = lerp(BOUQUET_STEM_BOTTOM_Y, spec.byTip, uu);
  const tieU = (BOUQUET_TIE_Y - BOUQUET_STEM_BOTTOM_Y) / Math.max(0.2, spec.byTip - BOUQUET_STEM_BOTTOM_Y);
  let bx = 0;
  let bz = 0;
  if (uu <= tieU) {
    const k = clamp01(uu / Math.max(0.05, tieU));
    bx = lerp(-spec.bxTip * 0.22, spec.bxBase, k);
    bz = lerp(-spec.bzTip * 0.22, spec.bzBase, k);
  } else {
    const k = clamp01((uu - tieU) / Math.max(0.05, 1 - tieU));
    const ek = k * (0.68 + 0.32 * k);
    bx = lerp(spec.bxBase, spec.bxTip, ek);
    bz = lerp(spec.bzBase, spec.bzTip, ek);
  }

  const flex =
    gatherT > 0.2
      ? uu <= tieU
        ? -0.1 * Math.pow(Math.max(0, 1 - uu / Math.max(0.05, tieU)), 1.3)
        : Math.pow((uu - tieU) / Math.max(0.05, 1 - tieU), 1.6)
      : uu * uu;
  const arcDip = Math.min(0.11, (springX * springX + springZ * springZ) * 0.3) * Math.max(0, flex);
  return {
    x: lerp(spec.gx, bx, gatherT) + (springX + breeze) * flex,
    y: lerp(gy, yB, gatherT) - arcDip,
    z: lerp(spec.gz, bz, gatherT) + (springZ + breeze * 0.4) * flex,
  };
}

// Cute mini thumbnail preview matching the exact dense look of the big squares
const MiniSculpturePreview: React.FC<{ kind: FlowerMode }> = ({ kind }) => {
  const ref = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const size = 70;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = size * dpr;
    canvas.height = size * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    ctx.fillStyle = '#040008';
    ctx.fillRect(0, 0, size, size);

    const glow = ctx.createRadialGradient(size * 0.5, size * 0.42, 2, size * 0.5, size * 0.5, size * 0.58);
    glow.addColorStop(0, kind === 'buque' ? 'rgba(244, 114, 182, 0.38)' : 'rgba(236, 72, 153, 0.45)');
    glow.addColorStop(1, 'rgba(4, 0, 8, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, size, size);

    const cx = size * 0.5;
    const cy = kind === 'buque' ? size * 0.56 : size * 0.52;
    const unit = kind === 'buque' ? size * 0.38 : size * 0.42;
    const focal = 3.2;
    const cosY = Math.cos(0.14);
    const sinY = Math.sin(0.14);
    const cosP = Math.cos(kind === 'buque' ? -0.1 : -0.34);
    const sinP = Math.sin(kind === 'buque' ? -0.1 : -0.34);

    const proj = (x: number, y: number, z: number) => {
      const x1 = x * cosY + z * sinY;
      const z1 = -x * sinY + z * cosY;
      const y2 = y * cosP - z1 * sinP;
      const z2 = y * sinP + z1 * cosP;
      const p = focal / Math.max(0.8, focal - z2);
      return { sx: cx + x1 * unit * p, sy: cy - y2 * unit * p, z: z2, p };
    };

    if (kind === 'rosa') {
      // Stem
      ctx.strokeStyle = '#22c55e';
      ctx.lineWidth = 2.6;
      const pTop = proj(0, 0.08, 0);
      const pBot = proj(0, -0.92, 0);
      ctx.beginPath();
      ctx.moveTo(pTop.sx, pTop.sy);
      ctx.lineTo(pBot.sx, pBot.sy);
      ctx.stroke();

      // Leaves
      for (let i = 0; i < HERO_ROSE_LEAVES.length; i += 2) {
        const lf = HERO_ROSE_LEAVES[i];
        const q = proj(lf.x * 0.9, lf.y * 0.9 + 0.08, lf.z * 0.9);
        ctx.fillStyle = lf.edge > 0.55 ? '#6ee7b7' : '#15803d';
        ctx.fillRect(q.sx - 2, q.sy - 1.5, 4, 3);
      }

      // Layered pink-crimson rose petals
      const sorted = HERO_ROSE_STRIPS.filter((_, idx) => idx % 2 === 0)
        .map((pt) => ({ ...proj(pt.x * 0.9, pt.y * 0.9 + 0.14, pt.z * 0.9), c: textColorForRose('magenta', pt.s, 0.72) }))
        .sort((a, b) => a.z - b.z);
      for (let i = 0; i < sorted.length; i++) {
        const d = sorted[i];
        ctx.fillStyle = d.c;
        ctx.beginPath();
        ctx.arc(d.sx, d.sy, 2.2 * d.p, 0, Math.PI * 2);
        ctx.fill();
      }
    } else {
      // Stems
      ctx.lineWidth = 1.6;
      BOUQUET_ROSES.forEach((spec) => {
        const a = evalBouquetStem(spec, 0, 1, 1, 0, 0, 0);
        const b = evalBouquetStem(spec, 0.48, 1, 1, 0, 0, 0);
        const pa = proj(a.x * 0.92, a.y * 0.92, a.z * 0.92);
        const pb = proj(b.x * 0.92, b.y * 0.92, b.z * 0.92);
        ctx.strokeStyle = '#22c55e';
        ctx.beginPath();
        ctx.moveTo(pa.sx, pa.sy);
        ctx.lineTo(pb.sx, pb.sy);
        ctx.stroke();
      });

      // Lush green leaves peeking behind & flanking bow
      const leafSprite = getLeafSprite(1);
      if (leafSprite) {
        for (const [lx, ly, la, ls] of [
          [-0.7, 0.42, -2.55, 0.42],
          [0.7, 0.42, -0.58, 0.42],
          [-0.26, -0.36, 2.55, 0.36],
          [0.26, -0.36, 0.58, 0.36],
        ] as const) {
          const lp = proj(lx * 0.9, ly * 0.9, 0.06);
          ctx.save();
          ctx.translate(lp.sx, lp.sy);
          ctx.rotate(la);
          const lw = 38 * ls * lp.p;
          const lh = 20 * ls * lp.p;
          ctx.drawImage(leafSprite, 0, -lh * 0.5, lw, lh);
          ctx.restore();
        }
      }

      // Pleated white-blush wrapping cone
      const pL = proj(-0.68, 0.25, 0.08);
      const pR = proj(0.68, 0.25, 0.08);
      const pBL = proj(-0.19, -0.32, 0.12);
      const pBR = proj(0.19, -0.32, 0.12);
      const coneG = ctx.createLinearGradient(pL.sx, pL.sy, pR.sx, pR.sy);
      coneG.addColorStop(0, '#c29aae');
      coneG.addColorStop(0.28, '#fff2f7');
      coneG.addColorStop(0.55, '#e8cbd6');
      coneG.addColorStop(0.82, '#fce7f0');
      coneG.addColorStop(1, '#9d7488');
      ctx.fillStyle = coneG;
      ctx.beginPath();
      ctx.moveTo(pL.sx, pL.sy);
      ctx.lineTo(pR.sx, pR.sy);
      ctx.lineTo(pBR.sx, pBR.sy);
      ctx.lineTo(pBL.sx, pBL.sy);
      ctx.closePath();
      ctx.fill();

      // Crimson red velvet bow
      const pBow = proj(0, -0.3, 0.24);
      ctx.fillStyle = '#be123c';
      ctx.beginPath();
      ctx.ellipse(pBow.sx - 6.5, pBow.sy, 7, 4.2, -0.25, 0, Math.PI * 2);
      ctx.ellipse(pBow.sx + 6.5, pBow.sy, 7, 4.2, 0.25, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#fb7185';
      ctx.beginPath();
      ctx.arc(pBow.sx, pBow.sy, 2.8, 0, Math.PI * 2);
      ctx.fill();

      // Pre-baked lush sculpted rose sprites matching the real bouquet colors
      const roses = BOUQUET_ROSES.map((r) => ({ ...proj(r.bxTip * 0.92, r.byTip * 0.92, r.bzTip * 0.92), r }))
        .sort((a, b) => a.z - b.z);
      roses.forEach(({ sx, sy, p, r }) => {
        const sprite = getRoseSprite(r.palette, Boolean(r.isBud));
        const d = (r.isBud ? 9.5 : 17.5) * r.scale * p;
        if (sprite) {
          ctx.drawImage(sprite, sx - d * 0.5, sy - d * 0.5, d, d);
        }
      });
    }
  }, [kind]);

  return <canvas ref={ref} aria-hidden="true" className="w-full h-full block rounded-[14px]" />;
};

interface RotatableAsciiArtBoxProps {
  className?: string;
}

export const RotatableAsciiArtBox: React.FC<RotatableAsciiArtBoxProps> = ({
  className = '',
}) => {
  const prefersReducedMotion = Boolean(useReducedMotion());

  // ---------- 1. TOP SQUARE: BUQUÊ (default) ↔ ROSA ----------
  const [flowerMode, setFlowerMode] = useState<FlowerMode>('buque');
  const flowerModeRef = useRef<FlowerMode>('buque');
  flowerModeRef.current = flowerMode;

  const flowerContainerRef = useRef<HTMLDivElement | null>(null);
  const flowerCanvasRef = useRef<HTMLCanvasElement | null>(null);

  const growthRef = useRef<number>(prefersReducedMotion ? 1 : 0.04);
  const viewingBouquetRef = useRef<boolean>(false);
  const resetTimerRef = useRef<number | null>(null);

  const flowerRotRef = useRef({
    yaw: 0.08,
    pitch: -0.08,
    velYaw: 0,
    velPitch: 0,
    dragging: false,
    lastX: 0,
    lastY: 0,
    pointerId: -1,
    lastInteractMs: 0,
    resetting: false,
  });

  const bouquetSpringsRef = useRef(
    BOUQUET_ROSES.map((spec, idx) => ({
      sx: 0,
      sz: 0,
      vx: 0,
      vz: 0,
      stiffness: spec.isBud ? 42 : 28 + (idx % 4) * 4,
      damping: spec.isBud ? 3.1 : 3.5 + (idx % 3) * 0.3,
      flexMul: spec.isBud ? 1.3 : 0.85 + (idx % 4) * 0.12,
    }))
  );
  const ribbonSpringRef = useRef({ sx: 0, sz: 0, vx: 0, vz: 0 });
  const singleRoseSpringRef = useRef({ sx: 0, sz: 0, vx: 0, vz: 0 });

  // ---------- 2. BOTTOM SQUARE: CORAÇÃO (independent) ----------
  const heartContainerRef = useRef<HTMLDivElement | null>(null);
  const heartCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const heartRotRef = useRef({
    yaw: 0.18,
    pitch: -0.12,
    velYaw: 0,
    velPitch: 0,
    dragging: false,
    lastX: 0,
    lastY: 0,
    pointerId: -1,
    lastInteractMs: 0,
    resetting: false,
  });
  const heartSpringRef = useRef({ sx: 0, sy: 0, sz: 0, vx: 0, vy: 0, vz: 0 });

  const toggleFlowerMode = () => {
    setFlowerMode((prev) => (prev === 'buque' ? 'rosa' : 'buque'));
  };

  useEffect(() => {
    flowerRotRef.current.resetting = true;
    flowerRotRef.current.velYaw = 0;
    flowerRotRef.current.velPitch = 0;
  }, [flowerMode]);

  const resetFlowerView = () => {
    flowerRotRef.current.resetting = true;
    flowerRotRef.current.velYaw = 0;
    flowerRotRef.current.velPitch = 0;
  };

  const resetHeartView = () => {
    heartRotRef.current.resetting = true;
    heartRotRef.current.velYaw = 0;
    heartRotRef.current.velPitch = 0;
  };

  useEffect(() => {
    if (prefersReducedMotion) growthRef.current = 1;
  }, [prefersReducedMotion]);

  useEffect(() => {
    return () => {
      if (resetTimerRef.current !== null) {
        window.clearTimeout(resetTimerRef.current);
        resetTimerRef.current = null;
      }
    };
  }, []);

  // ===== EFFECT 1: TOP FLORAL SQUARE (Faithful OBJECT_006 Bouquet & OBJECT_001 Digital Rose) =====
  useEffect(() => {
    const canvas = flowerCanvasRef.current;
    const container = flowerContainerRef.current;
    if (!canvas || !container) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    let disposed = false;
    let isVisible = false;
    let width = 360;
    let height = 360;

    const clearResetTimer = () => {
      if (resetTimerRef.current !== null) {
        window.clearTimeout(resetTimerRef.current);
        resetTimerRef.current = null;
      }
    };

    const updateViewing = () => {
      const activeBouquet = isVisible && !document.hidden && flowerModeRef.current === 'buque';
      if (activeBouquet) {
        clearResetTimer();
        viewingBouquetRef.current = true;
      } else {
        viewingBouquetRef.current = false;
        if (!prefersReducedMotion && resetTimerRef.current === null) {
          resetTimerRef.current = window.setTimeout(() => {
            growthRef.current = 0.04;
            resetTimerRef.current = null;
          }, RESET_HIDDEN_MS);
        }
      }
    };

    const drawList: DrawItem[] = [];

    const resize = () => {
      const rect = container.getBoundingClientRect();
      const s = Math.max(220, Math.round(rect.width || 340));
      width = s;
      height = s;
      const dpr = Math.min(window.devicePixelRatio || 1, window.innerWidth < 768 ? 1.5 : 2);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();

    const ro = new ResizeObserver(resize);
    ro.observe(container);

    const io = new IntersectionObserver(
      (entries) => {
        isVisible = Boolean(entries[0]?.isIntersecting);
        updateViewing();
        if (isVisible && !disposed && !document.hidden) {
          window.cancelAnimationFrame(rafId);
          lastNow = performance.now();
          rafId = window.requestAnimationFrame(render);
        }
      },
      { threshold: 0.16 }
    );
    io.observe(container);

    const onVisibility = () => {
      updateViewing();
      if (!document.hidden && isVisible && !disposed) {
        window.cancelAnimationFrame(rafId);
        lastNow = performance.now();
        rafId = window.requestAnimationFrame(render);
      }
    };
    document.addEventListener('visibilitychange', onVisibility);

    const rectNow = container.getBoundingClientRect();
    isVisible = rectNow.bottom > 40 && rectNow.top < window.innerHeight - 40;
    updateViewing();

    let lastNow = performance.now();

    const projVec = (
      x: number,
      y: number,
      z: number,
      cosY: number,
      sinY: number,
      cosP: number,
      sinP: number,
      cx: number,
      cy: number,
      unitScale: number,
      focal: number
    ) => {
      const rx1 = x * cosY + z * sinY;
      const rz1 = -x * sinY + z * cosY;
      const ry2 = y * cosP - rz1 * sinP;
      const rz2 = y * sinP + rz1 * cosP;
      const dist = focal - rz2;
      if (dist < 0.72) return null;
      const persp = focal / dist;
      return { sx: cx + rx1 * unitScale * persp, sy: cy - ry2 * unitScale * persp, sz: rz2, persp };
    };

    const render = (now: number) => {
      if (disposed || (!isVisible && !prefersReducedMotion) || document.hidden) return;
      const dt = Math.min(0.05, Math.max(0.001, (now - lastNow) * 0.001));
      lastNow = now;
      const t = now * 0.001;
      const rot = flowerRotRef.current;
      const activeMode = flowerModeRef.current;

      // Auto-grow bouquet while viewed; stays open until left unseen for 3s
      if (activeMode === 'buque' && viewingBouquetRef.current && !prefersReducedMotion) {
        if (growthRef.current < 1) {
          growthRef.current = Math.min(1, growthRef.current + dt / GROW_SECONDS);
        }
      }

      const prevYawVel = rot.velYaw;
      const defaultPitch = activeMode === 'rosa' ? -0.34 : -0.09;
      if (rot.resetting) {
        const k = 1 - Math.exp(-8 * dt);
        rot.yaw += (0 - rot.yaw) * k;
        rot.pitch += (defaultPitch - rot.pitch) * k;
        if (Math.abs(rot.yaw) < 0.008 && Math.abs(rot.pitch - defaultPitch) < 0.008) {
          rot.yaw = 0;
          rot.pitch = defaultPitch;
          rot.resetting = false;
        }
      } else if (!rot.dragging) {
        rot.yaw += rot.velYaw * dt;
        rot.pitch += rot.velPitch * dt;
        const damp = Math.exp(-4.2 * dt);
        rot.velYaw *= damp;
        rot.velPitch *= damp;
        if (Math.abs(rot.velYaw) < 0.005) rot.velYaw = 0;
        if (Math.abs(rot.velPitch) < 0.005) rot.velPitch = 0;
        if (!prefersReducedMotion && now - rot.lastInteractMs > 2600) {
          rot.yaw += dt * 0.24;
        }
      }

      if (rot.yaw > Math.PI * 2 || rot.yaw < -Math.PI * 2) rot.yaw %= Math.PI * 2;
      if (rot.pitch > Math.PI * 2 || rot.pitch < -Math.PI * 2) rot.pitch %= Math.PI * 2;

      const stepDt = Math.min(0.033, dt);
      const yawAccel = (rot.velYaw - prevYawVel) / Math.max(0.008, stepDt);
      const spinCent = Math.min(2.4, Math.abs(rot.velYaw) * 0.22);
      const bSprings = bouquetSpringsRef.current;

      if (!prefersReducedMotion) {
        for (let i = 0; i < bSprings.length; i++) {
          const sp = bSprings[i];
          const spec = BOUQUET_ROSES[i];
          const rl = Math.hypot(spec.bxTip, spec.bzTip) || 1;
          sp.vx += (((spec.bxTip / rl) * spinCent * 0.12 * sp.flexMul - sp.sx) * sp.stiffness - sp.vx * sp.damping - spec.bzTip * yawAccel * 0.006 * sp.flexMul) * stepDt;
          sp.vz += (((spec.bzTip / rl) * spinCent * 0.12 * sp.flexMul - sp.sz) * sp.stiffness - sp.vz * sp.damping + spec.bxTip * yawAccel * 0.006 * sp.flexMul) * stepDt;
          sp.sx += sp.vx * stepDt;
          sp.sz += sp.vz * stepDt;
          const m = Math.hypot(sp.sx, sp.sz);
          if (m > 0.34) {
            sp.sx = (sp.sx / m) * 0.34;
            sp.sz = (sp.sz / m) * 0.34;
          }
        }
        const rSp = ribbonSpringRef.current;
        rSp.vx += (-rSp.sx * 22 - rSp.vx * 2.8 - yawAccel * 0.007) * stepDt;
        rSp.vz += (-rSp.sz * 22 - rSp.vz * 2.8 + spinCent * 0.12) * stepDt;
        rSp.sx += rSp.vx * stepDt;
        rSp.sz += rSp.vz * stepDt;

        const sr = singleRoseSpringRef.current;
        sr.vx += (-sr.sx * 26 - sr.vx * 3.1) * stepDt;
        sr.vz += (-sr.sz * 26 - sr.vz * 3.1) * stepDt;
        sr.sx += sr.vx * stepDt;
        sr.sz += sr.vz * stepDt;
      }

      const cosY = Math.cos(rot.yaw);
      const sinY = Math.sin(rot.yaw);
      const cosP = Math.cos(rot.pitch);
      const sinP = Math.sin(rot.pitch);

      // Pitch-black studio backdrop matching the reference screenshots!
      ctx.fillStyle = '#030006';
      ctx.fillRect(0, 0, width, height);

      const g = growthRef.current;
      const bgGlow = ctx.createRadialGradient(width * 0.5, height * 0.42, width * 0.02, width * 0.5, height * 0.48, width * 0.58);
      if (activeMode === 'rosa') {
        bgGlow.addColorStop(0, 'rgba(236, 72, 153, 0.24)');
        bgGlow.addColorStop(0.45, 'rgba(131, 24, 67, 0.12)');
        bgGlow.addColorStop(1, 'rgba(3, 0, 6, 0)');
      } else {
        const roseHalo = smoothstep(0.32, 0.9, g);
        bgGlow.addColorStop(0, `rgba(244, 114, 182, ${(0.06 + roseHalo * 0.22).toFixed(3)})`);
        bgGlow.addColorStop(0.5, `rgba(159, 18, 57, ${(0.04 + roseHalo * 0.12).toFixed(3)})`);
        bgGlow.addColorStop(1, 'rgba(3, 0, 6, 0)');
      }
      ctx.fillStyle = bgGlow;
      ctx.fillRect(0, 0, width, height);

      const cx = width * 0.5;
      const focal = 3.25;
      drawList.length = 0;

      if (activeMode === 'rosa') {
        // ===== OBJECT_001 // DIGITAL ROSE (dense flowing oriented code ribbons) =====
        const sr = singleRoseSpringRef.current;
        const breeze = prefersReducedMotion ? 0 : Math.sin(t * 1.1) * 0.028;
        const swayX = sr.sx + breeze;
        const swayZ = sr.sz + breeze * 0.4;
        const unitScale = width * 0.49;
        const cy = height * 0.52;
        const txtSize = Math.max(5.8, Math.min(8.6, width * 0.0205));

        // Solid glowing emerald stem
        for (let i = 0; i < 14; i++) {
          const u0 = i / 14;
          const u1 = (i + 1) / 14;
          const p0 = projVec(swayX * u0 * u0, lerp(-0.92, 0.08, u0), swayZ * u0 * u0, cosY, sinY, cosP, sinP, cx, cy, unitScale, focal);
          const p1 = projVec(swayX * u1 * u1, lerp(-0.92, 0.08, u1), swayZ * u1 * u1, cosY, sinY, cosP, sinP, cx, cy, unitScale, focal);
          if (!p0 || !p1) continue;
          drawList.push({
            sx: p0.sx,
            sy: p0.sy,
            ex: p1.sx,
            ey: p1.sy,
            sz: p0.sz - 0.04,
            color: i > 8 ? '#6ee7b7' : '#10b981',
            text: '',
            size: Math.max(4, width * 0.022 * p0.persp),
            alpha: 0.92,
            angle: 0,
            kind: 'stem',
          });
          // Green flowing text overlaid on stem
          drawList.push({
            sx: p0.sx,
            sy: p0.sy,
            sz: p0.sz + 0.01,
            color: i % 2 === 0 ? '#a7f3d0' : '#34d399',
            text: i % 2 === 0 ? 'stem(y)' : 'amor(t)',
            size: txtSize * 0.95 * p0.persp,
            alpha: 0.92,
            angle: Math.atan2(p1.sy - p0.sy, p1.sx - p0.sx),
            kind: 'text',
          });
        }

        // Two lush serrated leaves with flowing oriented code text
        for (let i = 0; i < HERO_ROSE_LEAVES.length; i++) {
          const lf = HERO_ROSE_LEAVES[i];
          const flex = clamp01((lf.y + 0.92) / 1.0);
          const px = lf.x + swayX * flex * 0.85;
          const pz = lf.z + swayZ * flex * 0.85;
          const p = projVec(px, lf.y, pz, cosY, sinY, cosP, sinP, cx, cy, unitScale, focal);
          const p2 = projVec(px + lf.tx * 0.08, lf.y + lf.ty * 0.08, pz + lf.tz * 0.08, cosY, sinY, cosP, sinP, cx, cy, unitScale, focal);
          if (!p || !p2) continue;
          const rnx = lf.nx * cosY + lf.nz * sinY;
          const rnz = -lf.nx * sinY + lf.nz * cosY;
          const light = clamp01(rnx * 0.25 + lf.ny * 0.6 + rnz * 0.7);
          const df = clamp01((p.sz + 1.4) / 2.7);
          drawList.push({
            sx: p.sx,
            sy: p.sy,
            sz: p.sz,
            color: lf.edge > 0.6 || light > 0.68 ? '#6ee7b7' : light > 0.42 ? '#10b981' : '#065f46',
            bgColor: '#04261c',
            text: lf.text,
            size: txtSize * p.persp,
            alpha: 0.62 + df * 0.38,
            angle: Math.atan2(p2.sy - p.sy, p2.sx - p.sx),
            glow: lf.edge > 0.6 ? 5 : 0,
            kind: 'text',
          });
        }

        // Dense overlapping crimson/magenta text-ribbon petals (solid velvety shadows + glowing pink rims!)
        for (let i = 0; i < HERO_ROSE_STRIPS.length; i++) {
          const st = HERO_ROSE_STRIPS[i];
          const px = st.x + swayX;
          const py = st.y + 0.14;
          const pz = st.z + swayZ;
          const p = projVec(px, py, pz, cosY, sinY, cosP, sinP, cx, cy, unitScale, focal);
          const p2 = projVec(px + st.tx * 0.08, py + st.ty * 0.08, pz + st.tz * 0.08, cosY, sinY, cosP, sinP, cx, cy, unitScale, focal);
          if (!p || !p2) continue;

          const rnx1 = st.nx * cosY + st.nz * sinY;
          const rnz1 = -st.nx * sinY + st.nz * cosY;
          const rny2 = st.ny * cosP - rnz1 * sinP;
          const rnz2 = st.ny * sinP + rnz1 * cosP;
          const light = Math.max(0, rnx1 * -0.35 + rny2 * 0.55 + rnz2 * 0.78);
          const df = clamp01((p.sz + 1.45) / 2.75);

          // Soft dark velvet petal under-disc so there are ZERO sparse gaps!
          drawList.push({
            sx: p.sx,
            sy: p.sy,
            sz: p.sz - 0.015,
            color: st.s > 0.7 ? '#4a0724' : '#1b020c',
            text: '',
            size: 0,
            radius: Math.max(4.5, width * 0.025 * p.persp),
            alpha: 0.72,
            angle: 0,
            kind: 'disc',
          });

          const rimGlow = st.s > 0.78 && light > 0.45 ? 7 : 0;
          drawList.push({
            sx: p.sx,
            sy: p.sy,
            sz: p.sz,
            color: textColorForRose('magenta', st.s, light),
            text: st.text,
            size: txtSize * (0.94 + st.s * 0.2) * p.persp,
            alpha: (0.64 + df * 0.36) * (0.78 + st.s * 0.22),
            angle: Math.atan2(p2.sy - p.sy, p2.sx - p.sx),
            glow: rimGlow,
            kind: 'text',
          });
        }

        // Subtle floating ruby/pink sparks around the rose
        for (let i = 0; i < ROSE_SPARKS.length; i++) {
          const sk = ROSE_SPARKS[i];
          const fy = prefersReducedMotion ? 0 : ((t * sk.speed + sk.phase) % 0.72) - 0.34;
          const fx = prefersReducedMotion ? 0 : Math.sin(t * 1.1 + sk.phase) * sk.drift;
          const p = projVec(sk.baseX + fx, sk.baseY + fy, sk.baseZ, cosY, sinY, cosP, sinP, cx, cy, unitScale, focal);
          if (!p) continue;
          const tw = prefersReducedMotion ? 0.6 : 0.32 + 0.68 * Math.sin(t * 2.5 + sk.phase);
          drawList.push({
            sx: p.sx,
            sy: p.sy,
            sz: p.sz,
            color: sk.color,
            text: sk.ch,
            size: Math.max(6, width * 0.022 * p.persp),
            alpha: tw * 0.75,
            angle: 0,
            kind: 'text',
          });
        }
      } else {
        // ===== OPTIMIZED LUSH LIVING BOUQUET (pre-baked sculpted roses + rich foliage collar + volumetric wrap + velvet bow + curved stems) =====
        const gatherT = smoothstep(0.54, 0.85, g);
        const paperAlpha = smoothstep(0.62, 0.88, g);
        const ribbonAlpha = smoothstep(0.72, 0.94, g);
        const breath = prefersReducedMotion ? 1 : 1 + Math.sin(t * 1.35) * 0.018 * paperAlpha;
        const unitScale = width * lerp(0.41, 0.51, gatherT) * breath;
        const cy = height * 0.55;
        const rSp = ribbonSpringRef.current;

        // 1) Warm velvety soil mound cushion (smooth soft organic dome, no harsh stick-text!)
        const soilCenter = projVec(0, -0.94, 0, cosY, sinY, cosP, sinP, cx, cy, unitScale, focal);
        if (soilCenter) {
          const soilW = unitScale * 0.95 * soilCenter.persp;
          const soilH = unitScale * 0.22 * soilCenter.persp;
          const sg = ctx.createRadialGradient(
            soilCenter.sx,
            soilCenter.sy - soilH * 0.25,
            soilW * 0.08,
            soilCenter.sx,
            soilCenter.sy,
            soilW
          );
          sg.addColorStop(0, 'rgba(138, 92, 76, 0.65)');
          sg.addColorStop(0.5, 'rgba(66, 38, 36, 0.55)');
          sg.addColorStop(1, 'rgba(3, 0, 6, 0)');
          ctx.fillStyle = sg;
          ctx.beginPath();
          ctx.ellipse(soilCenter.sx, soilCenter.sy + 4, soilW, soilH, 0, 0, Math.PI * 2);
          ctx.fill();
        }

        // Precompute rose tip positions & growth factors once
        const roseTips: Array<{
          pos: Vec3;
          pBase: Vec3;
          pMid: Vec3;
          bloomT: number;
          budT: number;
          gf: number;
        }> = [];
        for (let ri = 0; ri < BOUQUET_ROSES.length; ri++) {
          const spec = BOUQUET_ROSES[ri];
          const gf = smoothstep(0.02 + spec.startDelay * 0.42, 0.38 + spec.startDelay * 0.4, g);
          const budT = smoothstep(0.24 + spec.startDelay * 0.34, 0.5 + spec.startDelay * 0.28, g);
          const bloomT = smoothstep(0.38 + spec.startDelay * 0.32, 0.78 + spec.startDelay * 0.22, g);
          const sp = bSprings[ri];
          const br = prefersReducedMotion ? 0 : Math.sin(t * 1.25 + ri * 0.7) * 0.026;
          const pBase = evalBouquetStem(spec, 0, Math.max(0.01, gf), gatherT, sp.sx, sp.sz, br);
          const pMid = evalBouquetStem(spec, 0.5, Math.max(0.01, gf), gatherT, sp.sx, sp.sz, br);
          const tip = evalBouquetStem(spec, 1, Math.max(0.01, gf), gatherT, sp.sx, sp.sz, br);
          roseTips.push({ pos: tip, pBase, pMid, bloomT, budT, gf });
        }

        // 2) Living curved emerald stems with dual-pass cylindrical shading (zero dry straight sticks!)
        const stemsProj: Array<{
          s0: { sx: number; sy: number; sz: number; persp: number };
          sM: { sx: number; sy: number; sz: number; persp: number };
          sT: { sx: number; sy: number; sz: number; persp: number };
          ri: number;
        }> = [];

        for (let ri = 0; ri < BOUQUET_ROSES.length; ri++) {
          const rt = roseTips[ri];
          if (rt.gf < 0.04) continue;
          const s0 = projVec(rt.pBase.x, rt.pBase.y, rt.pBase.z, cosY, sinY, cosP, sinP, cx, cy, unitScale, focal);
          const sM = projVec(rt.pMid.x, rt.pMid.y, rt.pMid.z, cosY, sinY, cosP, sinP, cx, cy, unitScale, focal);
          const sT = projVec(rt.pos.x, rt.pos.y, rt.pos.z, cosY, sinY, cosP, sinP, cx, cy, unitScale, focal);
          if (s0 && sM && sT) stemsProj.push({ s0, sM, sT, ri });
        }
        stemsProj.sort((a, b) => a.sM.sz - b.sM.sz);

        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        for (let i = 0; i < stemsProj.length; i++) {
          const { s0, sM, sT, ri } = stemsProj[i];
          const wStem = Math.max(3.6, width * 0.0175 * s0.persp);
          const endX = gatherT > 0.72 ? lerp(sM.sx, sT.sx, 0.35) : sT.sx;
          const endY = gatherT > 0.72 ? lerp(sM.sy, sT.sy, 0.35) : sT.sy;
          // Gentle organic stem curve control point
          const ctrlX = sM.sx + (ri % 2 === 0 ? 1 : -1) * wStem * 0.45;
          const ctrlY = sM.sy;

          // Deep forest shadow stroke
          ctx.strokeStyle = '#063b22';
          ctx.lineWidth = wStem * 1.25;
          ctx.beginPath();
          ctx.moveTo(s0.sx, s0.sy);
          ctx.quadraticCurveTo(ctrlX, ctrlY, endX, endY);
          ctx.stroke();

          // Lush emerald body
          ctx.strokeStyle = ri % 2 === 0 ? '#16a34a' : '#15803d';
          ctx.lineWidth = wStem * 0.86;
          ctx.beginPath();
          ctx.moveTo(s0.sx, s0.sy);
          ctx.quadraticCurveTo(ctrlX, ctrlY, endX, endY);
          ctx.stroke();

          // Fresh sunlit highlight vein running along stem
          ctx.strokeStyle = 'rgba(134, 239, 172, 0.52)';
          ctx.lineWidth = Math.max(1, wStem * 0.24);
          ctx.beginPath();
          ctx.moveTo(s0.sx - wStem * 0.16, s0.sy);
          ctx.quadraticCurveTo(ctrlX - wStem * 0.16, ctrlY, endX - wStem * 0.1, endY);
          ctx.stroke();
        }

        // 3) Back lush foliage collar leaves framing the roses & bouquet waist
        const leafAlpha = smoothstep(0.24, 0.62, g);
        if (leafAlpha > 0.02) {
          ctx.globalAlpha = leafAlpha * 0.96;
          for (let li = 0; li < BOUQUET_COLLAR_LEAVES.length; li++) {
            const lf = BOUQUET_COLLAR_LEAVES[li];
            const sprite = getLeafSprite(lf.variant);
            if (!sprite) continue;
            const sp = bSprings[lf.roseIdx];
            const flutter = prefersReducedMotion ? 0 : Math.sin(t * 1.6 + li * 0.9) * 0.07;
            const lp = projVec(
              lf.x * lerp(0.55, 1.0, gatherT) + sp.sx * 0.42,
              lf.y * lerp(0.65, 1.0, gatherT),
              lf.z + sp.sz * 0.42,
              cosY,
              sinY,
              cosP,
              sinP,
              cx,
              cy,
              unitScale,
              focal
            );
            if (!lp) continue;
            const lw = width * 0.155 * lf.scale * leafAlpha * lp.persp;
            const lh = lw * 0.54;
            ctx.save();
            ctx.translate(lp.sx, lp.sy);
            ctx.rotate(lf.angle + flutter + (lf.x < 0 ? rSp.sx : -rSp.sx) * 0.4);
            ctx.drawImage(sprite, 0, -lh * 0.5, lw, lh);
            ctx.restore();
          }
          ctx.globalAlpha = 1;
        }

        // 4) Volumetric Pleated White-Blush Paper Cone (back cradle + crisp pleated V-collar wings!)
        if (paperAlpha > 0.02) {
          ctx.save();
          ctx.globalAlpha = paperAlpha;
          const pTopL = projVec(-0.78 + rSp.sx * 0.25, 0.34, 0.04 + rSp.sz * 0.2, cosY, sinY, cosP, sinP, cx, cy, unitScale, focal);
          const pTopR = projVec(0.78 + rSp.sx * 0.25, 0.34, 0.04 + rSp.sz * 0.2, cosY, sinY, cosP, sinP, cx, cy, unitScale, focal);
          const pWaistL = projVec(-0.18, BOUQUET_TIE_Y + 0.01, 0.16, cosY, sinY, cosP, sinP, cx, cy, unitScale, focal);
          const pWaistR = projVec(0.18, BOUQUET_TIE_Y + 0.01, 0.16, cosY, sinY, cosP, sinP, cx, cy, unitScale, focal);
          const pMidFront = projVec(0, -0.02, 0.38, cosY, sinY, cosP, sinP, cx, cy, unitScale, focal);

          if (pTopL && pTopR && pWaistL && pWaistR && pMidFront) {
            // Soft outer shadow giving the paper cone real weight
            const paperGrad = ctx.createLinearGradient(pTopL.sx, pTopL.sy, pTopR.sx, pTopR.sy);
            paperGrad.addColorStop(0, '#9d7488');
            paperGrad.addColorStop(0.18, '#f5dbe5');
            paperGrad.addColorStop(0.36, '#fff6fa');
            paperGrad.addColorStop(0.5, '#cfb0bd');
            paperGrad.addColorStop(0.68, '#fff2f7');
            paperGrad.addColorStop(0.86, '#e3bfd0');
            paperGrad.addColorStop(1, '#8c6176');

            // Main sculpted paper cone
            ctx.fillStyle = paperGrad;
            ctx.beginPath();
            ctx.moveTo(pTopL.sx, pTopL.sy);
            ctx.quadraticCurveTo(pMidFront.sx - (pTopR.sx - pTopL.sx) * 0.2, pMidFront.sy - 6, pTopR.sx, pTopR.sy);
            ctx.lineTo(pWaistR.sx, pWaistR.sy);
            ctx.quadraticCurveTo((pWaistL.sx + pWaistR.sx) * 0.5, pWaistL.sy + 10, pWaistL.sx, pWaistL.sy);
            ctx.closePath();
            ctx.fill();

            // Crisp diagonal pleated ribs matching reference wrapping paper texture!
            const pleatCount = 12;
            for (let ip = 1; ip < pleatCount; ip++) {
              const f = ip / pleatCount;
              const tx = lerp(pTopL.sx, pTopR.sx, f);
              const ty = lerp(pTopL.sy, pTopR.sy, f) + Math.sin(f * Math.PI) * 10;
              const bx = lerp(pWaistL.sx, pWaistR.sx, f);
              const by = lerp(pWaistL.sy, pWaistR.sy, f);
              ctx.strokeStyle = ip % 2 === 0 ? 'rgba(255, 255, 255, 0.55)' : 'rgba(98, 60, 78, 0.36)';
              ctx.lineWidth = ip % 2 === 0 ? 1.6 : 1.1;
              ctx.beginPath();
              ctx.moveTo(tx, ty);
              ctx.lineTo(bx, by);
              ctx.stroke();
            }

            // Luminous white-blush upper V-edge highlight rim
            ctx.strokeStyle = 'rgba(255, 245, 250, 0.72)';
            ctx.lineWidth = 1.6;
            ctx.beginPath();
            ctx.moveTo(pTopL.sx, pTopL.sy);
            ctx.quadraticCurveTo(pMidFront.sx, pMidFront.sy + 10, pTopR.sx, pTopR.sy);
            ctx.stroke();
          }
          ctx.restore();
        }

        // 5) Lush Pre-baked Sculpted Rose Dome (sorted back → front with realistic tilt & swing!)
        const projectedRoses: Array<{
          sx: number;
          sy: number;
          sz: number;
          persp: number;
          ri: number;
          spec: BouquetRoseSpec;
          openScale: number;
          alpha: number;
        }> = [];
        for (let ri = 0; ri < BOUQUET_ROSES.length; ri++) {
          const spec = BOUQUET_ROSES[ri];
          const rt = roseTips[ri];
          if (rt.budT < 0.04) continue;
          const cp = projVec(rt.pos.x, rt.pos.y, rt.pos.z, cosY, sinY, cosP, sinP, cx, cy, unitScale, focal);
          if (!cp) continue;
          projectedRoses.push({
            sx: cp.sx,
            sy: cp.sy,
            sz: cp.sz,
            persp: cp.persp,
            ri,
            spec,
            openScale: lerp(0.36, 1.08, rt.bloomT) * spec.scale,
            alpha: rt.budT,
          });
        }
        projectedRoses.sort((a, b) => a.sz - b.sz);

        for (let i = 0; i < projectedRoses.length; i++) {
          const pr = projectedRoses[i];
          const sprite = getRoseSprite(pr.spec.palette, Boolean(pr.spec.isBud));
          if (!sprite) continue;
          const sp = bSprings[pr.ri];
          // Slightly larger lush roses filling out the dome vibrantly!
          const diameter = (pr.spec.isBud ? 0.34 : 0.62) * pr.openScale * unitScale * pr.persp;
          const spinTilt = sp.sx * 0.48 + (prefersReducedMotion ? 0 : Math.sin(t * 1.15 + pr.ri) * 0.035);
          ctx.save();
          ctx.globalAlpha = Math.min(1, pr.alpha * 1.04);
          ctx.translate(pr.sx, pr.sy);
          ctx.rotate(spinTilt);
          ctx.drawImage(sprite, -diameter * 0.5, -diameter * 0.5, diameter, diameter);
          ctx.restore();
        }

        // 6) Wide Velvety Crimson Red Satin Bow & Flowing Forked Tails (in front of waist & stems!)
        if (ribbonAlpha > 0.02) {
          const bowCenter = projVec(0, BOUQUET_TIE_Y + 0.01, 0.23, cosY, sinY, cosP, sinP, cx, cy, unitScale, focal);
          if (bowCenter) {
            const bw = unitScale * bowCenter.persp;
            const flutter = prefersReducedMotion ? 0 : Math.sin(t * 2.1) * 0.05;
            const swayTail = rSp.sx * 0.65;

            ctx.save();
            ctx.globalAlpha = ribbonAlpha;
            ctx.translate(bowCenter.sx, bowCenter.sy);

            // Waistband sash hugging the paper cone
            const sashG = ctx.createLinearGradient(-bw * 0.24, 0, bw * 0.24, 0);
            sashG.addColorStop(0, '#6b0a26');
            sashG.addColorStop(0.5, '#e11d48');
            sashG.addColorStop(1, '#6b0a26');
            ctx.fillStyle = sashG;
            ctx.beginPath();
            ctx.roundRect(-bw * 0.23, -bw * 0.058, bw * 0.46, bw * 0.115, bw * 0.045);
            ctx.fill();

            // Two flowing forked satin ribbon tails swaying with drag physics!
            for (const side of [-1, 1] as const) {
              const tailTipX = side * bw * 0.34 + (swayTail + flutter * side) * bw * 0.24;
              const tailTipY = bw * 0.52;
              const tg = ctx.createLinearGradient(side * bw * 0.04, 0, tailTipX, tailTipY);
              tg.addColorStop(0, '#9f1239');
              tg.addColorStop(0.45, '#e11d48');
              tg.addColorStop(0.88, '#be123c');
              tg.addColorStop(1, '#881337');

              ctx.fillStyle = tg;
              ctx.beginPath();
              ctx.moveTo(side * bw * 0.03, bw * 0.02);
              ctx.quadraticCurveTo(side * bw * 0.22 + swayTail * bw * 0.09, bw * 0.22, tailTipX + side * bw * 0.06, tailTipY);
              // V-notch forked ribbon tip!
              ctx.lineTo(tailTipX - side * bw * 0.005, tailTipY - bw * 0.07);
              ctx.lineTo(tailTipX - side * bw * 0.065, tailTipY + bw * 0.015);
              ctx.quadraticCurveTo(side * bw * 0.1 + swayTail * bw * 0.07, bw * 0.24, side * bw * 0.005, bw * 0.04);
              ctx.closePath();
              ctx.fill();

              // Crisp satin sheen stripe down tail center
              ctx.strokeStyle = 'rgba(255, 200, 216, 0.36)';
              ctx.lineWidth = Math.max(1, bw * 0.012);
              ctx.beginPath();
              ctx.moveTo(side * bw * 0.025, bw * 0.05);
              ctx.quadraticCurveTo(side * bw * 0.16 + swayTail * bw * 0.08, bw * 0.24, tailTipX - side * bw * 0.005, tailTipY - bw * 0.09);
              ctx.stroke();
            }

            // Two puffy velvety rounded bow loops
            for (const side of [-1, 1] as const) {
              ctx.save();
              ctx.rotate(side * (0.12 + swayTail * 0.14 + flutter * 0.25));
              const lg = ctx.createRadialGradient(
                side * bw * 0.16,
                -bw * 0.03,
                bw * 0.02,
                side * bw * 0.19,
                0,
                bw * 0.22
              );
              lg.addColorStop(0, '#fb7185');
              lg.addColorStop(0.45, '#e11d48');
              lg.addColorStop(0.88, '#9f1239');
              lg.addColorStop(1, '#5c061d');

              ctx.fillStyle = lg;
              ctx.beginPath();
              ctx.moveTo(0, 0);
              ctx.bezierCurveTo(side * bw * 0.18, -bw * 0.2, side * bw * 0.42, -bw * 0.16, side * bw * 0.38, bw * 0.02);
              ctx.bezierCurveTo(side * bw * 0.35, bw * 0.17, side * bw * 0.14, bw * 0.13, 0, bw * 0.04);
              ctx.closePath();
              ctx.fill();

              // Satin crease shadow inside loop
              ctx.strokeStyle = 'rgba(76, 5, 25, 0.55)';
              ctx.lineWidth = Math.max(1.2, bw * 0.015);
              ctx.beginPath();
              ctx.moveTo(side * bw * 0.06, bw * 0.01);
              ctx.quadraticCurveTo(side * bw * 0.22, bw * 0.02, side * bw * 0.31, -bw * 0.01);
              ctx.stroke();
              ctx.restore();
            }

            // Central sculpted crimson satin knot
            const kg = ctx.createRadialGradient(-bw * 0.02, -bw * 0.03, bw * 0.01, 0, 0, bw * 0.095);
            kg.addColorStop(0, '#fda4af');
            kg.addColorStop(0.4, '#e11d48');
            kg.addColorStop(1, '#7a0a28');
            ctx.fillStyle = kg;
            ctx.beginPath();
            ctx.roundRect(-bw * 0.075, -bw * 0.065, bw * 0.15, bw * 0.13, bw * 0.042);
            ctx.fill();

            ctx.restore();
          }
        }

        // 7) Gentle drifting curved pink/blush rose petals + delicate twinkling sparkles
        const sparkAlpha = smoothstep(0.5, 0.9, g);
        if (sparkAlpha > 0.02) {
          for (let i = 0; i < BOUQUET_FLOATING_PETALS.length; i++) {
            const pt = BOUQUET_FLOATING_PETALS[i];
            const fy = prefersReducedMotion ? 0 : -((t * pt.speed + pt.phase) % 1.15) + 0.52;
            const fx = prefersReducedMotion ? 0 : Math.sin(t * 1.1 + pt.phase) * pt.sway;
            const p = projVec(pt.baseX + fx, pt.baseY + fy, pt.baseZ, cosY, sinY, cosP, sinP, cx, cy, unitScale, focal);
            if (!p) continue;
            const fade = Math.min(1, sparkAlpha * (0.45 + 0.45 * Math.sin(t * 1.6 + pt.phase)));
            const s = pt.size * p.persp;
            ctx.save();
            ctx.globalAlpha = fade * 0.85;
            ctx.translate(p.sx, p.sy);
            ctx.rotate(pt.phase + t * pt.rotSpeed * (prefersReducedMotion ? 0 : 1));
            ctx.fillStyle = pt.color;
            ctx.beginPath();
            ctx.moveTo(0, -s * 0.8);
            ctx.bezierCurveTo(s * 0.9, -s * 0.3, s * 0.75, s * 0.75, 0, s * 0.85);
            ctx.bezierCurveTo(-s * 0.75, s * 0.75, -s * 0.9, -s * 0.3, 0, -s * 0.8);
            ctx.fill();
            ctx.restore();
          }

          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.font = `700 ${Math.max(7, Math.round(width * 0.024))}px "JetBrains Mono", ui-monospace, monospace`;
          for (let i = 0; i < FLORAL_SPARKS.length; i += 2) {
            const sk = FLORAL_SPARKS[i];
            const fy = prefersReducedMotion ? 0 : ((t * sk.speed + sk.phase) % 0.78) - 0.36;
            const fx = prefersReducedMotion ? 0 : Math.sin(t * 1.15 + sk.phase) * sk.drift;
            const p = projVec(sk.baseX + fx, sk.baseY + fy, sk.baseZ, cosY, sinY, cosP, sinP, cx, cy, unitScale, focal);
            if (!p) continue;
            const tw = prefersReducedMotion ? 0.65 : 0.32 + 0.68 * Math.sin(t * 2.5 + sk.phase);
            ctx.globalAlpha = sparkAlpha * tw * 0.72;
            ctx.fillStyle = sk.color;
            ctx.fillText(sk.ch, p.sx, p.sy);
          }
          ctx.globalAlpha = 1;
        }
      }

      // Render drawList only when Rosa mode populates it (Bouquet draws directly with zero allocations!)
      if (drawList.length > 0) {
        drawList.sort((a, b) => a.sz - b.sz);

        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.lineCap = 'round';
        let lastFontSize = -1;
        for (let i = 0; i < drawList.length; i++) {
          const d = drawList[i];
          ctx.globalAlpha = d.alpha;
          if (d.kind === 'disc') {
            ctx.fillStyle = d.color;
            ctx.beginPath();
            ctx.arc(d.sx, d.sy, d.radius || 4, 0, Math.PI * 2);
            ctx.fill();
          } else if (d.kind === 'stem') {
            ctx.strokeStyle = d.color;
            ctx.lineWidth = d.size;
            ctx.beginPath();
            ctx.moveTo(d.sx, d.sy);
            ctx.lineTo(d.ex ?? d.sx, d.ey ?? d.sy);
            ctx.stroke();
          } else {
            ctx.fillStyle = d.color;
            const qSize = Math.round(d.size * 2) / 2;
            if (qSize !== lastFontSize) {
              ctx.font = `700 ${qSize}px "JetBrains Mono", ui-monospace, monospace`;
              lastFontSize = qSize;
            }
            if (Math.abs(d.angle) > 0.02) {
              ctx.save();
              ctx.translate(d.sx, d.sy);
              ctx.rotate(d.angle);
              ctx.fillText(d.text, 0, 0);
              ctx.restore();
            } else {
              ctx.fillText(d.text, d.sx, d.sy);
            }
          }
        }
        ctx.globalAlpha = 1;
      }

      if (!prefersReducedMotion) rafId = window.requestAnimationFrame(render);
    };

    lastNow = performance.now();
    rafId = window.requestAnimationFrame(render);

    return () => {
      disposed = true;
      window.cancelAnimationFrame(rafId);
      ro.disconnect();
      io.disconnect();
      document.removeEventListener('visibilitychange', onVisibility);
      if (!prefersReducedMotion && flowerModeRef.current !== 'buque' && resetTimerRef.current === null) {
        resetTimerRef.current = window.setTimeout(() => {
          growthRef.current = 0.04;
          resetTimerRef.current = null;
        }, RESET_HIDDEN_MS);
      }
    };
  }, [prefersReducedMotion, flowerMode]);

  // ===== EFFECT 2: BOTTOM INDEPENDENT HEART SQUARE =====
  useEffect(() => {
    const canvas = heartCanvasRef.current;
    const container = heartContainerRef.current;
    if (!canvas || !container) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    let disposed = false;
    let isVisible = false;
    let width = 360;
    let height = 360;

    const rainRand = mulberry32(7711);
    const rainCols = Array.from({ length: 24 }, (_, idx) => ({
      xNorm: (idx + 0.5) / 24,
      speed: 0.08 + rainRand() * 0.14,
      offset: rainRand(),
      ch: RAIN_CHARS[Math.floor(rainRand() * RAIN_CHARS.length)],
    }));

    const drawList: Array<{ sx: number; sy: number; sz: number; color: string; ch: string; size: number; alpha: number }> = [];

    const resize = () => {
      const rect = container.getBoundingClientRect();
      const s = Math.max(220, Math.round(rect.width || 340));
      width = s;
      height = s;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();

    const ro = new ResizeObserver(resize);
    ro.observe(container);

    const io = new IntersectionObserver(
      (entries) => {
        isVisible = Boolean(entries[0]?.isIntersecting);
        if (isVisible && !disposed && !document.hidden) {
          window.cancelAnimationFrame(rafId);
          lastNow = performance.now();
          rafId = window.requestAnimationFrame(render);
        }
      },
      { threshold: 0.1 }
    );
    io.observe(container);

    const onVisibility = () => {
      if (!document.hidden && isVisible && !disposed) {
        window.cancelAnimationFrame(rafId);
        lastNow = performance.now();
        rafId = window.requestAnimationFrame(render);
      }
    };
    document.addEventListener('visibilitychange', onVisibility);

    const rectNow = container.getBoundingClientRect();
    isVisible = rectNow.bottom > 40 && rectNow.top < window.innerHeight - 40;

    let lastNow = performance.now();

    const render = (now: number) => {
      if (disposed || (!isVisible && !prefersReducedMotion) || document.hidden) return;
      const dt = Math.min(0.05, Math.max(0.001, (now - lastNow) * 0.001));
      lastNow = now;
      const t = now * 0.001;
      const rot = heartRotRef.current;
      const hSp = heartSpringRef.current;

      if (rot.resetting) {
        const k = 1 - Math.exp(-8 * dt);
        rot.yaw += (0 - rot.yaw) * k;
        rot.pitch += (-0.12 - rot.pitch) * k;
        if (Math.abs(rot.yaw) < 0.008 && Math.abs(rot.pitch + 0.12) < 0.008) {
          rot.yaw = 0;
          rot.pitch = -0.12;
          rot.resetting = false;
        }
      } else if (!rot.dragging) {
        rot.yaw += rot.velYaw * dt;
        rot.pitch += rot.velPitch * dt;
        const damp = Math.exp(-4.2 * dt);
        rot.velYaw *= damp;
        rot.velPitch *= damp;
        if (Math.abs(rot.velYaw) < 0.005) rot.velYaw = 0;
        if (Math.abs(rot.velPitch) < 0.005) rot.velPitch = 0;
        if (!prefersReducedMotion && now - rot.lastInteractMs > 2400) {
          rot.yaw += dt * 0.3;
        }
      }

      if (rot.yaw > Math.PI * 2 || rot.yaw < -Math.PI * 2) rot.yaw %= Math.PI * 2;
      if (rot.pitch > Math.PI * 2 || rot.pitch < -Math.PI * 2) rot.pitch %= Math.PI * 2;

      if (!prefersReducedMotion) {
        const sDt = Math.min(0.033, dt);
        hSp.vx += (-hSp.sx * 32 - hSp.vx * 4.1) * sDt;
        hSp.vy += (-hSp.sy * 32 - hSp.vy * 4.1) * sDt;
        hSp.vz += (-hSp.sz * 32 - hSp.vz * 4.1) * sDt;
        hSp.sx += hSp.vx * sDt;
        hSp.sy += hSp.vy * sDt;
        hSp.sz += hSp.vz * sDt;
      }

      const cosY = Math.cos(rot.yaw);
      const sinY = Math.sin(rot.yaw);
      const cosP = Math.cos(rot.pitch);
      const sinP = Math.sin(rot.pitch);

      ctx.fillStyle = '#030006';
      ctx.fillRect(0, 0, width, height);

      const bgGlow = ctx.createRadialGradient(width * 0.5, height * 0.48, width * 0.04, width * 0.5, height * 0.5, width * 0.58);
      bgGlow.addColorStop(0, 'rgba(244, 114, 182, 0.28)');
      bgGlow.addColorStop(0.5, 'rgba(157, 23, 77, 0.14)');
      bgGlow.addColorStop(1, 'rgba(3, 0, 6, 0)');
      ctx.fillStyle = bgGlow;
      ctx.fillRect(0, 0, width, height);

      if (!prefersReducedMotion) {
        ctx.font = `500 ${Math.max(8, Math.round(width * 0.025))}px "JetBrains Mono", ui-monospace, monospace`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        for (let i = 0; i < rainCols.length; i++) {
          const col = rainCols[i];
          const x = col.xNorm * width;
          const headY = ((t * col.speed + col.offset) % 1.25) - 0.12;
          for (let trail = 0; trail < 4; trail++) {
            const yy = (headY - trail * 0.05) * height;
            if (yy < 0 || yy > height) continue;
            ctx.fillStyle = `rgba(219, 39, 119, ${((1 - trail * 0.24) * 0.16).toFixed(3)})`;
            ctx.fillText(col.ch, x, yy);
          }
        }
      }

      const cycle = ((t * 72) / 60) % 1;
      const beat1 = Math.exp(-Math.pow((cycle - 0.14) / 0.058, 2));
      const beat2 = 0.62 * Math.exp(-Math.pow((cycle - 0.3) / 0.072, 2));
      const lubDub = prefersReducedMotion ? 0.18 : beat1 + beat2;
      const hScale = 0.86 * (1 + lubDub * 0.08);
      const cx = width * 0.5;
      const cy = height * 0.5;
      const unitScale = width * 0.43;
      const focal = 3.25;
      const baseGlyphSize = Math.max(7.2, Math.min(12.6, width * 0.029));

      drawList.length = 0;
      for (let i = 0; i < HEART_CLOUD.length; i++) {
        const p = HEART_CLOUD[i];
        const isSpark = p.kind === 'spark';
        const shimmer = prefersReducedMotion ? 0.5 : 0.5 + 0.5 * Math.sin(t * 2.3 + p.phase);
        const flex = Math.max(0.2, Math.min(1.25, (p.y + 1.05) * 0.62));
        const px = p.x * hScale + hSp.sx * flex;
        const py = p.y * hScale + 0.04 + hSp.sy * (isSpark ? 1.2 : 0.85);
        const pz = p.z * hScale + hSp.sz * flex;

        const rx1 = px * cosY + pz * sinY;
        const rz1 = -px * sinY + pz * cosY;
        const ry2 = py * cosP - rz1 * sinP;
        const rz2 = py * sinP + rz1 * cosP;

        const dist = focal - rz2;
        if (dist < 0.72) continue;
        const persp = focal / dist;
        const sx = cx + rx1 * unitScale * persp;
        const sy = cy - ry2 * unitScale * persp;
        if (sx < -16 || sx > width + 16 || sy < -16 || sy > height + 16) continue;

        const rnx1 = p.nx * cosY + p.nz * sinY;
        const rnz1 = -p.nx * sinY + p.nz * cosY;
        const rny2 = p.ny * cosP - rnz1 * sinP;
        const rnz2 = p.ny * sinP + rnz1 * cosP;
        const light = Math.max(0, rnx1 * 0.28 + rny2 * 0.58 + rnz2 * 0.76);
        const depthFade = Math.max(0.24, Math.min(1, (rz2 + 1.5) / 2.85));

        if (isSpark) {
          drawList.push({
            sx,
            sy,
            sz: rz2,
            color: shimmer > 0.7 ? 'rgba(255, 228, 244, 1)' : 'rgba(232, 121, 249, 1)',
            ch: p.ch,
            size: baseGlyphSize * persp * 0.8,
            alpha: shimmer * depthFade * (0.35 + lubDub * 0.28),
          });
        } else {
          const lum = Math.min(1, light * 0.68 + depthFade * 0.24 + shimmer * 0.14 + lubDub * 0.22);
          let color = 'rgba(162, 28, 125, 1)';
          if (lum > 0.78 && rny2 > 0.15) color = 'rgba(255, 236, 246, 1)';
          else if (lum > 0.62) color = 'rgba(253, 164, 175, 1)';
          else if (lum > 0.4) color = 'rgba(244, 114, 182, 1)';
          drawList.push({
            sx,
            sy,
            sz: rz2,
            color,
            ch: HEART_RAMP[Math.min(HEART_RAMP.length - 1, Math.max(1, Math.floor((0.25 + shimmer * 0.72) * (HEART_RAMP.length - 1))))],
            size: baseGlyphSize * persp * (0.72 + lum * 0.34),
            alpha: (0.28 + depthFade * 0.66) * (0.78 + lubDub * 0.2),
          });
        }
      }

      drawList.sort((a, b) => a.sz - b.sz);
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      for (let i = 0; i < drawList.length; i++) {
        const d = drawList[i];
        ctx.globalAlpha = d.alpha;
        ctx.fillStyle = d.color;
        ctx.font = `600 ${d.size.toFixed(1)}px "JetBrains Mono", ui-monospace, monospace`;
        ctx.fillText(d.ch, d.sx, d.sy);
      }
      ctx.globalAlpha = 1;

      ctx.save();
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.shadowColor = 'rgba(244, 114, 182, 0.9)';
      ctx.shadowBlur = 9;

      const projectedPhrases = LOVE_PHRASES.map((ph) => {
        const px = ph.x * hScale + hSp.sx * 1.15;
        const py = ph.y * hScale + 0.04 + hSp.sy * 1.05;
        const pz = ph.z * hScale + hSp.sz * 1.15;
        const rx1 = px * cosY + pz * sinY;
        const rz1 = -px * sinY + pz * cosY;
        const ry2 = py * cosP - rz1 * sinP;
        const rz2 = py * sinP + rz1 * cosP;
        const persp = focal / Math.max(0.7, focal - rz2);
        return {
          text: ph.text,
          sx: cx + rx1 * unitScale * persp,
          sy: cy - ry2 * unitScale * persp,
          sz: rz2,
          persp,
          scale: ph.scale,
        };
      }).sort((a, b) => a.sz - b.sz);

      for (const pp of projectedPhrases) {
        const alpha = Math.max(0.28, Math.min(0.98, (pp.sz + 1.05) / 1.7));
        const fontSize = Math.max(9.5, Math.min(15.5, width * 0.036 * pp.persp * pp.scale));
        ctx.font = `700 ${fontSize.toFixed(1)}px "Plus Jakarta Sans", sans-serif`;
        ctx.fillStyle = `rgba(255, 240, 248, ${alpha.toFixed(2)})`;
        ctx.fillText(pp.text, pp.sx, pp.sy);
      }
      ctx.restore();

      if (!prefersReducedMotion) rafId = window.requestAnimationFrame(render);
    };

    lastNow = performance.now();
    rafId = window.requestAnimationFrame(render);

    return () => {
      disposed = true;
      window.cancelAnimationFrame(rafId);
      ro.disconnect();
      io.disconnect();
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, [prefersReducedMotion]);

  // Pointer handlers — Flower Square
  const onFlowerPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    const rot = flowerRotRef.current;
    rot.dragging = true;
    rot.resetting = false;
    rot.lastX = e.clientX;
    rot.lastY = e.clientY;
    rot.velYaw = 0;
    rot.velPitch = 0;
    rot.pointerId = e.pointerId;
    rot.lastInteractMs = performance.now();
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // ignore
    }
  };
  const onFlowerPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const rot = flowerRotRef.current;
    if (!rot.dragging || rot.pointerId !== e.pointerId) return;
    const dx = e.clientX - rot.lastX;
    const dy = e.clientY - rot.lastY;
    rot.lastX = e.clientX;
    rot.lastY = e.clientY;
    const sens = 0.0115;
    rot.yaw += dx * sens;
    rot.pitch += dy * sens;
    rot.velYaw = dx * sens * 38;
    rot.velPitch = dy * sens * 38;
    rot.lastInteractMs = performance.now();

    if (!prefersReducedMotion) {
      const cosY = Math.cos(rot.yaw);
      const sinY = Math.sin(rot.yaw);
      const impX = Math.max(-2.2, Math.min(2.2, dx * 0.055));
      const impY = Math.max(-1.8, Math.min(1.8, -dy * 0.045));
      const wX = impX * cosY;
      const wZ = impX * sinY;

      const bs = bouquetSpringsRef.current;
      for (let i = 0; i < bs.length; i++) {
        const sp = bs[i];
        const whip = (0.76 + ((i * 29) % 10) * 0.045) * sp.flexMul;
        sp.vx += wX * whip;
        sp.vz += wZ * whip + impY * 0.2 * whip;
      }
      ribbonSpringRef.current.vx += -wX * 1.15;
      ribbonSpringRef.current.vz += -wZ * 1.15 + impY * 0.35;
      singleRoseSpringRef.current.vx += wX * 0.72;
      singleRoseSpringRef.current.vz += wZ * 0.72 + impY * 0.25;
    }
  };
  const onFlowerPointerEnd = (e: React.PointerEvent<HTMLDivElement>) => {
    const rot = flowerRotRef.current;
    if (rot.pointerId !== e.pointerId) return;
    rot.dragging = false;
    rot.pointerId = -1;
    rot.lastInteractMs = performance.now();
    try {
      e.currentTarget.releasePointerCapture(e.pointerId);
    } catch {
      // ignore
    }
  };

  // Pointer handlers — Heart Square
  const onHeartPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    const rot = heartRotRef.current;
    rot.dragging = true;
    rot.resetting = false;
    rot.lastX = e.clientX;
    rot.lastY = e.clientY;
    rot.velYaw = 0;
    rot.velPitch = 0;
    rot.pointerId = e.pointerId;
    rot.lastInteractMs = performance.now();
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // ignore
    }
  };
  const onHeartPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const rot = heartRotRef.current;
    if (!rot.dragging || rot.pointerId !== e.pointerId) return;
    const dx = e.clientX - rot.lastX;
    const dy = e.clientY - rot.lastY;
    rot.lastX = e.clientX;
    rot.lastY = e.clientY;
    const sens = 0.0115;
    rot.yaw += dx * sens;
    rot.pitch += dy * sens;
    rot.velYaw = dx * sens * 38;
    rot.velPitch = dy * sens * 38;
    rot.lastInteractMs = performance.now();

    if (!prefersReducedMotion) {
      const cosY = Math.cos(rot.yaw);
      const sinY = Math.sin(rot.yaw);
      const impX = Math.max(-2, Math.min(2, dx * 0.048));
      const impY = Math.max(-1.6, Math.min(1.6, -dy * 0.042));
      heartSpringRef.current.vx += impX * cosY * 0.6;
      heartSpringRef.current.vy += impY * 0.6;
      heartSpringRef.current.vz += impX * sinY * 0.6;
    }
  };
  const onHeartPointerEnd = (e: React.PointerEvent<HTMLDivElement>) => {
    const rot = heartRotRef.current;
    if (rot.pointerId !== e.pointerId) return;
    rot.dragging = false;
    rot.pointerId = -1;
    rot.lastInteractMs = performance.now();
    try {
      e.currentTarget.releasePointerCapture(e.pointerId);
    } catch {
      // ignore
    }
  };

  return (
    <div className={`w-full max-w-[440px] mx-auto pt-4 space-y-10 ${className}`}>
      {/* ===== 1. SEPARATE FLORAL SQUARE: BUQUÊ ↔ ROSA ===== */}
      <section aria-label="Buquê de rosas e rosa única" className="space-y-3.5">
        <div className="text-center space-y-1 px-2">
          <h3 className="font-romantic text-2xl sm:text-3xl text-pink-200 neon-title-glow">
            {flowerMode === 'buque' ? 'Do broto ao buquê ♡' : 'Nossa rosa ♡'}
          </h3>
          <p className="text-xs text-purple-200/75">
            Arraste o dedo para girar e balançar
          </p>
        </div>

        <div
          ref={flowerContainerRef}
          onPointerDown={onFlowerPointerDown}
          onPointerMove={onFlowerPointerMove}
          onPointerUp={onFlowerPointerEnd}
          onPointerCancel={onFlowerPointerEnd}
          onDoubleClick={resetFlowerView}
          role="img"
          aria-label={
            flowerMode === 'buque'
              ? 'Buquê cheio de rosas em papel branco-rosado com laço vermelho que cresce ao visualizar. Arraste para girar e balançar.'
              : 'Rosa única de pétalas luminosas com folhas verdes. Arraste para girar e balançar.'
          }
          className="relative w-full aspect-square rounded-[28px] overflow-hidden border border-purple-400/35 bg-[#030006] shadow-[0_24px_65px_-16px_rgba(244,114,182,0.38),inset_0_1px_0_rgba(255,255,255,0.14)] touch-none cursor-grab active:cursor-grabbing select-none"
        >
          <canvas ref={flowerCanvasRef} className="w-full h-full block" />

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              toggleFlowerMode();
            }}
            onPointerDown={(e) => e.stopPropagation()}
            aria-label="Anterior"
            title="Anterior"
            className="absolute left-2.5 top-1/2 -translate-y-1/2 min-w-[42px] min-h-[42px] rounded-full bg-black/55 hover:bg-black/75 border border-white/15 text-pink-100 hover:text-white flex items-center justify-center transition-colors cursor-pointer"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              toggleFlowerMode();
            }}
            onPointerDown={(e) => e.stopPropagation()}
            aria-label="Próxima"
            title="Próxima"
            className="absolute right-2.5 top-1/2 -translate-y-1/2 min-w-[42px] min-h-[42px] rounded-full bg-black/55 hover:bg-black/75 border border-white/15 text-pink-100 hover:text-white flex items-center justify-center transition-colors cursor-pointer"
          >
            <ChevronRight className="w-5 h-5" />
          </button>

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              resetFlowerView();
            }}
            onPointerDown={(e) => e.stopPropagation()}
            aria-label="Centralizar visualização"
            title="Centralizar"
            className="absolute top-3 right-3 min-w-[40px] min-h-[40px] rounded-full bg-black/55 hover:bg-black/75 border border-white/15 text-purple-100 hover:text-white flex items-center justify-center transition-colors cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
          </button>

          <span className="pointer-events-none absolute bottom-3 left-4 text-[10px] tracking-[0.16em] uppercase text-purple-100/60 font-sans">
            {flowerMode === 'buque' ? 'Buquê' : 'Rosa'}
          </span>
        </div>

        {/* Two cute thumbnail selector squares below */}
        <div className="flex items-center justify-center gap-4 pt-0.5">
          {(
            [
              { id: 'buque', label: 'Buquê' },
              { id: 'rosa', label: 'Rosa' },
            ] as const
          ).map((item) => {
            const active = flowerMode === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setFlowerMode(item.id)}
                aria-pressed={active}
                aria-label={`Ver ${item.label}`}
                className={`group flex flex-col items-center gap-1.5 cursor-pointer transition-transform active:scale-95 ${
                  active ? 'scale-[1.03]' : 'opacity-72 hover:opacity-100'
                }`}
              >
                <div
                  className={`w-[78px] h-[78px] p-1 rounded-[18px] transition-all ${
                    active
                      ? 'bg-gradient-to-br from-rose-400 via-pink-500 to-purple-500 shadow-[0_0_20px_-2px_rgba(244,114,182,0.75)]'
                      : 'bg-purple-500/25 hover:bg-purple-400/40'
                  }`}
                >
                  <MiniSculpturePreview kind={item.id} />
                </div>
                <span
                  className={`text-xs font-semibold tracking-wide transition-colors ${
                    active ? 'text-pink-200' : 'text-purple-200/70'
                  }`}
                >
                  {item.label}
                </span>
              </button>
            );
          })}
        </div>
      </section>

      {/* ===== 2. SEPARATE INDEPENDENT HEART SQUARE BELOW ===== */}
      <section aria-label="Nosso coração" className="space-y-3.5">
        <div className="text-center space-y-1 px-2">
          <h3 className="font-romantic text-2xl sm:text-3xl text-pink-200 neon-title-glow">
            Nosso coração ♡
          </h3>
          <p className="text-xs text-purple-200/75">
            Arraste o dedo para girar e balançar
          </p>
        </div>

        <div
          ref={heartContainerRef}
          onPointerDown={onHeartPointerDown}
          onPointerMove={onHeartPointerMove}
          onPointerUp={onHeartPointerEnd}
          onPointerCancel={onHeartPointerEnd}
          onDoubleClick={resetHeartView}
          role="img"
          aria-label="Coração de símbolos com frases Eu te amo em vários idiomas. Arraste para girar e balançar."
          className="relative w-full aspect-square rounded-[28px] overflow-hidden border border-purple-400/35 bg-[#030006] shadow-[0_24px_65px_-16px_rgba(244,114,182,0.38),inset_0_1px_0_rgba(255,255,255,0.14)] touch-none cursor-grab active:cursor-grabbing select-none"
        >
          <canvas ref={heartCanvasRef} className="w-full h-full block" />

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              resetHeartView();
            }}
            onPointerDown={(e) => e.stopPropagation()}
            aria-label="Centralizar visualização"
            title="Centralizar"
            className="absolute top-3 right-3 min-w-[40px] min-h-[40px] rounded-full bg-black/55 hover:bg-black/75 border border-white/15 text-purple-100 hover:text-white flex items-center justify-center transition-colors cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
          </button>

          <span className="pointer-events-none absolute bottom-3 left-4 text-[10px] tracking-[0.16em] uppercase text-purple-100/60 font-sans">
            Eu te amo
          </span>
        </div>
      </section>
    </div>
  );
};
