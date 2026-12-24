import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import type { SeasonalMascotKind } from '../../utils/seasonalEngine';

export type MascotPose = 'walking' | 'sitting' | 'dancing' | 'sleeping' | 'waving';

interface SeasonalMascot3DProps {
  kind: Exclude<SeasonalMascotKind, 'none'>;
  pose: MascotPose;
  boostToken: number;
  reducedMotion: boolean;
  onTap: () => void;
  className?: string;
}

// Module-scope reusable scratch objects (zero per-frame GC allocations)
const _pointerNdc = new THREE.Vector2();
const _raycaster = new THREE.Raycaster();
_raycaster.layers.set(1);

function createContactShadowTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createRadialGradient(64, 64, 8, 64, 64, 60);
    grad.addColorStop(0, 'rgba(6, 2, 16, 0.72)');
    grad.addColorStop(0.55, 'rgba(18, 8, 38, 0.34)');
    grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 128, 128);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createVelvetTextures(maxAniso: number): {
  map: THREE.CanvasTexture;
  bumpMap: THREE.CanvasTexture;
} {
  const size = 256;
  const colorCanvas = document.createElement('canvas');
  colorCanvas.width = size;
  colorCanvas.height = size;
  const cCtx = colorCanvas.getContext('2d')!;

  const grad = cCtx.createLinearGradient(0, 0, 0, size);
  grad.addColorStop(0, '#dc1f3f');
  grad.addColorStop(0.52, '#bf1234');
  grad.addColorStop(1, '#880e2b');
  cCtx.fillStyle = grad;
  cCtx.fillRect(0, 0, size, size);

  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = size;
  bumpCanvas.height = size;
  const bCtx = bumpCanvas.getContext('2d')!;
  bCtx.fillStyle = '#808080';
  bCtx.fillRect(0, 0, size, size);

  // Fine plush velvet weave grain
  for (let i = 0; i < 4200; i++) {
    const x = (i * 53.7) % size;
    const y = (i * 29.3) % size;
    const bright = 105 + ((i * 19) % 55);
    cCtx.fillStyle = `rgba(255, ${180 + (i % 40)}, ${195 + (i % 35)}, 0.032)`;
    cCtx.fillRect(x, y, 2, 2);
    bCtx.fillStyle = `rgb(${bright},${bright},${bright})`;
    bCtx.fillRect(x, y, 2, 1.5);
  }

  const map = new THREE.CanvasTexture(colorCanvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = map.wrapT = THREE.RepeatWrapping;
  map.anisotropy = maxAniso;

  const bumpMap = new THREE.CanvasTexture(bumpCanvas);
  bumpMap.wrapS = bumpMap.wrapT = THREE.RepeatWrapping;
  bumpMap.anisotropy = maxAniso;

  return { map, bumpMap };
}

function createFurTextures(maxAniso: number): {
  map: THREE.CanvasTexture;
  bumpMap: THREE.CanvasTexture;
} {
  const size = 256;
  const cCanvas = document.createElement('canvas');
  cCanvas.width = size;
  cCanvas.height = size;
  const cCtx = cCanvas.getContext('2d')!;
  cCtx.fillStyle = '#fcf8f4';
  cCtx.fillRect(0, 0, size, size);

  const bCanvas = document.createElement('canvas');
  bCanvas.width = size;
  bCanvas.height = size;
  const bCtx = bCanvas.getContext('2d')!;
  bCtx.fillStyle = '#707070';
  bCtx.fillRect(0, 0, size, size);

  // Soft curly plush wool tufts
  for (let i = 0; i < 420; i++) {
    const x = (i * 67.3) % size;
    const y = (i * 41.9) % size;
    const r = 5 + (i % 7);
    const cg = cCtx.createRadialGradient(x, y, 1, x, y, r);
    cg.addColorStop(0, '#ffffff');
    cg.addColorStop(1, '#ede3da');
    cCtx.fillStyle = cg;
    cCtx.beginPath();
    cCtx.arc(x, y, r, 0, Math.PI * 2);
    cCtx.fill();

    const bg = bCtx.createRadialGradient(x, y, 1, x, y, r);
    bg.addColorStop(0, '#efefef');
    bg.addColorStop(1, '#585858');
    bCtx.fillStyle = bg;
    bCtx.beginPath();
    bCtx.arc(x, y, r, 0, Math.PI * 2);
    bCtx.fill();
  }

  const map = new THREE.CanvasTexture(cCanvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = map.wrapT = THREE.RepeatWrapping;
  map.anisotropy = maxAniso;

  const bumpMap = new THREE.CanvasTexture(bCanvas);
  bumpMap.wrapS = bumpMap.wrapT = THREE.RepeatWrapping;
  bumpMap.anisotropy = maxAniso;

  return { map, bumpMap };
}

function createScarfTexture(maxAniso: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 128;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#fff5e9';
  ctx.fillRect(0, 0, 256, 128);

  const stripes = [
    { y: 0, h: 22, color: '#9f1239' },
    { y: 26, h: 8, color: '#e8c589' },
    { y: 42, h: 26, color: '#be123c' },
    { y: 74, h: 8, color: '#e8c589' },
    { y: 92, h: 24, color: '#9f1239' },
  ];
  for (const s of stripes) {
    ctx.fillStyle = s.color;
    ctx.fillRect(0, s.y, 256, s.h);
  }
  // Knit stitch diagonal ticks
  ctx.fillStyle = 'rgba(255,255,255,0.12)';
  for (let y = 0; y < 128; y += 8) {
    for (let x = 0; x < 256; x += 10) {
      ctx.fillRect(x, y, 4, 2);
      ctx.fillRect(x + 4, y + 3, 4, 2);
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.anisotropy = maxAniso;
  return tex;
}

function createSkinTexture(maxAniso: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;
  const grad = ctx.createRadialGradient(128, 122, 24, 128, 128, 136);
  grad.addColorStop(0, '#ffe3cb');
  grad.addColorStop(0.65, '#f6c3a0');
  grad.addColorStop(1, '#e8a885');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 256);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAniso;
  return tex;
}

function disposeObjectTree(root: THREE.Object3D) {
  const geometries = new Set<THREE.BufferGeometry>();
  const materials = new Set<THREE.Material>();
  const textures = new Set<THREE.Texture>();

  root.traverse((obj) => {
    if ((obj as THREE.Mesh).isMesh || (obj as THREE.Points).isPoints) {
      const m = obj as THREE.Mesh;
      if (m.geometry) geometries.add(m.geometry);
      const mats = Array.isArray(m.material) ? m.material : [m.material];
      for (const mat of mats) {
        if (!mat) continue;
        materials.add(mat);
        const std = mat as THREE.MeshStandardMaterial;
        if (std.map) textures.add(std.map);
        if (std.alphaMap) textures.add(std.alphaMap);
        if (std.bumpMap) textures.add(std.bumpMap);
        if (std.roughnessMap) textures.add(std.roughnessMap);
        if (std.normalMap) textures.add(std.normalMap);
      }
    }
  });

  geometries.forEach((g) => g.dispose());
  textures.forEach((t) => t.dispose());
  materials.forEach((m) => m.dispose());
}

interface CharacterRig {
  root: THREE.Group;
  bodyGroup: THREE.Group;
  headGroup?: THREE.Group;
  leftArm?: THREE.Group;
  rightArm?: THREE.Group;
  leftLeg?: THREE.Group;
  rightLeg?: THREE.Group;
  hatTailGroup?: THREE.Group;
  scarfTails?: THREE.Group;
  eyelids?: THREE.Mesh[];
  ringOuter?: THREE.Mesh;
  ringInner?: THREE.Mesh;
  starCore?: THREE.Group;
  sparkles?: THREE.InstancedMesh;
}

function buildSantaRig(maxAniso: number): CharacterRig {
  const root = new THREE.Group();
  const bodyGroup = new THREE.Group();
  root.add(bodyGroup);

  const velvetTex = createVelvetTextures(maxAniso);
  const furTex = createFurTextures(maxAniso);
  const scarfTex = createScarfTexture(maxAniso);
  const skinTex = createSkinTexture(maxAniso);

  const redVelvet = new THREE.MeshPhysicalMaterial({
    map: velvetTex.map,
    bumpMap: velvetTex.bumpMap,
    bumpScale: 0.012,
    roughness: 0.78,
    metalness: 0.03,
    sheen: 0.95,
    sheenRoughness: 0.45,
    sheenColor: new THREE.Color(0xffb3c6),
  });
  const furWhite = new THREE.MeshPhysicalMaterial({
    map: furTex.map,
    bumpMap: furTex.bumpMap,
    bumpScale: 0.03,
    roughness: 0.92,
    metalness: 0.0,
    sheen: 0.65,
    sheenRoughness: 0.72,
    sheenColor: new THREE.Color(0xfffaf5),
  });
  const skinMat = new THREE.MeshPhysicalMaterial({
    map: skinTex,
    roughness: 0.56,
    metalness: 0.01,
    sheen: 0.35,
    sheenColor: new THREE.Color(0xffd6c2),
  });
  const cheekMat = new THREE.MeshStandardMaterial({
    color: 0xf47285,
    roughness: 0.62,
    transparent: true,
    opacity: 0.72,
  });
  const noseMat = new THREE.MeshPhysicalMaterial({
    color: 0xe87b75,
    roughness: 0.38,
    clearcoat: 0.35,
  });
  const darkLeather = new THREE.MeshPhysicalMaterial({
    color: 0x1c1421,
    roughness: 0.34,
    metalness: 0.14,
    clearcoat: 0.25,
  });
  const soleMat = new THREE.MeshStandardMaterial({
    color: 0x2e2130,
    roughness: 0.78,
    metalness: 0.05,
  });
  const brassGold = new THREE.MeshPhysicalMaterial({
    color: 0xe8c589,
    roughness: 0.18,
    metalness: 0.94,
    anisotropy: 0.6,
    clearcoat: 0.55,
  });
  const scarfMat = new THREE.MeshStandardMaterial({
    map: scarfTex,
    roughness: 0.88,
    metalness: 0.02,
  });
  const scleraMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    roughness: 0.15,
  });
  const irisMat = new THREE.MeshPhysicalMaterial({
    color: 0x3b2214,
    roughness: 0.12,
    clearcoat: 1.0,
  });
  const pupilMat = new THREE.MeshPhysicalMaterial({
    color: 0x09070d,
    roughness: 0.06,
    clearcoat: 1.0,
  });
  const catchlightMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
  const sackMat = new THREE.MeshPhysicalMaterial({
    color: 0x7c2d12,
    roughness: 0.86,
    sheen: 0.55,
    sheenColor: new THREE.Color(0xc2410c),
  });
  const giftPinkMat = new THREE.MeshPhysicalMaterial({
    color: 0xe11d74,
    roughness: 0.35,
    clearcoat: 0.5,
  });
  const giftVioletMat = new THREE.MeshPhysicalMaterial({
    color: 0x7c3aed,
    roughness: 0.35,
    clearcoat: 0.5,
  });

  // 1. Grounded Boots & Cozy Legs (bottom-center flush on y = 0)
  const makeLeg = (xOffset: number) => {
    const legPivot = new THREE.Group();
    legPivot.position.set(xOffset, 0.44, 0);

    const trouser = new THREE.Mesh(new THREE.CapsuleGeometry(0.115, 0.16, 12, 24), redVelvet);
    trouser.position.y = -0.11;

    // Thick plush ankle cuff
    const cuff = new THREE.Mesh(new THREE.TorusGeometry(0.112, 0.04, 16, 28), furWhite);
    cuff.rotation.x = Math.PI / 2;
    cuff.position.y = -0.22;

    // Sculpted Rounded Leather Boot
    const bootShaft = new THREE.Mesh(new THREE.CylinderGeometry(0.105, 0.11, 0.14, 24), darkLeather);
    bootShaft.position.y = -0.29;
    const bootFoot = new THREE.Mesh(new THREE.CapsuleGeometry(0.095, 0.14, 12, 24), darkLeather);
    bootFoot.rotation.x = Math.PI / 2;
    bootFoot.scale.set(1.05, 1.0, 0.86);
    bootFoot.position.set(0, -0.355, 0.065);
    const bootSole = new THREE.Mesh(new THREE.CapsuleGeometry(0.1, 0.15, 8, 22), soleMat);
    bootSole.rotation.x = Math.PI / 2;
    bootSole.scale.set(1.08, 1.0, 0.38);
    bootSole.position.set(0, -0.405, 0.065);

    legPivot.add(trouser, cuff, bootShaft, bootFoot, bootSole);
    return legPivot;
  };
  const leftLeg = makeLeg(-0.175);
  const rightLeg = makeLeg(0.175);
  bodyGroup.add(leftLeg, rightLeg);

  // 2. Sculpted Plush Bell Coat (40-segment smooth LatheGeometry)
  const coatProfile = [
    new THREE.Vector2(0.01, 0.0),
    new THREE.Vector2(0.41, 0.015),
    new THREE.Vector2(0.455, 0.08),
    new THREE.Vector2(0.465, 0.24),
    new THREE.Vector2(0.445, 0.38),
    new THREE.Vector2(0.39, 0.56),
    new THREE.Vector2(0.305, 0.72),
    new THREE.Vector2(0.205, 0.8),
  ];
  const coatGeo = new THREE.LatheGeometry(coatProfile, 40);
  const coat = new THREE.Mesh(coatGeo, redVelvet);
  coat.position.y = 0.37;
  bodyGroup.add(coat);

  // Fluffy Bottom Fur Hem (soft overlapping rounded torus + mini tufts)
  const hem = new THREE.Mesh(new THREE.TorusGeometry(0.445, 0.065, 18, 42), furWhite);
  hem.rotation.x = Math.PI / 2;
  hem.position.y = 0.41;
  bodyGroup.add(hem);

  // Vertical Plush Fur Placket down the front center
  const placket = new THREE.Mesh(new THREE.CapsuleGeometry(0.056, 0.66, 12, 20), furWhite);
  placket.scale.set(1.05, 1, 0.42);
  placket.position.set(0, 0.78, 0.39);
  placket.rotation.x = -0.14;
  bodyGroup.add(placket);

  // 3 Embossed Antique Brass Coat Buttons
  for (const by of [0.97, 0.83, 0.56]) {
    const btnZ = by > 0.7 ? 0.385 + (0.97 - by) * 0.25 : 0.455;
    const btn = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.036, 0.022, 20), brassGold);
    btn.rotation.x = Math.PI / 2;
    btn.position.set(0, by, btnZ);
    bodyGroup.add(btn);
  }

  // Wide Stitched Leather Belt + Sculpted Hollow Brass Buckle
  const belt = new THREE.Mesh(new THREE.TorusGeometry(0.435, 0.046, 16, 42), darkLeather);
  belt.rotation.x = Math.PI / 2;
  belt.scale.set(1, 1, 1.35);
  belt.position.y = 0.71;
  bodyGroup.add(belt);

  const buckleGroup = new THREE.Group();
  buckleGroup.position.set(0, 0.71, 0.468);
  const frameOuter = new THREE.Shape();
  frameOuter.moveTo(-0.085, -0.065);
  frameOuter.lineTo(0.085, -0.065);
  frameOuter.quadraticCurveTo(0.105, -0.065, 0.105, -0.045);
  frameOuter.lineTo(0.105, 0.045);
  frameOuter.quadraticCurveTo(0.105, 0.065, 0.085, 0.065);
  frameOuter.lineTo(-0.085, 0.065);
  frameOuter.quadraticCurveTo(-0.105, 0.065, -0.105, 0.045);
  frameOuter.lineTo(-0.105, -0.045);
  frameOuter.quadraticCurveTo(-0.105, -0.065, -0.085, -0.065);
  const hole = new THREE.Path();
  hole.moveTo(-0.055, -0.038);
  hole.lineTo(0.055, -0.038);
  hole.lineTo(0.055, 0.038);
  hole.lineTo(-0.055, 0.038);
  hole.closePath();
  frameOuter.holes.push(hole);
  const buckleGeo = new THREE.ExtrudeGeometry(frameOuter, {
    depth: 0.024,
    bevelEnabled: true,
    bevelSize: 0.008,
    bevelThickness: 0.008,
    bevelSegments: 4,
  });
  buckleGeo.center();
  const buckleMesh = new THREE.Mesh(buckleGeo, brassGold);
  const bucklePin = new THREE.Mesh(new THREE.CapsuleGeometry(0.008, 0.05, 6, 10), brassGold);
  bucklePin.rotation.z = Math.PI / 2;
  bucklePin.position.set(0.025, 0, 0.015);
  buckleGroup.add(buckleMesh, bucklePin);
  bodyGroup.add(buckleGroup);

  // 3. Cozy Knitted Striped Scarf around Collar + Animated Tails
  const scarfRing = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.056, 18, 36), scarfMat);
  scarfRing.rotation.x = Math.PI / 2;
  scarfRing.position.set(0, 1.13, 0.01);
  bodyGroup.add(scarfRing);

  const scarfTails = new THREE.Group();
  scarfTails.position.set(-0.13, 1.1, 0.22);
  const tail1 = new THREE.Mesh(new THREE.CapsuleGeometry(0.042, 0.22, 10, 16), scarfMat);
  tail1.scale.set(1.15, 1, 0.42);
  tail1.position.set(0, -0.14, 0.04);
  tail1.rotation.z = 0.2;
  tail1.rotation.x = -0.18;
  const tail2 = new THREE.Mesh(new THREE.CapsuleGeometry(0.038, 0.17, 10, 16), scarfMat);
  tail2.scale.set(1.15, 1, 0.42);
  tail2.position.set(0.065, -0.11, 0.06);
  tail2.rotation.z = -0.14;
  tail2.rotation.x = -0.22;
  scarfTails.add(tail1, tail2);
  bodyGroup.add(scarfTails);

  // 4. Articulated Plush Arms + Fur Cuffs + Sculpted Mittens (with thumbs!)
  const makeArm = (side: -1 | 1) => {
    const armPivot = new THREE.Group();
    armPivot.position.set(side * 0.34, 1.04, 0.02);

    const shoulderCap = new THREE.Mesh(new THREE.SphereGeometry(0.115, 22, 18), redVelvet);
    const sleeve = new THREE.Mesh(new THREE.CapsuleGeometry(0.095, 0.22, 12, 22), redVelvet);
    sleeve.position.set(side * 0.085, -0.14, 0.02);
    sleeve.rotation.z = side * 0.34;
    const cuff = new THREE.Mesh(new THREE.TorusGeometry(0.098, 0.036, 14, 24), furWhite);
    cuff.rotation.x = Math.PI / 2;
    cuff.rotation.y = side * 0.34;
    cuff.position.set(side * 0.148, -0.255, 0.035);

    const mittenGroup = new THREE.Group();
    mittenGroup.position.set(side * 0.178, -0.325, 0.045);
    const palm = new THREE.Mesh(new THREE.SphereGeometry(0.092, 20, 18), furWhite);
    palm.scale.set(0.95, 1.08, 0.85);
    const thumb = new THREE.Mesh(new THREE.CapsuleGeometry(0.034, 0.052, 8, 14), furWhite);
    thumb.position.set(-side * 0.068, 0.01, 0.035);
    thumb.rotation.z = side * 0.65;
    mittenGroup.add(palm, thumb);

    armPivot.add(shoulderCap, sleeve, cuff, mittenGroup);
    return armPivot;
  };
  const leftArm = makeArm(-1);
  const rightArm = makeArm(1);
  bodyGroup.add(leftArm, rightArm);

  // 5. Lush Gift Sack & Wrapped Miniature Presents beside Santa
  const sackGroup = new THREE.Group();
  sackGroup.position.set(0.49, 0.34, -0.1);
  const sackBody = new THREE.Mesh(new THREE.SphereGeometry(0.24, 28, 22), sackMat);
  sackBody.scale.set(1.02, 1.22, 0.9);
  const sackNeck = new THREE.Mesh(new THREE.CylinderGeometry(0.078, 0.13, 0.13, 20), sackMat);
  sackNeck.position.y = 0.255;
  const sackRuffle = new THREE.Mesh(new THREE.CylinderGeometry(0.115, 0.075, 0.07, 18), sackMat);
  sackRuffle.position.y = 0.33;
  const sackCord = new THREE.Mesh(new THREE.TorusGeometry(0.085, 0.019, 12, 24), brassGold);
  sackCord.rotation.x = Math.PI / 2;
  sackCord.position.y = 0.22;

  const miniGift1 = new THREE.Group();
  miniGift1.position.set(-0.04, 0.38, 0.04);
  miniGift1.rotation.set(0.18, 0.4, 0.25);
  const g1Box = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.12, 0.12), giftPinkMat);
  const g1RibA = new THREE.Mesh(new THREE.BoxGeometry(0.128, 0.128, 0.024), brassGold);
  const g1RibB = new THREE.Mesh(new THREE.BoxGeometry(0.024, 0.128, 0.128), brassGold);
  miniGift1.add(g1Box, g1RibA, g1RibB);

  const miniGift2 = new THREE.Group();
  miniGift2.position.set(0.08, 0.36, -0.04);
  miniGift2.rotation.set(-0.15, -0.35, -0.2);
  const g2Box = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.1, 0.1), giftVioletMat);
  const g2Rib = new THREE.Mesh(new THREE.BoxGeometry(0.106, 0.106, 0.022), brassGold);
  miniGift2.add(g2Box, g2Rib);

  sackGroup.add(sackBody, sackNeck, sackRuffle, sackCord, miniGift1, miniGift2);
  bodyGroup.add(sackGroup);

  // 6. Sculpted Expressive Head Group
  const headGroup = new THREE.Group();
  headGroup.position.set(0, 1.38, 0.02);
  bodyGroup.add(headGroup);

  const headMesh = new THREE.Mesh(new THREE.SphereGeometry(0.285, 36, 30), skinMat);
  headMesh.scale.set(1.04, 0.96, 0.98);
  headGroup.add(headMesh);

  // Cozy Ears
  const earL = new THREE.Mesh(new THREE.SphereGeometry(0.062, 16, 14), skinMat);
  earL.scale.set(0.65, 1.0, 0.8);
  earL.position.set(-0.28, -0.01, -0.01);
  const earR = earL.clone();
  earR.position.x = 0.28;
  headGroup.add(earL, earR);

  // Round Rosy Nose & Warm Flushed Cheeks
  const nose = new THREE.Mesh(new THREE.SphereGeometry(0.056, 22, 18), noseMat);
  nose.scale.set(1.12, 0.92, 0.98);
  nose.position.set(0, -0.032, 0.278);

  const cheekL = new THREE.Mesh(new THREE.SphereGeometry(0.058, 18, 14), cheekMat);
  cheekL.scale.set(1.25, 0.72, 0.34);
  cheekL.position.set(-0.155, -0.048, 0.228);
  const cheekR = cheekL.clone();
  cheekR.position.x = 0.155;
  headGroup.add(nose, cheekL, cheekR);

  // Multi-layer Expressive Eyes + Catchlights + Blinking Eyelids
  const eyelids: THREE.Mesh[] = [];
  const makeEye = (side: -1 | 1) => {
    const eyePivot = new THREE.Group();
    eyePivot.position.set(side * 0.1, 0.042, 0.244);
    eyePivot.rotation.y = side * 0.18;

    const sclera = new THREE.Mesh(new THREE.SphereGeometry(0.048, 18, 16), scleraMat);
    sclera.scale.set(1, 1.08, 0.65);

    const iris = new THREE.Mesh(new THREE.SphereGeometry(0.033, 18, 16), irisMat);
    iris.position.set(0, -0.002, 0.02);
    iris.scale.set(1, 1.05, 0.6);

    const pupil = new THREE.Mesh(new THREE.SphereGeometry(0.02, 14, 12), pupilMat);
    pupil.position.set(0, -0.002, 0.033);
    pupil.scale.set(1, 1.05, 0.5);

    const catch1 = new THREE.Mesh(new THREE.SphereGeometry(0.011, 10, 8), catchlightMat);
    catch1.position.set(0.012, 0.015, 0.042);
    const catch2 = new THREE.Mesh(new THREE.SphereGeometry(0.006, 8, 8), catchlightMat);
    catch2.position.set(-0.01, -0.011, 0.041);

    const lid = new THREE.Mesh(
      new THREE.SphereGeometry(0.052, 18, 14, 0, Math.PI * 2, 0, Math.PI * 0.55),
      skinMat
    );
    lid.scale.set(1.06, 1.1, 0.72);
    lid.rotation.x = -0.95; // open by default
    lid.position.set(0, 0.006, 0.004);
    eyelids.push(lid);

    eyePivot.add(sclera, iris, pupil, catch1, catch2, lid);
    return eyePivot;
  };
  headGroup.add(makeEye(-1), makeEye(1));

  // Fluffy Sculpted Eyebrows
  const makeBrow = (side: -1 | 1) => {
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(side * 0.045, 0.118, 0.258),
      new THREE.Vector3(side * 0.105, 0.135, 0.245),
      new THREE.Vector3(side * 0.165, 0.116, 0.215),
    ]);
    return new THREE.Mesh(new THREE.TubeGeometry(curve, 14, 0.024, 12, false), furWhite);
  };
  headGroup.add(makeBrow(-1), makeBrow(1));

  // Brushed-Gold Wire-Rimmed Round Spectacles
  const glassesGroup = new THREE.Group();
  glassesGroup.position.set(0, 0.04, 0.278);
  const lensRingL = new THREE.Mesh(new THREE.TorusGeometry(0.068, 0.0085, 12, 32), brassGold);
  lensRingL.position.set(-0.102, 0, 0.005);
  lensRingL.rotation.y = -0.18;
  const lensRingR = new THREE.Mesh(new THREE.TorusGeometry(0.068, 0.0085, 12, 32), brassGold);
  lensRingR.position.set(0.102, 0, 0.005);
  lensRingR.rotation.y = 0.18;
  const bridge = new THREE.Mesh(
    new THREE.TorusGeometry(0.032, 0.007, 10, 18, Math.PI),
    brassGold
  );
  bridge.position.set(0, 0.002, 0.015);
  const templeL = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.006, 0.26, 8), brassGold);
  templeL.rotation.x = Math.PI / 2;
  templeL.rotation.z = -0.22;
  templeL.position.set(-0.22, 0.006, -0.12);
  const templeR = templeL.clone();
  templeR.rotation.z = 0.22;
  templeR.position.x = 0.22;
  glassesGroup.add(lensRingL, lensRingR, bridge, templeL, templeR);
  headGroup.add(glassesGroup);

  // Curved Sculpted Handlebar Mustache (TubeGeometry swoops)
  const makeMustacheSide = (side: -1 | 1) => {
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, -0.072, 0.275),
      new THREE.Vector3(side * 0.065, -0.078, 0.282),
      new THREE.Vector3(side * 0.135, -0.108, 0.258),
      new THREE.Vector3(side * 0.175, -0.088, 0.225),
    ]);
    return new THREE.Mesh(new THREE.TubeGeometry(curve, 18, 0.036, 14, false), furWhite);
  };
  headGroup.add(makeMustacheSide(-1), makeMustacheSide(1));

  // Lush Cloud-Like Sculpted Plush Beard (17 softly overlapping spheres, ZERO cones!)
  const beardGroup = new THREE.Group();
  const beardPuffs: [number, number, number, number][] = [
    // Cheek/jaw framing puffs
    [-0.21, -0.04, 0.15, 0.092],
    [0.21, -0.04, 0.15, 0.092],
    [-0.19, -0.12, 0.17, 0.098],
    [0.19, -0.12, 0.17, 0.098],
    // Upper fullness
    [-0.11, -0.145, 0.22, 0.108],
    [0.11, -0.145, 0.22, 0.108],
    [0, -0.16, 0.24, 0.118],
    // Mid cascade
    [-0.14, -0.225, 0.185, 0.105],
    [0.14, -0.225, 0.185, 0.105],
    [-0.06, -0.24, 0.225, 0.112],
    [0.06, -0.24, 0.225, 0.112],
    // Lower soft curls
    [-0.085, -0.32, 0.195, 0.096],
    [0.085, -0.32, 0.195, 0.096],
    [0, -0.34, 0.205, 0.115],
    // Beard tip plush curl
    [0, -0.41, 0.185, 0.085],
    // Back/under chin fullness
    [-0.1, -0.2, 0.09, 0.095],
    [0.1, -0.2, 0.09, 0.095],
  ];
  for (const [bx, by, bz, br] of beardPuffs) {
    const puff = new THREE.Mesh(new THREE.SphereGeometry(br, 18, 16), furWhite);
    puff.position.set(bx, by, bz);
    beardGroup.add(puff);
  }
  headGroup.add(beardGroup);

  // 7. Curved Plush Drooping Santa Hat + Multi-Tuft Fluffy Pom-Pom
  const hatBand = new THREE.Mesh(new THREE.TorusGeometry(0.268, 0.068, 18, 40), furWhite);
  hatBand.rotation.x = Math.PI / 2;
  hatBand.rotation.y = 0.06;
  hatBand.position.set(0, 0.175, -0.01);
  headGroup.add(hatBand);

  // Smooth tapered curved cap body built from overlapping graduated curved rings
  const hatCapBase = new THREE.Mesh(
    new THREE.SphereGeometry(0.255, 32, 22, 0, Math.PI * 2, 0, Math.PI * 0.56),
    redVelvet
  );
  hatCapBase.position.set(0, 0.185, -0.012);
  hatCapBase.scale.set(1.02, 1.18, 1.0);
  headGroup.add(hatCapBase);

  const hatTailGroup = new THREE.Group();
  hatTailGroup.position.set(0.03, 0.42, -0.03);
  const segSpecs: [number, number, number, number][] = [
    [0.03, 0.04, -0.01, 0.165],
    [0.09, 0.085, -0.025, 0.14],
    [0.165, 0.105, -0.045, 0.115],
    [0.24, 0.085, -0.07, 0.095],
    [0.3, 0.025, -0.085, 0.076],
    [0.34, -0.055, -0.095, 0.06],
  ];
  for (const [sx, sy, sz, sr] of segSpecs) {
    const seg = new THREE.Mesh(new THREE.SphereGeometry(sr, 20, 16), redVelvet);
    seg.position.set(sx, sy, sz);
    hatTailGroup.add(seg);
  }
  // Fluffy multi-tuft pom-pom
  const pomGroup = new THREE.Group();
  pomGroup.position.set(0.365, -0.105, -0.098);
  const pomCore = new THREE.Mesh(new THREE.SphereGeometry(0.078, 18, 16), furWhite);
  pomGroup.add(pomCore);
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    const tuft = new THREE.Mesh(new THREE.SphereGeometry(0.038, 12, 10), furWhite);
    tuft.position.set(Math.cos(a) * 0.05, Math.sin(a) * 0.045, (i % 2 === 0 ? 1 : -1) * 0.022);
    pomGroup.add(tuft);
  }
  hatTailGroup.add(pomGroup);
  headGroup.add(hatTailGroup);

  root.traverse((obj) => {
    obj.layers.enable(1);
    if ((obj as THREE.Mesh).isMesh) {
      obj.castShadow = true;
    }
  });

  return {
    root,
    bodyGroup,
    headGroup,
    leftArm,
    rightArm,
    leftLeg,
    rightLeg,
    hatTailGroup,
    scarfTails,
    eyelids,
  };
}

