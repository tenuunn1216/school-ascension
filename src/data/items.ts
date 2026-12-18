import type { Slot, Stats, ClassId } from '../sim/types.ts';
export type Rarity = 'Common' | 'Uncommon' | 'Rare' | 'Epic' | 'Legendary' | 'Mythic';
export const RARITY_COLOR: Record<Rarity, string> = { Common: '#c8c8d0', Uncommon: '#7ad08a', Rare: '#6ab0f0', Epic: '#c08af0', Legendary: '#f2b84a', Mythic: '#ff6a8a' };
export interface Item { name: string; rar: Rarity; slot?: Slot; icon: string; desc: string; st?: Partial<Stats>; use?: 'heal' | 'energy' | 'cleanse' | 'focus'; price?: number; fx?: string }
/** Gear trades one strength for another, so there is no single best set. */
export const ITEMS: Record<string, Item> = {
  notebook: { name: 'Worn Notebook', rar: 'Common', slot: 'weapon', icon: 'book', desc: 'Margins full of doodles.', st: { know: 4 }, price: 30 },
  penblade: { name: 'Magical Pen', rar: 'Common', slot: 'weapon', icon: 'pen', desc: 'Writes by itself when angry.', st: { atk: 4 }, price: 30 },
  guard_band: { name: 'Guardian Armband', rar: 'Uncommon', slot: 'armor', icon: 'band', desc: 'From the entrance trial.', st: { def: 12, hp: 25 } },
  knowledge_shard: { name: 'Beginner Knowledge Crystal', rar: 'Uncommon', slot: 'charm', icon: 'crystal', desc: 'Hums when you are right.', st: { know: 5, focus: 4 } },
  admin_seal: { name: 'Administrative Seal', rar: 'Uncommon', slot: 'charm', icon: 'seal', desc: 'Opens doors and patience.', st: { mres: 14, cdr: 0.04 } },
  ath_shoes: { name: 'Athletic Shoes', rar: 'Rare', slot: 'shoes', icon: 'shoe', desc: 'Faster, but thin soles.', st: { spdP: 0.12, sta: 20, def: -6 } },
  heavy_boots: { name: 'Felt Gutal', rar: 'Uncommon', slot: 'shoes', icon: 'shoe', desc: 'Warm, solid, slow.', st: { def: 18, hp: 40, spdP: -0.04 }, price: 90 },
  gym_uniform: { name: 'Gym Uniform', rar: 'Uncommon', slot: 'armor', icon: 'shirt', desc: 'Light and quick.', st: { aspd: 0.12, sta: 15, mres: -5 } },
  climate_compass: { name: 'Climate Compass', rar: 'Rare', slot: 'charm', icon: 'compass', desc: 'Points to comfortable weather.', st: { elemRes: 0.14, spdP: 0.04 } },
  vocab_crystal: { name: 'Vocabulary Crystal', rar: 'Rare', slot: 'charm', icon: 'crystal', desc: 'Says the word you forgot.', st: { focus: 10, know: 6 } },
  math_compass: { name: 'Mathematical Compass', rar: 'Rare', slot: 'weapon', icon: 'compass', desc: 'Draws perfect arcs of damage.', st: { atk: 8, crit: 0.08, know: -3 }, price: 220 },
  scholar_quill: { name: "Scholar's Quill", rar: 'Rare', slot: 'weapon', icon: 'pen', desc: 'Heavy with ideas.', st: { know: 14, aspd: -0.06 }, price: 220 },
  mirror_pin: { name: 'Mirror Pin', rar: 'Rare', slot: 'charm', icon: 'mirror', desc: 'Shows you calm.', st: { mres: 26, focus: 8 } },
  vector_crystal: { name: 'Vector Crystal', rar: 'Epic', slot: 'weapon', icon: 'crystal', desc: 'Momentum made solid.', st: { atk: 12, spdP: 0.06 } },
  decision_crystal: { name: 'Decision-Making Crystal', rar: 'Epic', slot: 'charm', icon: 'crystal', desc: 'Restrictions slide off.', st: { sres: 0.22, cdr: 0.05 } },
  timeline_crystal: { name: 'Timeline Crystal', rar: 'Epic', slot: 'charm', icon: 'crystal', desc: 'A second earlier, always.', st: { cdr: 0.12, hp: -20 } },
  clarity_crystal: { name: 'Mental Clarity Crystal', rar: 'Epic', slot: 'charm', icon: 'crystal', desc: 'Dreams lose their grip.', st: { focus: 16, mres: 18 } },
  script_scroll: { name: 'Ancient Script Scroll', rar: 'Epic', slot: 'weapon', icon: 'scroll', desc: 'The words rise when read.', st: { know: 18, shieldP: 0.15 } },
  manuscript: { name: 'Literary Manuscript', rar: 'Epic', slot: 'armor', icon: 'scroll', desc: 'Pages as armour.', st: { mres: 24, know: 8, def: 8 } },
  golden_shagai: { name: 'Golden Shagai', rar: 'Epic', slot: 'charm', icon: 'shagai', desc: 'Lands horse side up, often.', st: { crit: 0.12, coinP: 0.15 } },
  courage_coat: { name: 'Coat of Courage', rar: 'Epic', slot: 'armor', icon: 'shirt', desc: 'Stand tall.', st: { def: 22, mres: 16 } },
  ledger_artifact: { name: 'Ledger Artifact', rar: 'Epic', slot: 'weapon', icon: 'book', desc: 'Every hit is recorded.', st: { atk: 9, know: 9, coinP: 0.25 } },
  equation: { name: 'Equation Artifact', rar: 'Legendary', slot: 'weapon', icon: 'compass', desc: 'x = victory.', st: { atk: 18, crit: 0.1, critD: 0.25, hp: -30 } },
  source_code: { name: 'Source Code Crystal', rar: 'Legendary', slot: 'charm', icon: 'chip', desc: 'Compiles on the first try.', st: { cdr: 0.16, epRegenP: 0.15 } },
  eng_visor: { name: 'Engineering Vest', rar: 'Legendary', slot: 'armor', icon: 'shirt', desc: 'Forty pockets.', st: { def: 26, shieldP: 0.2, spdP: -0.03 } },
  regen_crystal: { name: 'Regeneration Crystal', rar: 'Legendary', slot: 'charm', icon: 'leaf', desc: 'Slow, steady growth.', st: { hpP: 0.12, sres: 0.12 } },
  alchemy_crystal: { name: 'Alchemical Crystal', rar: 'Legendary', slot: 'weapon', icon: 'flask', desc: 'Never shake.', st: { know: 24, elemRes: 0.1, def: -8 } },
  kinetic_boots: { name: 'Kinetic Boots', rar: 'Legendary', slot: 'shoes', icon: 'shoe', desc: 'Bounce included.', st: { spdP: 0.14, staRegenP: 0.3, aspd: 0.06 } },
  principal_seal: { name: "Principal's Seal", rar: 'Mythic', slot: 'charm', icon: 'seal', desc: 'Proof of the Final Lesson.', st: { hpP: 0.1, atkP: 0.1, knowP: 0.1, focus: 12 } },
  life_mantle: { name: 'Mantle of Life Skills', rar: 'Legendary', slot: 'armor', icon: 'shirt', desc: 'Woven from every lesson.', st: { def: 28, mres: 28, hp: 60 } },
  bandage: { name: 'Herbal Tea', rar: 'Common', icon: 'cup', desc: 'Restore 35% HP.', use: 'heal', price: 18 }, battery: { name: 'Energy Aaruul', rar: 'Common', icon: 'curd', desc: 'Restore 50 Energy.', use: 'energy', price: 18 },
  clearmind: { name: 'Clear-Mind Incense', rar: 'Uncommon', icon: 'leaf', desc: 'Remove every negative effect and resist mental effects for 8 s.', use: 'cleanse', price: 28 },
  reg_pass: { name: 'Official School Pass', rar: 'Uncommon', icon: 'scroll', desc: 'Oga has approved you. Opens the basement.' },
};
/** One House Mastery emblem per House guardian. */
for (const [g, n] of Object.entries({ sainjargal: 'Hawtgai', sanchir: 'Khantgai', urnukh: 'Buhu', khuvizaya: 'Irves', sobo: 'Mazaalai', lhagva: 'Yngir', tuguldur: 'Tsaa Buga', uuganaa: 'Tsen' }))
  ITEMS['emblem_' + g] = { name: `${n} Mastery Emblem`, rar: 'Legendary', slot: 'emblem', icon: 'emblem', desc: 'Earned from your own House guardian.', st: { atkP: 0.06, knowP: 0.06, hpP: 0.06, focus: 6 } };
