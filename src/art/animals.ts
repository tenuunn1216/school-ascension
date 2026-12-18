/** The eight playable animals: real quadruped (and one crane) anatomy, never people in costumes. */
import { Px, PART, ramp, darker, mix } from './px.ts';
import type { Ramp } from './px.ts';

export type AnimalId = 'moose' | 'irves' | 'mazaalai' | 'tsaabuga' | 'togoruu' | 'temee' | 'bukhun' | 'yangir';
export const ANIMAL_IDS: AnimalId[] = ['temee', 'moose', 'bukhun', 'irves', 'mazaalai', 'yangir', 'tsaabuga', 'togoruu'];

/** Animation table shared by the art and the renderer: name -> [frames, fps, loop]. */
export const ANIMAL_ANIMS = {
  idle: [4, 4, 1], walk: [6, 10, 1], run: [6, 15, 1], basic: [4, 16, 0], q: [4, 10, 0], e: [4, 10, 0], r: [6, 9, 0],
  hurt: [2, 10, 0], dodge: [2, 10, 0], defeat: [4, 6, 0],
} as const;
export type AnimalAnim = keyof typeof ANIMAL_ANIMS;
export const A_SIZE = 64;
const G = 60; // ground line

export interface Look { outfit?: string; shoes?: string; hat?: string; scarf?: string }
export const OUTFITS: Record<string, { name: string; a: number; b: number; pat: 'plain' | 'stripe' | 'sash' | 'check' | 'trim' }> = {
  indoor_navy: { name: 'Indoor Uniform: Navy', a: 0x2c3f7a, b: 0xf0e6c8, pat: 'trim' },
  indoor_green: { name: 'Indoor Uniform: Forest', a: 0x2f6b4a, b: 0xf2d27a, pat: 'trim' },
  indoor_maroon: { name: 'Indoor Uniform: Maroon', a: 0x7a2f3f, b: 0xf0e6c8, pat: 'check' },
  gym: { name: 'Gym Uniform', a: 0xe8e8ee, b: 0xd8433b, pat: 'stripe' },
  deel: { name: 'Festival Deel', a: 0x3b76c4, b: 0xf2b134, pat: 'sash' },
  ascendant: { name: 'Ascendant Regalia', a: 0xf4efe0, b: 0xe9b93c, pat: 'sash' },
  royal: { name: 'Graduation Gown', a: 0x2a2140, b: 0xe9b93c, pat: 'sash' },
};
export const SHOES: Record<string, { name: string; c: number; sole: number }> = {
  canvas: { name: 'Canvas Shoes', c: 0xd8433b, sole: 0xf4f0e4 },
  indoor: { name: 'Indoor Slippers', c: 0x4fa3a0, sole: 0xe8e0cc },
  gutal: { name: 'Felt Gutal Boots', c: 0x8a4b2a, sole: 0xf2b134 },
  athletic: { name: 'Athletic Shoes', c: 0x3d7de0, sole: 0xffffff },
};
export const HATS: Record<string, { name: string; c: number; b: number }> = {
  cap: { name: 'School Cap', c: 0x2c3f7a, b: 0xf2d27a },
  beanie: { name: 'Wool Beanie', c: 0xc4503c, b: 0xf4f0e4 },
  toortsog: { name: 'Toortsog Hat', c: 0x25418a, b: 0xe23c3c },
  mortar: { name: 'Mortarboard', c: 0x221c34, b: 0xe9b93c },
  laurel: { name: 'Golden Laurel', c: 0xf2c12e, b: 0x4fae6a },
  crown: { name: 'Graduation Crown', c: 0xf2c12e, b: 0xe23c5a },
};
export const SCARVES: Record<string, { name: string; c: number }> = {
  red: { name: 'Red Scarf', c: 0xd23b3b },
  khadag: { name: 'Blue Khadag', c: 0x58b4e8 },
  gold: { name: 'Gold Scarf', c: 0xe9b93c },
  ivy: { name: 'Ivy Scarf', c: 0x2f8a55 },
};

interface Pose {
  bob: number; crouch: number; lean: number; stretch: number;
  legs: [number, number, number, number]; // phases: far hind, near hind, far front, near front
  stride: number; lift: number;
  head: number; // added head angle, positive = down
  hx: number; hy: number; tail: number; rear: number; // rear: front end lifted
  paw: number; wing: number; roll: number; air: number; mouth: number; kick: number; blink: number; eye: number;
}
const P0: Pose = { bob: 0, crouch: 0, lean: 0, stretch: 0, legs: [0, 0, 0, 0], stride: 0, lift: 0, head: 0, hx: 0, hy: 0, tail: 0, rear: 0, paw: 0, wing: 0, roll: 0, air: 0, mouth: 0, kick: 0, blink: 0, eye: 0 };

type Move = 'headswing' | 'headlow' | 'paw' | 'rear' | 'leap' | 'roar' | 'stomp' | 'kick' | 'wing' | 'spin' | 'soar' | 'stance' | 'snort';
/** Each animal attacks with the weapon it really has. */
const MOVES: Record<AnimalId, Record<'basic' | 'q' | 'e' | 'r', Move>> = {
  moose: { basic: 'headswing', q: 'headswing', e: 'headlow', r: 'stomp' },
  irves: { basic: 'paw', q: 'paw', e: 'leap', r: 'leap' },
  mazaalai: { basic: 'paw', q: 'roar', e: 'stomp', r: 'rear' },
  tsaabuga: { basic: 'headswing', q: 'stance', e: 'headlow', r: 'roar' },
  togoruu: { basic: 'wing', q: 'wing', e: 'spin', r: 'soar' },
  temee: { basic: 'kick', q: 'stance', e: 'stomp', r: 'roar' },
  bukhun: { basic: 'headlow', q: 'snort', e: 'headlow', r: 'roar' },
  yangir: { basic: 'headswing', q: 'kick', e: 'leap', r: 'stomp' },
};

