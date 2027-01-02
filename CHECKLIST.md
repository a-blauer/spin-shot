# What every new level has to pass before it goes live
Everything the user has criticised, as questions. Answer each one for the level at hand, in the notes, before the hotbuild. (Asked for 2026-12-25 18:12: "Are you taking into account the criticisms i've made about previous levels, bosses and behemoths when creating the new levels?")

## The place
1. Can every ammo box, bench and chest be walked up to and used? `things.py` (player, 2026-12-25: "the ammo boxes on copperdeep mine are covered"). Does anything float, sink or clip? `floats.py`, `pockets.py`, `clip.py`, `feet.py`; and look: feet of posts, tops of beams, backs of stones, people standing in the ground.
2. Is there room to run and kite everywhere? No blind corner, no lane behind a house, no dead-end nook, no small platform. "sections too small", "tight areas".
3. Can you get stuck, slide, or be carried? `slide.py`, `reach.py`, `snag.py`.
4. Is the main idea new? Look at the list of used mechanics in CHAPTERS.md. Two levels running must not be "basically the same thing".
5. Does the mechanic help the shooting instead of stopping it? No waiting, fetching, standing about.
6. Are there enough enemies, and do they come at you (not stand far off)? Do they find their way?
7. Is it in its chapter, and does it lead to the next place?
8. Does whatever falls down fall down properly (tops of buildings, parts that come off)?
9. No odd carts, statues or props that make no sense where they stand.

## The boss (and the Behemoth)
10. No charge that leaves him winded, stunned or off balance. No weak points to shoot for a damage phase. A weak place only takes more.
11. No ring shockwaves. Nothing spammed.
12. Can you see his head without looking straight up? Is he small enough for his arena?
13. Is he unpredictable: never the same move twice, no fixed order?
14. Is every blow marked on the ground where it lands, in time, and does what he does match the mark (a swing swings)?
15. Do his parts stay out of each other, out of the ground and out of the buildings?
16. Is he hard enough, and not harder than he looks? Numbers: no health or damage to make up for something else that was asked for.
17. Behemoths are fought alone.

## How it looks
18. Hold every creature up next to the carved ones (Old Ones, stag, the worm). No playdough, no cardboard: planes, bevels, grain. Look from as close as the player gets.
19. No blurry or low-resolution surface at eye height. No outline, no edge blur.
20. Fits the toy box: gnomish, storybook, its own colours. Not realistic, not generic.

## Words and signs
21. Goal text: clear the horde, then shoot the marked spot; names only what moves it on. Nothing under the title.
22. No words popping up in a fight for hits: a symbol and a sound.
23. Plain text. Nothing that sounds written by a machine, no cowboy talk.

