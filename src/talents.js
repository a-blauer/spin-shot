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
        [N('sling', 'Spellslinger', 1, 30, [['SpellPower', 15], ['SentryDamage', 0.3]], () => '+15 spell power, and Sentry hits 30% harder', 'ice')],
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
