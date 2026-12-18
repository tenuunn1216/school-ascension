/** Starts the game and connects the parts: session (what happens), scene (what you see), HUD, sound and input. */
import '@fontsource/pixelify-sans/latin-400.css'; import '@fontsource/pixelify-sans/latin-500.css'; import '@fontsource/pixelify-sans/cyrillic-400.css'; import '@fontsource/nunito-sans/latin-600.css'; import '@fontsource/nunito-sans/latin-700.css'; import '@fontsource/nunito-sans/latin-800.css'; import '@fontsource/nunito-sans/cyrillic-600.css'; import '@fontsource/nunito-sans/cyrillic-700.css'; import '@fontsource/nunito-sans/cyrillic-800.css'; import '@fontsource/nunito-sans/cyrillic-ext-600.css'; import '@fontsource/nunito-sans/cyrillic-ext-700.css'; import '@fontsource/nunito-sans/cyrillic-ext-800.css'; import '@fontsource/noto-sans-mongolian/mongolian-400.css';
import './ui/style.css';
import { WorldScene, startPhaser } from './render/scene.ts';
import { LocalSession } from './net/session.ts';
import type { Session } from './net/session.ts';
import { NetSession } from './net/client.ts';
import { Controls } from './input.ts';
import { Hud } from './ui/hud.ts';
import { closeScreen, onSettings, screen, screenOpen, showPause, showTitle } from './ui/menus.ts';
import { modalKey, modalOpen, syncModal } from './ui/modals.ts';
import { bookOpen, closeBook, toggleBook } from './ui/book.ts';
import { showLobby, roomPanel } from './ui/lobby.ts';
import { endParty, ivyLine, partying, result, showCodes, startParty, syncShow } from './ui/secret.ts';
import { btn, h, hex, time } from './ui/dom.ts';
import { sound } from './audio/sound.ts';
import { loadSaves, newId, settings, store } from './save.ts';
import { FLOORS } from './data/floors.ts';
import { HOUSES } from './data/houses.ts';
import { GUARDIANS } from './sim/guardians/index.ts';
import { grade, newGamePlus, newProfile } from './sim/profile.ts';
import type { Ev } from './sim/world.ts'; import { World } from './sim/world.ts';
import { animalUrl } from './render/textures.ts';
import { b, ENDINGS as STORY } from './data/plot.ts';
import { getLang, T } from './lang.ts';

const scene = new WorldScene(), host = document.getElementById('game')!, game = startPhaser(host, scene), ctl = new Controls(host);
let S: Session | undefined, saveId = '', dirty = false, saveT = 0, floor = '', lastAnim = '', room: ReturnType<typeof roomPanel> | undefined, win = 0, ending: string | undefined;
const hud = new Hud(scene, { answer: (i) => answer(i), skill: (k, on) => { if (k === 'basic') on ? ctl.touchHold.add(k) : ctl.touchHold.delete(k); else if (on) ctl.tap.add(k); }, item: (id) => S?.send({ c: 'use', id }), interact: (on) => { if (on) { ctl.touchHold.add('f'); if (S?.view?.me.near) ctl.interactTap = true; } else ctl.touchHold.delete('f'); }, book: (t) => S && toggleBook(t, S, hud), pause: () => pause(), codes: () => codes(), stick: (x, y) => { ctl.stick = [x, y]; } });
hud.show(false);
const answer = (i: number) => { const a = S?.view?.me.ask; if (a && !a.pads && i < a.o.length) S!.send({ c: 'answer', id: a.id, i }); };
const isTouch = () => settings.touch === 'on' || (settings.touch === 'auto' && matchMedia('(pointer: coarse)').matches);
function apply() { sound.vol = { master: settings.master, music: settings.music, sfx: settings.sfx }; sound.apply(); scene.opt = { shake: settings.shake, calm: settings.calm, numbers: settings.numbers, light: settings.light, shapes: settings.shapes, guide: settings.guide }; hud.refreshKeys(); document.documentElement.classList.toggle('big', settings.big); document.documentElement.lang = getLang(); hud.setTouch(isTouch()); }
onSettings(apply); apply(); ctl.onTouch = () => { if (settings.touch === 'auto' && !hud.touch) hud.setTouch(true); };

