/** Dialogue, tasks, puzzles, shops, stairs and treasure: everything that happens when you press F. */
import { FLOORS } from '../data/floors.ts';
import { ITEMS } from '../data/items.ts';
import { HOUSES } from '../data/houses.ts';
import { isRight, pick } from '../data/questions.ts';
import type { Subject } from '../data/questions.ts';
import { GUARDIANS } from './guardians/index.ts';
import { addItem, done, gainXp, grade, tierOf } from './profile.ts';
import type { Enc, Ent, Script, World } from './world.ts';
import { board, farewell, lines, locker, loreOn, practice, readLore, student, tell } from './plot.ts';
import { LESSONS } from './lessons.ts';
import { sweep } from './games.ts';
import { HOMAGE } from '../data/homage.ts';
import { AFTER } from '../data/after.ts';
import { b } from '../data/plot.ts';
import type { Profile } from './types.ts';

const T = 32;
const QUSED = new WeakMap<Ent, Set<string>>();
export interface Spot { label: string; x: number; y: number; act: () => void }
type Counselor = 'erhme' | 'buyka' | 'sarnai';
const COUNSEL: Counselor[] = ['erhme', 'buyka', 'sarnai'];
const squadDone = (P: Profile) => ['balsan', 'muugii', 'suuri'].every((g) => done(P, g));

export function nearest(w: World, p: Ent): Spot | undefined {
  const l: Spot[] = [], P = p.prof!; if (p.data.game) return;
  for (const e of w.ents) if (e.kind === 'npc' && e.wear && !e.data.busy) l.push({ label: `Talk to ${e.name}`, x: e.x, y: e.y, act: () => w.talk(p, student(w, p, e)) });
  for (const n of loreOn(w.f.id)) l.push({ label: P.lore.includes(n.id) ? b(`Дахин унших: ${n.t.split('¦')[0]}¦Read again: ${n.t.split('¦')[1]}`) : b('Ойртож харах¦Look closer'), x: (n.x + 0.5) * T, y: (n.y + 0.5) * T, act: () => readLore(w, p, n) });
  for (const e of w.ents) if (e.kind === 'guardian' && !e.enc) l.push({ label: `Talk to ${e.name}`, x: e.x, y: e.y, act: () => w.talk(p, talkTo(w, p, e)) });
  for (const s of w.f.stairs) l.push({ label: s.to === 'OUT' ? b('Хашаанд гарах¦Go out to the schoolyard') : w.f.id === 'OUT' ? b('Сургуульд орох¦Enter the school') : b(`${FL_MN[s.to]} руу явах¦Go to ${FLOORS[s.to].name}`), x: (s.x + 1) * T, y: (s.y + 1) * T, act: () => { const miss = (s.need ?? []).filter((n) => !done(P, n)); if (miss.length) { w.toast(p, `${s.needText} (${miss.map((m) => GUARDIANS[m].name).join(', ')})`, 0xffb0a0); w.ev('sfx', { s: 'deny', to: p.pid }); return; } if (s.to === 'F2' && w.f.id === 'B1' && !P.uniform) { w.toast(p, 'Put on an indoor uniform and indoor slippers in the Changing Room first. (You can still go up, but the cleaning guardian will notice.)', 0xffe27a); if (!P.flags.warned) { P.flags.warned = 1; return; } } w.onTravel(p, s); } });
  for (const c of w.f.chests) if (!P.flags[c.id]) l.push({ label: c.hidden ? 'Search' : 'Open the chest', x: (c.x + 0.5) * T, y: (c.y + 0.5) * T, act: () => openChest(w, p, c.id, c.loot) });
  for (const [id, x, y] of w.props) {
    const r = w.roomOf((x + 0.5) * T, (y + 0.5) * T), at = { x: (x + 0.7) * T, y: (y + 0.8) * T };
    if (id === 'vend') l.push({ label: 'Use the school shop', ...at, act: () => w.talk(p, shop()) });
    if (r?.id === 'change' && (id === 'locker' || id === 'mirror')) l.push({ label: 'Change clothes', ...at, act: () => w.talk(p, wardrobe(w, p)) });
    if (id === 'locker' && r && r.id !== 'change') l.push({ label: b('Шүүгээ нээх¦Open the locker'), ...at, act: () => locker(w, p, `${w.f.id}_${x}_${y}`) });
    if (id === 'notice' || (id === 'bench' && r?.id === 'plaza' && x === r.x + 4)) l.push({ label: b('Арга хэмжээний самбар¦School event board'), x: (x + 1) * T, y: (y + 1.6) * T, act: () => w.talk(p, board(w, p)) });
    if (id === 'board' && r && TEACHES[r.id]) l.push({ label: b('Самбар дээр дасгал хийх¦Practise at the board'), x: (x + 2.5) * T, y: (y + 1.7) * T, act: () => w.talk(p, practice(w, p, TEACHES[r.id])) });
    if (id === 'crownstand') l.push({ label: 'Look at the Graduation Crown', ...at, act: () => w.talk(p, crownStand(P)) });
    if (r?.id === 'z2' && id === 'globe') l.push({ label: P.flags.z2 ? 'Expedition complete' : 'Begin the Hidden Expedition', ...at, act: () => expedition(w, p) });
    if (id === 'dummy') l.push({ label: 'Practise on the dummy', ...at, act: () => { w.toast(p, 'Left click to attack, Q and E for skills, R for your ultimate, Space to dodge.', 0xa0f0d8); } });
  }
  if (w.f.id === 'F2') { const r = w.f.rooms.find((q) => q.id === 'z3')!; l.push({ label: 'Approach the Chamber of Fortune', x: (r.x + r.w / 2) * T, y: (r.y + 7) * T, act: () => w.talk(p, fortune(w, p)) }); }
  let best: Spot | undefined, bd = 54; for (const s of l) { const d = Math.hypot(s.x - p.x, s.y - p.y); if (d < bd) { bd = d; best = s; } } return best;
}
const FL_MN: Record<string, string> = { F1: '1-р давхар', B1: 'B1 давхар', F2: '2-р давхар', F3: '3-р давхар', F4: '4-р давхар' };
const TEACHES: Record<string, Subject> = { grade1: 'first', z1: 'geography', y1: 'physics', y2: 'social', y3: 'history', y4: 'mind', y5: 'script', y6: 'literature', y7: 'english', math: 'math', ict: 'ict', bio: 'biology', chem: 'chemistry', phys: 'motion' };
export function interact(w: World, p: Ent) { nearest(w, p)?.act(); }
/** Counselors notice students who hurry past: about 60% of the time they start a conversation. */
export function passBy(w: World, p: Ent) {
  if (p.ui || w.encOf(p)) return; for (const e of w.ents) { if (!COUNSEL.includes(e.def?.id as Counselor) || e.enc) continue; const k = 'pass_' + e.def!.id, d = Math.hypot(e.x - p.x, e.y - p.y); if (d < 84 && !p.data[k] && !p.prof!.tasks['task_' + e.def!.id]) { p.data[k] = 1; if (w.rnd() < 0.6) { w.say(e, 'One moment, please.'); w.talk(p, talkTo(w, p, e)); return; } w.toast(p, `You slipped past ${e.name}.`, 0xc8c8d8); } if (d > 260) p.data[k] = 0; }
}