function pose(id: AnimalId, anim: AnimalAnim, f: number): Pose {
  const n = ANIMAL_ANIMS[anim][0], t = f / n, w = Math.PI * 2;
  const p: Pose = { ...P0, legs: [0, 0, 0, 0] };
  if (anim === 'idle') {
    p.bob = [0, 0.6, 1, 0.5][f]; p.tail = Math.sin(t * w) * 2.5; p.head = [0, 0.03, 0.05, 0.02][f]; p.blink = f === 3 ? 1 : 0;
    return p;
  }
  if (anim === 'walk') {
    p.legs = [t * w, t * w + Math.PI, t * w + Math.PI * 0.55, t * w + Math.PI * 1.55];
    p.stride = 4; p.lift = 3; p.bob = Math.abs(Math.sin(t * w)) * 1.2; p.head = Math.sin(t * w) * 0.06; p.tail = Math.sin(t * w) * 3;
    return p;
  }
  if (anim === 'run') {
    const g = t * w;
    p.legs = [g, g + 0.5, g + Math.PI, g + Math.PI + 0.5];
    p.stride = 8; p.lift = 5; p.air = Math.max(0, Math.sin(g)) * 4; p.lean = Math.cos(g) * 1.4; p.head = 0.12 + Math.sin(g) * 0.1; p.hx = 1.5; p.tail = -4; p.stretch = Math.sin(g) * 1.5;
    return p;
  }
  if (anim === 'hurt') { p.lean = -2; p.head = -0.3; p.hx = -2; p.crouch = 1 + f; p.eye = 1; return p; }
  if (anim === 'dodge') { p.stretch = 3; p.crouch = 4; p.air = f ? 3 : 2; p.stride = 9; p.legs = [1.6 * Math.PI, 1.5 * Math.PI, 0.5 * Math.PI, 0.6 * Math.PI]; p.head = 0.2; p.wing = 0.5; return p; }
  if (anim === 'defeat') { p.crouch = [3, 7, 11, 12][f]; p.head = [0.15, 0.25, 0.35, 0.35][f]; p.hy = [0, 0, -1, -2][f]; p.eye = f > 0 ? 1 : 0; p.blink = f > 1 ? 1 : 0; return p; }
  const k = n === 6 ? [0.2, 0.55, 1, 1, 0.8, 0.35][f] : [0.35, 1, 0.8, 0.25][f]; // wind up -> impact -> recover
  const wind = f === 0 ? 1 : 0;
  switch (MOVES[id][anim]) {
    case 'headswing': p.head = wind ? -0.45 : 0.75 * k; p.hx = wind ? -2 : 5 * k; p.hy = wind ? -1 : 3 * k; p.lean = wind ? -2 : 3 * k; p.crouch = 1.5 * k; break;
    case 'headlow': p.head = 0.95 * k; p.hx = 4 * k; p.hy = 5 * k; p.lean = 3 * k; p.stride = 8; p.legs = [f * 1.5, f * 1.5 + 0.6, f * 1.5 + 3.1, f * 1.5 + 3.7]; p.lift = 4; p.tail = 4; break;
    case 'paw': p.paw = wind ? -0.5 : k; p.rear = 5 * k; p.lean = 3 * k; p.head = 0.15 * k; p.mouth = 1; p.tail = -4 * k; break;
    case 'rear': p.rear = 13 * k; p.paw = 0.6 * k; p.head = -0.5 * k; p.mouth = 1; break;
    case 'leap': p.air = [0, 9, 12, 3, 9, 1][f] ?? 0; p.stretch = wind ? -2 : 3; p.crouch = wind ? 5 : 0; p.stride = wind ? 0 : 10; p.legs = [4.8, 4.6, 1.5, 1.7]; p.head = wind ? 0.2 : -0.1; p.paw = wind ? 0 : 0.4; p.tail = -6; p.mouth = 1; break;
    case 'roar': p.head = wind ? 0.3 : -0.55 * k; p.hx = 2 * k; p.mouth = 1; p.crouch = wind ? 2 : 0; p.lean = wind ? -2 : 1; break;
    case 'snort': p.head = wind ? -0.35 : 0.2 * k; p.hx = 3 * k; p.mouth = 1; p.lean = wind ? -2 : 2; break;
    case 'stomp': p.rear = f % 3 === 1 || f === 0 ? 10 : 0; p.crouch = f % 3 === 2 ? 3 : 0; p.head = f % 3 === 2 ? 0.45 : -0.2; p.mouth = 1; break;
    case 'kick': p.kick = wind ? 0.15 : k; p.lean = wind ? 1 : -2 * k; p.head = -0.15 * k; break;
    case 'wing': p.wing = wind ? 0.45 : k; p.lean = 2 * k; p.hx = 2 * k; p.head = 0.15 * k; p.mouth = 1; break;
    case 'spin': p.wing = 1; p.air = [2, 5, 6, 3][f]; p.head = -0.3; p.hy = -1; p.roll = f; p.mouth = 1; break;
    case 'soar': p.wing = 0.6 + 0.4 * Math.sin(f * 2.1); p.air = [3, 8, 12, 12, 6, 0][f]; p.mouth = 1; p.head = f > 3 ? 0.5 : -0.2; p.stride = 4; p.legs = [4.7, 4.7, 4.7, 4.7]; break;
    case 'stance': p.crouch = 2 * k; p.head = -0.12 * k; p.lean = -1; p.bob = -k; break;
  }
  return p;
}

interface Spec {
  x: number; len: number; hipY: number; shY: number; hip: number; belly: number; chest: number;
  legW: number; thigh: number; foot: 'hoof' | 'paw' | 'pad' | 'split'; footW: number;
  neck: [number, number, number][]; // neck joints from shoulder: dx, dy, radius, dark?
  coat: Ramp; under: Ramp; legC: Ramp; footC: Ramp;
  tailFn: (b: Px, x: number, y: number, s: number) => void;
  headSide: (b: Px, T: (dx: number, dy: number) => [number, number], p: Pose) => void;
  headFront: (b: Px, x: number, y: number, p: Pose) => void;
  headBack: (b: Px, x: number, y: number) => void;
  extra?: (b: Px, hip: [number, number], sh: [number, number]) => void; // behind neck, over body
  front: { w: number; h: number; y: number; neckY: number; headY: number; legX: number };
  hatY: number; // hat offset above head base
}

const EYE = 0x120c18, SHINE = 0xffffff;
function eyeSide(b: Px, e: [number, number], p: Pose) {
  b.as(PART.head);
  if (p.blink || p.eye) b.set(e[0], e[1], EYE).set(e[0] + 1, e[1], EYE);
  else b.set(e[0], e[1], EYE).set(e[0], e[1] - 1, EYE).set(e[0] + 1, e[1] - 1, SHINE).set(e[0] + 1, e[1], EYE);
}
function eyesFront(b: Px, x: number, y: number, d: number, p: Pose) {
  b.as(PART.head);
  for (const s of [-1, 1]) {
    const ex = x + s * d;
    if (p.blink || p.eye) b.set(ex, y, EYE).set(ex + s, y, EYE);
    else b.set(ex, y, EYE).set(ex, y - 1, EYE).set(ex + (s > 0 ? 1 : -1), y, EYE).set(ex, y - 1, SHINE);
  }
}
const M2 = (x: number, fn: (s: number) => void) => { fn(-1); fn(1); void x; };

// ---- Moose ---------------------------------------------------------------------------------
const mooseC = ramp(0x5a3d2b), mooseL = ramp(0x8b7360), palm = ramp(0xc9a673);
function palmate(b: Px, x: number, y: number, s: number, big = 1) {
  // Wide flattened palm with finger-like points along its upper rim.
  b.as(PART.horn);
  b.cap(x, y, 1.1, x + s * 4, y - 2, 1.2, palm);
  b.poly([[x + s * 3, y - 1], [x + s * 8 * big, y - 2], [x + s * 13 * big, y - 8], [x + s * 10 * big, y - 12], [x + s * 5, y - 10], [x + s * 2, y - 5]], palm[2]);
  b.poly([[x + s * 5, y - 4], [x + s * 10 * big, y - 7], [x + s * 10 * big, y - 10], [x + s * 5, y - 8]], palm[3], 3);
  for (const [dx, dy] of [[14, -12], [11.5, -15], [8, -15], [4.5, -13]] as const) b.cap(x + s * (dx - 1.6) * big, y + dy + 4, 1, x + s * dx * big, y + dy, 0.5, palm);
  b.cap(x + s * 3, y - 2, 0.9, x + s * 4, y - 7, 0.4, palm);
}
const moose: Spec = {
  x: 23, len: 21, hipY: 33, shY: 30, hip: 7.6, belly: 8, chest: 9.6, legW: 1.7, thigh: 4.4, foot: 'split', footW: 2,
  neck: [[2, -2, 8], [7, -6, 6]], coat: mooseC, under: ramp(0x46301f), legC: mooseL, footC: ramp(0x2a2024),
  tailFn: (b, x, y) => b.cap(x - 1, y - 2, 1.4, x - 3, y + 2, 1, mooseC),
  headSide(b, T, p) {
    const far = T(1, -5); palmate(b, far[0], far[1], -1, 0.8);
    b.as(PART.head);
    const a = T(0, 0), m = T(7, 4), n = T(11, 7);
    b.cap(...T(2, 5), 1.6, ...T(1, 10), 1, mooseC); // bell under the throat
    b.cap(...a, 4.2, ...m, 3.2, mooseC);
    b.cap(...m, 3.2, ...n, 3.4, ramp(0x6f5140)); // long overhanging muzzle
    b.set(...T(13, 6), EYE).set(...T(13, 7), EYE); b.line(...T(9, 9.5), ...T(12, 10), EYE);
    b.cap(...T(-2, -3), 1.6, ...T(-6, -5), 0.7, mooseL); // ear
    eyeSide(b, T(2, -1), p);
    palmate(b, ...T(0, -4), 1, 0.82);
  },
  headFront(b, x, y, p) {
    M2(x, (s) => palmate(b, x + s * 2, y - 4, s, 1));
    b.as(PART.head); M2(x, (s) => b.cap(x + s * 4, y - 1, 1.6, x + s * 8, y - 1, 0.8, mooseL));
    b.ell(x, y, 4.6, 5, mooseC); b.cap(x, y + 14, 1.6, x, y + 17, 0.8, mooseC);
    b.cap(x, y + 4, 3.6, x, y + 10, 4.2, ramp(0x6f5140));
    b.set(x - 2, y + 10, EYE).set(x + 2, y + 10, EYE).set(x - 2, y + 11, EYE).set(x + 2, y + 11, EYE); eyesFront(b, x, y + 1, 3, p);
  },
  headBack(b, x, y) { b.as(PART.head).ell(x, y, 5, 5.4, mooseC); M2(x, (s) => { b.as(PART.head).cap(x + s * 4, y, 1.6, x + s * 8, y - 1, 0.8, mooseC); palmate(b, x + s * 2, y - 4, s, 1); }); },
  extra: (b, _h, s) => b.ell(s[0] - 1, s[1] - 6, 6, 4.5, mooseC), // shoulder hump
  front: { w: 9.5, h: 10, y: 34, neckY: 27, headY: 20, legX: 5.5 }, hatY: -5,
};

