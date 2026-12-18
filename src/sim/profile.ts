/** Character sheet: building stats from House + class + level + gear, XP, saves and the final grade. */
import { HOUSES } from '../data/houses.ts';
import { ITEMS, CLASSES, SHOP } from '../data/items.ts';
import { ALL_MANDATORY, FLOORS } from '../data/floors.ts';
import { BOONS } from '../data/boons.ts';
import { BY_ID } from '../data/questions.ts';
import { ANIMAL_IDS, OUTFITS, SHOES, HATS, SCARVES } from '../art/animals.ts';
import type { AnimalId } from '../art/animals.ts';
import { TITLES } from '../data/titles.ts';
import type { ClassId, Difficulty, GradeReport, Profile, Stats } from './types.ts';

export const ZERO: Stats = { hp: 0, ep: 0, atk: 0, know: 0, def: 0, mres: 0, spd: 0, aspd: 0, crit: 0, critD: 0, focus: 0, sta: 0, cdr: 0, sres: 0, elemRes: 0, hpP: 0, atkP: 0, knowP: 0, defP: 0, mresP: 0, spdP: 0, focusP: 0, epRegenP: 0, staRegenP: 0, shieldP: 0, xpP: 0, coinP: 0 };
export const MAX_LVL = 30;
export const xpFor = (lvl: number) => Math.round(60 + lvl * 34 + lvl * lvl * 3);

export function newProfile(name: string, animal: AnimalId, cls: ClassId, diff: Difficulty): Profile {
  return {
    v: 1, name: name.slice(0, 16) || 'Student', animal, cls, diff, lvl: 1, xp: 0, coin: 40, sp: 1, up: { basic: 0, q: 0, e: 0, r: 0 }, talents: [], inv: { bandage: 2, battery: 1 }, equip: { emblem: 'emblem_plain' }, look: {}, owned: ['canvas', 'red', 'indoor', 'indoor_navy', 'indoor_green', 'indoor_maroon'],
    uniform: false, done: {}, badges: [], ach: [], perm: {}, rep: { erhme: 0, buyka: 0, sarnai: 0, cooks: 0, cleaner: 0 }, tasks: {}, flags: {}, edu: {}, decisions: [0, 0], kills: 0, time: 0, help: 0, floor: 'OUT', x: 0, y: 0, ngp: 0, endings: [], q: { seen: {}, n: 0 }, boons: [], lore: [],
  };
}
const add = (a: Stats, b?: Partial<Stats>, k = 1) => { if (b) for (const i in b) a[i as keyof Stats] += (b[i as keyof Stats] ?? 0) * k; };
export function computeStats(p: Profile): Stats {
  const h = HOUSES[p.animal], s: Stats = { ...ZERO }, L = p.lvl - 1;
  s.hp = h.base.hp + L * 30; s.atk = h.base.atk + L * 2.1; s.know = h.base.know + L * 2.1; s.spd = h.base.spd; s.def = 20 + L * 2; s.mres = 20 + L * 2; s.ep = 100; s.sta = 100; s.crit = 0.06; s.critD = 0.55; s.focus = 20 + L * 0.8; s.aspd = 1;
  add(s, h.mods); add(s, CLASSES[p.cls].st); add(s, p.perm);
  for (const c of Object.values(CLASSES)) for (const t of c.talents) if (p.talents.includes(t.id)) add(s, t.st);
  for (const id of Object.values(p.equip)) if (id) add(s, ITEMS[id]?.st); for (const b of p.boons) add(s, BOONS[b]?.st);
  s.hp *= 1 + s.hpP; s.atk *= 1 + s.atkP; s.know *= 1 + s.knowP; s.def *= 1 + s.defP; s.mres *= 1 + s.mresP; s.spd *= 1 + s.spdP; s.focus *= 1 + s.focusP;
  s.hp = Math.round(s.hp); s.cdr = Math.min(0.45, s.cdr); s.crit = Math.min(0.6, s.crit); s.elemRes = Math.min(0.6, s.elemRes); s.sres = Math.min(0.6, s.sres); s.focus = Math.max(5, s.focus);
  return s;
}
export function gainXp(p: Profile, n: number): number {
  let ups = 0; p.xp += Math.round(n);
  while (p.lvl < MAX_LVL && p.xp >= xpFor(p.lvl)) { p.xp -= xpFor(p.lvl); p.lvl++; p.sp++; ups++; }
  return ups;
}
export const tierOf = (p: Profile) => Math.min(3, (p.diff === 'master' ? 2 : 1) + (FLOORS[p.floor] && (p.floor === 'F3' || p.floor === 'F4') ? 1 : 0) + (p.ngp > 0 ? 1 : 0));
export const addItem = (p: Profile, id: string, n = 1) => { p.inv[id] = (p.inv[id] ?? 0) + n; };
export const done = (p: Profile, id: string) => (p.done[id]?.wins ?? 0) > 0;
export const isUniform = (p: Profile) => !!p.look.outfit?.startsWith('indoor_') && p.look.shoes === 'indoor';