function buildHeartCharacterRig(): CharacterRig {
  const root = new THREE.Group();
  const bodyGroup = new THREE.Group();
  root.add(bodyGroup);

  const rubyMat = new THREE.MeshPhysicalMaterial({
    color: 0xe11d74,
    roughness: 0.22,
    metalness: 0.08,
    clearcoat: 0.94,
    clearcoatRoughness: 0.1,
  });
  const limbMat = new THREE.MeshStandardMaterial({
    color: 0xf472b6,
    roughness: 0.44,
    metalness: 0.05,
  });
  const gloveMat = new THREE.MeshStandardMaterial({
    color: 0xfff1f7,
    roughness: 0.65,
  });
  const goldMat = new THREE.MeshPhysicalMaterial({
    color: 0xe8c589,
    roughness: 0.16,
    metalness: 0.92,
    clearcoat: 0.5,
  });
  const eyeMat = new THREE.MeshPhysicalMaterial({
    color: 0x110a24,
    roughness: 0.1,
    metalness: 0.1,
    clearcoat: 1.0,
  });
  const blushMat = new THREE.MeshStandardMaterial({
    color: 0xffa6c9,
    roughness: 0.5,
  });

  const shape = new THREE.Shape();
  shape.moveTo(0, 0.22);
  shape.bezierCurveTo(0.08, 0.44, 0.48, 0.44, 0.48, 0.12);
  shape.bezierCurveTo(0.48, -0.18, 0.18, -0.34, 0, -0.5);
  shape.bezierCurveTo(-0.18, -0.34, -0.48, -0.18, -0.48, 0.12);
  shape.bezierCurveTo(-0.48, 0.44, -0.08, 0.44, 0, 0.22);

  const heartGeo = new THREE.ExtrudeGeometry(shape, {
    depth: 0.26,
    bevelEnabled: true,
    bevelThickness: 0.12,
    bevelSize: 0.08,
    bevelSegments: 6,
    curveSegments: 28,
  });
  heartGeo.center();

  const heartMesh = new THREE.Mesh(heartGeo, rubyMat);
  heartMesh.position.set(0, 0.92, 0);
  bodyGroup.add(heartMesh);

  const eyeL = new THREE.Mesh(new THREE.SphereGeometry(0.048, 16, 14), eyeMat);
  eyeL.position.set(-0.15, 0.98, 0.235);
  const eyeR = eyeL.clone();
  eyeR.position.x = 0.15;
  const blushL = new THREE.Mesh(new THREE.SphereGeometry(0.055, 14, 12), blushMat);
  blushL.scale.set(1.2, 0.65, 0.3);
  blushL.position.set(-0.23, 0.89, 0.22);
  const blushR = blushL.clone();
  blushR.position.x = 0.23;
  const smile = new THREE.Mesh(new THREE.TorusGeometry(0.07, 0.016, 10, 18, Math.PI), eyeMat);
  smile.rotation.z = Math.PI;
  smile.position.set(0, 0.88, 0.235);
  bodyGroup.add(eyeL, eyeR, blushL, blushR, smile);

  const crownGroup = new THREE.Group();
  crownGroup.position.set(0, 1.44, 0);
  crownGroup.rotation.z = 0.12;
  const crownRing = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.12, 0.09, 20), goldMat);
  crownGroup.add(crownRing);
  for (let i = 0; i < 5; i++) {
    const angle = (i / 5) * Math.PI * 2;
    const spike = new THREE.Mesh(new THREE.ConeGeometry(0.032, 0.08, 12), goldMat);
    spike.position.set(Math.cos(angle) * 0.11, 0.08, Math.sin(angle) * 0.11);
    crownGroup.add(spike);
  }
  bodyGroup.add(crownGroup);

  const makeLeg = (x: number) => {
    const leg = new THREE.Group();
    leg.position.set(x, 0.44, 0);
    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.055, 0.28, 14), limbMat);
    stem.position.y = -0.14;
    const boot = new THREE.Mesh(new THREE.CapsuleGeometry(0.08, 0.1, 10, 16), gloveMat);
    boot.rotation.x = Math.PI / 2;
    boot.position.set(0, -0.32, 0.04);
    leg.add(stem, boot);
    return leg;
  };
  const leftLeg = makeLeg(-0.15);
  const rightLeg = makeLeg(0.15);
  bodyGroup.add(leftLeg, rightLeg);

  const makeArm = (side: -1 | 1) => {
    const arm = new THREE.Group();
    arm.position.set(side * 0.47, 0.94, 0);
    const limb = new THREE.Mesh(new THREE.CapsuleGeometry(0.055, 0.22, 10, 14), limbMat);
    limb.position.set(side * 0.1, -0.1, 0);
    limb.rotation.z = side * 0.45;
    const glove = new THREE.Mesh(new THREE.SphereGeometry(0.082, 16, 14), gloveMat);
    glove.position.set(side * 0.19, -0.22, 0.03);
    arm.add(limb, glove);
    return arm;
  };
  const leftArm = makeArm(-1);
  const rightArm = makeArm(1);
  bodyGroup.add(leftArm, rightArm);

  root.traverse((obj) => {
    obj.layers.enable(1);
    if ((obj as THREE.Mesh).isMesh) {
      obj.castShadow = true;
    }
  });

  return {
    root,
    bodyGroup,
    leftArm,
    rightArm,
    leftLeg,
    rightLeg,
  };
}

