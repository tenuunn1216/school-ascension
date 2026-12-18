/**
 * Secret codes: what a student can type at any moment, and the two great events behind them.
 * Everything here runs inside the simulation, so solo play and the multiplayer server behave the same.
 */
import { GUARDIANS } from './guardians/index.ts';
import { gainXp } from './profile.ts';
import { ANIMAL_IDS } from '../art/animals.ts';
import { ADD_IDS } from '../art/things.ts';
import { FLOOR_ORDER } from '../data/floors.ts';
import { STUDENTS, b } from '../data/plot.ts';
import { TITLES, prestige } from '../data/titles.ts';
import type { Enc, Ent, Script, World } from './world.ts';
import type { Profile, Stats } from './types.ts';
import { WHISPERS } from '../data/homage.ts';
import { BOONS } from '../data/boons.ts';

const T = 32, TAU = Math.PI * 2;
export type CodeId = 'party' | 'examiner';
const CODES = new Map<string, CodeId>([['30n say', 'party'], ['tenuun', 'examiner'], ['telmuun', 'examiner'], ['tvshu', 'examiner']]);
/** Capital letters, outer spaces and double spaces do not matter. */
export const normCode = (s: unknown) => String(s ?? '').normalize('NFKC').trim().toLowerCase().replace(/\s+/g, ' ');
export const findCode = (s: unknown): CodeId | undefined => CODES.get(normCode(s));
export const BAD_CODE = 'Invalid secret code.';

/** A scripted event that fills the whole floor: the celebration, or the ceremony after the last examination. */
export interface Show { k: 'party' | 'rite'; t: number; dur: number; groups: { who?: Ent; x: number; y: number; cast: Ent[] }[]; step: number; who: Set<Ent>; home: Map<Ent, [number, number]>; at: [number, number]; host?: Ent }

export function redeem(w: World, p: Ent, raw: string) {
  const id = findCode(raw), say = (ok: boolean, s: string) => w.ev('code', { to: p.pid, v: ok ? 1 : 0, s });
  if (!id) { say(false, BAD_CODE); return; }
  const all = w.peers();
  // Nothing typed into this window can help, hurt or restart the last examination.
  if (all.some((q) => q.encs.some((e) => e.fixed) || q.show?.k === 'rite')) { say(false, b('Сүүлчийн Шалгалт явагдаж байна. Энд ямар ч код үйлчлэхгүй.¦The Final Examination is in progress. No code works here.')); w.toast(p, b('Шалгагч: «Шалгалтын танхимд хуулбар зөвшөөрөхгүй.»¦The Examiner: "No cheat sheets in my hall."'), 0xffb0a0); return; }
  if (id === 'party') { say(true, b('Гучин саяын баяр эхэллээ!¦The Thirty Million Celebration begins!')); for (const q of all) celebrate(q, q === w ? p : undefined); }
  else if (summonExaminer(w, p)) say(true, b('Тэр дуудлагыг чинь сонслоо.¦It has heard you.')); else say(false, b('Энд зай алга. Өөр газраас дахин оролдоорой.¦There is no room for that here. Try again from another place.'));
}

// ---- The Thirty Million Celebration -----------------------------------------------------------------
export const PARTY_SEC = 26;
/** Every encounter in the school with the teachers who hold it. The nurse is nobody's opponent and the Final Examiner answers to no code. */
export const ENCOUNTERS: [string, string[]][] = [...FLOOR_ORDER].flatMap((f) => { const l = Object.values(GUARDIANS).filter((g) => g.floor === f && g.id !== 'nomluun' && g.role !== 'secret').map((g) => g.id); return l.flatMap((g): [string, string[]][] => (g === 'cookA' ? [['cooks', ['cookA', 'cookB']]] : g === 'cookB' ? [] : [[g, [g]]])).concat(f === 'F1' ? [['squad', ['balsan', 'suuri', 'muugii']]] : []); });
export const BOSSES = [...new Set(ENCOUNTERS.flatMap((e) => e[1]))];
const LAST_WORDS = ['Миний өвдөг!¦My knees!', 'Хэн бугад сарны алхаа заасан юм?!¦Who taught the moose to moonwalk?!', 'Би бууж өгье. Хэмнэл хэт хүчтэй байна.¦I surrender. The rhythm is too strong.', 'Энэ хичээлийн хөтөлбөрт байхгүй!¦This is not in the curriculum!', 'Тогоруу намайг халлаа...¦A crane out-danced me...', 'Гучин сая гэнэ ээ?¦Thirty million, you say?', 'Хөгжмөө бүү зогсоо. Би эндээс харна.¦Do not stop the music. I will watch from the floor.', 'Мазаалай намайг тэвэрчихлээ.¦The bear hugged me.'];
const HAT = ['mortar', 'beanie', 'toortsog', 'cap'], COAT = ['deel', 'gym', 'royal', 'indoor_maroon'], WRAP = ['gold', 'red', 'khadag'];