const say = (who: string, text: string, ...opts: string[]) => ({ k: 'talk' as const, who, text, opts: opts.length ? opts : ['Continue'] });
const REP = (P: Profile, k: keyof Profile['rep'], n: number) => { P.rep[k] = Math.max(-5, Math.min(5, P.rep[k] + n)); };
const decide = (P: Profile, good: boolean) => { P.decisions[1]++; if (good) P.decisions[0]++; };
function openChest(w: World, p: Ent, id: string, loot: string) { const P = p.prof!; P.flags[id] = 1; w.ev('fx', { s: 'chest', x: p.x, y: p.y - 20 }); w.ev('sfx', { s: 'chest', to: p.pid }); if (loot === 'coin') { P.coin += 60; w.toast(p, 'Found 60 coins', 0xffd04a); } else { addItem(P, loot); w.toast(p, `Found: ${ITEMS[loot].name}`, 0x8ad8ff); } const n = Object.keys(P.flags).filter((f) => f.startsWith('c_')).length; if (n >= 8) w.ach(p, 'treasure'); w.onSave(p); }
function* shop(): Script { yield { k: 'shop', who: 'School Shop' }; }
function* wardrobe(w: World, p: Ent): Script { yield { k: 'wardrobe' }; const P = p.prof!; w.uniformCheck(p); if (P.uniform && !P.flags.dressed) { P.flags.dressed = 1; w.toast(p, 'Indoor uniform accepted. Floor 2 will be calmer.', 0xa0f0d8); } w.onSave(p); }
function* crownStand(P: Profile): Script { if (P.crown) yield { k: 'grade' }; else yield say('Graduation Crown', P.grade ? 'It seems to lean toward you. Oga must verify your grade first.' : 'A crown under glass. The plaque reads: "For the one who learns from everyone."'); }

