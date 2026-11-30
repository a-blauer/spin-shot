// Weapon mods (NOTES 112, 114): Warframe-style. Each mod does one thing, and each rank does it more. A mod is owned once,
// at one rank, and can be fitted to as many guns as you like; every gun has its own loadout, in as many slots as
// clearing levels has opened. Enemies drop spores (the currency) and now and then a mod; a mod you already have comes as
// a spare copy, which the Mutation Bench recycles into spores. Ranking up costs more spores every rank.
export const MODS = [
  { id: 'rate', name: 'Fire Rate', stat: 'FireRate', per: 0.06, text: 'fire rate' },
  { id: 'reload', name: 'Reload Speed', stat: 'ReloadSpeed', per: 0.05, text: 'reload speed' },
  { id: 'split', name: 'Split Shot', stat: 'Multishot', per: 0.1, text: 'chance of an extra projectile', pct: true },
  { id: 'bounce', name: 'Bullet Bounce', stat: 'Ricochet', per: 0.3, text: 'bounces', count: true },
  { id: 'pierce', name: 'Penetration', stat: 'Pierce', per: 0.3, text: 'enemies pierced', count: true },
  { id: 'crit', name: 'Crit Chance', stat: 'CritChance', per: 0.03, text: 'crit chance' },
  { id: 'critx', name: 'Crit Damage', stat: 'CritDamage', per: 0.1, text: 'crit damage' },
  { id: 'dmg', name: 'Weapon Damage', stat: 'Damage', per: 0.08, text: 'damage' },
  { id: 'size', name: 'Projectile Size', stat: 'ProjSize', per: 0.06, text: 'projectile size' },
  { id: 'speed', name: 'Projectile Speed', stat: 'ProjSpeed', per: 0.08, text: 'projectile speed' },
  { id: 'range', name: 'Effect Range', stat: 'ExplosionRadius', per: 0.06, text: 'effect range' },
  { id: 'dur', name: 'Effect Duration', stat: 'EffectDuration', per: 0.08, text: 'effect duration' },
  { id: 'heal', name: 'Heal on Kill', stat: 'KillHeal', per: 0.01, text: 'chance to heal 4% of max health on a kill' },
];
export const MOD_MAX = 10;
export const modOf = (id) => MODS.find((m) => m.id === id) || null;
// spores to rank a mod up from rank r (1 to 9): each rank costs 70% more than the last; rank 1 to 10 is about 8,400 in all
export const modCost = (r) => Math.round(50 * Math.pow(1.7, Math.max(1, r) - 1));
// what a spare copy recycles for: more for a mod that is hard to come by later on (flat for now)
export const RECYCLE = 40;
// slots on every gun: two to start, one more at each of levels 3, 6, 9, 12, 15 and 18 (eight at most)
export const SLOT_AT = [0, 0, 3, 6, 9, 12, 15, 18];
export const modSlots = (cleared) => SLOT_AT.filter((n) => cleared >= n).length;
// what one mod at a rank adds, as [stat, amount], and how it reads
export const modStat = (id, lv) => { const M = modOf(id); return M ? [M.stat, M.per * lv] : null; };
export const modLine = (id, lv) => {
  const M = modOf(id); if (!M) return ''; const v = M.per * lv;
  if (M.count) return `+${(Math.round(v * 10) / 10).toString().replace(/\.0$/, '')} ${M.text}`;
  return `+${Math.round(v * 100)}% ${M.text}`;
};
// what a kill pays in spores, and its chance of a mod: elites and bosses far more; deeper levels pay more spores
export const sporesFor = (E, power) => (E.isBoss ? 60 : E.elite ? 6 : 1) * (1 + 0.15 * (Math.max(1, power) - 1));
export const modChance = (E) => (E.isBoss ? 1 : E.elite ? 0.06 : 0.004);
