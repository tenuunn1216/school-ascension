import type { Cast } from '../cast.ts';
import type { Ent } from '../world.ts';
import type { AnimalId } from '../../art/animals.ts';
import type { DType, Stats } from '../types.ts';
export type Gen = Generator<number, void, any>;
export interface Ability { name: string; desc: string; cd: number; range?: number; w?: number; rest?: number; when?: (c: Cast) => number; run: (c: Cast) => Gen }
export interface GDef {
  id: string; name: string; title: string; subject: string; floor: string; diff: number; hp: number; atk: number; defn: number; mres: number; spd: number; range: number; move: 'stalk' | 'kite' | 'orbit' | 'dash'; agile?: number; weight?: number; r?: number;
  passive: { name: string; desc: string }; basic: Ability; s1: Ability; s2: Ability; ult: Ability; xtra?: Ability; house?: AnimalId[]; tip: string;
  phases?: { at: number; name: string; line: string; on?: (c: Cast) => void }[]; finale?: (c: Cast) => Gen;
  hooks?: { start?: (c: Cast) => void; tick?: (c: Cast, dt: number) => void; hurt?: (c: Cast, v: number, dt: DType, src: Ent) => void; landed?: (c: Cast, p: Ent, v: number) => void; dodged?: (c: Cast, p: Ent) => void; saw?: (c: Cast, p: Ent, k: string) => void; addDown?: (c: Cast, a: Ent, src?: Ent) => void };
  lines: { intro: string; house?: string; win: string; lose: string }; xp: number; coin: number; loot: string[]; badge?: string; perm?: Partial<Stats>; role?: 'npc' | 'optional' | 'secret';
}
export const ab = (name: string, desc: string, cd: number, run: Ability['run'], o: Partial<Ability> = {}): Ability => ({ name, desc, cd, run, ...o });
/** Passive helper: run `fn` every `sec` seconds of battle. */
export const every = (c: Cast, key: string, sec: number, dt: number, fn: () => void) => { const d = c.me.data; d[key] = (d[key] ?? 0) + dt; if (d[key] >= sec) { d[key] = 0; fn(); } };
export const TAU = Math.PI * 2;
