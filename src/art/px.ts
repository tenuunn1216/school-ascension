/**
 * Tiny pixel-art rasteriser. Everything the game draws as a sprite comes from here, so the
 * same code runs in the browser (textures) and in Node (PNG export, tests).
 * Shapes are shaded with a 4-tone ramp lit from the upper left. Each pixel also remembers which
 * body part it belongs to, which is how outfits and shoes fit every animal's real anatomy.
 */
export type Ramp = [number, number, number, number]; // deep, dark, mid, light (0xRRGGBB)
export const PART = { none: 0, body: 1, leg: 2, neck: 3, head: 4, horn: 5, tail: 6, prop: 7, foot: 8, far: 9 } as const;

const clamp = (v: number, a: number, b: number) => (v < a ? a : v > b ? b : v);
export const rgb = (r: number, g: number, b: number) =>
  (clamp(Math.round(r), 0, 255) << 16) | (clamp(Math.round(g), 0, 255) << 8) | clamp(Math.round(b), 0, 255);
export const mix = (a: number, b: number, t: number) =>
  rgb(
    ((a >> 16) & 255) * (1 - t) + ((b >> 16) & 255) * t,
    ((a >> 8) & 255) * (1 - t) + ((b >> 8) & 255) * t,
    (a & 255) * (1 - t) + (b & 255) * t,
  );
/** Build a ramp from one mid colour: shadows drift to violet, highlights to warm yellow. */
export const ramp = (mid: number): Ramp => [mix(mid, 0x140c24, 0.62), mix(mid, 0x241638, 0.34), mid, mix(mid, 0xfff2cc, 0.32)];
export const darker = (r: Ramp, t = 0.3): Ramp => r.map((c) => mix(c, 0x1a1230, t)) as Ramp;

