// (NOTES 432) Mastery. Every gun taken to its top level is one mastery level; nothing else gives any. What each level
// gives is written where the thing itself is: a piece of clothing by its `ml` (cosmetics.js), a gun skin by its `at`
// (gunskins.js), a rarity of gun that can drop from then on by RAR_ML (rarity.js). This gathers them, so there is one list to
// show and one to pay out.
import { COSMETICS } from './cosmetics.js';
import { SKINS_G } from './gunskins.js';
import { RAR_ML } from './rarity.js';
let LIST = null;
// [{ n, rar: 'Rare' or '', cos: ['slot:id', ...], skins: ['id', ...] }, ...], lowest first
export function masteryList() {
  if (LIST) return LIST; const by = {}, at = (n) => (by[n] = by[n] || { n, rar: '', cos: [], skins: [] });
  for (const slot in COSMETICS) for (const I of COSMETICS[slot]) if (I.ml) at(I.ml).cos.push(slot + ':' + I.id);
  for (const K of SKINS_G) if (K.at) at(K.at).skins.push(K.id);
  for (const r in RAR_ML) if (RAR_ML[r]) at(RAR_ML[r]).rar = r;
  return (LIST = Object.values(by).sort((a, b) => a.n - b.n));
}
export const nextMastery = (lv) => masteryList().find((M) => M.n > lv) || null;
