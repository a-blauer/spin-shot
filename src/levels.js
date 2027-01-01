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
  kingsroad: 'The road to Thistlekeep. The Blight has taken the castle, and the gnomes have built a battering ram to break in.',
  gate: 'The front gate of Thistlekeep is closed. The gnomes have brought three trebuchets to break through.',
  wards: 'The town below the castle, built on three levels. People are still hiding inside their houses.',
  keep: 'The king’s home. All the lights are out, and something huge has stuck its arm through the front door.',
  court: 'The top of the castle at sunrise. The monster from the keep is awake, and it’s wearing the castle as armor.',
  wood: 'The Blight came to the castle through this forest. The oldest trees are asleep, and thorns are holding them down.',
  reed: 'A fishing village at the edge of the forest. The Blight has blocked the river, and the whole village is under water.',
  bough: 'The rangers’ village, high up in the trees. It won’t last through the night.',
  oak: 'Inside the great oak. Something is living in there, and it’s awake.',
  depot: 'An old freight train with the Blight at the controls. Fight your way up to the engine.',
  market: 'The last train stop. The gnomes built a town on the platform out of things humans left behind.',
  brew: 'The brewery next to the station. It’s the middle of the night, but every machine is running. The Blight has gotten into the beer.',
  iron: 'The factory where the train engines were built. Something is building one again.',
  mine: 'The gnomes’ copper mine, with three areas to clear. Something is coming up from the bottom.',
  caves: 'Huge crystals carry daylight deep under the hill. Something has been eating its way through them.',
  hold: 'Two stone kings sit at a board game under the hill. The Blight controls one of them and has tied up the other, so you move his pieces.',
  cata: 'The old kings are buried in the walls of a deep, round well. A giant mole is digging them up to steal their crowns.',
  sporefall: 'A valley full of windmills, covered by a dragon’s wing like a giant tent. Enemies drop in through the holes.',
  abbey: 'The hill of gold where the dragon died. The gnomes who came to steal it are still here, and they’ve all turned to gold.',
  garden: 'Inside the dead dragon, between its giant ribs. One of its eggs is still warm.',
  pit: 'The dragon’s heart is as big as a hall, and it’s still warm. Mold got in and never stopped growing. All of the Blight comes from here.',
  web: 'The old train shed at the end of the line, at sunrise. Six engines are parked here, and the one from the Cinderworks arrived during the night.',
  root: 'Inside the dragon’s skull, with its jaws wide open. Enemies never stop coming, and they get stronger the longer you last. After 5 minutes that gets faster and faster. See how long you can survive.',
  crown: 'The top of the great oak under the moon. Half of it is blooming, half is dead, and a strange new tree stands in the middle.',
  redroad: 'The dwarves’ road through the red hills. Goblins have taken it, and they ride boars.',
  fling: 'The goblins’ town, built on three hills. They get around by catapult. The chief rides a giant wolf.',
  bowl: 'The goblins’ fighting pit at night. A chained troll hits anyone who gets close, and the crowd throws things.',
  bigthrone: 'The goblin king has drunk all of the witch\u2019s brew. He is as big as a house, and he shrinks when he gets hurt.',
  granny: 'The garden of the goblins\u2019 witch. Everything in it is huge, and her brew can make you huge too.',
  harbor: 'The gnomes\u2019 harbor on a stormy morning. The seafolk row in by the boatload, and the harbor\u2019s cannons are yours to use.',
   fleet: 'Giant old warships, pulled up from the bottom of the sea and tied together. Shoot the ropes on a mast and it falls on whoever is in the way.', 
 reef: 'The seafolk\u2019s own city on the bottom of the sea. Half of Gull Harbor has been dragged down there. Shoot the pearls that hold the houses down and they float back up.',
  stage: 'The seafolk\u2019s opera house. Shoot the big conches: they blow enemies off their feet. The Siren sings here tonight, and there is more to her than you can see.', 
  wrecks: 'Low tide at sunrise. A hermit crab as big as a house lives in one of the shipwrecks. When you break his house, he finds a new one.',
  hollow: 'The last village with lights on, at dusk. The dead are climbing out of their graves. Shoot a green grave lamp, and enemies that die in its light fight for you.',
  clock: 'A town of clockmakers in the middle of the night. Every clock has stopped. Shoot one that still glows, and every enemy stands still for 5 seconds. Then all the damage you did lands at once.',
  mirror: 'An old manor at midnight, and the same manor on the night of its last ball, 200 years ago. Shoot a mirror to cross from one to the other. Every skeleton you kill here is waiting over there as a ghost.',
  candle: 'A church built on candle wax, lit by a thousand candles. The floor is a giant organ. Run over the keys and they burst into flame right behind you, and whatever chases you burns.',
  barrow: 'A long hill under a red moon. A giant has been asleep under it for a thousand years, and you are standing on his chest. He doesn\u2019t like being woken up.',
  cistern: 'The flooded hall at the bottom of the well. The old kings kept a giant axolotl here as a pet. Nobody has fed it for a thousand years.',
};
export const LEVEL_STRETCHES = 5;   // a level's horde comes in five stretches, each as big as one whole old room
// (NOTES 263) the questions each stretch of the valley asks: a chance that a spawn is a swarm of small quick ones (pierce,
// splash and split answer it), and extra weight for Armored (headshots and pierce) and Shielded (lightning) variants
export const asksOf = (L) => { const p = (L && L.power) || 1;
  return { swarm: p < 2 ? 0 : p < 5 ? 0.02 : p < 9 ? 0.04 : p < 13 ? 0.02 : p < 17 ? 0.05 : 0.04, armor: p < 4 ? 0 : p < 9 ? 3 : p < 13 ? 4 : 2, shield: p < 8 ? 0 : p < 13 ? 3 : p < 17 ? 4 : 3 }; };
