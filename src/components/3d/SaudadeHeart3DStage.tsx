import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';

interface SaudadeHeart3DStageProps {
  leader: 'Gabriel' | 'Samella' | 'empate';
  tapSeq: number;
  onTap: () => void;
  reducedMotion?: boolean;
}

interface BurstParticle {
  active: boolean;
  age: number;
  maxAge: number;
  px: number;
  py: number;
  pz: number;
  vx: number;
  vy: number;
  vz: number;
  rotSpeed: number;
  baseScale: number;
}

const BURST_COUNT = 22;

// Pre-allocated math helpers (zero GC inside animation loop)
const _dummy = new THREE.Object3D();
const _targetColor = new THREE.Color();
const _gabrielColor = new THREE.Color('#9333ea');
const _samellaColor = new THREE.Color('#e11d74');
const _tieColor = new THREE.Color('#c026d3');
const _gabrielEmissive = new THREE.Color('#581c87');
const _samellaEmissive = new THREE.Color('#881337');
const _tieEmissive = new THREE.Color('#701a75');

function createHeartGeometry(scale = 1, depth = 0.34, bevel = 0.14): THREE.ExtrudeGeometry {
  const shape = new THREE.Shape();
  // Smooth parametric-inspired bezier heart centered cleanly around (0, 0)
  shape.moveTo(0, -0.82 * scale);
  shape.bezierCurveTo(
    -0.25 * scale,
    -0.62 * scale,
    -1.08 * scale,
    -0.06 * scale,
    -1.06 * scale,
    0.48 * scale
  );
  shape.bezierCurveTo(
    -1.05 * scale,
    0.96 * scale,
    -0.46 * scale,
    1.18 * scale,
    0,
    0.66 * scale
  );
  shape.bezierCurveTo(
    0.46 * scale,
    1.18 * scale,
    1.05 * scale,
    0.96 * scale,
    1.06 * scale,
    0.48 * scale
  );
  shape.bezierCurveTo(
    1.08 * scale,
    -0.06 * scale,
    0.25 * scale,
    -0.62 * scale,
    0,
    -0.82 * scale
  );

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: depth * scale,
    bevelEnabled: true,
    bevelThickness: bevel * scale,
    bevelSize: bevel * 0.92 * scale,
    bevelSegments: 5,
    curveSegments: 24,
  });
  geo.center();
  geo.computeVertexNormals();
  return geo;
}

function detectSoftwareGl(): boolean {
  try {
    const probe = document.createElement('canvas');
    const gl = probe.getContext('webgl2') || probe.getContext('webgl');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param) || '');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
}

