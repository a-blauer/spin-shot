// Character cosmetics: what exists, what each piece looks like (palette + shape flags) and what unlocks it.
// `need` is [lifetime stat, amount]; no `need` means it is available from the start.
// The player is a gnome: a hat pulled down to the nose, a nose, a beard (or braids) and a small body. There is no face
// to model, so everything else is what you shape: the hat, the nose, the beard, the build and what is worn.
export const SLOTS = ['tone', 'hair', 'haircol', 'outfit', 'legs', 'boots', 'gloves', 'hat', 'face', 'neck', 'shoulder', 'waist', 'back',
  'hatcol', 'hatpat', 'hattip', 'nose', 'blush', 'beard', 'stache', 'body'];   // (new ones go last: a look is sent to other players in this order)
export const SLOT_NAMES = { tone: 'SKIN', hair: 'HAIR', haircol: 'BEARD AND HAIR COLOR', outfit: 'OUTFIT', legs: 'PANTS', boots: 'BOOTS', gloves: 'GLOVES', hat: 'HAT', face: 'FACE GEAR', neck: 'NECK', shoulder: 'SHOULDERS', waist: 'WAIST', back: 'BACK',
  hatcol: 'HAT COLOR', hatpat: 'HAT PATTERN', hattip: 'HAT TIP', nose: 'NOSE', blush: 'COMPLEXION', beard: 'BEARD', stache: 'MOUSTACHE', body: 'BODY' };
// the creator's pages, and what is on each
export const PAGES = [
  { id: 'build', name: 'BUILD', slots: [] },
  { id: 'hat', name: 'HAT', slots: ['hat', 'hatcol', 'hatpat', 'hattip'] },
  { id: 'beard', name: 'NOSE AND BEARD', slots: ['nose', 'tone', 'blush', 'beard', 'stache', 'hair', 'haircol'] },
  { id: 'clothes', name: 'CLOTHES', slots: ['outfit', 'legs', 'boots', 'gloves'] },
  { id: 'extras', name: 'EXTRAS', slots: ['face', 'neck', 'shoulder', 'waist', 'back'] },
];
// Sliders, each from -1 to 1 with 0 the ordinary gnome. The first three change how you play; the rest are only looks.
export const SHAPES = [
  { id: 'arms', name: 'Arm length', lo: 'Short', hi: 'Long', page: 'build' },   // looks only now (NOTES 137)
  { id: 'legs', name: 'Leg length', lo: 'Short', hi: 'Long', page: 'build' },
  { id: 'weight', name: 'Weight', lo: 'Skinny', hi: 'Heavy', page: 'build' },
  { id: 'head', name: 'Head and hat size', lo: 'Small', hi: 'Large', page: 'build' },
  { id: 'hatH', name: 'Hat height', lo: 'Squat', hi: 'Towering', page: 'hat' },
  { id: 'hatF', name: 'Hat flop', lo: 'Stiff', hi: 'Floppy', page: 'hat' },
  { id: 'brim', name: 'Brim', lo: 'Narrow', hi: 'Wide', page: 'hat' },
  { id: 'nose', name: 'Nose size', lo: 'Small', hi: 'Big', page: 'beard' },
  { id: 'beardL', name: 'Beard length', lo: 'Short', hi: 'Long', page: 'beard' },
  { id: 'beardW', name: 'Beard fullness', lo: 'Thin', hi: 'Bushy', page: 'beard' },
];
export const FACE_PRESETS = [];
const cl = (v) => Math.max(-1, Math.min(1, +v || 0));
export const DEFAULT_SHAPE = { arms: 0, legs: 0, weight: 0, head: 0, hatH: 0, hatF: 0, brim: 0, nose: 0, beardL: 0, beardW: 0 };
export const shapeOf = (look) => { const o = {}, s = (look && look.shape) || {}; for (const K of SHAPES) o[K.id] = s[K.id] === undefined ? DEFAULT_SHAPE[K.id] : cl(s[K.id]); return o; };
// What a body is worth in a fight. Long arms reach further with a blade and hold a kicking gun less steadily; long legs
// jump and dash further and run slower; weight is health against being easy to hit, and the thin can slip a blow.
export function bodyStats(look) {   // the body no longer changes how you play (NOTES 137): every build is the same in a fight
  return { reach: 1, spread: 1, jump: 1, dash: 1, speed: 1, health: 1, hit: 1, evade: 0 };
}
export function bodyStatsOld(look) {
  const s = shapeOf(look), a = s.arms, l = s.legs, w = s.weight;
  return {
    reach: 1 + 0.15 * a, spread: 1 + 0.2 * a,
    jump: 1 + 0.12 * Math.max(0, l), dash: 1 + 0.15 * l, speed: 1 - 0.08 * l,
    health: 1 + (w > 0 ? 0.25 : 0.2) * w, hit: 1 + 0.3 * Math.max(0, w), evade: 0.15 * Math.max(0, -w),
  };
}
const pc = (v) => `${v > 0 ? '+' : ''}${Math.round(v * 100)}%`;
// the same, in words, for the creator: [text, good?] per line, by slider
export function bodyStatLines(look) {
  return { arms: [], legs: [], weight: [] };   // nothing to say: looks only (NOTES 137)
}
export function bodyStatLinesOld(look) {
  const B = bodyStatsOld(look), s = shapeOf(look), L = { arms: [], legs: [], weight: [] };
  if (s.arms) { L.arms.push([`${pc(B.reach - 1)} melee spell reach`, s.arms > 0]); L.arms.push([`${pc(B.spread - 1)} spread on automatic guns`, s.arms < 0]); }
  if (s.legs > 0) { L.legs.push([`${pc(B.jump - 1)} jump height`, true]); L.legs.push([`${pc(B.dash - 1)} dash distance`, true]); L.legs.push([`${pc(B.speed - 1)} movement speed`, false]); }
  if (s.legs < 0) { L.legs.push([`${pc(B.speed - 1)} movement speed`, true]); L.legs.push([`${pc(B.dash - 1)} dash distance`, false]); }
  if (s.weight > 0) { L.weight.push([`${pc(B.health - 1)} health`, true]); L.weight.push([`${pc(B.hit - 1)} bigger to hit`, false]); }
  if (s.weight < 0) { L.weight.push([`${pc(B.health - 1)} health`, false]); L.weight.push([`${Math.round(B.evade * 100)}% chance to evade a hit`, true]); }
  return L;
}
const STAT_TEXT = { kills: 'Kill # enemies', headshots: 'Get # headshot kills', bestRound: 'Reach round #', bosses: 'Defeat # bosses', runs: 'Play # runs', eliteKills: 'Kill # elites',
  chests: 'Open # chests', moneyEarned: 'Earn $# in total', wins: 'Clear Deadwater Gulch', mastered: 'Master # guns', airKills: 'Get # kills in the air', tier3: 'Give one gun three modifiers',
  dRoom: 'Clear level #', dAsc: 'Ascend guns # times', meleeKills: 'Get # melee kills', dWins: 'Clear every level # times', dRooms: 'Clear # levels', mods: 'Evolve guns # times', dEvo: 'Evolve one gun # times', wallKills: 'Get # kills while wall-running' };
export const needText = (I) => (!I.need ? '' : I.needLabel ? I.needLabel : (STAT_TEXT[I.need[0]] || 'Keep playing').replace('#', I.need[1].toLocaleString()).replace(/\b1 (bosses|runs|guns|times)/, (m, w) => '1 ' + w.replace(/e?s$/, '')));

