// Deterministic world layout and collision data. No React or three.js imports.
export type V3 = [number, number, number];
export type Box = { min: V3; max: V3 };
export type Building = { pos: V3; size: V3; roof: string; wall: string };
export type Platform = { pos: V3; size: V3 };
export type Chest = { id: string; pos: V3; secret?: boolean };
export type Pad = { pos: V3 };
export type Checkpoint = { id: string; pos: V3; goal?: boolean };
export type Tree = { pos: V3; scale: number };
export type World = { half: number; buildings: Building[]; platforms: Platform[]; coins: V3[]; chests: Chest[]; pads: Pad[]; checkpoints: Checkpoint[]; trees: Tree[]; boxes: Box[]; spawn: V3 };

function rng(seed: number) { return () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; }; }
const box = (pos: V3, size: V3): Box => ({ min: [pos[0] - size[0] / 2, pos[1], pos[2] - size[2] / 2], max: [pos[0] + size[0] / 2, pos[1] + size[1], pos[2] + size[2] / 2] });

export function buildWorld(seed: number): World {
  const r = rng(seed);
  const half = 55;
  const roofs = ["#e84a5f", "#3a86ff", "#ffbe0b", "#8338ec", "#fb5607", "#06d6a0"];
  const buildings: Building[] = [
    [-18, -14], [-26, -2], [-14, 10], [10, 14], [22, 4], [-4, -26],
  ].map(([x, z], i) => ({ pos: [x!, 0, z!], size: [6 + (i % 2) * 2, 4 + (i % 3) * 1.5, 6], roof: roofs[i]!, wall: i % 2 ? "#fff3e0" : "#f1e4ff" }));
  // Central tower
  const tower: Building = { pos: [28, 0, -26], size: [6, 14, 6], roof: "#ffd23f", wall: "#e0e7ff" };
  buildings.push(tower);

  const platforms: Platform[] = [];
  // Spiral stairs around the tower
  for (let i = 0; i < 11; i++) {
    const a = (i / 11) * Math.PI * 2 * 1.25;
    platforms.push({ pos: [28 + Math.cos(a) * 6, 0.9 + i * 1.2, -26 + Math.sin(a) * 6], size: [3, 0.6, 3] });
  }
  // Floating parkour route to the secret island
  const route: V3[] = [[-24, 1.2, 22], [-28, 2.6, 26], [-31, 4, 30], [-34, 5.4, 34], [-38, 6.8, 37]];
  route.forEach((p) => platforms.push({ pos: p, size: [2.6, 0.5, 2.6] }));
  platforms.push({ pos: [-43, 7.6, 42], size: [8, 0.8, 8] }); // secret island

  const pads: Pad[] = [{ pos: [0, 0, 0] }, { pos: [14, 0, -34] }, { pos: [-36, 0, -30] }];
  const chests: Chest[] = [
    { id: "c1", pos: [-21, 0, 4] }, { id: "c2", pos: [16, 0, 22] }, { id: "c3", pos: [-40, 0, -40] },
    { id: "c4", pos: [40, 0, 30] }, { id: "secret", pos: [-43, 8.4, 42], secret: true },
  ];
  const checkpoints: Checkpoint[] = [
    { id: "start", pos: [0, 0, 8] }, { id: "east", pos: [34, 0, 10] }, { id: "west", pos: [-30, 0, 14] },
    { id: "goal", pos: [28, 14, -26], goal: true },
  ];

  const coins: V3[] = [];
  for (let i = 0; i < 16; i++) { const a = (i / 16) * Math.PI * 2; coins.push([Math.cos(a) * 9, 1, Math.sin(a) * 9]); }
  for (let i = 0; i < 10; i++) coins.push([-40 + i * 8, 1, 40]);
  for (let i = 0; i < 8; i++) coins.push([44, 1, -40 + i * 9]);
  platforms.slice(0, 11).forEach((p) => coins.push([p.pos[0], p.pos[1] + 1.4, p.pos[2]]));
  route.forEach((p) => coins.push([p[0], p[1] + 1.4, p[2]]));
  for (let i = 0; i < 6; i++) coins.push([-41 + (i % 3) * 2, 9, 40 + Math.floor(i / 3) * 3]);
  buildings.slice(0, 6).forEach((b) => coins.push([b.pos[0], b.size[1] + 1.6, b.pos[2]]));

  const trees: Tree[] = [];
  const blocked = (x: number, z: number) => buildings.some((b) => Math.abs(x - b.pos[0]) < b.size[0] / 2 + 2 && Math.abs(z - b.pos[2]) < b.size[2] / 2 + 2) || Math.hypot(x, z) < 12 || Math.hypot(x - 28, z + 26) < 10;
  while (trees.length < 34) {
    const x = (r() * 2 - 1) * (half - 4), z = (r() * 2 - 1) * (half - 4);
    if (!blocked(x, z)) trees.push({ pos: [x, 0, z], scale: 0.8 + r() * 0.7 });
  }

  const boxes: Box[] = [
    ...buildings.map((b) => box(b.pos, b.size)),
    ...platforms.map((p) => box([p.pos[0], p.pos[1] - p.size[1] / 2, p.pos[2]], p.size)),
    ...trees.map((t) => box(t.pos, [0.7 * t.scale, 3 * t.scale, 0.7 * t.scale])),
    ...chests.filter((c) => !c.secret).map((c) => box(c.pos, [1.2, 0.9, 0.9])),
    box([0, 0, -half - 1], [half * 2 + 4, 30, 2]), box([0, 0, half + 1], [half * 2 + 4, 30, 2]),
    box([-half - 1, 0, 0], [2, 30, half * 2 + 4]), box([half + 1, 0, 0], [2, 30, half * 2 + 4]),
  ];
  return { half, buildings, platforms, coins, chests, pads, checkpoints, trees, boxes, spawn: [0, 0, 8] };
}
