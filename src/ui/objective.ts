/** What should the student do next? Used by the HUD, the minimap, the floor arrow and the journal. */
import { FLOORS, FLOOR_ORDER } from '../data/floors.ts';
import { current } from '../data/quests.ts';
import type { Profile } from '../sim/types.ts';
import { b } from '../data/plot.ts';
export interface Goal { text: string; x?: number; y?: number }
const FL: Record<string, string> = { OUT: 'Хашаа', F1: '1-р давхар', B1: 'B1 давхар', F2: '2-р давхар', F3: '3-р давхар', F4: '4-р давхар' };
/** Doors and stairs on the way from one floor to another. */
const way = ['OUT', ...FLOOR_ORDER];
export function objective(P: Profile, floor: string): Goal {
  const step = current(P).steps.find((s) => !s.opt && !s.ok(P)); if (!step) return { text: b('Чи төгссөн. Сургуулиа тойрон алхаарай.¦You have graduated. Walk around as long as you like.') };
  const f = step.f ?? floor; if (f !== floor) { const i = way.indexOf(floor), next = way[i + Math.sign(way.indexOf(f) - i)], s = FLOORS[floor].stairs.find((q) => q.to === next); return { text: b(`${FL[next]} руу яв¦Go to ${FLOORS[next].name}`), x: s && s.x + 1, y: s && s.y + 1 }; }
  let x: number | undefined, y: number | undefined; if (typeof step.at === 'string') { const n = FLOORS[f].npcs.find((q) => q.g === step.at); if (n) { x = n.x + 0.5; y = n.y + 0.5; } } else if (step.at) [x, y] = [step.at[0] + 0.5, step.at[1] + 0.5];
  return { text: b(step.t), x, y };
}
