/** Player abilities: four per animal. Melee hits are short hazards, so every swing has a real shape. */
import type { Cast } from './cast.ts';
import type { AnimalId } from '../art/animals.ts';
type G = Generator<number, void, any>;
type Kit = Record<'basic' | 'q' | 'e' | 'r', (c: Cast) => G>;
const busy = (c: Cast, ms: number) => { c.me.busy = ms / 1000; };
const step = (c: Cast, d: number) => c.w.shift(c.me, Math.cos(c.a) * d, Math.sin(c.a) * d);
const foe = (c: Cast, r: number) => c.w.foes(c.me).filter((e) => c.dist(e) < r);
const ahead = (c: Cast, d: number): [number, number] => [c.me.x + Math.cos(c.a) * d, c.me.y + Math.sin(c.a) * d];
/** Skills that land at a distance snap to the nearest enemy in front of the aim. */
const target = (c: Cast, max: number): [number, number] => { const k = c.w.locked(c.me); if (k && c.dist(k) < max + 60) { c.a = c.aim(k); return [k.x, k.y]; } const l = c.w.foes(c.me).filter((e) => { const a = Math.abs(Math.atan2(Math.sin(c.aim(e) - c.a), Math.cos(c.aim(e) - c.a))); return c.dist(e) < max && a < 0.7; }).sort((a, b) => c.dist(a) - c.dist(b))[0]; return l ? [l.x, l.y] : ahead(c, max * 0.75); };

