// The Descent's gun parts. Each part does one thing, and does more of it as it levels: I to V, from the kills the gun
// makes while it carries the part (player.partXp). A rarer part starts higher: Common at I, Uncommon at II, Rare at III,
// Epic at IV. A gun takes one part of each kind: it starts with one slot and gets one more each time it evolves (and one
// more Crowned). At the Compressor two parts at V press into one slot, and each gains its pressed effect (F.press).
// Elements are not parts: a gun's first evolve lets you choose one for it at the workbench, and its hits have a small
// chance to set it off (Primer, a common part, raises the chance). An element going off on an enemy that carries another
// element's status sets off a reaction: their duo (with Compressor: Fusion), or with two others their trio (the
// Crucible). Underneath every part, element and reaction is an ordinary upgrade, so everything that reads stats and sets
// off effects already understands them; chests never offer them.
import { DATA } from './data.js';
import { Meta } from './meta.js';

const P = (trigger, fx, chance, mag, cd = 0) => ({ trigger, fx, chance, mag, cd });
// the old body buffs: they no longer drop and cannot be made (class levels took their place); kept so old saves resolve
const M = (name, rarity, hex, glyph, mods, desc, proc = null, stacks = 99) => ({ name, rarity, hex, glyph, mods, desc, kind: 'me', stacks, noDrop: true, ...(proc || {}) });
const ME_DEFS = [
  M('Cold Comfort', 'Uncommon', '#a8e4ff', 'CLD', [['ChillGuard', 0.3]], 'Chilled enemies deal 30% less damage to you', null, 2),
  M('Bloodbank', 'Uncommon', '#d0304a', 'BBK', [['BloodBank', 1]], 'Each bleeding enemy within 5 m heals you 1 health a second (up to 3)', null, 3),
  M('Heat Shield', 'Uncommon', '#ff8a3a', 'HTS', [['HeatShield', 2]], 'Each burning enemy within 6 m gives you 2 shield a second', null, 3),
  M('Grounding Rod', 'Rare', '#b8a8ff', 'GRD', [['GroundRod', 0.1]], 'A shocked enemy cannot take more than 10% of your max health in one hit', null, 1),
  M('Frost Wake', 'Common', '#c8f0ff', 'FWK', [['FrostWake', 1]], 'Sliding chills the enemies you pass', null, 1),
  M('Ember Dash', 'Uncommon', '#ff6a2a', 'EDS', [['EmberDash', 1]], 'Dashing leaves a short line of fire behind you', null, 1),
  M('Smoke Step', 'Uncommon', '#a0a0a8', 'SMK', [['SmokeStep', 1]], 'Dashing drops a smoke cloud; enemies inside lose track of you for 2 seconds', null, 1),
  M('Static Landing', 'Rare', '#9a8cff', 'STL', [['StaticLand', 1]], 'Landing from a mid-air jump or a wall-run shocks the enemies near you', null, 1),
  M('Quartermaster', 'Uncommon', '#c9a56a', 'QMS', [['RoomReserve', 0.3]], 'Clearing a room refills 90% of every gun\'s reserve', null, 2),
  M('Brace', 'Uncommon', '#aab4c0', 'BRC', [['ReloadGuard', 0.3]], 'Take 30% less damage while reloading', null, 1),
  M('Pack Mule', 'Epic', '#d8a050', 'MUL', [['ExtraSlot', 1]], 'Carry one more gun', null, 1),
  M('Backlash', 'Uncommon', '#ff9a6a', 'BKL', [['Backlash', 1]], 'An enemy that hits you catches the element of the gun in your hands', null, 1),
  M('Decoy', 'Uncommon', '#e8d0a0', 'DCY', [['Decoy', 1]], 'Dashing leaves a decoy that enemies chase for 2 seconds', null, 1),
  M('Kinetic Plating', 'Uncommon', '#8ab0d0', 'KIN', [['KineticPlate', 1]], 'Each dash stores a charge (up to 2); the next hit you take is 40% smaller for each', null, 1),
  M('Wall Runner', 'Rare', '#d0ff8a', 'WLR', [['WallRunTime', 1.5], ['WallGuard', 0.4]], 'Wall-runs last much longer, and you take 40% less damage on a wall', null, 1),
  M('Quick Swap', 'Uncommon', '#ffe36a', 'SWP', [['SwapGuard', 1]], 'Swapping guns gives a second of 50% less damage, and the next hit sets its parts off twice as often', null, 1),
  M('Last Stand', 'Rare', '#ff5a5a', 'LST', [['LastStand', 1]], 'Dropping under 30% health slows everything near you by half for 3 seconds (60s cooldown)', null, 1),
  M('Scavenger', 'Common', '#e0c080', 'SCV', [['PartAmmo', 0.25]], 'Picking up a part refills 25% of your current gun\'s magazine', null, 2),
  M('Lantern', 'Uncommon', '#ffd87a', 'LTN', [['Lantern', 0.2]], 'Enemies within 4 m that carry any status are slowed a further 20%', null, 1),
  M('Vitality', 'Common', '#ff6a7a', 'HP', [['MaxHealth', 20]], '+20 max health'),
  M('Swiftness', 'Common', '#8ff0c0', 'SPD', [['MoveSpeed', 0.05]], '+5% move speed'),
  M('Bandolier Strap', 'Common', '#c9a56a', 'RSV', [['ReserveAmmo', 0.2]], '+20% reserve ammo'),
  M('Plating', 'Uncommon', '#aab4c0', 'ARM', [['Armor', 12]], 'Take about 10% less damage', null, 8),
  M('Mending', 'Uncommon', '#7dff8a', 'REG', [['HealthRegen', 1]], '+1 health per second'),
  M('Quick Step', 'Uncommon', '#7fb4ff', 'DSH', [['DashCooldown', 0.12]], 'Dash recharges 12% faster', null, 6),
  M('Lucky Find', 'Uncommon', '#7dff8a', 'LCK', [['LuckFind', 0.12]], 'Enemies drop parts 12% more often'),
  M('Barrier', 'Rare', '#7fd0ff', 'SHD', [], 'Kills give 8 shield', P('OnKill', 'Shield', 1, 8)),
  M('Spring Step', 'Rare', '#d0ff8a', 'JMP', [['ExtraJumps', 1]], '+1 air jump', null, 2),
  M('Second Wind', 'Epic', '#ffffff', '1UP', [['Revives', 1]], 'Get back up once when you would die', null, 2),
];


