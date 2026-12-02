// Player physics and movement rules. No React or three.js imports.
import type { AbilityId } from "./data";
import type { Box, V3 } from "./world";

export const FEEL = { WALK: 5.2, RUN: 9, CROUCH: 2.4, ACCEL: 14, AIR_ACCEL: 5, GRAVITY: 26, JUMP: 9.4, PAD: 19, SUPER: 17, DASH: 22, GLIDE_FALL: 2.2, RADIUS: 0.4, HEIGHT: 1.6, CROUCH_HEIGHT: 1.05 };

export type Input = { x: number; y: number; jump: boolean; run: boolean; crouch: boolean; ability: boolean };
export type Player = { pos: V3; vel: V3; onGround: boolean; crouch: boolean; airJumps: number; jumpHeld: boolean; abilityHeld: boolean; facing: number; turbo: number; cooldown: number; moving: number; jumps: number; distance: number };

export const newPlayer = (spawn: V3): Player => ({ pos: [...spawn], vel: [0, 0, 0], onGround: true, crouch: false, airJumps: 0, jumpHeld: false, abilityHeld: false, facing: 0, turbo: 0, cooldown: 0, moving: 0, jumps: 0, distance: 0 });

function overlaps(p: V3, h: number, b: Box) {
  const r = FEEL.RADIUS;
  return p[0] + r > b.min[0] && p[0] - r < b.max[0] && p[2] + r > b.min[2] && p[2] - r < b.max[2] && p[1] + h > b.min[1] && p[1] < b.max[1];
}

const maxAirJumps = (a: AbilityId) => (a === "doubleJump" ? 1 : a === "tripleJump" ? 2 : 0);

/** Advance the player one step. `yaw` is the camera yaw: input is camera-relative. Returns events. */
export function stepPlayer(p: Player, input: Input, yaw: number, boxes: Box[], dt: number, ability: AbilityId, speedMul: number) {
  const events: ("jump" | "ability")[] = [];
  p.cooldown = Math.max(0, p.cooldown - dt);
  p.turbo = Math.max(0, p.turbo - dt);
  p.crouch = input.crouch && p.onGround;
  const h = p.crouch ? FEEL.CROUCH_HEIGHT : FEEL.HEIGHT;

  // Camera-relative wish direction
  const fx = -Math.sin(yaw), fz = -Math.cos(yaw), rx = Math.cos(yaw), rz = -Math.sin(yaw);
  let wx = fx * input.y + rx * input.x, wz = fz * input.y + rz * input.x;
  const len = Math.hypot(wx, wz);
  if (len > 1) { wx /= len; wz /= len; }
  let speed = p.crouch ? FEEL.CROUCH : input.run ? FEEL.RUN : FEEL.WALK;
  speed *= speedMul * (p.turbo > 0 ? 1.8 : 1);
  const accel = p.onGround ? FEEL.ACCEL : FEEL.AIR_ACCEL;
  const k = 1 - Math.exp(-accel * dt);
  p.vel[0] += (wx * speed - p.vel[0]) * k;
  p.vel[2] += (wz * speed - p.vel[2]) * k;
  if (len > 0.1) p.facing = Math.atan2(wx, wz);
  p.moving = Math.hypot(p.vel[0], p.vel[2]);

  // Jumps
  if (input.jump && !p.jumpHeld) {
    if (p.onGround) { p.vel[1] = FEEL.JUMP; p.onGround = false; p.jumps++; events.push("jump"); }
    else if (p.airJumps < maxAirJumps(ability)) { p.vel[1] = FEEL.JUMP * 0.9; p.airJumps++; p.jumps++; events.push("jump"); }
  }
  p.jumpHeld = input.jump;

  // Active abilities
  if (input.ability && !p.abilityHeld && p.cooldown === 0) {
    if (ability === "turbo") { p.turbo = 3; p.cooldown = 6; events.push("ability"); }
    else if (ability === "superJump" && p.onGround) { p.vel[1] = FEEL.SUPER; p.onGround = false; p.cooldown = 4; events.push("ability"); }
    else if (ability === "dash") { p.vel[0] = Math.sin(p.facing) * FEEL.DASH; p.vel[2] = Math.cos(p.facing) * FEEL.DASH; p.vel[1] = Math.max(p.vel[1], 3); p.cooldown = 2.5; events.push("ability"); }
  }
  p.abilityHeld = input.ability;

  // Gravity (with glide)
  p.vel[1] -= FEEL.GRAVITY * dt;
  if (ability === "glide" && input.jump && !p.onGround && p.vel[1] < -FEEL.GLIDE_FALL) p.vel[1] = -FEEL.GLIDE_FALL;

  // Move and collide one axis at a time
  const before: V3 = [p.pos[0], p.pos[1], p.pos[2]];
  for (const axis of [0, 2] as const) {
    p.pos[axis] += p.vel[axis] * dt;
    for (const b of boxes) {
      if (!overlaps(p.pos, h, b)) continue;
      // Step up small ledges
      if (b.max[1] - p.pos[1] <= 0.45 && p.onGround) { p.pos[1] = b.max[1]; continue; }
      p.pos[axis] = p.vel[axis] > 0 ? b.min[axis] - FEEL.RADIUS - 1e-3 : b.max[axis] + FEEL.RADIUS + 1e-3;
      p.vel[axis] = 0;
    }
  }
  p.pos[1] += p.vel[1] * dt;
  p.onGround = false;
  if (p.pos[1] <= 0) { p.pos[1] = 0; p.vel[1] = 0; p.onGround = true; }
  for (const b of boxes) {
    if (!overlaps(p.pos, h, b)) continue;
    if (p.vel[1] <= 0 && before[1] >= b.max[1] - 0.05) { p.pos[1] = b.max[1]; p.vel[1] = 0; p.onGround = true; }
    else if (p.vel[1] > 0) { p.pos[1] = b.min[1] - h - 1e-3; p.vel[1] = 0; }
  }
  if (p.onGround) p.airJumps = 0;
  p.distance += Math.hypot(p.pos[0] - before[0], p.pos[2] - before[2]);
  return events;
}

export function launch(p: Player, v = FEEL.PAD) { p.vel[1] = v; p.onGround = false; }
export const dist = (a: V3, b: V3) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
