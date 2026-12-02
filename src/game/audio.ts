// Small synthesized sound effects (WebAudio); browser only.
let ctx: AudioContext | null = null;
export function sfx(kind: "coin" | "jump" | "chest" | "level" | "click" | "ability", volume: number) {
  if (volume <= 0 || typeof window === "undefined") return;
  ctx ??= new AudioContext();
  const notes: Record<typeof kind, [number, number, OscillatorType][]> = {
    coin: [[988, 0.06, "square"], [1319, 0.12, "square"]], jump: [[330, 0.12, "triangle"]], click: [[660, 0.05, "triangle"]],
    chest: [[523, 0.1, "triangle"], [659, 0.1, "triangle"], [784, 0.2, "triangle"]], ability: [[220, 0.18, "sawtooth"]],
    level: [[523, 0.12, "square"], [659, 0.12, "square"], [784, 0.12, "square"], [1047, 0.3, "square"]],
  };
  let t = ctx.currentTime;
  for (const [f, d, type] of notes[kind]) {
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.type = type; o.frequency.setValueAtTime(f, t);
    if (kind === "jump") o.frequency.exponentialRampToValueAtTime(660, t + d);
    g.gain.setValueAtTime(0.12 * volume, t); g.gain.exponentialRampToValueAtTime(0.0001, t + d);
    o.connect(g).connect(ctx.destination); o.start(t); o.stop(t + d); t += d * 0.9;
  }
}
