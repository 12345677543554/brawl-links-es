import { useSyncExternalStore } from "react";
import { ACCESSORIES, CHARACTERS, levelFromXp, type MissionId } from "./data";

export type Save = {
  coins: number; xp: number; ownedChars: string[]; ownedAcc: string[]; char: string; acc: string; map: string;
  settings: { quality: "alta" | "baja"; volume: number; sensitivity: number };
  stats: { coins: number; chests: number; jumps: number; distance: number; seconds: number; missions: number };
  missions: Record<string, MissionId[]>;
};
const KEY = "gametuin-game-v1";
const fresh = (): Save => ({ coins: 0, xp: 0, ownedChars: [], ownedAcc: ["none"], char: "rayo", acc: "none", map: "pradera", settings: { quality: "alta", volume: 0.6, sensitivity: 1 }, stats: { coins: 0, chests: 0, jumps: 0, distance: 0, seconds: 0, missions: 0 }, missions: {} });

let state: Save = fresh();
let loaded = false;
const listeners = new Set<() => void>();
function load() {
  if (loaded || typeof window === "undefined") return;
  loaded = true;
  try { const raw = localStorage.getItem(KEY); if (raw) { const s = JSON.parse(raw) as Partial<Save>; state = { ...fresh(), ...s, settings: { ...fresh().settings, ...s.settings }, stats: { ...fresh().stats, ...s.stats } }; } } catch { /* ignore */ }
}
export function getSave() { load(); return state; }
export function update(fn: (s: Save) => Save) {
  load(); state = fn(state);
  try { localStorage.setItem(KEY, JSON.stringify(state)); } catch { /* ignore */ }
  listeners.forEach((l) => l());
}
export function useSave() { return useSyncExternalStore((l) => { listeners.add(l); return () => listeners.delete(l); }, getSave, getSave); }
export const level = (s: Save) => levelFromXp(s.xp);

export function buyChar(id: string) {
  const c = CHARACTERS.find((x) => x.id === id); const price = c?.unlock.price;
  if (!c || price === undefined) return false;
  const s = getSave(); if (s.coins < price || s.ownedChars.includes(id)) return false;
  update((v) => ({ ...v, coins: v.coins - price, ownedChars: [...v.ownedChars, id] })); return true;
}
export function buyAcc(id: string) {
  const a = ACCESSORIES.find((x) => x.id === id); const s = getSave();
  if (!a || s.coins < a.price || s.ownedAcc.includes(id)) return false;
  update((v) => ({ ...v, coins: v.coins - a.price, ownedAcc: [...v.ownedAcc, id] })); return true;
}
