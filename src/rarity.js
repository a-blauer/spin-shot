// (NOTES 479) How rare each gun is. In a file of its own, with nothing it needs: mastery.js reads it while data.js and meta.js
// are still being set up.
// A rare gun only turns up once your mastery level (how many guns you have taken to the top) is high enough for it. (NOTES 483) Each has a level
// of its own, one after another, the strongest last; its rarity says how far along that road it is. The rarer ones hit a little harder. Every gun not named here is Common, and there from the start. The number beside a gun is what its damage was
// multiplied by for that: measured (tests/dps2, NOTES 431) so that each lands at or a little over the Commons, by its rarity. Those
// that were already well ahead (Rustler, William Tell, Old Faithful, Hellfire Hose, Gusher) got nothing.
export const GUN_ML = {
  Doorknocker: 1, Windfall: 2, Thumper: 3, Mammoth: 4, Whaler: 5, Boomtown: 6, Surveyor: 7, "Dragon's Breath": 8,
  Carpenter: 9, 'Long Rider': 10, 'Come-Back Kid': 11, "Will-o'-Wisp": 12, Thresher: 13, 'Loaded Dice': 14, 'Tesla Coil': 15, Rustler: 16,
  Buzzsaw: 18, Thunderhead: 20, 'Fan of Knives': 21, 'William Tell': 23, 'Old Faithful': 25, 'Hellfire Hose': 27, Gusher: 29,   /* between them, a piece of clothing or a gun skin: every level up to 30 gives something */
};
export const RAR_ORDER = ['Common', 'Uncommon', 'Rare', 'Epic', 'Legendary'];
// on a dark ground: bone, moss, river, ember, gold; and the same as ink, for the cream cards
export const RAR_INK = { Common: '#7d6a4c', Uncommon: '#48791f', Rare: '#1f6d94', Epic: '#c0411a', Legendary: '#a4700a' };
export const GUN_RAR = {
  Uncommon: { Doorknocker: 1.16, Windfall: 1.18, Thumper: 1.17, Mammoth: 1.17, Whaler: 1.04, Boomtown: 1.04, Surveyor: 1.03, "Dragon's Breath": 1.03 },
  Rare: { Carpenter: 1.05, 'Long Rider': 1.05, 'Come-Back Kid': 1.07, "Will-o'-Wisp": 1.05, Thresher: 1.05, 'Loaded Dice': 1.05, 'Tesla Coil': 1.16, Rustler: 1 },
  Epic: { Buzzsaw: 1.18, Thunderhead: 1.08, 'Fan of Knives': 1.08, 'William Tell': 1, 'Old Faithful': 1, 'Hellfire Hose': 1, Gusher: 1 },
};