function save() { if (S && saveId) store(saveId, S.prof); dirty = false; saveT = 0; }
function play(s: Session, id: string) { closeScreen(); S = s; saveId = id; floor = ''; lastAnim = ''; win = 0; ending = undefined; s.onSave = () => { dirty = true; }; ctl.release(); hud.show(true); hud.setTouch(isTouch()); save(); if (s instanceof NetSession) { room = roomPanel(s); hud.root.append(room.el); s.onRoom = () => room?.draw(); s.onState = (st, m) => { if (st === 'lost') hud.toast('Connection lost. Trying again...', 0xffb0a0); else if (st === 'on') hud.toast('Connected', 0xa0f0d8); else if (st === 'closed') { quit(); showLobby(title, joined, m); } }; hud.toast(`Room code: ${s.code}. Share it with your friends.`, 0xffe27a); } }
function quit() { save(); S?.close(); S = undefined; closeBook(); document.getElementById('modal')?.remove(); hud.show(false); endParty(); room?.el.remove(); room = undefined; scene.clear(); ctl.release(); }
function title() { if (S) quit(); showTitle({ start: (p) => play(new LocalSession(p), newId()), resume: (id) => { const s = loadSaves().find((x) => x.id === id); if (s) play(new LocalSession(s.prof), id); }, multi: () => showLobby(title, joined) }); }
const joined = (s: NetSession, id?: string) => play(s, id || newId());
/** Open at any moment: walking, fighting or in the middle of a conversation. */
function codes() { if (!S || ending) return; sound.play('open'); closeBook(); ctl.release(); showCodes((s) => S?.send({ c: 'code', s }), () => { closeScreen(); sound.play('close'); }); }
function pause() { if (!S || screenOpen()) return; sound.play('open'); closeBook(); ctl.release(); const s = S; showPause({ resume: () => { closeScreen(); sound.play('close'); }, book: (t) => toggleBook(t, s, hud), title, codes, giveup: s.view?.enc && !s.view.enc.over && s.view.enc.n === 1 && !s.view.enc.pvp ? () => s.send({ c: 'giveup' }) : undefined, room: s instanceof NetSession ? s.code : undefined, ngp: s instanceof LocalSession && s.prof.crown ? () => { const p = newGamePlus(s.prof); if (!p.ach.includes('ngp')) p.ach.push('ngp'); play(new LocalSession(p), saveId); } : undefined }); }

ctl.blocked = () => !S || screenOpen() || modalOpen() || bookOpen() || !!ending;
ctl.onKey = (code, key, act) => {
  if (!S) return false; if (screenOpen()) { if (code === 'Escape' && !ending) { closeScreen(); return true; } return false; }
  if (modalOpen()) return modalKey(key); const n = '1234'.indexOf(key); if (n >= 0 && S.view?.me.ask) { answer(n); return true; }
  if (act === 'next' && S.view?.enc && !S.view.enc.over) { ctl.tg.next(S.view); sound.play('ui'); return true; } if (act === 'lock') { const on = ctl.tg.toggle(); sound.play('ui'); hud.toast(on ? 'Lock-on: on' : 'Lock-on: off', 0xffe27a); return true; }
  const tab = act && ({ next: 'student', bag: 'bag', map: 'map', journal: 'journal' } as Record<string, string>)[act]; if (tab) { ctl.release(); toggleBook(tab, S, hud); return true; } if (code === 'Escape') { if (bookOpen()) closeBook(); else pause(); return true; } const it = act && ({ item1: 'bandage', item2: 'battery', item3: 'clearmind' } as Record<string, string>)[act]; if (it && !bookOpen()) { S.send({ c: 'use', id: it }); return true; } return false;
};
addEventListener('pointerdown', () => sound.start(), true); addEventListener('keydown', () => sound.start(), true); document.addEventListener('visibilitychange', () => { if (document.hidden) { if (S) save(); if (sound.ctx) void sound.ctx.suspend(); } else if (sound.ctx) void sound.ctx.resume(); }); addEventListener('pagehide', () => { if (S) save(); });

