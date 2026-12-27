import React, { useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, RotateCcw } from 'lucide-react';
import { useReducedMotion } from 'motion/react';

type FlowerMode = 'buque' | 'rosa';
type RosePalette = 'crimson' | 'magenta' | 'blush' | 'pearl';

interface Vec3 {
  x: number;
  y: number;
  z: number;
}

interface RosePetalPoint {
  // Local rose space (stem attaches at y=0, facing +Y)
  x: number;
  y: number;
  z: number;
  nx: number;
  ny: number;
  nz: number;
  s: number; // 0 (deep fold) → 1 (luminous outer rim)
  kNorm: number; // 0 (center swirl) → 1 (outermost petal)
  ch: string;
}

interface BouquetRoseSpec {
  // Dome target center (in bouquet world space)
  bxTip: number;
  byTip: number;
  bzTip: number;
  // Base position on gathered stem cluster
  bxBase: number;
  bzBase: number;
  // Soil sprout start position
  gx: number;
  gz: number;
  gh: number;
  // Orientation normal of rose face in bouquet dome
  tiltX: number;
  tiltZ: number;
  // Appearance & timing
  scale: number;
  palette: RosePalette;
  startDelay: number;
  isBud?: boolean;
}

interface StemPoint {
  roseIdx: number;
  u: number;
  ang: number;
  rad: number;
  ch: string;
}

interface LeafSample {
  x: number;
  y: number;
  z: number;
  nx: number;
  ny: number;
  nz: number;
  edge: number; // 0 center → 1 edge
  ch: string;
}

interface PaperPoint {
  x: number;
  y: number;
  z: number;
  nx: number;
  ny: number;
  nz: number;
  pleat: number; // 0 valley → 1 ridge
  v: number; // 0 waist → 1 top flared rim
  ch: string;
}

interface RibbonPoint {
  x: number;
  y: number;
  z: number;
  nx: number;
  ny: number;
  nz: number;
  role: 'band' | 'knot' | 'bow' | 'tail';
  v: number; // 0 near knot → 1 tip of tail
  ch: string;
}

interface SoilPoint {
  x: number;
  y: number;
  z: number;
  nx: number;
  ny: number;
  nz: number;
  heightRatio: number;
  ch: string;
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

interface DrawSlot {
  sx: number;
  sy: number;
  sz: number;
  color: string;
  ch: string;
  size: number;
  alpha: number;
}

const PETAL_GLYPHS = '.:-=+*#%@&8';
const HEART_RAMP = '.:-=+*?/%#@';
const SOIL_RAMP = '.-=+*#@&';
const STEM_RAMP = ':;=+*#@|';
const PAPER_RAMP = ':;+=x/|\\';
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

// Rotate a local vector so +Y tilts toward (tiltX, 1, tiltZ)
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
  // Rotate around Z then X
  const x1 = x * cz - y * sz;
  const y1 = x * sz + y * cz;
  const z1 = z;
  return {
    x: x1,
    y: y1 * cx - z1 * sx,
    z: y1 * sx + z1 * cx,
  };
}

// True 3D spiral sculpted rose petal cloud (used in high density for single rose, sleek density for bouquet)
function buildSpiralRoseTemplate(petalCount: number, sSteps: number, uSteps: number, radiusMax: number): RosePetalPoint[] {
  const pts: RosePetalPoint[] = [];
  const goldenAngle = 2.399963229728653;

  for (let k = 0; k < petalCount; k++) {
    const kNorm = k / Math.max(1, petalCount - 1);
    const centerAng = k * goldenAngle;
    const baseR = 0.03 + Math.pow(kNorm, 1.08) * (radiusMax * 0.42);
    const reach = (0.11 + kNorm * (radiusMax * 0.62));
    const halfWidth = lerp(0.92, 0.72, kNorm);
    const cupTilt = lerp(0.28, 1.02, Math.pow(kNorm, 0.85)); // inner petals upright, outer petals open wide
    const petalHeight = lerp(0.32, 0.24, kNorm) * (radiusMax / 0.85);

    for (let is = 0; is < sSteps; is++) {
      const s = (is + 0.3) / sSteps;
      // Outer rim flares gently back like a velvety rose petal
      const lipCurl = s > 0.62 ? Math.pow((s - 0.62) / 0.38, 1.8) * lerp(0.04, 0.16, kNorm) : 0;
      const rLocal = baseR + Math.pow(s, 0.88) * reach * cupTilt;
      const yLocal =
        Math.sin(s * Math.PI * 0.68) * petalHeight -
        lipCurl * (0.65 + kNorm * 0.55) +
        (1 - kNorm) * 0.05;

      // Narrow base, lush rounded upper petal width
      const wProfile = Math.sin(Math.pow(s, 0.68) * Math.PI * 0.92);
      for (let iu = 0; iu < uSteps; iu++) {
        const u = uSteps === 1 ? 0 : (iu / (uSteps - 1)) * 2 - 1;
        const a = centerAng + u * halfWidth * (0.55 + 0.55 * wProfile);
        const ripple = Math.sin(u * Math.PI * 1.5 + k * 0.7) * 0.015 * s * kNorm;
        const edgeDip = u * u * 0.025 * (1 - s * 0.4);
        const r = rLocal * (1 - u * u * 0.06);
        const x = Math.cos(a) * r;
        const z = Math.sin(a) * r;
        const y = yLocal + ripple - edgeDip;

        // Approximate outward-upward normal for crisp specular rim shading
        const nx = Math.cos(a) * (0.45 + 0.5 * s);
        const ny = 0.72 - 0.3 * s;
        const nz = Math.sin(a) * (0.45 + 0.5 * s);
        const nl = Math.hypot(nx, ny, nz) || 1;

        const gIdx = Math.min(
          PETAL_GLYPHS.length - 1,
          Math.max(1, Math.floor((0.2 + s * 0.75) * (PETAL_GLYPHS.length - 1)))
        );

        pts.push({
          x,
          y,
          z,
          nx: nx / nl,
          ny: ny / nl,
          nz: nz / nl,
          s,
          kNorm,
          ch: PETAL_GLYPHS[gIdx],
        });
      }
    }
  }
  return pts;
}

