import { elitePay } from './data.js';
// Weapon mods (NOTES 112, 114): Warframe-style. Each mod does one thing, and each rank does it more. A mod is owned once,
// at one rank, and is on one gun at a time (NOTES 442); every gun has its own loadout, in as many slots as
// clearing levels has opened. Enemies drop spores (the currency) and now and then a mod; a mod you already have comes as
// a spare copy, which the Mutation Bench recycles into spores. Ranking up costs more spores every rank.
const ALL_MODS = [
  { id: 'rate', name: 'Fire Rate', stat: 'FireRate', per: 0.06, text: 'fire rate' },
  { id: 'reload', name: 'Reload Speed', stat: 'ReloadSpeed', per: 0.05, text: 'reload speed' },
  { id: 'mag', name: 'Magazine Size', stat: 'MagSize', per: 0.08, text: 'magazine size' },
  { id: 'split', name: 'Split Shot', stat: 'Multishot', per: 0.1, text: 'chance to fire an extra projectile', pct: true },
  { id: 'bounce', name: 'Bullet Bounce', stat: 'Ricochet', per: 0.3, text: 'bounces', count: true },
  { id: 'pierce', name: 'Piercing', stat: 'Pierce', per: 0.3, text: 'enemies your shots go through', count: true },
  { id: 'crit', name: 'Crit Chance', stat: 'CritChance', per: 0.03, text: 'crit chance' },
  { id: 'critx', name: 'Crit Damage', stat: 'CritDamage', per: 0.1, text: 'crit damage' },
  // (NOTES 274) Weapon Damage ('dmg', +8% a rank) is gone: a gun's own level gives its damage (gunDamage below)
  { id: 'size', name: 'Projectile Size', stat: 'ProjSize', per: 0.06, text: 'projectile size' },
  { id: 'speed', name: 'Projectile Speed', stat: 'ProjSpeed', per: 0.08, text: 'projectile speed (range on spray guns)' },
  { id: 'range', name: 'Effect Range', stat: 'ExplosionRadius', per: 0.06, text: 'effect range (bigger explosions and reactions, longer lightning jumps)' },
  { id: 'dur', name: 'Effect Duration', stat: 'EffectDuration', per: 0.08, text: 'effect duration (burns, chills, bleeds and reactions last longer)' },
  { id: 'heal', name: 'Heal on Kill', stat: 'KillHeal', per: 0.01, text: 'chance to heal 4% of max health on a kill' },
  // elements (NOTES 116): a chance on hit to put the element on the enemy, scaled by the gun's fire rate (elemScale) so
  // a fast gun and a slow one put it on about as often a second. Two elements on one enemy react, as before.
  { id: 'fire', name: 'Fire', stat: 'ElemFire', base: 0.07, per: 0.03, el: 'fire', text: 'chance on hit to set enemies on fire' },
  { id: 'ice', name: 'Frost', stat: 'ElemIce', base: 0.07, per: 0.03, el: 'ice', text: 'chance on hit to chill and slow enemies' },
  { id: 'blood', name: 'Blood', stat: 'ElemBlood', base: 0.07, per: 0.03, el: 'blood', text: 'chance on hit to make enemies bleed' },
  { id: 'shock', name: 'Shock', stat: 'ElemShock', base: 0.07, per: 0.03, el: 'shock', text: 'chance on hit for lightning to jump between enemies. A lone enemy is hit again instead' },
  // (NOTES 164) Weaken: a chance on hit (scaled by fire rate like the elements) to weaken the enemy against magic. It
  // stacks up to WEAK_MAX; the next spell to hit it uses every stack for WEAK_PER more damage each.
  { id: 'weaken', name: 'Weaken', stat: 'Weaken', base: 0.08, per: 0.03, weak: true, text: 'chance on hit to weaken an enemy (up to 10 stacks). Your next spell hit uses the stacks up and deals 10% more damage for each' },
  { id: 'eldmg', name: 'Elemental Damage', stat: 'ElementDamage', per: 0.1, text: 'damage from fire, frost, bleeding, lightning and reactions' },
  // (NOTES 261) payoffs: each one rewards a gun that already puts its element on enemies (in the Element drawer)
  { id: 'kindle', name: 'Kindling', stat: 'BurnDamage', per: 0.07, fam: 'Element', text: 'damage to burning enemies' },
  { id: 'brittle', name: 'Brittle', stat: 'BrittleCrit', per: 0.04, fam: 'Element', text: 'crit chance against chilled enemies' },
  { id: 'hemo', name: 'Hemorrhage', stat: 'BleedPower', per: 0.1, fam: 'Element', text: 'bleed damage' },
  { id: 'overload', name: 'Overload', stats: [['ShockJumps', 0, 0.2], ['ShockPower', 0, 0.05]], fam: 'Element', line: (v, lv) => `Lightning jumps to ${Math.round(0.2 * lv * 10) / 10} more enemies and deals ${Math.round(5 * lv)}% more damage` },
  { id: 'exploit', name: 'Exploit', stat: 'StatusDamage', per: 0.06, fam: 'Element', text: 'damage to enemies that are burning, chilled or bleeding' },
  // (NOTES 258, 264) conditional mods are character mods: on you, for every gun, in the class's character sockets. Most
  // grow with how far the condition goes (closer, higher, faster, longer still, lower health). All add into the same
  // damage pool as a gun's level damage (player.damageMult), so stacking them has diminishing returns past +250%.
  { id: 'close', name: 'Close Quarters', stat: 'ProxDamage', per: 0.12, body: true, fam: 'Conditional', line: (v) => `Up to +${Math.round(v * 100)}% damage to close enemies. No bonus at long range` },
  { id: 'far', name: 'Long Shot', stat: 'RangeDamage', per: 0.14, body: true, fam: 'Conditional', line: (v) => `Up to +${Math.round(v * 100)}% damage to far enemies. No bonus up close` },
  { id: 'air', name: 'High Ground', stat: 'AltDamage', per: 0.12, body: true, fam: 'Conditional', line: (v) => `Up to +${Math.round(v * 100)}% damage to enemies below you (full bonus from about 5 m above)` },
  { id: 'slide', name: 'Velocity', stat: 'SpeedBonus', per: 0.12, body: true, fam: 'Conditional', line: (v) => `Up to +${Math.round(v * 100)}% damage while moving fast (full bonus while sliding or dashing, about half while running)` },
  { id: 'low', name: 'Cornered', stat: 'HurtDamage', per: 0.15, body: true, fam: 'Conditional', line: (v) => `Up to +${Math.round(v * 100)}% damage at low health (full bonus at 25% health or less)` },
  { id: 'still', name: 'Planted', stat: 'StillBuild', per: 0.1, body: true, fam: 'Conditional', line: (v) => `Up to +${Math.round(v * 100)}% damage while you stand still (full bonus after 2 s). Moving resets it` },
  { id: 'giant', name: 'Big Game', stats: [['EliteDamage', 0, 0.08], ['BossDamage', 0, 0.08]], body: true, fam: 'Conditional', text: 'damage to elites, champions and bosses' },
  { id: 'head', name: 'Skull Splitter', stat: 'HeadshotDamage', per: 0.1, body: true, fam: 'Conditional', line: (v) => `Headshots deal x${(1.75 + v).toFixed(2).replace(/0$/, '')} damage instead of x1.75` },
  // (NOTES 258) trade-off mods: one thing much better than its plain mod, one thing worse. The cost does not grow with rank.
  { id: 'heavy', name: 'Heavy Rounds', stats: [['Damage', 0, 0.1], ['ReloadSpeed', -0.4, 0]], fam: 'Trade-off', text: 'damage' },
  { id: 'hair', name: 'Light Trigger', stats: [['FireRate', 0, 0.09], ['MagSize', -0.25, 0]], fam: 'Trade-off', text: 'fire rate' },
  { id: 'drum', name: 'Drum Feed', stats: [['MagSize', 0, 0.15], ['ReloadSpeed', -0.25, 0]], fam: 'Trade-off', text: 'magazine size' },
  { id: 'light', name: 'Speed Loader', stats: [['ReloadSpeed', 0, 0.1], ['Damage', -0.12, 0]], fam: 'Trade-off', text: 'reload speed' },
  // (NOTES 260) keystones: one per gun, in its own socket from gun level 12. Each changes a rule and has a cost. No ranks:
  // found only (champions, bosses, rarely elites), and one you own is on one gun at a time (NOTES 442). player.js reads `keyId`.
  { id: 'k_glass', name: 'Glass Cannon', key: true, fam: 'Keystone', line: () => '+50% damage. You take 35% more damage while holding this gun.' },
  { id: 'k_bottom', name: 'Bottomless', key: true, fam: 'Keystone', line: () => 'You never reload: shots use your reserve ammo. -30% fire rate.' },
  { id: 'k_through', name: 'Through and Through', key: true, fam: 'Keystone', line: () => 'Shots go through 2 more enemies and bounce 1 more time. -20% damage.' },
  { id: 'k_sat', name: 'Saturate', key: true, fam: 'Keystone', line: () => 'Element mods on this gun trigger 75% more often, but elements don’t react with each other while you hold it.' },
  { id: 'k_cull', name: 'Culling', key: true, fam: 'Keystone', line: () => 'Hits that leave an enemy below 15% health kill it (except champions and bosses). -10% damage.' },
  { id: 'k_marks', name: 'Marksman', key: true, fam: 'Keystone', line: () => 'No random crits. Headshots always crit, but body shots deal 30% less damage.' },
  { id: 'k_focus', name: 'Focus', key: true, fam: 'Keystone', line: () => 'Each hit on the same enemy adds 6% damage, up to +60%. Hitting another enemy resets it, and your first hit on it deals 20% less damage.' },
  { id: 'k_spin', name: 'Spin Up', key: true, fam: 'Keystone', line: () => 'Fire rate starts at -30% and goes up to +60% after 2 s of firing.' },
  // character mods (NOTES 117): on you, not a gun. Each class has its own loadout; its slots open by class level.
  { id: 'vit', name: 'Vitality', stat: 'MaxHealth', per: 10, body: true, flat: true, text: 'max health' },
  { id: 'shield', name: 'Shield', stat: 'ShieldRegen', per: 10, body: true, flat: true, text: 'max shield. Kills fill it, and it drains when you stop getting kills' },
  { id: 'armor', name: 'Armor', stat: 'Armor', per: 10, body: true, flat: true, text: 'armor (100 armor halves damage)' },
  { id: 'move', name: 'Movement Speed', stat: 'MoveSpeed', per: 0.03, body: true, text: 'movement speed' },
  { id: 'evade', name: 'Evasion', stat: 'Evasion', per: 0.03, body: true, text: 'chance to dodge a hit' },
  // (NOTES 150) supply and spells
  { id: 'reserve', name: 'Deep Pockets', stat: 'ReserveAmmo', per: 0.05, body: true, text: 'ammo reserves' },
  { id: 'ammodrop', name: 'Scavenger', stat: 'AmmoDrops', per: 0.2, body: true, text: 'ammo drops' },
  { id: 'nadedrop', name: 'Bandolier', stat: 'GrenadeDrops', per: 0.2, body: true, text: 'grenade drops' },
  // (NOTES 262) character mods that work through your guns. None of them heals or gives shield.
  { id: 'qdraw', name: 'Quick Draw', stats: [['SwapSpeed', 0, 0.1], ['QuickDraw', 0, 0.03]], body: true, fam: 'Body', line: (v, lv) => `You swap guns ${10 * lv}% faster and deal +${3 * lv}% damage for 2 s after a swap (once every 5 s)` },
  { id: 'sling', name: 'Spellslinger', stat: 'SpellSling', per: 0.04, body: true, fam: 'Body', text: 'gun damage for 3 seconds after you cast a spell' },
  { id: 'bloodround', name: 'Blood Rounds', stat: 'BloodRounds', base: 0.15, per: -0.01, body: true, fam: 'Body', line: (v) => `With no ammo left, reloading uses your health instead: ${Math.round(v * 100)}% of max health for a full magazine. Never takes you below 25%` },
  { id: 'holster', name: 'Holster', stat: 'HolsterMod', per: 0.25, body: true, fam: 'Body', line: (v) => `The gun you put away reloads itself after ${+(3.5 - v).toFixed(2)} s` },
  { id: 'adren', name: 'Adrenaline', stat: 'Adrenaline', per: 0.05, body: true, fam: 'Body', text: 'fire rate for 3 seconds after you are hit' },
  { id: 'spellcd', name: 'Quick Hands', stat: 'SpellCooldown', per: 0.025, body: true, text: 'shorter spell cooldowns' },
  { id: 'spellpow', name: 'Spell Focus', stat: 'SpellPower', per: 0.08, body: true, text: 'spell damage (your Q and your spells)' },   // (NOTES 305, 319, 321) +8% spell damage a rank
  // (NOTES 217) SPELL MODS: each changes one of a class's own spells. They drop only while you play that class, and go in
  // the class's spell sockets (SPELL_SLOT_AT), apart from its character sockets.
  { id: 'fb_size', name: 'Fireball: Wide Blast', stat: 'FbSize', per: 0.06, spell: 'm_fireball', cls: 'mage', text: 'Fireball blast size' },
  { id: 'fb_dot', name: 'Fireball: Long Burn', stat: 'FbBurnTime', per: 0.12, spell: 'm_fireball', cls: 'mage', text: 'Fireball burn duration' },
  { id: 'fb_pow', name: 'Fireball: Hot Burn', stat: 'FbBurnPower', per: 0.1, spell: 'm_fireball', cls: 'mage', text: 'Fireball burn damage' },
  { id: 'bub_size', name: 'Bubble: Size', stat: 'BubSize', per: 0.06, spell: 'bubble', cls: 'mage', text: 'Arcane Bubble size' },
  { id: 'bub_dur', name: 'Bubble: Duration', stat: 'BubDur', per: 0.08, spell: 'bubble', cls: 'mage', text: 'Arcane Bubble duration' },
  { id: 'bub_knock', name: 'Bubble: Knockback', stat: 'BubKnock', per: 0.1, spell: 'bubble', cls: 'mage', text: 'Arcane Bubble knockback' },
  { id: 'st_bounce', name: 'Storm: Forking', stat: 'StormBounce', per: 0.3, count: true, spell: 'storm', cls: 'mage', text: 'more enemies hit by each lightning bolt' },
  { id: 'st_stun', name: 'Storm: Stunning', stat: 'StormStun', per: 0.03, spell: 'storm', cls: 'mage', text: 'chance for a lightning bolt to stun' },
  { id: 'ult_dur', name: 'Wild Magic: Duration', stat: 'WildDur', per: 0.05, spell: 'wildmagic', cls: 'mage', text: 'Wild Magic duration' },
  { id: 'ult_pow', name: 'Wild Magic: Power', stat: 'WildPower', per: 0.08, spell: 'wildmagic', cls: 'mage', text: 'Wild Magic damage' },
];
// (NOTES 410) character mods are gone: rings and necklaces do that now (jewels.js). They are only kept here for turning an
// old save's into jewelry and spores.
export const MODS = ALL_MODS.filter((m) => !m.body), OLD_BODY_MODS = ALL_MODS.filter((m) => m.body);
export const KEY_MODS = MODS.filter((m) => m.key), KEY_AT = 12;
export const GUN_MODS = MODS.filter((m) => !m.spell && !m.key), SPELL_MODS = MODS.filter((m) => m.spell);
// spell sockets, by the class's level: they open with the class's four spells
export const SPELL_SLOT_AT = [1, 3, 5, 8];
export const spellSlots = (clsLv) => SPELL_SLOT_AT.filter((n) => clsLv >= n).length;
// what can drop for a class: every general mod, and that class's own spell mods
// region: only what drops that deep (NOTES 390); left out, all of them
export const dropPool = (cls, region = 99) => MODS.filter((m) => (!m.cls || m.cls === cls) && !m.key && modRegion(m.id) <= region);
// (NOTES 276, 390) how deep in the valley each mod starts to drop, by region: plain stats and a first element in the Vale,
// the rest of the elements in the Wildwood, trade-offs in the Works, the harder conditions Under the Hill, and in the Rot
// the ones that pay off a build you already have. Deeper levels drop everything from above too. A mod you own stays yours.
export const MOD_REGION = [
  ['rate', 'reload', 'mag', 'crit', 'critx', 'split', 'pierce', 'heal', 'bounce', 'fire', 'fb_size', 'bub_size'],
  ['ice', 'blood', 'shock', 'eldmg', 'size', 'range', 'speed', 'fb_pow', 'bub_dur'],
  ['weaken', 'heavy', 'hair', 'dur', 'st_bounce', 'ult_dur'],
  ['drum', 'light', 'kindle', 'brittle', 'fb_dot', 'bub_knock'],
  ['exploit', 'hemo', 'overload', 'st_stun', 'ult_pow'],
];
export const REGION_NAME = ['Thistlekeep', 'the Wildwood', 'the Works', 'the Hill', 'the Rot'];
export const modRegion = (id) => Math.max(0, MOD_REGION.findIndex((L) => L.includes(id)));
export const FAV_W = 2;   // a favoured mod's weight in the pick, while you have not had it this run
// one mod from a list: a favoured one (fav, ids) counts FAV_W times, unless it is in got (ids had this run)
export const pickMod = (L, fav, got) => { const w = L.map((m) => (fav && fav.includes(m.id) && !(got && got.has(m.id)) ? FAV_W : 1)); let r = Math.random() * w.reduce((a, b) => a + b, 0);
  for (let i = 0; i < L.length; i++) { r -= w[i]; if (r < 0) return L[i]; } return L[L.length - 1]; };
