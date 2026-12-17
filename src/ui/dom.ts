/** Tiny helpers for building the HTML interface. Text always goes in as text, never as HTML, and is shown in the chosen language. */
import { T, getLang } from '../lang.ts';
export type Kid = Node | string | number | null | undefined | false;
type Props = Record<string, any>;
export function h<K extends keyof HTMLElementTagNameMap>(tag: K, props: Props = {}, ...kids: (Kid | Kid[])[]): HTMLElementTagNameMap[K] {
  const e = document.createElement(tag); for (const [k, v] of Object.entries(props)) { if (v === undefined || v === null || v === false) continue; if (k === 'class') e.className = v; else if (k === 'style' && typeof v === 'object') for (const [a, b] of Object.entries(v)) a.startsWith('--') ? e.style.setProperty(a, String(b)) : ((e.style as any)[a] = b); else if (k.startsWith('on')) e.addEventListener(k.slice(2), v); else if (k in e && k !== 'list' && typeof v !== 'string') (e as any)[k] = v; else e.setAttribute(k, v === true ? '' : k === 'title' || k === 'placeholder' || k === 'aria-label' ? T(String(v)) : String(v)); }
  add(e, ...kids); return e;
}
export function add(e: Element, ...kids: (Kid | Kid[])[]) { for (const k of kids.flat()) if (k !== null && k !== undefined && k !== false) e.append(k instanceof Node ? k : T(String(k))); return e; }
export const clear = (e: Element, ...kids: (Kid | Kid[])[]) => { e.replaceChildren(); return add(e, ...kids); };
export const btn = (label: Kid | Kid[], onclick: () => void, cls = '', props: Props = {}) => h('button', { type: 'button', class: `btn ${cls}`, onclick, ...props }, label);
export const img = (src: string, cls = '', alt = '') => h('img', { src, class: `px ${cls}`, alt, draggable: false } as Props);
export const hex = (c: number) => '#' + c.toString(16).padStart(6, '0');
export const time = (s: number) => { s = Math.floor(s); const H = Math.floor(s / 3600), m = Math.floor(s / 60) % 60; const [a, b, c] = getLang() === 'mn' ? ['ц', 'мин', 'с'] : ['h', 'min', 's']; return H ? `${H} ${a} ${m} ${b}` : `${m} ${b} ${s % 60} ${c}`; };
/** Set only when changed, so the HUD can run every frame without touching the page. */
const seen = new WeakMap<Element, Map<string, unknown>>();
export function put(e: HTMLElement, k: 'text' | 'class' | 'hidden' | 'title' | (string & {}), v: string | number | boolean) { let m = seen.get(e); if (!m) seen.set(e, (m = new Map())); if (m.get(k) === v) return false; m.set(k, v); if (k === 'text') e.textContent = T(String(v)); else if (k === 'class') e.className = String(v); else if (k === 'hidden') e.hidden = !!v; else if (k === 'title') e.title = T(String(v)); else e.style.setProperty(k, String(v)); return true; }
