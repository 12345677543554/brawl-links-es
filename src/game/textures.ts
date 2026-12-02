import * as THREE from "three";

function canvasTex(size: number, draw: (c: CanvasRenderingContext2D, s: number) => void, repeat: number) {
  const canvas = document.createElement("canvas"); canvas.width = canvas.height = size;
  draw(canvas.getContext("2d")!, size);
  const t = new THREE.CanvasTexture(canvas);
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(repeat, repeat); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  return t;
}
export function groundTexture(a: string, b: string) {
  return canvasTex(256, (c, s) => {
    c.fillStyle = a; c.fillRect(0, 0, s, s);
    c.fillStyle = b; c.fillRect(0, 0, s / 2, s / 2); c.fillRect(s / 2, s / 2, s / 2, s / 2);
    for (let i = 0; i < 900; i++) { c.fillStyle = `rgba(${Math.random() > 0.5 ? "255,255,255" : "0,0,0"},0.06)`; c.fillRect(Math.random() * s, Math.random() * s, 2, 3); }
  }, 28);
}
export function wallTexture(base: string) {
  return canvasTex(128, (c, s) => {
    c.fillStyle = base; c.fillRect(0, 0, s, s);
    c.strokeStyle = "rgba(0,0,0,0.08)"; c.lineWidth = 2;
    for (let y = 0; y < s; y += 16) { c.beginPath(); c.moveTo(0, y); c.lineTo(s, y); c.stroke(); for (let x = (y / 16) % 2 ? 0 : 16; x < s; x += 32) { c.beginPath(); c.moveTo(x, y); c.lineTo(x, y + 16); c.stroke(); } }
    c.fillStyle = "#4aa3df"; c.fillRect(30, 40, 26, 30); c.fillRect(74, 40, 26, 30);
    c.fillStyle = "rgba(255,255,255,0.5)"; c.fillRect(32, 42, 8, 26); c.fillRect(76, 42, 8, 26);
  }, 1);
}
export function pathTexture() {
  return canvasTex(128, (c, s) => {
    c.fillStyle = "#d8c7a0"; c.fillRect(0, 0, s, s);
    for (let i = 0; i < 40; i++) { c.fillStyle = `rgba(120,90,50,${0.08 + Math.random() * 0.1})`; c.beginPath(); c.ellipse(Math.random() * s, Math.random() * s, 6 + Math.random() * 10, 4 + Math.random() * 6, 0, 0, 7); c.fill(); }
  }, 1);
}
