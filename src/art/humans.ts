/** Guardians, staff and the principal: original fantasy avatars built from a small wardrobe. */
import { Px, PART, ramp, darker, mix } from './px.ts';
import type { Ramp } from './px.ts';

export const HUMAN_ANIMS = {
  idle: [4, 4, 1], walk: [6, 9, 1], run: [6, 14, 1], basic: [4, 12, 0], s1: [4, 8, 0], s2: [4, 8, 0], ult: [6, 7, 0],
  hurt: [2, 10, 0], defend: [2, 4, 1], surrender: [4, 5, 0], talk: [4, 6, 1], phase: [4, 8, 0],
} as const;
export type HumanAnim = keyof typeof HUMAN_ANIMS;
export const H_SIZE = 48;

type Hair = 'short' | 'side' | 'buzz' | 'bald' | 'bob' | 'long' | 'bun' | 'pony' | 'curly' | 'spiky' | 'topknot' | 'braids' | 'wave' | 'slick' | 'updo';
type Top = 'suit' | 'shirt' | 'guard' | 'labcoat' | 'deel' | 'track' | 'cardigan' | 'robe' | 'apron' | 'hoodie' | 'blazer' | 'vest' | 'scrubs' | 'cape';
export type Prop = 'none' | 'stamp' | 'ball' | 'mop' | 'globe' | 'book' | 'mirror' | 'vector' | 'scales' | 'hourglass' | 'pendulum' | 'brush' | 'quill' | 'shagai' | 'megaphone' | 'ledger' | 'compass' | 'tablet' | 'vine' | 'flask' | 'magnet' | 'ladle' | 'pot' | 'shield' | 'baton' | 'lantern' | 'clock' | 'phone' | 'cross' | 'seal' | 'pointer' | 'gloves';
export interface HumanLook {
  build: 'slim' | 'avg' | 'wide' | 'tall' | 'short' | 'huge'; skin: number; hair: Hair; hairC: number; top: Top; topC: number; acc: number;
  legs: 'pants' | 'skirt' | 'long'; legC: number; shoe?: number; prop: Prop; glasses?: number; beard?: boolean; hat?: 'guard' | 'chef' | 'beret' | 'band' | 'nurse' | 'mortar'; ear?: boolean;
  atk?: 'throw' | 'cast' | 'strike' | 'sweep' | 'kick';
}
const B = { slim: [5, 11, 0, 5.8], avg: [6, 11, 0, 6], wide: [8, 11, 1, 6.2], tall: [6.2, 13, -4, 5.8], short: [5.6, 9, 4, 6.4], huge: [9.6, 13.5, -4, 6.4] } as const;