// ---- Snow leopard --------------------------------------------------------------------------
const irC = ramp(0xc3c4c8), irU = ramp(0xf1efe9), SPOT = 0x3a3742;
const irves: Spec = {
  x: 33, len: 21, hipY: 43, shY: 43, hip: 6.8, belly: 5.8, chest: 6.8, legW: 2.7, thigh: 4.4, foot: 'paw', footW: 3.4,
  neck: [[3, -3, 5.4]], coat: irC, under: irU, legC: irC, footC: irU,
  tailFn(b, x, y, s) {
    // As long as the body, thick, ringed and dark-tipped.
    const pts: [number, number][] = [[x, y], [x - 6, y + 5 + s * 0.2], [x - 11, y + 4 + s * 0.6], [x - 13, y - 3 + s], [x - 11, y - 10 + s * 1.2]];
    for (let i = 0; i < 4; i++) b.cap(...pts[i], 2.7, ...pts[i + 1], 2.8, irC);
    for (let i = 0; i < 4; i++) for (const t of [0.35, 0.85]) {
      const cx = pts[i][0] + (pts[i + 1][0] - pts[i][0]) * t, cy = pts[i][1] + (pts[i + 1][1] - pts[i][1]) * t;
      const dx = pts[i + 1][1] - pts[i][1], dy = pts[i][0] - pts[i + 1][0], l = Math.hypot(dx, dy);
      for (let k = -2; k <= 2; k++) b.set(cx + (dx / l) * k, cy + (dy / l) * k, SPOT);
    }
    b.ell(pts[4][0], pts[4][1], 2.6, 2.4, ramp(0x4a4652));
  },
  headSide(b, T, p) {
    b.as(PART.head); b.ell(...T(-3, -5), 2, 2, irC); b.ell(...T(1, 0), 5.6, 5.2, irC);
    b.ell(...T(-1, -5), 2.2, 2, ramp(0x77747e)); b.set(...T(-1, -5), 0xd9b8b0);
    b.ell(...T(5, 2), 2.8, 2.3, irU); b.set(...T(7, 0.6), 0xb86a6a).set(...T(7, 1.2), 0x8f4a50);
    if (p.mouth) b.ell(...T(5.6, 4), 1.8, 1.2, ramp(0x8f2f3c)).set(...T(6.5, 3), 0xffffff);
    b.set(...T(0, -3), SPOT).set(...T(2, -4), SPOT).set(...T(-2, 0), SPOT).set(...T(-1, 2), SPOT).set(...T(-3, -2), SPOT).line(...T(2, 1), ...T(0, 3), SPOT);
    const e = T(3, -0.6); eyeSide(b, e, p); if (!p.blink && !p.eye) b.set(e[0], e[1], 0x8fc7b0);
  },
  headFront(b, x, y, p) {
    b.as(PART.head); M2(x, (s) => { b.ell(x + s * 5, y - 5, 2.3, 2.2, ramp(0x77747e)); b.set(x + s * 5, y - 5, 0xd9b8b0); });
    b.ell(x, y, 7, 6, irC); b.ell(x, y + 3, 4, 2.8, irU); b.ell(x, y + 5, 2.4, 1.6, irU);
    b.rect(Math.round(x) - 1, y + 1, 3, 2, 0xb86a6a); b.set(x, y + 3, 0x5a3038).set(x - 1, y + 4, 0x5a3038).set(x + 1, y + 4, 0x5a3038);
    for (const [dx, dy] of [[0, -5], [-2, -4], [2, -4], [0, -3], [-5, -1], [5, -1], [-6, 1], [6, 1], [-5, 3], [5, 3]]) b.set(x + dx, y + dy, SPOT);
    eyesFront(b, x, y, 3, p); if (!p.blink && !p.eye) M2(x, (s) => b.set(x + s * 4, y, 0x8fc7b0));
  },
  headBack(b, x, y) { b.as(PART.head).ell(x, y, 7, 6, irC); M2(x, (s) => b.ell(x + s * 5, y - 5, 2.3, 2.2, ramp(0x55525c))); for (const [dx, dy] of [[0, -3], [-3, -1], [3, -1], [0, 1], [-4, 2], [4, 2]]) b.set(x + dx, y + dy, SPOT); },
  front: { w: 7, h: 8, y: 45, neckY: 40, headY: 34, legX: 4.4 }, hatY: -5,
};
function rosettes(b: Px, seed = 0) {
  const ring = [[0, -1], [1, -1], [2, 0], [2, 1], [0, 2], [-1, 1], [-1, 0]];
  for (let gy = 0; gy < 14; gy++) for (let gx = 0; gx < 14; gx++) {
    const cx = gx * 5 + ((gy % 2) * 5) / 2 + seed, cy = 34 + gy * 4 - 8;
    const part = b.part[Math.round(cy) * b.w + Math.round(cx)];
    if (part !== PART.body && part !== PART.neck) continue;
    for (let k = 0; k < ring.length; k++) if ((k + gx + gy) % 4) {
      const X = Math.round(cx + ring[k][0]), Y = Math.round(cy + ring[k][1]), i = Y * b.w + X;
      if (b.part[i] === PART.body || b.part[i] === PART.neck) b.col[i] = SPOT;
    }
  }
  b.over((x, y, part, _s, c) => (part === PART.leg && (x * 3 + y * 5) % 13 === 0 && y < 56 ? SPOT : c));
}

// ---- Gobi bear -----------------------------------------------------------------------------
const beC = ramp(0x9b7348), beD = ramp(0x6e4c30), beM = ramp(0xcfae7e);
const mazaalai: Spec = {
  x: 26, len: 18, hipY: 42, shY: 41, hip: 9.4, belly: 9.2, chest: 9.2, legW: 3.7, thigh: 5, foot: 'paw', footW: 4.2,
  neck: [[5, -3, 7]], coat: beC, under: beD, legC: beD, footC: beD,
  tailFn: (b, x, y) => b.ell(x - 3, y - 1, 2, 2, beC),
  headSide(b, T, p) {
    b.as(PART.head); b.ell(...T(-3, -6), 2.3, 2.3, beD); b.ell(...T(1, 0), 6.4, 6, beC); b.ell(...T(0, -6), 2.5, 2.4, beC); b.set(...T(0, -6), beD[1]);
    b.cap(...T(5, 2), 3, ...T(9, 3), 2.2, beM); b.ell(...T(11, 2), 1.3, 1.2, ramp(0x2a1c1c));
    if (p.mouth) { b.ell(...T(8, 5), 2.4, 1.5, ramp(0x8f2f3c)); b.set(...T(9, 4), 0xffffff).set(...T(7, 4), 0xffffff); } else b.line(...T(7, 5), ...T(10, 5), beD[0]);
    eyeSide(b, T(4, -1), p);
  },
  headFront(b, x, y, p) {
    b.as(PART.head); M2(x, (s) => { b.ell(x + s * 6, y - 5, 2.7, 2.7, beC); b.ell(x + s * 6, y - 5, 1.3, 1.3, beD); });
    b.ell(x, y, 8, 7, beC); b.ell(x, y + 4, 4, 3.4, beM); b.ell(x, y + 2.4, 1.9, 1.2, ramp(0x2a1c1c)); b.set(x, y + 5, beD[0]).set(x - 1, y + 6, beD[0]).set(x + 1, y + 6, beD[0]);
    if (p.mouth) b.ell(x, y + 6, 2, 1.4, ramp(0x8f2f3c)); eyesFront(b, x, y, 3, p);
  },
  headBack(b, x, y) { b.as(PART.head); M2(x, (s) => b.ell(x + s * 6, y - 5, 2.7, 2.7, beC)); b.ell(x, y, 8, 7, beC); },
  extra: (b, _h, s) => { b.ell(s[0] - 2, s[1] - 6, 6, 4.5, beC); b.cap(s[0] + 4, s[1] - 5, 1.6, s[0] + 5, s[1] + 5, 1.6, ramp(0xd9bd8f)); },
  front: { w: 11, h: 10, y: 42, neckY: 36, headY: 31, legX: 6.2 }, hatY: -6,
};