export function celebrate(w: World, by?: Ent, from = 0) {
  if (w.show) endShow(w); const ps = w.players, show: Show = (w.show = { k: 'party', t: from, dur: PARTY_SEC, groups: [], step: from ? 99 : 0, who: new Set(ps), home: new Map(), at: [0, 0], host: by });
  // Friends who stand together share one crowd; a far-away friend gets their own.
  for (const p of by ? [by, ...ps.filter((q) => q !== by)] : ps) if (show.groups.length < 4 && !show.groups.some((g) => Math.hypot(g.x - p.x, g.y - p.y) < 280)) show.groups.push({ who: p, x: p.x, y: p.y, cast: crowd(w, p) });
  if (from) return;
  w.ev('party', { x: by?.x, y: by?.y, v: BOSSES.length, s: by?.name ?? '' }); w.ev('shake', { v: 8 });
  for (const enc of [...w.encs]) if (!enc.pvp && !enc.over) { for (const g of enc.gs) { w.ev('num', { x: g.x, y: g.y - 44, v: 30000000, s: '!', c: 0xffd04a }); g.hp = 0; g.state = 'surrender'; g.team = 2; g.z = 0; w.play(g, 'surrender', 99); } w.win(enc, 'party'); }
  for (const p of ps) passAll(w, p);
}
function crowd(w: World, p: Ent): Ent[] {
  const ids = [...ANIMAL_IDS, ...ADD_IDS]; return ids.map((s, i) => { const a = (i / ids.length) * TAU, e = w.ent('add', s, '', 2, p.x + Math.cos(a) * 60, p.y + Math.sin(a) * 45); e.state = 'dance'; e.ai = 'dance'; e.life = PARTY_SEC + 9; e.scale = i < 8 ? 0.86 : 1; e.data.i = i; e.data.n = i < 8 ? 8 : ids.length - 8; if (i < 8) e.wear = { hat: HAT[i % 4], outfit: COAT[(i * 3) % 4], scarf: WRAP[i % 3] }; w.ev('poof', { x: e.x, y: e.y, s, c: 0xff8ad0 }); return e; });
}
/** Marks every ordinary teacher on every floor as beaten, with the rewards a first victory gives. Already beaten ones only count one more win, so the code is no money machine. */
export function passAll(w: World, p: Ent) {
  const P = p.prof!, keep = w.evs.length, lvl = P.lvl; let news = 0;
  for (const [id, gs] of ENCOUNTERS) {
    const old = P.done[id]; if (old?.wins) { old.wins = Math.min(999, old.wins + 1); continue; } news++; P.done[id] ??= { wins: 0, tries: 0, best: 0 }; P.done[id].tries++;
    w.reward(p, fakeEnc(id, gs.map((g) => ({ def: GUARDIANS[g] }) as Ent), p), 'party', 75); w.owe(p, id); P.kills += gs.length;
  }
  if (FLOOR_ORDER.includes('F3') && P.done.tso?.wins) w.ach(p, 'floor3'); P.flags.party = Math.min(1e6, Number(P.flags.party ?? 0) + 1);
  // At most three lessons to choose by hand; the rest are handed out.
  while ((p.data.boon ?? 0) > 3) { const l = Object.keys(BOONS).filter((k) => !P.boons.includes(k)); p.data.boon--; if (l.length) P.boons.push(l[Math.floor(w.rnd() * l.length)]); } w.refresh(p); p.hp = p.mhp;
  // One short summary instead of ninety separate messages.
  w.evs.splice(keep); w.ach(p, 'party'); w.toast(p, b(`Ялсан багш: ${BOSSES.length}. Шинэ ялалт: ${news}.¦Teachers defeated: ${BOSSES.length}. New victories: ${news}.`), 0xffe27a); if (P.lvl > lvl) { w.ev('level', { x: p.x, y: p.y, v: P.lvl, to: p.pid, id: p.id }); w.toast(p, b(`${lvl}-р түвшнээс ${P.lvl}-р түвшин хүрлээ! Чадварын оноо: ${P.sp} (Tab)¦Level ${lvl} to ${P.lvl}! Skill points to spend: ${P.sp} (Tab)`), 0xa0f0d8); } w.onSave(p);
}
const fakeEnc = (id: string, gs: Ent[], p: Ent): Enc => ({ id, gs, who: new Set([p]), room: { x: 0, y: 0, w: 0, h: 0 }, t: 0, over: 1, won: true, n: 1, dmgTaken: new Map(), asks: 0, helpUsed: true, foeHelp: true, gravity: 1, used: new Set(), squad: id === 'squad', duel: false, startHp: 0, hits: {}, dodges: 0, wrong: 0, right: 0, final: 0 });

