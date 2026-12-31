// Game tables and the formulas that drive them (port of DMHData).
import content from './content.json';
import { GUN_ML, RAR_ORDER, GUN_RAR, RAR_INK } from './rarity.js';
export { GUN_ML, RAR_ORDER, RAR_INK };

export const DATA = content;
// The gun roster (NOTES 168): these are out of the game. They keep their place in the list (saves and the net protocol
// name guns by their index) but are never offered, owned or shown.
export const GUNS_OUT = new Set(['Whaler', 'Tin Star', 'Back-Alley', "Hornet's Nest", 'Lawman AR', 'Widowmaker', 'Railroad Spike', 'Fireworks Finale', 'Frostbite Beam', 'Lariat', 'Barn Door', 'One-Armed Bandit', 'Homing Pigeon', 'High Striker', "Dead Man's Hand", 'Hocus Pocus', 'Tumbleweed', 'Live Wire', 'Bullwhip', 'Tilt', 'Sawbones', 'Calliope', 'Hall of Mirrors', 'Wrecking Ball', 'Jack-in-the-Box', 'Poltergeist', 'Bear Trap']);   // (NOTES 541: the Bear Trap)
for (const w of DATA.weapons) { w.rarity = 'Common'; w.out = GUNS_OUT.has(w.name); for (const r in GUN_RAR) if (GUN_RAR[r][w.name]) { w.rarity = r; w.dmg = Math.round(w.dmg * GUN_RAR[r][w.name] * 10) / 10; } }
export const gunMl = (W) => (W && !W.legend && GUN_ML[W.name]) || 0;   // the mastery level it takes for this gun to turn up
// (NOTES 303) a legendary gun is a gun of its own: 'Legendary Copperhead' beside the Copperhead, with its own level, mods
// and keystone. Every one is added here, always in the same order, so the list's indexes (saves, the net protocol) agree
// between players whatever they own. `legendOf` names the gun it is built from: its model, its feel and its special.
export const LEGEND_BASES = ['Copperhead', 'Saloon Six', 'Sidewinders', 'Quarter Horse', 'Lawman', 'Intervention', 'William Tell', 'Sawbuck', 'Homesteader', 'Stampede', 'Rustler', 'Iron Mule', 'Thresher', 'Gusher',
  'Dynamite Dan', 'Boomtown', 'Bear Trap', 'Tesla Coil', 'Thunderhead', "Will-o'-Wisp", 'Hellfire Hose', 'Buzzsaw', 'Fan of Knives', 'Come-Back Kid', 'Loaded Dice', 'Whaler', 'Old Faithful',
  'Long Rider', "Dragon's Breath", 'Triple Crown', 'Surveyor', 'Mammoth', 'Chatterbox', 'Blunderbuss', 'Doorknocker', 'Carpenter', 'Windfall', 'Thumper'];   // (NOTES 431)