// ---- the part types
// group: 0 numbers, 1 shot (what a round does), 2 tricks, 3 support. w: how often it drops. lock: the rank that opens it
// (meta.js RANKS). need 'el': only drops once one of your guns carries an element. lv(L): what it does at level L.
export const GROUPS = [
  { name: 'Numbers', hint: 'Plain numbers for the gun.' },
  { name: 'Shot', hint: 'Change what each round does.' },
  { name: 'Tricks', hint: 'Set enemies up for the next hit.' },
  { name: 'Support', hint: 'Keep you and the gun going.' },
];
export const MAX_LV = 5;
export const RANK_NAME = ['', 'I', 'II', 'III', 'IV', 'V'];
// kills with the gun to go from level L to L + 1 (an elite counts 3, a boss 10). A run is about 900 kills, so a part
// fitted early to the gun you use most reaches V about four rooms in, and one found late ends the run partway.
export const LV_XP = [0, 40, 70, 110, 160];
export const RARITY_OF_LV = ['', 'Common', 'Uncommon', 'Rare', 'Epic', 'Epic'];
export const RARITY_HEX_LV = ['', '#d8d0c0', '#7dff8a', '#6ec8ff', '#d98cff', '#d98cff'];
const R5 = (a) => (L) => a[L - 1];
const pc = (x) => Math.round(x * 1000) / 10;   // 0.035 -> 3.5
const T = (key, name, group, o) => ({ key, name, group, w: 1, ...o });
export const FAMILIES = [
  // ---- numbers (common)
  T('dmg', 'Heavy Rounds', 0, { hex: '#ffb057', look: 'brake', short: 'More damage', w: 1.15,
    lv: (L) => ({ mods: [['Damage', 0.12 * L]], text: `+${12 * L}% damage` }), blade: (L) => [[['MeleeDamage', 0.05 * L]], `+${5 * L}% blade damage`] }),
  T('rof', 'Rapid Bolt', 0, { hex: '#6fd6ff', look: 'fins', short: 'Fires faster', w: 1.15,
    lv: (L) => ({ mods: [['FireRate', 0.06 * L]], text: `+${6 * L}% fire rate` }), blade: (L) => [[['MeleeSpeed', 0.03 * L]], `+${3 * L}% swing speed`] }),
  T('mag', 'Extended Mag', 0, { hex: '#b9c2cc', look: 'mag', short: 'A bigger magazine', w: 1.05,
    lv: (L) => ({ mods: [['MagSize', 0.2 * L]], text: `+${20 * L}% magazine` }), blade: (L) => [[['MeleeAmmo', 0.04 * L]], `Blade hits put ${4 * L}% of a magazine back in your gun`] }),
  T('res', 'Ammo Belt', 0, { hex: '#c9a56a', sym: 'Bandolier Strap', look: 'belt', short: 'More spare ammo', w: 0.9,
    lv: (L) => ({ mods: [['ReserveAmmo', 0.2 * L]], text: `+${20 * L}% reserve ammo` }), blade: (L) => [[['MeleeAmmo', 0.04 * L]], `Blade hits put ${4 * L}% of a magazine back in your gun`] }),
  T('rld', 'Quick Hands', 0, { hex: '#ffe36a', look: 'tape', short: 'Reloads faster', w: 1.05,
    lv: (L) => ({ mods: [['ReloadSpeed', 0.1 * L]], text: `+${10 * L}% reload speed` }), blade: (L) => [[['MeleeSpeed', 0.03 * L]], `+${3 * L}% swing speed`] }),
  T('crt', 'Keen Sight', 0, { hex: '#ff6a6a', look: 'dot', short: 'More crits', w: 1.05,
    lv: (L) => ({ mods: [['CritChance', 0.03 * L]], text: `+${3 * L}% crit chance` }), blade: (L) => [[['MeleeCrit', 0.02 * L]], `+${2 * L}% crit chance with the blade`] }),
  T('crx', 'Hollow Tip', 0, { hex: '#ff4d8a', look: 'tip', short: 'Harder crits', w: 1,
    lv: (L) => ({ mods: [['CritDamage', 0.15 * L]], text: `+${15 * L}% crit damage` }), blade: (L) => [[['MeleeDamage', 0.04 * L]], `+${4 * L}% blade damage`] }),
  T('hed', 'Marksman Scope', 0, { hex: '#9ad0ff', look: 'scope', short: 'Harder headshots', w: 1,
    lv: (L) => ({ mods: [['HeadshotDamage', 0.12 * L]], text: `+${12 * L}% headshot damage` }), blade: (L) => [[['MeleeRange', 0.02 * L]], `+${2 * L}% reach`] }),
  T('amo', 'Feed Loop', 0, { hex: '#8fe08a', look: 'belt', short: 'Shots that cost nothing', w: 0.9,
    lv: (L) => ({ mods: [['AmmoSave', 0.04 * L]], text: `${4 * L}% of shots cost no ammo` }), blade: (L) => [[['MeleeAmmo', 0.04 * L]], `Blade hits put ${4 * L}% of a magazine back in your gun`] }),
  T('std', 'Steady Barrel', 0, { hex: '#d8d0c0', look: 'barrel', short: 'Tighter spread', w: 0.9,
    lv: (L) => ({ mods: [['Spread', 0.1 * L]], text: `${10 * L}% tighter spread` }), blade: (L) => [[['MeleeArc', 0.03 * L]], `+${3 * L}% wider swing`] }),
  T('primer', 'Primer', 0, { hex: '#ffd08a', sym: 'Catalyst', look: 'vial', short: 'Sets off the gun\'s element more', need: 'el', w: 1.2,
    lv: (L) => ({ mods: [['ElementChance', 0.03 * L]], text: `+${3 * L}% chance on each hit to set off this gun's element` }), blade: (L) => [[['MeleeBurn', 3 * L]], 'Blade hits set enemies alight'] }),
  // ---- shot
  T('blast', 'Blast Cap', 1, { hex: '#ff5a3a', look: 'gold', short: 'Hits can explode',
    lv: (L) => ({ mods: [], proc: P('OnHit', 'Explode', [0.06, 0.08, 0.1, 0.12, 0.15][L - 1], 1.0), text: `${[6, 8, 10, 12, 15][L - 1]}% chance for a hit to explode` }), blade: (L) => [[['MeleeKnock', 0.1 * L]], `+${10 * L}% knockback`] }),
  T('concuss', 'Concussive', 1, { hex: '#ff8a5a', look: 'brake', short: 'Knocks enemies back',
    lv: (L) => ({ mods: [['Knockback', 0.15 * L], ['BlastStun', R5([0.3, 0.45, 0.6, 0.75, 0.9])(L)]], text: `+${15 * L}% knockback, and blasts stun ordinary enemies for ${R5([0.3, 0.45, 0.6, 0.75, 0.9])(L)}s` }), blade: (L) => [[['MeleeKnock', 0.12 * L]], `+${12 * L}% knockback`] }),
  T('lode', 'Lodestone', 1, { hex: '#ff6a2a', look: 'gold', short: 'Charges build up and go off', w: 0.8,
    lv: (L) => ({ mods: [['Lodestone', 9 - L]], text: `Every ${9 - L}th hit on the same enemy sets off a blast in it` }), blade: (L) => [[['MeleeHeavy', 0.04 * L]], `+${4 * L}% damage on heavy swings`] }),
  T('split', 'Split Barrel', 1, { hex: '#ffd24d', look: 'barrel', short: 'More projectiles',
    lv: (L) => ({ mods: [['Multishot', [1, 1, 2, 2, 3][L - 1]], ['Spread', [0.12, 0.22, 0.14, 0.24, 0.2][L - 1]]], text: [`+1 projectile at half damage`, `+1 projectile, tighter`, `+2 projectiles`, `+2 projectiles, tighter`, `+3 projectiles`][L - 1] }), blade: (L) => [[['MeleeArc', 0.03 * L]], `+${3 * L}% wider swing`] }),
  T('splitter', 'Splitter', 1, { hex: '#ffe08a', look: 'needle', short: 'Kills split into seekers', w: 0.8,
    lv: (L) => ({ mods: [['Splitter', [0.2, 0.35, 0.5, 0.7, 1][L - 1]]], text: `${[20, 35, 50, 70, 100][L - 1]}% chance a shot that kills splits into two seekers` }), blade: (L) => [[['MeleeCleave', L >= 4 ? 2 : 1]], `Each swing hits ${L >= 4 ? 2 : 1} more enemy`] }),
  T('grape', 'Grapeshot', 1, { hex: '#e8c070', look: 'chrome', short: 'Rounds burst into shards', w: 0.8,
    lv: (L) => ({ mods: [['Grapeshot', [0.05, 0.08, 0.11, 0.14, 0.18][L - 1]]], text: `${[5, 8, 11, 14, 18][L - 1]}% of hits burst into shards` }), blade: (L) => [[['MeleeArc', 0.03 * L]], `+${3 * L}% wider swing`] }),
  T('pierce', 'Piercing Tip', 1, { hex: '#e8eef5', look: 'needle', short: 'Shots go through enemies',
    lv: (L) => ({ mods: [['Pierce', L]], text: `Shots pass through ${L} more ${L > 1 ? 'enemies' : 'enemy'}` }), blade: (L) => [[['MeleeCleave', L >= 3 ? 2 : 1]], `Each swing hits ${L >= 3 ? 2 : 1} more enemy`] }),
  T('bounce', 'Ricochet', 1, { hex: '#cfd6de', look: 'chrome', short: 'Shots bounce to more enemies',
    lv: (L) => ({ mods: [['Ricochet', [1, 1, 2, 2, 3][L - 1]], ['BankShot', [0.2, 0.4, 0.4, 0.6, 0.8][L - 1]]], text: `Shots bounce to ${[1, 1, 2, 2, 3][L - 1]} more ${L >= 3 ? 'enemies' : 'enemy'}, and ${[20, 40, 40, 60, 80][L - 1]}% that hit a wall turn to the nearest enemy` }), blade: (L) => [[['MeleeRange', 0.02 * L]], `+${2 * L}% reach`] }),
  // ---- tricks
  T('mark', 'Death Mark', 2, { hex: '#ff4a6a', look: 'scope', short: 'Marked enemies take more damage', lock: 'Mark',
    lv: (L) => ({ mods: [['MarkHit', [0.06, 0.09, 0.12, 0.16, 0.2][L - 1]]], text: `${[6, 9, 12, 16, 20][L - 1]}% chance to mark the target: it takes 25% more damage from you for 4s` }), blade: (L) => [[['MeleeExecute', 0.01 * L]], `Finishes off enemies below ${L}% health`] }),
  T('echo', 'Echo Chamber', 2, { hex: '#ff8aa0', look: 'scope', short: 'Hits ring again', lock: 'Mark', w: 0.8,
    lv: (L) => ({ mods: [['EchoHit', 0.15 * L + 0.15]], text: `Every 6th hit on the same enemy rings again for ${15 * L + 15}%` }), blade: (L) => [[['MeleeHeavy', 0.04 * L]], `+${4 * L}% damage on heavy swings`] }),
  T('tether', 'Tether', 2, { hex: '#c0e0ff', look: 'chrome', short: 'Ties enemies together', lock: 'Bind',
    lv: (L) => ({ mods: [['Tether', [0.15, 0.2, 0.25, 0.32, 0.4][L - 1]]], text: `Hits tie the target to the nearest enemy for 3s: each takes ${[15, 20, 25, 32, 40][L - 1]}% of what the other takes` }), blade: (L) => [[['MeleeGuard', 0.03 * L]], `Take ${3 * L}% less damage for 2s after a swing lands`] }),
  T('undertow', 'Undertow', 2, { hex: '#a0c8ff', look: 'chrome', short: 'Drags enemies together', lock: 'Bind', w: 0.8,
    lv: (L) => ({ mods: [], proc: P('OnHit', 'Undertow', [0.04, 0.06, 0.08, 0.1, 0.12][L - 1], 0), text: `${[4, 6, 8, 10, 12][L - 1]}% chance on hit to drag enemies nearby onto the target` }), blade: (L) => [[['MeleeKnock', 0.08 * L]], `+${8 * L}% knockback`] }),
  T('pin', 'Pinning Bolt', 2, { hex: '#b0b8c8', look: 'needle', short: 'Pins enemies to walls', lock: 'Pin',
    lv: (L) => ({ mods: [['PinBolt', 0.5 + 0.25 * L]], text: `Hits on an enemy close to a wall pin it there for ${pc(0.4 + 0.2 * L) / 100}s` }), blade: (L) => [[['MeleeStun', 0.08 * L]], `Heavy swings stun for ${pc(0.08 * L) / 100}s`] }),
  T('hollow', 'Hollow Charge', 2, { hex: '#c8c0b0', look: 'tip', short: 'Bursts in stunned enemies', lock: 'Pin', w: 0.8,
    lv: (L) => ({ mods: [['HollowCharge', 0.1 * L + 0.1]], text: `Hits on a stunned or pinned enemy burst for ${10 * L + 10}% around it` }), blade: (L) => [[['MeleeHeavy', 0.04 * L]], `+${4 * L}% damage on heavy swings`] }),
  T('linger', 'Lingering', 2, { hex: '#c9a0ff', look: 'vial', short: 'Statuses last longer', lock: 'Affliction', need: 'el',
    lv: (L) => ({ mods: [['StatusTime', 0.15 * L + 0.05]], text: `Statuses this gun puts on last ${15 * L + 5}% longer` }), blade: (L) => [[['MeleeBleed', 0.04 * L]], 'Blade hits can make enemies bleed'] }),
  T('heatsink', 'Heat Sink', 2, { hex: '#ff9ad0', look: 'vial', short: 'Statuses cool your ability', lock: 'Affliction', need: 'el', w: 0.8,
    lv: (L) => ({ mods: [['HeatSink', R5([0.08, 0.12, 0.16, 0.2, 0.25])(L)]], text: `Each status this gun puts on takes ${R5([0.08, 0.12, 0.16, 0.2, 0.25])(L)}s off your class ability` }), blade: (L) => [[['MeleeSpeed', 0.03 * L]], `+${3 * L}% swing speed`] }),
  T('contagion', 'Contagion', 2, { hex: '#a0e07a', look: 'vial', short: 'Statuses spread on death', lock: 'Affliction', need: 'el', w: 0.8,
    lv: (L) => ({ mods: [['Contagion', [0.2, 0.35, 0.5, 0.7, 1][L - 1]]], text: `${[20, 35, 50, 70, 100][L - 1]}% chance an enemy that dies with a status passes it on` }), blade: (L) => [[['MeleeBleed', 0.04 * L]], 'Blade hits can make enemies bleed'] }),
  // ---- support
  T('leech', 'Leech Rounds', 3, { hex: '#c8306a', look: 'vial', short: 'Heals you as you deal damage',
    lv: (L) => ({ mods: [['Lifesteal', 0.01 * L]], text: `Heal for ${L}% of the damage you deal` }), blade: (L) => [[['MeleeLifesteal', 0.004 * L]], `Heal for ${(0.4 * L).toFixed(1)}% of blade damage`] }),
  T('holster', 'Holster Loader', 3, { hex: '#c8b088', look: 'tape', short: 'Reloads itself on your belt', lock: 'Holster',
    lv: (L) => ({ mods: [['HolsterReload', L]], text: `This gun reloads itself ${pc(3 - 0.5 * L) / 100}s after you put it away` }), blade: (L) => [[['MeleeSpeed', 0.03 * L]], `+${3 * L}% swing speed`] }),
  T('quickdraw', 'Quick Draw', 3, { hex: '#ffe36a', sym: 'Quick Swap', look: 'tape', short: 'Rewards swapping to it', lock: 'Draw', w: 0.8,
    lv: (L) => ({ mods: [['SwapReload', 0.05 * L + 0.05]], text: `Swapping to this gun reloads the one you put away, and +${5 * L + 5}% damage for 2s` }), blade: (L) => [[['MeleeSpeed', 0.03 * L]], `+${3 * L}% swing speed`] }),
];
for (const F of FAMILIES) F.ranks = [1, 2, 3, 4, 5].map((L) => F.lv(L));
// What a part also does once it is pressed into a pair at the Compressor (both parts of a pair gain theirs). Mostly
// mechanics the game already has, so they need nothing new to work; each fits the part it belongs to.
const PRESS = {
  dmg: [[['EliteDamage', 0.2], ['BossDamage', 0.2]], '+20% damage to elites and bosses'],
  rof: [[['RampFire', 0.25]], 'Fire rate climbs while you keep shooting, up to +25% after 2 seconds'],
  mag: [[['KillReload', 2]], 'Kills put 2 rounds back in the magazine'],
  res: [[['GrenadeCap', 2]], 'Carry 2 more grenades'],
  rld: [[['TapedMag', 1]], 'Every second reload is instant'],
  crt: [[['CritFlash', 1]], 'Crits daze the enemies near the target for a moment'],
  crx: [[['CritHeal', 2]], 'Crits heal you 2, within the usual healing limit'],
  hed: [[['HeadMark', 0.3]], 'Headshots mark the target: it takes 30% more damage from you for 5 seconds'],
  amo: [[['FreeCrit', 1]], 'Shots that cost no ammo are always crits'],
  std: [[['FarDamage', 0.2]], '+20% damage to enemies more than 20 m away'],
  primer: [[['KillElement', 1]], "Kills set off this gun's element on the nearest enemy"],
  blast: [[['BlastChain', 0.5]], 'Enemies killed by a blast explode too'],
  concuss: [[['Bulwark', 1]], 'Once every 10 seconds a hit on you rings off: no damage, and everything near you is thrown back'],
  lode: [[['BlastBurn', 0.15]], 'Everything your blasts hit catches fire'],
  split: [[['PointBlank', 1]], 'Shots from within 4 m knock ordinary enemies off their feet'],
  splitter: [[['Shrapnel', 0.25]], 'Kills burst into shrapnel, hitting enemies nearby for a quarter of the shot'],
  grape: [[['HeadPop', 0.5]], 'Headshot kills burst, hitting the enemies nearby'],
  pierce: [[['PierceSlow', 0.5]], 'Shots that go through an enemy slow the ones behind it by half for 2.5 seconds'],
  bounce: [[['BounceDamage', 0.25]], 'Each bounce makes the shot 25% stronger'],
  mark: [[['EliteExecute', 0.12]], 'Elites below 12% health die at once'],
  echo: [[['EchoSplash', 0.5]], 'The echo also hits the enemies near the target, for half'],
  tether: [[['TetherSlow', 0.18]], 'Tied enemies are slowed'],
  undertow: [[['WellStun', 1]], 'The enemies it drags in are dazed for a second when it lets go'],
  pin: [[['PinDamage', 0.3]], 'Pinned enemies take 30% more damage from you'],
  hollow: [[['StunTime', 0.5]], 'Stuns you cause last 50% longer'],
  linger: [[['StatusDamage', 0.2]], '+20% damage to enemies that are burning, bleeding or slowed'],
  heatsink: [[['ShieldRegen', 20]], 'After 4 seconds without being hit, you regain up to 20 shield'],
  contagion: [[['ContagionTwo', 1]], 'A status it passes on goes to two enemies instead of one'],
  leech: [[['Overheal', 30]], "Healing you can't hold becomes shield, up to 30"],
  holster: [[['DashReload', 1]], 'Dashing while you reload finishes the reload at once'],
  quickdraw: [[['SwapSpeed', 0.4]], 'Swap guns 40% faster'],
};
for (const F of FAMILIES) F.press = { mods: PRESS[F.key][0], text: PRESS[F.key][1] };   // what each level does, for whatever reads them in turn
export const FAM = Object.fromEntries(FAMILIES.map((F) => [F.key, F]));