// ---- Reindeer ------------------------------------------------------------------------------
const rdC = ramp(0x7d5f48), rdL = ramp(0xe3d6bd), rdA = ramp(0xb08a5e);
function branched(b: Px, x: number, y: number, s: number) {
  const k = 1, back = 0;
  b.as(PART.horn);
  const c = (a: number[], d: number[], w = 0.95) => b.cap(x + s * a[0] * k - back * a[2], y + a[1], w, x + s * d[0] * k - back * d[2], y + d[1], w * 0.8, rdA);
  c([0, 0, 0], [3, -6, 4]); c([3, -6, 4], [7, -11, 4]); c([7, -11, 4], [6, -17, 0]); // main beam: back, out, up
  c([6, -17, 0], [3, -19, -2], 0.6); c([7, -13, 3], [10, -16, 5], 0.6); c([6.6, -15, 1], [9, -20, 2], 0.6);
  c([4, -8, 4], [7, -7, 8], 0.6); c([1, -2, 1], [1, -6, -5], 0.7); c([1, -5, -4], [3, -6, -7], 0.6); // brow tine
}
function branchedSide(b: Px, x: number, y: number, r: Ramp) {
  // Profile: the beam sweeps back over the neck, then curls up and forward; palmed brow tine in front.
  b.as(PART.horn);
  const pts: [number, number, number][] = [[0, 0, 1.2], [-5, -4, 1.1], [-8, -9, 1], [-7, -14, 0.9], [-2, -18, 0.7]];
  for (let i = 0; i < 4; i++) b.cap(x + pts[i][0], y + pts[i][1], pts[i][2], x + pts[i + 1][0], y + pts[i + 1][1], pts[i + 1][2], r);
  b.cap(x - 8, y - 9, 0.8, x - 12, y - 12, 0.5, r).cap(x - 7, y - 14, 0.8, x - 9, y - 18, 0.5, r).cap(x - 5, y - 16, 0.7, x - 4, y - 20, 0.4, r);
  b.cap(x - 1, y - 1, 0.9, x + 3, y - 6, 0.8, r).cap(x + 3, y - 6, 0.8, x + 7, y - 7, 0.5, r).cap(x + 3, y - 6, 0.7, x + 4, y - 9, 0.4, r);
}
const tsaabuga: Spec = {
  x: 25, len: 18, hipY: 38, shY: 38, hip: 6.4, belly: 6.4, chest: 7.2, legW: 1.6, thigh: 3.8, foot: 'split', footW: 2.3,
  neck: [[3, -3, 5.6], [8, -8, 4.2]], coat: rdC, under: rdL, legC: ramp(0x5e4636), footC: ramp(0x2a2226),
  tailFn: (b, x, y) => b.cap(x - 1, y - 2, 1.5, x - 3, y + 2, 1.3, rdL),
  headSide(b, T, p) {
    const o = T(0, -3); branchedSide(b, o[0] + 2, o[1] - 1, darker(rdA, 0.35));
    b.as(PART.head); b.cap(...T(0, 0), 3.5, ...T(7, 4), 2.3, rdC); b.ell(...T(8, 4.5), 2, 1.9, rdL); b.set(...T(10, 4), 0x3a2a2a);
    b.cap(...T(-2, -2), 1.3, ...T(-6, -3), 0.6, rdC); eyeSide(b, T(2, -0.6), p);
    branchedSide(b, ...T(0, -3), rdA);
  },
  headFront(b, x, y, p) {
    M2(x, (s) => branched(b, x + s * 2, y - 3, s));
    b.as(PART.head); M2(x, (s) => b.cap(x + s * 3, y - 1, 1.3, x + s * 7, y, 0.7, rdC));
    b.ell(x, y, 4, 4.2, rdC); b.cap(x, y + 3, 3, x, y + 7, 2.5, rdC); b.ell(x, y + 8, 2.4, 1.8, rdL); b.rect(Math.round(x) - 1, y + 7, 3, 1, 0x3a2a2a); eyesFront(b, x, y + 1, 3, p);
  },
  headBack(b, x, y) { b.as(PART.head); M2(x, (s) => b.cap(x + s * 3, y, 1.3, x + s * 7, y, 0.7, rdC)); b.ell(x, y, 4.4, 4.6, rdC); M2(x, (s) => branched(b, x + s * 2, y - 3, s)); },
  front: { w: 7.4, h: 8, y: 40, neckY: 33, headY: 26, legX: 4.2 }, hatY: -4,
};

// ---- Wild Bactrian camel ---------------------------------------------------------------------
const cmC = ramp(0xc49a63), cmD = ramp(0x936a40);
const temee: Spec = {
  x: 22, len: 19, hipY: 38, shY: 38, hip: 7, belly: 7.2, chest: 7.6, legW: 1.9, thigh: 4.2, foot: 'pad', footW: 3.4,
  neck: [[5, 3, 5], [12, 3, 4], [16, -5, 3.2], [17, -11, 2.9]], coat: cmC, under: ramp(0xb0854f), legC: cmC, footC: cmD,
  tailFn: (b, x, y, s) => { b.cap(x - 1, y - 2, 1.2, x - 3, y + 6 + s * 0.3, 0.8, cmC); b.ell(x - 3, y + 8, 1.4, 1.8, cmD); },
  headSide(b, T, p) {
    b.as(PART.head); b.ell(...T(-3, -4), 1.4, 1.3, cmD); b.ell(...T(0, 0), 3.8, 3.4, cmC); b.cap(...T(2, 1), 2.8, ...T(8, 3), 2.3, cmC); b.ell(...T(9, 3.6), 2, 2, ramp(0xd9b684));
    b.set(...T(10, 2), EYE); b.line(...T(8, 5), ...T(10, 5), cmD[0]); b.ell(...T(-2, -2), 2, 1.8, cmD); eyeSide(b, T(2, -0.8), p);
  },
  headFront(b, x, y, p) {
    b.as(PART.head); M2(x, (s) => b.ell(x + s * 4.4, y - 3, 1.4, 1.6, cmD)); b.ell(x, y, 4.4, 4, cmC); b.ell(x, y - 3, 3, 1.6, cmD); b.cap(x, y + 3, 3.1, x, y + 7, 3, cmC); b.ell(x, y + 8, 3, 2, ramp(0xd9b684));
    b.set(x - 1, y + 7, EYE).set(x + 1, y + 7, EYE).set(x, y + 8, cmD[0]).set(x, y + 9, cmD[0]); eyesFront(b, x, y + 1, 3, p);
  },
  headBack(b, x, y) { b.as(PART.head); M2(x, (s) => b.ell(x + s * 4.4, y - 2, 1.4, 1.6, cmD)); b.ell(x, y, 4.6, 4.6, cmC); b.ell(x, y - 3, 3, 1.8, cmD); },
  extra(b, h, s) {
    for (const x of [h[0] + 2, s[0] - 2]) { const y = h[1] - 5; b.cap(x, y, 5, x, y - 8, 2.6, cmC); b.cap(x, y - 8, 2.5, x + 1, y - 11, 1.4, cmD); }
  },
  front: { w: 8, h: 8.5, y: 40, neckY: 33, headY: 22, legX: 4.6 }, hatY: -4,
};

