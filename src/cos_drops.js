// Cosmetic drops (NOTES 134): clothes are no longer sold or earned by stats. Every piece outside the starter kit drops, rarely, from enemies, and any
// of them on any level (NOTES 476: the finer half used to belong to one level each). A few are given for a rank or a challenge instead, and never drop.
import { elitePay } from './data.js';
import { COSMETICS } from './cosmetics.js';
import { REWARD_COS } from './meta.js';   // used inside build() only, after both modules have loaded

export const COS_SLOTS = ['hat', 'hattip', 'outfit', 'legs', 'boots', 'gloves', 'neck', 'shoulder', 'waist', 'face', 'back'];
const STARTER = { hat: ['gnome', 'stocking'], hattip: ['none', 'pompom'], outfit: ['drifter'], legs: ['denim'], boots: ['work'], gloves: ['bare'], neck: ['none'], shoulder: ['none'], waist: ['belt'], face: ['none'], back: ['none'] };
let SRC = null;
function build() {
  SRC = {};
  for (const slot of COS_SLOTS) for (const I of COSMETICS[slot] || []) { const k = slot + ':' + I.id; SRC[k] = (STARTER[slot] || []).includes(I.id) ? { kind: 'start' } : REWARD_COS.has(k) ? { kind: 'reward', from: REWARD_COS.get(k) } : { kind: 'any' }; }   // a rank or challenge gives it; it never drops (NOTES 168)
}
export const cosSource = (slot, id) => { if (!SRC) build(); return SRC[slot + ':' + id] || { kind: 'start' }; };
export function cosDropPool() { if (!SRC) build(); return Object.entries(SRC).filter(([, s]) => s.kind === 'any').map(([k]) => k); }
export const cosChance = (E) => (E.isBoss ? 0.15 : E.elite ? 0.0038 * elitePay(E) : 0.00063);   // (NOTES 299) elites 0.01 to 0.003, others 0.0008 to 0.0005; (NOTES 476) all of it up by a quarter
