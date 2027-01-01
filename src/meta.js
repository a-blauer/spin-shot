// Meta progression that persists between runs (localStorage).
//   * RENOWN: every round cleared and boss killed pays XP (more on Hard and Nightmare). Twenty ranks, each with a reward.
//   * THE FRONTIER: per-map medals (Normal / Hard / Nightmare clears), a best round, an heirloom for getting past the
//     first boss and a legendary for clearing it.
//   * CLASS MASTERY: rounds cleared as a class unlock that class's last epic and legendary, then its hands.
//   * CHALLENGES: lifetime feats that unlock guns, blades, buffs, workbench modifiers and hand cosmetics.
//   * per-gun XP that unlocks permanent traits for that gun.
// A reward is EARNED when its goal is met and UNLOCKED when the player claims it on the Progress screen.
// Everything is a pure function of the lifetime stats, so nothing can be lost by a change to the numbers.
import { MUTATORS, mutXp, mutBoon, DATA, DIFFS, GUNS_OUT, LEGEND_BASES, gunMl } from './data.js';
import { TRAINING, CP_RATES } from './trainer.js';
import { JEWEL, RING_MAX, NECK_MAX, fingers, necks, jewelStats, jewelWorth, jewelPower, jewelLevel, jewelInfo, jewelRank, jwLevelOf, jwFrom, oldSale, JW_XP, JW_MAX, jewelStock, jewelsOpen, rerollCost, OLD_PIECE, OLD_BODY, OLD_MAT } from './jewels.js';
import { fingerPlan, earPlan, spotFits } from './jewels3d.js';
import { COS_SLOTS } from './cos_drops.js';
import { TREES, nodeOf, spentOn, branchRanks, talentMods, TIER_NEED } from './talents.js';
import { VARIANTS, varOf, varCost } from './variants.js';
import { upsOf, upOf, upMax, upCost, UPS } from './ability_ups.js';
import { XPB, CLS_XP, MODS, MOD_MAX, modCost, modCostOf, modSlots, RECYCLE, GUN_MAX, GUN_XP, gunLevelOf, modOf, OLD_BODY_MODS, oldBodyCost, HYBRID_MAX, bindCost, EVOLVE_SHARDS, SHOP_MODS, SHOP_MOD_COST, spellSlots, KEY_AT, BIND_SPORES, SHARD_SPORES, AP_SPORES, EVOLVE_COST, hybridCost, SHARDS_LEGEND, SHARDS_PERK } from './mods.js';
import { masteryList, nextMastery } from './mastery.js';
import { skinOf } from './gunskins.js';
import { COSMETICS, SLOTS, DEFAULT_LOOK, cosItem, lookString, SHAPES, DEFAULT_SHAPE, shapeOf, NEW_COS, GONE_COS } from './cosmetics.js';
const KEY = 'dmh-meta-v1';
let practice = false;

export const OLD_GONE = true;   // parts, buffs, heirlooms, machines and blades are no longer earned or shown (NOTES 127)
// gun levels are in mods.js now (NOTES 116): 30 of them, opening mod slots and, at 30, the gun's special and a gold finish

// the maps, in lobby order (ids match maps.js). The heirloom is a Common buff you may start a run with.
export const WORLD = [
  { id: 'gulch', name: 'Deadwater Gulch', heirloom: 'Hollow Points' },
  { id: 'mine', name: 'Blackwater Mine', heirloom: 'Loose Change' },
  { id: 'frost', name: 'Frostbite Junction', heirloom: 'Cold Rounds' },
  { id: 'bayou', name: 'Mourning Bayou', heirloom: 'Tough Hide' },
  { id: 'carnival', name: 'Carnival of Ash', heirloom: 'Rabbit Reflexes' },
  { id: 'wharf', name: 'Gallows Wharf', heirloom: 'Whetstone' },
];
export const HEIRLOOM_ROUND = 4;                                   // reach this round on a map (its first boss is dead) to earn its heirloom
export const MEDALS = ['Bronze', 'Silver', 'Gold'];               // a clear on Normal / Hard / Nightmare
export const MEDAL_HEX = ['#c98a4a', '#cfd3da', '#ffcd5a'];
export const DIFF_XP = [1, 1.5, 2];

// ---- (NOTES 432) RANKS ARE GONE: mastery (mastery.js) took their place. The table stays for old saves only: what a rank
// had given is kept (load()), and guns a rank had opened were handed over by NOTES 430.
// The Descent is the game: renown from it climbs these ranks, and each rank opens something new to go down with. The
// thirty ordinary guns and every part and buff found today are there from the start; ranks add the oddities (the strange
// guns, roughly commonest first) and the machines (account-wide helpers that appear in the Descent).
export const MACHINE_NAMES = { compressor: 'The Compressor', showcase: 'The Showcase', fortune: 'The Fortune Teller', fusion: 'Compressor: Fusion', crucible: 'Compressor: Crucible', mage: 'The Mage' };   // (the Recycler is gone with scrap)
// a gun every other rank from rank 3, none of them oddities: those are for hard challenges (NOTES 149)
export const RANKS = [
  { name: 'Drifter' },
  { name: 'Greenhorn' },
  { name: 'Ranch Hand', parts: ['Holster'], cos: ['hattip:tassel'] },   // guns that left the game became clothes (NOTES 168)
  { name: 'Deputy'},
  { name: 'Gunhand', cos: ['neck:kerchief'] },
  { name: 'Trailblazer', parts: ['Pin']},
  { name: 'Bounty Hunter' },
  { name: 'Regulator', parts: ['Draw']},
  { name: 'Marshal', cos: ['gloves:leather'] },
  { name: 'Pathfinder'},
  { name: 'Outrider', parts: ['Affliction'] },
  { name: 'Pistolero'},
  { name: 'Vigilante' },
  { name: 'Desperado'},
  { name: 'Nightrider' },
  { name: 'Warden'},
  { name: 'Reaper' },
  { name: 'Gravewalker', parts: ['Mark']},
  { name: 'Dead Shot', cos: ['neck:bolo'] },
  { name: 'Tunnel Rat'},
  { name: 'Lamplighter' },
  { name: 'Gravedigger', parts: ['Bind']},
  { name: 'Undertaker' },
  { name: 'Hellhound'},
  { name: 'Bone Collector', cos: ['waist:holster'] },
  { name: 'Deep Walker'},
  { name: 'Abyss Walker', cos: ['hat:beanie'] },
  { name: 'Iron Prophet'},
  { name: 'Last Light', cos: ['face:pipe'] },
  { name: 'Underlord'},
  { name: 'Legend' },
];
// ---- the town: who has been brought up from the bottom of the Descent, and which machines. The last room's boss always
// has something: a gnome held hostage in a cage, or one of the machines it is sitting on. Beat it and it comes home.
export const GNOMES = [
  { id: 'trainer', name: 'Old Hobnail', title: 'the Trainer', opens: 'The Training Yard', text: 'Spend class points on new ways to use each class’s abilities.' },
  { id: 'forge', name: 'Pennywhistle', title: 'the Jeweler', opens: 'The Jeweler', text: 'Sells rings and earrings. Wear them to level them up.' },
  { id: 'lectern', name: 'Mother Inkcap', title: 'the Wizard', opens: 'The Lectern', text: 'Makes a run harder in a way you choose, for bigger rewards.' },
];
export const MACHINE_NEEDS = { fusion: 'compressor', crucible: 'fusion' };
// The town's stations open as levels are cleared (NOTES 111): the level that opens each. The Fortune Teller rerolled
// buffs, which are gone, so it never opens.
// (NOTES 228) Behemoth levels: after some boss levels there is a level that is only a Behemoth fight. BEH_AFTER lists
// the boss levels (counted as the 19 places were, before any Behemoth) that have one today; more are added as they are
// built. Every table below is written in those old numbers and turned into today's by LV(), so "level 7" in a table is
// whatever number that same place has now. A save remembers how many Behemoth levels there were when it was written
// (S.levels.beh) and is renumbered when that changes (load()).
export const BEH_AFTER = [4, 8, 12, 16, 19];   // (NOTES 455) a chapter is four places and the Behemoth at the end of them; the last has three, its Behemoth, and the Last Stand
export const VALLEY_LEVELS = 20;   // (NOTES 286) levels down the valley, Behemoths aside (levels.js builds them from the map list)
export const LV = (o, after = BEH_AFTER) => o + after.filter((b) => b < o).length;
const lvMap = (T) => { const o = {}; for (const k in T) o[k] = LV(T[k]); return o; };
export const UNLOCK_AT = lvMap({ trainer: 1, forge: 2, compressor: 3, lectern: 4, showcase: 6, fusion: 9, crucible: 14 });
export const CLASS_AT = lvMap({ mage: 5, gunslinger: 7, brawler: 9, engineer: 11, sniper: 13, bomber: 15 });   // (NOTES 215) every class opens by clearing levels now; the five older ones had no way in   // classes opened by clearing levels (NOTES 154)
export const UNLOCK_NAMES = { trainer: 'The Training Yard', forge: 'The Jeweler', compressor: 'The Compressor', lectern: 'The Lectern', showcase: 'The Showcase', fusion: 'Compressor: Fusion', crucible: 'Compressor: Crucible', gunner: 'Gunner', mage: 'Mage', gunslinger: 'Gunslinger', brawler: 'Brawler', engineer: 'Engineer', sniper: 'Sniper', bomber: 'Bomber' };
// held only by the last boss of a Hard (or Nightmare) Descent
export const HARD_PRIZES = new Set(['gnome:lectern', 'machine:crucible']);   // an upgrade turns up only once the machine it upgrades is home
const OLD_MACHINE_RANK = { compressor: 2, showcase: 5, fortune: 13, fusion: 17, crucible: 20 };   // where ranks used to open them (saves from then keep them)
export const rankXp = (r) => (r <= 1 ? 0 : Math.round(250 * Math.pow(r - 1, 1.7) / 50) * 50);   // total XP needed to hold rank r
export const rankOf = (xp) => { let r = 1; while (r < RANKS.length && xp >= rankXp(r + 1)) r++; return r; };
// what a run pays
export const roundXp = (round, diff) => Math.round((30 + 12 * Math.max(1, round | 0)) * (DIFF_XP[diff] || 1));
export const bossXp = (final, diff) => Math.round((final ? 800 : 120) * (DIFF_XP[diff] || 1));

// starting weapon choices for the lobby loadout
export const STARTER_GUNS = ['Copperhead', 'Quarter Horse', 'Lawman', 'Sawbuck', 'Iron Mule', 'Intervention'];   // everyone's from the start (NOTES 168)
export const STARTERS = STARTER_GUNS.map((w) => ({ w }));

// ---- class mastery: rounds cleared while playing the class
export const CLASS_LEVELS = [8, 25, 60];
export const CLASS_LEVEL_NAMES = ['Adept', 'Veteran', 'Master'];
// Class levels (meta progression): every round or Descent room cleared playing a class counts toward its level. Level L
// to L+1 takes 4 + L of them; the top is 50. Each level past the first is +5 max health with that class.
export const CLASS_MAX_LEVEL = 15, CLASS_HP_PER_LEVEL = 5;   // (NOTES 331) was 50: everything a class has is open well before that
export const CLS_XP_K = 0.625;   // (NOTES 347) halved again (was 1.25 in 335, 2.5 in 331): still four levels in one late level. A stretch's class XP at power 1; harder levels give more (roundCleared)
export const CP_PER_LV = 35;   // (NOTES 277, 284, 331, 480) class points a class level gives: 490 by level 15. Everything there is to learn for one class costs about 1,250, so you choose
export const classLevelOf = (n) => { let L = 1; while (L < CLASS_MAX_LEVEL && n >= 4 + L) { n -= 4 + L; L++; } return { level: L, into: n, span: L >= CLASS_MAX_LEVEL ? 0 : 4 + L }; };
export const CLASS_META = [
  { id: 'mage', name: 'Mage', rewards: [] },
  { id: 'gunslinger', name: 'Gunslinger', rewards: [{ cos: ['hat:gambler'], renown: 300 }, { cos: ['outfit:duster'], renown: 800 }, { cos: ['waist:quickdraw'], renown: 3000 }] },
  { id: 'brawler', name: 'Brawler', rewards: [{ cos: ['hat:flatcap'], renown: 300 }, { cos: ['gloves:bracers'], renown: 800 }, { cos: ['outfit:singlet'], renown: 3000 }] },
  { id: 'engineer', name: 'Engineer', rewards: [{ cos: ['hat:welder'], renown: 300 }, { cos: ['outfit:apron'], renown: 800 }, { cos: ['back:toolpack'], renown: 3000 }] },
  { id: 'sniper', name: 'Sniper', rewards: [{ cos: ['hat:boonie'], renown: 300 }, { cos: ['outfit:scout'], renown: 800 }, { cos: ['face:spyglass'], renown: 3000 }] },
  { id: 'bomber', name: 'Bomber', rewards: [{ cos: ['hat:blasthood'], renown: 300 }, { cos: ['outfit:quilted'], renown: 800 }, { cos: ['back:keg'], renown: 3000 }] },
];

export const SKINS = [
  { id: 'drifter', name: 'Drifter', glove: 0x4E3324, gloveL: 0x6E4A32, cuff: 0xC9A46A, sleeve: 0xB0603A, stripe: 0xE8C24A },
  { id: 'undertaker', name: 'Undertaker', glove: 0x1c1a20, gloveL: 0x2e2a34, cuff: 0xece6d6, sleeve: 0x24202a, stripe: 0x6a2030 },
  { id: 'dealer', name: 'Barkeep', glove: 0xece6d6, gloveL: 0xffffff, cuff: 0xece6d6, sleeve: 0x1f5a3c, stripe: 0xE8B83A },
  { id: 'pinstripe', name: 'Pinstripe', glove: 0x2a2a3c, gloveL: 0x3c3c54, cuff: 0xf0ece0, sleeve: 0x2a2a3c, stripe: 0x8a8ab0 },
  { id: 'bone', name: 'Bone', glove: 0xe8dcc0, gloveL: 0xf6eed8, cuff: 0x3a2a30, sleeve: 0x3a2a30, stripe: 0x9c1f24 },
  { id: 'gilded', name: 'Gilded', glove: 0xE0AC2A, gloveL: 0xFFD860, cuff: 0xfff4d8, sleeve: 0x5a0f1c, stripe: 0xFFD860 },
  { id: 'rawhide', name: 'Rawhide', glove: 0x8a5a34, gloveL: 0xa8744a, cuff: 0x3a2a22, sleeve: 0x6a6a52, stripe: 0xc9a46a },
  { id: 'gunmetal', name: 'Gunmetal', glove: 0x3a3e46, gloveL: 0x565c68, cuff: 0x1c1e24, sleeve: 0x2a2e36, stripe: 0x9aa0aa },
  { id: 'trail', name: 'Trail Dust', glove: 0xa89070, gloveL: 0xc4ac8a, cuff: 0x5a4632, sleeve: 0x8a7a5e, stripe: 0x3a2a22 },
  { id: 'frontier', name: 'Frontier', glove: 0x24304a, gloveL: 0x34466a, cuff: 0xffcd5a, sleeve: 0x7a1c1c, stripe: 0xf2e8d5 },
  { id: 'nightmare', name: 'Nightmare', glove: 0x140d12, gloveL: 0x2a1820, cuff: 0xc8211b, sleeve: 0x140d12, stripe: 0xff5a4d },
  { id: 'legend', name: 'Legend', glove: 0xf2e8d5, gloveL: 0xffffff, cuff: 0xffcd5a, sleeve: 0x140d12, stripe: 0xffcd5a },
  { id: 'm_gunslinger', name: 'Master Gunslinger', glove: 0x3a2a22, gloveL: 0x54402e, cuff: 0xffcd5a, sleeve: 0x4a3a24, stripe: 0xffcd5a },
  { id: 'm_brawler', name: 'Master Brawler', glove: 0x3a2a22, gloveL: 0x54402e, cuff: 0xff6a4d, sleeve: 0x4a221c, stripe: 0xff6a4d },
  { id: 'm_engineer', name: 'Master Engineer', glove: 0x3a2a22, gloveL: 0x54402e, cuff: 0x6ec8ff, sleeve: 0x24384a, stripe: 0x6ec8ff },
  { id: 'm_sniper', name: 'Master Sniper', glove: 0x3a2a22, gloveL: 0x54402e, cuff: 0x8fe08f, sleeve: 0x2a4230, stripe: 0x8fe08f },
  { id: 'm_bomber', name: 'Master Bomber', glove: 0x3a2a22, gloveL: 0x54402e, cuff: 0xffa23a, sleeve: 0x4a3018, stripe: 0xffa23a },
];