function buildArchedLeaf(side: number, baseY: number, length: number, widthMax: number, archAngle: number): LeafSample[] {
  const pts: LeafSample[] = [];
  const lSteps = 15;
  const wSteps = 6;
  for (let il = 0; il < lSteps; il++) {
    const t = il / (lSteps - 1);
    // Natural leaf profile: tapered stem end, lush rounded middle, sharp tip
    const wProfile = Math.sin(Math.pow(t, 0.72) * Math.PI);
    const serrate = 1 + 0.06 * Math.sin(t * Math.PI * 10);
    const localW = widthMax * wProfile * serrate;

    // Graceful outward & downward arch
    const radial = t * length;
    const archY = baseY + Math.sin(t * Math.PI * 0.85) * 0.16 - t * t * 0.36;
    const cx = side * (0.04 + Math.cos(archAngle) * radial);
    const cz = Math.sin(archAngle) * radial * 0.45 + Math.sin(t * Math.PI) * 0.04;

    for (let iw = 0; iw < wSteps; iw++) {
      const u = (iw / (wSteps - 1)) * 2 - 1;
      const offset = u * localW;
      const vCurl = -Math.abs(u) * 0.032 * wProfile;
      pts.push({
        x: cx + side * offset * 0.15,
        y: archY + offset * 0.55 + vCurl,
        z: cz + offset * 0.82,
        nx: side * 0.25,
        ny: 0.82,
        nz: u * 0.35 + 0.3,
        edge: Math.abs(u),
        ch: Math.abs(u) > 0.7 ? '*' : il % 2 === 0 ? '#' : '=',
      });
    }
  }
  return pts;
}

// High-density hero single rose (OBJECT_001 // DIGITAL ROSE)
const HERO_ROSE_PETALS = buildSpiralRoseTemplate(26, 7, 5, 0.96);
const HERO_ROSE_LEAVES: LeafSample[] = [
  ...buildArchedLeaf(-1, -0.34, 0.82, 0.22, 0.18),
  ...buildArchedLeaf(1, -0.44, 0.78, 0.21, -0.22),
  ...buildArchedLeaf(-1, -0.78, 0.34, 0.11, -0.35),
];

// Bouquet rose template (sleek point count for silky 60fps Android rendering across 13 roses)
const BOUQUET_ROSE_SMALL = buildSpiralRoseTemplate(13, 4, 3, 0.54);
const BOUQUET_BUD_SMALL = buildSpiralRoseTemplate(7, 3, 2, 0.28);

// 13 lush roses arranged in an overflowing dome + 4 cute peeking buds
const BOUQUET_ROSES: BouquetRoseSpec[] = [
  // Center focal hero pearl & crimson roses
  { bxTip: 0.0, byTip: 0.66, bzTip: 0.1, bxBase: 0.0, bzBase: 0.01, gx: 0.0, gz: 0.04, gh: 1.48, tiltX: 0.0, tiltZ: 0.25, scale: 1.02, palette: 'pearl', startDelay: 0.02 },
  { bxTip: -0.02, byTip: 0.98, bzTip: -0.14, bxBase: 0.0, bzBase: -0.02, gx: -0.04, gz: -0.1, gh: 1.72, tiltX: -0.05, tiltZ: -0.15, scale: 0.96, palette: 'crimson', startDelay: 0.0 },
  // Inner vibrant ring (5 roses)
  { bxTip: -0.34, byTip: 0.78, bzTip: 0.22, bxBase: -0.03, bzBase: 0.02, gx: -0.3, gz: 0.2, gh: 1.54, tiltX: -0.42, tiltZ: 0.38, scale: 0.96, palette: 'magenta', startDelay: 0.05 },
  { bxTip: 0.34, byTip: 0.76, bzTip: 0.2, bxBase: 0.03, bzBase: 0.02, gx: 0.32, gz: 0.18, gh: 1.52, tiltX: 0.42, tiltZ: 0.36, scale: 0.95, palette: 'blush', startDelay: 0.07 },
  { bxTip: -0.42, byTip: 0.48, bzTip: 0.34, bxBase: -0.04, bzBase: 0.03, gx: -0.42, gz: 0.32, gh: 1.28, tiltX: -0.58, tiltZ: 0.56, scale: 0.9, palette: 'crimson', startDelay: 0.09 },
  { bxTip: 0.42, byTip: 0.46, bzTip: 0.34, bxBase: 0.04, bzBase: 0.03, gx: 0.4, gz: 0.3, gh: 1.26, tiltX: 0.58, tiltZ: 0.56, scale: 0.9, palette: 'crimson', startDelay: 0.11 },
  { bxTip: 0.0, byTip: 0.34, bzTip: 0.48, bxBase: 0.0, bzBase: 0.05, gx: 0.02, gz: 0.48, gh: 1.16, tiltX: 0.0, tiltZ: 0.72, scale: 0.92, palette: 'blush', startDelay: 0.13 },
  // Side & rear lush dome roses (6 roses for 360°-round fullness)
  { bxTip: -0.68, byTip: 0.62, bzTip: 0.02, bxBase: -0.06, bzBase: 0.0, gx: -0.62, gz: 0.04, gh: 1.38, tiltX: -0.82, tiltZ: 0.2, scale: 0.88, palette: 'blush', startDelay: 0.15 },
  { bxTip: 0.68, byTip: 0.6, bzTip: 0.02, bxBase: 0.06, bzBase: 0.0, gx: 0.62, gz: 0.04, gh: 1.36, tiltX: 0.82, tiltZ: 0.2, scale: 0.88, palette: 'pearl', startDelay: 0.17 },
  { bxTip: -0.6, byTip: 0.34, bzTip: -0.22, bxBase: -0.05, bzBase: -0.02, gx: -0.56, gz: -0.2, gh: 1.16, tiltX: -0.78, tiltZ: -0.3, scale: 0.86, palette: 'pearl', startDelay: 0.19 },
  { bxTip: 0.6, byTip: 0.34, bzTip: -0.22, bxBase: 0.05, bzBase: -0.02, gx: 0.56, gz: -0.2, gh: 1.16, tiltX: 0.78, tiltZ: -0.3, scale: 0.86, palette: 'magenta', startDelay: 0.21 },
  { bxTip: -0.28, byTip: 0.72, bzTip: -0.38, bxBase: -0.02, bzBase: -0.04, gx: -0.26, gz: -0.38, gh: 1.48, tiltX: -0.38, tiltZ: -0.52, scale: 0.9, palette: 'magenta', startDelay: 0.23 },
  { bxTip: 0.3, byTip: 0.7, bzTip: -0.38, bxBase: 0.02, bzBase: -0.04, gx: 0.28, gz: -0.38, gh: 1.46, tiltX: 0.4, tiltZ: -0.52, scale: 0.9, palette: 'blush', startDelay: 0.25 },
  // 4 cute peeking buds rising playfully above the dome
  { bxTip: -0.46, byTip: 1.06, bzTip: -0.06, bxBase: -0.04, bzBase: -0.01, gx: -0.44, gz: -0.08, gh: 1.78, tiltX: -0.3, tiltZ: 0.1, scale: 0.88, palette: 'pearl', startDelay: 0.26, isBud: true },
  { bxTip: 0.44, byTip: 1.08, bzTip: -0.04, bxBase: 0.04, bzBase: -0.01, gx: 0.42, gz: -0.06, gh: 1.8, tiltX: 0.28, tiltZ: 0.12, scale: 0.9, palette: 'magenta', startDelay: 0.28, isBud: true },
  { bxTip: -0.78, byTip: 0.92, bzTip: 0.12, bxBase: -0.05, bzBase: 0.01, gx: -0.7, gz: 0.12, gh: 1.62, tiltX: -0.55, tiltZ: 0.18, scale: 0.82, palette: 'crimson', startDelay: 0.3, isBud: true },
  { bxTip: 0.74, byTip: 0.88, bzTip: 0.14, bxBase: 0.05, bzBase: 0.01, gx: 0.68, gz: 0.14, gh: 1.58, tiltX: 0.55, tiltZ: 0.18, scale: 0.82, palette: 'crimson', startDelay: 0.32, isBud: true },
];