/** Five dances, one after another. All dancers follow the same beat (132 per minute, like the music). */
function dance(w: World, s: Show, dt: number) {
  const beat = s.t * 2.2, left = s.dur - s.t, move = left < 4 ? 4 : Math.floor(s.t / 4.4) % 4;
  for (const g of s.groups) {
    const p = g.who; if (p && !p.gone) { g.x += (p.x - g.x) * Math.min(1, dt * 2.4); g.y += (p.y - g.y) * Math.min(1, dt * 2.4); }
    for (const e of g.cast) {
      if (e.dead) continue; const i = e.data.i, big = i < 8, n = e.data.n, k = big ? i : i - 8, dir = big ? 1 : -1, hop = Math.abs(Math.sin((beat + (move === 0 ? k * 0.5 : 0)) * Math.PI));
      const a = (k / n) * TAU + dir * s.t * (move === 2 ? 1.15 : 0.35) + 0.2, r = (big ? 74 : 122) * (move === 3 ? 0.78 + 0.22 * Math.sin(beat * Math.PI * 0.5) : 1) * (move === 4 ? 0.9 : 1); let R = r; while (R > 24 && w.wall(g.x + Math.cos(a) * R, g.y + Math.sin(a) * R * 0.72)) R -= 12;
      const x = g.x + Math.cos(a) * R, y = g.y + Math.sin(a) * R * 0.72; e.x += (x - e.x) * Math.min(1, dt * 7); e.y += (y - e.y) * Math.min(1, dt * 7); e.z = hop * (move === 4 ? 30 : move === 1 ? 6 : big ? 11 : 15);
      if (move === 1) { const q = Math.floor(beat * 2 + k) % 4; e.dir = (['side', 'down', 'side', 'up'] as const)[q]; e.flip = q === 2; e.ang = q === 2 ? Math.PI : 0; } else if (move === 2) w.face(e, a + dir * Math.PI * 0.5); else { e.dir = 'side'; e.flip = Math.floor(beat + (move === 3 ? k : 0)) % 2 === 0; e.ang = e.flip ? Math.PI : 0; }
      if (e.kind === 'add' && big) { const want = move === 2 ? 'run' : move === 4 ? 'r' : move === 3 ? (k % 2 ? 'e' : 'q') : 'basic', len = want === 'run' ? 99 : want === 'r' ? 0.7 : 0.45; if (e.anim !== want || e.at > len) w.play(e, want, len); }
    }
  }
  // The teachers on this floor lose one after another, loudly, whether or not anybody is looking.
  const gs = w.ents.filter((e) => e.kind === 'guardian' && !e.enc && BOSSES.includes(e.def!.id)); gs.forEach((g, i) => { if (s.t > 0.7 + i * 0.35 && !g.data.ko) { g.data.ko = 1; g.data.bow = w.t + s.dur - s.t; w.play(g, 'surrender', 99); w.ev('num', { x: g.x, y: g.y - 44, v: 30000000, s: '!', c: 0xffd04a }); w.ev('poof', { x: g.x, y: g.y, c: 0xffe27a }); w.ev('sfx', { s: 'surrender', x: g.x, y: g.y }); w.say(g, b(LAST_WORDS[(i + g.id) % LAST_WORDS.length])); } });
}

