/** Turns the code-drawn pixel art into Phaser textures, on demand, one sheet at a time. */
import type Phaser from 'phaser';
import { Px } from '../art/px.ts';
import { A_SIZE, ANIMAL_ANIMS, ANIMAL_IDS, animalSheet, drawAnimal } from '../art/animals.ts';
import type { AnimalAnim, AnimalId, Look } from '../art/animals.ts';
import { H_SIZE, HUMAN_ANIMS, drawHuman, humanSheet } from '../art/humans.ts';
import { LOOKS } from '../data/looks.ts';
import { ADD_IDS, PROP_ART, SHOT_IDS, drawAdd, drawIcon, drawProp, drawShot } from '../art/things.ts';

export function toCanvas(p: Px): HTMLCanvasElement { const c = document.createElement('canvas'); c.width = p.w; c.height = p.h; c.getContext('2d')!.putImageData(new ImageData(p.rgba(), p.w, p.h), 0, 0); return c; }
const offs = (t: Record<string, readonly [number, number, number]>) => { let n = 0; const o: Record<string, number> = {}; for (const k in t) { o[k] = n; n += t[k][0]; } return o; };
const A_OFF = offs(ANIMAL_ANIMS), H_OFF = offs(HUMAN_ANIMS), ROW = { side: 0, down: 1, up: 2 } as const;
const A_COLS = Object.values(ANIMAL_ANIMS).reduce((n, a) => n + a[0], 0), H_COLS = Object.values(HUMAN_ANIMS).reduce((n, a) => n + a[0], 0);
export const isAnimal = (s: string): s is AnimalId => (ANIMAL_IDS as string[]).includes(s);
export const lookKey = (l?: Look) => `${l?.outfit ?? ''}.${l?.shoes ?? ''}.${l?.hat ?? ''}.${l?.scarf ?? ''}`;

