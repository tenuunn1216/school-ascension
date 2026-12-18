/**
 * The Final Examiner. Five papers, one hall, no cheat sheets.
 * Every attack is drawn on the floor before it lands, and every counter answers a habit the student can change.
 */
import { ab, TAU } from './def.ts';
import type { Gen, GDef } from './def.ts';
import type { Cast } from '../cast.ts';
import type { Ent } from '../world.ts';
import { b } from '../../data/plot.ts';

const GOLD = 0xffd04a, RED = 0xff5a6a, VIO = 0xb88aff, ICE = 0xbfeaff;
/** Warning times get shorter with every paper but never shorter than a person can react to. */
const tell = (c: Cast, s: number) => Math.max(0.48, s * (1 - 0.07 * c.ph));
const ms = (s: number) => s * 1000;

// ---- paper one: form ---------------------------------------------------------------------------
function* stamps(c: Cast): Gen { c.say(b('Маягт бүрийг ЗӨВ газарт нь!¦Every form in its proper place!')); for (let i = 0; i < 4 + (c.ph >> 1); i++) { c.anim('s1', 420); c.all((p) => { c.circle(p.x, p.y, 48, 1, { style: 'rejected', col: RED, delay: tell(c, 0.8), dt: 'know' }); c.circle(p.x + p.vx * 0.7, p.y + p.vy * 0.7, 40, 0.9, { style: 'stamp', col: GOLD, delay: tell(c, 1.05), dt: 'know' }); }); yield ms(tell(c, 0.62)); } yield 500; }
function* rulers(c: Cast): Gen { c.say(b('Шулуун зогс.¦Stand up straight.')); const L = Math.hypot(c.room.w, c.room.h), n = 5, o = c.R(TAU); for (let j = 0; j < 3; j++) { c.anim('s2', 500); for (let i = 0; i < n; i++) c.line(o + ((i + j * 0.5) / n) * TAU, L, 38, 1.05, { dt: 'phys', style: 'ruler', col: 0xffe08a, delay: tell(c, 0.95) }); yield ms(tell(c, 0.8)); } yield 450; }
function* bells(c: Cast): Gen { c.say(b('Хонх дуугарлаа.¦The bell has rung.')); c.anim('s1', 900); for (let i = 0; i < 3 + (c.ph > 2 ? 1 : 0); i++) { c.ring(c.me.x, c.me.y, 420, 1, { dt: 'psy', style: 'authority', col: GOLD, speed: 205, delay: 0.5, w: 20 }); yield ms(tell(c, 0.95)); } }
// ---- paper two: knowledge ----------------------------------------------------------------------
function* board(c: Cast): Gen { c.say(b('Цагаан нүдийг сонго. Дараа нь нөгөөг нь.¦Choose the empty square. Then the other one.')); const R = c.room, nx = Math.round(R.w / 92), ny = Math.round(R.h / 92), w = R.w / nx, h = R.h / ny, k = c.R() < 0.5 ? 0 : 1; for (let j = 0; j < 3 + (c.ph > 3 ? 1 : 0); j++) { c.anim('s2', 500); for (let y = 0; y < ny; y++) for (let x = 0; x < nx; x++) if ((x + y + j + k) % 2) c.box(R.x + (x + 0.5) * w, R.y + (y + 0.5) * h, w - 6, h - 6, 1.1, { style: 'grid', col: 0x8ab0ff, delay: tell(c, 1.15), dt: 'know' }); yield ms(tell(c, 1.15) + 0.25); } }
function* citations(c: Cast): Gen { c.say(b('Эх сурвалжаа иш тат!¦Cite your sources!')); for (let i = 0; i < 5; i++) { c.anim('basic', 300); c.burst(c.n(11), 150, 0.6, { off: i * 0.19, txts: ['?', '!', 'π', 'Σ', '√', '∞'], tex: 'glyph', r: 8, scale: 0.8, col: 0x8ad8ff, life: 4 }); if (i % 2) c.fan(3, 0.36, 235, 0.75, { tex: 'page', r: 9, dt: 'know' }); yield 430; } }
// ---- paper three: habit ------------------------------------------------------------------------
function* stillness(c: Cast): Gen {
  // Patience is the only right answer: whoever keeps hitting answers for it, whoever waits earns the opening.
  const m = c.me; c.say(b('Гурван секунд. Надад битгий хүр.¦Three seconds. Do not touch me.')); c.toast(b('ЗОГСОЖ ЧАДАХ УУ: бүү довтол!¦CAN YOU STOP: do not attack!'), RED); c.anim('defend', 3200); m.data.still = 0; c.zone(m.x, m.y, 46, 2.9, { style: 'reversal', col: RED, team: 2, delay: 0.7, follow: m }); yield 900; m.data.stillOn = 1;
  for (let i = 0; i < 12; i++) { if (m.data.still > 2) { m.data.stillOn = 0; c.say(b('Өөрийгөө барьж чадсангүй.¦You could not stop yourself.')); for (let j = 0; j < 2; j++) c.ring(m.x, m.y, 380, 1.25, { dt: 'true', style: 'reversal', col: RED, speed: 235, delay: 0.5 + j * 0.55 }); c.all((p) => c.circle(p.x, p.y, 60, 1.1, { dt: 'true', style: 'authority', col: RED, delay: 0.75 })); yield 1500; return; } yield 170; }
  m.data.stillOn = 0; c.say(b('...Тэвчээр. Үүнийг цөөхөн хүн сурдаг.¦...Patience. Few students ever learn that.')); c.open(3.2);
}
function* mirror(c: Cast): Gen { c.say(b('Чи өөрийгөө давж чадах уу?¦Can you pass yourself?')); c.anim('s1', 700); c.all((p) => { const n = c.n(2); for (let i = 0; i < n; i++) { const a = (i / n) * TAU + c.R(1), [x, y] = c.clampRoom(p.x + Math.cos(a) * 130, p.y + Math.sin(a) * 100, 30), e = c.summon(p.sprite, 1, { ai: 'decoy', hp: 0.012, k: 0.6, spd: 120, life: 14, at: [[x, y]], tint: VIO })[0]; if (e) e.data.mirror = 1; } }); yield 900; }
// ---- paper four: the eight Houses ----------------------------------------------------------------
const HOUSES8: [string, (c: Cast) => Gen][] = [
  ['ХАВТГАЙ¦HAWTGAI', function* (c) { for (let i = 0; i < 3; i++) { c.all((p) => c.zone(p.x, p.y, 70, 3.2, { k: 0.42, dt: 'elem', style: 'sandstorm', col: 0xd8b070, delay: tell(c, 0.95), tick: 0.5, st: [['slow', 0.7, 0.3]] })); yield 720; } }],
  ['ХАНДГАЙ¦KHANTGAI', function* (c) { for (let i = 0; i < 2; i++) { const a = c.aim(); c.look(a); c.line(a, 360, 56, 0.2, { style: 'arrow', col: 0xf0d8a8, delay: tell(c, 0.7) }); yield ms(tell(c, 0.7)); c.w.ev('shake', { v: 5 }); yield* c.dash(a, 340, 360, { k: 1.4, r: 34, kb: 320, stun: 0.3 }); yield 240; } }],
  ['БӨХӨН¦BUHU', function* (c) { const R = c.room; for (let j = 0; j < 3; j++) { const n = 9, gap = Math.floor(c.R(1, n - 2)), dir = j % 2; for (let i = 0; i < n; i++) if (i !== gap && i !== gap + 1) c.shot(dir ? Math.PI : 0, 215, 1, { x: dir ? R.x + R.w - 8 : R.x + 8, y: R.y + (R.h * (i + 0.5)) / n, dt: 'phys', tex: 'saiga', r: 13, life: 6, kb: 200 }); yield 1250; } }],
  ['ИРВЭС¦IRVES', function* (c) { for (let i = 0; i < 3; i++) { const p = c.one(c.foes().length ? c.foes() : [c.tgt]), a = Math.atan2(p.vy, p.vx) + Math.PI, [x, y] = c.clampRoom(p.x + Math.cos(a) * 52, p.y + Math.sin(a) * 44, 30); c.w.ev('fx', { s: 'vanish', x: c.me.x, y: c.me.y }); c.w.shift(c.me, x - c.me.x, y - c.me.y); c.w.ev('fx', { s: 'vanish', x: c.me.x, y: c.me.y }); c.look(c.aim(p)); c.anim('basic', 400); c.cone(c.aim(p), 112, 1.7, 1.25, { dt: 'phys', style: 'claw', col: ICE, delay: tell(c, 0.7), kb: 60 }); yield ms(tell(c, 0.7) + 0.24); } }],
  ['МАЗААЛАЙ¦MAZAALAI', function* (c) { c.anim('s2', 700); c.w.ev('shake', { v: 6 }); for (let i = 0; i < 3; i++) { c.circle(c.me.x, c.me.y, 84 + i * 62, 1.15, { dt: 'phys', style: 'quake', col: 0xd8a060, delay: tell(c, 0.8) + i * 0.16, kb: 240 }); yield 260; } yield ms(0.9); }],
  ['ЯНГИР¦YANGIR', function* (c) { for (let i = 0; i < 16; i++) { const p = c.one(c.foes().length ? c.foes() : [c.tgt]), t = i % 2 ? [p.x + c.R(-30, 30), p.y + c.R(-30, 30)] : c.spot(); c.circle(t[0], t[1], 40, 1, { dt: 'elem', style: 'rockfall', col: 0xb0a090, delay: tell(c, 0.85) }); yield 130; } yield 500; }],
  ['ЦАА БУГА¦TSAA BUGA', function* (c) { const R = c.room; for (let i = 0; i < 5; i++) c.box(R.x + R.w * ((i + 0.5) / 5), c.cy, R.w / 10, R.h, 0.5, { dt: 'elem', style: 'aurora', col: i % 2 ? 0x7af0b0 : 0x8a9aff, delay: tell(c, 1), dur: 2.2, tick: 0.55, st: [['freeze', 1.2, 0]] }); yield 1500; c.fan(7, 1.5, 180, 0.7, { dt: 'elem', tex: 'shard', col: ICE, r: 9 }); yield 900; }],
  ['ТОГОРУУ¦TSEN', function* (c) { for (let i = 0; i < 4; i++) { const p = c.tgt; yield* c.leap(p.x, p.y, 520, 80); c.circle(c.me.x, c.me.y, 58, 1.15, { dt: 'phys', style: 'dive', col: 0xd8e8ff, delay: tell(c, 0.55), kb: 180 }); c.burst(8, 190, 0.5, { tex: 'feather', r: 8, dt: 'elem', off: i * 0.2 }); yield ms(tell(c, 0.55) + 0.12); } }],
];
function* houses(c: Cast): Gen { const d = c.me.data, start = (d.house ?? Math.floor(c.R(8))), n = c.ph > 3 ? 3 : 2; for (let i = 0; i < n; i++) { const [name, run] = HOUSES8[(start + i * 3) % 8]; c.say(b(name)); c.w.ev('fx', { s: 'rune', x: c.me.x, y: c.me.y }); yield 240; yield* run(c); c.me.z = 0; } d.house = (start + n * 3) % 8; }
// ---- paper five: ascension -----------------------------------------------------------------------
function* beams(c: Cast): Gen { c.say(b('Гэрэл бүхнийг шалгана.¦The light examines everything.')); const L = Math.hypot(c.room.w, c.room.h), dir = c.R() < 0.5 ? 1 : -1, o = c.R(TAU); yield* c.leap(c.cx, c.cy, 450, 60); c.anim('ult', 3600); for (let i = 0; i < 18; i++) { for (let k = 0; k < 3; k++) c.line(o + (k / 3) * TAU + dir * i * 0.145, L, 26, 0.95, { x: c.cx, y: c.cy, dt: 'true', style: 'lightword', col: GOLD, delay: 0.62, dur: 0.16, kb: 20 }); if (i % 6 === 5) c.ring(c.cx, c.cy, 400, 0.8, { dt: 'psy', style: 'authority', col: VIO, speed: 175, delay: 0.5 }); yield 215; } yield 600; }
function* gravity(c: Cast): Gen { c.say(b('Дундаж руу татагдаж байна уу?¦Do you feel the pull of the average?')); yield* c.leap(c.cx, c.cy, 400, 50); c.anim('ult', 3200); c.zone(c.cx, c.cy, 330, 3.4, { style: 'gravity', col: 0x6a5ac8, pull: 62, delay: 0.6 }); for (let i = 0; i < 4; i++) { c.circle(c.cx, c.cy, 96 + (i % 2) * 40, 1.2, { dt: 'true', style: 'implode', col: VIO, delay: 0.95 }); c.burst(8, 135, 0.6, { off: i * 0.4, tex: 'atom', r: 8 }); yield 880; } }

