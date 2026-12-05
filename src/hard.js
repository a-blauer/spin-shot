// (NOTES 283) Hard mode: an endgame fight against any boss, Behemoths too. To take one on you need one of each material
// from the five levels before it (the host's are spent when the run starts). Every hard mode is the same strength,
// whichever boss: the level is played at HARD_POWER, its boss with the strongest boss's health and a third more.
// Beating it gives each player a legendary gun from that boss's own pool (one they do not have yet; spores once they
// have them all). A legendary gun hits LEGEND_DMG times as hard as the plain one and wears an ornate finish
// (guns.js tier 5: black enamel, gold and ivory over the gun's top-tier hardware).
import { levels } from './levels.js';
import { matOfLevel, MAT } from './jewels.js';
import { Meta } from './meta.js';

export const HARD_POWER = 22, HARD_BOSS_HP = 1.35, LEGEND_DMG = 1.25, LEGEND_DUP = 5000;
// the bosses in the order you meet them (the levels with a boss, and the Behemoths), and each one's guns
const POOLS = [
  ['Copperhead', 'Saloon Six', 'Sidewinders'],                          // the first boss: the pistols
  ['Quarter Horse', 'Lawman', 'Intervention'],                          // the first Behemoth: the rifles
  ['Sawbuck', 'Homesteader', 'Stampede'],                               // the shotguns
  ['Rustler', 'Iron Mule', 'Thresher', 'Gusher'],                       // the bullet hoses
  ['Dynamite Dan', 'Boomtown', 'Bear Trap'],                            // the things that go bang
  ['Tesla Coil', 'Thunderhead', "Will-o'-Wisp", 'Hellfire Hose'],       // fire, frost and lightning
  ['Buzzsaw', 'Fan of Knives', 'Come-Back Kid', 'Loaded Dice'],         // the thrown ones
  ['Whaler', 'William Tell', 'Old Faithful'],                           // the oddities, for the last boss
];
export const hardBosses = () => levels().filter((L) => L.boss || L.behemoth);
export const isHardBoss = (L) => !!L && (L.boss || !!L.behemoth);
export const poolOf = (L) => { const i = hardBosses().findIndex((q) => q.n === (L && L.n)); return i < 0 ? [] : POOLS[i % POOLS.length]; };
// the materials a hard mode asks for: one each from the five levels before it that have one (and its own, if it is
// one of the first and there are not five before it)
export const gemsFor = (L) => { if (!L) return []; const out = []; for (let n = L.n - 1; n >= 1 && out.length < 5; n--) { const q = levels()[n - 1], M = q && matOfLevel(q.key); if (M && !out.includes(M.id)) out.push(M.id); }
  if (out.length < 5) { const M = matOfLevel(L.key); if (M && !out.includes(M.id)) out.push(M.id); } return out.reverse(); };
export const hardReady = (L) => isHardBoss(L) && L.n <= Meta.levelsCleared() && gemsFor(L).every((m) => Meta.matCount(m) >= 1);
export const spendHard = (L) => { if (!hardReady(L)) return false; for (const m of gemsFor(L)) Meta.spendMat(m, 1); Meta.save(); return true; };
export const gemName = (id) => (MAT[id] ? MAT[id].name : id);
// the reward: a legendary from the pool you do not have yet, or spores
export const grantLegend = (L) => { const left = poolOf(L).filter((g) => !Meta.legendary(g)); if (!left.length) { Meta.addSpores(LEGEND_DUP); return { spores: LEGEND_DUP }; }
  const g = left[Math.floor(Math.random() * left.length)]; Meta.setLegendary(g); return { gun: g }; };