export const KITS: Record<AnimalId, Kit> = {
  temee: {
    *basic(c) { busy(c, 300); c.anim('basic', 320); yield 90; c.line(c.a, 62, 34, 1.15, { dt: 'phys', style: 'hoof', col: 0xe8c890, kb: 260 }); },
    *q(c) { busy(c, 350); c.anim('q', 420); c.w.shield(c.me, c.me.mhp * 0.2 * c.amp, 5); c.circle(c.me.x, c.me.y, 78, 1.1, { dt: 'elem', style: 'sandwall', col: 0xd8b070, dur: 0.35, kb: 220 }); for (let i = 0; i < 10; i++) c.shot((i / 10) * 6.28, 230, 0.35, { dt: 'elem', tex: 'grit', col: 0xe8c890, life: 0.5 }); },
    *e(c) { busy(c, 300); c.anim('e', 450); c.zone(c.me.x, c.me.y, 100, 4.5, { k: 0.42, dt: 'elem', style: 'sandstorm', col: 0xd8b070, delay: 0.1, tick: 0.4, follow: c.me, st: [['slow', 0.8, 0.3]] }); },
    *r(c) { busy(c, 600); c.anim('r', 700); c.w.ev('shake', { v: 6 }); const a = c.a, nx = -Math.sin(a), ny = Math.cos(a); for (let j = 0; j < 4; j++) { for (const s of [-1, 0, 1]) c.shot(a, 260, 1.15, { x: c.me.x - Math.cos(a) * 30 + nx * s * 46, y: c.me.y - Math.sin(a) * 30 + ny * s * 46, dt: 'elem', tex: 'ghost_temee', r: 22, pierce: 9, life: 2, kb: 140, thru: true, col: 0xffe2a8 }); yield 230; } },
  },
  moose: {
    *basic(c) { busy(c, 340); c.anim('basic', 360); yield 110; step(c, 6); c.cone(c.a, 60, 2.1, 1.2, { dt: 'phys', style: 'antler', col: 0xf0d8a8, kb: 120 }); },
    *q(c) { busy(c, 420); c.anim('q', 420); yield 130; c.cone(c.a, 74, 1.5, 2.1, { dt: 'phys', style: 'toss', col: 0xf0d8a8, kb: 420, stun: 0.6 }); c.w.ev('shake', { v: 3 }); },
    *e(c) { busy(c, 620); c.anim('e', 600); yield 120; c.me.iframe = 0.12; yield* c.dash(c.a, 250, 420, { k: 2.4, r: 30, kb: 260, stun: 0.5 }); c.circle(c.me.x, c.me.y, 46, 0.9, { dt: 'phys', style: 'quake', col: 0xc9a673 }); c.w.ev('shake', { v: 4 }); },
    *r(c) { busy(c, 700); c.anim('r', 700); yield 300; c.w.ev('shake', { v: 9 }); for (const s of [-0.42, 0, 0.42]) for (let i = 1; i <= 5; i++) { const a = c.a + s; c.circle(c.me.x + Math.cos(a) * i * 48, c.me.y + Math.sin(a) * i * 48, 28, 1.25, { dt: 'elem', style: 'taiga', col: 0x58a878, delay: 0.09 * i, dur: 0.5, kb: 120, stun: 0.5 }); } },
  },
  bukhun: {
    *basic(c) { busy(c, 250); c.anim('basic', 300); step(c, 12); yield 70; c.line(c.a, 50, 30, 1, { dt: 'phys', style: 'horn', col: 0xffc870, kb: 130 }); },
    *q(c) { busy(c, 380); c.anim('q', 420); yield 110; for (let i = 0; i < 3; i++) { c.cone(c.a, 112, 1.1, 0.62, { dt: 'elem', style: 'dust', col: 0xe0c088, dur: 0.22, kb: 90, st: [['weaken', 4, 0.2], ['slow', 2, 0.25]] }); yield 110; } },
    *e(c) { busy(c, 420); c.anim('e', 420); c.me.iframe = 0.42; const x0 = c.me.x, y0 = c.me.y; yield* c.dash(c.a, 205, 260, { k: 1.4, r: 26, kb: 40 }); const l = Math.hypot(c.me.x - x0, c.me.y - y0); c.line(c.a, l, 46, 1.1, { x: x0, y: y0, dt: 'phys', style: 'gust', col: 0xffe2a8, delay: 0.12, crit: 0.2 }); },
    *r(c) { busy(c, 500); c.anim('r', 700); c.w.ev('shake', { v: 5 }); for (let j = 0; j < 3; j++) { const n = 10; for (let i = 0; i < n; i++) c.shot((i / n) * 6.28 + j * 0.3, 270, 0.82, { dt: 'phys', tex: 'ghost_bukhun', r: 15, pierce: 4, life: 1.5, kb: 90, col: 0xffe2a8 }); c.shot(c.a, 300, 1.4, { dt: 'phys', tex: 'ghost_bukhun', r: 17, pierce: 6, life: 1.6, kb: 120, col: 0xffc870 }); yield 260; } },
  },
  irves: {
    *basic(c) { busy(c, 210); c.anim('basic', 240); step(c, 8); yield 50; c.cone(c.a - 0.25, 50, 1.5, 0.5, { dt: 'phys', style: 'claw', col: 0xe8f0ff, kb: 40 }); yield 80; c.cone(c.a + 0.25, 52, 1.5, 0.5, { dt: 'phys', style: 'claw', col: 0xe8f0ff, kb: 50 }); },
    *q(c) { busy(c, 260); c.anim('q', 320); yield 70; c.fan(3, 0.5, 360, 0.95, { ang: c.a, dt: 'elem', tex: 'rosette', r: 10, pierce: 9, life: 1.1, back: true, spin: 12, st: [['freeze', 2, 0]], kb: 20, col: 0xbfe4ff }); },
    *e(c) { busy(c, 500); c.anim('e', 480); const [x, y] = target(c, 220); c.me.iframe = 0.34; yield* c.leap(x - Math.cos(c.a) * 14, y - Math.sin(c.a) * 14, 320, 40); c.circle(c.me.x, c.me.y, 46, 2.5, { dt: 'phys', style: 'claw', col: 0xbfd8ff, crit: 0.35, kb: 40, st: [['vuln', 3, 0.12]] }); c.w.ev('shake', { v: 3 }); },
    *r(c) { busy(c, 1500); const m = c.me, hx = m.x, hy = m.y; c.w.status(m, 'hide', 3.5); c.w.status(m, 'inv', 1.5); c.w.ev('fx', { s: 'vanish', x: hx, y: hy }); for (let i = 0; i < 6; i++) { const t = c.w.foes(m).sort((a, b) => c.dist(a) - c.dist(b)).filter((e) => Math.hypot(e.x - hx, e.y - hy) < 330); const f = t[i % Math.min(2, t.length || 1)]; if (!f) break; const a = i * 2.2; m.x = f.x; m.y = f.y; c.w.shift(m, Math.cos(a) * 34, Math.sin(a) * 30); c.look(a + Math.PI); c.anim('basic', 180); c.line(a + Math.PI, 76, 24, 1.3, { x: m.x, y: m.y, dt: 'phys', style: 'ghostclaw', col: 0xd8e8ff, crit: 0.25, kb: 10 }); yield 210; } m.busy = 0.05; },
  },
  mazaalai: {
    *basic(c) { busy(c, 380); c.anim('basic', 380); yield 130; step(c, 8); const big = c.w.has(c.me, 'giant'); c.cone(c.a, big ? 84 : 56, 1.7, 1.45, { dt: 'phys', style: 'paw', col: 0xffd8a0, kb: 170 }); if (big) { c.ring(...ahead(c, 40), 110, 0.6, { dt: 'phys', style: 'quake', col: 0xd8a060, delay: 0, speed: 320 }); c.w.ev('shake', { v: 3 }); } },
    *q(c) { busy(c, 420); c.anim('q', 450); yield 130; c.w.shield(c.me, c.me.mhp * 0.15 * c.amp, 5); c.ring(c.me.x, c.me.y, 130, 0.9, { dt: 'psy', style: 'roar', col: 0xa0f0d8, delay: 0, speed: 420, w: 30, kb: 120, stun: 0.45, st: [['weaken', 4, 0.15]] }); c.w.ev('shake', { v: 4 }); },
    *e(c) { busy(c, 560); c.anim('e', 520); yield 260; c.circle(...ahead(c, 26), 82, 2.3, { dt: 'phys', style: 'quake', col: 0xd8a060, kb: 180, stun: 0.9 }); c.w.ev('shake', { v: 7 }); },
    *r(c) { busy(c, 600); c.anim('r', 700); c.w.status(c.me, 'giant', 8); c.w.heal(c.me, c.me.mhp * 0.12); c.ring(c.me.x, c.me.y, 170, 1.5, { dt: 'phys', style: 'quake', col: 0xffb05a, delay: 0.3, speed: 300, w: 28, kb: 260 }); c.w.ev('shake', { v: 9 }); },
  },
  yangir: {
    *basic(c) { busy(c, 300); c.anim('basic', 330); yield 100; const [x, y] = ahead(c, 30); c.circle(x, y, 34, 1.15, { dt: 'phys', style: 'horn', col: 0xe0d2b4, kb: 110 }); },
    *q(c) { busy(c, 320); c.anim('q', 350); yield 90; c.shot(c.a, 330, 1.9, { dt: 'phys', tex: 'boulder', r: 13, bounce: 3, pierce: 5, life: 2.2, spin: 9, kb: 200, col: 0xa89888 }); },
    *e(c) { busy(c, 620); c.anim('e', 600); const [x, y] = target(c, 270); c.me.iframe = 0.42; yield* c.leap(x, y, 420, 70); c.circle(c.me.x, c.me.y, 70, 2.2, { dt: 'elem', style: 'crag', col: 0xc8b8a0, dur: 0.4, kb: 160, stun: 0.8 }); c.w.ev('shake', { v: 6 }); },
    *r(c) { busy(c, 500); c.anim('r', 700); const [x, y] = target(c, 280); c.w.ev('shake', { v: 5 }); for (let i = 0; i < 14; i++) { const f = foe(c, 360)[0], px = f && i % 2 ? f.x : x, py = f && i % 2 ? f.y : y, a = c.R(6.28), d = c.R(80); c.circle(px + Math.cos(a) * d, py + Math.sin(a) * d * 0.8, 36, 0.95, { dt: 'elem', style: 'rockfall', col: 0xb0a090, delay: 0.35, dur: 0.25, kb: 70 }); yield 120; } },
  },
  tsaabuga: {
    *basic(c) { busy(c, 260); c.anim('basic', 300); yield 70; step(c, 6); for (const s of [-0.3, 0, 0.3]) c.line(c.a + s, 62, 13, 0.42, { dt: 'phys', style: 'tine', col: 0xe0c8a0, kb: 50 }); },
    *q(c) { busy(c, 200); c.anim('q', 400); const heal = c.me.mhp * 0.011 * c.amp, w = c.w; for (let i = 0; i < 16; i++) { c.zone(c.me.x, c.me.y, 30, 4, { team: 2, delay: 0, tick: 0.5, style: 'aurora', col: i % 2 ? 0x7af0b0 : 0x8a9aff, each: (e) => { if (e.team === c.me.team) { w.heal(e, heal, true); w.status(e, 'haste', 0.7, 0.22); } else if (e.team === 1) w.status(e, 'slow', 0.7, 0.22); } }); yield 150; } },
    *e(c) { busy(c, 460); c.anim('e', 460); c.me.iframe = 0.2; const a = c.a; for (let j = 0; j < 5; j++) { c.zone(c.me.x, c.me.y, 28, 3, { k: 0.2, dt: 'elem', style: 'ice', col: 0xbfeaff, delay: 0, tick: 0.5, st: [['freeze', 1.4, 0], ['slow', 1, 0.2]] }); yield* c.dash(a, 48, 70, { k: j ? 0.55 : 1.1, r: 28, dt: 'elem', kb: 60, stun: j === 4 ? 0.4 : 0 }); } },
    *r(c) { busy(c, 400); c.anim('r', 700); c.zone(c.me.x, c.me.y, 150, 6, { k: 0.3, dt: 'elem', style: 'blizzard', col: 0xd8f4ff, delay: 0.1, tick: 0.5, follow: c.me, st: [['freeze', 0.8, 0]] }); c.w.status(c.me, 'defUp', 6, 0.2); for (let i = 0; i < 14; i++) { const f = foe(c, 190); if (f.length) { const t = f[i % f.length]; c.circle(t.x, t.y, 26, 0.85, { dt: 'elem', style: 'icespike', col: 0xbfeaff, delay: 0.22, dur: 0.3, kb: 20 }); } yield 400; } },
  },
  togoruu: {
    *basic(c) { busy(c, 260); c.anim('basic', 300); yield 70; c.cone(c.a, 66, 2, 0.95, { dt: 'phys', style: 'wing', col: 0xe8eef8, kb: 110 }); },
    *q(c) { busy(c, 260); c.anim('q', 320); yield 60; c.fan(5, 0.62, 400, 0.6, { ang: c.a, dt: 'phys', tex: 'feather', r: 7, life: 1, pierce: 1, crit: 0.1, kb: 20, col: 0xe8eef8 }); },
    *e(c) { busy(c, 560); c.anim('e', 620); const w = c.w, m = c.me; for (let i = 0; i < 3; i++) { c.circle(m.x, m.y, 108, 0.85, { dt: 'elem', style: 'cyclone', col: 0xd8f0f8, dur: 0.2, kb: i === 2 ? 380 : 40 }); for (const p of w.projs) if (p.team !== m.team && Math.hypot(p.x - m.x, p.y - m.y) < 130) { p.team = m.team as 0; p.vx = -p.vx * 1.2; p.vy = -p.vy * 1.2; p.ox = p.x; p.oy = p.y; p.path = undefined; p.home = 0; p.src = m; p.key = 'e'; p.dmg = c.pow(0.6, 'elem'); p.hit.clear(); p.t = 0; } yield 170; } },
    *r(c) { busy(c, 2100); const m = c.me; c.anim('r', 2100); w_inv(c, 1.9); const [x, y] = target(c, 300); for (let i = 0; i < 12; i++) { m.z = Math.min(90, m.z + 14); const a = c.R(6.28), d = c.R(120); c.circle(x + Math.cos(a) * d, y + Math.sin(a) * d * 0.7, 26, 0.5, { dt: 'phys', style: 'featherfall', col: 0xe8eef8, delay: 0.25, kb: 10 }); yield 100; } const t = c.w.foes(m).sort((a, b) => Math.hypot(a.x - x, a.y - y) - Math.hypot(b.x - x, b.y - y))[0], tx = t ? t.x : x, ty = t ? t.y : y, sx = m.x, sy = m.y; for (let i = 1; i <= 12; i++) { m.z = 90 * (1 - i / 12); c.w.shift(m, sx + ((tx - sx) * i) / 12 - m.x, sy + ((ty - sy) * i) / 12 - m.y); yield 22; } m.z = 0; c.circle(m.x, m.y, 92, 3.6, { dt: 'phys', style: 'dive', col: 0xffffff, dur: 0.3, kb: 260, stun: 0.8 }); c.w.ev('shake', { v: 9 }); m.busy = 0.1; },
  },
};
function w_inv(c: Cast, s: number) { c.w.status(c.me, 'inv', s); }
