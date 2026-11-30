// The levels (NOTES 111). The game is no longer a run down the valley: each trip through the portal is one level, a
// single destination fought for about as long as five of the old rooms. A level has one power, set for the whole of it:
// the creatures never get tougher as it goes, only more of them come at once. Levels follow the valley down, region by
// region (the Vale, the Wildwood, the Works, Under the Hill, the Rot), one destination each; every fifth, and the last,
// ends with a boss. Clearing a level opens the next (meta.js clearLevel) and, at some, a station in the town.
import { ARENAS, DEST_ARENAS } from './map_descent.js';

export const LEVEL_STRETCHES = 5;   // a level's horde comes in five stretches, each as big as one whole old room
export const BOSS_EVERY = 5;
let table = null;
export function levels() {
  if (table) return table;
  const L = DEST_ARENAS.filter((a) => ARENAS[a] && ARENAS[a].dest).map((a, i) => ({ a, d: ARENAS[a].dest, i }));
  L.sort((p, q) => p.d.region - q.d.region || p.i - q.i);   // down the valley; within a region, in the order they were built
  table = L.map(({ a, d }, i) => ({ n: i + 1, arena: a, key: d.key, name: d.name, region: d.region, power: i + 1, boss: (i + 1) % BOSS_EVERY === 0 || i === L.length - 1 }));
  return table;
}
export const levelOf = (n) => { const L = levels(); return L[Math.max(0, Math.min(L.length - 1, (n | 0) - 1))]; };
