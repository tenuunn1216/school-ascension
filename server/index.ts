/**
 * Multiplayer server. It runs the same simulation as solo play and is the only judge of movement, hits and rewards:
 * browsers send buttons, never results. `npm run server` starts it; after `npm run build` it also serves the game itself.
 */
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join, normalize } from 'node:path';
import { randomBytes, randomInt } from 'node:crypto';
import { WebSocketServer } from 'ws';
import type { WebSocket } from 'ws';
import { World } from '../src/sim/world.ts';
import type { Ent } from '../src/sim/world.ts';
import { sanitize } from '../src/sim/profile.ts';
import { celebrate } from '../src/sim/codes.ts';
import { packView, eventsFor } from '../src/net/view.ts';
import type { Cmd, Profile } from '../src/sim/types.ts';
import { applyInput, CHAT, MAX_PLAYERS, PORT, SNAP_HZ } from '../shared/protocol.ts';
import type { C2S, Mode, S2C } from '../shared/protocol.ts';

interface Member { pid: string; token: string; ws?: WebSocket; prof: Profile; floor: string; team: 0 | 1; ent?: Ent; dirty: boolean; left: number; travel?: { to: string; tx: number; ty: number }; msgs: number; chatAt: number }
class Room {
  code: string; mode: Mode; worlds = new Map<string, World>(); members = new Map<string, Member>(); host = ''; n = 0; acc = 0; snap = 0; empty = 0;
  constructor(code: string, mode: Mode) { this.code = code; this.mode = mode; }
  world(id: string) { let w = this.worlds.get(id); if (!w) { w = new World(id); w.onTravel = (p, s) => { const m = this.by(p); if (m) m.travel = s; }; w.onSave = (p) => { const m = this.by(p); if (m) m.dirty = true; }; w.peers = () => [...this.worlds.values()]; w.gather = (p) => this.gather(w!, p); this.worlds.set(id, w); } return w; }
  by(p: Ent) { return p.pid ? this.members.get(p.pid) : undefined; }
  /** The last examination is for the whole room: everyone connected is brought to the student who called it, and sent back afterwards. */
  gather(w: World, p: Ent) { for (const m of this.members.values()) { const e = m.ent; if (!e || !m.ws || m.floor === w.f.id) continue; const from = { to: m.floor, tx: Math.round(e.x / 32 - 0.5), ty: Math.round(e.y / 32 - 0.5) }; m.travel = undefined; this.enter(m, w.f.id, [p.x / 32 - 0.5, p.y / 32 - 0.5]); m.ent!.from = from; } this.info(); }
  enter(m: Member, floor: string, at?: [number, number]) { const old = m.ent, w = this.world(floor), hp = old ? old.hp / old.mhp : 1; if (old) this.worlds.get(m.floor)?.removePlayer(m.pid); m.floor = floor; m.ent = w.addPlayer(m.pid, m.prof, at); if (!at) { const x = m.ent.x + randomInt(-60, 61), y = m.ent.y - randomInt(0, 50); if (!w.blocked(x, y, 14)) { m.ent.x = x; m.ent.y = y; } } m.ent.hp = Math.max(1, m.ent.mhp * hp); m.ent.team = this.mode === 'match' ? m.team : 0; if (old) { m.ent.st = old.st; m.ent.deliver = old.deliver; m.ent.data.boon = old.data.boon; w.uniformCheck(m.ent); } const party = !w.show && !w.encs.some((e) => e.fixed) && [...this.worlds.values()].find((q) => q.show?.k === 'party')?.show; if (party) celebrate(w, m.ent, party.t); m.dirty = true; }
  get playing() { return this.mode === 'match' && !!this.worlds.get('B1')?.encs.length; }
  /** True while the last examination or its ceremony is running anywhere in this room. */
  get called() { return [...this.worlds.values()].some((w) => w.show?.k === 'rite' || w.encs.some((e) => e.fixed)); }
  info() { const players = [...this.members.values()].map((m) => ({ pid: m.pid, name: m.prof.name, animal: m.prof.animal, lvl: m.prof.lvl, floor: m.floor, team: m.team, on: !!m.ws })); for (const m of this.members.values()) tx(m, { t: 'room', players, host: this.host, playing: this.playing }); }
  drop(m: Member) { this.worlds.get(m.floor)?.removePlayer(m.pid); this.members.delete(m.pid); if (this.host === m.pid) this.host = [...this.members.values()].find((x) => x.ws)?.pid ?? [...this.members.keys()][0] ?? ''; this.info(); }
  step(dt: number) {
    for (const m of [...this.members.values()]) if (!m.ws && (m.left += dt) > 60) this.drop(m);
    this.acc = Math.min(0.2, this.acc + dt); const was = this.playing;
    while (this.acc >= 1 / 60) { this.acc -= 1 / 60; for (const [id, w] of this.worlds) if (w.players.length) { w.step(1 / 60); for (const p of w.players) { const i = p.inp!; i.q = i.e = i.r = i.dodge = false; if (i.rel) i.interact = i.rel = false; } } else if (!w.encs.length) this.worlds.delete(id); for (const m of this.members.values()) if (m.travel) { const g = m.travel; m.travel = undefined; this.enter(m, g.to, [g.tx, g.ty]); this.info(); } }
    if (was !== this.playing) this.info();
    if ((this.snap += dt) >= 1 / SNAP_HZ) { this.snap = 0; for (const m of this.members.values()) { const w = this.worlds.get(m.floor); if (!w || !m.ent || !m.ws) continue; if (m.ws.bufferedAmount < 400_000) tx(m, { t: 'v', v: packView(w, m.ent, true), e: eventsFor(w.evs, m.pid) }); if (m.dirty) { m.dirty = false; tx(m, { t: 'prof', p: m.prof }); } } for (const w of this.worlds.values()) w.evs.length = 0; }
  }
}
const tx = (m: { ws?: WebSocket }, d: S2C) => { if (m.ws?.readyState === 1) m.ws.send(JSON.stringify(d)); };
const clean = (x: unknown) => String(x ?? '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 5);
const CMDS = new Set(['ui', 'answer', 'equip', 'unequip', 'use', 'up', 'talent', 'look', 'buy', 'giveup', 'cls', 'warp', 'code', 'title']);
/** Only known commands with simple values reach the simulation. */
function safeCmd(c: any): Cmd | undefined {
  if (!c || typeof c !== 'object' || !CMDS.has(c.c)) return; const str = (v: unknown) => (typeof v === 'string' ? v.slice(0, 40) : '');
  switch (c.c) { case 'ui': return { c: 'ui', v: typeof c.v === 'string' ? c.v.slice(0, 400) : Array.isArray(c.v) ? c.v.slice(0, 12).map((n: unknown) => Number(n) | 0) : Number(c.v) | 0 }; case 'answer': return { c: 'answer', id: Number(c.id) | 0, i: Number(c.i) | 0 }; case 'look': return { c: 'look', look: { outfit: str(c.look?.outfit) || undefined, shoes: str(c.look?.shoes) || undefined, hat: str(c.look?.hat) || undefined, scarf: str(c.look?.scarf) || undefined } }; case 'unequip': return { c: 'unequip', slot: str(c.slot) as any }; case 'up': return ['basic', 'q', 'e', 'r'].includes(c.k) ? { c: 'up', k: c.k } : undefined; case 'giveup': return { c: 'giveup' }; case 'warp': return { c: 'warp', floor: str(c.floor) }; case 'code': return { c: 'code', s: str(c.s) }; default: return Object.hasOwn(c, 'id') ? ({ c: c.c, id: str(c.id) } as Cmd) : undefined; }
}
const TYPES: Record<string, string> = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.woff2': 'font/woff2', '.woff': 'font/woff', '.svg': 'image/svg+xml', '.png': 'image/png', '.json': 'application/json' };

export function startServer(port = PORT, host?: string) {
  const rooms = new Map<string, Room>(), dist = join(import.meta.dirname, '..', 'dist');
  const http = createServer(async (q, s) => { const path = normalize(decodeURIComponent((q.url ?? '/').split('?')[0])).replace(/^([./\\])+/, ''), file = join(dist, path || 'index.html'); if (!file.startsWith(dist)) { s.writeHead(403).end(); return; } try { const b = await readFile(file); s.writeHead(200, { 'content-type': TYPES[extname(file)] ?? 'application/octet-stream' }).end(b); } catch { s.writeHead(404, { 'content-type': 'text/plain' }).end('School Ascension server is running. Build the game with "npm run build" to play from this address.'); } });
  const wss = new WebSocketServer({ server: http, maxPayload: 64 * 1024 });
  wss.on('connection', (ws) => {
    let me: Member | undefined, room: Room | undefined; const bye = (m: string) => { tx({ ws }, { t: 'err', m, fatal: true }); ws.close(); }, late = setTimeout(() => !me && ws.close(), 8000);
    ws.on('message', (raw) => {
      let d: C2S; try { d = JSON.parse(String(raw)) as C2S; } catch { return; } if (!d || typeof d !== 'object') return;
      if (!me) {
        if (d.t !== 'hello') return; const code = clean(d.code); room = code ? rooms.get(code) : undefined; if (code && !room) { bye(`There is no room ${code}. Check the code, or create a new room.`); return; }
        if (!room) { if (rooms.size >= 200) { bye('The server is full. Please try again later.'); return; } let c = ''; do c = Array.from({ length: 5 }, () => 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'[randomInt(32)]).join(''); while (rooms.has(c)); room = new Room(c, d.mode === 'match' ? 'match' : 'coop'); rooms.set(c, room); }
        const back = typeof d.token === 'string' ? [...room.members.values()].find((m) => m.token === d.token) : undefined;
        if (back) { back.ws?.close(); me = back; me.ws = ws; me.left = 0; me.dirty = true; }
        else { if (room.members.size >= MAX_PLAYERS) { bye(`Room ${room.code} is full (${MAX_PLAYERS} students).`); return; } const prof = sanitize(d.prof), t = [...room.members.values()].filter((m) => m.team === 0).length * 2 > room.members.size ? 1 : 0; me = { pid: `p${++room.n}`, token: randomBytes(12).toString('hex'), ws, prof, floor: '', team: t as 0 | 1, dirty: true, left: 0, msgs: 0, chatAt: 0 }; room.members.set(me.pid, me); room.host ||= me.pid; if (room.mode === 'match') room.enter(me, 'B1', [24 + randomInt(12), 10 + randomInt(8)]); else room.enter(me, prof.floor); }
        clearTimeout(late); tx(me, { t: 'in', code: room.code, token: me.token, pid: me.pid, mode: room.mode }); room.info(); return;
      }
      if (!room || me.ws !== ws || ++me.msgs > 150) return; const w = room.worlds.get(me.floor);
      switch (d.t) {
        case 'i': if (me.ent?.inp) applyInput(me.ent.inp, d.i); break; case 'c': { const c = safeCmd(d.c); if (c && me.ent && w) w.command(me.ent, c); break; } case 'p': tx(me, { t: 'p', n: Number(d.n) || 0 }); break;
        case 'say': if (w && me.ent && CHAT[d.n | 0] && Date.now() - me.chatAt > 900) { me.chatAt = Date.now(); w.say(me.ent, CHAT[d.n | 0]); } break; case 'team': if (room.mode === 'match' && !room.playing && me.ent && !w?.encOf(me.ent)) { me.team = me.team ? 0 : 1; me.ent.team = me.team; room.info(); } break;
        case 'start': if (room.mode === 'match' && me.pid === room.host && !room.playing && !room.called) { const b = room.world('B1'); if (!b.beginPvp()) tx(me, { t: 'err', m: 'Both teams need at least one student.' }); else room.info(); } break;
      }
    });
    ws.on('close', () => { clearTimeout(late); if (me && me.ws === ws) { me.ws = undefined; me.left = 0; if (me.ent?.inp) Object.assign(me.ent.inp, { mx: 0, my: 0, basic: false, run: false, interact: false }); room?.info(); } }); ws.on('error', () => ws.close());
  });
  let last = performance.now(), sec = 0; const loop = setInterval(() => { const now = performance.now(), dt = (now - last) / 1000; last = now; if ((sec += dt) > 1) { sec = 0; for (const r of rooms.values()) for (const m of r.members.values()) m.msgs = 0; } for (const [c, r] of rooms) { try { r.step(dt); } catch (e) { console.error(`room ${c} stopped:`, e); for (const m of r.members.values()) { tx(m, { t: 'err', m: 'This room had a problem and closed. Your progress is saved.', fatal: true }); } rooms.delete(c); continue; } if (!r.members.size) { if ((r.empty += dt) > 5) rooms.delete(c); } else r.empty = 0; } }, 1000 / 60);
  http.listen(port, host); return { http, wss, rooms, close: () => new Promise<void>((ok) => { clearInterval(loop); for (const c of wss.clients) c.terminate(); wss.close(); http.close(() => ok()); }) };
}
if (process.argv[1] && normalize(process.argv[1]).endsWith(join('server', 'index.ts'))) { const port = Number(process.env.PORT) || PORT, s = startServer(port); s.http.on('listening', () => console.log(`School Ascension multiplayer server on port ${port}. Press Ctrl+C to stop.`)); s.http.on('error', (e: NodeJS.ErrnoException) => { console.error(e.code === 'EADDRINUSE' ? `Port ${port} is already in use. Try: PORT=${port + 1} npm run server` : e.message); process.exit(1); }); }
