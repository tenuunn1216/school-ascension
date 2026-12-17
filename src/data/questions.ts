/**
 * The question engine: a validated bank with stable ids, a memory of what each player has seen, and one function to choose the next question.
 * Answers are checked by option id, never by the position on screen.
 */
import { item } from './qbank/build.ts';
import type { Item } from './qbank/build.ts';
import { CLASSIC } from './qbank/classic.ts';
import { geography, history, social } from './qbank/world.ts';
import { english, literature, script } from './qbank/words.ts';
import { biology, chemistry, finance, ict, math, motion, physics } from './qbank/science.ts';
import { comm, dilemma, extra, life, mind, plan, reflect } from './qbank/people.ts';
import { KEEP, qmn } from './qbank/mn.ts';
export type Subject = 'first' | 'registry' | 'finance' | 'sport' | 'geography' | 'english' | 'physics' | 'motion' | 'social' | 'history' | 'mind' | 'script' | 'literature' | 'dilemma' | 'math' | 'ict' | 'biology' | 'chemistry' | 'life' | 'comm' | 'food' | 'clean' | 'reflect' | 'plan';
export type { Item };
/** One question as shown to a player: options already shuffled, ids kept beside them. */
export interface Q { id: string; s: Subject; q: string; o: string[]; ids: string[]; right: string; /** position of the right answer, only for bots and pads */ a: number; why: string; type: 'choice' | 'tf'; script?: boolean }
export const SUBJECT_NAMES: Record<Subject, string> = {
  first: 'First Lessons', registry: 'Registration', finance: 'Accounting', sport: 'Physical Education', geography: 'Geography', english: 'English', physics: 'Physics', motion: 'Experimental Physics',
  social: 'Social Studies', history: 'History', mind: 'Psychology', script: 'Mongolian Script', literature: 'Literature', dilemma: 'Social Reasoning', math: 'Mathematics', ict: 'ICT and Design', biology: 'Biology',
  chemistry: 'Chemistry', life: 'Life Skills', comm: 'Communication', food: 'Nutrition', clean: 'School Care', reflect: 'Reflection', plan: 'Planning',
};
/** Who teaches what. Urnukh draws on every subject about people. */
export const TEACHER: Record<Subject, string> = { first: 'baga', registry: 'oga', finance: 'oyunsuren', sport: 'jack', geography: 'baljka', english: 'chemka', physics: 'oyu', motion: 'tuguldur', social: 'tsolmon', history: 'davaa', mind: 'tso', script: 'sainjargal', literature: 'purvee', dilemma: 'khuvizaya', math: 'sanchir', ict: 'sobo', biology: 'deegii', chemistry: 'lhagva', life: 'urnukh', comm: 'sarnai', food: 'cooks', clean: 'cleaner', reflect: 'erhme', plan: 'buyka' };
const classic = Object.entries(CLASSIC).flatMap(([s, t]) => t.split('\n').map((l) => { const [tier, q, right, ...w] = l.split('|'); return item(s as Subject, 'classic', +tier, q, right, w, `The answer is: ${right.replace(/\.$/, '')}.`, q); }));