// ---- elements: one per gun, chosen at its first evolve. A low chance on each hit; Primer adds to it.
export const ELEMENTS = ['fire', 'ice', 'blood', 'shock'];
export const ELEMS = [
  { key: 'fire', name: 'Fire', hex: '#ff7a1a', sym: 'Incendiary', fx: 'Ignite', mag: 0.5, chance: 0.08, short: 'Sets enemies on fire', text: '8% chance on hit to set the target on fire' },
  { key: 'ice', name: 'Frost', hex: '#7fd8ff', sym: 'Cryo Cell', fx: 'Freeze', mag: 0.5, chance: 0.08, short: 'Chills and slows enemies', text: '8% chance on hit to chill and slow the target' },
  { key: 'blood', name: 'Blood', hex: '#e0303a', sym: 'Serrated', fx: 'Bleed', mag: 0.8, chance: 0.08, short: 'Makes enemies bleed', text: '8% chance on hit to make the target bleed' },
  { key: 'shock', name: 'Shock', hex: '#9a8cff', sym: 'Arc Coil', fx: 'Chain', mag: 0.4, chance: 0.07, short: 'Lightning jumps between enemies', text: '7% chance on hit for lightning to jump to enemies nearby' },
];
export const ELEM = Object.fromEntries(ELEMS.map((E) => [E.key, E]));
// the old parts, by name: which part type (or element, 'el:') each became (gun favourites, unlock lists)
export const OLD_PART = {
  Incendiary: 'el:fire', Accelerant: 'el:fire', 'Cryo Cell': 'el:ice', 'Brittle Rounds': 'el:ice', Shatter: 'el:ice', Serrated: 'el:blood', 'Open Wound': 'el:blood',
  'Arc Coil': 'el:shock', Conductor: 'el:shock', 'Static Build': 'el:shock', 'Blast Cap': 'blast', Concussive: 'concuss', Lodestone: 'lode', 'Split Barrel': 'split',
  Splitter: 'splitter', Grapeshot: 'grape', 'Piercing Tip': 'pierce', Ricochet: 'bounce', 'Bank Shot': 'bounce', 'Death Mark': 'mark', 'Echo Chamber': 'echo',
  Tether: 'tether', Undertow: 'undertow', 'Pinning Bolt': 'pin', 'Hollow Charge': 'hollow', Lingering: 'linger', 'Heat Sink': 'heatsink', Contagion: 'contagion',
  'Leech Rounds': 'leech', 'Holster Loader': 'holster', 'Quick Swap': 'quickdraw',
  'Heavy Rounds': 'dmg', 'Rapid Bolt': 'rof', 'Extended Mag': 'mag', 'Quick Hands': 'rld', 'Keen Sight': 'crt', 'Hollow Tip': 'crx',
  'Marksman Scope': 'hed', 'Feed Loop': 'amo', 'Steady Barrel': 'std',
};

