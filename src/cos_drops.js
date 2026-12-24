// Cosmetic drops (NOTES 134): clothes are no longer sold or earned by stats. Every piece outside the starter kit drops, rarely, from enemies. The plainer half drops on any level; the finer half each belong to one level
// and drop only there (finer pieces on later levels). Bramble & Bolt shows where each piece comes from.
import { COSMETICS } from './cosmetics.js';
import { REWARD_COS } from './meta.js';   // used inside build() only, after both modules have loaded

export const COS_SLOTS = ['hat', 'hattip', 'outfit', 'legs', 'boots', 'gloves', 'neck', 'shoulder', 'waist', 'face', 'back'];
export const LEVEL_KEYS = ['kingsroad', 'orchard', 'mill', 'inn', 'oakwoods', 'fen', 'lake', 'ridge', 'depot', 'market', 'brew', 'iron', 'mine', 'caves', 'hold', 'cata', 'sporefall', 'abbey', 'garden'];   // the levels in order, down the valley
const STARTER = { hat: ['gnome', 'stocking'], hattip: ['none', 'pompom'], outfit: ['drifter'], legs: ['denim'], boots: ['work'], gloves: ['bare'], neck: ['none'], shoulder: ['none'], waist: ['belt'], face: ['none'], back: ['none'] };
const COS_BASE = { hat: 260, hattip: 120, outfit: 520, legs: 260, boots: 220, gloves: 180, neck: 160, shoulder: 240, waist: 200, face: 200, back: 320 };   // as meta.js priced them
// a piece's worth, for ordering only: its own price, or its place in the list
const worth = (slot, I) => I.price || (COS_BASE[slot] || 200) + 40 * (COSMETICS[slot].indexOf(I) % 4);
let SRC = null;
function build() {
  SRC = {}; const pool = [];
  for (const slot of COS_SLOTS) for (const I of COSMETICS[slot] || []) {
    const k = slot + ':' + I.id;
    if ((STARTER[slot] || []).includes(I.id)) SRC[k] = { kind: 'start' };
    else if (REWARD_COS.has(k)) SRC[k] = { kind: 'reward', from: REWARD_COS.get(k) };   // a rank or challenge gives it; it never drops (NOTES 168)
    else pool.push({ k, w: worth(slot, I) });
  }
  pool.sort((a, b) => a.w - b.w || (a.k < b.k ? -1 : 1));
  const half = Math.floor(pool.length * 0.45);
  pool.forEach((p, i) => { SRC[p.k] = i < half ? { kind: 'any' } : { kind: 'level', key: LEVEL_KEYS[Math.min(LEVEL_KEYS.length - 1, Math.floor((i - half) * LEVEL_KEYS.length / (pool.length - half)))] }; });
  // (NOTES 309) outfits on their own: they cost the most, so the list above put them all on the last levels. Now 60% of them
  // drop on any level and the rest are spread over every level from the first
  const fits = pool.filter((p) => p.k.startsWith('outfit:')), fa = Math.ceil(fits.length * 0.6);
  fits.forEach((p, i) => { SRC[p.k] = i < fa ? { kind: 'any' } : { kind: 'level', key: LEVEL_KEYS[Math.min(LEVEL_KEYS.length - 1, Math.floor((i - fa) * LEVEL_KEYS.length / Math.max(1, fits.length - fa)))] }; });
}
export const cosSource = (slot, id) => { if (!SRC) build(); return SRC[slot + ':' + id] || { kind: 'start' }; };
// what can drop on a level: the any-level pieces and that level's own
export function cosDropPool(levelKey) { if (!SRC) build(); return Object.entries(SRC).filter(([, s]) => s.kind === 'any' || (s.kind === 'level' && s.key === levelKey)).map(([k]) => k); }
export const cosChance = (E) => (E.isBoss ? 0.12 : E.elite ? 0.003 : 0.0005);   // (NOTES 299) elites 0.01 to 0.003, others 0.0008 to 0.0005
// the pieces that drop only on this level
export function cosOfLevel(levelKey) { if (!SRC) build(); return Object.entries(SRC).filter(([, s]) => s.kind === 'level' && s.key === levelKey).map(([k]) => k); }
