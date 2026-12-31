// Class melee spells (NOTES 131): there are no melee weapons any more. Q casts the class's own close-range spell.
// (NOTES 333) about twice the reach they had and half as much damage again. Damage is a share of spell power; every one knocks enemies back, and some add a little more.
//   { name, cd (seconds), range, arc (degrees, 360 = all round), pct (of spell power), knock, lift, col, extra }
//   extra: 'stun' (seconds of stagger), 'slow', 'burn', 'pull' (drags them in instead of pushing)
// (NOTES 544) only the classes that have no ability of their own on hold Q. The others had a second blast on Z
import { COOL } from './cooldowns.js';
export const CLASS_MELEE = {
  gunner: { name: 'Concussive Blast', cd: COOL.gunner.q, range: 760, arc: 100, pct: 0.5, knock: 2300, lift: 480, col: [1, 0.8, 0.35], hex: '#ffcd5a', text: 'Damages enemies in front of you and knocks them back.' },
  mage: { name: 'Warping Blast', cd: COOL.mage.q, range: 780, arc: 90, pct: 0.9, knock: 1900, lift: 320, col: [0.75, 0.5, 1], hex: '#b98cff', warp: true, text: 'Damages enemies in front of you and knocks them back.' },
  gunslinger: { name: 'Gilded Strike', cd: COOL.gunslinger.q, range: 650, arc: 75, pct: 1.0, knock: 900, lift: 260, col: [1, 0.82, 0.35], hex: '#ffcd5a', extra: { stun: 1, mark: 0.2, markT: 4 }, gild: true, text: 'Stuns enemies in front of you and marks them. Marked enemies take more damage from you.' },   // (NOTES 307) was Pistol Whip; it replaces Deadeye on hold Q
};
// each class's own grenade (an index into GRENADES): the only kind it finds
export const CLASS_GRENADE = { mage: 2, gunner: 1, gunslinger: 0, brawler: 0, engineer: 3, sniper: 2, bomber: 4 };

// Quick melee on V (NOTES 151): each class's own close blow, separate from the Q spell. Damage is a share of what an
// ordinary enemy of this level is built with (data.js hordeHealth), so it keeps up with the levels: the Gunner's knife
// drops a small enemy in one, an ordinary one in three. It hits the nearest enemy in front (cleave: how many it can go
// through), and a hit from behind or on a staggered enemy does double.
//   { name, model (viewmodel melee model), range, arc, cd, share (of hordeHealth), cleave, knock }
export const CLASS_QUICK = {
  gunner: { name: 'Knife', model: 'knife', range: 175, arc: 75, cd: 0.5, share: 0.5, cleave: 1, knock: 260 },
  mage: { name: 'Staff', model: 'staff', range: 200, arc: 60, cd: 0.55, share: 0.5, cleave: 2, knock: 420 },
  gunslinger: { name: 'Knife', model: 'knife', range: 175, arc: 75, cd: 0.5, share: 0.5, cleave: 1, knock: 260 },
  brawler: { name: 'Knuckles', model: 'knuckles', range: 160, arc: 90, cd: 0.45, share: 0.6, cleave: 2, knock: 500 },
  engineer: { name: 'Wrench', model: 'wrench', range: 190, arc: 80, cd: 0.6, share: 0.55, cleave: 2, knock: 380 },
  sniper: { name: 'Knife', model: 'knife', range: 175, arc: 75, cd: 0.5, share: 0.5, cleave: 1, knock: 260 },
  bomber: { name: 'Knife', model: 'knife', range: 175, arc: 75, cd: 0.5, share: 0.5, cleave: 1, knock: 260 },
};