interface HP { bob: number; leg: number; lift: number; la: [number, number]; ra: [number, number]; lean: number; crouch: number; mouth: number; blink: number; kneel: number; float: number; kick: number }
function hpose(l: HumanLook, a: HumanAnim, f: number): HP {
  const p: HP = { bob: 0, leg: 0, lift: 0, la: [-1, 10], ra: [1, 10], lean: 0, crouch: 0, mouth: 0, blink: 0, kneel: 0, float: 0, kick: 0 };
  const n = HUMAN_ANIMS[a][0], t = (f / n) * Math.PI * 2, atk = l.atk ?? 'cast';
  switch (a) {
    case 'idle': p.bob = [0, 0, 1, 1][f]; p.blink = f === 3 ? 1 : 0; break;
    case 'walk': case 'run': { const k = a === 'run' ? 1.7 : 1; p.leg = Math.sin(t) * 3.4 * k; p.lift = Math.cos(t) * 2 * k; p.bob = -Math.abs(Math.cos(t)) * k; p.la = [-1 + Math.sin(t) * 3 * k, 9]; p.ra = [1 - Math.sin(t) * 3 * k, 9]; p.lean = a === 'run' ? 2 : 0; break; }
    case 'basic':
      if (atk === 'throw') { p.ra = ([[-4, -7], [7, -5], [9, 2], [4, 8]] as const)[f] as [number, number]; p.lean = [-2, 1, 3, 1][f]; }
      else if (atk === 'strike') { p.ra = ([[-3, 3], [11, 1], [11, 2], [4, 7]] as const)[f] as [number, number]; p.la = [3, 4]; p.lean = [-2, 4, 4, 1][f]; p.crouch = 1; }
      else if (atk === 'sweep') { p.ra = ([[-7, 1], [4, 5], [10, 4], [6, 7]] as const)[f] as [number, number]; p.la = ([[-6, 3], [3, 6], [8, 5], [2, 8]] as const)[f] as [number, number]; p.lean = [-2, 1, 3, 1][f]; }
      else if (atk === 'kick') { p.kick = [0.2, 1, 0.9, 0.2][f]; p.ra = [-3, 3]; p.la = [4, 3]; p.lean = -2; }
      else { p.ra = ([[1, 1], [9, -1], [10, 0], [4, 6]] as const)[f] as [number, number]; p.lean = [-1, 1, 2, 0][f]; p.mouth = 1; }
      break;
    case 's1': p.ra = ([[2, 0], [5, -10], [7, -9], [3, 5]] as const)[f] as [number, number]; p.la = [-3, 6]; p.mouth = 1; p.crouch = f === 0 ? 2 : 0; break;
    case 's2': p.la = ([[-5, 2], [-9, -3], [-9, -2], [-3, 7]] as const)[f] as [number, number]; p.ra = ([[5, 2], [9, -3], [9, -2], [3, 7]] as const)[f] as [number, number]; p.crouch = f === 1 ? 2 : 0; p.mouth = 1; break;
    case 'ult': p.la = [-5 - (f % 2), -9]; p.ra = [5 + (f % 2), -9]; p.float = [0, 2, 4, 5, 4, 1][f]; p.mouth = 1; break;
    case 'phase': p.la = [-7, f % 2 ? 1 : 3]; p.ra = [7, f % 2 ? 1 : 3]; p.crouch = [3, 4, 2, 0][f]; p.mouth = 1; break;
    case 'hurt': p.lean = -3; p.la = [-5, 4]; p.ra = [4, 4]; p.blink = 1; p.mouth = 1; break;
    case 'defend': p.la = [4, 2]; p.ra = [5, 3]; p.crouch = 2 + f; break;
    case 'surrender': p.kneel = [0.3, 0.8, 1, 1][f]; p.la = [-2, 9]; p.ra = [2, 9]; p.blink = f > 1 ? 1 : 0; p.bob = f === 3 ? 1 : 0; break;
    case 'talk': p.ra = ([[4, 5], [6, 2], [5, 3], [4, 6]] as const)[f] as [number, number]; p.mouth = f % 2; break;
  }
  return p;
}

