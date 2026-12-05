import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { LoaderCircle, RotateCcw, AlertTriangle } from 'lucide-react';
import type { SeasonalEventId } from '../../types';

interface GlbModelStageProps {
  src: string;
  label: string;
  className?: string;
  onLoaded?: () => void;
  seasonalEvent?: SeasonalEventId;
}

export const GlbModelStage: React.FC<GlbModelStageProps> = ({ src, label, className = '', seasonalEvent }) => {
  const hostRef = useRef<HTMLDivElement>(null);
  const [status, setStatus] = useState<'loading' | 'ready' | 'error'>('loading');

  useEffect(() => {
    const host = hostRef.current;
    if (!host || !src) return;
    let disposed = false;
    let frame = 0;
    let model: THREE.Object3D | null = null;
    let mixer: THREE.AnimationMixer | null = null;
    const clock = new THREE.Clock();
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x100923);
    scene.fog = new THREE.Fog(0x100923, 18, 42);

    const width = Math.max(1, host.clientWidth);
    const height = Math.max(1, host.clientHeight);
    const camera = new THREE.PerspectiveCamera(38, width / height, 0.01, 500);
    camera.position.set(4.8, 3.2, 6.8);

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false, powerPreference: 'high-performance' });
    } catch {
      setStatus('error');
      return;
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.65));
    renderer.setSize(width, height);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.05;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    host.appendChild(renderer.domElement);

    scene.add(new THREE.HemisphereLight(0xe8ddff, 0x49365c, 1.8));
    const key = new THREE.DirectionalLight(0xfff0dc, 2.6);
    key.position.set(5, 9, 6);
    key.castShadow = true;
    key.shadow.mapSize.set(1024, 1024);
    scene.add(key);
    const rim = new THREE.DirectionalLight(0x9b8cff, 1.5);
    rim.position.set(-6, 4, -5);
    scene.add(rim);

    const ground = new THREE.Mesh(
      new THREE.CircleGeometry(18, 80),
      new THREE.MeshStandardMaterial({ color: 0x211438, roughness: 0.92, metalness: 0.02 })
    );
    ground.rotation.x = -Math.PI / 2;
    ground.position.y = -0.025;
    ground.receiveShadow = true;
    scene.add(ground);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.065;
    controls.enablePan = true;
    controls.screenSpacePanning = true;
    controls.minDistance = 0.35;
    controls.maxDistance = 80;
    controls.maxPolarAngle = Math.PI * 0.495;
    controls.target.set(0, 1, 0);

    const resize = () => {
      if (!host || disposed) return;
      const w = Math.max(1, host.clientWidth);
      const h = Math.max(1, host.clientHeight);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(host);
    const loader = new GLTFLoader();
    loader.load(
      src,
      (gltf) => {
        if (disposed) {
          gltf.scene.traverse((o) => {
            const mesh = o as THREE.Mesh;
            if (mesh.isMesh) {
              mesh.geometry?.dispose();
              const materials = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
              materials.forEach((m) => m.dispose());
            }
          });
          return;
        }
        model = gltf.scene;
        model.traverse((o) => {
          const mesh = o as THREE.Mesh;
          if (mesh.isMesh) {
            mesh.castShadow = true;
            mesh.receiveShadow = true;
            if (mesh.material) {
              const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
              mats.forEach((mat) => {
                const standard = mat as THREE.MeshStandardMaterial;
                if ('roughness' in standard && standard.roughness > 0.98) standard.roughness = 0.82;
              });
            }
          }
        });
        const initialBox = new THREE.Box3().setFromObject(model);
        const size = initialBox.getSize(new THREE.Vector3());
        const center = initialBox.getCenter(new THREE.Vector3());
        model.position.x -= center.x;
        model.position.z -= center.z;
        model.position.y -= initialBox.min.y;
        scene.add(model);

        const maxDim = Math.max(size.x, size.y, size.z, 0.01);
        const fitDistance = maxDim / (2 * Math.tan(THREE.MathUtils.degToRad(camera.fov * 0.5)));
        const distance = fitDistance * 1.35;
        camera.position.set(distance * 0.72, Math.max(size.y * 0.62, distance * 0.38), distance);
        camera.near = Math.max(0.01, maxDim / 1000);
        camera.far = Math.max(500, distance * 20);
        camera.updateProjectionMatrix();
        controls.target.set(0, Math.max(size.y * 0.42, 0.05), 0);
        controls.minDistance = Math.max(maxDim * 0.12, 0.15);
        controls.maxDistance = Math.max(maxDim * 8, 10);
        controls.update();
        if (gltf.animations.length) {
          mixer = new THREE.AnimationMixer(model);
          gltf.animations.forEach((clip) => mixer?.clipAction(clip).play());
        }
        setStatus('ready');
      },
      undefined,
      () => { if (!disposed) setStatus('error'); }
    );

    const animate = () => {
      if (disposed) return;
      frame = requestAnimationFrame(animate);
      const delta = Math.min(clock.getDelta(), 0.05);
      mixer?.update(delta);
      controls.update();
      renderer.render(scene, camera);
    };
    animate();

    return () => {
      disposed = true;
      cancelAnimationFrame(frame);
      resizeObserver.disconnect();
      controls.dispose();
      mixer?.stopAllAction();
      if (model) {
        scene.remove(model);
        model.traverse((o) => {
          const mesh = o as THREE.Mesh;
          if (mesh.isMesh) {
            mesh.geometry?.dispose();
            const materials = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
            materials.forEach((m) => m.dispose());
          }
        });
      }
      scene.traverse((o) => {
        const mesh = o as THREE.Mesh;
        if (mesh.isMesh && mesh !== model) {
          mesh.geometry?.dispose();
          const materials = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
          materials.forEach((m) => m.dispose());
        }
      });
      renderer.dispose();
      if (renderer.domElement.parentNode === host) host.removeChild(renderer.domElement);
    };
  }, [src]);

  return (
    <div className={`relative w-full h-[min(72vh,680px)] min-h-[340px] overflow-hidden rounded-3xl bg-[#100923] ${className}`}>
      <div ref={hostRef} className="absolute inset-0" aria-label={`Visualização 3D de ${label}`} />
      {seasonalEvent === 'natal' && (
        <div className="nm-glb-snowfall" aria-hidden="true">
          <span className="nm-glb-snowfall__layer nm-glb-snowfall__layer--back" />
          <span className="nm-glb-snowfall__layer nm-glb-snowfall__layer--front" />
        </div>
      )}
      {status === 'loading' && (
        <div className="absolute inset-0 z-10 flex items-center justify-center bg-[#100923]/75 text-violet-100">
          <div className="flex items-center gap-2 rounded-full border border-violet-300/20 bg-black/35 px-4 py-2 text-sm">
            <LoaderCircle className="h-4 w-4 animate-spin" /> Carregando {label}…
          </div>
        </div>
      )}
      {status === 'error' && (
        <div className="absolute inset-0 z-10 flex flex-col items-center justify-center gap-2 bg-[#100923] text-center text-rose-100">
          <AlertTriangle className="h-7 w-7 text-rose-300" />
          <p className="text-sm font-semibold">Não foi possível carregar este modelo.</p>
          <p className="max-w-xs text-xs text-white/60">Confira se o endereço é público e aponta diretamente para um arquivo GLB válido.</p>
        </div>
      )}
      {status === 'ready' && (
        <div className="pointer-events-none absolute bottom-3 left-3 flex items-center gap-2 rounded-full border border-white/10 bg-black/45 px-3 py-1.5 text-[10px] text-violet-100/80 backdrop-blur-md">
          <RotateCcw className="h-3 w-3" /> Arraste para girar · Pinça para aproximar
        </div>
      )}
    </div>
  );
};
