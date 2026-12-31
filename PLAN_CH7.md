# Chapter 7: The Sea (levels 31 to 35, region 6, mastery 8 to 12). Seafolk
User, 2026-12-29 14:00: "The chapter after that you will be sea themed and you're fighting menacing seafolk. … Keep in mind all that we learned and what our standard is visually and mechanically for our game. These should be built just as well." (All enemies new; whole shapes, not overlapping objects; harder with every level.)

Written 2026-12-30 while the title film was being packed. Nothing here is built yet.

## The thread through it
The harbor towns have heard what the gnomes did to the goblins and send for them: the seafolk come up at night and pull ships, piers and whole streets down with them. Running joke: King Pipsqueak is out there in his crown (he sailed off in it at the end of level 30). One sees him drift by in 31, he is stuck on the reef in 33, and in 35 the Behemoth picks his crown up and puts it on.

## The levels
| | key | place, hour | what is new to do there | boss |
|---|---|---|---|---|
| 31 | `harbor` | **Gull Harbor**: a town on stilts, stormy morning, the open sea on one side | **Harbor guns**: big brass cannons on the quay you step up to and fire yourself. Boats full of seafolk row in; what you sink never lands, what lands unloads on the quay. (Boats can be shot with any gun too.) | none |
| 32 | `fleet` | **The Drowned Fleet**: big ships lashed together in a circle, sunset, high swell | **Masts**: shoot a mast's stays and it falls the way you are looking from: over the horde, and as the bridge to the next ship | **Captain Eightfinger**, an octopus: stands on four arms, fights with four, each with something else in it (pistols, cutlass, anchor, rum and a torch, a ship's wheel). New arms take up new things |
| 33 | `reef` | **The Sunken City**: under water, green light from above, coral on old houses | **You swim**: jumps carry you three times as high and you sink slowly; currents run through the streets like rivers, for you and for them; jellyfish as trampolines | none |
| 34 | `stage` | **The Shell Theatre**: a grotto with a giant shell as the stage, moonlight, seats of coral | **Conches**: shoot one and its blast throws everything in front of it off its feet, over the edge | **The Siren**. She sings, she is beautiful. At 60 % the light behind her goes on: she is the lure on the forehead of an anglerfish as big as the stage |
| 35 | `wrecks` | **The Beach of Wrecks**: low tide, sunrise, hulls in the sand | the Behemoth's level, alone with him | **Old Clatter**, a hermit crab as big as a house who changes his house: a shipwreck (broadsides), a lighthouse (its light), and last the goblin king's crown, with the king in it |

Bosses at maps 2 and 4, the Behemoth fifth, as everywhere. Power 31, 33, 35, 35, 37 (to be measured against the bot); the NUMBER of enemies stays capped at level 29's, they get tougher, not more.

## Used elsewhere, so not here
Water that sinks or drains (7, 20), a train or wagon through the arena (11, 15), riding (22, 23, 26), being thrown (27), light led about (17), cages and nets dropped on them (16), bells (20), a mount for the boss (27), a boss who shrinks (29, 30), chests that bite (22), burrowing bosses (17, 19). The Whaler gun was disliked: no harpoon for the player.

## The seafolk (sets `sea1`, `sea2`), each one whole shape, carved like the goblins
| name | body | does |
|---|---|---|
| Finling | a small fish on two legs, big mouth, bone spear, runs bent forward in shoals | the horde's many; the spear is thrown now and then |
| Pincher | a crab on six legs, one huge claw held before it like a shield, comes at you sideways | bullets stop at the claw; go round it, or blow it up |
| Puffer | round, slow, cross | blows itself up when near: mark, then spines all round |
| Eel | long, stands up like a snake, two thin arms | lightning along the ground in a line (marked), jumps from one player to the next |
| Lobster | armoured, tall, in a sea coat | shoots a hook from far: a lane mark |
| Jelly | floats, lamp inside, strings hanging | slows whoever is under it, pops |
| Angler | the big one: mouth to the hips, a lamp over it | walks up, opens its mouth and pulls you in (cone), then bites. A brute |
| Sharkman | tall, thin, fast, a saw in his hand | elite: circles, then comes in for three cuts, each aimed anew |
| Sea witch | an old woman of the sea, hair of weed, staff with a pearl | calls Finlings out of puddles, heals |