ITEMS.emblem_plain = { name: 'House Pin', rar: 'Common', slot: 'emblem', icon: 'emblem', desc: 'Every student wears one.', st: { hp: 15, focus: 2 } };
export const SHOP = ['bandage', 'battery', 'clearmind', 'notebook', 'penblade', 'heavy_boots', 'math_compass', 'scholar_quill'];

export interface Cls { name: string; desc: string; st: Partial<Stats>; talents: { id: string; name: string; desc: string; st?: Partial<Stats> }[] }
/** Your class gives a starting bonus; talents from any class can be mixed. */
export const CLASSES: Record<ClassId, Cls> = {
  scholar: { name: 'Scholar', desc: 'Knowledge Power and longer answer timers.', st: { know: 4, focus: 8 }, talents: [{ id: 'sch1', name: 'Good Notes', desc: 'Correct answers also restore 12% HP.' }, { id: 'sch2', name: 'Deep Focus', desc: '+18 Focus', st: { focus: 18 } }] },
  fighter: { name: 'Fighter', desc: 'Physical Attack and HP.', st: { atk: 4, hp: 35 }, talents: [{ id: 'fig1', name: 'Follow Through', desc: 'Every third basic attack deals 60% more.' }, { id: 'fig2', name: 'Thick Skin', desc: '+25 Defense', st: { def: 25 } }] },
  strategist: { name: 'Strategist', desc: 'Shorter cooldowns and critical hits.', st: { cdr: 0.07, crit: 0.05 }, talents: [{ id: 'str1', name: 'Plan Ahead', desc: 'Using a new ability each time adds 15% damage.' }, { id: 'str2', name: 'Precision', desc: '+30% Critical Damage', st: { critD: 0.3 } }] },
  mage: { name: 'Mage', desc: 'Energy and ability damage.', st: { ep: 20, know: 3 }, talents: [{ id: 'mag1', name: 'Overflow', desc: 'Above 70 Energy, abilities deal 15% more.' }, { id: 'mag2', name: 'Wellspring', desc: '+25% Energy regeneration', st: { epRegenP: 0.25 } }] },
  support: { name: 'Support', desc: 'Shields, healing and team bonuses.', st: { shieldP: 0.15, mres: 10 }, talents: [{ id: 'sup1', name: 'Shared Strength', desc: 'Shields and heals you gain also give nearby allies half.' }, { id: 'sup2', name: 'Steady Heart', desc: 'Regenerate 0.8% HP per second in battle.' }] },
  trickster: { name: 'Trickster', desc: 'Speed and dodges.', st: { spdP: 0.05, sta: 15 }, talents: [{ id: 'tri1', name: 'Slip Away', desc: 'Dodging an attack restores 12 Energy and half the stamina.' }, { id: 'tri2', name: 'Opportunist', desc: '25% more damage to staggered or recovering enemies.' }] },
};
export const ACHIEVEMENTS: Record<string, [string, string]> = {
  first_win: ['First Bell', 'Win your first encounter'], squad: ['Three at Once', 'Pass the coordinated guardian trial'], flawless: ['Untouched', 'Win an encounter without losing HP'], shagai: ['Eight Steps', 'Win the shagai horse race'], house: ['Home Advantage', 'Defeat your own House guardian'],
  quiz25: ['Good Student', 'Answer 25 challenges correctly'], quiz80: ['Walking Library', 'Answer 80 challenges correctly'], cooks: ['Second Helping', 'Earn the cooks’ friendship'], counsel: ['Heard and Understood', 'Help all three counselors'], treasure: ['Finder', 'Open eight treasure chests'], team: ['Together', 'Revive a teammate'],
  floor3: ['Seven Doors', 'Clear every glass classroom'], graduate: ['The Final Lesson', 'Defeat Principal Urnukh'], crown: ['Crowned', 'Earn the Graduation Crown'], splus: ['Perfect Student', 'Graduate with S or better'], ngp: ['Again, Harder', 'Begin New Game Plus'],
  party: ['The Thirty Million', 'Made an entire school dance at once'], ivy: ['Ivy League Ascension', 'Passed the examination nobody passes'],
};
