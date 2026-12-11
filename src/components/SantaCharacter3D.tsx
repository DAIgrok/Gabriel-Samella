import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';

interface SantaCharacter3DProps {
  src?: string;
  walking?: boolean;
  reducedMotion?: boolean;
}

function buildFallbackSanta() {
  const root = new THREE.Group();
  const coat = new THREE.MeshStandardMaterial({ color: '#a91f39', roughness: 0.72 });
  const coatLight = new THREE.MeshStandardMaterial({ color: '#d83b50', roughness: 0.68 });
  const fur = new THREE.MeshStandardMaterial({ color: '#f8f5ef', roughness: 0.94 });
  const face = new THREE.MeshStandardMaterial({ color: '#f1c7a8', roughness: 0.88 });
  const beard = new THREE.MeshStandardMaterial({ color: '#f4f3ee', roughness: 0.95 });
  const belt = new THREE.MeshStandardMaterial({ color: '#4d3025', roughness: 0.52 });
  const gold = new THREE.MeshStandardMaterial({ color: '#d7ad5a', metalness: 0.74, roughness: 0.24 });
  const boots = new THREE.MeshStandardMaterial({ color: '#211f27', roughness: 0.54 });
  const eye = new THREE.MeshStandardMaterial({ color: '#182336', roughness: 0.25 });

  const body = new THREE.Mesh(new THREE.SphereGeometry(0.47, 24, 18), coat);
  body.scale.set(1, 1.2, 0.72);
  body.position.y = 1.03;
  root.add(body);

  const hem = new THREE.Mesh(new THREE.TorusGeometry(0.41, 0.06, 10, 28), fur);
  hem.rotation.x = Math.PI / 2;
  hem.position.y = 0.55;
  root.add(hem);

  const collar = new THREE.Mesh(new THREE.TorusGeometry(0.38, 0.072, 10, 28), fur);
  collar.rotation.x = Math.PI / 2;
  collar.position.y = 1.42;
  root.add(collar);

  const beltWrap = new THREE.Mesh(new THREE.TorusGeometry(0.445, 0.044, 8, 28), belt);
  beltWrap.rotation.x = Math.PI / 2;
  beltWrap.position.y = 0.91;
  root.add(beltWrap);

  const buckle = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.13, 0.055), gold);
  buckle.position.set(0, 0.91, 0.33);
  root.add(buckle);
  const buckleInset = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.065, 0.018), belt);
  buckleInset.position.set(0, 0.91, 0.365);
  root.add(buckleInset);

  const head = new THREE.Group();
  head.position.y = 1.72;
  root.add(head);
  const faceMesh = new THREE.Mesh(new THREE.SphereGeometry(0.33, 24, 18), face);
  faceMesh.scale.set(1, 1.08, 0.88);
  head.add(faceMesh);

  const beardBase = new THREE.Mesh(new THREE.SphereGeometry(0.34, 22, 16), beard);
  beardBase.scale.set(1.08, 0.9, 0.93);
  beardBase.position.set(0, -0.2, 0.09);
  head.add(beardBase);
  const beardTip = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.36, 12), beard);
  beardTip.position.set(0, -0.48, 0.07);
  beardTip.rotation.x = -0.05;
  head.add(beardTip);

  const moustacheLeft = new THREE.Mesh(new THREE.SphereGeometry(0.13, 14, 10), beard);
  moustacheLeft.scale.set(1.25, 0.65, 0.7);
  moustacheLeft.position.set(-0.12, -0.01, 0.27);
  moustacheLeft.rotation.z = -0.25;
  const moustacheRight = moustacheLeft.clone();
  moustacheRight.position.x = 0.12;
  moustacheRight.rotation.z = 0.25;
  head.add(moustacheLeft, moustacheRight);

  const nose = new THREE.Mesh(new THREE.SphereGeometry(0.055, 12, 10), face);
  nose.position.set(0, -0.035, 0.325);
  head.add(nose);
  [-0.115, 0.115].forEach((x) => {
    const eyeMesh = new THREE.Mesh(new THREE.SphereGeometry(0.027, 10, 8), eye);
    eyeMesh.position.set(x, 0.105, 0.29);
    head.add(eyeMesh);
    const eyeShine = new THREE.Mesh(new THREE.SphereGeometry(0.009, 8, 6), fur);
    eyeShine.position.set(x - 0.007, 0.116, 0.312);
    head.add(eyeShine);
  });

  const hatBrim = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.36, 0.095, 24), fur);
  hatBrim.position.y = 0.29;
  head.add(hatBrim);
  const hatCrown = new THREE.Mesh(new THREE.ConeGeometry(0.29, 0.54, 20), coatLight);
  hatCrown.position.set(0.015, 0.58, 0);
  hatCrown.rotation.z = -0.13;
  head.add(hatCrown);
  const pom = new THREE.Mesh(new THREE.SphereGeometry(0.09, 14, 12), fur);
  pom.position.set(-0.07, 0.86, 0.015);
  head.add(pom);

  const arms: THREE.Group[] = [];
  const legs: THREE.Group[] = [];
  [-1, 1].forEach((side) => {
    const arm = new THREE.Group();
    arm.position.set(side * 0.43, 1.31, 0);
    const sleeve = new THREE.Mesh(new THREE.CapsuleGeometry(0.105, 0.3, 5, 10), coatLight);
    sleeve.rotation.z = side * -0.28;
    sleeve.position.set(side * 0.04, -0.17, 0);
    arm.add(sleeve);
    const cuff = new THREE.Mesh(new THREE.CylinderGeometry(0.115, 0.12, 0.09, 12), fur);
    cuff.position.set(side * 0.08, -0.37, 0);
    arm.add(cuff);
    const glove = new THREE.Mesh(new THREE.SphereGeometry(0.105, 14, 10), fur);
    glove.position.set(side * 0.09, -0.47, 0);
    arm.add(glove);
    root.add(arm);
    arms.push(arm);

    const leg = new THREE.Group();
    leg.position.set(side * 0.19, 0.49, 0);
    const trouser = new THREE.Mesh(new THREE.CapsuleGeometry(0.13, 0.18, 5, 10), coat);
    trouser.position.y = -0.14;
    leg.add(trouser);
    const boot = new THREE.Mesh(new THREE.SphereGeometry(0.16, 14, 10), boots);
    boot.scale.set(1, 0.55, 1.25);
    boot.position.set(0, -0.38, 0.07);
    leg.add(boot);
    root.add(leg);
    legs.push(leg);
  });

  return { root, head, arms, legs };
}

