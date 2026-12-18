/** Plays the secret boss with bots of different strength: node tools/examiner.ts [runs] */
import { World } from '../src/sim/world.ts';
import { botInput } from '../src/sim/bot.ts';
import { newProfile, gainXp, MAX_LVL, computeStats } from '../src/sim/profile.ts';
import { BOONS } from '../src/data/boons.ts';
import { ANIMAL_IDS } from '../src/art/animals.ts';
import { prepare, seeded } from './balance.ts';
import { CAP, summonExaminer } from '../src/sim/codes.ts';
import type { Profile } from '../src/sim/types.ts';
type Animal = (typeof ANIMAL_IDS)[number];
/** The strongest honest student: level 30, every teacher passed, all skills and lessons, the best gear. */
export function maxed(animal: Animal, diff: Profile['diff'] = 'normal') {
  const p = newProfile('Max', animal, 'fighter', diff); gainXp(p, 1e6); p.lvl = MAX_LVL; p.sp = 20; prepare(p, 'none'); p.up = { basic: 5, q: 5, e: 5, r: 5 }; p.sp = 0; p.talents = ['fig1', 'str1', 'tri2', 'sup2', 'fig2']; p.boons = Object.keys(BOONS).slice(0, 12); p.inv.bandage = 5; p.equip.emblem = 'emblem_urnukh'; p.look = { outfit: 'indoor_navy', shoes: 'indoor' }; return p;
}
export function exam(p: Profile, seed: number, o: { acc: number; react: number; skill: number }, floor = 'F4', limit = 900) {
  const w = new World(floor, seeded(seed)), e = w.addPlayer('b', p); if (!summonExaminer(w, e)) throw new Error('no hall on ' + floor); const enc = w.encs[0], g = enc.gs[0]; let t = 0; const seen: number[] = [];
  for (; t < limit && !enc.over; t += 1 / 60) { botInput(w, e, o); w.step(1 / 60); w.evs.length = 0; seen[g.phase] ??= Math.round(t); } return { won: enc.won, t, left: g.hp / g.mhp, phase: g.phase, seen, hurt: (enc.dmgTaken.get(e) ?? 0) / e.mhp, w, e };
}
if (process.argv[1]?.endsWith('examiner.ts')) {
  const runs = Number(process.argv[2] ?? 8), who: [string, (a: Animal) => Profile, { acc: number; react: number; skill: number }][] = [
    ['level 1, expert', (a) => newProfile('New', a, 'fighter', 'story'), { acc: 1, react: 0.15, skill: 1 }], ['mid-game, expert', (a) => { const p = newProfile('Mid', a, 'fighter', 'normal'); prepare(p, 'tso'); return p; }, { acc: 1, react: 0.15, skill: 1 }],
    ['max, average', (a) => maxed(a), { acc: 0.7, react: 0.3, skill: 0.6 }], ['max, good', (a) => maxed(a), { acc: 0.9, react: 0.2, skill: 0.85 }], ['max, expert', (a) => maxed(a), { acc: 1, react: 0.12, skill: 1 }], ['max, expert, story', (a) => maxed(a, 'story'), { acc: 1, react: 0.12, skill: 1 }], ['max, expert, master', (a) => maxed(a, 'master'), { acc: 1, react: 0.12, skill: 1 }]];
  const best: Record<string, number> = {}; for (const a of ANIMAL_IDS) { const s = computeStats(maxed(a)); for (const k in CAP) best[k] = Math.max(best[k] ?? 0, s[k as 'hp']); } console.log('highest honest stats', Object.fromEntries(Object.entries(best).map(([k, v]) => [k, `${+v.toFixed(2)}/${CAP[k as 'hp']}`])));
  for (const [n, mk, o] of who) { let win = 0, T = 0, L = 0, P = 0, H = 0; const by: string[] = []; for (let i = 0; i < runs; i++) { const r = exam(mk(ANIMAL_IDS[i % 8]), i * 91 + 7, o); win += +r.won; T += r.t; L += r.left; P += r.phase + 1; H += r.hurt; if (r.won) by.push(ANIMAL_IDS[i % 8]); } console.log(n.padEnd(22), `win ${Math.round((100 * win) / runs)}%`.padEnd(9), `${Math.round(T / runs)}s`.padEnd(6), `boss left ${Math.round((100 * L) / runs)}%`.padEnd(15), `paper ${(P / runs).toFixed(1)}`, `taken ${H / runs | 0}x`, by.join(' ')); }
}