const RANK_LOCK = false; let table = null;
export function levels() {
  if (table) return table;
  const all = DEST_ARENAS.filter((a) => ARENAS[a] && ARENAS[a].dest).map((a, i) => ({ a, d: ARENAS[a].dest, i })), L = all.filter((q) => !q.d.behemoth);
  L.sort((p, q) => p.d.region - q.d.region || p.i - q.i);   // down the valley; within a region, in the order they were built
  const base = L.map(({ a, d }, i) => ({ arena: a, key: d.key, name: d.name, region: d.region, power: d.pw || i + 1, boss: !!d.boss, foeBoss: d.boss || '' }));   // (NOTES 448) d.boss: the boss made for this place
  // (NOTES 228) a Behemoth level follows the boss levels that have one built (meta.js BEH_AFTER): a level that is only
  // that fight, at the power of the boss level before it. The numbers after it move up by one.
  table = [];
  for (const B of base) { table.push(B); const q = all.find((x) => x.d.behemoth && (x.d.after === B.key || (x.d.after === B.power && BEH_AFTER.includes(B.power))));   /* (NOTES 580) or it names the level it comes behind: nothing before it moves up, so a save need not be told */
    if (q) table.push({ arena: q.a, key: q.d.key, name: q.d.name, region: B.region, power: q.d.pw || B.power, boss: false, behemoth: q.d.behemoth, foe: q.d.foe }); }
  table.forEach((T, i) => { T.n = i + 1; });
  // (NOTES 353) the last level is the Last Stand: no boss and no events, only the horde, stronger every minute, for as long as you last
  // (NOTES 569) it is the one its place says (dest.js stand), not the last in the list: chapters come after it. Each of those wants a mastery rank: 3 for level 26, and one more for every level after.
  // (NOTES 600) Not for now (the user, 2026-12-31 11:16: "Remove the mastery rank requirement for the 25+ levels for now"): RANK_LOCK. far: a level after the first twenty-five
  for (const T of table) { if (ARENAS[T.arena].dest.stand) { T.boss = false; T.last = true; } T.far = T.n > 25; T.rank = RANK_LOCK && T.far ? T.n - 23 : 0; }
  return table;
}
// (NOTES 276, 390) the mods a level favours: FAV_N in a row from the ones that start in its own region, the window sliding
// along them from the region's first level to its last. can: the ids the class can get (mods.js dropPool).
export const FAV_N = 4;
export const favOf = (L, can) => { if (!L) return []; const O = (MOD_REGION[Math.min(MOD_REGION.length - 1, L.region | 0)] || []).filter((id) => !can || can.includes(id)), R = levels().filter((q) => q.region === L.region), i = Math.max(0, R.findIndex((q) => q.n === L.n));
  const at = Math.round((i / Math.max(1, R.length - 1)) * Math.max(0, O.length - FAV_N)); return O.slice(at, at + FAV_N); };
Meta.powerAt = (n) => levelOf(n).power;   // (NOTES 410) for what the Jeweler sells
export const levelOf = (n) => { const L = levels(); return L[Math.max(0, Math.min(L.length - 1, (n | 0) - 1))]; };