function* talkTo(w: World, p: Ent, e: Ent): Script {
  const P = p.prof!, d = e.def!, id = d.id, won = done(P, id);
  if (P.flags.ivy && !P.flags['iv_' + id]) { P.flags['iv_' + id] = 1; yield tell(d.name, HOMAGE[Object.keys(P.flags).filter((k) => k.startsWith('iv_')).length % HOMAGE.length]); }
  if (id === 'oga' && done(P, 'urnukh')) { if (!P.crown) { yield* ceremony(w, p); return; } const c = yield say('Oga', 'Graduate. How may I help?', 'See my grade', 'Challenge you again', 'Goodbye'); if (c === 0) yield { k: 'grade' }; else if (c === 1) start(w, p, e, 'oga', ['oga']); return; }
  if (id === 'nomluun') { yield* nurse(w, p); return; } if (id === 'cookA' || id === 'cookB') { yield* cooks(w, p, e); return; } if (COUNSEL.includes(id as Counselor)) { yield* counselor(w, p, e, id as Counselor); return; } if (id === 'cleaner') { yield* cleaner(w, p, e); return; }
  if (p.deliver?.to === id) { p.deliver = undefined; P.tasks.task_buyka = 1; REP(P, 'buyka', 2); decide(P, true); gainXp(P, 80); P.coin += 40; w.toast(p, 'Delivered in time! Buyka will hear about it.', 0xa0f0d8); w.refresh(p); counselAch(w, p); yield say(d.name, 'For me? On time, too. Tell Buyka I am impressed.'); return; }
  const own = !!d.house?.includes(P.animal), info = `${d.title}. ${d.subject}. Difficulty ${d.diff}/10.${own ? ' This is your own House guardian: Guardian Authority applies.' : ''}`;
  if (['balsan', 'muugii', 'suuri'].includes(id)) {
    const all = squadDone(P), c = yield { ...say(d.name, d.lines.intro, `Challenge ${e.name}`, 'Coordinated trial (all three)', 'What should I know?', 'Not yet'), sub: info };
    if (c === 0) start(w, p, e, id, [id]); else if (c === 1) start(w, p, e, 'squad', ['balsan', 'suuri', 'muugii'], true); else if (c === 2) { yield say(d.name, `${d.passive.name}: ${d.passive.desc} ${d.tip}`); yield* talkTo(w, p, e); } void all; return;
  }
  if (id === 'urnukh') { const miss = FLOORS.F4.mandatory.filter((m) => m !== 'urnukh' && !done(P, m)); if (miss.length) { yield say('Urnukh', `Not yet. ${miss.map((m) => GUARDIANS[m].name).join(', ')} ${miss.length > 1 ? 'are' : 'is'} still waiting for you.`); return; } }
  const les = LESSONS[id], pre = les?.first && !P.flags['pre_' + id], opts = [won ? 'Replay this challenge' : 'I accept the challenge', ...(les ? [b(les.name)] : []), ...(id === 'khuvizaya' ? ['Shagai horse race instead'] : []), ...(won && AFTER[id] ? ['Talk for a while'] : []), 'What should I know?', 'Not yet'], c = yield { ...say(d.name, won && AFTER[id] ? b(AFTER[id][0]) : own && d.lines.house ? d.lines.house : d.lines.intro, ...opts), sub: info }, pickd = opts[c as number];
  const lesson = () => les!.run(w, p, e, (score) => { if (les!.first) { P.flags['pre_' + id] = Math.max(Number(P.flags['pre_' + id] ?? 0), score); w.talk(p, (function* () { yield say(d.name, score >= 60 ? b('Сайн. Одоо сүүлчийн хэсэг. (Тулаан илүү богино болно)¦Good. Now the last part. (The fight will be shorter)') : b('Хангалттай. Сүүлчийн хэсэг рүү.¦That will do. On to the last part.')); start(w, p, e, id, [id]); })()); return; } if (score) { w.passed(p, e, 'lesson', score); w.talk(p, epilogue(w, p, id)); } else w.talk(p, (function* () { yield say(d.name, b('Хараахан болоогүй. Дахиад оролдож болно, эсвэл тулааны замыг сонго.¦Not yet. You can try again, or choose the way of the challenge.')); })()); });
  if (c === 0) { if (pre && !won) yield* lesson(); else start(w, p, e, id, [id]); } else if (les && c === 1) yield* lesson(); else if (pickd === 'Talk for a while') yield* chat(w, p, e); else if (pickd?.startsWith('Shagai')) yield* shagai(w, p, e); else if (pickd?.startsWith('What')) { yield say(d.name, `${d.passive.name}: ${d.passive.desc}`); yield say(d.name, `A hint: ${d.tip}`); yield* talkTo(w, p, e); }
}
function start(w: World, p: Ent, e: Ent, id: string, gs: string[], squad = false, duel = false) { p.ui = undefined; if (!w.begin(id, gs, { squad, duel })) w.toast(p, 'They are busy right now.'); void e; }

