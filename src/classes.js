// Classes, and how the upgrade pool is split.
//   * buffs: come from chests and bosses. Class-weighted: perks that suit your class turn up more often, ones that
//     don't turn up less, and each class has perks nobody else can find.
//   * gun modifiers: come only from the workbench and live on one gun. Anything that changes how a gun behaves
//     (extra projectiles, pierce, on-hit effects, reload tricks, alt-fire) is in this pool.
import './cores.js';
import { buildOf, countBuilds } from './builds.js';
import { DATA, RARITIES, rarityIndex } from './data.js';
import { Meta } from './meta.js';
import { COOL } from './cooldowns.js';

export const CLASSES = [
  // The Gunner (NOTES 115): the class every player starts as. No F ability: four spells on 1 to 4 instead, opened as the
  // class levels (spells.js CLASS_SPELLS), and a passive: every 2 spell power adds 1 damage to every shot.
  { id: 'gunner', name: 'Gunner', passive: 'Every shot deals 15 extra damage (split between the pellets of a shotgun). Spell damage raises it.', ability: '', short: '', cd: 0, hex: '#ffcd5a',
    blurb: 'Extra damage on every shot, a turret, and a gun in each hand.',
    kit: ['Spells on 1 to 4: Unload, Sentry, Imbue, Dual Wield (they open at class levels 1, 3, 5 and 8)', 'Hold Q - Concussive Blast: knocks enemies back', 'Grenades: Firebombs', 'Passive: every shot deals bonus damage, and spell damage raises it', 'Two guns. The Training Yard teaches other ways for every ability'],
    stats: [] },
  // The Mage (NOTES 154): the second class, open once level 5 is cleared. Guns like everyone, and four spells of its own on
  // 1 to 4 (spells.js CLASS_SPELLS.mage). Passive: every 2 shield is +1 spell power.
  { id: 'mage', name: 'Mage', passive: '+1% spell damage for every 2 shield you have.', ability: '', short: '', cd: 0, hex: '#b98cff',
    blurb: 'Fireballs, lightning, and a bubble that protects you.',
    kit: ['Spells on 1 to 4: Fireball, Arcane Bubble, Lightning Storm, Wild Magic (class levels 1, 3, 5 and 8)', 'Hold Q - Warping Blast: throws back what it does not kill', 'Grenades: Frost', 'Passive: every 2 shield gives +1% spell damage', 'Two guns. The Training Yard teaches other ways for every ability'],
    stats: [] },
  // (NOTES 215) The five older classes, brought into the same shape as the Gunner and the Mage: four spells of their own
  // on 1 to 4 that open as the class levels (spells.js CLASS_SPELLS), opened by clearing levels (meta.js CLASS_AT). Each
  // keeps its F ability and its numbers. What belonged to things the game no longer has (blades, the mystery box, the
  // workbench) is gone from them.
  { id: 'gunslinger', name: 'Gunslinger', passive: '+10% fire rate and +15% reload speed. You carry 3 guns.', ability: '', short: '', cd: 0,   /* (NOTES 307) no Deadeye: hold Q is Gilded Strike */ hex: '#ffcd5a',
    blurb: 'Carries 3 guns, and shoots and reloads faster.',
    kit: ['Spells on 1 to 4: Fan the Hammer, Ricochet Rounds, Quick Hands, High Noon (class levels 1, 3, 5 and 8)', 'Hold Q - Gilded Strike: dazes and marks enemies. Marked enemies take more damage from you', 'Three guns. +10% fire rate, +15% reload speed', 'Grenades: Frag'],
    stats: [['FireRate', 0.1], ['ReloadSpeed', 0.15]] },
  { id: 'brawler', name: 'Brawler', passive: '+20% damage to nearby enemies, +40 max health and +10 armor.', ability: 'Bull Rush', short: 'RUSH', cd: COOL.brawler.f, hex: '#ff6a4d',
    blurb: 'Fights up close, with more health and armor.',
    kit: ['Spells on 1 to 4: Haymaker, Whirlwind, Battle Cry, Bloodrage (class levels 1, 3, 5 and 8)', 'Hold Q - Bull Rush: a charge through a crowd; nothing can hurt you while you charge', '+20% damage to enemies close by, +40 max health, +10 armor', 'Bloodrage puts a katana in your hands: fire swings it, hold aim to wind up a heavy blow'],
    stats: [['CloseDamage', 0.2], ['MaxHealth', 40], ['Armor', 10]] },
  { id: 'engineer', name: 'Engineer', passive: '+15 armor. Your turret gets stronger with every Engineer level.', ability: 'Turret', short: 'TURRET', cd: COOL.engineer.f, hex: '#6ec8ff',
    blurb: 'Uses turrets, mines and drones.',
    kit: ['Spells on 1 to 4: Tesla Coil, Mine Field, Repair Drone, Orbital Ray (class levels 1, 3, 5 and 8)', 'Hold Q - a turret comes out of your back on a mechanical arm for a while and fires on whatever it sees. It gets stronger with your Engineer class level', '+15 armor', 'Grenades: Shock'],
    stats: [['Armor', 15]] },
  { id: 'sniper', name: 'Sniper', passive: '+40% headshot damage. Aimed shots deal 25% more damage and go through 3 more enemies. Headshot kills give back 1 round. Your Intervention gets stronger with every Sniper level.', ability: 'Fall Back', short: 'LEAP', cd: COOL.sniper.f, hex: '#8fe08f',
    blurb: 'Long range and headshots, with a grappling hook.',
    kit: ['Spells on 1 to 4: Grappling Hook, Vortex Rift, Clockwork Owl, Chopper Gunner (class levels 1, 3, 5 and 8)', 'Hold Q - Fall Back: leap back from where you aim and leave a cloud of smoke that slows enemies', 'Brings one gun and an Intervention. The Intervention gets 3% more damage and 3% more fire rate with every Sniper level', '+40% headshot damage. Aimed shots deal 25% more damage and go through 3 more enemies', 'Headshot kills with any gun put 1 round back in the magazine', 'Grenades: Frost'],
    stats: [['HeadshotDamage', 0.4]] },
  { id: 'bomber', name: 'Bomber', passive: '+25% explosion radius. You carry 6 grenades and find them twice as often.', ability: 'Satchel Charge', short: 'SATCHEL', cd: COOL.bomber.f, hex: '#ffa23a',
    blurb: 'Explosives, fire, and extra grenades.',
    kit: ['Spells on 1 to 4: Napalm, Cluster Payload, Mortar Barrage, Carpet Bomb (class levels 1, 3, 5 and 8)', 'Hold Q - Satchel Charge: a heavy bomb, no grenade needed', 'Carries 6 grenades (Cluster), starts with 4, and finds them twice as often', '+25% explosion radius'],
    stats: [['ExplosionRadius', 0.25]] },
];
export const classById = (id) => CLASSES.find((C) => C.id === id) || CLASSES[0];