function drawProp(b: Px, pr: Prop, x: number, y: number, dir: string) {
  b.as(PART.prop); const s = dir === 'up' ? -1 : 1, wood = ramp(0x8a5a34), gold = ramp(0xe9b93c), steel = ramp(0xaeb6c4);
  switch (pr) {
    case 'stamp': b.cap(x, y - 4, 1.4, x, y - 1, 1, wood); b.box(x - 3, y, 7, 3, ramp(0xc8383c)); break;
    case 'ball': b.ell(x, y, 4, 4, ramp(0xe07a2c)); b.line(x - 4, y, x + 4, y, 0x5a2c14).line(x, y - 4, x, y + 4, 0x5a2c14); break;
    case 'mop': b.cap(x - s * 2, y - 14, 0.7, x + s * 2, y + 8, 0.7, wood); for (const d of [-3, -1, 1, 3]) b.cap(x + s * 2, y + 8, 1, x + s * 2 + d, y + 12, 0.8, ramp(0xe8ecf4)); break;
    case 'globe': b.ell(x, y - 3, 4.4, 4.4, ramp(0x3f8fd0)); b.ell(x - 1, y - 4, 1.8, 1.5, ramp(0x58a85a)); b.set(x + 2, y - 2, 0x58a85a).set(x + 3, y - 2, 0x58a85a); b.line(x, y + 2, x, y + 3, gold[2]); break;
    case 'book': b.box(x - 4, y - 4, 8, 7, ramp(0x8a2f4a)); b.rect(x - 3, y + 1, 6, 1, 0xf4ecd8); b.set(x, y - 1, gold[2]); break;
    case 'mirror': b.cap(x, y, 0.8, x, y + 4, 0.8, gold); b.ell(x, y - 4, 4, 5, gold); b.ell(x, y - 4, 2.7, 3.6, ramp(0xa8d8ea)); break;
    case 'vector': b.line(x - 4, y + 4, x + 5, y - 5, 0x58e0f0).line(x + 5, y - 5, x + 1, y - 5, 0x58e0f0).line(x + 5, y - 5, x + 5, y - 1, 0x58e0f0); b.ell(x, y, 1.6, 1.6, steel); break;
    case 'scales': b.line(x, y - 8, x, y + 2, gold[2]).line(x - 6, y - 7, x + 6, y - 7, gold[2]); b.cap(x - 7, y - 2, 1, x - 4, y - 2, 1, gold).cap(x + 4, y - 3, 1, x + 7, y - 3, 1, gold); break;
    case 'hourglass': b.rect(x - 3, y - 7, 7, 1, wood[2]).rect(x - 3, y + 2, 7, 1, wood[2]); b.poly([[x - 2, y - 6], [x + 3, y - 6], [x, y - 2]], 0xbfe3ee); b.poly([[x, y - 2], [x + 3, y + 2], [x - 2, y + 2]], 0xe9b93c); break;
    case 'pendulum': b.line(x, y - 1, x + 3, y + 6, 0xd8c8f8); b.ell(x + 3, y + 7, 2, 2, ramp(0xa878e8)); break;
    case 'brush': b.cap(x - 2, y + 5, 0.8, x + 4, y - 7, 0.8, wood); b.cap(x + 4, y - 8, 1.6, x + 6, y - 12, 0.5, ramp(0x2a2030)); break;
    case 'quill': b.cap(x - 1, y + 3, 0.5, x + 4, y - 8, 1.7, ramp(0xf0ead8)); b.line(x - 1, y + 3, x + 4, y - 9, 0x6a5a80); break;
    case 'shagai': b.ell(x, y, 2.8, 2, ramp(0xf0e2c0), 0.5); b.ell(x + 4, y - 3, 2.4, 1.8, ramp(0xe4cf9c), -0.4); break;
    case 'megaphone': b.poly([[x - 2, y - 1], [x + 6, y - 5], [x + 6, y + 4], [x - 2, y + 2]], 0xe2503c); b.rect(x + 6, y - 5, 1, 10, 0xf4ecd8); break;
    case 'ledger': b.box(x - 4, y - 6, 8, 10, ramp(0x2f6b4a)); b.line(x - 2, y - 3, x + 2, y - 3, gold[2]).line(x - 2, y - 1, x + 2, y - 1, gold[2]).line(x - 2, y + 1, x + 1, y + 1, gold[2]); break;
    case 'compass': b.cap(x, y - 8, 1, x - 4, y + 4, 0.5, steel).cap(x, y - 8, 1, x + 4, y + 4, 0.5, steel); b.ell(x, y - 8, 1.6, 1.6, gold); break;
    case 'tablet': b.box(x - 4, y - 5, 9, 8, ramp(0x2a3140)); b.rect(x - 3, y - 4, 7, 6, 0x2ee6a8); b.line(x - 2, y - 2, x + 1, y - 2, 0x0c3a30).line(x - 2, y, x + 2, y, 0x0c3a30); break;
    case 'vine': b.cap(x, y + 4, 1, x + 2, y - 6, 0.9, ramp(0x4a8a3c)); b.ell(x + 4, y - 7, 2.4, 1.6, ramp(0x7cc850)); b.ell(x - 1, y - 2, 2, 1.3, ramp(0x7cc850)); b.ell(x + 2, y - 10, 1.8, 1.8, ramp(0xf07ab0)); break;
    case 'flask': b.poly([[x - 1, y - 6], [x + 1, y - 6], [x + 1, y - 3], [x + 5, y + 3], [x - 5, y + 3], [x - 1, y - 3]], 0xd0ecf4); b.poly([[x - 2, y - 1], [x + 2, y - 1], [x + 4, y + 2], [x - 4, y + 2]], 0xf058a8); b.set(x, y, 0xffd0f0); break;
    case 'magnet': b.cap(x - 3, y - 6, 1.3, x - 3, y, 1.3, ramp(0xd8383c)).cap(x - 3, y, 1.3, x + 3, y, 1.3, ramp(0xd8383c)).cap(x + 3, y, 1.3, x + 3, y - 6, 1.3, ramp(0xd8383c)); b.rect(x - 4, y - 7, 3, 2, 0xe8ecf4).rect(x + 2, y - 7, 3, 2, 0xe8ecf4); break;
    case 'ladle': b.cap(x, y - 8, 0.7, x, y + 2, 0.7, steel); b.ell(x + 1, y + 4, 3, 2, steel); break;
    case 'pot': b.box(x - 5, y - 3, 11, 7, steel); b.rect(x - 4, y - 4, 9, 1, 0xd88a3c); b.set(x - 6, y - 1, steel[1]).set(x + 6, y - 1, steel[1]); break;
    case 'shield': b.poly([[x - 5, y - 7], [x + 5, y - 7], [x + 5, y + 1], [x, y + 7], [x - 5, y + 1]], 0x3f6fb0); b.poly([[x - 3, y - 5], [x + 3, y - 5], [x + 3, y], [x, y + 4], [x - 3, y]], 0x78a8e0); b.line(x, y - 5, x, y + 4, gold[2]); break;
    case 'baton': b.cap(x, y + 2, 0.9, x + 4, y - 8, 0.9, ramp(0x3a3a48)); b.set(x + 4, y - 9, 0x58e0f0); break;
    case 'lantern': b.line(x, y - 4, x, y - 1, gold[2]); b.box(x - 3, y - 1, 7, 8, gold); b.rect(x - 2, y + 1, 5, 4, 0xfff2b0); break;
    case 'clock': b.ell(x, y - 2, 4.6, 4.6, gold); b.ell(x, y - 2, 3.4, 3.4, ramp(0xf8f4e8)); b.line(x, y - 2, x, y - 5, 0x2a2030).line(x, y - 2, x + 2, y - 1, 0xc8383c); break;
    case 'phone': b.cap(x - 1, y - 4, 1.6, x + 2, y + 3, 1.6, ramp(0xf07ab0)); b.ell(x + 5, y - 6, 2.6, 2, ramp(0xf8f4e8)); break;
    case 'cross': b.box(x - 4, y - 4, 9, 8, ramp(0xf4f4f4)); b.rect(x - 1, y - 3, 3, 6, 0xd8383c).rect(x - 3, y - 1, 7, 2, 0xd8383c); break;
    case 'seal': b.cap(x, y + 8, 1, x, y - 10, 1, gold); b.ell(x, y - 12, 4, 4, gold); b.ell(x, y - 12, 2.4, 2.4, ramp(0x3b76c4)); b.set(x, y - 12, 0xffffff); break;
    case 'pointer': b.cap(x - 1, y + 4, 0.7, x + 6, y - 9, 0.5, wood); b.set(x + 6, y - 10, 0xe23c3c); break;
    case 'gloves': b.ell(x, y, 2.8, 2.6, ramp(0x3f6fd8)); b.line(x - 2, y - 1, x + 2, y - 1, 0x9cc0ff); break;
  }
}

