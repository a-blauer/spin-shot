// The Descent's gun parts: sixteen families, each with three ranks. A part goes onto a gun; a second of the same
// family ranks it up (I, II, III) instead of taking another slot, so a gun carries a few things it does well. Picking
// one up fits it for you where it does the most good (cores.js placeFor, player.gainCore). Two elements at rank II on
// one gun wake their duo (with Compressor: Fusion), three wake a trio (with the Crucible): nothing is crafted.
// Plain numbers (damage, fire rate, magazine...) are not parts any more: each time a gun evolves you pick one of three
// tune-ups for it at the bench. Underneath every rank, combo and tune-up is an ordinary upgrade, so everything that
// reads stats and sets off effects already understands them; chests never offer them.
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
  M('Scrap Magnet', 'Common', '#9affc0', 'MAG', [['ScrapPick', 1]], 'Every part you pick up also gives 1 scrap', null, 3),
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


// ---- the families
// group: 0 elements (a status on hit; two or three wake a combo), 1 shot (what a round does), 2 tricks, 3 support.
// el: the element it counts as for combos. sym: whose drawing it uses. need: 'el' = only drops once a gun has an element.
export const GROUPS = [
  { name: 'Elements', hint: 'Put a status on what you hit. Two at rank II on one gun wake a duo.' },
  { name: 'Shot', hint: 'Change what each round does.' },
  { name: 'Tricks', hint: 'Set enemies up for the next hit.' },
  { name: 'Support', hint: 'Keep you and the gun going.' },
];
const R = (mods, proc, text) => ({ mods, proc, text });
export const FAMILIES = [
  { key: 'fire', name: 'Fire', group: 0, el: 'fire', hex: '#ff7a1a', sym: 'Incendiary', look: 'fire', short: 'Sets enemies on fire',
    blade: [[['MeleeBurn', 15]], 'Blade hits set enemies alight'],
    ranks: [R([], P('OnHit', 'Ignite', 0.2, 0.5), '20% chance to set the target on fire'),
      R([['Accelerant', 1]], P('OnHit', 'Ignite', 0.25, 0.5), '25% to set on fire, and a burning enemy spreads fire to anything touching it'),
      R([['Accelerant', 1], ['Pyre', 1]], P('OnHit', 'Ignite', 0.3, 0.5), '30% to set on fire, it spreads, and a burning enemy that dies bursts into flame')] },
  { key: 'frost', name: 'Frost', group: 0, el: 'ice', hex: '#7fd8ff', sym: 'Cryo Cell', look: 'frost', short: 'Chills and slows enemies',
    blade: [[['MeleeStun', 0.4]], 'Heavy swings stun for 0.4s'],
    ranks: [R([], P('OnHit', 'Freeze', 0.2, 0.5), '20% chance to chill and slow the target'),
      R([['BrittleCrit', 0.15]], P('OnHit', 'Freeze', 0.25, 0.5), '25% to chill, and +15% crit chance against chilled enemies'),
      R([['BrittleCrit', 0.15], ['Shatter', 1]], P('OnHit', 'Freeze', 0.3, 0.5), '30% to chill, +15% crit against chilled, and a chilled enemy that dies bursts, chilling everything near')] },
  { key: 'blood', name: 'Blood', group: 0, el: 'blood', hex: '#e0303a', sym: 'Serrated', look: 'blood', short: 'Makes enemies bleed',
    blade: [[['MeleeBleed', 0.2]], 'Blade hits make enemies bleed'],
    ranks: [R([], P('OnHit', 'Bleed', 0.2, 0.8), '20% chance to make the target bleed'),
      R([['WoundStagger', 1]], P('OnHit', 'Bleed', 0.25, 0.8), '25% to bleed, and hits on a bleeding enemy stagger it'),
      R([['WoundStagger', 1], ['Bloodburst', 1]], P('OnHit', 'Bleed', 0.3, 0.8), '30% to bleed, it staggers, and a bleeding enemy that dies sprays blood, making everything near bleed')] },
  { key: 'shock', name: 'Shock', group: 0, el: 'shock', hex: '#9a8cff', sym: 'Arc Coil', look: 'shock', short: 'Lightning jumps between enemies',
    blade: [[['MeleeShock', 0.2]], 'Blade hits can arc to an enemy nearby'],
    ranks: [R([], P('OnHit', 'Chain', 0.15, 0.4), '15% chance for lightning to jump to enemies nearby'),
      R([['Conductor', 1]], P('OnHit', 'Chain', 0.2, 0.4), '20% for lightning; it jumps once more and carries burn and bleed with it'),
      R([['Conductor', 1], ['StaticBuild', 1]], P('OnHit', 'Chain', 0.25, 0.4), '25% for lightning, it carries statuses, and every 8th hit on an enemy discharges into 3 more')] },
  { key: 'blast', name: 'Blast', group: 1, hex: '#ff5a3a', sym: 'Blast Cap', look: 'blast', short: 'Hits can explode',
    blade: [[['MeleeKnock', 0.4]], '+40% knockback'],
    ranks: [R([], P('OnHit', 'Explode', 0.1, 1.0), '10% chance for a hit to explode'),
      R([['Knockback', 0.3], ['BlastStun', 0.6]], P('OnHit', 'Explode', 0.13, 1.0), '13% to explode, and blasts knock ordinary enemies down'),
      R([['Knockback', 0.3], ['BlastStun', 0.6], ['Lodestone', 1]], P('OnHit', 'Explode', 0.16, 1.0), '16% to explode, knocks down, and every 4th hit on an enemy sets off a blast in it')] },
  { key: 'split', name: 'Split', group: 1, hex: '#ffd24d', sym: 'Split Barrel', look: 'barrel', short: 'More projectiles',
    blade: [[['MeleeArc', 0.15]], '+15% wider swing'],
    ranks: [R([['Multishot', 1], ['Spread', 0.12]], null, '+1 projectile at half damage'),
      R([['Multishot', 1], ['Spread', 0.12], ['Splitter', 1]], null, '+1 projectile, and a shot that kills splits into 2 seekers'),
      R([['Multishot', 2], ['Spread', 0.2], ['Splitter', 1], ['Grapeshot', 0.12]], null, '+2 projectiles, kills split, and 12% of hits burst into shards')] },
  { key: 'pierce', name: 'Pierce', group: 1, hex: '#e8eef5', sym: 'Piercing Tip', look: 'needle', short: 'Shots go through enemies',
    blade: [[['MeleeCleave', 1]], 'Each swing hits 1 more enemy'],
    ranks: [R([['Pierce', 1]], null, 'Shots pass through 1 more enemy'),
      R([['Pierce', 2]], null, 'Shots pass through 2 more enemies'),
      R([['Pierce', 3], ['PierceRamp', 0.2]], null, 'Through 3 more, and 20% harder for each one passed')] },
  { key: 'bounce', name: 'Bounce', group: 1, hex: '#cfd6de', sym: 'Ricochet', look: 'chrome', short: 'Shots bounce to more enemies',
    blade: [[['MeleeRange', 0.08]], '+8% reach'],
    ranks: [R([['Ricochet', 1]], null, 'Shots bounce to 1 more enemy'),
      R([['Ricochet', 1], ['BankShot', 1]], null, 'Bounce to 1 more, and a shot that hits a wall bounces to the nearest enemy'),
      R([['Ricochet', 2], ['BankShot', 1]], null, 'Bounce to 2 more, and off walls')] },
  { key: 'mark', name: 'Mark', group: 2, hex: '#ff4a6a', sym: 'Death Mark', look: 'scope', short: 'Marked enemies take more damage', unlock: true,
    blade: [[['MeleeExecute', 0.05]], 'Finishes off enemies below 5% health'],
    ranks: [R([['MarkHit', 0.1]], null, '10% chance to mark the target: it takes 25% more damage from you for 4s'),
      R([['MarkHit', 0.15], ['EchoHit', 0.5]], null, '15% to mark, and every 6th hit on the same enemy rings again for 50%'),
      R([['MarkHit', 0.2], ['EchoHit', 0.75]], null, '20% to mark, and every 6th hit rings again for 75%')] },
  { key: 'bind', name: 'Bind', group: 2, hex: '#c0e0ff', sym: 'Tether', look: 'shock', short: 'Ties enemies together', unlock: true,
    blade: [[['MeleeGuard', 0.1]], 'Take 10% less damage for 2s after a swing lands'],
    ranks: [R([['Tether', 0.25]], null, 'Hits tie the target to the nearest enemy for 3s: each takes 25% of what the other takes'),
      R([['Tether', 0.25]], P('OnHit', 'Undertow', 0.08, 0), 'Ties at 25%, and 8% chance to drag enemies nearby onto the target'),
      R([['Tether', 0.4]], P('OnHit', 'Undertow', 0.12, 0), 'Ties at 40%, and 12% chance to drag enemies onto it')] },
  { key: 'pin', name: 'Pin', group: 2, hex: '#b0b8c8', sym: 'Pinning Bolt', look: 'needle', short: 'Pins enemies to walls', unlock: true,
    blade: [[['MeleeHeavy', 0.15]], '+15% damage on heavy swings'],
    ranks: [R([['PinBolt', 1]], null, 'Hits on an enemy close to a wall pin it there for 0.8s'),
      R([['PinBolt', 1], ['HollowCharge', 0.35]], null, 'Pins, and hits on a stunned or pinned enemy burst for 35% around it'),
      R([['PinBolt', 1.5], ['HollowCharge', 0.6]], null, 'Pins for 1.2s, and the burst is 60%')] },
  { key: 'afflict', name: 'Affliction', group: 2, hex: '#c9a0ff', sym: 'Lingering', look: 'vial', short: 'Makes statuses stronger', unlock: true, need: 'el',
    blade: [[['MeleeCrit', 0.08]], '+8% crit chance with the blade'],
    ranks: [R([['StatusTime', 0.5]], null, 'Statuses this gun puts on last 50% longer'),
      R([['StatusTime', 0.5], ['HeatSink', 0.2]], null, 'Statuses last 50% longer, and each one takes 0.2s off your class ability'),
      R([['StatusTime', 0.5], ['HeatSink', 0.2], ['Contagion', 1]], null, 'Longer statuses, quicker ability, and an enemy that dies with a status passes it on')] },
  { key: 'leech', name: 'Leech', group: 3, hex: '#c8306a', sym: 'Leech Rounds', look: 'vial', short: 'Heals you as you deal damage',
    blade: [[['MeleeLifesteal', 0.02]], 'Heal for 2% of blade damage'],
    ranks: [R([['Lifesteal', 0.02]], null, 'Heal for 2% of the damage you deal'),
      R([['Lifesteal', 0.035]], null, 'Heal for 3.5% of the damage you deal'),
      R([['Lifesteal', 0.05]], null, 'Heal for 5% of the damage you deal')] },
  { key: 'holster', name: 'Holster', group: 3, hex: '#c8b088', sym: 'Holster Loader', look: 'tape', short: 'Rewards swapping guns', unlock: true,
    blade: [[['MeleeSpeed', 0.1]], '+10% swing speed'],
    ranks: [R([['HolsterReload', 1]], null, 'This gun reloads itself while it is holstered'),
      R([['HolsterReload', 1], ['SwapGuard', 1]], null, 'Reloads holstered, and swapping to it gives a second of 50% less damage'),
      R([['HolsterReload', 1], ['SwapGuard', 1], ['SwapReload', 1]], null, 'Reloads holstered, guards the swap, and +20% damage for 2s after swapping to it')] },
  { key: 'salvage', name: 'Salvage', group: 3, hex: '#9affc0', sym: 'Salvage Rounds', look: 'belt', short: 'Earns scrap for the machines', unlock: true,
    blade: [[['MeleeAmmo', 0.2]], 'Blade hits put ammo back in your gun'],
    ranks: [R([['Salvage', 0.1]], null, 'Kills with this gun have a 10% chance to give 1 scrap'),
      R([['Salvage', 0.15], ['ScrapPick', 1]], null, '15% chance of scrap on a kill, and every part you pick up gives 1 scrap'),
      R([['Salvage', 0.2], ['ScrapPick', 2]], null, '20% chance of scrap on a kill, and parts give 2 scrap')] },
  { key: 'whet', name: 'Whetstone', group: 3, hex: '#ff73d9', sym: 'Whetstone', look: 'gold', short: 'The gun evolves sooner',
    blade: [[['BladeHone', 0.25]], 'The blade hones 25% faster'],
    ranks: [R([['EvolveSpeed', 0.25]], null, 'This gun evolves 25% faster'),
      R([['EvolveSpeed', 0.4], ['Catalyst', 1]], null, 'Evolves 40% faster, and kills on enemies with 2 or more statuses count double'),
      R([['EvolveSpeed', 0.6], ['Catalyst', 1]], null, 'Evolves 60% faster, and those kills count double')] },
];
export const FAM = Object.fromEntries(FAMILIES.map((F) => [F.key, F]));
export const RANK_NAME = ['', 'I', 'II', 'III'];
// the old parts, by name: which family or tune-up each became (old saves, gun favourites, unlock lists)
export const OLD_PART = {
  Incendiary: 'fire', Accelerant: 'fire', 'Cryo Cell': 'frost', 'Brittle Rounds': 'frost', Shatter: 'frost', Serrated: 'blood', 'Open Wound': 'blood',
  'Arc Coil': 'shock', Conductor: 'shock', 'Static Build': 'shock', 'Blast Cap': 'blast', Concussive: 'blast', Lodestone: 'blast', 'Split Barrel': 'split',
  Splitter: 'split', Grapeshot: 'split', 'Piercing Tip': 'pierce', Ricochet: 'bounce', 'Bank Shot': 'bounce', 'Death Mark': 'mark', 'Echo Chamber': 'mark',
  Tether: 'bind', Undertow: 'bind', 'Pinning Bolt': 'pin', 'Hollow Charge': 'pin', Lingering: 'afflict', 'Heat Sink': 'afflict', Contagion: 'afflict',
  'Leech Rounds': 'leech', 'Holster Loader': 'holster', 'Salvage Rounds': 'salvage', Whetstone: 'whet', Catalyst: 'whet',
  'Heavy Rounds': 't:dmg', 'Rapid Bolt': 't:rof', 'Extended Mag': 't:mag', 'Quick Hands': 't:rld', 'Keen Sight': 't:crt', 'Hollow Tip': 't:crx',
  'Marksman Scope': 't:hed', 'Feed Loop': 't:amo', 'Steady Barrel': 't:std',
};