function buildNewYearRig(): CharacterRig {
  const root = new THREE.Group();
  const bodyGroup = new THREE.Group();
  root.add(bodyGroup);

  const goldMat = new THREE.MeshPhysicalMaterial({
    color: 0xe8c589,
    roughness: 0.16,
    metalness: 0.95,
    anisotropy: 0.75,
    clearcoat: 0.55,
  });
  const magentaGemMat = new THREE.MeshPhysicalMaterial({
    color: 0xe11d74,
    roughness: 0.15,
    metalness: 0.1,
    clearcoat: 1.0,
    emissive: new THREE.Color(0x831843),
    emissiveIntensity: 0.35,
  });
  const violetRingMat = new THREE.MeshStandardMaterial({
    color: 0x7c3aed,
    roughness: 0.35,
    metalness: 0.65,
    emissive: new THREE.Color(0x4c1d95),
    emissiveIntensity: 0.35,
  });

  const starShape = new THREE.Shape();
  const spikes = 5;
  const outerR = 0.52;
  const innerR = 0.23;
  for (let i = 0; i < spikes * 2; i++) {
    const r = i % 2 === 0 ? outerR : innerR;
    const angle = (i / (spikes * 2)) * Math.PI * 2 - Math.PI / 2;
    const x = Math.cos(angle) * r;
    const y = Math.sin(angle) * r;
    if (i === 0) starShape.moveTo(x, y);
    else starShape.lineTo(x, y);
  }
  starShape.closePath();

  const starGeo = new THREE.ExtrudeGeometry(starShape, {
    depth: 0.16,
    bevelEnabled: true,
    bevelThickness: 0.06,
    bevelSize: 0.045,
    bevelSegments: 4,
  });
  starGeo.center();

  const starCore = new THREE.Group();
  starCore.position.set(0, 0.95, 0);
  const starMesh = new THREE.Mesh(starGeo, goldMat);
  const centerGem = new THREE.Mesh(new THREE.OctahedronGeometry(0.16, 1), magentaGemMat);
  centerGem.position.z = 0.1;
  starCore.add(starMesh, centerGem);
  bodyGroup.add(starCore);

  const ringOuter = new THREE.Mesh(new THREE.TorusGeometry(0.74, 0.032, 14, 42), goldMat);
  ringOuter.position.set(0, 0.95, 0);
  ringOuter.rotation.x = Math.PI / 3;
  const ringInner = new THREE.Mesh(new THREE.TorusGeometry(0.6, 0.024, 12, 36), violetRingMat);
  ringInner.position.set(0, 0.95, 0);
  ringInner.rotation.y = Math.PI / 4;
  bodyGroup.add(ringOuter, ringInner);

  const sparkCount = 24;
  const sparkGeo = new THREE.OctahedronGeometry(0.036, 0);
  const sparkMat = new THREE.MeshStandardMaterial({
    color: 0xfde68a,
    emissive: 0xfbbf24,
    emissiveIntensity: 0.7,
    roughness: 0.25,
    metalness: 0.7,
  });
  const sparkles = new THREE.InstancedMesh(sparkGeo, sparkMat, sparkCount);
  sparkles.frustumCulled = false;
  bodyGroup.add(sparkles);

  root.traverse((obj) => {
    obj.layers.enable(1);
    if ((obj as THREE.Mesh).isMesh) {
      obj.castShadow = true;
    }
  });

  return {
    root,
    bodyGroup,
    starCore,
    ringOuter,
    ringInner,
    sparkles,
  };
}

