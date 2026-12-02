import { Clone, useGLTF } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import { useMemo, useRef, type MutableRefObject } from "react";
import * as THREE from "three";
import coinModel from "@/assets/models/coin.glb.asset.json";
import flagModel from "@/assets/models/flag.glb.asset.json";
import cloudModel from "@/assets/models/cloud.glb.asset.json";
import grassModel from "@/assets/models/grass.glb.asset.json";
import type { MapDef } from "./data";
import { groundTexture, pathTexture, wallTexture } from "./textures";
import type { World } from "./world";

export function Ground({ world, map }: { world: World; map: MapDef }) {
  const tex = useMemo(() => groundTexture(map.ground, map.ground2), [map]);
  const path = useMemo(() => pathTexture(), []);
  return <group>
    <mesh rotation-x={-Math.PI / 2} receiveShadow><planeGeometry args={[world.half * 2 + 60, world.half * 2 + 60]} /><meshStandardMaterial map={tex} roughness={0.95} /></mesh>
    {[[0, 0, 110, 4], [0, 0, 4, 110]].map(([x, z, w, d], i) => { const t = path.clone(); t.needsUpdate = true; t.repeat.set(w! / 4, d! / 4); return <mesh key={i} rotation-x={-Math.PI / 2} position={[x!, 0.02, z!]} receiveShadow><planeGeometry args={[w!, d!]} /><meshStandardMaterial map={t} roughness={1} /></mesh>; })}
    <mesh rotation-x={-Math.PI / 2} position-y={0.03}><ringGeometry args={[7, 11, 48]} /><meshStandardMaterial map={path} roughness={1} /></mesh>
  </group>;
}

export function Buildings({ world }: { world: World }) {
  return <group>{world.buildings.map((b, i) => {
    const tex = wallTexture(b.wall); tex.repeat.set(Math.max(1, b.size[0] / 4), Math.max(1, b.size[1] / 4));
    return <group key={i} position={b.pos}>
      <mesh position-y={b.size[1] / 2} castShadow receiveShadow><boxGeometry args={b.size} /><meshStandardMaterial map={tex} roughness={0.8} /></mesh>
      <mesh position-y={b.size[1] + 0.12} castShadow><boxGeometry args={[b.size[0] + 0.6, 0.25, b.size[2] + 0.6]} /><meshStandardMaterial color={b.roof} roughness={0.5} /></mesh>
      <mesh position={[0, 1, b.size[2] / 2 + 0.01]}><planeGeometry args={[1.3, 2]} /><meshStandardMaterial color="#7a4b2a" /></mesh>
    </group>;
  })}</group>;
}

export function Platforms({ world }: { world: World }) {
  return <group>{world.platforms.map((p, i) => <group key={i} position={p.pos}>
    <mesh position-y={-p.size[1] / 2} castShadow receiveShadow><boxGeometry args={p.size} /><meshStandardMaterial color="#b98a5a" roughness={0.9} /></mesh>
    <mesh position-y={0.01} receiveShadow><boxGeometry args={[p.size[0] + 0.1, 0.18, p.size[2] + 0.1]} /><meshStandardMaterial color="#5fd068" roughness={0.8} /></mesh>
  </group>)}</group>;
}

export function Trees({ world }: { world: World }) {
  const trunk = useMemo(() => new THREE.CylinderGeometry(0.22, 0.3, 1.6, 7), []);
  const leaf = useMemo(() => new THREE.IcosahedronGeometry(1.2, 0), []);
  return <group>{world.trees.map((t, i) => <group key={i} position={t.pos} scale={t.scale}>
    <mesh geometry={trunk} position-y={0.8} castShadow><meshStandardMaterial color="#8b5a2b" /></mesh>
    <mesh geometry={leaf} position-y={2.3} castShadow><meshStandardMaterial color={i % 3 ? "#3fae4f" : "#2f9a63"} flatShading /></mesh>
    <mesh geometry={leaf} position-y={3.2} scale={0.7} castShadow><meshStandardMaterial color="#4cc35a" flatShading /></mesh>
  </group>)}</group>;
}

