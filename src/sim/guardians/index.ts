import { F1 } from './f1.ts';
import { F2 } from './f2.ts';
import { F3 } from './f3.ts';
import { F4 } from './f4.ts';
import { SECRET } from './secret.ts';
import type { GDef } from './def.ts';
/** Balance pass from `npm run balance`: [HP multiplier, damage multiplier]. Tune numbers here, not in the ability scripts. */
export const TUNING: Record<string, [number, number]> = { muugii: [0.61, 2.2], balsan: [0.37, 2.2], suuri: [0.51, 2.2], baga: [0.42, 2.2], oga: [0.55, 2.2], jack: [0.66, 0.9], cleaner: [0.38, 2.2], baljka: [0.33, 2.2], sarnai: [0.88, 2.1], chemka: [0.4, 2.2], anarod: [0.41, 2.2], uuganaa: [0.21, 2.2], tsolmon: [0.16, 2.2], davaa: [0.35, 2.2], oyunsuren: [0.25, 2.2], purvee: [0.28, 2.2], khuvizaya: [0.41, 2.2], oyu: [0.32, 2.2], tso: [0.5, 2.2], sainjargal: [0.31, 2.2], erhme: [0.98, 2.2], buyka: [1.01, 2.2], cookA: [0.33, 2.2], cookB: [0.33, 2.2], deegii: [0.27, 2.2], tuguldur: [0.43, 1.54], sanchir: [0.27, 1.88], sobo: [0.25, 2.2], lhagva: [0.29, 2.2], urnukh: [0.74, 0.57] };
export const GUARDIANS: Record<string, GDef> = Object.fromEntries([...F1, ...F2, ...F3, ...F4, ...SECRET].map((g) => { const [h, a] = TUNING[g.id] ?? [1, 1]; return [g.id, { ...g, hp: Math.round(g.hp * h), atk: g.atk * a, xp: Math.round(g.xp * (g.floor === 'F3' || g.floor === 'F4' ? 1.3 : 1)) }]; }));
