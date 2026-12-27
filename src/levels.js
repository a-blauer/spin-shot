// The levels (NOTES 111). The game is no longer a run down the valley: each trip through the portal is one level, a
// single destination fought for about as long as five of the old rooms. A level has one power, set for the whole of it:
// the creatures never get tougher as it goes, only more of them come at once. Levels follow the valley down, region by
// region (NOTES 455: a chapter each: the Siege of Thistlekeep, the Wildwood, the Works, Under the Hill, the Rot), one place each;
// a place with a boss of its own ends with it (dest.js `boss`), and a chapter ends with its Behemoth. Clearing a level opens the next (meta.js clearLevel) and, at some, a station in the town.
import { ARENAS, DEST_ARENAS } from './map_descent.js';
import { BEH_AFTER, Meta } from './meta.js';
import { MOD_REGION } from './mods.js';

// one line about each place, for the portal's postcards
export const LEVEL_LINE = {
  kingsroad: 'The old road to Thistlekeep. The Blight has taken the castle, and the militia have built a ram.',
  gate: 'The front of Thistlekeep. The gate is shut, and the crews have brought three trebuchets.',
  wards: 'The town under the keep, three terraces of crooked houses. The people are still in there, behind their shutters.',
  keep: 'The king’s own house, with every light in it out. Something has its arm through the front door.',
  court: 'The top of the rock, at first light. What had its arm through the keep has got up, and it is wearing the castle.',
  wood: 'What took the castle came out of here. The oldest trees in the wood are asleep, and the briar has them tied down.',
  reed: 'A fishing village at the wet end of the wood. The Blight has dammed the river, and there is nothing to see of it but the roofs.',
  bough: 'The rangers’ village, high in the trees. It will not hold the night.',
  oak: 'The hollow of the great oak. There is something in the middle of it, and it is not asleep.',
  depot: 'An old goods train with the Blight at the engine. Fight your way up to it.',
  market: 'The end of the line. The gnomes have built a town on the platform, out of what the Big Folk left behind.',
  brew: 'The brewery by the station, at night, with nobody in it and every machine still running. The Blight has got into the beer.',
  iron: 'The shed where the engines were made. Something is building one again.',
  mine: 'The gnomes’ copper mine, three places deep. The lamps are lit and the kegs are full, but something is coming up from the bottom.',
  caves: 'Crystals as big as houses, set up long ago to carry daylight down under the hill. Something has been eating its way through them.',
  hold: 'Two stone kings sit at a board under the hill. The Blight has one of them and has tied the other’s hand, so his men are yours to move.',
  cata: 'The old kings are buried in the wall of a deep round well. A mole is digging them up, and he is after their crowns.',
  sporefall: 'A valley of windmills, with a dragon’s wing lying over all of it like a tent. The horde drops in through the holes.',
  abbey: 'The hill of gold a dragon came home to die on. The gnomes who came to rob her are still here. Every one of them has turned to gold.',
  garden: 'Inside the dead dragon, between ribs as tall as a church. One of her eggs is still warm.',
  pit: 'The dragon’s heart is as big as a hall, and still warm. Somebody has moved in, and she knits.',
  web: 'The old roundhouse at the end of the line, at sunrise. Six engines are asleep in it, and the one from the Cinderworks came here in the night.',
  root: 'The dragon’s own skull, with its jaws wide open. The horde never stops coming, and it gets stronger every minute. See how long you can hold out.',
  crown: 'The top of the great oak, under the moon. Half of it is in flower and half is dead, and in the middle stands a tree that was not there before.',
  cistern: 'The flooded hall at the bottom of the well. The old kings kept a pet in it, and rang a bell at dinner time. It is blind, and nobody has fed it for a very long time.',
};
export const LEVEL_STRETCHES = 5;   // a level's horde comes in five stretches, each as big as one whole old room
// (NOTES 263) the questions each stretch of the valley asks: a chance that a spawn is a swarm of small quick ones (pierce,
// splash and split answer it), and extra weight for Armored (headshots and pierce) and Shielded (lightning) variants
export const asksOf = (L) => { const p = (L && L.power) || 1;
  return { swarm: p < 2 ? 0 : p < 5 ? 0.02 : p < 9 ? 0.04 : p < 13 ? 0.02 : p < 17 ? 0.05 : 0.04, armor: p < 4 ? 0 : p < 9 ? 3 : p < 13 ? 4 : 2, shield: p < 8 ? 0 : p < 13 ? 3 : p < 17 ? 4 : 3 }; };
let table = null;
export function levels() {
  if (table) return table;
  const all = DEST_ARENAS.filter((a) => ARENAS[a] && ARENAS[a].dest).map((a, i) => ({ a, d: ARENAS[a].dest, i })), L = all.filter((q) => !q.d.behemoth);
  L.sort((p, q) => p.d.region - q.d.region || p.i - q.i);   // down the valley; within a region, in the order they were built
  const base = L.map(({ a, d }, i) => ({ arena: a, key: d.key, name: d.name, region: d.region, power: i + 1, boss: !!d.boss, foeBoss: d.boss || '' }));   // (NOTES 448) d.boss: the boss made for this place
  // (NOTES 228) a Behemoth level follows the boss levels that have one built (meta.js BEH_AFTER): a level that is only
  // that fight, at the power of the boss level before it. The numbers after it move up by one.
  table = [];
  for (const B of base) { table.push(B); const q = BEH_AFTER.includes(B.power) && all.find((x) => x.d.behemoth && x.d.after === B.power);
    if (q) table.push({ arena: q.a, key: q.d.key, name: q.d.name, region: B.region, power: B.power, boss: false, behemoth: q.d.behemoth, foe: q.d.foe }); }
  table.forEach((T, i) => { T.n = i + 1; });
  // (NOTES 353) the last level is the Last Stand: no boss and no events, only the horde, stronger every minute, for as long as you last
  { const T = table[table.length - 1]; if (T && !T.behemoth) { T.boss = false; T.last = true; } }
  return table;
}
// (NOTES 276, 390) the mods a level favours: FAV_N in a row from the ones that start in its own region, the window sliding
// along them from the region's first level to its last. can: the ids the class can get (mods.js dropPool).
export const FAV_N = 4;
export const favOf = (L, can) => { if (!L) return []; const O = (MOD_REGION[Math.min(MOD_REGION.length - 1, L.region | 0)] || []).filter((id) => !can || can.includes(id)), R = levels().filter((q) => q.region === L.region), i = Math.max(0, R.findIndex((q) => q.n === L.n));
  const at = Math.round((i / Math.max(1, R.length - 1)) * Math.max(0, O.length - FAV_N)); return O.slice(at, at + FAV_N); };
Meta.powerAt = (n) => levelOf(n).power;   // (NOTES 410) for what the Jeweler sells
export const levelOf = (n) => { const L = levels(); return L[Math.max(0, Math.min(L.length - 1, (n | 0) - 1))]; };