// ---- cleaning guardian ---------------------------------------------------------------------------
function* cleaner(w: World, p: Ent, e: Ent): Script {
  const P = p.prof!;
  if (P.uniform) {
    const c = yield say('Tsetseg', P.tasks.clean ? 'Indoor shoes, tidy collar. Keep it up.' : 'Indoor shoes! Finally. Want to help, or want to spar?', ...(P.tasks.clean ? [] : ['Help clean']), 'Spar with you', 'Goodbye'), o = P.tasks.clean ? (c as number) + 1 : c;
    if (o === 0) { yield tell('Tsetseg', 'Найман шалбааг, хорин таван секунд. Гүй, гэхдээ бүү халтираарай!¦Eight puddles, twenty-five seconds. Run, but do not slip!'); sweep(w, p, 8, 25, (ok) => w.talk(p, (function* () { if (ok) { P.tasks.clean = 1; P.flags.cleaner = 1; P.flags.care = Number(P.flags.care ?? 0) + 1; REP(P, 'cleaner', 2); P.coin += 50; gainXp(P, 70); w.refresh(p); yield tell('Tsetseg', 'Шал гялалзаж байна, чи ч бас. Энэ зоосыг ав. ...Би зөвхөн нэг удаа хэлнэ: баярлалаа.¦The floor shines, and so do you. Take these coins. ...I will say it only once: thank you.'); } else yield tell('Tsetseg', 'Хагас нь нойтон. Шүүр чамайг шүүж байна. Дахиад!¦Half of it is still wet. The broom is judging you. Again!'); })())); } else if (o === 1) start(w, p, e, 'cleaner', ['cleaner']); return;
  }
  const c = yield say('Tsetseg', 'Outdoor shoes on my clean floor. Explain yourself.', 'Sorry. I will clean it up', 'Face the inspection', 'Walk away');
  if (c === 0) { const ok = yield* quiz(w, p, 'clean', 'Tsetseg', 'Cleaning puzzle'); decide(P, true); if (ok) { REP(P, 'cleaner', 1); w.toast(p, 'She lends you spare slippers for now.', 0xa0f0d8); p.st = p.st.filter((s) => s.k !== 'cleanliness'); P.look = { ...P.look, shoes: 'indoor', outfit: P.look.outfit?.startsWith('indoor') ? P.look.outfit : 'indoor_navy' }; w.uniformCheck(p); } } else if (c === 1) start(w, p, e, 'cleaner', ['cleaner']); else { REP(P, 'cleaner', -1); decide(P, false); }
}
function* quiz(w: World, p: Ent, s: Subject, who: string, n: string): Generator<any, boolean, any> { const q = pick(s, tierOf(p.prof!), w.rnd, { mem: p.prof!.q, used: (QUSED.get(p) ?? QUSED.set(p, new Set()).get(p)!), drop: p.prof!.diff === 'story' ? 1 : 0 }), v = yield { k: 'quiz', who, q, n }, ok = isRight(q, v as number); w.scored(p, s, ok, q); return ok; }

// ---- counselors ------------------------------------------------------------------------------------
function counselAch(w: World, p: Ent) { if (COUNSEL.every((c) => p.prof!.tasks['task_' + c])) w.ach(p, 'counsel'); }
function* counselor(w: World, p: Ent, e: Ent, id: Counselor): Script {
  const P = p.prof!, key = 'task_' + id, irv = P.animal === 'irves' ? 1.5 : 1;
  const ok = function* (text: string): Script { P.tasks[key] = (P.tasks[key] ?? 0) + 1; REP(P, id, 2); decide(P, true); gainXp(P, 80 * irv); P.coin += Math.round(40 * irv); P.perm.mres = Math.min(60, (P.perm.mres ?? 0) + 3); w.status(p, 'calm', 60); w.refresh(p); w.ev('right', { to: p.pid, x: p.x, y: p.y }); counselAch(w, p); yield say(e.name, text + ' (+Mental Resistance, reputation)'); };
  const fail = function* (text: string): Script { REP(P, id, -1); decide(P, false); if (w.rnd() < 0.7) { yield say(e.name, text + ' Let us settle this another way.'); start(w, p, e, id, [id], false, true); } else yield say(e.name, text + ' I will let it go this once.'); };
  const offer = { erhme: 'Write me a short reflection. Ten to twenty words about a goal you have.', buyka: 'I have paperwork, a schedule and no time. Can you help?', sarnai: 'A parent needs a formal message. Can you put it together?' }[id];
  const c = yield say(e.name, P.tasks[key] ? 'Good to see you again. Shall we practise some more?' : offer, 'I will help', 'Can we just talk?', 'No, thank you', 'Challenge you to a duel');
  if (c === 3) { start(w, p, e, id, [id], false, true); return; }
  if (c === 2) { REP(P, id, P.tasks[key] ? 0 : -1); w.status(p, 'epDown', 25, 1); w.toast(p, 'You feel a little guilty: Energy recovers slowly for a while.', 0xd8c8f0); return; }
  if (c === 1) { const r = yield* quiz(w, p, 'comm', e.name, 'A conversation'); REP(P, id, r ? 1 : 0); if (r) { w.status(p, 'calm', 45); yield say(e.name, 'That was kind. Thank you.'); } else yield say(e.name, 'Hm. Think about how that sounds from my side.'); return; }
  const t0 = w.t;
  if (id === 'erhme') { const v = String(yield { k: 'text', who: 'Erhme', text: 'What is one goal you have this year, and what is your first step? (10 to 20 words)', min: 10, max: 20, limit: 150 }), ws = v.trim().split(/\s+/).filter(Boolean), uniq = new Set(ws.map((s) => s.toLowerCase())).size; if (w.t - t0 > 155) yield* fail('The moment passed.'); else if (ws.length >= 10 && ws.length <= 20 && uniq >= 7) yield* ok('Thank you for being honest with me, and with yourself.'); else yield* fail('You did not really answer.'); }
  else if (id === 'buyka') { const k = yield say('Buyka', 'Which one can you take?', 'Plan the day', 'Deliver this folder'); if (k === 1) { p.deliver = { to: 'davaa', t: 55, label: 'Bring the folder to Davaa (Y3)' }; w.toast(p, 'Bring the folder to Davaa in Y3 within 55 seconds!', 0xffe27a); return; } const items = ['Submit the form due at 9:00', 'Prepare for the 10:00 exam', 'Eat lunch', 'Finish homework due tomorrow', 'Tidy the desk drawer'], order = shuffle(items.map((_, i) => i), w.rnd), v = (yield { k: 'order', who: 'Buyka', text: 'Put today in a sensible order, most urgent first.', items: order.map((i) => items[i]), limit: 45 }) as number[]; const got = Array.isArray(v) ? v.map((i) => order[i]) : []; if (w.t - t0 > 60) yield* fail('Time is up!'); else if (got.every((x, i) => x === i) && got.length === 5) yield* ok('A day that works! You respect time.'); else yield* fail('Lunch before the exam? Really?'); }
  else { const items = ['Dear Mr. Bold,', 'I am writing about the meeting on Friday.', 'Could we please move it to 3 p.m.?', 'Thank you for your understanding.', 'Kind regards, Sarnai'], order = shuffle(items.map((_, i) => i), w.rnd), v = (yield { k: 'order', who: 'Sarnai', text: 'Arrange the formal message.', items: order.map((i) => items[i]), limit: 50 }) as number[]; const got = Array.isArray(v) ? v.map((i) => order[i]) : []; if (w.t - t0 > 60) yield* fail('The post has left.'); else if (got.length === 5 && got.every((x, i) => x === i)) yield* ok('Clear, polite, complete. Perfect.'); else yield* fail('It starts with goodbye?'); }
}
function shuffle<V>(a: V[], r: () => number) { do for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } while (a.every((v, i) => (v as unknown) === i)); return a; }

