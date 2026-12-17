/** The last class photo: a drawing made from this student's own journey, never a real photograph. */
import { Px, mix } from '../art/px.ts';
import { drawAnimal } from '../art/animals.ts';
import { drawHuman } from '../art/humans.ts';
import { LOOKS } from '../data/looks.ts';
import { toCanvas } from '../render/textures.ts';
import { STUDENTS } from '../data/plot.ts';
import { done } from '../sim/profile.ts';
import type { Profile } from '../sim/types.ts';
export function classPhoto(P: Profile): HTMLCanvasElement {
  const W = 400, H = 200, p = new Px(W, H); for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) p.set(x, y, y < 128 ? mix(0x9fd0f0, 0xfff0d0, y / 128) : mix(0x9a8a74, 0x6a5a58, (y - 128) / 72)); p.rect(60, 18, 280, 112, 0x9a5a58).rect(60, 18, 280, 4, 0xd08a78); for (let j = 0; j < 3; j++) for (let i = 0; i < 10; i++) if (i < 4 || i > 5) p.rect(72 + i * 26, 30 + j * 32, 16, 20, 0xfff0b8).rect(79 + i * 26, 30 + j * 32, 2, 20, 0x6a3a44); p.rect(174, 6, 52, 124, 0xb06a60); p.ell(200, 26, 13, 13, [0xe9b93c, 0xe9b93c, 0xf4d060, 0xf4d060]); p.ell(200, 26, 10, 10, [0xfff8e6, 0xfff8e6, 0xfff8e6, 0xfff8e6]); p.line(200, 26, 200, 18, 0x2a1a30).line(200, 26, 193, 26, 0x2a1a30); p.rect(184, 92, 32, 38, 0x3a1c34);
  const cv = toCanvas(p), g = cv.getContext('2d')!, put = (c: HTMLCanvasElement, x: number, y: number, s = 1, fl = false) => { g.save(); g.imageSmoothingEnabled = false; g.translate(fl ? x + c.width * s : x, y); g.scale(fl ? -s : s, s); g.drawImage(c, 0, 0); g.restore(); };
  const T = ['oga', 'jack', 'anarod', 'urnukh', 'chemka', 'davaa', 'sanchir', 'baga'].filter((t) => done(P, t)); T.forEach((t, i) => put(toCanvas(drawHuman(LOOKS[t], 'idle', 0, 'down')), 40 + i * 41, 84));
  const st = STUDENTS.filter((s) => s.id !== 'tergel' || Number(P.flags.rv ?? 0) >= 2); st.forEach((s, i) => { const sc = s.scale ?? 1, x = [52, 256, 112, 310, 8][i % 5]; put(toCanvas(drawAnimal(s.id === 'tergel' && P.animal === 'irves' ? 'bukhun' : s.animal, 'idle', 0, 'down', s.look)), x, 124 + (64 - 64 * sc), sc); }); put(toCanvas(drawAnimal(P.animal, 'idle', 0, 'down', { ...P.look, hat: 'crown' })), 168, 128); return cv;
}
