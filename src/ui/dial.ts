/** The slider puzzles: what you set, what happened last time, and what has to be true. */
import { h, btn, clear, put } from './dom.ts';
import { B, T } from '../lang.ts';
import { budget, eco, throwPath } from '../sim/sims.ts';
import type { UiReq } from '../sim/types.ts';
import { sound } from '../audio/sound.ts';
type D = Extract<UiReq, { k: 'dial' }>;
const W = 560, H = 220;
export function dialView(r: D, send: (v: number[] | number) => void): HTMLElement {
  const v = r.v ? [...r.v] : r.dials.map((d) => d.v), over = r.left === 0, cv = h('canvas', { width: W, height: H, class: 'lab' }), g = cv.getContext('2d')!, list = h('div', { class: 'checks' });
  const draw = () => {
    g.clearRect(0, 0, W, H); g.fillStyle = '#1b1230'; g.fillRect(0, 0, W, H); g.font = '700 13px "Nunito Sans", sans-serif'; g.lineWidth = 2;
    if (r.sim === 'throw') {
      const p = r.p, last = r.v && throwPath(r.v, p), top = last ? Math.max(...last.pts.map((q) => q[1])) : 0, far = Math.max(p.d * 1.35, last?.land ?? 0), s = Math.min((W - 50) / far, (H - 44) / Math.max(6, top * 1.05)), X = (x: number) => 26 + x * s, Y = (y: number) => H - 24 - y * s;
      g.strokeStyle = 'rgba(255,255,255,.12)'; for (let x = 0; x < far; x += 5) { g.beginPath(); g.moveTo(X(x), 0); g.lineTo(X(x), Y(0)); g.stroke(); g.fillStyle = '#9a8cb8'; g.fillText(String(x), X(x) - 4, H - 7); }
      g.fillStyle = '#6a5a8a'; g.fillRect(0, Y(0), W, 3); g.fillStyle = '#c0566a'; g.fillRect(X(p.d / 2) - 4, Y(p.wall), 8, p.wall * s); g.fillStyle = '#ffe8b0'; g.fillText(`${p.wall} m`, X(p.d / 2) + 9, Y(p.wall) + 10); g.fillStyle = '#ecbb3f'; g.fillRect(X(p.d - p.tol), Y(0) - 8, p.tol * 2 * s, 8); g.fillText(`${p.d} m`, X(p.d) - 14, Y(0) - 14);
      if (last) { g.strokeStyle = last.ok ? '#7ae0a0' : '#8ad8ff'; g.setLineDash([6, 5]); g.beginPath(); for (const [x, y] of last.pts) g.lineTo(X(x), Y(Math.max(0, y))); g.stroke(); g.setLineDash([]); g.fillStyle = '#fff'; g.beginPath(); g.arc(X(last.land), Y(0) - 4, 5, 0, 7); g.fill(); }
      const a = (v[0] * Math.PI) / 180; g.strokeStyle = '#ffe27a'; g.lineWidth = 3; g.beginPath(); g.moveTo(X(0), Y(0)); g.lineTo(X(0) + Math.cos(a) * (10 + v[1] * 2), Y(0) - Math.sin(a) * (10 + v[1] * 2)); g.stroke();
      clear(list, last ? h('p', { class: last.ok ? 'ok' : 'bad' }, last.ok ? B(`Буув: ${last.land.toFixed(1)} м. Зөв!`, `Landed at ${last.land.toFixed(1)} m. In the basket!`) : !last.clear ? B('Хананд мөргөлөө. Илүү өндөр эсвэл хурдан.', 'It hit the wall. Higher, or faster.') : last.land > p.d ? B(`${(last.land - p.d).toFixed(1)} м илүү хол.`, `${(last.land - p.d).toFixed(1)} m too far.`) : B(`${(p.d - last.land).toFixed(1)} м дутуу.`, `${(p.d - last.land).toFixed(1)} m too short.`)) : h('p', { class: 'dim' }, B('45° ойролцоо хамгийн хол нисдэг.', 'Close to 45° flies the furthest.')));
    } else if (r.sim === 'budget') {
      const q = budget(v, r.p), col = ['#e0785a', '#5aa0e0', '#b078e0', '#5ac08a'], s = (W - 60) / Math.max(r.p.inc, q.total, 1); let x = 30; g.fillStyle = '#ffe8b0'; g.fillText(`${T(B('Орлого', 'Income'))}: ${r.p.inc}`, 30, 36); g.fillStyle = '#3d2d63'; g.fillRect(30, 46, r.p.inc * s, 40); v.forEach((n, i) => { g.fillStyle = col[i]; g.fillRect(x, 106, n * s, 40); if (n) { g.fillStyle = '#fff'; g.fillText(String(n), x + 6, 130); } x += n * s; }); g.fillStyle = '#ffe8b0'; g.fillText(`${T(B('Нийлбэр', 'Total'))}: ${q.total}`, 30, 172); g.strokeStyle = '#ffe27a'; g.beginPath(); g.moveTo(30 + r.p.inc * s, 40); g.lineTo(30 + r.p.inc * s, 152); g.stroke();
      clear(list, q.checks.map(([t, ok]) => h('p', { class: ok ? 'ok' : 'bad' }, `${ok ? '✓' : '·'} `, `⟦${t}⟧`)));
    } else {
      const q = r.v && eco(r.v, r.p), L: [string, string, number, [number, number]][] = [['#8ad07a', B('Өвс', 'Grass'), 150, [24, 999]], ['#f4f0e8', B('Хонь', 'Sheep'), 90, [18, 74]], ['#e0785a', B('Чоно', 'Wolves'), 30, [2.5, 24]]]; let fail = '';
      L.forEach(([c, n, max, [lo, hi]], i) => { const y0 = 12 + i * 68, hh = 56, Y = (k: number) => y0 + hh - (Math.min(max, k) / max) * hh; g.fillStyle = '#2a1d49'; g.fillRect(74, y0, W - 90, hh); g.fillStyle = 'rgba(122,224,160,.16)'; g.fillRect(74, Y(Math.min(hi, max)), W - 90, Y(lo) - Y(Math.min(hi, max))); g.fillStyle = c; g.fillText(T(n), 12, y0 + 32); if (!q) return; g.strokeStyle = c; g.beginPath(); q.out.forEach((o, k) => g.lineTo(74 + (k / (q.out.length - 1)) * (W - 90), Y(o[i]))); g.stroke(); const bad = q.out.findIndex((o) => o[i] < lo || o[i] > hi); if (bad >= 0 && !fail) fail = B(`${T(n)}: ${q.out[bad][i] < lo ? 'хэт цөөрлөө' : 'хэт олширлоо'} (${Math.ceil((bad + 1) / 4)}-р жил).`, `${T(n)}: ${q.out[bad][i] < lo ? 'too few' : 'too many'} in year ${Math.ceil((bad + 1) / 4)}.`); });
      clear(list, q ? h('p', { class: q.ok ? 'ok' : 'bad' }, q.ok ? B('Арван жил тэнцвэртэй байлаа!', 'Ten years in balance!') : fail) : h('p', { class: 'dim' }, B('Ногоон зурвас бол зөв хэмжээ.', 'The green band is the healthy range.')));
    }
  }; draw();
  const rows = r.dials.map((d, i) => { const out = h('b', { class: 'num' }, `${v[i]}${d.u}`); return h('label', { class: 'dialrow' }, h('span', {}, `⟦${d.n}⟧`), h('input', { type: 'range', min: d.min, max: d.max, step: d.step, value: String(v[i]), disabled: over, oninput: (e: Event) => { v[i] = +(e.target as HTMLInputElement).value; put(out, 'text', `${v[i]}${d.u}`); sound.play('tick'); draw(); } }), out); });
  return h('div', {}, cv, list, over ? null : h('div', {}, rows), h('div', { class: 'row', style: { marginTop: '.5em' } }, h('span', { class: 'grow dim' }, over ? '' : B(`Үлдсэн оролдлого: ${r.left}`, `Attempts left: ${r.left}`)), over ? null : btn(B('Болих', 'Give up'), () => send(-1), 'small'), btn(over ? B('Үргэлжлүүлэх', 'Continue') : B('Туршаад үзэх', 'Try it'), () => send(over ? 0 : v), 'gold')));
}