// ---- tune-ups: one of three, picked at the bench each time a gun evolves (the plain numbers the old parts gave)
export const TUNES = [
  { key: 'dmg', name: 'Heavy Rounds', hex: '#ffb057', sym: 'Heavy Rounds', look: 'brake', mods: [['Damage', 0.15]], desc: '+15% damage' },
  { key: 'rof', name: 'Rapid Bolt', hex: '#6fd6ff', sym: 'Rapid Bolt', look: 'fins', mods: [['FireRate', 0.12]], desc: '+12% fire rate' },
  { key: 'mag', name: 'Extended Mag', hex: '#b9c2cc', sym: 'Extended Mag', look: 'mag', mods: [['MagSize', 0.25]], desc: '+25% magazine' },
  { key: 'rld', name: 'Quick Hands', hex: '#ffe36a', sym: 'Quick Hands', look: 'tape', mods: [['ReloadSpeed', 0.2]], desc: '+20% reload speed' },
  { key: 'crt', name: 'Keen Sight', hex: '#ff6a6a', sym: 'Keen Sight', look: 'dot', mods: [['CritChance', 0.08]], desc: '+8% crit chance' },
  { key: 'crx', name: 'Hollow Tip', hex: '#ff4d8a', sym: 'Hollow Tip', look: 'tip', mods: [['CritDamage', 0.3]], desc: '+30% crit damage' },
  { key: 'hed', name: 'Marksman Scope', hex: '#9ad0ff', sym: 'Marksman Scope', look: 'scope', mods: [['HeadshotDamage', 0.25]], desc: '+25% headshot damage' },
  { key: 'amo', name: 'Feed Loop', hex: '#8fe08a', sym: 'Feed Loop', look: 'belt', mods: [['AmmoSave', 0.1]], desc: '10% of shots cost no ammo' },
  { key: 'std', name: 'Steady Barrel', hex: '#d8d0c0', sym: 'Steady Barrel', look: 'barrel', mods: [['Spread', 0.25]], desc: '25% tighter spread' },
];

