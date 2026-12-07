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
    new THREE.CylinderGeometry(height * 0.035, height * 0.055, height * 0.48, 7),
    trunkMaterial
  );
  trunk.position.y = height * 0.24;
  tree.add(trunk);

  const crownBase = height * 0.52;
  const crown = new THREE.Group();
  crown.position.y = crownBase;
  const sphereGeometry = new THREE.IcosahedronGeometry(height * 0.26, 1);
  const positions = [
    [0, height * 0.12, 0],
    [-height * 0.17, 0, 0.04],
    [height * 0.16, height * 0.02, -height * 0.03],
    [0.02, 0, height * 0.16],
  ];
  positions.forEach((p, index) => {
    const mesh = new THREE.Mesh(sphereGeometry, leafMaterials[(index + variation) % leafMaterials.length]);
    mesh.position.set(p[0], p[1], p[2]);
    mesh.scale.set(1 + (index % 2) * 0.08, 0.92 + (index % 3) * 0.07, 1);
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
      const radius = Math.max(size.x, size.z) * 0.5;
      const ground = new THREE.Mesh(
        new THREE.CircleGeometry(maxDim * 3.1, 72),
        new THREE.MeshStandardMaterial({ color: sceneMode === 'tree' ? '#557d4d' : '#58784d', roughness: 0.96 })
      );
      ground.rotation.x = -Math.PI / 2;
      ground.position.y = -maxDim * 0.012;
      ground.receiveShadow = !mobile;
      environment.add(ground);

      const lawn = new THREE.Mesh(
        new THREE.CircleGeometry(maxDim * 1.18, 64),
        new THREE.MeshStandardMaterial({ color: '#6d9154', roughness: 1 })
      );
      lawn.rotation.x = -Math.PI / 2;
      lawn.position.y = -maxDim * 0.006;
      environment.add(lawn);

      const path = new THREE.Mesh(
        new THREE.PlaneGeometry(maxDim * 0.78, maxDim * 0.14),
        new THREE.MeshStandardMaterial({ color: '#b9b1a1', roughness: 0.9 })
      );
      path.rotation.x = -Math.PI / 2;
      path.position.set(0, -maxDim * 0.003, radius * 0.92);
      environment.add(path);

      const trunk = new THREE.MeshStandardMaterial({ color: '#72503b', roughness: 0.95 });
      const leaves = [
        new THREE.MeshStandardMaterial({ color: '#537d49', roughness: 0.92 }),
        new THREE.MeshStandardMaterial({ color: '#729657', roughness: 0.92 }),
        new THREE.MeshStandardMaterial({ color: '#8aa15c', roughness: 0.95 }),
      ];
      const shrubs = new THREE.MeshStandardMaterial({ color: '#527d4a', roughness: 0.95 });

      for (let i = 0; i < 11; i++) {
        const angle = (i / 11) * Math.PI * 2 + 0.22;
        const distance = radius * (1.12 + (i % 3) * 0.18) + maxDim * 0.2;
        const height = maxDim * (0.24 + (i % 4) * 0.05);
        const tree = addStylizedTree(environment, Math.cos(angle) * distance, Math.sin(angle) * distance, height, i % 3, trunk, leaves);
        swayingTrees.push(tree);
      }
      for (let i = 0; i < 26; i++) {
        const angle = (i / 26) * Math.PI * 2;
        const distance = radius * (1.0 + (i % 2) * 0.18) + maxDim * 0.08;
        const bush = new THREE.Mesh(new THREE.IcosahedronGeometry(maxDim * 0.055, 1), shrubs);
        bush.position.set(Math.cos(angle) * distance, maxDim * 0.045, Math.sin(angle) * distance);
        bush.scale.set(1.2, 0.72, 0.9);
        environment.add(bush);
      }

      const grassGeometry = new THREE.ConeGeometry(maxDim * 0.007, maxDim * 0.045, 3);
      const grassMaterial = new THREE.MeshStandardMaterial({ color: '#a0b96d', roughness: 1 });
      const grass = new THREE.InstancedMesh(grassGeometry, grassMaterial, 260);
      const dummy = new THREE.Object3D();
      for (let i = 0; i < 260; i++) {
        const angle = Math.random() * Math.PI * 2;
        const distance = Math.sqrt(Math.random()) * radius * 1.06;
        dummy.position.set(Math.cos(angle) * distance, maxDim * 0.02, Math.sin(angle) * distance);
        dummy.rotation.set(0, Math.random() * Math.PI, (Math.random() - 0.5) * 0.16);
        const scale = 0.4 + Math.random() * 0.9;
        dummy.scale.set(scale, scale, scale);
        dummy.updateMatrix();
        grass.setMatrixAt(i, dummy.matrix);
      }
      environment.add(grass);

      // Neighborhood road ring, pavements and small modern homes for environmental depth.
      const asphalt = new THREE.MeshStandardMaterial({ color: '#52585d', roughness: 0.98 });
      const curb = new THREE.MeshStandardMaterial({ color: '#c4bcae', roughness: 0.94 });
      const lanePaint = new THREE.MeshBasicMaterial({ color: '#ead8ab' });
      const road = new THREE.Mesh(new THREE.RingGeometry(radius * 1.48, radius * 1.75, 72), asphalt);
      road.rotation.x = -Math.PI / 2;
      road.position.y = -maxDim * 0.002;
      environment.add(road);
      const curbRing = new THREE.Mesh(new THREE.RingGeometry(radius * 1.45, radius * 1.49, 72), curb);
      curbRing.rotation.x = -Math.PI / 2;
      curbRing.position.y = -maxDim * 0.001;
      environment.add(curbRing);
      for (let i = 0; i < 32; i++) {
        const angle = (i / 32) * Math.PI * 2;
        const dash = new THREE.Mesh(new THREE.BoxGeometry(maxDim * 0.055, maxDim * 0.003, maxDim * 0.008), lanePaint);
        dash.position.set(Math.cos(angle) * radius * 1.615, maxDim * 0.001, Math.sin(angle) * radius * 1.615);
        dash.rotation.y = -angle;
        environment.add(dash);
      }

      const neighborhoodWalls = [
        new THREE.MeshStandardMaterial({ color: '#ded7ca', roughness: 0.9 }),
        new THREE.MeshStandardMaterial({ color: '#c9d0ce', roughness: 0.9 }),
        new THREE.MeshStandardMaterial({ color: '#d8c7b3', roughness: 0.92 }),
      ];
      const neighborhoodRoofs = [
        new THREE.MeshStandardMaterial({ color: '#54585b', roughness: 0.96 }),
        new THREE.MeshStandardMaterial({ color: '#8b6550', roughness: 0.94 }),
        new THREE.MeshStandardMaterial({ color: '#7a7770', roughness: 0.95 }),
      ];
      const neighborhoodGlass = new THREE.MeshStandardMaterial({
        color: '#8eb5c0',
        emissive: '#e6aa76',
        emissiveIntensity: 0.12,
        roughness: 0.25,
        metalness: 0.08,
      });
      for (let i = 0; i < 8; i++) {
        const angle = (i / 8) * Math.PI * 2 + 0.12;
        const isMidrise = i === 5 || i === 7;
        const width = maxDim * (isMidrise ? 0.25 : 0.22 + (i % 2) * 0.035);
        const depth = maxDim * (0.17 + (i % 3) * 0.025);
        const wallHeight = maxDim * (isMidrise ? 0.4 : 0.2 + (i % 2) * 0.035);
        const home = new THREE.Group();
        const wall = new THREE.Mesh(
          new THREE.BoxGeometry(width, wallHeight, depth),
          neighborhoodWalls[i % neighborhoodWalls.length]
        );
        wall.position.y = wallHeight * 0.5;
        home.add(wall);
        if (!isMidrise) {
          const roof = new THREE.Mesh(
            new THREE.ConeGeometry(Math.max(width, depth) * 0.78, maxDim * 0.13, 4),
            neighborhoodRoofs[i % neighborhoodRoofs.length]
          );
          roof.position.y = wallHeight + maxDim * 0.065;
          roof.rotation.y = Math.PI / 4;
          home.add(roof);
        } else {
          const roof = new THREE.Mesh(
            new THREE.BoxGeometry(width * 1.04, maxDim * 0.025, depth * 1.04),
            neighborhoodRoofs[i % neighborhoodRoofs.length]
          );
          roof.position.y = wallHeight + maxDim * 0.012;
          home.add(roof);
        }
        const door = new THREE.Mesh(
          new THREE.BoxGeometry(width * 0.14, wallHeight * 0.65, maxDim * 0.009),
          neighborhoodRoofs[1]
        );
        door.position.set(width * 0.22, wallHeight * 0.325, depth * 0.505);
        home.add(door);
        for (let windowIndex = 0; windowIndex < 2; windowIndex++) {
          const windowMesh = new THREE.Mesh(
            new THREE.BoxGeometry(width * 0.2, wallHeight * 0.27, maxDim * 0.01),
            neighborhoodGlass
          );
          windowMesh.position.set((windowIndex - 0.5) * width * 0.48, wallHeight * 0.62, depth * 0.51);
          home.add(windowMesh);
        }
        const distance = radius * 2.12 + maxDim * (i % 2) * 0.1;
        home.position.set(Math.cos(angle) * distance, 0, Math.sin(angle) * distance);
        home.rotation.y = -angle;
        environment.add(home);
      }

      // Warm low street lamps add depth without expensive real-time point shadows.
      const lampMetal = new THREE.MeshStandardMaterial({ color: '#374151', metalness: 0.62, roughness: 0.36 });
      const lampGlass = new THREE.MeshBasicMaterial({ color: '#ffe4b5' });
      for (let i = 0; i < 4; i++) {
        const angle = (i / 4) * Math.PI * 2 + Math.PI / 8;
        const lamp = new THREE.Group();
        const pole = new THREE.Mesh(new THREE.CylinderGeometry(maxDim * 0.006, maxDim * 0.012, maxDim * 0.43, 7), lampMetal);
        pole.position.y = maxDim * 0.215;
        const arm = new THREE.Mesh(new THREE.BoxGeometry(maxDim * 0.09, maxDim * 0.012, maxDim * 0.012), lampMetal);
        arm.position.set(maxDim * 0.035, maxDim * 0.42, 0);
        const bulb = new THREE.Mesh(new THREE.SphereGeometry(maxDim * 0.025, 8, 6), lampGlass);
        bulb.position.set(maxDim * 0.075, maxDim * 0.405, 0);
        lamp.add(pole, arm, bulb);
        lamp.position.set(Math.cos(angle) * radius * 1.38, 0, Math.sin(angle) * radius * 1.38);
        environment.add(lamp);
      }

      for (let i = 0; i < 5; i++) {
        clouds.push(addCloud(environment, (i - 2) * maxDim * 1.45, maxDim * (1.65 + (i % 2) * 0.24), -radius * (1.55 + (i % 3) * 0.2), maxDim * 0.13));
      }
      for (let i = 0; i < 3; i++) {
        const bird = addBird(environment, maxDim, i * 2.4);
        bird.position.set((i - 1) * maxDim * 0.58, maxDim * (1.05 + i * 0.13), -radius * 0.6);
        birds.push(bird);
      }

      const leafGeo = new THREE.TetrahedronGeometry(maxDim * 0.012, 0);
      const leafMats = [
        new THREE.MeshStandardMaterial({ color: '#8cae67', roughness: 0.9 }),
        new THREE.MeshStandardMaterial({ color: '#c5a36b', roughness: 0.9 }),
      ];
      for (let i = 0; i < 38; i++) {
        const leaf = new THREE.Mesh(leafGeo, leafMats[i % leafMats.length]);
        leaf.position.set((Math.random() - 0.5) * maxDim * 1.7, maxDim * (0.12 + Math.random() * 0.65), (Math.random() - 0.5) * maxDim * 1.7);
        windLeaves.push(leaf);
        environment.add(leaf);
      }

      if (sceneMode === 'tree' && !companionSrc) {
        // A small architectural landmark makes the tree world feel attached to the same home.
        const home = new THREE.Group();
        const wallMaterial = new THREE.MeshStandardMaterial({ color: '#d8d3c9', roughness: 0.88 });
        const woodMaterial = new THREE.MeshStandardMaterial({ color: '#916746', roughness: 0.72 });
        const glassMaterial = new THREE.MeshPhysicalMaterial({ color: '#8cb7c3', roughness: 0.13, metalness: 0.08, transmission: 0.18, transparent: true, opacity: 0.72 });
        const wall = new THREE.Mesh(new THREE.BoxGeometry(maxDim * 0.35, maxDim * 0.18, maxDim * 0.28), wallMaterial);
        wall.position.y = maxDim * 0.09;
        home.add(wall);
        const roof = new THREE.Mesh(new THREE.BoxGeometry(maxDim * 0.39, maxDim * 0.035, maxDim * 0.32), woodMaterial);
        roof.position.y = maxDim * 0.195;
        home.add(roof);
        const window = new THREE.Mesh(new THREE.BoxGeometry(maxDim * 0.13, maxDim * 0.105, maxDim * 0.012), glassMaterial);
        window.position.set(0, maxDim * 0.105, maxDim * 0.144);
        home.add(window);
        const door = new THREE.Mesh(new THREE.BoxGeometry(maxDim * 0.055, maxDim * 0.13, maxDim * 0.02), woodMaterial);
        door.position.set(maxDim * 0.105, maxDim * 0.065, maxDim * 0.15);
        home.add(door);
        home.position.set(-radius * 1.48, 0, -radius * 0.52);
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