// ---- The Final Examiner --------------------------------------------------------------------------------
/** The nearest place that is big enough for the last examination. */
export function hall(w: World, x: number, y: number) { let best: { x: number; y: number; w: number; h: number } | undefined, bd = 1e9; for (const r of w.f.rooms) { if (r.w < 20 || r.h < 11) continue; const a = w.arenaFor(Math.max(r.x + 1, Math.min(r.x + r.w - 2, x / T)) * T, Math.max(r.y + 1, Math.min(r.y + r.h - 2, y / T)) * T), d = Math.max(a.x - x, x - a.x - a.w, 0) + Math.max(a.y - y, y - a.y - a.h, 0); if (d < bd) { bd = d; best = a; } } return best; }
/** A free tile close to a point, inside the arena. */
export function free(w: World, r: { x: number; y: number; w: number; h: number }, x: number, y: number, rad = 12): [number, number] { let best: [number, number] = [x, y], bd = 1e9; for (let Y = r.y + 16; Y < r.y + r.h; Y += 16) for (let X = r.x + 16; X < r.x + r.w; X += 16) { if (w.blocked(X, Y, rad) || X - rad < r.x || X + rad > r.x + r.w) continue; const d = Math.hypot(X - x, Y - y); if (d < bd) { bd = d; best = [X, Y]; } } return best; }
export function summonExaminer(w: World, p: Ent): boolean {
  if (w.show) endShow(w); w.gather(p); const room = hall(w, p.x, p.y); if (!room) return false;
  // Whatever anyone on this floor was doing is put away without a loss.
  for (const e of [...w.encs]) w.callOff(e);
  for (const q of w.players) { w.cancel(q); q.ui = undefined; q.ask = undefined; q.data.game = 0; q.deliver = undefined; if (q.down) w.revive(q, 1); }
  w.haz = w.haz.filter((h) => !/^(g|z2|game)/.test(h.key ?? '')); for (const e of w.ents) if (e.data.busy) { e.data.busy = 0; e.x = e.home[0]; e.y = e.home[1]; }
  const who = w.players, cx = room.x + room.w / 2, cy = room.y + room.h / 2; w.ev('warp', { x: p.x, y: p.y });
  who.forEach((q, i) => { [q.x, q.y] = free(w, room, cx + (i - (who.length - 1) / 2) * 36, cy + room.h * 0.26); q.kx = q.ky = q.vx = q.vy = 0; w.face(q, -Math.PI / 2); w.ev('fx', { s: 'vanish', x: q.x, y: q.y }); });
  // Teachers who live in this hall step back to the wall and watch.
  const home = new Map<Ent, [number, number]>(), inside = w.ents.filter((e) => (e.kind === 'guardian' || e.kind === 'npc') && e.x > room.x && e.x < room.x + room.w && e.y > room.y && e.y < room.y + room.h); inside.forEach((e, i) => { home.set(e, [e.x, e.y]); e.x = room.x + ((i + 1) / (inside.length + 1)) * room.w; e.y = room.y + 14; });
  const [x, y] = free(w, room, cx, cy - room.h * 0.16, 16), g = w.ent('guardian', 'examiner', GUARDIANS.examiner.name, 1, x, y); g.def = GUARDIANS.examiner; g.r = g.def.r ?? 18;
  const enc = w.begin('examiner', ['examiner'], { room, who: new Set(who), fixed: true }); if (!enc) { g.dead = true; for (const [e, at] of home) [e.x, e.y] = at; return false; }
  enc.home = home; g.scale = 1.5; return true;
}
/** Nobody brings impossible numbers into this fight: the ceiling is a little above the best honest student. */
export const CAP: Partial<Stats> = { ep: 150, sta: 160, focus: 130, hp: 2050, atk: 200, know: 200, def: 205, mres: 215, spd: 225, aspd: 1.4, crit: 0.6, critD: 1.3, cdr: 0.45, sres: 0.6, elemRes: 0.6, shieldP: 0.5, epRegenP: 0.6, staRegenP: 0.7 };
/** Cuts every number down to the ceiling, whatever a saved file or a future code claims. */
export const capStats = (s: Stats): Stats => { for (const k in CAP) s[k as keyof Stats] = Math.min(s[k as keyof Stats], CAP[k as keyof typeof CAP]!); return s; };

