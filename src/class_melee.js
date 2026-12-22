// Class melee spells (NOTES 131): there are no melee weapons any more. Q casts the class's own close-range spell.
// (NOTES 333) about twice the reach they had and half as much damage again. Damage is a share of spell power; every one knocks enemies back, and some add a little more.
//   { name, cd (seconds), range, arc (degrees, 360 = all round), pct (of spell power), knock, lift, col, extra }
//   extra: 'stun' (seconds of stagger), 'slow', 'burn', 'pull' (drags them in instead of pushing)
export const CLASS_MELEE = {
  gunner: { name: 'Concussive Blast', cd: 6, range: 760, arc: 100, pct: 0.5, knock: 2300, lift: 480, col: [1, 0.8, 0.35], hex: '#ffcd5a', text: 'A blast from the muzzle that knocks enemies back.' },
  mage: { name: 'Warping Blast', cd: 6, range: 780, arc: 90, pct: 0.9, knock: 1900, lift: 320, col: [0.75, 0.5, 1], hex: '#b98cff', warp: true, text: 'A wave of warped air out of the palm. Enemies it does not kill are thrown back.' },
  gunslinger: { name: 'Gilded Strike', cd: 5, range: 650, arc: 75, pct: 1.0, knock: 900, lift: 260, col: [1, 0.82, 0.35], hex: '#ffcd5a', extra: { stun: 1, mark: 0.2, markT: 4 }, gild: true, text: 'A golden strike that dazes enemies and marks them. Marked enemies take 20% more damage from you for 4 seconds.' },   // (NOTES 307) was Pistol Whip; it replaces Deadeye on hold Q
  brawler: { name: 'Haymaker', cd: 5, range: 600, arc: 90, pct: 0.9, knock: 1800, lift: 520, col: [1, 0.45, 0.3], hex: '#ff6a4d', text: 'A huge swing that sends enemies flying.' },
  engineer: { name: 'Arc Wrench', cd: 6, range: 650, arc: 110, pct: 0.55, knock: 900, lift: 260, col: [0.45, 0.8, 1], hex: '#6ec8ff', extra: { stun: 2 }, text: 'A charged swing that shocks and stuns.' },
  sniper: { name: 'Stock Bash', cd: 5, range: 600, arc: 80, pct: 0.6, knock: 1200, lift: 300, col: [0.55, 0.9, 0.55], hex: '#8fe08f', extra: { slow: 0.6 }, text: 'A rifle-butt shove that knocks back and slows.' },
  bomber: { name: 'Powder Burst', cd: 7, range: 650, arc: 360, pct: 0.55, knock: 1400, lift: 460, col: [1, 0.55, 0.15], hex: '#ffa23a', extra: { burn: 0.3 }, text: 'A ring of fire all around you that knocks back and burns.' },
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