export const legendName = (base) => 'Legendary ' + base, LEGEND_DMG = 1.75;   // (NOTES 568) what turning a gun legendary does to its damage
export const gunKey = (W) => (W && (W.legendOf || W.name)) || '';   // the gun a gun is built from (a legendary's plain gun, or itself)
for (const b of LEGEND_BASES) { const w = DATA.weapons.find((q) => q.name === b); if (!w || DATA.weapons.some((q) => q.name === legendName(b))) continue; const L = JSON.parse(JSON.stringify(w)); L.name = legendName(b); L.legendOf = b; L.legend = true; L.rarity = 'Legendary'; L.dmg = Math.round(L.dmg * LEGEND_DMG * 10) / 10; if (L.burn) L.burn *= LEGEND_DMG; DATA.weapons.push(L); }
// buffs retired for doing the same job as another one. They keep their slot (saves and the net protocol index
// upgrades by position) but are never offered again.
const CUT = new Set(["Twin Mount", "Remote Detonator", "Coin Purse", "Paymaster", "Tax Collector", "Trade License", "Tyrant's Purse", "Master Key", "Surgeon's Kit", "Vampire Fang", "Trophy Rack", "Titan's Belt", "Hard Hat", "Second Skin", "Iron Lung", "Barrier Coil", "Close Quarters", "Sharpshooter's Creed", "Hot Streak", "High Ground", "Featherfall", "Wind Chime", "Cowboy Spurs", "Dash Blades", "Fuel Cell", "Wind Walker", "Tailwind Ribbon", "Rattlesnake Skin", "Momentum Core", "Vulture's Due", "Bounty Poster", "Wisp Jar", "Brass Knuckles", "Reaper's Whetstone", "Warlord's Banner", "Lead Weight", "Fencer's Glove", "Wide Swing", "Iron Curtain", "Powder Charge", "Reel Spring", "Grapple Shock", "Eagle Eye", "Haymaker", "Deep Pockets", "Tri-Tip", "Hex Bullets", "Sticky Dynamite", "Chain Reaction", "Avalanche", "Loose Wire", "Air Supremacy", "Hermes' Wings", "Massacre", "Cursed Coin", "Death Warrant", "Apex Predator", "Predator", "Opportunist", "Spotter's Scope", "Thick Skull", "Tool Belt", "Iron Gut", "Gun Belt", "Dead Aim", "Light Pack", "Knuckle Wraps", "Vanguard", "Split Rounds", "Overflow Rounds", "Hangman's Mask", "Overwatch", "Bigger Boom", "Spring Heels", "Thunderclap Boots", "Mantle Spikes", "Colossus"]);
for (const u of DATA.upgrades) { u.cut = CUT.has(u.name); u.plain = !u.trigger && /^([+\-\u2212]\d[^.]*\.\s*)+$/.test((u.desc || '') + ' '); u.meleeOnly = !u.cls && /melee|heavy blow|swing/i.test(u.desc || ''); }
// Money is kept in tenths so small payouts still add up; everything the player sees is shown divided by ten.
export const cash = (x) => Math.max(0, Math.round((+x || 0) / 10)).toLocaleString();
export const cost10 = (x) => Math.max(10, Math.round(x / 10) * 10);   // prices are whole numbers of what is shown
// economy guard: common stat sticks cap at 5 copies, uncommons at 4
for (const u of DATA.upgrades) { if (u.rarity === 'Common') u.stacks = Math.min(u.stacks, 5); else if (u.rarity === 'Uncommon') u.stacks = Math.min(u.stacks, 4); }
// Every upgrade belongs to a set (Iron, Blood, Gold, Wind). Owning 3 / 6 / 9 different upgrades of one set gives its bonus.
export const SUITS = ['Iron', 'Blood', 'Gold', 'Wind'];
export const SUIT_HEX = { Iron: '#c9c2d6', Blood: '#ff5a5a', Gold: '#ffd24d', Wind: '#7dff8a' };
export const SUIT_BONUS = { Iron: '+12% damage', Blood: '+30 max health, +1 regen', Gold: '+20% money', Wind: '+7% move speed, 15% faster dash' };
const H = ['MaxHealth', 'HealthRegen', 'Armor', 'Lifesteal', 'Thorns', 'Revives'], Dm = ['MoneyGain', 'LuckFind', 'CasinoDiscount', 'Interest', 'PickupRange'];
const Cl = ['MoveSpeed', 'JumpPower', 'ExtraJumps', 'DashCharges', 'DashCooldown', 'GrappleCooldown', 'WallRunTime', 'SlideBoost', 'AirControl', 'DashDamage', 'SlideDamage', 'AirDamage', 'SpeedDamage'];
for (const u of DATA.upgrades) {
  const m = u.mods.length ? u.mods[0][0] : null;
  if (m && H.includes(m) || ['Heal', 'Shield'].includes(u.fx)) u.suit = 'Blood';
  else if (m && Dm.includes(m) || ['Money', 'Clover'].includes(u.fx)) u.suit = 'Gold';
  else if (m && Cl.includes(m) || ['OnDash', 'OnSlide', 'OnGrapple', 'OnAirJump', 'OnWallRun', 'OnMantle'].includes(u.trigger) || u.fx === 'Haste') u.suit = 'Wind';
  else u.suit = 'Iron';
}
export const RARITIES = ['Common', 'Uncommon', 'Rare', 'Epic', 'Legendary', 'Cursed'];
export const RARITY_HEX = { Common: '#f2e8d5', Uncommon: '#9fd45c', Rare: '#62b8e0', Epic: '#ff7a4a', Legendary: '#ffc23a', Cursed: '#ff3b3b' };
export const rarityIndex = (r) => RARITIES.indexOf(r);

