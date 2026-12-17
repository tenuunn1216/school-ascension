/** Writes every picture of the game as PNG files into ./art: npm run art */
import { mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { savePng } from './png.ts';
import { Px } from '../src/art/px.ts';
import { ANIMAL_IDS, animalSheet } from '../src/art/animals.ts';
import { humanSheet } from '../src/art/humans.ts';
import { ADD_IDS, drawAdd, drawIcon, drawProp, drawShot, PROP_ART, SHOT_IDS, SKILL_ICONS } from '../src/art/things.ts';
import { LOOKS } from '../src/data/looks.ts';
import { ITEMS } from '../src/data/items.ts';
const dir = join(import.meta.dirname, '..', 'art') + '/', make = (d: string) => { mkdirSync(dir + d, { recursive: true }); return dir + d; }; let n = 0; const save = (f: string, p: Px) => { savePng(f + '.png', p); n++; };
const a = make('animals/'), h = make('staff/'), o = make('things/'), i = make('icons/');
for (const id of ANIMAL_IDS) { save(a + id, animalSheet(id)); save(a + id + '_uniform', animalSheet(id, { outfit: 'indoor_navy', shoes: 'indoor', scarf: 'red' })); }
for (const [id, l] of Object.entries(LOOKS)) save(h + id, humanSheet(l));
for (const id of Object.keys(PROP_ART)) save(`${o}prop_${id}`, drawProp(id)); for (const id of SHOT_IDS) save(`${o}shot_${id}`, drawShot(id));
for (const id of ADD_IDS) { const f = [0, 1, 2, 3].map((k) => drawAdd(id, k)), s = new Px(f[0].w * 4, f[0].h); f.forEach((p, k) => p.blit(s, k * p.w, 0)); save(`${o}summon_${id}`, s); }
for (const id of new Set([...Object.values(SKILL_ICONS).flat(), ...Object.values(ITEMS).map((t) => t.icon)])) save(i + id, drawIcon(id));
console.log(`${n} pictures written to ${dir}`);
