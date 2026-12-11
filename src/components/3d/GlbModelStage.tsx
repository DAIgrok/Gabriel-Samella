import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { LoaderCircle, AlertTriangle } from 'lucide-react';
import type { SeasonalEventId } from '../../types';

type SceneMode = 'house' | 'tree' | 'default';

interface GlbModelStageProps {
  src: string;
  label: string;
  className?: string;
  onLoaded?: () => void;
  seasonalEvent?: SeasonalEventId;
  sceneMode?: SceneMode;
  companionSrc?: string;
  isWatering?: boolean;
  isSunbathing?: boolean;
  isPruning?: boolean;
}

type Particle = { position: THREE.Vector3; velocity: THREE.Vector3; life: number; mesh: THREE.Mesh };

function makeSkyMaterial() {
  return new THREE.ShaderMaterial({
    side: THREE.BackSide,
    depthWrite: false,
    uniforms: {
      uTop: { value: new THREE.Color('#172b53') },
      uHorizon: { value: new THREE.Color('#e8b787') },
      uBottom: { value: new THREE.Color('#b5c6d2') },
      uNight: { value: 0 },
    },
    vertexShader: `
      varying vec3 vWorldPosition;
      void main() {
        vec4 worldPosition = modelMatrix * vec4(position, 1.0);
        vWorldPosition = worldPosition.xyz;
        gl_Position = projectionMatrix * viewMatrix * worldPosition;
      }
    `,
    fragmentShader: `
      uniform vec3 uTop;
      uniform vec3 uHorizon;
      uniform vec3 uBottom;
      uniform float uNight;
      varying vec3 vWorldPosition;
      void main() {
        float h = normalize(vWorldPosition).y;
        float upper = smoothstep(-0.12, 0.82, h);
        float lower = smoothstep(-0.58, 0.04, h);
        vec3 sky = mix(uBottom, uHorizon, lower);
        sky = mix(sky, uTop, upper);
        gl_FragColor = vec4(sky, 1.0);
      }
    `,
  });
}

function disposeScene(scene: THREE.Scene) {
  const geometries = new Set<THREE.BufferGeometry>();
  const materials = new Set<THREE.Material>();
  const textures = new Set<THREE.Texture>();
  scene.traverse((object) => {
    const mesh = object as THREE.Mesh;
    if (!mesh.isMesh) return;
    if (mesh.geometry) geometries.add(mesh.geometry);
    const list = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
    list.forEach((material) => {
      materials.add(material);
      Object.values(material).forEach((value) => {
        if (value && typeof value === 'object' && (value as THREE.Texture).isTexture) {
          textures.add(value as THREE.Texture);
        }
      });
    });
  });
  geometries.forEach((geometry) => geometry.dispose());
  materials.forEach((material) => material.dispose());
  textures.forEach((texture) => texture.dispose());
}

function addStylizedTree(
  parent: THREE.Group,
  x: number,
  z: number,
  height: number,
  variation: number,
  trunkMaterial: THREE.Material,
  leafMaterials: THREE.Material[]
) {
  const tree = new THREE.Group();
  tree.position.set(x, 0, z);

  const trunk = new THREE.Mesh(
    new THREE.CylinderGeometry(height * 0.025, height * 0.052, height * 0.62, 10, 2),
    trunkMaterial
  );
  trunk.position.y = height * 0.31;
  trunk.castShadow = true;
  tree.add(trunk);

  // Branches split naturally instead of ending in a stack of round cartoon blobs.
  const branchSpecs = [
    [-0.16, 0.43, 0.02, -0.34, 0.12],
    [0.15, 0.49, -0.04, 0.3, 0.08],
    [-0.1, 0.58, -0.13, -0.22, 0.05],
    [0.08, 0.61, 0.13, 0.25, 0.04],
  ];
  branchSpecs.forEach(([dx, y, dz, angle, radius], index) => {
    const length = height * (0.22 + (index % 2) * 0.035);
    const branch = new THREE.Mesh(
      new THREE.CylinderGeometry(height * 0.009, height * 0.021, length, 7),
      trunkMaterial
    );
    branch.position.set(dx * height, y * height, dz * height);
    branch.rotation.z = angle;
    branch.rotation.x = (index % 2 ? 1 : -1) * 0.18;
    branch.castShadow = true;
    tree.add(branch);
  });

  const crown = new THREE.Group();
  crown.position.y = height * 0.58;
  const leafGeometry = new THREE.IcosahedronGeometry(height * 0.155, 2);
  const crownClusters = [
    [0, 0.1, 0, 1.2],
    [-0.18, 0.0, 0.08, 0.92],
    [0.17, 0.02, -0.06, 1.0],
    [-0.06, 0.17, -0.16, 0.88],
    [0.1, 0.18, 0.16, 0.9],
    [-0.22, 0.14, -0.08, 0.78],
    [0.22, 0.13, 0.06, 0.82],
    [0.0, 0.29, 0.02, 0.72],
  ];
  crownClusters.forEach(([px, py, pz, scale], index) => {
    const mesh = new THREE.Mesh(leafGeometry, leafMaterials[(index + variation) % leafMaterials.length]);
    mesh.position.set(px * height, py * height, pz * height);
    mesh.scale.set(scale * 1.04, scale * 0.86, scale);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    crown.add(mesh);
  });
  tree.add(crown);
  (tree.userData as { crown?: THREE.Group }).crown = crown;
  parent.add(tree);
  return tree;
}