// ---- challenges. stat = lifetime counter (or best value) the challenge reads; the rest is what it unlocks.
export const GROUPS = ['Combat', 'The Levels', 'Mods and Guns', 'Town and Gear'];   // Survival maps are gone (NOTES 135)
export const ACHIEVEMENTS = [
  { id: 'kills25', group: 0, name: 'First Blood', desc: 'Kill 300 enemies', stat: 'kills', need: 300, renown: 250 },
  { id: 'kills250', group: 0, name: 'Exterminator', desc: 'Kill 3,000 enemies', stat: 'kills', need: 3000, parts: ['Black Lightning'] },
  { id: 'kills1000', group: 0, name: 'One-Man Army', desc: 'Kill 12,000 enemies', stat: 'kills', need: 12000, renown: 2500 },
  { id: 'head100', group: 0, name: 'Sharpshooter', desc: 'Get 800 headshot kills', stat: 'headshots', need: 800, renown: 1000 },
  { id: 'air100', group: 0, name: 'Airborne', desc: 'Get 600 kills while in the air', stat: 'airKills', need: 600, renown: 1000 },
  { id: 'wall150', group: 0, name: 'Wall Walker', desc: 'Get 150 kills while wall-running', stat: 'wallKills', need: 150, renown: 800 },
  { id: 'elite25', group: 0, name: 'Elite Hunter', desc: 'Kill 100 elites', stat: 'eliteKills', need: 100, renown: 1000 },
  { id: 'melee1', group: 0, name: 'Close Work', desc: 'Get 400 melee kills', stat: 'meleeKills', need: 400, blades: ['Gunslinger Katana'] },
  { id: 'melee2', group: 0, name: 'Gravedigger', desc: 'Get 2,000 melee kills', stat: 'meleeKills', need: 2000, blades: ["Gravedigger's Shovel"] },
  { id: 'd5', group: 1, name: 'Going Down', desc: 'Reach room 2 of the Descent', stat: 'dRoom', need: 2, renown: 150 },
  { id: 'd10', group: 1, name: 'Halfway Down', desc: 'Reach room 3 of the Descent', stat: 'dRoom', need: 3, renown: 400 },
  { id: 'd15', group: 1, name: 'Deep Water', desc: 'Reach room 5 of the Descent', stat: 'dRoom', need: 5, renown: 800 },
  { id: 'dwin', group: 1, name: 'The Bottom', desc: 'Clear the Descent', stat: 'dWins', need: 1, renown: 1500 },
  { id: 'dwin5', group: 1, name: 'Regular', desc: 'Clear the Descent 5 times', stat: 'dWins', need: 5, renown: 3000 },
  { id: 'dhard', group: 1, name: 'Hardened', desc: 'Clear the Descent on Hard or above', stat: 'dDiff', need: 2, parts: ['Tempest'] },
  { id: 'dnm', group: 1, name: 'Nightmare Fuel', desc: 'Clear the Descent on Nightmare', stat: 'dDiff', need: 3, renown: 5000 },
  { id: 'boss1', group: 1, name: 'Boss Killer', desc: 'Defeat 4 bosses', stat: 'bosses', need: 4, renown: 300 },
  { id: 'boss3', group: 1, name: 'Boss Hunter', desc: 'Defeat 12 bosses', stat: 'bosses', need: 12, parts: ['Bloodstorm'] },
  { id: 'boss40', group: 1, name: 'Kingslayer', desc: 'Defeat 40 bosses', stat: 'bosses', need: 40, renown: 2500 },
  { id: 'rooms100', group: 1, name: 'Long Way Down', desc: 'Clear 30 rooms of the Descent', stat: 'dRooms', need: 90, per: 3, renown: 1500 },   // dRooms counts the old rooms' worth: three to a room
  { id: 'fit50', group: 2, name: 'Tinkerer', desc: 'Equip 50 parts at the workbench', stat: 'fits', need: 50, renown: 400 },
  { id: 'evo10', group: 2, name: 'Evolution', desc: 'Evolve guns 10 times', stat: 'mods', need: 10, renown: 600 },
  { id: 'evo4', group: 2, name: 'Fully Evolved', desc: 'Evolve one gun all the way to IV', stat: 'dEvo', need: 4, parts: ['Thermal Shock'] },
  { id: 'press10', group: 2, name: 'Under Pressure', desc: 'Press 10 pairs of parts into one slot at the Compressor', stat: 'packed', need: 10, renown: 500 },
  { id: 'fuse3', group: 2, name: 'Alchemist', desc: 'Set off 50 reactions: a duo or a trio', stat: 'reacts', need: 50, renown: 800 },
  { id: 'fort15', group: 2, name: 'Second Sight', desc: 'Reroll or trade 15 parts at the Fortune Teller', stat: 'fortune', need: 15, renown: 600 },
  { id: 'asc1', group: 2, name: 'Ascendant', desc: 'Ascend a gun', stat: 'dAsc', need: 1, renown: 1000 },
  { id: 'asc6', group: 2, name: 'Hall of Fame', desc: 'Ascend guns 6 times', stat: 'dAsc', need: 6, renown: 4000 },
  { id: 'win', group: 3, name: 'Town Tamer', desc: 'Clear Deadwater Gulch', stat: 'clear_gulch', need: 1, renown: 600 },
  { id: 'win_mine', group: 3, name: 'Struck Gold', desc: 'Clear Blackwater Mine', stat: 'clear_mine', need: 1, renown: 600 },
  { id: 'win_frost', group: 3, name: 'End of the Line', desc: 'Clear Frostbite Junction', stat: 'clear_frost', need: 1, renown: 600 },
  { id: 'win_bayou', group: 3, name: 'Last Rites', desc: 'Clear Mourning Bayou', stat: 'clear_bayou', need: 1, renown: 600 },
  { id: 'win_carnival', group: 3, name: 'Final Curtain', desc: 'Clear Carnival of Ash', stat: 'clear_carnival', need: 1, renown: 600 },
  { id: 'win_wharf', group: 3, name: 'Cut Down', desc: 'Clear Gallows Wharf', stat: 'clear_wharf', need: 1, renown: 600 },
  { id: 'maps3', group: 3, name: 'Globetrotter', desc: 'Clear three different Survival maps', stat: 'mapsCleared', need: 3, renown: 1200 },
  { id: 'maps6', group: 3, name: 'Polyshot', desc: 'Clear all six Survival maps', stat: 'mapsCleared', need: 6, renown: 3000 },
];
// the level game (NOTES 127): challenges that counted the old roguelike's things (rooms, Descent wins, difficulties,
// parts, evolves, the Compressor, the Fortune Teller, ascensions, wall-running, Survival maps) count the new ones
// instead. Same slot in the list, so a save that earned one keeps it; renown for a reward, since renown raises your rank.
{ const NEW = {
    wall150: [2, 'Spore Hoarder', 'Earn 5,000 spores', 'sporesEarned', 5000, 800],
    // (NOTES 481) one for each chapter of the valley: its Behemoth
    d5: [1, 'The Siege of Thistlekeep', 'Beat the Keepbreaker on level 5', 'lvCleared', 5, 400], d10: [1, 'The Wildwood', 'Beat the Graft Sisters on level 10', 'lvCleared', 10, 800],
    d15: [1, 'The Works', 'Beat the Hive Mind on level 15', 'lvCleared', 15, 1200], dwin: [1, 'Under the Hill', 'Beat the Leviathan on level 20', 'lvCleared', 20, 2000],
    dwin5: [1, 'The Whole Valley', 'Clear every level', 'lvCleared', 19 + BEH_AFTER.length, 3000], rooms100: [1, 'Regular', 'Clear 30 levels (repeats count)', 'lvClears', 30, 1500],
    dhard: [2, 'Awakened', 'Evolve a gun at the Lectern', 'evolved', 1, 1500], asc6: [2, 'Wide Awake', 'Evolve 3 guns', 'evolved', 3, 4000],
    dnm: [2, 'Bound Together', 'Make 3 hybrid mods at the Lectern', 'hybrids', 3, 2000], evo4: [2, 'Fully Grown', 'Get a gun to level 30', 'mastered', 1, 1500],
    fit50: [2, 'Tinkerer', 'Equip mods 50 times', 'fits', 50, 400], evo10: [2, 'Collector', 'Find 15 different mods', 'modsFound', 15, 600],
    maps6: [2, 'Every Mod', `Find every mod (${MODS.filter((m) => !m.cls).length}, not counting class spell mods)`, 'modsFoundAll', MODS.filter((m) => !m.cls).length, 3000],   // (NOTES 286) was 28, from before the build-craft mods
    press10: [2, 'Top Rank', 'Raise 5 mods to rank 10', 'modsMaxed', 5, 500],   // (NOTES 481) this stood behind the comment above until now, so the old challenge (a machine that is gone) was still in the list
    fort15: [2, 'Binder', 'Make a hybrid mod at the Lectern', 'hybrids', 1, 600], asc1: [2, 'Spore Hoard', 'Earn 50,000 spores', 'sporesEarned', 50000, 1000],   // (NOTES 277) were: find bindings, find a shard
    maps3: [2, 'Spore Baron', 'Earn 25,000 spores', 'sporesEarned', 25000, 1200],
    kills250: [0, 'Exterminator', 'Kill 3,000 enemies', 'kills', 3000, 1500],
    // the Survival maps' clears (NOTES 135): the Jeweler, clothes and the Training Yard instead
    win: [3, 'First Ring', 'Find or buy a piece of jewelry', 'jewelsFound', 1, 400], win_mine: [3, 'Jeweler\u2019s Friend', 'Buy 5 pieces of jewelry at the Jeweler', 'jewelsBought', 5, 1200],
    win_frost: [3, 'Magpie', 'Have found 15 pieces of jewelry', 'jewelsFound', 15, 500], win_bayou: [3, 'New Look', 'Find a piece of clothing', 'cosFound', 1, 300],
    win_carnival: [3, 'Dressed Up', 'Find 15 pieces of clothing', 'cosFound', 15, 1500], win_wharf: [3, 'Well Taught', 'Buy 10 upgrades at the Training Yard', 'learned', 10, 800], boss3: [1, 'Boss Hunter', 'Defeat 12 bosses', 'bosses', 12, 1000], fuse3: [2, 'Alchemist', 'Set off 50 element reactions', 'reacts', 50, 800],
    melee1: [0, 'Chain Reaction', 'Set off 200 element reactions', 'reacts', 200, 1000], melee2: [2, 'Recycler', 'Recycle 10 duplicate mods', 'recycled', 10, 600],   // melee is gone (NOTES 128)
  };
  for (const A of ACHIEVEMENTS) { const N = NEW[A.id]; if (!N) continue; [A.group, A.name, A.desc, A.stat, A.need, A.renown] = N; delete A.parts; delete A.per; delete A.blades; }
  // (NOTES 286) every level: 20 down the valley and the Behemoths (was 19, from before the twentieth level). levels.js
  // cannot be asked here: building its table this early leaves it empty.
  { const A = ACHIEVEMENTS.find((q) => q.id === 'dwin5'); if (A) A.need = VALLEY_LEVELS + BEH_AFTER.length; } }
// (NOTES 286) the newer systems: hard mode and legendary guns, level events, jewelry, endless, talents
ACHIEVEMENTS.push(
  { id: 'hard1', group: 1, name: 'Hard Target', desc: 'Beat 3 Behemoths (repeats count)', stat: 'behemoths', need: 3, renown: 2000 },
  { id: 'hard8', group: 1, name: 'No Mercy', desc: 'Beat 10 Behemoths (repeats count)', stat: 'behemoths', need: 10, renown: 5000 },
  { id: 'legend1', group: 2, name: 'Legendary', desc: 'Turn a gun into its legendary version', stat: 'legends', need: 1, renown: 2000 },
  { id: 'legend10', group: 2, name: 'Hall of Legends', desc: 'Have 10 legendary guns', stat: 'legends', need: 10, renown: 6000 },
  { id: 'events10', group: 1, name: 'Eventful', desc: 'Clear 10 levels (repeats count)', stat: 'lvClears', need: 10, renown: 1000 },
  { id: 'events50', group: 1, name: 'Seen It All', desc: 'Clear 75 levels (repeats count)', stat: 'lvClears', need: 75, renown: 3000 },
  { id: 'endless10', group: 1, name: 'No End in Sight', desc: 'Reach stage 10 in endless mode', stat: 'endlessBest', need: 10, renown: 1500 },
  { id: 'jewel3', group: 3, name: 'Big Hands', desc: 'Find a ring that takes two fingers or more', stat: 'jewelBig', need: 1, renown: 1200 },
  { id: 'talents30', group: 3, name: 'Old Hobnail\u2019s Best', desc: 'Buy 30 upgrades at the Training Yard', stat: 'learned', need: 30, renown: 2000 },
  { id: 'spores250', group: 2, name: 'Spore Tycoon', desc: 'Earn 250,000 spores', stat: 'sporesEarned', need: 250000, renown: 2500 });
// the guns the Forge used to sell (NOTES 130): with the Jeweler in its place, each is unlocked by clearing a level,
// weakest first (DATA is not loaded yet when this runs, so the list is written out), and shown in the Hall of Records like any other unlock
// The gun roster (NOTES 168): where a gun left the game, the level gives a plain piece of clothing instead
// (NOTES 430) guns drop on levels now (gun_drops.js): where one was the prize, an XP ball (its tier)
{ const by = { 2: 1, 4: 0, 6: 2, 8: 0, 10: 0, 12: 0, 14: 2, 16: 2, 17: 0, 18: 3, 19: 0 };
  for (const [n, r] of Object.entries(by)) ACHIEVEMENTS.push(Object.assign({ id: 'lvgun' + n, lv: LV(+n), group: 1, name: `Level ${LV(+n)} Prize`, desc: `Clear level ${LV(+n)}`, stat: 'lvCleared', need: LV(+n), renown: LV(+n) * 50 }, r ? { xpb: r } : {})); }
// (NOTES 569) beyond the valley every level has a prize: a Superior XP Ball and something its people left behind (cosmetics.js `ch`)
for (const n of [26, 27, 28, 29, 30, 31, 32, 33, 34, 35, 36, 37, 38, 39, 40]) ACHIEVEMENTS.push({ id: 'lvgun' + n, lv: n, group: 1, name: `Level ${n} Prize`, desc: `Clear level ${n}`, stat: 'lvCleared', need: n, renown: n * 60, xpb: 3 });
// the oddities (NOTES 149): each is the prize for one hard challenge, never a rank or a level. New challenges for the
// Nightmare statue (a level replayed with it woken: twice the crowd, twice as fast) and for champions.
ACHIEVEMENTS.push(
  { id: 'champ10', group: 0, name: 'Champion Slayer', desc: 'Kill 10 champions', stat: 'champs', need: 10, renown: 600 },
  { id: 'champ50', group: 0, name: 'Giant Killer', desc: 'Kill 50 champions', stat: 'champs', need: 50, renown: 1500 },
  { id: 'champ150', group: 0, name: 'Champion of Champions', desc: 'Kill 150 champions', stat: 'champs', need: 150, renown: 3000 },
  { id: 'nm1', group: 1, name: 'Bad Dream', desc: 'Clear a level with its Nightmare statue woken', stat: 'nmLvClears', need: 1, renown: 600 },
  { id: 'nm5', group: 1, name: 'Night Terrors', desc: 'Clear 5 levels with the Nightmare statue woken', stat: 'nmLvClears', need: 5, renown: 1500 },
  { id: 'nm10', group: 1, name: 'Waking Nightmare', desc: 'Clear 10 levels with the Nightmare statue woken', stat: 'nmLvClears', need: 10, renown: 3000 },
  { id: 'nm19', group: 1, name: 'Endless Night', desc: `Clear level ${LV(19)} with its Nightmare statue woken`, stat: 'nmBest', need: LV(19), renown: 5000 });
{ const ODD = { elite25: 2, kills250: 2, champ10: 1, nm1: 2, evo4: 3, rooms100: 2, maps3: 2, boss40: 3 };   // (NOTES 430) an XP ball where the gun was
  // (NOTES 481) every challenge gives a piece of clothing, nearly all of them made for it (cosmetics.js `ch`). These few are older pieces
  const COS = { melee2: 'hat:pot', win_bayou: 'waist:sash', press10: 'waist:herbs', lvgun4: 'hattip:bell', lvgun8: 'neck:bowtie', lvgun10: 'face:straw', lvgun12: 'gloves:woolg', lvgun17: 'waist:canteen', lvgun19: 'boots:cowboy' };
  for (const k in COS) COS[k] = [COS[k]]; const own = {}; for (const sl in COSMETICS) for (const I of COSMETICS[sl]) if (I.ch) (own[I.ch] = own[I.ch] || []).push(sl + ':' + I.id); Object.assign(COS, own);   /* (NOTES 608) a level may give two: a hat and something else */
  for (const A of ACHIEVEMENTS) { if (ODD[A.id]) A.xpb = ODD[A.id]; if (COS[A.id]) A.cos = COS[A.id]; } }
// (NOTES 451) the Nightmare statues are put away for now, and the challenges that need one with them
export const STATUES = false;
if (!STATUES) for (let i = ACHIEVEMENTS.length - 1; i >= 0; i--) if (/^nm\d+$/.test(ACHIEVEMENTS[i].id)) ACHIEVEMENTS.splice(i, 1);
// (NOTES 432) challenges paid renown, which is gone with the ranks: they pay spores, 30 for every 100 it was
for (const A of ACHIEVEMENTS) if (A.renown) { A.spores = Math.max(50, Math.round((A.renown * 0.3) / 50) * 50); delete A.renown; }
// every piece of clothing a mastery level or challenge gives: these never drop (cos_drops.js)
export const REWARD_COS = new Map();
for (const M of masteryList()) for (const c of M.cos) REWARD_COS.set(c, `mastery level ${M.n}`);
for (const A of ACHIEVEMENTS) (A.cos || []).forEach((c) => REWARD_COS.set(c, `the challenge ${A.name}: ${A.desc.charAt(0).toLowerCase()}${A.desc.slice(1)}`));


const fresh = () => ({ stats: {}, got: {}, claimed: {}, gunXp: {}, skin: 'drifter', look: Object.assign({}, DEFAULT_LOOK), cos: {} });
let S = fresh();
let dirty = false, daily = null;
const events = [];
let lockedGuns = new Set(), lockedUps = new Set(), lockedBlades = new Set(), earnedSkins = new Set(), unlockAll = false;
let run = { xp: 0, xp0: 0, unlocked: [] };

const clears = (lvl) => WORLD.filter((m) => (S.stats['clear_' + m.id] || 0) >= lvl).length;
const DERIVED = { mapsCleared: () => clears(1), hardClears: () => clears(2), nmClears: () => clears(3), rank: () => rankOf(S.stats.xp || 0), masteryLv: () => (mlv < 0 ? (mlv = Object.keys(S.gunXp || {}).filter((n) => gunLevelOf(S.gunXp[n] || 0) >= GUN_MAX).length + (S.mlKeep | 0)) : mlv) };
let mlv = -1;   // counted once, and again when a gun reaches the top (check() asks for it on every kill)
const val = (k) => (DERIVED[k] ? DERIVED[k]() : S.stats[k] || 0);

// the parts each rank's lock name opens (cores.js: a part's lock)
const PART_GROUPS = { Holster: ['Holster Loader'], Draw: ['Quick Draw'], Pin: ['Pinning Bolt', 'Hollow Charge'], Affliction: ['Lingering', 'Heat Sink', 'Contagion'], Mark: ['Death Mark', 'Echo Chamber'], Bind: ['Tether', 'Undertow'] };
export function rewardText(A) {
  const out = [];
  if (OLD_GONE) { if (A.guns) out.push(...A.guns); if (A.xpb) out.push(XPB[A.xpb].name); if (A.cos) for (const c of A.cos) { const [sl, id] = c.split(':'), I = (COSMETICS[sl] || []).find((i) => i.id === id); if (I) out.push(I.name); } if (A.drop && A.drop.length) out.unshift(`${A.drop.join(' and ')} can drop`); if (A.skins) for (const k of A.skins) out.push(`${skinOf(k).name} gun skin`); if (A.spores) out.push(`${A.spores.toLocaleString()} spores`); return out.join(', '); }   // the level game: guns, clothes and renown only (NOTES 127)
  if (A.starter) out.push(`${A.starter} as a starting gun`);
  if (A.machine) out.push(`Machine: ${MACHINE_NAMES[A.machine]}`);
  if (A.parts) { const L = A.parts.flatMap((n) => PART_GROUPS[n] || [n]); out.push(`New part${L.length > 1 ? 's' : ''}: ${L.join(', ')}`); }
  if (A.guns) out.push(...A.guns);
  if (A.blades) out.push(...A.blades);
  if (A.upgrades) out.push(...A.upgrades);
  if (A.heirloom) out.push(`Heirloom: ${A.heirloom}`);
  if (A.cos) for (const c of A.cos) { const [sl, id] = c.split(':'), I = (COSMETICS[sl] || []).find((i) => i.id === id); if (I) out.push(I.name); }
  if (A.renown) out.push(`+${A.renown.toLocaleString()} renown`);
  return out.join(', ');
}