// (NOTES 260) a keystone's chance from a kill, on its own roll
export const keyChance = (E) => (E.isBoss ? 0.15 : E.champion ? 0.1 : E.elite ? 0.004 * elitePay(E) : 0);
// how much a gun's element chance is scaled by: 2.5 shots a second is x1; slower guns more (up to x3), faster less (to x0.1).
// Beams and flames hit many times a second and already count each hit a quarter (player.fire procCoef).
export const ELEM_STAT = { fire: 'ElemFire', ice: 'ElemIce', blood: 'ElemBlood', shock: 'ElemShock' };
// (NOTES 557) With its reloads counted in: a gun of one shot and a long reload fires far less often than its rate says.
export const elemScale = (W) => { if (!W) return 1; const k = W.mode === 'Beam' || W.mode === 'Flame' || W.cont ? 0.25 : 1, r = k / (1 / (W.rate || 1) + (W.reload || 0) / Math.max(1, W.mag || 1)); return Math.max(0.1, Math.min(3, 2.5 / r)); };
export const WEAK_MAX = 10, WEAK_PER = 0.1, WEAK_LAST = 8;   // Weaken: most stacks, extra spell damage per stack, seconds a stack lasts without a new one
export const elemChance = (id, lv, W) => { const M = modOf(id); return M && (M.el || M.weak) ? Math.min(1, ((M.base || 0) + M.per * lv) * elemScale(W)) : 0; };
// ---- gun levels (NOTES 116): kills with a gun level it up, to 30. Levels open its mod slots; level 30 opens its special.
// Each level takes 15% more than the last: level 2 is 40 kills, level 30 about 15,000 (fewer on harder levels).
export const GUN_MAX = 30;
export const gunNeed = (L) => Math.round(40 * Math.pow(1.15, L - 1));   // from level L to L+1
export const GUN_XP = [0, 0]; for (let L = 1; L < GUN_MAX; L++) GUN_XP.push(GUN_XP[L] + gunNeed(L));   // GUN_XP[L]: total to reach level L
export const gunLevelOf = (xp) => { let l = 1; while (l < GUN_MAX && xp >= GUN_XP[l + 1]) l++; return l; };
// (NOTES 274) a gun's damage grows with its own level: GUN_DMG more for each level past the first. It goes into the damage
// pool with the rest (player.damageMult), where the Weapon Damage mod's went; the mod is gone.
export const GUN_DMG = 0.02;   // +58% at level 30 (3% made a late build a third stronger than before: the freed socket holds another mod)
export const gunDamage = (lv) => GUN_DMG * (Math.max(1, Math.min(GUN_MAX, lv | 0)) - 1);
// what a kill gives the gun in hand: elites 5, bosses 50, and 10% more for each power level past the first
// E.payK (NOTES 515): something on your side killed it that did more than its share: so much of the XP and the spores is left (level 23: the little dragon, a quarter)
export const payOf = (E) => (E.payK === undefined ? 1 : E.payK);
export const gunXpFor = (E, power) => payOf(E) * (E.swarm ? 0.35 : 1) * (E.isBoss ? 50 : E.elite ? 5 * elitePay(E) : 1) * (1 + 0.1 * (Math.max(1, power) - 1));
// (NOTES 388, 393, 428) XP balls: found on levels, spent at the bench or in training on any gun or class. xp: what one gives,
// the same number for a gun or a class whatever its level, so it moves a new one a lot and an old one a little (the user's
// call; from 393 to 428 it was a share of the level it was at). CLS_XP: class XP shown for each round's worth a class counts in
// (meta.js classLevelOf), so level 1 to 2 is 500 XP and 14 to 15 is 1,800. hue: its glow.
export const CLS_XP = 100;
export const XPB = [null, { name: 'XP Ball', xp: 100, hue: '#a4ec5a', size: 58 }, { name: 'Large XP Ball', xp: 300, hue: '#6ac8ff', size: 74 }, { name: 'Superior XP Ball', xp: 750, hue: '#ffc84a', size: 92 }];
// which one a kill drops, 0 for none. k: the ordinary drops' scale (player.sporeDrop); the best only from power 8 on, and
// from power 12 a third of the plain ones are large
export const xpBallFrom = (E, power, k, r = Math.random) => {
  const [a, b, c] = E.isBoss ? [0, 0.28, 0.08] : E.champion ? [0.08, 0.03, 0.01] : E.elite ? [0.0035, 0.0008, 0.0002].map((v) => v * elitePay(E)) : E.swarm ? [0.00006, 0, 0] : [0.00025, 0.00003, 0], q = r() / Math.max(1e-6, k * payOf(E));
  if (power >= 8 && q < c) return 3; if (q < c + b) return 2; return q < a + b + c ? (power >= 12 && r() < 0.34 ? 2 : 1) : 0; };