// ---- cafeteria and health --------------------------------------------------------------------------
const MEALS: [string, string, (w: World, p: Ent) => void][] = [['Buuz', 'HP regeneration and Physical Attack', (w, p) => { w.status(p, 'regen', 180, p.mhp * 0.006); w.status(p, 'atkUp', 180, 0.1); }], ['Tsuivan', 'Protection', (w, p) => w.status(p, 'defUp', 180, 0.12)], ['Suutei tsai', 'Movement speed and composure', (w, p) => { w.status(p, 'haste', 180, 0.1); w.status(p, 'calm', 120); }]];
function* cooks(w: World, p: Ent, e: Ent): Script {
  const P = p.prof!, r = P.rep.cooks, c = yield say(e.name, r < 0 ? 'You. Still no tray. The soup remembers.' : r >= 2 ? 'Our favourite student! Hungry?' : 'Line up, take a tray, say please. What do you need?', 'May I have a meal, please?', 'Can I help in the kitchen?', 'Grab food and run', 'Challenge the kitchen', 'Goodbye');
  if (c === 0) { if (r < 0) { w.status(p, 'tummy', 45, 1); decide(P, true); yield say(e.name, 'Today’s special: the Cursed Dumpling. Apologise by helping us, and it wears off.'); return; } const m = yield say(e.name, 'What will it be?', ...MEALS.map((x) => `${x[0]}: ${x[1]}`)); MEALS[(m as number) ?? 0]?.[2](w, p); w.status(p, 'meal', 180, 1); w.heal(p, p.mhp); w.toast(p, 'The meal stays with you through your next battles.', 0xffd08a); return; }
  if (c === 1) { const recipes = [['Buuz', ['Minced meat', 'Flour dough', 'Onion'], ['Chocolate', 'Toothpaste', 'Pencil']], ['Suutei tsai', ['Milk', 'Tea leaves', 'Salt'], ['Ketchup', 'Glue', 'Orange soda']], ['Tsuivan', ['Noodles', 'Mutton', 'Carrot'], ['Ice cream', 'Chalk', 'Candy']]] as const, q = recipes[Math.floor(w.rnd() * 3)], items = shuffle([...q[1], ...q[2]] as string[], w.rnd), t0 = w.t, v = (yield { k: 'match', who: e.name, text: `Pick the three ingredients for ${q[0]}.`, items, need: 3, limit: 25 }) as number[]; const ok = Array.isArray(v) && v.length === 3 && v.every((i) => (q[1] as readonly string[]).includes(items[i])) && w.t - t0 < 35; w.scored(p, 'food', ok); if (ok) { REP(P, 'cooks', 2); P.flags.cooks = 1; p.st = p.st.filter((s) => s.k !== 'tummy'); P.coin += 30; gainXp(P, 80); w.refresh(p); if (P.rep.cooks >= 2) w.ach(p, 'cooks'); yield say(e.name, 'Perfect! You have kitchen hands. Come eat any time.'); } else yield say(e.name, 'That is... creative. Wash your hands and try again.'); return; }
  if (c === 2) { REP(P, 'cooks', -2); decide(P, false); w.status(p, 'tummy', 40, 1); w.toast(p, 'You grabbed the enchanted one. Your stomach rumbles.', 0xb8c87a); return; } if (c === 3) start(w, p, e, 'cooks', ['cookA', 'cookB']);
}
function* nurse(w: World, p: Ent): Script { const P = p.prof!, c = yield say('Nomluun', 'I belong to no side. I look after whoever is hurt, teachers too.', 'Please check me', 'Will you help me in battle?', 'Goodbye'); if (c === 0) { w.cleanse(p); p.st = p.st.filter((s) => s.k !== 'tummy'); w.heal(p, p.mhp); w.status(p, 'calm', 60); yield say('Nomluun', 'Pulse fine, eyes bright. Drink water.'); } else if (c === 1) yield say('Nomluun', `If you are badly hurt, I will come. I have helped you ${P.help} time${P.help === 1 ? '' : 's'} so far. The first two are a promise; after that I go where I am needed most.`); }