// Every goal in one list: { key, ok(), banner, label, how, reward }. `how` is the plain-words condition, used wherever
// a locked thing has to say what unlocks it; `label` is what the end-of-run card calls it when it carries no reward.
const MILESTONES = [];
for (const M of masteryList()) MILESTONES.push({ key: 'ml' + M.n, ok: () => val('masteryLv') >= M.n, banner: '', title: `Mastery level ${M.n}`, how: `Get ${M.n} gun${M.n > 1 ? 's' : ''} to level ${GUN_MAX}`, reward: { drop: M.guns, cos: M.cos, skins: M.skins } });
// (class gear is no longer earned by class levels: Old Hobnail teaches it at the Training Yard. Saves that earned it keep it.)
for (const A of ACHIEVEMENTS) MILESTONES.push({ key: 'a:' + A.id, ok: () => val(A.stat) >= A.need, banner: `CHALLENGE: ${A.name.toUpperCase()}`, title: A.name, how: A.desc, reward: A });
for (const m of WORLD) {
  MILESTONES.push({ key: 'h:' + m.id, ok: () => (S.stats['best_' + m.id] || 0) >= HEIRLOOM_ROUND, banner: '', title: `${m.name}: round ${HEIRLOOM_ROUND}`, how: `Reach round ${HEIRLOOM_ROUND} in ${m.name}`, reward: {} });
  MEDALS.forEach((name, d) => MILESTONES.push({ key: `m:${m.id}:${d}`, ok: () => (S.stats['clear_' + m.id] || 0) >= d + 1, banner: `${name.toUpperCase()} MEDAL  -  ${m.name.toUpperCase()}`, label: `${name} medal: ${m.name}`, how: '', reward: {}, top: () => (S.stats['clear_' + m.id] || 0) === d + 1 }));
}
const BY_KEY = new Map(MILESTONES.map((M) => [M.key, M]));
const hasReward = (M) => !!rewardText(M.reward);
// 'locked' (goal not met), 'ready' (met, waiting to be claimed) or 'claimed'
const stateOf = (M) => (!M.ok() ? 'locked' : S.claimed[M.key] || !hasReward(M) ? 'claimed' : 'ready');
// what a claimed reward puts in your hands: its guns and its clothes (NOTES 127, 168)
function grantReward(R) {
  if (!R) return; S.owned = S.owned || { guns: {}, cos: {} }; S.owned.guns = S.owned.guns || {}; S.owned.cos = S.owned.cos || {};
  for (const g of R.guns || []) S.owned.guns[g] = 1;
  for (const c of R.cos || []) if (!S.owned.cos[c]) { S.owned.cos[c] = 1; cosFresh(c); }
}
const cosFresh = (k) => { S.cosN = S.cosN || {}; S.cosN[k] = 1; };   // (NOTES 481) not looked at yet: the wardrobe says New until its page has been seen
const payClaim = (M) => { S.stats['claim:' + M.key] = 1; const n = M.reward && M.reward.spores; if (n) { S.spores = (S.spores || 0) + n; S.stats.sporesEarned = (S.stats.sporesEarned || 0) + n; } const b = M.reward && M.reward.xpb; if (b) { S.xpb = S.xpb || {}; S.xpb[b] = (S.xpb[b] || 0) + 1; } grantReward(M.reward); };   // a gun it unlocks is yours at once (NOTES 127)
function recompute() {
  lockedGuns = new Set(); lockedUps = new Set(); lockedBlades = new Set(); earnedSkins = new Set(['drifter']);
  for (const M of MILESTONES) {
    const R = M.reward;
    if (M.ok() && S.claimed[M.key]) continue;   // earned AND claimed
    (R.guns || []).forEach((g) => lockedGuns.add(g)); (R.upgrades || []).forEach((u) => lockedUps.add(u)); (R.parts || []).forEach((u) => lockedUps.add(u)); (R.blades || []).forEach((b) => lockedBlades.add(b));
  }
}

// ---- GOLD: the village's money. Every run pays some (rooms, rounds and bosses), a finished run pays a lot more, and a
// contract from the challenge board pays a bonus on top. It buys cosmetics and guns at the shopkeeper's, and is staked in
// the Lucky Toadstool. Gold is paid the moment it is earned, so a run that ends badly still keeps what it made.
export const GOLD_START = 300;
const DIFF_GOLD = [1, 1.5, 2];
export const GOLD_RATES = { room: 12, round: 8, boss: 40, finalBoss: 150, win: 250 };
// a gun to start runs with: bought once, chosen at the gate before any run
export const GUN_PRICE = { Common: 300, Uncommon: 600, Rare: 1100, Epic: 1800, Legendary: 2800 };
// the Forge: guns cost ascension points. A gun ascends when it carries a won Descent (once per difficulty), and its
// n-th ascension pays n points: 1, then 2, then 3. The starting guns are everyone's.
export const AP_COST = { Common: 1, Uncommon: 1, Rare: 2, Epic: 3, Legendary: 4 };
export { GUNS_OUT };   // out of the game (data.js, NOTES 168)
export const shopGuns = () => DATA.weapons.filter((w) => !w.cash && !w.out);   // (a legendary made from a gun that is out is out with it)
export const FREE_GUN = 'Copperhead';
export const gunOpen = (W) => unlockAll || gunMl(W) <= val('masteryLv');   // (NOTES 479) has your mastery level come far enough for it to turn up?
// cosmetics: the gnome's own face and colouring are free to change; what they wear is bought, earned, or in the starter kit
export const BODY_SLOTS = ['body', 'hair', 'haircol', 'tone', 'nose', 'blush', 'beard', 'stache', 'hatcol', 'hatpat'];
export const STARTER_COS = { hat: ['gnome', 'stocking'], hattip: ['none', 'pompom'], outfit: ['drifter'], legs: ['denim'], boots: ['work'], gloves: ['bare'], neck: ['none'], shoulder: ['none'], waist: ['belt'], face: ['none'], back: ['none'] };
const COS_BASE = { hat: 260, hattip: 120, outfit: 520, legs: 260, boots: 220, gloves: 180, neck: 160, shoulder: 240, waist: 200, face: 200, back: 320 };
// ---- THE CHALLENGE BOARD: six contracts a day, the same for everyone. Each is a run with its rules set: the mode, the
// difficulty and the modifiers. Win it with the contract taken and it pays its bonus, once.
const CONTRACT_NAMES = [
  ['Mushroom Patrol', 'Win the run with these rules for a one-time bonus.'], ['A Hat Full of Trouble', 'Win the run with these rules for a one-time bonus.'],
  ['Root and Branch', 'Win the run with these rules for a one-time bonus.'], ['The Long Dig', 'Win the run with these rules for a one-time bonus.'], ['Toadstool Tithe', 'Win the run with these rules for a one-time bonus.'],
  ['Lantern Duty', 'Win the run with these rules for a one-time bonus.'], ['Cobble Breaker', 'Win the run with these rules for a one-time bonus.'], ['The Beekeeper’s Bet', 'Win the run with these rules for a one-time bonus.'],
  ['Moss and Mettle', 'Win the run with these rules for a one-time bonus.'], ['Thimble Rigged', 'Win the run with these rules for a one-time bonus.'], ['Pickle Barrel Run', 'Win the run with these rules for a one-time bonus.'], ['Brass Buttons', 'Win the run with these rules for a one-time bonus.'],
];
const hashStr = (k) => { let h = 2166136261; for (let i = 0; i < k.length; i++) { h ^= k.charCodeAt(i); h = Math.imul(h, 16777619) >>> 0; } return h; };
function boardFor(key) {
  let h = hashStr('board|' + key); const rnd = () => { h = Math.imul(h ^ (h >>> 15), 2246822507) >>> 0; h = Math.imul(h ^ (h >>> 13), 3266489909) >>> 0; h ^= h >>> 16; return (h >>> 0) / 4294967296; };
  const n = MUTATORS.length, out = [], used = new Set();
  // three Descent contracts, one at each difficulty, and three on the Survival maps
  const plan = [['descent', 0, 1], ['descent', 1, 1], ['descent', 2, 2], ['survival', 0, 1], ['survival', 1, 2], ['descent', 1, 3]];
  plan.forEach(([mode, diff, nm], i) => {
    let mask = 0; while (bits(mask) < nm) mask |= 1 << Math.floor(rnd() * n);
    let ni = Math.floor(rnd() * CONTRACT_NAMES.length); while (used.has(ni)) ni = (ni + 1) % CONTRACT_NAMES.length; used.add(ni);
    const k = 1 + 0.3 * nm + (mode === 'survival' ? -0.15 : 0), gold = Math.round(([280, 520, 880][diff] * k) / 10) * 10, renown = Math.round(([500, 950, 1600][diff] * k) / 50) * 50;
    out.push({ id: key + '#' + i, title: CONTRACT_NAMES[ni][0], flavor: CONTRACT_NAMES[ni][1], mode, map: mode === 'survival' ? Math.floor(rnd() * 6) : -1, diff, muts: mask, gold, renown });
  });
  return out;
}
const bits = (m) => { let c = 0; while (m) { c += m & 1; m >>= 1; } return c; };
const dayKey = () => { const d = new Date(); return `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, '0')}-${String(d.getUTCDate()).padStart(2, '0')}`; };