## What the sea needs before anything else
- Water one looks at all the time: `sea.js` (made for the end of level 30) with swell, foam at walls and posts, rain rings; under water: light nets on the floor, a blue far end, bubbles, weed that sways.
- Boats, ships, piers, shells, coral, kelp: `props_sea.js`, `props_ship.js`.
- `folk_moves.js`: a gait for six legs (Pincher), a slither (Eel), a float (Jelly).
- Arms without bones: `legend_cos.js` has one (`arm`: one skin bent anew in every picture, made for the Pet Kraken): the Captain's eight are that.
- A bed of sound: surf, gulls, rigging, whales far away; a set of voices (bubbling, clicking), none of the old generic ones.

## Order
1. Sea and harbor pieces, 31 with its guns, the first five of the folk. 2. 32 and the Captain. 3. 33. 4. 34 and the Siren. 5. 35 and Old Clatter. Each one goes live when it has passed CHECKLIST.md, with pictures for the player.

## Level 34 in full (written 2026-12-31, before building). Key `stage`, region 6, power 40, mastery 11
**Place.** A sea cave whose roof has fallen in: night sky, stars and the moon over it, black still water on both sides, rock walls that lean in. The seafolk have built their theatre there out of shells: cream and pink nacre, gold, deep red velvet of anemones, teal tiles, lamps that are alive. It is where the singing in the palace of level 33 came from.
Three parts, y goes up along the way: **A, the landing and the grand stairs** (y -11200 to -4700, three terraces between water, posters of the Siren, a ticket booth with a queue in front of it); **B, the house** (y -4500 to 3400: half a bowl of four broad terraces falling to the stage, benches at the back edge of each, a middle aisle and two at the sides, boxes on both walls); **C, the stage** (y 3400 to 7600).

**What is new to do**
1. **Conches.** Horns as big as a cart, each with a fan of gold lines in the floor before it that shows what it reaches. When its mouth glows, shoot it: it blows and throws everything on the fan off its feet, over the edge into the water if there is water. No damage to players, it throws them too (a way to travel). About 14 s until it glows again. A conch that is hit by another one's blast answers a moment later (`next`), a gold ribbon in the floor leads from one to the next; each has its own note, so that a chain plays a tune.
2. **The audience.** They are sitting there when you come in, backs to you. The music stops, every head turns. The horde of part B is the audience: whoever comes at you has just got up from his seat, and the seat is empty. (Part A the same with the queue at the ticket booth.) Shoot one who is still sitting and he gets up at once.
3. **The stage is a closed scallop** as high as a tower on the far side of a pit full of black water. Its pearl shot, the front half falls forward over the pit, 4200 long, and is the stage; the back half, the light and the curtain are behind it.
Way: clear, pearl on the stairs: the doors open. Clear, pearl before the pit: the shell opens. Clear on the stage: curtain, the Siren.

**The Siren** (diva in a gown of fins, two gnomes tall, floats, two big fans in her hands).
Until 60 %: `notes` (a run of golden notes, each aimed anew), `aria` (draws breath, a lane on the floor, a ribbon of light along it, three times, each aimed anew), `fans` (comes close, three cuts), `bouquet` (the boxes throw urchins tied like bouquets, each on a round spotlight), `waves` (the painted wooden waves of the set roll to the front in three rows: jump), `moon` (the painted moon swings through on its rope along a lane, and back).
At 60 % one lamp after the other goes out until only she gives light. Two eyes open behind her, teeth. She is the lure on the forehead of an anglerfish that has been part of the scenery all the time; it comes through the backdrop, she hangs from its stalk like a doll.
Then: `snap` (three bites, a short lane each, aimed anew), `gulp` (draws in everything loose, you too; a conch blown into its mouth ends it), `spit` (what it has swallowed, on marks), `flail` (swings her low through a half circle, twice: jump), `flop` (jumps at you, round mark), `dark` (all light out but hers; it comes and stays over you; when it goes out, get away: the jaws shut there).
Under 25 %: faster, and she sings notes from the stalk while it bites. **End:** her light swings before its own nose, it looks at it cross-eyed, snaps and swallows it. It glows from inside, hiccups a few notes, goes out. The curtain comes down. She looks out from behind it, bows, and a stage hook pulls her away.
Not: rings, stagger, damage phases, weak spots that must be hit (she takes more on the stalk, that is all). Fish about 1100 long and 620 high, walks on its fins.
**Prize:** a hat that is a little theatre: the curtain opens, wooden waves move back and forth, a tiny ship rides on them, the moon hangs on a thread.
**Enemies:** as in 33, and the Brinewitch.