// ---- reactions: an element going off on an enemy that already carries another element's status (burning, chilled,
// bleeding, shocked) sets off their duo, with Compressor: Fusion; carrying two others, their trio, with the Crucible
// (and that trio earned). Once every second and a half on the same enemy (player.react).
export const FUSIONS = [
  { a: 'fire', b: 'ice', name: 'Steam Vent', hex: '#e8e4ff', glyph: 'STM', desc: 'Fire and frost meet: a cloud of scalding steam bursts from the enemy, burning and slowing everything in it for 3 seconds' },
  { a: 'fire', b: 'shock', name: 'Plasma Arc', hex: '#ff9a3a', glyph: 'PLS', desc: 'Fire and shock meet: lightning leaps to 3 enemies nearby and sets each of them alight' },
  { a: 'fire', b: 'blood', name: 'Boiling Blood', hex: '#ff4a2a', glyph: 'BOL', desc: 'Fire and blood meet: the enemy burns and bleeds, and if it dies within 4 seconds it bursts, setting everything near it alight' },
  { a: 'ice', b: 'shock', name: 'Storm Cloud', hex: '#8ab8ff', glyph: 'STR', desc: 'Frost and shock meet: a storm cloud hangs over the enemy for 4 seconds, chilling everything under it and striking it with lightning' },
  { a: 'ice', b: 'blood', name: 'Black Ice', hex: '#9ad8e8', glyph: 'BLK', desc: 'Frost and blood meet: the enemy bleeds twice as fast while chilled, and when it dies it shatters and chills what is near' },
  { a: 'shock', b: 'blood', name: 'Hemorrhage', hex: '#d0306a', glyph: 'HEM', desc: 'Shock and blood meet: lightning arcs to 2 enemies nearby, and everything it touches bleeds' },
];
export const TRIOS = [
  { els: ['fire', 'ice', 'shock'], name: 'Tempest', hex: '#ffd08a', glyph: 'TMP', need: 'Hardened', desc: 'Fire, frost and shock: a storm hangs over the enemy for 4 seconds, burning, chilling and striking everything under it' },
  { els: ['fire', 'ice', 'blood'], name: 'Thermal Shock', hex: '#ff9ad0', glyph: 'THS', need: 'Fully Evolved', desc: 'Fire, frost and blood: the enemy burns, chills and bleeds, and when it dies it bursts and does all three to everything near' },
  { els: ['fire', 'blood', 'shock'], name: 'Bloodstorm', hex: '#ff6a5a', glyph: 'BST', need: 'Boss Hunter', desc: 'Fire, blood and shock: lightning leaps to 4 enemies, setting each alight and making it bleed' },
  { els: ['ice', 'blood', 'shock'], name: 'Black Lightning', hex: '#a8b8ff', glyph: 'BLT', need: 'Exterminator', desc: 'Frost, blood and shock: lightning leaps to 3 enemies, chilling each and making it bleed twice as fast' },
];

