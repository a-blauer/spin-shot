// (NOTES 430) guns are found on levels, not won by ranks and challenges: any level can drop any gun you do not have. Each player
// rolls their own kills, and (NOTES 479) a rarer gun only turns up once your mastery level is high enough for it. Measured (gunrate.py): 0.3 to 0.45 a level before NOTES 476, about 0.4 to 0.55 since: a gun every second level or so, and never more than two in one.
import { Meta, shopGuns, gunOpen } from './meta.js';
export const GUN_CAP = 2;
export const gunChance = (E) => (E.isBoss ? 0.15 : E.champion ? 0.035 : E.elite ? 0.0025 : E.swarm ? 0.000065 : 0.00019);   // (NOTES 476) all of it up by a quarter
// the guns still to find; pend: ones already lying about
export const gunsLeft = (pend) => shopGuns().filter((w) => !w.legend && gunOpen(w) && !Meta.ownsGun(w.name) && !(pend && pend.has(w.name))).map((w) => w.name);
export const gunsShut = () => shopGuns().filter((w) => !w.legend && !gunOpen(w) && !Meta.ownsGun(w.name));   // still behind a mastery level
export const gunsAll = () => shopGuns().filter((w) => !w.legend).length;