// ---- tag every upgrade once
const GUN_STATS = ['Pierce', 'Multishot', 'Spread', 'MagSize', 'ReserveAmmo', 'AmmoSave', 'FireRate', 'ReloadSpeed', 'ExplosionRadius', 'Knockback',
  'AltLauncher', 'AltGravity', 'AltRail', 'AltBuck', 'ActiveReload', 'EchoShot', 'Ricochet', 'LastRounds', 'FirstShot', 'FullAuto', 'KillReload', 'SteadyAim', 'Shrapnel',
  'RampFire', 'DashReload', 'TapedMag', 'HotBarrel', 'PierceRamp', 'PierceSlow', 'FinalRound'];
const GUN_TRIGGERS = ['OnHit', 'OnReload', 'OnCrit', 'OnHeadshot'];
export const ALT_STATS = ['AltLauncher', 'AltGravity', 'AltRail', 'AltBuck'];
const FIT = {
  brawler: { stats: ['MaxHealth', 'Armor', 'Thorns', 'DashDamage', 'SlamDamage', 'Lifesteal', 'LowHealthDamage', 'HealthRegen', 'CloseDamage', 'HealthDamage', 'BlockChance', 'PlateArmor', 'KillHealth', 'HealBoost'], trig: ['OnHurt', 'OnMeleeKill'], fx: [], melee: true },
  sniper: { stats: ['HeadshotDamage', 'CritChance', 'CritDamage', 'BossDamage', 'EliteDamage', 'GrappleCooldown', 'AirDamage', 'Pierce', 'SteadyAim', 'FirstShot', 'AltRail', 'Spread', 'FarDamage', 'FullHealthDamage', 'CritHeal', 'EliteExecute', 'AirGuard'], trig: ['OnGrapple', 'OnHeadshot', 'OnCrit'], fx: [] },
  gunner: { stats: ['FireRate', 'ReloadSpeed', 'MagSize', 'Damage'], trig: [], fx: [] },
  mage: { stats: ['SpellPower', 'SpellHaste', 'ShieldRegen'], trig: [], fx: [] },
  gunslinger: { stats: ['FireRate', 'ReloadSpeed', 'MagSize', 'AmmoSave', 'Damage', 'SpeedDamage', 'MoveSpeed', 'Multishot', 'FullAuto', 'EchoShot', 'KillReload', 'ActiveReload', 'LastRounds', 'Ricochet', 'AltBuck', 'StreakDamage', 'HealthyDamage', 'DashGuard'], trig: ['OnReload', 'OnMultiKill'], fx: [] },
  bomber: { stats: ['ExplosionRadius', 'Knockback', 'AltLauncher', 'AltGravity', 'Shrapnel', 'StatusDamage'], trig: [], fx: ['Explode', 'Missile', 'Nova', 'Shockwave', 'Ignite'] },
  engineer: { stats: ['ProcChance', 'ReserveAmmo', 'Armor', 'PickupRange', 'ShieldRegen', 'Overheal', 'MoneyDamage', 'RoundMoney'], trig: ['Periodic', 'OnShieldBreak', 'OnPickup'], fx: ['Shield', 'Chain', 'Freeze'] },
};
for (const u of DATA.upgrades) {
  const names = u.mods.map((m) => m[0]), melee = names.some((n) => n.startsWith('Melee'));
  u.cls = (CLASSES.find((C) => C.name === u.insp) || {}).id || null;           // class perk: only that class is offered it
  u.gun = !!u.bench;   // the bench only tunes a gun's numbers now; everything that changes how a gun behaves comes out of chests with the rest
  u.alt = names.find((n) => ALT_STATS.includes(n)) || null; if (u.alt) u.cut = true;   // alternate fire was taken out, so nothing offers it
  u.grapple = u.trigger === 'OnGrapple' || (names.length > 0 && names.every((n) => n === 'GrappleCooldown'));   // only perks that do nothing without a hook
  u.fits = [];
  for (const id in FIT) { const F = FIT[id]; if ((F.melee && melee) || names.some((n) => F.stats.includes(n)) || F.trig.includes(u.trigger) || (u.fx && F.fx.includes(u.fx))) u.fits.push(id); }
}
// how likely this class is to be offered this upgrade, relative to a neutral one
export function classWeight(u, cls) {
  if (u.cls) return u.cls === cls ? 1.8 : 0;
  if (u.grapple && cls !== 'sniper') return 0;          // nobody else has a hook to improve
  // fewer plain numbers and fewer blade buffs for people who are not using a blade: what a chest offers should change how you play
  const dull = (u.plain ? 0.4 : 1) * (u.meleeOnly && cls !== 'brawler' ? 0.3 : 1);
  if (u.fits.includes(cls)) return 1.7 * dull;
  return (u.fits.length ? 0.6 : 1) * dull;
}
const pick = (pool) => { let t = 0; for (const p of pool) t += p[1]; let r = Math.random() * t; for (const p of pool) { r -= p[1]; if (r <= 0) return p[0]; } return pool.length ? pool[pool.length - 1][0] : -1; };