// ---- Z2 and Z3 -------------------------------------------------------------------------------------
/** A randomly chosen puzzle: a memory path of lights, or a chest room where false chests drift. */
function expedition(w: World, p: Ent) {
  const P = p.prof!; if (P.flags.z2) { w.toast(p, 'You have already solved this expedition.'); return; } if (w.haz.some((h) => h.key === 'z2')) return; const r = w.f.rooms.find((q) => q.id === 'z2')!, gx = (i: number) => (r.x + 2.5 + (i % 4) * 3) * T, gy = (i: number) => (r.y + 4 + Math.floor(i / 4) * 3) * T, win = () => { P.flags.z2 = 1; w.ev('right', { to: p.pid, x: p.x, y: p.y }); const it = ['timeline_crystal', 'math_compass', 'knowledge_shard'][Math.floor(w.rnd() * 3)]; addItem(P, it); gainXp(P, 120); w.refresh(p); w.toast(p, `Expedition complete! ${ITEMS[it].name}`, 0xffd04a); w.onSave(p); };
  if (w.rnd() < 0.55) {
    const path: number[] = [Math.floor(w.rnd() * 4)]; while (path.length < 5) { const c = path[path.length - 1], n = [c + 1, c - 1, c + 4, c - 4].filter((k) => k >= 0 && k < 12 && !(c % 4 === 3 && k === c + 1) && !(c % 4 === 0 && k === c - 1) && !path.includes(k)); if (!n.length) break; path.push(n[Math.floor(w.rnd() * n.length)]); }
    w.toast(p, 'Memorise the path of lights, then walk it in order.', 0xa0f0d8); path.forEach((k, i) => w.hazard({ x: gx(k), y: gy(k), r: 34, team: 2, delay: 0.6 + i * 0.6, dur: 0.6, style: 'steady', col: 0xa0ffd8, key: 'z2' })); let i = 0, inside = -1, over = false;
    w.run(p, (function* () { yield 800 + path.length * 600; w.toast(p, 'Now walk!', 0xffe27a); const hs = Array.from({ length: 12 }, (_, k) => w.hazard({ x: gx(k), y: gy(k), r: 34, team: 2, delay: 0, dur: 25, style: 'memory', col: 0x8ab0f0, key: 'z2' })); for (let t = 0; t < 250 && !over; t++) { const k = hs.findIndex((h) => Math.hypot(h.x - p.x, h.y - p.y) < 30); if (k >= 0 && k !== inside) { inside = k; if (k === path[i]) { hs[k].col = 0xa0ffd8; hs[k].style = 'steady'; i++; w.ev('sfx', { s: 'ask', to: p.pid }); if (i === path.length) { over = true; win(); } } else if (!path.slice(0, i).includes(k)) { over = true; w.ev('wrong', { to: p.pid, x: p.x, y: p.y }); w.toast(p, 'The path fades. Try again at the globe.', 0xffb0a0); } } yield 100; } for (const h of hs) h.t = 1e9; })());
  } else {
    const real = Math.floor(w.rnd() * 4); w.toast(p, 'Four chests drift. The true one never changes colour.', 0xa0f0d8); let over = false; const hs = [0, 1, 2, 3].map((k) => w.hazard({ x: gx(k * 2 + 1), y: gy(k * 2 + 1), r: 22, team: 2, delay: 0, dur: 30, style: k === real ? 'truechest' : 'falsechest', col: 0xffd04a, key: 'z2' }));
    w.run(p, (function* () { for (let t = 0; t < 900 && !over; t++) { hs.forEach((h, k) => { h.x = (r.x + r.w / 2) * T + Math.cos(t * 0.012 + k * 1.57) * 130; h.y = (r.y + 7.5) * T + Math.sin(t * 0.016 + k * 1.57) * 95; }); const k = hs.findIndex((h) => Math.hypot(h.x - p.x, h.y - p.y) < 24); if (k >= 0 && t > 30) { over = true; if (k === real) win(); else { w.ev('wrong', { to: p.pid, x: p.x, y: p.y }); w.toast(p, 'A false chest! It giggles and vanishes.', 0xffb0a0); w.ev('poof', { x: p.x, y: p.y, s: 'chest' }); } } yield 30; } for (const h of hs) h.t = 1e9; })());
  }
}
function* fortune(w: World, p: Ent): Script {
  const P = p.prof!; if (P.flags.z3) { yield say('Chamber of Fortune', 'The chamber is quiet. It only answers once per journey.'); return; } const c = yield say('Chamber of Fortune', 'Three pedestals. Choose one. The others close. Nothing here costs real money, or any coins.', 'A sure, ordinary reward', 'A difficult puzzle for a rare reward', 'A mystery chest', 'Leave');
  if (c === 3 || c === undefined) return; if (c === 0) { P.coin += 90; addItem(P, 'bandage', 2); yield say('Chamber of Fortune', '90 coins and two Herbal Teas.'); }
  else if (c === 1) { let ok = 0; for (const [i, s] of (['math', 'english', 'mind'] as Subject[]).entries()) if (yield* quiz(w, p, s, 'Chamber of Fortune', `Seal ${i + 1}/3`)) ok++; if (ok >= 2) { addItem(P, 'decision_crystal'); yield say('Chamber of Fortune', 'The seals open: a Decision-Making Crystal!'); } else { P.coin += 30; yield say('Chamber of Fortune', 'The seals hold. A few coins fall out in sympathy.'); } }
  else { const r = w.rnd(); if (r < 0.35) { addItem(P, 'mirror_pin'); yield say('Mystery Chest', 'A Mirror Pin, still warm.'); } else if (r < 0.65) { w.status(p, 'haste', 90, 0.25); P.coin += 60; yield say('Mystery Chest', 'A gust of lucky wind, and 60 coins.'); } else if (r < 0.85) { gainXp(P, 150); w.refresh(p); yield say('Mystery Chest', 'A book that reads itself to you. You feel wiser.'); } else { w.status(p, 'confuse', 6, 1); addItem(P, 'clearmind'); yield say('Mystery Chest', 'Dizzying perfume! ...and some incense to fix it.'); } }
  P.flags.z3 = 1; w.onSave(p);
}

