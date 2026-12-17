/** Paints the still parts of a floor (tiles, walls, doorways, glass) once into a few large textures. */
import type { World } from '../sim/world.ts';
import type { Room } from '../data/floors.ts';
import { mix } from '../art/px.ts';
export const css = (c: number, a = 1) => `rgba(${(c >> 16) & 255},${(c >> 8) & 255},${c & 255},${a})`;
const T = 32, FACE = 46;
const hash = (x: number, y: number) => { let h = (x * 374761393 + y * 668265263) | 0; h = (h ^ (h >> 13)) * 1274126177; return ((h ^ (h >> 16)) >>> 0) / 4294967296; };
type Kind = 'wood' | 'tile' | 'stone' | 'court' | 'carpet' | 'ceramic' | 'check' | 'metal' | 'marble' | 'grass';
const KIND: Partial<Record<Room['style'], Kind>> = { class: 'wood', office: 'carpet', trophy: 'marble', guard: 'stone', storage: 'stone', gym: 'court', changing: 'ceramic', lockers: 'check', training: 'metal', clean: 'ceramic', restroom: 'ceramic', assembly: 'wood', puzzle: 'stone', fortune: 'carpet', counsel: 'carpet', glass: 'wood', lab: 'check', studio: 'metal', cafeteria: 'check', health: 'ceramic', throne: 'marble', vault: 'stone', lobby: 'tile', yard: 'grass', hall: 'tile', plaza: 'marble' };