// Variety: a buff you already hold is far less likely to turn up again (each stack divides its odds), and the last
// dozen things offered are nearly ruled out, so two chests in a row do not hand you the same thing.
const RECENT = [];
// a buff of this rarity (falls to the tier below when that tier is spent)
export function rollBuff(rarity, stacks, cls) {
  const have = Array.isArray(stacks) ? countBuilds(stacks) : {};
  const hasAlt = Array.isArray(stacks) && stacks.some((n, i) => n > 0 && DATA.upgrades[i].alt);   // one alternate fire at a time   // a build you have started turns up more: a run should be able to commit
  for (let tier = rarity; tier >= 0; tier--) {
    const pool = [];
    DATA.upgrades.forEach((u, i) => { if (u.alt && !(stacks[i] > 0) && hasAlt) return; if (u.cut || u.gun || rarityIndex(u.rarity) !== tier || (stacks[i] || 0) >= u.stacks || Meta.upgradeLocked(u.name)) return; const b = buildOf(u), w = classWeight(u, cls) / (1 + 1.2 * (stacks[i] || 0)) * (RECENT.includes(i) ? 0.15 : 1) * (b ? 1 + 0.5 * Math.min(4, have[b] || 0) : 0.6); if (w > 0) pool.push([i, w]); });
    if (pool.length) { const got = pick(pool); RECENT.push(got); if (RECENT.length > 12) RECENT.shift(); return got; }
  }
  return -1;
}
// a modifier for one gun. `mods` is what that gun already has, W its weapon definition.
const RW = [12, 30, 28, 16, 7];   // the bench favours modifiers that change how a gun plays over plain numbers
export function rollGunMod(mods, W, cls, luck = 0) {
  { const bi = DATA.upgrades.findIndex((u) => u.bench); if (bi >= 0) return mods.length < 4 ? bi : -1; }
  const have = {}; for (const m of mods) have[m] = (have[m] || 0) + 1;
  const hasAlt = mods.some((m) => DATA.upgrades[m].alt), cont = W.mode === 'Beam' || W.mode === 'Flame';
  const pool = [];
  DATA.upgrades.forEach((u, i) => {
    if (!u.gun || (have[i] || 0) >= (u.rarity === 'Common' ? 1 : Math.min(u.stacks, 2)) || Meta.upgradeLocked(u.name)) return;
    if (u.alt && hasAlt) return;
    const names = u.mods.map((m) => m[0]);
    if (names.includes('FullAuto') && W.auto) return;
    if (cont && names.some((n) => ['EchoShot', 'FullAuto', 'FirstShot', 'LastRounds', 'SteadyAim', 'Ricochet', 'Multishot', 'ActiveReload', 'FinalRound', 'TapedMag', 'PierceRamp', 'PierceSlow'].includes(n))) return;
    if (names.includes('FinalRound') && W.mag < 3) return;
    if (names.includes('ExplosionRadius') && !(W.splash > 0)) return;
    if ((names.includes('FirstShot') && W.mag < 4) || (names.includes('LastRounds') && W.mag < 3)) return;   // magazine tricks need a magazine
    const ri = rarityIndex(u.rarity);
    pool.push([i, RW[ri] * (1 + 0.02 * Math.min(40, luck) * ri) * Math.max(0.4, classWeight(u, cls))]);
  });
  return pool.length ? pick(pool) : -1;
}
export const RARITY_NAME = RARITIES;
