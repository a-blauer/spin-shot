// Mutation mods (NOTES 112): the new progression. Enemies drop spores (the currency) and, now and then, a mod. Mods are
// kept for good; in the town, at the Mutation Bench, you choose which to wear (as many as you have slots) and level them
// up with spores. A mod is a stat that grows with its level. These six are placeholders until the real list is in:
// change MODS and everything else follows.
export const MODS = [
  { id: 'hide', name: 'Thick Hide', stat: 'MaxHealth', per: 10, flat: true, text: 'max health' },
  { id: 'toxin', name: 'Toxic Rounds', stat: 'Damage', per: 0.04, text: 'damage' },
  { id: 'twitch', name: 'Twitch Fibre', stat: 'FireRate', per: 0.03, text: 'fire rate' },
  { id: 'hyphae', name: 'Quick Hyphae', stat: 'ReloadSpeed', per: 0.06, text: 'reload speed' },
  { id: 'sight', name: 'Spore Sight', stat: 'CritChance', per: 0.02, text: 'crit chance' },
  { id: 'runner', name: 'Runner Roots', stat: 'MoveSpeed', per: 0.03, text: 'move speed' },
];
export const MOD_MAX = 10;
export const modOf = (id) => MODS.find((m) => m.id === id) || null;
// spores to take a mod from level lv to lv + 1
export const modCost = (lv) => Math.round(30 * Math.pow(1.55, Math.max(1, lv) - 1));
// slots open as levels are cleared: two to start, a third at 3, a fourth at 8, a fifth at 13
export const SLOT_AT = [0, 0, 3, 8, 13];
export const modSlots = (cleared) => SLOT_AT.filter((n) => cleared >= n).length;
// what one mod at a level adds, as [stat, amount]
export const modStat = (id, lv) => { const M = modOf(id); return M ? [M.stat, M.per * lv] : null; };
export const modLine = (id, lv) => { const M = modOf(id); if (!M) return ''; const v = M.per * lv; return `+${M.flat ? Math.round(v) : Math.round(v * 100) + '%'} ${M.text}`; };
// what a kill pays in spores, and its chance of a mod: elites and bosses far more; deeper levels pay more spores
export const sporesFor = (E, power) => (E.isBoss ? 60 : E.elite ? 6 : 1) * (1 + 0.15 * (Math.max(1, power) - 1));
export const modChance = (E) => (E.isBoss ? 1 : E.elite ? 0.06 : 0.004);