export const COSMETICS = {
  body: [{ id: 'm', name: 'Man' }, { id: 'f', name: 'Woman' }],   // (NOTES 434)
  // what shows of the hair below the hat
  hair: [
    { id: 'none', name: 'None' }, { id: 'tufts', name: 'Side Tufts' }, { id: 'braids', name: 'Braids' }, { id: 'pigtails', name: 'Pigtails' }, { id: 'long', name: 'Long' }, { id: 'pony', name: 'Ponytail' },
    { id: 'mullet', name: 'Mullet' }, { id: 'shaggy', name: 'Shaggy' }, { id: 'bun', name: 'Low Bun' }, { id: 'curls', name: 'Ringlets' }, { id: 'sidebraid', name: 'Side Braid' },   // (NOTES 310)
  ],
  haircol: [
    { id: 'snow', name: 'Snow', c: 0xf4f0e6 },
    { id: 'brown', name: 'Brown', c: 0x3a2a22 }, { id: 'black', name: 'Black', c: 0x1c1a20 }, { id: 'blonde', name: 'Blonde', c: 0xe0b860 }, { id: 'ginger', name: 'Ginger', c: 0xb0502a },
    { id: 'grey', name: 'Grey', c: 0xb8b2a8 }, { id: 'teal', name: 'Teal', c: 0x1f8a8a, need: ['kills', 3600] }, { id: 'pink', name: 'Pink', c: 0xe86a9a, need: ['chests', 100] },
    { id: 'red', name: 'Blood Red', c: 0xbc3226, need: ['headshots', 1600] }, { id: 'white', name: 'White', c: 0xf2e8d5, need: ['dRoom', 6] }, { id: 'goldh', name: 'Gold', c: 0xffcd5a, need: ['dRooms', 80] },
    { id: 'dkbrown', name: 'Dark Brown', c: 0x241812 }, { id: 'auburn', name: 'Auburn', c: 0x7a2e1a }, { id: 'sandy', name: 'Sandy', c: 0xb89060 }, { id: 'platinum', name: 'Platinum', c: 0xe8e0c8 },
    { id: 'silver', name: 'Silver', c: 0x8e9098 }, { id: 'blue', name: 'Blue', c: 0x2a5ad0 }, { id: 'green', name: 'Green', c: 0x3f9a4a }, { id: 'purple', name: 'Purple', c: 0x7a3ab0 },
    // (NOTES 433) opened by mastery levels (ml), made in mastery_cos.js
    { id: 'emberh', name: 'Ember', c: 0x4a1a10, tip: 0xff9a24, glow: 0.7, ml: 12 }, { id: 'starh', name: 'Starlight', c: 0x9fb8e8, tip: 0xeaf4ff, glow: 0.34, ml: 19 },
  ],
  boots: [
    { id: 'work', name: 'Work Boots', a: 0x4E3324, b: 0x2a1c14 }, { id: 'cowboy', name: 'Cowboy Boots', a: 0x6a4a32, b: 0x3a2a22 }, { id: 'sneak', name: 'Sneakers', a: 0xf2e8d5, b: 0xbc3226 },
    { id: 'rubber', name: 'Rubber Boots', a: 0xe8c81e, b: 0x2a2430, need: ['runs', 18] }, { id: 'blackb', name: 'Black Boots', a: 0x1c1a20, b: 0x140d12, need: ['kills', 2200] },
    { id: 'sandal', name: 'Sandals', a: 0x8a5a3c, b: 0x4E3324, need: ['chests', 90] }, { id: 'snake', name: 'Snakeskin', a: 0x4f8a5a, b: 0xffcd5a, need: ['eliteKills', 150] },
    { id: 'peg', name: 'Peg Leg', a: 0x8a6a42, b: 0x3a2a22, style: 'peg', need: ['bosses', 8] }, { id: 'redb', name: 'Red Boots', a: 0xbc3226, b: 0xf2e8d5, need: ['dRoom', 8] },
    { id: 'goldb', name: 'Gold Boots', a: 0xe0ac2a, b: 0xfff4d8, need: ['dRooms', 100] },
    { id: 'wellies', name: 'Wellies', a: 0x3f6f4a, b: 0x2a3a2a, fresh: true, price: 300 }, { id: 'clogs', name: 'Clogs', a: 0xd8a860, b: 0x8a5a32, fresh: true, price: 340 },
    { id: 'slippers', name: 'Slippers', a: 0xbc3226, b: 0xf2e8d5, fresh: true, price: 280 }, { id: 'hikers', name: 'Hikers', a: 0xb07a48, b: 0x2a1c14, fresh: true, price: 320 },
    // (NOTES 433) opened by mastery levels (ml), made in mastery_cos.js
    { id: 'smithb', name: 'Brass-toed Boots', a: 0x5a3820, b: 0xc9963e, ml: 4 }, { id: 'runeb', name: 'Runed Boots', a: 0x3a332e, b: 0xb08648, c: 0x5a616c, ml: 11 },
    // (NOTES 481) what challenges give (ch, meta.js), made in challenge_cos.js
    { id: 'winged', name: 'Winged Boots', a: 0x8e4a2c, b: 0xe8b648, ch: 'air100' }, { id: 'hobnail', name: 'Old Hobnail\u2019s Boots', a: 0x5a3a24, b: 0x8a9098, ch: 'talents30' },
    { id: 'flippers', name: 'Flippers', a: 0x1f8f96, b: 0xf08a2c, ch: 'lvgun33' },
  ],
  gloves: [
    { id: 'bare', name: 'Bare Hands' }, { id: 'leather', name: 'Leather', a: 0x4E3324, b: 0xC9A46A }, { id: 'blackg', name: 'Black', a: 0x1c1a20, b: 0x6a2030, need: ['kills', 300] },
    { id: 'whiteg', name: 'Parlor White', a: 0xece6d6, b: 0xE8B83A, need: ['chests', 75] }, { id: 'redg', name: 'Red', a: 0xbc3226, b: 0x140d12, need: ['headshots', 650] },
    { id: 'wraps', name: 'Hand Wraps', a: 0xd8d2c4, b: 0xb8b2a8, need: ['runs', 15] },
    { id: 'hazg', name: 'Rubber', a: 0xe8c81e, b: 0x140d12, need: ['bosses', 8] }, { id: 'boneg', name: 'Bone', a: 0xe8dcc0, b: 0x3a2a30, need: ['mods', 15] },
    { id: 'goldg', name: 'Gilded', a: 0xE0AC2A, b: 0xfff4d8, need: ['dRoom', 15] },
    { id: 'bracers', name: 'Studded Bracers', a: 0x6e4226, b: 0xc9963e, need: ['claim:c:brawler:1', 1], needLabel: 'Training Yard: Brawler' },
    { id: 'gauntlets', name: 'Iron Gauntlets', a: 0x8e9098, b: 0x5a4430, fresh: true, need: ['bosses', 20] },
    { id: 'woolg', name: 'Wool Gloves', a: 0x5a3a5a, b: 0xe8dcc4, fresh: true, price: 220 },
    // (NOTES 433) opened by mastery levels (ml), made in mastery_cos.js
    { id: 'smithg', name: 'Gunsmith\u2019s Gloves', a: 0x6e4526, b: 0xc9963e, ml: 1 }, { id: 'runeg', name: 'Runed Gauntlets', a: 0x565c66, b: 0xb08648, ml: 9 }, { id: 'magmag', name: 'Magma Fists', a: 0x352f36, b: 0xff7a1c, ml: 27 },
    // (NOTES 481) what challenges give (ch, meta.js), made in challenge_cos.js
    { id: 'jeweler', name: 'Jeweler\u2019s Gloves', a: 0x1f4a3a, b: 0xe8b648, ch: 'win_mine' }, { id: 'paws', name: 'Bear Paws', a: 0x6a4428, b: 0xeadfc2, ch: 'jewel3' },
    { id: 'shellg', name: 'Crab Gauntlets', a: 0xd8482c, b: 0xf0d8a8, ch: 'lvgun35' },
  ],
  neck: [
    { id: 'none', name: 'None' }, { id: 'kerchief', name: 'Neckerchief', a: 0xbc3226, b: 0xf2e8d5 }, { id: 'bolo', name: 'Bolo Tie', a: 0x140d12, b: 0x1f8a8a },
    { id: 'scarf', name: 'Long Scarf', a: 0x1f6a6a, b: 0xffcd5a, need: ['runs', 9] }, { id: 'bowtie', name: 'Bow Tie', a: 0xbc3226, b: 0x140d12, need: ['chests', 60] },
    { id: 'chain', name: 'Gold Chain', a: 0xffcd5a, b: 0xffcd5a, need: ['dRooms', 25] }, { id: 'bandolier', name: 'Bandolier', a: 0x4E3324, b: 0xe0ac2a, need: ['kills', 3000] },
    { id: 'teeth', name: 'Tooth Necklace', a: 0x3a2a22, b: 0xf2e8d5, need: ['eliteKills', 100] }, { id: 'lei', name: 'Lei', a: 0xe86a9a, b: 0xffcd5a, need: ['dRoom', 5] },
    { id: 'noose', name: "Sailor's Knot", a: 0xc9a46a, b: 0x8a6a42, need: ['bosses', 12] }, { id: 'medal', name: 'Medal', a: 0x34506a, b: 0xffcd5a, need: ['dWins', 1] },
    { id: 'ruff', name: 'Ruff', a: 0xf6f2e8, b: 0xe2dccb, fresh: true, price: 380 }, { id: 'cowbell', name: 'Cowbell', a: 0x6a4a32, b: 0xd8b04a, fresh: true, price: 300 },
    { id: 'pearls', name: 'Pearls', a: 0xf6f0e6, b: 0xd8c8b0, fresh: true, price: 420 }, { id: 'locket', name: 'Locket', a: 0xc9a43a, b: 0xe86a9a, fresh: true, need: ['dRooms', 100] },
    // (NOTES 481) what challenges give (ch, meta.js), made in challenge_cos.js
    { id: 'gatekey', name: 'Gate Key', a: 0x4a3020, b: 0x9298a2, ch: 'lvgun2' }, { id: 'amulet', name: 'Spore Amulet', a: 0xe8b648, b: 0x9be24a, ch: 'maps3' }, { id: 'ringcord', name: 'Ring on a Cord', a: 0x5a3a22, b: 0xe8b648, ch: 'win' },
    { id: 'clam', name: 'Singing Clam', a: 0xe8785e, b: 0xf6f0e4, ch: 'lvgun34' },
  ],
  shoulder: [
    { id: 'none', name: 'None' }, { id: 'patch', name: 'Leather Pad', a: 0x4E3324, b: 0xC9A46A }, { id: 'epaulette', name: 'Epaulettes', a: 0xffcd5a, b: 0xbc3226, need: ['kills', 1800] },
    { id: 'pauldron', name: 'Steel Pauldron', a: 0x9aa0aa, b: 0x46464e, need: ['bosses', 4] }, { id: 'spikes', name: 'Spiked Pads', a: 0x1c1a20, b: 0xd8d2c4, need: ['eliteKills', 200] },
    { id: 'crow', name: 'Crow', a: 0x1c1a20, b: 0xe0ac2a, need: ['headshots', 950] }, { id: 'parrot', name: 'Parrot', a: 0xbc3226, b: 0x1f8a4c, need: ['dRooms', 40] },
    { id: 'fur', name: 'Fur Mantle', a: 0x6a4a32, b: 0xcdbf9a, need: ['dRoom', 9] }, { id: 'roll', name: 'Blanket Roll', a: 0xb0603a, b: 0xe8c24a, need: ['runs', 30] },
    { id: 'lantern', name: 'Lantern', a: 0x3a3a40, b: 0xffe27a, need: ['airKills', 350] },
    { id: 'owl', name: 'Owl', a: 0x8a6a42, b: 0xe8dcc4, fresh: true, need: ['headshots', 3000] }, { id: 'frog', name: 'Frog', a: 0x5a9a3a, b: 0xe8e0a0, fresh: true, price: 400 },
    { id: 'toadstool', name: 'Toadstool Pal', a: 0xbc3226, b: 0xf2e8d5, fresh: true, price: 360 },
    // (NOTES 433) opened by mastery levels (ml), made in mastery_cos.js
    { id: 'dragon', name: 'Little Dragon', a: 0x2f8a5a, b: 0xe8c060, ml: 7 }, { id: 'golem', name: 'Shoulder Golem', a: 0x8d8578, b: 0x6f8f3a, ml: 12 }, { id: 'moth', name: 'Moon Moth', a: 0xb8e6c4, b: 0xf6f2e6, ml: 15 }, { id: 'dragonpads', name: 'Dragonscale Pads', a: 0x1c6a4c, b: 0xe0a83e, ml: 23 },
    // (NOTES 481) what challenges give (ch, meta.js), made in challenge_cos.js
    { id: 'antlers', name: 'Hunter\u2019s Antlers', a: 0x6a4428, b: 0xcdb48a, ch: 'elite25' }, { id: 'tusks', name: 'Behemoth Tusks', a: 0x4a3a34, b: 0xeadfc2, ch: 'hard8' }, { id: 'crystals', name: 'Crystal Pads', a: 0x5a5a66, b: 0x4ad0d8, ch: 'lvgun14' },
    { id: 'goldgnome', name: 'Golden Gnome', a: 0xe8b03a, b: 0xf6e0a0, ch: 'legend10' }, { id: 'magpie', name: 'Magpie', a: 0x16181e, b: 0x2a6ad0, ch: 'win_frost' }, { id: 'troll', name: 'Little Troll', a: 0x7c7086, b: 0xc4b2ac, ch: 'lvgun28' }, { id: 'orbit', name: 'Circling Spores', a: 0xf2e8d5, b: 0x9be24a, ch: 'maps6' },
    { id: 'gull', name: 'Harbor Gull', a: 0x8f9aa6, b: 0x5f86a8, ch: 'lvgun31' }, { id: 'gargoyle', name: 'Little Gargoyle', a: 0x8c8a92, b: 0xff9a2e, ch: 'lvgun39' },
  ],
  waist: [
    { id: 'belt', name: 'Plain Belt' }, { id: 'holster', name: 'Holster', a: 0x4E3324, b: 0x2a2a32 }, { id: 'twin', name: 'Twin Holsters', a: 0x3a2a22, b: 0x46464e, need: ['kills', 700] },
    { id: 'ammo', name: 'Ammo Belt', a: 0x4E3324, b: 0xe0ac2a, need: ['headshots', 500] }, { id: 'sash', name: 'Sash', a: 0xbc3226, b: 0xffcd5a, need: ['runs', 12] },
    { id: 'tool', name: 'Tool Belt', a: 0x8a6a42, b: 0x9aa0aa, need: ['dEvo', 3] }, { id: 'rope', name: 'Rope Coil', a: 0xc9a46a, b: 0x8a6a42, need: ['airKills', 200] },
    { id: 'chips', name: 'Coin Pouch', a: 0x1f5a3c, b: 0xbc3226, need: ['chests', 150] }, { id: 'champ', name: 'Champion Belt', a: 0x140d12, b: 0xffcd5a, need: ['bosses', 16] },
    { id: 'skulls', name: 'Skull Trophies', a: 0x3a2a22, b: 0xf2e8d5, need: ['kills', 9600] },
    { id: 'quickdraw', name: 'Quickdraw Rig', a: 0x5a3a24, b: 0x3a3a42, need: ['claim:c:gunslinger:2', 1], needLabel: 'Training Yard: Gunslinger' },
    { id: 'canteen', name: 'Canteen', a: 0x5a6a3a, b: 0x8e9098, fresh: true, price: 260 }, { id: 'keys', name: 'Ring of Keys', a: 0x6a4a32, b: 0xc9a43a, fresh: true, price: 300 },
    { id: 'herbs', name: 'Herb Pouch', a: 0x8a5a32, b: 0x4a7a2c, fresh: true, price: 240 },
    // (NOTES 433) opened by mastery levels (ml), made in mastery_cos.js
    { id: 'horn', name: 'Powder Horn', a: 0x5a3a22, b: 0xc9963e, ml: 6 }, { id: 'kingbelt', name: 'Belt of the Old Hold', a: 0x5a1018, b: 0xe8b648, ml: 28 },
    // (NOTES 481) what challenges give (ch, meta.js), made in challenge_cos.js
    { id: 'tankard', name: 'Tankard', a: 0x9a6a3c, b: 0x8e9098, ch: 'rooms100' }, { id: 'sporejar', name: 'Spore Jar', a: 0xbc3226, b: 0xd8c08a, ch: 'wall150' }, { id: 'tome', name: 'Binder\u2019s Tome', a: 0x6a1c24, b: 0xc9963e, ch: 'fort15' }, { id: 'vials', name: 'Vial Belt', a: 0x5a3a22, b: 0xff7a2a, ch: 'melee1' },
    { id: 'anchor', name: 'Anchor and Chain', a: 0x55667a, b: 0xd2ab6c, ch: 'lvgun32' },
  ],
  tone: [
    { id: 't1', name: 'Sand', c: 0xe2b48a }, { id: 't2', name: 'Clay', c: 0xc98a5e }, { id: 't3', name: 'Umber', c: 0x8a5a3c }, { id: 't4', name: 'Dusk', c: 0x5e3d2c },
    { id: 't5', name: 'Bone', c: 0xf2e8d5 }, { id: 't6', name: 'Rot', c: 0x8fae6a, need: ['kills', 6000] }, { id: 't7', name: 'Ghost', c: 0x9fd6e0, need: ['dRoom', 8] }, { id: 't8', name: 'Gold', c: 0xe0ac2a, need: ['dWins', 1] },
    { id: 't9', name: 'Porcelain', c: 0xf3d3bd }, { id: 't10', name: 'Honey', c: 0xd9a06c }, { id: 't11', name: 'Bronze', c: 0xa86c44 }, { id: 't12', name: 'Chestnut', c: 0x74472e }, { id: 't13', name: 'Ebony', c: 0x40291f },
  ],
  outfit: [
    { id: 'drifter', name: 'Drifter', a: 0xd8c6a0, b: 0x5c6a3c, c: 0x6a4228, style: 'wanderer' },   // linen shirt, leather vest, a hooded wool mantle
    { id: 'rancher', name: 'Rancher', a: 0x3f6f8a, b: 0xf2e8d5, c: 0x6a4a32, style: 'shirt' },
    { id: 'mechanic', name: 'Mechanic', a: 0x46586a, b: 0xffcd5a, c: 0x2a2430, style: 'overalls', need: ['runs', 9] },
    { id: 'undertaker', name: 'Undertaker', a: 0x24202a, b: 0x6a2030, c: 0xece6d6, style: 'coat', need: ['kills', 300] },
    { id: 'dealer', name: 'Barkeep', a: 0x1f5a3c, b: 0xE8B83A, c: 0xece6d6, style: 'vest', need: ['chests', 75] },
    { id: 'lumber', name: 'Lumberjack', a: 0xbc3226, b: 0x140d12, c: 0x6a4a32, style: 'plaid', need: ['kills', 1800] },
    { id: 'sheriff', name: 'Sheriff', a: 0x8a6a42, b: 0xffcd5a, c: 0x3a2a22, style: 'badge', need: ['headshots', 400] },
    { id: 'convict', name: 'Convict', a: 0xf2e8d5, b: 0x140d12, c: 0x8a8a90, style: 'stripes', need: ['eliteKills', 50] },
    { id: 'pinstripe', name: 'Pinstripe', a: 0x2a2a3c, b: 0x8a8ab0, c: 0xf0ece0, style: 'suit', need: ['dEvo', 3] },
    { id: 'showman', name: 'Showman', a: 0x7a2a8a, b: 0xffcd5a, c: 0xf2e8d5, style: 'coat', need: ['dRooms', 30] },
    { id: 'hazmat', name: 'Hazmat', a: 0xe8c81e, b: 0x140d12, c: 0x3a3a40, style: 'hazmat', need: ['bosses', 8] },
    { id: 'bones', name: 'Bone Suit', a: 0x1c1a20, b: 0xf2e8d5, c: 0x9c1f24, style: 'bones', need: ['mods', 15] },
    { id: 'highroller', name: 'Cattle Baron', a: 0xf2e8d5, b: 0xbc3226, c: 0xffcd5a, style: 'suit', need: ['dRooms', 120] },
    { id: 'gilded', name: 'Gilded', a: 0x5a0f1c, b: 0xFFD860, c: 0xfff4d8, style: 'coat', need: ['dRoom', 15] },
    { id: 'duster', name: 'Long Duster', a: 0x8a6a4a, b: 0x5a4430, c: 0x3a2a22, style: 'duster', need: ['claim:c:gunslinger:1', 1], needLabel: 'Training Yard: Gunslinger' },
    { id: 'singlet', name: 'Strongman', a: 0xbc3226, b: 0xf2e8d5, c: 0x3a2a22, style: 'singlet', need: ['claim:c:brawler:2', 1], needLabel: 'Training Yard: Brawler' },
    { id: 'apron', name: "Smith's Apron", a: 0x6a4a32, b: 0xc9a46a, c: 0x2a2430, style: 'apron', need: ['claim:c:engineer:1', 1], needLabel: 'Training Yard: Engineer' },
    { id: 'scout', name: "Scout's Coat", a: 0x4e5f34, b: 0x8a5a32, c: 0x4a3018, style: 'master', need: ['claim:c:sniper:1', 1], needLabel: 'Training Yard: Sniper' },
    { id: 'quilted', name: 'Blast Jacket', a: 0x2f4a3a, b: 0xe0ac2a, c: 0x24202a, style: 'quilted', need: ['claim:c:bomber:1', 1], needLabel: 'Training Yard: Bomber' },
    { id: 'woodsman', name: 'Woodsman', a: 0x2f6a3a, b: 0x140d12, c: 0x6a4a32, style: 'plaid', fresh: true, price: 520 },
    { id: 'evening', name: 'Evening Suit', a: 0x1c1a20, b: 0x6a6a72, c: 0xf6f2e8, style: 'suit', fresh: true, price: 700 },
    { id: 'oilskin', name: 'Oilskin Coat', a: 0xe8c81e, b: 0x8a6a1e, c: 0x3a3a40, style: 'coat', fresh: true, price: 600 },
    { id: 'gardener', name: 'Gardener', a: 0x3f6f4a, b: 0xf6d04a, c: 0x6a4a32, style: 'overalls', fresh: true, price: 480 },
    { id: 'mariner', name: 'Mariner', a: 0xf2e8d5, b: 0x24345a, c: 0x6a4a32, style: 'stripes', fresh: true, price: 520 },
    { id: 'bandit', name: 'Bandit', a: 0x24202a, b: 0xbc3226, c: 0xd8c6a0, style: 'vest', fresh: true, price: 560 },
    { id: 'greyduster', name: 'Grey Duster', a: 0x6a6a72, b: 0x46464e, c: 0x2a2430, style: 'duster', fresh: true, need: ['kills', 9000] },
    { id: 'marshal', name: 'Marshal', a: 0x24345a, b: 0xd8dce6, c: 0x3a2a22, style: 'badge', fresh: true, need: ['eliteKills', 400] },
    // (NOTES 309, 310) more outfits that drop on any level or early ones
    { id: 'tabard', name: "Knight's Tabard", a: 0x9aa0aa, b: 0x24345a, c: 0xbc3226, style: 'tabard' },
    { id: 'patchwork', name: 'Patchwork', a: 0x7a5034, b: 0x5a7a3a, c: 0xc98a5e, style: 'patchwork' },
    { id: 'bandolero', name: 'Bandolero', a: 0xd8c6a0, b: 0x5a3a22, c: 0xc9a43a, style: 'bandolier' },
    { id: 'brigandine', name: 'Brigandine', a: 0x6a1c24, b: 0xe0ac2a, c: 0x3a2a22, style: 'brigandine' },
    { id: 'knit', name: 'Winter Knit', a: 0x8a2a2a, b: 0xf2e8d5, c: 0x2f4a3a, style: 'knit' },
    { id: 'aran', name: 'Cream Knit', a: 0xe0d4b4, b: 0x7a5a3a, c: 0x9a8a6a, style: 'knit' },
    { id: 'farmhand', name: 'Farmhand', a: 0x9a5a3a, b: 0xf2e8d5, c: 0x6a4a32, style: 'shirt' },
    { id: 'miner', name: 'Miner', a: 0x8a8a90, b: 0x3a4a6a, c: 0x2a2430, style: 'overalls' },
    { id: 'hunter', name: 'Hunter', a: 0x6a4a2a, b: 0xe0ac2a, c: 0x3a2a22, style: 'plaid' },
    { id: 'tinker', name: 'Tinker', a: 0x6a4a32, b: 0xc9a43a, c: 0xece6d6, style: 'vest' },
    { id: 'postman', name: 'Postman', a: 0x3a4a6a, b: 0xe0ac2a, c: 0x24202a, style: 'badge' },
    { id: 'deckhand', name: 'Deckhand', a: 0xf2e8d5, b: 0xa8282a, c: 0x3a2a22, style: 'stripes' },
    // (NOTES 433) opened by mastery levels (ml), made in mastery_cos.js
    { id: 'gunsmith', name: 'Gunsmith\u2019s Coat', a: 0x6e4526, b: 0x4a2f1c, c: 0xe2d2ae, style: 'master', ml: 3 },
    { id: 'runeplate', name: 'Runeplate', a: 0x5a616c, b: 0xb08648, c: 0x3e4046, style: 'master', ml: 10 },
    { id: 'moonrobe', name: 'Moonlit Robe', a: 0x1c2c5a, b: 0xd6deec, c: 0x2c4478, style: 'master', ml: 17 },
    { id: 'magma', name: 'Magma Plate', a: 0x352f36, b: 0xff7a1c, c: 0x2b262c, style: 'master', ml: 25 },
    { id: 'dragonmail', name: 'Dragonscale Mail', a: 0x1c6a4c, b: 0xe0a83e, c: 0x7a2018, style: 'master', ml: 22 },
    { id: 'nightrobe', name: 'Robe of the Night Sky', a: 0x14265a, b: 0xe0ac3c, c: 0x101e4c, style: 'master', ml: 31 },
    { id: 'oldking', name: 'Mantle of the Old Hold', a: 0x8e1a28, b: 0xe8b648, c: 0x5a1018, style: 'master', ml: 33 },
    { id: 'scarecrow', name: 'Scarecrow', a: 0x8a6238, b: 0xa8402e, c: 0x5f7a4a, style: 'master', ch: 'lvgun36' },
  ],
  legs: [
    { id: 'denim', name: 'Denim', a: 0x34506a, b: 0x4E3324 }, { id: 'dust', name: 'Dusters', a: 0x8a7a5e, b: 0x3a2a22 },
    { id: 'black', name: 'Blacks', a: 0x1c1a20, b: 0x140d12, need: ['kills', 1200] }, { id: 'chaps', name: 'Chaps', a: 0x6a4a32, b: 0x8a5a3c, chaps: true, need: ['dRoom', 4] },
    { id: 'red', name: 'Reds', a: 0x8a1f24, b: 0xf2e8d5, need: ['headshots', 1200] }, { id: 'teal', name: 'Teals', a: 0x1f6a6a, b: 0xffcd5a, need: ['airKills', 300] },
    { id: 'white', name: 'Whites', a: 0xece6d6, b: 0xbc3226, need: ['chests', 200] }, { id: 'goldl', name: 'Gold Trim', a: 0x2a2430, b: 0xffcd5a, stripe: true, need: ['bosses', 16] },
    { id: 'olive', name: 'Olive Drab', a: 0x5a6a3a, b: 0x3a4a2a, fresh: true, price: 260 }, { id: 'cord', name: 'Corduroys', a: 0x7a5034, b: 0x5a3a22, fresh: true, price: 300 },
    { id: 'patched', name: 'Patched Denim', a: 0x34506a, b: 0xbc3226, fresh: true, price: 320 }, { id: 'tartan', name: 'Tartan', a: 0x8a1f24, b: 0x24345a, fresh: true, need: ['meleeKills', 600] },
  ],
  hat: [
    { id: 'gnome', name: 'Gnome Hat', a: 0xa62c22, b: 0xf2e8d5 }, { id: 'straight', name: 'Pointed', a: 0x1f8a8a, b: 0xffcd5a }, { id: 'curl', name: 'Curled Tip', a: 0x2f6a3a, b: 0xe0ac2a },
    { id: 'stocking', name: 'Stocking Cap', a: 0xb0502a, b: 0xf2e8d5 }, { id: 'wizard', name: 'Wide Brim', a: 0x34406a, b: 0xffcd5a }, { id: 'jester', name: 'Two Points', a: 0x7a2a8a, b: 0xe0ac2a },
    { id: 'mushroom', name: 'Toadstool', a: 0xbc3226, b: 0xf2e8d5 }, { id: 'acorn', name: 'Acorn Cap', a: 0x7a5a36, b: 0x4E3324 }, { id: 'pot', name: 'Cooking Pot', a: 0x6a6a72, b: 0x3a3a40 },
    { id: 'cowboy', name: 'Cowboy Hat', a: 0x3a2a22, b: 0xbc3226 }, { id: 'cap', name: 'Trucker Cap', a: 0xbc3226, b: 0xf2e8d5 },
    { id: 'bowler', name: 'Bowler', a: 0x1c1a20, b: 0x6a2030, need: ['kills', 600] }, { id: 'beanie', name: 'Beanie', a: 0x1f6a6a, b: 0xffcd5a, need: ['runs', 15] },
    { id: 'visor', name: 'Telegraph Visor', a: 0x1f8a4c, b: 0x140d12, need: ['chests', 30] }, { id: 'tophat', name: 'Top Hat', a: 0x140d12, b: 0xbc3226, need: ['dRoom', 5] },
    { id: 'sombrero', name: 'Sombrero', a: 0xe0b060, b: 0xbc3226, need: ['kills', 4800] }, { id: 'miner', name: 'Miner Helmet', a: 0xe8c81e, b: 0xfff4d8, need: ['bosses', 4] },
    { id: 'fez', name: 'Fez', a: 0xa01f24, b: 0xffcd5a, need: ['dRooms', 15] }, { id: 'cone', name: 'Traffic Cone', a: 0xf07a1e, b: 0xf2e8d5, need: ['airKills', 150] },
    { id: 'whitehat', name: 'White Hat', a: 0xece6d6, b: 0xffcd5a, need: ['headshots', 2400] }, { id: 'horns', name: 'Horned Helm', a: 0x8a8a90, b: 0xf2e8d5, need: ['eliteKills', 200] },
    { id: 'halo', name: 'Halo', a: 0xf2e8d5, b: 0xffe27a, need: ['dRoom', 10] }, { id: 'crown', name: 'Crown', a: 0xffcd5a, b: 0xbc3226, need: ['dWins', 1] },
    { id: 'gambler', name: "Gambler's Hat", a: 0x24202a, b: 0xb8862e, need: ['claim:c:gunslinger:0', 1], needLabel: 'Training Yard: Gunslinger' },
    { id: 'flatcap', name: 'Flat Cap', a: 0x6a5a4a, b: 0x3a3028, need: ['claim:c:brawler:0', 1], needLabel: 'Training Yard: Brawler' },
    { id: 'welder', name: "Welder's Cap", a: 0x3a4a5a, b: 0x2a2a30, need: ['claim:c:engineer:0', 1], needLabel: 'Training Yard: Engineer' },
    { id: 'boonie', name: 'Boonie Hat', a: 0x5a6a3a, b: 0x3a4a2a, need: ['claim:c:sniper:0', 1], needLabel: 'Training Yard: Sniper' },
    { id: 'blasthood', name: 'Blast Hood', a: 0x2f4a3a, b: 0xe0ac2a, need: ['claim:c:bomber:0', 1], needLabel: 'Training Yard: Bomber' },
    // new in the wardrobe update
    { id: 'beret', name: "Painter's Beret", a: 0x2a3a5a, b: 0x140d12, fresh: true, price: 360 }, { id: 'tricorn', name: 'Tricorn', a: 0x24202a, b: 0xd8b04a, fresh: true, price: 520 },
    { id: 'bucket', name: 'Bucket Hat', a: 0x7a8a5a, b: 0x4a5a3a, fresh: true, price: 320 }, { id: 'kettle', name: 'Kettle Helm', a: 0x8e9098, b: 0x5a5a62, fresh: true, need: ['bosses', 12] },
    { id: 'pith', name: 'Pith Helmet', a: 0xe0d2a8, b: 0x6a4a32, fresh: true, price: 440 }, { id: 'chef', name: "Chef's Toque", a: 0xf6f2e8, b: 0xe2dccb, fresh: true, price: 400 },
    { id: 'propeller', name: 'Propeller Cap', a: 0xbc3226, b: 0xf6d04a, fresh: true, price: 560 }, { id: 'crooked', name: 'Crooked Hat', a: 0x2a2440, b: 0x7a3ab0, fresh: true, need: ['dWins', 2] },
    { id: 'deerstalker', name: 'Deerstalker', a: 0x8a6a42, b: 0x5a3a22, fresh: true, price: 460 }, { id: 'trapper', name: 'Fur Trapper', a: 0x6a4a32, b: 0xe8dcc4, fresh: true, price: 500 },
    { id: 'nest', name: "Bird's Nest", a: 0x8a6a42, b: 0x4a7ac0, fresh: true, need: ['dAsc', 3] }, { id: 'flowers', name: 'Flower Crown', a: 0x4a7a2c, b: 0xe86a9a, fresh: true, price: 380 },
    // (NOTES 433) opened by mastery levels (ml), made in mastery_cos.js
    { id: 'littlesmith', name: 'The Little Smith', a: 0x6c747e, b: 0xc89a48, ml: 6 }, { id: 'clockwork', name: 'Clockwork Hat', a: 0x6a4024, b: 0xc9963e, ml: 5 }, { id: 'fishbowl', name: 'Fish Bowl', a: 0x3a9ad8, b: 0xf0601a, ml: 8 }, { id: 'pocketstorm', name: 'Pocket Storm', a: 0x24406c, b: 0xeee2c4, ml: 11 }, { id: 'runehelm', name: 'Runed Helm', a: 0x5a616c, b: 0xb08648, ml: 13 },
    { id: 'mountain', name: 'Mountain Railway', a: 0x82b44a, b: 0x8a8078, ml: 20 }, { id: 'moonhat', name: 'Moonlit Hat', a: 0x1c2c5a, b: 0xd6deec, ml: 18 }, { id: 'dragonskull', name: 'Dragon Skull', a: 0xe6d8b8, b: 0xc8b48c, ml: 24 },
    { id: 'oldcrown', name: 'Crown of the Old Hold', a: 0xe8b648, b: 0x8e1a28, ml: 30 },
    // (NOTES 481) what challenges give (ch, meta.js), made in challenge_cos.js
    { id: 'tower', name: 'Thistlekeep', a: 0xb8ac94, b: 0x2c5a9a, ch: 'd5' }, { id: 'briar', name: 'Wildwood Crown', a: 0x7a5232, b: 0xe0567a, ch: 'd10' }, { id: 'railway', name: 'Little Railway', a: 0x6aa040, b: 0x7a4a2a, ch: 'd15' },
    { id: 'apple', name: 'Apple and Arrow', a: 0xbc3226, b: 0xf2e8d5, ch: 'head100' }, { id: 'laurel', name: 'Laurel Wreath', a: 0xe8b648, b: 0xbc3226, ch: 'champ10' }, { id: 'slain', name: 'Kingslayer\u2019s Crown', a: 0x4a4a54, b: 0x7a1420, ch: 'boss40' },
    { id: 'eye', name: 'All-Seeing Hat', a: 0x1f5a5a, b: 0xe0ac2a, ch: 'events50' }, { id: 'lily', name: 'Lily Pad', a: 0x5a9a3a, b: 0xf08ab0, ch: 'lvgun6' }, { id: 'candles', name: 'Candle Hat', a: 0x34303c, b: 0x6a2a24, ch: 'lvgun16' }, { id: 'henhouse', name: 'Hen House', a: 0xd8b060, b: 0x8a4a38, ch: 'lvgun29' }, { id: 'lighthouse', name: 'Lighthouse', a: 0x2a8a92, b: 0xc04a38, ch: 'lvgun31' }, { id: 'caphat', name: 'Eightfinger\u2019s Hat', a: 0x24304c, b: 0xe0aa3a, ch: 'lvgun32' }, { id: 'diver', name: 'Diver\u2019s Helmet', a: 0xa86a46, b: 0xe0aa3a, ch: 'lvgun33' }, { id: 'toystage', name: 'Toy Theater', a: 0xa8323e, b: 0xe0aa3a, ch: 'lvgun34' }, { id: 'hermit', name: 'House Hunter', a: 0x2f5f96, b: 0xf4ecd6, ch: 'lvgun35' }, { id: 'jack', name: 'Haunted Pumpkin', a: 0xe8741a, b: 0x748038, ch: 'lvgun36' },
    { id: 'goldcap', name: 'Golden Toadstool', a: 0xe8b03a, b: 0xfff4c8, ch: 'spores250' }, { id: 'sapling', name: 'Old Oak', a: 0x5a9a3a, b: 0x7a5232, ch: 'evo4' }, { id: 'scholar', name: 'Scholar\u2019s Cap', a: 0x24304a, b: 0xe8b648, ch: 'win_wharf' },
  ],
  // a hat keeps its own colours unless you choose others
  hatcol: [
    { id: 'own', name: 'Default' }, { id: 'red', name: 'Red', c: 0xa62c22 }, { id: 'teal', name: 'Teal', c: 0x3f8a96 }, { id: 'forest', name: 'Forest', c: 0x2f6a3a }, { id: 'mustard', name: 'Mustard', c: 0xe0ac2a },
    { id: 'plum', name: 'Plum', c: 0x6a2a6a }, { id: 'navy', name: 'Navy', c: 0x24345a }, { id: 'rust', name: 'Rust', c: 0xb0502a }, { id: 'sky', name: 'Sky', c: 0x6ab0d8 }, { id: 'pink', name: 'Pink', c: 0xe86a9a },
    { id: 'moss', name: 'Moss', c: 0x7a8a3a }, { id: 'coal', name: 'Coal', c: 0x24202a }, { id: 'cream', name: 'Cream', c: 0xf2e8d5 }, { id: 'gold', name: 'Gold', c: 0xffcd5a, need: ['dRooms', 60] },
  ],
  hatpat: [
    { id: 'plain', name: 'Plain' }, { id: 'band', name: 'Band' }, { id: 'stripes', name: 'Stripes' }, { id: 'dip', name: 'Dipped Tip' }, { id: 'spots', name: 'Spots' }, { id: 'stars', name: 'Stars' }, { id: 'patches', name: 'Patches' },
  ],
  hattip: [
    { id: 'none', name: 'None' }, { id: 'pompom', name: 'Pompom' }, { id: 'bell', name: 'Bell' }, { id: 'star', name: 'Star' }, { id: 'tassel', name: 'Tassel' }, { id: 'flower', name: 'Flower' }, { id: 'lantern', name: 'Lantern' }, { id: 'cog', name: 'Brass Cog', ml: 2 },
    { id: 'feather', name: 'Red Feather', ch: 'kills25' }, { id: 'flame', name: 'Living Flame', ch: 'dhard' }, { id: 'crownlet', name: 'Little Crown', ch: 'legend1' },   // (NOTES 481) what challenges give
  ],
  nose: [
    { id: 'round', name: 'Round' }, { id: 'potato', name: 'Potato' }, { id: 'long', name: 'Long' }, { id: 'button', name: 'Button' }, { id: 'pointed', name: 'Pointed' }, { id: 'bulb', name: 'Bulb' }, { id: 'hook', name: 'Hooked' },
  ],
  blush: [{ id: 'plain', name: 'Plain' }, { id: 'rosy', name: 'Rosy' }, { id: 'red', name: 'Red-nosed' }],
  // the beard takes the hair colour
  beard: [
    { id: 'long', name: 'Long' }, { id: 'round', name: 'Bushy' }, { id: 'forked', name: 'Forked' }, { id: 'braid', name: 'Braided' }, { id: 'twin', name: 'Twin Braids' }, { id: 'short', name: 'Short' },
    { id: 'curly', name: 'Curly' }, { id: 'wizard', name: 'Wizard' }, { id: 'none', name: 'None' },
    { id: 'grave', name: 'Grave Fire', a: 0x2ecf68, b: 0xd8ffb0, ch: 'lvgun40' },   // (NOTES 612) Lord Marrow's green fire; it keeps its own color
  ],
  stache: [{ id: 'droop', name: 'Sweeping' }, { id: 'handlebar', name: 'Handlebar' }, { id: 'walrus', name: 'Walrus' }, { id: 'curl', name: 'Curled' }, { id: 'none', name: 'None' }],
  face: [
    { id: 'none', name: 'None' }, { id: 'specs', name: 'Round Specs', a: 0x140d12, need: ['runs', 6] }, { id: 'shades', name: 'Shades', a: 0x140d12, need: ['kills', 2400] },
    { id: 'monocle', name: 'Monocle', a: 0xffcd5a, need: ['dRooms', 60] }, { id: 'cigar', name: 'Cigar', a: 0x6a4a32, b: 0xff7a2a, need: ['bosses', 4] }, { id: 'pipe', name: 'Pipe', a: 0x4E3324, b: 0xff7a2a },
    { id: 'spyglass', name: 'Spyglass', a: 0xb8862e, b: 0x24202a, need: ['claim:c:sniper:2', 1], needLabel: 'Training Yard: Sniper' },
    { id: 'pincenez', name: 'Pince-nez', a: 0xc9a43a, fresh: true, price: 300 }, { id: 'clown', name: 'Clown Nose', a: 0xe8241e, fresh: true, price: 260 },
    { id: 'straw', name: 'Wheat Straw', a: 0xe0c070, fresh: true, price: 200 }, { id: 'goggles', name: 'Goggles', a: 0x6a4a32, b: 0xc9a43a, fresh: true, need: ['airKills', 900] },
    // (NOTES 481) what challenges give (ch, meta.js), made in challenge_cos.js
    { id: 'eyepatch', name: 'Eyepatch', a: 0x1c1a20, b: 0x8a6a42, ch: 'boss1' }, { id: 'mothmask', name: 'Moth Mask', a: 0xf2e6cc, b: 0xd9a23a, ch: 'lvgun38' }, { id: 'googly', name: 'Wide-Eyed Specs', a: 0xbc3226, ch: 'asc6' }, { id: 'twotone', name: 'Two-Color Specs', a: 0xd8281e, b: 0x2a8ad0, ch: 'dnm' }, { id: 'loupe', name: 'Tinkerer\u2019s Loupe', a: 0x6a4a32, b: 0xc9963e, ch: 'fit50' },
  ],
  back: [
    { id: 'none', name: 'None' }, { id: 'pack', name: 'Bedroll', a: 0x6a4a32, b: 0xbc3226 }, { id: 'shotgun', name: 'Slung Shotgun', a: 0x3a2a22, b: 0x46464e, need: ['kills', 900] },
    { id: 'guitar', name: 'Guitar', a: 0xb0703a, b: 0x3a2a22, need: ['runs', 24] }, { id: 'cape', name: 'Cape', a: 0xbc3226, b: 0xffcd5a, need: ['dRoom', 6] },
    { id: 'sack', name: 'Money Sack', a: 0xcdbf9a, b: 0x1f8a4c, need: ['dRooms', 50] }, { id: 'shovel', name: 'Shovel', a: 0x8a8a90, b: 0x6a4a32, need: ['bosses', 8] },
    { id: 'tank', name: 'Air Tank', a: 0xe8c81e, b: 0x3a3a40, need: ['airKills', 600] }, { id: 'tomb', name: 'Tombstone', a: 0x8a8a90, b: 0x5a5a62, need: ['kills', 24000] },
    { id: 'wings', name: 'Wings', a: 0xf2e8d5, b: 0xffe27a, need: ['dWins', 1] },
    { id: 'toolpack', name: 'Gear Pack', a: 0x6a4a32, b: 0xb8862e, need: ['claim:c:engineer:2', 1], needLabel: 'Training Yard: Engineer' },
    { id: 'keg', name: 'Powder Keg', a: 0x8a5a32, b: 0x3a3a40, need: ['claim:c:bomber:2', 1], needLabel: 'Training Yard: Bomber' },
    { id: 'quiver', name: 'Quiver', a: 0x6a4a32, b: 0xbc3226, fresh: true, price: 420 }, { id: 'rod', name: 'Fishing Rod', a: 0x8a6a42, b: 0xd8dce6, fresh: true, price: 360, tf: [-30, 340, Math.PI - 0.7] },
    { id: 'basket', name: 'Mushroom Basket', a: 0xb08a52, b: 0xbc3226, fresh: true, price: 400 }, { id: 'parasol', name: 'Parasol', a: 0xe86a9a, b: 0xf2e8d5, fresh: true, price: 480, tf: [10, 430, Math.PI - 0.55] },
    // (NOTES 433) opened by mastery levels (ml), made in mastery_cos.js
    { id: 'forge', name: 'Walking Forge', a: 0x8a7a68, b: 0xc89a48, ml: 4 }, { id: 'boiler', name: 'Steam Pack', a: 0xc08a3a, b: 0xe0b050, ml: 8 }, { id: 'kraken', name: 'Pet Kraken', a: 0x15727c, b: 0xf2a07c, ml: 10 }, { id: 'runeaxe', name: 'Rune Axe', a: 0x5a616c, b: 0xb08648, ml: 14 },
    { id: 'phoenix', name: 'Phoenix Wings', a: 0xe4421a, b: 0xffc83a, ml: 16 }, { id: 'thunder', name: 'Thunder Hammer', a: 0x8b98a8, b: 0x9ae4ff, ml: 21 }, { id: 'dragonwings', name: 'Dragon Wings', a: 0x8e2418, b: 0xe0803a, ml: 26 }, { id: 'starengine', name: 'Star Engine', a: 0xd8a83e, b: 0xbfe6ff, ml: 29 }, { id: 'banner', name: 'Banner of the Old Hold', a: 0x8e1a28, b: 0xe8b648, ml: 36 }, { id: 'runering', name: 'Ring of Runes', a: 0xd8a83e, b: 0xffc65a, ml: 35 },
    // (NOTES 481) what challenges give (ch, meta.js), made in challenge_cos.js
    { id: 'swatter', name: 'Fly Swatter', a: 0xa8282a, b: 0xf2e8d5, ch: 'kills250' }, { id: 'armoury', name: 'Walking Armory', a: 0x7a5232, b: 0x565c66, ch: 'kills1000' }, { id: 'beanstalk', name: 'Beanstalk', a: 0x4a8a34, b: 0x6aa83e, ch: 'champ50' },
    { id: 'cup', name: 'Champion\u2019s Cup', a: 0xe8b648, b: 0xbc3226, ch: 'champ150' }, { id: 'fin', name: 'Leviathan Fin', a: 0xd8c6d4, b: 0xc63a40, ch: 'dwin' }, { id: 'valley', name: 'Cloak of the Valley', a: 0x2f6a3a, b: 0xe0ac2a, ch: 'dwin5' },
    { id: 'trap', name: 'Bear Trap', a: 0x5a606a, b: 0x8a3a24, ch: 'boss3' }, { id: 'target', name: 'Target Shield', a: 0xbc3226, b: 0xf2e8d5, ch: 'hard1' }, { id: 'gobbanner', name: 'Goblin Banner', a: 0xb04030, b: 0xf0e0b8, ch: 'lvgun26' }, { id: 'kingmace', name: 'King\u2019s Mace', a: 0xe8b03a, b: 0x8a2a22, ch: 'lvgun30' }, { id: 'catapult', name: 'Pocket Catapult', a: 0x7a5638, b: 0x8a6444, ch: 'lvgun27' }, { id: 'balloon', name: 'Red Balloon', a: 0xbc3226, b: 0xde3a2e, ch: 'events10' },
    { id: 'hourglass', name: 'Hourglass', a: 0x7a4a2a, b: 0xc9963e, ch: 'endless10' }, { id: 'chest', name: 'Spore Chest', a: 0x8a5a32, b: 0xc9963e, ch: 'asc1' }, { id: 'flask', name: 'Alchemist\u2019s Flask', a: 0xff7a2a, b: 0x8ae04a, ch: 'fuse3' },
    { id: 'net', name: 'Butterfly Net', a: 0xb08a52, b: 0xf2ecdc, ch: 'evo10' }, { id: 'peacock', name: 'Peacock Tail', a: 0x2f8a5a, b: 0x1f6aa8, ch: 'win_carnival' }, { id: 'bell', name: 'Abbey Bell', a: 0xb08040, b: 0x6a4426, ch: 'lvgun18' },
    { id: 'birdclock', name: 'Cuckoo Clock', a: 0x8e5c38, b: 0x6a9250, ch: 'lvgun37' }   // (NOTES 608) from here on the levels give something for every part of a gnome, not a hat each time,
  ],
};
// the pieces added in the last wardrobe update (`fresh`): the shop marks them New until their page has been seen
// (NOTES 486) pieces that left the game: [slot, id, what it was called, the piece that took its place, spores back]. A save that has one is told once (meta.js load)
export const GONE_COS = [['gloves', 'boxing', 'Boxing Gloves'], ['gloves', 'knuckles', 'Brass Knuckles', 'bracers'], ['gloves', 'mittens', 'Mittens', '', 260], ['outfit', 'ghillie', 'Ghillie Cloak', 'scout'], ['back', 'snail', 'Snail Shell']];
export const NEW_COS = new Set(); for (const s in COSMETICS) for (const I of COSMETICS[s]) if (I.fresh) NEW_COS.add(s + ':' + I.id);
export const DEFAULT_LOOK = { tone: 't1', hair: 'none', haircol: 'snow', outfit: 'drifter', legs: 'denim', boots: 'work', gloves: 'bare', hat: 'gnome', face: 'none', neck: 'none', shoulder: 'none', waist: 'belt', back: 'none',
  hatcol: 'own', hatpat: 'plain', hattip: 'none', nose: 'round', blush: 'plain', beard: 'long', stache: 'droop', body: 'm' };
