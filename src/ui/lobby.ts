/** Multiplayer: create or join a room, see who is here, quick messages and the friendly team match. */
import { T } from '../lang.ts';
import { h, btn, clear, img } from './dom.ts';
import { closeScreen, page, screen, showCreate, ui } from './menus.ts';
import { HOUSES } from '../data/houses.ts';
import { FLOORS } from '../data/floors.ts';
import { loadSaves, saveSettings, settings } from '../save.ts';
import { NetSession, defaultServer } from '../net/client.ts';
import { CHAT, MAX_PLAYERS } from '../../shared/protocol.ts';
import type { Mode } from '../../shared/protocol.ts';
import type { Profile } from '../sim/types.ts';
import type { AnimalId } from '../art/animals.ts';
import { faceUrl } from '../render/textures.ts';
export function showLobby(back: () => void, go: (s: NetSession, saveId?: string) => void, note = '') {
  closeScreen(); const saves = loadSaves(); let pickd = saves[0]?.id ?? '', fresh: Profile | undefined; const code = h('input', { type: 'text', maxlength: 5, placeholder: 'ABCDE', 'aria-label': 'Room code', style: { textTransform: 'uppercase', width: '9em', letterSpacing: '.12em' } }), srv = h('input', { type: 'hidden', value: 'wss://school-ascension.onrender.com', 'aria-label': 'Server address' }), msg = h('p', { class: 'bad', role: 'alert' }, note), who = h('div', { class: 'seg' });
  const draw = () => clear(who, saves.slice(0, 12).map((s) => btn([img(faceUrl(s.prof.animal, s.prof.look)), h('span', {}, s.prof.name, h('br'), h('small', { class: 'dim' }, `${T(HOUSES[s.prof.animal].house)}, ${T(`Level ${s.prof.lvl}`)}`))], ui(() => { pickd = s.id; fresh = undefined; draw(); }), pickd === s.id && !fresh ? 'on' : '')), btn(fresh ? `New: ${fresh.name}` : 'New student', ui(() => showCreate(() => showLobby(back, go), (p) => { showLobby(back, go); setFresh(p); }, 'Use this student')), fresh ? 'on' : '')); setFresh = (p) => { fresh = p; pickd = ''; draw(); }; draw();
  const connect = (mode: Mode, c?: string) => { const prof = fresh ?? saves.find((s) => s.id === pickd)?.prof; if (!prof) { msg.textContent = 'Choose a student first.'; return; } const u = 'wss://school-ascension.onrender.com'; settings.server = u === defaultServer() ? '' : u; saveSettings(); msg.className = 'dim'; msg.textContent = 'Connecting...'; const s = new NetSession(u, structuredClone(prof), mode, c); s.onState = (st, m) => { if (st === 'on') go(s, fresh ? undefined : pickd); else if (st === 'closed') { msg.className = 'bad'; msg.textContent = m ?? 'Could not connect.'; } }; };
  screen().append(page('mid', 'Multiplayer', back, h('div', { class: 'frame paper card col' }, h('h3', {}, 'Your student'), who, msg, h('div', { class: 'two' }, h('div', { class: 'col' }, h('h3', {}, 'Join friends'), h('div', { class: 'row wrap' }, code, btn('Join', ui(() => { if (code.value.trim().length < 5) { msg.className = 'bad'; msg.textContent = 'A room code has five letters or numbers.'; return; } connect('coop', code.value.trim().toUpperCase()); }), 'gold'))), h('div', { class: 'col' }, h('h3', {}, 'New room'), btn('Climb the school together', ui(() => connect('coop')), 'gold'), btn('Friendly team match', ui(() => connect('match'))), h('small', { class: 'dim' }, `Up to ${MAX_PLAYERS} students. Share the code that appears.`))), h('label', { class: 'field', style: { display: 'none' } }, h('span', {}, 'Server address'), srv, h('small', { class: 'dim' }, 'On the host computer, run: npm run server. Others on the same network use ws:// followed by that computer’s address and :8787.')))));
}
let setFresh: (p: Profile) => void = () => {};
/** Small panel under the map while connected. */
export function roomPanel(s: NetSession): { el: HTMLElement; draw: () => void } {
  const el = h('div', { class: 'night frame room' }); let open = false;
  const draw = () => clear(el, h('div', { class: 'row' }, h('b', { class: 'grow' }, `Room ${s.code}`), h('small', { class: 'dim num' }, `${Math.round(s.ping)} ms`), btn(open ? 'Hide' : 'Open', () => { open = !open; draw(); }, 'ghost small')), !open ? null : h('div', { class: 'list' }, s.players.map((p) => h('div', { class: 'row', style: { opacity: p.on ? 1 : 0.5 } }, h('img', { class: 'px', alt: '', src: faceUrl(p.animal as AnimalId), style: { width: '26px' } }), h('span', { class: 'grow' }, `${p.name} ${p.lvl}`), h('small', {}, p.on ? (s.mode === 'match' ? `Team ${p.team + 1}` : FLOORS[p.floor]?.name ?? '') : 'Away'))), s.mode === 'match' && !s.playing ? h('div', { class: 'row wrap' }, btn('Switch team', () => s.tx({ t: 'team' }), 'small'), s.host === s.pid ? btn('Start', () => s.tx({ t: 'start' }), 'small gold') : h('small', {}, 'Waiting for the host')) : null, h('div', { class: 'seg' }, CHAT.map((c, i) => btn(c, () => s.tx({ t: 'say', n: i }), 'ghost small'))))); draw(); return { el, draw };
}
