// (NOTES 283, 287) Hard mode: an endgame fight against a Behemoth. To take one on costs
// spores (the host's, spent when the run starts). Every hard mode is the same strength,
// whichever boss: the level is played at HARD_POWER, its boss with the strongest boss's health and a third more.
// Beating it gives each player a legendary gun from that boss's own pool (one they do not have yet; spores once they
// have them all). A legendary gun hits LEGEND_DMG times as hard as the plain one and wears an ornate finish
// (guns.js tier 5: black enamel, gold and ivory over the gun's top-tier hardware).
import { levels } from './levels.js';
import { Meta } from './meta.js';

export const HARD_POWER = 22, HARD_BOSS_HP = 1.35, LEGEND_DMG = 1.25, LEGEND_DUP = 5000;
// (NOTES 287) hard mode is for the Behemoths only (the user: not the level bosses). Each Behemoth's guns, in the order you
// meet them; together they are all the live guns.
const POOLS = [   // (NOTES 455) five of them now, one for each chapter
  ['Copperhead', 'Saloon Six', 'Sidewinders', 'Rustler', 'Chatterbox', 'Carpenter', 'William Tell'],   // pistols and light guns
  ['Quarter Horse', 'Lawman', 'Long Rider', 'Triple Crown', 'Surveyor', 'Mammoth', 'Intervention'],   // rifles
  ['Sawbuck', 'Homesteader', 'Stampede', "Dragon's Breath", 'Blunderbuss', 'Doorknocker', 'Iron Mule', 'Thresher'],   // shotguns and machine guns
  ['Dynamite Dan', 'Boomtown', 'Bear Trap', 'Tesla Coil', 'Thunderhead', "Will-o'-Wisp", 'Hellfire Hose', 'Windfall', 'Thumper', 'Gusher'],   // explosives and elements
  ['Buzzsaw', 'Fan of Knives', 'Come-Back Kid', 'Loaded Dice', 'Whaler', 'Old Faithful'],   // thrown guns and oddities
];
export const hardBosses = () => levels().filter((L) => L.behemoth);
export const isHardBoss = (L) => !!L && !!L.behemoth;
export const poolOf = (L) => { const i = hardBosses().findIndex((q) => q.n === (L && L.n)); return i < 0 ? [] : POOLS[i % POOLS.length]; };
// (NOTES 410) what a hard mode costs: spores (it was one of each jeweler's material until those went)
export const hardCost = (L) => { const i = hardBosses().findIndex((q) => q.n === (L && L.n)); return i < 0 ? 0 : 1500 + 500 * i; };
export const hardReady = (L) => isHardBoss(L) && L.n <= Meta.levelsCleared() && Meta.spores() >= hardCost(L);
export const spendHard = (L) => hardReady(L) && Meta.spend(hardCost(L));
// the reward: a legendary from the pool you do not have yet, or spores
export const grantLegend = (L) => { const left = poolOf(L).filter((g) => !Meta.legendary(g)); if (!left.length) { Meta.addSpores(LEGEND_DUP); return { spores: LEGEND_DUP }; }
  const g = left[Math.floor(Math.random() * left.length)]; Meta.setLegendary(g); return { gun: g }; };