/** Why a question may not be used. Empty means it is fine. */
export function problems(x: Item, seen?: Set<string>): string[] {
  const e: string[] = [], ids = x.options?.map((o) => o.id) ?? [], tx = x.options?.map((o) => o.text.trim().toLowerCase()) ?? [];
  if (!x.id) e.push('no id'); if (seen?.has(x.id)) e.push('duplicate id'); if (!x.q?.trim()) e.push('empty prompt'); if (!(x.s in SUBJECT_NAMES)) e.push('unknown subject'); if (ids.length < 2 || ids.length > 4) e.push('needs 2 to 4 options'); if (new Set(ids).size !== ids.length) e.push('option ids repeat'); if (new Set(tx).size !== tx.length) e.push('option texts repeat'); if (tx.some((t) => !t)) e.push('empty option'); if (/undefined|NaN|\[object/.test(x.q + x.options.map((o) => (o.text === 'undefined' ? '' : o.text)).join())) e.push('broken text'); if (!ids.includes(x.right)) e.push('right answer missing'); if (!x.why?.trim()) e.push('no explanation'); if (![1, 2, 3].includes(x.tier)) e.push('bad difficulty');
  return e;
}
/** Questions that failed validation. They are never shown; the tests require this list to be empty. */
export const REJECTED: { id: string; why: string[] }[] = [];
export const ITEMS_ALL: Item[] = (() => { const ids = new Set<string>(), text = new Set<string>(), out: Item[] = []; for (const x of [...geography, ...history, ...social, ...english, ...literature, ...script, ...physics, ...motion, ...chemistry, ...biology, ...ict, ...math, ...finance, ...mind, ...comm, ...reflect, ...plan, ...life, ...dilemma, ...extra, ...classic]) { const key = x.s + x.q.toLowerCase() + '|' + x.options.map((o) => o.text).sort().join('|').toLowerCase(), same = x.s + '|' + x.q.toLowerCase().replace(/\W+/g, ''); if (text.has(key) || (x.tags[0] === 'classic' && text.has(same)) || ids.has(x.id)) continue; const e = problems(x, ids); if (e.length) { REJECTED.push({ id: x.id, why: e }); continue; } ids.add(x.id); text.add(key); text.add(same); out.push(x); } return out; })();
export const BY_ID = new Map(ITEMS_ALL.map((x) => [x.id, x]));
export const BANK = {} as Record<Subject, Item[]>;
for (const s of Object.keys(SUBJECT_NAMES) as Subject[]) BANK[s] = ITEMS_ALL.filter((x) => x.s === s);
const FINAL: Subject[] = ['life', 'life', 'reflect', 'plan', 'comm', 'dilemma', 'social'];
export type Rng = () => number;

/** What a player has been asked. Short numbers keep the save small: how often seen, how often right, last order number. */
export interface Memory { seen: Record<string, [number, number, number]>; n: number }
export const newMemory = (): Memory => ({ seen: {}, n: 0 });
export function remember(m: Memory, id: string, ok: boolean) { if (!BY_ID.has(id)) return; const r = (m.seen[id] ??= [0, 0, 0]); r[0]++; if (ok) r[1]++; r[2] = ++m.n; }
/** Questions answered wrong and not answered right since. */
export const toPractise = (m: Memory, s?: Subject) => Object.entries(m.seen).filter(([id, r]) => r[1] < r[0] && BY_ID.has(id) && (!s || BY_ID.get(id)!.s === s)).sort((a, b) => a[1][1] / a[1][0] - b[1][1] / b[1][0]).map(([id]) => BY_ID.get(id)!);

const shuffle = <T,>(a: T[], r: Rng) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
/** Both languages in one string. Without a full translation the English text is marked so that the interface dictionary leaves it alone. */
export const both = (s: string, mn?: string) => `⟦${mn ?? s}¦${s}⟧`;
export function present(x: Item, r: Rng, o: { drop?: number; tf?: boolean } = {}): Q {
  const all = [x.q, x.why, ...x.options.map((k) => k.text)], ok = !KEEP.has(x.s) && all.every((s) => qmn(s) !== undefined), t2 = (s: string) => both(s, ok ? qmn(s) : undefined);
  if (o.tf && x.stmt) { const yes = r() < 0.5, wrong = x.options.filter((k) => k.id !== x.right), t = yes ? x.options.find((k) => k.id === x.right)!.text : wrong[Math.floor(r() * wrong.length)].text; return { id: x.id, s: x.s, q: both(`True or false? ${x.stmt(t)}`, ok ? `Үнэн үү? ${qmn(x.q)} ${qmn(t)}` : undefined), o: ok ? [both('True', 'Үнэн'), both('False', 'Худал')] : [both('True'), both('False')], ids: ['t', 'f'], right: yes ? 't' : 'f', a: yes ? 0 : 1, why: t2(x.why), type: 'tf', script: false }; }
  let op = [...x.options]; for (let k = 0; k < (o.drop ?? 0) && op.length > 2; k++) { const w = op.filter((y) => y.id !== x.right); op = op.filter((y) => y !== w[Math.floor(r() * w.length)]); } shuffle(op, r);
  return { id: x.id, s: x.s, q: t2(x.q), o: op.map((y) => t2(y.text)), ids: op.map((y) => y.id), right: x.right, a: op.findIndex((y) => y.id === x.right), why: t2(x.why), type: 'choice', script: op.some((y) => /[᠀-ᢪ]/.test(y.text)) };
}
export const isRight = (q: Q, i: number) => q.ids[i] === q.right;
export interface PickOpt { mem?: Memory; /** ids, facts and topics already used in this encounter */ used?: Set<string>; drop?: number; tf?: boolean }
/** Unseen questions first. Within an encounter no fact repeats. When everything has been seen, the oldest come back. */
export function pick(s: Subject, tier: number, r: Rng, o: PickOpt = {}): Q {
  const sub = s === 'life' ? FINAL[Math.floor(r() * FINAL.length)] : s, all = BANK[sub], seen = o.mem?.seen ?? {}, used = o.used;
  const near = all.filter((x) => x.tier <= tier && x.tier >= tier - 1), base = near.length >= 6 ? near : all, fresh = (l: Item[]) => l.filter((x) => !used?.has(x.id) && !used?.has(x.fact));
  let pool = fresh(base).filter((x) => !seen[x.id]); if (!pool.length) pool = fresh(all).filter((x) => !seen[x.id]);
  if (!pool.length) { const old = fresh(all).sort((a, b) => (seen[a.id]?.[2] ?? 0) - (seen[b.id]?.[2] ?? 0)); pool = old.slice(0, Math.max(1, old.length >> 2)); }
  if (!pool.length) pool = all;
  const topic = pool.filter((x) => !used?.has('topic:' + x.tags[0])); if (topic.length > 2) pool = topic;
  const x = pool[Math.floor(r() * pool.length)]; used?.add(x.id); used?.add(x.fact); used?.add('topic:' + x.tags[0]); return present(x, r, { drop: o.drop, tf: o.tf !== false && r() < 0.16 });
}