// One hand-drawn symbol per part, on a 24-unit square, in a single ink colour (`currentColor`); `var(--c)` is the part's own colour, for cut-outs.
export const CORE_SYM = {
 "Heavy Rounds": "<path d=\"M8.5 21v-9.5C8.5 7 12 2.5 12 2.5S15.5 7 15.5 11.5V21z\"/><rect x=\"7\" y=\"18\" width=\"10\" height=\"3.4\" rx=\".6\"/>",
 "Rapid Bolt": "<g fill=\"none\" stroke=\"currentColor\" stroke-width=\"3\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M3 6l5 6-5 6\"/><path d=\"M10 6l5 6-5 6\"/><path d=\"M17 6l4 6-4 6\"/></g>",
 "Extended Mag": "<path d=\"M7 2.5h8.5l2.3 15.2-8.6 3.8z\"/><g stroke=\"#0000\" fill=\"none\"></g><path d=\"M8.2 7.5h8M8.9 11.5h8M9.6 15.5h7.6\" stroke=\"var(--c,#fff)\" stroke-width=\"1.3\" fill=\"none\"/>",
 "Quick Hands": "<path d=\"M12 4a8 8 0 1 0 7.6 10.5\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"3\" stroke-linecap=\"round\"/><path d=\"M12 .5l6 3.7-6 3.9z\"/>",
 "Keen Sight": "<circle cx=\"12\" cy=\"12\" r=\"7\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2.4\"/><path d=\"M12 1.5v6M12 16.5v6M1.5 12h6M16.5 12h6\" stroke=\"currentColor\" stroke-width=\"2.4\" stroke-linecap=\"round\"/><circle cx=\"12\" cy=\"12\" r=\"1.8\"/>",
 "Hollow Tip": "<path d=\"M12 1.5l2.6 7.9 7.9 2.6-7.9 2.6-2.6 7.9-2.6-7.9-7.9-2.6 7.9-2.6z\"/>",
 "Marksman Scope": "<circle cx=\"12\" cy=\"8\" r=\"5.5\"/><path d=\"M3.5 22c0-5 3.5-7.5 8.5-7.5s8.5 2.5 8.5 7.5z\"/><circle cx=\"12\" cy=\"8\" r=\"2\" fill=\"var(--c,#fff)\"/>",
 "Piercing Tip": "<rect x=\"10.3\" y=\"2\" width=\"3.4\" height=\"20\" rx=\"1\"/><path d=\"M1.5 12h14\" stroke=\"currentColor\" stroke-width=\"2.6\" stroke-linecap=\"round\"/><path d=\"M15.5 6.5l7 5.5-7 5.5z\"/>",
 "Feed Loop": "<path d=\"M12 12c-2-3.4-3.6-5-6-5a5 5 0 0 0 0 10c2.4 0 4-1.6 6-5s3.6-5 6-5a5 5 0 0 1 0 10c-2.4 0-4-1.6-6-5z\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"3\" stroke-linejoin=\"round\"/>",
 "Incendiary": "<path d=\"M12.5 1.5c.5 4 5.5 6 5.5 12a6 6 0 0 1-12 0c0-2.4 1-4 2.5-5.5.2 2 1 3 2 3.5-.5-4 .5-7.5 2-10z\"/>",
 "Cryo Cell": "<g fill=\"none\" stroke=\"currentColor\" stroke-width=\"2.4\" stroke-linecap=\"round\"><path d=\"M12 2v20M3.3 7l17.4 10M3.3 17L20.7 7\"/><path d=\"M9.5 3.5L12 6l2.5-2.5M9.5 20.5L12 18l2.5 2.5\"/></g>",
 "Serrated": "<path d=\"M12 2s7 8.2 7 13a7 7 0 0 1-14 0c0-4.8 7-13 7-13z\"/>",
 "Split Barrel": "<g fill=\"none\" stroke=\"currentColor\" stroke-width=\"2.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M3 12h7\"/><path d=\"M10 12L20 4M10 12h11M10 12l10 8\"/></g><circle cx=\"21\" cy=\"4\" r=\"1.8\"/><circle cx=\"21.5\" cy=\"12\" r=\"1.8\"/><circle cx=\"21\" cy=\"20\" r=\"1.8\"/>",
 "Arc Coil": "<path d=\"M14 1.5L4.5 13.5h6L8.5 22.5 19.5 9.5h-6.5z\"/>",
 "Blast Cap": "<path d=\"M12 1l2.3 5.3 5-2.8-1.7 5.5 5.4 1-4.4 3.5 3.4 4.3-5.5-.3.2 5.5-4.7-3-4.7 3 .2-5.5-5.5.3 3.4-4.3L1 10l5.4-1L4.7 3.5l5 2.8z\"/><circle cx=\"12\" cy=\"11.8\" r=\"3\" fill=\"var(--c,#fff)\"/>",
 "Ricochet": "<path d=\"M2 5l8 13 5-9 4 5\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/><path d=\"M22.5 18.5l-6.5-.5 4.3-5z\"/><path d=\"M5 21.5h11\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\"/>",
 "Leech Rounds": "<path d=\"M12 21S3 15.5 3 9.2A4.7 4.7 0 0 1 12 7a4.7 4.7 0 0 1 9 2.2C21 15.5 12 21 12 21z\"/><path d=\"M12 8.5s3 3.3 3 5.3a3 3 0 0 1-6 0c0-2 3-5.3 3-5.3z\" fill=\"var(--c,#fff)\"/>",
 "Whetstone": "<path d=\"M12 2.5l8.5 9h-5v4.5h-7V11.5h-5z\"/><rect x=\"8.5\" y=\"17.5\" width=\"7\" height=\"2.2\"/><rect x=\"8.5\" y=\"20.6\" width=\"7\" height=\"1.4\"/>",
 "Gilded Rounds (old)": "<circle cx=\"12\" cy=\"12\" r=\"9.5\"/><path d=\"M14.8 8.8c-.6-1-1.6-1.5-2.8-1.5-1.7 0-2.9.9-2.9 2.3 0 3 5.9 1.5 5.9 4.7 0 1.4-1.3 2.4-3 2.4-1.4 0-2.5-.6-3.1-1.7M12 5.3v13.4\" fill=\"none\" stroke=\"var(--c,#fff)\" stroke-width=\"1.9\" stroke-linecap=\"round\"/>",
 "Vitality": "<path d=\"M12 21.5S2.5 15.5 2.5 8.8A5 5 0 0 1 12 6.5a5 5 0 0 1 9.5 2.3C21.5 15.5 12 21.5 12 21.5z\"/>",
 "Swiftness": "<path d=\"M9 3h7l-3 6h6L8.5 21.5l2-8.5H5z\" transform=\"rotate(20 12 12)\"/><path d=\"M1.5 8h4M1 12h3M2 16h4\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\"/>",
 "Bandolier Strap": "<g><path d=\"M4 21v-9c0-2.5 1.5-5 1.5-5S7 9.5 7 12v9z\"/><path d=\"M10.5 21v-9c0-2.5 1.5-5 1.5-5s1.5 2.5 1.5 5v9z\"/><path d=\"M17 21v-9c0-2.5 1.5-5 1.5-5S20 9.5 20 12v9z\"/></g><path d=\"M2 5.5l20-3\" stroke=\"currentColor\" stroke-width=\"2.4\" stroke-linecap=\"round\"/>",
 "Plating": "<path d=\"M12 1.5l8.5 3v6.5c0 5.5-3.7 9.5-8.5 11.5-4.8-2-8.5-6-8.5-11.5V4.5z\"/><path d=\"M12 5v14\" stroke=\"var(--c,#fff)\" stroke-width=\"1.6\"/>",
 "Mending": "<path d=\"M8.5 2.5h7v6h6v7h-6v6h-7v-6h-6v-7h6z\"/>",
 "Quick Step": "<path d=\"M11 4l10 8-10 8v-5H7V9h4z\"/><path d=\"M2 9v6M4.8 7.5v9\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\"/>",
 "Lucky Find": "<g><circle cx=\"8\" cy=\"8\" r=\"4.3\"/><circle cx=\"16\" cy=\"8\" r=\"4.3\"/><circle cx=\"8\" cy=\"15\" r=\"4.3\"/><circle cx=\"16\" cy=\"15\" r=\"4.3\"/></g><path d=\"M12 12c0 5-1 8 3 10.5\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2.2\" stroke-linecap=\"round\"/>",
 "Barrier": "<path d=\"M12 1.5l9 5.2v10.6l-9 5.2-9-5.2V6.7z\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2.6\" stroke-linejoin=\"round\"/><path d=\"M12 6.5l4.8 2.8v5.4L12 17.5l-4.8-2.8V9.3z\"/>",
 "Spring Step": "<path d=\"M12 1.5l8 8h-5v3.5H9V9.5H4z\"/><path d=\"M12 11l8 8h-5v3.5H9V19H4z\" opacity=\".75\"/>",
 "Second Wind": "<path d=\"M12 3a9 9 0 1 0 8.5 6\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2.6\" stroke-linecap=\"round\"/><path d=\"M12 .2l5.5 3-5.5 3.3z\"/><path d=\"M12 17.5s-5-3-5-6.3a2.7 2.7 0 0 1 5-1.3 2.7 2.7 0 0 1 5 1.3c0 3.3-5 6.3-5 6.3z\"/>"
};