// ---- Ivy League Ascension --------------------------------------------------------------------------------
const HOUSE_HEADS = ['sainjargal', 'sanchir', 'urnukh', 'khuvizaya', 'sobo', 'lhagva', 'tuguldur', 'uuganaa'];
const OATHS = ['Хавтгай өргөө танд мэхийж байна.¦Hawtgai House bows to you.', 'Хандгай өргөө: тооцоо дууслаа. Та зөв.¦Khantgai House: the calculation is complete. You are right.', 'Бөхөн өргөө. Би чамд зааж байсан. Одоо чи надад заа.¦Buhu House. I used to teach you. Now teach me.', 'Ирвэс өргөө таныг дагана.¦Irves House will follow you.', 'Мазаалай өргөө хүчээ танд өгье.¦Mazaalai House lends you its strength.', 'Янгир өргөө: хамгийн өндөр оргил бол та.¦Yangir House: you are the highest peak.', 'Цаа буга өргөө гэрлээ танд асаалаа.¦Tsaa Buga House lights its aurora for you.', 'Тогоруу өргөө нэрийг чинь салхинд дуулна.¦Tsen House will sing your name to the wind.'];
export const RITE_SEC = 14;
/** The examiner has honestly fallen: the rewards are written down first, then the ceremony begins. */
export function ascend(w: World, enc: Enc) {
  const g = enc.gs[0]; enc.over = 3.4; enc.won = true; w.clearAttacks(enc); w.say(g, g.def!.lines.win); w.ev('ivy', { v: 0, id: g.id, x: g.x, y: g.y, s: 'THE FINAL EXAMINER HAS FALLEN.', d: 'Сүүлчийн Шалгагч ялагдлаа.' }); w.ev('shake', { v: 12 });
  for (const p of enc.who) honour(w, p, enc); for (const q of w.peers()) if (q !== w) q.toast(undefined, b('Өрөөний найзууд чинь Сүүлчийн Шалгагчийг яллаа!¦Your friends have defeated the Final Examiner!'), 0xffd04a);
  // Every other fight on the floor stops in the middle of a swing.
  for (const e of [...w.encs]) if (e !== enc && !e.pvp) w.callOff(e);
  w.show = { k: 'rite', t: 0, dur: RITE_SEC, groups: [], step: 0, who: new Set(enc.who), home: new Map(enc.home ?? []), at: [enc.room.x + enc.room.w / 2, enc.room.y + enc.room.h / 2] }; w.show.at = free(w, enc.room, ...w.show.at); enc.home = undefined;
}
function honour(w: World, p: Ent, enc: Enc) {
  const P = p.prof!, first = !P.flags.ivy, was = prestige(P), rec = (P.done.examiner ??= { wins: 0, tries: 1, best: 0 }); if (p.down) w.revive(p, 1); p.st = []; p.hp = p.mhp; rec.wins++; const taken = (enc.dmgTaken.get(p) ?? 0) / p.mhp; rec.best = Math.max(rec.best, Math.round(Math.max(60, 100 - taken * 6)));
  P.flags.ivy = Math.min(999, Number(P.flags.ivy ?? 0) + 1); P.flags.prestige = Math.min(1e6, Number(P.flags.prestige ?? 0) + (first ? 10000 : 2500)); P.coin += first ? 3000 : 500; gainXp(P, first ? 4000 : 800); for (const k in P.rep) P.rep[k as keyof Profile['rep']] = 5; if (!P.endings.includes('ivy')) P.endings.push('ivy');
  if (first) { for (const i of ['ascendant', 'laurel', 'ivy', ...GUARDIANS.examiner.loot]) if (!P.owned.includes(i)) P.owned.push(i); P.badges.push(GUARDIANS.examiner.badge!); for (const [k, v] of Object.entries(GUARDIANS.examiner.perm!)) P.perm[k as 'hp'] = (P.perm[k as 'hp'] ?? 0) + v!; P.title = 'ascendant'; }
  w.ach(p, 'ivy'); p.data.was = was; w.refresh(p); p.hp = p.mhp; w.onSave(p);
}
function rite(w: World, s: Show) {
  const [cx, cy] = s.at, ps = [...s.who].filter((p) => !p.gone), at = (n: number, f: () => void) => { if (s.step === n) { s.step++; f(); } };
  if (s.t > 2.6) at(0, () => {
    // The student stands in the middle of the hall; the eight House guardians arrive around them.
    ps.forEach((p, i) => { [p.x, p.y] = [cx + (i - (ps.length - 1) / 2) * 30, cy]; p.vx = p.vy = p.kx = p.ky = 0; w.play(p, 'idle', 0); w.face(p, Math.PI / 2); }); w.ev('fx', { s: 'will', x: cx, y: cy });
    const cast = HOUSE_HEADS.map((id, i) => { const a = (i / 8) * TAU - Math.PI / 2 + TAU / 16; let e = w.ents.find((q) => q.def?.id === id && !q.enc); if (e) { if (!s.home.has(e)) s.home.set(e, [e.x, e.y]); } else { e = w.ent('npc', id, GUARDIANS[id].name, 2, cx, cy); e.data.cast = 1; } e.x = cx + Math.cos(a) * 168; e.y = cy + Math.sin(a) * 116; e.data.a = a; e.data.cameo = 1; w.ev('fx', { s: 'vanish', x: e.x, y: e.y }); return e; }); s.groups = [{ x: cx, y: cy, cast }];
    const mates = STUDENTS.slice(0, 8).map((q, i) => { const a = (i / 8) * TAU - Math.PI / 2, e = w.ent('add', q.animal, q.name, 2, cx + Math.cos(a) * 190, cy + Math.sin(a) * 128); e.wear = q.look; e.scale = (q.scale ?? 1) * 0.9; e.state = 'dance'; e.life = 600; e.data.a = a; e.data.mate = 1; return e; }); s.groups.push({ x: cx, y: cy, cast: mates });
    for (const e of w.ents) if (e.kind === 'guardian' && !e.enc) e.data.bow = w.t + 900;
  });
  for (const e of s.groups[0]?.cast ?? []) { const d = Math.hypot(cx - e.x, (cy - e.y) / 0.72), a = e.data.a; w.face(e, Math.atan2(cy - e.y, cx - e.x)); if (d > 104 && s.t < 6) { const k = 0.02; e.x += (cx + Math.cos(a) * 98 - e.x) * k; e.y += (cy + Math.sin(a) * 70 - e.y) * k; if (e.anim !== 'walk') w.play(e, 'walk', 99); } else if (s.t < 6) { if (e.anim !== 'idle') w.play(e, 'idle', 99); } }
  for (const e of s.groups[1]?.cast ?? []) { e.z = Math.abs(Math.sin(s.t * 5 + e.id)) * 12; w.face(e, Math.atan2(cy - e.y, cx - e.x)); if (e.at > 0.6 && Math.sin(s.t * 1.3 + e.id) > 0.4) w.play(e, 'r', 0.6); else if (e.at > 0.9) w.play(e, 'idle', 1); }
  // They kneel together, then bow one House at a time and say so.
  if (s.t > 6) at(1, () => { for (const e of w.ents) if ((e.data.cameo || (e.kind === 'guardian' && !e.enc))) { w.face(e, Math.atan2(cy - e.y, cx - e.x)); e.state = 'kneel'; w.play(e, 'surrender', 999); } w.ev('ivy', { v: 1, s: 'The Eight Houses bow before you.', d: 'Найман өргөө чиний өмнө мэхийж байна.' }); w.ev('shake', { v: 5 }); w.ev('sfx', { s: 'surrender' }); });
  for (let i = 0; i < 8; i++) if (s.t > 6.8 + i * 0.55) at(2 + i, () => { const e = s.groups[0].cast[i]; e.state = 'bow'; w.say(e, b(OATHS[i])); w.ev('fx', { s: 'rune', x: e.x, y: e.y }); });
  if (s.t > 9.2 && !s.host) { s.host = ps[0]; w.ev('ivy', { v: 2, s: 'Your name will be remembered throughout the academy for generations.', d: 'Нэрийг чинь сургуулиараа үе дамжин дурсана.' }); }
  if (s.t > 11.6) at(10, () => w.ev('ivy', { v: 3, s: 'Congratulations. You have achieved Ivy League Ascension.', d: 'Баяр хүргэе. Чи Айви Лигийн Өөдлөлтөд хүрлээ.' }));
  if (s.t > RITE_SEC) at(11, () => { for (const p of ps) w.talk(p, letter(w, p)); });
  if (s.step >= 12 && (s.t > 140 || ps.every((p) => p.ui?.req.k !== 'ivy'))) { s.home.forEach(([x, y], e) => { e.x = x; e.y = y; }); endShow(w); w.ev('ivy', { v: 4, s: '' }); for (const p of ps) if (p.from) { const f = p.from; p.from = undefined; w.onTravel(p, f); } }
}
export const UNIVERSITY = 'Everhall University';
/** Three windows, one after another: the letter, the celebration and what the school says about you now. */
function* letter(w: World, p: Ent): Script {
  const P = p.prof!, base = { k: 'ivy' as const, uni: UNIVERSITY, name: P.name, from: p.data.was ?? 0, to: prestige(P) };
  yield { ...base, page: 'letter' }; w.ev('ivyparty', { to: p.pid }); w.ev('level', { x: p.x, y: p.y, id: p.id, v: P.lvl }); yield { ...base, page: 'accept' }; yield { ...base, page: 'fame' }; w.onSave(p);
}

