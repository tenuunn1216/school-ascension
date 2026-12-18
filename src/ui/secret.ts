/** Secret Codes: the entry window, the celebration on screen, the cinematic lines and the pages of the admission letter. */
import { btn, clear, h, hex, img } from './dom.ts';
import type { Profile, UiReq } from '../sim/types.ts';
import type { View } from '../net/view.ts';
import type { Ev } from '../sim/world.ts';
import { getLang, T } from '../lang.ts';
import { b } from '../data/plot.ts';
import { closeScreen, page, screen } from './menus.ts';
import { sound } from '../audio/sound.ts';
import { BOSSES } from '../sim/codes.ts';
import { GUARDIANS } from '../sim/guardians/index.ts';
import { animalUrl, humanFace } from '../render/textures.ts';
import { standing, TITLES } from '../data/titles.ts';

// ---- entry window ---------------------------------------------------------------------------------
let out: HTMLElement | undefined, field: HTMLInputElement | undefined, go: HTMLButtonElement | undefined, wait = 0;
export function showCodes(send: (s: string) => void, back: () => void) {
  closeScreen(); const shut = () => { out = field = go = undefined; back(); };
  field = h('input', { type: 'text', maxlength: '40', autocomplete: 'off', autocapitalize: 'off', spellcheck: 'false', 'aria-label': 'Secret code', placeholder: 'Type a secret code' }) as HTMLInputElement; out = h('p', { class: 'codeout', role: 'status' }); go = h('button', { type: 'submit', class: 'btn gold' }, T('Redeem')) as HTMLButtonElement;
  const form = h('form', { class: 'codeform', onsubmit: (e: Event) => { e.preventDefault(); const s = field!.value; if (!s.trim()) { result(false, 'Invalid secret code.'); return; } go!.disabled = true; clearTimeout(wait); wait = window.setTimeout(() => { if (go) go.disabled = false; }, 2500); send(s); } }, field, go);
  screen().append(page('slim veil', 'Secret Codes', shut, h('div', { class: 'frame paper card' }, h('p', { style: { marginBottom: '.7em' } }, 'Somebody told you something? Type it here.'), form, out))); field.addEventListener('keydown', (e) => { if (e.code === 'Escape') { e.stopPropagation(); shut(); } }); setTimeout(() => field?.focus(), 30);
}
export function result(ok: boolean, s: string, done?: () => void) {
  if (!out || !field || !out.isConnected) return; clearTimeout(wait); if (go) go.disabled = false; out.className = 'codeout ' + (ok ? 'ok' : 'bad'); clear(out, s); sound.play(ok ? 'ach' : 'wrong'); if (ok) { out = field = go = undefined; setTimeout(() => done?.(), 650); return; }
  if (s === 'Invalid secret code.' && getLang() === 'mn') out.append(h('small', {}, 'Ийм нууц код байхгүй.')); field.select();
}

// ---- the Thirty Million Celebration -----------------------------------------------------------------
const root = () => document.getElementById('hud')!, calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
let party: HTMLElement | undefined;
export function startParty(by: string) {
  endParty(); const n = h('b', { class: 'num' }, '0'), list = h('div', { class: 'roll' }), joke = h('p', {}), box = h('div', { class: 'party' }, h('h2', {}, b('ГУЧИН САЯЫН БАЯР!¦THE THIRTY MILLION CELEBRATION!')), n, joke, list); party = box; root().append(box); const t0 = performance.now(), names = BOSSES.map((g) => GUARDIANS[g].name);
  const JOKES = [by ? `${by}: ${T(b('«30 сая!»¦"30 million!"'))}` : T(b('Хэн нэгэн «30 сая» гэж хэллээ!¦Somebody said "30 million"!')), T(b('Багш нар юу болсныг ойлгохгүй байна.¦The teachers have no idea what is happening.')), T(b('Хандгай сарны алхаа хийж байна. Хэн ч зогсоож чадахгүй.¦The moose is moonwalking. Nobody can stop it.')), T(b('Нэг ч цохилт хийгдээгүй. Бүгд ялагдсан.¦Not one punch was thrown. Everybody lost.'))];
  const iv = window.setInterval(() => {
    if (party !== box) { clearInterval(iv); return; } const t = (performance.now() - t0) / 1000, k = Math.min(1, t / 6); n.textContent = Math.round(30e6 * k ** 3).toLocaleString('en-US'); joke.textContent = JOKES[Math.min(3, Math.floor(t / 2.6))]; const want = Math.min(names.length, Math.floor((t - 0.8) * 4)); while (list.childElementCount < want) { const i = list.childElementCount; list.append(h('s', { style: { '--c': hex([0xff8ad0, 0xffe27a, 0x8ad8ff, 0xa0f0b0][i % 4]) } }, names[i])); sound.play('tick'); }
    if (t > 11 && !box.classList.contains('sum')) { box.classList.add('sum'); clear(box, h('h2', {}, b('БҮХ БАГШ ЯЛАГДЛАА!¦EVERY TEACHER DEFEATED!')), h('p', {}, b('Албан ёсны шалтгаан: хэт сайхан хөгжим.¦Official cause: the music was too good.')), h('p', { class: 'dim' }, b('Гэвч хэн нэгэн доод давхраас инээсэнгүй...¦But somewhere, someone did not laugh...'))); sound.play('win'); } if (t > 16) { clearInterval(iv); endParty(); }
  }, 90);
}
export const partying = () => !!party;
export function endParty() { party?.remove(); party = undefined; }

