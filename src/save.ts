/** Saves and settings live in this browser only (localStorage). */
import type { Profile } from './sim/types.ts';
import { sanitize } from './sim/profile.ts';
import type { LockMode } from './targeting.ts';
import { setLang } from './lang.ts';
import type { Lang } from './lang.ts';
export interface Save { id: string; at: number; prof: Profile }
export interface Settings { master: number; music: number; sfx: number; shake: number; calm: boolean; numbers: boolean; light: boolean; big: boolean; touch: 'auto' | 'on' | 'off'; server: string; lock: LockMode; keys: Record<string, string>; lang: Lang; shapes: boolean; guide: boolean }
const KS = 'school-ascension.saves', KO = 'school-ascension.settings';
const read = <V>(k: string, d: V): V => { try { return JSON.parse(localStorage.getItem(k) ?? '') as V; } catch { return d; } };
export const defaults: Settings = { master: 0.8, music: 0.55, sfx: 0.8, shake: 1, calm: typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches, numbers: true, light: true, big: false, touch: 'auto', server: '', lock: 'smart', keys: {}, lang: 'mn', shapes: false, guide: true };
export const settings: Settings = { ...defaults, ...(typeof localStorage !== 'undefined' ? read<Partial<Settings>>(KO, {}) : {}) };
setLang(settings.lang);
export const saveSettings = () => { setLang(settings.lang); try { localStorage.setItem(KO, JSON.stringify(settings)); } catch { /* private mode: settings last for this visit */ } };
/** Grade is part of the saved profile but sanitize rebuilds it, so a damaged save can never break the game. */
export const loadSaves = (): Save[] => read<Save[]>(KS, []).filter((s) => s?.id && s.prof).map((s) => ({ id: s.id, at: s.at, prof: sanitize(s.prof) })).sort((a, b) => b.at - a.at);
let ok = true; export const canSave = () => ok;
/** Never drops an older student: only the player can delete a save. */
export function store(id: string, prof: Profile) { const l = read<Save[]>(KS, []).filter((s) => s.id !== id); l.push({ id, at: Date.now(), prof }); l.sort((a, b) => b.at - a.at); try { localStorage.setItem(KS, JSON.stringify(l)); ok = true; } catch { ok = false; } }
export function removeSave(id: string) { localStorage.setItem(KS, JSON.stringify(read<Save[]>(KS, []).filter((s) => s.id !== id))); }
export const newId = () => Math.random().toString(36).slice(2, 10);
