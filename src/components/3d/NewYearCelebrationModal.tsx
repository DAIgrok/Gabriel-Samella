import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { Sparkles, X, Wine } from 'lucide-react';
import { DiamondGemIcon } from '../icons/CustomIcons';

interface NewYearCelebrationModalProps {
  title: string;
  subtitle: string;
  alreadyClaimed: boolean;
  isSpectator: boolean;
  reducedMotion: boolean;
  onClaimToast: () => void;
  onClose: () => void;
}

const SPARKS_COUNT = 220;

export const NewYearCelebrationModal: React.FC<NewYearCelebrationModalProps> = ({
  title,
  subtitle,
  alreadyClaimed,
  isSpectator,
  reducedMotion,
  onClaimToast,
  onClose,
}) => {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const burstFnRef = useRef<(() => void) | null>(null);
  const [burstCount, setBurstCount] = useState(1);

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
      antialias: !isSoftwareGl,
      powerPreference: 'high-performance',
    });
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2));

    const w = Math.max(container.clientWidth || window.innerWidth, 320);
    const h = Math.max(container.clientHeight || window.innerHeight, 320);
    renderer.setSize(w, h);
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x050816);
    scene.fog = new THREE.FogExp2(0x070210, 0.065);

    const pmrem = new THREE.PMREMGenerator(renderer);
    const envTarget = pmrem.fromScene(new RoomEnvironment(), 0.04);
    scene.environment = envTarget.texture;
    pmrem.dispose();

    const camera = new THREE.PerspectiveCamera(50, w / h, 0.1, 60);
    camera.position.set(0, 0.8, 7.5);
    camera.lookAt(0, 0.6, 0);

    const hemi = new THREE.HemisphereLight(0xc4b5fd, 0x0b0518, 0.8);
    const key = new THREE.DirectionalLight(0xffe6b3, 1.9);
    key.position.set(4, 6, 5);
    const rim = new THREE.PointLight(0xe11d74, 2.8, 16, 2);
    rim.position.set(-3, 2, -2);
    scene.add(hemi, key, rim);

    // Central Golden Jubilee Rings & Crystal Emblem
    const goldMat = new THREE.MeshPhysicalMaterial({
      color: 0xe8c589,
      roughness: 0.16,
      metalness: 0.94,
      anisotropy: 0.75,
      clearcoat: 0.6,
    });
    const gemMat = new THREE.MeshPhysicalMaterial({
      color: 0xe11d74,
      roughness: 0.14,
      metalness: 0.12,
      clearcoat: 1.0,
      emissive: 0x9d174d,
      emissiveIntensity: 0.45,
    });

    const monument = new THREE.Group();
    monument.position.set(0, 0.8, 0);
    const outerRing = new THREE.Mesh(new THREE.TorusGeometry(1.7, 0.055, 16, 64), goldMat);
    const innerRing = new THREE.Mesh(new THREE.TorusGeometry(1.3, 0.042, 14, 54), goldMat);
    innerRing.rotation.x = Math.PI / 3;
    const gemCore = new THREE.Mesh(new THREE.OctahedronGeometry(0.48, 2), gemMat);
    monument.add(outerRing, innerRing, gemCore);
    scene.add(monument);

    // WebGL Fireworks Spark Field
    const positions = new Float32Array(SPARKS_COUNT * 3);
    const colors = new Float32Array(SPARKS_COUNT * 3);
    const velocities = new Float32Array(SPARKS_COUNT * 3);
    const life = new Float32Array(SPARKS_COUNT);
    const palette = [
      new THREE.Color(0xe8c589),
      new THREE.Color(0xfbbf24),
      new THREE.Color(0xf472b6),
      new THREE.Color(0xa855f7),
      new THREE.Color(0xfef08a),
    ];

    const triggerBurst = (cx = (Math.random() - 0.5) * 3.8, cy = 1.2 + (Math.random() - 0.4) * 2.0) => {
      for (let i = 0; i < SPARKS_COUNT; i++) {
        const theta = Math.random() * Math.PI * 2;
        const phi = Math.acos(2 * Math.random() - 1);
        const speed = 1.4 + Math.random() * 2.4;
        positions[i * 3] = cx;
        positions[i * 3 + 1] = cy;
        positions[i * 3 + 2] = (Math.random() - 0.5) * 1.4;
        velocities[i * 3] = Math.sin(phi) * Math.cos(theta) * speed;
        velocities[i * 3 + 1] = Math.sin(phi) * Math.sin(theta) * speed + 0.65;
        velocities[i * 3 + 2] = Math.cos(phi) * speed * 0.5;
        life[i] = 0.7 + Math.random() * 0.7;

        const c = palette[Math.floor(Math.random() * palette.length)];
        colors[i * 3] = c.r;
        colors[i * 3 + 1] = c.g;
        colors[i * 3 + 2] = c.b;
      }
    };

    triggerBurst(0, 1.4);
    burstFnRef.current = () => triggerBurst();

    const sparksGeo = new THREE.BufferGeometry();
    sparksGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    sparksGeo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    const sparksMat = new THREE.PointsMaterial({
      size: 0.14,
      vertexColors: true,
      transparent: true,
      opacity: 0.92,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const sparksPoints = new THREE.Points(sparksGeo, sparksMat);
    scene.add(sparksPoints);

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    const ro = new ResizeObserver((entries) => {
      const entry = entries[0];
      if (!entry) return;
      const nw = Math.max(entry.contentRect.width, 280);
      const nh = Math.max(entry.contentRect.height, 280);
      camera.aspect = nw / nh;
      camera.updateProjectionMatrix();
      renderer.setSize(nw, nh);
    });
    ro.observe(container);

    const clock = new THREE.Clock();
    let frameId = 0;
    let destroyed = false;
    let burstTimer = 0;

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
      const factor = reducedMotion ? 0.25 : 1;

      monument.rotation.y += delta * 0.45 * factor;
      outerRing.rotation.z += delta * 0.35 * factor;
      innerRing.rotation.x -= delta * 0.55 * factor;
      gemCore.rotation.y -= delta * 0.75 * factor;

      burstTimer += delta * factor;
      if (burstTimer > 2.6) {
        burstTimer = 0;
        triggerBurst();
      }

      const posAttr = sparksGeo.getAttribute('position') as THREE.BufferAttribute;
      for (let i = 0; i < SPARKS_COUNT; i++) {
        velocities[i * 3 + 1] -= 1.45 * delta * factor;
        velocities[i * 3] *= 0.99;
        velocities[i * 3 + 2] *= 0.99;
        positions[i * 3] += velocities[i * 3] * delta * factor;
        positions[i * 3 + 1] += velocities[i * 3 + 1] * delta * factor;
        positions[i * 3 + 2] += velocities[i * 3 + 2] * delta * factor;
        life[i] -= delta * 0.45 * factor;
        if (life[i] <= 0) {
          positions[i * 3 + 1] = -20;
        }
      }
      posAttr.needsUpdate = true;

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
      sparksGeo.dispose();
      sparksMat.dispose();
      goldMat.dispose();
      gemMat.dispose();
      outerRing.geometry.dispose();
      innerRing.geometry.dispose();
      gemCore.geometry.dispose();
      envTarget.dispose();
      renderer.dispose();
    };
  }, [reducedMotion]);

  return (
    <div className="fixed inset-0 z-[120] bg-[#050816] flex flex-col">
      {/* Top minimal title bar (solid rgba, zero backdrop-blur over WebGL) */}
      <div className="relative z-10 flex items-center justify-between px-4 sm:px-6 pt-4 pb-2 pointer-events-none">
        <div className="pointer-events-auto rounded-2xl bg-[#120624]/95 border border-amber-300/35 px-4 py-2 shadow-lg">
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-amber-300" />
            <h2 className="font-display text-sm sm:text-base font-bold text-white">{title}</h2>
          </div>
          <p className="text-[11px] text-amber-100/80">{subtitle}</p>
        </div>

        <button
          type="button"
          onClick={onClose}
          aria-label="Fechar celebração 3D"
          className="pointer-events-auto min-w-[44px] min-h-[44px] rounded-2xl bg-[#120624]/95 border border-purple-400/35 text-purple-100 hover:text-white flex items-center justify-center cursor-pointer shadow-lg"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Isolated 3D WebGL mount */}
      <div ref={mountRef} className="absolute inset-0" />

      {/* Bottom compact dock */}
      <div className="relative z-10 mt-auto pb-6 px-4 flex justify-center pointer-events-none">
        <div className="pointer-events-auto flex flex-wrap items-center justify-center gap-2.5 rounded-3xl bg-[#120624]/95 border border-amber-300/35 p-2.5 shadow-2xl">
          <button
            type="button"
            onClick={() => {
              burstFnRef.current?.();
              setBurstCount((c) => c + 1);
            }}
            className="min-h-[44px] px-4 rounded-2xl bg-gradient-to-r from-amber-500 to-pink-600 text-white text-xs font-bold flex items-center gap-2 cursor-pointer hover:brightness-110"
          >
            <Sparkles className="w-4 h-4" />
            <span>Soltar Fogos ({burstCount})</span>
          </button>

          {!isSpectator && (
            <button
              type="button"
              disabled={alreadyClaimed}
              onClick={onClaimToast}
              className="min-h-[44px] px-4 rounded-2xl border border-amber-300/40 bg-purple-950/90 text-amber-200 text-xs font-bold flex items-center gap-1.5 cursor-pointer disabled:opacity-60"
            >
              <Wine className="w-4 h-4 text-amber-300" />
              <span>{alreadyClaimed ? 'Brinde Garantido' : 'Fazer Brinde (+4'}</span>
              {!alreadyClaimed && <DiamondGemIcon className="w-3.5 h-3.5" />}
              {!alreadyClaimed && <span>)</span>}
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
