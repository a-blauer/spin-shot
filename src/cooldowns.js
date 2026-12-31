// (NOTES 589) How long every class's abilities take to be ready again, in seconds, before ranks, additions and jewelry. The only place these
// numbers are: the spells (spells.js), hold Q (class_melee.js, classes.js), the hook (player.js) and the Training Yard's rows (ability_ups.js) read them here.
//   q: hold Q of the classes that cast it as a spell, f: hold Q of the others, 1 to 4: the keys
export const COOL = {
  gunner: { q: 8, 1: 22, 2: 60, 3: 45, 4: 150 },
  mage: { q: 10, 1: 8, 2: 24, 3: 36, 4: 110 },
  gunslinger: { q: 9, 1: 13, 2: 28, 3: 14, 4: 60 },
  brawler: { f: 11, 1: 10, 2: 17, 3: 28, 4: 60 },
  engineer: { f: 42, 1: 32, 2: 20, 3: 36, 4: 75 },
  sniper: { f: 11, 1: 3, 2: 26, 3: 5, 4: 120 },
  bomber: { f: 20, 1: 20, 2: 12, 3: 28, 4: 80 },
};