function soilHeightAt(x: number, z: number): number {
  return (
    0.14 * Math.sin(x * 2.1 + 0.35) * Math.cos(z * 1.6 - 0.3) +
    0.09 * Math.cos((x + z) * 1.9 - 0.65) -
    0.92
  );
}

function buildSoilPoints(): SoilPoint[] {
  const pts: SoilPoint[] = [];
  const grid = 18;
  const span = 1.24;
  for (let iz = 0; iz < grid; iz++) {
    for (let ix = 0; ix < grid; ix++) {
      const fx = (ix / (grid - 1)) * 2 - 1;
      const fz = (iz / (grid - 1)) * 2 - 1;
      const dist = Math.hypot(fx, fz);
      if (dist > 1.04) continue;
      const x = fx * span;
      const z = fz * span;
      const y = soilHeightAt(x, z);
      const hL = soilHeightAt(x - 0.08, z);
      const hR = soilHeightAt(x + 0.08, z);
      const hD = soilHeightAt(x, z - 0.08);
      const hU = soilHeightAt(x, z + 0.08);
      const nx = hL - hR;
      const ny = 0.16;
      const nz = hD - hU;
      const nl = Math.hypot(nx, ny, nz) || 1;
      const idx = Math.min(SOIL_RAMP.length - 1, Math.max(0, Math.floor(((y + 1.12) / 0.5) * (SOIL_RAMP.length - 1))));
      pts.push({
        x,
        y,
        z,
        nx: nx / nl,
        ny: ny / nl,
        nz: nz / nl,
        heightRatio: clamp01(1 - dist),
        ch: SOIL_RAMP[idx],
      });
    }
  }
  return pts;
}

// Structured pleated white-blush wrapping paper cone hugging the roses
function buildPaperCone(): PaperPoint[] {
  const pts: PaperPoint[] = [];
  const rows = 14;
  const cols = 42;
  for (let ir = 0; ir < rows; ir++) {
    const v = ir / (rows - 1);
    const y = lerp(BOUQUET_TIE_Y + 0.02, 0.36, v);
    const baseR = lerp(0.18, 0.82, Math.pow(v, 0.92));
    for (let ic = 0; ic < cols; ic++) {
      const a = (ic / cols) * Math.PI * 2;
      // Crisp pleated accordion folds
      const wave = Math.sin(a * 7);
      const pleat = 0.5 + 0.5 * wave;
      const r = baseR + wave * lerp(0.015, 0.068, v);
      // Slight romantic higher back collar framing the roses
      const backLift = Math.max(0, -Math.sin(a)) * 0.22 * v;
      const x = Math.cos(a) * r;
      const z = Math.sin(a) * r;
      const ny = 0.32;
      const nx = Math.cos(a) + Math.cos(a + Math.PI * 0.5) * wave * 0.45;
      const nz = Math.sin(a) + Math.sin(a + Math.PI * 0.5) * wave * 0.45;
      const nl = Math.hypot(nx, ny, nz) || 1;
      pts.push({
        x,
        y: y + backLift,
        z,
        nx: nx / nl,
        ny: ny / nl,
        nz: nz / nl,
        pleat,
        v,
        ch: PAPER_RAMP[(ir + ic) % PAPER_RAMP.length],
      });
    }
  }
  return pts;
}

// Wide velvety crimson red satin bow & flowing forked ribbon tails (matches screenshot 2)
function buildCrimsonRibbon(): RibbonPoint[] {
  const pts: RibbonPoint[] = [];
  // Waist wrap band
  for (let row = 0; row < 4; row++) {
    const ry = BOUQUET_TIE_Y + (row - 1.5) * 0.036;
    const rr = 0.19 + Math.abs(row - 1.5) * 0.012;
    const count = 26;
    for (let i = 0; i < count; i++) {
      const a = (i / count) * Math.PI * 2;
      pts.push({
        x: Math.cos(a) * rr,
        y: ry,
        z: Math.sin(a) * rr,
        nx: Math.cos(a),
        ny: 0.15,
        nz: Math.sin(a),
        role: 'band',
        v: 0,
        ch: row === 1 || row === 2 ? '=' : '-',
      });
    }
  }

  // Center velvet knot
  for (let ky = -1; ky <= 1; ky++) {
    for (let kx = -1; kx <= 1; kx++) {
      pts.push({
        x: kx * 0.036,
        y: BOUQUET_TIE_Y + ky * 0.034,
        z: 0.225,
        nx: kx * 0.2,
        ny: ky * 0.2,
        nz: 0.96,
        role: 'knot',
        v: 0.05,
        ch: '@',
      });
    }
  }

  // Lush wide flared bow loops (multiple horizontal thickness stripes for velvety satin look)
  for (let side = -1; side <= 1; side += 2) {
    for (let strand = -2; strand <= 2; strand++) {
      const sOff = strand * 0.022;
      for (let i = 0; i < 16; i++) {
        const t = (i / 15) * Math.PI * 2;
        const flare = 0.5 - 0.5 * Math.cos(t);
        const bx = side * (0.045 + flare * 0.3);
        const by = BOUQUET_TIE_Y + 0.03 + Math.sin(t) * (0.1 + flare * 0.055) + sOff;
        const bz = 0.22 + Math.sin(t * 0.5) * 0.055 + (1 - Math.abs(strand) * 0.2) * 0.02;
        pts.push({
          x: bx,
          y: by,
          z: bz,
          nx: side * 0.25,
          ny: strand * 0.18 + Math.sin(t) * 0.35,
          nz: 0.88,
          role: 'bow',
          v: 0.15 + flare * 0.25,
          ch: Math.abs(strand) === 2 ? '*' : '=',
        });
      }
    }
  }

  // Flowing tapered red ribbon tails draping cleanly over the green stems
  for (let side = -1; side <= 1; side += 2) {
    for (let row = 0; row < 15; row++) {
      const v = row / 14;
      const cx = side * (0.055 + v * 0.26 + Math.sin(v * Math.PI) * 0.03);
      const cy = BOUQUET_TIE_Y - 0.03 - v * 0.48;
      const cz = 0.22 + Math.sin(v * Math.PI * 0.85) * 0.065;
      const wCount = 3;
      for (let iw = 0; iw < wCount; iw++) {
        const wOff = (iw - 1) * lerp(0.028, 0.038, v);
        // Subtle notched swallowtail edge at tip
        if (row === 14 && iw === 1) continue;
        pts.push({
          x: cx + wOff,
          y: cy,
          z: cz,
          nx: side * 0.2,
          ny: 0.1,
          nz: 0.96,
          role: 'tail',
          v,
          ch: iw === 1 ? '=' : ':',
        });
      }
    }
  }
  return pts;
}

