/** Multiplayer session: sends input, smooths snapshots, predicts your own walking, reconnects after a drop. */
import type { Ev } from '../sim/world.ts';
import { World } from '../sim/world.ts';
import type { Cmd, Input, Profile } from '../sim/types.ts';
import type { Session } from './session.ts';
import type { EntV, View } from './view.ts';
import { packInput, PORT } from '../../shared/protocol.ts';
import type { C2S, Mode, RoomPlayer, S2C } from '../../shared/protocol.ts';
const DELAY = 100;
export const defaultServer = () => { const q = location.protocol === 'https:' ? 'wss' : 'ws'; return import.meta.env.DEV || !location.port ? `${q}://${location.hostname || 'localhost'}:${PORT}` : `${q}://${location.host}`; };
export class NetSession implements Session {
  kind = 'net' as const; prof: Profile; view?: View; evs: Ev[] = []; code = ''; token = ''; pid = ''; mode: Mode; players: RoomPlayer[] = []; host = ''; playing = false; ping = 0; state: 'connecting' | 'on' | 'lost' | 'closed' = 'connecting';
  onSave?: (p: Profile) => void; onRoom?: () => void; onState?: (s: string, m?: string) => void; private ws?: WebSocket; private url: string; private snaps: { at: number; v: View; e: Ev[] }[] = []; private last = ''; private lastAt = 0; private pred?: { x: number; y: number }; private map?: World; private inp?: Input; private tries = 0; private timer = 0; private want?: string;
  constructor(url: string, prof: Profile, mode: Mode, code?: string) { this.url = url; this.prof = prof; this.mode = mode; this.want = code; this.open(); this.timer = window.setInterval(() => this.tx({ t: 'p', n: performance.now() }), 2000); }
  private open() {
    let ws: WebSocket; try { ws = new WebSocket(this.url); } catch { this.fail('That server address does not look right.'); return; } this.ws = ws;
    ws.onopen = () => this.tx({ t: 'hello', prof: this.prof, code: this.code || this.want, mode: this.mode, token: this.token || undefined });
    ws.onmessage = (m) => { const d = JSON.parse(m.data as string) as S2C; switch (d.t) {
      case 'in': this.code = d.code; this.token = d.token; this.pid = d.pid; this.mode = d.mode; this.state = 'on'; this.tries = 0; this.snaps = []; this.last = ''; this.onState?.('on'); break; case 'room': this.players = d.players; this.host = d.host; this.playing = d.playing; this.onRoom?.(); break;
      case 'v': this.snaps.push({ at: performance.now(), v: d.v, e: d.e }); if (this.snaps.length > 40) this.evs.push(...this.snaps.shift()!.e); break; case 'prof': this.prof = d.p; this.onSave?.(d.p); break; case 'p': this.ping = performance.now() - d.n; break; case 'err': if (d.fatal) this.fail(d.m); else this.evs.push({ e: 'toast', s: d.m, c: 0xffb0a0 }); } };
    ws.onclose = () => { if (this.state === 'closed') return; if (!this.token) { this.fail('No answer from the multiplayer server. Is it running? Start it with: npm run server'); return; } this.state = 'lost'; this.onState?.('lost'); if (this.tries++ > 10) { this.fail('The connection was lost. Your progress up to now is saved.'); return; } setTimeout(() => this.state === 'lost' && this.open(), Math.min(4000, 500 * this.tries)); };
  }
  private fail(m: string) { this.state = 'closed'; clearInterval(this.timer); this.ws?.close(); this.onState?.('closed', m); }
  tx(m: C2S) { if (this.ws?.readyState === 1) this.ws.send(JSON.stringify(m)); }
  input(i: Input) { this.inp = { ...i }; const p = packInput(i), k = p.join(), now = performance.now(); if (k !== this.last || now - this.lastAt > 400) { if (now - this.lastAt < 22 && !(p[4] & 94)) return; this.last = k; this.lastAt = now; this.tx({ t: 'i', i: p }); } }
  send(c: Cmd) { this.tx({ t: 'c', c }); }
  step(dt: number) {
    const now = performance.now() - DELAY; while (this.snaps.length > 1 && this.snaps[1].at <= now) { this.evs.push(...this.snaps[0].e); this.snaps[0].e = []; this.snaps.shift(); } const a = this.snaps[0]; if (!a) return; if (a.at <= now && a.e.length) { this.evs.push(...a.e); a.e = []; }
    const b = this.snaps[1], k = b ? Math.max(0, Math.min(1, (now - a.at) / Math.max(1, b.at - a.at))) : 0, age = Math.max(0, Math.min(0.2, (now - a.at) / 1000)); if (b && a.v.fl !== b.v.fl) { this.view = a.v; return; }
    const L = (p: number, q: number) => p + (q - p) * k, eb = new Map<number, EntV>((b?.v.ents ?? []).map((e) => [e.id, e])), hb = new Map((b?.v.haz ?? []).map((h) => [h.id, h])), pb = new Map((b?.v.projs ?? []).map((h) => [h.id, h]));
    const v: View = { ...a.v, t: a.v.t + age, ents: a.v.ents.map((e) => { const n = eb.get(e.id); return n && Math.hypot(n.x - e.x, n.y - e.y) < 150 ? { ...e, x: L(e.x, n.x), y: L(e.y, n.y), z: L(e.z, n.z), at: e.hs ? e.at : e.at + age } : { ...e, at: e.at + age }; }), haz: a.v.haz.map((h) => { const n = hb.get(h.id); return { ...h, t: h.t + age, x: n ? L(h.x, n.x) : h.x, y: n ? L(h.y, n.y) : h.y, r: n ? L(h.r, n.r) : h.r }; }), projs: a.v.projs.map((q) => { const n = pb.get(q.id); return { ...q, t: q.t + age, x: n ? L(q.x, n.x) : q.x, y: n ? L(q.y, n.y) : q.y }; }) };
    const newest = this.snaps[this.snaps.length - 1].v; v.me = { ...v.me, ui: newest.me.ui, uiId: newest.me.uiId, ask: newest.me.ask, near: newest.me.near }; this.predict(v, newest, dt); this.view = v;
  }
  private predict(v: View, n: View, dt: number) {
    const me = v.ents.find((e) => e.id === v.me.id), srv = n.ents.find((e) => e.id === n.me.id), i = this.inp; if (!me || !srv || !i) return; if (this.map?.f.id !== v.fl) { this.map = new World(v.fl); this.pred = undefined; } const free = ['idle', 'walk', 'run'].includes(srv.an) && !srv.dn && !n.me.ui && !srv.st.some((s) => ['stun', 'root', 'confuse'].includes(s[0])); if (!free) { this.pred = { x: me.x, y: me.y }; return; }
    this.pred ??= { x: srv.x, y: srv.y }; const l = Math.max(1, Math.hypot(i.mx, i.my)), slow = srv.st.reduce((m, s) => (s[0] === 'slow' ? m * (1 - s[3]) : s[0] === 'haste' ? m * (1 + s[3]) : s[0] === 'freeze' ? m * 0.6 : s[0] === 'cleanliness' || s[0] === 'tummy' ? m * 0.88 : m), 1), sp = n.me.stats.spd * slow * (i.run && n.me.sta > 2 ? 1.38 : 1), dx = (i.mx / l) * sp, dy = (i.my / l) * sp, go = (p: { x: number; y: number }, t: number) => { if (!this.map!.blocked(p.x + dx * t, p.y, 11)) p.x += dx * t; if (!this.map!.blocked(p.x, p.y + dy * t, 11)) p.y += dy * t; };
    go(this.pred, dt); const tgt = { x: srv.x, y: srv.y }; go(tgt, Math.min(0.25, this.ping / 1000 + 0.03)); const ex = tgt.x - this.pred.x, ey = tgt.y - this.pred.y; if (Math.hypot(ex, ey) > 90) this.pred = tgt; else { const q = 1 - Math.exp(-dt * 7); this.pred.x += ex * q; this.pred.y += ey * q; } me.x = this.pred.x; me.y = this.pred.y;
    if (l > 0 && Math.hypot(i.mx, i.my) > 0.1 && me.an === 'idle') me.an = 'walk';
  }
  close() { this.state = 'closed'; clearInterval(this.timer); this.ws?.close(); this.onSave?.(this.prof); }
}