export function drawHuman(l: HumanLook, a: HumanAnim, f: number, dir: 'side' | 'down' | 'up'): Px {
  const b = new Px(H_SIZE, H_SIZE), p = hpose(l, a, f), [bw, bh, up, hr0] = B[l.build], hr = hr0 + 0.9;
  const side = dir === 'side', back = dir === 'up', W = side ? bw * 0.78 : bw, cx = 24 + (side ? p.lean : 0), G = 46;
  const drop = p.crouch + p.bob + p.kneel * 7 - p.float, hip = 37 + (l.build === 'short' ? 1.5 : 0) + drop, sh = hip - bh, hy = sh - hr + 1.6;
  void up;
  const skin: Ramp = [mix(l.skin, 0x6a2c3a, 0.3), mix(l.skin, 0x8a3c3a, 0.14), l.skin, mix(l.skin, 0xfff6e0, 0.28)], top = ramp(l.topC), acc = ramp(l.acc), leg = ramp(l.legC), hair = ramp(l.hairC), shoe = ramp(l.shoe ?? 0x2a2230);
  // legs
  const foot = (x: number, s: number, c: Ramp) => {
    const m = s * p.leg, li = Math.max(0, s * p.lift), gy = G - p.float - li;
    if (p.kneel > 0.5) { b.as(PART.leg).cap(x, hip, 2.4, x + (side ? 2 : s), G - 2, 2.2, c); return; }
    b.as(PART.leg).cap(x, hip - 1, 2.3, x + (side ? m : 0), gy - 2, 1.8, c);
    b.as(PART.foot).cap(x + (side ? m : 0), gy - 1, 1.5, x + (side ? m + 1.8 : 0), gy - 0.6, 1.4, shoe);
  };
  const spread = side ? 0.6 : bw * 0.42;
  foot(cx - spread, -1, side ? darker(leg) : leg);
  if (p.kick && side) { b.as(PART.leg).cap(cx, hip - 1, 2.6, cx + 13 * p.kick, hip - 6 * p.kick, 2, leg); b.as(PART.foot).cap(cx + 13 * p.kick, hip - 6 * p.kick, 1.8, cx + 15 * p.kick, hip - 8 * p.kick, 1.5, shoe); } else foot(cx + spread, 1, leg);
  if (l.legs !== 'pants') { const L = l.legs === 'long' ? 7 : 4; b.as(PART.body).poly([[cx - W * 0.8, hip - 2], [cx + W * 0.8, hip - 2], [cx + W + 1, Math.min(G - 2, hip + L)], [cx - W - 1, Math.min(G - 2, hip + L)]], leg[2]); b.line(cx - 2, hip, cx - 3, Math.min(G - 3, hip + L), leg[1]).line(cx + 3, hip, cx + 4, Math.min(G - 3, hip + L), leg[1]); }
  // cape and long hair sit behind the body
  if (l.top === 'cape') { b.as(PART.prop).poly([[cx - W * 0.8, sh + 1], [cx + (side ? 0 : W * 0.8), sh + 1], [cx + (side ? -3 : W + 4), G - 3], [cx - W - 4, G - 3]], acc[1]); }
  const longHair = ['long', 'wave'].includes(l.hair);
  if (longHair && !back) b.as(PART.head).cap(cx - (side ? 3 : 0), hy + 1, side ? 4 : hr + 1, cx - (side ? 4 : 0), sh + 6, side ? 3.4 : hr, hair);
  if (l.hair === 'pony' && !back) b.as(PART.head).cap(cx - (side ? 6 : 5), hy - 2, 2.4, cx - (side ? 10 : 8), hy + 7, 1.4, hair);
  if (l.hair === 'braids' && !back) for (const s of side ? [-1] : [-1, 1]) for (let i = 0; i < 4; i++) b.as(PART.head).ell(cx + s * (hr - 0.4), hy + 4 + i * 3, 1.8, 1.7, hair);
  const arm = (s: number, h: [number, number], c: Ramp) => {
    const sx = cx + s * (W - 0.6) * (side ? 0.35 : 1), fw = side ? 1 : 1, hx = sx + (side ? h[0] : s > 0 ? Math.abs(h[0]) * 0.55 * Math.sign(h[0] || 1) : h[0] * 0.55) * fw, hyy = sh + 3 + h[1] * (a === 'surrender' ? 1 : 0.95);
    const ex = (sx + hx) / 2 - (side ? 1 : -s * 1.2), ey = (sh + 3 + hyy) / 2 + 1;
    const sleeve = l.top === 'scrubs' || l.top === 'apron' || l.top === 'vest' ? (l.top === 'vest' ? acc : c) : c;
    b.as(PART.leg).cap(sx, sh + 3, 2.2, ex, ey, 1.9, sleeve).cap(ex, ey, 1.8, hx, hyy, 1.5, l.top === 'scrubs' || l.top === 'apron' ? skin : sleeve);
    b.as(PART.head).ell(hx, hyy + 0.6, 1.7, 1.6, skin);
    return [hx, hyy] as const;
  };
  const armC = l.top === 'labcoat' ? ramp(0xf0f2f6) : l.top === 'deel' || l.top === 'robe' ? top : top;
  if (side) arm(-1, p.la, darker(armC)); 
  let hand: readonly [number, number] = [0, 0];
  if (back) { hand = arm(1, p.ra, armC); drawProp(b, l.prop, Math.round(hand[0]), Math.round(hand[1]), dir); }
  // torso
  b.as(PART.body).cap(cx, sh + 3.5, W, cx, hip - 2, W * (l.legs === 'pants' ? 0.9 : 0.78), top);
  if (l.build === 'huge' || l.build === 'wide') b.cap(cx - W * 0.6, sh + 3, 3.4, cx + W * 0.6, sh + 3, 3.4, top);
  const R = Math.round, c0 = R(cx + (side ? W * 0.45 : 0));
  if (!back) switch (l.top) {
    case 'suit': b.poly([[c0 - 3, sh], [c0 + 3, sh], [c0, sh + 7]], 0xf4f0e8); b.line(c0, sh + 1, c0, sh + 7, l.acc).set(c0 + 1, sh + 2, l.acc).set(c0 - 1, sh + 2, l.acc); b.line(c0, sh + 8, c0, hip, top[0]); b.set(c0 - 4, sh + 5, 0xe9b93c); break;
    case 'blazer': b.poly([[c0 - 3, sh], [c0 + 3, sh], [c0, sh + 6]], l.acc); b.line(c0 - 3, sh + 1, c0, sh + 7, top[0]).line(c0 + 3, sh + 1, c0, sh + 7, top[0]); b.set(c0 + 1, sh + 9, 0xe9b93c); break;
    case 'shirt': b.line(c0, sh + 1, c0, hip, top[1]); b.poly([[c0 - 3, sh - 1], [c0 + 3, sh - 1], [c0, sh + 3]], acc[2]); break;
    case 'guard': b.line(c0, sh, c0, hip, top[0]); b.rect(c0 - R(W * 0.6), sh + 4, 3, 3, 0xe9b93c); b.rect(R(cx - W), hip - 3, R(W * 2) + 1, 2, 0x1c1826); b.rect(c0 - 1, hip - 3, 3, 2, 0xe9b93c); b.set(c0 + 3, sh + 5, l.acc); break;
    case 'labcoat': b.over((x, y, part) => (part === PART.body && y >= sh - 1 && (side ? x < c0 - 1 : Math.abs(x - c0) > 2) ? (y > hip - 2 ? 0xd4d9e2 : 0xf2f4f8) : -1)); b.line(c0 - 4, sh + 7, c0 - 3, sh + 7, l.acc); break;
    case 'deel': { b.rect(R(cx - W), hip - 5, R(W * 2) + 1, 3, l.acc); for (let i = 0; i < 6; i++) b.set(c0 - 2 + i, sh + 1 + i * 0.6, l.acc); b.line(c0 + 3, sh + 4, c0 + 3, hip - 6, l.acc); break; }
    case 'track': b.line(c0, sh, c0, hip, 0xf4f0e8); for (const s of side ? [0] : [-1, 1]) b.line(cx + s * (W - 1), sh + 2, cx + s * (W - 1), hip, l.acc); b.rect(c0 - 4, sh + 4, 2, 2, l.acc); break;
    case 'cardigan': b.poly([[c0 - 2, sh], [c0 + 2, sh], [c0 + 2, hip], [c0 - 2, hip]], l.acc); b.set(c0 + 3, sh + 5, 0xf4f0e8).set(c0 + 3, sh + 8, 0xf4f0e8); break;
    case 'robe': case 'cape': b.line(c0 - 2, sh, c0 - 1, hip, l.acc).line(c0 + 2, sh, c0 + 1, hip, l.acc); b.rect(R(cx - W), hip - 4, R(W * 2) + 1, 2, l.acc); if (l.top === 'cape') { b.ell(c0, sh + 3, 2, 2, ramp(0xe9b93c)); b.cap(cx - W, sh + 1, 2.4, cx - W + 2, sh + 1, 2.2, acc).cap(cx + W - 2, sh + 1, 2.2, cx + W, sh + 1, 2.4, acc); } break;
    case 'apron': b.poly([[c0 - 4, sh + 3], [c0 + 4, sh + 3], [c0 + 5, hip + 4], [c0 - 5, hip + 4]], 0xf4f0e8); b.rect(c0 - 2, hip - 4, 5, 3, l.acc); break;
    case 'hoodie': b.cap(c0 - 3, sh, 1.6, c0 + 3, sh, 1.6, darker(top)); b.line(c0 - 1, sh + 2, c0 - 1, sh + 6, l.acc).line(c0 + 1, sh + 2, c0 + 1, sh + 6, l.acc); b.rect(c0 - 3, hip - 5, 7, 3, top[1]); break;
    case 'vest': b.over((x, y, part, s) => (part === PART.body && y < sh + 2 ? acc[s] : -1)); b.line(c0, sh + 2, c0, hip, top[0]); b.set(c0 + 2, sh + 6, 0xe9b93c).set(c0 + 2, sh + 9, 0xe9b93c); break;
    case 'scrubs': b.poly([[c0 - 2, sh], [c0 + 2, sh], [c0, sh + 4]], skin[2]); b.rect(c0 + 2, sh + 5, 3, 1, 0xd8383c).rect(c0 + 3, sh + 4, 1, 3, 0xd8383c); break;
  } else if (l.top === 'labcoat') b.over((_x, y, part) => (part === PART.body && y >= sh - 1 ? (y > hip - 2 ? 0xd4d9e2 : 0xf2f4f8) : -1));
  else if (l.top === 'deel' || l.top === 'robe') b.rect(R(cx - W), hip - 5, R(W * 2) + 1, 3, l.acc);
  else if (l.top === 'cape') b.as(PART.prop).poly([[cx - W * 0.8, sh + 1], [cx + W * 0.8, sh + 1], [cx + W + 3, G - 3], [cx - W - 3, G - 3]], acc[2]).line(cx - 2, sh + 4, cx - 4, G - 4, acc[1]).line(cx + 3, sh + 4, cx + 5, G - 4, acc[1]);
  if (!side && !back) arm(-1, p.la, armC); if (back) arm(-1, p.la, armC);
  // head
  b.as(PART.head).cap(cx, sh + 1, 2.2, cx, hy + 3, 2.4, darker(skin, 0.16)); b.ell(cx, hy, hr, hr * 0.97, skin);
  const fx = cx + (side ? 2 : 0);
  if (!back) {
    const eyes = side ? [fx + 2] : [cx - 2.6, cx + 2.6], ink = 0x1c1422;
    for (const e of eyes) { if (p.blink) b.line(e - 0.5, hy + 1.4, e + 0.5, hy + 1.4, ink); else { b.set(e, hy + 0.6, ink).set(e, hy + 1.6, ink); b.set(e + (side ? 1 : e < cx ? -1 : 1), hy + 0.6, 0xffffff); } }
    if (p.mouth) b.rect(R(fx + (side ? 2 : 0)) - (side ? 0 : 1), R(hy + 3.6), side ? 2 : 3, 2, 0x7a2430); else b.line(fx + (side ? 2 : -1), hy + 4, fx + (side ? 3 : 1), hy + 4, skin[1]);
    if (!side) b.set(cx - 4, hy + 3, 0xe89a8a).set(cx + 4, hy + 3, 0xe89a8a);
    if (l.beard) { b.over((x, y, part) => (part === PART.head && y > hy + 3 && y < hy + hr + 1 && Math.abs(x - fx) < hr && !(y < hy + 5 && Math.abs(x - fx) < 1.6) ? hair[y > hy + 4.5 ? 1 : 2] : -1)); }
    if (l.glasses !== undefined) for (const e of eyes) { for (const [x, y] of [[-1, 0], [1, 0], [-1, 1], [1, 1], [0, -1], [0, 2], [-1, -1], [1, -1], [-1, 2], [1, 2]]) b.set(e + x, hy + 0.5 + y, l.glasses); if (!side) b.set(cx, hy + 0.5, l.glasses); }
  }
  // hair
  const H = hair, capTop = (d: number) => b.over((_x, y, part, s) => (part === PART.head && y < hy - d ? H[s] : -1));
  b.as(PART.head);
  if (back && l.hair !== 'bald') b.ell(cx, hy - 0.4, hr + 0.3, hr, H);
  switch (l.hair) {
    case 'buzz': capTop(2.6); break;
    case 'short': b.cap(cx - hr + 1.6, hy - 4.6, 2.3, cx + hr - 1.6, hy - 4.6, 2.3, H); if (side) b.cap(cx - 4, hy - 2, 2.4, cx - 4.4, hy + 2, 1.6, H); break;
    case 'side': b.cap(cx - hr + 1.4, hy - 4, 2.5, cx + hr - 1, hy - 5.4, 2.3, H); if (!back) b.cap(cx - hr + 0.6, hy - 2, 1.3, cx - hr + 0.6, hy + 1, 1, H); break;
    case 'slick': b.cap(cx - hr + 1, hy - 3.6, 2.6, cx + hr - 1.6, hy - 5, 1.8, H); b.cap(cx - hr, hy - 2, 1.8, cx - hr + 0.4, hy + 2, 1.5, H); b.line(cx - 3, hy - 5, cx + 3, hy - 6, H[3]); break;
    case 'spiky': b.cap(cx - hr + 1.6, hy - 3.2, 2.2, cx + hr - 1.6, hy - 3.2, 2.2, H); for (const d of [-5, -2, 1, 4]) b.cap(cx + d, hy - 4, 1.8, cx + d + 2, hy - 8.5, 0.5, H); break;
    case 'curly': for (let i = 0; i < 9; i++) { const t = Math.PI + (i / 8) * Math.PI; b.ell(cx + Math.cos(t) * hr, hy - 1 + Math.sin(t) * hr, 2.5, 2.4, H); } b.ell(cx, hy - hr + 1, 4, 2, H); break;
    case 'bob': b.cap(cx - hr + 1.6, hy - 4.6, 2.5, cx + hr - 1.6, hy - 4.6, 2.5, H); if (side) b.cap(cx - 3.6, hy - 1, 3.2, cx - 3.6, hy + 4, 2.8, H); else if (!back) for (const s of [-1, 1]) b.cap(cx + s * (hr - 0.2), hy - 2, 1.9, cx + s * (hr - 0.4), hy + 4, 1.9, H); else b.ell(cx, hy + 2, hr + 1, hr - 1, H); break;
    case 'long': case 'wave': b.cap(cx - hr + 1.4, hy - 4.6, 2.5, cx + hr - 1.8, hy - 4.8, 2.5, H); if (back) b.cap(cx, hy, hr + 0.8, cx, sh + 7, hr - 0.4, H); if (l.hair === 'wave' && !back) b.cap(cx - 4, hy - 4, 2.2, cx - hr, hy + 3, 1.6, H); break;
    case 'bun': b.cap(cx - hr + 1.4, hy - 4.6, 2.3, cx + hr - 1.6, hy - 4.6, 2.3, H); b.ell(cx - (side ? 4 : 0), hy - hr - 1.6, 3.2, 2.9, H); if (side) b.cap(cx - 4, hy - 2, 2.4, cx - 4.4, hy + 1, 1.6, H); break;
    case 'updo': b.cap(cx - hr + 1, hy - 4.6, 2.7, cx + hr - 1.6, hy - 5, 2.7, H); b.ell(cx - (side ? 5 : 0), hy - hr, 5, 3.4, H); b.set(cx + 2, hy - hr - 1, 0xe9b93c).set(cx - 2, hy - hr, 0xe9b93c); break;
    case 'topknot': b.cap(cx - hr + 1.6, hy - 3.4, 2.2, cx + hr - 1.6, hy - 3.4, 2.2, H); b.cap(cx, hy - hr, 1.4, cx - 1, hy - hr - 4, 2, H); break;
    case 'pony': b.cap(cx - hr + 1.6, hy - 4.6, 2.3, cx + hr - 1.6, hy - 4.6, 2.3, H); if (back) b.cap(cx, hy - 2, 2.4, cx + 1, sh + 6, 1.4, H); break;
    case 'braids': b.cap(cx - hr + 1.4, hy - 4.6, 2.4, cx + hr - 1.6, hy - 4.6, 2.4, H); if (back) for (const s of [-1, 1]) for (let i = 0; i < 4; i++) b.ell(cx + s * 4, hy + 4 + i * 3, 1.8, 1.7, H); break;
  }
  if (l.ear && !back) b.set(cx + (side ? -1 : -hr), hy + 2, 0xe9b93c).set(cx + (side ? -1 : hr), hy + 2, 0xe9b93c);
  b.as(PART.prop);
  if (l.hat === 'guard') { b.cap(cx - hr + 1, hy - 5, 2.2, cx + hr - 1, hy - 5, 2.2, ramp(0x25304e)); if (!back) { b.cap(cx + (side ? 2 : -4), hy - 2.4, 0.9, cx + (side ? hr + 2 : 4), hy - 2.2, 0.9, ramp(0x14182a)); b.rect(R(fx + (side ? 2 : 0)) - 1, R(hy - 5), 2, 2, 0xe9b93c); } }
  else if (l.hat === 'chef') { b.rect(R(cx - 5), R(hy - hr + 0.6), 11, 3, 0xe4e6ec); b.ell(cx - 3, hy - hr - 2, 3.6, 3, ramp(0xf6f7fa)).ell(cx + 3, hy - hr - 2, 3.6, 3, ramp(0xf6f7fa)).ell(cx, hy - hr - 3.4, 3.6, 3, ramp(0xf6f7fa)); }
  else if (l.hat === 'mortar') { b.rect(R(cx - 4), R(hy - hr), 9, 2, 0x171126); b.poly([[cx - 9, hy - hr - 1], [cx, hy - hr - 4.5], [cx + 9, hy - hr - 1], [cx, hy - hr + 2]], 0x2c2148); b.line(cx, hy - hr - 1, cx + 6, hy - hr, l.acc).line(cx + 6, hy - hr, cx + 6, hy - hr + 5, l.acc); }
  else if (l.hat === 'beret') b.ell(cx - 1.5, hy - hr + 0.6, hr, 2.6, ramp(l.acc), -0.15);
  else if (l.hat === 'band') b.rect(R(cx - hr), R(hy - 3.4), R(hr * 2) + 1, 2, l.acc);
  else if (l.hat === 'nurse') { b.poly([[cx - 4, hy - hr + 1], [cx + 4, hy - hr + 1], [cx + 5, hy - hr - 3], [cx - 5, hy - hr - 3]], 0xf6f7fa); b.rect(R(cx) - 1, R(hy - hr - 2), 3, 1, 0xd8383c).rect(R(cx), R(hy - hr - 3), 1, 3, 0xd8383c); }
  if (!back) { hand = arm(1, p.ra, armC); if (a !== 'surrender') drawProp(b, l.prop, R(hand[0]), R(hand[1]), dir); }
  return b.outline();
}
export function humanSheet(l: HumanLook) {
  const names = Object.keys(HUMAN_ANIMS) as HumanAnim[], cols = names.reduce((n, a) => n + HUMAN_ANIMS[a][0], 0), s = new Px(cols * H_SIZE, H_SIZE * 3);
  (['side', 'down', 'up'] as const).forEach((d, r) => { let c = 0; for (const a of names) for (let f = 0; f < HUMAN_ANIMS[a][0]; f++) drawHuman(l, a, f, d).blit(s, c++ * H_SIZE, r * H_SIZE); });
  return s;
}
