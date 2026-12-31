// (NOTES 410) Jewelry. Rings and earrings drop from anything you kill (rarely; bosses often) and Pennywhistle sells a few,
// a new lot after every level. They took the place of the character mods, of making jewelry and of the materials for it:
// this is where health, armor and shield come from now, with one small odd rule on the better ones.
//   A gnome wears rings by the finger: 2 fingers at class level 1, one more every second level, 8 at the most. A big ring
//   takes two or three fingers. Earrings: one to an ear, the second at class level 8 (NOTES 416: the nose ring is gone).
//   A piece is { u: its own number, b: which one (JEWEL), x: the XP it has }.
//   (NOTES 548, the user: "have each piece only drop as a low level version. Getting kills with it automatically levels it up ... up to its max strength. It should take
//   a long time") There is one of each and no more. It turns up at level 1; every kill you make while you wear it gives it the XP that kill gives a gun; XP balls work on it as well.
//   JW_MAX levels, each 32% longer than the last: 152,000 XP in all, ten guns' worth. One worn from level 1 of the campaign is about level 16 at the
//   end of it (57,000 XP); a new one worn in the last levels (5,000 XP each) is level 10 after two of them, 15 after eight and 20 after thirty. A Rosehip Band gives 15 health at level 1 and 38 at level 20.
//   What a piece does by itself (its rule) gets better at levels 8 and 15. at: [a stat, its value at level 1, 8 and 15], for a piece whose rule stays as it is (NOTES 595).
import { elitePay } from './data.js';
import PICS from './jewel_pics.json';
export const RING_MAX = 8, NECK_MAX = 2, P_TOP = 19, JW_MAX = 20, JW_RANK = [1, 8, 15], JW_TOP = 1.25;   // JW_TOP: a level 20 piece gives so many times the second number of its line (what the best that ever dropped gave)
export const jwNeed = (L) => Math.round(250 * Math.pow(1.32, L - 1) / 10) * 10;   // from level L to L + 1
export const JW_XP = [0, 0]; for (let L = 1; L < JW_MAX; L++) JW_XP.push(JW_XP[L] + jwNeed(L));   // JW_XP[L]: all it takes to reach level L
export const jwLevelOf = (x) => { let l = 1; while (l < JW_MAX && x >= JW_XP[l + 1]) l++; return l; }, jewelLevel = (it) => jwLevelOf(it.x || 0);
export const jewelInfo = (it) => { const x = it.x || 0, L = jwLevelOf(x); return { level: L, into: L >= JW_MAX ? 0 : x - JW_XP[L], span: L >= JW_MAX ? 0 : JW_XP[L + 1] - JW_XP[L] }; };
export const fingers = (clsLv) => Math.min(RING_MAX, 2 + Math.floor((Math.max(1, clsLv) - 1) / 2)), necks = (clsLv) => (clsLv >= 8 ? 2 : 1);
export const FINGER_AT = [1, 1, 3, 5, 7, 9, 11, 13], NECK_AT = [1, 8];
export const TIERS = [{ name: 'Plain', hex: '#d8c8a4' }, { name: 'Fine', hex: '#a8d060' }, { name: 'Charmed', hex: '#62c4ff' }, { name: 'Grand', hex: '#f2bb3c' }, { name: 'Royal', hex: '#ff7a4a' }];
const J = (id, t, name, s, look, o = {}) => Object.assign({ id, k: id[0] === 'n' ? 'neck' : 'ring', f: id[1] === '2' ? 2 : id[1] === '3' ? 3 : 1, t, name, s, look }, o);
const HP = (a, b) => ['MaxHealth', a, b], AR = (a, b) => ['Armor', a, b], SH = (a, b) => ['ShieldRegen', a, b];
// look: metal, band (plain, studs, twist, twig, shell, cog, wide), top (what sits on it), gem colour
const L = (metal, band, top, gem, ch) => (ch ? { metal, band, top, gem, ch } : { metal, band, top, gem });   // ch: the colour in the channel of an earring's hoop
export const JEWELS = [
  // ---- plain bands: one thing
  J('r_heart', 0, 'Rosehip Band', [HP(15, 30)], L('copper', 'plain', 'cab', '#c8281c')),
  J('r_iron', 0, 'Hobnail Band', [AR(6, 14)], L('iron', 'studs', 'none', '#8a8a92')),
  J('r_ward', 0, 'Dewdrop Band', [SH(8, 18)], L('silver', 'plain', 'drop', '#a8dcf0')),
  J('r_swift', 0, 'Feather Band', [['MoveSpeed', 0.02, 0.045]], L('silver', 'plain', 'wing', '#f2f2ea')),
  J('r_hands', 0, 'Thimble Ring', [['ReloadSpeed', 0.05, 0.11]], L('brass', 'studs', 'thimble', '#e0b050')),
  J('r_match', 0, 'Matchhead Ring', [['SpellPower', 0.06, 0.14]], L('twig', 'twig', 'flame', '#ff8a30')),
  J('r_clock', 0, 'Clockwork Ring', [['SpellCooldown', 0.03, 0.06]], L('brass', 'cog', 'gear', '#e0a83a')),
  J('r_casing', 0, 'Shell Casing Ring', [['ReserveAmmo', 0.08, 0.18]], L('brass', 'shell', 'none', '#d9a440')),
  // ---- fine: two things, a little less of each
  J('r_hearth', 1, 'Hearthstone Ring', [HP(12, 23), AR(5, 10)], L('gold', 'plain', 'facet', '#e8782a')),
  J('r_snow', 1, 'Snowmelt Ring', [HP(12, 23), SH(6, 14)], L('silver', 'twist', 'facet', '#8ad4f4')),
  J('r_tortoise', 1, 'Tortoise Ring', [AR(5, 11), SH(6, 14)], L('brass', 'plain', 'shellback', '#5f7a3a')),
  J('r_twig', 1, 'Twig Band', [HP(6, 12), ['DashCharges', 1, 1]], L('twig', 'twig', 'leaf', '#7fa63a')),
  J('r_acorn', 1, 'Acorn Ring', [HP(6, 12), ['ExtraJumps', 1, 1]], L('copper', 'twig', 'acorn', '#a8703a')),
  J('r_clover', 1, 'Clover Ring', [HP(10, 20), ['BlockChance', 0.02, 0.045]], L('silver', 'plain', 'clover', '#5aa84a')),
  // ---- charmed: a little health, and a rule of its own (the first nine are the old jeweler's)
  J('r_copper', 2, 'Coachman’s Band', [HP(8, 16)], L('copper', 'twist', 'facet', '#e89a2a'), { perk: 'swapReload', say: ['Swapping to an empty gun loads 1 round into it', 'Swapping to an empty gun loads 2 rounds into it', 'Swapping to an empty gun loads 3 rounds into it'] }),
  J('r_amber', 2, 'Amber Ring', [HP(8, 16)], L('gold', 'plain', 'cab', '#f0a020'), { perk: 'healAmmo', say: ['Healing at full health gives you ammo instead', 'Healing at full health gives you ammo instead (50% more ammo)', 'Healing at full health gives you ammo instead (twice as much ammo)'] }),
  J('r_moss', 2, 'Moss Ring', [HP(8, 16)], L('iron', 'twist', 'cab', '#5aa84a'), { perk: 'critFree', say: ['Critical hits have a 20% chance to refund 1 round', 'Critical hits have a 35% chance to refund 1 round', 'Critical hits have a 50% chance to refund 1 round'] }),
  J('r_lantern', 2, 'Lantern Ring', [HP(8, 16)], L('brass', 'plain', 'lantern', '#ffd060'), { perk: 'castReload', say: ['Casting a spell reloads your gun (once every 40 s)', 'Casting a spell reloads your gun (once every 30 s)', 'Casting a spell reloads your gun (once every 20 s)'] }),
  J('r_brass', 2, 'Skipping Stone', [HP(8, 16)], L('iron', 'wide', 'stone', '#7a8a96'), { perk: 'bounceFull', say: ['Bounced shots trigger on-hit effects 65% as often as direct hits (normally 50%)', 'Bounced shots trigger on-hit effects 80% as often as direct hits (normally 50%)', 'Bounced shots trigger on-hit effects as often as direct hits'] }),
  J('r_jade', 2, 'Sneeze Ring', [HP(8, 16)], L('silver', 'plain', 'spores', '#9ad86a'), { perk: 'contagion', say: ['When an enemy dies, its fire, frost, bleeding and shock spread to the 2 nearest enemies', 'When an enemy dies, its fire, frost, bleeding and shock spread to the 3 nearest enemies', 'When an enemy dies, its fire, frost, bleeding and shock spread to the 4 nearest enemies'] }),
  J('r_crystal', 2, 'Echo Crystal', [HP(8, 16)], L('silver', 'twist', 'crystal', '#5fe0ff'), { perk: 'twinMod', min: 5, at: ['Armor', 0, 6, 12], say: ['Each gun can equip 1 of its mods twice'] }),
  J('r_silver', 2, 'Needle’s Eye', [HP(8, 16), ['PierceRamp', 0.15, 0.3]], L('silver', 'plain', 'needle', '#d8dce4'), { say: ['Shots deal more damage for each enemy they go through'], quiet: 'PierceRamp' }),
  J('r_garnet', 2, 'Domino Ring', [HP(8, 16)], L('gold', 'wide', 'domino', '#1e1a18'), { perk: 'overkill', min: 4, say: ['When you kill an enemy, the leftover damage hits the nearest enemy', 'When you kill an enemy, the leftover damage hits the nearest enemy (25% more damage)', 'When you kill an enemy, the leftover damage hits the nearest enemy (50% more damage)'] }),
  J('r_bramble', 2, 'Bramble Ring', [HP(8, 16), ['Thorns', 40, 90]], L('twig', 'thorns', 'berry', '#5a2a5a'), { quiet: 'Thorns', say: ['Enemies that hit you up close take damage. The damage goes up in later levels'] }),
  J('r_dandelion', 2, 'Dandelion Ring', [HP(8, 16), ['LandShock', 0.5, 1.1], ['Glide', 1, 1]], L('copper', 'twig', 'puff', '#fbf6e4'), { quiet: 'LandShock Glide', say: ['Hold jump to glide. Landing from high up knocks enemies back'] }),
  J('r_magpie', 2, 'Magpie Ring', [HP(8, 16), ['PickupRange', 0.6, 1.3], ['DropLuck', 0.05, 0.12]], L('iron', 'plain', 'eye', '#3a6a9a')),
  J('r_hare', 2, 'March Hare Ring', [HP(8, 16), ['KillRush', 0.03, 0.055]], L('copper', 'plain', 'ears', '#e8d8b8'), { quiet: 'KillRush', say: ['Each kill makes you faster for 5 s (stacks up to 5 times)'] }),
  J('r_smoke', 2, 'Smoke Ring', [HP(8, 16), ['DashGuard', 0.2, 0.4]], L('smoke', 'smoke', 'none', '#b8b4b0')),
  J('r_badger', 2, 'Badger Ring', [HP(8, 16), ['ProxDamage', 0.25, 0.48]], L('iron', 'wide', 'claws', '#f2f2ea')),
  J('r_hawk', 2, 'Hawk Ring', [HP(8, 16), ['RangeDamage', 0.4, 0.9]], L('gold', 'plain', 'wing', '#b8763a')),
  J('r_lark', 2, 'Lark Ring', [HP(8, 16), ['AltDamage', 0.25, 0.48]], L('silver', 'plain', 'wing', '#6ab0e8')),
  J('r_weasel', 2, 'Weasel Ring', [HP(8, 16), ['SpeedBonus', 0.25, 0.48]], L('copper', 'twist', 'tail', '#c86a2a')),
  J('r_bear', 2, 'Sore Bear Ring', [HP(8, 16), ['HurtDamage', 0.45, 1.0]], L('iron', 'wide', 'claws', '#8a3020')),
  J('r_heron', 2, 'Heron Ring', [HP(8, 16), ['StillBuild', 0.3, 0.7]], L('silver', 'plain', 'reeds', '#6a9ab0')),
  J('r_stag', 2, 'Stag Ring', [HP(8, 16), ['EliteDamage', 0.12, 0.28], ['BossDamage', 0.12, 0.28]], L('brass', 'plain', 'antlers', '#c8a878')),
  J('r_owl', 2, 'Owl Ring', [HP(8, 16), ['HeadshotDamage', 0.15, 0.35]], L('brass', 'plain', 'eyes', '#ffb030')),
  J('r_fox', 2, 'Fox Ring', [HP(8, 16), ['SwapSpeed', 0.2, 0.45], ['QuickDraw', 0.06, 0.14]], L('copper', 'plain', 'ears', '#e8782a')),
  J('r_robin', 2, 'Robin Ring', [HP(8, 16), ['SpellSling', 0.1, 0.22]], L('gold', 'plain', 'cab', '#d9541e')),
  J('r_mole', 2, 'Mole Ring', [HP(8, 16), ['HolsterMod', 0.7, 1.6]], L('iron', 'studs', 'shellback', '#4a4038')),
  J('r_ember', 2, 'Ember Ring', [HP(8, 16), ['BlastBurn', 0, 0], ['Adrenaline', 0.15, 0.32]], L('blackiron', 'plain', 'ember', '#ff5a20')),
  // ---- grand: two fingers
  J('r2_toad', 3, 'Twin Toadstools', [HP(32, 60), ['HealthRegen', 0.6, 1.6]], L('gold', 'double', 'toadstools', '#d2392b'), { min: 3 }),
  J('r2_bridge', 3, 'Troll Bridge', [AR(15, 28), HP(8, 16), ['Bulwark', 1, 1]], L('stone', 'double', 'bridge', '#8f887c'), { min: 3, quiet: 'Bulwark', say: ['Once every 10 s, one hit deals no damage and knocks nearby enemies back'] }),
  J('r2_specs', 3, 'Spectacle Ring', [HP(13, 25), ['CritChance', 0.04, 0.08], ['HeadshotDamage', 0.2, 0.42]], L('gold', 'double', 'specs', '#bfe6f0'), { min: 3 }),
  J('r2_bellows', 3, 'Forge Bellows', [HP(13, 25), ['SpellPower', 0.12, 0.26], ['SpellCooldown', 0.05, 0.1]], L('brass', 'double', 'bellows', '#a8502a'), { min: 3 }),
  J('r2_moon', 3, 'Moon and Pond', [SH(20, 38), ['Overheal', 25, 50]], L('silver', 'double', 'moon', '#8ad4f4'), { min: 3, quiet: 'Overheal', say: ['Healing at full health gives you a little shield instead'] }),
  // ---- royal: three fingers, from the deep and mostly from bosses
  J('r3_stag', 4, 'The Great Stag', [HP(46, 84), AR(13, 25), ['HitCap', 0.4, 0.4]], L('gold', 'triple', 'bigantlers', '#c8281c'), { min: 8, quiet: 'HitCap', say: ['No single hit can deal more than 40% of your max health'] }),
  J('r3_wyrm', 4, 'The Wyrm’s Row', [HP(32, 58), ['EliteBlast', 1, 1.6], ['EliteDamage', 0.12, 0.26]], L('blackiron', 'triple', 'wyrm', '#ff6a20'), { min: 8, quiet: 'EliteBlast', say: ['Elites explode when you kill them'] }),
  J('r3_court', 4, 'The Mushroom Court', [HP(28, 50), SH(20, 40), ['BlockChance', 0.04, 0.08]], L('gold', 'triple', 'court', '#d2392b'), { min: 8 }),
  // ---- earrings (NOTES 412; they were necklaces, and their kind is still called 'neck' in saves)
  J('n_heart', 1, 'Rosehip Hoop', [HP(26, 52)], L('gold', 'chain', 'heart', '#c8281c', '#7a1c18')),
  J('n_iron', 1, 'Hobnail Hoop', [AR(11, 24)], L('iron', 'heavy', 'shield', '#8a8a92', '#4a1c18')),
  J('n_dew', 1, 'Dewdrop Hoop', [SH(15, 32)], L('silver', 'beads', 'drop', '#a8dcf0', '#1f5a86')),
  J('n_vale', 2, 'Horseshoe Hoop', [HP(16, 32)], L('iron', 'cord', 'horseshoe', '#b8b8c0', '#6a3a1c'), { perk: 'killQ', say: ['Each kill shortens your hold Q cooldown by 0.1 s', 'Each kill shortens your hold Q cooldown by 0.2 s', 'Each kill shortens your hold Q cooldown by 0.3 s'] }),
  J('n_wood', 2, 'Four Seasons Hoop', [HP(16, 32)], L('twig', 'cord', 'leaves', '#7fa63a', '#3a5a24'), { perk: 'spellElems', say: ['Your spells can trigger your gun’s element mods', 'Your spells can trigger your gun’s element mods, more often', 'Your spells can trigger your gun’s element mods, much more often'] }),
  J('n_works', 2, 'Cartridge Hoop', [HP(16, 32)], L('brass', 'cord', 'cartridges', '#d9a440', '#4a2414'), { perk: 'killRounds', say: ['A gun kill puts 20% of the magazine back (once every 8 s)', 'A gun kill puts 20% of the magazine back (once every 6 s)', 'A gun kill puts 20% of the magazine back (once every 4 s)'] }),
  J('n_hill', 2, 'Hill Crystal Hoop', [HP(16, 32)], L('silver', 'chain', 'crystal', '#5fe0ff', '#14404a'), { perk: 'spellCrit', min: 4, say: ['Your spells can crit', 'Your spells can crit, and those crits deal 25% more damage', 'Your spells can crit, and those crits deal 50% more damage'] }),
  J('n_rot', 2, 'Hourglass Hoop', [HP(16, 32)], L('gold', 'chain', 'hourglass', '#e8c078', '#4a3a1c'), { perk: 'spellKillCd', min: 4, say: ['Each spell kill shortens your spell cooldowns by 0.2 s', 'Each spell kill shortens your spell cooldowns by 0.35 s', 'Each spell kill shortens your spell cooldowns by 0.5 s'] }),
  J('n_candle', 2, 'Last Candle Hoop', [HP(16, 32), ['SecondWind', 0.25, 0.42]], L('brass', 'chain', 'candle', '#fff0c0', '#7a2a1c')),
  J('n_bell', 2, 'Cowbell Hoop', [HP(16, 32), ['OpenerStun', 0.3, 0.55], ['FullHealthDamage', 0.1, 0.22]], L('brass', 'cord', 'bell', '#d9a440', '#5a2a1a'), { quiet: 'OpenerStun', say: ['Your first hit on each enemy briefly stuns it'] }),
  J('n_egg', 2, 'Robin’s Egg Hoop', [HP(16, 32), ['HealBoost', 0.15, 0.32], ['HealthRegen', 0.4, 1.0]], L('twig', 'cord', 'egg', '#7ad0d0', '#1f6a6a')),
  J('n_lode', 2, 'Lodestone Hoop', [HP(16, 32), ['PickupRange', 0.5, 1.1], ['AmmoDrops', 0.4, 1.0]], L('iron', 'heavy', 'magnet', '#c8281c', '#2a2220')),
  J('n_king', 4, 'Hoop of the Old Hold', [HP(36, 72), AR(11, 21), SH(11, 22)], L('gold', 'heavy', 'collar', '#c8281c', '#6a1420'), { min: 8 }),
];
export const JEWEL = Object.fromEntries(JEWELS.map((j) => [j.id, j]));
export const levelK_ = (lv) => Math.max(0, Math.min(1, (lv - 1) / (JW_MAX - 1))), jwRankAt = (lv) => (lv < JW_RANK[1] ? 1 : lv < JW_RANK[2] ? 2 : 3), jewelRank = (it) => jwRankAt(jewelLevel(it));   // rank: how good its rule is, 1 to 3
const FLAT = new Set(['MaxHealth', 'Armor', 'ShieldRegen', 'Thorns', 'Overheal']), ONE = new Set(['DashCharges', 'ExtraJumps', 'Glide', 'Bulwark']);
// what a piece adds: [[stat, value]]
export const jewelStats = (it, lv = jewelLevel(it)) => { const B = JEWEL[it.b]; if (!B) return []; const k = levelK_(lv); return B.s.filter(([, a, b]) => a || b).map(([st, a, b]) => { const v = ONE.has(st) || st === 'HitCap' ? a : a + (b * JW_TOP - a) * k; return [st, FLAT.has(st) ? Math.round(v) : v]; }).concat(B.at && B.at[jwRankAt(lv)] ? [[B.at[0], B.at[jwRankAt(lv)]]] : []); };
const pc = (v) => `${Math.round(v * 100)}%`, NAMES = { MaxHealth: (v) => `+${v} max health`, Armor: (v) => `+${v} armor`, ShieldRegen: (v) => `+${v} shield`, MoveSpeed: (v) => `+${(v * 100).toFixed(1).replace('.0', '')}% movement speed`, ReloadSpeed: (v) => `+${pc(v)} reload speed`, SpellPower: (v) => `+${pc(v)} spell damage`, SpellCooldown: (v) => `${pc(v)} shorter spell cooldowns`, ReserveAmmo: (v) => `+${pc(v)} ammo reserves`, DashCharges: () => '+1 dash', ExtraJumps: () => '+1 mid-air jump', BlockChance: (v) => `${(v * 100).toFixed(1).replace('.0', '')}% chance to take no damage from a hit`, PickupRange: (v) => `+${pc(v)} pickup range`, DropLuck: (v) => `Mods, guns, clothes, jewelry and XP balls drop ${pc(v)} more often`, SecondWind: (v) => `Dropping below 25% health heals ${pc(v)} of your max health (once every 2 minutes)`,
  DashGuard: (v) => `You take ${pc(v)} less damage for 1.5 s after a dash`, ProxDamage: (v) => `Up to +${pc(v)} damage to close enemies`, RangeDamage: (v) => `Up to +${pc(v)} damage to far enemies`, AltDamage: (v) => `Up to +${pc(v)} damage to enemies below you`, SpeedBonus: (v) => `Up to +${pc(v)} damage while moving fast`, HurtDamage: (v) => `Up to +${pc(v)} damage at low health`, StillBuild: (v) => `Up to +${pc(v)} damage while standing still`, EliteDamage: (v) => `+${pc(v)} damage to elites`, BossDamage: (v) => `+${pc(v)} damage to bosses`, HeadshotDamage: (v) => `+${pc(v)} headshot damage`, SwapSpeed: (v) => `You swap guns ${pc(v)} faster`, QuickDraw: (v) => `+${pc(v)} damage right after swapping guns`, SpellSling: (v) => `+${pc(v)} gun damage for 3 s after you cast a spell`, HolsterMod: (v) => `The gun you aren’t holding reloads itself${v > 1 ? ', quickly' : ''}`, Adrenaline: (v) => `+${pc(v)} fire rate for 3 s after you are hit`, HealthRegen: (v) => `+${v.toFixed(1)} health per second`, CritChance: (v) => `+${pc(v)} crit chance`, HealBoost: (v) => `+${pc(v)} healing`, AmmoDrops: (v) => `+${pc(v)} ammo drops`, FullHealthDamage: (v) => `+${pc(v)} damage to enemies at full health` };