function grid(tx: Phaser.Textures.TextureManager, key: string, cv: HTMLCanvasElement, s: number) { const t = tx.addCanvas(key, cv)!; let n = 0; for (let y = 0; y < cv.height; y += s) for (let x = 0; x < cv.width; x += s) t.add(n++, 0, x, y, s, s); t.setFilter(1); return t; }
export function animalTex(tx: Phaser.Textures.TextureManager, id: AnimalId, look?: Look): string { const key = `a_${id}_${lookKey(look)}`; if (!tx.exists(key)) grid(tx, key, toCanvas(animalSheet(id, look)), A_SIZE); return key; }
export function humanTex(tx: Phaser.Textures.TextureManager, id: string): string { const key = `h_${id}`; if (!tx.exists(key)) grid(tx, key, toCanvas(humanSheet(LOOKS[id] ?? LOOKS.balsan)), H_SIZE); return key; }
export function addTex(tx: Phaser.Textures.TextureManager, id: string): string { const key = `s_${id}`; if (!tx.exists(key)) { const s = new Px(128, 32); for (let f = 0; f < 4; f++) drawAdd(ADD_IDS.includes(id) ? id : 'spirit', f).blit(s, f * 32, 0); grid(tx, key, toCanvas(s), 32); } return key; }
export function propTex(tx: Phaser.Textures.TextureManager, id: string): string { const key = `p_${id}`; if (!tx.exists(key)) tx.addCanvas(key, toCanvas(drawProp(id in PROP_ART ? id : 'crate')))!.setFilter(1); return key; }
export function shotTex(tx: Phaser.Textures.TextureManager, id: string): string { const key = `b_${id}`; if (!tx.exists(key)) tx.addCanvas(key, toCanvas(drawShot(SHOT_IDS.includes(id) ? id : 'spark')))!.setFilter(1); return key; }
/** Frame number in a sheet for an animation at a point in time. */
export function frameOf(animal: boolean, anim: string, at: number, dir: 'side' | 'down' | 'up', rate = 1): number {
  const t = (animal ? ANIMAL_ANIMS : HUMAN_ANIMS) as Record<string, readonly [number, number, number]>, a = t[anim] ? anim : 'idle', [n, fps, loop] = t[a], f = Math.floor(at * fps * rate);
  return ROW[dir] * (animal ? A_COLS : H_COLS) + (animal ? A_OFF : H_OFF)[a] + (loop ? f % n : Math.min(n - 1, f));
}
/** Soft round light and small particles. */
export function makeBasics(tx: Phaser.Textures.TextureManager) {
  const rad = (key: string, s: number, stops: [number, string][]) => { if (tx.exists(key)) return; const c = document.createElement('canvas'); c.width = c.height = s; const g = c.getContext('2d')!, r = g.createRadialGradient(s / 2, s / 2, 0, s / 2, s / 2, s / 2); for (const [a, b] of stops) r.addColorStop(a, b); g.fillStyle = r; g.fillRect(0, 0, s, s); tx.addCanvas(key, c); };
  rad('glow', 128, [[0, 'rgba(255,255,255,.9)'], [0.3, 'rgba(255,255,255,.35)'], [1, 'rgba(255,255,255,0)']]);
  const dot = (key: string, w: number, h: number, f: (g: CanvasRenderingContext2D) => void) => { if (tx.exists(key)) return; const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d')!; g.fillStyle = '#fff'; f(g); tx.addCanvas(key, c)!.setFilter(1); };
  dot('p1', 2, 2, (g) => g.fillRect(0, 0, 2, 2)); dot('p2', 3, 3, (g) => { g.fillRect(1, 0, 1, 3); g.fillRect(0, 1, 3, 1); }); dot('p3', 5, 5, (g) => { g.fillRect(2, 0, 1, 5); g.fillRect(0, 2, 5, 1); g.fillRect(1, 1, 3, 3); });
  dot('puff', 8, 8, (g) => { g.globalAlpha = 0.9; g.fillRect(2, 0, 4, 8); g.fillRect(0, 2, 8, 4); g.fillRect(1, 1, 6, 6); }); dot('leafp', 5, 3, (g) => { g.fillRect(1, 0, 3, 3); g.fillRect(0, 1, 5, 1); }); dot('streak', 12, 1, (g) => g.fillRect(0, 0, 12, 1));
  dot('shadow', 32, 12, (g) => { g.fillStyle = '#0c0618'; for (let y = 0; y < 12; y++) { const w = Math.round(Math.sqrt(1 - ((y - 5.5) / 6) ** 2) * 16); g.fillRect(16 - w, y, w * 2, 1); } });
}

// ---- images for the HTML interface ---------------------------------------------------------------
const urls = new Map<string, string>();
const url = (k: string, f: () => Px, sx = 0, sy: number | 'top' = 0, w = 0, h = 0) => { let u = urls.get(k); if (!u) { const p = f(); let c = toCanvas(p); if (w) { if (sy === 'top') { sy = 0; top: for (let y = 0; y < p.h; y++) for (let x = 0; x < p.w; x++) if (p.get(x, y) >= 0) { sy = Math.max(0, y - 1); break top; } } const d = document.createElement('canvas'); d.width = w; d.height = h; d.getContext('2d')!.drawImage(c, -sx, -sy); c = d; } urls.set(k, (u = c.toDataURL())); } return u; };
export const iconUrl = (id: string) => url('i' + id, () => drawIcon(id));
export const propUrl = (id: string) => url('p' + id, () => drawProp(id));
export const shotUrl = (id: string) => url('b' + id, () => drawShot(id));
export const animalUrl = (id: AnimalId, look?: Look, anim: AnimalAnim = 'idle', f = 0, dir: 'side' | 'down' | 'up' = 'side') => url(`a${id}${lookKey(look)}${anim}${f}${dir}`, () => drawAnimal(id, anim, f, dir, look));
/** Where each animal's face sits in the front view, so portraits frame the head. */
const HEAD: Record<AnimalId, [number, number]> = { temee: [16, 4], moose: [16, 4], bukhun: [16, 10], irves: [16, 16], mazaalai: [16, 14], yangir: [16, 4], tsaabuga: [16, 4], togoruu: [16, 2] };
export const faceUrl = (id: AnimalId, look?: Look) => url(`f${id}${lookKey(look)}`, () => drawAnimal(id, 'idle', 0, 'down', look), HEAD[id][0], HEAD[id][1], 32, 32);
export const humanFace = (id: string) => url('hf' + id, () => drawHuman(LOOKS[id] ?? LOOKS.balsan, 'talk', 1, 'down'), 12, 'top', 24, 24);