function addCloud(parent: THREE.Group, x: number, y: number, z: number, scale: number) {
  const cloud = new THREE.Group();
  cloud.position.set(x, y, z);
  const material = new THREE.MeshBasicMaterial({ color: '#fff9f0', transparent: true, opacity: 0.8, depthWrite: false });
  const geometry = new THREE.SphereGeometry(scale, 10, 8);
  [[0,0,0],[0.85,0.08,0],[0.38,0.3,0.08],[-0.6,0.03,-0.02]].forEach(([px,py,pz], index) => {
    const puff = new THREE.Mesh(geometry, material);
    puff.position.set(px * scale, py * scale, pz * scale);
    puff.scale.set(1.1, 0.72 + (index % 2) * 0.18, 0.82);
    cloud.add(puff);
  });
  parent.add(cloud);
  return cloud;
}

function addBird(parent: THREE.Group, scale: number, phase: number) {
  const bird = new THREE.Group();
  const bodyMaterial = new THREE.MeshStandardMaterial({ color: '#334155', roughness: 0.8 });
  const wingMaterial = new THREE.MeshStandardMaterial({ color: '#475569', roughness: 0.8, side: THREE.DoubleSide });
  const body = new THREE.Mesh(new THREE.SphereGeometry(scale * 0.055, 8, 6), bodyMaterial);
  body.scale.set(1.7, 0.7, 0.75);
  bird.add(body);
  const leftWing = new THREE.Mesh(new THREE.PlaneGeometry(scale * 0.2, scale * 0.06), wingMaterial);
  const rightWing = leftWing.clone();
  leftWing.position.set(-scale * 0.1, 0, 0);
  rightWing.position.set(scale * 0.1, 0, 0);
  leftWing.rotation.y = -0.35;
  rightWing.rotation.y = 0.35;
  bird.add(leftWing, rightWing);
  bird.userData = { phase, leftWing, rightWing };
  parent.add(bird);
  return bird;
}