function buildBouquetStems(): StemPoint[] {
  const pts: StemPoint[] = [];
  BOUQUET_ROSES.forEach((r, roseIdx) => {
    const rings = 11;
    for (let ir = 0; ir <= rings; ir++) {
      const u = ir / rings;
      const around = 2;
      for (let ia = 0; ia < around; ia++) {
        const ang = (ia / around) * Math.PI * 2 + ir * 1.15;
        const cIdx = Math.min(STEM_RAMP.length - 1, Math.floor((0.28 + u * 0.72) * STEM_RAMP.length));
        pts.push({ roseIdx, u, ang, rad: r.isBud ? 0.018 : 0.026, ch: STEM_RAMP[cIdx] });
      }
    }
  });
  return pts;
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
    const r = 0.68 + rand() * 0.72;
    return {
      baseX: Math.cos(a) * r,
      baseY: -0.25 + rand() * 1.45,
      baseZ: Math.sin(a) * r,
      phase: rand() * Math.PI * 2,
      speed: 0.16 + rand() * 0.24,
      drift: 0.05 + rand() * 0.08,
      ch: rand() > 0.58 ? '✦' : rand() > 0.28 ? '+' : '.',
      color: colors[i % colors.length],
    };
  });
}

// Rich layered rose shading: dark velvety shadows inside fold, bright luminous rims on outer edges
function colorForRose(palette: RosePalette, s: number, light: number): string {
  const lum = clamp01(light * 0.52 + s * 0.62);
  if (palette === 'crimson') {
    if (lum > 0.84) return 'rgba(255, 196, 208, 1)';
    if (lum > 0.62) return 'rgba(244, 63, 94, 1)';
    if (lum > 0.4) return 'rgba(190, 18, 60, 1)';
    return 'rgba(105, 8, 36, 1)';
  }
  if (palette === 'magenta') {
    if (lum > 0.84) return 'rgba(255, 224, 242, 1)';
    if (lum > 0.62) return 'rgba(244, 114, 182, 1)';
    if (lum > 0.4) return 'rgba(219, 39, 119, 1)';
    return 'rgba(112, 18, 68, 1)';
  }
  if (palette === 'blush') {
    if (lum > 0.8) return 'rgba(255, 244, 248, 1)';
    if (lum > 0.56) return 'rgba(249, 168, 212, 1)';
    if (lum > 0.36) return 'rgba(219, 112, 152, 1)';
    return 'rgba(128, 48, 82, 1)';
  }
  // pearl white with sculptural cool-charcoal inner shadows
  if (lum > 0.78) return 'rgba(255, 252, 254, 1)';
  if (lum > 0.56) return 'rgba(236, 226, 232, 1)';
  if (lum > 0.38) return 'rgba(176, 160, 172, 1)';
  return 'rgba(92, 80, 92, 1)';
}

const SOIL_POINTS = buildSoilPoints();
const PAPER_POINTS = buildPaperCone();
const RIBBON_POINTS = buildCrimsonRibbon();
const BOUQUET_STEM_POINTS = buildBouquetStems();
const HEART_CLOUD = buildHeartCloud();
const FLORAL_SPARKS = buildSparks(201023, 44);
const ROSE_SPARKS = buildSparks(99123, 36);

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
  const gx = spec.gx;
  const gz = spec.gz;
  const gy = soilY + uu * spec.gh;

  const yB = lerp(BOUQUET_STEM_BOTTOM_Y, spec.byTip, uu);
  const tieU = (BOUQUET_TIE_Y - BOUQUET_STEM_BOTTOM_Y) / Math.max(0.2, spec.byTip - BOUQUET_STEM_BOTTOM_Y);
  let bx = 0;
  let bz = 0;
  if (uu <= tieU) {
    const k = clamp01(uu / Math.max(0.05, tieU));
    bx = lerp(-spec.bxTip * 0.2, spec.bxBase, k);
    bz = lerp(-spec.bzTip * 0.2, spec.bzBase, k);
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
  const arcDip = Math.min(0.12, (springX * springX + springZ * springZ) * 0.32) * Math.max(0, flex);
  return {
    x: lerp(gx, bx, gatherT) + (springX + breeze) * flex,
    y: lerp(gy, yB, gatherT) - arcDip,
    z: lerp(gz, bz, gatherT) + (springZ + breeze * 0.4) * flex,
  };
}