const ENDINGS: Record<string, string> = { 'The Perfect Student': 'Every door, every question, every promise. The teachers stand up when you walk past, and you still hold the door for the first graders.', 'The Heart of the School': 'They will not remember every fight you won. They will remember that you stopped to help, and that you came when you said you would.', 'Strength Alone': 'You reached the top faster than anyone. It is quiet up here. Urnukh leaves one question on the board: who would you bring with you next time?', 'A Student Who Grew': 'You were not the best on the first day. You were better every day after it. That is the whole lesson.' };
function showEnding(s: string) {
  const P = S!.prof, H = HOUSES[P.animal], N = STORY[s], gr = grade(P); ending = s; sound.music('victory'); const close = () => { ending = undefined; closeScreen(); sound.play('ui'); win = 0; };
  const facts: [string, string][] = [[b('Сурагч¦Student'), `${P.name}, ${H.house}`], [b('Багш нарыг давсан¦Teachers passed'), String(Object.keys(GUARDIANS).filter((g) => P.done[g]?.wins).length)], [b('Тулаангүйгээр¦Without a fight'), String(Object.values(P.done).filter((d) => d.how).length)], [b('Олсон тэмдэглэл¦Notes found'), String(P.lore.length)], [b('Тэргэл¦Tergel'), Number(P.flags.rv ?? 0) >= 3 ? b('Найз¦A friend') : b('Өрсөлдөгч¦A rival')], [b('Цаг¦Time'), time(P.time)], [b('Одоогийн дүн¦Grade so far'), `${gr.letter} (${gr.total} / 100)`]];
  screen().append(h('div', { class: 'page veil ending' }, h('div', { class: 'sheet mid', style: { textAlign: 'center' } }, h('p', { class: 'clock' }, '9:00'), h('h2', {}, N ? b(N.t) : s), h('img', { class: 'px', src: animalUrl(P.animal, P.look), alt: H.species, style: { width: '160px', height: '160px' } }), h('p', { class: 'line1' }, N ? b(N.s) : ENDINGS[s] ?? ''), h('div', { class: 'frame paper card list', style: { maxWidth: '430px', margin: '0 auto 1em', textAlign: 'left' } }, facts.map(([a, c]) => h('div', { class: 'line' }, a, h('b', { class: 'r' }, c)))), h('p', { style: { marginBottom: '1em' } }, b('Захирлын тамга цүнхэнд чинь байна. Ога 1-р давхарт хүлээж байна.¦The Principal’s Seal is in your bag. Oga is waiting on Floor 1.')), h('div', { class: 'row', style: { justifyContent: 'center', gap: '10px', flexWrap: 'wrap' } }, S!.prof.crown ? null : btn(b('Ога дээр очих¦Go to Oga'), () => { close(); S?.send({ c: 'warp', floor: 'F1' }); }, 'gold center'), btn(b('Энд үлдэх¦Stay here'), close, 'center')))));
}
/** One event from the simulation: sound, message and banner. The scene draws the particles itself. */
function react(e: Ev) {
  const v = S!.view!, me = v.ents.find((x) => x.id === v.me.id), pan = e.x !== undefined && me ? Math.max(-0.8, Math.min(0.8, (e.x - me.x) / 320)) : 0, p = (n: string, k = 1) => sound.play(n, pan, k); scene.event(e);
  switch (e.e) {
    case 'hit': if (e.id === v.me.id) { p('hurt'); hud.hit(); } else p('hit-' + e.s, 0.6 + (e.v ?? 0) * 0.5); break; case 'sfx': p(e.s ?? ''); break; case 'toast': hud.toast(e.s ?? '', e.c); break; case 'say': hud.say(e.id ?? 0, e.s ?? ''); p('talk'); break;
    case 'boss': { const g = v.ents.find((x) => x.id === e.id), d = g && GUARDIANS[g.sp]; hud.announce(e.s ?? '', d && e.s === d.name ? d.title : 'Balsan, Muugii and Suuri together', d?.id === 'examiner' ? '#ffd04a' : '#ffd9a0'); p('boss'); closeBook(); break; }
    case 'phase': hud.announce(e.s ?? '', 'New phase', '#ff9aa8'); p('phase'); break; case 'ability': if (e.v === 2) { hud.announce(e.s ?? '', '', '#ffe27a', true); p('ult'); } else p('ability', 0.7); break; case 'cast': p('cast-' + e.s); break;
    case 'win': if (v.enc || v.me.ui || e.to) { hud.announce('Passed!', `${e.s} is satisfied`, '#a0f0c8'); sound.play('win'); win = 6; } break; case 'lose': hud.announce('Not this time', `${e.s} will wait for you`, '#ffb0a0'); sound.play('lose'); break; case 'level': sound.play('level'); if (!partying()) hud.announce(`Level ${e.v}`, 'Spend your skill point with Tab', '#ffe27a', true); break; case 'ach': sound.play('ach'); hud.toast(`Achievement: ${e.s}`, 0xffd04a); break;
    case 'right': case 'wrong': p(e.e); hud.feedback(e.e === 'right', e.s ?? '', e.d ?? '', !!e.v); break; case 'perfect': p('perfect'); break; case 'combo': p('combo'); break; case 'arena': if (e.s !== 'match') p('quake'); break; case 'ending': setTimeout(() => S && showEnding(e.s ?? ''), 900); break; case 'crown': sound.play('level'); sound.music('victory'); win = 30; break;
    case 'quest': hud.announce(b('Даалгавар биеллээ¦Quest complete'), `${T(e.s ?? '')}  ${T(e.d ?? '')}`, '#ffe27a', false); sound.play('quest'); break; case 'event': hud.announce(e.s ?? '', e.d ?? '', '#a0f0d8'); sound.play('ach'); break; case 'lore': sound.play(e.v ? 'ach' : 'page'); break;
    case 'code': result(!!e.v, e.s ?? '', closeScreen); break; case 'party': startParty(e.s ?? ''); sound.play('level'); closeBook(); break; case 'ivy': ivyLine(e); break; case 'ivyparty': sound.play('win'); sound.play('level'); break;
    case 'finalphase': hud.announce('The Final Lesson', '', '#ffe8a0'); break; case 'match': hud.announce(e.v === -1 ? 'A draw' : e.v === me?.tm ? 'Your team wins!' : 'The other team wins', e.s, '#ffe27a'); sound.play(e.v === me?.tm ? 'win' : 'lose'); break;
    case 'fx': { const n = { dash: 'dash', shieldup: 'shield', shieldbreak: 'break', revive: 'heal', item: 'heal', counter: 'break', finish: 'finish', react: 'quake', will: 'level', interrupt: 'break', vanish: 'dash' }[e.s ?? '']; if (n) p(n, 0.8); } break;
  }
}
scene.onTick = (dt) => {
  if (!S) { ctl.pollPad(() => {}); return; } const frozen = S instanceof LocalSession && (screenOpen() || bookOpen() || !!ending); if (S instanceof LocalSession) S.paused = frozen; ctl.pollPad(answer); if (S.view) S.input(ctl.read(S.view, scene)); S.step(dt); const v = S.view; if (!v) return;
  if (v.fl !== floor) { const F = FLOORS[v.fl]; if (floor) sound.play('stairs'); floor = v.fl; hud.announce(F.name, F.sub, '#fff3cf'); sound.play('bell'); }
  const evs = S.evs.splice(0); scene.draw(v, S.prof, frozen ? 0 : dt, ctl.aim); for (const e of evs) if (S) react(e); if (!S) return; syncModal(S); syncShow(v); hud.update(v, S.prof, frozen ? 0 : dt, modalOpen());
  const me = v.ents.find((e) => e.id === v.me.id); if (me) { const k = me.an + Math.floor(v.t - me.at + 0.5); if (k !== lastAnim) { lastAnim = k; if (me.an === 'basic' && me.at < 0.2) sound.play('basic'); else if (me.an === 'q' && me.at < 0.2) sound.play('cast-q'); } }
  if (win > 0) win -= dt; if (!ending) sound.music((v.show?.k === 'rite' && v.show.me) || v.me.ui?.k === 'ivy' ? 'ivy' : v.enc && !v.enc.over ? (v.enc.id === 'examiner' ? 'examiner' : v.enc.id === 'urnukh' ? 'final' : 'boss') : v.show?.k === 'party' ? 'party' : win > 0 ? 'victory' : FLOORS[v.fl].music); saveT += dt; if ((dirty && saveT > 3) || saveT > 15) save();
};
const boot = document.getElementById('boot'); Promise.all(['16px "Pixelify Sans"', '700 16px "Nunito Sans"'].map((f) => document.fonts.load(f)).concat(document.fonts.load('16px "Noto Sans Mongolian"', 'ᠠᠮᠣ'))).catch(() => []).then(() => { boot?.remove(); title(); });
if (import.meta.env.DEV) Object.assign(window, { SA: { scene, game, ctl, hud, sound, get S() { return S; }, play, LocalSession, newProfile, World, GUARDIANS } });