// ---- combos: they wake on their own when a gun carries the elements (no crafting)
// a duo: two elements both at rank II or better on one gun, with Compressor: Fusion. A trio: three, with the Crucible
// (and that trio earned). A gun wakes one combo: its trio if it can, else its strongest duo.
export const ELEMENTS = ['fire', 'ice', 'blood', 'shock'];
export const EL_FAM = { fire: 'fire', ice: 'frost', blood: 'blood', shock: 'shock' };
export const FUSIONS = [
  { a: 'fire', b: 'ice', name: 'Steam Vent', hex: '#e8e4ff', glyph: 'STM', desc: '20% chance on hit: a cloud of scalding steam bursts from the target, burning and slowing everything in it for 3 seconds' },
  { a: 'fire', b: 'shock', name: 'Plasma Arc', hex: '#ff9a3a', glyph: 'PLS', desc: '20% chance on hit: lightning leaps to 3 enemies nearby and sets each of them alight' },
  { a: 'fire', b: 'blood', name: 'Boiling Blood', hex: '#ff4a2a', glyph: 'BOL', desc: '20% chance to burn and bleed the target. If it dies within 4 seconds it bursts, setting everything near it alight' },
  { a: 'ice', b: 'shock', name: 'Storm Cloud', hex: '#8ab8ff', glyph: 'STR', desc: '20% chance on hit: a storm cloud hangs over the target for 4 seconds, chilling everything under it and striking it with lightning' },
  { a: 'ice', b: 'blood', name: 'Black Ice', hex: '#9ad8e8', glyph: 'BLK', desc: '20% chance to bleed and chill the target. Chilled, it bleeds twice as fast, and when it dies it shatters and chills what is near' },
  { a: 'shock', b: 'blood', name: 'Hemorrhage', hex: '#d0306a', glyph: 'HEM', desc: '20% chance on hit: lightning arcs to 2 enemies nearby, and everything it touches bleeds' },
];
export const TRIOS = [
  { els: ['fire', 'ice', 'shock'], name: 'Tempest', hex: '#ffd08a', glyph: 'TMP', need: 'Hardened', desc: '20% chance on hit: a storm hangs over the target for 4 seconds, burning, chilling and striking everything under it' },
  { els: ['fire', 'ice', 'blood'], name: 'Thermal Shock', hex: '#ff9ad0', glyph: 'THS', need: 'Fully Evolved', desc: '20% chance to burn, chill and bleed the target; when it dies it bursts and does all three to everything near' },
  { els: ['fire', 'blood', 'shock'], name: 'Bloodstorm', hex: '#ff6a5a', glyph: 'BST', need: 'Boss Hunter', desc: '20% chance on hit: lightning leaps to 4 enemies, setting each alight and making it bleed' },
  { els: ['ice', 'blood', 'shock'], name: 'Black Lightning', hex: '#a8b8ff', glyph: 'BLT', need: 'Exterminator', desc: '20% chance on hit: lightning leaps to 3 enemies, chilling each and making it bleed twice as fast' },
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

for (const F of FAMILIES) CORE_SYM[F.name] = CORE_SYM[F.sym] || '';
for (const T of TUNES) CORE_SYM[T.name] = CORE_SYM[T.sym] || '';
{ const E = { fire: 'Incendiary', ice: 'Cryo Cell', blood: 'Serrated', shock: 'Arc Coil' };
  for (const F of FUSIONS) CORE_SYM[F.name] = `<g transform="translate(0 4) scale(.62)">${CORE_SYM[E[F.a]]}</g><g transform="translate(9.1 4) scale(.62)">${CORE_SYM[E[F.b]]}</g>`;
  for (const T of TRIOS) CORE_SYM[T.name] = `<g transform="translate(3.6 0) scale(.6)">${CORE_SYM[E[T.els[0]]]}</g><g transform="translate(0 9.6) scale(.6)">${CORE_SYM[E[T.els[1]]]}</g><g transform="translate(9.6 9.6) scale(.6)">${CORE_SYM[E[T.els[2]]]}</g>`; }
// a part's drawing: a family rank draws its family, a combo its elements, a tune-up its old part
export const coreSvg = (d, ink = '#14100e') => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" style="color:${ink};--c:${d.hex}">${CORE_SYM[d.fam ? FAM[d.fam].name : d.name] || ''}</svg>`;

// ---- into the upgrade table
export const CORE0 = DATA.upgrades.length;
export const CORE_DEFS = [];
const RAR = ['Common', 'Uncommon', 'Rare'];
const scaleNum = (v, k) => String(Math.round(v * k * 100) / 100);
const scaleText = (t, k) => t.replace(/(\d+(?:\.\d+)?)/g, (m) => scaleNum(parseFloat(m), k));
for (const F of FAMILIES) F.ranks.forEach((Rk, r) => CORE_DEFS.push({ name: `${F.name} ${RANK_NAME[r + 1]}`, fam: F.key, rank: r + 1, rarity: RAR[r], hex: F.hex, glyph: F.name.slice(0, 3).toUpperCase(), mods: Rk.mods, desc: Rk.text, look: F.look, kind: 'gun', ...(Rk.proc || {}) }));
for (const F of FUSIONS) CORE_DEFS.push({ name: F.name, rarity: 'Epic', hex: F.hex, glyph: F.glyph, mods: [], desc: F.desc, look: 'fuse', kind: 'combo', fuse: F.a + '+' + F.b, els: [F.a, F.b], noDrop: true, ...P('OnHit', 'Fuse', 0.2, 0.5) });
for (const T of TRIOS) CORE_DEFS.push({ name: T.name, rarity: 'Epic', hex: T.hex, glyph: T.glyph, mods: [], desc: T.desc, look: 'fuse', kind: 'combo', fuse: T.els.join('+'), els: T.els, trio: true, need: T.need, noDrop: true, ...P('OnHit', 'Fuse', 0.2, 0.5) });
for (const T of TUNES) CORE_DEFS.push({ name: T.name, tune: T.key, rarity: 'Common', hex: T.hex, glyph: T.key.toUpperCase(), mods: T.mods, desc: T.desc, look: T.look, kind: 'tune', noDrop: true });
for (const d of ME_DEFS) CORE_DEFS.push(d);
for (const d of CORE_DEFS) DATA.upgrades.push({ stacks: 99, trigger: null, fx: null, chance: 0, mag: 0, cd: 0, insp: '', suit: 'None', ...d, core: true, cut: true });
export const isCore = (i) => i >= CORE0 && i < CORE0 + CORE_DEFS.length;
export const coreKind = (i) => (isCore(i) ? DATA.upgrades[i].kind : null);
export const famOf = (u) => { const U = DATA.upgrades[u]; return U && U.fam ? FAM[U.fam] : null; };
export const rankOf = (u) => { const U = DATA.upgrades[u]; return (U && U.rank) || 0; };
const FAM_I = {}; CORE_DEFS.forEach((d, k) => { if (d.fam) FAM_I[d.fam + d.rank] = CORE0 + k; });
export const famIndex = (key, rank) => FAM_I[key + Math.max(1, Math.min(3, rank))];
export const comboIndex = (name) => { const k = CORE_DEFS.findIndex((d) => d.kind === 'combo' && d.name === name); return k < 0 ? -1 : CORE0 + k; };
export const tuneIndex = (key) => { const k = CORE_DEFS.findIndex((d) => d.tune === key); return k < 0 ? -1 : CORE0 + k; };
// the rank stands in for the old rarity wherever the game still asks for one (colours, scrap)
export const coreTier = (i) => Math.max(0, rankOf(i) - 1);
// the blade reads a family as what it would do to an edge; rank II is half again, III twice
export const BLADE = {};
for (const F of FAMILIES) for (let r = 1; r <= 3; r++) { const k = [1, 1.5, 2][r - 1], [m, t] = F.blade; BLADE[`${F.name} ${RANK_NAME[r]}`] = [m.map(([s, v]) => [s, s === 'MeleeCleave' ? Math.ceil(v * k) : v * k]), r === 1 ? t : scaleText(t, k)]; }

// ---- what a gun's parts wake. cores: the gun's part indices. Returns { el: {fire: 2, ...}, combo: index or -1, why }
// why: what is missing for the next combo, in a few plain words, or ''
export function comboFor(cores, machineOn) {
  const el = {}; for (const u of cores || []) { const F = famOf(u); if (F && F.el) el[F.el] = Math.max(el[F.el] || 0, rankOf(u)); }
  const ready = ELEMENTS.filter((e) => el[e] >= 2), byRank = (a, b) => (el[b] || 0) - (el[a] || 0);
  if (ready.length >= 3 && machineOn('crucible')) {
    const T = TRIOS.filter((T) => T.els.every((e) => ready.includes(e)) && !Meta.upgradeLocked(T.name)).sort((A, B) => B.els.reduce((s, e) => s + el[e], 0) - A.els.reduce((s, e) => s + el[e], 0))[0];
    if (T) return { el, combo: comboIndex(T.name), why: '' };
  }
  if (ready.length >= 2 && machineOn('fusion')) {
    const pairs = []; for (let i = 0; i < ready.length; i++) for (let j = i + 1; j < ready.length; j++) pairs.push([ready[i], ready[j]]);
    pairs.sort((p, q) => el[q[0]] + el[q[1]] - el[p[0]] - el[p[1]]);
    const [a, b] = pairs[0], F = FUSIONS.find((F) => (F.a === a && F.b === b) || (F.a === b && F.b === a));
    return { el, combo: comboIndex(F.name), why: ready.length >= 3 ? (machineOn('crucible') ? '' : 'A third element wakes a trio with Compressor: Crucible') : '' };
  }
  const have = ELEMENTS.filter((e) => el[e] > 0).sort(byRank);
  let why = '';
  if (have.length >= 2 && !machineOn('fusion')) why = 'Two elements at rank II wake a duo once you have Compressor: Fusion';
  else if (have.length >= 2) why = `Rank ${have.filter((e) => el[e] < 2).map((e) => FAM[EL_FAM[e]].name).join(' and ')} up to II to wake their duo`;
  else if (have.length === 1) why = 'A second element at rank II on this gun wakes a duo';
  return { el, combo: -1, why };
}

// ---- what drops. quality 0..3 (rank and file .. boss): the chance it comes at rank II. The first part of a run is
// always an element; Affliction only once a gun carries an element; what is already on your guns comes up more
// (to rank it up); what is maxed everywhere comes up less; nothing locked, nothing struck from the run.
export function rollPart(p, quality = 0) {
  const where = {}; const guns = (p.weapons || []).filter((S) => S && S.cores);
  for (const S of guns) for (const u of S.cores) { const F = famOf(u); if (F) where[F.key] = Math.max(where[F.key] || 0, rankOf(u)); }
  for (const k in p.coreInv || {}) { const F = famOf(+k); if (F && p.coreInv[k] > 0) where[F.key] = Math.max(where[F.key] || 0, rankOf(+k)); }
  const hasEl = FAMILIES.some((F) => F.el && where[F.key]), first = !(p.partsSeen > 0), ban = p.banFams || null;
  const pool = [];
  for (const F of FAMILIES) {
    if (Meta.upgradeLocked(F.name) || (ban && ban.has(F.key))) continue;
    if (first && !F.el) continue;
    if (F.need === 'el' && !hasEl) continue;
    let w = F.group === 0 ? 1.4 : 1;
    if (where[F.key] === 3) w *= 0.35; else if (where[F.key]) w *= 2.4;
    pool.push([F, w]);
  }
  if (!pool.length) return famIndex('fire', 1);
  let r = Math.random() * pool.reduce((s, q) => s + q[1], 0), F = pool[0][0];
  for (const [G, w] of pool) { r -= w; if (r <= 0) { F = G; break; } }
  return famIndex(F.key, Math.random() < [0, 0.1, 0.25, 0.4][Math.max(0, Math.min(3, quality))] ? 2 : 1);
}
// the old roll, for whatever still asks for one: a family part of the given quality
export const rollCore = (cap) => famIndex(FAMILIES[Math.floor(Math.random() * FAMILIES.length)].key, cap >= 3 && Math.random() < 0.4 ? 2 : 1);
// where a gun's favourite old parts went (the bench shows what suits a gun)
export const favOf = (sg) => { const out = []; for (const n of (sg && sg.fav) || []) { const k = OLD_PART[n]; if (k && !out.includes(k)) out.push(k); } return out; };
