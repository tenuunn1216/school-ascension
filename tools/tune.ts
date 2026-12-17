/** Measures fights and prints new [health, damage] multipliers that reach the target durations: node tools/tune.ts [runs] [rounds] [id] */
import { GUARDIANS, TUNING } from '../src/sim/guardians/index.ts';
import { ANIMAL_IDS } from '../src/art/animals.ts';
import { fight, ROUTE } from './balance.ts';
/** Seconds for a well equipped solo student on Normal, from the design brief: minor 10-20, elite 15-30, assistant boss 25-45, floor boss 40-75, final 90-150. */
export const TARGET: Record<string, number> = { muugii: 13, balsan: 15, suuri: 14, squad: 34, baga: 20, oga: 46, jack: 48, cleaner: 18, baljka: 28, sarnai: 15, chemka: 28, anarod: 52, uuganaa: 24, tsolmon: 27, davaa: 27, oyunsuren: 25, purvee: 26, khuvizaya: 26, oyu: 28, tso: 27, sainjargal: 28, erhme: 15, buyka: 15, cooks: 27, deegii: 34, tuguldur: 34, sanchir: 42, sobo: 38, lhagva: 35, urnukh: 112 };
if (process.argv[1]?.endsWith('tune.ts')) {
  const runs = Number(process.argv[2] ?? 8), rounds = Number(process.argv[3] ?? 4), only = process.argv[4]; const base = Object.fromEntries(Object.entries(GUARDIANS).map(([k, g]) => { const [h, a] = TUNING[k] ?? [1, 1]; return [k, [g.hp / h, g.atk / a]]; })), T = structuredClone(TUNING);
  for (const [id, gs] of ROUTE) { if (id === 'squad' || (only && id !== only)) continue; let line = '';
    for (let r = 0; r < rounds; r++) { let t = 0, hp = 0, win = 0; for (let i = 0; i < runs; i++) { const f = fight(id, gs, ANIMAL_IDS[i % 8], i * 77 + 5 + r * 13); t += f.won ? f.t : f.t / Math.max(0.15, 1 - f.boss); hp += f.hurt; win += +f.won; } t /= runs; hp /= runs; line = `${t.toFixed(0)}s of ${TARGET[id]}, win ${Math.round((win / runs) * 100)}%, damage taken ${Math.round(hp * 100)}%`; if (r === rounds - 1) break;
      for (const g of gs) { const k = Math.max(0.3, Math.min(2, (TARGET[id] / t) ** 0.85)), want = id === 'urnukh' ? 1.15 : TARGET[id] < 20 ? 0.42 : 0.6, d = Math.max(0.7, Math.min(1.4, (want / Math.max(0.1, hp)) ** 0.7)); T[g] = [T[g][0] * k, Math.max(0.5, Math.min(3.2, T[g][1] * d))]; GUARDIANS[g].hp = Math.round(base[g][0] * T[g][0]); GUARDIANS[g].atk = base[g][1] * T[g][1]; } }
    console.log(`${gs.map((g) => `${g}: [${T[g][0].toFixed(2)}, ${T[g][1].toFixed(2)}]`).join(', ')},`.padEnd(48), '//', line); }
}
