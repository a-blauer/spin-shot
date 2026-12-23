// (NOTES 432) Mastery. Every gun taken to its top level is one mastery level; nothing else gives any. What each level
// gives is written where the thing itself is: a piece of clothing by its `ml` (cosmetics.js), a gun skin by its `at`
// (gunskins.js). This gathers them, so there is one list to show and one to pay out.
import { COSMETICS } from './cosmetics.js';
import { SKINS_G } from './gunskins.js';
let LIST = null;
// [{ n, cos: ['slot:id', ...], skins: ['id', ...] }, ...], lowest first
export function masteryList() {
  if (LIST) return LIST; const by = {}, at = (n) => (by[n] = by[n] || { n, cos: [], skins: [] });
  for (const slot in COSMETICS) for (const I of COSMETICS[slot]) if (I.ml) at(I.ml).cos.push(slot + ':' + I.id);
  for (const K of SKINS_G) if (K.at) at(K.at).skins.push(K.id);
  return (LIST = Object.values(by).sort((a, b) => a.n - b.n));
}
export const nextMastery = (lv) => masteryList().find((M) => M.n > lv) || null;
