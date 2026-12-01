// The Jeweler (NOTES 130): Pennywhistle Gemcutter takes the Forge's place. Every level has its own material, dropped
// rarely by anything killed there (elites more often, the boss nearly always). Materials make rings and amulets; two
// rings and one amulet are worn at once, by every class. The effects are placeholders for now: plain stat bonuses.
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
export const matChance = (E) => (E.isBoss ? 0.5 : E.champion ? 0.2 : E.elite ? 0.03 : 0.0015);
const P = (id, kind, name, stat, v, text, cost, gold, metal, gem) => ({ id, kind, name, mods: [[stat, v]], text, cost, gold, metal, gem });
export const PIECES = [
  P('r_copper', 'ring', 'Copper Band', 'Damage', 0.05, '+5% damage', { copper: 3, grit: 2 }, 200, 'copper', 'amber'),
  P('r_amber', 'ring', 'Amber Ring', 'MaxHealth', 20, '+20 max health', { amber: 3, ciderpearl: 2 }, 200, 'brass', 'amber'),
  P('r_moss', 'ring', 'Moss Ring', 'Armor', 12, '+12 armor', { mossagate: 3, bogpearl: 2 }, 300, 'steel', 'mossagate'),
  P('r_lantern', 'ring', 'Lantern Ring', 'SpellPower', 6, '+6 spell power', { lanternglass: 3, quartz: 2 }, 300, 'brass', 'lanternglass'),
  P('r_brass', 'ring', 'Brass Ring', 'ReloadSpeed', 0.08, '+8% reload speed', { brass: 3, coaldiamond: 2 }, 450, 'brass', 'coaldiamond'),
  P('r_jade', 'ring', 'Jade Ring', 'FireRate', 0.04, '+4% fire rate', { hopjade: 3, slag: 2 }, 450, 'steel', 'hopjade'),
  P('r_crystal', 'ring', 'Crystal Ring', 'CritChance', 0.04, '+4% crit chance', { hum: 3, seam: 2 }, 600, 'silver', 'hum'),
  P('r_silver', 'ring', 'Gnomesilver Ring', 'MoveSpeed', 0.05, '+5% movement speed', { gnomesilver: 3, boneopal: 2 }, 600, 'silver', 'boneopal'),
  P('r_garnet', 'ring', 'Garnet Ring', 'CritDamage', 0.1, '+10% crit damage', { garnet: 3, abbeygold: 2 }, 750, 'gold', 'garnet'),
  P('a_vale', 'amulet', 'Vale Amulet', 'ShieldRegen', 20, '+20 shield', { amber: 2, ciderpearl: 2, grit: 2, copper: 2 }, 400, 'brass', 'ciderpearl'),
  P('a_wood', 'amulet', 'Wildwood Amulet', 'Evasion', 0.04, '+4% dodge chance', { mossagate: 2, bogpearl: 2, lanternglass: 2, quartz: 2 }, 600, 'steel', 'mossagate'),
  P('a_works', 'amulet', 'Works Amulet', 'MagSize', 0.08, '+8% magazine size', { coaldiamond: 2, brass: 2, hopjade: 2, slag: 2 }, 800, 'brass', 'hopjade'),
  P('a_hill', 'amulet', 'Hill Amulet', 'SpellPower', 10, '+10 spell power', { seam: 2, hum: 2, gnomesilver: 2, boneopal: 2 }, 1000, 'silver', 'hum'),
  P('a_rot', 'amulet', 'Rot Amulet', 'Damage', 0.08, '+8% damage', { garnet: 2, abbeygold: 2, willowtear: 3 }, 1250, 'gold', 'willowtear'),
];
export const PIECE = Object.fromEntries(PIECES.map((p) => [p.id, p]));
export const jewelPic = (id, size = 64) => `<img class="jwpic" src="ui/items/${id}.webp" alt="" width="${size}" height="${size}" draggable="false">`;