## Level 35 in full (written 2026-12-31, before building). Key `wrecks`, region 6, Behemoth `clatter`, name "The Beach of Wrecks", boss "Old Clatter"
**Place.** Low tide, just before sunrise, the sea ahead (+y), cliffs behind you, dead ships on both sides: ribs like a whale's, a stern with broken windows, masts out of the sand. An open field of wet sand 6200 x 6300, nothing on it but tide pools (flat) and a few rowing boats he uses. On a rock ahead to the right a red and white lighthouse that still turns; ahead to the left a gold crown in the sand with somebody sulking in it. In the middle lies a wreck.

**What it is about: he changes his house.** A hermit crab as wide as a house front, low on his legs (face at 2 to 3 gnomes, so nobody has to look up). Each house is lighter than the last, so he gets faster; each gives him other things to do.
- *Coming in:* King Pipsqueak knocks at the wreck ("Open up!" as a sign, no words). Two eyes come out of the gun ports, look at him, look at you. A claw comes out and flicks him across the beach, crown and all. The ship gets up on eight legs.
- **Act 1, the ship** (it lies across his back, so its guns look over his head at you and he "sails" sideways): `snip` (3 claw blows, each aimed anew), `broad` (the guns, one after another, a mark each), `slide` (the guns behind him all at once: he shoots across the wet sand along a lane, claws first), `heel` (he tips the whole ship over on you: a big mark near, and the mast on a thin long one a moment later), `spin` (pulls his legs in, the ship turns like a top and fires four ways: walk with the gaps), `throw` (a rowing boat or what else lies about, in the claw, at you).
- *He loses it:* it falls apart round him. He is naked, sees that you see it, covers himself, runs to the lighthouse on tiptoe, backs in, wriggles, pulls it out of the rock, and is pleased.
- **Act 2, the lighthouse:** `snip`, `tower` (slams it down on a long lane, 2 or 3 times, aimed anew), `limbo` (swings it round at head height, there and back: SLIDE under it; new kind of answer), `burn` (the lamp draws a line of glass after you over the sand; it bursts a moment later, so keep going and don't cross it), `pogo` (pulls himself in and hops on the tower, 3 or 4 times, a mark each).
- *It breaks too.* Naked again he tries a barrel (too small, over his shoulder it goes), finds the crown, sits down in it, and somebody screams: the king comes up out of it, they look at each other, the king takes him by the eyestalks like reins.
- **Act 3, the crown:** `snip` (4, quick), `dash` (sideways, 3 to 5 lanes, each aimed anew), `rear` (the king pulls the reins, he goes up and comes down with both claws: a fan, twice), `royal` (the king throws cutlery, goblets and chicken legs, while the crab does something else), `ball` (the claw takes the king by the collar and throws him at you; he gets up, runs after you with his mace for a moment, and is picked up again).
- *End:* the crown comes off, the king falls out. The crab looks round, naked, finds a wooden outhouse the tide has brought, backs in, the door shuts, a small sign turns to "in use" (a moon). It walks off into the sea. The king climbs into his crown, content: and skeleton hands come out of the sand and pull him down (chapter 8).
- Hit anywhere any time: house 0.85, him 1, his face and his soft back 1.35. Nothing leaves him winded. No other enemies. He looks at whoever he is after, all the time.
**How he is made:** two carved bodies on 23 bones each (`Clatter`: shell, face, eyestalks, moustache, two claws, soft back; `ClatterLegs`), set `seaclat`, `tools/blender/sea_clatter.py`; eyes, lids and feelers in code; the houses are props (`props_clatter.js`) that break piece by piece as his health goes.
**Prize:** a hat, a hermit crab that lives on your head and moves house now and then.
