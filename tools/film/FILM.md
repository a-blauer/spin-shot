# The title's film (NOTES 581)

Filmed in the game itself, shot by shot (`film.py`, `rig.js`, `shots/*.js`), cut to the song, played as a video behind the logo and the menu.

- 2560 x 1072 (2.39:1), 60 pictures a second, 24 bars of 1.6552 s = 39.72 s. One beat = 0.4138 s = 24.83 pictures.
- Film time 0 = bar 1 of the song (1.681 s into `menu_song.mp3`). The song goes from bar 73 back to bar 1, so the film runs three times through it and every cut stays on a beat.
- The logo and the menu cover the left 37 %: what matters happens right of the middle (0.62 across).
- No sound of its own: the title song plays.
- Preview: `./prev.sh s05 10 4` (every 10th picture, 4 to a row) -> `/tmp/gob/s05.jpg`.

| bar | shot | level | what |
|---|---|---|---|
| 1 | s01 | 1 | between their boots, the horde ahead; then their faces: heads down, and up on the last beat |
| 2 | s02a s02b s02c | 1 | close up on the hands: the Saloon Six, the Sawbuck, the Stampede |
| 3 | s03 | 2 | the horde comes down from the castle and runs over the lens |
| 4 | s04 | 2 | the Gunslinger dives over them, time nearly stops, the lens goes round to his face |
| 5, 6 | s05 | 2 | his own eyes: lands among them, both guns, slides under a big one, up, Fan the Hammer, a bomb |
| 7 | s07 | 26 | the boars go through the goblins with the gnomes on their backs |
| 8 | s08 | 21 | two of them glide over the lens and out over the valley |
| 9 | s09 | 28 | night in the goblins' pit: the Mage lifts her hands, Lightning Storm |
| 10 | s10 | 15 | two lights in the dark, then the engine; the Engineer gets out of the way at the last moment |
| 11 | s11 | 27 | out of the great catapult, over the roofs, down in the middle of them |
| 12 | s12 | 29 | they run; behind them comes a gnome five times too big |
| 13 | s13 | 17 | one bullet, all the way, through five of them and into the big one |
| 14, 15 | s14 s15 | 27 | the wolf: the Gunslinger runs from him, then lies under him with both guns up |
| 16 | s16 | 23 | the Brawler rides the dragon in low and the fire goes ahead |
| 17 | s17 | 22 | the Brawler's blade through his own eyes |
| 18 | s18 | 6 | Carpet Bomb: the Bomber walks away from it and does not look round |
| 19 | s19a s19b | 20, 24 | the Leviathan; the Mother Mold |
| 20 | s20a s20b | 5, 10 | the Keepbreaker; Sister Wither |
| 21 | s21 | 12 | High Noon under the station roof |
| 22-24 | s22 | 25 | all five back to back, the lens goes round them, everything goes up; from the start |

## From the shots to the video

1. `./final.sh s01 s02a ...` draws every picture at full size to `/tmp/film/f/SHOT/` (a build of its own in `/tmp/film/dist`, so that work can go on; 5 to 8 seconds a picture without a graphics card, about four hours in all).
2. `python3 cut.py link /tmp/film/f /tmp/film/all`, `python3 cut.py sheet /tmp/film/all /tmp/film/sheet.jpg` to see it whole.
3. `./encode.sh` makes the three videos and the still (`public/ui/title/`).

A new shot: its first line names the level (`key`), the creatures' sets (`folk`, `body`) and its length; what the lens, the gnomes and the enemies can be told is in `rig.js` (`L.*`).
