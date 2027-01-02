# Quality check of levels 26 to 40
User, 2027-01-01 12:27: "After youre done, do a deep and thorough quality check for all map levels past 25. Heavily refine anything lacking, and fix any glitches or bugs for them, even redesign certain things that dont feel up to par if needed."

How: one level after the other, each with these passes. What was found stands under the level, with [x] when it is put right.
T the map tools (maptests2.sh: floats things pockets feet plan slide clip reach snag shootable loose tri enter perchall; blackbits, insideout, coplane, bare) · W walked through in pictures, all sides · P every kind of prop close up · C every creature: look (front, side, back, mouth), walk, attacks, death · B the boss, every move filmed and from the player's eyes, snaps · M the mechanic played from start to end by the bot, the words, the signs, the times · D two players · S speed

| level | T | W | P | C | B | M | D | S |
|---|---|---|---|---|---|---|---|---|
| 26 redroad | x | x | x | x | - | x | - | x |
| 27 fling | x | x | x | x | x | x | - | x |
| 28 bowl | x | x | x | x | - | - | - | x |
| 29 granny | x | x | x | x | - | x | - | x |
| 30 bigthrone | x | x | x | x | x | x | - | x |
| 31 harbor | x | x | x | x | - | x | - | x |
| 32 fleet | x | x | x | x | x | x | - | x |
| 33 reef | x | x | x | x | - | x | - | x |
| 34 stage | x | x | x | x | x | x | - | x |
| 35 wrecks | x | x | x | x | x | x | - | x |
| 36 hollow | x | x | x | x | - | x | - | x |
| 37 clock | x | x | x | x | x | x | - | x |
| 38 mirror | x | x | x | x | - | x | - | x |
| 39 candle | x | x | x | x | x | x | - | x |
| 40 barrow | x | x | x | x | x | x | - | x |

Start: level 40 live as 66894a6 (2027-01-01 13:14), main artifact 1798838066-21f4, range 1798838069-28ac. Tools: /tmp/qc/playfilm.py + pf.sh (a bot plays a whole level, a picture every N seconds; in the repo tests/night/playfilm.py), /tmp/qc/at.sh (pictures from chosen places), map tools /tmp/w39/maptests2.sh.

## Findings
(what was wrong, what was done; NOTES 613)
- All levels: round and cloth things laid in quads of different brightness ("squares"): towers, domes, sails, tents, curtains, barrels, columns, bones, bells, clams, corals, the organ's skull. Now one surface each (`soften`, `rounded`, `cloth`, wooden staves in one tone).
- All levels: blood on the lens was counted in frames, at 20 FPS it stayed three times as long. By the clock now.
- Bosses: under steady fire a boss was pure white 4 to 6 tenths of the time. His flash is 38% now and never more than once in 0.17 s.
- 26: nothing but squares. The corner at (-2295, -5258) is a corner, not a nook.
- 28: ears of the big mouth, sacks.
- 29: Granny's hut had bare gray walls in squares: whitewash with laths showing. The cooking pot was half iron, half black in stripes: iron outside, black inside.
- 30: carpet, flags, shield painted as if it were wood, cushion (a gold cord and tassels now), curtain.
- 31: the docks were laid like stone slabs and bare: boards with grain and nails, lines of signal flags from the mast in the basin, along the market's edge and down from the lighthouse.
- 32: lanes an arm wide behind the cannons, racks, casks and coils along the rails: the horde could not get in, nobody hit you there (the bot stood in one for 16 minutes). Everything stands hard against the rail now.
- All levels in parts: who was left behind and saw you from where he could not come stayed there for good. Gone after 12 to 26 seconds now, another comes instead. ways.py: every way that opens can be walked by the horde (but for the catapult of 27 and the ropes of 32).
- All levels: marks that lie over each other made a white floor (31, 36 to 38). Thinner now, the rims stay.
- 26: a haze in the gorge under the bridge.
- 30: a small stone block hung 40 cm in the air.
- 31: **could not be finished** when somebody was left behind: the edges under both crossings were shut for the horde. Two corners (under the cliff, behind the last house) filled with nets, pots and crates. Flags, boards: see above.
- 32, 33: brain corals were smudged balls: folds now. Casks off the ammo crate at (1800, -10350).
- 33 to 35: creatures that are balls (Puffer, Jelly, Angler) had bands: one surface.
- 36, 37: the third part was half empty (17 to 45 enemies instead of 80 to 120). Cobbles are crisp. 36: hollow roots of the trees on the rim.
- 38: niches of the garden mirrors were green boards from the side; the cathedral across the lake hung in the air; you went looking for the last five before you could cross.
- 39: nothing but a stripe of 2 m by the entrance where only long arms reach.
- 40: the turf over the giant was laid in tiles.