export function Decor({ world, dense }: { world: World; dense: boolean }) {
  const { scene: grass } = useGLTF(grassModel.url);
  const { scene: cloud } = useGLTF(cloudModel.url);
  const spots = useMemo(() => Array.from({ length: dense ? 70 : 25 }, (_, i) => [Math.sin(i * 12.9898) * world.half * 0.9, 0, Math.cos(i * 78.233) * world.half * 0.9] as [number, number, number]), [world, dense]);
  return <group>
    {spots.map((p, i) => <Clone key={i} object={grass} position={p} scale={1.4} rotation-y={i} />)}
    {[[-30, 24, -20], [10, 28, 30], [40, 22, 0], [-10, 30, -45], [-45, 26, 10]].map((p, i) => <Clone key={i} object={cloud} position={p as [number, number, number]} scale={5} />)}
  </group>;
}

export function Coins({ world, taken }: { world: World; taken: MutableRefObject<Set<number>> }) {
  const { scene } = useGLTF(coinModel.url);
  const refs = useRef<(THREE.Group | null)[]>([]);
  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    refs.current.forEach((g, i) => { if (!g) return; g.visible = !taken.current.has(i); g.rotation.y = t * 2.5 + i; g.position.y = world.coins[i]![1] + Math.sin(t * 2 + i) * 0.15; });
  });
  return <group>{world.coins.map((c, i) => <group key={i} ref={(el) => { refs.current[i] = el; }} position={c}><Clone object={scene} scale={1.1} /></group>)}</group>;
}

export function Chests({ world, opened }: { world: World; opened: string[] }) {
  return <group>{world.chests.map((c) => { const open = opened.includes(c.id); return <group key={c.id} position={c.pos}>
    <mesh position-y={0.3} castShadow><boxGeometry args={[1.2, 0.6, 0.9]} /><meshStandardMaterial color={c.secret ? "#7b5cff" : "#a0522d"} roughness={0.7} /></mesh>
    <group position={[0, 0.6, -0.45]} rotation-x={open ? -1.9 : 0}><mesh position={[0, 0.15, 0.45]} castShadow><boxGeometry args={[1.25, 0.3, 0.95]} /><meshStandardMaterial color={c.secret ? "#9f86ff" : "#c26a35"} /></mesh></group>
    <mesh position={[0, 0.45, 0.46]}><boxGeometry args={[0.2, 0.25, 0.04]} /><meshStandardMaterial color="#ffd23f" metalness={0.8} roughness={0.3} /></mesh>
    {!open && <pointLight position-y={1.2} color={c.secret ? "#b39dff" : "#ffd23f"} intensity={4} distance={4} />}
  </group>; })}</group>;
}

export function Pads({ world }: { world: World }) {
  const refs = useRef<(THREE.Mesh | null)[]>([]);
  useFrame(({ clock }) => refs.current.forEach((m, i) => { if (m) m.scale.setScalar(1 + Math.sin(clock.elapsedTime * 4 + i) * 0.08); }));
  return <group>{world.pads.map((p, i) => <group key={i} position={p.pos}>
    <mesh position-y={0.1} receiveShadow><cylinderGeometry args={[1.3, 1.5, 0.2, 24]} /><meshStandardMaterial color="#2a7bff" /></mesh>
    <mesh ref={(el) => { refs.current[i] = el; }} position-y={0.22} rotation-x={-Math.PI / 2}><ringGeometry args={[0.6, 1, 24]} /><meshStandardMaterial color="#5ee7ff" emissive="#5ee7ff" emissiveIntensity={1.5} /></mesh>
  </group>)}</group>;
}

export function Checkpoints({ world, active }: { world: World; active: string }) {
  const { scene } = useGLTF(flagModel.url);
  return <group>{world.checkpoints.map((c) => <group key={c.id} position={c.pos}>
    <Clone object={scene} scale={c.goal ? 2.2 : 1.6} />
    <mesh position-y={0.05} rotation-x={-Math.PI / 2}><circleGeometry args={[1.2, 24]} /><meshStandardMaterial color={active === c.id ? "#ffd23f" : "#ffffff"} transparent opacity={0.55} /></mesh>
  </group>)}</group>;
}
useGLTF.preload([coinModel.url, flagModel.url, cloudModel.url, grassModel.url]);
