// The Jeweler (NOTES 130): Pennywhistle Gemcutter takes the Forge's place. Every level has its own material, dropped
// rarely by anything killed there (elites more often, the boss nearly always). Materials make rings and amulets; two
// rings and one amulet are worn at once, by every class. Each changes a rule (NOTES 158).
//   material: { id, name, level (the level key it drops on), shape (for its picture), hex }
//   piece:    { id, kind: 'ring' | 'amulet', name, mods: [[stat, value]], text, cost: { material: n }, gold }
export const MATS = [
  { id: 'amber', name: 'Harvest Amber', level: 'bramble', shape: 'gem', hex: '#e89a2a' },
  { id: 'ciderpearl', name: 'Cider Pearl', level: 'orchard', shape: 'pearl', hex: '#f0dca0' },
  { id: 'grit', name: 'Millstone Grit', level: 'mill', shape: 'nugget', hex: '#9a948a' },
  { id: 'copper', name: 'Tavern Copper', level: 'inn', shape: 'nugget', hex: '#d9784a' },
  { id: 'mossagate', name: 'Moss Agate', level: 'oakwoods', shape: 'gem', hex: '#5aa84a' },
  { id: 'bogpearl', name: 'Bog Pearl', level: 'fen', shape: 'pearl', hex: '#6a8a5a' },
  { id: 'lanternglass', name: 'Lantern Glass', level: 'lake', shape: 'crystal', hex: '#ffe27a' },
  { id: 'quartz', name: 'Ridge Quartz', level: 'ridge', shape: 'crystal', hex: '#e8f0ff' },
  { id: 'coaldiamond', name: 'Coal Diamond', level: 'depot', shape: 'gem', hex: '#3a3a44' },
  { id: 'brass', name: 'Clockwork Brass', level: 'market', shape: 'ingot', hex: '#e0a83a' },
  { id: 'hopjade', name: 'Hop Jade', level: 'brew', shape: 'gem', hex: '#9ad86a' },
  { id: 'slag', name: 'Slag Iron', level: 'iron', shape: 'ingot', hex: '#6a625a' },
  { id: 'seam', name: 'Seam Copper', level: 'mine', shape: 'crystal', hex: '#e8803a' },
  { id: 'hum', name: 'Humming Crystal', level: 'caves', shape: 'crystal', hex: '#5fe0ff' },
  { id: 'gnomesilver', name: 'Gnomesilver', level: 'hold', shape: 'ingot', hex: '#d8dce4' },
  { id: 'boneopal', name: 'Bone Opal', level: 'cata', shape: 'pearl', hex: '#f0d8e0' },
  { id: 'garnet', name: 'Spore Garnet', level: 'sporefall', shape: 'gem', hex: '#a8202e' },
  { id: 'abbeygold', name: 'Abbey Gold', level: 'abbey', shape: 'nugget', hex: '#f0c040' },
  { id: 'willowtear', name: 'Willow Tear', level: 'garden', shape: 'pearl', hex: '#4a2a5a' },
];
export const MAT = Object.fromEntries(MATS.map((m) => [m.id, m]));
export const matOfLevel = (key) => MATS.find((m) => m.level === key) || null;
// drop chances per kill on a material's own level
export const matChance = (E) => (E.isBoss ? 0.1 : E.champion ? 0.04 : E.elite ? 0.006 : 0.0003);   // (NOTES 252) halved: they were too common; (NOTES 294) 60% fewer again
// NOTES 158: every piece changes a rule instead of adding a number (the user: rings and amulets make new synergies).
// `perk` is what the game asks for (Player.jewel(perk)); `mods` is left for the one that is also a stat.
const P = (id, kind, name, perk, text, cost, gold, metal, gem, mods = []) => ({ id, kind, name, perk, mods, text, cost, gold, metal, gem });
export const PIECES = [
  // (NOTES 211) the cheap rings: a small plain buff each, made from a few of the first levels' materials, for a new gnome
  // who cannot afford a rule-changer yet. No perk: they are their stat.
  P('r_twig', 'ring', 'Twig Band', '', 'One more dash.', { amber: 3 }, 300, 'copper', 'amber', [['DashCharges', 1]]),
  P('r_acorn', 'ring', 'Acorn Ring', '', 'One more jump in the air.', { ciderpearl: 3 }, 300, 'copper', 'ciderpearl', [['ExtraJumps', 1]]),
  P('r_pebble', 'ring', 'Pebble Ring', '', '+15 max health.', { grit: 3 }, 250, 'steel', 'grit', [['MaxHealth', 15]]),
  P('r_tin', 'ring', 'Tin Ring', '', '+5% movement speed.', { copper: 3 }, 250, 'steel', 'copper', [['MoveSpeed', 0.05]]),
  P('r_thimble', 'ring', 'Thimble Ring', '', '+8% reload speed.', { amber: 2, grit: 2 }, 300, 'brass', 'grit', [['ReloadSpeed', 0.08]]),
  P('r_button', 'ring', 'Button Ring', '', '+10 armor.', { ciderpearl: 2, copper: 2 }, 300, 'brass', 'copper', [['Armor', 10]]),
  P('r_copper', 'ring', 'Copper Band', 'swapReload', 'The gun you swap to comes up with one round in the magazine if it was empty.', { copper: 6, grit: 4 }, 800, 'copper', 'amber'),
  P('r_amber', 'ring', 'Amber Ring', 'healAmmo', 'Healing past full health turns into ammo for the gun in your hand.', { amber: 6, ciderpearl: 4 }, 800, 'brass', 'amber'),
  P('r_moss', 'ring', 'Moss Ring', 'critFree', 'A shot that crits gives its round back.', { mossagate: 6, bogpearl: 4 }, 1200, 'steel', 'mossagate'),
  P('r_lantern', 'ring', 'Lantern Ring', 'castReload', 'Casting a spell reloads the gun in your hand. Once every 15 seconds.', { lanternglass: 6, quartz: 4 }, 1200, 'brass', 'lanternglass'),
  P('r_brass', 'ring', 'Brass Ring', 'bounceFull', 'Bounces set off your gun\'s on-hit effects as often as a direct hit does.', { brass: 6, coaldiamond: 4 }, 1800, 'brass', 'coaldiamond'),
  P('r_jade', 'ring', 'Jade Ring', 'contagion', 'When a burning, chilled, bleeding or shocked enemy dies, what it had spreads to the two nearest.', { hopjade: 6, slag: 4 }, 1800, 'steel', 'hopjade'),
  P('r_crystal', 'ring', 'Crystal Ring', 'twinMod', 'Each gun can hold one of its mods twice.', { hum: 6, seam: 4 }, 2400, 'silver', 'hum'),
  P('r_silver', 'ring', 'Gnomesilver Ring', 'pierceRamp', 'Each enemy a shot goes through makes it 15% stronger for the next.', { gnomesilver: 6, boneopal: 4 }, 2400, 'silver', 'boneopal', [['PierceRamp', 0.15]]),
  P('r_garnet', 'ring', 'Garnet Ring', 'overkill', 'Damage left over from a kill carries on to the nearest enemy.', { garnet: 6, abbeygold: 4 }, 3000, 'gold', 'garnet'),
  P('a_vale', 'amulet', 'Vale Amulet', 'killQ', 'Every kill takes half a second off your Q.', { amber: 4, ciderpearl: 4, grit: 4, copper: 4 }, 1600, 'brass', 'ciderpearl'),
  P('a_wood', 'amulet', 'Wildwood Amulet', 'spellElems', 'Your spells can set off your gun\'s element mods when they hit.', { mossagate: 4, bogpearl: 4, lanternglass: 4, quartz: 4 }, 2400, 'steel', 'mossagate'),
  P('a_works', 'amulet', 'Works Amulet', 'killRounds', 'Every kill with a gun puts rounds back in its magazine: one for every 15 it holds. A small magazine has a chance of one.', { coaldiamond: 4, brass: 4, hopjade: 4, slag: 4 }, 3200, 'brass', 'hopjade'),
  P('a_hill', 'amulet', 'Hill Amulet', 'spellCrit', 'Your spells can crit, using your crit chance and crit damage.', { seam: 4, hum: 4, gnomesilver: 4, boneopal: 4 }, 4000, 'silver', 'hum'),
  P('a_rot', 'amulet', 'Rot Amulet', 'spellKillCd', 'Every kill made by a spell takes half a second off your spells\' cooldowns.', { garnet: 4, abbeygold: 4, willowtear: 6 }, 5000, 'gold', 'willowtear'),
];
export const PIECE = Object.fromEntries(PIECES.map((p) => [p.id, p]));
// (NOTES 281) ranks: a piece goes from rank 1 to 3 with more of its own materials (its cost again for rank 2, twice it
// for rank 3) and spores (half again its price, then three times it). A plain ring's numbers grow (x1.5, x2; one more
// dash or jump at rank 3, and at rank 2 a faster dash or a higher jump); a rule-changer does its thing harder: RANK_UP.
export const JEWEL_MAX = 3;
export const rankCost = (P, r) => ({ mats: Object.fromEntries(Object.entries(P.cost).map(([m, n]) => [m, n * (r >= 2 ? 2 : 1)])), gold: Math.round(P.gold * (r >= 2 ? 3 : 1.5)) });   // to go from rank r to r + 1
const COUNT = { DashCharges: ['DashCooldown', 0.2], ExtraJumps: ['JumpPower', 0.15] };
export const rankMods = (P, r) => { const out = []; for (const [k, v] of P.mods) { if (COUNT[k]) { out.push([k, v + (r >= 3 ? 1 : 0)]); if (r >= 2) out.push(COUNT[k]); } else out.push([k, v * (r >= 3 ? 2 : r >= 2 ? 1.5 : 1)]); } return out; };
// what ranks 2 and 3 do, by perk (and the plain rings by their stat), in words
export const RANK_UP = {
  swapReload: ['two rounds', 'three rounds'], healAmmo: ['half again as much ammo', 'twice as much ammo'], critFree: ['two rounds back', 'three rounds back'],
  castReload: ['every 12 seconds', 'every 9 seconds'], bounceFull: ['and bounces hit 15% harder', 'and bounces hit 30% harder'], contagion: ['to the three nearest', 'to the four nearest'],
  twinMod: ['two mods may each sit twice', 'three mods may each sit twice'], pierceRamp: ['22% stronger', '30% stronger'], overkill: ['and a quarter more of it', 'and half as much again'],
  killQ: ['three quarters of a second', 'a whole second'], spellElems: ['three times in four', 'every time'], killRounds: ['one for every 12 it holds', 'one for every 10 it holds'],
  spellCrit: ['crits hit a quarter harder', 'crits hit half again as hard'], spellKillCd: ['three quarters of a second', 'a whole second'],
};
export const rankLine = (P, r) => { if (r < 2) return ''; if (P.perk && RANK_UP[P.perk]) return RANK_UP[P.perk][r - 2]; const M = rankMods(P, r); return M.map(([k, v]) => `${k} ${v < 1 && v > 0 ? '+' + Math.round(v * 100) + '%' : '+' + Math.round(v * 100) / 100}`).join(', '); };
export const jewelPic = (id, size = 64) => `<img class="jwpic" src="ui/items/${id}.webp" alt="" width="${size}" height="${size}" draggable="false">`;
