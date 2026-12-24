# The chapters (asked for 2026-12-23 18:06)
The user: remake every map from scratch, designed AROUND its mechanic or theme; sets of maps called CHAPTERS, each leading to its Behemoth and
changing/progressing toward it; maps larger; mechanics must not slow the action; kill counts stay about the same; bosses remodeled to fit the
chapter and place (no thundercloud in a forest); Behemoths properly REMODELED from scratch, not touched up; every map super polished, its own
theme, part of an adventure. Example they gave: reclaim a gnome castle overrun with blight, break the front gate, fight through hordes, take the keep.

## Rules for every map
- THE MAP MOVES WITH YOUR KILLS. The level's share of kills drives the objective (ram rolls, gate breaks, banners rise). No waiting, fetching, standing.
- Real terrain (terrain.js): hills, terraces, ramps, stairs. 2.5D: one walkable height per (x, y). Fights mostly on gentle ground.
- Same total horde per level as before. Bosses at maps 2 and 4 of a chapter; the Behemoth is the chapter's fifth level.
- Old maps stay until their replacement ships. Ship map by map. Pictures with each.
- No rings/shockwaves, no purple menus, plain text, no quirky cowboy talk.

## Chapter 1: The Siege of Thistlekeep (region 0, strain Toadstool) - castle whose towers wear gnome-hat roofs
1. The King's Road (key road): a battering ram with its gnome crew rolls up the road as you kill; 3 root walls; farmland, gorge bridge, the castle grows on the horizon.
2. The Broken Gate (key gate): siege field, trebuchets, the wall comes down, storm the breach. Boss: THE GATEKEEPER (huge armoured thing with a castle door for a shield).
3. The Lower Wards (key wards): castle town in terraces; each ward's banner rises with kills in it; opens the next gate; gnome archers on the walls.
4. The Keep (key keep): great hall, grand stair, gallery, throne terrace. Boss: THE HOLLOW KING.
5. Behemoth THE KEEPBREAKER: new root giant wearing the castle's tower on its back. Fought on the ramparts.
## Chapter 2: The Wildwood (region 1, Mirecap). The roots that took the castle came out of here: follow them in, from afternoon into night. Both Sisters' work is everywhere (Bloom's overgrowth, Wither's rot)
6. The Sleeping Wood (key wood) DONE (NOTES 456, laid out again and the oak on his own 464): three walking trees pegged down by briars; kills snap them; the oak holds up the bridge, the birch tears the gate, the willow opens the way out. No boss.
7. Drowned Reedwick (key reed) DONE (NOTES 457): dusk into night; the more of the horde is down the lower the water, a street at a time; the old pike; Grandfather Toad sits on the dam and comes down at the end; the pike has him and the dam goes. Through the gap: lamps high in the trees (level 8).
8. Highbough (key bough) DONE (NOTES 458): the rangers' village in the treetops, night; four decks hung by ropes, each goes down behind you with whatever is on it; bridges let down, lines to ride, owls fetch the fallen; ends at the great oak's door, amber light inside (level 9).
9. The Humming Oak (key oak) DONE (NOTES 459): inside the great hollow oak, a bee-keepers' town up the wall; the Grafted Stag's antlers hold four hives; cut them loose, the bees fight for you; he comes loose in the middle at the end; healed, he gallops up the moonlight (level 10).
10. Behemoth: the Graft Sisters, remodelled from scratch, in the moonlit crown of the great oak, half in bloom, half dead.
## Chapter 3: The Works (region 2, Rustcap): along a moving train; the town; the brewery; the foundry. Behemoth: the Hive Mind (as an engine-brain).
## Chapter 4: Under the Hill (region 3, Nightshade): the lift down; crystal caves; the old hall; the crypts. Behemoth: the Leviathan in the cistern.
## Chapter 5: The Rot (region 4, Char). Behemoth: the Mother Mold, the final boss. Then the Last Stand.
STRUCTURE (NOTES 455, live): 5 chapters x 5 levels = 25. Chapters 1-4: four places and the Behemoth. Chapter 5: three places, the Mother Mold, and the Last Stand (root). `meta.js BEH_AFTER = [4, 8, 12, 16, 19]`; saves are renumbered in Meta.load.
A place has a boss only if its entry in dest.js names one (`boss:`). The level map (`tools/menu_art/map.py`, then `webp.py`) is a row to a chapter; do it again when the other chapters' places change.
Chapter 1: DONE (1 King's Road, 2 Broken Gate + the Gatekeeper, 3 Lower Wards, 4 Keep + the Hollow King, 5 the King's Court: the Keepbreaker).

## Level 10, the plan (2026-12-24): The Moonlit Crown (key crown), the Graft Sisters made again from scratch
Where: the top of the great oak at night, where its boughs part: a round floor of living wood (r 3500), a lattice of roots over the hollow in the middle with the honey light coming up through it, a dozen great boughs going out and up all round; the east half in blossom, the west half dead. A very big moon, mist below with treetops out of it; Thistlekeep's lights far behind, the smoke and the railway of The Works far ahead.
Who: Bloom (round, heavy, a doll's face asleep in a great peony, gown of petals, arms like boughs) and Wither (long, thin, a cracked mask, a crinoline of ribs, dead branches). Both go on root legs like a spider's. Units: tools/blender/beh_sister.py, WHO=bloom|wither.
1. Grafted: back to back over the light, one body, twelve legs on the rim, their crowns together one tree, half blossom and half dead. They turn; whoever faces you fights you. After a big move the seam between them strains and a gold stitch shows. Four stitches: break them and they tear apart and lie open.
2. Torn: two of them, about the crown, with a cord still between them that they swing (jump it). After a big move the wound on her back glows. They dance together across the floor.
3. One: at a third of the bar the one who has been hurt the most falls, the other takes her up on her own back and uses her arms: four hands.
End: the stag comes down the moonlight; they go to wood, a tree with two trunks; white blossom breaks out all over the crown, dead half and all, and the sun comes up on The Works.
One bar for both of them ("The Graft Sisters", content boss 54).