// (NOTES 390) a level's certain new mod, once you own every mod it can drop, is an XP ball in its place: this one
export const fullBall = (power) => (power >= 14 ? 2 : 1);   // (NOTES 408) and rarer from enemies: about a third of what it was
export const MOD_MAX = 10;
export const modOf = (id) => MODS.find((m) => m.id === id) || null;
// spores to rank a mod up from rank r (1 to 9): each rank costs 70% more than the last; rank 1 to 10 is about 8,400 in all
export const modCost = (r) => Math.round(100 * Math.pow(1.7, Math.max(1, r) - 1));   // doubled (NOTES 145)
// (NOTES 320) what a rank up costs for this mod (oldBodyCost: what the old character mods cost)
export const modCostOf = (id, r) => modCost(r), oldBodyCost = (id, r) => modCost(r) * (id === 'shield' || id === 'armor' ? 3 : id === 'spellpow' ? 4 : 2);
// what a spare copy recycles for: more for a mod that is hard to come by later on (flat for now)
export const RECYCLE = 40;
// slots on a gun, by its own level: two to start, one more at gun levels 8, 16 and 24 (five at most, NOTES 149). How many
// a gun can have depends on its rarity (NOTES 164): a Common gun three, an Uncommon four, Rare and up five.
export const SLOT_AT = [1, 1, 8, 16, 24];
export const slotCap = () => 5;   // (NOTES 479) every gun, whatever its rarity
export const modSlots = (gunLv, rarity) => Math.min(slotCap(rarity), SLOT_AT.filter((n) => gunLv >= n).length);
// what one mod at a rank adds, as [stat, amount], and how it reads
export const modStat = (id, lv) => { const M = modOf(id); return M ? [M.stat, (M.base || 0) + M.per * lv] : null; };
// every [stat, amount] one mod at a rank adds: most mods add one stat, a trade-off adds two (its cost does not scale)
export const modStats = (id, lv) => { const M = modOf(id); if (!M || M.key) return []; return M.stats ? M.stats.map(([k, b, p]) => [k, b + p * lv]) : [[M.stat, (M.base || 0) + M.per * lv]]; };
const STAT_WORD = { Damage: 'damage', ReloadSpeed: 'reload speed', FireRate: 'fire rate', MagSize: 'magazine size' };
// W: the gun it is on, for an element's real chance on that gun
export const modLine = (id, lv, W) => {
  const M = modOf(id); if (!M) return '';
  if (M.stats) { const L = modStats(id, lv); if (M.line) return M.line(L[0][1], lv);
    if (M.stats[0][0] === 'EliteDamage') return `+${Math.round(L[0][1] * 100)}% ${M.text}`;
    return L.map(([k, v]) => `${v >= 0 ? '+' : ''}${Math.round(v * 100)}% ${STAT_WORD[k] || k}`).join(', '); }
  const v = (M.base || 0) + M.per * lv;
  if (M.line) return M.line(v, lv);
  if (M.el || M.weak) return `${Math.round(elemChance(id, lv, W) * 1000) / 10}% ${M.text}${W ? '' : ' (higher on slow guns, lower on fast ones)'}`;
  if (M.flat) return `+${Math.round(v)} ${M.text}`;
  if (M.count) return `+${(Math.round(v * 10) / 10).toString().replace(/\.0$/, '')} ${M.text}`;
  return `+${Math.round(v * 100)}% ${M.text}`;
};
// what a kill pays in spores, and its chance of a mod: elites and bosses far more; deeper levels pay more spores
// (NOTES 273) Spores scale with how hard the level is. Each power level: 15% more a kill (the enemies are tougher), and,
// from level 2's power on, 18% more again for everything but a boss: since NOTES 272 a deep level holds no more enemies
// than its length needs (a quarter of what it did at power 19), so a kill there pays what four did. A whole level's
// horde comes to about what it did before NOTES 272: 390 at power 2, 4,300 at 10, 19,300 at 19 (4,800 just before this).
export const sporesFor = (E, power) => { const p = Math.max(1, power); return payOf(E) * (E.swarm ? 0.35 : 1) * 0.5 * (E.isBoss ? 60 : E.elite ? 6 * elitePay(E) : 1) * (1 + 0.03 * (p - 1)); };   /* (NOTES 361) was (1+0.15(p-1))(1+0.18(p-2)), 16x a kill by power 20 on top of the bigger hordes; now 1.6x */   // halved (NOTES 143): reserves are half again as big (player.reserveSize)
// (NOTES 215) the five plain gun mods Mother Inkcap sells at the Lectern, a copy at a time
export const SHOP_MODS = ['rate', 'reload', 'mag', 'crit'], SHOP_MOD_COST = 750;
export const modChance = (E) => (E.isBoss ? 0.25 : E.champion ? 0.12 : E.elite ? 0.008 * elitePay(E) : E.swarm ? 0.00015 : 0.0004);   // (NOTES 299) elites 0.012 to 0.008: in a deep level they were most of the drops   // NOTES 175: about a tenth of what it was (a level gave ten or more); each level also drops one new mod for certain (Player.sporeDrop)