// ---- shagai horse race -------------------------------------------------------------------------------
const SIDES = ['Horse', 'Sheep', 'Goat', 'Camel'];
/** Traditional part: throw ankle bones, each horse side moves your horse one step. The throw choices and the camel and sheep rules are this school's own variant. */
function* shagai(w: World, p: Ent, e: Ent): Script {
  let me = 0, foe = 0, roll: string[] = [], foeRoll: string[] = [], text = 'First to 8 steps wins. Every HORSE moves you one step (traditional). School variant: two CAMELS block the rival’s next step, three SHEEP let you move one.'; const toss = (n: number) => Array.from({ length: n }, () => SIDES[Math.floor(w.rnd() * 4)]), count = (r: string[], s: string) => r.filter((x) => x === s).length; let block = 0, foeBlock = 0;
  while (me < 8 && foe < 8) {
    const c = yield { k: 'shagai', me, foe, foeName: e.name, roll, foeRoll, text, opts: ['Steady throw (4 shagai)', 'Bold throw (6 shagai, no horse = back one)', 'Careful throw (3 shagai, any camel blocks)'] }; if (c === -1) return;
    roll = toss(c === 1 ? 6 : c === 2 ? 3 : 4); let step = count(roll, 'Horse') + (count(roll, 'Sheep') >= 3 ? 1 : 0); if (c === 1 && !count(roll, 'Horse')) step = -1; if (step > 0 && foeBlock) { step--; foeBlock = 0; } if (count(roll, 'Camel') >= (c === 2 ? 1 : 2)) block = 1; me = Math.max(0, Math.min(8, me + step)); text = `You move ${step >= 0 ? `${step} step${step === 1 ? '' : 's'}` : 'back one'}${block ? ' and block the rival' : ''}.`; w.ev('sfx', { s: 'shagai', to: p.pid }); if (me >= 8) break;
    const behind = me - foe >= 2, fc = behind ? 6 : 4; foeRoll = toss(fc); let fs = count(foeRoll, 'Horse') + (count(foeRoll, 'Sheep') >= 3 ? 1 : 0); if (fc === 6 && !count(foeRoll, 'Horse')) fs = -1; if (fs > 0 && block) fs--; block = 0; if (count(foeRoll, 'Camel') >= 2) foeBlock = 1; foe = Math.max(0, Math.min(8, foe + fs)); text += ` ${e.name} moves ${fs >= 0 ? fs : 'back one'}.`;
  }
  const win = me >= 8; yield { k: 'shagai', me, foe, foeName: e.name, roll, foeRoll, text: win ? 'Your horse crosses the line first! Khuvizaya bows.' : `${e.name} wins the race. The bones will fall differently next time.`, opts: ['Finish'] };
  const P = p.prof!, rec = (P.done.khuvizaya ??= { wins: 0, tries: 0, best: 0 }); rec.tries++; if (win) { const enc: Enc = { id: 'khuvizaya', gs: [e], who: new Set([p]), room: w.arenaFor(e.x, e.y), t: 0, over: 1, won: true, n: 1, dmgTaken: new Map(), asks: 0, helpUsed: true, foeHelp: true, gravity: 1, used: new Set(), squad: false, duel: false, startHp: 0, hits: {}, dodges: 0, wrong: 0, right: 0, final: 0 }; w.reward(p, enc, 'shagai'); w.ev('win', { s: e.name, id: e.id }); }
}

