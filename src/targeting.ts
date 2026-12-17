/** Chooses which opponent the student is fighting. Runs on the player's side only; the server checks the chosen id. */
import type { EntV, View } from './net/view.ts';
export type LockMode = 'smart' | 'closest' | 'lowest' | 'priority' | 'boss' | 'manual';
export const LOCK_MODES: LockMode[] = ['smart', 'closest', 'lowest', 'priority', 'boss', 'manual'];
export const LOCK_TEXT: Record<LockMode, [string, string]> = { smart: ['Smart', 'Close, weak and open targets first, and it does not jump around.'], closest: ['Closest', 'Always the nearest opponent.'], lowest: ['Weakest', 'The opponent with the least health left.'], priority: ['Helpers first', 'Summoned helpers before the teacher.'], boss: ['Teacher first', 'The teacher before any helpers.'], manual: ['Manual', 'No automatic choice. You aim with the mouse or the right stick.'] };
export const RANGE = 430;
/** Everyone the player could attack right now. */
export function foes(v: View): EntV[] { const me = v.ents.find((e) => e.id === v.me.id); if (!me || !v.enc || v.enc.over) return []; return v.ents.filter((e) => e.tm !== me.tm && e.tm !== 2 && !e.dn && e.hp > 0 && e.s !== 'surrender' && e.enc === (v.ents.find((g) => v.enc!.gs.includes(g.id))?.enc ?? e.enc) && !e.st.some((s) => s[0] === 'hide') && Math.hypot(e.x - me.x, e.y - me.y) < RANGE); }
const open = (e: EntV) => e.st.some((s) => s[0] === 'vuln' || s[0] === 'stun');
export function score(e: EntV, v: View, mode: LockMode, cur: number): number {
  const me = v.ents.find((q) => q.id === v.me.id)!, d = Math.hypot(e.x - me.x, e.y - me.y), hp = e.hp / e.mhp, g = e.k === 'guardian', stay = e.id === cur ? 55 : 0;
  switch (mode) { case 'closest': return d - (e.id === cur ? 12 : 0); case 'lowest': return e.hp + d * 0.05; case 'priority': return d + (g ? 900 : 0) - stay; case 'boss': return d + (g ? 0 : 900) - stay; default: return d * (d > 190 ? 1.3 : 1) + hp * 60 - (open(e) ? 90 : 0) - (g && d < 170 ? 25 : 0) - stay; }
}
export class Targeting {
  id = 0; on = true; private picked = 0;
  /** Called once per frame. Returns the current target id, 0 for none. */
  update(v: View, mode: LockMode): number {
    const l = foes(v); if (!this.on || !l.length) { this.picked = 0; return (this.id = 0); } const keep = l.find((e) => e.id === this.picked); if (keep) return (this.id = keep.id); this.picked = 0; if (mode === 'manual') return (this.id = 0);
    return (this.id = l.reduce((a, b) => (score(b, v, mode, this.id) < score(a, v, mode, this.id) ? b : a)).id);
  }
  /** Tab: the next opponent from left to right around the player. */
  next(v: View) { const l = foes(v), me = v.ents.find((e) => e.id === v.me.id)!; if (!l.length) return; this.on = true; l.sort((a, b) => Math.atan2(a.y - me.y, a.x - me.x) - Math.atan2(b.y - me.y, b.x - me.x)); this.picked = this.id = l[(l.findIndex((e) => e.id === this.id) + 1) % l.length].id; }
  /** A click close to an opponent selects it. */
  click(v: View, x: number, y: number): boolean { const t = foes(v).map((e) => ({ e, d: Math.hypot(e.x - x, e.y - 20 - y) })).filter((q) => q.d < 38).sort((a, b) => a.d - b.d)[0]; if (t) { this.on = true; this.picked = this.id = t.e.id; } return !!t; }
  toggle() { this.on = !this.on; if (!this.on) this.id = this.picked = 0; return this.on; }
}
