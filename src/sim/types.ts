import type { AnimalId, Look } from '../art/animals.ts';
import type { Dial, Par, SimId } from './sims.ts';
import type { Subject, Q, Memory } from '../data/questions.ts';
export type DType = 'phys' | 'know' | 'psy' | 'elem' | 'digi' | 'true';
export interface Stats {
  hp: number; ep: number; atk: number; know: number; def: number; mres: number; spd: number; aspd: number; crit: number; critD: number; focus: number; sta: number; cdr: number; sres: number; elemRes: number;
  hpP: number; atkP: number; knowP: number; defP: number; mresP: number; spdP: number; focusP: number; epRegenP: number; staRegenP: number; shieldP: number; xpP: number; coinP: number;
}
export type ClassId = 'scholar' | 'fighter' | 'strategist' | 'mage' | 'support' | 'trickster';
export type Difficulty = 'story' | 'normal' | 'master';
export type Slot = 'weapon' | 'armor' | 'shoes' | 'charm' | 'emblem';
export interface EncRecord { wins: number; tries: number; best: number; how?: string }
/** Everything that is saved. The multiplayer server receives this on join and sends it back on change. */
export interface Profile {
  v: 1; name: string; animal: AnimalId; cls: ClassId; diff: Difficulty; lvl: number; xp: number; coin: number; sp: number;
  up: Record<'basic' | 'q' | 'e' | 'r', number>; talents: string[]; inv: Record<string, number>; equip: Partial<Record<Slot, string>>; look: Look; owned: string[];
  uniform: boolean; done: Record<string, EncRecord>; badges: string[]; ach: string[]; perm: Partial<Stats>;
  rep: Record<'erhme' | 'buyka' | 'sarnai' | 'cooks' | 'cleaner', number>; tasks: Record<string, number>; flags: Record<string, number>;
  edu: Partial<Record<Subject, [number, number]>>; decisions: [number, number]; kills: number; time: number; help: number;
  floor: string; x: number; y: number; ngp: number; grade?: GradeReport; endings: string[]; crown?: string; /** earned title shown over the name */ title?: string;
  /** Questions seen and answered, so nothing repeats by accident. */ q: Memory; /** lessons chosen after encounters */ boons: string[]; /** notes, memories and clues found */ lore: string[];
}
export interface GradeReport { total: number; letter: string; parts: { label: string; got: number; max: number; tip: string }[] }
export interface Input { mx: number; my: number; ax: number; ay: number; basic: boolean; q: boolean; e: boolean; r: boolean; dodge: boolean; run: boolean; interact: boolean; rel?: boolean; /** id of the locked target, 0 for none */ lock?: number }
export interface Status { k: string; t: number; dur: number; v: number; src?: number }
export type Cmd =
  | { c: 'ui'; v: number | string | number[] } | { c: 'answer'; id: number; i: number } | { c: 'equip'; id: string } | { c: 'unequip'; slot: Slot } | { c: 'use'; id: string } | { c: 'up'; k: 'basic' | 'q' | 'e' | 'r' }
  | { c: 'talent'; id: string } | { c: 'look'; look: Look } | { c: 'buy'; id: string } | { c: 'giveup' } | { c: 'cls'; id: ClassId } | { c: 'warp'; floor: string } | { c: 'code'; s: string } | { c: 'title'; id: string };
/** A modal request the simulation makes to one player. The client draws it and sends back a `ui` command. */
export type UiReq =
  | { k: 'talk'; who: string; text: string; opts: string[]; sub?: string; /** part of a scene: can be skipped */ skip?: boolean; /** code or a document */ mono?: boolean } | { k: 'order'; who: string; text: string; items: string[]; limit: number } | { k: 'text'; who: string; text: string; min: number; max: number; limit: number }
  | { k: 'match'; who: string; text: string; items: string[]; need: number; limit: number } | { k: 'shagai'; me: number; foe: number; foeName: string; roll: string[]; foeRoll: string[]; text: string; opts: string[] } | { k: 'shop'; who: string } | { k: 'wardrobe' } | { k: 'boon'; ids: string[] } | { k: 'dial'; who: string; text: string; sim: SimId; p: Par; dials: Dial[]; v?: number[]; left: number } | { k: 'photo'; end: string; last: number } | { k: 'grade' } | { k: 'ivy'; page: 'letter' | 'accept' | 'fame'; uni: string; name: string; from: number; to: number } | { k: 'crown' } | { k: 'quiz'; who: string; q: Q; n: string };
export interface Ask { id: number; q: Q; t: number; dur: number; title: string; pads?: boolean }