// the same in words, the rule last
export const jewelLines = (it, lv = jewelLevel(it)) => { const B = JEWEL[it.b]; if (!B) return []; const quiet = (B.quiet || '').split(' '), out = jewelStats(it, lv).filter(([s]) => NAMES[s] && !quiet.includes(s)).map(([s, v]) => NAMES[s](v)); if (B.say) out.push(B.say[Math.min(B.say.length - 1, B.perk ? jwRankAt(lv) - 1 : 0)]); return out; };
// the next level at which its rule gets better, and to what: [level, words], or null
export const jewelNext = (it) => { const B = JEWEL[it.b], r = jewelRank(it); return B && B.at && r < 3 ? [JW_RANK[r], NAMES[B.at[0]](B.at[r + 1])] : B && B.perk && B.say && B.say.length > r ? [JW_RANK[r], B.say[r]] : null; };
// (NOTES 469) its power, one number to tell two pieces apart by: what kind it is (a rule is worth about what a plain ring gives), grown with its
// level the way what it gives is. A plain ring is 10 at level 1 and 25 at level 20; two and three fingers' worth count as such
const POWER_AT = { ring: [10, 15, 20, 40, 70], neck: [14, 18, 25, 42, 60] };
export const jewelPower = (it, lv = jewelLevel(it)) => { const B = JEWEL[it.b]; return B ? Math.round(POWER_AT[B.k][B.t] * (1 + 1.5 * levelK_(lv))) : 0; };
export const jewelName = (it) => { const B = JEWEL[it.b]; return B ? B.name : '?'; };
export const jewelWorth = (it) => { const B = JEWEL[it.b]; return Math.round([480, 960, 1950, 4000, 7800][B.t] * (B.k === 'neck' ? 1.25 : 1) / 10) * 10; };   // what the Jeweler asks for one
// (NOTES 548) what an old piece was, found at power p with polish q: the XP it starts with now, so that it is no weaker than it was; and what was paid for one you had twice
export const jwFrom = (p, q = 0) => { const r = (1 + Math.max(0, Math.min(1, ((p || 1) - 1) / (P_TOP - 1)))) * [1, 1.12, 1.25][q | 0], L = Math.ceil(1 + (JW_MAX - 1) * (r - 1) / 1.5 - 0.02), rk = (p || 1) < 7 ? 1 : (p || 1) < 13 ? 2 : 3; return JW_XP[Math.max(1, Math.min(JW_MAX, L), JW_RANK[rk - 1])]; };
export const oldSale = (it) => { const B = JEWEL[it.b]; return Math.round([320, 640, 1300, 2700, 5200][B.t] * (B.k === 'neck' ? 1.25 : 1) * (1 + 0.11 * ((it.p || 1) - 1)) * [1, 1.25, 1.6][it.q || 0] * 0.32 / 5) * 5; };
// ---- where they come from
// (NOTES 422, the user: 5 rings from one map was far too many) about two levels in every three give one, and no level more than JEWEL_CAP.
// A level is 800 to 1,000 enemies, one in fifteen an elite, five champions; a longer level counts each kill less. After one has
// dropped there is none for the next JEWEL_REST kills, whatever they are (a boss aside).
export const JEWEL_CAP = 2, JEWEL_REST = 300;
// (NOTES 436, the user: still about two a level) all of it 35% less; a boss counts toward the two
export const jewelChance = (E) => (E.isBoss ? 0.325 : E.champion ? 0.039 : E.elite ? 0.0026 * elitePay(E) : E.swarm ? 0.000065 : 0.000195);
const W_T = { low: [54, 27, 16, 3, 0], elite: [34, 32, 27, 6, 1], boss: [6, 22, 44, 20, 8], shop: [24, 30, 33, 11, 2] };
// two pieces that turn up more often on this level (its number, 1 up): shown on the Play page
export const levelJewels = (n) => { const L = JEWELS.filter((j) => j.t === 1 || j.t === 2), a = L[((n - 1) * 2) % L.length], b = L[((n - 1) * 2 + 1) % L.length], ok = (j) => ((j.min || 1) <= n ? j : JEWEL.r_hearth); return [...new Set([ok(a), ok(b)])]; };
// one you do not have (have: the ids you do), or null when there is nothing left that this level can give
export const jewelsOpen = (power, have = []) => { const got = new Set(have); return JEWELS.filter((j) => (j.min || 1) <= power && !got.has(j.id)); };   // those that can turn up at a power, without what you have
export function rollJewel(power, from = 'low', have = [], fav = null, r = Math.random) {
  const p = Math.max(1, Math.min(P_TOP, Math.round(power + (r() < 0.25 ? 1 : 0)))), W = W_T[from] || W_T.low, neck = r() < 0.24, open = jewelsOpen(p, have); let pool = open.filter((j) => (j.k === 'neck') === neck); if (!pool.length) pool = open; if (!pool.length) return null;
  let tot = 0; const n = {}; for (const j of pool) n[j.t] = (n[j.t] || 0) + 1; const w = (j) => W[j.t] / n[j.t] * (fav && fav.includes(j.id) ? 5 : 1) + 1e-4; for (const j of pool) tot += w(j);
  let q = r() * tot, B = pool[0]; for (const j of pool) { q -= w(j); if (q <= 0) { B = j; break; } }
  return { b: B.id };
}
// its picture, a cell of the sheet ui/jewels.webp (tools/menu_art/jewel_sheets.py); jewelTop: the ring as it lies on a hand
export const jewelPic = (id, cls = '') => { const k = PICS.pic[id] | 0; return `<i class="jwpic ${cls}" style="background-position:${100 * (k % PICS.cols) / (PICS.cols - 1)}% ${100 * Math.floor(k / PICS.cols) / (PICS.rows - 1)}%"></i>`; };
export const jewelCell = (id) => { const k = PICS.pic[id] | 0; return [k % PICS.cols, Math.floor(k / PICS.cols), PICS.cols, PICS.rows]; };
export const jewelTop = (id) => { const T = PICS.top[id]; return T ? `background:url(ui/jewels_top.webp) ${100 * T[0] / (PICS.tw - T[2])}% ${100 * T[1] / (PICS.th - PICS.h)}% / ${100 * PICS.tw / T[2]}% ${100 * PICS.th / PICS.h}%;aspect-ratio:${T[2]}/${PICS.h}` : ''; };
export const FINGER_XY = PICS.at;
export const statLine = (s, v) => (NAMES[s] ? NAMES[s](FLAT.has(s) ? Math.round(v) : v) : '');