/** One question on the floor of the hall, while the hall keeps examining. The right answer opens the Examiner. */
function* question(c: Cast): Gen {
  const s = c.one(['math', 'comm', 'dilemma', 'life'] as const), m = c.me, e = c.enc!, R = c.room; c.anim('ult', 1500); c.say(b('Эцсийн асуулт. Үргэлж эцсийнх.¦The final question. It is always the final one.')); let right = 0, wrong = 0;
  yield* c.pads(s, 'The Final Question', 8, { k: 1.5, dt: 'true', col: GOLD, good: () => right++, bad: () => wrong++, during: (i) => { if (i % 2 === 0) c.all((p) => c.circle(p.x, p.y, 34, 0.8, { style: 'glyphfall', col: GOLD, delay: 0.95 })); if (c.ph > 1 && i % 2) { const y = R.y + R.h * c.R(0.1, 0.9); c.box(c.cx, y, R.w, 34, 0.8, { style: 'binary', col: 0x2ee6a8, delay: 1.1, dt: 'digi' }); } if (c.ph > 2 && i === 3) c.ring(c.cx, R.y + 20, 460, 0.8, { style: 'echo', col: VIO, speed: 190, dt: 'psy' }); } });
  if (right > wrong) { c.say(b('...Зөв.¦...Correct.')); c.open(4.2); } else { c.say(b('Буруу. Хангалтгүй.¦Wrong. Unsatisfactory.')); c.w.shield(m, m.mhp * 0.03, 12); e.asks++; }
}
const PAPERS: ((c: Cast) => Gen)[][] = [[stamps, rulers, bells], [stamps, board, citations, rulers], [mirror, board, bells, citations], [houses, houses, board, rulers], [beams, gravity, houses, board, bells]];
/** A habit was noticed. Counters share one timer, so they can never pile up on one student. */
const counter = (c: Cast, p: Ent, why: string, fn: () => void) => { const d = c.me.data; if ((d.cnt ?? 0) > c.w.t || c.me.state === 'recover' || c.me.state === 'intro') return; d.cnt = c.w.t + 4.2 - c.ph * 0.35; c.w.toast(p, b(why), 0xffc08a); fn(); };
const turn = (line: string, style: string, o: (c: Cast) => void = () => {}) => ({ line: b(line), on: (c: Cast) => { c.me.data.haste = 0.07 * c.me.phase; c.me.data.spd = 0.06 * c.me.phase; c.me.data.stillOn = 0; c.arena(style, 9999); c.w.ev('shake', { v: 9 }); c.me.st = []; for (const p of c.enc!.who) if (!p.down) { c.w.heal(p, p.mhp * 0.12); p.ep = Math.min(p.s.ep, p.ep + 25); } o(c); } });

