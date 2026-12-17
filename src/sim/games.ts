/** Short games that happen in the room itself: races, dodging, touching things in order, memory paths. 15 to 60 seconds each. */
import type { Ent, Haz, World } from './world.ts';
import { b } from '../data/plot.ts';
const T = 32;
type Done = (ok: boolean, score: number) => void;
export const roomPx = (w: World, p: Ent) => { const r = w.roomOf(p.x, p.y) ?? w.f.rooms[0]; return { x: r.x * T, y: r.y * T, w: r.w * T, h: r.h * T }; };
/** Free floor spots spread over a room, far enough from each other. */
export function spots(w: World, r: { x: number; y: number; w: number; h: number }, n: number, gap = 90, from?: [number, number]): [number, number][] { const o: [number, number][] = from ? [from] : []; for (let g = gap; o.length < n + (from ? 1 : 0) && g > 24; g -= 8) for (let i = 0; i < 60 && o.length < n + (from ? 1 : 0); i++) { const x = r.x + 44 + w.rnd() * (r.w - 88), y = r.y + 56 + w.rnd() * (r.h - 92); if (!w.blocked(x, y, 18) && o.every((q) => Math.hypot(q[0] - x, q[1] - y) > g)) o.push([x, y]); } return from ? o.slice(1) : o; }
/** Runs `tick` about 30 times a second until it returns true, the time is up, or the student leaves or starts a fight. */
function game(w: World, p: Ent, sec: number, tick: (t: number, dt: number) => boolean | undefined, end: (how: 'ok' | 'time' | 'left', t: number) => void) {
  if (p.data.game) return; p.data.game = 1; const r = roomPx(w, p), t0 = w.t; p.deliver = { to: '', t: sec, label: b('Цаг¦Time') };
  const gen = (function* () { let how: 'ok' | 'time' | 'left' = 'time'; while (w.t - t0 < sec) { if (p.gone) return; if (w.encOf(p) || p.x < r.x - 70 || p.y < r.y - 70 || p.x > r.x + r.w + 70 || p.y > r.y + r.h + 70) { how = 'left'; break; } if (tick(w.t - t0, 0.03)) { how = 'ok'; break; } yield 30; } p.data.game = 0; p.deliver = undefined; end(how, w.t - t0); })();
  // The referee owns the game, so a dodge or a skill of the student never cancels it.
  w.run({ ...p, id: -1 } as Ent, gen);
}
const mark = (w: World, x: number, y: number, o: Partial<Haz>): Haz => w.hazard({ x, y, r: 26, team: 2, delay: 0, dur: 99, style: 'lamplit', col: 0xffe27a, key: 'game', ...o }), stop = (l: Haz[]) => l.forEach((h) => (h.t = 1e9)), on = (p: Ent, h: Haz, k = 8) => Math.hypot(h.x - p.x, h.y - p.y) < h.r + k;