// ---- Saiga ---------------------------------------------------------------------------------
const sgC = ramp(0xcfa468), sgU = ramp(0xf0e4cc), amber = ramp(0xe2a23c);
function lyre(b: Px, x: number, y: number, s: number) {
  b.as(PART.horn); b.cap(x, y, 1.2, x + s * 1.8, y - 5, 1.1, amber); b.cap(x + s * 1.8, y - 5, 1.1, x + s * 1.2, y - 10, 0.9, amber); b.cap(x + s * 1.2, y - 10, 0.8, x + s * 2, y - 13, 0.4, ramp(0x5a3a24));
  for (const d of [2, 4, 6, 8]) b.set(x + s * 1.4, y - d, amber[1]);
}
const bukhun: Spec = {
  x: 25, len: 18, hipY: 42, shY: 42, hip: 5.6, belly: 5.4, chest: 6, legW: 1.25, thigh: 3.3, foot: 'split', footW: 1.6,
  neck: [[3, -3, 4.4], [7, -8, 3.4]], coat: sgC, under: sgU, legC: ramp(0xdcbd8a), footC: ramp(0x33272a),
  tailFn: (b, x, y) => b.cap(x - 1, y - 2, 1.1, x - 3, y + 2, 0.8, sgU),
  headSide(b, T, p) {
    const h = T(0, -3); lyre(b, h[0] - 1.5, h[1], 0.6);
    b.as(PART.head); b.ell(...T(0, 0), 4, 3.8, sgC);
    // The proboscis: swollen bridge, drooping past the mouth, with open nostrils.
    b.cap(...T(3, -0.5), 3.4, ...T(7, 1.5), 3.4, sgC); b.cap(...T(7, 1.5), 3.3, ...T(9, 6), 2.6, ramp(0xd9b27c)); b.ell(...T(9.4, 7.6), 1.5, 1, ramp(0x4a3030));
    b.cap(...T(3, 5), 1.5, ...T(5.5, 5.6), 1.1, sgU); b.line(...T(5, 1), ...T(6, 4), sgC[1]);
    b.cap(...T(-2, -2), 1.5, ...T(-5, -3), 0.8, sgC); eyeSide(b, T(1, -1), p);
    lyre(b, ...T(1, -3), 0.8); void p;
  },
  headFront(b, x, y, p) {
    M2(x, (s) => lyre(b, x + s * 2, y - 3, s)); b.as(PART.head); M2(x, (s) => b.cap(x + s * 3.5, y - 1, 1.5, x + s * 7, y - 2, 0.8, sgC));
    b.ell(x, y, 4.4, 4.2, sgC); b.cap(x, y + 2, 3.5, x, y + 7, 4.2, ramp(0xd9b27c)); M2(x, (s) => b.ell(x + s * 1.9, y + 9, 1.3, 1.5, ramp(0x4a3030))); b.line(x, y + 3, x, y + 9, sgC[1]); eyesFront(b, x, y, 3, p);
  },
  headBack(b, x, y) { b.as(PART.head); M2(x, (s) => b.cap(x + s * 3.5, y, 1.5, x + s * 7, y - 1, 0.8, sgC)); b.ell(x, y, 4.6, 4.6, sgC); M2(x, (s) => lyre(b, x + s * 2, y - 3, s)); },
  front: { w: 6.2, h: 7, y: 43, neckY: 36, headY: 29, legX: 3.5 }, hatY: -4,
};

// ---- Siberian ibex (yangir) ------------------------------------------------------------------
const ibC = ramp(0x97795a), ibU = ramp(0xe0d2b4), ibH = ramp(0x6b5a50), ibD = ramp(0x54402f);
const yangir: Spec = {
  x: 25, len: 17, hipY: 42, shY: 41, hip: 7, belly: 7, chest: 7.4, legW: 2.2, thigh: 4.4, foot: 'split', footW: 2.3,
  neck: [[4, -4, 5.4], [7, -8, 4.2]], coat: ibC, under: ibU, legC: ibD, footC: ramp(0x2a2226),
  tailFn: (b, x, y) => b.cap(x - 1, y - 3, 1.2, x - 3, y - 5, 0.9, ibD),
  headSide(b, T, p) {
    const horn = (o: [number, number], r: Ramp) => {
      // One long scimitar sweeping up and back over the shoulders, knobbed along the front.
      b.as(PART.horn); let q = o, w = 2;
      const pts: [number, number][] = [[2, -7], [-1, -13], [-7, -16], [-13, -14], [-16, -9]];
      for (const [dx, dy] of pts) { const n: [number, number] = [o[0] + dx, o[1] + dy]; b.cap(...q, w, ...n, w - 0.32, r); b.set(n[0] + (dy < -13 ? 0 : 2), n[1] - (dy < -13 ? 2 : 0), r[3]); q = n; w -= 0.32; }
    };
    const o = T(0, -3); horn([o[0] - 2, o[1]], darker(ibH, 0.25));
    b.as(PART.head); b.cap(...T(0, 0), 3.7, ...T(6, 3.4), 2.4, ibC); b.ell(...T(7, 4), 1.9, 1.7, ibU); b.set(...T(8.6, 3.4), EYE);
    b.cap(...T(3, 5), 1.3, ...T(2, 10), 0.6, ibD); b.cap(...T(-2, -1), 1.3, ...T(-6, 0), 0.7, ibC); eyeSide(b, T(2, -0.6), p);
    horn([o[0] + 1, o[1]], ibH);
  },
  headFront(b, x, y, p) {
    M2(x, (s) => { b.as(PART.horn); b.cap(x + s * 2, y - 3, 2, x + s * 4, y - 10, 1.7, ibH); b.cap(x + s * 4, y - 10, 1.7, x + s * 8, y - 15, 1.3, ibH); b.cap(x + s * 8, y - 15, 1.3, x + s * 12, y - 14, 0.7, ibH); for (const d of [5, 8, 11]) b.set(x + s * (1 + d * 0.3), y - d, ibH[3]); });
    b.as(PART.head); M2(x, (s) => b.cap(x + s * 3, y, 1.3, x + s * 7, y + 1, 0.7, ibC)); b.ell(x, y, 4.2, 4.2, ibC); b.cap(x, y + 3, 3, x, y + 7, 2.4, ibC); b.ell(x, y + 7.6, 2.2, 1.5, ibU); b.set(x - 1, y + 7, EYE).set(x + 1, y + 7, EYE); b.cap(x, y + 10, 1.5, x, y + 14, 0.5, ibD); eyesFront(b, x, y + 1, 3, p);
  },
  headBack(b, x, y) { b.as(PART.head); M2(x, (s) => b.cap(x + s * 3, y, 1.3, x + s * 7, y + 1, 0.7, ibC)); b.ell(x, y, 4.6, 4.6, ibC); M2(x, (s) => { b.as(PART.horn); b.cap(x + s * 2, y - 3, 2, x + s * 5, y - 9, 1.8, ibH); b.cap(x + s * 5, y - 9, 1.8, x + s * 9, y - 8, 1.2, ibH); b.cap(x + s * 9, y - 8, 1.2, x + s * 10, y - 2, 0.6, ibH); }); },
  front: { w: 7.6, h: 8, y: 43, neckY: 36, headY: 29, legX: 4.4 }, hatY: -4,
};

const SPECS: Partial<Record<AnimalId, Spec>> = { moose, irves, mazaalai, tsaabuga, temee, bukhun, yangir };