export const STATS = ['None', 'MaxHealth', 'HealthRegen', 'Armor', 'MoveSpeed', 'JumpPower', 'ExtraJumps', 'DashCharges', 'DashCooldown', 'GrappleCooldown',
  'WallRunTime', 'SlideBoost', 'AirControl', 'Damage', 'FireRate', 'ReloadSpeed', 'MagSize', 'ReserveAmmo', 'CritChance', 'CritDamage', 'HeadshotDamage',
  'Pierce', 'Multishot', 'Spread', 'ExplosionRadius', 'Knockback', 'AirDamage', 'SpeedDamage', 'SlideDamage', 'LowHealthDamage', 'BossDamage', 'EliteDamage',
  'MoneyGain', 'LuckFind', 'CasinoDiscount', 'Interest', 'Lifesteal', 'Thorns', 'SlamDamage', 'ProcChance', 'PickupRange', 'DashDamage', 'Revives', 'AmmoSave',
  'MeleeDamage', 'MeleeSpeed', 'MeleeRange', 'MeleeKnock', 'MeleeLifesteal', 'MeleeCleave', 'MeleeArc', 'MeleeBleed', 'MeleeMoney', 'MeleeCrit', 'MeleeBurn', 'MeleeShock', 'MeleeAmmo', 'MeleeDashReset', 'MeleeGuard', 'MeleeExecute', 'MeleeFrenzy',
  // gun modifiers (workbench) and class perks
  'AltLauncher', 'AltGravity', 'AltRail', 'AltBuck', 'ActiveReload', 'EchoShot', 'Ricochet', 'LastRounds', 'FirstShot', 'FullAuto', 'KillReload', 'SteadyAim', 'Shrapnel',
  'AbilityCooldown', 'AbilityPower', 'AbilityDuration', 'MeleeAbilityReset', 'RushGuard', 'TurretRate', 'TurretDamage', 'TurretCount', 'TurretShock', 'TurretAura', 'DeadeyeExtend', 'SwapReload', 'HeadMark', 'AdsCrit', 'GrenadeCap', 'BlastChain',
  // the second set of buffs: conditions (who, where, when), ways of not dying, and class perks that change an ability
  'FullHealthDamage', 'CloseDamage', 'FarDamage', 'StatusDamage', 'HealthyDamage', 'MoneyDamage', 'StreakDamage', 'HealthDamage', 'BlockChance', 'AirGuard', 'DashGuard', 'PlateArmor', 'HitCap',
  'SecondWind', 'HealBoost', 'Overheal', 'ShieldRegen', 'KillHealth', 'CritHeal', 'EliteExecute', 'ChestLuck', 'ChestRefund', 'RoundMoney', 'MeleeHeavy', 'MeleeStun', 'MeleeArmor',
  'SwapSpeed', 'DeadeyeCrit', 'DeadeyeReload', 'RushShield', 'HealthMelee', 'TurretRange', 'TurretBurn', 'TurretBlast', 'StillDamage', 'HeadCrit', 'HeadExecute', 'GrenadeDamage', 'BlastBurn', 'GrenadeSave', 'ClusterAll',
  // buffs that do something rather than add a number
  'LandShock', 'Quake', 'Glide', 'OpenerStun', 'PointBlank', 'AirKillJump', 'WeakPoint', 'HeadPop', 'LightBolt', 'Parry', 'BladeWave', 'WallCrit', 'LowBurn', 'CritStun', 'Trample', 'BlockShock', 'SpendNova', 'GoldKill',
  'RampFire', 'DashReload', 'TapedMag', 'HotBarrel', 'PierceRamp', 'PierceSlow', 'FinalRound',
  'HollowN', 'HeadStreak', 'CritFlash', 'EliteBlast', 'KillRush', 'KillTempo', 'Bulwark', 'SlideLaunch', 'EvolveSpeed', 'BladeHone',
  // the Descent's unlockable parts: status riders, handling, two-gun play, and body buffs that work with statuses and movement
  'StatusTime', 'Accelerant', 'BrittleCrit', 'WoundStagger', 'Contagion', 'Shatter', 'Conductor', 'BlastStun', 'HolsterReload', 'BankShot', 'Lodestone', 'Tether',
  'HeatSink', 'Splitter', 'Catalyst', 'Salvage', 'ChillGuard', 'BloodBank', 'HeatShield', 'GroundRod', 'FrostWake', 'EmberDash', 'SmokeStep', 'StaticLand',
  'RoomReserve', 'ReloadGuard', 'ScrapPick', 'ExtraSlot', 'Backlash', 'Decoy', 'KineticPlate', 'WallGuard', 'SwapGuard', 'LastStand', 'PartAmmo', 'Lantern',
  'Grapeshot', 'PinBolt', 'EchoHit', 'MarkHit', 'HollowCharge', 'StaticBuild',
  // riders on the parts and elements (cores.js)
  'Pyre', 'Bloodburst',
  // the parts rework: a chance added to the gun's element (Primer)
  'ElementChance',
  // what parts gain pressed into a pair at the Compressor (cores.js PRESS)
  'FreeCrit', 'KillElement', 'BounceDamage', 'EchoSplash', 'TetherSlow', 'WellStun', 'PinDamage', 'StunTime', 'ContagionTwo',
  // weapon mods (NOTES 114): projectile size and speed, how long effects last, a chance to heal on a kill
  'ProjSize', 'ProjSpeed', 'EffectDuration', 'KillHeal',
  // classes (NOTES 115): spell power, what class spells (and the Gunner's passive) scale with
  'SpellPower', 'ElemFire', 'ElemIce', 'ElemBlood', 'ElemShock', 'ElementDamage',
 // character mods (NOTES 117): a chance to dodge a hit
 'Evasion',
  // the Trainer's talents (NOTES 129): spell recharge, and the Gunner's own spells
  'SpellHaste', 'SentryTime', 'SentryDamage', 'ImbueBonus', 'UnloadTime',
  'AmmoDrops', 'GrenadeDrops', 'SpellCooldown', 'Weaken',
  // (NOTES 217) spell mods: the Mage's four spells and the Gunner's Sentry
  'FbSize', 'FbBurnTime', 'FbBurnPower', 'BubSize', 'BubDur', 'BubKnock', 'StormBounce', 'StormStun', 'WildDur', 'WildPower', 'TurFire', 'TurIce', 'TurBlood', 'TurShock',
  // (NOTES 261) element payoff mods
  'BurnDamage', 'BleedPower', 'ShockJumps', 'ShockPower',
  // (NOTES 262) character mods that work through your guns
  'QuickDraw', 'SpellSling', 'BloodRounds', 'HolsterMod', 'Adrenaline',
  // (NOTES 264) the conditional character mods, which grow with their condition
  'ProxDamage', 'RangeDamage', 'AltDamage', 'SpeedBonus', 'HurtDamage', 'StillBuild',
  // (NOTES 595) the Magpie Ring: how much more often loot drops
  'DropLuck'];