## The rest
24. Frame time with a full horde (`prof.py`), triangles and draw calls (`tri.py`), how long it takes to get in (`enter.py`).
25. The same on both machines in co-op.
26. The level's card and the map picture show the new place.
27. An ammo box in every part where one is shut in or fights a boss (level 17 had none by the worm).
28. Spells, blasts, fire, bleeding and poison all work on the boss, and on the knots (`tests/boss508/`).
29. Can every knot, and everything else that has to be shot, be hit by a real bullet from where one stands? `tests/knots/shootable.py DIST KEY` (level 22's claw could not, 2026-12-26: the level could not be finished).
30. Look at it at the lowest performance setting as well (`perfLv` 4), near and far: the player's machine runs there at times. (Holes in the town's gnomes, 2026-12-26.)
31. Is there a place to stand where only flyers get at you (a wall, a stack, a roof)? `tests/jaws/perch.py` (level 25, 2026-12-27: the jaw itself was one).
32. Does a teammate have everything the host has on the screen: clock, steps, goal, end? (The Last Stand had none of it for guests, NOTES 519.)
33. Does it explain itself without a text? Whoever lives in a place looks like what the place did to it, and is made of something the rest of the game is made of. (Level 24 was knitted, inside a dragon, and brought the Blight: "im having a hard time grasping why a knitting boss is inside a dragon", 2026-12-28.)
34. A boss: does every hit of an attack with several hits go for where the player is by then? `tests/review/beyes.py`, `eyes.py` print how far from him each mark comes up. ("she attacks where you dodged from for a few seconds and shes easily punished", 2026-12-28.)
35. A boss: does it look at you while it attacks, whenever its body can? The same tools print how many degrees its face is off; `facing.py` for body and face against time. ("when she just stares foward it kind of breaks immersion", 2026-12-28.)
36. A boss: does any part of it jump from one step to the next, or go from rest to full speed at once? `snaps.py` (chapter bosses), `snapb.py` (Behemoths) list what jumps, in which move. Above 7% of its height: look at it (`dumpview.py`).
37. A creature's rig: is any wall of it turned away (mouth, sleeve, crown, hem)? `insideout.py`; and look into its mouth, wide open, from six sides (`mouths.sh OUT SETS NAMES 28 0 0`): only gums, teeth and tongue may show, no scarf, no shirt, no sky (NOTES 588).
38. Is every new enemy ONE whole shape (body, face, hands, clothes with their sleeves), with only what it wears or holds as its own piece? ("when modeling our enemies they need to be whole shapes rather than overlapping objects", 2026-12-29.) Look at it from behind, from above and with its arms up. MODEL_LOOK.md "Whole shapes".
39. Has it been looked at from a cold start: `cold.py DIST OUT KEY`, a fresh page, the board's own Play button, the loading screen, nothing loaded ahead, then every creature that lives there? (The boars of level 26 were white blobs for everybody but me: NOTES 586.)
40. Has a friend's screen been LOOKED at beside the host's (`tests/sea/duo_reef.py`), and are the enemies the same kinds on both? (All seafolk were goblins there for two levels, 2026-12-31: a limit in net.js the list of kinds had outgrown.)
41. Does a floor or wall that comes or goes during a level (a stage, a bridge, a ramp) exist for EVERYTHING: the player and his bullets (`g.phys.addDoor`), the enemies and `zoneZ` (`Terrain.slabs`), the marks on the floor (`Terrain.relay()`), the walking grid? Walk, run, slide and dash over its edge, and let a bot fight on it. (Level 34's fallen stage: the player fell through, the enemies funneled, the marks stood on edge. NOTES 599.)
42. A boss's move with an extra number: only its name, its time and ONE whole number (`act.r`) travel to a friend's machine, so the number has to travel as that, and its gait needs a default. Run a duo with the boss (`BOSS=1 tests/sea/duo_stage.py`): 0 errors, the same picture on both. (The Siren's bones were NaN on the friend's screen, and that stopped his sound and then his game. NOTES 599.)
43. An animal on four legs: turn it by 180° in half a second (walk round it, dash past it). Do its legs come along, or does a leg stay behind, cross under its belly and stretch into a slab? (The Siren's fish, NOTES 599: `far > 92` steps at once, a foot never crosses the middle.)
44. What sticks out of what, seen from the side: do the boards of a gable come through the roof, the beam of a wall through its tiles, a hoop through a barrel? A thing with a hollow or a belly needs its neighbours cut to the same curve (`props_hollow.js tuck`). Look at every house from the side and from behind, close by. (NOTES 607: the gables of both towns of chapter 8 stuck out of their roofs.)
45. Who may come six at a time? A swarm takes any small kind of the level: a kind with a cap under 10 never (NOTES 607: six Chanters, each of them raising skeletons).
46. A new hook that the game asks of EVERY level (`rule.X()` in main.js or game.js): does another level already have a method of that name for something else? `grep -n "  X(" src/rules*.js` before naming it. (NOTES 609: the loading screen asked `rule.behind()` for its jobs; in 25 levels that means "is he lagging behind" and answers false. None of them would have loaded.)
47. Does something hang in an opening? Bricks, cracks, ivy, splinters and curtains are laid on a wall by numbers: in a wall with a window some of them end up in the window. Look at every variant (k = 0, 1, 2 ...) from the front. What hangs needs what it hangs from (a rod, brackets). (NOTES 609)
48. Does the outside of a building reach into its inside? Walk along every inner wall: a tower, a buttress or a chimney that goes through it stands in the room, without a solid (`clip.py` names the shape). And steps, shelves and stands one can see from the side: does each of them reach the ground? (NOTES 611)
49. Does the light come from above? `air.sun` is [x, y, UP], y as in the arena. Look at the first picture of a new place: which side of a stone is lit, and where does its shadow lie? (NOTES 612)
50. Does every mark lie on the floor? Its height is taken from the ground under its own middle: one with its middle outside the fight's floor needs `lift` (NOTES 612). And does a mark on the floor hide what it warns of (a big yellow area with the arm lying in it)? Then let only a strip of it run ahead.
51. What moves by itself and changes what it does: measure it (`tests/night/barrow_snap.js`): nothing may jump between two pictures, elbows and shadows included.
52. Can the horde come after you over every way that opens? `tests/review/ways.py DIST KEY`: 99 to 100% of the cells of every part. Ground that falls away under a crossing counts as too steep: `Tn.ways`. (NOTES 613: level 31 could not be finished)
53. Is every part equally full? Let the bot play it (`tests/night/playfilm.py`) and read how many are about, part by part, the part after a lock above all.
54. Is there a place where you fit and the horde does not? `tests/ch4/pockets.py` ("off" must be empty) and `tests/night/safe.py`. Fill it with things that belong there.
55. Round things and cloth in one piece: no bands, no tiles, on creatures either (`tests/night/patches.py`, `tools/soft_folk.py`).
56. What stands far away must stand on something that can be seen from everywhere: a hill as light as the haze is gone, and what is on it hangs in the air.
57. Look at every thing from the side too (a niche, a frame, a flat front): the narrow side is the one that gets forgotten.
58. A new level belongs into `PLACE` in audio.js (which sound files it needs).
59. After a prop has been moved: `things.py` (ammo crates still free?), `floats.py`, `pockets.py`.
60. Does anything that comes up in a fight (a card, a badge, a sign) show a piece of a big picture sheet, or have its picture made at that moment? It must be small, its own and ready beforehand (NOTES 615).
61. Do the marks ("Go there") stand over what you walk on, also where that is a stage, a deck or a bridge (`tests/night/marks.js`)? And do two players get through together (`tests/night/duo_walk.py DIST N`)?
62. Sounds (NOTES 616): is everything new played with `audio.play / playAt / gunSound` (never with pieces of its own: a hundred of them are a hitch a minute later), is a sound that is put together worked out with `audio.baked`, is one that is also a loop in `WHOLE`, and are the level's files in `PLACE`?