{ const K = {"Lingering": "<path d=\"M6 2h12v3.5l-4.6 6.5 4.6 6.5V22H6v-3.5l4.6-6.5L6 5.5z\"/>", "Accelerant": "@Incendiary|<circle cx=\"20\" cy=\"5\" r=\"2.2\"/><circle cx=\"21.5\" cy=\"11\" r=\"1.6\"/><circle cx=\"3\" cy=\"7\" r=\"1.6\"/>", "Brittle Rounds": "@Cryo Cell|<path d=\"M14 2l-3 6 4 3-3 6\" stroke=\"currentColor\" fill=\"none\" stroke-width=\"2.6\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke=\"var(--c,#fff)\"/>", "Open Wound": "@Serrated|<path d=\"M7 9l10 9\" stroke=\"var(--c,#fff)\" stroke-width=\"2.4\"/>", "Contagion": "<circle cx=\"12\" cy=\"6.5\" r=\"4.2\"/><circle cx=\"5.5\" cy=\"17\" r=\"4.2\"/><circle cx=\"18.5\" cy=\"17\" r=\"4.2\"/><path d=\"M12 6.5L5.5 17h13z\" stroke=\"currentColor\" fill=\"none\" stroke-width=\"2.6\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/>", "Shatter": "<path d=\"M12 1l3 7-3 3-3-3z\"/><path d=\"M3 10l6 1 1 4-6 2z\"/><path d=\"M21 10l-6 1-1 4 6 2z\"/><path d=\"M10 17h4l1 6H9z\"/>", "Conductor": "@Arc Coil|<path d=\"M19 2l-3 5h3l-3 5\" stroke=\"currentColor\" fill=\"none\" stroke-width=\"2.6\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke-width=\"2\"/>", "Steady Barrel": "<circle cx=\"12\" cy=\"12\" r=\"8\" stroke=\"currentColor\" fill=\"none\" stroke-width=\"2.6\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/><path d=\"M12 1v7M12 16v7M1 12h7M16 12h7\" stroke=\"currentColor\" fill=\"none\" stroke-width=\"2.6\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/><circle cx=\"12\" cy=\"12\" r=\"1.8\"/>", "Concussive": "<circle cx=\"6\" cy=\"12\" r=\"3.5\"/><path d=\"M11 6a8 8 0 0 1 0 12M15 3a12 12 0 0 1 0 18M19 1a15 15 0 0 1 0 22\" stroke=\"currentColor\" fill=\"none\" stroke-width=\"2.6\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/>", "Holster Loader": "<path d=\"M6 2h12v5l-2.5 15h-7L6 7z\"/><rect x=\"10.5\" y=\"9\" width=\"3\" height=\"7\" rx=\"1\" fill=\"var(--c,#fff)\"/>", "Bank Shot": "<path d=\"M2 21h20\" stroke=\"currentColor\" fill=\"none\" stroke-width=\"2.6\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/><path d=\"M4 4l8 15 8-15\" stroke=\"currentColor\" fill=\"none\" stroke-width=\"2.6\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/><path d=\"M17 3l3 1-1 3\" stroke=\"currentColor\" fill=\"none\" stroke-width=\"2.6\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/>", "Lodestone": "<path d=\"M5 3v9a7 7 0 0 0 14 0V3h-4.5v9a2.5 2.5 0 0 1-5 0V3z\"/><rect x=\"5\" y=\"3\" width=\"4.5\" height=\"3.5\" fill=\"var(--c,#fff)\"/><rect x=\"14.5\" y=\"3\" width=\"4.5\" height=\"3.5\" fill=\"var(--c,#fff)\"/>", "Tether": "<circle cx=\"5\" cy=\"17\" r=\"4\"/><circle cx=\"19\" cy=\"7\" r=\"4\"/><path d=\"M8 15c3-1 2-6 5-7s3 0 3 0\" stroke=\"currentColor\" fill=\"none\" stroke-width=\"2.6\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/>", "Undertow": "<path d=\"M12 12m-1 0a1 1 0 1 1 2 0a3 3 0 1 1-6 0a5.5 5.5 0 1 1 11 0a8 8 0 1 1-16 0\" stroke=\"currentColor\" fill=\"none\" stroke-width=\"2.6\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/>", "Heat Sink": "<rect x=\"3\" y=\"17\" width=\"18\" height=\"4\"/><rect x=\"4\" y=\"4\" width=\"2.8\" height=\"13\"/><rect x=\"8.4\" y=\"4\" width=\"2.8\" height=\"13\"/><rect x=\"12.8\" y=\"4\" width=\"2.8\" height=\"13\"/><rect x=\"17.2\" y=\"4\" width=\"2.8\" height=\"13\"/>", "Splitter": "<path d=\"M2 12h8\" stroke=\"currentColor\" fill=\"none\" stroke-width=\"2.6\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/><path d=\"M10 12l9-7M10 12l9 7\" stroke=\"currentColor\" fill=\"none\" stroke-width=\"2.6\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/><circle cx=\"20\" cy=\"5\" r=\"2.4\"/><circle cx=\"20\" cy=\"19\" r=\"2.4\"/><circle cx=\"10\" cy=\"12\" r=\"2.6\"/>", "Catalyst": "<path d=\"M9 2h6v2h-1v5l6 10a2 2 0 0 1-2 3H6a2 2 0 0 1-2-3l6-10V4H9z\"/><path d=\"M7.5 16h9\" stroke=\"var(--c,#fff)\" stroke-width=\"2\"/>", "Salvage Rounds": "<path d=\"M12 2l2 3 3.5-1 .5 3.5 3.5 1-1.5 3.3L22 15l-3.3 1.4.3 3.6-3.6-.4L14 22l-2-3-2 3-1.4-2.4-3.6.4.3-3.6L2 15l1.9-2.2L2.4 9.5 6 8.5l.5-3.5L10 6z\"/><circle cx=\"12\" cy=\"12\" r=\"3.5\" fill=\"var(--c,#fff)\"/>", "Cold Comfort": "@Cryo Cell|<circle cx=\"19\" cy=\"19\" r=\"4\" fill=\"var(--c,#fff)\"/>", "Bloodbank": "@Serrated|<path d=\"M12 11v7M8.5 14.5h7\" stroke=\"var(--c,#fff)\" stroke-width=\"2.4\"/>", "Heat Shield": "<path d=\"M12 1.5l8.5 3v6.5c0 5.5-3.7 9.5-8.5 11.5-4.8-2-8.5-6-8.5-11.5V4.5z\"/><path d=\"M12.3 6c.3 2 3 3 3 6.5a3.3 3.3 0 0 1-6.6 0c0-1.4.6-2.3 1.4-3.1.1 1.2.6 1.7 1.1 2-.3-2.3.3-4.2 1.1-5.4z\" fill=\"var(--c,#fff)\"/>", "Grounding Rod": "<rect x=\"10.5\" y=\"1.5\" width=\"3\" height=\"14\"/><path d=\"M4 16h16M7 19.5h10M10 23h4\" stroke=\"currentColor\" fill=\"none\" stroke-width=\"2.6\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/>", "Frost Wake": "<path d=\"M2 17c3-3 5 3 8 0s5 3 8 0 4 1 4 1\" stroke=\"currentColor\" fill=\"none\" stroke-width=\"2.6\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/><path d=\"M14 2v9M10 4l8 5M10 9l8-5\" stroke=\"currentColor\" fill=\"none\" stroke-width=\"2.6\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke-width=\"2\"/>", "Ember Dash": "<path d=\"M3 12h10M3 7h6M3 17h6\" stroke=\"currentColor\" fill=\"none\" stroke-width=\"2.6\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/><path d=\"M13 5l9 7-9 7z\"/>", "Smoke Step": "<path d=\"M6 19a4 4 0 0 1-.5-8 6 6 0 0 1 11.5-2 4.5 4.5 0 0 1 1 9z\"/>", "Static Landing": "<path d=\"M12 1v11M7 8l5 5 5-5\" stroke=\"currentColor\" fill=\"none\" stroke-width=\"2.6\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/><path d=\"M2 21l4-5 3 3 3-4 3 4 3-3 4 5\" stroke=\"currentColor\" fill=\"none\" stroke-width=\"2.6\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke-width=\"2\"/>", "Quartermaster": "<rect x=\"2.5\" y=\"7\" width=\"19\" height=\"14\" rx=\"1\"/><path d=\"M2.5 11h19\" stroke=\"var(--c,#fff)\" stroke-width=\"1.6\"/><path d=\"M8 3h8l2 4H6z\"/>", "Brace": "<path d=\"M12 1.5l8.5 3v6.5c0 5.5-3.7 9.5-8.5 11.5-4.8-2-8.5-6-8.5-11.5V4.5z\"/><path d=\"M10.5 18V10c0-1.5 1.5-3.5 1.5-3.5s1.5 2 1.5 3.5v8z\" fill=\"var(--c,#fff)\"/>", "Scrap Magnet": "@Lodestone|", "Pack Mule": "<path d=\"M4 9h16l-1.5 13h-13z\"/><path d=\"M8 9V6a4 4 0 0 1 8 0v3\" stroke=\"currentColor\" fill=\"none\" stroke-width=\"2.6\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/><path d=\"M9 14h6\" stroke=\"var(--c,#fff)\" stroke-width=\"2\"/>", "Backlash": "<path d=\"M20 5H8a5 5 0 0 0 0 10h9\" stroke=\"currentColor\" fill=\"none\" stroke-width=\"2.6\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/><path d=\"M15 11l4 4-4 4\" stroke=\"currentColor\" fill=\"none\" stroke-width=\"2.6\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/><circle cx=\"21\" cy=\"5\" r=\"2\"/>", "Decoy": "<circle cx=\"12\" cy=\"5\" r=\"3.5\" stroke=\"currentColor\" fill=\"none\" stroke-width=\"2.6\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/><path d=\"M6 22v-7a6 6 0 0 1 12 0v7\" stroke=\"currentColor\" fill=\"none\" stroke-width=\"2.6\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke-dasharray=\"3 2\"/>", "Kinetic Plating": "<rect x=\"3\" y=\"3\" width=\"18\" height=\"5\" rx=\"1\"/><rect x=\"3\" y=\"10\" width=\"18\" height=\"5\" rx=\"1\"/><path d=\"M3 19.5h18\" stroke=\"currentColor\" fill=\"none\" stroke-width=\"2.6\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/>", "Wall Runner": "<rect x=\"17\" y=\"1\" width=\"5\" height=\"22\"/><path d=\"M4 20l4-5M8 14l4-5M11 8l4-5\" stroke=\"currentColor\" fill=\"none\" stroke-width=\"2.6\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/>", "Quick Swap": "<path d=\"M4 9h14l-4-4M20 15H6l4 4\" stroke=\"currentColor\" fill=\"none\" stroke-width=\"2.6\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/>", "Last Stand": "<path d=\"M6 2h12v3.5l-4.6 6.5 4.6 6.5V22H6v-3.5l4.6-6.5L6 5.5z\"/><path d=\"M12 17.5s-3-1.8-3-3.8a1.6 1.6 0 0 1 3-.8 1.6 1.6 0 0 1 3 .8c0 2-3 3.8-3 3.8z\" fill=\"var(--c,#fff)\"/>", "Scavenger": "<path d=\"M8.5 21v-9.5C8.5 7 12 2.5 12 2.5S15.5 7 15.5 11.5V21z\"/><path d=\"M18 5v6M15 8h6\" stroke=\"currentColor\" fill=\"none\" stroke-width=\"2.6\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke-width=\"2\"/>", "Grapeshot": "<circle cx=\"7\" cy=\"8\" r=\"3\"/><circle cx=\"16\" cy=\"6\" r=\"2.4\"/><circle cx=\"17\" cy=\"16\" r=\"3.2\"/><circle cx=\"8\" cy=\"18\" r=\"2.2\"/><circle cx=\"12.2\" cy=\"12\" r=\"1.6\" fill=\"var(--c,#fff)\"/>", "Pinning Bolt": "<path d=\"M2 3h4v18H2z\"/><path d=\"M6 11h11l-2.5-2.5L16 7l5 5-5 5-1.5-1.5L17 13H6z\"/>", "Echo Chamber": "<circle cx=\"7\" cy=\"12\" r=\"3\"/><path d=\"M12 6.5a7 7 0 0 1 0 11M15.5 3.5a11 11 0 0 1 0 17\" stroke=\"currentColor\" fill=\"none\" stroke-width=\"2.4\" stroke-linecap=\"round\"/>", "Death Mark": "<path d=\"M12 2a8 8 0 0 0-5 14.2V20h3v-2h4v2h3v-3.8A8 8 0 0 0 12 2z\"/><circle cx=\"9\" cy=\"10\" r=\"1.9\" fill=\"var(--c,#fff)\"/><circle cx=\"15\" cy=\"10\" r=\"1.9\" fill=\"var(--c,#fff)\"/>", "Hollow Charge": "<path d=\"M12 2l2.6 5.6L20 6l-2 5.6L22 15l-5.6.8L15 22l-3-4.6L9 22l-1.4-6.2L2 15l4-3.4L4 6l5.4 1.6z\"/><circle cx=\"12\" cy=\"12.5\" r=\"3\" fill=\"var(--c,#fff)\"/>", "Static Build": "<path d=\"M3 21h4v-4H3zM8 21h4v-8H8zM13 21h4V9h-4z\"/><path d=\"M19 2l-3 6h3l-2 5 5-7h-3l2-4z\" fill=\"var(--c,#fff)\"/>", "Lantern": "<path d=\"M9 2h6v2h-6z\"/><path d=\"M7 5h10l1 4v9l-1 3H7l-1-3V9z\"/><path d=\"M12 9.5c.8 1.5 2 2.3 2 4a2 2 0 0 1-4 0c0-1.7 1.2-2.5 2-4z\" fill=\"var(--c,#fff)\"/>"};
  for (const n in K) { const v = K[n]; if (v[0] === '@') { const [b, extra] = v.slice(1).split('|'); CORE_SYM[n] = `<g transform="translate(1.5 1.5) scale(.86)">${CORE_SYM[b] || ''}</g>` + extra; } else CORE_SYM[n] = v; } }