export const GlbModelStage: React.FC<GlbModelStageProps> = ({
  src,
  label,
  className = '',
  onLoaded,
  seasonalEvent,
  sceneMode = 'default',
  companionSrc,
  isWatering = false,
  isSunbathing = false,
  isPruning = false,
}) => {
  const hostRef = useRef<HTMLDivElement>(null);
  const effectsRef = useRef({ isWatering, isSunbathing, isPruning });
  const onLoadedRef = useRef(onLoaded);
  effectsRef.current = { isWatering, isSunbathing, isPruning };
  onLoadedRef.current = onLoaded;
  const [status, setStatus] = useState<'loading' | 'ready' | 'error'>('loading');

  useEffect(() => {
    const host = hostRef.current;
    if (!host || !src) return;
    setStatus('loading');

    let disposed = false;
    let frame = 0;
    let lastRenderAt = 0;
    let mainModel: THREE.Object3D | null = null;
    let companionModel: THREE.Object3D | null = null;
    let mixer: THREE.AnimationMixer | null = null;
    let mainSize = new THREE.Vector3(4, 2.5, 4);
    let worldCenter = new THREE.Vector3();
    let environment = new THREE.Group();
    const clouds: THREE.Group[] = [];
    const birds: THREE.Group[] = [];
    const swayingTrees: THREE.Group[] = [];
    const windLeaves: THREE.Mesh[] = [];
    const waterParticles: Particle[] = [];
    const pruneParticles: Particle[] = [];
    const clock = new THREE.Clock();
    const scene = new THREE.Scene();

    const mobile = window.matchMedia('(max-width: 760px)').matches ||
      /Android|iPhone|iPad|iPod/i.test(navigator.userAgent);
    const frameInterval = mobile ? 1000 / 30 : 1000 / 45;
    const camera = new THREE.PerspectiveCamera(38, 1, 0.05, 2400);

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !mobile,
        alpha: false,
        powerPreference: 'high-performance',
        stencil: false,
      });
    } catch {
      setStatus('error');
      return;
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, mobile ? 1.05 : 1.5));
    renderer.setSize(Math.max(1, host.clientWidth), Math.max(1, host.clientHeight));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.04;
    renderer.shadowMap.enabled = !mobile;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    host.appendChild(renderer.domElement);

    const skyMaterial = makeSkyMaterial();
    const sky = new THREE.Mesh(new THREE.SphereGeometry(600, 28, 18), skyMaterial);
    sky.frustumCulled = false;
    scene.add(sky);
    const worldFog = new THREE.Fog(0xa7bdc9, 80, 420);
    scene.fog = worldFog;

    const hemi = new THREE.HemisphereLight(0xf0e8dc, 0x455a46, 1.7);
    scene.add(hemi);
    const sun = new THREE.DirectionalLight(0xffe5bd, 2.2);
    sun.position.set(24, 42, 18);
    sun.castShadow = !mobile;
    sun.shadow.mapSize.set(mobile ? 256 : 768, mobile ? 256 : 768);
    sun.shadow.camera.left = -45;
    sun.shadow.camera.right = 45;
    sun.shadow.camera.top = 45;
    sun.shadow.camera.bottom = -45;
    scene.add(sun);
    const ambientRim = new THREE.DirectionalLight(0x95b8dc, 0.6);
    ambientRim.position.set(-26, 16, -30);
    scene.add(ambientRim);

    const effectSun = new THREE.Mesh(
      new THREE.SphereGeometry(0.7, 18, 12),
      new THREE.MeshBasicMaterial({ color: '#ffe6ad' })
    );
    effectSun.visible = false;
    scene.add(effectSun);
    const sunGlow = new THREE.PointLight('#ffdca1', 0, 35, 1.7);
    scene.add(sunGlow);

    const waterGeometry = new THREE.BufferGeometry();
    const waterPositions = new Float32Array(70 * 3);
    waterGeometry.setAttribute('position', new THREE.BufferAttribute(waterPositions, 3));
    const waterPoints = new THREE.Points(waterGeometry, new THREE.PointsMaterial({
      color: '#9be7ff', size: mobile ? 0.075 : 0.095, transparent: true, opacity: 0.9, depthWrite: false,
    }));
    waterPoints.visible = false;
    scene.add(waterPoints);

    const makeLeafParticles = (count: number, color: string) => {
      const items: Particle[] = [];
      const geometry = new THREE.TetrahedronGeometry(0.035, 0);
      const material = new THREE.MeshStandardMaterial({ color, roughness: 0.8, side: THREE.DoubleSide });
      for (let i = 0; i < count; i++) {
        const mesh = new THREE.Mesh(geometry, material);
        mesh.visible = false;
        scene.add(mesh);
        items.push({ mesh, position: new THREE.Vector3(), velocity: new THREE.Vector3(), life: 0 });
      }
      return items;
    };
    const waterMaterial = new THREE.MeshBasicMaterial({ color: '#9be7ff' });
    for (let i = 0; i < 30; i++) {
      const mesh = new THREE.Mesh(new THREE.SphereGeometry(0.045, 5, 4), waterMaterial);
      mesh.visible = false;
      scene.add(mesh);
      waterParticles.push({ mesh, position: new THREE.Vector3(), velocity: new THREE.Vector3(), life: 0 });
    }
    pruneParticles.push(...makeLeafParticles(28, '#9acb76'));

    const loader = new GLTFLoader();

    const updateSky = () => {
      const now = new Date();
      const hour = now.getHours() + now.getMinutes() / 60;
      const daylight = THREE.MathUtils.clamp(Math.sin(((hour - 6) / 12) * Math.PI), 0, 1);
      const sunrise = Math.max(0, 1 - Math.abs(hour - 6.5) / 2.4);
      const sunset = Math.max(0, 1 - Math.abs(hour - 17.5) / 2.8);
      const warm = Math.max(sunrise, sunset);
      const night = 1 - daylight;
      const top = new THREE.Color('#101b38').lerp(new THREE.Color('#4a8ebc'), daylight);
      top.lerp(new THREE.Color('#5a3f5c'), warm * 0.48);
      const horizon = new THREE.Color('#18213d').lerp(new THREE.Color('#d8e4df'), daylight);
      horizon.lerp(new THREE.Color('#f1a96d'), warm * 0.72);
      const bottom = new THREE.Color('#11192d').lerp(new THREE.Color('#b7c8bd'), daylight);
      bottom.lerp(new THREE.Color('#e7b58c'), warm * 0.45);
      skyMaterial.uniforms.uTop.value.copy(top);
      skyMaterial.uniforms.uHorizon.value.copy(horizon);
      skyMaterial.uniforms.uBottom.value.copy(bottom);
      skyMaterial.uniforms.uNight.value = night;
      worldFog.color.copy(horizon);
      const sunAngle = ((hour - 6) / 12) * Math.PI;
      sun.position.set(Math.cos(sunAngle) * 70, 12 + daylight * 58, Math.sin(sunAngle) * 70);
      hemi.intensity = 0.62 + daylight * 1.35;
      sun.intensity = 0.25 + daylight * 2.25 + warm * 0.35;
      sun.color.set(warm > 0.2 ? '#ffd2a0' : '#fff0d8');
      ambientRim.intensity = 0.35 + night * 0.48;
      effectSun.position.set(Math.cos((hour / 24) * Math.PI * 2) * 42, 30 + daylight * 24, -35);
      effectSun.visible = daylight > 0.08;
      sunGlow.position.copy(effectSun.position);
    };
    updateSky();

    const resize = () => {
      if (!host || disposed) return;
      const width = Math.max(1, host.clientWidth);
      const height = Math.max(1, host.clientHeight);
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
      renderer.setSize(width, height);
    };
    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(host);

    const addEnvironment = (size: THREE.Vector3) => {
      const maxDim = Math.max(size.x, size.y, size.z, 1);
      const halfWidth = Math.max(size.x * 0.5, maxDim * 0.42);
      const halfDepth = Math.max(size.z * 0.5, maxDim * 0.42);
      const lotWidth = halfWidth * 4.8;
      const lotDepth = halfDepth * 4.2;
      const groundY = -maxDim * 0.014;
      const groundMaterial = new THREE.MeshStandardMaterial({ color: '#7b8768', roughness: 1 });
      const lawnMaterial = new THREE.MeshStandardMaterial({ color: '#66894f', roughness: 1 });
      const asphalt = new THREE.MeshStandardMaterial({ color: '#454c50', roughness: 0.98 });
      const sidewalk = new THREE.MeshStandardMaterial({ color: '#b9b5a9', roughness: 0.92 });
      const concrete = new THREE.MeshStandardMaterial({ color: '#d1cabb', roughness: 0.94 });
      const ground = new THREE.Mesh(new THREE.PlaneGeometry(lotWidth * 2.5, lotDepth * 2.4), groundMaterial);
      ground.rotation.x = -Math.PI / 2;
      ground.position.set(0, groundY, -lotDepth * 0.12);
      ground.receiveShadow = !mobile;
      environment.add(ground);

      // A real rectangular garden lot: lawn, front walk, driveway and perimeter planting.
      const lawn = new THREE.Mesh(new THREE.PlaneGeometry(lotWidth, lotDepth), lawnMaterial);
      lawn.rotation.x = -Math.PI / 2;
      lawn.position.set(0, groundY + maxDim * 0.002, -lotDepth * 0.04);
      environment.add(lawn);

      const frontZ = halfDepth * 1.32;
      const walk = new THREE.Mesh(new THREE.PlaneGeometry(maxDim * 0.23, halfDepth * 1.18), concrete);
      walk.rotation.x = -Math.PI / 2;
      walk.position.set(-halfWidth * 0.28, groundY + maxDim * 0.004, frontZ * 0.48);
      environment.add(walk);
      const driveway = new THREE.Mesh(new THREE.PlaneGeometry(halfWidth * 0.9, halfDepth * 0.72), sidewalk);
      driveway.rotation.x = -Math.PI / 2;
      driveway.position.set(halfWidth * 0.64, groundY + maxDim * 0.005, frontZ * 0.58);
      environment.add(driveway);

      // Front street and sidewalks run straight through the neighborhood, never in a ring.
      const roadZ = lotDepth * 0.68;
      const road = new THREE.Mesh(new THREE.PlaneGeometry(lotWidth * 2.45, halfDepth * 0.82), asphalt);
      road.rotation.x = -Math.PI / 2;
      road.position.set(0, groundY + maxDim * 0.006, roadZ);
      environment.add(road);
      const pavement = new THREE.Mesh(new THREE.PlaneGeometry(lotWidth * 2.45, halfDepth * 0.18), sidewalk);
      pavement.rotation.x = -Math.PI / 2;
      pavement.position.set(0, groundY + maxDim * 0.008, roadZ - halfDepth * 0.51);
      environment.add(pavement);
      const lanePaint = new THREE.MeshBasicMaterial({ color: '#e8d7ad' });
      const centerLine = new THREE.Mesh(new THREE.PlaneGeometry(lotWidth * 2.25, maxDim * 0.009), lanePaint);
      centerLine.rotation.x = -Math.PI / 2;
      centerLine.position.set(0, groundY + maxDim * 0.009, roadZ);
      environment.add(centerLine);

      const trunk = new THREE.MeshStandardMaterial({ color: '#654633', roughness: 0.96 });
      const leaves = [
        new THREE.MeshStandardMaterial({ color: '#315d3c', roughness: 0.96 }),
        new THREE.MeshStandardMaterial({ color: '#477448', roughness: 0.94 }),
        new THREE.MeshStandardMaterial({ color: '#6e914f', roughness: 0.96 }),
      ];
      const shrubs = new THREE.MeshStandardMaterial({ color: '#416d43', roughness: 0.98 });
      const treePositions: [number, number, number][] = [
        [-halfWidth * 1.62, -halfDepth * 0.88, 0.92],
        [halfWidth * 1.62, -halfDepth * 0.72, 1.05],
        [-halfWidth * 1.78, halfDepth * 0.42, 0.86],
        [halfWidth * 1.78, halfDepth * 0.36, 0.96],
        [-halfWidth * 0.9, -halfDepth * 1.68, 0.78],
        [halfWidth * 0.92, -halfDepth * 1.7, 0.88],
      ];
      treePositions.forEach(([x, z, scale], index) => {
        const tree = addStylizedTree(environment, x, z, maxDim * (0.58 + scale * 0.12), index % 3, trunk, leaves);
        swayingTrees.push(tree);
      });

      // Layered planting beds and restrained low shrubs around the house.
      for (let side = -1; side <= 1; side += 2) {
        for (let i = 0; i < 9; i++) {
          const shrub = new THREE.Mesh(new THREE.IcosahedronGeometry(maxDim * 0.035, 2), shrubs);
          shrub.position.set(side * halfWidth * 1.12, maxDim * 0.025, -halfDepth * 0.82 + i * halfDepth * 0.19);
          shrub.scale.set(1.3, 0.72, 0.9);
          environment.add(shrub);
        }
      }

      // Grass is instanced over the rectangular garden, with a clear lawn around the house.
      const grassGeometry = new THREE.ConeGeometry(maxDim * 0.0048, maxDim * 0.026, 4);
      const grassMaterial = new THREE.MeshStandardMaterial({ color: '#8fa96a', roughness: 1 });
      const grass = new THREE.InstancedMesh(grassGeometry, grassMaterial, mobile ? 180 : 420);
      const dummy = new THREE.Object3D();
      for (let i = 0; i < grass.count; i++) {
        const x = (Math.random() - 0.5) * lotWidth * 0.94;
        const z = (Math.random() - 0.5) * lotDepth * 0.94;
        if (Math.abs(x) < halfWidth * 0.62 && Math.abs(z) < halfDepth * 0.62) {
          dummy.position.set(x, maxDim * 0.008, z);
        } else {
          dummy.position.set(x, maxDim * 0.012, z);
        }
        const scale = 0.45 + Math.random() * 0.75;
        dummy.rotation.set(0, Math.random() * Math.PI, (Math.random() - 0.5) * 0.08);
        dummy.scale.set(scale, scale, scale);
        dummy.updateMatrix();
        grass.setMatrixAt(i, dummy.matrix);
      }
      environment.add(grass);

      // A small residential street with individually shaped houses and low-rise apartments.
      const wallMaterials = [
        new THREE.MeshStandardMaterial({ color: '#e4ded2', roughness: 0.88 }),
        new THREE.MeshStandardMaterial({ color: '#d2d9d5', roughness: 0.9 }),
        new THREE.MeshStandardMaterial({ color: '#d8c4ac', roughness: 0.9 }),
        new THREE.MeshStandardMaterial({ color: '#c5d4d8', roughness: 0.88 }),
      ];
      const roofMaterials = [
        new THREE.MeshStandardMaterial({ color: '#55585a', roughness: 0.94 }),
        new THREE.MeshStandardMaterial({ color: '#805c49', roughness: 0.92 }),
        new THREE.MeshStandardMaterial({ color: '#77766f', roughness: 0.94 }),
      ];
      const windowMaterial = new THREE.MeshPhysicalMaterial({ color: '#8eb6c4', roughness: 0.2, metalness: 0.08, transmission: 0.08 });
      const trimMaterial = new THREE.MeshStandardMaterial({ color: '#f2eee4', roughness: 0.82 });
      const buildNeighbor = (x: number, z: number, index: number, apartment = false) => {
        const width = maxDim * (apartment ? 0.68 : 0.78 + (index % 2) * 0.12);
        const depth = maxDim * (apartment ? 0.58 : 0.62);
        const height = maxDim * (apartment ? 0.72 : 0.42 + (index % 3) * 0.045);
        const home = new THREE.Group();
        const body = new THREE.Mesh(new THREE.BoxGeometry(width, height, depth), wallMaterials[index % wallMaterials.length]);
        body.position.y = height * 0.5;
        home.add(body);
        const roof = new THREE.Mesh(
          apartment ? new THREE.BoxGeometry(width * 1.04, maxDim * 0.045, depth * 1.04) : new THREE.ConeGeometry(Math.max(width, depth) * 0.76, maxDim * 0.2, 4),
          roofMaterials[index % roofMaterials.length]
        );
        roof.position.y = height + (apartment ? maxDim * 0.02 : maxDim * 0.1);
        if (!apartment) roof.rotation.y = Math.PI / 4;
        home.add(roof);
        const floors = apartment ? 3 : 1;
        for (let floor = 0; floor < floors; floor++) {
          for (let column = 0; column < 3; column++) {
            const windowMesh = new THREE.Mesh(new THREE.BoxGeometry(width * 0.16, height * 0.18, maxDim * 0.008), windowMaterial);
            windowMesh.position.set((column - 1) * width * 0.31, height * (apartment ? 0.25 + floor * 0.29 : 0.62), depth * 0.505);
            home.add(windowMesh);
            const sill = new THREE.Mesh(new THREE.BoxGeometry(width * 0.19, maxDim * 0.012, maxDim * 0.016), trimMaterial);
            sill.position.set((column - 1) * width * 0.31, windowMesh.position.y - height * 0.105, depth * 0.514);
            home.add(sill);
          }
        }
        const door = new THREE.Mesh(new THREE.BoxGeometry(width * 0.13, height * 0.56, maxDim * 0.012), roofMaterials[1]);
        door.position.set(width * 0.31, height * 0.28, depth * 0.51);
        home.add(door);
        home.position.set(x, 0, z);
        home.rotation.y = Math.PI;
        environment.add(home);
      };
      const streetFrontZ = roadZ + halfDepth * 0.62;
      buildNeighbor(-halfWidth * 1.45, streetFrontZ, 0);
      buildNeighbor(halfWidth * 0.05, streetFrontZ, 1);
      buildNeighbor(halfWidth * 1.55, streetFrontZ, 2);
      buildNeighbor(-halfWidth * 1.48, streetFrontZ + halfDepth * 1.5, 3, true);
      buildNeighbor(halfWidth * 1.5, streetFrontZ + halfDepth * 1.5, 1, true);

      // Street trees, driveways and discreet lamps extend the world beyond the property.
      for (let i = 0; i < 5; i++) {
        const x = (i - 2) * halfWidth * 0.86;
        const tree = addStylizedTree(environment, x, roadZ - halfDepth * 0.22, maxDim * 0.5, i % 3, trunk, leaves);
        swayingTrees.push(tree);
      }
      const lampMetal = new THREE.MeshStandardMaterial({ color: '#374151', metalness: 0.58, roughness: 0.42 });
      const lampGlass = new THREE.MeshBasicMaterial({ color: '#ffe4b5' });
      for (let i = 0; i < 4; i++) {
        const x = (i - 1.5) * halfWidth * 1.15;
        const lamp = new THREE.Group();
        const pole = new THREE.Mesh(new THREE.CylinderGeometry(maxDim * 0.007, maxDim * 0.011, maxDim * 0.46, 8), lampMetal);
        pole.position.y = maxDim * 0.23;
        const arm = new THREE.Mesh(new THREE.BoxGeometry(maxDim * 0.1, maxDim * 0.012, maxDim * 0.012), lampMetal);
        arm.position.set(maxDim * 0.04, maxDim * 0.43, 0);
        const bulb = new THREE.Mesh(new THREE.SphereGeometry(maxDim * 0.022, 10, 8), lampGlass);
        bulb.position.set(maxDim * 0.09, maxDim * 0.41, 0);
        lamp.add(pole, arm, bulb);
        lamp.position.set(x, 0, roadZ - halfDepth * 0.5);
        environment.add(lamp);
      }

      // Clouds and birds live in the open sky above the neighborhood.
      for (let i = 0; i < (mobile ? 3 : 6); i++) {
        clouds.push(addCloud(environment, (i - 2.5) * maxDim * 1.1, maxDim * (1.55 + (i % 2) * 0.18), -halfDepth * (1.45 + (i % 3) * 0.18), maxDim * 0.14));
      }
      for (let i = 0; i < 3; i++) {
        const bird = addBird(environment, maxDim, i * 2.4);
        bird.position.set((i - 1) * maxDim * 0.68, maxDim * (1.05 + i * 0.13), -halfDepth * 0.62);
        birds.push(bird);
      }

      const leafGeo = new THREE.TetrahedronGeometry(maxDim * 0.012, 0);
      const leafMats = [
        new THREE.MeshStandardMaterial({ color: '#8cae67', roughness: 0.9 }),
        new THREE.MeshStandardMaterial({ color: '#c5a36b', roughness: 0.9 }),
      ];
      for (let i = 0; i < (mobile ? 18 : 38); i++) {
        const leaf = new THREE.Mesh(leafGeo, leafMats[i % leafMats.length]);
        leaf.position.set((Math.random() - 0.5) * lotWidth * 0.9, maxDim * (0.12 + Math.random() * 0.65), (Math.random() - 0.5) * lotDepth * 0.9);
        windLeaves.push(leaf);
        environment.add(leaf);
      }

      if (sceneMode === 'tree' && !companionSrc) {
        // The same home is visible from the dedicated tree-world view.
        const home = new THREE.Group();
        const wallMaterial = new THREE.MeshStandardMaterial({ color: '#e0dbd0', roughness: 0.88 });
        const roofMaterial = new THREE.MeshStandardMaterial({ color: '#6f5748', roughness: 0.84 });
        const glassMaterial = new THREE.MeshPhysicalMaterial({ color: '#8cb7c3', roughness: 0.16, metalness: 0.06, transmission: 0.12 });
        const wall = new THREE.Mesh(new THREE.BoxGeometry(maxDim * 0.56, maxDim * 0.3, maxDim * 0.46), wallMaterial);
        wall.position.y = maxDim * 0.15;
        home.add(wall);
        const roof = new THREE.Mesh(new THREE.ConeGeometry(maxDim * 0.48, maxDim * 0.2, 4), roofMaterial);
        roof.position.y = maxDim * 0.4;
        roof.rotation.y = Math.PI / 4;
        home.add(roof);
        for (let i = 0; i < 2; i++) {
          const window = new THREE.Mesh(new THREE.BoxGeometry(maxDim * 0.12, maxDim * 0.11, maxDim * 0.012), glassMaterial);
          window.position.set((i - 0.5) * maxDim * 0.25, maxDim * 0.18, maxDim * 0.235);
          home.add(window);
        }
        home.position.set(-halfWidth * 1.15, 0, -halfDepth * 0.78);
        environment.add(home);
      }

      scene.add(environment);
    };

    const frameObject = () => {
      const boxes: THREE.Box3[] = [];
      if (mainModel) boxes.push(new THREE.Box3().setFromObject(mainModel));
      if (companionModel) boxes.push(new THREE.Box3().setFromObject(companionModel));
      const fullBox = boxes.reduce((box, item) => box.union(item), new THREE.Box3());
      const size = fullBox.getSize(new THREE.Vector3());
      const center = fullBox.getCenter(new THREE.Vector3());
      const maxDim = Math.max(size.x, size.y, size.z, 0.1);
      const fitDistance = maxDim / (2 * Math.tan(THREE.MathUtils.degToRad(camera.fov * 0.5)));
      const distance = fitDistance * 1.34;
      camera.position.set(center.x + distance * 0.72, center.y + Math.max(size.y * 0.54, distance * 0.36), center.z + distance);
      camera.near = Math.max(0.02, maxDim / 1500);
      camera.far = Math.max(800, distance * 24);
      camera.updateProjectionMatrix();
      controls.target.copy(center);
      controls.minDistance = Math.max(maxDim * 0.44, 0.35);
      controls.maxDistance = Math.max(fitDistance * 3.6, maxDim * 3.2);
      controls.update();
    };

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.075;
    controls.enablePan = true;
    controls.screenSpacePanning = true;
    controls.minPolarAngle = Math.PI * 0.08;
    controls.maxPolarAngle = Math.PI * 0.49;
    controls.minDistance = 0.5;
    controls.maxDistance = 24;
    controls.target.set(0, 1, 0);

    const loaderError = () => { if (!disposed) setStatus('error'); };

    loader.load(
      src,
      (gltf) => {
        if (disposed) {
          const temporary = new THREE.Scene();
          temporary.add(gltf.scene);
          disposeScene(temporary);
          return;
        }
        mainModel = gltf.scene;
        mainModel.traverse((object) => {
          const mesh = object as THREE.Mesh;
          if (!mesh.isMesh) return;
          mesh.castShadow = !mobile;
          mesh.receiveShadow = !mobile;
          mesh.frustumCulled = true;
          const materials = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
          materials.forEach((material) => {
            const standard = material as THREE.MeshStandardMaterial;
            if ('roughness' in standard && standard.roughness > 0.98) standard.roughness = 0.84;
          });
        });
        const original = new THREE.Box3().setFromObject(mainModel);
        const center = original.getCenter(new THREE.Vector3());
        mainModel.position.x -= center.x;
        mainModel.position.z -= center.z;
        mainModel.position.y -= original.min.y;
        scene.add(mainModel);

        const mainBox = new THREE.Box3().setFromObject(mainModel);
        const size = mainBox.getSize(new THREE.Vector3());
        mainSize.copy(size);
        worldCenter.copy(mainBox.getCenter(new THREE.Vector3()));
        addEnvironment(size);
        updateSky();
        if (gltf.animations.length > 0) {
          mixer = new THREE.AnimationMixer(mainModel);
          gltf.animations.forEach((clip) => mixer?.clipAction(clip).play());
        }

        const finish = () => {
          if (disposed) return;
          frameObject();
          setStatus('ready');
          onLoadedRef.current?.();
        };

        if (companionSrc && companionSrc !== src) {
          loader.load(
            companionSrc,
            (companion) => {
              if (disposed) {
                const temporary = new THREE.Scene();
                temporary.add(companion.scene);
                disposeScene(temporary);
                return;
              }
              companionModel = companion.scene;
              const companionBox = new THREE.Box3().setFromObject(companionModel);
              const companionSize = companionBox.getSize(new THREE.Vector3());
              const companionMax = Math.max(companionSize.x, companionSize.y, companionSize.z, 0.1);
              const targetHeight = sceneMode === 'house' ? size.y * 0.84 : size.y * 0.46;
              companionModel.scale.setScalar(targetHeight / companionMax);
              const scaledBox = new THREE.Box3().setFromObject(companionModel);
              const scaledCenter = scaledBox.getCenter(new THREE.Vector3());
              companionModel.position.x -= scaledCenter.x;
              companionModel.position.z -= scaledCenter.z;
              companionModel.position.y -= scaledBox.min.y;
              companionModel.position.x += sceneMode === 'house' ? size.x * 0.28 : size.x * 0.86;
              companionModel.position.z += sceneMode === 'house' ? size.z * 0.24 : -size.z * 0.36;
              scene.add(companionModel);
              finish();
            },
            undefined,
            () => finish()
          );
        } else {
          finish();
        }
      },
      undefined,
      loaderError
    );

    let tick = 0;
    let timeSinceSkyUpdate = 0;
    const animate = (timestamp: number) => {
      if (disposed) return;
      frame = requestAnimationFrame(animate);
      if (document.visibilityState === 'hidden' || timestamp - lastRenderAt < frameInterval) return;
      const delta = Math.min(clock.getDelta(), 0.05);
      const elapsed = clock.elapsedTime;
      lastRenderAt = timestamp;
      mixer?.update(delta);
      controls.update();
      timeSinceSkyUpdate += delta;
      if (timeSinceSkyUpdate > 10) {
        updateSky();
        timeSinceSkyUpdate = 0;
      }

      clouds.forEach((cloud, index) => {
        cloud.position.x += delta * mainSize.x * (0.012 + (index % 3) * 0.004);
        if (cloud.position.x > mainSize.x * 2.2) cloud.position.x = -mainSize.x * 2.2;
      });
      birds.forEach((bird, index) => {
        const phase = elapsed * 1.8 + Number(bird.userData.phase || 0);
        const leftWing = bird.userData.leftWing as THREE.Mesh;
        const rightWing = bird.userData.rightWing as THREE.Mesh;
        leftWing.rotation.z = Math.sin(phase) * 0.58;
        rightWing.rotation.z = -Math.sin(phase) * 0.58;
        bird.position.x += delta * mainSize.x * 0.075;
        bird.position.z += Math.sin(phase * 0.28) * delta * mainSize.z * 0.035;
        if (bird.position.x > mainSize.x * 1.8) bird.position.x = -mainSize.x * 1.8;
      });
      swayingTrees.forEach((tree, index) => {
        const crown = tree.userData.crown as THREE.Group | undefined;
        if (crown) {
          crown.rotation.z = Math.sin(elapsed * 0.65 + index) * 0.025;
          crown.rotation.x = Math.sin(elapsed * 0.43 + index) * 0.018;
        }
      });
      windLeaves.forEach((leaf, index) => {
        leaf.position.x += delta * mainSize.x * (0.025 + (index % 4) * 0.004);
        leaf.position.y += Math.sin(elapsed + index) * delta * mainSize.y * 0.018;
        leaf.rotation.x += delta * (0.7 + index * 0.01);
        leaf.rotation.z += delta * 0.6;
        if (leaf.position.x > mainSize.x * 1.1) leaf.position.x = -mainSize.x * 1.1;
      });

      const effectState = effectsRef.current;
      const treeTop = mainSize.y * 0.86;
      if (effectState.isSunbathing) {
        sunGlow.position.set(worldCenter.x, treeTop + mainSize.y * 0.42, worldCenter.z);
        sunGlow.intensity = 1.65;
        sunGlow.distance = mainSize.y * 3.3;
      } else {
        sunGlow.intensity = 0;
      }

      waterPoints.visible = effectState.isWatering;
      const waterArray = waterGeometry.attributes.position.array as Float32Array;
      if (effectState.isWatering) {
        for (let i = 0; i < 70; i++) {
          const idx = i * 3;
          if (waterArray[idx + 1] < worldCenter.y - mainSize.y * 0.05 || tick % 70 === 0 && waterArray[idx + 1] === 0) {
            waterArray[idx] = worldCenter.x + (Math.random() - 0.5) * mainSize.x * 0.45;
            waterArray[idx + 1] = treeTop + mainSize.y * 0.4 + Math.random() * mainSize.y * 0.3;
            waterArray[idx + 2] = worldCenter.z + (Math.random() - 0.5) * mainSize.z * 0.4;
          }
          waterArray[idx + 1] -= delta * mainSize.y * 0.95;
          waterArray[idx] += Math.sin(elapsed * 3 + i) * delta * mainSize.x * 0.04;
        }
        waterGeometry.attributes.position.needsUpdate = true;
      }

      waterParticles.forEach((particle, index) => {
        particle.mesh.visible = effectState.isWatering;
        if (!effectState.isWatering) return;
        if (particle.life <= 0) {
          particle.position.set(
            worldCenter.x + (Math.random() - 0.5) * mainSize.x * 0.45,
            treeTop + mainSize.y * (0.25 + Math.random() * 0.32),
            worldCenter.z + (Math.random() - 0.5) * mainSize.z * 0.45
          );
          particle.velocity.set((Math.random() - 0.5) * mainSize.x * 0.08, -mainSize.y * (0.35 + Math.random() * 0.2), (Math.random() - 0.5) * mainSize.z * 0.08);
          particle.life = 0.65 + Math.random() * 0.55;
        }
        particle.position.addScaledVector(particle.velocity, delta);
        particle.life -= delta;
        particle.mesh.position.copy(particle.position);
      });

      pruneParticles.forEach((particle, index) => {
        particle.mesh.visible = effectState.isPruning;
        if (!effectState.isPruning) return;
        if (particle.life <= 0) {
          particle.position.set(
            worldCenter.x + (Math.random() - 0.5) * mainSize.x * 0.5,
            treeTop + Math.random() * mainSize.y * 0.35,
            worldCenter.z + (Math.random() - 0.5) * mainSize.z * 0.5
          );
          particle.velocity.set((Math.random() - 0.5) * mainSize.x * 0.18, mainSize.y * (0.12 + Math.random() * 0.12), (Math.random() - 0.5) * mainSize.z * 0.18);
          particle.life = 0.55 + Math.random() * 0.9;
        }
        particle.position.addScaledVector(particle.velocity, delta);
        particle.velocity.y -= mainSize.y * delta * 0.12;
        particle.life -= delta;
        particle.mesh.position.copy(particle.position);
        particle.mesh.rotation.x += delta * 2.3;
        particle.mesh.rotation.z += delta * 1.4;
      });

      tick += 1;
      renderer.render(scene, camera);
    };
    frame = requestAnimationFrame(animate);

    const handleVisibility = () => { if (document.visibilityState === 'visible') lastRenderAt = 0; };
    document.addEventListener('visibilitychange', handleVisibility);

    return () => {
      disposed = true;
      cancelAnimationFrame(frame);
      document.removeEventListener('visibilitychange', handleVisibility);
      resizeObserver.disconnect();
      controls.dispose();
      mixer?.stopAllAction();
      disposeScene(scene);
      renderer.dispose();
      if (renderer.domElement.parentNode === host) host.removeChild(renderer.domElement);
    };
  }, [src, companionSrc, sceneMode]);

  return (
    <div className={`relative w-full h-[min(72vh,680px)] min-h-[340px] overflow-hidden rounded-3xl bg-[#17233b] ${className}`}>
      <div ref={hostRef} className="absolute inset-0" aria-label={`Visualização 3D de ${label}`} />
      {seasonalEvent === 'natal' && (
        <div className="nm-glb-snowfall" aria-hidden="true">
          <span className="nm-glb-snowfall__layer nm-glb-snowfall__layer--back" />
          <span className="nm-glb-snowfall__layer nm-glb-snowfall__layer--front" />
        </div>
      )}
      {status === 'loading' && (
        <div className="absolute inset-0 z-10 flex items-center justify-center bg-[#101a2c]/72 text-slate-100">
          <div className="flex items-center gap-2 rounded-full border border-white/20 bg-black/30 px-4 py-2 text-sm">
            <LoaderCircle className="h-4 w-4 animate-spin" /> Preparando {label}…
          </div>
        </div>
      )}
      {status === 'error' && (
        <div className="absolute inset-0 z-10 flex flex-col items-center justify-center gap-2 bg-[#101a2c] text-center text-rose-100">
          <AlertTriangle className="h-7 w-7 text-rose-300" />
          <p className="text-sm font-semibold">Não foi possível carregar este modelo.</p>
          <p className="max-w-xs text-xs text-white/60">Confira se o endereço é público e aponta diretamente para um arquivo GLB válido.</p>
        </div>
      )}
    </div>
  );
};