export const SECRET: GDef[] = [{
  id: 'examiner', name: 'THE FINAL EXAMINER', title: 'THE GOD OF ASCENSION', subject: 'Everything', floor: 'F4', diff: 12, hp: 110000, atk: 1150, defn: 60, mres: 60, spd: 104, range: 96, move: 'stalk', weight: 0.04, r: 17, role: 'secret',
  passive: { name: 'Nothing Goes Unnoticed', desc: 'It answers habits: one skill repeated, dodging in panic, hiding far away, standing still, reaching for an item.' }, tip: 'Change your rhythm. Wait when it waits. Answer when it asks.',
  hooks: {
    start(c) { c.arena('examhall', 9999); },
    saw(c, p, k) {
      const m = c.me; if (k === 'item') { counter(c, p, 'Шалгагч цүнхийг чинь харлаа!¦The Examiner saw you reach into your bag!', () => { c.circle(p.x, p.y, 66, 1, { style: 'rejected', col: RED, delay: 0.85 }); }); return; }
      if ((m.mem[p.pid + k] ?? 0) >= 3) { m.mem[p.pid + k] = 0; counter(c, p, 'Нэг чадварыг дахин дахин давтлаа: хуулав!¦The same skill again and again: copied!', () => { c.say(b('Би үүнийг аль хэдийн үнэлсэн.¦I have already graded that one.')); const a = Math.atan2(p.y - m.y, p.x - m.x); for (const o of [-0.5, 0, 0.5]) c.line(a + o, 420, 34, 1.15, { x: m.x, y: m.y, dt: 'know', style: 'mirrorray', col: VIO, delay: 0.75 }); }); }
    },
    dodged(c, p) { const d = p.data; if ((d.pdT ?? -9) < c.w.t - 5) { d.pdT = c.w.t; d.pdN = 0; } d.pdN = (d.pdN ?? 0) + 1; if (d.pdN >= 4) { d.pdN = 0; counter(c, p, 'Чи зөвхөн бултахад найдаж байна!¦You are leaning on your dodge!', () => { for (const t of [0.6, 1.05]) c.circle(p.x, p.y, 78, 0.95, { style: 'echo', col: GOLD, delay: t, dt: 'psy' }); }); } },
    hurt(c) { const d = c.me.data; if (d.stillOn) d.still = (d.still ?? 0) + 1; },
    tick(c, dt) {
      const m = c.me, d = m.data; if (c.enc!.t > 480 && !d.late) { d.late = 1; d.haste = 0.4; c.toast(b('ЦАГ ДУУСЛАА! Шалгагч яарч эхэллээ.¦TIME IS UP! The Examiner is in a hurry now.'), RED); }
      if (m.state === 'recover' || m.state === 'phase' || m.state === 'intro') return;
      c.all((p) => {
        const far = c.dist(p) > 235, still = Math.hypot(p.vx, p.vy) < 22; p.data.kite = far ? (p.data.kite ?? 0) + dt : Math.max(0, (p.data.kite ?? 0) - dt * 2); p.data.idle = still ? (p.data.idle ?? 0) + dt : 0;
        if (p.data.kite > 5.5) { p.data.kite = 0; counter(c, p, 'Холоос шалгалт өгөхгүй!¦No taking this exam from a distance!', () => { if (m.state === 'cast') { for (const t of [0.7, 1.2]) c.circle(p.x, p.y, 56, 0.95, { style: 'authority', col: VIO, delay: t }); return; } c.w.ev('fx', { s: 'vanish', x: m.x, y: m.y }); const a = Math.atan2(m.y - p.y, m.x - p.x), [x, y] = c.clampRoom(p.x + Math.cos(a) * 74, p.y + Math.sin(a) * 60, 30); c.w.shift(m, x - m.x, y - m.y); c.w.ev('fx', { s: 'vanish', x: m.x, y: m.y }); c.circle(m.x, m.y, 92, 1.05, { style: 'authority', col: VIO, delay: 0.75, kb: 200 }); }); }
        if (p.data.idle > 2.6) { p.data.idle = 0; counter(c, p, 'Хөдөлж бай!¦Keep moving!', () => c.circle(p.x, p.y, 54, 1, { style: 'bolt', col: 0xfff0a0, delay: 0.75, dt: 'elem' })); }
      });
      // In the last paper the margins of the page burn.
      if (c.ph >= 4) { d.edge = (d.edge ?? 0) - dt; if (d.edge <= 0) { d.edge = 6; const R = c.room, w = 40; for (const [x, y, W, H] of [[R.x + w / 2, c.cy, w, R.h], [R.x + R.w - w / 2, c.cy, w, R.h], [c.cx, R.y + w / 2, R.w, w], [c.cx, R.y + R.h - w / 2, R.w, w]]) c.box(x, y, W, H, 0.3, { style: 'heat', col: RED, delay: 1, dur: 4.9, tick: 0.6, dt: 'elem', kb: 0 }); } }
    },
  },
  basic: ab('The Red Pen', 'Corrections, up close and from afar', 1.15, function* (c) {
    const d = c.dist(); if (d < 130) { const n = c.ph > 1 ? 3 : 2; for (let i = 0; i < n; i++) { c.anim('basic', 340); const a = c.aim(c.tgt, 0.12); c.look(a); c.cone(a, 112, i === 2 ? 2.4 : 1.6, 0.95, { dt: 'phys', style: 'staffarc', col: RED, delay: i ? Math.max(0.42, tell(c, 0.5)) : tell(c, 0.6), kb: i === n - 1 ? 220 : 50 }); yield i ? 420 : 500; } } else { c.anim('basic', 320); c.fan(3 + (c.ph > 1 ? 2 : 0), 0.5, 255, 0.75, { tex: 'glyph', txt: '✗', r: 9, col: RED, dt: 'know' }); yield 340; if (c.ph > 2) c.shot(c.aim(c.tgt, 0.35), 310, 0.85, { tex: 'glyph', txt: '✗', r: 10, col: RED }); yield 200; }
  }, { rest: 0.45 }),
  s1: ab('The Examination Paper', 'A different paper for every part of the exam', 6, function* (c) { const l = PAPERS[Math.min(4, c.ph)], d = c.me.data; let i = Math.floor(c.R(l.length)); if (i === d.paper) i = (i + 1) % l.length; d.paper = i; yield* l[i](c); }, { rest: 0.95 }),
  s2: ab('The Test of Stillness', 'Stop attacking while it stands still', 17, stillness, { when: (c) => (c.ph >= 1 ? 1.1 : 0.35) }),
  ult: ab('The Final Question', 'Stand on the right answer', 27, question, { rest: 1.4 }),
  phases: [
    { at: 0.8, name: 'Paper Two: Knowledge', ...turn('Хэлбэр нь болж байна. Одоо агуулгыг үзье.¦Your form is adequate. Now, the content.', 'examhall') },
    { at: 0.6, name: 'Paper Three: Habit', ...turn('Чи гараараа тулалдаж байна. Би зуршилтай чинь тулалдъя.¦You fight with your hands. I will fight your habits.', 'mirrors', (c) => c.all((p) => { p.data.pdN = 0; })) },
    { at: 0.4, name: 'Paper Four: The Eight Houses', ...turn('Найман өргөө. Найман хариулт. Нэг сурагч.¦Eight Houses. Eight answers. One student.', 'eighthouses') },
    { at: 0.18, name: 'Paper Five: Ascension', ...turn('Хэн ч энэ хуудсанд хүрч байгаагүй. ...Надад харуул.¦Nobody has ever reached this page. ...Show me.', 'ascension') },
  ],
  lines: { intro: b('Нэрээ бич. Бусдыг нь би шалгана.¦Write your name. I will examine the rest.'), win: b('...Зуун оноо. Анх удаа.¦...Full marks. For the first time.'), lose: b('Шалгалт дууслаа. Дүн: ХАРААХАН БОЛООГҮЙ. Бэлтгэлээ базаагаад ирээрэй.¦Pens down. Grade: NOT YET. Come back when you are ready.') },
  xp: 4000, coin: 3000, loot: [], badge: 'Seal of Ivy League Ascension', perm: { hpP: 0.05, atkP: 0.05, knowP: 0.05, focusP: 0.05 },
}];