// ---- Quadruped rig ---------------------------------------------------------------------------
function leg(b: Px, s: Spec, x: number, y: number, i: number, p: Pose, gy: number, c: Ramp, thighC: Ramp) {
  const front = i >= 2, ph = p.legs[i];
  let fx = x + Math.sin(ph) * p.stride, fy = gy - Math.max(0, Math.cos(ph)) * (p.stride ? p.lift : 0);
  if (front && p.rear) { fy -= p.rear * 1.1; fx += p.rear * 0.45; }
  const near = i % 2 === 1;
  if (front && near && p.paw) { fx += 9 * p.paw; fy -= 10 * Math.abs(p.paw) + (p.paw < 0 ? 6 : 0); }
  if (front && near && p.kick) { fx += 13 * p.kick; fy -= 11 * p.kick; }
  const mx = (x + fx) / 2 + (front ? 0.8 : -1.8) + (p.stride ? (front ? 1 : -0.6) : 0), my = y + (fy - y) * 0.55;
  b.as(near ? PART.leg : PART.far);
  b.cap(x, y, s.thigh, mx, my, s.legW * 1.15, thighC).cap(mx, my, s.legW * 1.1, fx, fy - 1, s.legW, c);
  b.as(PART.foot);
  if (s.foot === 'paw') { b.ell(fx + 1, fy - 0.8, s.footW, 1.9, near ? s.footC : darker(s.footC)); if (near) b.set(fx + s.footW, fy, 0xf2ead8).set(fx + s.footW - 2, fy + 0.6, 0xf2ead8); }
  else if (s.foot === 'pad') b.ell(fx + 0.6, fy - 0.4, s.footW, 1.5, s.footC);
  else { b.rect(Math.round(fx - s.footW / 2), Math.round(fy - 2), Math.ceil(s.footW) + 1, 3, s.footC[1]); b.set(fx + s.footW / 2 + 1, fy, s.footC[1]).set(fx, fy, s.footC[3]); }
}

function drawSide(b: Px, s: Spec, p: Pose, A: Anchors) {
  const gy = G - p.air, down = p.crouch + p.bob - p.air;
  const hip: [number, number] = [s.x - s.len / 2 + p.lean - p.stretch, s.hipY + down];
  const sh: [number, number] = [s.x + s.len / 2 + p.lean + p.stretch, s.shY + down - p.rear];
  b.as(PART.tail); s.tailFn(b, hip[0] - s.hip + 2, hip[1] - 1, p.tail);
  const far = darker(s.legC, 0.42), farT = darker(s.coat, 0.4);
  leg(b, s, hip[0] + s.thigh + 1.5, hip[1] + 3, 0, p, gy - 1, far, farT);
  leg(b, s, sh[0] + 2.5, sh[1] + 3, 2, p, gy - 1, far, farT);
  b.as(PART.body);
  if (s === temee) s.extra!(b, hip, sh);
  b.cap(hip[0], hip[1], s.hip, sh[0], sh[1], s.chest, s.coat);
  b.cap(hip[0] + 2, hip[1] + s.hip * 0.35, s.belly * 0.75, sh[0] - 2, sh[1] + s.chest * 0.35, s.belly * 0.75, s.coat);
  for (let y = 0; y < b.h; y++) for (let x = 0; x < b.w; x++) { // pale or dark underside
    const i = y * b.w + x; if (b.part[i] !== PART.body) continue;
    const k = (x - hip[0]) / (sh[0] - hip[0] || 1), cy = hip[1] + (sh[1] - hip[1]) * k;
    if (y > cy + s.belly * 0.62) b.col[i] = s.under[Math.max(1, b.shade[i])];
  }
  if (s.extra && s !== temee) s.extra(b, hip, sh);
  leg(b, s, hip[0] - 2, hip[1] + 2, 1, p, gy, s.legC, s.coat);
  leg(b, s, sh[0] - 2.5, sh[1] + 3, 3, p, gy, s.legC, s.coat);
  b.as(PART.neck);
  let q: [number, number] = [sh[0], sh[1] - 1], r0 = s.chest * 0.8;
  for (const [i, n] of s.neck.entries()) {
    const k = (i + 1) / s.neck.length, e: [number, number] = [sh[0] + n[0] + p.hx * k, sh[1] + n[1] + (p.hy + p.head * 5) * k];
    b.cap(...q, r0, ...e, n[2], s === tsaabuga ? rdL : s.coat);
    if (s === temee) b.cap(q[0], q[1] + r0 * 0.6, 1.4, e[0] + 0.5, e[1] + n[2] * 0.7, 1.2, cmD); // shaggy throat
    q = e; r0 = n[2];
  }
  const hb: [number, number] = [q[0] + 3, q[1] - 3], a = p.head, ca = Math.cos(a), sa = Math.sin(a);
  const T = (dx: number, dy: number): [number, number] => [hb[0] + dx * ca - dy * sa, hb[1] + dx * sa + dy * ca];
  s.headSide(b, T, p);
  A.hat = T(0, s.hatY); A.hip = hip; A.sh = sh; A.ground = gy; A.dir = 'side'; A.neck = [(sh[0] + q[0]) / 2 + 2, (sh[1] + q[1]) / 2];
}

function drawFrontBack(b: Px, s: Spec, p: Pose, back: boolean, A: Anchors) {
  const f = s.front, x = 32, gy = G - p.air, dy = p.crouch + p.bob - p.air - p.rear * (back ? 0.2 : 0.5);
  const cy = f.y + dy, w = p.legs;
  const legAt = (lx: number, i: number, far: boolean) => {
    const ph = w[i], fy = gy - (far ? 3 : 0) - Math.max(0, Math.cos(ph)) * (p.stride ? Math.max(3, p.lift) : 0) - (!far && p.rear ? p.rear * 0.7 : 0) - (!far && i === 3 ? Math.max(p.paw, p.kick, 0) * 9 : 0);
    b.as(far ? PART.far : PART.leg);
    const c = far ? darker(s.legC, 0.4) : s.legC;
    b.cap(lx, cy + f.h * 0.4, s.thigh * 0.8, lx, (cy + fy) / 2 + 3, s.legW * 1.2, far ? darker(s.coat, 0.35) : s.coat).cap(lx, (cy + fy) / 2 + 3, s.legW * 1.15, lx, fy - 1, s.legW, c);
    b.as(PART.foot);
    if (s.foot === 'paw' || s.foot === 'pad') b.ell(lx, fy - 0.6, s.footW * 0.95, 2, far ? darker(s.footC) : s.footC);
    else { b.rect(Math.round(lx - s.footW / 2 - 0.5), Math.round(fy - 2), Math.ceil(s.footW) + 2, 3, s.footC[1]); b.set(lx, fy, s.footC[0]); }
  };
  legAt(x - f.legX * 0.75, 0, true); legAt(x + f.legX * 0.75, 1, true);
  b.as(PART.body);
  const humps = () => { if (s === temee) { b.cap(x, cy - 5, 5, x, cy - 12, 2.8, cmC); b.cap(x, cy - 12, 2.4, x, cy - 15, 1.3, cmD); } };
  const tail = () => { b.as(PART.tail); if (s === irves) { const t = p.tail; const q: [number, number][] = [[x, cy], [x + 7, cy + 7], [x + 13, cy + 4 + t], [x + 14, cy - 5 + t]]; for (let i = 0; i < 3; i++) b.cap(...q[i], 2.6, ...q[i + 1], 2.7, irC); for (let i = 0; i < 3; i++) for (const k of [0.3, 0.8]) b.ell(q[i][0] + (q[i + 1][0] - q[i][0]) * k, q[i][1] + (q[i + 1][1] - q[i][1]) * k, 2.4, 0.8, ramp(SPOT), i === 1 ? 1.2 : 0.2); b.ell(...q[3], 2.6, 2.4, ramp(0x4a4652)); } else { b.cap(x, cy - 3, 1.5, x + p.tail * 0.3, cy + (s === temee ? 6 : 2), 1.1, s === tsaabuga || s === bukhun ? s.under : s.coat); } };
  const head = () => {
    b.as(PART.neck);
    const hy = f.headY + dy + p.hy + p.head * 7 - (back ? 1 : 0);
    if (!back || s === temee) b.cap(x, cy - 2, f.w * 0.72, x, hy + 4, s.neck[s.neck.length - 1][2] + 0.6, s === tsaabuga ? rdL : s.coat); else b.cap(x, cy - 5, f.w * 0.7, x, hy + 3, s.neck[s.neck.length - 1][2] + 0.6, s === tsaabuga ? rdL : s.coat);
    if (back) s.headBack(b, x, hy); else s.headFront(b, x, hy, p);
    A.hat = [x, hy + s.hatY]; A.neck = [x, (cy - 3 + hy + 6) / 2];
  };
  if (back) {
    head(); b.as(PART.body); b.ell(x, cy - 2, f.w, f.h * 0.95, s.coat); legAt(x - f.legX, 2, false); legAt(x + f.legX, 3, false); b.as(PART.body).ell(x, cy + 1, f.w, f.h * 0.8, s.coat); humps(); b.as(PART.body);
    if (s === tsaabuga || s === bukhun) b.ell(x, cy + 3, f.w * 0.55, 4, s.under); tail();
  } else {
    if (s === irves) { const t = p.tail; b.as(PART.tail).cap(x + 5, cy, 2.4, x + 13, cy - 3 + t, 2.5, irC).cap(x + 13, cy - 3 + t, 2.5, x + 14, cy - 11 + t, 2.4, irC); for (const k of [0, 3, 6]) b.line(x + 11, cy - 4 - k + t, x + 16, cy - 4 - k + t, SPOT); b.as(PART.body); }
    b.ell(x, cy - 3, f.w, f.h, darker(s.coat, 0.14)); humps(); b.as(PART.body).ell(x, cy, f.w * 0.94, f.h * 0.92, s.coat); b.ell(x, cy + f.h * 0.45, f.w * 0.5, f.h * 0.42, s.under); if (s === mazaalai) b.cap(x - 7, cy - 4, 1.4, x + 7, cy - 4, 1.4, ramp(0xd9bd8f));
    legAt(x - f.legX, 2, false); legAt(x + f.legX, 3, false); head();
  }
  A.hip = [x - f.w, cy]; A.sh = [x + f.w, cy]; A.ground = gy; A.dir = back ? 'up' : 'down';
}