for (const F of FAMILIES) CORE_SYM[F.name] = CORE_SYM[F.sym || F.name] || CORE_SYM[F.name] || '';
for (const E of ELEMS) CORE_SYM[E.name] = CORE_SYM[E.sym] || '';
{ const E = { fire: 'Incendiary', ice: 'Cryo Cell', blood: 'Serrated', shock: 'Arc Coil' };
  for (const F of FUSIONS) CORE_SYM[F.name] = `<g transform="translate(0 4) scale(.62)">${CORE_SYM[E[F.a]]}</g><g transform="translate(9.1 4) scale(.62)">${CORE_SYM[E[F.b]]}</g>`;
  for (const T of TRIOS) CORE_SYM[T.name] = `<g transform="translate(3.6 0) scale(.6)">${CORE_SYM[E[T.els[0]]]}</g><g transform="translate(0 9.6) scale(.6)">${CORE_SYM[E[T.els[1]]]}</g><g transform="translate(9.6 9.6) scale(.6)">${CORE_SYM[E[T.els[2]]]}</g>`; }
// a part's drawing: a part draws its type, an element its element, a combo its elements
export const coreSvg = (d, ink = '#14100e') => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" style="color:${ink};--c:${d.hex}">${CORE_SYM[d.fam ? FAM[d.fam].name : d.elem ? ELEM[d.elem].name : d.name] || ''}</svg>`;

