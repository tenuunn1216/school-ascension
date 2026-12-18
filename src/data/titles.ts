/** Titles a student can wear over their name. Each one is earned, never bought. */
import type { Profile } from '../sim/types.ts';
export interface Title { t: string; s: string; c: string; ok: (P: Profile) => boolean; secret?: boolean }
export const TITLES: Record<string, Title> = {
  graduate: { t: 'Төгсөгч¦Graduate', s: 'Төгсөлтийн титмийг авсан¦Earned the Graduation Crown', c: '#ffe27a', ok: (P) => !!P.crown },
  dancer: { t: 'Гучин саяын бүжигчин¦Dancer of the Thirty Million', s: 'Бүх сургуулийг бүжиглүүлсэн¦Made the whole school dance', c: '#ff9ad8', ok: (P) => !!P.flags.party, secret: true },
  ascendant: { t: 'Айви Лигийн Өөдлөгч¦Ivy League Ascendant', s: 'Сүүлчийн Шалгагчийг ялсан¦Defeated the Final Examiner', c: '#ffd04a', ok: (P) => !!P.flags.ivy, secret: true },
  eight: { t: 'Найман өргөөний эзэн¦Sovereign of the Eight Houses', s: 'Найман өргөө өвдөг сөхөрсөн¦Eight Houses knelt before you', c: '#a0f0d8', ok: (P) => !!P.flags.ivy, secret: true },
  legend: { t: 'Сургуулийн домог¦Legend of the Academy', s: 'Нэрийг чинь үе үеийн сурагчид санана¦Your name will be remembered for generations', c: '#8ad8ff', ok: (P) => !!P.flags.ivy, secret: true },
};
/** How highly the school is regarded because of this student. Grows with every teacher passed, and enormously at the very end. */
export const prestige = (P: Profile) => 100 + Object.values(P.done).filter((d) => d.wins).length * 25 + P.ach.length * 10 + P.endings.length * 60 + Number(P.flags.prestige ?? 0);
/** What the world outside calls a school with this much prestige. */
export const standing = (n: number) => (n >= 10000 ? 'Ертөнцийн домогт академи¦An academy of legend' : n >= 1500 ? 'Улсад алдартай сургууль¦Known across the country' : n >= 800 ? 'Хотод нэртэй сургууль¦Respected in the city' : n >= 300 ? 'Дүүрэгтээ сайн сургууль¦A good school in the district' : 'Жирийн сургууль¦An ordinary school');