// ---- graduation --------------------------------------------------------------------------------------
function* ceremony(w: World, p: Ent): Script {
  const P = p.prof!; yield* lines([['Oga', 'Захирлын тамга. Наашаа. ...Жинхэнэ бэх. Жинхэнэ гарын үсэг.¦The Principal’s Seal. Hand it over, please. ...Real ink. Real signature.'], ['Oga', `Өргөө: шалгав. Сорилт: шалгав. Гарын үсэг: шалгав. Төгссөн өдөр: ӨНӨӨДӨР, 9:00. ...Энэ удаад болчихсон байна.¦House: checked. Trials: checked. Signature: checked. Date of graduation: TODAY, 9:00. ...And this time it has actually happened.`]]); P.grade = grade(P); yield { k: 'grade' };
  const c = yield say('Oga', `Final grade: ${P.grade.letter} (${P.grade.total}/100). Shall I make it official?`, 'Crown me', 'I want to improve my grade first'); if (c !== 0) { yield say('Oga', 'Sensible. Replay any guardian, then come back.'); return; }
  P.crown = `${HOUSES[P.animal].house}|${P.grade.letter}|${P.ach.length}`; if (!P.owned.includes('crown')) P.owned.push('crown'); P.look = { ...P.look, hat: 'crown' }; w.ach(p, 'crown'); if (P.grade.total >= 95) w.ach(p, 'splus'); w.ev('crown', { to: p.pid, x: p.x, y: p.y }); w.onSave(p); yield { k: 'crown' }; yield* lines(farewell); yield { k: 'photo', end: P.endings[P.endings.length - 1] ?? 'leader', last: Number(P.flags.last ?? 1) };
}

/** After a won encounter: choose a lesson if this teacher offers one. */
export function* epilogue(w: World, p: Ent, _id: string): Script {
  for (; p.data.boon > 0; ) { p.data.boon--; const ids = w.lessons(p); if (ids.length) { const c = yield { k: 'boon', ids }, b = ids[c as number] ?? ids[0]; p.prof!.boons.push(b); w.refresh(p); w.ev('level', { x: p.x, y: p.y, id: p.id }); w.onSave(p); } }
}

/** Teachers stay after the encounter. What they say depends on what happened between you. */
function* chat(w: World, p: Ent, e: Ent): Script {
  const P = p.prof!, id = e.def!.id, r = P.done[id], l = AFTER[id] ?? [], mem: string[] = [], ed: [number, number] | undefined = P.edu[id === 'sanchir' ? 'math' : 'ict'];
  if (r?.how === 'lesson') mem.push('Чи надтай тулаагүй. Сонссон. Үүнийг цөөхөн хүн хийдэг.¦You did not fight me. You listened. Very few people do that.'); else if (r?.tries >= 4) mem.push(`Чи ${r.tries} удаа ирсэн. Авьяастай сурагчид нэг удаа ирээд явдаг. Би чам шиг хүмүүсийг илүү санадаг.¦You came ${r.tries} times. Talented students come once and leave. I remember people like you better.`); else if (r?.best >= 95) mem.push('Тэр тулааныг чинь би одоо ч бодож байна. Бараг алдаагүй байсан.¦I still think about that match. It was almost flawless.');
  if (id === 'sanchir' && ed && ed[1] >= 10) mem.push(`Чиний зөв хариултын хувь: ${Math.round((ed[0] / ed[1]) * 100)}. Би тоог үнэлдэггүй. Өөрчлөлтийг нь үнэлдэг.¦Your accuracy is ${Math.round((ed[0] / ed[1]) * 100)} percent. I do not grade the number. I grade the change.`); if (id === 'sobo' && ed && ed[1] - ed[0] >= 3) mem.push(`Бүртгэлд чиний ${ed[1] - ed[0]} алдаа байна. Гоё. Алдаагүй бүртгэл гэдэг хэн ч оролдоогүй гэсэн үг.¦The log shows ${ed[1] - ed[0]} of your errors. Good. A log without errors means nobody tried anything.`); if (id === 'khuvizaya' && r?.how === 'shagai') mem.push('Тэр шагай одоо ч морь тал руугаа унасаар. Чиний аз үлдчихсэн бололтой.¦Those bones still keep landing on horse. I think you left some luck behind.'); if (id === 'jack' && P.flags.ankle === 1) mem.push('Чи Тэргэлийг босгосныг би харсан. ТЭР бол миний хамгийн дуртай дасгал!¦I saw you help Tergel up. THAT is my favourite exercise!'); if (id === 'oga' && P.lore.includes('frag1')) mem.push('Урагдсан хуудсыг наачихсан. Наалт нь стандартын бус. Би нүдээ аньсан.¦I taped the torn page back in. Non-standard tape. I looked away.'); if (id === 'anarod' && P.flags.fear) mem.push('Чиний өгсөн нэрийг би хадгалж байгаа. Тэр өдөр бүр жаахан жижгэрч байна.¦I still keep the name you gave me. It gets a little smaller every day.');
  const all = [...mem, ...l.slice(1)]; const n = (p.data['after_' + id] = (p.data['after_' + id] ?? -1) + 1); yield tell(e.name, all[n % all.length]); void w;
}