// ---- what an old save's things become (see Meta.load): the pieces made before this keep their rule (their rank picks how
// strong), a character mod becomes the ring that does the same
export const OLD_PIECE = { r_pebble: 'r_heart', r_tin: 'r_swift', r_thimble: 'r_hands', r_button: 'r_iron', a_vale: 'n_vale', a_wood: 'n_wood', a_works: 'n_works', a_hill: 'n_hill', a_rot: 'n_rot' };
export const OLD_BODY = { close: 'r_badger', far: 'r_hawk', air: 'r_lark', slide: 'r_weasel', low: 'r_bear', still: 'r_heron', giant: 'r_stag', head: 'r_owl', vit: 'r_heart', shield: 'r_ward', armor: 'r_iron', move: 'r_swift', evade: 'r_clover', reserve: 'r_casing', ammodrop: 'n_lode', nadedrop: '', qdraw: 'r_fox', sling: 'r_robin', bloodround: '', holster: 'r_mole', adren: 'r_ember', spellcd: 'r_clock', spellpow: 'r_match' };
export const OLD_MAT = 60, STOCK = 6;   // spores for each old material; pieces on the counter
export const rerollCost = (power, n) => Math.round(120 * (1 + 0.12 * (Math.max(1, power) - 1)) * (1 + 0.6 * n) / 10) * 10;
// n pieces for the counter, none that you have and no two alike
export const jewelStock = (power, have = [], n = STOCK, r = Math.random) => { const out = []; for (let i = 0; i < n; i++) { const it = rollJewel(power, 'shop', [...have, ...out.map((q) => q.b)], null, r); if (!it) break; out.push(it); } return out.sort((a, b) => JEWEL[a.b].t - JEWEL[b.b].t); };
