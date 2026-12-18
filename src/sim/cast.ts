/** The attack vocabulary. Player kits and guardian abilities are short generator scripts written with these verbs. */
import type { Enc, Ent, Haz, Proj, World } from './world.ts';
import type { DType } from './types.ts';
import type { Subject } from '../data/questions.ts';
import { isRight, pick } from '../data/questions.ts';
import { tierOf } from './profile.ts';

export interface Opt {
  delay?: number; dur?: number; tick?: number; dt?: DType; style?: string; col?: number; kb?: number; stun?: number; st?: [string, number, number][]; x?: number; y?: number; w?: number; from?: number; speed?: number; label?: string; follow?: Ent; pull?: number; each?: (e: Ent) => void; end?: () => void; fx?: string; team?: 0 | 1 | 2; crit?: number; arc?: number; script?: boolean; safe?: boolean;
}
export interface SOpt { dt?: DType; tex?: string; txt?: string; col?: number; r?: number; life?: number; pierce?: number; bounce?: number; home?: number; path?: (t: number, p: Proj) => [number, number]; st?: [string, number, number][]; kb?: number; boom?: (p: Proj) => void; spin?: number; scale?: number; x?: number; y?: number; back?: boolean; crit?: number; thru?: boolean }
type Gen = Generator<number, void, any>;

export class Cast {
  w: World; me: Ent; enc?: Enc; amp = 1; key?: string; a = 0; crit = 0;
  constructor(w: World, me: Ent, enc?: Enc) { this.w = w; this.me = me; this.enc = enc; }
  get tgt(): Ent { const m = this.me; if (m.tgt && !m.tgt.down && !m.tgt.dead && m.tgt.hp > 0) return m.tgt; return this.foes()[0] ?? m; }
  foes() { const m = this.me; return this.w.foes(m).filter((e) => e.kind === 'player' || m.kind === 'player').sort((a, b) => Math.hypot(a.x - m.x, a.y - m.y) - Math.hypot(b.x - m.x, b.y - m.y)); }
  get ph() { return this.me.phase; }
  get room() { return this.enc?.room ?? { x: this.me.x - 300, y: this.me.y - 200, w: 600, h: 400 }; }
  get cx() { return this.room.x + this.room.w / 2; } get cy() { return this.room.y + this.room.h / 2; }
  R(a = 1, b?: number) { return b === undefined ? this.w.rnd() * a : a + this.w.rnd() * (b - a); }
  one<V>(l: readonly V[]): V { return l[Math.floor(this.w.rnd() * l.length)]; }
  /** Pattern size grows with the number of players, one extra for every two teammates. */
  n(base: number) { return base + Math.floor(((this.enc?.n ?? 1) - 1) / 2); }
  aim(e: Ent = this.tgt, lead = 0) { return Math.atan2(e.y + e.vy * lead - this.me.y, e.x + e.vx * lead - this.me.x); }
  dist(e: Ent = this.tgt) { return Math.hypot(e.x - this.me.x, e.y - this.me.y); }
  pow(k: number, dt: DType) { const s = this.me.s; return k * this.amp * (this.me.prof ? (dt === 'phys' ? s.atk : s.know) : s.atk); }
  spot(m = 50): [number, number] { const r = this.room; for (let i = 0; i < 12; i++) { const x = r.x + m + this.R(r.w - 2 * m), y = r.y + m + this.R(r.h - 2 * m); if (!this.w.blocked(x, y, 16)) return [x, y]; } return [this.cx, this.cy]; }
  clampRoom(x: number, y: number, m = 24): [number, number] { const r = this.room; return [Math.max(r.x + m, Math.min(r.x + r.w - m, x)), Math.max(r.y + m, Math.min(r.y + r.h - m, y))]; }

