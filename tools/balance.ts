/** Plays every encounter with a bot and prints win rates: node tools/balance.ts [runs] [id] */
import { World } from '../src/sim/world.ts';
import { botInput } from '../src/sim/bot.ts';
import { newProfile, gainXp, addItem, computeStats } from '../src/sim/profile.ts';
import { ITEMS } from '../src/data/items.ts';
import { GUARDIANS } from '../src/sim/guardians/index.ts';
import { ANIMAL_IDS } from '../src/art/animals.ts';
import type { Profile } from '../src/sim/types.ts';
export const seeded = (s: number) => () => { s = (s + 0x6d2b79f5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
export const ROUTE: [string, string[]][] = [['muugii', ['muugii']], ['balsan', ['balsan']], ['suuri', ['suuri']], ['squad', ['balsan', 'suuri', 'muugii']], ['baga', ['baga']], ['oga', ['oga']], ['jack', ['jack']], ['cleaner', ['cleaner']], ['baljka', ['baljka']], ['sarnai', ['sarnai']], ['chemka', ['chemka']], ['anarod', ['anarod']], ['uuganaa', ['uuganaa']], ['tsolmon', ['tsolmon']], ['davaa', ['davaa']], ['oyunsuren', ['oyunsuren']], ['purvee', ['purvee']], ['khuvizaya', ['khuvizaya']], ['oyu', ['oyu']], ['tso', ['tso']], ['sainjargal', ['sainjargal']], ['erhme', ['erhme']], ['buyka', ['buyka']], ['cooks', ['cookA', 'cookB']], ['deegii', ['deegii']], ['tuguldur', ['tuguldur']], ['sanchir', ['sanchir']], ['sobo', ['sobo']], ['lhagva', ['lhagva']], ['urnukh', ['urnukh']]];
/** Give the bot what a normal player would own by this point: XP, skill points and the best matching gear. */
export function prepare(p: Profile, upto: string) {
  for (const [id, gs] of ROUTE) { if (id === upto) break; if (['squad', 'sarnai', 'erhme', 'buyka', 'cooks', 'oyunsuren'].includes(id)) continue; for (const g of gs) { const d = GUARDIANS[g]; gainXp(p, d.xp); for (const l of d.loot) if (ITEMS[l]) addItem(p, l); for (const k in d.perm) (p.perm as any)[k] = ((p.perm as any)[k] ?? 0) + (d.perm as any)[k]; } }
  while (p.sp > 0) { const k = (['basic', 'e', 'q', 'r'] as const).find((q) => p.up[q] < 5); if (!k) break; const low = (['basic', 'e', 'r', 'q'] as const).reduce((a, b) => (p.up[b] < p.up[a] ? b : a)); p.up[low]++; p.sp--; }
  const val = (id: string) => { const q = structuredClone(p); (q.equip as any)[ITEMS[id].slot!] = id; const s = computeStats(q); return s.hp * 0.25 + s.atk * 5 + s.know * 3 + s.def * 0.8 + s.mres * 0.6 + s.crit * 200 + s.cdr * 200; }; for (const id of Object.keys(p.inv)) { const sl = ITEMS[id].slot; if (sl && (!p.equip[sl] || val(id) > val(p.equip[sl]!))) p.equip[sl] = id; } p.inv.bandage = 2;
}
export function fight(id: string, gs: string[], animal: (typeof ANIMAL_IDS)[number], seed: number, o = { acc: 0.7, react: 0.3, skill: 0.6 }, diff: Profile['diff'] = 'normal', n = 1) {
  const w = new World(GUARDIANS[gs[0]].floor, seeded(seed)), g = w.ents.find((e) => e.def?.id === gs[0])!; const ps = Array.from({ length: n }, (_, i) => { const p = newProfile('Bot' + i, animal, 'fighter', diff); p.look = { outfit: 'indoor_navy', shoes: 'indoor' }; prepare(p, id); const e = w.addPlayer('b' + i, p, [(g.x + (i - n / 2) * 20) / 32 - 0.5, (g.y + 90) / 32 - 0.5]); if (w.blocked(e.x, e.y, 11)) { e.x = g.x; e.y = g.y + 60; } return e; });
  const enc = w.begin(id, gs, { squad: gs.length === 3, duel: ['sarnai', 'erhme', 'buyka'].includes(id) })!; if (!enc) throw new Error('no encounter ' + id); const ab = new Set<string>(); let t = 0; for (; t < 420 && !enc.over; t += 1 / 60) { for (const p of ps) botInput(w, p, o); w.step(1 / 60); for (const v of w.evs) if (v.e === 'ability') ab.add(v.s!); w.evs.length = 0; }
  return { won: enc.won, t, hurt: (enc.dmgTaken.get(ps[0]) ?? 0) / ps[0].mhp, hp: ps[0].hp / ps[0].mhp, lvl: ps[0].prof!.lvl, boss: enc.gs.reduce((a, e) => a + e.hp / e.mhp, 0) / enc.gs.length, ab, timeout: t >= 419 };
}
if (process.argv[1]?.endsWith('balance.ts')) {
  const runs = Number(process.argv[2] ?? 8), only = process.argv[3];
  for (const [id, gs] of ROUTE) { if (only && only !== id) continue; let win = 0, H = 0, T = 0, B = 0, to = 0, l = 0; const ab = new Set<string>(); for (let i = 0; i < runs; i++) { const r = fight(id, gs, ANIMAL_IDS[i % 8], i * 77 + 5); win += +r.won; T += r.t; H += r.hurt; B += r.won ? 0 : r.boss; to += +r.timeout; l = r.lvl; r.ab.forEach((x) => ab.add(x)); } const want = gs.flatMap((g) => ['s1', 's2', 'ult'].map((k) => (GUARDIANS[g] as any)[k].name)).filter((x) => !ab.has(x)); console.log(id.padEnd(11), `L${l}`.padEnd(4), `win ${Math.round((win / runs) * 100)}%`.padEnd(9), `${Math.round(T / runs)}s`.padEnd(5), `damage taken ${Math.round((H / runs) * 100)}%`.padEnd(19), win < runs ? `boss left ${Math.round((B / (runs - win)) * 100)}%` : '', to ? `TIMEOUT ${to}` : '', want.length ? 'unused: ' + want.join(', ') : ''); }
}
