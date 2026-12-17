import type { AnimalId } from '../art/animals.ts';
import type { Stats } from '../sim/types.ts';
export interface House {
  id: AnimalId; house: string; species: string; theme: string; guardians: string[]; color: number; accent: number; emblem: string;
  mods: Partial<Stats>; adv: string[]; passive: { name: string; desc: string };
  skills: Record<'basic' | 'q' | 'e' | 'r', { name: string; desc: string; cd: number; ep: number }>;
  base: { hp: number; atk: number; know: number; spd: number };
}
/** One animal per House: choosing a House chooses the animal. Percent stats are fractions (0.15 = +15%). */
export const HOUSES: Record<AnimalId, House> = {
  temee: {
    id: 'temee', house: 'Hawtgai House', species: 'Wild Bactrian camel', theme: 'Knowledge, endurance and ancient wisdom', guardians: ['sainjargal'], color: 0xc49a63, accent: 0x2f7f98, emblem: 'ᠡ',
    mods: { knowP: 0.15, mresP: 0.1 }, adv: ['+15% Knowledge Power', '+10% Mental Resistance', 'Silence effects end 50% sooner'], passive: { name: 'Ancient Script', desc: 'Every fourth successful ability raises a protective Mongolian-script rune (shield).' }, base: { hp: 360, atk: 19, know: 22, spd: 132 },
    skills: { basic: { name: 'Camel Kick', desc: 'A long front-leg kick that shoves enemies back.', cd: 0.55, ep: 0 }, q: { name: 'Dune Bulwark', desc: 'Raise a sand wall: gain a shield and fling grit outward.', cd: 6, ep: 18 }, e: { name: 'Sandstorm', desc: 'A storm circles you, grinding and slowing everything inside.', cd: 8, ep: 30 }, r: { name: 'Caravan of the Ancients', desc: 'Spirit camels march across the arena in a wide line.', cd: 21, ep: 70 } },
  },
  moose: {
    id: 'moose', house: 'Khantgai House', species: 'Moose', theme: 'Logic, precision and discipline', guardians: ['sanchir'], color: 0x5a3d2b, accent: 0x3c8a5a, emblem: 'ᠬ',
    mods: { crit: 0.12, defP: 0.1, cdr: 0.08 }, adv: ['+12% Critical Chance', '+10% Physical Defense', '+8% Cooldown Reduction'], passive: { name: 'Perfect Calculation', desc: 'Dodging an attack makes your next ability deal 35% more damage.' }, base: { hp: 370, atk: 24, know: 17, spd: 128 },
    skills: { basic: { name: 'Antler Strike', desc: 'A wide sweep of palmate antlers.', cd: 0.65, ep: 0 }, q: { name: 'Antler Toss', desc: 'Scoop and throw enemies in front of you.', cd: 5, ep: 18 }, e: { name: 'Heavy Charge', desc: 'Lower the head and charge in a line, staggering all you hit.', cd: 6.5, ep: 28 }, r: { name: 'Taiga Quake', desc: 'Stamp open three fissures that erupt with taiga pines.', cd: 21, ep: 70 } },
  },
  bukhun: {
    id: 'bukhun', house: 'Buhu House', species: 'Saiga antelope', theme: 'Leadership, resilience and strength', guardians: ['urnukh'], color: 0xcfa468, accent: 0xb83a44, emblem: 'ᠪ',
    mods: { hpP: 0.2, atkP: 0.1 }, adv: ['+20% maximum HP', '+10% Physical Attack'], passive: { name: 'Unbreakable Will', desc: 'Once per encounter, survive a defeating hit with a little HP and brief protection.' }, base: { hp: 315, atk: 21, know: 18, spd: 142 },
    skills: { basic: { name: 'Headbutt', desc: 'A quick lunge with amber horns.', cd: 0.5, ep: 0 }, q: { name: 'Dust Breath', desc: 'Snort a cone of steppe dust that weakens enemies.', cd: 5, ep: 16 }, e: { name: 'Swift Dash', desc: 'Dash through enemies, untouchable, hitting twice.', cd: 5, ep: 26 }, r: { name: 'Steppe Herd', desc: 'A spirit herd of saiga bursts out in every direction.', cd: 21, ep: 70 } },
  },
  irves: {
    id: 'irves', house: 'Irves House', species: 'Snow leopard', theme: 'Intelligence, adaptability and social awareness', guardians: ['khuvizaya', 'anarod'], color: 0xc3c4c8, accent: 0x6a88c8, emblem: 'ᠢ',
    mods: { spdP: 0.15, focusP: 0.12 }, adv: ['+15% Movement Speed', '+12% Focus', 'Social challenges give 50% more and last 25% longer'], passive: { name: 'Silent Predator', desc: 'Go 4 s without being hit and your next ability strikes 40% harder.' }, base: { hp: 320, atk: 22, know: 19, spd: 134 },
    skills: { basic: { name: 'Claw Slash', desc: 'Fast double claws.', cd: 0.42, ep: 0 }, q: { name: 'Frost Rosettes', desc: 'Throw three rosettes that return to you.', cd: 4.5, ep: 18 }, e: { name: 'Shadow Pounce', desc: 'Leap onto the target point for a heavy critical strike.', cd: 6, ep: 28 }, r: { name: 'Ghost of the Mountain', desc: 'Vanish and strike from six directions.', cd: 21, ep: 70 } },
  },
  mazaalai: {
    id: 'mazaalai', house: 'Mazaalai House', species: 'Gobi bear', theme: 'Technology, creativity and resourcefulness', guardians: ['sobo'], color: 0x9b7348, accent: 0x2ea88a, emblem: 'ᠮ',
    mods: { epRegenP: 0.15, shieldP: 0.12 }, adv: ['+15% Energy regeneration', '+12% shield strength'], passive: { name: 'System Recovery', desc: 'Every 8 s, remove one digital status effect; if there is none, gain 6 Energy.' }, base: { hp: 395, atk: 22, know: 18, spd: 122 },
    skills: { basic: { name: 'Bear Punch', desc: 'A heavy swipe of the forepaw.', cd: 0.68, ep: 0 }, q: { name: 'Oasis Roar', desc: 'A roar that interrupts nearby enemies and shields you.', cd: 6.5, ep: 20 }, e: { name: 'Ground Smash', desc: 'Rear up and slam: a shockwave that stuns.', cd: 6.5, ep: 28 }, r: { name: 'Gobi Awakening', desc: 'Grow huge: more power, and every punch shakes the ground.', cd: 24, ep: 70 } },
  },
  yangir: {
    id: 'yangir', house: 'Yngir House', species: 'Siberian ibex', theme: 'Experimentation, adaptation and elemental mastery', guardians: ['lhagva'], color: 0x97795a, accent: 0xa05ac8, emblem: 'ᠶ',
    mods: { elemRes: 0.15, knowP: 0.1 }, adv: ['+15% Elemental Resistance', '+10% Knowledge Power'], passive: { name: 'Adaptive Reaction', desc: 'Each elemental hit you take adds 4% elemental resistance (up to 24%) for the encounter.' }, base: { hp: 345, atk: 21, know: 20, spd: 130 },
    skills: { basic: { name: 'Horn Strike', desc: 'A downward blow with scimitar horns.', cd: 0.58, ep: 0 }, q: { name: 'Rock Kick', desc: 'Kick a boulder that bounces off walls.', cd: 4.5, ep: 18 }, e: { name: 'Mountain Leap', desc: 'Leap far and land with a stunning crash.', cd: 6.5, ep: 28 }, r: { name: 'Avalanche', desc: 'Boulders rain around your target.', cd: 21, ep: 70 } },
  },
  tsaabuga: {
    id: 'tsaabuga', house: 'Tsaa Buga House', species: 'Reindeer', theme: 'Speed, momentum and agility', guardians: ['tuguldur'], color: 0x7d5f48, accent: 0x58b4e8, emblem: 'ᠴ',
    mods: { spdP: 0.15, staRegenP: 0.12 }, adv: ['+15% Movement Speed', '+12% Stamina regeneration'], passive: { name: 'Momentum', desc: 'Keep moving to charge your next basic attack by up to 80%.' }, base: { hp: 330, atk: 21, know: 20, spd: 136 },
    skills: { basic: { name: 'Antler Attack', desc: 'A branching antler jab.', cd: 0.5, ep: 0 }, q: { name: 'Aurora Trail', desc: 'Lay a ribbon of northern light that heals and hastens allies.', cd: 8, ep: 22 }, e: { name: 'Ice Rush', desc: 'Skate forward, leaving ice that freezes pursuers.', cd: 6, ep: 28 }, r: { name: 'Winter Migration', desc: 'A blizzard follows you, spearing enemies with ice.', cd: 22, ep: 70 } },
  },
  togoruu: {
    id: 'togoruu', house: 'Tsen House', species: 'White-naped crane', theme: 'Courage, confidence and determination', guardians: ['uuganaa'], color: 0x8d97a6, accent: 0xd5342c, emblem: 'ᠲ',
    mods: { atkP: 0.12, mresP: 0.15 }, adv: ['+12% Physical Attack', '+15% Mental Resistance'], passive: { name: 'Fearless Spirit', desc: 'Fear, hesitation and intimidation fade 60% faster.' }, base: { hp: 315, atk: 21, know: 20, spd: 136 },
    skills: { basic: { name: 'Wing Strike', desc: 'Sweep with a broad wing.', cd: 0.5, ep: 0 }, q: { name: 'Feather Darts', desc: 'A fan of five primaries.', cd: 4.5, ep: 18 }, e: { name: 'Crane Wind Dance', desc: 'Spin with open wings: a circular blast that throws enemies and deflects projectiles.', cd: 7, ep: 28 }, r: { name: 'Soaring Descent', desc: 'Fly above every attack, then dive in a storm of feathers.', cd: 22, ep: 70 } },
  },
};