/** The final grade looks at the whole playthrough. Every part can be improved by replaying. */
export function grade(p: Profile): GradeReport {
  const m = ALL_MANDATORY.filter((i) => done(p, i)).length / ALL_MANDATORY.length;
  let ok = 0, all = 0; for (const v of Object.values(p.edu)) { ok += v[0]; all += v[1]; }
  const acc = all ? ok / all : 0, bests = Object.values(p.done).filter((d) => d.wins).map((d) => d.best), cb = bests.length ? bests.reduce((a, b) => a + b, 0) / bests.length / 100 : 0;
  const dec = p.decisions[1] ? p.decisions[0] / p.decisions[1] : 0;
  const opt = ['uuganaa', 'oyunsuren', 'cleaner', 'task_erhme', 'task_buyka', 'task_sarnai', 'cooks', 'z2', 'z3', 'treasure'].filter((k) => (k === 'treasure' ? Object.keys(p.flags).filter((f) => f.startsWith('c_')).length >= 6 : done(p, k) || p.tasks[k] || p.flags[k])).length;
  const rep = Object.values(p.rep).reduce((a, b) => a + Math.max(-3, Math.min(3, b)), 0);
  const part = (label: string, k: number, max: number, tip: string) => ({ label, got: Math.round(Math.max(0, Math.min(1, k)) * max * 10) / 10, max, tip });
  const parts = [
    part('Mandatory encounters', m, 35, 'Complete every required guardian.'), part('Challenge accuracy', acc / 0.95, 20, 'Replay guardians and answer more questions correctly.'), part('Combat performance', cb / 0.92, 15, 'Win with more HP left and fewer attempts. Replays keep your best.'),
    part('Decisions and resources', dec / 0.9, 10, 'Choose thoughtful answers in dialogues and dilemmas.'), part('Optional tasks', opt / 8, 10, 'Help counselors, pass optional trials, open treasure.'), part('Responsibility and reputation', (rep + 2) / 12, 10, 'Keep promises to the counselors, cooks and cleaning guardian.'),
  ];
  const total = Math.round(parts.reduce((a, b) => a + b.got, 0));
  return { total, letter: total >= 98 ? 'S+' : total >= 95 ? 'S' : total >= 90 ? 'A' : total >= 80 ? 'B' : total >= 70 ? 'C' : total >= 60 ? 'D' : 'F', parts };
}
/** Start again with everything learned kept, and guardians that have learned new combinations. */
export function newGamePlus(p: Profile): Profile {
  return { ...structuredClone(p), ngp: p.ngp + 1, done: {}, tasks: {}, flags: Object.fromEntries(['ivy', 'prestige', 'party'].filter((k) => p.flags[k]).map((k) => [k, p.flags[k]])), uniform: false, floor: 'OUT', x: 0, y: 0, help: 0, grade: undefined, crown: undefined, edu: {}, decisions: [0, 0], lore: [], rep: { erhme: 0, buyka: 0, sarnai: 0, cooks: 0, cleaner: 0 } };
}
/** Never trust a profile from the network: clamp and rebuild it field by field. */
export function sanitize(x: unknown): Profile {
  const o = (x && typeof x === 'object' ? x : {}) as Record<string, any>;
  const animal = ANIMAL_IDS.includes(o.animal) ? (o.animal as AnimalId) : 'moose', cls = (o.cls in CLASSES ? o.cls : 'fighter') as ClassId, diff = (['story', 'normal', 'master'].includes(o.diff) ? o.diff : o.diff === 'advanced' || o.diff === 'legendary' ? 'master' : 'normal') as Difficulty;
  const p = newProfile(String(o.name ?? '').replace(/[<>&"]/g, ''), animal, cls, diff), num = (v: any, a: number, b: number, d = a) => (Number.isFinite(v) ? Math.min(b, Math.max(a, Math.floor(v))) : d);
  p.lvl = num(o.lvl, 1, MAX_LVL); p.xp = num(o.xp, 0, 99999); p.coin = num(o.coin, 0, 999999); p.ngp = num(o.ngp, 0, 9); p.kills = num(o.kills, 0, 1e6); p.time = num(o.time, 0, 1e8); p.help = num(o.help, 0, 999);
  for (const k of ['basic', 'q', 'e', 'r'] as const) p.up[k] = num(o.up?.[k], 0, 5);
  const tal = new Set(Object.values(CLASSES).flatMap((c) => c.talents.map((t) => t.id))); p.talents = (Array.isArray(o.talents) ? o.talents : []).filter((t: any) => tal.has(t)).filter((t: string, i: number, a: string[]) => a.indexOf(t) === i);
  const spent = Object.values(p.up).reduce((a, b) => a + b, 0) + p.talents.length * 2; if (spent > p.lvl) { p.up = { basic: 0, q: 0, e: 0, r: 0 }; p.talents = []; } p.sp = Math.max(0, p.lvl - (spent > p.lvl ? 0 : spent));
  p.inv = {}; for (const [k, v] of Object.entries(o.inv ?? {})) if (ITEMS[k]) p.inv[k] = num(v, 0, 99);
  p.equip = {}; for (const [k, v] of Object.entries(o.equip ?? {})) if (typeof v === 'string' && ITEMS[v]?.slot === k) p.equip[k as keyof Profile['equip']] = v;
  const pickKey = (v: any, t: object) => (typeof v === 'string' && v in t ? v : undefined); p.look = { outfit: pickKey(o.look?.outfit, OUTFITS), shoes: pickKey(o.look?.shoes, SHOES), hat: pickKey(o.look?.hat, HATS), scarf: pickKey(o.look?.scarf, SCARVES) };
  p.uniform = isUniform(p); p.owned = (Array.isArray(o.owned) ? o.owned : p.owned).filter((s: any) => typeof s === 'string' && (s in OUTFITS || s in SHOES || s in HATS || s in SCARVES));
  const rec = (src: any, f: (v: any) => any) => { const r: Record<string, any> = {}; for (const [k, v] of Object.entries(src ?? {}).slice(0, 600)) if (/^[\w]{1,24}$/.test(k)) r[k] = f(v); return r; };
  p.done = rec(o.done, (v) => ({ wins: num(v?.wins, 0, 999), tries: num(v?.tries, 0, 999), best: num(v?.best, 0, 100), how: v?.how === 'shagai' ? 'shagai' : undefined })); p.flags = rec(o.flags, (v) => num(v, 0, 1e6)); p.tasks = rec(o.tasks, (v) => num(v, 0, 1e6)); p.edu = rec(o.edu, (v) => [num(v?.[0], 0, 9999), num(v?.[1], 0, 9999)]);
  p.decisions = [num(o.decisions?.[0], 0, 9999), num(o.decisions?.[1], 0, 9999)]; for (const k of Object.keys(p.rep) as (keyof Profile['rep'])[]) p.rep[k] = num(o.rep?.[k], -5, 5, 0);
  const strs = (a: any) => (Array.isArray(a) ? a : []).filter((s: any) => typeof s === 'string').slice(0, 80).map((s: string) => s.slice(0, 40)); p.badges = strs(o.badges); p.ach = strs(o.ach); p.endings = strs(o.endings);
  for (const [k, v] of Object.entries(o.perm ?? {})) if (k in ZERO && Number.isFinite(v)) p.perm[k as keyof Stats] = Math.min(60, Math.max(0, v as number));
  p.floor = o.floor in FLOORS ? o.floor : 'F1'; p.x = num(o.x, 0, 4000, 0); p.y = num(o.y, 0, 4000, 0); if (p.done.urnukh?.wins) p.grade = grade(p); if (typeof o.crown === 'string') p.crown = o.crown.slice(0, 40);
  p.boons = strs(o.boons).filter((b, i, a) => b in BOONS && a.indexOf(b) === i); p.lore = strs(o.lore).filter((b) => /^[\w]{1,24}$/.test(b));
  for (const [k, v] of Object.entries(o.q?.seen ?? {})) if (BY_ID.has(k) && Array.isArray(v)) p.q.seen[k] = [num(v[0], 0, 999), num(v[1], 0, 999), num(v[2], 0, 1e6)]; p.q.n = num(o.q?.n, 0, 1e6);
  if (typeof o.title === 'string' && Object.hasOwn(TITLES, o.title) && TITLES[o.title].ok(p)) p.title = o.title;
  return p;
}
export { SHOP };
