/**
 * The whole game world for one floor: movement, collision, combat, encounters and dialogue.
 * It knows nothing about screens or sockets, so the browser and the multiplayer server run the same code.
 */
import { FLOORS, PROPS, furnish, FLOOR_ORDER } from '../data/floors.ts';
import type { FloorDef, Room, Stair } from '../data/floors.ts';
import { GUARDIANS } from './guardians/index.ts';
import type { Ability, GDef } from './guardians/def.ts';
import { HOUSES } from '../data/houses.ts';
import { ITEMS, SHOP, CLASSES, ACHIEVEMENTS } from '../data/items.ts';
import { OUTFITS, SHOES, HATS, SCARVES } from '../art/animals.ts';
import { STATUS } from '../data/status.ts';
import { isRight, pick, remember } from '../data/questions.ts';
import { BOONS, BOON_AFTER, COMBO } from '../data/boons.ts';
import type { Subject, Q } from '../data/questions.ts';
import { addItem, computeStats, gainXp, grade, isUniform, tierOf, done } from './profile.ts';
import type { Ask, Cmd, DType, Input, Profile, Slot, Stats, Status, UiReq } from './types.ts';
import { Cast } from './cast.ts';
import { KITS } from './kits.ts';
import { think } from './brain.ts';
import { plotTick } from './plot.ts';
import { b, STUDENTS } from '../data/plot.ts';
import { epilogue, interact, nearest, passBy } from './story.ts';
import { ascend, capStats, homage, redeem, setTitle, stepShow } from './codes.ts';
import type { Show } from './codes.ts';

export const T = 32;
export const NOIN: Input = { mx: 0, my: 0, ax: 0, ay: 0, basic: false, q: false, e: false, r: false, dodge: false, run: false, interact: false };
export type Key = 'basic' | 'q' | 'e' | 'r';
export interface Ent {
  id: number; kind: 'player' | 'guardian' | 'npc' | 'add'; sprite: string; name: string; team: 0 | 1 | 2; x: number; y: number; vx: number; vy: number; z: number; r: number; kx: number; ky: number; hp: number; mhp: number; sh: number; shT: number;
  ang: number; dir: 'side' | 'down' | 'up'; flip: boolean; anim: string; at: number; aDur: number; st: Status[]; s: Stats; hitstop: number; scale: number; down: boolean; dead: boolean; gone?: boolean;
  // player
  pid?: string; prof?: Profile; inp?: Input; cd: Record<string, number>; ep: number; sta: number; busy: number; iframe: number; ui?: { req: UiReq; gen: Script }; ask?: Ask & { cb: (ok: boolean, i: number) => void; timed: boolean }; combo: number; lastKey: string; keyRun: number; move: number; calm: number; nextAmp: number; casts: number; willUsed: boolean; adapt: number; reviveT: number; dodgeHit: boolean; sysT: number; buffer?: Key; bufT: number; regenT: number; hurtT: number; near?: string; /** where to go back to after being called to the last examination */ from?: { to: string; tx: number; ty: number }; look?: string; wear?: import('../art/animals.ts').Look; deliver?: { to: string; t: number; label: string };
  // guardian or summoned construct
  def?: GDef; enc?: Enc; state: string; stT: number; phase: number; mem: Record<string, number>; seen: Record<string, number>; data: Record<string, number>; home: [number, number]; owner?: Ent; life: number; ai?: string; atkT: number; dmg: number; lastAb: string; tgt?: Ent; warn?: string; tint?: number; solid?: boolean; hpT: number;
}
export interface Enc { id: string; gs: Ent[]; who: Set<Ent>; room: { x: number; y: number; w: number; h: number }; t: number; over: number; won: boolean; n: number; dmgTaken: Map<Ent, number>; asks: number; helpUsed: boolean; foeHelp: boolean; arena?: { style: string; t: number; dur: number }; gravity: number; used: Set<string>; squad: boolean; duel: boolean; startHp: number; hits: Record<string, number>; dodges: number; wrong: number; right: number; final: number; /** the last examination: no difficulty setting, code or trick changes it */ fixed?: boolean; home?: Map<Ent, [number, number]>; pvp?: { score: [number, number]; goal: number; limit: number; back: Map<Ent, number> } }
export interface Haz { id: number; sh: 'c' | 'r' | 'l' | 'k' | 'b'; x: number; y: number; r: number; ang: number; arc: number; len: number; w: number; t: number; delay: number; dur: number; tick: number; next: number; dmg: number; dt: DType; team: 0 | 1 | 2; src?: Ent; style: string; col: number; label?: string; follow?: Ent; st?: [string, number, number][]; kb: number; stun: number; hit: Set<number>; vr: number; pull: number; each?: (e: Ent) => void; end?: () => void; fx?: string; key?: string; enc?: Enc; ok?: boolean; script?: boolean; crit: number; safe?: boolean }
export interface Proj { id: number; x: number; y: number; ox: number; oy: number; vx: number; vy: number; ang: number; r: number; t: number; life: number; dmg: number; dt: DType; team: 0 | 1 | 2; src?: Ent; tex: string; txt?: string; col: number; pierce: number; bounce: number; home: number; path?: (t: number, p: Proj) => [number, number]; st?: [string, number, number][]; kb: number; hit: Set<number>; boom?: (p: Proj) => void; spin: number; scale: number; key?: string; enc?: Enc; back?: boolean; crit: number; thru?: boolean; data_?: boolean }
export interface Ev { e: string; x?: number; y?: number; v?: number; s?: string; c?: number; to?: string; id?: number; /** a second line, such as the explanation of an answer */ d?: string }
export type Script = Generator<UiReq, void, any>;
interface Task { gen: Generator<number, void, any>; wait: number; own: Ent; enc?: Enc }

/** A floor is open when every staircase on the way has let the student through. */
export const open = (P: Profile, floor: string) => { for (const f of FLOOR_ORDER) { if (f === floor) return true; const up = FLOORS[f].stairs.find((s) => s.need); if (!up!.need!.every((n) => done(P, n))) return false; } return false; };

