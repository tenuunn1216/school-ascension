/** Draws one View with Phaser: camera, sprites, floor effects, particles, light and floating text. */
import Phaser from 'phaser';
import type { EntV, HazV, ProjV, View } from '../net/view.ts';
import type { Ev } from '../sim/world.ts';
import { World } from '../sim/world.ts';
import { GUARDIANS } from '../sim/guardians/index.ts';
import { HOUSES } from '../data/houses.ts';
import { FLOORS } from '../data/floors.ts';
import type { Profile } from '../sim/types.ts';
import { done } from '../sim/profile.ts';
import { PROP_ART } from '../art/things.ts';
import { PROPS } from '../data/floors.ts';
import type { AnimalId } from '../art/animals.ts';
import { addTex, animalTex, frameOf, humanTex, isAnimal, makeBasics, propTex, shotTex } from './textures.ts';
import { bakeFloor, bakeMini, css } from './bake.ts';
import { drawHazard } from './hazards.ts';
import { drawArena } from './arenas.ts';
import { mix } from '../art/px.ts';
import { LORE } from '../data/plot.ts';
import { getLang, T as say } from '../lang.ts';
import { TITLES } from '../data/titles.ts';
import { objective } from '../ui/objective.ts';

const T = 32;
export interface Gfx { shake: number; calm: boolean; numbers: boolean; light: boolean; shapes?: boolean; guide?: boolean }
interface Part { x: number; y: number; vx: number; vy: number; z: number; vz: number; g: number; t: number; life: number; c: number; s: number; k: number }
interface Node { s: Phaser.GameObjects.Sprite; sh: Phaser.GameObjects.Image; rf?: Phaser.GameObjects.Sprite; tex: string; seen: number; nm?: Phaser.GameObjects.Image; nmKey?: string; flash: number; bow?: number; au?: Phaser.GameObjects.Image }
const DIRECTED = new Set(['vector', 'dagger', 'feather', 'seed', 'wave', 'shout', 'football', 'shard', 'mirrorshard', 'cart', 'fish']);
const BEAST = new Set(['rider', 'saiga']);
const AMBIENT: Record<string, [number, number]> = { OUT: [0x203050, 0.05], F1: [0x1a1030, 0.2], B1: [0x0a1028, 0.36], F2: [0x0c2018, 0.2], F3: [0x0c1838, 0.2], F4: [0x120628, 0.42] };

export class WorldScene extends Phaser.Scene {
  onTick: (dt: number) => void = () => {}; ready = false; opt: Gfx = { shake: 1, calm: false, numbers: true, light: true }; zoom = 2; cx = 0; cy = 0; vw = 640; vh = 360; mini?: HTMLCanvasElement; stat?: World; t = 0; /** locked target */ lock = 0; private cut = 0; private cutC = 0xffffff;
  private floor = ''; private nodes = new Map<number, Node>(); private shots = new Map<number, Phaser.GameObjects.Image>(); private labels = new Map<number, Phaser.GameObjects.Image>(); private fixed: Phaser.GameObjects.GameObject[] = []; private parts: Part[] = []; private glows: Phaser.GameObjects.Image[] = []; private nums: { o: Phaser.GameObjects.Image; t: number; vx: number; life: number; big: number }[] = []; private chests = new Map<string, Phaser.GameObjects.Image>();
  private under!: Phaser.Textures.CanvasTexture; private over!: Phaser.Textures.CanvasTexture; private dark!: Phaser.Textures.CanvasTexture; private uI!: Phaser.GameObjects.Image; private oI!: Phaser.GameObjects.Image; private dI!: Phaser.GameObjects.Image; private lamps: [number, number, number, number][] = []; private shakeV = 0; private snap = true; private arenaA = 0; private frame = 0; private txtN = 0; private glowSrc!: HTMLCanvasElement;
  constructor() { super('world'); }
  create() { makeBasics(this.textures); this.glowSrc = this.textures.get('glow').getSourceImage() as HTMLCanvasElement; this.resize(); this.scale.on('resize', () => this.resize()); this.ready = true; }
  /** Whole-pixel zoom keeps the art crisp; the visible area stays close to 20 by 12 tiles on every screen. */
  resize() {
    const W = this.scale.width, H = this.scale.height, z = W < H ? W / 430 : Math.min(W / 660, H / 390); this.zoom = z < 2 ? Math.max(1, Math.round(z * 2) / 2) : Math.round(z); this.vw = Math.ceil(W / this.zoom); this.vh = Math.ceil(H / this.zoom);
    for (const k of ['under', 'over', 'dark']) if (this.textures.exists(k)) this.textures.remove(k); this.uI?.destroy(); this.oI?.destroy(); this.dI?.destroy();
    this.under = this.textures.createCanvas('under', this.vw + 4, this.vh + 4)!; this.over = this.textures.createCanvas('over', this.vw + 4, this.vh + 4)!; this.dark = this.textures.createCanvas('dark', Math.ceil(this.vw / 4) + 2, Math.ceil(this.vh / 4) + 2)!; this.under.setFilter(1); this.over.setFilter(1); this.dark.setFilter(0);
    this.uI = this.add.image(0, 0, 'under').setOrigin(0).setDepth(-500); this.oI = this.add.image(0, 0, 'over').setOrigin(0).setDepth(80000); this.dI = this.add.image(0, 0, 'dark').setOrigin(0).setDepth(60000).setScale(4); this.snap = true; for (const n of this.nodes.values()) { n.nm?.destroy(); n.nm = undefined; n.nmKey = undefined; }
  }
  update(_t: number, ms: number) { this.onTick(Math.min(0.1, ms / 1000)); }
  toScreen(x: number, y: number): [number, number] { const d = this.zoom / (window.devicePixelRatio > 1 ? Math.min(2, window.devicePixelRatio) : 1); return [(x - this.cx + this.vw / 2) * d, (y - this.cy + this.vh / 2) * d]; }
  toWorld(sx: number, sy: number): [number, number] { const d = this.zoom / (window.devicePixelRatio > 1 ? Math.min(2, window.devicePixelRatio) : 1); return [sx / d + this.cx - this.vw / 2, sy / d + this.cy - this.vh / 2]; }
  clear() { for (const n of this.nodes.values()) this.drop(n); this.nodes.clear(); for (const m of [this.shots, this.labels]) { for (const o of m.values()) o.destroy(); m.clear(); } for (const o of this.fixed) o.destroy(); this.fixed = []; this.chests.clear(); for (const n of this.nums) n.o.destroy(); this.nums = []; this.parts = []; this.floor = ''; }
  private drop(n: Node) { n.s.destroy(); n.sh.destroy(); n.rf?.destroy(); n.nm?.destroy(); n.au?.destroy(); }

