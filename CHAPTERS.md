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
## Chapter 2: The Wildwood (region 1, Mirecap): a dark road where the lantern burns on kills; the pike's river (keep the pike, NOTES 445); the rangers' village in the trees; inside the giant oak. Behemoth: the Graft Sisters.
## Chapter 3: The Works (region 2, Rustcap): along a moving train; the town; the brewery; the foundry. Behemoth: the Hive Mind (as an engine-brain).
## Chapter 4: Under the Hill (region 3, Nightshade): the lift down; crystal caves; the old hall; the crypts. Behemoth: the Leviathan in the cistern.
## Chapter 5: The Rot (region 4, Char). Behemoth: the Mother Mold, the final boss. Then the Last Stand.
STRUCTURE (NOTES 455, live): 5 chapters x 5 levels = 25. Chapters 1-4: four places and the Behemoth. Chapter 5: three places, the Mother Mold, and the Last Stand (root). `meta.js BEH_AFTER = [4, 8, 12, 16, 19]`; saves are renumbered in Meta.load.
A place has a boss only if its entry in dest.js names one (`boss:`). The level map (`tools/menu_art/map.py`, then `webp.py`) is a row to a chapter; do it again when the other chapters' places change.
Chapter 1: DONE (1 King's Road, 2 Broken Gate + the Gatekeeper, 3 Lower Wards, 4 Keep + the Hollow King, 5 the King's Court: the Keepbreaker).