export const AFFIX = { Blazing: 0, Frozen: 1, Shielded: 2, Vampiric: 3, Splitting: 4, Hasted: 5, Armored: 6, Darting: 7, Gilded: 8, Volatile: 9 };
export const ENEMY_CREATURES = DATA.enemies.map((e) => e.model || e.art);   // the Blight's sculpted creature (art stays the key bosses look kinds up by)
export const BOSS_CREATURES = DATA.bosses.map((b) => b.model || b.art);

export const TONICS = [
  { name: 'Vigor Tonic', desc: '+25 max health', base: 1500, step: 600, max: 8 },
  { name: "Bull's Blood", desc: '+10% damage', base: 2000, step: 800, max: 8 },
  { name: 'Quicksilver', desc: '+8% move speed', base: 1500, step: 600, max: 5 },
  { name: 'Deadeye Draught', desc: '+6% crit chance', base: 1800, step: 700, max: 6 },
  { name: 'Steady Hands', desc: '+10% fire rate and reload speed', base: 2000, step: 800, max: 6 },
  { name: 'Iron Tonic', desc: '+8 armor', base: 1800, step: 700, max: 6 },
  { name: 'Mule Kick', desc: 'Carry a third weapon', base: 4000, step: 0, max: 1 },
  { name: 'Feather Fizz', desc: '+1 mid-air jump and +1 dash charge', base: 3500, step: 3000, max: 2 },
];
export const SYMBOLS = ['CHERRY', 'BELL', 'BAR', 'SEVEN', 'CROWN', 'CLOVER', 'SKULL'];
export const VAULT_COST = [5000, 10000, 20000];
export const PICKUP_NAMES = { Clover: 'Four-Leaf Clover', MaxAmmo: 'MAX AMMO', InstaKill: 'INSTA-KILL', DoublePoints: 'DOUBLE MONEY', Nuke: 'NUKE', FireSale: 'HALF PRICE', MoneyBag: 'Money Bag' };