export function bakeFloor(w: World): HTMLCanvasElement {
  const f = w.f, c = document.createElement('canvas'); c.width = w.w * T; c.height = w.h * T; const g = c.getContext('2d')!, open = (x: number, y: number) => x >= 0 && y >= 0 && x < w.w && y < w.h && base[y * w.w + x] === 1;
  const base = new Uint8Array(w.w * w.h); for (const r of f.rooms) for (let y = r.y; y < r.y + r.h; y++) for (let x = r.x; x < r.x + r.w; x++) base[y * w.w + x] = 1; for (const [x, y, a, b] of f.doors) for (let j = 0; j < b; j++) for (let i = 0; i < a; i++) base[(y + j) * w.w + x + i] = 1;
  const px = (x: number, y: number, W: number, H: number, col: number, a = 1) => { g.fillStyle = css(col, a); g.fillRect(x, y, W, H); }, glass = f.id === 'F3', dark = f.id === 'F4';
  g.fillStyle = css(mix(f.wallTop, 0x0a0618, 0.72)); g.fillRect(0, 0, c.width, c.height);
  // ---- floors
  for (let y = 0; y < w.h; y++) for (let x = 0; x < w.w; x++) {
    if (!open(x, y)) continue; const r = w.f.rooms[w.roomAt[y * w.w + x] - 1], k: Kind = r ? KIND[r.style] ?? 'tile' : 'tile', A = r?.floor ?? f.floorA, B = r?.floor ? mix(r.floor, 0x1a1030, 0.08) : f.floorB, X = x * T, Y = y * T, n = hash(x, y);
    if (k === 'wood') { for (let i = 0; i < 4; i++) { const t = hash(x * 3 + ((y * 4 + i) % 3), y * 4 + i); px(X, Y + i * 8, T, 8, mix(A, t > 0.5 ? 0xfff0d0 : 0x301828, t * 0.1)); px(X, Y + i * 8 + 7, T, 1, mix(A, 0x201028, 0.28)); const cut = Math.floor(hash(x, y * 4 + i + 9) * 60); if (cut < T) px(X + cut, Y + i * 8, 1, 7, mix(A, 0x201028, 0.28)); } }
    else if (k === 'grass') { const cx = Math.abs(x - w.w / 2 + 0.5), path = cx < 3 || (Math.abs(y - 17) < 1.5 && cx < 16); if (path) { px(X, Y, T, T, mix(0xc8b08a, n > 0.5 ? 0xffffff : 0x503828, n * 0.1)); px(X, Y + 15, T, 1, 0x6a5440, 0.35); px(X + (y % 2 ? 10 : 22), Y, 1, 15, 0x6a5440, 0.35); px(X + (y % 2 ? 24 : 8), Y + 16, 1, 15, 0x6a5440, 0.35); px(X, Y + 31, T, 1, 0x6a5440, 0.35); } else { px(X, Y, T, T, mix(A, n > 0.5 ? 0xd8e08a : 0x2a5038, n * 0.12)); for (let i = 0; i < 7; i++) { const gx = Math.floor(hash(x * 9 + i, y) * 30), gy = Math.floor(hash(x, y * 9 + i) * 28); px(X + gx, Y + gy, 1, 4, mix(A, i % 2 ? 0xe0f0a0 : 0x1a4028, 0.35)); } if (n > 0.9) { px(X + 12, Y + 12, 3, 3, n > 0.95 ? 0xffffff : 0xffd04a); px(X + 13, Y + 13, 1, 1, 0xb85a3a); } } }
    else if (k === 'court') { for (let i = 0; i < 4; i++) { px(X + i * 8, Y, 8, T, mix(A, i % 2 ? 0xffe8c0 : 0x7a3c14, 0.07 + hash(x * 4 + i, y >> 1) * 0.06)); px(X + i * 8 + 7, Y, 1, T, mix(A, 0x5a2c14, 0.18)); } }
    else if (k === 'carpet') { px(X, Y, T, T, A); for (let i = 0; i < 12; i++) px(X + Math.floor(hash(x + i, y * 7) * T), Y + Math.floor(hash(x * 5, y + i) * T), 2, 1, mix(A, i % 2 ? 0xffffff : 0x100820, 0.09)); }
    else if (k === 'ceramic') { for (let j = 0; j < 2; j++) for (let i = 0; i < 2; i++) { px(X + i * 16, Y + j * 16, 16, 16, mix(A, 0xffffff, 0.1 + hash(x * 2 + i, y * 2 + j) * 0.12)); px(X + i * 16, Y + j * 16 + 15, 16, 1, mix(A, 0x203048, 0.2)); px(X + i * 16 + 15, Y + j * 16, 1, 16, mix(A, 0x203048, 0.2)); } }
    else if (k === 'check') { for (let j = 0; j < 2; j++) for (let i = 0; i < 2; i++) { px(X + i * 16, Y + j * 16, 16, 16, (i + j) % 2 ? mix(A, 0xffffff, 0.2) : mix(A, 0x140c28, 0.1)); px(X + i * 16 + 1, Y + j * 16 + 1, 6, 1, 0xffffff, 0.12); } }
    else if (k === 'metal') { px(X, Y, T, T, mix(A, 0xffffff, n * 0.04)); px(X, Y, T, 1, mix(A, 0xffffff, 0.16)); px(X, Y, 1, T, mix(A, 0xffffff, 0.12)); px(X, Y + 31, T, 1, mix(A, 0, 0.3)); px(X + 31, Y, 1, T, mix(A, 0, 0.3)); for (const [i, j] of [[4, 4], [27, 4], [4, 27], [27, 27]]) px(X + i, Y + j, 1, 1, mix(A, 0xffffff, 0.35)); }
    else if (k === 'stone') { px(X, Y, T, T, mix(A, n > 0.5 ? 0xffffff : 0, n * 0.07)); px(X, Y + 31, T, 1, mix(A, 0, 0.25)); px(X + (y % 2 ? 16 : 31), Y, 1, T, mix(A, 0, 0.25)); if (n > 0.8) { px(X + 8, Y + 10, 6, 1, mix(A, 0, 0.2)); px(X + 13, Y + 11, 4, 1, mix(A, 0, 0.2)); } }
    else if (k === 'marble') { const q = (x + y) % 2 ? A : mix(A, 0xffffff, 0.13); px(X, Y, T, T, q); g.strokeStyle = css(mix(q, 0xffffff, 0.35), 0.35); g.beginPath(); g.moveTo(X + n * 30, Y); g.lineTo(X + 10 + n * 12, Y + 14); g.lineTo(X + 4 + n * 26, Y + 32); g.stroke(); px(X, Y, T, 1, 0xffffff, 0.1); px(X, Y + 31, T, 1, 0, 0.16); px(X + 31, Y, 1, T, 0, 0.12); }
    else { px(X, Y, T, T, (x + y) % 2 ? A : B); px(X, Y, T, 1, 0xffffff, 0.12); px(X, Y + 31, T, 1, 0x100820, 0.12); px(X + 31, Y, 1, T, 0x100820, 0.1); if (n > 0.86) px(X + 6, Y + 20, 10, 1, 0x100820, 0.1); }
  }
  // ---- room details
  for (const r of f.rooms) {
    const X = r.x * T, Y = r.y * T, W = r.w * T, H = r.h * T, st = (col: number, a: number, lw: number) => { g.strokeStyle = css(col, a); g.lineWidth = lw; };
    if (r.style === 'hall' || r.style === 'plaza' || r.style === 'lobby') { const c1 = dark ? 0x5a3aa0 : glass ? 0x3a78b8 : f.id === 'F2' ? 0x3a7a5a : f.id === 'B1' ? 0x4a6a98 : 0xa83a44; if (r.w > r.h && r.style === 'hall') { px(X, Y + H / 2 - 26, W, 52, c1, 0.5); px(X, Y + H / 2 - 23, W, 2, 0xe9b93c, 0.75); px(X, Y + H / 2 + 21, W, 2, 0xe9b93c, 0.75); } else if (r.style === 'hall') { px(X + W / 2 - 34, Y, 68, H, c1, 0.5); px(X + W / 2 - 31, Y, 2, H, 0xe9b93c, 0.75); px(X + W / 2 + 29, Y, 2, H, 0xe9b93c, 0.75); } else { g.save(); g.translate(X + W / 2, Y + H / 2); st(0xe9b93c, 0.55, 2); for (const q of [70, 62, 34]) { g.beginPath(); g.arc(0, 0, q, 0, 7); g.stroke(); } for (let i = 0; i < 8; i++) { g.rotate(Math.PI / 4); g.fillStyle = css(i % 2 ? c1 : 0xe9b93c, 0.45); g.beginPath(); g.moveTo(0, -62); g.lineTo(9, -34); g.lineTo(0, -20); g.lineTo(-9, -34); g.fill(); } g.restore(); } }
    if (r.style === 'gym') { st(0xf8f0e0, 0.75, 2); g.strokeRect(X + 60, Y + 34, W - 120, H - 68); g.beginPath(); g.moveTo(X + 60, Y + H / 2); g.lineTo(X + W - 60, Y + H / 2); g.stroke(); g.beginPath(); g.arc(X + W / 2, Y + H / 2, 54, 0, 7); g.stroke(); for (const [cy, s] of [[Y + 34, 1], [Y + H - 34, -1]]) { g.beginPath(); g.arc(X + W / 2, cy, 130, s > 0 ? 0 : Math.PI, s > 0 ? Math.PI : 0); g.stroke(); px(X + W / 2 - 44, s > 0 ? cy : cy - 84, 88, 84, 0xb8483a, 0.35); g.strokeRect(X + W / 2 - 44, s > 0 ? cy : cy - 84, 88, 84); } }
    if (r.style === 'throne') { for (let i = 5; i >= 1; i--) { st(i % 2 ? 0xe9b93c : 0xb88af0, 0.5, 2); g.beginPath(); g.arc(X + W / 2, Y + H / 2 + 20, i * 44, 0, 7); g.stroke(); } for (let i = 0; i < 12; i++) { const a = (i / 12) * 6.283; g.beginPath(); g.moveTo(X + W / 2 + Math.cos(a) * 44, Y + H / 2 + 20 + Math.sin(a) * 44); g.lineTo(X + W / 2 + Math.cos(a) * 220, Y + H / 2 + 20 + Math.sin(a) * 220); g.stroke(); } }
    if (r.style === 'assembly') { px(X + W / 2 - 22, Y + 40, 44, H - 40, 0x9a2f44, 0.55); px(X + W / 2 - 20, Y + 40, 2, H - 40, 0xe9b93c, 0.7); px(X + W / 2 + 18, Y + 40, 2, H - 40, 0xe9b93c, 0.7); }
    if (r.style === 'puzzle') { st(0xa0ffd8, 0.25, 1); for (let i = 0; i < 12; i++) { g.beginPath(); g.arc((r.x + 2.5 + (i % 4) * 3) * T, (r.y + 4 + Math.floor(i / 4) * 3) * T, 34, 0, 7); g.stroke(); } }
  }
  // ---- walls
  for (let y = 0; y < w.h; y++) for (let x = 0; x < w.w; x++) {
    if (open(x, y)) continue; const X = x * T, Y = y * T; let near = false; for (let j = -1; j <= 2; j++) for (let i = -1; i <= 1; i++) if (open(x + i, y + j)) near = true; if (!near) continue;
    const side = (open(x - 1, y) || open(x + 1, y)) && !open(x, y + 1); px(X, Y, T, T, f.wallTop); px(X, Y, T, T, 0xffffff, hash(x, y) * 0.03);
    if (glass && side) { px(X, Y, T, T, mix(f.wallTop, 0x6ac0f0, 0.45)); px(X + 4, Y, 24, T, 0xa8e4ff, 0.35); px(X + 8, Y, 3, T, 0xffffff, 0.35); if (y % 4 === 0) px(X, Y, T, 3, mix(f.wallTop, 0xffffff, 0.25)); }
    const e = mix(f.wallTop, 0xffffff, 0.3), d = mix(f.wallTop, 0x080410, 0.5); if (open(x, y - 1)) px(X, Y, T, 3, e); if (open(x - 1, y)) px(X, Y, 3, T, e); if (open(x + 1, y)) px(X + 29, Y, 3, T, d);
  }
  for (let y = 0; y < w.h; y++) for (let x = 0; x < w.w; x++) {
    if (open(x, y) || !open(x, y + 1)) continue; const X = x * T, B = (y + 1) * T, Y = B - FACE, up = !open(x, y - 1), top = up ? Y : y * T, h = B - top, r = w.f.rooms[w.roomAt[(y + 1) * w.w + x] - 1], wall = r?.floor ? mix(f.wall, r.floor, 0.16) : f.wall;
    px(X, top, T, h, wall); g.fillStyle = (() => { const q = g.createLinearGradient(0, top, 0, B); q.addColorStop(0, 'rgba(255,255,255,.16)'); q.addColorStop(0.6, 'rgba(0,0,0,0)'); q.addColorStop(1, 'rgba(20,8,40,.3)'); return q; })(); g.fillRect(X, top, T, h);
    if (f.id === 'B1') { for (let j = 0; j < 4; j++) { px(X, top + j * 11 + 10, T, 1, 0x182030, 0.3); px(X + (j % 2 ? 8 : 24), top + j * 11, 1, 10, 0x182030, 0.3); } px(X, B - 16, T, 4, 0xe9b93c, 0.7); }
    else if (glass) { px(X + 2, top + 6, 28, h - 16, 0x6ab8e8, 0.75); px(X + 2, top + 6, 28, 5, 0xd8f4ff, 0.6); g.fillStyle = 'rgba(255,255,255,.35)'; g.beginPath(); g.moveTo(X + 6, B - 12); g.lineTo(X + 16, top + 8); g.lineTo(X + 21, top + 8); g.lineTo(X + 11, B - 12); g.fill(); px(X, top, 2, h, 0x2a4a68); px(X, B - 10, T, 2, 0x2a4a68, 0.8); }
    else { const wain = dark ? 0x3a2a60 : f.id === 'F2' ? 0x5a8a70 : 0x8a5a3c; px(X, B - 17, T, 17, wain); px(X, B - 17, T, 2, mix(wain, 0xffffff, 0.3)); px(X + 3, B - 13, 12, 9, mix(wain, 0, 0.14)); px(X + 18, B - 13, 12, 9, mix(wain, 0, 0.14)); if (dark && x % 3 === 0) { px(X + 14, top + 8, 4, 12, 0xb88af0, 0.5); px(X + 12, top + 12, 8, 3, 0xe9b93c, 0.5); } }
    px(X, B - 3, T, 3, mix(f.wallTop, 0, 0.35)); if (up) { px(X, top, T, 3, mix(f.wallTop, 0xffffff, 0.35)); }
    // contact shadow on the floor
    g.fillStyle = (() => { const q = g.createLinearGradient(0, B, 0, B + 14); q.addColorStop(0, 'rgba(16,6,36,.38)'); q.addColorStop(1, 'rgba(16,6,36,0)'); return q; })(); g.fillRect(X, B, T, 14);
    if (open(x - 1, y)) px(X, top, 3, h, 0xe9b93c, 0.85); if (open(x + 1, y)) px(X + 29, top, 3, h, 0xe9b93c, 0.85);
  }
  for (let y = 0; y < w.h; y++) for (let x = 0; x < w.w; x++) if (open(x, y) && !open(x - 1, y)) { g.fillStyle = (() => { const q = g.createLinearGradient(x * T, 0, x * T + 9, 0); q.addColorStop(0, 'rgba(16,6,36,.28)'); q.addColorStop(1, 'rgba(16,6,36,0)'); return q; })(); g.fillRect(x * T, y * T, 9, T); }
  // ---- doorways: a threshold mat on each side
  for (const [x, y, a, b] of f.doors) { const X = x * T, Y = y * T, W = a * T, H = b * T, r = [...f.rooms].find((q) => q.style !== 'hall' && q.x - 1 <= x + a && q.x + q.w + 1 >= x && q.y - 1 <= y + b && q.y + q.h + 1 >= y), col = r?.floor ?? 0xa83a44; px(X, Y, W, H, mix(col, 0x100820, 0.25), 0.55); g.strokeStyle = css(0xe9b93c, 0.7); g.lineWidth = 2; g.strokeRect(X + 5, Y + 5, W - 10, H - 10); }
  return c;
}
/** Phone-sized plan for the minimap and the map screen: 4 px per tile. */
export function bakeMini(w: World): HTMLCanvasElement {
  const s = 4, c = document.createElement('canvas'); c.width = w.w * s; c.height = w.h * s; const g = c.getContext('2d')!; for (const [x, y, a, b] of w.f.doors) { g.fillStyle = css(0xe9b93c, 0.9); g.fillRect(x * s, y * s, a * s, b * s); }
  for (const r of w.f.rooms) { g.fillStyle = css(r.floor ? mix(r.floor, 0xffffff, 0.12) : w.f.floorA); g.fillRect(r.x * s, r.y * s, r.w * s, r.h * s); g.strokeStyle = css(mix(w.f.wallTop, 0xffffff, 0.45)); g.lineWidth = 1; g.strokeRect(r.x * s - 0.5, r.y * s - 0.5, r.w * s + 1, r.h * s + 1); } return c;
}