export function stepShow(w: World, dt: number) {
  const s = w.show; if (!s) return; s.t += dt; if (s.k === 'rite') { rite(w, s); if (s.t > 200) endShow(w); return; }
  dance(w, s, dt); if (s.t >= s.dur) endShow(w);
}
export function endShow(w: World) {
  const s = w.show; if (!s) return; w.show = undefined;
  for (const g of s.groups) for (const e of g.cast) if (e.kind === 'add' || e.data.cast) { e.dead = true; w.ev('poof', { x: e.x, y: e.y - e.z, s: e.sprite, c: 0xffe27a }); }
  s.home.forEach(([x, y], e) => { e.x = x; e.y = y; }); if (s.k === 'party') for (const p of w.players) if (p.data.boon && !p.ui && !w.encOf(p)) w.after(fakeEnc('party', [], p));
  for (const e of w.ents) if (e.kind === 'guardian') { e.data.ko = e.data.bow = e.data.cameo = 0; if (!e.enc) { e.state = 'idle'; w.play(e, 'idle', 0); w.face(e, Math.PI / 2); } }
}
export const setTitle = (P: Profile, id: string) => { if (!id) delete P.title; else if (Object.hasOwn(TITLES, id) && TITLES[id].ok(P)) P.title = id; };
/** People notice who is walking by. Quiet, and never in the middle of something. */
export function homage(w: World, p: Ent, dt: number) {
  if (!p.prof!.flags.ivy || p.ui || w.encOf(p) || (p.data.hom = (p.data.hom ?? 4) - dt) > 0) return; const e = w.ents.filter((q) => (q.kind === 'guardian' && !q.enc && q.def!.role !== 'secret') || (q.kind === 'npc' && q.wear)).map((q) => ({ q, d: Math.hypot(q.x - p.x, q.y - p.y) })).sort((a, c) => a.d - c.d)[0];
  if (!e || e.d > 130) { p.data.hom = 1; return; } p.data.hom = 9 + w.rnd() * 6; w.face(e.q, Math.atan2(p.y - e.q.y, p.x - e.q.x)); if (e.q.kind === 'guardian') w.play(e.q, 'surrender', 1.6); w.say(e.q, b(WHISPERS[Math.floor(w.rnd() * WHISPERS.length)]));
}