  private build(id: string) {
    this.clear(); this.floor = id; const w = (this.stat = new World(id)), key = `floor_${id}`; if (!this.textures.exists(key)) this.textures.addCanvas(key, bakeFloor(w))!.setFilter(1); this.mini = bakeMini(w); this.lamps = []; const F = this.fixed; F.push(this.add.image(0, 0, key).setOrigin(0).setDepth(-1000));
    const light = (x: number, y: number, r: number, c: number, a: number) => { this.lamps.push([x, y, r, c]); F.push(this.add.image(x, y, 'glow').setBlendMode(Phaser.BlendModes.ADD).setTint(c).setAlpha(a).setScale(r / 64).setDepth(-400)); };
    for (const s of w.f.stairs) { if (w.f.id === 'OUT') F.push(this.add.image(s.x * T, s.y * T + 8, propTex(this.textures, 'doors')).setOrigin(0, 1).setDepth(-690)); else F.push(this.add.image(s.x * T, (s.y + (s.to === 'OUT' ? 1 : 0)) * T, propTex(this.textures, s.to === 'OUT' ? 'mat' : s.up ? 'stairs' : 'stairsdown')).setOrigin(0).setDepth(-900)); light((s.x + 1) * T, (s.y + 1) * T, 90, s.up ? 0xffe2a0 : 0x9ac0ff, 0.35); }
    for (const [p, x, y] of w.props) {
      const [pw, ph] = PROP_ART[p] ?? PROP_ART.crate, d = PROPS[p], flat = p === 'rug' || p === 'mat', wall = d[3], X = x * T + (d[0] * T) / 2, Y = wall ? (y + 1) * T - 7 : (y + d[1]) * T - 1;
      if (!flat && !wall) F.push(this.add.image(X, Y - 2, 'shadow').setAlpha(0.35).setScale((pw + 4) / 32, 1).setDepth(-450));
      F.push(this.add.image(X, flat ? y * T : Y, propTex(this.textures, p)).setOrigin(0.5, flat ? 0 : 1).setDepth(flat ? -850 : wall ? -700 : Y - 4)); if (p === 'lamp') light(X, Y - 44, 110, w.f.light, 0.4); if (p === 'window') { light(X, Y + 22, 90, f3(id), 0.26); } if (p === 'pc') light(X, Y - 34, 46, 0x2ee6a8, 0.3); if (p === 'vend') light(X, Y - 30, 50, 0xff9aa0, 0.28); if (p === 'crownstand' || p === 'throne') light(X, Y - 30, 96, 0xffd04a, 0.5); void ph;
    }
    for (const c of w.f.chests) { const i = this.add.image((c.x + 0.5) * T, (c.y + 1) * T, propTex(this.textures, 'chest')).setOrigin(0.5, 1).setDepth((c.y + 1) * T - 4); this.chests.set(c.id, i); F.push(i); }
    if (id === 'F2') { const r = w.f.rooms.find((q) => q.id === 'z3')!; for (const dx of [-70, 0, 70]) { const X = (r.x + r.w / 2) * T + dx, Y = (r.y + 5) * T; F.push(this.add.image(X, Y, propTex(this.textures, 'crownstand')).setTint([0x9ac0ff, 0xffd04a, 0xd89af0][dx / 70 + 1]).setOrigin(0.5, 1).setDepth(Y)); light(X, Y - 30, 60, [0x9ac0ff, 0xffd04a, 0xd89af0][dx / 70 + 1], 0.5); } }
    this.snap = true;
  }
  get solid() { return this.stat; }