  private hz(h: Partial<Haz>, k: number, o: Opt): Haz {
    const dt = o.dt ?? 'know'; return this.w.hazard({ x: o.x ?? this.me.x, y: o.y ?? this.me.y, team: o.team ?? (this.me.team as 0 | 1), src: this.me, enc: this.enc, key: this.key, dmg: k ? this.pow(k, dt) : 0, dt, delay: o.delay ?? (this.me.prof ? 0 : 0.75), dur: o.dur ?? 0.14, tick: o.tick ?? 0, style: o.style ?? 'impact', col: o.col ?? 0xffffff, kb: o.kb ?? 60, stun: o.stun ?? 0, st: o.st, label: o.label, follow: o.follow, pull: o.pull ?? 0, each: o.each, end: o.end, fx: o.fx, crit: (o.crit ?? 0) + this.crit, script: o.script, safe: o.safe, ...h });
  }
  circle(x: number, y: number, r: number, k: number, o: Opt = {}) { return this.hz({ sh: 'c', x, y, r }, k, o); }
  /** Expanding shock ring: step through it with a dodge or outrun it. */
  ring(x: number, y: number, to: number, k: number, o: Opt = {}) { const sp = o.speed ?? 190, from = o.from ?? 16; return this.hz({ sh: 'r', x, y, r: from, w: o.w ?? 18, vr: sp, dur: (to - from) / sp }, k, { delay: 0.45, ...o, dur: (to - from) / sp }); }
  line(ang: number, len: number, w: number, k: number, o: Opt = {}) { return this.hz({ sh: 'l', ang, len, w }, k, o); }
  cone(ang: number, r: number, arc: number, k: number, o: Opt = {}) { return this.hz({ sh: 'k', ang, r, arc }, k, o); }
  box(x: number, y: number, w: number, h: number, k: number, o: Opt = {}) { return this.hz({ sh: 'b', x, y, w, len: h, r: Math.max(w, h) / 2 }, k, o); }
  /** Lasting area. `k` is damage per tick; leave it 0 for pure effects. */
  zone(x: number, y: number, r: number, dur: number, o: Opt & { k?: number } = {}) { return this.hz({ sh: 'c', x, y, r }, o.k ?? 0, { delay: 0.5, tick: 0.5, kb: 0, ...o, dur }); }
  shot(ang: number, spd: number, k: number, o: SOpt = {}): Proj {
    const m = this.me, dt = o.dt ?? 'know'; return this.w.shot({ x: o.x ?? m.x + Math.cos(ang) * 14, y: o.y ?? m.y - 10 + Math.sin(ang) * 10, ang, team: m.team as 0 | 1, src: m, enc: this.enc, key: this.key, dmg: this.pow(k, dt), dt, ...clean({ tex: o.tex, txt: o.txt, col: o.col, r: o.r, life: o.life, pierce: o.pierce, bounce: o.bounce, home: o.home, path: o.path, st: o.st, kb: o.kb, boom: o.boom, spin: o.spin, scale: o.scale, back: o.back, crit: o.crit, thru: o.thru }) }, spd);
  }
  fan(n: number, spread: number, spd: number, k: number, o: SOpt & { ang?: number; txts?: string[] } = {}) { const a = o.ang ?? this.aim(); for (let i = 0; i < n; i++) this.shot(a + (n > 1 ? (i / (n - 1) - 0.5) * spread : 0), spd, k, { ...o, txt: o.txts ? this.one(o.txts) : o.txt }); }
  burst(n: number, spd: number, k: number, o: SOpt & { off?: number; txts?: string[] } = {}) { for (let i = 0; i < n; i++) this.shot((o.off ?? 0) + (i / n) * Math.PI * 2, spd, k, { ...o, txt: o.txts ? o.txts[i % o.txts.length] : o.txt }); }
  anim(a: string, ms = 400) { this.w.play(this.me, a, ms / 1000); }
  look(a = this.aim()) { this.w.face(this.me, a); }
  *dash(ang: number, dist: number, ms: number, hit?: { k: number; r?: number } & Opt): Gen {
    const step = 16, n = Math.max(1, Math.round(ms / step)), seen = new Set<number>(); this.look(ang); this.w.ev('fx', { s: 'dash', x: this.me.x, y: this.me.y, v: ang, id: this.me.id });
    for (let i = 0; i < n; i++) {
      this.w.shift(this.me, (Math.cos(ang) * dist) / n, (Math.sin(ang) * dist) / n);
      if (hit) for (const e of this.w.victims(this.me.team, this.enc)) if (!seen.has(e.id) && Math.hypot(e.x - this.me.x, e.y - this.me.y) < (hit.r ?? 22) + e.r * 0.5) { seen.add(e.id); this.w.damage(this.me, e, this.pow(hit.k, hit.dt ?? 'phys'), hit.dt ?? 'phys', { kb: hit.kb ?? 160, ang, st: hit.st, stun: hit.stun, key: this.key, crit: hit.crit }); hit.each?.(e); }
      yield step;
    }
  }
  *leap(x: number, y: number, ms: number, h = 46): Gen { const m = this.me, sx = m.x, sy = m.y, n = Math.round(ms / 16); [x, y] = this.enc ? this.clampRoom(x, y, 20) : [x, y]; this.look(Math.atan2(y - sy, x - sx)); for (let i = 1; i <= n; i++) { const t = i / n; m.z = Math.sin(t * Math.PI) * h; this.w.shift(m, sx + (x - sx) * t - m.x, sy + (y - sy) * t - m.y); yield 16; } m.z = 0; }
  /** Guardian openings: staggered and exposed for a while. */
  open(sec: number) { const m = this.me; if (m.state === 'surrender') return; this.w.cancel(m); m.z = 0; m.state = 'recover'; m.stT = sec; m.sh = 0; this.w.status(m, 'vuln', sec, 0.3); this.w.play(m, 'surrender', sec); this.w.ev('fx', { s: 'open', x: m.x, y: m.y }); }
  shield(f: number, sec = 10) { this.w.shield(this.me, this.me.mhp * f, sec); }
  say(s: string) { this.w.say(this.me, s); }
  arena(style: string, sec: number) { if (this.enc) this.enc.arena = { style, t: 0, dur: sec }; this.w.ev('arena', { s: style, x: this.cx, y: this.cy }); }
  toast(s: string, c = 0xffe27a) { for (const p of this.enc?.who ?? []) this.w.toast(p, s, c); }
  st(e: Ent, k: string, d: number, v = 0) { this.w.status(e, k, d, v, this.me); }
  hurt(e: Ent, k: number, dt: DType = 'true') { this.w.damage(this.me, e, this.pow(k, dt), dt); }
  all(fn: (p: Ent) => void) { for (const p of this.enc?.who ?? []) if (!p.down) fn(p); }

