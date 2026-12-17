/** Lessons: after important encounters the student picks one of three. Each one changes how you play, not only a number. */
import type { Stats } from '../sim/types.ts';
export interface Boon { name: string; mn: string; desc: string; dmn: string; icon: string; st?: Partial<Stats> }
export const BOONS: Record<string, Boon> = {
  quickq: { name: 'Quick Hands', mn: 'Шалмаг гар', desc: 'Skill Q comes back 25% sooner.', dmn: 'Q чадвар 25% түрүүлж сэргэнэ.', icon: 'dash' },
  quicke: { name: 'Second Nature', mn: 'Дадал', desc: 'Skill E comes back 25% sooner.', dmn: 'E чадвар 25% түрүүлж сэргэнэ.', icon: 'charge' },
  lightfoot: { name: 'Light Feet', mn: 'Хөнгөн хөл', desc: 'Dodges cost a third less stamina and protect you longer.', dmn: 'Бултах тамир гуравны нэгээр багасч, хамгаалалт уртасна.', icon: 'wing' },
  ember: { name: 'Ember Finisher', mn: 'Цогтой цохилт', desc: 'Every third basic hit sets the target on fire for 3 s.', dmn: 'Гурав дахь энгийн цохилт бүр байг 3 секунд шатаана.', icon: 'storm' },
  frost: { name: 'Frosted Skill', mn: 'Хяруут чадвар', desc: 'Skill Q also chills everything it hits.', dmn: 'Q чадвар оносон бүхнээ жиндээнэ.', icon: 'ice' },
  sap: { name: 'Second Wind', mn: 'Амсхийх', desc: 'Every third basic hit heals you for 3% of your health.', dmn: 'Гурав дахь энгийн цохилт бүр 3% эдгээнэ.', icon: 'pine' },
  riposte: { name: 'Riposte', mn: 'Хариу цохилт', desc: 'The counter window after a perfect dodge is longer and stronger.', dmn: 'Яг цагт нь бултсаны дараах хариу цохилт илүү урт, хүчтэй.', icon: 'claw' },
  precise: { name: 'Precise Mind', mn: 'Нарийн бодол', desc: 'Critical hits give back 5 Energy.', dmn: 'Онцгой цохилт бүр 5 эрч хүч буцаана.', icon: 'rosette' },
  prepared: { name: 'Well Prepared', mn: 'Бэлтгэлтэй', desc: 'Start every encounter with a shield and full Energy.', dmn: 'Сорилт бүрийг хамгаалалт, дүүрэн эрч хүчтэй эхэлнэ.', icon: 'sand' },
  spark: { name: 'Chain of Thought', mn: 'Бодлын гинж', desc: 'Every tenth hit in a row releases a burst around the target.', dmn: 'Дараалсан арав дахь цохилт бүр байны эргэн тойронд тэсэрнэ.', icon: 'aurora' },
  scholar: { name: 'Knowledge Protects', mn: 'Мэдлэг хамгаална', desc: 'A correct answer also gives you a shield.', dmn: 'Зөв хариулт хамгаалалт өгнө.', icon: 'rock' },
  stubborn: { name: 'Stand Back Up', mn: 'Дахин босох', desc: 'Once per encounter, falling under 30% health heals you for 25%.', dmn: 'Сорилт бүрт нэг удаа: амь 30%-иас буухад 25% эдгэрнэ.', icon: 'giant' },
  heavy: { name: 'Follow Through', mn: 'Гүйцээж цохих', desc: '+14% damage, but 5% slower movement.', dmn: 'Хохирол +14%, харин хөдөлгөөн 5% удаан.', icon: 'quake', st: { atkP: 0.14, knowP: 0.14, spdP: -0.05 } },
  nimble: { name: 'Morning Runner', mn: 'Өглөөний гүйлт', desc: '+10% movement speed and +20 stamina.', dmn: 'Хурд +10%, тамир +20.', icon: 'hoof', st: { spdP: 0.1, sta: 20 } },
  calm: { name: 'Calm Breath', mn: 'Тайван амьсгал', desc: '+25% Energy recovery and +15 Mental Resistance.', dmn: 'Эрч хүч 25% хурдан сэргэж, сэтгэлийн тэсвэр +15.', icon: 'wind', st: { epRegenP: 0.25, mres: 15 } },
};
/** Encounters that end with a choice of three. */
export const BOON_AFTER = new Set(['squad', 'oga', 'jack', 'baljka', 'anarod', 'oyu', 'davaa', 'sainjargal', 'uuganaa', 'sanchir', 'deegii', 'tuguldur']);
/** Q then E within three seconds: every House has its own combination. */
export const COMBO: Record<string, { name: string; desc: string }> = {
  temee: { name: 'Walking Dune', desc: 'The storm picks up the wall: 30% stronger and you gain a shield.' }, moose: { name: 'Toss and Trample', desc: 'Charge under the thrown enemy: 30% stronger, longer stagger.' }, bukhun: { name: 'Out of the Dust', desc: 'Dash from the dust cloud: 30% stronger, always critical.' }, irves: { name: 'Caught Between', desc: 'Pounce as the rosettes return: 30% stronger, always critical.' },
  mazaalai: { name: 'Roar and Crash', desc: 'Smash a startled enemy: 30% stronger and heals you a little.' }, yangir: { name: 'Landslide', desc: 'Leap after the boulder: 30% stronger and sets the ground on fire.' }, tsaabuga: { name: 'Northern Run', desc: 'Rush along the light: 30% stronger and restores stamina.' }, togoruu: { name: 'Feathers in the Gale', desc: 'The wind carries the feathers: 30% stronger, restores 10 Energy.' },
};