  // ---- text as textures: crisp at any zoom, reused, tinted cheaply ----------------------------
  private txt(s: string, size: number, o: { script?: boolean; plate?: boolean; col?: string; wrap?: number; weight?: string } = {}): string {
    const key = `t_${s}_${size}_${o.script ? 1 : 0}${o.plate ? 1 : 0}${o.col ?? ''}_${this.zoom}`; if (this.textures.exists(key)) return key; if (this.txtN++ > 700) { this.txtN = 0; for (const k of this.textures.getTextureKeys()) if (k.startsWith('t_') && ![...this.labels.values(), ...this.shots.values(), ...this.nums.map((n) => n.o), ...[...this.nodes.values()].map((n) => n.nm)].some((i) => i?.texture.key === k)) this.textures.remove(k); }
    const z = this.zoom, px = size * z, c = document.createElement('canvas'), g = c.getContext('2d')!, font = o.script ? `${px}px "Noto Sans Mongolian"` : o.plate ? `700 ${px}px "Nunito Sans", sans-serif` : `${o.weight ?? ''} ${px}px "Pixelify Sans", "Nunito Sans", monospace`.replace(getLang() === 'mn' && !o.script ? '"Pixelify Sans", ' : '\u0000', ''); g.font = font; let lines = [s];
    if (o.wrap && !o.script) { lines = []; let l = ''; for (const w of s.split(' ')) { if (l && g.measureText(l + ' ' + w).width > o.wrap * z) { lines.push(l); l = w; } else l = l ? l + ' ' + w : w; } lines.push(l); }
    const W = Math.max(...lines.map((l) => g.measureText(l).width)), lh = px * 1.14, p = (o.plate ? 4 : 2) * z; c.width = Math.ceil(W + p * 2); c.height = Math.ceil(lh * lines.length + p * 1.6); g.font = font; g.textBaseline = 'middle'; g.textAlign = 'center';
    if (o.plate) { g.fillStyle = 'rgba(24,14,44,.9)'; g.fillRect(z, 0, c.width - 2 * z, c.height); g.fillRect(0, z, c.width, c.height - 2 * z); g.fillStyle = o.col ?? '#fff6e0'; }
    lines.forEach((l, i) => { const y = p * 0.8 + lh * (i + 0.5); if (!o.plate) { g.lineWidth = 3 * z; g.lineJoin = 'round'; g.strokeStyle = '#180c28'; g.strokeText(l, c.width / 2, y); g.fillStyle = o.col ?? '#fff'; } g.fillText(l, c.width / 2, y); });
    let out = c; if (o.script) { out = document.createElement('canvas'); out.width = c.height; out.height = c.width; const q = out.getContext('2d')!; q.translate(out.width, 0); q.rotate(Math.PI / 2); q.drawImage(c, 0, 0); } this.textures.addCanvas(key, out)!.setFilter(0); return key;
  }
  num(x: number, y: number, s: string, c: number, big = 1) { if (this.nums.length > 60) { const n = this.nums.shift()!; n.o.destroy(); } const o = this.add.image(x, y, this.txt(s, big > 1 ? 15 : 11)).setTint(c).setDepth(90000); this.nums.push({ o, t: 0, vx: (Math.random() - 0.5) * 24, life: big > 1 ? 1.05 : 0.8, big }); }
  burst(x: number, y: number, n: number, c: number | number[], o: { v?: number; up?: number; g?: number; life?: number; s?: number; z?: number; a?: number; arc?: number; k?: number } = {}) {
    for (let i = 0; i < n && this.parts.length < 650; i++) { const a = o.a !== undefined ? o.a + (Math.random() - 0.5) * (o.arc ?? 1) : Math.random() * 6.283, v = (o.v ?? 70) * (0.3 + Math.random() * 0.8); this.parts.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v * 0.8, z: o.z ?? 8, vz: (o.up ?? 50) * (0.4 + Math.random() * 0.8), g: o.g ?? 160, t: 0, life: (o.life ?? 0.5) * (0.6 + Math.random() * 0.7), c: Array.isArray(c) ? c[(Math.random() * c.length) | 0] : c, s: o.s ?? 2, k: o.k ?? 1 }); }
  }
  kick(v: number) { this.shakeV = Math.max(this.shakeV, v * this.opt.shake * (this.opt.calm ? 0.35 : 1)); }

  /** World events become particles, numbers and camera kicks. Sounds and messages are handled by the app. */
  private nextBeat = 0;
  /** Falling confetti and coloured rings on the beat, everywhere the camera looks. */
  private disco(v: View, L: number, U: number, dt: number) {
    const C = [0xff8ad0, 0xffe27a, 0x8ad8ff, 0xa0f0b0, 0xb88aff, 0xffffff]; if (!this.opt.calm && this.parts.length < 420 && v.show!.t < v.show!.dur - 1) for (let i = 0; i < Math.ceil(dt * 70); i++) if (Math.random() < dt * 70) this.parts.push({ x: L + Math.random() * this.vw, y: U + Math.random() * this.vh, vx: (Math.random() - 0.5) * 40, vy: 8, z: 90 + Math.random() * 60, vz: -30, g: 24, t: 0, life: 1.7, c: C[(Math.random() * 6) | 0], s: 3, k: 0 });
    if (v.show!.t > this.nextBeat || v.show!.t < this.nextBeat - 2) { this.nextBeat = v.show!.t + 0.909; const d = v.ents.filter((e) => e.s === 'dance'); if (d.length) { const e = d[(Math.random() * d.length) | 0]; this.ring(e.x, e.y, C[(Math.random() * 5) | 0], 1.6); if (!this.opt.calm) this.burst(e.x, e.y, 10, C, { v: 90, up: 120, life: 0.9, s: 3 }); } }
  }
  event(e: Ev) {
    const x = e.x ?? 0, y = e.y ?? 0;
    switch (e.e) {
      case 'num': if (this.opt.numbers) { const s = e.s === 'DODGE' ? 'Dodge!' : e.s === '+' ? `+${e.v}` : e.s === 's' ? `(${e.v})` : e.s && e.s !== '!' ? e.s : `${e.v}${e.s === '!' ? '!' : ''}`; this.num(x, y, /[a-z]/.test(s) ? say(s) : s, e.c ?? 0xffffff, e.s === '!' ? 2 : 1); } break;
      case 'hit': { const c = { phys: [0xffffff, 0xffe2a8], know: [0x8ad8ff, 0xffffff], psy: [0xd89af0, 0xff9ad8], elem: [0xffb05a, 0xffe07a], digi: [0x2ee6a8, 0xc8ffe8], true: [0xff8ad0, 0xffffff] }[e.s ?? 'phys'] ?? [0xffffff]; this.burst(x, y, 5 + Math.round((e.v ?? 0) * 12), c, { v: 110, up: 60, s: 2 }); if ((e.v ?? 0) > 0.5) this.kick(2 + (e.v ?? 0) * 3); const n = this.nodes.get(e.id ?? -1); if (n) n.flash = 0.09; break; }
      case 'perfect': this.ring(x, y, 0xa0f0d8, 1.5); this.burst(x, y - 14, 18, [0xa0f0d8, 0xffffff], { v: 130, up: 40, g: 20, life: 0.4 }); break;
      case 'combo': this.ring(x, y, e.c ?? 0xffffff, 1.8); this.ring(x, y, 0xffffff, 1.1); this.num(x, y - 58, say(e.s ?? ''), 0xffe27a, 2); this.burst(x, y - 10, 26, [e.c ?? 0xffffff, 0xffffff], { v: 150, up: 70 }); break;
      case 'party': this.burst(x, y - 10, 160, [0xff8ad0, 0xffe27a, 0x8ad8ff, 0xa0f0b0, 0xffffff], { v: 240, up: 260, life: 2, s: 3 }); for (let i = 1; i < 5; i++) this.ring(x, y, [0xff8ad0, 0xffe27a, 0x8ad8ff, 0xa0f0b0][i - 1], i); break;
      case 'warp': this.cut = 1; this.cutC = 0xb88aff; this.kick(10); break;
      case 'ivy': if (e.v === 0) { this.burst(x, y - 30, 200, [0xffd04a, 0xb88aff, 0xffffff], { v: 260, up: 240, life: 2.2, s: 3 }); for (let i = 1; i < 6; i++) this.ring(x, y, i % 2 ? 0xffd04a : 0xffffff, i); } break;
      case 'shake': this.kick(e.v ?? 3); break;
      case 'poof': this.burst(x, y - 6, 16, [0xf4f0e8, 0xd8c8f0, e.c ?? 0xffffff], { v: 60, up: 40, g: 40, s: 3, life: 0.6 }); break;
      case 'right': this.burst(x, y - 20, 22, [0xffe27a, 0xa0f0d8, 0xffffff], { v: 80, up: 110, life: 0.9 }); this.ring(x, y, 0xa0f0d8); break;
      case 'wrong': this.burst(x, y - 20, 12, [0xff7a7a, 0x8a3a5a], { v: 60, up: 40 }); break;
      case 'level': case 'crown': this.burst(x, y - 10, 50, [0xffe27a, 0xffffff, 0xffb05a], { v: 130, up: 170, life: 1.2, s: 3 }); this.ring(x, y, 0xffe27a); this.ring(x, y, 0xffffff, 1.6); break;
      case 'phase': { const n = this.nodes.get(e.id ?? -1); if (n) { this.ring(n.s.x, n.s.y, 0xff6a8a, 2.6); this.burst(n.s.x, n.s.y, 40, [0xff6a8a, 0xffd04a], { v: 190, up: 80, life: 0.9, s: 3 }); } this.kick(8); break; }
      case 'ability': { if (e.v === 2) { this.ring(x, y, 0xffffff, 2); this.kick(5); } else this.ring(x, y, 0xffe27a, 0.8); break; }
      case 'cast': this.ring(x, y, e.c ?? 0xffffff, e.s === 'r' ? 2 : 1); this.burst(x, y, e.s === 'r' ? 34 : 14, [e.c ?? 0xffffff, 0xffffff], { v: 100, up: 90 }); if (e.s === 'r') { this.cut = 1; this.cutC = e.c ?? 0xffffff; this.kick(6); } break;
      case 'win': { const n = this.nodes.get(e.id ?? -1); if (n) this.burst(n.s.x, n.s.y - 30, 70, [0xffe27a, 0xff8a9a, 0x8ad8ff, 0xa0f0b0], { v: 160, up: 220, life: 1.6, s: 3 }); break; }
      case 'script': { const o = this.add.image(x, y, this.txt(e.s ?? '', 34, { script: true, col: '#ffe8b0' })).setScale(1 / this.zoom).setDepth(90001); this.tweens.add({ targets: o, y: y - 26, alpha: { from: 1, to: 0 }, scale: 1.5 / this.zoom, duration: 1500, onComplete: () => o.destroy() }); break; }
      case 'graph': { const o = this.add.graphics().setDepth(85000); o.lineStyle(2, 0xffd08a, 1); const a = e.v ?? 0; for (let i = 0; i < 60; i++) { const u = i * 7, v = e.s === 'sin' ? Math.sin(u / 34) * 44 : e.s === 'line' ? 0 : ((u / 34) ** 2) * 2 - 20, X = x + Math.cos(a) * u - Math.sin(a) * v, Y = y + Math.sin(a) * u + Math.cos(a) * v; i ? o.lineTo(X, Y) : o.moveTo(X, Y); } o.strokePath(); this.tweens.add({ targets: o, alpha: 0, duration: 1100, onComplete: () => o.destroy() }); break; }
      case 'finalphase': this.kick(12); break;
      case 'fx': switch (e.s) {
        case 'dash': { const n = this.nodes.get(e.id ?? -1); if (n) for (let i = 0; i < 4; i++) this.time.delayedCall(i * 45, () => { if (!n.s.active) return; const g = this.add.image(n.s.x, n.s.y, n.s.texture.key, n.s.frame.name).setOrigin(n.s.originX, n.s.originY).setFlipX(n.s.flipX).setScale(n.s.scaleX, n.s.scaleY).setAlpha(0.45).setTint(0x9ad8ff).setDepth(n.s.depth - 1); this.tweens.add({ targets: g, alpha: 0, duration: 260, onComplete: () => g.destroy() }); }); this.burst(x, y, 8, 0xe8dcc8, { v: 60, up: 20, g: 30, a: (e.v ?? 0) + Math.PI, arc: 1.2, z: 1 }); break; }
        case 'finish': this.ring(x, y, e.c ?? 0xffffff, 1.1); this.burst(x, y, 20, [0xffffff, e.c ?? 0xffe27a, 0xffe27a], { v: 190, up: 50, life: 0.45, s: 3 }); this.kick(3.5); break;
        case 'shieldup': this.ring(x, y, 0x9ac0ff, 0.7); break; case 'shieldbreak': this.burst(x, y - 14, 20, [0x9ac0ff, 0xffffff], { v: 130, s: 3 }); this.kick(3); break; case 'fizz': this.burst(x, y, 4, e.c ?? 0xffffff, { v: 50, up: 20, life: 0.3 }); break; case 'bounce': this.burst(x, y, 5, 0xffffff, { v: 70, life: 0.25 }); break;
        case 'revive': case 'will': case 'item': this.burst(x, y, 30, e.s === 'will' ? [0xffd04a, 0xff8a3a] : [0x7ae0a0, 0xffffff], { v: 60, up: 130, g: 20, life: 1 }); this.ring(x, y, e.s === 'will' ? 0xffd04a : 0x7ae0a0, 1.2); break; case 'interrupt': this.num(x, y, say('Interrupted!'), 0xffe27a, 2); break; case 'open': this.num(x, y - 52, say('Opening!'), 0xffe27a, 2); this.ring(x, y, 0xffe27a, 1.2); break;
        case 'counter': this.num(x, y - 50, say('Counter!'), 0xff8a7a, 2); break; case 'vanish': this.burst(x, y - 14, 24, [0xd89af0, 0xffffff], { v: 70, up: 60, g: 10, life: 0.7 }); break; case 'react': this.burst(x, y, 60, [0xff8ab0, 0xffe08a, 0x8ac8ff], { v: 220, up: 120, life: 0.9, s: 3 }); this.ring(x, y, 0xffffff, 2.4); break; case 'glitch': this.burst(x, y, 40, [0x2ee6a8, 0xffffff, 0xff4a8a], { v: 200, up: 10, g: 0, life: 0.4, s: 4 }); break;
        case 'link': { const n = this.nodes.get(e.id ?? -1); if (n) for (let i = 0; i < 10; i++) this.burst(x + ((n.s.x - x) * i) / 10, y + ((n.s.y - y) * i) / 10, 1, 0x7ae0a0, { v: 5, up: 10, life: 0.5 }); break; } case 'padend': this.ring(x, y, 0xa0f0d8, 1.4); this.burst(x, y, 20, [0xa0f0d8, 0xffe27a], { up: 120 }); break; case 'chest': this.burst(x, y, 36, [0xffd04a, 0xffffff], { up: 150, life: 1 }); break; case 'rune': case 'charge': this.ring(x, y, 0xffe2a8, 1.2); break; default: this.burst(x, y, 12, e.c ?? 0xffffff, { v: e.v ?? 60 });
      } break;
    }
  }
  private rings: { x: number; y: number; c: number; k: number; t: number }[] = [];
  ring(x: number, y: number, c: number, k = 1) { if (this.rings.length < 24) this.rings.push({ x, y, c, k, t: 0 }); }

  draw(v: View, P: Profile, dt: number, aim: [number, number]) {
    if (!this.ready) return; this.frame++; this.t += dt; if (this.floor !== v.fl) this.build(v.fl); const t = this.t, me = v.ents.find((e) => e.id === v.me.id);
    // ---- camera
    if (me) { const r = v.enc?.room, look = v.enc ? 0.1 : 0.05, W = this.stat!.w * T, H = this.stat!.h * T; let gx = me.x + aim[0] * look * 260, gy = me.y - 16 + aim[1] * look * 200; const lim = (g: number, lo: number, hi: number, s: number) => (hi - lo <= s ? (lo + hi) / 2 : Math.max(lo + s / 2, Math.min(hi - s / 2, g))); if (r) { gx = lim(gx, r.x - 70, r.x + r.w + 70, this.vw); gy = lim(gy, r.y - 96, r.y + r.h + 96, this.vh); } else { gx = lim(gx, 0, W, this.vw); gy = lim(gy, 0, H, this.vh); } const k = this.snap ? 1 : 1 - Math.exp(-dt * 7); this.cx += (gx - this.cx) * k; this.cy += (gy - this.cy) * k; if (Math.hypot(gx - this.cx, gy - this.cy) > 500) { this.cx = gx; this.cy = gy; } this.snap = false; }
    this.shakeV *= Math.exp(-dt * 9); const sx = this.shakeV > 0.2 ? (Math.random() - 0.5) * this.shakeV * 1.6 : 0, sy = this.shakeV > 0.2 ? (Math.random() - 0.5) * this.shakeV * 1.6 : 0, z = this.zoom, cam = this.cameras.main, X = Math.round((this.cx + sx) * z) / z, Y = Math.round((this.cy + sy) * z) / z; cam.setZoom(z); cam.centerOn(X, Y);
    const L = Math.floor(X - this.vw / 2) - 1, U = Math.floor(Y - this.vh / 2) - 1;
    // ---- entities
    for (const e of v.ents) this.ent(e, v, P, dt);
    if (v.show?.k === 'party' && dt > 0) this.disco(v, L, U, dt);
    for (const [id, n] of this.nodes) if (n.seen !== this.frame) { this.drop(n); this.nodes.delete(id); }
    for (const [id, i] of this.chests) { const open = !!P.flags[id], c = FLOORS[v.fl].chests.find((q) => q.id === id)!; i.setTexture(propTex(this.textures, open ? 'chestopen' : 'chest')); i.setAlpha(c.hidden && !open ? (me && Math.hypot(i.x - me.x, i.y - me.y) < 120 ? 1 : 0.55) : 1); }
    // ---- floor effects
    const g = this.under.context; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, this.under.width, this.under.height); g.translate(-L, -U);
    if (v.enc) { const r = v.enc.room; this.arenaA = Math.min(1, this.arenaA + dt * 3); if (v.enc.arena) drawArena(g, v.enc.arena.style, r, v.enc.arena.t, v.enc.arena.dur - v.enc.arena.t); if (!v.enc.over) { g.strokeStyle = css(v.enc.fin ? 0xffe8a0 : 0xff9a7a, 0.5 + 0.2 * Math.sin(t * 3)); g.lineWidth = 2; g.setLineDash([10, 8]); g.lineDashOffset = -t * 18; g.strokeRect(r.x + 2, r.y + 2, r.w - 4, r.h - 4); g.setLineDash([]); } } else this.arenaA = 0;
    const vis = (h: HazV) => h.x + h.r + h.len > L && h.x - h.r - h.len < L + this.vw + 2 && h.y + h.r + h.len > U && h.y - h.r - h.len < U + this.vh + 2;
    if (me && !me.dn) { const c = HOUSES[me.sp as AnimalId].accent; g.strokeStyle = css(c, 0.9); g.lineWidth = 1.5; g.beginPath(); g.ellipse(me.x, me.y + 1, 15, 7, 0, 0, 6.283); g.stroke(); const a = Math.atan2(aim[1], aim[0]); g.fillStyle = css(mix(c, 0xffffff, 0.5)); g.beginPath(); for (const [d, q] of [[26, 0], [19, 0.24], [19, -0.24]] as const) g.lineTo(me.x + Math.cos(a + q) * d, me.y + Math.sin(a + q) * d * 0.8); g.fill(); }
    const lk = this.lock ? v.ents.find((e) => e.id === this.lock) : undefined; if (lk) { const R = 19 + Math.sin(t * 5) * 1.5; g.save(); g.translate(lk.x, lk.y); g.scale(1, 0.55); g.rotate(t * 0.9); g.lineWidth = 3; for (let i = 0; i < 4; i++) { g.rotate(Math.PI / 2); g.strokeStyle = '#180c28'; g.lineWidth = 6; g.beginPath(); g.arc(0, 0, R, 0.25, 1.3); g.stroke(); g.strokeStyle = '#ffe27a'; g.lineWidth = 3; g.beginPath(); g.arc(0, 0, R, 0.25, 1.3); g.stroke(); } g.restore(); }
    if (!v.enc) this.finds(g, v, P, t, me);
    for (const h of v.haz) if (vis(h) && h.st !== 'pad') drawHazard(g, h, h.tm === v.enc?.me, t, this.opt.calm); for (const h of v.haz) if (h.st === 'pad') drawHazard(g, h, false, t, this.opt.calm);
    if (this.opt.shapes) for (const h of v.haz) if (vis(h) && h.dm && h.tm !== (v.enc?.me ?? 0) && h.tm !== 2) { g.strokeStyle = '#fff'; g.lineWidth = 3; g.setLineDash([4, 5]); g.beginPath(); if (h.sh === 'c' || h.sh === 'r') g.ellipse(h.x, h.y, h.r, h.r, 0, 0, 6.283); else if (h.sh === 'b') g.rect(h.x - h.w / 2, h.y - h.len / 2, h.w, h.len); else if (h.sh === 'k') { g.moveTo(h.x, h.y); g.arc(h.x, h.y, h.r, h.a - h.arc / 2, h.a + h.arc / 2); g.closePath(); } else { const c = Math.cos(h.a), s = Math.sin(h.a), q = h.w / 2; g.moveTo(h.x - s * q, h.y + c * q); g.lineTo(h.x - s * q + c * h.len, h.y + c * q + s * h.len); g.lineTo(h.x + s * q + c * h.len, h.y - c * q + s * h.len); g.lineTo(h.x + s * q, h.y - c * q); g.closePath(); } g.stroke(); g.setLineDash([]); }
    for (const r of this.rings) { r.t += dt; const p = r.t / 0.5; g.strokeStyle = css(r.c, 1 - p); g.lineWidth = 4 * (1 - p) + 0.5; g.beginPath(); g.ellipse(r.x, r.y, 60 * r.k * p + 4, 40 * r.k * p + 3, 0, 0, 6.283); g.stroke(); } this.rings = this.rings.filter((r) => r.t < 0.5);
    this.under.refresh(); this.uI.setPosition(L, U);
    this.label(v); this.projectiles(v, dt);
    // ---- bars, markers and particles above everyone
    const o = this.over.context; o.setTransform(1, 0, 0, 1, 0, 0); o.clearRect(0, 0, this.over.width, this.over.height); o.translate(-L, -U);
    for (const p of this.parts) { p.t += dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vz -= p.g * dt; p.z += p.vz * dt; if (p.z < 0) { p.z = 0; p.vz *= -0.3; p.vx *= 0.6; p.vy *= 0.6; } const a = 1 - p.t / p.life; if (a <= 0) continue; o.fillStyle = css(p.c, Math.min(1, a * 1.6)); const s = Math.max(1, Math.round(p.s * (0.5 + a * 0.6))); o.fillRect(Math.round(p.x), Math.round(p.y - p.z), s, s); } this.parts = this.parts.filter((p) => p.t < p.life);
    for (const e of v.ents) this.bars(o, e, v, P, t);
    if (this.cut > 0 && !this.opt.calm) { this.cut -= dt * 2.6; const k = Math.max(0, this.cut); o.save(); o.translate(L + this.vw / 2, U + this.vh / 2); o.rotate(-0.12); o.fillStyle = css(this.cutC, 0.35 * k); o.fillRect(-this.vw, -36 * k, this.vw * 2, 72 * k); o.fillStyle = css(0xffffff, 0.6 * k); o.fillRect(-this.vw, -38 * k, this.vw * 2, 2); o.fillRect(-this.vw, 36 * k, this.vw * 2, 2); o.restore(); }
    this.over.refresh(); this.oI.setPosition(L, U);
    for (const n of this.nums) { n.t += dt; const p = n.t / n.life; n.o.y -= dt * 46 * (1 - p); n.o.x += n.vx * dt; n.o.setAlpha(p > 0.6 ? (1 - p) / 0.4 : 1).setScale(((n.big > 1 ? 1.25 - Math.min(0.25, p * 2) : 1 + Math.max(0, 0.25 - p * 2)) * 1) / z); if (p >= 1) n.o.destroy(); } this.nums = this.nums.filter((n) => n.t < n.life);
    this.lighting(v, L, U, me);
  }
  private ent(e: EntV, v: View, P: Profile, dt: number) {
    const A = isAnimal(e.sp), add = e.k === 'add' && !GUARDIANS[e.sp], key = A ? animalTex(this.textures, e.sp as AnimalId, e.look) : add ? addTex(this.textures, e.sp) : humanTex(this.textures, e.sp); let n = this.nodes.get(e.id);
    if (!n) { n = { s: this.add.sprite(0, 0, key, 0), sh: this.add.image(0, 0, 'shadow').setDepth(-420), tex: key, seen: 0, flash: 0 }; if (v.fl === 'F3' || v.fl === 'F4') n.rf = this.add.sprite(0, 0, key, 0).setFlipY(true).setAlpha(v.fl === 'F3' ? 0.17 : 0.1).setDepth(-460); this.nodes.set(e.id, n); }
    if (n.tex !== key) { n.s.setTexture(key, 0); n.rf?.setTexture(key, 0); n.tex = key; } n.seen = this.frame; n.flash -= dt;
    const fr = add ? Math.floor(this.t * 7 + e.id) % 4 : frameOf(A, e.an, e.at, e.d), oy = add ? 30 / 32 : A ? 60 / 64 : 46 / 48, flip = add ? Math.cos(e.a) < 0 : e.d === 'side' && !!e.f, sc = e.sc, has = (k: string) => e.st.some((s) => s[0] === k);
    const bob = e.s === 'cast' && !A ? Math.sin(this.t * 22) * 0.4 : 0; n.s.setFrame(fr).setOrigin(0.5, oy).setPosition(e.x + bob, e.y - e.z).setFlipX(flip).setScale(sc).setDepth(e.y + (e.k === 'player' ? 0.3 : 0)); n.sh.setPosition(e.x, e.y).setScale((sc * (A ? 1.15 : add ? 0.7 : 0.95) * (e.r > 13 ? 1.25 : 1)) / (1 + e.z / 60), sc).setAlpha(0.42);
    n.rf?.setFrame(fr).setOrigin(0.5, 1 - oy).setPosition(e.x, e.y + 1 + e.z).setFlipX(flip).setScale(sc);
    let al = has('hide') ? (e.id === v.me.id ? 0.5 : 0.18) : 1; if (has('inv')) al *= 0.6 + 0.4 * Math.sin(this.t * 26); if (e.sp === 'spirit' || e.sp === 'saigaspirit') al *= 0.8; n.s.setAlpha(al);
    if (n.flash > 0 && !this.opt.calm) n.s.setTintFill(0xffffff); else { const c = has('freeze') ? 0xa8dcff : has('burn') ? 0xffc09a : has('confuse') ? 0xe8c0ff : has('giant') ? 0xffdcb0 : e.k === 'add' && e.tint ? e.tint : 0xffffff; n.s.clearTint(); if (c !== 0xffffff) n.s.setTint(c); }
    // dancing, bowing and the glow of someone who has passed the last examination
    if (e.s === 'dance' && !this.opt.calm) { const q = Math.sin(v.t * 6.9 + e.id * 1.3), m = v.show?.k === 'party' ? Math.floor(v.show.t / 4.4) % 4 : 0; n.s.setRotation(m === 2 && e.z > 3 ? v.t * 7 + e.id : q * 0.28).setScale(sc * (1 + q * 0.09), sc * (1 - q * 0.09)); }
    else if (e.s === 'bow' || n.bow) { n.bow = Math.max(0, Math.min(1, (n.bow ?? 0) + (e.s === 'bow' ? dt * 1.6 : -dt * 3))); const k = n.bow * n.bow * (3 - 2 * n.bow); n.s.setRotation((flip ? -1 : 1) * 0.42 * k * (e.d === 'side' ? 1 : 0.12)).setScale(sc, sc * (1 - 0.16 * k)); } else if (n.s.rotation) n.s.setRotation(0);
    const gold = e.look?.hat === 'laurel' && e.k === 'player', dread = e.sp === 'examiner' && e.s !== 'surrender'; if (gold || dread) { n.au ??= this.add.image(0, 0, 'glow').setBlendMode(Phaser.BlendModes.ADD); const p = 0.5 + 0.5 * Math.sin(this.t * 3); n.au.setVisible(true).setPosition(e.x, e.y - 22 * sc - e.z).setDepth(e.y - 0.5).setTint(dread ? (e.ph > 2 ? 0xffb04a : 0xb88aff) : 0xffd04a).setScale((dread ? 1.5 + e.ph * 0.16 : 0.62) + p * 0.12).setAlpha(dread ? 0.6 : 0.42); if (!this.opt.calm) for (let i = 0; i < (dread ? 3 : 1); i++) if (Math.random() < dt * (dread ? 40 : 12)) { const a = this.t * 2.4 + (i / 3) * 6.283, R = dread ? 34 : 18; this.burst(e.x + Math.cos(a) * R, e.y + Math.sin(a) * R * 0.45, 1, dread ? [0xffd04a, 0xb88aff, 0xffffff] : [0xffd04a, 0xffffff], { v: 3, up: dread ? 60 : 34, g: -10, z: dread ? 24 : 6, life: 0.9 }); } } else n.au?.setVisible(false);
    if (e.an === 'run' && Math.random() < dt * 14) this.burst(e.x, e.y, 1, 0xe8dcc8, { v: 16, up: 18, g: 20, z: 1, life: 0.4 });
    // names for classmates, and for staff when you are close
    const me = v.ents.find((q) => q.id === v.me.id), ti = e.ti && TITLES[e.ti], show = v.show?.k === 'rite' && e.k !== 'player' ? false : e.k === 'player' ? e.id !== v.me.id || (!!ti && !v.enc) : (e.k === 'guardian' && !e.enc || e.k === 'npc' && !!e.look) && !!me && Math.hypot(me.x - e.x, me.y - e.y) < 120; if (show) { const k = (e.k === 'player' ? e.n : say(e.n)) + (e.k === 'player' ? ` ${e.lvl}` : '') + (ti ? ` · ${say(`⟦${ti.t}⟧`)}` : ''); if (n.nmKey !== k) { n.nm?.destroy(); n.nm = this.add.image(0, 0, this.txt(k, 9, { plate: true, col: ti ? ti.c : e.k === 'player' ? (e.tm === me?.tm ? '#a0f0d8' : '#ff9a8a') : '#ffe8b0' })).setScale(1 / this.zoom).setDepth(70000); n.nmKey = k; } n.nm!.setVisible(true).setPosition(Math.round(e.x), Math.round(e.y - (A ? 66 : 58) - e.z)); } else n.nm?.setVisible(false); void P;
  }
  /** Papers, clocks and photographs on the floor, plus the arrow that points to the next goal. */
  private finds(g: CanvasRenderingContext2D, v: View, P: Profile, t: number, me?: EntV) {
    for (const l of LORE) { if (l.f !== v.fl) continue; const x = (l.x + 0.5) * T, y = (l.y + 0.5) * T, read = P.lore.includes(l.id); g.globalAlpha = read ? 0.55 : 1; if (!read) { const q = 0.5 + 0.5 * Math.sin(t * 3 + l.x); g.fillStyle = css(l.frag ? 0x8affe0 : 0xffe27a, 0.1 + 0.14 * q); g.beginPath(); g.ellipse(x, y, 16 + q * 4, 9 + q * 2, 0, 0, 6.283); g.fill(); }
      if (l.kind === 'cup') { g.fillStyle = '#180c28'; g.fillRect(x - 9, y - 12, 18, 15); g.fillStyle = '#e9b93c'; g.fillRect(x - 7, y - 10, 14, 2); g.fillStyle = '#f8eed6'; g.fillRect(x - 7, y - 7, 14, 8); } else if (l.kind === 'clock') { g.fillStyle = '#180c28'; g.beginPath(); g.arc(x, y - 5, 9, 0, 6.283); g.fill(); g.fillStyle = '#fff8e6'; g.beginPath(); g.arc(x, y - 5, 7, 0, 6.283); g.fill(); g.strokeStyle = '#180c28'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(x - 5, y - 6); g.lineTo(x, y - 5); g.lineTo(x, y - 11); g.stroke(); } else if (l.kind === 'tape') { g.fillStyle = '#180c28'; g.fillRect(x - 10, y - 10, 20, 13); g.fillStyle = '#8a7ab0'; g.fillRect(x - 8, y - 8, 16, 9); g.fillStyle = '#fff'; g.fillRect(x - 6, y - 5, 4, 4); g.fillRect(x + 2, y - 5, 4, 4); }
      else { g.save(); g.translate(x, y - 3); g.rotate(-0.2 + (l.x % 5) * 0.1); g.fillStyle = '#180c28'; g.fillRect(-8, -7, 16, 14); g.fillStyle = l.kind === 'photo' ? '#e8e0f0' : '#fff6dc'; g.fillRect(-7, -6, 14, 12); g.fillStyle = l.kind === 'photo' ? '#7a9ac0' : '#a89878'; if (l.kind === 'photo') g.fillRect(-5, -4, 10, 7); else for (const i of [-4, -1, 2]) g.fillRect(-5, i, i === 2 ? 6 : 10, 1); g.restore(); } g.globalAlpha = 1; }
    if (!this.opt.guide || !me || v.me.deliver) return; const o = objective(P, v.fl); if (o.x === undefined) return; const dx = o.x * T - me.x, dy = o.y! * T - me.y, d = Math.hypot(dx, dy); if (d < 110) return; const a = Math.atan2(dy, dx), R = 44 + Math.sin(t * 4) * 3; g.save(); g.translate(me.x + Math.cos(a) * R, me.y + Math.sin(a) * R * 0.72); g.rotate(a); g.fillStyle = '#180c28'; g.beginPath(); g.moveTo(13, 0); g.lineTo(-7, -10); g.lineTo(-2, 0); g.lineTo(-7, 10); g.fill(); g.fillStyle = '#ffe27a'; g.beginPath(); g.moveTo(9, 0); g.lineTo(-4, -6); g.lineTo(0, 0); g.lineTo(-4, 6); g.fill(); g.restore();
  }
  private bars(g: CanvasRenderingContext2D, e: EntV, v: View, P: Profile, t: number) {
    const top = e.k === 'add' ? 36 * e.sc : isAnimal(e.sp) ? 58 * e.sc : 52, x = Math.round(e.x), y = Math.round(e.y - e.z - top), bar = (w: number, c: number, h = 3) => { g.fillStyle = '#180c28'; g.fillRect(x - w / 2 - 1, y - 1, w + 2, h + 2); g.fillStyle = css(c); g.fillRect(x - w / 2, y, Math.round((w * Math.max(0, e.hp)) / e.mhp), h); if (e.sh > 0) { g.fillStyle = css(0x9ac0ff); g.fillRect(x - w / 2, y - 2, Math.round(w * Math.min(1, e.sh / e.mhp)), 2); } };
    if (e.k === 'add' && e.hp < e.mhp) bar(22, 0xff8a6a); else if (e.k === 'player' && e.id !== v.me.id) bar(30, e.tm === (v.enc?.me ?? 0) ? 0x6ae08a : 0xff6a5a); else if (e.k === 'guardian' && e.enc && e.s !== 'surrender' && v.enc) { bar(v.enc.gs.length > 1 ? 40 : 34, e.s === 'defend' ? 0x8ab0ff : 0xe8484a, 4); }
    if (e.dn && e.k === 'player') { g.fillStyle = '#fff'; g.strokeStyle = css(0x7ae0a0); g.lineWidth = 3; g.beginPath(); g.arc(x, y + 26, 12, -1.57, -1.57 + ((e.rv ?? 0) / 2) * 6.283); g.stroke(); g.fillRect(x - 1, y + 20, 3, 12); g.fillRect(x - 5, y + 24, 11, 3); }
    if (e.k === 'guardian' && e.enc && (e.s === 'recover' || e.st.some((s) => s[0] === 'stun')) && e.st.some((s) => s[0] === 'vuln' || s[0] === 'stun')) for (let i = 0; i < 3; i++) { const a = t * 5 + i * 2.1; g.fillStyle = '#ffe27a'; const X = x + Math.cos(a) * 12, Y = y + 8 + Math.sin(a) * 4; g.fillRect(X - 2, Y, 5, 1); g.fillRect(X, Y - 2, 1, 5); }
    if (e.k === 'guardian' && e.enc && e.s === 'cast') { const b = Math.abs(Math.sin(t * 9)) * 2; g.fillStyle = '#ff5a4a'; g.fillRect(x - 1, y - 14 - b, 3, 7); g.fillRect(x - 1, y - 5 - b, 3, 2); }
    if (e.k === 'guardian' && !e.enc && v.show?.k !== 'rite') { const lift = this.nodes.get(e.id)?.nm?.visible ? 13 : 0; g.save(); g.translate(0, -lift); const need = FLOORS[v.fl].mandatory.includes(e.sp), won = done(P, e.sp), b = Math.round(Math.sin(t * 4) * 2); if (need && !won) { g.fillStyle = '#180c28'; g.fillRect(x - 3, y - 17 + b, 7, 15); g.fillStyle = '#ffd04a'; g.fillRect(x - 1, y - 15 + b, 3, 7); g.fillRect(x - 1, y - 6 + b, 3, 3); } else if (won) { g.strokeStyle = '#180c28'; g.lineWidth = 5; g.beginPath(); g.moveTo(x - 4, y - 8); g.lineTo(x - 1, y - 5); g.lineTo(x + 5, y - 12); g.stroke(); g.strokeStyle = '#7ae0a0'; g.lineWidth = 2; g.stroke(); } else { g.fillStyle = '#180c28'; g.fillRect(x - 5, y - 11, 12, 6); g.fillStyle = '#a8d8ff'; for (const d of [-4, 0, 4]) g.fillRect(x + d, y - 9 + (Math.sin(t * 5 + d) > 0.4 ? -1 : 0), 2, 2); } g.restore(); }
  }
  private label(v: View) {
    const used = new Set<number>(); for (const h of v.haz) { if (!h.l) continue; used.add(h.id); let i = this.labels.get(h.id); if (!i) { const solo = h.st === 'glyphfall' || h.st === 'column'; i = this.add.image(0, 0, this.txt(say(h.l), h.sc ? 17 : solo ? 20 : say(h.l).length < 4 ? 14 : 9.5, { script: !!h.sc, plate: true, wrap: h.st === 'pad' ? 92 : 110 })).setScale(1 / this.zoom).setDepth(75000); this.labels.set(h.id, i); } const up = h.sh === 'c' && (h.st === 'pad' || h.st === 'goal' || h.st === 'leader' || h.st === 'colour'); i.setPosition(h.x, up ? h.y - h.r - 4 - (h.sc ? i.displayHeight / 2 - 6 : 0) : h.y); }
    for (const [id, i] of this.labels) if (!used.has(id)) { i.destroy(); this.labels.delete(id); }
  }
  private projectiles(v: View, dt: number) {
    const used = new Set<number>(), tint = new Set(['spark', 'shard', 'wave', 'heart', 'atom', 'speech', 'shout', 'pixel', 'seed', 'flask', 'rubberball', 'ripple', 'grit']);
    for (const p of v.projs) {
      used.add(p.id); let i = this.shots.get(p.id); const ghost = p.tex.startsWith('ghost_'), text = p.tex === 'glyph' || p.tex === 'script';
      if (!i) { if (ghost) i = this.add.image(0, 0, animalTex(this.textures, p.tex.slice(6) as AnimalId), 0).setOrigin(0.5, 0.75).setAlpha(0.82); else if (text) i = this.add.image(0, 0, this.txt(p.txt ?? '?', 15, { script: p.tex === 'script' })).setTint(p.c); else { i = this.add.image(0, 0, shotTex(this.textures, p.tex)); if (tint.has(p.tex)) i.setTint(p.c); } this.shots.set(p.id, i); }
      const c = Math.cos(p.a), beast = ghost || BEAST.has(p.tex); if (ghost) i.setFrame(frameOf(true, 'run', this.t + p.id * 0.07, 'side')).setTint(p.c).setFlipX(c < 0); else if (beast) i.setFlipX(c < 0).setRotation(Math.sin(this.t * 14 + p.id) * 0.12); else if (DIRECTED.has(p.tex)) i.setRotation(p.a).setFlipY(c < 0); else if (p.sp && !(text && p.tex === 'script')) i.setRotation(p.t * p.sp);
      i.setPosition(p.x, p.y).setScale(text ? p.s / this.zoom : p.s * (ghost ? Math.max(0.8, p.r / 18) : 1)).setDepth(p.y + 14); if (Math.random() < dt * 26) this.burst(p.x, p.y, 1, beast ? 0xffe2a8 : p.c, { v: 8, up: 4, g: 10, z: 0, life: 0.38, s: beast ? 3 : 2 });
    }
    for (const [id, i] of this.shots) if (!used.has(id)) { i.destroy(); this.shots.delete(id); } this.glow(v.projs);
  }
  private glow(ps: ProjV[]) { const n = Math.min(ps.length, 60); while (this.glows.length < n) this.glows.push(this.add.image(0, 0, 'glow').setBlendMode(Phaser.BlendModes.ADD).setDepth(65000)); this.glows.forEach((g, i) => { const p = ps[i]; if (i < n) g.setVisible(true).setPosition(p.x, p.y).setTint(p.c).setScale((p.r * 4) / 128).setAlpha(0.55); else g.setVisible(false); }); }
  /** A quarter-size darkness layer with soft holes for every light source. */
  private lighting(v: View, L: number, U: number, me?: EntV) {
    this.dI.setVisible(this.opt.light); if (!this.opt.light) return; const st = v.enc?.arena?.style, [col, a0] = AMBIENT[v.fl] ?? AMBIENT.F1, a = st === 'dark' ? (this.opt.calm ? 0.62 : 0.86) : st === 'finallesson' || st === 'stage' || st === 'ascension' ? 0.6 : st === 'physics' ? 0.5 : a0, g = this.dark.context, W = this.dark.width, H = this.dark.height; g.globalCompositeOperation = 'source-over'; g.clearRect(0, 0, W, H); g.fillStyle = css(col, a); g.fillRect(0, 0, W, H); g.globalCompositeOperation = 'destination-out';
    const hole = (x: number, y: number, r: number, k: number) => { const X = (x - L) / 4, Y = (y - U) / 4, R = r / 4; if (X < -R || Y < -R || X > W + R || Y > H + R) return; g.globalAlpha = k; g.drawImage(this.glowSrc, X - R, Y - R, R * 2, R * 2); };
    for (const [x, y, r] of this.lamps) hole(x, y, r * 1.5, st === 'dark' ? 0.15 : 0.9); if (me) hole(me.x, me.y - 14, st === 'dark' ? 150 : 210, 0.95); for (const e of v.ents) if (e !== me && (e.k === 'player' || e.enc)) hole(e.x, e.y - 14, 110, 0.7); for (const p of v.projs) hole(p.x, p.y, p.r * 7, 0.7); for (const h of v.haz) hole(h.sh === 'l' ? h.x + (Math.cos(h.a) * h.len) / 2 : h.x, h.sh === 'l' ? h.y + (Math.sin(h.a) * h.len) / 2 : h.y, (h.sh === 'l' ? h.len * 0.7 : h.r) * 1.5, 0.75);
    g.globalAlpha = 1; this.dark.refresh(); this.dI.setPosition(L, U);
  }
}
const f3 = (id: string) => (id === 'F4' ? 0xc08aff : id === 'B1' ? 0xa8c8ff : 0xfff0c8);
export function startPhaser(parent: HTMLElement, scene: WorldScene): Phaser.Game {
  const dpr = () => Math.min(2, window.devicePixelRatio || 1);
  const game = new Phaser.Game({ type: Phaser.AUTO, parent, backgroundColor: '#0d0718', scene, pixelArt: true, roundPixels: false, banner: false, audio: { noAudio: true }, input: { mouse: false, touch: false, keyboard: false }, scale: { mode: Phaser.Scale.NONE, width: Math.round(innerWidth * dpr()), height: Math.round(innerHeight * dpr()), zoom: 1 / dpr() }, fps: { smoothStep: false } });
  const fit = () => { game.scale.setZoom(1 / dpr()); game.scale.resize(Math.round(innerWidth * dpr()), Math.round(innerHeight * dpr())); }; addEventListener('resize', fit); return game;
}
