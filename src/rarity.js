// (NOTES 479) How rare each gun is. In a file of its own, with nothing it needs: mastery.js reads it while data.js and meta.js
// are still being set up.
// A gun's rarity says one thing: how many guns you must have taken to the top (your mastery level) before it can
// turn up. The rarer ones hit a little harder. Every gun not named here is Common. The number beside a gun is what its damage was
// multiplied by for that: measured (tests/dps2, NOTES 431) so that each lands at or a little over the Commons, by its rarity. Those
// that were already well ahead (Rustler, William Tell, Old Faithful, Hellfire Hose, Gusher) got nothing.
export const RAR_ML = { Common: 0, Uncommon: 1, Rare: 2, Epic: 4 }, RAR_ORDER = ['Common', 'Uncommon', 'Rare', 'Epic', 'Legendary'];
// on a dark ground: bone, moss, river, ember, gold; and the same as ink, for the cream cards
export const RAR_INK = { Common: '#7d6a4c', Uncommon: '#48791f', Rare: '#1f6d94', Epic: '#c0411a', Legendary: '#a4700a' };
export const GUN_RAR = {
  Uncommon: { Doorknocker: 1.16, Windfall: 1.18, Thumper: 1.17, Mammoth: 1.17, Whaler: 1.04, Boomtown: 1.04, Surveyor: 1.03, "Dragon's Breath": 1.03 },
  Rare: { Carpenter: 1.05, 'Long Rider': 1.05, 'Come-Back Kid': 1.07, "Will-o'-Wisp": 1.05, Thresher: 1.05, 'Loaded Dice': 1.05, 'Tesla Coil': 1.16, Rustler: 1 },
  Epic: { Buzzsaw: 1.18, Thunderhead: 1.08, 'Fan of Knives': 1.08, 'William Tell': 1, 'Old Faithful': 1, 'Hellfire Hose': 1, Gusher: 1 },
};