export class World {
  f: FloorDef; w: number; h: number; solid: Uint8Array; roomAt: Uint8Array; ents: Ent[] = []; projs: Proj[] = []; haz: Haz[] = []; tasks: Task[] = []; encs: Enc[] = []; evs: Ev[] = []; t = 0; ids = 1; rnd: () => number; props: [string, number, number][] = [];
  /** Set by the host so a floor change can move the player to another World. */
  onTravel: (p: Ent, s: { to: string; tx: number; ty: number }) => void = () => {};
  onSave: (p: Ent) => void = () => {};
  /** A celebration or ceremony that fills this floor. */
  show?: Show;
  /** Every floor that belongs to the same game: just this one when playing alone, all floors of the room on the server. */
  peers: () => World[] = () => [this];
  /** Brings teammates from other floors here. */
  gather: (p: Ent) => void = () => {};
  constructor(floor: string, rnd: () => number = Math.random) {
    this.f = FLOORS[floor]; this.rnd = rnd; this.w = this.f.w; this.h = this.f.h; this.solid = new Uint8Array(this.w * this.h).fill(1); this.roomAt = new Uint8Array(this.w * this.h);
    this.f.rooms.forEach((r, i) => { for (let y = r.y; y < r.y + r.h; y++) for (let x = r.x; x < r.x + r.w; x++) { this.solid[y * this.w + x] = 0; this.roomAt[y * this.w + x] = i + 1; } });
    for (const [x, y, w, h] of this.f.doors) for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) this.solid[(y + j) * this.w + x + i] = 0;
    const doorway = (x: number, y: number) => this.f.doors.some((d) => x >= d[0] - 1 && x <= d[0] + d[2] && y >= d[1] - 1 && y <= d[1] + d[3]) || this.f.stairs.some((s) => x >= s.x - 1 && x <= s.x + 2 && y >= s.y - 1 && y <= s.y + 2) || this.f.npcs.some((n) => Math.abs(n.x - x) < 2 && Math.abs(n.y - y) < 2);
    for (const r of this.f.rooms) for (const p of furnish(r)) {
      const d = PROPS[p[0]]; if (!d) continue;
      let clash = false; if (d[2]) for (let j = 0; j < d[1]; j++) for (let i = 0; i < d[0]; i++) { const X = p[1] + i, Y = p[2] + j; if (doorway(X, Y) || this.solid[Y * this.w + X]) clash = true; }
      if (clash || (d[3] && this.f.doors.some((q) => p[1] < q[0] + q[2] && p[1] + d[0] > q[0] && Math.abs(p[2] - q[1]) < 3))) continue;
      this.props.push(p); if (d[2]) for (let j = 0; j < d[1]; j++) for (let i = 0; i < d[0]; i++) this.solid[(p[2] + j) * this.w + p[1] + i] = 1;
    }
    for (const c of this.f.chests) this.solid[c.y * this.w + c.x] = 1;
    for (const n of this.f.npcs) { const d = GUARDIANS[n.g]; const g = this.ent('guardian', n.g, d.name, 2, (n.x + 0.5) * T, (n.y + 0.5) * T); g.def = d; g.home = [g.x, g.y]; g.r = d.r ?? 12; g.state = 'idle'; }
    for (const s of STUDENTS) if (s.at[floor]) { const [x, y] = s.at[floor], e = this.ent('npc', s.animal, s.name, 2, (x + 0.5) * T, (y + 0.5) * T); e.wear = s.look; e.scale = s.scale ?? 1; e.home = [e.x, e.y]; e.hp = e.mhp = 1; }
  }
  ent(kind: Ent['kind'], sprite: string, name: string, team: 0 | 1 | 2, x: number, y: number): Ent {
    const e: Ent = { id: this.ids++, kind, sprite, name, team, x, y, vx: 0, vy: 0, z: 0, r: 11, kx: 0, ky: 0, hp: 1, mhp: 1, sh: 0, shT: 0, ang: Math.PI / 2, dir: 'down', flip: false, anim: 'idle', at: 0, aDur: 0, st: [], s: computeZero(), hitstop: 0, scale: 1, down: false, dead: false, cd: {}, ep: 50, sta: 100, busy: 0, iframe: 0, combo: 0, lastKey: '', keyRun: 0, move: 0, calm: 0, nextAmp: 0, casts: 0, willUsed: false, adapt: 0, reviveT: 0, dodgeHit: false, sysT: 0, bufT: 0, regenT: 0, hurtT: 9, state: 'idle', stT: 0, phase: 0, mem: {}, seen: {}, data: {}, home: [x, y], life: 1e9, atkT: 0, dmg: 0, lastAb: '', hpT: 0 };
    this.ents.push(e); return e;
  }
  addPlayer(pid: string, prof: Profile, at?: [number, number]): Ent {
    const [sx, sy] = at ?? (prof.x && prof.y && !this.blocked(prof.x, prof.y, 11) ? [prof.x / T - 0.5, prof.y / T - 0.5] : this.f.spawn);
    const e = this.ent('player', prof.animal, prof.name, 0, (sx + 0.5) * T, (sy + 0.5) * T); e.pid = pid; e.prof = prof; e.inp = { ...NOIN }; e.s = computeStats(prof); e.mhp = e.hp = e.s.hp; e.sta = e.s.sta; prof.floor = this.f.id; if (prof.animal === 'irves') for (const r of this.ents) if (r.kind === 'npc' && r.name === 'Tergel') r.sprite = 'bukhun'; this.uniformCheck(e); return e;
  }
  removePlayer(pid: string) { const p = this.player(pid); if (p) { p.gone = true; for (const e of this.encs) e.who.delete(p); this.ents = this.ents.filter((e) => e !== p); } }
  player(pid: string) { return this.ents.find((e) => e.pid === pid); }
  get players() { return this.ents.filter((e) => e.kind === 'player'); }
  ev(e: string, o: Omit<Ev, 'e'> = {}) { this.evs.push({ e, ...o }); }
  toast(p: Ent | undefined, s: string, c = 0xffffff) { this.ev('toast', { s, to: p?.pid, c }); }

  // ---- geometry ------------------------------------------------------------------------------
  wall(x: number, y: number) { const X = Math.floor(x / T), Y = Math.floor(y / T); return X < 0 || Y < 0 || X >= this.w || Y >= this.h || this.solid[Y * this.w + X] === 1; }
  blocked(x: number, y: number, r: number) { return this.wall(x - r, y - r * 0.5) || this.wall(x + r, y - r * 0.5) || this.wall(x - r, y + r * 0.6) || this.wall(x + r, y + r * 0.6); }
  roomOf(x: number, y: number): Room | undefined { const i = this.roomAt[Math.floor(y / T) * this.w + Math.floor(x / T)]; return i ? this.f.rooms[i - 1] : undefined; }
  shift(e: Ent, dx: number, dy: number) {
    const enc = this.encOf(e), lim = enc && !enc.over ? enc.room : undefined, n = Math.max(1, Math.ceil(Math.max(Math.abs(dx), Math.abs(dy)) / 8)); let hit = false;
    for (let i = 0; i < n; i++) {
      let nx = e.x + dx / n, ny = e.y + dy / n;
      if (lim) { nx = Math.max(lim.x + e.r, Math.min(lim.x + lim.w - e.r, nx)); ny = Math.max(lim.y + e.r, Math.min(lim.y + lim.h - e.r, ny)); }
      const rock = (x: number, y: number) => this.blocked(x, y, e.r) || (e.kind !== 'add' && this.ents.some((o) => o.solid && !o.dead && o !== e && Math.hypot(o.x - x, o.y - y) < o.r + e.r * 0.7 && Math.hypot(o.x - e.x, o.y - e.y) >= Math.hypot(o.x - x, o.y - y)));
      if (!rock(nx, e.y)) e.x = nx; else hit = true;
      if (!rock(e.x, ny)) e.y = ny; else hit = true;
    }
    return hit;
  }
  face(e: Ent, a: number) { e.ang = a; const c = Math.cos(a), s = Math.sin(a); if (Math.abs(c) > Math.abs(s) * 0.85) { e.dir = 'side'; e.flip = c < 0; } else e.dir = s > 0 ? 'down' : 'up'; }
  play(e: Ent, a: string, dur: number) { e.anim = a; e.at = 0; e.aDur = dur; }
  encOf(e: Ent): Enc | undefined { return e.enc ?? this.encs.find((n) => n.who.has(e)); }
  foes(e: Ent): Ent[] { const enc = this.encOf(e); return this.ents.filter((o) => !o.dead && !o.down && o.hp > 0 && o.team !== e.team && o.team !== 2 && (!enc || this.encOf(o) === enc)); }

  // ---- statuses ------------------------------------------------------------------------------
  has(e: Ent, k: string) { return e.st.find((s) => s.k === k); }
  status(e: Ent, k: string, dur: number, v = 0, src?: Ent) {
    const def = STATUS[k]; if (!def || e.dead) return; const cat = def[1];
    if (cat !== 'buff' && cat !== 'mark') {
      if (this.has(e, 'inv')) return;
      let m = 1 - e.s.sres; if (cat === 'mental' && this.has(e, 'calm')) m *= 0.35;
      if (e.prof) { if (cat === 'silence' && e.prof.animal === 'temee') m *= 0.5; if (cat === 'mental' && e.prof.animal === 'togoruu') m *= 0.4; if (cat === 'mental') m *= 1 - Math.min(0.35, e.s.focus / 260); }
      if (e.kind === 'guardian') m *= k === 'stun' ? (e.def!.diff >= 8 ? 0.55 : 0.75) : 0.8; dur *= m;
    }
    if (this.encOf(e)?.fixed) { if (k === 'inv') dur = Math.min(dur, 1.2); else if (k === 'stun' && e.kind === 'guardian') { if ((e.data.stunCd ?? 0) > this.t) return; dur = Math.min(0.6, dur); } }
    const o = this.has(e, k);
    if (cat === 'mark') { if (o) { o.v = Math.min(8, o.v + (v || 1)); o.dur = Math.max(o.dur - o.t, dur); o.t = 0; } else e.st.push({ k, t: 0, dur, v: v || 1 }); return; }
    if (k === 'stun' && e.kind === 'guardian') { if ((e.data.stunCd ?? 0) > this.t) return; e.data.stunCd = this.t + dur + (e.enc?.fixed ? 9 : 3.5); this.interruptCast(e); }
    if (o) { o.dur = Math.max(o.dur - o.t, dur); o.t = 0; o.v = Math.max(o.v, v); } else e.st.push({ k, t: 0, dur, v, src: src?.id });
    if (k === 'stun' && e.kind === 'player') { e.busy = Math.max(e.busy, dur); this.cancel(e); }
  }
  cleanse(e: Ent, n = 99, cat?: string) { let c = 0; e.st = e.st.filter((s) => { const k = STATUS[s.k][1]; if (k === 'buff' || s.k === 'authority' || s.k === 'cleanliness' || (cat && k !== cat) || c >= n) return true; c++; return false; }); return c; }
  shield(e: Ent, v: number, dur = 5) { v *= 1 + e.s.shieldP; e.sh = Math.min(e.mhp * 0.6, Math.max(e.sh, v)); e.shT = dur; this.ev('fx', { s: 'shieldup', x: e.x, y: e.y, id: e.id }); if (e.prof?.talents.includes('sup1')) for (const a of this.allies(e)) if (a !== e) { a.sh = Math.max(a.sh, v / 2); a.shT = dur; } }
  heal(e: Ent, v: number, quiet = false) { if (e.down || e.dead) return; v = Math.min(v, e.mhp - e.hp); if (v <= 0) return; e.hp += v; if (!quiet) this.ev('num', { x: e.x, y: e.y - 30, v: Math.round(v), c: 0x7ae0a0, s: '+' }); if (!quiet && e.prof?.talents.includes('sup1')) for (const a of this.allies(e)) if (a !== e) a.hp = Math.min(a.mhp, a.hp + v / 2); }
  allies(e: Ent) { const enc = this.encOf(e); return enc ? [...enc.who].filter((p) => !p.down) : [e]; }
  cancel(e: Ent) { this.tasks = this.tasks.filter((t) => t.own !== e); }
  interruptCast(g: Ent) { if (g.state === 'cast') { this.cancel(g); this.haz = this.haz.filter((h) => !(h.src === g && h.t < h.delay)); g.state = 'recover'; g.stT = 0.5; g.z = 0; this.ev('fx', { s: 'interrupt', x: g.x, y: g.y - 40 }); } }
  mul(e: Ent, kind: 'spd' | 'out' | 'in'): number {
    let m = 1;
    for (const s of e.st) {
      if (kind === 'spd') { if (s.k === 'slow') m *= 1 - s.v; else if (s.k === 'haste') m *= 1 + s.v; else if (s.k === 'freeze') m *= 0.6; else if (s.k === 'fear') m *= 0.85; else if (s.k === 'root' || s.k === 'stun') m = 0; else if (s.k === 'tummy' || s.k === 'cleanliness') m *= 0.88; else if (s.k === 'lightG') m *= 1.1; else if (s.k === 'giant') m *= 0.95; }
      else if (kind === 'out') { if (s.k === 'atkUp') m *= 1 + s.v; else if (s.k === 'fear') m *= 0.8; else if (s.k === 'weaken') m *= 1 - s.v; else if (s.k === 'authority') m *= 0.9; else if (s.k === 'counter') m *= 1 + s.v; else if (s.k === 'giant') m *= 1.35; else if (s.k === 'proof') m *= 1.25; else if (s.k === 'cleanliness') m *= 0.92; }
      else { if (s.k === 'defUp') m *= 1 - s.v; else if (s.k === 'vuln') m *= 1 + s.v; else if (s.k === 'giant') m *= 0.75; }
    }
    return m;
  }

  // ---- damage --------------------------------------------------------------------------------
  damage(src: Ent | undefined, d: Ent, amt: number, dt: DType, o: { kb?: number; ang?: number; st?: [string, number, number][]; stun?: number; key?: string; crit?: number } = {}): number {
    if (d.dead || d.down || d.hp <= 0 || d.state === 'surrender' || d.team === 2) return 0;
    if (d.iframe > 0 || this.has(d, 'inv')) { if (d.prof && !d.dodgeHit) this.perfectDodge(d); return 0; }
    const enc = this.encOf(d); let v = amt; const P = src?.prof; if (d.def && enc?.fixed && (!src || !enc.who.has(src) && src.kind === 'player')) return 0;
    if (src) v *= this.mul(src, 'out'); v *= this.mul(d, 'in');
    let crit = false; if (P && (this.rnd() < src!.s.crit + (o.crit ?? 0))) { crit = true; v *= 1 + src!.s.critD; }
    if (crit && P!.boons.includes('precise')) src!.ep = Math.min(src!.s.ep, src!.ep + 5);
    if (src?.prof && d.team === 1) { v *= 1 + Math.min(0.2, (src.data.hits ?? 0) * 0.01); }
    if (src?.def && src.s.crit > 0 && this.rnd() < src.s.crit) { crit = true; v *= 1.4; }
    const mr = d.s.mres * (this.has(d, 'authority') ? 0.9 : 1), focus = d.s.focus * (this.has(d, 'focusDown') ? 0.55 : 1);
    if (dt === 'phys') v *= 100 / (100 + Math.max(0, d.s.def)); else if (dt === 'know' || dt === 'digi') v *= 100 / (100 + Math.max(0, mr * 0.7 + d.s.def * 0.2)); else if (dt === 'psy') v *= 100 / (100 + mr + focus * 0.4);
    else if (dt === 'elem') v *= (100 / (100 + d.s.def * 0.3 + mr * 0.3)) * (1 - Math.min(0.65, d.s.elemRes + d.adapt)); else v *= 1 - Math.min(0.5, focus / 250 + mr / 600);
    if (src?.def && this.has(d, 'debt')) v *= 1 + 0.05 * this.has(d, 'debt')!.v;
    if (d.def) {
      v = this.vsGuardian(src, d, v, dt, o.key);
      if (P?.talents.includes('tri2') && (d.state === 'recover' || this.has(d, 'stun'))) v *= 1.25;
    }
    if (d.data.resist) v *= 1 - d.data.resist; if (P && d.prof) v *= 0.42;
    v = Math.max(1, v * (0.94 + this.rnd() * 0.12)); if (d.def && enc?.fixed) { v = this.fairHit(d, v, enc.n); if (v <= 0) return 0; }
    if (d.sh > 0) { const a = Math.min(d.sh, v); d.sh -= a; v -= a; if (a > 0) this.ev('num', { x: d.x + 8, y: d.y - 34, v: Math.round(a), c: 0x9ac0ff, s: 's' }); if (d.sh <= 0) this.ev('fx', { s: 'shieldbreak', x: d.x, y: d.y }); }
    if (d.prof) {
      if (dt === 'elem' && d.prof.animal === 'yangir') d.adapt = Math.min(0.24, d.adapt + 0.04);
      if (d.prof.animal === 'bukhun' && v >= d.hp && !d.willUsed && enc) { d.willUsed = true; v = d.hp - Math.round(d.mhp * 0.12); d.hp = Math.max(1, d.hp - Math.max(0, v)); this.status(d, 'inv', 1.6); this.ev('fx', { s: 'will', x: d.x, y: d.y }); this.toast(d, 'Unbreakable Will!', 0xffd04a); return v; }
      if (enc) enc.dmgTaken.set(d, (enc.dmgTaken.get(d) ?? 0) + v); d.calm = 0; d.hurtT = 0;
    }
    d.hp -= v; d.hpT = 0;
    this.ev('num', { x: d.x + (this.rnd() - 0.5) * 16, y: d.y - 30, v: Math.round(v), c: d.prof ? 0xff6a5a : crit ? 0xffd04a : COL[dt], s: crit ? '!' : '' });
    this.ev('hit', { x: d.x, y: d.y - 12, s: dt, v: Math.min(1, v / (d.mhp * 0.12)), id: d.id });
    if (v > 0) { const hs = Math.min(0.11, 0.03 + v / d.mhp); d.hitstop = Math.max(d.hitstop, d.kind === 'player' ? hs * 0.5 : hs); if (src && P) src.hitstop = Math.max(src.hitstop, 0.03); }
    if (o.kb && d.state !== 'cast' && !d.solid) { const k = o.kb * (d.def ? d.def.weight ?? 0.5 : 1), a = o.ang ?? (src ? Math.atan2(d.y - src.y, d.x - src.x) : 0); d.kx += Math.cos(a) * k; d.ky += Math.sin(a) * k; }
    if (o.st) for (const [k, t, val] of o.st) this.status(d, k, t, val, src);
    if (o.stun) this.status(d, 'stun', o.stun, 0, src);
    if (d.anim === 'idle' || d.anim === 'walk' || d.anim === 'run') this.play(d, 'hurt', 0.2);
    if (P && src && o.key) { if (o.key === 'basic') { src.ep = Math.min(src.s.ep, src.ep + 5 * (this.has(src, 'epDown') ? 0.5 : 1)); } if (d.def) { enc && (enc.hits[o.key] = (enc.hits[o.key] ?? 0) + 1); d.def.hooks?.hurt?.(new Cast(this, d, enc), v, dt, src); } }
    if (src?.def && d.prof) src.def.hooks?.landed?.(new Cast(this, src, enc), d, v);
    if (P && src && d.team === 1 && o.key) this.chain(src, d, o.key);
    if (d.prof && d.hp > 0 && d.hp < d.mhp * 0.3 && enc && d.prof.boons.includes('stubborn') && d.data.stub !== enc.startHp) { d.data.stub = enc.startHp; this.heal(d, d.mhp * 0.25); this.ev('fx', { s: 'will', x: d.x, y: d.y }); }
    if (d.hp <= 0) { d.hp = 0; this.fall(d, src); }
    return v;
  }
  /** The Final Examiner cannot be deleted by one huge number: a blow, a second and a phase each have a ceiling. */
  private fairHit(g: Ent, v: number, n: number) {
    const open = this.has(g, 'vuln') ? 1.7 : 1, D = g.data, left = g.hp - (g.def!.phases?.[g.phase]?.at ?? 0) * g.mhp * 0.9999; if (!((D.capT ?? -9) > this.t - 1)) { D.capT = this.t; D.capV = 0; }
    v = Math.min(v, g.mhp * 0.016 * open / n ** 0.5, Math.max(0, g.mhp * 0.034 * open - D.capV), Math.max(0, left)); D.capV += v; return g.state === 'intro' || g.state === 'phase' ? 0 : v;
  }
  /** Count hits that follow each other quickly, and let lessons react to them. */
  private chain(p: Ent, d: Ent, key: string) {
    p.data.hits = (p.data.hitT ?? -9) > this.t - 2.6 ? (p.data.hits ?? 0) + 1 : 1; p.data.hitT = this.t; const B = p.prof!.boons, fin = key === 'basic' && p.data.fin;
    if (key === 'q' && B.includes('frost')) this.status(d, 'freeze', 1.6);
    if (fin) { p.data.fin = 0; this.ev('fx', { s: 'finish', x: d.x, y: d.y - 14, c: HOUSES[p.prof!.animal].accent }); if (B.includes('ember')) this.status(d, 'burn', 3, Math.max(4, p.s.atk * 0.35), p); if (B.includes('sap')) this.heal(p, p.mhp * 0.03); }
    if (p.data.hits % 10 === 0 && B.includes('spark')) this.hazard({ x: d.x, y: d.y, team: p.team, src: p, enc: this.encOf(p), r: 74, delay: 0.12, dur: 0.2, dmg: (p.s.atk + p.s.know) * 0.7, dt: 'know', style: 'aurora', col: 0x8ad8ff });
  }
  /** Guardians learn. Repeating one ability loses a little power, never more than 12%. */
  private vsGuardian(src: Ent | undefined, g: Ent, v: number, dt: DType, key?: string) {
    if (g.state === 'defend') v *= 0.65; if (g.state === 'phase') v *= 0.6;
    if (src?.prof && key) { const rep = Math.min(3, g.mem[src.pid + key] ?? 0); v *= 1 - rep * 0.04; }
    const a = g.data['ad_' + dt]; if (a) v *= 1 - a; return v;
  }
  perfectDodge(d: Ent) {
    d.dodgeHit = true; const p = d.prof!, enc = this.encOf(d); if (enc) enc.dodges++; this.ev('num', { x: d.x, y: d.y - 38, v: 0, s: 'DODGE', c: 0xa0f0d8 }); const rip = p.boons.includes('riposte'); this.status(d, 'counter', rip ? 2.6 : 1.7, rip ? 0.6 : 0.4); this.ev('perfect', { x: d.x, y: d.y, id: d.id, to: d.pid });
    if (p.animal === 'moose') d.nextAmp = Math.max(d.nextAmp, 0.35); if (p.talents.includes('tri1')) { d.ep = Math.min(d.s.ep, d.ep + 12); d.sta = Math.min(d.s.sta, d.sta + 15); }
    for (const g of enc?.gs ?? []) g.def?.hooks?.dodged?.(new Cast(this, g, enc), d);
  }
  fall(d: Ent, src?: Ent) {
    const enc = this.encOf(d);
    if (d.kind === 'player') { d.down = true; this.cancel(d); d.ask = undefined; this.play(d, 'defeat', 99); this.ev('sfx', { s: 'down', x: d.x, y: d.y }); if (!enc) this.revive(d, 0.5); else if (enc.pvp) { enc.pvp.score[d.team === 0 ? 1 : 0]++; enc.pvp.back.set(d, 3.5); if (src?.prof) this.toast(undefined, `${src.name} outplayed ${d.name}`, 0xffe27a); } return; }
    if (d.kind === 'add') { d.dead = true; this.ev('poof', { x: d.x, y: d.y, s: d.sprite, c: d.tint }); if (src?.prof) { src.prof.kills++; src.ep = Math.min(src.s.ep, src.ep + 12); gainXp(src.prof, 2); if (this.rnd() < 0.16) this.heal(src, src.mhp * 0.06); } this.dieHook(d, src); return; }
    if (d.def && enc?.fixed) { if (d.phase < (d.def.phases?.length ?? 0)) { d.hp = 1; return; } d.state = 'surrender'; d.team = 2; this.cancel(d); d.z = 0; this.play(d, 'surrender', 99); this.ev('sfx', { s: 'surrender', x: d.x, y: d.y }); for (const p of enc.who) p.prof!.kills++; ascend(this, enc); return; }
    if (d.def && enc) {
      // The principal never falls to an ordinary blow: the Final Lesson decides it.
      if (d.def.id === 'urnukh' && !enc.final) { d.hp = 1; enc.final = 1; this.cancel(d); this.clearAttacks(enc); d.state = 'cast'; this.run(d, d.def.finale!(new Cast(this, d, enc)), enc); return; }
      d.state = 'surrender'; d.team = 2; this.cancel(d); d.z = 0; this.play(d, 'surrender', 99); this.ev('sfx', { s: 'surrender', x: d.x, y: d.y }); this.ev('shake', { v: 5 }); for (const p of enc.who) if (p.prof) { p.prof.kills++; p.ep = Math.min(p.s.ep, p.ep + 25); }
      if (enc.gs.every((g) => g.state === 'surrender')) this.win(enc);
    }
  }
  dieHook(d: Ent, src?: Ent) { const g = d.owner; if (g?.def && !g.dead && g.state !== 'surrender') g.def.hooks?.addDown?.(new Cast(this, g, g.enc), d, src); }
  revive(p: Ent, k: number) { p.down = false; p.hp = Math.max(1, p.mhp * k); p.st = []; p.busy = 0; this.play(p, 'idle', 0); this.status(p, 'inv', 1.5); this.ev('fx', { s: 'revive', x: p.x, y: p.y }); }

  // ---- encounters ----------------------------------------------------------------------------
  arenaFor(x: number, y: number) {
    const r = this.roomOf(x, y)!; if (r.w <= 30 && r.h <= 24) return { x: r.x * T, y: r.y * T, w: r.w * T, h: r.h * T };
    const hw = Math.min(r.w, 22), hh = Math.min(r.h, 15), tx = Math.floor(x / T), ty = Math.floor(y / T), X = Math.max(r.x, Math.min(r.x + r.w - hw, tx - (hw >> 1))), Y = Math.max(r.y, Math.min(r.y + r.h - hh, ty - (hh >> 1))); return { x: X * T, y: Y * T, w: hw * T, h: hh * T };
  }
  begin(id: string, guards: string[], opt: { squad?: boolean; duel?: boolean; fixed?: boolean; room?: Enc['room']; who?: Set<Ent> } = {}): Enc | undefined {
    const gs = guards.map((g) => this.ents.find((e) => e.def?.id === g && !e.dead)!).filter(Boolean); if (!gs.length || gs.some((g) => g.enc) || this.encs.some((e) => e.fixed) || this.show?.k === 'rite') return;
    const room = opt.room ?? this.arenaFor(gs[0].x, gs[0].y), who = opt.who ?? new Set(this.players.filter((p) => !p.down && !this.encOf(p) && p.x > room.x - 8 && p.x < room.x + room.w + 8 && p.y > room.y - 8 && p.y < room.y + room.h + 8)); if (!who.size) return;
    const n = who.size, lead = [...who][0].prof!, dk = opt.fixed ? 1 : { story: 0.7, normal: 1, master: 1.12 }[lead.diff] * (1 + lead.ngp * 0.35), hk = opt.fixed ? 1 : { story: 0.55, normal: 1, master: 1.2 }[lead.diff] * (1 + lead.ngp * 0.2);
    const enc: Enc = { id, gs, who, room, t: 0, over: 0, won: false, n, dmgTaken: new Map(), asks: 0, helpUsed: !!opt.fixed, foeHelp: !!opt.fixed, fixed: opt.fixed, gravity: 1, used: new Set(), squad: !!opt.squad, duel: !!opt.duel, startHp: 0, hits: {}, dodges: 0, wrong: 0, right: 0, final: 0 }; enc.startHp = this.t;
    // Learning from defeat: each real loss makes the next attempt at the same guardian 6% easier until it is won.
    const ease = opt.fixed ? 0 : Math.min(...[...who].map((p) => (p.prof!.done[id]?.wins ? 0 : Math.min(p.prof!.diff === 'master' ? 3 : 6, Number(p.prof!.flags['l_' + id] ?? 0))))) * 0.06; if (ease) this.toast(undefined, `You learned from last time. This guardian is ${Math.round(ease * 100)}% easier.`, 0xa0f0d8);
    for (const g of gs) {
      const d = g.def!, pre = opt.fixed ? 0 : Math.max(0, ...[...who].map((p) => Number(p.prof!.flags['pre_' + id] ?? 0))), k = (opt.squad ? 0.72 : 1) * (opt.duel ? 0.6 : 1) * (1 - ease) * (1 - pre * 0.003);
      g.enc = enc; g.team = 1; g.state = 'intro'; g.stT = 1.1; g.phase = 0; g.mem = {}; g.seen = {}; g.data = {}; g.cd = { ult: 6.5, s1: 1.2, s2: 3.2, xtra: 5 }; g.st = []; g.s = { ...computeZero(), atk: d.atk * (1 - ease) * hk * Math.min(1.55, 1 + 0.12 * (n - 1)), def: d.defn, mres: d.mres, spd: d.spd, crit: 0, focus: 40 };
      // Health grows almost with the team and hits get a little heavier; extra players also bring extra shots, summons and puzzles.
      g.mhp = g.hp = Math.round(d.hp * k * dk * (1 + 0.95 * (n - 1))); g.sh = 0; g.scale = 1; g.home = [g.x, g.y]; this.play(g, 'talk', 1.6);
    }
    for (const p of who) { if (opt.fixed) { p.data.team = p.team; p.team = 0; p.data.snack = 0; p.st = []; p.s = capStats(computeStats(p.prof!)); p.mhp = p.s.hp; p.sh = 0; } p.hp = p.mhp; p.ep = Math.max(p.ep, 50); p.sta = p.s.sta; p.st = p.st.filter((s) => STATUS[s.k][1] === 'buff' || s.k === 'cleanliness'); p.willUsed = false; p.adapt = 0; p.casts = 0; p.calm = 0; p.ui = undefined; p.nextAmp = 0; p.data.hits = 0; p.combo = 0; if (p.prof!.boons.includes('prepared')) { p.ep = p.s.ep; this.shield(p, p.mhp * 0.2, 12); } const rec = (p.prof!.done[id] ??= { wins: 0, tries: 0, best: 0 }); rec.tries++; if (gs.some((g) => g.def!.house?.includes(p.prof!.animal))) this.status(p, 'authority', 999, 1); this.uniformCheck(p); }
    this.encs.push(enc); const g = gs[0], own = [...who].some((p) => g.def!.house?.includes(p.prof!.animal)); this.ev('boss', { s: opt.squad ? 'The Guardian Squad' : g.def!.name, id: g.id }); this.say(g, own && g.def!.lines.house ? g.def!.lines.house : g.def!.lines.intro); for (const x of gs) x.def!.hooks?.start?.(new Cast(this, x, enc)); return enc;
  }
  say(e: Ent, s: string) { this.ev('say', { id: e.id, s, x: e.x, y: e.y }); }
  clearAttacks(enc: Enc) { this.haz = this.haz.filter((h) => h.enc !== enc); this.projs = this.projs.filter((p) => p.enc !== enc); for (const e of this.ents) if (e.kind === 'add' && e.enc === enc) { e.dead = true; this.ev('poof', { x: e.x, y: e.y, s: e.sprite }); } for (const g of enc.gs) this.cancel(g); for (const p of enc.who) p.ask = undefined; enc.arena = undefined; enc.gravity = 1; }
  win(enc: Enc, how?: string) {
    if (enc.over || enc.fixed) return; enc.over = 3.2; enc.won = true; this.clearAttacks(enc); const g = enc.gs[enc.gs.length - 1]; this.ev('win', { s: g.def!.name, id: g.id }); this.say(g, g.def!.lines.win);
    for (const p of enc.who) { this.reward(p, enc, how); this.owe(p, enc.id); }
  }
  owe(p: Ent, id: string) { if (BOON_AFTER.has(id) && !p.prof!.flags['b_' + id]) { p.prof!.flags['b_' + id] = 1; p.data.boon = (p.data.boon ?? 0) + 1; } }
  /** Passing a teacher without a fight: a lesson, a game or a race. */
  passed(p: Ent, g: Ent, how: string, score: number) {
    const id = g.def!.id, rec = (p.prof!.done[id] ??= { wins: 0, tries: 0, best: 0 }); rec.tries++; const enc: Enc = { id, gs: [g], who: new Set([p]), room: this.arenaFor(g.x, g.y), t: 0, over: 1, won: true, n: 1, dmgTaken: new Map(), asks: 0, helpUsed: true, foeHelp: true, gravity: 1, used: new Set(), squad: false, duel: false, startHp: 0, hits: {}, dodges: 0, wrong: 0, right: 0, final: 0 };
    this.reward(p, enc, how, score); this.owe(p, id); this.ev('win', { s: g.def!.name, id: g.id, to: p.pid }); this.say(g, g.def!.lines.win);
  }
  reward(p: Ent, enc: Enc, how?: string, pts = 92) {
    const P = p.prof!; if (p.down) this.revive(p, 0.4); p.st = p.st.filter((s) => STATUS[s.k][1] === 'buff' || s.k === 'cleanliness');
    const rec = P.done[enc.id], taken = (enc.dmgTaken.get(p) ?? 0) / p.mhp, first = !rec.wins, score = how ? pts : Math.round(Math.max(45, 100 - taken * 26 - Math.max(0, rec.tries - 1) * 3 + Math.min(8, enc.dodges) * 1.2)); rec.best = Math.min(100, Math.max(rec.best, score)); rec.wins++; if (how) rec.how = how;
    if (taken < 0.001 && !how) this.ach(p, 'flawless'); this.ach(p, 'first_win'); if (how === 'shagai') this.ach(p, 'shagai');
    for (const g of enc.gs) {
      const d = g.def!; const had = (P.done[d.id]?.wins ?? 0) > (enc.id === d.id ? 1 : 0); if (enc.squad) { const r = (P.done[d.id] ??= { wins: 0, tries: 0, best: 0 }); r.wins++; r.best = Math.max(r.best, rec.best); }
      const k = had || !first ? 0.35 : 1, xp = d.xp * k * (1 + p.s.xpP), coin = Math.round(d.coin * k * (1 + p.s.coinP)), up = gainXp(P, xp); P.coin += coin; this.toast(p, `+${Math.round(xp)} XP   +${coin} coins`, 0xffe27a);
      if (up) { this.ev('level', { x: p.x, y: p.y, v: P.lvl, to: p.pid, id: p.id }); this.toast(p, `Level ${P.lvl}! You have ${P.sp} skill point${P.sp === 1 ? '' : 's'} to spend (Tab).`, 0xa0f0d8); }
      if (!had) { for (const it of d.loot) if (it in OUTFITS || it in SHOES || it in HATS || it in SCARVES) { if (!P.owned.includes(it)) P.owned.push(it); } else { addItem(P, it); this.toast(p, `Received: ${ITEMS[it].name}`, 0x8ad8ff); } if (d.badge && !P.badges.includes(d.badge)) { P.badges.push(d.badge); this.toast(p, `Badge: ${d.badge}`, 0xffd04a); } if (d.perm) for (const s in d.perm) P.perm[s as keyof Stats] = (P.perm[s as keyof Stats] ?? 0) + d.perm[s as keyof Stats]!; }
      if (d.house?.includes(P.animal)) { this.ach(p, 'house'); if (ITEMS['emblem_' + d.id] && !P.inv['emblem_' + d.id]) { addItem(P, 'emblem_' + d.id); P.sp++; this.toast(p, `House Mastery! ${ITEMS['emblem_' + d.id].name} and a bonus skill point.`, 0xffd04a); } else if (d.id === 'anarod' && !P.flags.irves_bonus) { P.flags.irves_bonus = 1; P.sp++; this.toast(p, 'House bonus: a skill point.', 0xffd04a); } }
    }
    if (enc.squad) { this.ach(p, 'squad'); P.coin += 40; } if (this.f.id === 'F3' && this.f.mandatory.every((m) => P.done[m]?.wins)) this.ach(p, 'floor3');
    if (enc.id === 'urnukh') { P.grade = grade(P); this.ach(p, 'graduate'); }
    this.refresh(p); p.hp = p.mhp; p.ep = p.s.ep; this.onSave(p);
  }
  lose(enc: Enc) {
    if (enc.over) return; enc.over = 2.6; this.clearAttacks(enc); const g = enc.gs.find((x) => x.state !== 'surrender') ?? enc.gs[0]; for (const x of enc.gs) { x.state = 'talk'; x.team = 2; x.z = 0; this.play(x, 'talk', 2.4); } this.say(g, g.def!.lines.lose); this.ev('lose', { s: g.def!.name });
    if (enc.t > 20) for (const p of enc.who) { const P = p.prof!, k = 'l_' + enc.id, xp = Math.round(g.def!.xp * 0.2); P.flags[k] = Number(P.flags[k] ?? 0) + 1; const up = gainXp(P, xp); this.refresh(p); this.toast(p, `+${xp} XP for trying`, 0xffe27a); if (up) this.ev('level', { v: P.lvl, to: p.pid, x: p.x, y: p.y }); if (!P.inv.bandage) { addItem(P, 'bandage', 2); this.toast(p, 'Nomluun left two cups of herbal tea for you.', 0xa0f0d8); } this.onSave(p); }
  }
  /** Puts a fight away as if it had not started: nobody wins, nobody loses. */
  callOff(enc: Enc) {
    this.clearAttacks(enc); for (const g of enc.gs) { g.enc = undefined; g.team = 2; g.state = 'idle'; g.st = []; g.sh = 0; g.z = 0; g.scale = 1; g.hp = g.mhp; g.x = g.home[0]; g.y = g.home[1]; this.play(g, 'idle', 0); }
    for (const p of enc.who) { this.cancel(p); if (p.down) this.revive(p, 1); const r = p.prof!.done[enc.id]; if (r && !enc.pvp && !enc.over) { r.tries--; if (!r.tries && !r.wins) delete p.prof!.done[enc.id]; } } this.encs = this.encs.filter((e) => e !== enc);
  }
  private close(enc: Enc) {
    if (enc.fixed) {
      for (const g of enc.gs) { g.dead = true; g.enc = undefined; this.ev('fx', { s: 'vanish', x: g.x, y: g.y }); this.ev('poof', { x: g.x, y: g.y, c: 0xffe8a0 }); } enc.home?.forEach(([x, y], e) => { e.x = x; e.y = y; }); this.encs = this.encs.filter((e) => e !== enc);
      for (const p of enc.who) { if (p.down) this.revive(p, 1); p.team = (p.data.team ?? 0) as 0 | 1; p.st = p.st.filter((s) => STATUS[s.k][1] === 'buff'); this.refresh(p); p.hp = p.mhp; if (!enc.won && p.from) { const f = p.from; p.from = undefined; this.onTravel(p, f); } } return;
    }
    for (const g of enc.gs) { g.enc = undefined; g.team = 2; g.state = 'idle'; g.st = []; g.sh = 0; g.z = 0; g.scale = 1; g.hp = g.mhp; g.x = g.home[0]; g.y = g.home[1]; this.play(g, 'idle', 0); this.face(g, Math.PI / 2); }
    for (const p of enc.who) { if (p.down) this.revive(p, 1); p.hp = p.mhp; p.st = p.st.filter((s) => STATUS[s.k][1] === 'buff' || s.k === 'cleanliness'); if (!enc.won) { p.x = Math.max(enc.room.x + 24, Math.min(enc.room.x + enc.room.w - 24, enc.gs[0].home[0])); p.y = Math.min(enc.room.y + enc.room.h - 40, enc.gs[0].home[1] + 150); } if (this.blocked(p.x, p.y, p.r)) { p.x = enc.gs[0].home[0]; p.y = enc.gs[0].home[1] + 56; } }
    this.encs = this.encs.filter((e) => e !== enc); this.after(enc);
  }
  /** What happens when the room is calm again: lessons first, then whatever the story wants to say. */
  after(enc: Enc) { for (const p of enc.who) if (enc.won && !enc.pvp && !p.ui) this.talk(p, epilogue(this, p, enc.id)); }
  /** Three different lessons the student does not have yet. */
  lessons(p: Ent): string[] { const l = Object.keys(BOONS).filter((b) => !p.prof!.boons.includes(b)), o: string[] = []; while (o.length < 3 && l.length) o.push(l.splice(Math.floor(this.rnd() * l.length), 1)[0]); return o; }
  ach(p: Ent, id: string) { const P = p.prof!; if (P.ach.includes(id)) return; P.ach.push(id); this.ev('ach', { to: p.pid, s: ACHIEVEMENTS[id][0] }); }
  uniformCheck(p: Ent) { const P = p.prof!; P.uniform = isUniform(P); if (P.uniform || this.f.id === 'F1' || this.f.id === 'B1' || this.f.id === 'OUT') p.st = p.st.filter((s) => s.k !== 'cleanliness'); }
  refresh(p: Ent) { const k = p.hp / p.mhp; p.s = computeStats(p.prof!); if (this.encOf(p)?.fixed) capStats(p.s); p.mhp = p.s.hp; p.hp = Math.min(p.mhp, Math.max(1, k * p.mhp)); this.uniformCheck(p); }

  // ---- questions -----------------------------------------------------------------------------
  /** Ask one player, live, while the battle continues. */
  ask(p: Ent, s: Subject, title: string, dur: number, cb: (ok: boolean, i: number) => void, q?: Q) {
    const P = p.prof!, fixed = this.encOf(p)?.fixed; q ??= pick(s, fixed ? 3 : tierOf(P), this.rnd, { mem: P.q, used: this.encOf(p)?.used, drop: P.diff === 'story' && !fixed ? 1 : 0 }); const social = P.animal === 'irves' && (['comm', 'dilemma', 'life', 'social'] as Subject[]).includes(s);
    dur *= (1 + Math.min(0.4, p.s.focus / 160)) * (social ? 1.25 : 1) * (fixed ? 1 : { story: 1.8, normal: 1.1, master: 0.85 }[P.diff]); p.ask = { id: this.ids++, q, t: 0, dur, title, cb, timed: true }; this.ev('sfx', { s: 'ask', to: p.pid });
  }
  scored(p: Ent, s: Subject, ok: boolean, q?: Q) {
    const P = p.prof!, e = (P.edu[s] ??= [0, 0]); e[1]++; if (ok) e[0]++; if (['comm', 'dilemma', 'life', 'reflect', 'plan'].includes(s)) { P.decisions[1]++; if (ok) P.decisions[0]++; }
    const enc = this.encOf(p); if (enc) ok ? enc.right++ : enc.wrong++; let n = 0; for (const v of Object.values(P.edu)) n += v[0]; if (n >= 25) this.ach(p, 'quiz25'); if (n >= 80) this.ach(p, 'quiz80');
    if (q) remember(P.q, q.id, ok); this.ev(ok ? 'right' : 'wrong', { to: p.pid, x: p.x, y: p.y, s: q?.o[q.a], d: q?.why, v: q?.script ? 1 : 0 }); if (ok && P.boons.includes('scholar')) this.shield(p, p.mhp * 0.15, 6); if (ok) { this.status(p, 'proof', P.animal === 'irves' && ['comm', 'dilemma', 'life', 'social'].includes(s) ? 9 : 6); p.ep = Math.min(p.s.ep, p.ep + 12); if (P.talents.includes('sch1')) this.heal(p, p.mhp * 0.12); }
  }
  // ---- dialogue ------------------------------------------------------------------------------
  talk(p: Ent, gen: Script) { const r = gen.next(); if (r.done) p.ui = undefined; else p.ui = { req: r.value, gen }; p.busy = 0; }
  private uiReply(p: Ent, v: any) { const u = p.ui; if (!u) return; const r = u.gen.next(v); if (p.ui !== u && p.ui) return; p.ui = r.done ? undefined : { req: r.value, gen: u.gen }; }

  command(p: Ent, c: Cmd) {
    const P = p.prof!, fight = this.encs.find((e) => e.who.has(p) && !e.over);
    switch (c.c) {
      case 'ui': this.uiReply(p, c.v); break;
      case 'answer': if (p.ask && p.ask.id === c.id && !p.ask.pads) { const a = p.ask; p.ask = undefined; const ok = isRight(a.q, c.i); this.scored(p, a.q.s, ok, a.q); a.cb(ok, c.i); } break;
      case 'equip': { const it = ITEMS[c.id]; if (it?.slot && P.inv[c.id] > 0 && !fight) { P.equip[it.slot] = c.id; this.refresh(p); } break; }
      case 'unequip': if (!fight) { delete P.equip[c.slot as Slot]; this.refresh(p); } break;
      case 'use': { const it = ITEMS[c.id]; if (!it?.use || !(P.inv[c.id] > 0) || p.down || (p.cd.item ?? 0) > 0) break; if (fight?.fixed) { if ((p.data.snack ?? 0) >= 3) { this.toast(p, b('Шалгалтын үеэр гурваас илүү зүйл хэрэглэж болохгүй.¦Only three items are allowed during the examination.'), 0xffb0a0); break; } p.data.snack = (p.data.snack ?? 0) + 1; for (const g of fight.gs) g.def!.hooks?.saw?.(new Cast(this, g, fight), p, 'item'); } P.inv[c.id]--; p.cd.item = 6; if (it.use === 'heal') this.heal(p, p.mhp * 0.35); else if (it.use === 'energy') p.ep = Math.min(p.s.ep, p.ep + 50); else { this.cleanse(p); this.status(p, 'calm', 8); } this.ev('fx', { s: 'item', x: p.x, y: p.y }); break; }
      case 'up': if (P.sp > 0 && P.up[c.k] < 5 && c.k in P.up) { P.sp--; P.up[c.k]++; this.ev('sfx', { s: 'level', to: p.pid }); } break;
      case 'talent': if (P.sp >= 2 && !P.talents.includes(c.id) && Object.values(CLASSES).some((k) => k.talents.some((t) => t.id === c.id))) { P.sp -= 2; P.talents.push(c.id); this.refresh(p); this.ev('sfx', { s: 'level', to: p.pid }); } break;
      case 'look': { const ok = (v: string | undefined, t: object) => (v && v in t && P.owned.includes(v) ? v : undefined); P.look = { outfit: ok(c.look.outfit, OUTFITS), shoes: ok(c.look.shoes, SHOES), hat: ok(c.look.hat, HATS), scarf: ok(c.look.scarf, SCARVES) }; this.uniformCheck(p); break; }
      case 'buy': { const it = ITEMS[c.id]; if (it?.price && SHOP.includes(c.id) && P.coin >= it.price && p.ui?.req.k === 'shop') { P.coin -= it.price; addItem(P, c.id); this.ev('sfx', { s: 'coin', to: p.pid }); } break; }
      case 'cls': if (c.id in CLASSES && !fight) { P.cls = c.id; this.refresh(p); } break;
      case 'warp': { const t = FLOORS[c.floor], o = [...FLOOR_ORDER], k = o.indexOf(c.floor); if (!t || k < 0 || c.floor === this.f.id || this.encOf(p) || p.ui || p.data.game || p.deliver || this.show?.k === 'rite') break; if (!open(P, c.floor)) { this.toast(p, b('Энэ давхар хараахан нээгдээгүй.¦This floor is not open yet.'), 0xffb0a0); break; } const oga = c.floor === 'F1' && P.done.urnukh?.wins && !P.crown ? t.npcs.find((n) => n.g === 'oga') : undefined; this.onTravel(p, oga ? { to: 'F1', tx: oga.x, ty: oga.y + 3 } : { to: c.floor, tx: t.spawn[0], ty: t.spawn[1] }); break; }
      case 'code': redeem(this, p, c.s); break;
      case 'title': setTitle(P, c.id); break;
      case 'giveup': if (fight && !fight.pvp && fight.who.size === 1) this.lose(fight); break;
    }
    this.onSave(p);
  }

  // ---- scripts and shared attack plumbing -------------------------------------------------------
  run(own: Ent, gen: Generator<number, void, any>, enc?: Enc) { this.tasks.push({ gen, wait: 0, own, enc }); }
  hazard(h: Partial<Haz> & { x: number; y: number; team: 0 | 1 | 2 }): Haz { const o: Haz = { id: this.ids++, sh: 'c', r: 40, ang: 0, arc: 1, len: 100, w: 20, t: 0, delay: 0.7, dur: 0.15, tick: 0, next: 0, dmg: 0, dt: 'phys', style: 'impact', col: 0xffffff, kb: 0, stun: 0, hit: new Set(), vr: 0, pull: 0, crit: 0, ...h }; this.haz.push(o); return o; }
  shot(p: Partial<Proj> & { x: number; y: number; ang: number; team: 0 | 1 | 2 }, spd: number): Proj { const o: Proj = { id: this.ids++, ox: p.x, oy: p.y, vx: Math.cos(p.ang) * spd, vy: Math.sin(p.ang) * spd, r: 7, t: 0, life: 2.6, dmg: 0, dt: 'know', tex: 'spark', col: 0xffffff, pierce: 0, bounce: 0, home: 0, kb: 40, hit: new Set(), spin: 0, scale: 1, crit: 0, ...p }; if (o.src?.prof && !o.enc?.pvp && !o.home && !o.back && !o.thru && !o.path && o.pierce < 3) o.home = 1.7; this.projs.push(o); return o; }
  inside(h: Haz, e: Ent): boolean {
    const dx = e.x - h.x, dy = e.y - h.y, d = Math.hypot(dx, dy), pr = e.r * 0.55;
    switch (h.sh) {
      case 'c': return d < h.r + pr; case 'r': return Math.abs(d - h.r) < h.w / 2 + pr * 0.6;
      case 'l': { const u = dx * Math.cos(h.ang) + dy * Math.sin(h.ang), v = -dx * Math.sin(h.ang) + dy * Math.cos(h.ang); return u > -pr && u < h.len + pr && Math.abs(v) < h.w / 2 + pr; }
      case 'k': { let a = Math.atan2(dy, dx) - h.ang; a = Math.atan2(Math.sin(a), Math.cos(a)); return d < h.r + pr && (Math.abs(a) < h.arc / 2 + 0.12 || d < 14); }
      case 'b': return Math.abs(dx) < h.w / 2 + pr && Math.abs(dy) < h.len / 2 + pr;
    }
  }
  victims(team: 0 | 1 | 2, enc?: Enc): Ent[] { return this.ents.filter((e) => !e.dead && !e.down && e.team !== team && e.team !== 2 && e.hp > 0 && (!enc || this.encOf(e) === enc)); }

  // ---- main step -----------------------------------------------------------------------------
  step(dt: number) {
    this.t += dt;
    for (const e of [...this.ents]) if (e.prof) this.stepPlayer(e, dt);
    for (const t of [...this.tasks]) { if (t.own.hitstop > 0 || this.has(t.own, 'stun') && t.own.kind === 'guardian') continue; t.wait -= dt; let g = 0; while (t.wait <= 0 && this.tasks.includes(t) && g++ < 50) { const r = t.gen.next(); if (r.done) { this.tasks = this.tasks.filter((x) => x !== t); break; } t.wait += r.value / 1000; } }
    for (const e of this.encs) this.stepEnc(e, dt);
    for (const e of [...this.ents]) {
      if (e.kind !== 'player' && e.team === 1 && e.state !== 'surrender') think(this, e, dt); else if (e.kind === 'guardian' && !e.enc) this.wander(e, dt);
      this.stepBody(e, dt);
    }
    this.stepProj(dt); this.stepHaz(dt); stepShow(this, dt); this.ents = this.ents.filter((e) => !e.dead);
    for (const p of this.players) { p.prof!.x = p.x; p.prof!.y = p.y; p.prof!.time += dt; const n = nearest(this, p); p.near = this.encOf(p) || this.show?.k === 'rite' ? undefined : n?.label; if (!this.show) { passBy(this, p); homage(this, p, dt); } }
  }
  private wander(g: Ent, _dt: number) { if ((g.data.bow ?? 0) > this.t || g.data.cameo) return; const p = this.players.find((q) => Math.hypot(q.x - g.x, q.y - g.y) < 110); if (p) this.face(g, Math.atan2(p.y - g.y, p.x - g.x)); if (g.anim !== 'idle' && g.at > g.aDur && g.state !== 'surrender') this.play(g, 'idle', 0); }
  private stepBody(e: Ent, dt: number) {
    if (e.hitstop > 0) { e.hitstop -= dt; return; }
    e.at += dt; e.hpT += dt; if (e.shT > 0 && (e.shT -= dt) <= 0) e.sh = 0;
    for (const s of e.st) { s.t += dt; if (s.k === 'burn' && e.hp > 0) { s.v && (e.data.burn = (e.data.burn ?? 0) + dt); if ((e.data.burn ?? 0) > 0.5) { e.data.burn = 0; const v = Math.min(e.hp - 1, s.v * 0.5); if (v > 0 && !e.down) { e.hp -= v; this.ev('num', { x: e.x, y: e.y - 26, v: Math.round(v), c: 0xff9a4a, s: '' }); } } } if (s.k === 'regen' && e.hp > 0 && !e.down) e.hp = Math.min(e.mhp, e.hp + s.v * dt); }
    e.st = e.st.filter((s) => s.t < s.dur);
    if (Math.abs(e.kx) + Math.abs(e.ky) > 4) { this.shift(e, e.kx * dt, e.ky * dt); const f = Math.pow(0.002, dt); e.kx *= f; e.ky *= f; }
    if (e.kind === 'add' && (e.life -= dt) <= 0 && !e.dead) { e.dead = true; this.ev('poof', { x: e.x, y: e.y, s: e.sprite }); }
  }
  canUse(p: Ent, k: string) { return !this.has(p, 'lock_' + k) && !this.has(p, 'bug_' + k) && !this.has(p, 'stun'); }
  private stepPlayer(p: Ent, dt: number) {
    const P = p.prof!, i = p.inp!, enc = this.encOf(p), s = p.s;
    for (const k in p.cd) if (p.cd[k] > 0) p.cd[k] -= dt * (this.has(p, 'cdUp') && k !== 'item' ? 0.65 : 1);
    if (p.iframe > 0) { p.iframe -= dt; if (p.iframe <= 0) p.dodgeHit = false; } p.calm += dt; p.hurtT += dt; if (p.bufT > 0) p.bufT -= dt; else p.buffer = undefined;
    if ((p.data.hitT ?? 0) < this.t - 2.6) p.data.hits = 0; p.ep = Math.min(s.ep, p.ep + dt * 5 * (1 + s.epRegenP) * (this.has(p, 'epDown') ? 0.35 : 1) * (this.has(p, 'tummy') ? 0.6 : 1));
    if ((p.data.plot = (p.data.plot ?? 0) + dt) > 0.8) { p.data.plot = 0; if (!this.show) plotTick(this, p); }
    if (p.deliver && !p.deliver.to) p.deliver.t = Math.max(0, p.deliver.t - dt); else if (p.deliver && (p.deliver.t -= dt) <= 0) { this.toast(p, 'You ran out of time for the delivery.', 0xff9a8a); P.flags.late = 1; p.deliver = undefined; }
    if (p.ask) { p.ask.t += dt; if (p.ask.t >= p.ask.dur && !p.ask.pads) { const a = p.ask; p.ask = undefined; this.scored(p, a.q.s, false, a.q); a.cb(false, -1); } }
    if (P.animal === 'mazaalai' && enc && (p.sysT += dt) > 8) { p.sysT = 0; if (this.cleanse(p, 1, 'digi')) this.toast(p, 'System Recovery', 0x2ee6a8); else p.ep = Math.min(s.ep, p.ep + 6); }
    if (P.animal === 'irves' && p.calm > 4) p.nextAmp = Math.max(p.nextAmp, 0.4); if (P.talents.includes('sup2') && enc && !p.down) p.hp = Math.min(p.mhp, p.hp + p.mhp * 0.008 * dt);
    if (!enc && !p.down) p.hp = Math.min(p.mhp, p.hp + p.mhp * 0.05 * dt);
    if (p.down) { // a teammate can hold F to help
      const h = this.players.find((q) => q !== p && !q.down && q.inp!.interact && Math.hypot(q.x - p.x, q.y - p.y) < 46); if (h && enc) { p.reviveT += dt; if (p.reviveT > 2) { p.reviveT = 0; this.revive(p, 0.4); this.ach(h, 'team'); } } else p.reviveT = 0; return;
    }
    if (p.hitstop > 0) return; if (p.busy > 0) p.busy -= dt;
    if (p.ui || (this.show?.k === 'rite' && this.show.who.has(p))) { if (p.anim === 'walk' || p.anim === 'run') this.play(p, 'idle', 0); return; }
    let mx = i.mx, my = i.my; const l = Math.hypot(mx, my); if (l > 1) { mx /= l; my /= l; } if (this.has(p, 'confuse')) { mx = -mx; my = -my; }
    const aim = Math.hypot(i.ax, i.ay) > 0.01 ? Math.atan2(i.ay, i.ax) : l > 0.1 ? Math.atan2(my, mx) : p.ang;
    // dodge cancels attack recovery
    if (i.dodge && this.canUse(p, 'dodge') && p.sta >= (P.boons.includes('lightfoot') ? 18 : 28) && (p.cd.dodge ?? 0) <= 0 && !this.has(p, 'root')) { const lf = P.boons.includes('lightfoot'); this.cancel(p); p.z = 0; p.sta -= lf ? 18 : 28; p.cd.dodge = 0.45; p.iframe = lf ? 0.4 : 0.32; p.dodgeHit = false; p.busy = 0.24; const a = l > 0.1 ? Math.atan2(my, mx) : aim; p.vx = Math.cos(a) * 430; p.vy = Math.sin(a) * 430; this.face(p, a); this.play(p, 'dodge', 0.24); this.ev('fx', { s: 'dash', x: p.x, y: p.y, v: a, id: p.id }); i.dodge = false; p.data.dash = 0.24; }
    if ((p.data.dash ?? 0) > 0) { p.data.dash -= dt; this.shift(p, p.vx * dt, p.vy * dt); p.vx *= 0.96; p.vy *= 0.96; return; }
    for (const k of ['r', 'e', 'q', 'basic'] as Key[]) if (i[k]) { p.buffer = k; p.bufT = 0.16; if (k !== 'basic') i[k] = false; break; }
    if (p.buffer && p.busy <= 0) this.useSkill(p, p.buffer, aim);
    if (i.interact && !enc) { i.interact = false; interact(this, p); }
    const sprint = i.run && l > 0.1 && p.sta > 2, base = s.spd * (enc ? 1 : 1.35) * this.mul(p, 'spd') * (sprint ? 1.38 : 1) * (p.busy > 0 ? 0.35 : 1), slip = this.has(p, 'slip') ? 0.05 : 0.35;
    if (sprint) p.sta = Math.max(0, p.sta - dt * (enc ? 16 : 5)); else p.sta = Math.min(s.sta, p.sta + dt * 19 * (1 + s.staRegenP) * (this.has(p, 'burn') || this.has(p, 'tummy') ? 0.5 : 1));
    p.vx += (mx * base - p.vx) * Math.min(1, slip * dt * 60); p.vy += (my * base - p.vy) * Math.min(1, slip * dt * 60);
    if (Math.abs(p.vx) + Math.abs(p.vy) > 2) this.shift(p, p.vx * dt, p.vy * dt);
    if (l > 0.1) { p.move = Math.min(2, p.move + dt); if (p.busy <= 0) { this.face(p, Math.atan2(my, mx)); const a = sprint ? 'run' : 'walk'; if (p.anim !== a) this.play(p, a, 99); } } else { p.move = Math.max(0, p.move - dt * 2); if (p.busy <= 0 && p.anim !== 'idle') this.play(p, 'idle', 0); }
    if (!enc && this.f.id !== 'F1' && this.f.id !== 'B1' && !P.uniform && !this.has(p, 'cleanliness')) this.status(p, 'cleanliness', 9999, 1);
  }
  useSkill(p: Ent, k: Key, aim: number) {
    const P = p.prof!, sk = HOUSES[P.animal].skills[k]; if ((p.cd[k] ?? 0) > 0 || !this.canUse(p, k)) { if (k !== 'basic' && !this.canUse(p, k)) this.ev('sfx', { s: 'deny', to: p.pid }); return; }
    if (p.ep < sk.ep) { this.ev('sfx', { s: 'deny', to: p.pid }); p.buffer = undefined; return; } const enc = this.encOf(p);
    p.buffer = undefined; p.ep -= sk.ep; p.cd[k] = sk.cd * (k === 'basic' ? (this.has(p, 'lag') ? 1.5 : 1) * (this.has(p, 'freeze') ? 1.25 : 1) / (1 + (p.s.aspd - 1)) : 1 - p.s.cdr) * (k !== 'basic' && k !== 'r' ? (1 - P.up[k] * 0.03) * (P.boons.includes('quick' + k) ? 0.75 : 1) : 1);
    let amp = 1 + P.up[k] * 0.12; p.lastKey === k ? p.keyRun++ : (p.keyRun = 0);
    let crit = 0; if (k === 'q') p.data.qT = this.t; if (k === 'e' && p.data.qT && this.t - p.data.qT < 3) { p.data.qT = 0; crit = this.houseCombo(p); amp *= 1.3; }
    if (k === 'basic') { p.combo = this.t - (p.data.basT ?? -9) < 1.15 ? p.combo + 1 : 1; p.data.basT = this.t; if (p.combo % 3 === 0) { amp *= 1.55; p.data.fin = 1; } if (P.animal === 'tsaabuga') amp *= 1 + Math.min(0.8, p.move * 0.4); if (P.talents.includes('fig1') && p.combo % 3 === 0) amp *= 1.6; if (P.animal === 'tsaabuga') p.move = 0; }
    else { amp *= 1 + p.nextAmp; p.nextAmp = 0; p.casts++; if (P.talents.includes('str1') && p.lastKey !== k) amp *= 1.15; if (P.talents.includes('mag1') && p.ep + sk.ep > 70) amp *= 1.15; if (P.animal === 'temee' && p.casts % 4 === 0) { this.shield(p, p.mhp * 0.16, 6); this.ev('fx', { s: 'rune', x: p.x, y: p.y, id: p.id }); } if (k === 'e' || k === 'r') this.ev('cast', { x: p.x, y: p.y, s: k, id: p.id, c: HOUSES[P.animal].accent }); }
    for (const g of enc?.gs ?? []) { g.seen[k] = (g.seen[k] ?? 0) + 1; const me = p.pid + k; if (k !== 'basic') { for (const o of ['q', 'e', 'r']) if (o !== k) g.mem[p.pid + o] = Math.max(0, (g.mem[p.pid + o] ?? 0) - 1); g.mem[me] = (g.mem[me] ?? 0) + 1; } if (k !== 'basic') g.def?.hooks?.saw?.(new Cast(this, g, enc), p, k); }
    if (k !== 'basic') p.lastKey = k; this.face(p, aim); const c = new Cast(this, p, enc); c.amp = amp; c.key = k; c.a = aim; c.crit = crit; if (k === 'basic') this.lunge(p, aim); this.run(p, KITS[P.animal][k](c), enc);
  }
  /** The target a player has locked, if it can still be hit. */
  locked(p: Ent) { const id = p.inp?.lock; const t = id ? this.ents.find((e) => e.id === id) : undefined; return t && !t.dead && !t.down && t.hp > 0 && t.team !== p.team && t.team !== 2 ? t : undefined; }
  /** Basic attacks step toward an enemy that is just out of reach, so a swing in the right direction lands. */
  private lunge(p: Ent, aim: number) { const near = this.foes(p).map((e) => ({ e, d: Math.hypot(e.x - p.x, e.y - p.y), a: Math.abs(Math.atan2(Math.sin(Math.atan2(e.y - p.y, e.x - p.x) - aim), Math.cos(Math.atan2(e.y - p.y, e.x - p.x) - aim))) })).filter((q) => q.a < 0.8 && q.d < 104).sort((a, b) => a.d - b.d)[0]; if (near && near.d > 40) { const a = Math.atan2(near.e.y - p.y, near.e.x - p.x), n = Math.min(34, near.d - 38); p.kx += Math.cos(a) * n * 6; p.ky += Math.sin(a) * n * 6; } }
  /** Q then E: the House combination. Returns extra critical chance. */
  private houseCombo(p: Ent): number { const a = p.prof!.animal; this.ev('combo', { x: p.x, y: p.y, s: COMBO[a].name, to: p.pid, c: HOUSES[a].accent }); if (a === 'temee') this.shield(p, p.mhp * 0.12, 5); else if (a === 'mazaalai') this.heal(p, p.mhp * 0.05); else if (a === 'tsaabuga') p.sta = Math.min(p.s.sta, p.sta + 40); else if (a === 'togoruu') p.ep = Math.min(p.s.ep, p.ep + 10); return a === 'bukhun' || a === 'irves' ? 1 : a === 'moose' ? 0.3 : 0.1; }
  /** Optional friendly match between student teams. Damage is reduced and nobody loses progress. */
  beginPvp(goal = 7, limit = 180): Enc | undefined {
    const g = this.f.rooms.find((r) => r.id === 'gym'), who = new Set(this.players); if (!g || who.size < 2 || this.encs.length || this.show?.k === 'rite') return;
    const enc: Enc = { id: 'arena', gs: [], who, room: { x: g.x * T, y: g.y * T, w: g.w * T, h: g.h * T }, t: 0, over: 0, won: true, n: who.size, dmgTaken: new Map(), asks: 0, helpUsed: true, foeHelp: true, gravity: 1, used: new Set(), squad: false, duel: false, startHp: 0, hits: {}, dodges: 0, wrong: 0, right: 0, final: 0, pvp: { score: [0, 0], goal, limit, back: new Map() } };
    for (const p of who) { p.ui = undefined; p.ask = undefined; p.st = []; this.place(p, enc); } this.encs.push(enc); this.ev('arena', { s: 'match' }); this.toast(undefined, 'Friendly match: first team to ' + goal + ' points!', 0xffe27a); return enc;
  }
  private place(p: Ent, enc: Enc) { const r = enc.room; p.x = p.team === 0 ? r.x + 130 : r.x + r.w - 130; p.y = r.y + r.h * (0.3 + this.rnd() * 0.4); p.hp = p.mhp; p.ep = Math.max(p.ep, 50); p.sta = p.s.sta; p.willUsed = false; }
  private stepPvp(enc: Enc, m: NonNullable<Enc['pvp']>, dt: number) {
    for (const [p, t] of m.back) { if (!enc.who.has(p)) { m.back.delete(p); continue; } if (t - dt <= 0) { m.back.delete(p); this.place(p, enc); this.revive(p, 1); } else m.back.set(p, t - dt); }
    const gone = [0, 1].find((k) => ![...enc.who].some((p) => p.team === k));
    if (m.score.some((s) => s >= m.goal) || enc.t > m.limit || gone !== undefined) { enc.over = 3; const [a, b] = m.score, w = gone !== undefined ? 1 - gone : a === b ? -1 : a > b ? 0 : 1; for (const p of enc.who) { if (p.down) this.revive(p, 1); const P = p.prof!, won = p.team === w; gainXp(P, won ? 60 : 35); P.coin += won ? 30 : 15; this.refresh(p); this.onSave(p); } this.ev('match', { v: w, s: `${a} : ${b}` }); }
  }
  private stepEnc(enc: Enc, dt: number) {
    enc.t += dt; if (enc.pvp && !enc.over) return this.stepPvp(enc, enc.pvp, dt); if (enc.arena) { enc.arena.t += dt; if (enc.arena.t > enc.arena.dur) enc.arena = undefined; }
    if (enc.over) { enc.over -= dt; if (enc.over <= 0) this.close(enc); return; }
    const up = [...enc.who].filter((p) => !p.down); if (!up.length) return this.lose(enc);
    // Nomluun, the neutral health guardian: two guaranteed rescues per playthrough, then luck.
    const low = up.find((p) => p.hp / p.mhp < 0.24); if (low && !enc.helpUsed) { enc.helpUsed = true; const P = low.prof!; if (P.help < 2 || this.rnd() < 0.25) { P.help++; this.nomluun(low, 0.25 + this.rnd() * 0.1, enc); } }
    const g = enc.gs.find((x) => x.hp / x.mhp < 0.3 && x.state !== 'surrender'); if (g && !enc.foeHelp) { enc.foeHelp = true; if (this.rnd() < 0.12 && enc.id !== 'urnukh') this.nomluun(g, 0.07, enc); }
  }
  private nomluun(e: Ent, k: number, enc: Enc) { const n = this.ent('npc', 'nomluun', 'Nomluun', 2, e.x + 34, e.y - 8); n.enc = enc; this.play(n, 's1', 1.2); this.say(n, e.prof ? 'Breathe. I am on nobody’s side but health’s.' : 'You too, teacher. Sit up straight.'); this.heal(e, e.mhp * k); this.cleanse(e, 1); this.shield(e, e.mhp * (e.prof ? 0.15 : 0.04), 5); if (e.prof) e.ep = Math.min(e.s.ep, e.ep + 30); this.hazard({ x: e.x, y: e.y, team: 2, r: 60, delay: 0, dur: 2, style: 'heal', col: 0x7ae0c0 }); const self = this; this.run(n, (function* () { yield 2600; n.dead = true; self.ev('poof', { x: n.x, y: n.y, s: 'nomluun' }); })(), enc); }
  private stepProj(dt: number) {
    for (const p of [...this.projs]) {
      if (!this.projs.includes(p)) continue; p.t += dt; const h = p.enc?.gravity ?? 1;
      if (p.home && p.src) { const t = (p.src.prof && this.locked(p.src)) || this.victims(p.team, p.enc).sort((a, b) => Math.hypot(a.x - p.x, a.y - p.y) - Math.hypot(b.x - p.x, b.y - p.y))[0]; if (t && Math.hypot(t.x - p.x, t.y - p.y) < 240) { const a = Math.atan2(t.y - p.y, t.x - p.x), c = Math.atan2(p.vy, p.vx), d = Math.atan2(Math.sin(a - c), Math.cos(a - c)), n = c + Math.max(-p.home * dt, Math.min(p.home * dt, d)), v = Math.hypot(p.vx, p.vy); p.vx = Math.cos(n) * v; p.vy = Math.sin(n) * v; } }
      if (p.back && p.t > p.life * 0.45 && p.src) { const a = Math.atan2(p.src.y - p.y, p.src.x - p.x); p.vx += Math.cos(a) * 1500 * dt; p.vy += Math.sin(a) * 1500 * dt; if (p.hit.size && !p.data_) { p.hit.clear(); p.data_ = true; } }
      p.ox += p.vx * dt * h; p.oy += p.vy * dt * h; let nx = p.ox, ny = p.oy; if (p.path) { const [u, v] = p.path(p.t, p); const c = Math.cos(p.ang), s = Math.sin(p.ang); nx += -s * v + c * u; ny += c * v + s * u; }
      const r = p.enc?.room, out = r && !p.thru ? nx < r.x || nx > r.x + r.w || ny < r.y || ny > r.y + r.h : false;
      if (!p.thru && (out || this.wall(nx, ny))) {
        if (p.bounce > 0) { p.bounce--; const bx = (r && (nx < r.x || nx > r.x + r.w)) || this.wall(nx, p.y); if (bx) p.vx = -p.vx; else p.vy = -p.vy; p.ox = p.x; p.oy = p.y; p.hit.clear(); this.ev('fx', { s: 'bounce', x: p.x, y: p.y }); continue; }
        p.boom?.(p); this.ev('fx', { s: 'fizz', x: p.x, y: p.y, c: p.col }); this.projs = this.projs.filter((x) => x !== p); continue;
      }
      p.x = nx; p.y = ny;
      let gone = p.t > p.life; if (gone) p.boom?.(p);
      if (!gone) for (const e of this.victims(p.team, p.enc)) { if (p.hit.has(e.id) || e.z > 24 || Math.hypot(e.x - p.x, e.y - 8 - p.y) > e.r + p.r) continue; p.hit.add(e.id); if (e.iframe > 0 || this.has(e, 'inv')) { if (e.prof && !e.dodgeHit) this.perfectDodge(e); continue; } this.damage(p.src, e, p.dmg, p.dt, { kb: p.kb, ang: Math.atan2(p.vy, p.vx), st: p.st, key: p.key, crit: p.crit }); if (p.pierce-- <= 0) { p.boom?.(p); gone = true; break; } }
      if (gone) this.projs = this.projs.filter((x) => x !== p);
    }
  }
  private stepHaz(dt: number) {
    for (const h of [...this.haz]) {
      const was = h.t; h.t += dt; if (h.follow) { if (h.follow.dead || h.follow.gone) h.t = 1e9; h.x = h.follow.x; h.y = h.follow.y; }
      if (was < h.delay && h.t >= h.delay && h.fx) this.ev('fx', { s: h.fx, x: h.x, y: h.y, v: h.r, c: h.col });
      if (h.t >= h.delay && h.t < h.delay + h.dur) {
        if (h.vr) h.r += h.vr * dt; if (h.tick && h.t - h.delay >= h.next) { h.next += h.tick; h.hit.clear(); }
        const vs = h.each && h.team === 2 ? this.ents.filter((e) => !e.dead && !e.down && e.team !== 2 && (!h.enc || this.encOf(e) === h.enc)) : this.victims(h.team, h.enc);
        for (const e of vs) {
          if (!this.inside(h, e)) continue; if (h.pull) { const a = Math.atan2(h.y - e.y, h.x - e.x); this.shift(e, Math.cos(a) * h.pull * dt, Math.sin(a) * h.pull * dt); }
          if (h.hit.has(e.id) || e.z > 24) continue; h.hit.add(e.id); if ((e.iframe > 0 || this.has(e, 'inv')) && h.dmg) { if (e.prof && !e.dodgeHit) this.perfectDodge(e); if (!h.tick && h.sh !== 'r') h.hit.add(e.id); continue; }
          if (h.dmg) this.damage(h.src, e, h.dmg, h.dt, { kb: h.kb, ang: h.sh === 'l' ? h.ang : Math.atan2(e.y - h.y, e.x - h.x), st: h.st, stun: h.stun, key: h.key, crit: h.crit }); else if (h.st) for (const [k, t, v] of h.st) this.status(e, k, t, v, h.src); h.each?.(e);
        }
      }
      if (h.t >= h.delay + h.dur) { this.haz = this.haz.filter((x) => x !== h); if (h.t < 1e8) h.end?.(); }
    }
  }
}
const COL: Record<DType, number> = { phys: 0xffffff, know: 0x8ad8ff, psy: 0xd89af0, elem: 0xffb05a, digi: 0x2ee6a8, true: 0xff8ad0 };
function computeZero(): Stats { return { hp: 0, ep: 100, atk: 0, know: 0, def: 0, mres: 0, spd: 100, aspd: 1, crit: 0, critD: 0.5, focus: 0, sta: 100, cdr: 0, sres: 0, elemRes: 0, hpP: 0, atkP: 0, knowP: 0, defP: 0, mresP: 0, spdP: 0, focusP: 0, epRegenP: 0, staRegenP: 0, shieldP: 0, xpP: 0, coinP: 0 }; }
export type { Ability, Stair };