// ---- White-naped crane (Grus vipio) ----------------------------------------------------------
const crG = ramp(0x8d97a6), crD = ramp(0x59606f), crW = ramp(0xf4f3ee), crR = 0xd5342c, crL = ramp(0x4a3f48), crB = ramp(0xb7a778);
function craneWing(b: Px, x: number, y: number, s: number, k: number) {
  // Spread wing: pale coverts, dark primaries fanned like fingers.
  b.as(PART.prop); const up = 10 * k;
  for (let i = 5; i >= 0; i--) { const a = -0.35 - i * 0.24 * k, L = 19 - i * 1.1; b.cap(x + s * 5, y - up * 0.5, 1.6, x + s * (Math.cos(a) * L), y + Math.sin(a) * L - up * 0.25, 1.1, i < 4 ? crD : crG); }
  b.cap(x, y, 3.6, x + s * 10, y - up * 0.8, 2.4, crG); b.cap(x, y + 1, 2, x + s * 8, y - up * 0.5 + 2, 1.8, ramp(0xc9ced6));
}
function drawCrane(b: Px, p: Pose, dir: 'side' | 'down' | 'up', A: Anchors) {
  const gy = G - p.air, dy = p.crouch * 1.2 + p.bob - p.air, X = dir === 'side' ? 26 + p.lean : 32, by = 36 + dy;
  const legs = (xs: number[]) => xs.forEach((lx, j) => {
    const ph = p.legs[j], fx = lx + (dir === 'side' ? Math.sin(ph) * p.stride * 1.2 : 0), fy = gy - Math.max(0, Math.cos(ph)) * (p.stride ? p.lift + 2 : 0);
    const top = by + 4, kx = (lx + fx) / 2 - (dir === 'side' ? 2 : 0), ky = top + (fy - top) * 0.48, c = j === 0 && dir === 'side' ? darker(crL) : crL;
    b.as(PART.leg).cap(lx, top, 2, lx, top + 3, 1.2, crG).cap(lx, top + 2, 0.9, kx, ky, 1, c).cap(kx, ky, 0.9, fx, fy, 0.7, c);
    b.as(PART.foot); if (dir === 'side') b.line(fx - 2, fy, fx + 4, fy, c[1]); else { b.line(fx, fy - 1, fx - 2, fy + 0.6, c[1]); b.line(fx, fy - 1, fx + 2, fy + 0.6, c[1]); b.set(fx, fy + 1, c[1]); }
  });
  const spin = p.roll && dir === 'side' ? p.roll : 0; void spin;
  if (dir === 'side') {
    legs([X - 2, X + 2]);
    if (p.wing > 0.2) craneWing(b, X + 3, by - 2, 1, p.wing * 0.8);
    b.as(PART.tail).cap(X - 8, by + 1, 4, X - 15, by + 6, 2, crD); for (const o of [0, 2, 4]) b.line(X - 10 - o, by + 2, X - 14 - o * 0.6, by + 10 - o, crD[o === 2 ? 2 : 1]);
    b.as(PART.body).ell(X, by, 11, 6.4, crG, 0.14); b.ell(X - 3, by + 0.5, 8, 4.4, ramp(0xaab2be), 0.2); for (const o of [0, 3, 6]) b.line(X - 8 + o, by + 3, X - 3 + o, by + 3.6, crD[2]);
    const hx = X + 15 + p.hx, hy = 11 + dy * 0.9 + p.hy + p.head * 12, n0: [number, number] = [X + 9, by - 3], n1: [number, number] = [X + 13, by - 12 + (hy - 11) * 0.4], n2: [number, number] = [hx - 2, hy + 4];
    b.as(PART.neck); b.cap(...n0, 3.6, ...n1, 1.9, crG).cap(...n1, 1.9, ...n2, 1.6, crW);
    // white nape runs down the back of the neck, dark grey up the front
    for (let t = 0; t <= 1; t += 0.04) { const u = t < 0.5 ? [n0[0] + (n1[0] - n0[0]) * t * 2, n0[1] + (n1[1] - n0[1]) * t * 2, 3.2 - 2.6 * t] : [n1[0] + (n2[0] - n1[0]) * (t - 0.5) * 2, n1[1] + (n2[1] - n1[1]) * (t - 0.5) * 2, 1.6]; b.set(u[0] - u[2] + 0.4, u[1], crW[2]).set(u[0] - u[2] + 1.4, u[1], crW[3]); if (t < 0.72) b.set(u[0] + u[2] - 0.2, u[1], crD[2]); }
    b.as(PART.head); const a = p.head, T = (x: number, y: number): [number, number] => [hx + x * Math.cos(a) - y * Math.sin(a), hy + x * Math.sin(a) + y * Math.cos(a)];
    b.cap(...T(3, 0.6), 1.3, ...T(13, 2), 0.5, crB); if (p.mouth) b.line(...T(4, 3), ...T(12, 4.6), crB[1]);
    b.ell(...T(0, 0), 3.4, 3, crW); b.ell(...T(1.6, 0.3), 2.2, 1.9, ramp(0x2a2630)); b.ell(...T(1.6, 0.2), 1.6, 1.3, [crR, crR, crR, 0xf0574a]); eyeSide(b, T(1, 0), p); if (!p.blink) b.set(...T(1, 0), 0xf2a83a).set(...T(2, 0), EYE);
    if (p.wing > 0.2) craneWing(b, X - 1, by - 3, -1, p.wing);
    A.hat = T(-1, -3); A.hip = [X - 11, by]; A.sh = [X + 8, by]; A.neck = n1;
  } else {
    const back = dir === 'up'; legs([X - 3, X + 3]);
    if (p.wing > 0.2) { craneWing(b, X - 5, by - 2, -1, p.wing); craneWing(b, X + 5, by - 2, 1, p.wing); }
    const hy = 12 + dy * 0.9 + p.hy + p.head * 8;
    const neck = () => { b.as(PART.neck).cap(X, by - 5, 3.4, X, by - 13, 1.9, back ? crW : crG).cap(X, by - 13, 1.9, X, hy + 3, 1.6, crW); if (!back) b.line(X, by - 4, X, hy + 9, crD[2]).line(X + 1, by - 4, X + 1, hy + 10, crD[1]); };
    const head = () => { b.as(PART.head).ell(X, hy, 3.4, 3.2, crW); if (!back) { M2(X, (s) => b.ell(X + s * 2.2, hy + 0.4, 1.5, 1.7, [crR, crR, crR, 0xf0574a])); M2(X, (s) => b.set(X + s * 4, hy + 1, 0x2a2630)); b.cap(X, hy + 1.6, 1.1, X, hy + 8, 0.5, crB); M2(X, (s) => b.set(X + s * 2, hy, p.blink ? crR : EYE)); } };
    if (back) { neck(); head(); }
    b.as(PART.body).ell(X, by, 7.6, 7.4, crG); M2(X, (s) => b.ell(X + s * 5, by + 1, 3, 6, ramp(0xaab2be))); b.ell(X, by + 4, 4.5, 3.2, back ? crD : ramp(0x757e8d));
    if (back) b.as(PART.tail).cap(X, by + 5, 3.4, X, by + 10, 2, crD);
    if (!back) { neck(); head(); }
    A.hat = [X, hy - 3]; A.hip = [X - 8, by]; A.sh = [X + 8, by]; A.neck = [X, by - 12];
  }
  A.ground = gy; A.dir = dir;
}

