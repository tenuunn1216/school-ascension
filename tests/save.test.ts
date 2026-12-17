/** Saves: a new student must never push an older one out (it happened once, at eight saves). */
import { test } from 'node:test'; import assert from 'node:assert/strict';
const box = new Map<string, string>(); Object.assign(globalThis, { localStorage: { getItem: (k: string) => box.get(k) ?? null, setItem: (k: string, v: string) => { box.set(k, v); } } });
const { loadSaves, removeSave, store } = await import('../src/save.ts'); const { newProfile } = await import('../src/sim/profile.ts');
test('thirty students are all kept, and only the chosen one is deleted', () => { for (let i = 0; i < 30; i++) store('s' + i, newProfile('Student ' + i, 'moose', 'fighter', 'normal')); assert.equal(loadSaves().length, 30); store('s3', newProfile('Again', 'moose', 'fighter', 'normal')); assert.equal(loadSaves().length, 30); removeSave('s7'); const l = loadSaves(); assert.equal(l.length, 29); assert.ok(!l.some((s) => s.id === 's7')); });