export const SeasonalMascot3D: React.FC<SeasonalMascot3DProps> = ({
  kind,
  pose,
  boostToken,
  reducedMotion,
  onTap,
  className = '',
}) => {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const poseRef = useRef<MascotPose>(pose);
  poseRef.current = pose;
  const reactionUntilRef = useRef<number>(0);
  const reducedMotionRef = useRef<boolean>(reducedMotion);
  reducedMotionRef.current = reducedMotion;
  const onTapRef = useRef(onTap);
  onTapRef.current = onTap;

  useEffect(() => {
    reactionUntilRef.current = performance.now() + 2000;
  }, [boostToken]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const isSoftwareGl = (() => {
      try {
        const probe = document.createElement('canvas').getContext('webgl2');
        if (!probe) return true;
        const ext = probe.getExtension('WEBGL_debug_renderer_info');
        const param = ext ? ext.UNMASKED_RENDERER_WEBGL : probe.RENDERER;
        const gpu = String(probe.getParameter(param));
        probe.getExtension('WEBGL_lose_context')?.loseContext();
        return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
      } catch {
        return true;
      }
    })();

    const renderer = new THREE.WebGLRenderer({
      alpha: true,
      antialias: !isSoftwareGl,
      powerPreference: 'high-performance',
    });
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2));
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.setClearColor(0x000000, 0);

    const width = Math.max(container.clientWidth || 136, 100);
    const height = Math.max(container.clientHeight || 152, 110);
    renderer.setSize(width, height);
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    renderer.domElement.style.cursor = 'pointer';
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const envTarget = pmremGenerator.fromScene(new RoomEnvironment(), 0.04);
    scene.environment = envTarget.texture;
    pmremGenerator.dispose();

    const camera = new THREE.PerspectiveCamera(34, width / height, 0.1, 30);
    camera.position.set(0, 1.24, 3.65);
    camera.lookAt(0, 0.88, 0);

    // Warm studio key + soft lavender sky fill + rose-gold rim light
    const hemiLight = new THREE.HemisphereLight(0xd8ccf8, 0x200d38, 0.95);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xfff4df, 1.95);
    keyLight.position.set(2.3, 3.5, 3.4);
    if (!isSoftwareGl) {
      keyLight.castShadow = true;
      keyLight.shadow.mapSize.set(512, 512);
      keyLight.shadow.camera.near = 0.5;
      keyLight.shadow.camera.far = 10;
      keyLight.shadow.camera.left = -1.6;
      keyLight.shadow.camera.right = 1.6;
      keyLight.shadow.camera.top = 2.2;
      keyLight.shadow.camera.bottom = -1.0;
      keyLight.shadow.bias = -0.0005;
    }
    scene.add(keyLight);

    const fillLight = new THREE.DirectionalLight(0xc4b5fd, 0.72);
    fillLight.position.set(-2.5, 1.6, 2.0);
    scene.add(fillLight);

    const rimLight = new THREE.PointLight(0xe879f9, 2.1, 8, 2);
    rimLight.position.set(-1.8, 1.8, -1.7);
    scene.add(rimLight);

    const goldRim = new THREE.PointLight(0xfde68a, 1.4, 7, 2);
    goldRim.position.set(2.1, 1.2, -1.5);
    scene.add(goldRim);

    // Contact shadow grounding
    const shadowTex = createContactShadowTexture();
    const shadowPlane = new THREE.Mesh(
      new THREE.PlaneGeometry(1.6, 1.6),
      new THREE.MeshBasicMaterial({
        map: shadowTex,
        transparent: true,
        opacity: 0.58,
        depthWrite: false,
      })
    );
    shadowPlane.rotation.x = -Math.PI / 2;
    shadowPlane.position.y = 0.01;
    scene.add(shadowPlane);

    const maxAniso = renderer.capabilities.getMaxAnisotropy();
    const rig =
      kind === 'santa3d'
        ? buildSantaRig(maxAniso)
        : kind === 'heart3d'
        ? buildHeartCharacterRig()
        : buildNewYearRig();
    scene.add(rig.root);

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    const dummyObj = new THREE.Object3D();
    const clock = new THREE.Clock();
    let frameId = 0;
    let destroyed = false;

    let bodyTargetY = 0;
    let bodyTargetRotY = 0;
    let leftLegTargetX = 0;
    let rightLegTargetX = 0;
    let leftArmTargetZ = 0;
    let rightArmTargetZ = 0;
    let nextBlinkAt = 2.6;
    let blinkAmount = 0;

    const handlePointerUp = (ev: PointerEvent) => {
      const rect = renderer.domElement.getBoundingClientRect();
      _pointerNdc.x = ((ev.clientX - rect.left) / Math.max(1, rect.width)) * 2 - 1;
      _pointerNdc.y = -((ev.clientY - rect.top) / Math.max(1, rect.height)) * 2 + 1;
      _raycaster.setFromCamera(_pointerNdc, camera);
      const hits = _raycaster.intersectObject(rig.root, true);
      if (hits.length > 0 || true) {
        reactionUntilRef.current = performance.now() + 2200;
        onTapRef.current();
      }
    };
    renderer.domElement.addEventListener('pointerup', handlePointerUp);

    const ro = new ResizeObserver((entries) => {
      const entry = entries[0];
      if (!entry) return;
      const w = Math.max(entry.contentRect.width, 80);
      const h = Math.max(entry.contentRect.height, 90);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    });
    ro.observe(container);

    const afterDraw = (cb: () => void) => {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      if (!gl || typeof gl.fenceSync !== 'function') {
        frameId = window.setTimeout(cb, 80);
        return;
      }
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (destroyed) return;
        const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (state === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 6);
        } else {
          if (sync) gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 6);
    };

    const tick = () => {
      if (destroyed) return;
      const delta = Math.min(clock.getDelta(), 0.08);
      const t = clock.getElapsedTime();
      const reduced = reducedMotionRef.current;
      const isReacting = performance.now() < reactionUntilRef.current;
      const activePose = isReacting ? 'waving' : poseRef.current;

      if (kind === 'newyear3d') {
        const speed = reduced ? 0.2 : isReacting ? 2.4 : 0.85;
        if (rig.starCore) {
          rig.starCore.rotation.y += delta * speed;
          rig.starCore.position.y = 0.95 + Math.sin(t * 2.2) * (reduced ? 0.02 : 0.08);
        }
        if (rig.ringOuter) {
          rig.ringOuter.rotation.z += delta * speed * 0.7;
          rig.ringOuter.rotation.y = Math.sin(t * 0.8) * 0.4;
        }
        if (rig.ringInner) {
          rig.ringInner.rotation.x -= delta * speed * 0.9;
        }
        if (rig.sparkles) {
          const sparkCount = rig.sparkles.count;
          for (let i = 0; i < sparkCount; i++) {
            const ang = t * (reduced ? 0.25 : 1.15) + (i / sparkCount) * Math.PI * 2;
            const radius = 0.72 + Math.sin(t * 2 + i) * 0.14;
            dummyObj.position.set(
              Math.cos(ang) * radius,
              0.95 + Math.sin(t * 1.8 + i * 1.3) * 0.42,
              Math.sin(ang) * radius
            );
            const s = (isReacting ? 1.3 : 0.9) * (0.65 + 0.35 * Math.sin(t * 3 + i));
            dummyObj.scale.setScalar(s);
            dummyObj.rotation.set(ang, ang * 0.6, 0);
            dummyObj.updateMatrix();
            rig.sparkles.setMatrixAt(i, dummyObj.matrix);
          }
          rig.sparkles.instanceMatrix.needsUpdate = true;
        }
      } else {
        const stride = reduced ? 0.08 : 1;
        const breath = reduced ? 0 : Math.sin(t * 2.4) * 0.015;

        if (activePose === 'waving') {
          bodyTargetY = Math.abs(Math.sin(t * 5.2)) * 0.075 * stride;
          bodyTargetRotY = -0.18 + Math.sin(t * 2.2) * 0.14 * stride;
          leftLegTargetX = 0;
          rightLegTargetX = 0;
          leftArmTargetZ = -0.15 + Math.sin(t * 3) * 0.08 * stride;
          rightArmTargetZ = 1.92 + Math.sin(t * 10.5) * 0.34 * stride;
        } else if (activePose === 'walking') {
          bodyTargetY = Math.abs(Math.sin(t * 4.2)) * 0.055 * stride;
          bodyTargetRotY = Math.sin(t * 1.05) * 0.28 * stride;
          leftLegTargetX = Math.sin(t * 4.2) * 0.4 * stride;
          rightLegTargetX = -Math.sin(t * 4.2) * 0.4 * stride;
          leftArmTargetZ = Math.sin(t * 4.2) * 0.22 * stride;
          rightArmTargetZ = -Math.sin(t * 4.2) * 0.22 * stride;
        } else if (activePose === 'dancing') {
          bodyTargetY = Math.abs(Math.sin(t * 6.0)) * 0.11 * stride;
          bodyTargetRotY = Math.sin(t * 3.0) * 0.42 * stride;
          leftLegTargetX = Math.sin(t * 6.0) * 0.24 * stride;
          rightLegTargetX = -Math.sin(t * 6.0) * 0.24 * stride;
          leftArmTargetZ = -0.95 + Math.sin(t * 7.2) * 0.42 * stride;
          rightArmTargetZ = 0.95 + Math.cos(t * 7.2) * 0.42 * stride;
        } else if (activePose === 'sitting') {
          bodyTargetY = -0.17;
          bodyTargetRotY = Math.sin(t * 0.8) * 0.12 * stride;
          leftLegTargetX = -Math.PI / 2.6;
          rightLegTargetX = -Math.PI / 2.6;
          leftArmTargetZ = 0.08 + Math.sin(t * 1.6) * 0.06 * stride;
          rightArmTargetZ = -0.08 - Math.sin(t * 1.6) * 0.06 * stride;
        } else {
          // sleeping
          bodyTargetY = -0.15;
          bodyTargetRotY = 0.16;
          leftLegTargetX = -Math.PI / 3;
          rightLegTargetX = -Math.PI / 3;
          leftArmTargetZ = 0.18;
          rightArmTargetZ = -0.18;
        }

        const dampRate = 9;
        rig.bodyGroup.position.y = THREE.MathUtils.damp(
          rig.bodyGroup.position.y,
          bodyTargetY + breath,
          dampRate,
          delta
        );
        rig.bodyGroup.rotation.y = THREE.MathUtils.damp(
          rig.bodyGroup.rotation.y,
          bodyTargetRotY,
          dampRate,
          delta
        );
        rig.bodyGroup.scale.set(1 + breath * 0.45, 1 + breath * 0.65, 1 + breath * 0.45);

        if (rig.leftLeg) {
          rig.leftLeg.rotation.x = THREE.MathUtils.damp(
            rig.leftLeg.rotation.x,
            leftLegTargetX,
            dampRate,
            delta
          );
        }
        if (rig.rightLeg) {
          rig.rightLeg.rotation.x = THREE.MathUtils.damp(
            rig.rightLeg.rotation.x,
            rightLegTargetX,
            dampRate,
            delta
          );
        }
        if (rig.leftArm) {
          rig.leftArm.rotation.z = THREE.MathUtils.damp(
            rig.leftArm.rotation.z,
            leftArmTargetZ,
            dampRate,
            delta
          );
        }
        if (rig.rightArm) {
          rig.rightArm.rotation.z = THREE.MathUtils.damp(
            rig.rightArm.rotation.z,
            rightArmTargetZ,
            dampRate,
            delta
          );
        }
        if (rig.headGroup) {
          const headTargetX =
            activePose === 'sleeping'
              ? 0.24 + Math.sin(t * 1.4) * 0.045
              : activePose === 'waving'
              ? -0.05 + Math.sin(t * 4) * 0.04
              : Math.sin(t * 2.0) * 0.055 * stride;
          rig.headGroup.rotation.x = THREE.MathUtils.damp(
            rig.headGroup.rotation.x,
            headTargetX,
            dampRate,
            delta
          );
          rig.headGroup.rotation.z = Math.sin(t * 1.8) * 0.05 * stride;
        }
        if (rig.hatTailGroup) {
          rig.hatTailGroup.rotation.z = Math.sin(t * 3.4) * 0.075 * stride;
          rig.hatTailGroup.rotation.x = Math.cos(t * 2.6) * 0.04 * stride;
        }
        if (rig.scarfTails) {
          rig.scarfTails.rotation.z = Math.sin(t * 2.8) * 0.08 * stride;
        }

        // Natural eyelid blinking (closed while sleeping)
        if (rig.eyelids && rig.eyelids.length > 0) {
          if (activePose === 'sleeping') {
            blinkAmount = THREE.MathUtils.damp(blinkAmount, 1, 10, delta);
          } else if (!reduced && t >= nextBlinkAt) {
            blinkAmount = Math.sin(Math.min(Math.PI, (t - nextBlinkAt) * 18));
            if (t - nextBlinkAt > Math.PI / 18) {
              blinkAmount = 0;
              nextBlinkAt = t + 2.6 + ((Math.floor(t * 10) % 5) * 0.35);
            }
          } else {
            blinkAmount = THREE.MathUtils.damp(blinkAmount, 0, 14, delta);
          }
          const lidRot = THREE.MathUtils.lerp(-0.98, 0.28, blinkAmount);
          for (const lid of rig.eyelids) {
            lid.rotation.x = lidRot;
          }
        }
      }

      renderer.render(scene, camera);
      if (isSoftwareGl) afterDraw(tick);
      else frameId = window.requestAnimationFrame(tick);
    };

    tick();

    return () => {
      destroyed = true;
      window.cancelAnimationFrame(frameId);
      window.clearTimeout(frameId);
      ro.disconnect();
      renderer.domElement.removeEventListener('pointerup', handlePointerUp);
      disposeObjectTree(scene);
      envTarget.dispose();
      renderer.dispose();
    };
  }, [kind]);

  return (
    <div
      ref={mountRef}
      aria-label="Personagem sazonal interativo em 3D"
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          reactionUntilRef.current = performance.now() + 2000;
          onTap();
        }
      }}
      className={`select-none touch-manipulation ${className}`}
    />
  );
};