// ---- the Lectern (NOTES 126). A hybrid: two gun mods at top rank combined into one, fixed for good to one gun in its
// own socket. At level L it gives both mods as they are at rank L; it starts at 1 and climbs on Myconid Bindings.
// Evolving a gun at level 30 opens its special, for one Psiloshard.
export const HYBRID_MAX = 10;
export const bindCost = (L) => [1, 1, 2, 2, 3, 3, 4, 5, 6][Math.max(1, L) - 1] || 0;   // Myconid Bindings for L to L+1
export const EVOLVE_SHARDS = 1;
export const BIND_FROM = 15;   // bindings drop from level 15 on (until NOTES 277)
// (NOTES 277) one currency: what the Lectern took in Myconid Bindings and Psiloshards, and the Forge in ascension points,
// it takes in spores now. A binding was worth BIND_SPORES, a shard SHARD_SPORES, a point AP_SPORES (saves are paid so).
export const BIND_SPORES = 600, SHARD_SPORES = 6000, AP_SPORES = 2000;
export const EVOLVE_COST = 6000;   // spores to evolve a level 30 gun
export const hybridCost = (L) => bindCost(L) * BIND_SPORES * 2;   // spores to take a hybrid from level L to L+1 (NOTES 337: doubled)
// what a kill can drop: a binding from an elite or boss on level 15 or later; a psiloshard, rarely, from anything
export const bindChance = () => 0;   // (NOTES 277) no longer drop: spores pay for what they did
export const shardChance = () => 1 / 15000;   // (NOTES 334) back, from anything; (NOTES 570) 1 in 15,000, it was 1 in 20,000: "I wanted them to be rare"
// (NOTES 568) five psiloshards turn a gun into its legendary version (data.js LEGEND_DMG, perks.js); one more changes its perk.
// (They used to slot into a gun for +10% damage each.) They only come from kills: a Behemoth gives none of its own.
export const SHARDS_LEGEND = 5, SHARDS_PERK = 1;
export const itemPic = (k, size = 28) => `<img src="ui/items/${k}.webp" alt="" width="${size}" height="${size}" style="vertical-align:middle;filter:drop-shadow(0 2px 2px rgba(0,0,0,.5))">`;