const rand = Math.random;
export const randInt = (a, b) => a + Math.floor(rand() * (b - a + 1));
export const frandRange = (a, b) => a + rand() * (b - a);

export const luckMult = () => 1;   // luck is gone from the game; the rounds decide how good the loot is
// The mystery box: Uncommon 55%, Rare 30%, Epic 11%, Legendary 4% with no luck; about 20% Legendary at the cap.
// The mystery box gets better as the rounds go by: Uncommon 55 / Rare 30 / Epic 11 / Legendary 4 at the start, about
// 37 / 32 / 19 / 12 by round twenty.
export function rollBoxRarity(round) {
  const M = 1 + 0.025 * Math.min(24, Math.max(0, round || 0)), W = [16, 55, 30 * M, 11 * M * M, 4 * M * M * M];   // every gun you have unlocked can come out, the plain ones less often
  let r = rand() * (W[0] + W[1] + W[2] + W[3] + W[4]);
  for (let i = 0; i < 5; i++) { r -= W[i]; if (r <= 0) return i; }
  return 1;
}
export const luckRerollChance = (luck) => 1 - 1 / (1 + 0.06 * Math.max(0, luck));

export function rollRarity(luck, bias = 1) {
  const base = [55, 27, 12, 4.5, 1.5];
  const M = luckMult(luck) * Math.max(0.1, bias);
  const W = base.map((b, i) => b * Math.pow(M, i));
  const total = W.reduce((a, b) => a + b, 0);
  let r = rand() * total, acc = 0;
  for (let i = 0; i < 5; i++) { acc += W[i]; if (r <= acc) return i; }
  return 0;
}
import { Meta } from './meta.js';
export function rollUpgradeOfRarity(rarity, stacks) {
  let pool = [];
  for (let tier = rarity; tier >= 0 && pool.length === 0; tier--) {
    DATA.upgrades.forEach((u, i) => { if (!u.cut && rarityIndex(u.rarity) === tier && (stacks[i] || 0) < u.stacks && !Meta.upgradeLocked(u.name)) pool.push(i); });
    if (rarity === 5) break;
  }
  return pool.length ? pool[randInt(0, pool.length - 1)] : -1;
}
export function rollWeaponOfRarity(rarity, exA, exB) {   // guns have no rarity now (NOTES 168): any gun in the game you have unlocked
  const pool = [];
  for (let i = 0; i < DATA.weapons.length; i++) { const w = DATA.weapons[i]; if (i !== exA && i !== exB && !w.out && !w.cash && !w.legend && !Meta.gunLocked(w.name)) pool.push(i); }
  return pool.length ? pool[randInt(0, pool.length - 1)] : DATA.weapons.findIndex((w) => w.name === 'Copperhead');
}
// The level is 15 rounds. Difficulty formulas were written for 25, so they read an effective round that covers the same climb.
// Three difficulties. Nightmare is the game as it was tuned; Hard and Normal scale down from it.
//   hp: enemy health    slope: how fast rounds ramp (health, damage, tougher types)    count: enemies per round
//   alive: how many at once    dmg: damage you take    spawn: seconds between spawns (higher = slower)
export const DIFFS = [
  { name: 'Normal', hp: 0.8, slope: 1.0, count: 0.8, alive: 0.75, dmg: 0.65, spawn: 1.45, desc: 'Smaller hordes that hit for about two thirds and ramp up gently.' },
  { name: 'Hard', hp: 0.9, slope: 1.35, count: 0.9, alive: 0.88, dmg: 0.85, spawn: 1.2, desc: 'A real fight. Between the two.' },
  { name: 'Nightmare', hp: 1, slope: 1.7, count: 1, alive: 1, dmg: 1, spawn: 1, desc: 'Full hordes, full damage, the steepest climb.' },
];
// Challenge modifiers: handicaps a player switches on for extra renown. The ones in `f` bend the difficulty numbers;
// the others are read where they bite (money in addMoney, health in recompute).
// The Lectern's pages. Mother Inkcap reads one aloud and the run turns harder in that one way, and pays more in another.
//   f: what it does to the run; bf: what it pays (a factor on gold, renown, gun parts found, class points;
//   bossPart: gun parts every boss leaves besides; ap: ascension points added when the run's win ascends a gun)
export const MUTATORS = [
  { id: 'hides', name: 'Thick Hides', desc: 'Enemies have 50% more health.', boon: '+40% gold', f: { hp: 1.5 }, bf: { gold: 1.4 } },
  { id: 'blood', name: 'Bad Blood', desc: 'Everything hits you 50% harder.', boon: '+40% renown', f: { dmg: 1.5 }, bf: { renown: 1.4 } },
  { id: 'yard', name: 'The Whole Graveyard', desc: 'Bigger hordes, and more of them up at once.', boon: '+40% gun parts and buffs found', f: { count: 1.4, alive: 1.3 }, bf: { parts: 1.4 } },
  { id: 'climb', name: 'Steep Climb', desc: 'Every round gets harder faster.', boon: '+40% class points', f: { slope: 1.3 }, bf: { cls: 1.4 } },
  { id: 'purse', name: 'Short Purse', desc: 'You earn 40% less money in the run.', boon: 'a win that ascends a gun pays 1 more ascension point', money: 0.6, bf: { ap: 1 } },
  { id: 'jaw', name: 'Glass Jaw', desc: 'You have 40% less health.', boon: 'every boss leaves another gun part', health: 0.6, bf: { bossPart: 1 } },
];
let DF = DIFFS[2], dfi = 2, mutMask = 0, dailyBonus = 0;
const rebuildDiff = () => { DF = Object.assign({}, DIFFS[dfi]); MUTATORS.forEach((M, i) => { if ((mutMask >> i) & 1 && M.f) for (const k in M.f) DF[k] *= M.f[k]; }); };
const mutProd = (key) => MUTATORS.reduce((a, M, i) => a * ((mutMask >> i) & 1 && M[key] ? M[key] : 1), 1);
export const setDifficulty = (i) => { dfi = Math.max(0, Math.min(2, i | 0)); rebuildDiff(); };
export const setMutators = (mask, daily = 0) => { mutMask = (mask | 0) & ((1 << MUTATORS.length) - 1); dailyBonus = daily ? 0.5 : 0; rebuildDiff(); };
export const mutators = () => mutMask;
export const mutMoney = () => mutProd('money');
export const mutHealth = () => mutProd('health');
// what the pages read pay: factors multiply, bossPart and ap add
export const mutBoon = (key) => MUTATORS.reduce((a, M, i) => ((mutMask >> i) & 1 && M.bf && M.bf[key] != null ? (key === 'bossPart' || key === 'ap' ? a + M.bf[key] : a * M.bf[key]) : a), key === 'bossPart' || key === 'ap' ? 0 : 1);
export const mutXp = () => (1 + dailyBonus) * mutBoon('renown');
export const difficulty = () => dfi;
export const diff = () => DF;
export const effRound = (r) => 1 + (Math.max(1, r) - 1) * DF.slope;
// Health of a basic enemy. Raised across the board (Normal x1.9, Hard x1.6, Nightmare x1.4 on what it was): a starter
// pistol now takes three body shots in round one, and a horde is something you work through rather than wipe.
// (NOTES 602) past power 29 it climbs at 0.4 of that: the maps after 30 are given more power so that there are more enemies on them (35 to 42), and by a tenth a power their bosses had three to five times the King's health.
export const LATE = 29, lateRound = (r) => (r > LATE ? LATE + (r - LATE) * 0.4 : r);
export const zombieHealth = (r0) => { const r = effRound(lateRound(r0)); return 0.85 * DF.hp * (r < 10 ? 150 + 100 * (r - 1) : 950 * Math.pow(1.1, r - 9)); };
const oldCount = (x) => 1.05 * (x <= 5 ? 6 + (x - 1) * 4.5 : 24 + (x - 5) * 5);
// kill pay shrinks as the horde grows so a round is worth about what it was
export const payScale = (r) => Math.max(0.3, Math.min(2.2, oldCount(1 + (Math.max(1, r) - 1) * 1.25) / zombieCount(r)));   // what a round is worth climbs slowly, and the same on every difficulty   // a round pays the same on every difficulty: fewer enemies, more each
export const zombieCount = (r) => Math.round((14 + r * 5 + 0.35 * Math.pow(r, 2.35)) * DF.count);   // longer rounds from the start: 19 in round 1, 54 by round 5, 142 by 10, 292 in round 15 (Nightmare; Normal is 80% of that)  //   // a slow start: 11 in round 1, 34 by round 5, 107 by 10, 242 in round 15 (Nightmare)   // 15 in round 1, 65 by round 5, 178 by round 10, 345 in round 15
export const maxAlive = (r) => Math.max(8, Math.round(Math.min(64, 11 + r * 3.5) * DF.alive));
// The Descent's horde scaling (NOTES 106). The old way, a plain enemy's health climbed about 11x through a run (18x on
// Hard, 29x on Nightmare) and the player's upgrades only kept pace, so a kill took as many shots at the bottom as at the
// top. Now a plain enemy stays about as tough all the way down (x1.6 by the last stretch on Normal) and the stretches
// fill with more of them instead (x3.5), with more alive at once: growing stronger shows as how many go down to a shot.
// Elites still climb, and are the ones that soak. Bosses keep the old curve. HORDE = false brings the old way back.
export let HORDE = true;
export const setHorde = (v) => { HORDE = !!v; };   // a test hook (window.__setHorde): compare the two
export const hordeK = (d) => 1 + 0.18 * (Math.max(1, d) - 1);                                   // how many times the old horde a stretch holds
// Enemy builds (NOTES 147): in the levels a creature's health comes from how it is built, not one size for all. The small
// and quick die to one body shot from a starting gun at level 1; the ordinary ones take two headshots or about four to
// the body; the heavy ones soak a magazine or more. Everything still climbs with the level's power (hordeHealth), so
// mods, talents and gun levels show as the smaller ones going down in fewer shots again.
export const BUILD = { Runner: 0.45, Crawler: 0.45, Flyer: 0.4, Walker: 1.5, Spitter: 1.4, Leaper: 1.3, Screamer: 1.8, Priest: 1.8, Gilded: 2.5, Bloater: 3.5, Burrower: 3, Shield: 5, Brute: 7 };
export const HEAVY = ['Bloater', 'Burrower', 'Shield', 'Brute'];
// (NOTES 603) which of them are elites: the big ones nearly twice as often as before, ordinary ones about half as often, the small and the flying never. A third fewer elites in all; a big one gives more for it (ELITE_PAY), so that no less drops than before
export const eliteK = (ai) => (HEAVY.includes(ai) ? 1.9 : ['Runner', 'Crawler', 'Flyer'].includes(ai) ? 0 : 0.55);
export const ELITE_PAY = 1.8, elitePay = (E) => (E.elite && HEAVY.includes(E.ai) ? ELITE_PAY : 1);
export const hordeHealth = (r) => { const x = effRound(r) - 1; return 0.85 * DF.hp * 150 * (1 + 0.03 * x + 0.006 * x * x); };   // a plain enemy's health: x1.8 by level 19 was x3.5 (NOTES 267), growing faster late, where builds come together
// (NOTES 589) What an ability's damage is reckoned by (the older classes' spells, turrets, grenades). They used to go by zombieHealth, the curve the bosses follow; the hordes grow far slower than that, so an ability that
// dealt one plain enemy's health at level 1 dealt 6.5 of them at level 30. Now it is never more than SPELL_TOP of them; a boss takes what he took before (spellBossK).
export const SPELL_TOP = 3;
export const spellRef = (r) => Math.min(zombieHealth(r), SPELL_TOP * hordeHealth(r));
export const spellBossK = (r) => zombieHealth(r) / spellRef(r);
export const hordeElite = (r) => Math.min(5 / 1.4, 2.5 * (1 + 0.07 * (effRound(r) - 1)));   // (NOTES 345) never past 5x a plain one's health (with the 1.4 in enemies.js): it reached 7.9x by level 22, where elites held two thirds of a wave's health                        // an elite's health, times a plain one's (was 2.5 throughout; 0.12 a level until NOTES 267, when plain ones grew faster)
export const COOP = 0.3;   // (NOTES 502) co-op: how many more enemies there are for each player who has joined you, in all, at once, and in how fast they come (it was 0.6 in all)
export const hordeAlive = (d) => Math.max(10, Math.round(Math.min(170, 16 + 8.5 * (Math.max(1, d) - 1)) * DF.alive));   // alive at once (was at most 48 on Normal, 64 on Nightmare)
// (NOTES 272) Levels are about the same length all the way down the valley. A deeper level has more enemies, let out
// faster, in step with how much faster a growing build kills: x1 at level 2's power, x2.9 by power 19 (it was x12, and
// the horde was let out over a longer and longer stretch, so late levels took several times as long).
export const SWARM_SIZE = 1;   // (NOTES 393) a swarm creature is as big as any other of its kind (it was 0.6); it has 30% of the health and is quicker
export const levelK = (r) => 1 + 0.11 * Math.max(0, effRound(r) - 2);
export const killCredit = (d) => 1 / levelK(d);   // what a kill counts toward evolves and turret levels, so bigger hordes don't race them
// Infection (NOTES 108): in the Descent each kill feeds it (a plain one 1, an elite 3, a boss 10, times killCredit, so
// the bigger hordes don't race it); each level is a mutation to take (three spells, pick one). The first comes quickly,
// then each takes 20 more than the last: about nine a run. The more of it you carry, the harder the Blight comes on.
export const infNeed = (lv) => 25 + 20 * Math.max(0, lv);   // to go from level lv to lv + 1
export const INFECTION = false;   // off since the progression pivot (NOTES 110): kills feed nothing, and no spell chest comes back either
// The progression pivot (NOTES 110): the roguelike systems are switched off here rather than deleted, so any one can
// come back by setting it true. casino: the village's tables and machines; sporeLook: Infection's growth on the gun and
// gloves; momentum: the meter and its faster firing; wallrun; evolve: guns evolving from kills (and the element chosen
// at an evolution); mysteryBox: the box after each room; buffChests: chests that sell or give buffs and spells.
export const FEAT = { melee: false, casino: false, sporeLook: false, momentum: false, wallrun: false, evolve: false, mysteryBox: false, buffChests: false };
export const INF_ALIVE = 0.025, INF_ELITE = 0.006;           // per level: more alive at once, more of them elites
export const rarityPrice = (r) => [1000, 2000, 3500, 6000, 10000, 2500][r] || 1000;

// colour helpers: content colours are sRGB hex; the renderer works in sRGB directly
export const hexRGB = (h) => [((h >> 16) & 255) / 255, ((h >> 8) & 255) / 255, (h & 255) / 255];
export const lerp3 = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
export const cssRGB = (c, a = 1) => `rgba(${Math.round(c[0] * 255)},${Math.round(c[1] * 255)},${Math.round(c[2] * 255)},${a})`;
// UE FLinearColor literals were linear; convert to sRGB for display
export const lin = (r, g, b) => [r, g, b].map((x) => (x <= 0.0031308 ? 12.92 * x : 1.055 * Math.pow(x, 1 / 2.4) - 0.055));