// a gun you have not used yet stands at half your best gun's level (NOTES 151)
function bestGun() { let b = 1; for (const n in S.gunXp) b = Math.max(b, gunLevelOf(S.gunXp[n] || 0)); return b; }
function xpOfGun(name) { return S.gunXp[name] || 0; }
const plainGun = (g) => String(g).replace(/^Legendary /, '');
// (NOTES 568) everything a save keeps for a gun, over to its legendary version. (Until now a legendary gun was a second gun with a level and mods of its own: the higher
// level and what was fitted to the legendary one stay, and whoever had both at the top keeps the mastery level the second one gave)
function legendOver(g) {
  const L = 'Legendary ' + g, X = S.gunXp = S.gunXp || {}, top = (n) => gunLevelOf(X[n] || 0) >= GUN_MAX; (S.legend = S.legend || {})[g] = 1; if (top(g) && top(L)) S.mlKeep = (S.mlKeep | 0) + 1;
  const over = (O, both) => { if (!O || O[g] === undefined) return; O[L] = O[L] === undefined ? O[g] : both(O[L], O[g]); delete O[g]; };
  over(X, Math.max); over(S.modsGun, (a, b) => (a && a.length ? a : b)); over(S.keyGun, (a, b) => a || b); over(S.hybrid, (a, b) => [].concat(a || [], b || [])); over(S.evolved, () => 1);
  if (S.gunSkin) delete S.gunSkin[g]; if (S.newGuns) delete S.newGuns[g];   // (its own finish shows; a skin can go over it again)
  const names = (A) => A.map((n) => (n === g ? L : n)).filter((n, i, a) => a.indexOf(n) === i);
  if (Array.isArray(S.loadout)) S.loadout = names(S.loadout); if (S.starter === g) S.starter = L;
  for (const c in S.presets || {}) for (const P of S.presets[c] || []) if (P) { if (P.guns) P.guns = names(P.guns); over(P.mods, (a, b) => (a && a.length ? a : b)); over(P.keys, (a, b) => a || b); }
  mlv = -1; dirty = true;
}
const gunLegend = (name) => { const W = DATA.weapons.find((w) => w.name === name); return !!(W && W.legend); };
const gunRarity = (name) => { const W = DATA.weapons.find((w) => w.name === name); return W ? W.rarity : 'Rare'; };
export const Meta = {
  // (NOTES 324) practice: the Training Ground page and the town's Firing Range. Nothing you do there counts: no stats, no
  // challenges, no renown, no class or gun XP, no spores, mods or anything else earned
  setPractice(on) { practice = !!on; },
  practice() { return practice; },
  load() {
    let old = false, preClaim = false;
    try { const raw = localStorage.getItem(KEY); if (raw) { const o = JSON.parse(raw); if (o && typeof o === 'object') { old = !o.got || typeof o.got !== 'object'; preClaim = !o.claimed || typeof o.claimed !== 'object'; S = Object.assign(fresh(), o); } } } catch (e) { S = fresh(); old = false; preClaim = false; }
    if (!S.got || typeof S.got !== 'object') S.got = {};
    // (NOTES 228) renumber the levels if Behemoth levels have been added since this save was written: each number is taken
    // back to the place it meant, then forward to that place's number now. A Behemoth you have not fought is not marked done
    // unless you had already gone past it.
    { const was = (S.levels && Array.isArray(S.levels.beh)) ? S.levels.beh : [], same = was.length === BEH_AFTER.length && was.every((b, i) => b === BEH_AFTER[i]);
      if (!same) { const back = (n) => { let o = n; for (const b of was) if (LV(b, was) + 1 <= n) o--; return o; }, isBeh = (n) => was.some((b) => LV(b, was) + 1 === n), re = (n) => (n > 0 ? LV(back(n)) + (isBeh(n) && BEH_AFTER.includes(back(n)) ? 1 : 0) : n);
        if (S.levels) { S.levels.cleared = re(S.levels.cleared | 0); S.levels.pick = Math.max(1, re(S.levels.pick | 0)); }
        if (S.stats) for (const k of ['lvCleared', 'nmBest']) if (S.stats[k] > 0) S.stats[k] = re(S.stats[k]);
        if (S.best) for (const k of ['nmBest']) if (S.best[k] > 0) S.best[k] = re(S.best[k]);
        S.levels = S.levels || { cleared: 0, pick: 1 }; S.levels.beh = BEH_AFTER.slice(); dirty = true; } }
    // (NOTES 310) Nightmare statue clears were counted as stats.nmClears, but 'nmClears' is also a derived stat (survival maps
    // cleared on Nightmare), which hid them: every challenge read 0. They are kept as nmLvClears now, carried over once.
    if (S.stats && S.stats.nmClears > 0 && !(S.stats.nmLvClears > 0)) { S.stats.nmLvClears = S.stats.nmClears; dirty = true; }
    if (!S.claimed || typeof S.claimed !== 'object') S.claimed = {};
    if (!S.stats || typeof S.stats !== 'object') S.stats = {};
    if ((S.gold | 0) > 0) { S.spores = (S.spores || 0) + (S.gold | 0); S.gold = 0; }   // spores are the only currency (NOTES 133): old gold becomes spores
    if (!S.cos || typeof S.cos !== 'object') S.cos = {};
    if (!S.gunXp || typeof S.gunXp !== 'object') S.gunXp = {};
    // (NOTES 274) the Weapon Damage mod is gone (a gun's level gives its damage now). What it cost comes back in spores
    // (the shop price and every rank bought; spare copies at the recycle price), it comes off every gun and loadout set,
    // and a hybrid made with it comes apart: its other mod back at full rank (or that rank's spores if you have it at full
    // rank again), and the Myconid Bindings spent levelling it back.
    // (NOTES 277) one currency: Myconid Bindings, Psiloshards and ascension points a save holds become spores
    // (NOTES 282) at a tenth of those rates: the user found 277's too generous. A save converted at the full rates gives
    // nine tenths back: what it held is worked out from what it had found less what its hybrids' levels and evolves took
    // (ascension points cannot be, and were next to none).
    // (NOTES 313) a gun can hold several hybrids now: S.hybrid[gun] is a list. An old save's single one becomes a list of one
    { const V = S.vars && S.vars.sniper; if (V && V.pick && (V.pick.f === 'line' || V.pick.f === 'roll')) { V.pick['1'] = V.pick.f; V.pick.f = ''; } }   // (NOTES 344) the hook's ways moved from the F row to its own row on 1
    if (S.hybrid) for (const g of Object.keys(S.hybrid)) { const v = S.hybrid[g]; if (!v) delete S.hybrid[g]; else if (!Array.isArray(v)) S.hybrid[g] = [v]; }
    S.stats = S.stats || {}; { const F = S.found || {}; S.stats.modsFoundAll = MODS.filter((m) => !m.cls && F[m.id]).length; }   // (NOTES 286)
    if ((S.curV | 0) === 1) {
      let bl = (S.stats.bindsFound || 0); for (const g in (S.hybrid || {})) for (const Hh of S.hybrid[g]) for (let L = 1; L < ((Hh && Hh.lv) || 1); L++) bl -= bindCost(L);
      const sl = (S.stats.shardsFound || 0) - Object.keys(S.evolved || {}).length, over = Math.round(0.9 * (Math.max(0, bl) * BIND_SPORES + Math.max(0, sl) * SHARD_SPORES));
      if (over > 0) { const take = Math.min(over, S.spores || 0); S.spores = (S.spores || 0) - take; S.notes = (S.notes || []).concat(`The currency change paid ten times too many spores for bindings and shards. ${take.toLocaleString()} spores were removed.`); }
      S.curV = 2; dirty = true;
    }
    if ((S.curV | 0) < 1) {
      const back = Math.round(((S.bindings || 0) * BIND_SPORES + (S.shards || 0) * SHARD_SPORES + (S.ap | 0) * AP_SPORES) / 10);
      if (back > 0) { S.spores = (S.spores || 0) + back; S.notes = (S.notes || []).concat(`Spores are now the only currency, and the Lectern uses them too. Your bindings, shards and ascension points were turned into ${back.toLocaleString()} spores.`); }
      S.bindings = 0; S.shards = 0; S.ap = 0; S.curV = 2; dirty = true;
    }
    if ((S.shardV | 0) < 1) {   // (NOTES 363) greater mods are gone: each gives back its psiloshard (a greater hybrid two)
      let back = Object.keys(S.greater || {}).length; delete S.greater;
      if (S.hybrid) for (const g of Object.keys(S.hybrid)) for (const H of [].concat(S.hybrid[g] || [])) if (H && H.g) { back += 2; delete H.g; }
      if (back > 0) { S.shards = (S.shards || 0) + back; S.notes = (S.notes || []).concat(`Greater mods are gone. Yours were turned back into normal mods, and you got ${back} psiloshard${back === 1 ? '' : 's'} back.`); }
      S.shardV = 1; dirty = true;
    }
    if ((S.dmgV | 0) < 1) {
      const ranks = (lv) => { let c = 0; for (let r = 1; r < lv; r++) c += modCost(r); return c; }; let back = 0;
      S.mods = S.mods || {};
      if (S.mods.dmg) { back += SHOP_MOD_COST + ranks(S.mods.dmg); delete S.mods.dmg; }
      if (S.modSpare && S.modSpare.dmg) { back += RECYCLE * S.modSpare.dmg; delete S.modSpare.dmg; }
      if (S.hybrid) for (const g of Object.keys(S.hybrid)) for (const H of S.hybrid[g].slice()) { if (!H || (H.a !== 'dmg' && H.b !== 'dmg')) continue;
        const o = H.a === 'dmg' ? H.b : H.a; back += SHOP_MOD_COST + ranks(MOD_MAX);
        if (o && modOf(o)) { if ((S.mods[o] || 0) < MOD_MAX) S.mods[o] = MOD_MAX; else back += ranks(MOD_MAX); }
        for (let L = 1; L < (H.lv || 1); L++) S.bindings = (S.bindings || 0) + bindCost(L);
        S.hybrid[g] = S.hybrid[g].filter((x) => x !== H); if (!S.hybrid[g].length) delete S.hybrid[g]; }
      for (const g in (S.modsGun || {})) S.modsGun[g] = (S.modsGun[g] || []).filter((id) => id !== 'dmg');
      for (const c in (S.presets || {})) for (const P of S.presets[c] || []) if (P && P.mods) for (const g in P.mods) P.mods[g] = (P.mods[g] || []).filter((id) => id !== 'dmg');
      if (back > 0) { S.spores = (S.spores || 0) + back; S.notes = (S.notes || []).concat(`The Weapon Damage mod is gone: guns now get more damage from their level instead. You got ${back.toLocaleString()} spores for yours.`); }
      S.dmgV = 1; dirty = true;
    }
    // (NOTES 410) character mods, jeweler's materials and made jewelry became rings, necklaces and spores
    if (!S.jwV) {
      const had = S.mats || S.jewels || OLD_BODY_MODS.some((m) => S.mods && S.mods[m.id]); let back = 0, n = 0; const J = this.jw(), give = (b, p, on) => { if (!JEWEL[b]) return; const it = { u: J.n++, b, p: Math.max(1, Math.min(19, Math.round(p))), q: 0, n: 1 }; J.L.push(it); n++; if (on) (J.last = J.last || []).push(it.u); };
      const W = S.worn || {}, wr = [...(W.r || []), W.a].filter(Boolean); for (const id in (S.jewels || {})) for (let k = 0; k < Math.min(4, S.jewels[id] | 0); k++) give(OLD_PIECE[id] || id, [0, 5, 10, 16][Math.max(1, Math.min(3, (S.jrank && S.jrank[id]) | 0 || 1))], k < wr.filter((q) => q === id).length);
      for (const m in (S.mats || {})) back += OLD_MAT * (S.mats[m] | 0);
      const wore = new Set(Object.values(S.modsBody || {}).flat()); for (const M of OLD_BODY_MODS) { const lv = S.mods && S.mods[M.id]; if (!lv) continue; let sp = 0; for (let r = 1; r < lv; r++) sp += oldBodyCost(M.id, r); back += Math.round((OLD_BODY[M.id] ? 0.5 : 1) * sp) + (OLD_BODY[M.id] ? 0 : 200) + RECYCLE * ((S.modSpare && S.modSpare[M.id]) || 0); if (OLD_BODY[M.id]) give(OLD_BODY[M.id], 1 + (lv - 1) * 1.8, wore.has(M.id)); delete S.mods[M.id]; if (S.modSpare) delete S.modSpare[M.id]; if (S.found) delete S.found[M.id]; }
      delete S.mats; delete S.jewels; delete S.jrank; delete S.worn; delete S.modsBody; if (n) { S.stats = S.stats || {}; S.stats.jewelsFound = Math.max(S.stats.jewelsFound || 0, n); }
      back = Math.round(back); if (back > 0) S.spores = (S.spores || 0) + back;
      if (had && (n || back)) S.notes = (S.notes || []).concat(`Character mods and jewelry crafting are gone. Rings and earrings now drop from enemies, and the Jeweler sells them. For what you had, you got ${n ? `${n} piece${n > 1 ? 's' : ''} of jewelry` : ''}${n && back ? ' and ' : ''}${back ? `${back.toLocaleString()} spores` : ''}.`);
      S.jwV = 1; dirty = true;
    }
    // (NOTES 548) jewelry has levels now, and there is one of each. A piece keeps the strength it had; of several alike the strongest stays, and the others are paid for
    if ((S.jwV | 0) < 2) {
      const J = this.jw(), best = new Map(), to = new Map(); let back = 0, gone = 0; for (const it of J.L) { if (!JEWEL[it.b]) continue; const x = it.x === undefined ? jwFrom(it.p, it.q) : it.x, was = best.get(it.b); if (!was || x > was.x) best.set(it.b, { it, x }); }
      for (const it of J.L) { const k = best.get(it.b); if (!k) continue; to.set(it.u, k.it.u); if (k.it !== it) { back += oldSale(it); gone++; } }
      J.L = [...best.values()].map(({ it, x }) => (it.n ? { u: it.u, b: it.b, x, n: 1 } : { u: it.u, b: it.b, x })); const one = (L) => (Array.isArray(L) ? [...new Set(L.map((u) => to.get(u)).filter((u) => u !== undefined))] : L);
      for (const c in J.on) J.on[c] = one(J.on[c]) || []; if (J.last) J.last = one(J.last); for (const c in (J.at || {})) { const A = {}; for (const [u, at] of Object.entries(J.at[c] || {})) if (to.get(+u) === +u) A[u] = at; J.at[c] = A; } for (const c in (S.presets || {})) for (const P of S.presets[c] || []) if (P && P.jw) P.jw = one(P.jw);
      delete J.shop; if (back > 0) S.spores = (S.spores || 0) + back;
      if (J.L.length) S.notes = (S.notes || []).concat(`Jewelry now has levels. Pieces drop at level 1 and level up from the kills you make while wearing them, and XP balls work on them too. Your pieces kept the strength they had.${gone ? ` You can only own one of each now, so you got ${back.toLocaleString()} spores for ${gone} duplicate${gone > 1 ? 's' : ''}.` : ''}`);
      S.jwV = 2; dirty = true;
    }
    // the village came: a purse to start with, the starter gun you had chosen, and whatever you were already wearing
    if (typeof S.gold !== 'number') { S.gold = GOLD_START; dirty = true; }
    if (!S.owned || typeof S.owned !== 'object') {
      S.owned = { guns: {}, cos: {} };
      if (S.starter && S.starter !== FREE_GUN) S.owned.guns[S.starter] = 1;
      for (const sl of SLOTS) { const id = (S.look || {})[sl], I = id !== undefined && COSMETICS[sl] && COSMETICS[sl].find((i) => i.id === id); if (I && !I.need) S.owned.cos[sl + ':' + I.id] = 1; }
      dirty = true;
    }
    S.owned.guns = S.owned.guns || {}; S.owned.cos = S.owned.cos || {};
    // the gun roster (NOTES 168): the Gold Rush is the Lawman now, and mods on a gun that left the game come off it
    // (NOTES 169: and the Black Cat is the Intervention)
    if ((S.rosterV | 0) < 2) {
      const NEWN = { 'Gold Rush': 'Lawman', 'Black Cat': 'Intervention' };
      const ren = (o) => { if (!o || typeof o !== 'object') return; for (const a in NEWN) if (o[a] !== undefined) { if (o[NEWN[a]] === undefined) o[NEWN[a]] = o[a]; delete o[a]; } };
      ren(S.gunXp); ren(S.owned.guns); ren(S.asc); ren(S.modsGun); ren(S.hybrid);
      if (Array.isArray(S.loadout)) S.loadout = S.loadout.map((g) => NEWN[g] || g);
      if (NEWN[S.starter]) S.starter = NEWN[S.starter];
      if (S.modsGun) for (const g of Object.keys(S.modsGun)) if (GUNS_OUT.has(g)) delete S.modsGun[g];
      S.rosterV = 2; dirty = true;
    }
    // the Forge went from weapon fragments to ascension points: a save from before gets the points its ascensions would
    // have paid (1 + 2 + 3 for a gun's three), a point for every 8 fragments it held, and keeps the Common guns it could
    // start runs with then (they were free)
    if (S.apV !== 1) {
      let n = 0; for (const k in (S.asc || {})) { const a = this.asc(k); n += (a * (a + 1)) / 2; }
      n += Math.floor((S.frags | 0) / 8); S.ap = (S.ap | 0) + n; delete S.frags;
      if ((S.stats.runs || 0) > 0 || Object.keys(S.owned.guns).length) for (const w of STARTER_GUNS) S.owned.guns[w] = 1;
      S.apV = 1; dirty = true;
    }
    const st = S.stats;
    if (old) {
      // A save from before maps, ranks and medals. Every win so far was in Deadwater Gulch, and what was done is worth renown.
      if ((st.wins || 0) > 0 && !WORLD.some((m) => st['wins_' + m.id])) { st.wins_gulch = st.wins; st.clear_gulch = Math.max(st.clear_gulch || 0, 1); }
      if ((st.bestRound || 0) > 0 && !WORLD.some((m) => st['best_' + m.id])) st.best_gulch = st.bestRound;
      if (st.xp === undefined) st.xp = Math.round((st.runs || 0) * 250 + (st.bosses || 0) * 120 + (st.wins || 0) * 800);
      dirty = true;
    }
    if (S.goneV !== 1) {   // (NOTES 486) five pieces left the game: who had one is told once, gets what took its place, and the price of one that was sold
      const oc = S.owned.cos, had = GONE_COS.filter(([sl, id, , to]) => { const G = to && this.classGear(sl, to); return oc[sl + ':' + id] || S.cos[sl + ':' + id] || (S.look || {})[sl] === id || (G && this.clsLevel(G.cls) >= G.at); }), said = [], paid = [];
      for (const [sl, id, name, to, back] of had) { if (to) { if (!oc[sl + ':' + to]) { oc[sl + ':' + to] = 1; cosFresh(sl + ':' + to); } said.push(` You have the ${COSMETICS[sl].find((I) => I.id === to).name} to replace the ${name}.`); } if (back && oc[sl + ':' + id]) { S.spores = (S.spores || 0) + back; paid.push(` You get ${back} spores back for the ${name}.`); } }
      for (const [sl, id] of GONE_COS) { const k = sl + ':' + id; delete oc[k]; delete S.cos[k]; if (S.cosN) delete S.cosN[k]; if (S.cosSeen) delete S.cosSeen[k]; }
      if (had.length) S.notes = (S.notes || []).concat(`Removed from the game: ${had.map((q) => q[2]).join(', ')}.${said.concat(paid).join('')}`); S.goneV = 1; dirty = true;
    }
    for (const key of Object.keys(S.cos)) { const [slot, id] = key.split(':'), I = COSMETICS[slot] && COSMETICS[slot].find((i) => i.id === id); if (!I || !I.need || (S.stats[I.need[0]] || 0) < I.need[1]) { delete S.cos[key]; dirty = true; } }
    // (NOTES 430) guns left the ranks and challenges: one you had earned and not yet collected is yours
    if (!S.gunDrops) { const T = S.stats, lvN = LV, at = { 'Dynamite Dan': rankOf(T.xp || 0) >= 7, Sidewinders: rankOf(T.xp || 0) >= 11, Rustler: rankOf(T.xp || 0) >= 13, Stampede: rankOf(T.xp || 0) >= 15, 'Tesla Coil': rankOf(T.xp || 0) >= 17, "Will-o'-Wisp": rankOf(T.xp || 0) >= 21, 'Hellfire Hose': rankOf(T.xp || 0) >= 23, Thunderhead: rankOf(T.xp || 0) >= 31,
        'Saloon Six': (T.lvCleared || 0) >= lvN(2), Homesteader: (T.lvCleared || 0) >= lvN(6), Boomtown: (T.lvCleared || 0) >= lvN(14), Thresher: (T.lvCleared || 0) >= lvN(16), Buzzsaw: (T.lvCleared || 0) >= lvN(18) };
      const ach = { 'Come-Back Kid': 'elite25', 'Old Faithful': 'champ10', Whaler: 'nm1', 'William Tell': 'evo4', 'Loaded Dice': 'rooms100', Gusher: 'maps3', 'Fan of Knives': 'boss40' };
      for (const g in ach) { const A = ACHIEVEMENTS.find((q) => q.id === ach[g]); at[g] = !!A && val(A.stat) >= A.need; }
      for (const g in at) if (at[g]) S.owned.guns[g] = 1; S.gunDrops = 1; dirty = true; }
    mlv = -1;
    if (!S.mastV) {   // (NOTES 432) the ranks are gone: the clothes the ranks you had reached gave are yours
      const r = rankOf(S.stats.xp || 0); RANKS.slice(0, r).forEach((R) => (R.cos || []).forEach((c) => { S.owned.cos[c] = 1; }));
      for (const k of Object.keys(S.claimed)) if (/^r\d+$/.test(k)) S.got[k] = 1;
      S.mastV = 1; dirty = true;
      if (r > 1) { const n = val('masteryLv'); S.notes = (S.notes || []).concat(`Ranks are gone. Mastery level replaces them: every gun you get to level ${GUN_MAX} gives you one mastery level${n ? `, and you have ${n} already` : ''}. It unlocks new clothes and gun skins. You keep everything you already had.`); }
    }
    this.check(true);      // whatever is already earned is simply marked; only new things are announced
    // a save from before rewards had to be claimed keeps everything it had already unlocked
    if (preClaim) { for (const M of MILESTONES) if (M.ok()) S.claimed[M.key] = 1; dirty = true; }
    // (NOTES 608) a reward you have claimed already and that gives more now (a level gives two pieces): what is new in it is yours too
    { const O = (S.owned = S.owned || { guns: {}, cos: {} }); O.cos = O.cos || {}; for (const M of MILESTONES) if (S.claimed[M.key] && M.reward && M.reward.cos) for (const c of M.reward.cos) if (!O.cos[c]) { O.cos[c] = 1; cosFresh(c); dirty = true; } }
    for (const k of Object.keys(S.claimed)) if (!S.stats['claim:' + k]) { S.stats['claim:' + k] = 1; dirty = true; }
    this.countLearned(); if (S.chV !== 1) { let n = 0; for (const M of MILESTONES) if (S.claimed[M.key] && M.key.startsWith('a:')) { if (M.ok()) n++; else { delete S.claimed[M.key]; delete S.stats['claim:' + M.key]; } }   // (NOTES 481) a challenge that asks for something else now is to do again
      if (n) S.notes = (S.notes || []).concat(`Every challenge now gives you a piece of clothing. The ones for the ${n === 1 ? 'challenge' : `${n} challenges`} you already finished are in your wardrobe.`); S.chV = 1; dirty = true; }
    for (const M of MILESTONES) if (S.claimed[M.key] && M.ok()) grantReward(M.reward);   // a reward that was changed after you claimed it (NOTES 168)
    this.check(true);
    recompute();
    // the town: a save from before rescues keeps every machine its ranks had already opened
    if (!S.town || typeof S.town !== 'object') { S.town = { gnomes: {}, machines: {} }; for (const id in OLD_MACHINE_RANK) if (S.claimed['r' + OLD_MACHINE_RANK[id]]) S.town.machines[id] = 1; dirty = true; }
    S.town.gnomes = S.town.gnomes || {}; S.town.machines = S.town.machines || {};
    if (S.upV !== 1) { if (Object.keys(VARIANTS).some((c) => this.clsLevel(c) > 1)) S.notes = (S.notes || []).concat(`You can now upgrade your abilities at the Training Yard with class points. Abilities start a little weaker than before but end up stronger, and each class level gives ${CP_PER_LV} points instead of 40. You keep everything you already bought.`); S.upV = 1; dirty = true; }   // (NOTES 480)
    if (S.gmV !== 1) { if ((S.stats.lvCleared || 0) > 0) S.notes = (S.notes || []).concat('Rarer guns now unlock one at a time as your mastery level goes up, and the newest one is the most likely to drop. You keep the guns you already have.'); S.gmV = 1; dirty = true; }   // (NOTES 483)
    // (NOTES 541, 547) a gun that was taken out of the game: what it was worth in spores, and what it had learned goes to a gun you carry
    for (const [v, g] of [[3, 'Bear Trap'], [4, 'Whaler']]) {
      if ((S.rosterV | 0) >= v) continue; const L = 'Legendary ' + g, X = S.gunXp || {}, leg = !!(S.legend && S.legend[g]);
      if (S.owned.guns[g] || leg) {
        const xp = Math.round(Math.max(X[g] || 0, X[L] || 0)), to = gunLevelOf(xp) < GUN_MAX && xp > 0 ? this.loadout().find((n) => gunLevelOf(X[n] || 0) < GUN_MAX) : null, sp = AP_SPORES + (leg ? 5000 : 0);
        if (to) { X[to] = (X[to] || 0) + xp; delete X[g]; delete X[L]; mlv = -1; } S.gunXp = X; S.spores = (S.spores || 0) + sp;
        S.notes = (S.notes || []).concat(`The ${g} is no longer in the game. You got ${sp.toLocaleString()} spores for it${to ? `, and its ${xp.toLocaleString()} XP went to your ${to}` : ''}.`);
      }
      for (const n of [g, L]) { if (S.modsGun) delete S.modsGun[n]; if (S.keyGun) delete S.keyGun[n]; delete S.owned.guns[n]; } if (S.legend) delete S.legend[g];
      S.rosterV = v; dirty = true;
    }
    // (NOTES 568) hard mode is gone, a legendary gun takes the plain one's place, and psiloshards no longer slot into guns: the ones that were in come back
    if (S.legV !== 1) {
      const L = Object.keys(S.legend || {}).filter((g) => LEGEND_BASES.includes(g) && !GUNS_OUT.has(g)), n = Object.values(S.gunShards || {}).reduce((q, k) => q + (k | 0), 0); for (const g of L) legendOver(g); delete S.gunShards; if (n) S.shards = (S.shards || 0) + n;
      if ((S.stats.lvCleared || 0) > 0) S.notes = (S.notes || []).concat(`Behemoths no longer have a hard mode. Instead, ${SHARDS_LEGEND} psiloshards turn any of your guns into its legendary version at the Lectern: 75% more damage and one of three perks made for that gun. Any enemy can drop a psiloshard, but it’s very rare.${n ? ` The ${n === 1 ? 'psiloshard' : `${n} psiloshards`} you had put into guns ${n === 1 ? 'is' : 'are'} yours to spend again.` : ''}${L.length ? ` Your ${L.length === 1 ? `Legendary ${L[0]} stays legendary and now replaces the plain one. Its first perk is` : `${L.length} legendary guns stay legendary and now replace the plain ones. The first perk for each of them is`} free.` : ''}`);
      S.legV = 1; dirty = true; }
    if (this.oneGunEach()) S.notes = (S.notes || []).concat('Each mod and keystone can now only be on one gun at a time. If one was on several guns, it stayed on one of them. Equipping it on another gun moves it there.');   // (NOTES 442)
    events.length = 0;
  },
  // (NOTES 300) a backup of the whole save as a file, and putting one back
  exportSave() { dirty = true; this.save(); return JSON.stringify({ game: 'gnomes-with-guns', key: KEY, at: Date.now(), save: S }); },
  importSave(text) {
    let o; try { o = JSON.parse(text); } catch (e) { return 'That file isn’t a save.'; }
    const sv = o && o.game === 'gnomes-with-guns' && o.save ? o.save : null;
    if (!sv || typeof sv !== 'object' || !sv.stats) return 'That file isn’t a Gnomes with Guns save.';
    try { localStorage.setItem(KEY, JSON.stringify(sv)); } catch (e) { return 'This browser couldn’t save it.'; }
    return '';
  },
  save() { if (!dirty) return; dirty = false; try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { /* storage unavailable: progress lasts for this session only */ } },
  // the first PLAY makes a gnome; a save with any progress already has one (NOTES 137)
  created() { return !!S.created || (S.stats.lvClears || 0) > 0 || (S.stats.kills || 0) > 0; },
  setCreated() { S.created = 1; dirty = true; this.save(); },
  reset() { S = fresh(); mlv = -1; dirty = true; recompute(); this.save(); },
  setUnlockAll(v) { unlockAll = v; },
  allOn() { return unlockAll; },
  // ---- the Descent: a gun is marked once for each difficulty it has carried a winning run on
  asc(name) { const m = (S.asc || {})[name] || 0; return (m & 1) + ((m >> 1) & 1) + ((m >> 2) & 1); },
  ascHas(name, df) { return !!((((S.asc || {})[name] || 0) >> df) & 1); },
  // ascending pays ascension points: a gun's n-th ascension pays n (a Short Purse page read for the run adds one). Returns them.
  ascend(name, df) { S.asc = S.asc || {}; if (this.ascHas(name, df)) return 0; S.asc[name] = (S.asc[name] || 0) | (1 << df); this.bump('dAsc'); const n = this.asc(name) + mutBoon('ap'); S.ap = (S.ap | 0) + n; run.ap = (run.ap || 0) + n; this.bump('apEarned', n); dirty = true; this.save(); return n; },
  ascended() { return Object.keys(S.asc || {}).filter((n) => this.asc(n) > 0); },
  ascPick(name) { return (S.ascPick || {})[name] || {}; },
  setAscPick(name, key, val) { S.ascPick = S.ascPick || {}; S.ascPick[name] = Object.assign({}, S.ascPick[name], { [key]: val }); dirty = true; this.save(); },
  carry() { return S.carry && this.asc(S.carry) > 0 ? S.carry : ''; },
  setCarry(n) { S.carry = n || ''; dirty = true; this.save(); },
  keepsake() { return S.keepsake || ''; },
  setKeepsake(n) { S.keepsake = n || ''; dirty = true; this.save(); },
  get state() { return S; },
  stat(k) { return val(k); },
  // tips are shown once per profile
  tipSeen(k) { return !!(S.tips && S.tips[k]); },
  takeNotes() { const N = S.notes || []; if (N.length) { S.notes = []; dirty = true; this.save(); } return N; },   // one-off messages for the next visit to the village (NOTES 274)
  tipMark(k) { (S.tips = S.tips || {})[k] = 1; dirty = true; },
  tipsReset() { S.tips = {}; dirty = true; },
  bump(k, n = 1) { if (practice) return; S.stats[k] = (S.stats[k] || 0) + n; dirty = true; this.check(); },
  best(k, v) { if (practice) return; if (v > (S.stats[k] || 0)) { S.stats[k] = v; dirty = true; this.check(); } },
  check(silent) {
    let changed = false;
    for (const M of MILESTONES) {
      if (S.got[M.key] || !M.ok()) continue;
      S.got[M.key] = 1; dirty = true; changed = true;
      if (silent || (M.top && !M.top())) continue;      // a Gold clear announces Gold, not all three medals
      const rt = rewardText(M.reward);
      events.push({ type: 'ms', banner: M.banner, toast: rt ? `Reward earned: ${rt}  -  claim it at the Hall of Records in town` : '' });
      if (rt || M.label) run.unlocked.push(rt || M.label);
    }
    if (changed) { recompute(); if (!silent) this.save(); }
    for (const slot of SLOTS) for (const I of COSMETICS[slot]) {
      if (!I.need || COS_SLOTS.includes(slot) || S.cos[slot + ':' + I.id] || (S.stats[I.need[0]] || 0) < I.need[1]) continue;   // clothes drop now (NOTES 134)
      S.cos[slot + ':' + I.id] = true; dirty = true;
      if (!silent) events.push({ type: 'cos', name: I.name });
    }
  },
  // ---- claiming
  milestone(key) { return BY_KEY.get(key); },
  stateOf(key) { const M = BY_KEY.get(key); return M ? stateOf(M) : 'locked'; },
  claimable() { return MILESTONES.filter((M) => stateOf(M) === 'ready'); },
  claim(key) { const M = BY_KEY.get(key); if (!M || stateOf(M) !== 'ready') return null; S.claimed[key] = 1; payClaim(M); dirty = true; recompute(); this.check(); this.save(); return M; },
  claimAll() { const L = this.claimable(); for (const M of L) { S.claimed[M.key] = 1; payClaim(M); } if (L.length) { dirty = true; recompute(); this.check(); this.save(); } return L; },
  // ---- renown
  xp() { return S.stats.xp || 0; },
  rank() { return val('rank'); },
  rankInfo() {
    const xp = this.xp(), r = rankOf(xp), max = r >= RANKS.length, lo = rankXp(r), hi = max ? lo : rankXp(r + 1);
    return { rank: r, name: RANKS[r - 1].name, xp, into: xp - lo, span: hi - lo, max, next: max ? null : { rank: r + 1, name: RANKS[r].name, reward: rewardText(RANKS[r]) } };
  },
  addXp(n) { if (practice) return; n = Math.max(0, Math.round(n * mutXp())); if (!n) return; S.stats.xp = (S.stats.xp || 0) + n; run.xp += n; dirty = true; this.check(); },
  // ---- what a run reports
  beginRun() { run = { xp: 0, xp0: this.xp(), unlocked: [], gold: 0, goldWhy: {}, contract: this.contract(), contractPaid: null }; },
  runSummary() { return { xp: run.xp, rank0: rankOf(run.xp0), unlocked: run.unlocked.slice(), info: this.rankInfo(), gold: run.gold || 0, ap: run.ap || 0, cp: run.cp || 0, contract: run.contractPaid || null }; },
  roundStarted(round, mapId) { this.best('bestRound', round); if (mapId) this.best('best_' + mapId, round); },
  // (NOTES 299) class levels come 25% faster
  roundCleared(round, mapId, clsId, diff) { if (practice) return; if (clsId) { const L0 = this.clsLevel(clsId); this.bump('cls_' + clsId, CLS_XP_K * (1 + 0.03 * Math.max(0, (round || 1) - 1)));   /* (NOTES 331, 361) harder levels, a little more class XP (0.12 a power until 361) */ const L1 = this.clsLevel(clsId); if (L1 > L0) events.push({ type: 'clslevel', cls: clsId, level: L1 }); if (mapId === 'descent') this.addCp(clsId, CP_RATES.room); } this.bump('rounds'); this.addXp(roundXp(round, diff)); this.addGold((mapId === 'descent' ? GOLD_RATES.room : GOLD_RATES.round) * (DIFF_GOLD[diff] || 1), 'rooms'); this.save(); },
  bossKilled(final, diff) { if (practice) return; this.addCp(this.cls(), final ? CP_RATES.finalBoss : CP_RATES.boss); this.bump('bosses'); this.addXp(bossXp(final, diff)); this.addGold((final ? GOLD_RATES.finalBoss : GOLD_RATES.boss) * (DIFF_GOLD[diff] || 1), 'bosses'); },
  won(mapId, diff) { if (practice) return; this.bump('wins'); if (mapId) { this.bump('wins_' + mapId); this.best('clear_' + mapId, diff + 1); } this.save(); },
  // ---- maps
  medal(mapId) { return Math.min(3, S.stats['clear_' + mapId] || 0); },
  bestRoundOn(mapId) { return S.stats['best_' + mapId] || 0; },
  heirloomUnlocked(mapId) { return unlockAll || ((S.stats['best_' + mapId] || 0) >= HEIRLOOM_ROUND && !!S.claimed['h:' + mapId]); },
  heirloom() { const m = WORLD.find((w) => w.id === S.heir); return m && this.heirloomUnlocked(m.id) ? m.heirloom : null; },
  heirloomId() { return this.heirloom() ? S.heir : ''; },
  setHeirloom(mapId) { if (mapId && !this.heirloomUnlocked(mapId)) return; S.heir = mapId || ''; dirty = true; this.save(); },
  // ---- classes
  clsRounds(id) { return S.stats['cls_' + id] || 0; },
  clsLevel(id) { return classLevelOf(this.clsRounds(id)).level; },
  // (NOTES 331) class XP from a kill worth it: elites, champions and bosses
  addClsXp(id, n) { if (practice || !id || !(n > 0)) return; const L0 = this.clsLevel(id); this.bump('cls_' + id, n * 0.25);   /* (NOTES 335, 347) a quarter of what 331 gave */ const L1 = this.clsLevel(id); if (L1 > L0) events.push({ type: 'clslevel', cls: id, level: L1 }); },
  clsLevelInfo(id) { const L = classLevelOf(this.clsRounds(id)); return { level: L.level, into: L.span ? L.into * CLS_XP : 0, span: L.span * CLS_XP }; },   // (NOTES 428) in class XP
  clsHp() { return 0; },   // class levels no longer give max health (NOTES 131); they give spell power
  // ---- lookups
  howToUnlock(kind, name) { if (kind === 'cos' && typeof name === 'string' && name.includes(':')) { const [sl, id] = name.split(':'), G = this.classGear(sl, id); if (G) return `Reach level ${G.at} with the ${G.cls.charAt(0).toUpperCase() + G.cls.slice(1)}`; } for (const M of MILESTONES) { const R = M.reward; if ((kind === 'skin' ? R.skin === name : (R[kind] || []).includes(name)) && M.how) return M.how; } return ''; },
  challengeDone(id) { const A = ACHIEVEMENTS.find((a) => a.id === id); return !!A && val(A.stat) >= A.need; },
  // earned: a cosmetic whose goal is met (or one with no goal). Owned: earned and either free, in the starter kit, earned
  // by a goal, or bought. Only what is owned can be worn.
  cosEarned(slot, id) { const I = cosItem(slot, id); return unlockAll || !I.need || !!S.cos[slot + ':' + I.id]; },
  cosPrice(slot, id) { const I = cosItem(slot, id); if (BODY_SLOTS.includes(slot) || I.need || (STARTER_COS[slot] || []).includes(I.id)) return 0; if (I.price) return I.price; const k = COSMETICS[slot].indexOf(I); return (COS_BASE[slot] || 200) + 40 * (k % 4); },
  // (NOTES 285) a class's own three pieces of clothing (its old lessons' gear) come with its class level: 3, 8 and 13 (NOTES 331)
  classGear(slot, id) { const k = slot + ':' + id; for (const cls in TRAINING) for (const I of TRAINING[cls]) if (I.kind === 'gear' && I.cos === k) return { cls, at: [3, 3, 8, 13][I.tier] || 13 }   /* (NOTES 331) 3, 8 and 13 now that a class tops out at 15 */; return null; },
  cosOwned(slot, id) { const I = cosItem(slot, id); if (I.ml && !unlockAll) return val('masteryLv') >= I.ml;   /* (NOTES 432) */ if (unlockAll || BODY_SLOTS.includes(slot) || (STARTER_COS[slot] || []).includes(I.id)) return true; { const G = this.classGear(slot, I.id); if (G && this.clsLevel(G.cls) >= G.at) return true; } if (I.need && S.cos[slot + ':' + I.id]) return true;   // earned the old way (pieces with a need now drop too, NOTES 134)
     return !!(S.owned && S.owned.cos[slot + ':' + I.id]); },
  cosUnlocked(slot, id) { return this.cosOwned(slot, id); },
  // a dropped piece (NOTES 134): yours from now on
  giveCos(slot, id) { if (practice) return false; const I = cosItem(slot, id); if (!I || this.cosOwned(slot, id)) return false; S.owned = S.owned || { guns: {}, cos: {} }; S.owned.cos = S.owned.cos || {}; S.owned.cos[slot + ':' + I.id] = 1; cosFresh(slot + ':' + I.id); this.bump('cosFound'); dirty = true; this.save(); return true; },
  buyCos(slot, id) { const I = cosItem(slot, id), p = this.cosPrice(slot, id); if (this.cosOwned(slot, id) || I.need || !p || !this.spend(p)) return false; S.owned.cos[slot + ':' + I.id] = 1; this.bump('bought'); dirty = true; this.save(); return true; },
  // gold
  gold() { return this.spores(); },   // spores are the only currency now (NOTES 133); 'gold' is just the old name
  addGold() { return 0; },   // nothing pays gold any more (NOTES 133)
  addGoldOld(n, why = '') { if (why && why !== 'hoard' && why !== 'contract') n *= mutBoon('gold'); n = Math.max(0, Math.round(n)); if (!n) return 0; S.gold = (S.gold | 0) + n; run.gold = (run.gold || 0) + n; if (why) (run.goldWhy = run.goldWhy || {})[why] = (run.goldWhy[why] || 0) + n; this.bump('goldEarned', n); dirty = true; return n; },
  spend(n) { n = Math.round(n); if (n < 0 || this.spores() < n) return false; S.spores -= n; dirty = true; this.save(); return true; },
  // the casino: a stake comes off when you bet and the winnings go on when it pays; both are saved at once
  stake(n) { return this.spend(n); },
  payout(n) { n = Math.max(0, Math.round(n)); if (n) { S.gold = (S.gold | 0) + n; dirty = true; this.save(); } },
  // guns to start a run with
  gunPrice(name) { const W = DATA.weapons.find((w) => w.name === name); return W ? (AP_COST[W.rarity] || 4) * AP_SPORES : 0; },   // in spores (NOTES 277; was ascension points)
  ap() { return S.ap | 0; },
  ownsGun(name) { if (GUNS_OUT.has(name)) return false; if (/^Legendary /.test(name)) return !GUNS_OUT.has(name.slice(10)) && this.legendary(name.slice(10));   /* (NOTES 303, 568) a legendary is yours once you have made it, and then the plain one is not there beside it */ if (!unlockAll && this.legendary(name)) return false; return unlockAll || STARTER_GUNS.includes(name) || !!(S.owned && S.owned.guns[name]); },   // the six starting guns are everyone's (NOTES 168)
  hasGun(name) { const g = plainGun(name); return this.ownsGun(g) || this.legendary(g); },   // (NOTES 568) in either form
  gunState(name) { return this.ownsGun(name) ? 'owned' : this.hasGun(name) ? 'legend' : 'locked'; },   // (NOTES 430) yours, or still to be found
  giveGun(name) { if (practice || !name || this.hasGun(name)) return false; S.owned.guns[name] = 1; (S.newGuns = S.newGuns || {})[name] = 1; this.bump('gunsFound'); dirty = true; this.save(); return true; },
  gunNew(name) { return !!(S.newGuns && S.newGuns[name]); }, gunSeen(name) { if (S.newGuns && S.newGuns[name]) { delete S.newGuns[name]; dirty = true; } },
  // forging a gun: its points spent, it is yours, to start any run with
  ownedGuns() { return shopGuns().map((w) => w.name).filter((n) => this.ownsGun(n) && (n === FREE_GUN || !this.gunLocked(n))); },
  // the challenge board
  board() { const key = dayKey(); if (!S.board || S.board.key !== key) S.board = { key, done: {} }; return boardFor(key).map((c) => Object.assign(c, { done: !!S.board.done[c.id] })); },
  contract() { return null; },   // the challenge board is gone: the Lectern took its place
  // the Lectern: the pages Mother Inkcap reads for your runs (none, until she is home)
  pages() { return this.gnomeHome('lectern') ? (S.muts | 0) : 0; },
  takeContract(id) { S.contract = id || ''; dirty = true; this.save(); },
  // what a contract asks of the run being started: the mode, map, difficulty and modifiers it fixes
  contractRules() { const c = this.contract(); return c ? { mode: c.mode, map: c.map, diff: c.diff, muts: c.muts } : null; },
  // a run was won: pay for it, and the contract's bonus if this was its run
  runWon(mode, mapIndex, diff, muts) {
    if (run.wonPaid) return run.contractPaid; run.wonPaid = true; if (mode === 'descent') this.addCp(this.cls(), CP_RATES.win);
    this.addGold(GOLD_RATES.win * (DIFF_GOLD[diff] || 1), 'won');
    const c = run.contract; let paid = null;
    if (c && !S.board.done[c.id] && c.mode === mode && c.diff === diff && (c.muts & muts) === c.muts && (c.mode !== 'survival' || c.map === mapIndex)) {
      S.board.done[c.id] = 1; this.addGold(c.gold, 'contract'); S.stats.xp = (S.stats.xp || 0) + c.renown; run.xp += c.renown; paid = c; S.contract = ''; this.bump('contracts');
    }
    run.contractPaid = paid; dirty = true; this.check(); this.save(); return paid;
  },

  look() {
    const L = {}, K = S.look || {};
    for (const s of SLOTS) { const id = K[s]; L[s] = id !== undefined && COSMETICS[s].some((I) => I.id === id) && this.cosUnlocked(s, id) ? id : DEFAULT_LOOK[s]; }
    // facial hair used to be a piece of facewear
    if (K.fhair === undefined) { if (K.face === 'stache') L.fhair = 'horseshoe'; else if (K.face === 'beard') L.fhair = 'beard'; else if (K.face === 'greybeard') L.fhair = 'long'; }
    L.shape = shapeOf({ shape: S.shape }); L.jw = this.jewelLook();
    return L;
  },
  shape() { return shapeOf({ shape: S.shape }); },
  setShape(id, v) { if (!SHAPES.some((K) => K.id === id)) return; S.shape = Object.assign({}, DEFAULT_SHAPE, S.shape); S.shape[id] = Math.max(-1, Math.min(1, Math.round((+v || 0) * 10) / 10)); dirty = true; this.save(); },
  setShapes(o) { S.shape = Object.assign({}, DEFAULT_SHAPE, o); dirty = true; this.save(); },
  setLooks(o) { const L = this.look(); delete L.shape; for (const k of SLOTS) if (o[k] !== undefined && this.cosUnlocked(k, o[k])) L[k] = cosItem(k, o[k]).id; S.look = L; dirty = true; this.save(); },
  lookStr() { return lookString(this.look()); },
  // (NOTES 434) a man or a woman. Each keeps its own beard, hair and face, so going back finds them as they were; a woman starts without a beard, and can grow one
  setBody(id) { const L = this.look(), was = L.body === 'f' ? 'f' : 'm'; if (id === was || !['m', 'f'].includes(id)) return; const K = ['beard', 'stache', 'hair', 'nose', 'blush'], B = S.bodyLook = S.bodyLook || {}; B[was] = Object.fromEntries(K.map((k) => [k, L[k]]));
    this.setLooks(Object.assign({ body: id }, B[id] || (id === 'f' ? { beard: 'none', stache: 'none', hair: 'braids', nose: 'button', blush: 'rosy' } : { beard: DEFAULT_LOOK.beard, stache: DEFAULT_LOOK.stache, hair: 'none', nose: DEFAULT_LOOK.nose, blush: 'plain' }))); },
  setLook(slot, id) { if (!SLOTS.includes(slot) || !this.cosUnlocked(slot, id)) return; const L = this.look(); delete L.shape; L[slot] = cosItem(slot, id).id; S.look = L; dirty = true; this.save(); },
  starterUnlocked(w) { return this.ownsGun(w) && (w === FREE_GUN || !this.gunLocked(w)) && DATA.weapons.some((q) => q.name === w && !q.cash); },
  starter() { return this.loadout()[0]; },
  // the guns you go down with: two of the ones you own (one for a class that brings its own, the sniper's rifle)
  loadoutSize(cls = this.cls()) { return cls === 'sniper' ? 1 : cls === 'gunslinger' ? 3 : 2; },   // (NOTES 304) the Gunslinger carries three, so it picks three
  loadout(cls = this.cls()) {
    const own = this.ownedGuns(), n = this.loadoutSize(cls), L = (Array.isArray(S.loadout) ? S.loadout : [S.starter]).filter((g, i, a) => g && own.includes(g) && a.indexOf(g) === i).slice(0, n);
    for (const g of [...STARTER_GUNS, ...own]) { if (L.length >= n) break; if (own.includes(g) && !L.includes(g)) L.push(g); }
    return L;
  },
  setLoadoutSlot(i, name) { const n = this.loadoutSize(), L = this.loadout(); if (!this.ownsGun(name) || i < 0 || i >= n) return false; const j = L.indexOf(name); if (j === i) return false; if (j >= 0) { const t = L[i]; L[i] = L[j]; L[j] = t; } else L[i] = name; S.loadout = L.filter(Boolean).slice(0, n); S.starter = S.loadout[0]; dirty = true; this.save(); return true; },   // (NOTES 293) a gun into a chosen slot; one already in the other slot swaps
  toggleLoadout(name) { const n = this.loadoutSize(), L = this.loadout(); const i = L.indexOf(name); if (i >= 0) { if (L.length > 1) L.splice(i, 1); } else if (this.ownsGun(name)) { L.push(name); while (L.length > n) L.shift(); } S.loadout = L; S.starter = L[0]; dirty = true; this.save(); },
  // (NOTES 265) loadout presets, three a class: the loadout guns with their mods and keystones, the spell mods and the jewelry
  presets(cls = this.cls()) { const P = (S.presets && S.presets[cls]) || []; return [0, 1, 2].map((i) => P[i] || null); },
  savePreset(i, cls = this.cls()) { if (!(i >= 0 && i < 3)) return false; S.presets = S.presets || {}; const P = (S.presets[cls] = S.presets[cls] || []), L = this.loadout(cls);
    P[i] = { guns: L.slice(), mods: Object.fromEntries(L.map((g) => [g, this.modsOn(g).slice()])), keys: Object.fromEntries(L.map((g) => [g, (S.keyGun && S.keyGun[g]) || null])), jw: (this.jw().on[cls] || this.jw().last || []).slice(), spell: this.spellModsOn(cls).slice() };
    dirty = true; this.save(); return true; },
  loadPreset(i, cls = this.cls()) { const P = this.presets(cls)[i]; if (!P) return false;
    const own = this.ownedGuns(), guns = (P.guns || []).filter((g) => own.includes(g)).slice(0, this.loadoutSize(cls)); if (guns.length) { S.loadout = guns; S.starter = guns[0]; }
    S.modsGun = S.modsGun || {}; S.keyGun = S.keyGun || {};
    // (NOTES 442) its mods and keystones come off whatever guns have them now. A set from before that has one on two guns: the first keeps it
    for (const g of guns) { S.modsGun[g] = []; delete S.keyGun[g]; }
    const used = new Set();
    for (const g of guns) { const L = ((P.mods && P.mods[g]) || []).filter((id) => this.modLevel(id) > 0 && !used.has(id)).slice(0, this.modRoom(g)), k = P.keys && P.keys[g]; for (const id of L) { used.add(id); this.offOthers(g, id); } S.modsGun[g] = L; if (k && this.modLevel(k) > 0 && !used.has(k)) { used.add(k); this.offOthers(g, k); S.keyGun[g] = k; } }
    if (P.jw) { this.jw().on[cls] = P.jw.filter((u) => this.jewel(u)); this.jw().last = this.jw().on[cls].slice(); }
    S.modsSpell = S.modsSpell || {}; S.modsSpell[cls] = (P.spell || []).filter((id) => this.modLevel(id) > 0);
    dirty = true; this.save(); return true; },
  cls() { const c = typeof S.cls === 'string' ? S.cls : 'gunner'; return this.classOpen(c) ? c : 'gunner'; },
  // a class is open once its gnome is rescued; the Gunner always is (NOTES 115)
  // (NOTES 406) you pick your first class as you make your gnome; the Gunner, who used to be everyone's first, then opens where that one would have
  startCls() { return S.startCls || 'gunner'; }, setStartCls(id) { S.startCls = id; S.cls = id; dirty = true; this.save(); },
  classAt(id) { const s = S.startCls || 'gunner'; return id === s ? 0 : id === 'gunner' ? CLASS_AT[s] || 0 : CLASS_AT[id] || 0; }, classesAt(n) { return ['gunner', ...Object.keys(CLASS_AT)].filter((k) => this.classAt(k) === n && n > 0); },
  classOpen(id) { const at = this.classAt(id); return id === this.startCls() || unlockAll || (at > 0 && this.levelsCleared() >= at) || !!(S.classes && S.classes[id]); },
  openClass(id) { S.classes = S.classes || {}; S.classes[id] = 1; dirty = true; this.save(); },
  setCls(id) { S.cls = id; dirty = true; this.save(); },
  // today's challenge: the same map, difficulty and two handicaps for everyone, changing at midnight UTC
  today() {
    const d = new Date(), key = `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, '0')}-${String(d.getUTCDate()).padStart(2, '0')}`;
    let h = 2166136261; for (let i = 0; i < key.length; i++) { h ^= key.charCodeAt(i); h = Math.imul(h, 16777619) >>> 0; }
    const n = MUTATORS.length, a = h % n, b = (a + 1 + ((h >>> 8) % (n - 1))) % n;
    return { key, map: (h >>> 16) % 6, diff: 1, muts: (1 << a) | (1 << b), names: [MUTATORS[a].name, MUTATORS[b].name] };
  },
  dailyOn() { return !!daily; },
  setDaily(on) { daily = on ? this.today() : null; },
  dailyBest() { const t = this.today(); return S.daily && S.daily.key === t.key ? S.daily : { key: t.key, best: 0, won: 0 }; },
  dailyRound(round, won) { if (!daily) return; const b = this.dailyBest(); if (round > b.best || (won && !b.won)) { S.daily = { key: daily.key, best: Math.max(b.best, round), won: won ? 1 : b.won }; S.dailies = Math.max(S.dailies || 0, 0); dirty = true; } if (won && !b.won) { S.dailyWins = (S.dailyWins || 0) + 1; dirty = true; } },
  dailyWins() { return S.dailyWins || 0; },
  mutators() { return daily ? daily.muts : (S.muts | 0); },
  toggleMut(i) { S.muts = (S.muts | 0) ^ (1 << i); dirty = true; this.save(); },
  difficulty() { if (daily) return daily.diff; return S.diff === 1 || S.diff === 2 ? S.diff : 0; },
  setDifficulty(i) { S.diff = i; dirty = true; this.save(); },
  map() { if (daily) return daily.map; return Number.isInteger(S.map) && S.map >= 0 && S.mapPick2 ? S.map : -1; },   // -1: nothing chosen since the Descent became the game, so the lobby opens on it
  setMap(i) { S.map = i; S.mapPick2 = 1; dirty = true; this.save(); },
  setStarter(w) { if (this.starterUnlocked(w)) { S.starter = w; dirty = true; this.save(); } },
  // pieces new to the shop (cosmetics.js NEW_COS) wear a New badge until you have seen their page
  cosNew(slot, id) { const k = slot + ':' + id; return (NEW_COS.has(k) && !(S.cosSeen && S.cosSeen[k])) || !!(S.cosN && S.cosN[k]); },
  cosSee(keys) { S.cosSeen = S.cosSeen || {}; let ch = false; for (const k of keys) { if (S.cosN && S.cosN[k]) { delete S.cosN[k]; ch = true; } if (NEW_COS.has(k) && !S.cosSeen[k]) { S.cosSeen[k] = 1; ch = true; } } if (ch) { dirty = true; this.save(); } },
  cosCount() { let n = 0, t = 0; for (const s of SLOTS) if (s !== 'body') for (const I of COSMETICS[s]) { t++; if (this.cosUnlocked(s, I.id)) n++; } return [n, t]; },
  popEvents() { return events.splice(0, events.length); },
  // a machine is running once the rank that brings it has been reached and its reward claimed
  machineOn(id) { return unlockAll || this.levelsCleared() >= (UNLOCK_AT[id] ?? 999); },
  // ---- weapon mods and spores (mods.js, NOTES 114): spores are the currency; a mod is owned once, at one rank, and
  // fitted to one gun at a time (NOTES 442). A mod found again
  // is kept as a spare copy, to recycle into spores at the Mutation Bench.
  spores() { return S.spores || 0; },
  addSpores(n) { if (practice && n > 0) return; S.spores = (S.spores || 0) + n; if (n > 0) S.stats.sporesEarned = (S.stats.sporesEarned || 0) + n; dirty = true; },
  modLevel(id) { return (S.mods && S.mods[id]) || 0; },
  modsOwned() { return MODS.filter((m) => this.modLevel(m.id) > 0).map((m) => m.id); },
  // (NOTES 291) a mod you no longer own comes off every gun and loadout set (binding a hybrid calls this; it had gone
  // missing, so a bind stopped halfway, the first mod already used up)
  unfitEverywhere(id) { if (this.modLevel(id) > 0) return; for (const g in (S.modsGun || {})) S.modsGun[g] = (S.modsGun[g] || []).filter((k) => k !== id); for (const c in (S.presets || {})) for (const P of S.presets[c] || []) if (P && P.mods) for (const g in P.mods) P.mods[g] = (P.mods[g] || []).filter((k) => k !== id); for (const c in (S.modsBody || {})) S.modsBody[c] = (S.modsBody[c] || []).filter((k) => k !== id); dirty = true; },
  modFound(id) { return !!(S.found && S.found[id]); },   // (NOTES 291) ever had it
  hybridsWith(id) { const H = S.hybrid || {}; return Object.keys(H).filter((g) => this.hybridsOf(g).some((x) => x.a === id || x.b === id)); },
  modSpare(id) { return (S.modSpare && S.modSpare[id]) || 0; },
  buyMod(id) { if (!SHOP_MODS.includes(id) || this.modLevel(id) > 0 || !this.spend(SHOP_MOD_COST)) return false; this.giveMod(id); this.bump('modsBought'); this.save(); return true; },   // a first copy, or one more for another gun
  // (NOTES 286) how many of the mods anyone can find (a class's own spell mods aside) you have found
  foundAll() { const F = S.found || {}; S.stats.modsFoundAll = MODS.filter((m) => !m.cls && F[m.id]).length; },
  giveMod(id) { if (practice) return; S.mods = S.mods || {}; dirty = true; if (S.mods[id]) { S.modSpare = S.modSpare || {}; S.modSpare[id] = (S.modSpare[id] || 0) + 1; this.save(); return false; } S.mods[id] = 1; S.found = S.found || {}; if (!S.found[id]) { S.found[id] = 1; this.bump('modsFound'); } this.foundAll(); this.save(); return true; },
  recycleMod(id) { if (!this.modSpare(id)) return 0; S.modSpare[id]--; this.bump('recycled'); this.addSpores(RECYCLE); this.save(); return RECYCLE; },   // only a copy that is not on a gun
  // (NOTES 442) a mod or a keystone is on one gun at a time: fitting it to a gun takes it off the one that had it
  offOthers(gun, id) { const G = S.modsGun || {}, K = S.keyGun || {}; for (const g in G) if (g !== gun && (G[g] || []).includes(id)) { G[g] = G[g].filter((k) => k !== id); dirty = true; } for (const g in K) if (g !== gun && K[g] === id) { delete K[g]; dirty = true; } },
  // a save from before that, with one on several guns: the guns you carry keep theirs first, then the ones with the most XP. Returns how many came off
  oneGunEach() { const G = S.modsGun || {}, K = S.keyGun || {}, LO = Array.isArray(S.loadout) ? S.loadout : [S.starter], at = (g) => { const i = LO.indexOf(g); return i >= 0 ? i : this.ownsGun(g) ? 100 : 200; }, xp = (g) => (S.gunXp && S.gunXp[g]) || 0, by = {}; let n = 0;
    const L0 = [...new Set(Object.keys(G).concat(Object.keys(K)))].sort((a, b) => at(a) - at(b) || xp(b) - xp(a));
    for (const g of L0) if (at(g) < 200) for (const id of this.modsOn(g)) by[id] = by[id] || g;   // what shows on a gun counts before what is left over past its last socket
    for (const g of L0) {
      if (G[g]) { const L = (Array.isArray(G[g]) ? G[g] : []).filter((id) => (by[id] = by[id] || g) === g); n += G[g].length - L.length; G[g] = L; }
      if (K[g]) { if (!by[K[g]]) by[K[g]] = g; else if (by[K[g]] !== g) { delete K[g]; n++; } } }
    if (n) dirty = true; return n; },
  // (NOTES 260) a gun's keystone: one socket, open from gun level KEY_AT
  keyOn(gun) { const id = S.keyGun && S.keyGun[gun]; return id && this.modLevel(id) > 0 && this.gunLevelInfo(gun).level >= KEY_AT ? id : null; },
  setKey(gun, id) { if (!gun || (id && (!this.modLevel(id) || !modOf(id) || !modOf(id).key)) || this.gunLevelInfo(gun).level < KEY_AT) return false; S.keyGun = S.keyGun || {}; if (!id || S.keyGun[gun] === id) delete S.keyGun[gun]; else { this.offOthers(gun, id); S.keyGun[gun] = id; } dirty = true; this.save(); return true; },
  keyHome(id, except) { const K = S.keyGun || {}; return Object.keys(K).find((g) => g !== except && K[g] === id && this.ownsGun(g)) || null; },
  modsOn(gun) {
    const cap = this.modRoom(gun), L = S.modsGun && S.modsGun[gun], twin = this.jewelPerks().has('twinMod'), seen = {}; let doubled = 0;   // (NOTES 595) one mod may sit twice, whatever the ring's level
    return (L || []).filter((id) => { if (!(this.modLevel(id) > 0 && modOf(id) && !modOf(id).key)) return false; const n = (seen[id] || 0) + 1; if (n > 1 && (!twin || n > 2 || doubled >= 1)) return false; if (n === 2) doubled++; seen[id] = n; return true; }).slice(0, cap); },   // Moss Ring: one mod may sit twice (NOTES 158)
  // the Crystal Ring (the Moss Ring until NOTES 218): a second copy of a mod already on this gun, if no other mod is doubled and a socket is free
  canTwin(gun, id) { if (!this.jewelPerks().has('twinMod')) return false; const E = this.modsOn(gun); return E.filter((k) => k === id).length === 1 && E.length === new Set(E).size && E.length < this.modRoom(gun); },
  twinMod(gun, id) { if (!this.canTwin(gun, id)) return false; S.modsGun = S.modsGun || {}; S.modsGun[gun] = this.modsOn(gun).concat(id); dirty = true; this.save(); return true; },
  // (NOTES 217) spell mods: a class's own, in its spell sockets
  spellModsOn(cls) { const L = (S.modsSpell && S.modsSpell[cls]) || []; return L.filter((id) => this.modLevel(id) > 0 && modOf(id) && modOf(id).spell && modOf(id).cls === cls).slice(0, spellSlots(this.clsLevel(cls))); },
  toggleSpellMod(cls, id) { const M = modOf(id); if (!this.modLevel(id) || !M || !M.spell || M.cls !== cls) return false; S.modsSpell = S.modsSpell || {}; const E = this.spellModsOn(cls); if (E.includes(id)) S.modsSpell[cls] = E.filter((k) => k !== id); else if (E.length < spellSlots(this.clsLevel(cls))) S.modsSpell[cls] = E.concat([id]); else return false; dirty = true; this.save(); return true; },
  // (NOTES 442) A mod you own is on one gun at a time, however many copies you have found: a copy found again is a spare, only for
  // recycling. (NOTES 208: a gun for each copy; 265: every gun at once.)
  modCopies(id) { return this.modLevel(id) > 0 ? 1 + this.modSpare(id) : 0; },
  modHome(id, except) { const G = S.modsGun || {}; return Object.keys(G).find((g) => g !== except && this.ownsGun(g) && this.modsOn(g).includes(id)) || null; },   // the gun it is on, other than this one
  toggleMod(gun, id) { if (!this.modLevel(id) || !gun || !modOf(id) || modOf(id).body || modOf(id).key) return false;
    S.modsGun = S.modsGun || {};
    if (!this.modsOn(gun).includes(id)) { if (this.modsOn(gun).length >= this.modRoom(gun)) return false; this.bump('fits'); }
    const E = this.modsOn(gun); if (E.includes(id)) { const i = E.lastIndexOf(id); S.modsGun[gun] = E.filter((k, j) => j !== i); } else if (E.length < this.modRoom(gun)) { this.offOthers(gun, id); S.modsGun[gun] = E.concat(id); } else return false; dirty = true; this.save(); return true; },
  // (NOTES 471) into one socket of a gun (dragged there on the bench). i: which, counted past the hybrids; from: the socket it was taken out of,
  // or -1 off the shelf. What is in that socket changes places with it if it was on this gun, and comes off if it was not
  placeMod(gun, id, i, from = -1) { const M = modOf(id); if (!this.modLevel(id) || !gun || !M || M.body || M.key || M.spell) return false; const room = this.modRoom(gun), E = this.modsOn(gun).slice(), at = E[from] === id ? from : E.indexOf(id); if (room < 1 || i < 0 || i >= room) return false;
    S.modsGun = S.modsGun || {}; if (at >= 0) { if (i >= E.length) return from < 0 && this.twinMod(gun, id); E[at] = E[i]; E[i] = id; } else { this.offOthers(gun, id); if (i < E.length) E[i] = id; else E.push(id); this.bump('fits'); }
    S.modsGun[gun] = E; dirty = true; this.save(); return true; },
  placeSpellMod(cls, id, i, from = -1) { const M = modOf(id), room = spellSlots(this.clsLevel(cls)); if (!this.modLevel(id) || !M || !M.spell || M.cls !== cls || i < 0 || i >= room) return false; const E = this.spellModsOn(cls).slice(), at = E[from] === id ? from : E.indexOf(id);
    if (at >= 0) { if (i >= E.length) return false; E[at] = E[i]; E[i] = id; } else if (i < E.length) E[i] = id; else E.push(id); S.modsSpell = S.modsSpell || {}; S.modsSpell[cls] = E; dirty = true; this.save(); return true; },
  upgradeMod(id) { const lv = this.modLevel(id), c = modCostOf(id, lv); if (!lv || (modOf(id) && modOf(id).key) || lv >= MOD_MAX || this.spores() < c) return false; S.spores -= c; S.mods[id] = lv + 1; if (lv + 1 >= MOD_MAX) this.bump('modsMaxed'); dirty = true; this.save(); return true; },
  // ---- the levels (levels.js): the highest cleared, and the one chosen at the portal (never past the next to clear)
  levelsCleared() { return (S.levels && S.levels.cleared) || 0; },
  news() { return S.news || []; }, newsPut(id) { S.news = (S.news || []).concat(id); }, newsTake() { const q = (S.news || []).shift(); dirty = true; this.save(); return q; },   // (NOTES 407) what has opened and has not been shown yet
  clearLevel(n) { if (practice) return; S.levels = S.levels || { cleared: 0, pick: 1 }; this.bump('lvClears'); S.stats.lvCleared = Math.max(S.stats.lvCleared || 0, n); if (n <= S.levels.cleared) return []; const was = S.levels.cleared; S.levels.cleared = n; S.levels.pick = n + 1; dirty = true; this.save(); const op = Object.keys(UNLOCK_AT).filter((k) => UNLOCK_AT[k] > was && UNLOCK_AT[k] <= n).concat(['gunner', ...Object.keys(CLASS_AT)].filter((k) => this.classAt(k) > was && this.classAt(k) <= n)); S.news = (S.news || []).concat(op.filter((q) => !(S.news || []).includes(q))); return op; },
  levelPick() { return Math.max(1, Math.min((S.levels && S.levels.pick) || 1, this.levelsCleared() + 1)); },
  setLevelPick(n) { S.levels = S.levels || { cleared: 0, pick: 1 }; S.levels.pick = Math.max(1, Math.min(n | 0, this.levelsCleared() + 1)); dirty = true; this.save(); },
  machineHow(id) { const need = MACHINE_NEEDS[id]; return need && !this.machineOn(need) ? `Bring up ${MACHINE_NAMES[need]} first; then the last boss of a level can hold it` : 'Held by the last boss of a level'; },
  // ---- the Training Yard: class points, earned per class (Old Hobnail keeps count even before he is home), spent there
  // (NOTES 277, 284) class points come with class levels and nothing else: CP_PER_LV a level
  cpEarned(cls) { return CP_PER_LV * (this.clsLevel(cls) - 1); },
  cp(cls) { return Math.max(0, this.cpRaw(cls)); },   // never below 0: a save that spent more when there were more keeps what it learned
  cpRaw(cls) { if (VARIANTS[cls]) return this.cpEarned(cls) - this.varSpent(cls); if (TREES[cls]) return this.cpEarned(cls) - spentOn(cls, this.talents(cls)); const T = TRAINING[cls] || [], L = (S.trained && S.trained[cls]) || {}; return this.cpEarned(cls) - T.filter((I) => L[I.id] && !I.free).reduce((a, I) => a + I.cost, 0); },
  addCp() { return 0; },   // (NOTES 277) class points come from class levels now (cpEarned)
  // a class's gear was earned the old way if its class-level reward was claimed
  gearOld(cls, I) { return I.kind === 'gear' && !!S.stats['claim:c:' + cls + ':' + I.id.slice(4)]; },
  trained(cls, id) { const I = (TRAINING[cls] || []).find((q) => q.id === id); return !!I && (unlockAll || !!(S.trained && S.trained[cls] && S.trained[cls][id]) || this.gearOld(cls, I)); },
  tierOpen(cls, tier) { return tier <= 1 || (TRAINING[cls] || []).some((I) => I.tier === tier - 1 && this.trained(cls, I.id)); },
  trainState(cls, id) { const I = (TRAINING[cls] || []).find((q) => q.id === id); if (!I) return 'none'; if (this.trained(cls, id)) return 'have'; if (!this.tierOpen(cls, I.tier)) return 'shut'; return this.cp(cls) >= I.cost ? 'can' : 'short'; },
  train(cls, id) {
    const I = (TRAINING[cls] || []).find((q) => q.id === id); if (!I || !this.gnomeHome('trainer') || this.trainState(cls, id) !== 'can') return false;
    S.trained = S.trained || {}; S.trained[cls] = S.trained[cls] || {}; S.trained[cls][id] = 1;
    if (I.kind === 'gear') { const [sl, cid] = I.cos.split(':'); S.stats['claim:c:' + cls + ':' + I.id.slice(4)] = 1; S.cos[sl + ':' + cid] = 1; }
    if (I.kind === 'variant' && !this.variant(cls)) this.setVariant(cls, id);
    this.bump('trained'); dirty = true; this.save(); return true;
  },
  // what learning has done to a class: the stats of its perks and ability lessons
  // ---- ability variants and alterations (NOTES 155): learned with class points, one variant fitted per ability
  varState(cls) { S.vars = S.vars || {}; const V = S.vars[cls] = S.vars[cls] || { own: {}, pick: {} }; V.own = V.own || {}; V.pick = V.pick || {}; return V; },
  varOwned(cls, id) { return !!(S.vars && S.vars[cls] && S.vars[cls].own && S.vars[cls].own[id]); },
  varPick(cls, key) { return (S.vars && S.vars[cls] && S.vars[cls].pick && S.vars[cls].pick[key]) || ''; },
  varSpent(cls) { const V = (S.vars && S.vars[cls]) || {}; return Object.keys(V.own || {}).reduce((a, id) => a + varCost(cls, id), 0) + this.upSpent(cls); },
  // (NOTES 480) ranks in what matters to an ability (ability_ups.js), bought with the same points; a rank can be taken back
  upRank(cls, key, id) { const V = S.vars && S.vars[cls]; return (V && V.up && V.up[key + ':' + id]) || 0; },
  upSpent(cls) { let n = 0; for (const key in UPS[cls] || {}) for (const U of upsOf(cls, key)) for (let r = Math.min(upMax(U), this.upRank(cls, key, U.id)) - 1; r >= 0; r--) n += upCost(U, r); return n; },
  raiseUp(cls, key, id) { const U = upOf(cls, key, id), r = this.upRank(cls, key, id); if (!U || r >= upMax(U) || this.cp(cls) < upCost(U, r)) return false; const V = this.varState(cls); V.up = V.up || {}; V.up[key + ':' + id] = r + 1; this.countLearned(); dirty = true; this.save(); return true; },
  lowerUp(cls, key, id) { const r = this.upRank(cls, key, id); if (!r) return false; const V = this.varState(cls); if (r > 1) V.up[key + ':' + id] = r - 1; else delete V.up[key + ':' + id]; dirty = true; this.save(); return true; },
  // (NOTES 481) how many forms, additions and ranks have been learned, all classes together: the challenges ask for the most there has been
  countLearned() { let n = 0; for (const c in S.vars || {}) n += Object.keys((S.vars[c] && S.vars[c].own) || {}).length + this.upCount(c); this.best('learned', n); },
  upCount(cls) { const V = S.vars && S.vars[cls]; return V && V.up ? Object.values(V.up).reduce((a, r) => a + r, 0) : 0; },
  learnVar(cls, id) { const f = varOf(cls, id); if (!f || this.varOwned(cls, id) || this.cp(cls) < varCost(cls, id)) return false; const V = this.varState(cls); V.own[id] = 1; if (f.kind === 'var' && !V.pick[f.sl.key]) V.pick[f.sl.key] = id; this.countLearned(); dirty = true; this.save(); return true; },
  unlearnVar(cls, id) { const f = varOf(cls, id); if (!f || !this.varOwned(cls, id)) return false; const V = this.varState(cls); delete V.own[id]; if (V.pick[f.sl.key] === id) V.pick[f.sl.key] = ''; dirty = true; this.save(); return true; },
  pickVar(cls, key, id) { const V = this.varState(cls); if (id && !V.own[id]) return false; V.pick[key] = id || ''; dirty = true; this.save(); return true; },
  resetVars(cls) { if (S.vars) delete S.vars[cls]; dirty = true; this.save(); },
  trainedMods(cls) { if (VARIANTS[cls]) return []; if (TREES[cls]) return talentMods(cls, this.talents(cls)); const out = []; for (const I of TRAINING[cls] || []) if (I.mods && this.trained(cls, I.id)) out.push(...I.mods); return out; },
  // ---- talent trees (NOTES 129): ranks per node, bought with class points; unlearning is free
  talents(cls) { return (S.talents && S.talents[cls]) || {}; },
  talentRank(cls, id) { return this.talents(cls)[id] || 0; },
  // ranks put into a branch's tiers below this one
  talentBelow(cls, key, tier, R = this.talents(cls)) { const B = (TREES[cls] || []).find((b) => b.key === key); let n = 0; if (B) for (let t = 0; t < tier; t++) for (const x of B.tiers[t]) n += R[x.id] || 0; return n; },
  talentTierOpen(cls, key, tier, R) { return this.talentBelow(cls, key, tier, R) >= TIER_NEED[tier]; },
  talentState(cls, id) { const f = nodeOf(cls, id); if (!f) return 'none'; const r = this.talentRank(cls, id); if (r >= f.n.max) return 'max'; if (!this.talentTierOpen(cls, f.B.key, f.tier)) return 'shut'; return this.cp(cls) >= f.n.cost ? 'can' : 'short'; },
  learnTalent(cls, id) { if (!this.gnomeHome('trainer') || this.talentState(cls, id) !== 'can') return false; S.talents = S.talents || {}; S.talents[cls] = { ...this.talents(cls), [id]: this.talentRank(cls, id) + 1 }; this.bump('trained'); dirty = true; this.save(); return true; },
  // taking a rank back is refused if it would close a tier something above still uses
  canUnlearn(cls, id) { const f = nodeOf(cls, id); if (!f || !this.talentRank(cls, id)) return false; const R = { ...this.talents(cls), [id]: this.talentRank(cls, id) - 1 }; return f.B.tiers.every((T, t) => T.every((x) => !R[x.id] || this.talentTierOpen(cls, f.B.key, t, R))); },
  unlearnTalent(cls, id) { if (!this.canUnlearn(cls, id)) return false; const R = { ...this.talents(cls) }; R[id]--; if (!R[id]) delete R[id]; S.talents[cls] = R; dirty = true; this.save(); return true; },
  resetTalents(cls) { if (!S.talents || !S.talents[cls]) return; S.talents[cls] = {}; dirty = true; this.save(); },
  talentBranchRanks(cls, key) { return branchRanks(cls, key, this.talents(cls)); },
  variant(cls) { if (VARIANTS[cls] && VARIANTS[cls].some((s) => s.key === 'f')) return this.varPick(cls, 'f');   // (NOTES 302) the F ability's variant is learned like the spells'
    const v = (S.variant || {})[cls] || ''; return v && this.trained(cls, v) ? v : ''; },
  setVariant(cls, id) { if (id && !this.trained(cls, id)) return; S.variant = S.variant || {}; S.variant[cls] = id || ''; dirty = true; this.save(); },
  gnomeHome(id) { return unlockAll || this.levelsCleared() >= (UNLOCK_AT[id] ?? 999); },   // opened by clearing levels now (NOTES 111), not rescues
  // ---- the prize: what the last boss of a run holds. The player picks it at the Way Down from everything still lost
  // (an upgrade only once its machine is home); some are held only on Hard or harder. Nothing left: a hoard of gold.
  prizeOptions() {
    const T = S.town || { gnomes: {}, machines: {} }, out = [];
    for (const G of GNOMES) if (!T.gnomes[G.id]) out.push({ kind: 'gnome', id: G.id });
    for (const id of Object.keys(MACHINE_NAMES)) if (!T.machines[id] && (!MACHINE_NEEDS[id] || T.machines[MACHINE_NEEDS[id]])) out.push({ kind: 'machine', id });
    for (const P of out) P.hard = HARD_PRIZES.has(P.kind + ':' + P.id);
    return out;
  },
  prizeOk(P, df) { return !!P && (!P.hard || df >= 1); },
  prizePick() { const k = S.prizePick || ''; return this.prizeOptions().find((P) => P.kind + ':' + P.id === k) || null; },
  setPrizePick(key) { S.prizePick = key || ''; dirty = true; this.save(); },
  // the prize for a run on difficulty df: the pick if it can be held there, else the first that can, else gold
  prizeFor(df) {
    const pk = this.prizePick(); if (this.prizeOk(pk, df)) return { kind: pk.kind, id: pk.id };
    const P = this.prizeOptions().find((q) => this.prizeOk(q, df)); return P ? { kind: P.kind, id: P.id } : { kind: 'hoard', id: 'gold' };
  },
  rollPrize() { return this.prizeFor(this.difficulty()); },
  prizeName(P) { if (!P) return ''; if (P.kind === 'gnome') { const G = GNOMES.find((q) => q.id === P.id); return G ? `${G.name}, ${G.title}` : ''; } if (P.kind === 'machine') return MACHINE_NAMES[P.id] || ''; return 'a hoard of gold'; },
  // the boss is beaten: what it held comes home
  rescue(P) { if (practice) return;
    if (!P) return false; S.town = S.town || { gnomes: {}, machines: {} };
    if (P.kind === 'gnome') { if (S.town.gnomes[P.id]) return false; S.town.gnomes[P.id] = 1; this.bump('rescued'); }
    else if (P.kind === 'machine') { if (S.town.machines[P.id]) return false; S.town.machines[P.id] = 1; this.bump('machines'); }
    else this.addGold(600, 'hoard');
    dirty = true; this.save(); return true;
  },
  gunLocked(name) { return !unlockAll && lockedGuns.has(name); },
  upgradeLocked(name) { return !unlockAll && lockedUps.has(name); },
  bladeLocked(name) { return !unlockAll && lockedBlades.has(name); },
  skinUnlocked(id) { return unlockAll || earnedSkins.has(id); },
  skinById(id) { return SKINS.find((k) => k.id === id) || SKINS[0]; },
  skin() {
    const L = this.look(), pick = (slot) => (COSMETICS[slot] || []).find((i) => i.id === L[slot]) || (COSMETICS[slot] || [])[0] || {};
    const gl = pick('gloves'), o = pick('outfit'), t = pick('tone'), lift = (c) => { const r = (c >> 16) & 255, g = (c >> 8) & 255, b = c & 255, f = (v) => Math.min(255, Math.round(v + (255 - v) * 0.22)); return (f(r) << 16) | (f(g) << 8) | f(b); };
    const glove = gl.a != null ? gl.a : (t.c != null ? t.c : 0xe2b48a);
    return { id: 'look', name: 'Your look', glove, gloveL: lift(glove), cuff: gl.b != null ? gl.b : (o.c != null ? o.c : 0x4E3324), sleeve: o.a != null ? o.a : 0xB0603A, stripe: o.b != null ? o.b : 0xE8C24A };
  },
  setSkin(id) { if (this.skinUnlocked(id)) { S.skin = id; dirty = true; this.save(); } },
  gunXp(name) { return xpOfGun(name); },
  gunLevel(name) { return gunLevelOf(xpOfGun(name)); },
  // [into this level, the span of it] for a bar; span 0 at the top
  gunLevelInfo(name) { const x = xpOfGun(name), L = gunLevelOf(x); return { level: L, into: L >= GUN_MAX ? 0 : x - GUN_XP[L], span: L >= GUN_MAX ? 0 : GUN_XP[L + 1] - GUN_XP[L] }; },
  // a gun's special works once it has been evolved at the Lectern, which it can be at level 30 (the test harness has
  // every one: unlockAll) (NOTES 126)
  gunMaxed(name) { return unlockAll || !!(S.evolved && S.evolved[name]); },
  gunEvolved(name) { return !!(S.evolved && S.evolved[name]); },
  evolves: null, canEvolve(name) { return (!this.evolves || this.evolves(name)) && this.gunLevel(name) >= GUN_MAX && !this.gunEvolved(name); },
  evolveGun(name) { if (!this.canEvolve(name) || !this.spend(EVOLVE_COST)) return false; S.evolved = S.evolved || {}; S.evolved[name] = 1; this.bump('evolved'); dirty = true; this.save(); return true; },
  // the Lectern's two resources
  // (NOTES 568) legendary guns. Five psiloshards and a gun has become 'Legendary Copperhead': the same gun, with its level, mods, keystone and hybrids, which are
  // kept under that name from then on; the plain one is not owned beside it. S.perk[gun]: which of its three perks it has (perks.js), -1 none yet (one won from a hard Behemoth)
  legendary(gun) { return !!(S.legend && S.legend[gun]); },
  legendaries() { return Object.keys(S.legend || {}); },
  gunNow(gun) { return this.legendary(gun) ? 'Legendary ' + gun : gun; },   // the name of the one you have
  gunPerk(gun) { const i = S.perk ? S.perk[plainGun(gun)] : undefined; return i === 0 || i === 1 || i === 2 ? i : -1; },
  canLegend(gun) { return !!gun && LEGEND_BASES.includes(gun) && !this.legendary(gun) && this.ownsGun(gun); },
  makeLegend(gun, i) { if (practice || !this.canLegend(gun) || ![0, 1, 2].includes(i) || this.shards() < SHARDS_LEGEND) return false; S.shards -= SHARDS_LEGEND; (S.perk = S.perk || {})[gun] = i; S.loadout = this.loadout(); S.starter = S.loadout[0]; legendOver(gun); this.bump('legends'); dirty = true; this.check(); this.save(); return true; },
  perkCost(gun) { return this.gunPerk(gun) < 0 ? 0 : SHARDS_PERK; },
  setPerk(gun, i) { const b = plainGun(gun), c = this.perkCost(b); if (practice || !this.legendary(b) || ![0, 1, 2].includes(i) || i === this.gunPerk(b) || this.shards() < c) return false; S.shards -= c; (S.perk = S.perk || {})[b] = i; dirty = true; this.save(); return true; },
  // ---- jewelry (NOTES 410; jewels.js says what the pieces are). S.jw: n the next piece's number, L everything you have,
  // on what each class wears ({ class: [numbers] }, in the order it went on), last what was worn last by anyone, shop the
  // counter ({ at: levels cleared when it was laid out, r: times paid to change it, L })
  jw() { const J = S.jw && typeof S.jw === 'object' ? S.jw : (S.jw = { n: 1, L: [], on: {} }); if (!Array.isArray(J.L)) J.L = []; if (!J.on) J.on = {}; return J; },
  jewels() { return this.jw().L.filter((it) => JEWEL[it.b]); },
  jewel(u) { return this.jw().L.find((it) => it.u === u && JEWEL[it.b]) || null; },
  jewelOf(b) { return this.jw().L.find((it) => it.b === b) || null; }, jewelsHave() { return this.jw().L.map((it) => it.b); }, jewelKind(u) { const it = this.jewel(u); return it && JEWEL[it.b].k === 'neck' ? 'earring' : 'ring'; },
  jewelsLeft() { return jewelsOpen(this.jewelPower(), this.jewelsHave()).length; },   // how many you do not have that the Jeweler could sell you now   // (NOTES 548) one of each
  // XP for everything this class has on (a kill), or for one piece (an XP ball). Gives back what went up a level: [[piece, from, to], ...]
  addJewelXp(n, only = null) { if (practice || !(n > 0)) return []; const up = []; for (const it of only ? [only] : this.worn()) { const a = jewelLevel(it); if (a >= JW_MAX) continue; it.x = Math.min(JW_XP[JW_MAX], (it.x || 0) + n); const b = jewelLevel(it); if (b > a) up.push([it, a, b]); } dirty = true; return up; },
  fingerRoom(cls = this.cls()) { return fingers(this.clsLevel(cls)); }, neckRoom(cls = this.cls()) { return necks(this.clsLevel(cls)); },
  // what a class has on, as pieces, only as many as fit: rings by the finger, one of each charmed (or better) piece
  worn(cls = this.cls()) { const J = this.jw(), F = this.fingerRoom(cls), N = this.neckRoom(cls), out = []; let f = 0, n = 0; for (const u of J.on[cls] || J.last || []) { const it = this.jewel(u); if (!it || out.includes(it)) continue; const B = JEWEL[it.b]; if (B.t >= 2 && out.some((q) => q.b === it.b)) continue;
    if (B.k === 'neck') { if (n + 1 > N) continue; n++; } else { if (f + B.f > F) continue; f += B.f; } out.push(it); } return out; },
  fingersUsed(cls = this.cls()) { return this.worn(cls).reduce((a, it) => a + (JEWEL[it.b].k === 'ring' ? JEWEL[it.b].f : 0), 0); },
  isWorn(u, cls = this.cls()) { return this.worn(cls).some((it) => it.u === u); },
  // can it go on as things are: 'ok', 'worn', 'twin' (one of these is on already), 'room' (something has to come off) or 'big' (this class has too few fingers for it)
  wearState(u, cls = this.cls()) { const it = this.jewel(u); if (!it) return ''; const B = JEWEL[it.b], W = this.worn(cls); if (W.includes(it)) return 'worn'; if (B.t >= 2 && W.some((q) => q.b === it.b)) return 'twin'; if (B.k === 'neck') return W.filter((q) => JEWEL[q.b].k === 'neck').length < this.neckRoom(cls) ? 'ok' : 'room'; return B.f > this.fingerRoom(cls) ? 'big' : this.fingersUsed(cls) + B.f <= this.fingerRoom(cls) ? 'ok' : 'room'; },
  // put it on; what is in its way comes off (its twin, or the least valuable pieces of its kind). Returns what came off, or null
  // what would come off if this went on: its own twin, then the weakest there is until there is room (NOTES 469: by power)
  swapOut(u, cls = this.cls()) { const it = this.jewel(u), st = this.wearState(u, cls); if (!it || st === 'worn' || st === 'big' || !st) return null; const B = JEWEL[it.b], off = []; let W = this.worn(cls); if (st === 'twin') { const t = W.find((q) => q.b === it.b); off.push(t); W = W.filter((q) => q !== t); }
    const same = () => W.filter((q) => JEWEL[q.b].k === B.k), used = () => same().reduce((a, q) => a + (B.k === 'neck' ? 1 : JEWEL[q.b].f), 0), cap = B.k === 'neck' ? this.neckRoom(cls) : this.fingerRoom(cls), need = B.k === 'neck' ? 1 : B.f;
    while (used() + need > cap) { const lo = same().sort((a, b) => jewelPower(a) - jewelPower(b))[0]; if (!lo) break; off.push(lo); W = W.filter((q) => q !== lo); }
    return off; },
  wear(u, cls = this.cls()) { const off = this.swapOut(u, cls); if (!off) return null; const W = this.worn(cls).filter((q) => !off.includes(q)); W.push(this.jewel(u)); this.setWorn(W, cls); return off; },
  takeOff(u, cls = this.cls()) { this.setWorn(this.worn(cls).filter((it) => it.u !== u), cls); },
  setWorn(W, cls = this.cls()) { const J = this.jw(); J.on[cls] = W.map((it) => it.u); J.last = J.on[cls].slice(); for (const it of W) delete it.n; dirty = true; this.save(); },
  // a new piece; it goes straight on if there is a free finger (or room round the neck). Returns { it, on }
  addJewel(o) { if (practice || !JEWEL[o.b] || this.jewelOf(o.b)) return null; const J = this.jw(), it = { u: J.n++, b: o.b, x: 0, n: 1 }; J.L.push(it); this.bump('jewelsFound'); if (JEWEL[it.b].f > 1) this.bump('jewelBig'); this.best('jewelTier', JEWEL[it.b].t); const on = this.wearState(it.u) === 'ok'; if (on) this.wear(it.u); dirty = true; this.save(); return { it, on }; },
  wornBy(u) { const J = this.jw(); return Object.keys(J.on).filter((c) => (J.on[c] || []).includes(u)); },
  jewelNew() { return this.jewels().filter((it) => it.n).length; }, jewelsSeen() { let k = 0; for (const it of this.jw().L) if (it.n) { delete it.n; k = 1; } if (k) { dirty = true; this.save(); } },
  jewelPower() { return Math.max(1, (this.powerAt && this.powerAt(Math.max(1, this.levelsCleared()))) || 1); },
  // Pennywhistle's counter: a new lot after every level you clear, or for a price
  counter() { const J = this.jw(), at = S.stats.lvClears || 0; if (!J.shop || J.shop.at !== at || !Array.isArray(J.shop.L)) { J.shop = { at, r: 0, L: jewelStock(this.jewelPower(), this.jewelsHave()) }; dirty = true; this.save(); }
    for (const o of J.shop.L) if (!o.s && this.jewelOf(o.b)) o.s = 1;   /* you have found it since */ return J.shop; },
  rerollPrice() { return rerollCost(this.jewelPower(), this.counter().r); },
  reroll() { const C = this.counter(); if (!this.spend(this.rerollPrice())) return false; C.r++; C.L = jewelStock(this.jewelPower(), this.jewelsHave()); dirty = true; this.save(); return true; },
  buyJewel(i) { const C = this.counter(), o = C.L[i]; if (!o || o.s || this.jewelOf(o.b) || !this.gnomeHome('forge') || !this.spend(jewelWorth(o))) return null; o.s = 1; this.bump('jewelsBought'); return this.addJewel(o); },
  jewelRanks() { const out = new Map(); for (const it of this.worn()) { const k = JEWEL[it.b].perk; if (k) out.set(k, Math.max(out.get(k) || 0, jewelRank(it))); } return out; },
  jewelPerks() { return new Set(this.jewelRanks().keys()); },
  jewelMods() { return this.worn().flatMap((it) => jewelStats(it)); },
  jewelLook(cls = this.cls()) { const at = this.jewelSpots(cls); return this.worn(cls).map((it) => it.b + (at[it.u] !== undefined ? '@' + at[it.u] : '')); },   // what others see on you
  // (NOTES 436) where each piece you put somewhere yourself sits ({ its number: finger or ear }), for a class
  jewelSpots(cls = this.cls()) { const J = this.jw(); return (J.at && J.at[cls]) || {}; },
  // put a piece on a finger (0 to 7) or an ear (0, 1). Everything already on keeps the place it has; what was there moves to where this one came from, if it came from
  // your other hand, or comes off. Returns the pieces that came off, or null if it cannot go there
  placeJewel(u, spot, cls = this.cls()) {
    const it = this.jewel(u); if (!it) return null; const B = JEWEL[it.b], ring = B.k === 'ring', f = ring ? B.f : 1, cap = ring ? this.fingerRoom(cls) : this.neckRoom(cls); if (f > cap) return null;
    let W = this.worn(cls); const kind = () => W.filter((q) => JEWEL[q.b].k === B.k), ids = kind().map((q) => { const a = this.jewelSpots(cls)[q.u]; return q.b + (a !== undefined ? '@' + a : ''); }), pos = new Map(), off = [];
    if (ring) for (const q of fingerPlan(ids)) pos.set(kind()[q.i], q.at); else earPlan(ids).forEach((q, k) => { if (q) pos.set(kind()[q.i], k); });
    const size = (q) => (ring ? JEWEL[q.b].f : 1), span = (q) => { const a = pos.get(q); return a === undefined ? [] : Array.from({ length: size(q) }, (_, k) => a + k); }, fits = (a, n) => (ring ? spotFits(a, n) : a >= 0 && a < 2);
    // the start of its place: over the finger you chose, and on one hand
    let at = -1; for (let k = 0; k < f && at < 0; k++) if (fits(spot - k, f)) at = spot - k; if (at < 0) return null;
    const from = pos.get(it), was = W.includes(it); if (was) pos.delete(it); const drop = (q) => { off.push(q); W = W.filter((w) => w !== q); pos.delete(q); };
    if (!was && B.t >= 2) { const t = W.find((q) => q.b === it.b); if (t) drop(t); }
    const hit = (a, n) => [...pos.keys()].filter((q) => span(q).some((k) => k >= a && k < a + n)), mine = hit(at, f); pos.set(it, at); if (!was) W.push(it);
    let n = 0; for (const q of mine) { pos.delete(q); const a = was && from !== undefined ? [from + n, ...Array.from({ length: ring ? 8 : 2 }, (_, k) => k)].find((k) => fits(k, size(q)) && !hit(k, size(q)).length) : undefined; if (a === undefined) drop(q); else { pos.set(q, a); n += size(q); } }
    const used = () => kind().reduce((a, q) => a + size(q), 0); while (used() > cap) { const lo = kind().filter((q) => q !== it).sort((a, b) => jewelPower(a) - jewelPower(b))[0]; if (!lo) return null; drop(lo); }
    const J = this.jw(), keep = {}; J.at = J.at || {}; for (const [k, v] of Object.entries(J.at[cls] || {})) { const q = this.jewel(+k); if (q && JEWEL[q.b].k !== B.k) keep[k] = v; } for (const [q, a] of pos) if (W.includes(q)) keep[q.u] = a; J.at[cls] = keep;
    this.setWorn(W, cls); return off; },
  bindings() { return S.bindings || 0; }, addBindings(n) { S.bindings = (S.bindings || 0) + n; this.bump('bindsFound', n); },
  // (NOTES 388) XP balls, and spending one on a gun or a class; false when there is none or it is at its top level
  xpBalls(t) { return (S.xpb && S.xpb[t]) || 0; },
  addXpBall(t, n = 1) { if (practice) return; S.xpb = S.xpb || {}; S.xpb[t] = (S.xpb[t] || 0) + n; this.bump('xpBalls', n); this.save(); },
  // (NOTES 428) what a ball gives, in what is counted here: gun XP as it is, class XP in rounds' worths. The hair more is for the rounding
  ballXp(to, B) { return (to.gun || to.jewel ? B.xp : B.xp / CLS_XP) + 1e-6; },
  levelAfter(to, B) { const n = this.ballXp(to, B); if (to.jewel) { const it = this.jewel(to.jewel); return it ? jwLevelOf((it.x || 0) + n) : 1; } return to.gun ? gunLevelOf(xpOfGun(to.gun) + n) : classLevelOf(this.clsRounds(to.cls) + n).level; },
  jewelInfo(u) { const it = this.jewel(u); return it ? jewelInfo(it) : { level: 1, into: 0, span: 0 }; },
  useXpBall(t, to) { const B = XPB[t]; if (practice || !B || this.xpBalls(t) < 1) return false;
    if (to.jewel) { const it = this.jewel(to.jewel); if (!it || jewelLevel(it) >= JW_MAX) return false; S.xpb[t]--; this.addJewelXp(this.ballXp(to, B), it); dirty = true; this.save(); return true; }
    if (to.gun ? !this.ownsGun(to.gun) || !this.gunLevelInfo(to.gun).span : !this.classOpen(to.cls) || !this.clsLevelInfo(to.cls).span) return false;
    S.xpb[t]--; const n = this.ballXp(to, B); if (to.gun) this.addGunKill(to.gun, n); else this.addClsXp(to.cls, n * 4); dirty = true; this.save(); return true; },
  shards() { return S.shards || 0; }, addShards(n) { if (practice && n > 0) return; S.shards = (S.shards || 0) + n; this.bump('shardsFound', n); this.save(); },
  // a gun's hybrids: a list of { a, b, lv }. Each is made for good and takes one of the gun's mod slots; the two mods go back to rank 1.
  // (NOTES 313) a gun can hold as many as it has mod slots (and always at least one)
  hybridsOf(gun) { const H = S.hybrid && S.hybrid[gun]; return Array.isArray(H) ? H : H ? [H] : []; },
  hybridOf(gun) { return this.hybridsOf(gun)[0] || null; },
  canHybrid(gun) { const n = this.hybridsOf(gun).length; return n === 0 || n < this.gunSlots(gun); },
  makeHybrid(gun, a, b) {
    const A = modOf(a), B = modOf(b); if (!gun || !this.canHybrid(gun) || !A || !B || a === b || A.body || B.body || this.modLevel(a) < MOD_MAX || this.modLevel(b) < MOD_MAX) return false;
    S.hybrid = S.hybrid || {}; S.hybrid[gun] = this.hybridsOf(gun).concat([{ a, b, lv: 1 }]);
    if (S.modsGun && S.modsGun[gun]) S.modsGun[gun] = this.modsOn(gun);   // (NOTES 301) it takes a slot: the last mod fitted comes off if they were all full
    for (const id of [a, b]) { if (this.modSpare(id) > 0) { S.modSpare[id]--; S.mods[id] = 1; } else delete S.mods[id]; this.unfitEverywhere(id); }   // used up (NOTES 127): a spare copy, if there is one, takes its place at rank 1
    this.bump('hybrids'); dirty = true; this.save(); return true;
  },
  // (NOTES 277) what your spores buy right now: { can: up to three things you can afford (evolves first, then the
  // cheapest ranks on the mods you use, hybrid levels, Forge guns), next: the cheapest thing you cannot afford yet }
  payoffs(cls = this.cls()) { const sp = this.spores(), L = [], seen = new Set();
    const add = (t, c, k) => { if (c > 0 && !seen.has(t)) { seen.add(t); L.push({ t, c, k }); } };
    for (const g of this.loadout(cls)) { if (this.canEvolve(g)) add(`Evolve the ${g}`, EVOLVE_COST, 0); for (const H of this.hybridsOf(g)) if (H.lv < HYBRID_MAX) add(`The ${g}'s ${modOf(H.a).name} + ${modOf(H.b).name} hybrid to level ${H.lv + 1}`, hybridCost(H.lv), 2);
      for (const id of this.modsOn(g)) { const lv = this.modLevel(id); if (lv && lv < MOD_MAX) add(`${modOf(id).name} to rank ${lv + 1}`, modCostOf(id, lv), 1); } }
    // (NOTES 280) no Forge guns here: the Forge's gnome is the Jeweler now, and guns are not sold anywhere
    const can = L.filter((x) => x.c <= sp).sort((a, b) => a.k - b.k || a.c - b.c).slice(0, 3), next = L.filter((x) => x.c > sp).sort((a, b) => a.c - b.c)[0] || null;
    return { can, next, have: sp }; },
  levelHybrid(gun, i = 0) { const H = this.hybridsOf(gun)[i]; if (!H || H.lv >= HYBRID_MAX) return false; const c = hybridCost(H.lv); if (!this.spend(c)) return false; H.lv++; dirty = true; this.save(); return true; },
  // (NOTES 164) the catch-up (NOTES 151) is gone at the user's word: every gun starts at level 1 and learns at the same
  // rate. Instead a gun's rarity sets how many mod slots it can open (mods.js slotCap).
  bestGunLevel() { return bestGun(); },
  // ---- (NOTES 432) mastery: every gun you take to its top level is one mastery level (S.mlKeep: those from when a legendary gun was a second gun). It opens
  // clothes nobody else can wear, and skins for the guns you have mastered.
  masteredGuns() { return Object.keys(S.gunXp || {}).filter((n) => gunLevelOf(S.gunXp[n] || 0) >= GUN_MAX); },
  nextMastery() { return nextMastery(val('masteryLv')); },
  masteryLevel() { return val('masteryLv'); },
  rankOk(L) { return unlockAll || !L || !L.rank || val('masteryLv') >= L.rank; },   // (NOTES 569) the levels beyond the valley want a mastery level
  skinOpen(gun, id) { const K = skinOf(id); return !!K && (unlockAll || (this.gunLevel(gun) >= GUN_MAX && this.masteryLevel() >= K.at)); },
  // what it wears: '' as it comes, or a skin. A gun at the top level is gilded until you say otherwise (a legendary one keeps its own finish).
  gunSkin(gun) { const id = S.gunSkin && S.gunSkin[gun]; if (id === '') return ''; if (id && this.skinOpen(gun, id)) return id; return this.gunLevel(gun) >= GUN_MAX && !gunLegend(gun) ? 'gold' : ''; },
  setGunSkin(gun, id) { if (id && !this.skinOpen(gun, id)) return false; S.gunSkin = S.gunSkin || {}; S.gunSkin[gun] = id || ''; dirty = true; this.save(); return true; },
  gunSlots(name) { return modSlots(this.gunLevel(name), gunRarity(name)); },
  modRoom(name) { return Math.max(0, this.gunSlots(name) - this.hybridsOf(name).length); },   // (NOTES 301, 313) hybrids sit in the first slots for good
  addGunKill(name, xp = 1) { if (practice) return;
    const before = this.gunLevel(name);
    S.gunXp[name] = (S.gunXp[name] || 0) + xp; dirty = true;
    const after = this.gunLevel(name);
    if (after > before) {
      events.push({ type: 'gun', name, level: after, slot: modSlots(after, gunRarity(name)) > modSlots(before, gunRarity(name)), max: after >= GUN_MAX });   // at 30: ready to evolve at the Lectern
      if (after >= GUN_MAX && before < GUN_MAX) { mlv = -1; const n = val('masteryLv'), M = masteryList().find((q) => q.n === n); events.push({ type: 'mastery', level: n, gun: name, gives: M ? rewardText(M) : '' }); this.bump('mastered'); }
      this.save();
    }
    return after > before;
  },
};
