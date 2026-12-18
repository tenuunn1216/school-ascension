/** A session is where the game happens: on this computer (solo) or on the multiplayer server. */
import { World, NOIN } from '../sim/world.ts';
import type { Ev } from '../sim/world.ts';
import type { Cmd, Input, Profile } from '../sim/types.ts';
import { packView, eventsFor } from './view.ts';
import type { View } from './view.ts';
import { celebrate } from '../sim/codes.ts';

export interface Session {
  kind: 'solo' | 'net'; prof: Profile; view?: View; evs: Ev[];
  input(i: Input): void; send(c: Cmd): void; step(dt: number): void; close(): void;
  onSave?: (p: Profile) => void;
}
const STEP = 1 / 60;
export class LocalSession implements Session {
  kind = 'solo' as const; prof: Profile; view?: View; evs: Ev[] = []; w: World; acc = 0; paused = false; onSave?: (p: Profile) => void; private go?: { to: string; tx: number; ty: number };
  constructor(prof: Profile) { this.prof = prof; this.w = this.enter(prof.floor); this.view = packView(this.w, this.me()); }
  me() { return this.w.player('me')!; }
  private enter(floor: string, at?: [number, number]) { const w = new World(floor); w.addPlayer('me', this.prof, at); w.onTravel = (_p, s) => { this.go = s; }; w.onSave = () => this.onSave?.(this.prof); return w; }
  input(i: Input) { const t = this.me().inp!; t.mx = i.mx; t.my = i.my; t.ax = i.ax; t.ay = i.ay; t.run = i.run; t.basic = i.basic; t.q ||= i.q; t.e ||= i.e; t.r ||= i.r; t.dodge ||= i.dodge; t.interact = i.interact; t.lock = i.lock; }
  send(c: Cmd) { this.w.command(this.me(), c); }
  step(dt: number) {
    if (!this.paused) { this.acc = Math.min(0.1, this.acc + dt); while (this.acc >= STEP) { this.acc -= STEP; this.w.step(STEP); const i = this.me().inp!; i.q = i.e = i.r = i.dodge = i.interact = false; if (this.go) break; } }
    if (this.go) { const g = this.go; this.go = undefined; const hp = this.me().hp / this.me().mhp, st = this.me().st, del = this.me().deliver, boon = this.me().data.boon, show = this.w.show; this.w = this.enter(g.to, [g.tx, g.ty]); const m = this.me(); m.hp = m.mhp * hp; m.st = st; m.deliver = del; m.data.boon = boon; if (show?.k === 'party') celebrate(this.w, m, show.t); this.w.uniformCheck(m); this.evs.push({ e: 'floor', s: g.to }); this.onSave?.(this.prof); }
    this.evs.push(...eventsFor(this.w.evs, 'me')); this.w.evs.length = 0; this.view = packView(this.w, this.me());
  }
  close() { this.onSave?.(this.prof); }
}
export const emptyInput = (): Input => ({ ...NOIN });