export const SaudadeHeart3DStage: React.FC<SaudadeHeart3DStageProps> = ({
  leader,
  tapSeq,
  onTap,
  reducedMotion = false,
}) => {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const leaderRef = useRef(leader);
  leaderRef.current = leader;
  const reducedMotionRef = useRef(reducedMotion);
  reducedMotionRef.current = reducedMotion;

  const impulseRef = useRef<(() => void) | null>(null);
  const lastTapSeqRef = useRef(tapSeq);
  const [webglFailed, setWebglFailed] = useState(false);

  // Trigger spring beat + instanced crystal burst whenever tapSeq increments
  useEffect(() => {
    if (tapSeq === lastTapSeqRef.current) return;
    lastTapSeqRef.current = tapSeq;
    impulseRef.current?.();
  }, [tapSeq]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const isSoftwareGl = detectSoftwareGl();
    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        alpha: true,
        powerPreference: 'high-performance',
      });
    } catch {
      setWebglFailed(true);
      return;
    }

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2));
    renderer.setClearColor(0x000000, 0);

    const initW = Math.max(88, container.clientWidth || 120);
    const initH = Math.max(88, container.clientHeight || 120);
    renderer.setSize(initW, initH, false);
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    renderer.domElement.style.display = 'block';
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();

    // Procedural studio environment map (zero 404, glossy metallic & clearcoat reflections)
    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const roomEnv = new RoomEnvironment();
    const envTarget = pmremGenerator.fromScene(roomEnv, 0.04);
    scene.environment = envTarget.texture;
    roomEnv.dispose();
    pmremGenerator.dispose();

    const camera = new THREE.PerspectiveCamera(36, initW / initH, 0.1, 30);
    camera.position.set(0, 0.08, 4.7);

    // Balanced warm/cool studio 3-point lighting rig
    const hemi = new THREE.HemisphereLight(0xf3e8ff, 0x1e0938, 0.9);
    scene.add(hemi);

    const keyLight = new THREE.DirectionalLight(0xffe7c2, 2.2);
    keyLight.position.set(2.8, 3.6, 4.2);
    scene.add(keyLight);

    const rimLight = new THREE.PointLight(0xf472b6, 2.6, 12);
    rimLight.position.set(-2.6, 1.4, -1.8);
    scene.add(rimLight);

    const fillLight = new THREE.PointLight(0x7c3aed, 1.8, 12);
    fillLight.position.set(2.4, -1.6, 1.2);
    scene.add(fillLight);

    // Composite 5-part procedural 3D romantic centerpiece group
    const heroGroup = new THREE.Group();
    scene.add(heroGroup);

    // 1. Primary sculpted beveled crystal/lacquer heart
    const heartGeo = createHeartGeometry(0.92, 0.34, 0.15);
    const heartMat = new THREE.MeshPhysicalMaterial({
      color: _tieColor.clone(),
      emissive: _tieEmissive.clone(),
      emissiveIntensity: 0.42,
      roughness: 0.16,
      metalness: 0.22,
      clearcoat: 1.0,
      clearcoatRoughness: 0.08,
      reflectivity: 0.95,
    });
    const heartMesh = new THREE.Mesh(heartGeo, heartMat);
    heroGroup.add(heartMesh);

    // 2. Delicate gold halo crest tucked at the heart center back
    const crestGeo = new THREE.TorusGeometry(0.54, 0.018, 10, 48);
    const goldMat = new THREE.MeshStandardMaterial({
      color: 0xe8c589,
      metalness: 0.95,
      roughness: 0.18,
      emissive: 0x5c3d0e,
      emissiveIntensity: 0.22,
    });
    const ringInner = new THREE.Mesh(crestGeo, goldMat);
    ringInner.rotation.set(0.95, 0.22, 0);
    ringInner.scale.set(1.9, 1.9, 1.9);
    heroGroup.add(ringInner);

    // 3. Second tilted rose-gold orbital ring (intersects gracefully around heart)
    const outerRingGeo = new THREE.TorusGeometry(1.18, 0.016, 10, 56);
    const roseGoldMat = new THREE.MeshStandardMaterial({
      color: 0xf9a8d4,
      metalness: 0.88,
      roughness: 0.24,
      emissive: 0x831843,
      emissiveIntensity: 0.28,
    });
    const ringOuter = new THREE.Mesh(outerRingGeo, roseGoldMat);
    ringOuter.rotation.set(-0.82, 0.45, 0.3);
    heroGroup.add(ringOuter);

    // 4 & 5. Paired orbiting gemstone beads (Gabriel = amethyst/gold, Samella = rose/pink)
    const beadGeo = new THREE.OctahedronGeometry(0.085, 1);
    const gabrielBeadMat = new THREE.MeshStandardMaterial({
      color: 0xc4b5fd,
      emissive: 0x6d28d9,
      emissiveIntensity: 0.75,
      roughness: 0.15,
      metalness: 0.4,
    });
    const samellaBeadMat = new THREE.MeshStandardMaterial({
      color: 0xfbcfe8,
      emissive: 0xdb2777,
      emissiveIntensity: 0.75,
      roughness: 0.15,
      metalness: 0.4,
    });
    const gabrielBead = new THREE.Mesh(beadGeo, gabrielBeadMat);
    gabrielBead.position.set(0.54, 0, 0);
    gabrielBead.scale.setScalar(1 / 1.9);
    ringInner.add(gabrielBead);

    const samellaBead = new THREE.Mesh(beadGeo, samellaBeadMat);
    samellaBead.position.set(-1.18, 0, 0);
    ringOuter.add(samellaBead);

    // Instanced mini-hearts/diamonds burst pool (1 draw call for ALL tap bursts!)
    const miniHeartGeo = createHeartGeometry(0.11, 0.06, 0.025);
    const burstMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      roughness: 0.2,
      metalness: 0.35,
      emissive: 0xf472b6,
      emissiveIntensity: 0.55,
    });
    const burstMesh = new THREE.InstancedMesh(miniHeartGeo, burstMat, BURST_COUNT);
    burstMesh.frustumCulled = false;
    const burstColors = ['#f472b6', '#e11d74', '#fde68a', '#c084fc', '#fbcfe8'];
    for (let i = 0; i < BURST_COUNT; i++) {
      _dummy.position.set(0, 0, -5);
      _dummy.scale.setScalar(0.0001);
      _dummy.updateMatrix();
      burstMesh.setMatrixAt(i, _dummy.matrix);
      _targetColor.set(burstColors[i % burstColors.length]);
      burstMesh.setColorAt(i, _targetColor);
    }
    burstMesh.instanceMatrix.needsUpdate = true;
    if (burstMesh.instanceColor) burstMesh.instanceColor.needsUpdate = true;
    scene.add(burstMesh);

    const particles: BurstParticle[] = Array.from({ length: BURST_COUNT }, () => ({
      active: false,
      age: 0,
      maxAge: 0.85,
      px: 0,
      py: 0,
      pz: 0,
      vx: 0,
      vy: 0,
      vz: 0,
      rotSpeed: 0,
      baseScale: 1,
    }));
    let nextParticleIdx = 0;

    // Second-order spring state for heart beat & spin boost
    let scaleVal = 1;
    let scaleVel = 0;
    let spinBoost = 0;
    let emissiveBoost = 0;

    const spawnBurst = (count: number) => {
      for (let i = 0; i < count; i++) {
        const p = particles[nextParticleIdx];
        nextParticleIdx = (nextParticleIdx + 1) % BURST_COUNT;
        const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.45;
        const speed = 1.15 + Math.random() * 0.95;
        p.active = true;
        p.age = 0;
        p.maxAge = 0.65 + Math.random() * 0.35;
        p.px = Math.cos(angle) * 0.28;
        p.py = Math.sin(angle) * 0.24;
        p.pz = (Math.random() - 0.5) * 0.35;
        p.vx = Math.cos(angle) * speed;
        p.vy = Math.sin(angle) * speed + 0.55;
        p.vz = (Math.random() - 0.5) * 0.9;
        p.rotSpeed = (Math.random() - 0.5) * 4.5;
        p.baseScale = 0.72 + Math.random() * 0.55;
      }
    };

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    let rafId = 0;
    let isDisposed = false;
    let isVisible = true;
    let elapsed = 0;
    let lastTime = performance.now();

    const updateFrame = (dt: number) => {
      elapsed += dt;
      const calm = reducedMotionRef.current;

      // Smooth leader color morphing
      const desiredColor =
        leaderRef.current === 'Gabriel'
          ? _gabrielColor
          : leaderRef.current === 'Samella'
          ? _samellaColor
          : _tieColor;
      const desiredEmissive =
        leaderRef.current === 'Gabriel'
          ? _gabrielEmissive
          : leaderRef.current === 'Samella'
          ? _samellaEmissive
          : _tieEmissive;

      heartMat.color.lerp(desiredColor, Math.min(1, dt * 4.2));
      heartMat.emissive.lerp(desiredEmissive, Math.min(1, dt * 4.2));

      // Spring physics for tactile heartbeat pulse
      const stiffness = 190;
      const damping = 14;
      const accel = (1 - scaleVal) * stiffness - scaleVel * damping;
      scaleVel += accel * dt;
      scaleVal = THREE.MathUtils.clamp(scaleVal + scaleVel * dt, 0.84, 1.32);
      spinBoost = THREE.MathUtils.damp(spinBoost, 0, 4.5, dt);
      emissiveBoost = THREE.MathUtils.damp(emissiveBoost, 0, 5.2, dt);

      const idleBreath = calm ? 0 : Math.sin(elapsed * 2.1) * 0.025;
      heroGroup.scale.setScalar(scaleVal + idleBreath);
      heroGroup.position.y = calm ? 0 : Math.sin(elapsed * 1.45) * 0.055;
      if (!calm) {
        heartMesh.rotation.y += dt * (0.48 + spinBoost);
        heartMesh.rotation.x = Math.sin(elapsed * 1.1) * 0.1;
        ringInner.rotation.z += dt * (0.52 + spinBoost * 0.45);
        ringOuter.rotation.z -= dt * (0.42 + spinBoost * 0.4);
      }
      heartMat.emissiveIntensity = 0.42 + emissiveBoost;

      // Update instanced burst particles (1 GPU buffer upload, 0 GC)
      let anyBurstChanged = false;
      for (let i = 0; i < BURST_COUNT; i++) {
        const p = particles[i];
        if (!p.active) continue;
        anyBurstChanged = true;
        p.age += dt;
        if (p.age >= p.maxAge) {
          p.active = false;
          _dummy.position.set(0, 0, -5);
          _dummy.scale.setScalar(0.0001);
          _dummy.updateMatrix();
          burstMesh.setMatrixAt(i, _dummy.matrix);
          continue;
        }
        const t = p.age / p.maxAge;
        p.px += p.vx * dt;
        p.py += p.vy * dt;
        p.pz += p.vz * dt;
        p.vy -= 1.2 * dt; // gentle gravity arc
        const s = p.baseScale * (t < 0.18 ? t / 0.18 : 1 - (t - 0.18) / 0.82);
        _dummy.position.set(p.px, p.py, p.pz);
        _dummy.rotation.set(p.age * p.rotSpeed, p.age * p.rotSpeed * 0.7, 0);
        _dummy.scale.setScalar(Math.max(0.0001, s));
        _dummy.updateMatrix();
        burstMesh.setMatrixAt(i, _dummy.matrix);
      }
      if (anyBurstChanged) {
        burstMesh.instanceMatrix.needsUpdate = true;
      }

      renderer.render(scene, camera);
    };

    const afterDraw = (cb: () => void) => {
      if (isDisposed) return;
      const gl = renderer.getContext() as WebGL2RenderingContext;
      const sync = gl.fenceSync ? gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0) : null;
      if (!sync) {
        rafId = window.setTimeout(cb, 80);
        return;
      }
      gl.flush();
      const poll = () => {
        if (isDisposed) {
          gl.deleteSync(sync);
          return;
        }
        const state = gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (state === gl.UNSIGNALED) {
          rafId = window.setTimeout(poll, 6);
        } else {
          gl.deleteSync(sync);
          rafId = window.setTimeout(cb, 80);
        }
      };
      rafId = window.setTimeout(poll, 6);
    };

    const tick = () => {
      if (isDisposed || !isVisible || document.hidden) {
        rafId = 0;
        return;
      }
      const now = performance.now();
      const dt = Math.min(0.05, Math.max(0.008, (now - lastTime) / 1000));
      lastTime = now;
      updateFrame(dt);
      if (isSoftwareGl) afterDraw(tick);
      else rafId = window.requestAnimationFrame(tick);
    };

    const startLoop = () => {
      if (rafId || isDisposed || !isVisible || document.hidden) return;
      lastTime = performance.now();
      if (isSoftwareGl) tick();
      else rafId = window.requestAnimationFrame(tick);
    };

    impulseRef.current = () => {
      scaleVel = Math.min(8.5, scaleVel + 4.4);
      spinBoost = Math.min(4.8, spinBoost + 2.1);
      emissiveBoost = Math.min(0.75, emissiveBoost + 0.45);
      if (!reducedMotionRef.current) {
        spawnBurst(5);
      }
      startLoop();
    };

    const handleContextLost = (e: Event) => {
      e.preventDefault();
      setWebglFailed(true);
    };
    renderer.domElement.addEventListener('webglcontextlost', handleContextLost);

    const onResize = () => {
      const w = Math.max(88, container.clientWidth || 120);
      const h = Math.max(88, container.clientHeight || 120);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h, false);
      updateFrame(0.016);
    };
    const resizeObs = new ResizeObserver(onResize);
    resizeObs.observe(container);

    const interObs = new IntersectionObserver(
      (entries) => {
        isVisible = Boolean(entries[0]?.isIntersecting);
        if (isVisible) startLoop();
      },
      { threshold: 0.05 }
    );
    interObs.observe(container);

    const onVisChange = () => {
      if (!document.hidden && isVisible) startLoop();
    };
    document.addEventListener('visibilitychange', onVisChange);

    // Initial crisp render
    updateFrame(0.016);
    startLoop();

    return () => {
      isDisposed = true;
      impulseRef.current = null;
      window.cancelAnimationFrame(rafId);
      window.clearTimeout(rafId);
      resizeObs.disconnect();
      interObs.disconnect();
      document.removeEventListener('visibilitychange', onVisChange);
      renderer.domElement.removeEventListener('webglcontextlost', handleContextLost);
      heartGeo.dispose();
      heartMat.dispose();
      crestGeo.dispose();
      outerRingGeo.dispose();
      goldMat.dispose();
      roseGoldMat.dispose();
      beadGeo.dispose();
      gabrielBeadMat.dispose();
      samellaBeadMat.dispose();
      miniHeartGeo.dispose();
      burstMat.dispose();
      envTarget.dispose();
      renderer.dispose();
    };
  }, []);

  const glowStyle =
    leader === 'Gabriel'
      ? 'radial-gradient(circle, rgba(147,51,234,0.34) 0%, rgba(147,51,234,0) 70%)'
      : leader === 'Samella'
      ? 'radial-gradient(circle, rgba(225,29,116,0.38) 0%, rgba(225,29,116,0) 70%)'
      : 'radial-gradient(circle, rgba(192,38,211,0.32) 0%, rgba(192,38,211,0) 70%)';

  return (
    <button
      type="button"
      onClick={onTap}
      aria-label="Tocar coração de Saudade"
      data-no-button-glow
      data-no-sculpt
      className="relative w-28 h-28 sm:w-32 sm:h-32 mx-auto shrink-0 cursor-pointer select-none touch-manipulation focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pink-400/70 rounded-full active:scale-[0.96] transition-transform"
    >
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 rounded-full transition-opacity duration-300"
        style={{ background: glowStyle }}
      />
      {webglFailed ? (
        <span className="w-full h-full flex items-center justify-center">
          <svg width="68" height="68" viewBox="0 0 24 24" aria-hidden="true">
            <defs>
              <linearGradient id="saudadeHeartFallback" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor={leader === 'Gabriel' ? '#c084fc' : '#f472b6'} />
                <stop offset="100%" stopColor={leader === 'Gabriel' ? '#7c3aed' : '#e11d74'} />
              </linearGradient>
            </defs>
            <path
              d="M12 20.6C12 20.6 3.5 14.9 3.5 8.8C3.5 5.8 5.9 3.6 8.7 3.6C10.3 3.6 11.4 4.4 12 5.4C12.6 4.4 13.7 3.6 15.3 3.6C18.1 3.6 20.5 5.8 20.5 8.8C20.5 14.9 12 20.6 12 20.6Z"
              fill="url(#saudadeHeartFallback)"
            />
            <ellipse
              cx="8.6"
              cy="8.3"
              rx="1.9"
              ry="1.1"
              transform="rotate(-30 8.6 8.3)"
              fill="#fff1f2"
              fillOpacity="0.6"
            />
          </svg>
        </span>
      ) : (
        <div ref={mountRef} className="relative w-full h-full pointer-events-none" />
      )}
    </button>
  );
};