  summon(sprite: string, n: number, o: { hp?: number; ai?: string; k?: number; life?: number; spd?: number; name?: string; r?: number; solid?: boolean; tint?: number; at?: [number, number][]; scale?: number; res?: number } = {}): Ent[] {
    const out: Ent[] = []; n = o.at ? o.at.length : n; const have = this.w.ents.filter((e) => e.kind === 'add' && e.owner === this.me && !e.dead).length; n = Math.min(n, 12 - have);
    for (let i = 0; i < n; i++) {
      const [x, y] = o.at ? o.at[i] : this.clampRoom(this.me.x + Math.cos((i / n) * 6.28 + 0.6) * 62, this.me.y + Math.sin((i / n) * 6.28 + 0.6) * 46, 30), e = this.w.ent('add', sprite, o.name ?? '', this.me.team, x, y);
      if (this.w.blocked(x, y, 10)) [e.x, e.y] = this.spot();
      e.enc = this.enc; e.owner = this.me; e.ai = o.ai ?? 'chase'; e.life = o.life ?? 18; e.r = o.r ?? 10; e.mhp = e.hp = this.me.prof ? 60 : Math.max(20, Math.round((this.me.mhp / (this.enc?.n ?? 1)) * (o.hp ?? 0.03))); e.s = { ...this.me.s, spd: o.spd ?? 70, def: 0, mres: 0 }; e.dmg = (o.k ?? 0.5) * this.me.s.atk; e.solid = o.solid; e.tint = o.tint; e.scale = o.scale ?? 1; e.atkT = 1 + this.R(1); if (o.res) e.data.resist = o.res; this.w.ev('poof', { x: e.x, y: e.y, s: sprite }); out.push(e);
    }
    return out;
  }
  adds(sprite?: string) { return this.w.ents.filter((e) => e.kind === 'add' && e.owner === this.me && !e.dead && (!sprite || e.sprite === sprite)); }

  /** Question answered with buttons while the fight goes on. */
  ask(s: Subject, title: string, sec: number, cb: (p: Ent, ok: boolean) => void) { for (const p of this.enc?.who ?? []) if (!p.down && !p.ask) this.w.ask(p, s, title, sec, (ok) => cb(p, ok)); }
  /** Question answered with your feet: stand on the right platform when time runs out. */
  *pads(s: Subject, title: string, sec: number, o: { k?: number; dt?: DType; style?: string; col?: number; good?: (p: Ent) => void; bad?: (p: Ent) => void; during?: (i: number) => void } = {}): Gen {
    const enc = this.enc; if (!enc) return; const lead = [...enc.who][0], easy = lead.prof!.diff === 'story' && !enc.fixed, q = pick(s, enc.fixed ? 3 : tierOf(lead.prof!), this.w.rnd, { mem: lead.prof!.q, used: enc.used, drop: easy ? 1 : 0 }), n = q.o.length, R = this.room, rx = Math.min(R.w * 0.32, 190), foc = Math.max(...[...enc.who].map((p) => p.s.focus)); sec *= 1 + Math.min(0.35, foc / 180); if (easy) sec *= 1.4;
    const at: [number, number][] = q.o.map((_, i) => [this.cx + (i - (n - 1) / 2) * ((rx * 2) / Math.max(1, n - 1)), this.cy + (i % 2 ? 46 : -14) + 20]);
    const pads = q.o.map((t, i) => this.w.hazard({ x: at[i][0], y: at[i][1], r: 38, team: 2, enc, delay: 0, dur: sec, style: 'pad', col: o.col ?? 0xffe27a, label: t, script: q.script, ok: i === q.a }));
    for (const p of enc.who) if (!p.down) p.ask = { id: this.w.ids++, q, t: 0, dur: sec, title, cb: () => {}, timed: false, pads: true };
    const beats = Math.floor(sec / 1.1); for (let i = 0; i < beats; i++) { o.during?.(i); yield (sec * 1000) / beats; }
    for (const p of [...enc.who]) { if (p.ask?.pads) p.ask = undefined; if (p.down) continue; const i = at.findIndex((a) => Math.hypot(a[0] - p.x, a[1] - p.y) < 44), ok = isRight(q, i); this.w.scored(p, s, ok, q); if (ok) o.good?.(p); else { if (o.k) this.hurt(p, o.k, o.dt ?? 'know'); o.bad?.(p); } }
    for (const h of pads) h.t = 1e9; this.w.ev('fx', { s: 'padend', x: at[q.a][0], y: at[q.a][1] }); this.w.ev('shake', { v: 3 });
  }
}
function clean<V extends object>(o: V): V { for (const k in o) if (o[k] === undefined) delete o[k]; return o; }
