/**
 * Guardian AI: a state machine (intro, observe, cast, recover, defend, phase, surrender) whose
 * choices are made by utility scores. Reactions are delayed on purpose so every attack stays fair.
 */
import { Cast } from './cast.ts';
import type { Ent, World } from './world.ts';
import type { Ability } from './guardians/def.ts';

const SLOTS = ['basic', 's1', 's2', 'ult', 'xtra'] as const;
export function think(w: World, g: Ent, dt: number) {
  if (g.kind === 'add') return addBrain(w, g, dt);
  const enc = g.enc, d = g.def; if (!enc || !d || enc.over || g.hitstop > 0) return;
  for (const k in g.cd) if (g.cd[k] > 0) g.cd[k] -= dt * (w.has(g, 'cdUp') ? 0.7 : 1) * (enc.n > 4 ? 1.15 : 1) * (1 + (enc.fixed ? 0 : lead(w, g)?.prof?.ngp ?? 0) * 0.08);
  if (w.has(g, 'stun')) { if (g.anim !== 'hurt') w.play(g, 'hurt', 0.4); return; }
  const c = new Cast(w, g, enc); d.hooks?.tick?.(c, dt); if (!enc.who.size) return;
  g.stT -= dt; g.data.react = (g.data.react ?? 0) - dt; g.data.look = (g.data.look ?? 0) - dt;
  const ps = [...enc.who].filter((p) => !p.down); if (!ps.length) return;
  if (!g.tgt || g.tgt.down || !enc.who.has(g.tgt) || g.data.look <= 0) { g.data.look = 3 + w.rnd() * 3; const vis = ps.filter((p) => !w.has(p, 'hide')); g.tgt = vis.length ? vis[Math.floor(w.rnd() * vis.length)] : undefined; if (!g.tgt && g.state !== 'cast') { g.data.look = 0.4; } }
  const t = g.tgt ?? ps[0], lost = !!w.has(t, 'hide');
  // phases
  const ph = d.phases?.[g.phase]; if (ph && g.hp / g.mhp <= ph.at && g.state !== 'phase' && g.state !== 'intro' && !enc.final) {
    g.phase++; w.cancel(g); w.haz = w.haz.filter((h) => !(h.src === g && h.t < h.delay)); g.z = 0; g.state = 'phase'; g.stT = 0.95; w.play(g, 'phase', 0.95); w.ev('phase', { s: ph.name, id: g.id, v: g.phase }); w.say(g, ph.line); for (const p of ps) if (Math.hypot(p.x - g.x, p.y - g.y) < 120) { const a = Math.atan2(p.y - g.y, p.x - g.x); p.kx += Math.cos(a) * 320; p.ky += Math.sin(a) * 320; } g.cd.ult = Math.min(g.cd.ult ?? 0, 3); g.cd.s1 = Math.min(g.cd.s1 ?? 0, 1); ph.on?.(c); return;
  }
  switch (g.state) {
    case 'intro': if (g.stT <= 0) { g.state = 'observe'; g.stT = 0.5; } return;
    case 'phase': if (g.stT <= 0) { g.state = 'observe'; g.stT = 0.2; } return;
    case 'defend': w.face(g, Math.atan2(t.y - g.y, t.x - g.x)); if (g.stT <= 0) { g.state = 'observe'; g.stT = 0.15; } return;
    case 'cast': g.data.castT = (g.data.castT ?? 0) + dt; if (g.data.castT > 30) { w.cancel(g); g.state = 'recover'; g.stT = 0.5; } return;
    case 'recover': if (g.stT > 0) { if (g.at > g.aDur) w.play(g, 'idle', 0); return; } g.state = 'observe'; g.stT = 0.12 + w.rnd() * 0.3; return;
  }
  // guard up after taking a burst of damage
  g.data.hpWas ??= g.hp; g.data.hpT2 = (g.data.hpT2 ?? 0) + dt; if (g.data.hpT2 > 1.5) { if (g.data.hpWas - g.hp > g.mhp * 0.16 && (g.data.defCd ?? 0) < w.t && w.rnd() < 0.4) { g.state = 'defend'; g.stT = 0.55 + w.rnd() * 0.3; g.data.defCd = w.t + 11; w.play(g, 'defend', 1.5); g.data.hpWas = g.hp; g.data.hpT2 = 0; return; } g.data.hpWas = g.hp; g.data.hpT2 = 0; }
  if (g.stT <= 0 && !lost) {
    const dist = Math.hypot(t.x - g.x, t.y - g.y); let best: [number, Ability, string] | undefined;
    for (const k of SLOTS) {
      const ab = d[k]; if (!ab || (g.cd[k] ?? 0) > 0) continue; if (k === 'xtra' && !ps.some((p) => d.house?.includes(p.prof!.animal))) continue;
      let s = k === 'ult' ? 3 : k === 'basic' ? 0.8 : k === 'xtra' ? 1.8 : 1.5; s *= ab.w ?? 1; if (ab.range && dist > ab.range) s *= k === 'basic' ? 0 : 0.25; if (ab.when) s *= ab.when(c); if (g.lastAb === k && k !== 'basic') s *= 0.4; s *= 0.75 + w.rnd() * 0.5; if (s > 0.15 && (!best || s > best[0])) best = [s, ab, k];
    }
    if (best) { cast(w, g, best[1], best[2]); return; } g.stT = 0.12;
  }
  move(w, g, t, dt, lost);
}
const lead = (_w: World, g: Ent) => [...(g.enc?.who ?? [])][0];
export function cast(w: World, g: Ent, ab: Ability, k: string) {
  const enc = g.enc!, c = new Cast(w, g, enc), diff = enc.fixed ? 'normal' : lead(w, g)?.prof?.diff ?? 'normal', haste = (diff === 'master' ? 0.74 : diff === 'story' ? 1.3 : 1) * (g.data.haste ? 1 - g.data.haste : 1); g.state = 'cast'; g.data.castT = 0; g.lastAb = k; g.cd[k] = ab.cd * haste * (0.9 + w.rnd() * 0.2); c.look(); w.play(g, k === 'xtra' ? 's1' : k, k === 'ult' ? 0.9 : 0.5);
  if (k !== 'basic') w.ev('ability', { id: g.id, s: ab.name, x: g.x, y: g.y, v: k === 'ult' ? 2 : 1 });
  w.run(g, (function* () { yield* ab.run(c); if (g.state === 'cast') { g.state = 'recover'; g.stT = (ab.rest ?? (k === 'ult' ? 1.7 : k === 'basic' ? 0.35 : 0.7)) * haste; } })(), enc);
}
function move(w: World, g: Ent, t: Ent, dt: number, lost: boolean) {
  const d = g.def!, dx = t.x - g.x, dy = t.y - g.y, dist = Math.hypot(dx, dy) || 1, a = Math.atan2(dy, dx); let vx = 0, vy = 0; g.data.side ??= 1; g.data.sideT = (g.data.sideT ?? 1) - dt; if (g.data.sideT <= 0) { g.data.side = w.rnd() < 0.5 ? -1 : 1; g.data.sideT = 1.2 + w.rnd() * 1.8; }
  const want = d.range, orbit = d.move === 'orbit' ? 0.9 : d.move === 'kite' ? 0.55 : d.move === 'dash' ? 0.7 : 0.2, far = dist > want * 1.15 ? 1 : dist < want * 0.7 ? (d.move === 'stalk' ? 0 : -1) : 0;
  if (lost) { vx = Math.cos(w.t * 0.8 + g.id); vy = Math.sin(w.t * 1.1 + g.id); } else { vx = Math.cos(a) * far + -Math.sin(a) * orbit * g.data.side; vy = Math.sin(a) * far + Math.cos(a) * orbit * g.data.side; }
  // step out of the way of incoming projectiles, after a human-like delay
  if (g.data.react <= 0 && d.agile) { const p = w.projs.find((q) => q.team !== g.team && q.enc === g.enc && Math.hypot(q.x - g.x, q.y - g.y) < 120); if (p) { g.data.react = 1.1; if (w.rnd() < d.agile) { const s = Math.atan2(p.vy, p.vx) + (Math.PI / 2) * (w.rnd() < 0.5 ? 1 : -1); g.kx += Math.cos(s) * 300; g.ky += Math.sin(s) * 300; w.ev('fx', { s: 'dash', x: g.x, y: g.y, v: s, id: g.id }); } } }
  const r = g.enc!.room, m = 46; if (g.x < r.x + m) vx += 0.9; if (g.x > r.x + r.w - m) vx -= 0.9; if (g.y < r.y + m) vy += 0.9; if (g.y > r.y + r.h - m) vy -= 0.9;
  const l = Math.hypot(vx, vy) || 1, sp = g.s.spd * w.mul(g, 'spd') * (1 + (g.data.spd ?? 0)) * (g.data.walk ?? 1); if (l > 0.2) { const hit = w.shift(g, (vx / l) * sp * dt, (vy / l) * sp * dt); if (hit) g.data.sideT = Math.min(g.data.sideT, 0.15); }
  w.face(g, a); const an = l > 0.2 && sp > 10 ? (sp > 125 ? 'run' : 'walk') : 'idle'; if (g.anim !== an && (g.at >= g.aDur || ['idle', 'walk', 'run'].includes(g.anim))) w.play(g, an, an === 'idle' ? 0 : 99);
}
/** Summoned constructs: alphabet creatures, saiga spirits, pendulums and friends. */
function addBrain(w: World, e: Ent, dt: number) {
  const enc = e.enc; if (e.hitstop > 0 || w.has(e, 'stun')) return; const fs = w.victims(e.team, enc).filter((f) => f.kind !== 'add'); const t = fs.sort((a, b) => Math.hypot(a.x - e.x, a.y - e.y) - Math.hypot(b.x - e.x, b.y - e.y))[0]; e.atkT -= dt; if (!t || !enc || enc.over) return;
  const a = Math.atan2(t.y - e.y, t.x - e.x), d = Math.hypot(t.x - e.x, t.y - e.y), sp = e.s.spd * w.mul(e, 'spd') * (1 + (e.data.spd ?? 0)), o = e.owner!; const go = (ang: number, k = 1) => { w.shift(e, Math.cos(ang) * sp * k * dt, Math.sin(ang) * sp * k * dt); w.face(e, ang); };
  const hz = (x: number, y: number, r: number, delay: number, style: string, col: number) => w.hazard({ x, y, r, team: e.team, src: o, enc, dmg: e.dmg, dt: 'know', delay, style, col, kb: 90 });
  switch (e.ai) {
    case 'chase': if (d > 30) go(a + Math.sin(w.t * 2 + e.id) * 0.4); if (d < 44 && e.atkT <= 0) { e.atkT = 2.2; hz(e.x + Math.cos(a) * 18, e.y + Math.sin(a) * 18, 26, 0.55, 'bite', e.tint ?? 0xffc870); w.play(e, 'basic', 0.5); } break;
    case 'shoot': go(d > 190 ? a : d < 120 ? a + Math.PI : a + 1.57, 0.7); if (e.atkT <= 0) { e.atkT = 2.4 + w.rnd(); w.shot({ x: e.x, y: e.y - 6, ang: a, team: e.team, src: o, enc, dmg: e.dmg, dt: 'know', tex: 'spark', col: e.tint ?? 0x8ad8ff, r: 6 }, 170); } break;
    case 'orbit': { const r = 78, k = w.t * 1.4 + e.id * 1.7; e.x += (o.x + Math.cos(k) * r - e.x) * 0.1; e.y += (o.y + Math.sin(k) * r * 0.8 - e.y) * 0.1; if (e.atkT <= 0 && d < 34) { e.atkT = 1; w.damage(o, t, e.dmg, 'know', { kb: 120, ang: a }); } break; }
    case 'march': if (e.data.ma === undefined) e.data.ma = a; if (w.shift(e, Math.cos(e.data.ma) * sp * dt, Math.sin(e.data.ma) * sp * dt)) e.data.ma = a; w.face(e, e.data.ma); if (d < e.r + 14 && e.atkT <= 0) { e.atkT = 0.9; w.damage(o, t, e.dmg, 'phys', { kb: 190, ang: e.data.ma }); } break;
    case 'turret': if (e.atkT <= 0) { e.atkT = 2.6; const n = 3; for (let i = 0; i < n; i++) w.shot({ x: e.x, y: e.y - 8, ang: a + (i - 1) * 0.28, team: e.team, src: o, enc, dmg: e.dmg, dt: 'know', tex: 'spark', col: e.tint ?? 0x7cc850, r: 6 }, 150); } break;
    case 'decoy': go(d > 130 ? a : a + 1.4, 0.8); if (e.atkT <= 0) { e.atkT = 3; w.shot({ x: e.x, y: e.y - 8, ang: a, team: e.team, src: o, enc, dmg: e.dmg * 0.6, dt: 'psy', tex: 'spark', col: 0xd8a8f0, r: 6 }, 150); } break;
    case 'mine': if (d < 40 && e.atkT <= 0) { e.atkT = 9; e.life = 0.75; hz(e.x, e.y, 52, 0.7, 'impact', e.tint ?? 0xff8a5a); } break;
    case 'heal': go(a + Math.PI, 0.6); if (e.atkT <= 0) { e.atkT = 3; w.heal(o, o.mhp * 0.012); w.ev('fx', { s: 'link', x: e.x, y: e.y, id: o.id }); } break;
  }
  if (e.ai !== 'orbit' && e.ai !== 'turret' && e.ai !== 'static' && e.ai !== 'mine' && e.at > e.aDur) w.play(e, 'walk', 99);
}