// ---- Clothing that follows the anatomy ---------------------------------------------------------
interface Anchors { hat: [number, number]; neck: [number, number]; hip: [number, number]; sh: [number, number]; ground: number; dir: 'side' | 'down' | 'up' }
function dress(b: Px, look: Look, A: Anchors) {
  const o = look.outfit ? OUTFITS[look.outfit] : undefined;
  if (o) {
    const ra = ramp(o.a), rb = ramp(o.b), [x0, x1] = A.dir === 'side' ? [A.hip[0] - 1, A.sh[0] + 2] : [-99, 99];
    b.over((x, y, part, s) => {
      if (part !== PART.body || x < x0 || x > x1) return -1;
      const u = x - Math.round(x0), v = y - Math.round((A.hip[1] + A.sh[1]) / 2), edge = A.dir === 'side' && (u < 2 || x > x1 - 2);
      const alt = edge || (o.pat === 'stripe' && (A.dir === 'side' ? v === 0 || v === 1 : Math.abs(x - 32) < 2)) || (o.pat === 'sash' && (A.dir === 'side' ? Math.abs(u - (x1 - x0) / 2) < 2 : v > 1 && v < 5)) || (o.pat === 'check' && (u % 5 === 0 || (v + 20) % 5 === 0)) || (o.pat === 'trim' && A.dir !== 'side' && Math.abs(x - 32) < 1);
      return (alt ? rb : ra)[s];
    });
  }
  const sh = look.shoes ? SHOES[look.shoes] : undefined;
  if (sh) {
    const r = ramp(sh.c);
    // Boots hug whatever foot is there: paw, pad, split hoof or a crane's slim toes.
    b.over((_x, y, part, s) => (part === PART.foot ? (y >= A.ground - 1 ? sh.sole : r[s]) : (part === PART.leg) && y > A.ground - 6 ? r[s] : -1));
  }
  if (look.scarf) {
    const r = ramp(SCARVES[look.scarf].c), ny = A.neck[1], nx = A.neck[0];
    b.over((x, y, part, s) => (part === PART.neck && (A.dir === 'side' ? Math.abs((y - ny) - (nx - x) * 0.5) < 2.2 : Math.abs(y - ny) < 2) ? r[s] : -1));
    b.as(PART.prop).cap(nx - (A.dir === 'side' ? 1 : -2), ny + 2, 1.4, nx - (A.dir === 'side' ? 3 : -3), ny + 7, 1.1, r);
  }
  const h = look.hat ? HATS[look.hat] : undefined;
  if (h) {
    const [x, y] = A.hat, r = ramp(h.c), a = ramp(h.b); b.as(PART.prop);
    if (look.hat === 'cap') { b.ell(x, y, 4, 2.6, r); b.cap(x + (A.dir === 'side' ? 2 : -2), y + 1.4, 0.9, x + (A.dir === 'side' ? 6 : 2), y + 1.6, 0.7, r); b.set(x, y - 2.5, h.b); }
    else if (look.hat === 'beanie') { b.ell(x, y - 0.5, 4, 3, r); b.cap(x - 3.4, y + 1.4, 1, x + 3.4, y + 1.4, 1, a); b.ell(x, y - 4, 1.4, 1.4, a); }
    else if (look.hat === 'toortsog') { b.cap(x - 3.6, y + 1, 1.3, x + 3.6, y + 1, 1.3, ramp(0x2a2030)); b.poly([[x - 4, y], [x + 4, y], [x + 1, y - 4], [x - 1, y - 4]], r[2]); b.line(x, y - 4, x, y, h.b); b.ell(x, y - 5, 1.2, 1.4, a); }
    else if (look.hat === 'mortar') { b.cap(x - 2.5, y + 1, 1.4, x + 2.5, y + 1, 1.4, r); b.poly([[x - 7, y - 1], [x, y - 4], [x + 7, y - 1], [x, y + 2]], r[2]); b.line(x, y - 1, x + 5, y, h.b).line(x + 5, y, x + 5, y + 4, h.b); }
    else if (look.hat === 'laurel') { for (const s of [-1, 1]) for (let i = 0; i < 4; i++) { const u = x + s * (1.2 + i * 1.3), v = y + 1.4 - i * i * 0.35; b.ell(u, v, 1.3, 0.8, i % 2 ? a : r, s * -0.7); } b.set(Math.round(x), Math.round(y + 1), 0xffffff); }
    else { b.rect(Math.round(x) - 4, y, 9, 2, h.c); for (const d of [-4, 0, 4]) b.cap(x + d, y, 0.9, x + d, y - 4, 0.5, r); b.set(x, y + 1, h.b).set(x - 3, y + 1, 0x58b4e8).set(x + 3, y + 1, 0x58b4e8); }
  }
}

export function drawAnimal(id: AnimalId, anim: AnimalAnim, frame: number, dir: 'side' | 'down' | 'up', look: Look = {}): Px {
  const b = new Px(A_SIZE, A_SIZE), p = pose(id, anim, frame), A: Anchors = { hat: [0, 0], neck: [0, 0], hip: [0, 0], sh: [0, 0], ground: G, dir };
  if (id === 'togoruu') {
    // The wind dance really turns: the facing cycles while the wings stay open.
    const d = anim === 'e' ? (['side', 'down', 'side', 'up'] as const)[frame] : dir;
    drawCrane(b, p, d, A);
    dress(b, look, A); b.outline();
    if (anim === 'e' && frame === 2) { const m = new Px(A_SIZE, A_SIZE); b.blit(m, 0, 0, { flip: true }); return m; }
    return b;
  }
  const s = SPECS[id]!;
  if (dir === 'side') drawSide(b, s, p, A); else drawFrontBack(b, s, p, dir === 'up', A);
  if (id === 'irves') rosettes(b, dir === 'side' ? Math.round(p.lean) : 1);
  dress(b, look, A);
  return b.outline();
}
/** Whole sheet: rows = side, down, up (left is the side row mirrored at draw time). */
export function animalSheet(id: AnimalId, look: Look = {}) {
  const names = Object.keys(ANIMAL_ANIMS) as AnimalAnim[], cols = names.reduce((n, a) => n + ANIMAL_ANIMS[a][0], 0);
  const sheet = new Px(cols * A_SIZE, A_SIZE * 3);
  (['side', 'down', 'up'] as const).forEach((dir, row) => {
    let c = 0;
    for (const a of names) for (let f = 0; f < ANIMAL_ANIMS[a][0]; f++) drawAnimal(id, a, f, dir, look).blit(sheet, c++ * A_SIZE, row * A_SIZE);
  });
  return sheet;
}
void mix;
