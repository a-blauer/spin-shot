// (NOTES 430) guns are found on levels, not won by ranks and challenges: any level can drop any gun you do not have. Each player
// rolls their own kills. Measured (gunrate.py): 0.3 to 0.45 a level, so about one level in three gives one, and none gives more than two.
import { Meta, shopGuns } from './meta.js';
export const GUN_CAP = 2;
export const gunChance = (E) => (E.isBoss ? 0.12 : E.champion ? 0.028 : E.elite ? 0.002 : E.swarm ? 0.00005 : 0.00015);
// the guns still to find; pend: ones already lying about
export const gunsLeft = (pend) => shopGuns().filter((w) => !w.legend && !Meta.ownsGun(w.name) && !(pend && pend.has(w.name))).map((w) => w.name);
export const gunsAll = () => shopGuns().filter((w) => !w.legend).length;