/** Touch the lights in order. A rival may run the same course. */
export function race(w: World, p: Ent, pts: [number, number][], o: { rival?: Ent; pace?: number; sec?: number }, done: Done) {
  let i = 0, ri = 0; const rv = o.rival, home: [number, number] = rv ? [rv.x, rv.y] : [0, 0], hs = pts.map(([x, y], k) => mark(w, x, y, { col: k ? 0x8ab0f0 : 0xffe27a, style: k ? 'tile' : 'lamplit', label: String(k + 1) })); let lost = false, t1 = 0; if (rv) rv.data.busy = 1;
  game(w, p, o.sec ?? 45, (t, dt) => { if (i < hs.length && on(p, hs[i])) { hs[i].t = 1e9; i++; w.ev('sfx', { s: 'ask', to: p.pid }); w.ev('fx', { s: 'rune', x: p.x, y: p.y }); if (hs[i]) { hs[i].col = 0xffe27a; hs[i].style = 'lamplit'; } } if (rv && ri < pts.length && t > 0.5) { const [x, y] = pts[ri], d = Math.hypot(x - rv.x, y - rv.y), v = (o.pace ?? 150) * dt; if (d < 12) ri++; else { rv.x += ((x - rv.x) / d) * Math.min(d, v); rv.y += ((y - rv.y) / d) * Math.min(d, v); w.face(rv, Math.atan2(y - rv.y, x - rv.x)); if (rv.anim !== 'run') w.play(rv, 'run', 99); } if (ri >= pts.length) { lost = true; w.play(rv, 'idle', 0); } } t1 = t; return i >= hs.length; },
    (how) => { stop(hs); if (rv) { rv.data.busy = 0; rv.x = home[0]; rv.y = home[1]; w.play(rv, 'idle', 0); } if (how === 'left') return; done(how === 'ok' && !lost, how === 'ok' ? t1 : 99); });
}
/** Balls fly across the floor. Stay on your feet; a dodge passes through them. */
export function balls(w: World, p: Ent, sec: number, allow: number, done: Done) {
  const r = roomPx(w, p), l: { h: Haz; vx: number; vy: number }[] = []; let next = 0.8, hits = 0, safe = 0;
  game(w, p, sec, (t, dt) => { if (t > next) { next = t + Math.max(0.3, 0.75 - t * 0.02); const side = Math.floor(w.rnd() * 4), x = side === 0 ? r.x + 20 : side === 1 ? r.x + r.w - 20 : r.x + w.rnd() * r.w, y = side === 2 ? r.y + 20 : side === 3 ? r.y + r.h - 20 : r.y + w.rnd() * r.h, a = Math.atan2(p.y + p.vy * 0.4 - y, p.x + p.vx * 0.4 - x) + (w.rnd() - 0.5) * 0.5, v = 170 + t * 5; l.push({ h: mark(w, x, y, { r: 13, style: 'dodgeball', col: [0xff8a5a, 0xf4f4ff, 0xffd04a][Math.floor(w.rnd() * 3)] }), vx: Math.cos(a) * v, vy: Math.sin(a) * v }); } for (const q of l) { q.h.x += q.vx * dt; q.h.y += q.vy * dt; if (q.h.x < r.x || q.h.y < r.y || q.h.x > r.x + r.w || q.h.y > r.y + r.h) q.h.t = 1e9; else if (p.iframe <= 0 && t > safe && q.h.t < 99 && on(p, q.h, 5)) { hits++; safe = t + 0.8; q.h.t = 1e9; w.ev('hit', { id: p.id, x: p.x, y: p.y - 10, s: 'phys', v: 0.2, to: p.pid }); w.play(p, 'hurt', 0.25); w.toast(p, b(`Оногдлоо: ${hits}/${allow}¦Hit: ${hits} of ${allow}`), 0xffb0a0); } } return hits > allow; },
    (how) => { stop(l.map((q) => q.h)); if (how === 'left') return; done(how === 'time', Math.round(100 - (hits / (allow + 1)) * 60)); });
}
/** Labels lie on the floor: step on the right ones in the right order. */
export function sequence(w: World, p: Ent, right: string[], decoy: string[], o: { sec?: number; script?: boolean; any?: boolean; miss?: number }, done: Done) {
  const all = [...right, ...decoy], at = spots(w, roomPx(w, p), all.length, 92, [p.x, p.y]), miss = o.miss ?? 2; if (at.length < all.length) return done(true, 70); let i = 0, bad = 0, inside: Haz | undefined = undefined as Haz | undefined;
  const hs = all.map((label, k) => mark(w, at[k][0], at[k][1], { r: 27, label: label.trim(), script: o.script, key: 'g:' + label, style: 'goal', col: 0x8ab0f0 })), left = new Set(right);
  game(w, p, o.sec ?? 45, () => { const h = hs.find((q) => q.t < 1e8 && on(p, q, 0)); if (h && h !== inside) { const good = o.any ? left.has(h.key!.slice(2)) : h.key!.slice(2) === right[i] || (h.label === right[i].trim()); if (good) { left.delete(h.key!.slice(2)); i++; h.t = 1e9; w.ev('sfx', { s: 'ask', to: p.pid }); w.ev('fx', { s: 'rune', x: h.x, y: h.y }); } else { bad++; w.ev('sfx', { s: 'wrong', to: p.pid }); w.ev('fx', { s: 'fizz', x: h.x, y: h.y, c: 0xff7a7a }); if (o.any) h.t = 1e9; } } inside = h; return i >= right.length || bad > miss; },
    (how) => { stop(hs); if (how === 'left') return; done(i >= right.length, Math.max(55, 100 - bad * 15)); });
}
/** Lights show a path once. Walk it from memory. */
export function memory(w: World, p: Ent, len: number, done: Done) {
  const r = roomPx(w, p), cols = 4, rows = 3, gx = (k: number) => r.x + r.w / 2 + ((k % cols) - 1.5) * 92, gy = (k: number) => r.y + r.h / 2 + 24 + (Math.floor(k / cols) - 1) * 84, free = Array.from({ length: 12 }, (_, k) => k).filter((k) => !w.blocked(gx(k), gy(k), 14)); let path: number[] = []; for (let tries = 0; tries < 40 && path.length < len; tries++) { path = [free[Math.floor(w.rnd() * free.length)]]; for (let q = 0; path.length < len && q < 99; q++) { const c = path[path.length - 1], n = [c + 1, c - 1, c + 4, c - 4].filter((k) => free.includes(k) && !(c % 4 === 3 && k === c + 1) && !(c % 4 === 0 && k === c - 1) && !path.includes(k)); if (!n.length) break; path.push(n[Math.floor(w.rnd() * n.length)]); } }
  path.forEach((k, i) => w.hazard({ x: gx(k), y: gy(k), r: 34, team: 2, delay: 0.5 + i * 0.5, dur: 0.6, style: 'lamplit', col: 0xa0ffd8, key: 'game' })); let hs: Haz[] = [], i = 0, inside = -1, bad = 0; const show = 0.9 + path.length * 0.5;
  game(w, p, show + 26, (t) => { if (t < show) return; if (!hs.length) { w.toast(p, b('Одоо алхаарай!¦Now walk it!'), 0xffe27a); hs = Array.from({ length: cols * rows }, (_, k) => mark(w, gx(k), gy(k), { r: 34, style: 'tile', col: free.includes(k) ? 0x8ab0f0 : 0x4a4468 })); inside = hs.findIndex((h) => on(p, h, -4)); if (inside === path[0]) { hs[inside].col = 0xa0ffd8; hs[inside].style = 'lamplit'; i = 1; } return; } const k = hs.findIndex((h) => on(p, h, -4)); if (k >= 0 && k !== inside) { if (k === path[i]) { hs[k].col = 0xa0ffd8; hs[k].style = 'lamplit'; i++; w.ev('sfx', { s: 'ask', to: p.pid }); } else if (i > 0 && !path.slice(0, i).includes(k)) { bad++; w.ev('sfx', { s: 'wrong', to: p.pid }); hs[k].col = 0xff7a7a; } } inside = k; return i >= path.length || bad > 2; },
    (how) => { stop(hs); if (how === 'left') return; done(i >= path.length, Math.max(60, 100 - bad * 15)); });
}
/** Sweep every spot before the time runs out. */
export function sweep(w: World, p: Ent, n: number, sec: number, done: Done) { const at = spots(w, roomPx(w, p), n, 70), hs = at.map(([x, y]) => mark(w, x, y, { r: 20, style: 'puddle', col: 0x7ab8d8 })); let k = 0; game(w, p, sec, () => { for (const h of hs) if (h.t < 1e8 && on(p, h, 4)) { h.t = 1e9; k++; w.ev('sfx', { s: 'splash', to: p.pid }); w.ev('fx', { s: 'fizz', x: h.x, y: h.y, c: 0xa8e4ff }); } return k >= hs.length; }, (how, t) => { stop(hs); if (how === 'left') return; done(k >= hs.length, Math.round(100 - (t / sec) * 35)); }); }
