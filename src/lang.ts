/**
 * Two languages in one string. The simulation writes ⟦Монгол¦English⟧ and the screen shows the half the player chose,
 * so solo play and the multiplayer server send the same text to everyone.
 */
export type Lang = 'mn' | 'en';
let lang: Lang = 'mn';
export const getLang = () => lang;
export const setLang = (l: Lang) => { lang = l; };
export const B = (mn: string, en: string) => `⟦${mn}¦${en}⟧`;
const RE = /⟦([^¦⟧]*)¦([^⟧]*)⟧/g;
export const tr = (s: string, l: Lang = lang) => (s.includes('⟦') ? s.replace(RE, l === 'mn' ? '$1' : '$2') : s);

/** Fixed interface words are looked up in a dictionary, so the code can stay readable in English. */
import { MN, MN_PAT } from './data/mn.ts';
const memo = new Map<string, string>();
const find = (s: string, depth = 0): string => {
  const hit = MN[s]; if (hit !== undefined) return hit; const old = memo.get(s); if (old !== undefined) return old; let out = s;
  if (depth < 4 && s.length < 400) { for (const [re, to] of MN_PAT) { const m = re.exec(s); if (m) { out = to.replace(/\$(\d)/g, (_, n) => find(m[+n] ?? '', depth + 1)); break; } } if (out === s && s.includes(', ')) { const l = s.split(', '), t = l.map((x) => MN[x]); if (t.every(Boolean)) out = t.join(', '); } }
  if (memo.size > 3000) memo.clear(); memo.set(s, out); return out;
};
export const T = (s: string): string => { if (s.startsWith('⟦') && s.indexOf('⟧') === s.length - 1) return tr(s); s = tr(s); return lang === 'mn' ? find(s) : s; };