export class Px {
  w: number;
  h: number;
  col: Int32Array; // -1 = transparent
  part: Uint8Array;
  shade: Uint8Array;
  cur = 0;
  constructor(w: number, h: number) {
    this.w = w;
    this.h = h;
    this.col = new Int32Array(w * h).fill(-1);
    this.part = new Uint8Array(w * h);
    this.shade = new Uint8Array(w * h);
  }
  as(p: number) {
    this.cur = p;
    return this;
  }
  set(x: number, y: number, c: number, s = 2) {
    x = Math.round(x);
    y = Math.round(y);
    if (x < 0 || y < 0 || x >= this.w || y >= this.h) return this;
    const i = y * this.w + x;
    this.col[i] = c;
    this.part[i] = this.cur;
    this.shade[i] = s;
    return this;
  }
  get(x: number, y: number) {
    return x < 0 || y < 0 || x >= this.w || y >= this.h ? -1 : this.col[y * this.w + x];
  }
  private tone(x: number, y: number, nx: number, ny: number, r: Ramp) {
    const l = -nx * 0.42 - ny * 0.86;
    const s = l > 0.5 ? 3 : l < -0.72 ? 0 : l < -0.22 ? 1 : 2;
    this.set(x, y, r[s], s);
  }
  /** Tapered capsule: the workhorse for limbs, necks, muzzles and tails. */
  cap(x0: number, y0: number, r0: number, x1: number, y1: number, r1: number, r: Ramp) {
    const R = Math.max(r0, r1) + 1;
    const dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1e-6;
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.max(y0, y1) + R; y++)
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.max(x0, x1) + R; x++) {
        const t = clamp(((x - x0) * dx + (y - y0) * dy) / L2, 0, 1);
        const px = x0 + dx * t, py = y0 + dy * t, rr = r0 + (r1 - r0) * t;
        const ex = x - px, ey = y - py, d = Math.sqrt(ex * ex + ey * ey);
        if (d <= rr + 0.2) this.tone(x, y, ex / (rr || 1), ey / (rr || 1), r);
      }
    return this;
  }
  ell(cx: number, cy: number, rx: number, ry: number, r: Ramp, a = 0) {
    const R = Math.max(rx, ry) + 1, ca = Math.cos(a), sa = Math.sin(a);
    for (let y = Math.floor(cy - R); y <= cy + R; y++)
      for (let x = Math.floor(cx - R); x <= cx + R; x++) {
        const dx = x - cx, dy = y - cy;
        const u = (dx * ca + dy * sa) / rx, v = (-dx * sa + dy * ca) / ry;
        if (u * u + v * v <= 1.04) this.tone(x, y, u * ca - v * sa, u * sa + v * ca, r);
      }
    return this;
  }
  /** Flat polygon; an optional ramp index picks the tone. */
  poly(pts: [number, number][], c: number, s = 2) {
    let a = 1e9, b = -1e9;
    for (const p of pts) (a = Math.min(a, p[1])), (b = Math.max(b, p[1]));
    for (let y = Math.floor(a); y <= Math.ceil(b); y++) {
      const xs: number[] = [];
      for (let i = 0; i < pts.length; i++) {
        const [x0, y0] = pts[i], [x1, y1] = pts[(i + 1) % pts.length];
        if (y0 <= y !== y1 <= y) xs.push(x0 + ((y - y0) / (y1 - y0)) * (x1 - x0));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) this.set(x, y, c, s);
    }
    return this;
  }
  line(x0: number, y0: number, x1: number, y1: number, c: number) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) this.set(x0 + ((x1 - x0) * i) / n, y0 + ((y1 - y0) * i) / n, c);
    return this;
  }
  rect(x: number, y: number, w: number, h: number, c: number) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) this.set(x + i, y + j, c);
    return this;
  }
  /** Rect with a lit top/left edge and a dark bottom/right edge. */
  box(x: number, y: number, w: number, h: number, r: Ramp) {
    for (let j = 0; j < h; j++)
      for (let i = 0; i < w; i++) {
        const s = j === h - 1 || i === w - 1 ? 1 : j === 0 || i === 0 ? 3 : 2;
        this.set(x + i, y + j, r[s], s);
      }
    return this;
  }
  /** Repaint existing pixels. Return -1 to leave a pixel alone. */
  over(fn: (x: number, y: number, part: number, shade: number, c: number) => number) {
    for (let y = 0; y < this.h; y++)
      for (let x = 0; x < this.w; x++) {
        const i = y * this.w + x;
        if (this.col[i] < 0) continue;
        const c = fn(x, y, this.part[i], this.shade[i], this.col[i]);
        if (c >= 0) this.col[i] = c;
      }
    return this;
  }
  outline(c = 0x1a1226) {
    const add: number[] = [];
    for (let y = 0; y < this.h; y++)
      for (let x = 0; x < this.w; x++) {
        if (this.get(x, y) >= 0) continue;
        if (this.get(x - 1, y) >= 0 || this.get(x + 1, y) >= 0 || this.get(x, y - 1) >= 0 || this.get(x, y + 1) >= 0) add.push(y * this.w + x);
      }
    for (const i of add) this.col[i] = c;
    return this;
  }
  /** Copy onto another buffer, optionally mirrored or rotated in whole pixels. */
  blit(dst: Px, ox: number, oy: number, opt: { flip?: boolean; rot?: number; px?: number; py?: number } = {}) {
    const { flip, rot = 0, px = this.w / 2, py = this.h / 2 } = opt;
    const ca = Math.cos(-rot), sa = Math.sin(-rot);
    for (let y = 0; y < this.h; y++)
      for (let x = 0; x < this.w; x++) {
        let sx = x, sy = y;
        if (rot) {
          const dx = x - px, dy = y - py;
          sx = Math.round(px + dx * ca - dy * sa);
          sy = Math.round(py + dx * sa + dy * ca);
        }
        const c = this.get(flip ? this.w - 1 - sx : sx, sy);
        if (c >= 0) dst.set(ox + x, oy + y, c);
      }
  }
  rgba(): Uint8ClampedArray<ArrayBuffer> {
    const o = new Uint8ClampedArray(this.w * this.h * 4);
    for (let i = 0; i < this.col.length; i++) {
      const c = this.col[i];
      if (c < 0) continue;
      o[i * 4] = (c >> 16) & 255;
      o[i * 4 + 1] = (c >> 8) & 255;
      o[i * 4 + 2] = c & 255;
      o[i * 4 + 3] = 255;
    }
    return o;
  }
}
