/** Question building blocks. A table keeps the fact, the answer, the wrong options and the explanation together, so they cannot drift apart. */
import type { Subject } from '../questions.ts';
export interface Item {
  id: string; s: Subject; tier: 1 | 2 | 3; type: 'choice' | 'tf'; q: string; options: { id: string; text: string }[]; right: string; why: string; tags: string[];
  /** Questions built on the same fact share this key, so they are not asked close together. */
  fact: string; stmt?: (text: string) => string;
}
export const slug = (s: string) => s.toLowerCase().normalize('NFKD').replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, '').slice(0, 34);
const hash = (s: string) => { let h = 2166136261; for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619); return (h >>> 0).toString(36); };
const ABC = 'abcdef';
export function item(s: Subject, topic: string, tier: number, q: string, right: string, wrong: string[], why: string, fact: string, stmt?: (t: string) => string): Item {
  q = q.replace(/\b([Aa]) (?=(8|11|18|8\d)\b)/g, '$1n '); const o = [right, ...wrong.filter((w, i) => w !== right && wrong.indexOf(w) === i)].slice(0, 4);
  return { id: `${s}_${topic}_${hash(q + right)}`, s, tier: Math.max(1, Math.min(3, tier)) as 1 | 2 | 3, type: 'choice', q, options: o.map((text, i) => ({ id: ABC[i], text })), right: 'a', why, tags: [topic], fact: `${topic}:${slug(fact) || hash(fact)}`, stmt };
}
/** One question per line: tier|prompt|right|wrong|wrong[|wrong][ >> explanation] */
export function lines(s: Subject, topic: string, text: string): Item[] {
  return text.trim().split('\n').map((l) => { const [body, why] = l.split(' >> '), [t, q, right, ...w] = body.split('|').map((x) => x.trim()); return item(s, topic, +t, q, right, w, why?.trim() ?? `The answer is: ${right}.`, q); });
}
interface Dir { q: (a: string, b: string) => string; /** which column is the answer */ ans: 0 | 1; tier?: number }
/** rows "A|B" or "A|B|tier". Wrong options come from the same column, so they are always the right kind of thing. */
export function table(s: Subject, topic: string, text: string, dirs: Dir[], why: (a: string, b: string) => string, stmt = true): Item[] {
  const rows = text.trim().split('\n').flatMap((l) => l.split(';')).map((r) => r.trim().split('|').map((x) => x.trim())).filter((r) => r[0]), out: Item[] = [];
  rows.forEach((r, i) => dirs.forEach((d) => { const ans = r[d.ans], w: string[] = []; for (let k = 1; w.length < 3 && k < rows.length; k++) { const c = rows[(i + k * 7 + k * k) % rows.length][d.ans]; if (c !== ans && !w.includes(c)) w.push(c); } for (let k = 0; w.length < 3 && k < rows.length; k++) { const c = rows[k][d.ans]; if (c !== ans && !w.includes(c)) w.push(c); } out.push(item(s, topic, d.tier ?? +(r[2] ?? 2), d.q(r[0], r[1]), ans, w, why(r[0], r[1]), r[0], stmt ? (t) => (d.ans ? why(r[0], t) : why(t, r[1])) : undefined)); }));
  return out;
}
/** Computed questions. Return undefined to skip a parameter set. */
export function gen(s: Subject, topic: string, tier: number, n: number, f: (i: number) => [string, string | number, (string | number)[], string] | undefined): Item[] { const out: Item[] = []; for (let i = 0; i < n; i++) { const r = f(i); if (r) out.push(item(s, topic, tier, r[0], String(r[1]), r[2].map(String), r[3], `${topic} ${i}`)); } return out; }