export const cosItem = (slot, id) => COSMETICS[slot].find((I) => I.id === id) || COSMETICS[slot][0];
// A look as one string, for other players: the pieces in order, then the body's sliders as one letter each (a = -1, k = 0, u = 1).
export const shapeString = (sh) => SHAPES.map((K) => String.fromCharCode(97 + Math.round((cl(sh[K.id] === undefined ? DEFAULT_SHAPE[K.id] : sh[K.id]) + 1) * 10))).join('');
export function parseShape(str) { const o = Object.assign({}, DEFAULT_SHAPE); if (typeof str !== 'string' || !/^[a-u]+$/.test(str)) return o; SHAPES.forEach((K, i) => { if (i < str.length) o[K.id] = (str.charCodeAt(i) - 97) / 10 - 1; }); return o; }
export const lookString = (L) => SLOTS.map((s) => L[s]).join('|') + '|~' + shapeString(shapeOf(L)) + (L.jw && L.jw.length ? '|^' + L.jw.join('.') : '');
export function parseLook(str) {
  const p = String(str || '').split('|'), L = {}, sh = p.find((q) => q[0] === '~');
  SLOTS.forEach((s, i) => { const v = p[i]; L[s] = v && v[0] !== '~' && COSMETICS[s].some((I) => I.id === v) ? v : DEFAULT_LOOK[s]; });
  L.shape = parseShape(sh ? sh.slice(1) : ''); const jw = p.find((q) => q[0] === '^'); L.jw = jw ? jw.slice(1).split('.').slice(0, 11) : [];   // (NOTES 410) the jewelry
  return L;
}
