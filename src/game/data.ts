// Plain data and rules for the 3D game. No React or three.js imports.
export type AbilityId = "turbo" | "glide" | "doubleJump" | "superJump" | "magnet" | "dash" | "coins2" | "tripleJump";

export type CharacterDef = {
  id: string; name: string; color: string; trim: string; ability: AbilityId; abilityName: string; abilityText: string;
  speed: number; jump: number; unlock: { level?: number; price?: number };
};

export const CHARACTERS: CharacterDef[] = [
  { id: "rayo", name: "Rayo", color: "#ffd23f", trim: "#ff8a00", ability: "turbo", abilityName: "Turbo", abilityText: "Pulsa E para correr el doble de rápido durante 3 s.", speed: 1.1, jump: 1, unlock: {} },
  { id: "brisa", name: "Brisa", color: "#5ee7ff", trim: "#2a7bff", ability: "glide", abilityName: "Planeo", abilityText: "Mantén Espacio en el aire para caer despacio.", speed: 1, jump: 1, unlock: {} },
  { id: "coral", name: "Coral", color: "#ff7eb6", trim: "#c2187a", ability: "doubleJump", abilityName: "Doble salto", abilityText: "Salta otra vez en el aire.", speed: 1, jump: 1, unlock: { level: 2 } },
  { id: "roca", name: "Roca", color: "#ff9d5c", trim: "#8a3b12", ability: "superJump", abilityName: "Supersalto", abilityText: "Pulsa E para un salto gigante.", speed: 0.92, jump: 1.05, unlock: { level: 3 } },
  { id: "menta", name: "Menta", color: "#7cf29a", trim: "#138a4a", ability: "magnet", abilityName: "Imán", abilityText: "Atrae las monedas cercanas sin tocarlas.", speed: 1, jump: 1, unlock: { price: 150 } },
  { id: "noche", name: "Noche", color: "#a98bff", trim: "#3b1f8a", ability: "dash", abilityName: "Impulso", abilityText: "Pulsa E para lanzarte hacia delante.", speed: 1.05, jump: 1, unlock: { price: 250 } },
  { id: "lava", name: "Lava", color: "#ff5a4f", trim: "#7a0d0d", ability: "coins2", abilityName: "Doble botín", abilityText: "Cada moneda vale el doble.", speed: 1, jump: 1, unlock: { level: 5 } },
  { id: "cometa", name: "Cometa", color: "#f4f7ff", trim: "#3a6bff", ability: "tripleJump", abilityName: "Triple salto", abilityText: "Hasta tres saltos seguidos en el aire.", speed: 1.05, jump: 1, unlock: { price: 400 } },
];

export type AccessoryDef = { id: string; name: string; price: number };
export const ACCESSORIES: AccessoryDef[] = [
  { id: "none", name: "Sin accesorio", price: 0 },
  { id: "cap", name: "Gorra arcade", price: 40 },
  { id: "glasses", name: "Gafas de sol", price: 60 },
  { id: "headphones", name: "Auriculares", price: 90 },
  { id: "tophat", name: "Chistera", price: 120 },
  { id: "crown", name: "Corona dorada", price: 300 },
];

export type MapDef = { id: string; name: string; text: string; ground: string; ground2: string; sky: string; fog: string; sun: string; unlockLevel: number };
export const MAPS: MapDef[] = [
  { id: "pradera", name: "Pradera Estelar", text: "Un pueblo verde con una torre y una isla flotante secreta.", ground: "#6fcf5b", ground2: "#58b84a", sky: "#8fd3ff", fog: "#bfe6ff", sun: "#fff2d0", unlockLevel: 1 },
  { id: "canon", name: "Cañón Dorado", text: "Arena cálida al atardecer, el mismo reto con otra luz.", ground: "#e9b872", ground2: "#d9a35c", sky: "#ffb38a", fog: "#ffd2b0", sun: "#ffd29a", unlockLevel: 2 },
];

export const XP = { coin: 5, chest: 50, mission: 150 } as const;

export function levelFromXp(xp: number) { return Math.floor(Math.sqrt(Math.max(0, xp) / 100)) + 1; }
export function xpForLevel(level: number) { return (level - 1) ** 2 * 100; }

export function isCharacterUnlocked(c: CharacterDef, level: number, owned: string[]) {
  if (owned.includes(c.id)) return true;
  if (c.unlock.level !== undefined) return level >= c.unlock.level;
  return c.unlock.price === undefined;
}

export const MISSIONS = [
  { id: "coins", text: "Recoge 30 monedas", target: 30 },
  { id: "chests", text: "Abre 4 cofres", target: 4 },
  { id: "tower", text: "Llega a la bandera de la torre", target: 1 },
  { id: "secret", text: "Encuentra el cofre de la isla secreta", target: 1 },
] as const;
export type MissionId = (typeof MISSIONS)[number]["id"];
