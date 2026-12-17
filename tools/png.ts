import { deflateSync, crc32 } from 'node:zlib';
import { writeFileSync } from 'node:fs';
import type { Px } from '../src/art/px.ts';
export function savePng(path: string, p: Px, scale = 1, bg = -1) {
  const w = p.w * scale, h = p.h * scale, src = p.rgba(), raw = Buffer.alloc((w * 4 + 1) * h);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const s = (((y / scale) | 0) * p.w + ((x / scale) | 0)) * 4, d = y * (w * 4 + 1) + 1 + x * 4;
    if (src[s + 3] === 0 && bg >= 0) raw.writeUInt32BE(((bg << 8) | 255) >>> 0, d); else for (let k = 0; k < 4; k++) raw[d + k] = src[s + k];
  }
  const chunk = (t: string, b: Buffer) => { const o = Buffer.alloc(12 + b.length); o.writeUInt32BE(b.length, 0); o.write(t, 4, 'latin1'); b.copy(o, 8); o.writeUInt32BE(crc32(o.subarray(4, 8 + b.length)) >>> 0, 8 + b.length); return o; };
  const head = Buffer.alloc(13); head.writeUInt32BE(w, 0); head.writeUInt32BE(h, 4); head[8] = 8; head[9] = 6;
  writeFileSync(path, Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', head), chunk('IDAT', deflateSync(raw)), chunk('IEND', Buffer.alloc(0))]));
}