// Tiny crisp real-canvas preview thumbnail (draws the actual sculpted Buquê or Rosa!)
const MiniSculpturePreview: React.FC<{ kind: FlowerMode }> = ({ kind }) => {
  const ref = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const size = 68;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = size * dpr;
    canvas.height = size * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    ctx.fillStyle = '#070112';
    ctx.fillRect(0, 0, size, size);

    const glow = ctx.createRadialGradient(size * 0.5, size * 0.44, 2, size * 0.5, size * 0.5, size * 0.58);
    glow.addColorStop(0, kind === 'buque' ? 'rgba(244, 114, 182, 0.35)' : 'rgba(225, 29, 72, 0.42)');
    glow.addColorStop(1, 'rgba(7, 1, 18, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, size, size);

    const cx = size * 0.5;
    const cy = kind === 'buque' ? size * 0.54 : size * 0.52;
    const unit = kind === 'buque' ? size * 0.38 : size * 0.41;
    const focal = 3.2;

    const yaw = 0.22;
    const pitch = kind === 'buque' ? -0.14 : -0.32;
    const cosY = Math.cos(yaw);
    const sinY = Math.sin(yaw);
    const cosP = Math.cos(pitch);
    const sinP = Math.sin(pitch);

    const draws: Array<{ x: number; y: number; z: number; c: string; r: number }> = [];
    const add = (x: number, y: number, z: number, c: string, r: number) => {
      const x1 = x * cosY + z * sinY;
      const z1 = -x * sinY + z * cosY;
      const y2 = y * cosP - z1 * sinP;
      const z2 = y * sinP + z1 * cosP;
      const p = focal / Math.max(0.8, focal - z2);
      draws.push({ x: cx + x1 * unit * p, y: cy - y2 * unit * p, z: z2, c, r: r * p });
    };

    if (kind === 'rosa') {
      for (let i = 0; i < HERO_ROSE_PETALS.length; i += 2) {
        const pt = HERO_ROSE_PETALS[i];
        add(pt.x * 0.9, pt.y * 0.9 + 0.16, pt.z * 0.9, colorForRose('magenta', pt.s, 0.65), 1.35);
      }
      for (let i = 0; i < 10; i++) {
        const u = i / 9;
        add(0, lerp(0.12, -0.92, u), 0, '#4ade80', 1.4);
      }
      for (let i = 0; i < HERO_ROSE_LEAVES.length; i += 3) {
        const lf = HERO_ROSE_LEAVES[i];
        add(lf.x * 0.9, lf.y * 0.9 + 0.08, lf.z * 0.9, lf.edge > 0.6 ? '#86efac' : '#16a34a', 1.25);
      }
    } else {
      // Miniature bouquet preview: paper cone + crimson bow + stems + clustered roses
      for (let i = 0; i < PAPER_POINTS.length; i += 4) {
        const pp = PAPER_POINTS[i];
        add(pp.x * 0.9, pp.y * 0.9, pp.z * 0.9, pp.pleat > 0.5 ? '#fce7f3' : '#9d6b80', 1.15);
      }
      for (let i = 0; i < BOUQUET_STEM_POINTS.length; i += 5) {
        const sp = BOUQUET_STEM_POINTS[i];
        const spec = BOUQUET_ROSES[sp.roseIdx];
        if (sp.u > 0.48) continue;
        const pos = evalBouquetStem(spec, sp.u, 1, 1, 0, 0, 0);
        add(pos.x * 0.9, pos.y * 0.9, pos.z * 0.9, '#4ade80', 1.15);
      }
      for (let i = 0; i < RIBBON_POINTS.length; i += 3) {
        const rb = RIBBON_POINTS[i];
        add(rb.x * 0.92, rb.y * 0.9, rb.z * 0.92, rb.role === 'bow' ? '#fb7185' : '#e11d48', 1.3);
      }
      BOUQUET_ROSES.forEach((spec) => {
        const tpl = spec.isBud ? BOUQUET_BUD_SMALL : BOUQUET_ROSE_SMALL;
        const step = spec.isBud ? 2 : 3;
        for (let i = 0; i < tpl.length; i += step) {
          const p = tpl[i];
          const o = orientByTilt(p.x * spec.scale * 0.85, p.y * spec.scale * 0.85, p.z * spec.scale * 0.85, spec.tiltX, spec.tiltZ);
          add(
            (spec.bxTip + o.x) * 0.9,
            (spec.byTip + o.y) * 0.9,
            (spec.bzTip + o.z) * 0.9,
            colorForRose(spec.palette, p.s, 0.72),
            spec.isBud ? 1.0 : 1.2
          );
        }
      });
    }

    draws.sort((a, b) => a.z - b.z);
    for (let i = 0; i < draws.length; i++) {
      const d = draws[i];
      ctx.fillStyle = d.c;
      ctx.fillRect(d.x - d.r * 0.5, d.y - d.r * 0.5, d.r, d.r);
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

  // Bouquet growth state (starts as sprout, grows on view, resets only after 3s out of view)
  const growthRef = useRef<number>(prefersReducedMotion ? 1 : 0.04);
  const viewingBouquetRef = useRef<boolean>(false);
  const resetTimerRef = useRef<number | null>(null);

  const flowerRotRef = useRef({
    yaw: 0.16,
    pitch: -0.14,
    velYaw: 0,
    velPitch: 0,
    dragging: false,
    lastX: 0,
    lastY: 0,
    pointerId: -1,
    lastInteractMs: 0,
    resetting: false,
  });

  // Damped spring-pendulum physics for every bouquet rose, ribbon bow/tails, and single rose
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

  // Clear pending bouquet reset timer on unmount
  useEffect(() => {
    return () => {
      if (resetTimerRef.current !== null) {
        window.clearTimeout(resetTimerRef.current);
        resetTimerRef.current = null;
      }
    };
  }, []);

  // ===== EFFECT 1: Render TOP FLORAL SQUARE (Buquê ↔ Rosa) =====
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

    const drawList: DrawSlot[] = [];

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

    const push = (
      x: number,
      y: number,
      z: number,
      nx: number,
      ny: number,
      nz: number,
      cosY: number,
      sinY: number,
      cosP: number,
      sinP: number,
      cx: number,
      cy: number,
      unitScale: number,
      focal: number,
      baseSize: number,
      ch: string,
      colorFn: (light: number, depthFade: number) => { color: string; alpha: number; sizeMul: number }
    ) => {
      const rx1 = x * cosY + z * sinY;
      const rz1 = -x * sinY + z * cosY;
      const ry2 = y * cosP - rz1 * sinP;
      const rz2 = y * sinP + rz1 * cosP;

      const rnx1 = nx * cosY + nz * sinY;
      const rnz1 = -nx * sinY + nz * cosY;
      const rny2 = ny * cosP - rnz1 * sinP;
      const rnz2 = ny * sinP + rnz1 * cosP;

      const dist = focal - rz2;
      if (dist < 0.72) return;
      const persp = focal / dist;
      const sx = cx + rx1 * unitScale * persp;
      const sy = cy - ry2 * unitScale * persp;
      if (sx < -18 || sx > width + 18 || sy < -18 || sy > height + 18) return;

      const light = Math.max(0, rnx1 * 0.25 + rny2 * 0.6 + rnz2 * 0.76);
      const depthFade = Math.max(0.26, Math.min(1, (rz2 + 1.45) / 2.75));
      const st = colorFn(light, depthFade);
      if (st.alpha <= 0.03) return;
      drawList.push({
        sx,
        sy,
        sz: rz2,
        color: st.color,
        ch,
        size: baseSize * persp * st.sizeMul,
        alpha: st.alpha,
      });
    };

    const render = (now: number) => {
      if (disposed || (!isVisible && !prefersReducedMotion) || document.hidden) return;
      const dt = Math.min(0.05, Math.max(0.001, (now - lastNow) * 0.001));
      lastNow = now;
      const t = now * 0.001;
      const rot = flowerRotRef.current;
      const activeMode = flowerModeRef.current;

      // Grow bouquet automatically when viewing; stay open once fully grown
      if (activeMode === 'buque' && viewingBouquetRef.current && !prefersReducedMotion) {
        if (growthRef.current < 1) {
          growthRef.current = Math.min(1, growthRef.current + dt / GROW_SECONDS);
        }
      }

      // Smooth rotation inertia / gentle auto-orbit / reset
      const prevYawVel = rot.velYaw;
      const defaultPitch = activeMode === 'rosa' ? -0.3 : -0.13;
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
        if (!prefersReducedMotion && now - rot.lastInteractMs > 2400) {
          rot.yaw += dt * 0.28;
        }
      }

      if (rot.yaw > Math.PI * 2 || rot.yaw < -Math.PI * 2) rot.yaw %= Math.PI * 2;
      if (rot.pitch > Math.PI * 2 || rot.pitch < -Math.PI * 2) rot.pitch %= Math.PI * 2;

      // Integrate real damped spring physics
      const stepDt = Math.min(0.033, dt);
      const yawAccel = (rot.velYaw - prevYawVel) / Math.max(0.008, stepDt);
      const spinCent = Math.min(2.4, Math.abs(rot.velYaw) * 0.22);
      const bSprings = bouquetSpringsRef.current;

      if (!prefersReducedMotion) {
        for (let i = 0; i < bSprings.length; i++) {
          const sp = bSprings[i];
          const spec = BOUQUET_ROSES[i];
          const rl = Math.hypot(spec.bxTip, spec.bzTip) || 1;
          const cxT = (spec.bxTip / rl) * spinCent * 0.13 * sp.flexMul;
          const czT = (spec.bzTip / rl) * spinCent * 0.13 * sp.flexMul;
          sp.vx += ((cxT - sp.sx) * sp.stiffness - sp.vx * sp.damping - spec.bzTip * yawAccel * 0.006 * sp.flexMul) * stepDt;
          sp.vz += ((czT - sp.sz) * sp.stiffness - sp.vz * sp.damping + spec.bxTip * yawAccel * 0.006 * sp.flexMul) * stepDt;
          sp.sx += sp.vx * stepDt;
          sp.sz += sp.vz * stepDt;
          const m = Math.hypot(sp.sx, sp.sz);
          if (m > 0.36) {
            sp.sx = (sp.sx / m) * 0.36;
            sp.sz = (sp.sz / m) * 0.36;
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

      // Velvet obsidian background
      ctx.fillStyle = '#05010c';
      ctx.fillRect(0, 0, width, height);

      const g = growthRef.current;
      const bgGlow = ctx.createRadialGradient(
        width * 0.5,
        height * 0.44,
        width * 0.03,
        width * 0.5,
        height * 0.5,
        width * 0.62
      );
      if (activeMode === 'rosa') {
        bgGlow.addColorStop(0, 'rgba(225, 29, 72, 0.28)');
        bgGlow.addColorStop(0.45, 'rgba(131, 24, 67, 0.16)');
        bgGlow.addColorStop(1, 'rgba(5, 1, 12, 0)');
      } else {
        const roseHalo = smoothstep(0.35, 0.9, g);
        bgGlow.addColorStop(0, `rgba(244, 114, 182, ${(0.08 + roseHalo * 0.24).toFixed(3)})`);
        bgGlow.addColorStop(0.45, `rgba(159, 18, 57, ${(0.06 + roseHalo * 0.14).toFixed(3)})`);
        bgGlow.addColorStop(1, 'rgba(5, 1, 12, 0)');
      }
      ctx.fillStyle = bgGlow;
      ctx.fillRect(0, 0, width, height);

      const cx = width * 0.5;
      const focal = 3.2;
      const baseSize = Math.max(6.8, Math.min(11.6, width * 0.027));
      drawList.length = 0;

      if (activeMode === 'rosa') {
        // ===== SINGLE SCULPTED DIGITAL ROSE (OBJECT_001) =====
        const sr = singleRoseSpringRef.current;
        const breeze = prefersReducedMotion ? 0 : Math.sin(t * 1.15) * 0.03;
        const swayX = sr.sx + breeze;
        const swayZ = sr.sz + breeze * 0.4;
        const unitScale = width * 0.48;
        const cy = height * 0.52;

        // Emerald stem
        for (let i = 0; i < 26; i++) {
          const u = i / 25;
          const flex = u * u;
          const y = lerp(-0.92, 0.06, u);
          for (let side = -1; side <= 1; side += 2) {
            push(
              swayX * flex + side * 0.034,
              y,
              swayZ * flex,
              side * 0.6,
              0.2,
              0.78,
              cosY,
              sinY,
              cosP,
              sinP,
              cx,
              cy,
              unitScale,
              focal,
              baseSize,
              i % 2 === 0 ? '|' : '#',
              (light, df) => ({
                color: light > 0.55 ? 'rgba(134, 239, 172, 1)' : 'rgba(22, 163, 74, 1)',
                alpha: 0.45 + df * 0.55,
                sizeMul: 0.92,
              })
            );
          }
        }

        // Green calyx cup under rose head
        for (let i = 0; i < 12; i++) {
          const a = (i / 12) * Math.PI * 2;
          push(
            swayX + Math.cos(a) * 0.16,
            0.05 + Math.sin(i) * 0.025,
            swayZ + Math.sin(a) * 0.16,
            Math.cos(a),
            -0.3,
            Math.sin(a),
            cosY,
            sinY,
            cosP,
            sinP,
            cx,
            cy,
            unitScale,
            focal,
            baseSize,
            'v',
            (light, df) => ({
              color: light > 0.5 ? 'rgba(110, 231, 183, 1)' : 'rgba(21, 128, 61, 1)',
              alpha: 0.5 + df * 0.5,
              sizeMul: 0.96,
            })
          );
        }

        // Two arched emerald leaves
        for (let i = 0; i < HERO_ROSE_LEAVES.length; i++) {
          const lf = HERO_ROSE_LEAVES[i];
          const leafFlex = clamp01((lf.y + 0.92) / 1.0);
          push(
            lf.x + swayX * leafFlex * 0.85,
            lf.y,
            lf.z + swayZ * leafFlex * 0.85,
            lf.nx,
            lf.ny,
            lf.nz,
            cosY,
            sinY,
            cosP,
            sinP,
            cx,
            cy,
            unitScale,
            focal,
            baseSize,
            lf.ch,
            (light, df) => ({
              color:
                lf.edge > 0.65 || light > 0.7
                  ? 'rgba(134, 239, 172, 1)'
                  : light > 0.44
                  ? 'rgba(34, 197, 94, 1)'
                  : 'rgba(14, 92, 54, 1)',
              alpha: 0.44 + df * 0.56,
              sizeMul: 0.86,
            })
          );
        }

        // High-density spiral rose petals (crimson/magenta velvet fading to luminous pink edges)
        for (let i = 0; i < HERO_ROSE_PETALS.length; i++) {
          const pt = HERO_ROSE_PETALS[i];
          push(
            pt.x + swayX,
            pt.y + 0.14,
            pt.z + swayZ,
            pt.nx,
            pt.ny,
            pt.nz,
            cosY,
            sinY,
            cosP,
            sinP,
            cx,
            cy,
            unitScale,
            focal,
            baseSize,
            pt.ch,
            (light, df) => ({
              color: colorForRose('magenta', pt.s, light),
              alpha: (0.48 + df * 0.52) * (0.72 + pt.s * 0.28),
              sizeMul: 0.82 + pt.s * 0.22,
            })
          );
        }

        // Soft ruby/pink floating sparks
        for (let i = 0; i < ROSE_SPARKS.length; i++) {
          const sk = ROSE_SPARKS[i];
          const fy = prefersReducedMotion ? 0 : ((t * sk.speed + sk.phase) % 0.75) - 0.35;
          const fx = prefersReducedMotion ? 0 : Math.sin(t * 1.1 + sk.phase) * sk.drift;
          const tw = prefersReducedMotion ? 0.6 : 0.35 + 0.65 * Math.sin(t * 2.5 + sk.phase);
          push(
            sk.baseX + fx,
            sk.baseY + fy,
            sk.baseZ,
            0,
            1,
            0,
            cosY,
            sinY,
            cosP,
            sinP,
            cx,
            cy,
            unitScale,
            focal,
            baseSize,
            sk.ch,
            (_l, df) => ({ color: sk.color, alpha: tw * df * 0.78, sizeMul: 0.78 })
          );
        }
      } else {
        // ===== LUSH SPIRAL-ROSE BOUQUET (OBJECT_006) =====
        const gatherT = smoothstep(0.55, 0.86, g);
        const paperAlpha = smoothstep(0.68, 0.9, g);
        const ribbonAlpha = smoothstep(0.76, 0.96, g);
        const soilAlpha = 0.72 + 0.28 * (1 - gatherT);
        const breath = prefersReducedMotion ? 1 : 1 + Math.sin(t * 1.35) * 0.018 * paperAlpha;
        const unitScale = width * lerp(0.41, 0.49, gatherT) * breath;
        const cy = height * 0.56;

        // 1) Soft undulating soil mound at the base
        for (let i = 0; i < SOIL_POINTS.length; i++) {
          const p = SOIL_POINTS[i];
          push(
            p.x,
            p.y,
            p.z,
            p.nx,
            p.ny,
            p.nz,
            cosY,
            sinY,
            cosP,
            sinP,
            cx,
            cy,
            unitScale,
            focal,
            baseSize,
            p.ch,
            (light, df) => ({
              color: light > 0.6 ? 'rgba(182, 126, 134, 1)' : 'rgba(96, 56, 66, 1)',
              alpha: soilAlpha * (0.28 + df * 0.58) * (0.45 + p.heightRatio * 0.55),
              sizeMul: 0.82,
            })
          );
        }

        // 2) Green stems rising from soil and gathering into bouquet waist
        const growFracs: number[] = [];
        const roseTips: Array<{ pos: Vec3; bloomT: number; budT: number }> = [];
        for (let ri = 0; ri < BOUQUET_ROSES.length; ri++) {
          const spec = BOUQUET_ROSES[ri];
          const gf = smoothstep(0.02 + spec.startDelay * 0.45, 0.42 + spec.startDelay * 0.42, g);
          const budT = smoothstep(0.28 + spec.startDelay * 0.35, 0.52 + spec.startDelay * 0.3, g);
          const bloomT = smoothstep(0.42 + spec.startDelay * 0.32, 0.78 + spec.startDelay * 0.24, g);
          growFracs.push(gf);
          const sp = bSprings[ri];
          const br = prefersReducedMotion ? 0 : Math.sin(t * 1.2 + ri * 0.7) * 0.028;
          roseTips.push({ pos: evalBouquetStem(spec, 1, Math.max(0.01, gf), gatherT, sp.sx, sp.sz, br), bloomT, budT });
        }

        for (let i = 0; i < BOUQUET_STEM_POINTS.length; i++) {
          const pt = BOUQUET_STEM_POINTS[i];
          const gf = growFracs[pt.roseIdx];
          if (gf < 0.02) continue;
          const spec = BOUQUET_ROSES[pt.roseIdx];
          const sp = bSprings[pt.roseIdx];
          const br = prefersReducedMotion ? 0 : Math.sin(t * 1.2 + pt.roseIdx * 0.7) * 0.028;
          const pos = evalBouquetStem(spec, pt.u, gf, gatherT, sp.sx, sp.sz, br);
          push(
            pos.x + Math.cos(pt.ang) * pt.rad,
            pos.y,
            pos.z + Math.sin(pt.ang) * pt.rad,
            Math.cos(pt.ang),
            0.15,
            Math.sin(pt.ang),
            cosY,
            sinY,
            cosP,
            sinP,
            cx,
            cy,
            unitScale,
            focal,
            baseSize,
            pt.ch,
            (light, df) => ({
              color: light > 0.62 ? 'rgba(134, 239, 172, 1)' : light > 0.4 ? 'rgba(34, 197, 94, 1)' : 'rgba(20, 83, 45, 1)',
              alpha: (0.45 + df * 0.55) * clamp01(gf * 1.4),
              sizeMul: 0.84,
            })
          );
        }

        // 3) Pleated white-blush wrapping paper cone
        if (paperAlpha > 0.02) {
          const rSp = ribbonSpringRef.current;
          for (let i = 0; i < PAPER_POINTS.length; i++) {
            const pp = PAPER_POINTS[i];
            const pSway = pp.v * 0.35;
            push(
              pp.x + rSp.sx * pSway,
              pp.y,
              pp.z + rSp.sz * pSway,
              pp.nx,
              pp.ny,
              pp.nz,
              cosY,
              sinY,
              cosP,
              sinP,
              cx,
              cy,
              unitScale,
              focal,
              baseSize,
              pp.ch,
              (light, df) => {
                const lum = clamp01(light * 0.55 + pp.pleat * 0.48);
                const color =
                  lum > 0.72
                    ? 'rgba(255, 245, 250, 1)'
                    : lum > 0.48
                    ? 'rgba(232, 204, 214, 1)'
                    : 'rgba(146, 108, 122, 1)';
                return { color, alpha: paperAlpha * (0.44 + df * 0.54), sizeMul: 0.82 };
              }
            );
          }
        }

        // 4) Rich wide crimson red velvet satin bow & flowing tails
        if (ribbonAlpha > 0.02) {
          const rSp = ribbonSpringRef.current;
          for (let i = 0; i < RIBBON_POINTS.length; i++) {
            const rb = RIBBON_POINTS[i];
            const flutter = rb.role === 'tail' && !prefersReducedMotion ? Math.sin(t * 2.1 + rb.v * 4) * 0.018 * rb.v : 0;
            push(
              rb.x + flutter + rSp.sx * (rb.role === 'tail' ? rb.v * 1.1 : 0.16),
              rb.y,
              rb.z + flutter * 0.5 + rSp.sz * (rb.role === 'tail' ? rb.v * 1.1 : 0.16),
              rb.nx,
              rb.ny,
              rb.nz,
              cosY,
              sinY,
              cosP,
              sinP,
              cx,
              cy,
              unitScale,
              focal,
              baseSize,
              rb.ch,
              (light, df) => {
                const lum = light * 0.78 + (rb.role === 'knot' ? 0.2 : 0);
                const color =
                  lum > 0.72
                    ? 'rgba(253, 164, 175, 1)'
                    : lum > 0.44
                    ? 'rgba(225, 29, 72, 1)'
                    : 'rgba(136, 19, 55, 1)';
                return { color, alpha: ribbonAlpha * (0.56 + df * 0.44), sizeMul: rb.role === 'band' ? 0.92 : 0.9 };
              }
            );
          }
        }

        // 5) 13 Sculpted Spiral Roses + 4 Peeking Buds
        for (let ri = 0; ri < BOUQUET_ROSES.length; ri++) {
          const spec = BOUQUET_ROSES[ri];
          const tip = roseTips[ri];
          if (tip.budT < 0.04) continue;
          const openScale = lerp(0.28, 1.0, tip.bloomT) * spec.scale;
          const tpl = spec.isBud ? BOUQUET_BUD_SMALL : BOUQUET_ROSE_SMALL;
          const sp = bSprings[ri];

          for (let pi = 0; pi < tpl.length; pi++) {
            const p = tpl[pi];
            // Tilt petals gently outward along dome normal + live spring wobble
            const o = orientByTilt(
              p.x * openScale,
              p.y * openScale,
              p.z * openScale,
              spec.tiltX + sp.sx * 0.9,
              spec.tiltZ + sp.sz * 0.9
            );
            const on = orientByTilt(p.nx, p.ny, p.nz, spec.tiltX, spec.tiltZ);
            push(
              tip.pos.x + o.x,
              tip.pos.y + o.y,
              tip.pos.z + o.z,
              on.x,
              on.y,
              on.z,
              cosY,
              sinY,
              cosP,
              sinP,
              cx,
              cy,
              unitScale,
              focal,
              baseSize,
              p.ch,
              (light, df) => ({
                color: colorForRose(spec.palette, p.s, light),
                alpha: tip.budT * (0.54 + df * 0.46),
                sizeMul: spec.isBud ? 0.78 : 0.76 + p.s * 0.16,
              })
            );
          }
        }

        // 6) Gentle floating rose sparks once blooming
        const sparkAlpha = smoothstep(0.55, 0.92, g);
        if (sparkAlpha > 0.02) {
          for (let i = 0; i < FLORAL_SPARKS.length; i++) {
            const sk = FLORAL_SPARKS[i];
            const fy = prefersReducedMotion ? 0 : ((t * sk.speed + sk.phase) % 0.8) - 0.38;
            const fx = prefersReducedMotion ? 0 : Math.sin(t * 1.15 + sk.phase) * sk.drift;
            const tw = prefersReducedMotion ? 0.65 : 0.38 + 0.62 * Math.sin(t * 2.6 + sk.phase);
            push(
              sk.baseX + fx,
              sk.baseY + fy,
              sk.baseZ,
              0,
              1,
              0,
              cosY,
              sinY,
              cosP,
              sinP,
              cx,
              cy,
              unitScale,
              focal,
              baseSize,
              sk.ch,
              (_l, df) => ({ color: sk.color, alpha: sparkAlpha * tw * df * 0.82, sizeMul: 0.78 })
            );
          }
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

  // ===== EFFECT 2: Render BOTTOM INDEPENDENT HEART SQUARE =====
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

    const drawList: DrawSlot[] = [];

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

      ctx.fillStyle = '#05010c';
      ctx.fillRect(0, 0, width, height);

      const bgGlow = ctx.createRadialGradient(width * 0.5, height * 0.48, width * 0.04, width * 0.5, height * 0.5, width * 0.58);
      bgGlow.addColorStop(0, 'rgba(244, 114, 182, 0.28)');
      bgGlow.addColorStop(0.5, 'rgba(157, 23, 77, 0.14)');
      bgGlow.addColorStop(1, 'rgba(5, 1, 12, 0)');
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

        {/* Viewport with subtle side arrows */}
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
          className="relative w-full aspect-square rounded-[28px] overflow-hidden border border-purple-400/35 bg-[#05010c] shadow-[0_24px_65px_-16px_rgba(244,114,182,0.38),inset_0_1px_0_rgba(255,255,255,0.14)] touch-none cursor-grab active:cursor-grabbing select-none"
        >
          <canvas ref={flowerCanvasRef} className="w-full h-full block" />

          {/* Left arrow */}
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

          {/* Right arrow */}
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

          {/* Reset button */}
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

          {/* Quiet caption inside frame */}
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
          className="relative w-full aspect-square rounded-[28px] overflow-hidden border border-purple-400/35 bg-[#05010c] shadow-[0_24px_65px_-16px_rgba(244,114,182,0.38),inset_0_1px_0_rgba(255,255,255,0.14)] touch-none cursor-grab active:cursor-grabbing select-none"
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
