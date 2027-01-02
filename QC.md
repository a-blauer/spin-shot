# Quality check of levels 26 to 40
User, 2027-01-01 12:27: "After youre done, do a deep and thorough quality check for all map levels past 25. Heavily refine anything lacking, and fix any glitches or bugs for them, even redesign certain things that dont feel up to par if needed."

How: one level after the other, each with these passes. What was found stands under the level, with [x] when it is put right.
T the map tools (maptests2.sh: floats things pockets feet plan slide clip reach snag shootable loose tri enter perchall; blackbits, insideout, coplane, bare) · W walked through in pictures, all sides · P every kind of prop close up · C every creature: look (front, side, back, mouth), walk, attacks, death · B the boss, every move filmed and from the player's eyes, snaps · M the mechanic played from start to end by the bot, the words, the signs, the times · D two players · S speed

| level | T | W | P | C | B | M | D | S |
|---|---|---|---|---|---|---|---|---|
| 26 redroad | | | | | | | | |
| 27 fling | | | | | | | | |
| 28 bowl | | | | | | | | |
| 29 granny | | | | | | | | |
| 30 bigthrone | | | | | | | | |
| 31 harbor | | | | | | | | |
| 32 fleet | | | | | | | | |
| 33 reef | | | | | | | | |
| 34 stage | | | | | | | | |
| 35 wrecks | | | | | | | | |
| 36 hollow | | | | | | | | |
| 37 clock | | | | | | | | |
| 38 mirror | | | | | | | | |
| 39 candle | | | | | | | | |
| 40 barrow | | | | | | | | |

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
