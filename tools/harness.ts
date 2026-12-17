/** Developer helper for the browser console (only with `npm run dev`): const h = await import('/tools/harness.ts'); h.fight('moose', 'F2', 'khuvizaya') */
import { botInput } from '../src/sim/bot.ts';
import type { AnimalId } from '../src/art/animals.ts';
const SA = () => (window as any).SA; let auto = true;
const bot = () => { const m = SA().S.me(); botInput(SA().S.w, m, { acc: 0.9, react: 0.3, skill: 0.9 }); return m.inp; };
/** Start on any floor without touching the saved games. */
export function go(animal: AnimalId, floor = 'F1', patch: object = {}, useBot = true) { const s = SA(), p = s.newProfile('Temuulen', animal, 'fighter', 'normal'); p.floor = floor; Object.assign(p, patch); s.play(new s.LocalSession(p), ''); auto = useBot; const real = Object.getPrototypeOf(s.ctl).read; s.ctl.read = (...a: unknown[]) => { if (!auto) return real.apply(s.ctl, a); const i = { ...bot() }; s.ctl.aim = [i.ax, i.ay]; return i; }; return s.S.w; }
export function near(id: string, dx = 0, dy = 40) { const g = SA().S.w.ents.find((e: any) => e.def?.id === id), m = SA().S.me(); m.x = g.x + dx; m.y = g.y + dy; }
export function fight(animal: AnimalId, floor: string, id: string, gs = [id], patch: object = {}) { const w = go(animal, floor, { lvl: 12, ...patch }); near(gs[0], 0, 90); return !!w.begin(id, gs, { squad: gs.length > 1 }); }
/** Run the simulation ahead without drawing, then let it continue. `until` can stop early. */
export function ff(sec: number, until?: (w: any) => boolean) { const s = SA().S; for (let i = 0; i < sec * 60; i++) { bot(); s.w.step(1 / 60); const n = s.me().inp; n.q = n.e = n.r = n.dodge = n.interact = false; if (until?.(s.w)) break; } s.w.evs.length = 0; const e = s.w.encs[0]; return e ? { t: Math.round(e.t), phase: e.gs.map((g: any) => g.phase), hp: e.gs.map((g: any) => Math.round(g.hp)), me: Math.round(s.me().hp), arena: e.arena?.id, haz: s.w.haz.map((h: any) => h.style).join() } : 'no fight'; }