// ---- the ceremony -------------------------------------------------------------------------------------
let cine: HTMLElement | undefined;
export function ivyLine(e: Ev) {
  if (e.v === 4) { cine?.remove(); cine = undefined; return; } if (!cine?.isConnected) { cine = h('div', { class: 'cine' }); root().append(cine); }
  const line = h('div', { class: `cl l${e.v}` }, h('b', {}, e.s ?? ''), getLang() === 'mn' && e.d ? h('span', {}, e.d) : null); cine.replaceChildren(line); sound.play(['phase', 'surrender', 'quest', 'level'][e.v ?? 0] ?? 'quest');
}
/** Widescreen bars while the hall belongs to the ceremony; also cleans up if it ends early. */
export function syncShow(v: View) { const on = v.show?.k === 'rite' && !!v.show.me; root().classList.toggle('rite', on); if (cine) cine.style.visibility = v.me.ui ? 'hidden' : ''; if (!on && cine && v.show?.k !== 'rite') { cine.remove(); cine = undefined; } if (party && v.enc?.id === 'examiner') endParty(); }

// ---- the letter -----------------------------------------------------------------------------------------
const crest = (s = 96) => 'data:image/svg+xml,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="${s}" height="${s}" viewBox="0 0 96 96"><path d="M48 4 86 16v34c0 22-18 35-38 42C28 85 10 72 10 50V16z" fill="#1d4a36" stroke="#e9b93c" stroke-width="4"/><path d="M20 50h56M48 14v70" stroke="#e9b93c" stroke-width="3"/><path d="M22 24h20v18H22z" fill="#f4ecd8"/><path d="M32 24v18M26 29h3M35 29h4M26 34h3M35 34h4" stroke="#1d4a36" stroke-width="1.6"/><path d="M64 20l4 9 9 1-7 6 2 9-8-5-8 5 2-9-7-6 9-1z" fill="#e9b93c"/><path d="M28 78c-4-8-2-16 4-20 6 4 8 12 4 20" fill="#6ac08a"/><path d="M58 58h14v16H58z" fill="none" stroke="#f4ecd8" stroke-width="2.4"/><path d="M58 66h14" stroke="#f4ecd8" stroke-width="2"/></svg>`);
const confetti = (n: number) => h('div', { class: 'confetti', 'aria-hidden': 'true' }, Array.from({ length: calm() ? 0 : n }, (_, i) => h('i', { style: { left: `${(i * 37) % 100}%`, '--c': ['#ffd04a', '#ff8ad0', '#8ad8ff', '#a0f0b0', '#b88aff'][i % 5], '--d': `${2.6 + ((i * 7) % 20) / 8}s`, '--w': `${-((i * 13) % 40) / 10}s` } })));
export function ivyPage(box: HTMLElement, r: Extract<UiReq, { k: 'ivy' }>, P: Profile, next: () => void) {
  box.classList.add('wide', 'ivy');
  if (r.page === 'letter') box.append(h('div', { class: 'letter' }, h('img', { src: crest(), alt: '', width: '84', height: '84' }), h('h3', {}, r.uni), h('small', {}, b('Айви Лиг · Элсэлтийн алба¦Ivy League · Office of Admissions')), h('hr'), h('p', {}, b(`Эрхэм ${r.name},¦Dear ${r.name},`)), h('p', {}, b(`Таныг ${r.uni}-д бүрэн тэтгэлэгтэйгээр элсүүлэхээр болсныг дуулгахдаа баяртай байна.¦It is with the greatest pleasure that we offer you admission to ${r.uni}, with a full scholarship.`)), h('p', {}, b('Элсэлтийн хороо таны анкетыг нэг өгүүлбэр уншаад л зогссон: «Сүүлчийн Шалгагч түүнд зуун оноо өгсөн». Үүнээс өмнө ийм зүйл болж байгаагүй.¦The committee stopped reading your file after one sentence: "The Final Examiner gave this student full marks." It has never happened before.')), h('p', {}, b('Та найман өргөөнөөс суралцсан. Одоо бид танаас суралцахыг хүсэж байна.¦You have learned from eight Houses. Now we would like to learn from you.')), h('p', { class: 'sign' }, b('Хүндэтгэсэн, Элсэлтийн захирал¦With admiration, the Dean of Admissions')), h('small', { class: 'fict' }, b('Энэ тоглоомын ертөнцөд зохиосон их сургууль.¦A university invented for this game.'))), btn(b('Урилгыг хүлээж авах¦Accept the offer'), next, 'gold center'));
  else if (r.page === 'accept') { box.append(confetti(70), h('div', { class: 'accept' }, h('div', { class: 'bows' }, ['sanchir', 'urnukh', 'sobo'].map((g) => img(humanFace(g)))), h('div', { class: 'hero' }, h('i', { class: 'rays' }), h('img', { class: 'px', src: animalUrl(P.animal, { ...P.look, hat: 'laurel', outfit: 'ascendant', scarf: 'ivy' }), alt: '' })), h('div', { class: 'bows r' }, ['tuguldur', 'lhagva', 'khuvizaya'].map((g) => img(humanFace(g))))), h('h2', {}, b('ТЭНЦЛЭЭ!¦ACCEPTED!')), h('p', {}, b(`${r.name}, ${r.uni}-ийн шинэ оюутан. Найман өргөө босож алга ташиж байна.¦${r.name}, the newest student of ${r.uni}. Eight Houses are on their feet, applauding.`)), btn(b('Үргэлжлүүлэх¦Continue'), next, 'gold center')); }
  else {
    const n = h('b', { class: 'num big' }, r.from.toLocaleString('en-US')), st = h('p', {}, b(standing(r.from))), t0 = performance.now(), iv = window.setInterval(() => { if (!n.isConnected) { clearInterval(iv); return; } const k = Math.min(1, (performance.now() - t0) / 2600), v = Math.round(r.from + (r.to - r.from) * (1 - (1 - k) ** 3)); n.textContent = v.toLocaleString('en-US'); clear(st, b(standing(v))); if (k < 1 && Math.random() < 0.4) sound.play('tick'); if (k >= 1) clearInterval(iv); }, 50);
    const got: string[] = ['Цол: Айви Лигийн Өөдлөгч, Найман өргөөний эзэн, Сургуулийн домог¦Titles: Ivy League Ascendant, Sovereign of the Eight Houses, Legend of the Academy', 'Хувцас: Алтан титэм навч, Өөдлөгчийн хувцас, Айви ороолт¦Cosmetics: Golden Laurel, Ascendant Regalia, Ivy Scarf', 'Гэрэлт туяа: Алтан титэм навчаа өмс¦Golden aura: wear the Golden Laurel', 'Байнгын: эрүүл мэнд, довтолгоо, мэдлэг, төвлөрөл +5%¦Permanent: health, attack, knowledge and focus +5%', 'Тэмдэг: Айви Лигийн Өөдлөлтийн тамга¦Badge: Seal of Ivy League Ascension', 'Багш, сурагч бүр чамд шинэ үг хэлнэ¦Every teacher and student has something new to say to you'];
    box.append(h('h3', {}, b('Сургуулийн нэр хүнд¦Academy prestige')), h('div', { style: { textAlign: 'center' } }, n, st), h('div', { class: 'list' }, got.map((s) => h('div', { class: 'line' }, b(s)))), btn(b('Сургууль руугаа буцах¦Return to your school'), next, 'gold center'));
  }
}
/** Choose which earned title to wear. Only titles the student owns are ever shown. */
export function titlePicker(P: Profile, pick: (id: string) => void) { const l = Object.entries(TITLES).filter(([, t]) => t.ok(P)); return l.length ? h('div', { class: 'titles' }, h('h3', { style: { marginTop: '.8em' } }, b('Цол¦Title')), h('div', { class: 'seg' }, btn(b('Цолгүй¦None'), () => pick(''), `small ${P.title ? '' : 'on'}`), l.map(([id, t]) => btn(b(t.t), () => pick(id), `small ${P.title === id ? 'on' : ''}`, { title: T(b(t.s)) })))) : null; }