export const SantaCharacter3D: React.FC<SantaCharacter3DProps> = ({
  src = 'https://res.cloudinary.com/r3vmqjwx/raw/upload/v1796807943/santa-guide-2026-optimized.glb',
  walking = false,
  reducedMotion = false,
}) => {
  const hostRef = useRef<HTMLDivElement>(null);
  const walkingRef = useRef(walking);
  const reducedRef = useRef(reducedMotion);
  walkingRef.current = walking;
  reducedRef.current = reducedMotion;

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;
    let disposed = false;
    let raf = 0;
    let lastDraw = 0;
    const isMobile = window.matchMedia('(max-width: 760px)').matches;
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 30);
    camera.position.set(0, 1.2, 3.5);
    camera.lookAt(0, 1.18, 0);

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ alpha: true, antialias: !isMobile, powerPreference: 'low-power' });
    } catch {
      return;
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isMobile ? 0.9 : 1.15));
    renderer.setSize(Math.max(1, host.clientWidth), Math.max(1, host.clientHeight));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.1;
    host.appendChild(renderer.domElement);

    scene.add(new THREE.HemisphereLight('#fff0da', '#6b5269', 2.15));
    const key = new THREE.DirectionalLight('#fff2dc', 2.1);
    key.position.set(2.5, 4.5, 4);
    scene.add(key);
    const rim = new THREE.DirectionalLight('#9bb8ff', 0.7);
    rim.position.set(-3, 2, -3);
    scene.add(rim);

    const root = new THREE.Group();
    scene.add(root);
    const fallback = buildFallbackSanta();
    root.add(fallback.root);

    let activeModel: THREE.Object3D | null = null;
    let mixer: THREE.AnimationMixer | null = null;
    const rigBones: Record<string, THREE.Bone> = {};
    const articulatedParts: Record<string, THREE.Object3D | null> = {
      leftLeg: null, rightLeg: null, leftSleeve: null, rightSleeve: null,
    };
    const loader = new GLTFLoader();
    if (src) {
      loader.load(src, (gltf) => {
        if (disposed) {
          const temp = new THREE.Scene();
          temp.add(gltf.scene);
          temp.traverse((obj) => {
            const mesh = obj as THREE.Mesh;
            if (mesh.isMesh) {
              mesh.geometry?.dispose();
              const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
              mats.forEach((material) => material.dispose());
            }
          });
          return;
        }
        const model = gltf.scene;
        const bounds = new THREE.Box3().setFromObject(model);
        const size = bounds.getSize(new THREE.Vector3());
        const center = bounds.getCenter(new THREE.Vector3());
        const maxDim = Math.max(size.x, size.y, size.z, 0.01);
        model.scale.setScalar(2.1 / maxDim);
        model.position.x = -center.x * model.scale.x;
        model.position.z = -center.z * model.scale.z;
        model.position.y = -bounds.min.y * model.scale.y;
        model.traverse((obj) => {
          const bone = obj as THREE.Bone;
          if (bone.isBone) {
            const token = bone.name.toLowerCase().replace(/[^a-z]/g, '');
            rigBones[token] = bone;
          }
        });
        // This model uses named pivot groups instead of an embedded skeleton.
        articulatedParts.leftLeg = model.getObjectByName('L_•_claret_trouser_leg') || null;
        articulatedParts.rightLeg = model.getObjectByName('R_•_claret_trouser_leg') || null;
        articulatedParts.leftSleeve = model.getObjectByName('Sleeve_L_Group') || null;
        articulatedParts.rightSleeve = model.getObjectByName('Sleeve_R_Group') || null;
        root.remove(fallback.root);
        root.add(model);
        activeModel = model;
        if (gltf.animations.length) {
          mixer = new THREE.AnimationMixer(model);
          gltf.animations.forEach((clip) => mixer?.clipAction(clip).play());
        }
      }, undefined, () => {
        // The fully 3D procedural Santa remains as a local fallback if the GLB is not available yet.
      });
    }

    const groundShadow = new THREE.Mesh(
      new THREE.CircleGeometry(0.58, 24),
      new THREE.MeshBasicMaterial({ color: '#111827', transparent: true, opacity: 0.23, depthWrite: false })
    );
    groundShadow.rotation.x = -Math.PI / 2;
    groundShadow.position.y = 0.015;
    root.add(groundShadow);

    const resize = () => {
      if (disposed || !host) return;
      const width = Math.max(1, host.clientWidth);
      const height = Math.max(1, host.clientHeight);
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
      renderer.setSize(width, height);
    };
    const observer = new ResizeObserver(resize);
    observer.observe(host);

    const clock = new THREE.Clock();
    const animate = (time: number) => {
      if (disposed) return;
      raf = requestAnimationFrame(animate);
      const interval = isMobile ? 1000 / 24 : 1000 / 30;
      if (document.visibilityState === 'hidden' || time - lastDraw < interval) return;
      const delta = Math.min(clock.getDelta(), 0.05);
      const elapsed = clock.elapsedTime;
      lastDraw = time;
      mixer?.update(delta);
      const activeWalking = walkingRef.current && !reducedRef.current;
      root.position.y = reducedRef.current ? 0 : Math.sin(elapsed * (activeWalking ? 12 : 2.4)) * (activeWalking ? 0.055 : 0.018);
      root.rotation.y = Math.sin(elapsed * 0.45) * 0.045;

      if (!activeModel) {
        fallback.head.rotation.z = activeWalking ? Math.sin(elapsed * 8) * 0.04 : Math.sin(elapsed * 1.1) * 0.018;
        fallback.arms.forEach((arm, index) => {
          const side = index === 0 ? -1 : 1;
          arm.rotation.z = side * (activeWalking ? 0.22 + Math.sin(elapsed * 9 + index * Math.PI) * 0.27 : 0.09);
        });
        fallback.legs.forEach((leg, index) => {
          leg.rotation.x = activeWalking ? Math.sin(elapsed * 9 + index * Math.PI) * 0.28 : 0;
        });
      } else {
        const leftArm = Object.entries(rigBones).find(([name]) => name.includes('leftarm'))?.[1];
        const rightArm = Object.entries(rigBones).find(([name]) => name.includes('rightarm'))?.[1];
        const leftLeg = Object.entries(rigBones).find(([name]) => name.includes('leftupleg'))?.[1];
        const rightLeg = Object.entries(rigBones).find(([name]) => name.includes('rightupleg'))?.[1];
        const headBone = Object.entries(rigBones).find(([name]) => name.endsWith('head'))?.[1];
        const stride = activeWalking ? Math.sin(elapsed * 9) : 0;
        if (leftArm) leftArm.rotation.x = activeWalking ? stride * 0.34 : Math.sin(elapsed * 1.1) * 0.018;
        if (rightArm) rightArm.rotation.x = activeWalking ? -stride * 0.34 : Math.sin(elapsed * 1.1 + 0.6) * 0.018;
        if (leftLeg) leftLeg.rotation.x = activeWalking ? -stride * 0.27 : 0;
        if (rightLeg) rightLeg.rotation.x = activeWalking ? stride * 0.27 : 0;
        if (headBone) headBone.rotation.z = Math.sin(elapsed * 1.25) * (activeWalking ? 0.045 : 0.025);
        const pivotStride = activeWalking ? Math.sin(elapsed * 8.5) : 0;
        if (articulatedParts.leftLeg) articulatedParts.leftLeg.rotation.x = pivotStride * 0.24;
        if (articulatedParts.rightLeg) articulatedParts.rightLeg.rotation.x = -pivotStride * 0.24;
        if (articulatedParts.leftSleeve) articulatedParts.leftSleeve.rotation.z = activeWalking ? 0.10 + pivotStride * 0.13 : Math.sin(elapsed * 1.1) * 0.012;
        if (articulatedParts.rightSleeve) articulatedParts.rightSleeve.rotation.z = activeWalking ? -0.10 - pivotStride * 0.13 : Math.sin(elapsed * 1.1 + 0.5) * 0.012;
      }
      renderer.render(scene, camera);
    };
    raf = requestAnimationFrame(animate);

    const visibility = () => { if (document.visibilityState === 'visible') lastDraw = 0; };
    document.addEventListener('visibilitychange', visibility);
    return () => {
      disposed = true;
      cancelAnimationFrame(raf);
      document.removeEventListener('visibilitychange', visibility);
      observer.disconnect();
      mixer?.stopAllAction();
      root.traverse((obj) => {
        const mesh = obj as THREE.Mesh;
        if (!mesh.isMesh) return;
        mesh.geometry?.dispose();
        const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
        mats.forEach((material) => material.dispose());
      });
      renderer.dispose();
      if (renderer.domElement.parentNode === host) host.removeChild(renderer.domElement);
    };
  }, [src]);

  return <div ref={hostRef} className="h-full w-full" aria-label="Mascote 3D Papai Noel" />;
};
