import { useAnimations, useGLTF } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import { useEffect, useMemo, useRef, type MutableRefObject } from "react";
import * as THREE from "three";
import characterModel from "@/assets/models/character.glb.asset.json";

export type AnimName = "idle" | "walk" | "jump";
const HEIGHT = 1.6;

function Accessory({ id, top, trim }: { id: string; top: number; trim: string }) {
  if (id === "cap") return <group position={[0, top - 0.02, 0]}><mesh castShadow><sphereGeometry args={[0.3, 20, 12, 0, Math.PI * 2, 0, Math.PI / 2]} /><meshStandardMaterial color={trim} roughness={0.6} /></mesh><mesh position={[0, 0.02, 0.28]} rotation-x={-0.15}><boxGeometry args={[0.42, 0.03, 0.26]} /><meshStandardMaterial color={trim} /></mesh></group>;
  if (id === "crown") return <group position={[0, top + 0.02, 0]}>{Array.from({ length: 6 }, (_, i) => <mesh key={i} castShadow position={[Math.cos(i) * 0.18, 0.1, Math.sin(i) * 0.18]}><coneGeometry args={[0.06, 0.2, 4]} /><meshStandardMaterial color="#ffd23f" metalness={0.8} roughness={0.25} /></mesh>)}<mesh><torusGeometry args={[0.19, 0.04, 8, 20]} /><meshStandardMaterial color="#ffd23f" metalness={0.8} roughness={0.25} /></mesh></group>;
  if (id === "tophat") return <group position={[0, top + 0.02, 0]}><mesh castShadow position-y={0.2}><cylinderGeometry args={[0.18, 0.18, 0.4, 20]} /><meshStandardMaterial color="#222" /></mesh><mesh><cylinderGeometry args={[0.3, 0.3, 0.03, 24]} /><meshStandardMaterial color="#222" /></mesh><mesh position-y={0.06}><cylinderGeometry args={[0.185, 0.185, 0.07, 20]} /><meshStandardMaterial color={trim} /></mesh></group>;
  if (id === "headphones") return <group position={[0, top - 0.28, 0]}><mesh rotation-z={Math.PI / 2}><torusGeometry args={[0.32, 0.035, 8, 24, Math.PI]} /><meshStandardMaterial color="#111" /></mesh>{[-1, 1].map((s) => <mesh key={s} position-x={s * 0.32} rotation-z={Math.PI / 2}><cylinderGeometry args={[0.1, 0.1, 0.08, 16]} /><meshStandardMaterial color={trim} /></mesh>)}</group>;
  if (id === "glasses") return <group position={[0, top - 0.32, 0.3]}>{[-1, 1].map((s) => <mesh key={s} position-x={s * 0.11}><boxGeometry args={[0.17, 0.09, 0.03]} /><meshStandardMaterial color="#111" metalness={0.6} roughness={0.2} /></mesh>)}</group>;
  return null;
}

export function CharacterModel({ color, trim, accessory, anim, timeScale }: { color: string; trim: string; accessory: string; anim?: MutableRefObject<AnimName>; timeScale?: MutableRefObject<number> }) {
  const { scene, animations } = useGLTF(characterModel.url);
  const { model, scale, offsetY } = useMemo(() => {
    const m = scene.clone(true);
    const tint = new THREE.Color("#ffffff").lerp(new THREE.Color(color), 0.65);
    m.traverse((o) => {
      const mesh = o as THREE.Mesh;
      if (!mesh.isMesh) return;
      mesh.castShadow = true; mesh.receiveShadow = true;
      const mat = (mesh.material as THREE.MeshStandardMaterial).clone();
      mat.color = tint; mesh.material = mat;
    });
    const bb = new THREE.Box3().setFromObject(m);
    const s = HEIGHT / (bb.max.y - bb.min.y || 1);
    return { model: m, scale: s, offsetY: -bb.min.y * s };
  }, [scene, color]);
  const group = useRef<THREE.Group>(null);
  const { actions } = useAnimations(animations, group);
  const current = useRef<string>("");
  useEffect(() => { actions["idle"]?.reset().play(); current.current = "idle"; }, [actions]);
  useFrame(() => {
    const want = anim?.current ?? "idle";
    if (want !== current.current) {
      actions[current.current]?.fadeOut(0.15);
      actions[want]?.reset().fadeIn(0.15).play();
      current.current = want;
    }
    const a = actions[current.current];
    if (a) a.timeScale = timeScale?.current ?? 1;
  });
  return <group>
    <group position-y={offsetY}><group ref={group} scale={scale}><primitive object={model} /></group></group>
    <Accessory id={accessory} top={HEIGHT} trim={trim} />
  </group>;
}
useGLTF.preload(characterModel.url);
