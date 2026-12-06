// The levels (NOTES 111). The game is no longer a run down the valley: each trip through the portal is one level, a
// single destination fought for about as long as five of the old rooms. A level has one power, set for the whole of it:
// the creatures never get tougher as it goes, only more of them come at once. Levels follow the valley down, region by
// region (the Vale, the Wildwood, the Works, Under the Hill, the Rot), one destination each; every fifth, and the last,
// ends with a boss. Clearing a level opens the next (meta.js clearLevel) and, at some, a station in the town.
import { ARENAS, DEST_ARENAS } from './map_descent.js';
import { BEH_AFTER } from './meta.js';
import { MOD_ORDER } from './mods.js';

// one line about each place, for the portal's postcards
export const LEVEL_LINE = {
  bramble: 'A red barn, a well and a pumpkin patch. The Blight got here first.',
  orchard: 'Rows of cider apples on the hill above the farm. The press shed still smells sweet.',
  mill: 'Toadstool cottages along the millrace. The wheel stopped turning a week ago.',
  inn: 'The inn where the valley roads meet. Nobody has paid for a pint in days.',
  oakwoods: 'Oaks older than the village, close enough to shut out the sky.',
  fen: 'Reeds, standing water and rotten duckboards. Watch the pools.',
  lake: 'Lanterns strung over the water and a boathouse on the shore.',
  ridge: 'The rangers’ high camp, with the whole valley below it.',
  depot: 'Rail sheds and coal wagons at the top of the Works line.',
  market: 'Stalls and shop fronts round the clock tower.',
  brew: 'Vats, barrels and a tall brick chimney. The beer has turned.',
  iron: 'Furnaces and gantries. Everything here is hot to the touch.',
  mine: 'Lamps along the rails into the copper seams. The carts are still full.',
  caves: 'Caverns lit by crystals that hum when you get close.',
  hold: 'The old gnome hall under the hill, its banners still hanging.',
  cata: 'Where Thimblewick buries its own. The statues watch the door.',
  sporefall: 'Dead pines in a grey haze of spores.',
  abbey: 'A ruined abbey behind a rusted portcullis.',
  garden: 'The abbey’s walled garden, with a fountain still running and the willows gone black.',
  pit: 'A stone island over the dark under the old oaks. A Behemoth waits past its edge.',
  web: 'Five islands in the dark under the Works, joined by roots. A giant brain hangs over the middle.',
  root: 'The Last Stand at the Rootgate. No boss and no end: the horde keeps coming, and every minute it grows stronger. Last as long as you can. Your best time goes on the leaderboard.',
  grove: 'A walled garden cut in two by a rift of thorns. A Sister stands at each end, and each can only be hurt from the other side.',
  cistern: 'The flooded cistern under the Hold. A bronze bell hangs over the drain, and something long is swimming around it.',
};
export const LEVEL_STRETCHES = 5;   // a level's horde comes in five stretches, each as big as one whole old room
export const BOSS_EVERY = 5;
// (NOTES 263) the questions each stretch of the valley asks: a chance that a spawn is a swarm of small quick ones (pierce,
// splash and split answer it), and extra weight for Armored (headshots and pierce) and Shielded (lightning) variants
export const asksOf = (L) => { const p = (L && L.power) || 1;
  return { swarm: p < 2 ? 0 : p < 5 ? 0.02 : p < 9 ? 0.04 : p < 13 ? 0.02 : p < 17 ? 0.05 : 0.04, armor: p < 4 ? 0 : p < 9 ? 3 : p < 13 ? 4 : 2, shield: p < 8 ? 0 : p < 13 ? 3 : p < 17 ? 4 : 3 }; };
let table = null;
export function levels() {
  if (table) return table;
  const all = DEST_ARENAS.filter((a) => ARENAS[a] && ARENAS[a].dest).map((a, i) => ({ a, d: ARENAS[a].dest, i })), L = all.filter((q) => !q.d.behemoth);
  L.sort((p, q) => p.d.region - q.d.region || p.i - q.i);   // down the valley; within a region, in the order they were built
  const base = L.map(({ a, d }, i) => ({ arena: a, key: d.key, name: d.name, region: d.region, power: i + 1, boss: (i + 1) % BOSS_EVERY === 0 || i === L.length - 1 }));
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
// (NOTES 276) the mods a level favours: FAV_N in a row from MOD_ORDER, the window sliding down the list with the level's
// power, so the first levels favour the plain ones and the last the involved ones. A Behemoth level shares its power's.
// can: the ids the class can get (mods.js dropPool), so a class without spell mods still has FAV_N everywhere.
export const FAV_N = 4;
export const favOf = (L, can) => { if (!L) return []; const O = can ? MOD_ORDER.filter((id) => can.includes(id)) : MOD_ORDER, top = levels().reduce((a, q) => Math.max(a, q.power), 1), M = O.length;
  const at = Math.round(((Math.max(1, L.power) - 1) / Math.max(1, top - 1)) * Math.max(0, M - FAV_N)); return O.slice(at, at + FAV_N); };
export const levelOf = (n) => { const L = levels(); return L[Math.max(0, Math.min(L.length - 1, (n | 0) - 1))]; };
