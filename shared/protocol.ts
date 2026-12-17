/** Messages between the browser and the multiplayer server. Everything is small JSON over one WebSocket. */
import type { Cmd, Input, Profile } from '../src/sim/types.ts';
import type { Ev } from '../src/sim/world.ts';
import type { View } from '../src/net/view.ts';
export type Mode = 'coop' | 'match';
export const MAX_PLAYERS = 15, PORT = 8787, SNAP_HZ = 20;
export const CHAT = ['Hello!', 'Follow me', 'Need help!', 'Ready', 'Wait a moment', 'Well played!', 'Thank you', 'Let us fight together'];
export type C2S = { t: 'hello'; prof: Profile; code?: string; mode?: Mode; token?: string } | { t: 'i'; i: ReturnType<typeof packInput> } | { t: 'c'; c: Cmd } | { t: 'start' } | { t: 'team' } | { t: 'say'; n: number } | { t: 'p'; n: number };
export interface RoomPlayer { pid: string; name: string; animal: string; lvl: number; floor: string; team: 0 | 1; on: boolean }
export type S2C = { t: 'in'; code: string; token: string; pid: string; mode: Mode } | { t: 'room'; players: RoomPlayer[]; host: string; playing: boolean } | { t: 'v'; v: View; e: Ev[] } | { t: 'prof'; p: Profile } | { t: 'err'; m: string; fatal?: boolean } | { t: 'p'; n: number };
/** Input packed as [move x, move y, aim x, aim y, button bits, locked target]. */
export const packInput = (i: Input): [number, number, number, number, number, number] => [Math.round(i.mx * 100) / 100, Math.round(i.my * 100) / 100, Math.round(i.ax * 100) / 100, Math.round(i.ay * 100) / 100, (i.basic ? 1 : 0) | (i.q ? 2 : 0) | (i.e ? 4 : 0) | (i.r ? 8 : 0) | (i.dodge ? 16 : 0) | (i.run ? 32 : 0) | (i.interact ? 64 : 0), i.lock ?? 0];
const num = (v: unknown) => (typeof v === 'number' && Number.isFinite(v) ? Math.max(-1, Math.min(1, v)) : 0);
/** Skills and dodges are remembered until the simulation uses them, so a quick tap is never lost. */
export function applyInput(t: Input, a: unknown) { if (!Array.isArray(a)) return; const b = typeof a[4] === 'number' ? a[4] | 0 : 0; t.mx = num(a[0]); t.my = num(a[1]); t.ax = num(a[2]); t.ay = num(a[3]); t.basic = !!(b & 1); if (b & 2) t.q = true; if (b & 4) t.e = true; if (b & 8) t.r = true; if (b & 16) t.dodge = true; t.run = !!(b & 32); t.lock = typeof a[5] === 'number' && Number.isFinite(a[5]) ? a[5] | 0 : 0; if (b & 64) { t.interact = true; t.rel = false; } else t.rel = true; }
