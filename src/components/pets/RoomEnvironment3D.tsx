import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';

type Room = 'sala' | 'cozinha' | 'banheiro' | 'quarto';

type Props = { room: Room; sleeping?: boolean };

const palettes: Record<Room, { wall: string; floor: string; accent: string; light: string }> = {
  sala: { wall: '#d9d0c1', floor: '#9b7959', accent: '#78896d', light: '#fff0d2' },
  cozinha: { wall: '#e6e1d5', floor: '#b89b76', accent: '#8b9b7e', light: '#fff3d9' },
  banheiro: { wall: '#dce7e1', floor: '#a8bcb2', accent: '#789d94', light: '#e8fbff' },
  quarto: { wall: '#d8d2df', floor: '#a18d83', accent: '#9c8eaa', light: '#f8e9d4' },
};

export const RoomEnvironment3D: React.FC<Props> = ({ room, sleeping = false }) => {
  const hostRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;
    const palette = palettes[room];
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(palette.wall);
    scene.fog = new THREE.Fog(palette.wall, 13, 27);

    const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 60);
    camera.position.set(0, 3.8, 9.2);
    camera.lookAt(0, 1.15, -0.5);

    const renderer = new THREE.WebGLRenderer({ alpha: false, antialias: true, powerPreference: 'low-power' });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.12;
    renderer.domElement.style.cssText = 'display:block;width:100%;height:100%;';
    host.appendChild(renderer.domElement);

    scene.add(new THREE.HemisphereLight('#fff8ec', '#76695d', 2.1));
    const sun = new THREE.DirectionalLight(palette.light, sleeping ? 1.35 : 2.6);
    sun.position.set(-4, 8, 5);
    sun.castShadow = true;
    sun.shadow.mapSize.set(1024, 1024);
    sun.shadow.camera.left = -9; sun.shadow.camera.right = 9;
    sun.shadow.camera.top = 9; sun.shadow.camera.bottom = -9;
    scene.add(sun);
    const fill = new THREE.PointLight(palette.light, 22, 18);
    fill.position.set(3, 4, 2);
    scene.add(fill);

    const mat = (color: string, roughness = 0.82, metalness = 0) =>
      new THREE.MeshStandardMaterial({ color, roughness, metalness });
    const box = (w: number, h: number, d: number, material: THREE.Material, x: number, y: number, z: number, cast = true) => {
      const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), material);
      mesh.position.set(x, y, z); mesh.castShadow = cast; mesh.receiveShadow = true; scene.add(mesh); return mesh;
    };
    const cylinder = (r1: number, r2: number, h: number, material: THREE.Material, x: number, y: number, z: number) => {
      const mesh = new THREE.Mesh(new THREE.CylinderGeometry(r1, r2, h, 18), material);
      mesh.position.set(x, y, z); mesh.castShadow = true; scene.add(mesh); return mesh;
    };
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(16, 16), mat(palette.floor));
    floor.rotation.x = -Math.PI / 2; floor.position.y = -0.03; floor.receiveShadow = true; scene.add(floor);
    box(14, 6, .22, mat(palette.wall), 0, 3, -4.6, false);
    box(.22, 6, 13, mat(palette.wall), -6.9, 3, 1.8, false);
    box(.22, 6, 13, mat(palette.wall), 6.9, 3, 1.8, false);

    // Baseboards and subtle wall/floor depth.
    box(13.7, .16, .16, mat('#f6f0e6'), 0, .12, -4.43, false);
    const frameMat = mat('#f5eee2', .58);
    const wood = mat('#9b7859');
    const soft = mat('#e8dfd0');
    const accent = mat(palette.accent);
    const dark = mat('#4d5148');

    // Large daylight window and a softly lit exterior.
    box(3.1, 2.35, .08, mat('#b8d5d8', .32), -3.9, 3.55, -4.42, false);
    box(3.34, .12, .16, frameMat, -3.9, 2.34, -4.32, false);
    box(3.34, .12, .16, frameMat, -3.9, 4.76, -4.32, false);
    box(.12, 2.5, .16, frameMat, -5.58, 3.55, -4.32, false);
    box(.12, 2.5, .16, frameMat, -2.22, 3.55, -4.32, false);
    box(.08, 2.35, .17, frameMat, -3.9, 3.55, -4.29, false);
    box(3.5, .08, .22, mat('#fff1d2'), -3.9, 2.25, -4.22, false);

    if (room === 'sala') {
      // Deep, upholstered sofa with cushions and low coffee table.
      box(4.5, .78, 1.15, mat('#87947d'), 1.7, .58, -2.2);
      box(4.7, 1.15, .34, mat('#718269'), 1.7, 1.28, -2.72);
      box(.34, .92, 1.25, mat('#78876f'), -.48, .92, -2.2);
      box(.34, .92, 1.25, mat('#78876f'), 3.88, .92, -2.2);
      box(1.05, .62, .22, soft, .4, 1.28, -2.48);
      box(1.05, .62, .22, mat('#d6c4a9'), 2.1, 1.28, -2.48);
      box(2.6, .18, 1.25, wood, .7, .55, .05);
      box(2.3, .08, 1.05, mat('#d5c1a2'), .7, .68, .05);
      for (const x of [-.2, 1.6]) box(.1, .55, .1, wood, x, .27, -.35, false);
      box(1.3, .12, .5, accent, 4.9, .07, -1.3, false);
      cylinder(.55, .7, .75, mat('#d9c7a7'), 5.1, .38, -1.2);
      for (let i=0;i<5;i++) {
        const leaf = new THREE.Mesh(new THREE.ConeGeometry(.18, .9, 7), mat(i%2 ? '#71896c' : '#91a27d'));
        leaf.position.set(5.1 + Math.sin(i*1.25)*.25, 1.05 + (i%2)*.12, -1.2 + Math.cos(i*1.25)*.22);
        leaf.rotation.z = (i-2)*.16; scene.add(leaf);
      }
      box(1.15, .1, .08, dark, 4.8, 3.7, -4.35, false);
      box(.08, .8, .08, dark, 4.25, 3.3, -4.35, false);
      box(.08, .8, .08, dark, 5.35, 3.3, -4.35, false);
    } else if (room === 'cozinha') {
      // Counter run, cabinet doors, island and small dining details.
      box(5.3, .95, .82, mat('#e9e3d6'), 1.85, .58, -3.65);
      box(5.5, .13, .98, mat('#c4b39a', .42), 1.85, 1.1, -3.58);
      for (let i=0;i<4;i++) {
        box(1.18, .74, .06, mat('#d5cbbc'), -.12+i*1.31, .58, -3.17, false);
        cylinder(.035,.035,.08,wood,.82+i*1.31,.63,-3.08);
      }
      box(2.2, .12, 1.4, mat('#c4b39a'), -2.9, 1.08, -.9);
      box(2.2, .82, 1.3, mat('#e7e0d4'), -2.9, .57, -.9);
      box(.12, .95, .12, wood, -3.8, .48, -1.4);
      box(.12, .95, .12, wood, -2.0, .48, -1.4);
      cylinder(.22,.22,.08,mat('#c65f48'),1.4,1.22,-3.4);
      cylinder(.17,.17,.08,mat('#d5a34f'),2.0,1.22,-3.4);
      box(.8,.06,.55,mat('#f3eee3'),4.6,.78,-1.4);
      box(.08,.75,.08,wood,4.25,.38,-1.2);
      box(.08,.75,.08,wood,4.95,.38,-1.2);
    } else if (room === 'banheiro') {
      // Tiled spa walls, shower glass, tub, vanity and chrome details.
      const tile = mat('#eff4ed', .48);
      for (let row=0;row<5;row++) for(let col=0;col<9;col++) {
        box(1.42,.96,.025,tile,-5.9+col*1.48, .72+row*1.04,-4.43,false);
      }
      box(2.35, 2.8, .08, mat('#b7d5cf', .2, .12), -3.9, 1.65, -2.95, false);
      box(.08, 2.8, .08, frameMat, -5.1, 1.65, -2.95, false);
      box(.08, 2.8, .08, frameMat, -2.7, 1.65, -2.95, false);
      box(2.7,.18,1.15,mat('#f8f7f0',.25),2.5,.48,-2.5);
      cylinder(.48,.55,.16,mat('#f9f7ef',.2),2.5,.57,-2.5);
      box(2.0,.7,.72,mat('#d6c8b3'),-3.9,.5,.2);
      box(2.1,.12,.82,mat('#f6f5ef',.3),-3.9,.9,.2);
      box(.8,.1,.5,mat('#f8f7f0',.25),-3.9,1.02,.2);
      cylinder(.04,.04,.35,mat('#aab8b1',.2,.7),-3.9,1.2,.05);
      for (let i=0;i<3;i++) box(.35,.48,.22,mat(i===1?'#d7bfa2':'#f3eee4'),4.7,.3+i*.49,-2.1,false);
    } else {
      // Bed, layered duvet, pillows, bedside tables and warm bedside lighting.
      box(4.3,.62,2.5,mat('#8c7c79'),1.45,.46,-2.4);
      box(4.45,.22,2.62,mat('#f0e9e2'),1.45,.86,-2.4);
      box(4.5,.12,1.5,mat('#b8adbd'),1.45,1.02,-1.75);
      box(1.15,.18,.75,mat('#f6f0e8'),.35,1.05,-3.12);
      box(1.15,.18,.75,mat('#f6f0e8'),2.55,1.05,-3.12);
      box(4.5,1.45,.18,wood,1.45,1.3,-3.75);
      box(.95,.72,.85,mat('#b5a48e'),4.45,.42,-2.65);
      box(1.05,.08,.95,mat('#d6c6ae'),4.45,.82,-2.65);
      cylinder(.12,.12,.42,mat('#d8c59c'),4.45,1.08,-2.65);
      const glow = new THREE.PointLight('#f8dcae', 13, 5);
      glow.position.set(4.45,1.65,-2.65); scene.add(glow);
      box(1.1,.1,.1,mat('#807c8a'),-4.7,3.4,-4.35,false);
    }

    // Soft rug in the pet's interaction area; keep the center floor clear.
    const rug = new THREE.Mesh(new THREE.PlaneGeometry(5.4, 2.7), mat(room === 'banheiro' ? '#d7e7e1' : '#e7ddcc'));
    rug.rotation.x = -Math.PI/2; rug.position.set(0,.012,.65); rug.receiveShadow = true; scene.add(rug);

    const resize = () => {
      const w = Math.max(1, host.clientWidth);
      const h = Math.max(1, host.clientHeight);
      camera.aspect = w / h; camera.updateProjectionMatrix();
      renderer.setSize(w, h, false);
    };
    const observer = new ResizeObserver(resize);
    observer.observe(host); resize();
    let animationTick = 0;
    const animate = () => {
      animationTick++;
      // Very subtle light breathing keeps the room alive without moving the camera.
      fill.intensity = 19 + Math.sin(animationTick * .012) * 1.4;
      renderer.render(scene, camera);
    };
    renderer.setAnimationLoop(animate);

    return () => {
      renderer.setAnimationLoop(null);
      observer.disconnect();
      scene.traverse((obj) => {
        const mesh = obj as THREE.Mesh;
        if (mesh.geometry) mesh.geometry.dispose();
        if (mesh.material) {
          const materials = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
          materials.forEach((material) => material.dispose());
        }
      });
      renderer.dispose();
      renderer.domElement.remove();
    };
  }, [room, sleeping]);

  return <div ref={hostRef} aria-hidden="true" className="pointer-events-none absolute inset-0 z-0 overflow-hidden" />;
};