// ---- into the upgrade table
export const CORE0 = DATA.upgrades.length;
export const CORE_DEFS = [];
for (const F of FAMILIES) for (let L = 1; L <= MAX_LV; L++) { const Q = F.lv(L); CORE_DEFS.push({ name: `${F.name} ${RANK_NAME[L]}`, fam: F.key, rank: L, rarity: RARITY_OF_LV[L], hex: F.hex, glyph: F.name.slice(0, 3).toUpperCase(), mods: Q.mods, desc: Q.text, look: F.look, kind: 'gun', ...(Q.proc || {}) }); }
for (const E of ELEMS) CORE_DEFS.push({ name: E.name, elem: E.key, rank: 1, rarity: 'Uncommon', hex: E.hex, glyph: E.name.slice(0, 3).toUpperCase(), mods: [], desc: E.text, kind: 'elem', noDrop: true, ...P('OnHit', E.fx, E.chance, E.mag) });
// what each part also does once pressed into a pair
for (const F of FAMILIES) CORE_DEFS.push({ name: `${F.name}, pressed`, pressOf: F.key, rarity: 'Epic', hex: F.hex, glyph: F.name.slice(0, 3).toUpperCase(), mods: F.press.mods, desc: F.press.text, kind: 'press', noDrop: true });
for (const F of FUSIONS) CORE_DEFS.push({ name: F.name, rarity: 'Epic', hex: F.hex, glyph: F.glyph, mods: [], desc: F.desc, look: 'fuse', kind: 'combo', fuse: F.a + '+' + F.b, els: [F.a, F.b], noDrop: true });
for (const T of TRIOS) CORE_DEFS.push({ name: T.name, rarity: 'Epic', hex: T.hex, glyph: T.glyph, mods: [], desc: T.desc, look: 'fuse', kind: 'combo', fuse: T.els.join('+'), els: T.els, trio: true, need: T.need, noDrop: true });
// an evolve in the Descent: it marks the gun's evolution and adds nothing itself (the slot, the element at I and the
// damage after it are worked out from the count: player.partSlots, player.evoMult)
CORE_DEFS.push({ name: 'Evolved', rarity: 'Common', hex: '#ff8cff', glyph: 'EVO', mods: [], desc: 'An evolution: one more part slot.', kind: 'evo', noDrop: true });
for (const d of ME_DEFS) CORE_DEFS.push(d);
for (const d of CORE_DEFS) DATA.upgrades.push({ stacks: 99, trigger: null, fx: null, chance: 0, mag: 0, cd: 0, insp: '', suit: 'None', ...d, core: true, cut: true });
export const isCore = (i) => i >= CORE0 && i < CORE0 + CORE_DEFS.length;
export const coreKind = (i) => (isCore(i) ? DATA.upgrades[i].kind : null);
export const famOf = (u) => { const U = DATA.upgrades[u]; return U && U.fam ? FAM[U.fam] : null; };
export const elemOf = (u) => { const U = DATA.upgrades[u]; return U && U.elem ? ELEM[U.elem] : null; };
export const rankOf = (u) => { const U = DATA.upgrades[u]; return (U && U.rank) || 0; };
const FAM_I = {}, EL_I = {}, PR_I = {}; CORE_DEFS.forEach((d, k) => { if (d.fam) FAM_I[d.fam + d.rank] = CORE0 + k; if (d.elem) EL_I[d.elem] = CORE0 + k; if (d.pressOf) PR_I[d.pressOf] = CORE0 + k; });
export const famIndex = (key, rank) => FAM_I[key + Math.max(1, Math.min(MAX_LV, rank))];
export const elemIndex = (key) => EL_I[key];
export const pressIndex = (key) => PR_I[key];   // a part's pressed effect, by its kind
export const comboIndex = (name) => { const k = CORE_DEFS.findIndex((d) => d.kind === 'combo' && d.name === name); return k < 0 ? -1 : CORE0 + k; };
export const EVO_MARK = CORE0 + CORE_DEFS.findIndex((d) => d.kind === 'evo');
// the level stands in for the old rarity wherever the game still asks for one (colours, scrap)
export const coreTier = (i) => Math.max(0, Math.min(3, rankOf(i) - 1));
// the blade reads a part as what it would do to an edge
export const BLADE = {};
for (const F of FAMILIES) for (let L = 1; L <= MAX_LV; L++) BLADE[`${F.name} ${RANK_NAME[L]}`] = F.blade(L);

// ---- reactions. el: the element going off; on: the other elements the enemy carries the status of. The reaction it
// sets off (a FUSIONS or TRIOS entry), or null: a trio when it carries two others and the Crucible is home (and that
// trio is earned), otherwise the duo with the first of them, once Compressor: Fusion is home.
export const duoOf = (a, b) => FUSIONS.find((F) => (F.a === a && F.b === b) || (F.a === b && F.b === a)) || null;
export function reactionFor(el, on, machineOn) {
  if (!on.length || !machineOn('fusion')) return null;
  if (on.length >= 2 && machineOn('crucible')) { const T = TRIOS.find((T) => T.els.includes(el) && T.els.filter((e) => e !== el).every((e) => on.includes(e)) && !Meta.upgradeLocked(T.name)); if (T) return T; }
  return duoOf(el, on[0]);
}
// ---- what drops. quality 0..3 (rank and file .. boss) sets how rare it tends to be, and a rarer part starts at a
// higher level. Kinds already on all your guns come up less; nothing locked, nothing struck from the run.
const RAR_ODDS = [[0.78, 0.18, 0.04, 0], [0.7, 0.22, 0.07, 0.01], [0.52, 0.32, 0.13, 0.03], [0.2, 0.42, 0.29, 0.09]];
export const hasElement = (p) => (p.weapons || []).some((S) => S && S.def >= 0 && (S.tunes || []).some((u) => elemOf(u)));
export function rollLevel(quality = 0) {
  const o = RAR_ODDS[Math.max(0, Math.min(3, quality))]; let r = Math.random();
  for (let k = 0; k < 4; k++) { r -= o[k]; if (r < 0) return k + 1; }
  return 1;
}
export function rollPart(p, quality = 0) {
  const guns = (p.weapons || []).filter((S) => S && S.def >= 0 && S.cores), on = {};
  for (const S of guns) for (const u of (S.cores || []).concat(...(S.packs || []))) { const F = famOf(u); if (F) on[F.key] = (on[F.key] || 0) + 1; }
  const held = p.slot && p.slot.def >= 0 ? p.slot : null, heldHas = new Set(held ? (held.cores || []).concat(...(held.packs || [])).map((u) => famOf(u) && famOf(u).key) : []);
  const el = hasElement(p), ban = p.banFams || null, pool = [];
  for (const F of FAMILIES) {
    if (Meta.upgradeLocked(F.lock || F.name) || (ban && ban.has(F.key))) continue;
    if (F.need === 'el' && !el) continue;
    let w = F.w;
    if (guns.length && on[F.key] >= guns.length) w *= 0.3; else if (heldHas.has(F.key)) w *= 0.6;
    pool.push([F, w]);
  }
  if (!pool.length) return famIndex('dmg', 1);
  let r = Math.random() * pool.reduce((s, q) => s + q[1], 0), F = pool[0][0];
  for (const [G, w] of pool) { r -= w; if (r <= 0) { F = G; break; } }
  return famIndex(F.key, rollLevel(quality));
}
// what a gun's favourite old parts point at now (the bench shows what suits a gun): part keys, and elements as 'el:key'
export const favOf = (sg) => { const out = []; for (const n of (sg && sg.fav) || []) { const k = OLD_PART[n]; if (k && !out.includes(k)) out.push(k); } return out; };
