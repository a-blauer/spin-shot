// Old Hobnail's talent trees (NOTES 129). Each class has three branches of five tiers; a node can take one or more
// ranks, each rank costing class points (earned by clearing levels as that class). A tier opens once you have put
// enough ranks into the branch above it; the fifth tier is the branch's capstone. Unlearning is free.
//   node: { id, name, max, cost, mods: [[stat, per rank]], text(rank) -> what that many ranks give, art: a mod picture }
const pct = (v) => `${Math.round(v * 100)}%`;
const N = (id, name, max, cost, mods, text, art) => ({ id, name, max, cost, mods, text, art });
export const TIER_NEED = [0, 3, 6, 9, 12];   // ranks in the branch needed to open each tier
export const TREES = {
  gunner: [
    { key: 'marks', name: 'Marksman', hex: '#ffb347', blurb: 'The gun in your hands',
      tiers: [
        [N('aim', 'Steady Aim', 3, 5, [['CritChance', 0.02]], (r) => `+${pct(0.02 * r)} crit chance`, 'crit')],
        [N('hollow', 'Hollow Points', 3, 8, [['CritDamage', 0.1]], (r) => `+${pct(0.1 * r)} crit damage`, 'critx'), N('hands', 'Quick Hands', 3, 8, [['ReloadSpeed', 0.05], ['SwapSpeed', 0.08]], (r) => `+${pct(0.05 * r)} reload speed, +${pct(0.08 * r)} swap speed`, 'reload')],
        [N('dead', 'Deadshot', 2, 12, [['HeadshotDamage', 0.15]], (r) => `+${pct(0.15 * r)} headshot damage`, 'speed'), N('deep', 'Deep Mags', 2, 12, [['MagSize', 0.08]], (r) => `+${pct(0.08 * r)} magazine size`, 'mag')],
        [N('trigger', 'Trigger Discipline', 3, 16, [['FireRate', 0.04]], (r) => `+${pct(0.04 * r)} fire rate`, 'rate')],
        [N('center', 'Dead Center', 1, 30, [['Damage', 0.1], ['CritChance', 0.05]], () => '+10% damage and +5% crit chance', 'dmg')],
      ] },
    { key: 'arc', name: 'Arcanist', hex: '#c08bff', blurb: 'Spells and spell power',
      tiers: [
        [N('focus', 'Focus', 3, 5, [['SpellPower', 4]], (r) => `+${4 * r} spell power`, 'eldmg')],
        [N('quick', 'Quickened', 3, 8, [['SpellHaste', 0.04]], (r) => `Spells recharge ${pct(0.04 * r)} faster`, 'dur'), N('base', 'Steady Base', 2, 8, [['SentryTime', 3]], (r) => `Sentry stays ${3 * r} seconds longer`, 'range')],
        [N('over', 'Overcharge', 2, 12, [['ImbueBonus', 0.15]], (r) => `Imbue adds ${pct(0.15 * r)} more damage`, 'fire'), N('burst', 'Long Burst', 2, 12, [['UnloadTime', 0.5]], (r) => `Unload lasts ${(0.5 * r).toFixed(1)} seconds longer`, 'split')],
        [N('well', 'Deep Well', 2, 16, [['SpellPower', 8]], (r) => `+${8 * r} spell power`, 'shock')],
        [N('sling', 'Spellslinger', 1, 30, [['SpellPower', 15], ['SentryDamage', 0.3]], () => '+15 spell power, and Sentry deals 30% more damage', 'ice')],
      ] },
    { key: 'surv', name: 'Survivor', hex: '#7dff8a', blurb: 'Staying on your feet',
      tiers: [
        [N('coat', 'Thick Coat', 3, 5, [['MaxHealth', 10]], (r) => `+${10 * r} max health`, 'vit')],
        [N('feet', 'Light Feet', 3, 8, [['MoveSpeed', 0.03]], (r) => `+${pct(0.03 * r)} movement speed`, 'move'), N('plate', 'Plating', 3, 8, [['Armor', 8]], (r) => `+${8 * r} armor`, 'armor')],
        [N('skin', 'Second Skin', 2, 12, [['ShieldRegen', 15]], (r) => `+${15 * r} shield`, 'shield')],
        [N('side', 'Sidestep', 3, 16, [['Evasion', 0.03]], (r) => `+${pct(0.03 * r)} chance to dodge a hit`, 'evade')],
        [N('last', 'Last One Standing', 1, 30, [['MaxHealth', 40], ['HealthRegen', 2]], () => '+40 max health and 2 health a second', 'heal')],
      ] },
  ],
  // (NOTES 285) the five newer classes: their own trees in place of the old lessons (which were written for class
  // abilities they no longer have). A gun branch, a spell branch and a third that is the class's own way of fighting.
  gunslinger: [
    { key: 'quick', name: 'Quickdraw', hex: '#ffcd5a', blurb: 'Pistols and fast hands',
      tiers: [
        [N('gs_aim', 'Steady Hand', 3, 5, [['CritChance', 0.02]], (r) => `+${pct(0.02 * r)} crit chance`, 'crit')],
        [N('gs_hands', 'Fast Hands', 3, 8, [['ReloadSpeed', 0.05], ['SwapSpeed', 0.08]], (r) => `+${pct(0.05 * r)} reload speed, +${pct(0.08 * r)} swap speed`, 'reload'), N('gs_trig', 'Hair Trigger', 3, 8, [['FireRate', 0.03]], (r) => `+${pct(0.03 * r)} fire rate`, 'rate')],
        [N('gs_eye', 'Bullseye', 2, 12, [['HeadshotDamage', 0.15]], (r) => `+${pct(0.15 * r)} headshot damage`, 'critx'), N('gs_trick', 'Trick Shot', 2, 12, [['Ricochet', 0.25]], (r) => `+${(0.25 * r).toFixed(2)} bounces a hit`, 'bounce')],
        [N('gs_fight', 'Gunfighter', 3, 16, [['CritDamage', 0.1]], (r) => `+${pct(0.1 * r)} crit damage`, 'critx')],
        [N('gs_draw', 'Fastest Draw', 1, 30, [['FireRate', 0.08], ['ReloadSpeed', 0.1]], () => '+8% fire rate and +10% reload speed', 'rate')],
      ] },
    { key: 'lead', name: 'Showman', hex: '#ff9a4a', blurb: 'Fan, Ricochet, Quick Hands, High Noon',
      tiers: [
        [N('gs_show', 'Showman', 3, 5, [['SpellPower', 4]], (r) => `+${4 * r} spell power`, 'eldmg')],
        [N('gs_fan', 'Quick Fan', 3, 8, [['SpellHaste', 0.04]], (r) => `Spells recharge ${pct(0.04 * r)} faster`, 'dur'), N('gs_bright', 'Bright Brass', 2, 8, [['ElementDamage', 0.08]], (r) => `+${pct(0.08 * r)} elemental damage`, 'fire')],
        [N('gs_ace', 'Ace', 2, 12, [['SpellPower', 6]], (r) => `+${6 * r} spell power`, 'shock')],
        [N('gs_encore', 'Encore', 2, 16, [['SpellHaste', 0.05]], (r) => `Spells recharge ${pct(0.05 * r)} faster`, 'dur')],
        [N('gs_noon', 'Noon Sun', 1, 30, [['SpellPower', 15], ['SpellHaste', 0.05]], () => '+15 spell power, and spells recharge 5% faster', 'eldmg')],
      ] },
    { key: 'drift', name: 'Drifter', hex: '#8affc1', blurb: 'Quick on your feet',
      tiers: [
        [N('gs_feet', 'Light Feet', 3, 5, [['MoveSpeed', 0.03]], (r) => `+${pct(0.03 * r)} movement speed`, 'move')],
        [N('gs_dash', 'Sidestep', 3, 8, [['DashCooldown', 0.08]], (r) => `Dash recharges ${pct(0.08 * r)} faster`, 'speed'), N('gs_nerve', 'Iron Nerve', 3, 8, [['MaxHealth', 10]], (r) => `+${10 * r} max health`, 'vit')],
        [N('gs_tumble', 'Tumbleweed', 2, 12, [['Evasion', 0.03]], (r) => `+${pct(0.03 * r)} chance to dodge a hit`, 'evade')],
        [N('gs_spurs', 'Spurs', 1, 16, [['ExtraJumps', 1]], () => 'One more jump in the air', 'move')],
        [N('gs_ghost', 'Ghost of the West', 1, 30, [['DashCharges', 1], ['Evasion', 0.05]], () => 'One more dash, and +5% chance to dodge', 'evade')],
      ] },
  ],
  brawler: [
    { key: 'iron', name: 'Iron Hide', hex: '#c8b8a0', blurb: 'Take the hits',
      tiers: [
        [N('br_skin', 'Thick Skin', 3, 5, [['MaxHealth', 10]], (r) => `+${10 * r} max health`, 'vit')],
        [N('br_plate', 'Plating', 3, 8, [['Armor', 8]], (r) => `+${8 * r} armor`, 'armor'), N('br_brace', 'Brace', 2, 8, [['ShieldRegen', 10]], (r) => `+${10 * r} shield`, 'shield')],
        [N('br_root', 'Rooted', 2, 12, [['HealthRegen', 1]], (r) => `+${r} health a second`, 'heal')],
        [N('br_case', 'Hard Case', 2, 16, [['Armor', 12]], (r) => `+${12 * r} armor`, 'armor')],
        [N('br_wall', 'Unbreakable', 1, 30, [['MaxHealth', 50], ['Armor', 15]], () => '+50 max health and +15 armor', 'vit')],
      ] },
    { key: 'fists', name: 'Bruiser', hex: '#ff6a4d', blurb: 'Up close and heavy',
      tiers: [
        [N('br_face', 'In Your Face', 3, 5, [['CloseDamage', 0.04]], (r) => `+${pct(0.04 * r)} damage to enemies within 6 m`, 'size')],
        [N('br_heavy', 'Heavy Hands', 2, 8, [['Knockback', 0.15]], (r) => `+${pct(0.15 * r)} knockback`, 'speed'), N('br_slide', 'Shoulder Charge', 2, 8, [['SlideDamage', 0.15]], (r) => `+${pct(0.15 * r)} damage while sliding`, 'move')],
        [N('br_brutal', 'Brutal', 3, 12, [['CritDamage', 0.1]], (r) => `+${pct(0.1 * r)} crit damage`, 'critx')],
        [N('br_bully', 'Bully', 3, 16, [['EliteDamage', 0.08]], (r) => `+${pct(0.08 * r)} damage to elites`, 'blood')],
        [N('br_wreck', 'Wrecking Ball', 1, 30, [['CloseDamage', 0.15], ['BossDamage', 0.1]], () => '+15% damage up close, +10% to bosses', 'size')],
      ] },
    { key: 'rage', name: 'Battle Rage', hex: '#ffa23a', blurb: 'Haymaker, Whirlwind, Battle Cry, Blood Rage',
      tiers: [
        [N('br_fury', 'Fury', 3, 5, [['SpellPower', 4]], (r) => `+${4 * r} spell power`, 'eldmg')],
        [N('br_wind', 'Second Wind', 3, 8, [['SpellHaste', 0.04]], (r) => `Spells recharge ${pct(0.04 * r)} faster`, 'dur'), N('br_run', 'Charge In', 2, 8, [['MoveSpeed', 0.04]], (r) => `+${pct(0.04 * r)} movement speed`, 'move')],
        [N('br_drums', 'War Drums', 2, 12, [['SpellPower', 6]], (r) => `+${6 * r} spell power`, 'fire')],
        [N('br_roar', 'Roar Again', 2, 16, [['SpellHaste', 0.05]], (r) => `Spells recharge ${pct(0.05 * r)} faster`, 'dur')],
        [N('br_berserk', 'Berserker', 1, 30, [['SpellPower', 15], ['MoveSpeed', 0.05]], () => '+15 spell power and +5% movement speed', 'blood')],
      ] },
  ],
  engineer: [
    { key: 'kit', name: 'Field Kit', hex: '#6ec8ff', blurb: 'Keep the guns running',
      tiers: [
        [N('en_mag', 'Extended Mags', 3, 5, [['MagSize', 0.06]], (r) => `+${pct(0.06 * r)} magazine size`, 'mag')],
        [N('en_quick', 'Quick Swap', 3, 8, [['ReloadSpeed', 0.05], ['SwapSpeed', 0.08]], (r) => `+${pct(0.05 * r)} reload speed, +${pct(0.08 * r)} swap speed`, 'reload'), N('en_crate', 'Supply Line', 2, 8, [['AmmoDrops', 0.25]], (r) => `Ammo drops ${pct(0.25 * r)} more often`, 'ammodrop')],
        [N('en_tune', 'Fine Tuning', 3, 12, [['FireRate', 0.03]], (r) => `+${pct(0.03 * r)} fire rate`, 'rate')],
        [N('en_calib', 'Calibrated', 2, 16, [['CritChance', 0.03]], (r) => `+${pct(0.03 * r)} crit chance`, 'crit')],
        [N('en_master', 'Master Mechanic', 1, 30, [['FireRate', 0.06], ['MagSize', 0.12]], () => '+6% fire rate and +12% magazine size', 'mag')],
      ] },
    { key: 'wire', name: 'Live Wire', hex: '#9a8cff', blurb: 'Tesla, Mines, Repair, Orbital',
      tiers: [
        [N('en_volt', 'Voltage', 3, 5, [['SpellPower', 4]], (r) => `+${4 * r} spell power`, 'shock')],
        [N('en_cool', 'Cooling', 3, 8, [['SpellHaste', 0.04]], (r) => `Spells recharge ${pct(0.04 * r)} faster`, 'dur'), N('en_charge', 'Charged', 2, 8, [['ElementDamage', 0.08]], (r) => `+${pct(0.08 * r)} elemental damage`, 'shock')],
        [N('en_blast', 'Blast Radius', 2, 12, [['ExplosionRadius', 0.08]], (r) => `+${pct(0.08 * r)} explosion size`, 'size')],
        [N('en_amp', 'Amplifier', 2, 16, [['SpellPower', 8]], (r) => `+${8 * r} spell power`, 'eldmg')],
        [N('en_grid', 'Power Grid', 1, 30, [['SpellPower', 15], ['SpellHaste', 0.05]], () => '+15 spell power, and spells recharge 5% faster', 'shock')],
      ] },
    { key: 'shell', name: 'Hard Shell', hex: '#8affc1', blurb: 'Stay in one piece',
      tiers: [
        [N('en_coat', 'Work Coat', 3, 5, [['MaxHealth', 10]], (r) => `+${10 * r} max health`, 'vit')],
        [N('en_plate', 'Sheet Metal', 3, 8, [['Armor', 8]], (r) => `+${8 * r} armor`, 'armor'), N('en_field', 'Field Shield', 2, 8, [['ShieldRegen', 10]], (r) => `+${10 * r} shield`, 'shield')],
        [N('en_status', 'Short Circuit', 2, 12, [['StatusDamage', 0.06]], (r) => `+${pct(0.06 * r)} damage to burning, chilled or bleeding enemies`, 'blood')],
        [N('en_regen', 'Self-Repair', 2, 16, [['HealthRegen', 1]], (r) => `+${r} health a second`, 'heal')],
        [N('en_frame', 'Reinforced Frame', 1, 30, [['MaxHealth', 40], ['ShieldRegen', 15]], () => '+40 max health and +15 shield', 'shield')],
      ] },
  ],
  sniper: [
    { key: 'eye', name: 'Eagle Eye', hex: '#8fe08f', blurb: 'One shot, one kill',
      tiers: [
        [N('sn_head', 'Headhunter', 3, 5, [['HeadshotDamage', 0.1]], (r) => `+${pct(0.1 * r)} headshot damage`, 'critx')],
        [N('sn_far', 'Long Shot', 3, 8, [['FarDamage', 0.05]], (r) => `+${pct(0.05 * r)} damage to enemies past 20 m`, 'range'), N('sn_scope', 'Scoped', 3, 8, [['AdsCrit', 0.04]], (r) => `+${pct(0.04 * r)} crit chance aiming down the sights`, 'crit')],
        [N('sn_still', 'Patience', 2, 12, [['StillDamage', 0.08]], (r) => `+${pct(0.08 * r)} damage aiming and standing still`, 'dur')],
        [N('sn_kill', 'Killing Blow', 3, 16, [['CritDamage', 0.12]], (r) => `+${pct(0.12 * r)} crit damage`, 'critx')],
        [N('sn_one', 'One Shot', 1, 30, [['HeadshotDamage', 0.3], ['CritDamage', 0.2]], () => '+30% headshot damage and +20% crit damage', 'critx')],
      ] },
    { key: 'hook', name: 'Hookshot', hex: '#6ec8ff', blurb: 'Up high and moving',
      tiers: [
        [N('sn_hook', 'Quick Hook', 3, 5, [['GrappleCooldown', 0.08]], (r) => `Grapple recharges ${pct(0.08 * r)} faster`, 'speed')],
        [N('sn_step', 'Light Step', 3, 8, [['MoveSpeed', 0.03]], (r) => `+${pct(0.03 * r)} movement speed`, 'move'), N('sn_air', 'Air Shot', 3, 8, [['AirDamage', 0.06]], (r) => `+${pct(0.06 * r)} damage in the air`, 'range')],
        [N('sn_jump', 'High Jump', 2, 12, [['JumpPower', 0.08]], (r) => `+${pct(0.08 * r)} jump height`, 'move')],
        [N('sn_dodge', 'Duck and Roll', 3, 16, [['DashCooldown', 0.08]], (r) => `Dash recharges ${pct(0.08 * r)} faster`, 'evade')],
        [N('sn_prey', 'Bird of Prey', 1, 30, [['AirDamage', 0.15], ['ExtraJumps', 1]], () => '+15% damage in the air, and one more jump', 'range')],
      ] },
    { key: 'owl', name: 'Night Owl', hex: '#c08bff', blurb: 'Grapple, Rift, Owl, Chopper',
      tiers: [
        [N('sn_focus', 'Focus', 3, 5, [['SpellPower', 4]], (r) => `+${4 * r} spell power`, 'eldmg')],
        [N('sn_wait', 'Waiting Game', 3, 8, [['SpellHaste', 0.04]], (r) => `Spells recharge ${pct(0.04 * r)} faster`, 'dur'), N('sn_cloak', 'Hidden', 2, 8, [['Evasion', 0.03]], (r) => `+${pct(0.03 * r)} chance to dodge a hit`, 'evade')],
        [N('sn_owl', 'Owl Eyes', 2, 12, [['SpellPower', 6]], (r) => `+${6 * r} spell power`, 'ice')],
        [N('sn_again', 'Second Look', 2, 16, [['SpellHaste', 0.05]], (r) => `Spells recharge ${pct(0.05 * r)} faster`, 'dur')],
        [N('sn_night', 'Nightfall', 1, 30, [['SpellPower', 15], ['MaxHealth', 30]], () => '+15 spell power and +30 max health', 'eldmg')],
      ] },
  ],
  bomber: [
    { key: 'boom', name: 'Demolition', hex: '#ffa23a', blurb: 'Bigger bangs',
      tiers: [
        [N('bo_bang', 'Bigger Bang', 3, 5, [['ExplosionRadius', 0.05]], (r) => `+${pct(0.05 * r)} explosion size`, 'size')],
        [N('bo_powder', 'Hot Powder', 3, 8, [['GrenadeDamage', 0.08]], (r) => `+${pct(0.08 * r)} grenade damage`, 'fire'), N('bo_pocket', 'Deep Pockets', 2, 8, [['GrenadeCap', 1]], (r) => `Carry ${r} more grenade${r > 1 ? 's' : ''}`, 'nadedrop')],
        [N('bo_scav', 'Scavenger', 2, 12, [['GrenadeDrops', 0.25]], (r) => `Grenades drop ${pct(0.25 * r)} more often`, 'nadedrop')],
        [N('bo_nitro', 'Nitro', 2, 16, [['GrenadeDamage', 0.12]], (r) => `+${pct(0.12 * r)} grenade damage`, 'fire')],
        [N('bo_big', 'The Big One', 1, 30, [['GrenadeDamage', 0.25], ['ExplosionRadius', 0.1]], () => '+25% grenade damage and +10% explosion size', 'size')],
      ] },
    { key: 'fuse', name: 'Short Fuse', hex: '#ff6a4d', blurb: 'Napalm, Cluster, Mortar, Carpet',
      tiers: [
        [N('bo_spark', 'Spark', 3, 5, [['SpellPower', 4]], (r) => `+${4 * r} spell power`, 'fire')],
        [N('bo_fuse', 'Short Fuse', 3, 8, [['SpellHaste', 0.04]], (r) => `Spells recharge ${pct(0.04 * r)} faster`, 'dur'), N('bo_burn', 'Burning Ground', 2, 8, [['ElementDamage', 0.08]], (r) => `+${pct(0.08 * r)} elemental damage`, 'fire')],
        [N('bo_shell', 'Heavy Shells', 2, 12, [['SpellPower', 6]], (r) => `+${6 * r} spell power`, 'eldmg')],
        [N('bo_salvo', 'Salvo', 2, 16, [['SpellHaste', 0.05]], (r) => `Spells recharge ${pct(0.05 * r)} faster`, 'dur')],
        [N('bo_carpet', 'Scorched Earth', 1, 30, [['SpellPower', 15], ['ExplosionRadius', 0.08]], () => '+15 spell power and +8% explosion size', 'fire')],
      ] },
    { key: 'bunker', name: 'Bunker', hex: '#c8b8a0', blurb: 'Survive your own blasts',
      tiers: [
        [N('bo_vest', 'Flak Vest', 3, 5, [['Armor', 8]], (r) => `+${8 * r} armor`, 'armor')],
        [N('bo_hide', 'Thick Hide', 3, 8, [['MaxHealth', 10]], (r) => `+${10 * r} max health`, 'vit'), N('bo_wall', 'Sandbags', 2, 8, [['ShieldRegen', 10]], (r) => `+${10 * r} shield`, 'shield')],
        [N('bo_dive', 'Dive for Cover', 2, 12, [['Evasion', 0.03]], (r) => `+${pct(0.03 * r)} chance to dodge a hit`, 'evade')],
        [N('bo_regen', 'Field Dressing', 2, 16, [['HealthRegen', 1]], (r) => `+${r} health a second`, 'heal')],
        [N('bo_fort', 'Fortress', 1, 30, [['MaxHealth', 40], ['Armor', 15]], () => '+40 max health and +15 armor', 'armor')],
      ] },
  ],
};
export const nodeOf = (cls, id) => { for (const B of TREES[cls] || []) for (const T of B.tiers) for (const n of T) if (n.id === id) return { n, B, tier: B.tiers.indexOf(T) }; return null; };
// class points spent on a talent at a rank: each rank costs the node's cost
export const spentOn = (cls, ranks) => Object.entries(ranks || {}).reduce((a, [id, r]) => { const f = nodeOf(cls, id); return a + (f ? f.n.cost * r : 0); }, 0);
export const branchRanks = (cls, key, ranks) => { const B = (TREES[cls] || []).find((b) => b.key === key); if (!B) return 0; let n = 0; for (const T of B.tiers) for (const x of T) n += (ranks && ranks[x.id]) || 0; return n; };
export const talentMods = (cls, ranks) => { const out = []; for (const [id, r] of Object.entries(ranks || {})) { const f = nodeOf(cls, id); if (f && r > 0) for (const [k, v] of f.n.mods) out.push([k, v * r]); } return out; };
// how a summed stat reads in the Trainer's totals
export const STAT_TXT = {
  CritChance: (v) => `+${pct(v)} crit chance`, CritDamage: (v) => `+${pct(v)} crit damage`, ReloadSpeed: (v) => `+${pct(v)} reload speed`, SwapSpeed: (v) => `+${pct(v)} swap speed`,
  HeadshotDamage: (v) => `+${pct(v)} headshot damage`, MagSize: (v) => `+${pct(v)} magazine size`, FireRate: (v) => `+${pct(v)} fire rate`, Damage: (v) => `+${pct(v)} damage`,
  SpellPower: (v) => `+${v} spell power`, SpellHaste: (v) => `Spells recharge ${pct(v)} faster`, SentryTime: (v) => `Sentry +${v} seconds`, ImbueBonus: (v) => `Imbue +${pct(v)} damage`,
  UnloadTime: (v) => `Unload +${v.toFixed(1)} seconds`, SentryDamage: (v) => `Sentry +${pct(v)} damage`, MaxHealth: (v) => `+${v} max health`, MoveSpeed: (v) => `+${pct(v)} movement speed`,
  Armor: (v) => `+${v} armor`, ShieldRegen: (v) => `+${v} shield`, Evasion: (v) => `+${pct(v)} dodge chance`, HealthRegen: (v) => `+${v} health a second`,
};
