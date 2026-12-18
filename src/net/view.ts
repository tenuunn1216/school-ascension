/** What one player can see. The renderer draws only this, so solo play and multiplayer look the same. */
import { HOUSES } from '../data/houses.ts';
import type { Ent, Ev, World } from '../sim/world.ts';
import type { Profile, Stats, UiReq } from '../sim/types.ts';
import type { Look } from '../art/animals.ts';
import { TITLES } from '../data/titles.ts';

export interface EntV { id: number; k: 'player' | 'guardian' | 'npc' | 'add'; sp: string; n: string; tm: number; x: number; y: number; z: number; r: number; hp: number; mhp: number; sh: number; a: number; d: 'side' | 'down' | 'up'; f: number; an: string; at: number; st: [string, number, number, number][]; sc: number; dn: number; s: string; ph: number; enc: number; pid?: string; look?: Look; lvl?: number; tint?: number; hs: number; rv?: number; ti?: string }
export interface HazV { id: number; sh: 'c' | 'r' | 'l' | 'k' | 'b'; x: number; y: number; r: number; a: number; arc: number; len: number; w: number; t: number; de: number; du: number; st: string; c: number; l?: string; sc?: number; tm: number; dm: number; safe?: number }
export interface ProjV { id: number; x: number; y: number; a: number; tex: string; txt?: string; c: number; s: number; sp: number; r: number; t: number; tm: number }
export interface EncV { id: string; gs: number[]; me: number; room: { x: number; y: number; w: number; h: number }; t: number; over: number; won: number; n: number; arena?: { style: string; t: number; dur: number }; g: number; fin: number; pvp?: { score: [number, number]; goal: number; left: number } }
export interface AskV { id: number; q: string; o: string[]; s: string; t: number; dur: number; title: string; pads: boolean; script: boolean }
export interface MeV { id: number; ep: number; sta: number; cd: Record<string, number>; ask?: AskV; ui?: UiReq; uiId: number; near?: string; deliver?: { t: number; label: string }; amp: number; stats: Stats; hurt: number; hits: number }
export interface View { fl: string; t: number; ents: EntV[]; haz: HazV[]; projs: ProjV[]; enc?: EncV; me: MeV; flags?: number; show?: { k: 'party' | 'rite'; t: number; dur: number; me: number } }

const r1 = (v: number) => Math.round(v * 10) / 10, r2 = (v: number) => Math.round(v * 100) / 100;
let uiSeq = 0; const uiIds = new WeakMap<object, number>();
const uiId = (o: object) => { let i = uiIds.get(o); if (!i) uiIds.set(o, (i = ++uiSeq)); return i; };

export function packView(w: World, p: Ent, net = false): View {
  const enc = w.encs.find((e) => e.who.has(p)), far = (x: number, y: number, m: number) => net && Math.abs(x - p.x) > m + 120 && !enc ? true : net && Math.abs(x - p.x) + Math.abs(y - p.y) > m * 2.4;
  const ents: EntV[] = [];
  for (const e of w.ents) {
    if (far(e.x, e.y, 620)) continue;
    ents.push({ id: e.id, k: e.kind, sp: e.sprite, n: e.name, tm: e.team, x: r1(e.x), y: r1(e.y), z: r1(e.z), r: e.r, hp: Math.ceil(e.hp), mhp: Math.round(e.mhp), sh: Math.round(e.sh), a: r2(e.ang), d: e.dir, f: e.flip ? 1 : 0, an: e.anim, at: r2(e.at), st: e.st.map((s) => [s.k, r1(s.t), r1(Math.min(s.dur, 9999)), r2(s.v)]), sc: r2(e.scale), dn: e.down ? 1 : 0, s: e.state, ph: e.phase, enc: e.enc ? w.encs.indexOf(e.enc) + 1 : 0, pid: e.pid, look: e.prof?.look ?? e.wear, lvl: e.prof?.lvl, tint: e.tint, hs: e.hitstop > 0 ? 1 : 0, rv: e.down ? r1(e.reviveT) : undefined, ti: e.prof?.title && TITLES[e.prof.title] ? e.prof.title : undefined });
  }
  return {
    fl: w.f.id, t: r2(w.t), ents, show: w.show && { k: w.show.k, t: r2(w.show.t), dur: w.show.dur, me: w.show.who.has(p) ? 1 : 0 },
    haz: w.haz.filter((h) => !far(h.x, h.y, 720)).map((h) => ({ id: h.id, sh: h.sh, x: r1(h.x), y: r1(h.y), r: r1(h.r), a: r2(h.ang), arc: r2(h.arc), len: r1(h.len), w: r1(h.w), t: r2(Math.min(h.t, 9999)), de: r2(h.delay), du: r2(h.dur), st: h.style, c: h.col, l: h.label, sc: h.script ? 1 : undefined, tm: h.team, dm: h.dmg || h.st?.length || h.pull ? 1 : 0, safe: h.safe ? 1 : undefined })),
    projs: w.projs.filter((q) => !far(q.x, q.y, 620)).map((q) => ({ id: q.id, x: r1(q.x), y: r1(q.y), a: r2(Math.atan2(q.vy, q.vx)), tex: q.tex, txt: q.txt, c: q.col, s: q.scale, sp: q.spin, r: q.r, t: r2(q.t), tm: q.team })),
    enc: enc && { id: enc.id, gs: enc.gs.map((g) => g.id), me: p.team, room: enc.room, t: r1(enc.t), over: r1(enc.over), won: enc.won ? 1 : 0, n: enc.n, arena: enc.arena && { style: enc.arena.style, t: r1(enc.arena.t), dur: r1(enc.arena.dur) }, g: enc.gravity, fin: enc.final, pvp: enc.pvp && { score: enc.pvp.score, goal: enc.pvp.goal, left: Math.max(0, Math.ceil(enc.pvp.limit - enc.t)) } },
    me: {
      id: p.id, ep: r1(p.ep), sta: r1(p.sta), cd: Object.fromEntries(Object.entries(p.cd).filter(([, v]) => v > 0).map(([k, v]) => [k, r2(v)])), near: p.near, deliver: p.deliver && { t: Math.ceil(p.deliver.t), label: p.deliver.label }, amp: p.nextAmp, stats: p.s, hurt: r2(Math.min(9, p.hurtT)), hits: (p.data.hitT ?? -9) > w.t - 2.6 ? p.data.hits ?? 0 : 0,
      ask: p.ask && { id: p.ask.id, q: p.ask.q.q, o: p.ask.q.o, s: p.ask.q.s, t: r2(p.ask.t), dur: r2(p.ask.dur), title: p.ask.title, pads: !!p.ask.pads, script: !!p.ask.q.script }, uiId: p.ui ? uiId(p.ui) : 0,
      ui: p.ui && (p.ui.req.k === 'quiz' ? { ...p.ui.req, q: { ...p.ui.req.q, a: -1, right: '', ids: [], why: '' } } : p.ui.req),
    },
  };
}
/** Public events go to everyone nearby; private ones only to their owner. */
export const eventsFor = (evs: Ev[], pid: string) => evs.filter((e) => !e.to || e.to === pid);
/** Total cooldown of a skill for the HUD sweep. */
export const skillCd = (P: Profile, s: Stats, k: 'basic' | 'q' | 'e' | 'r') => HOUSES[P.animal].skills[k].cd * (k === 'basic' ? 1 / s.aspd : 1 - s.cdr);
