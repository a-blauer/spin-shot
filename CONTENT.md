# Gnomes with Guns: what is live and what is retired

Read this before starting any task. If a request does not name a place, it means the LIVE game below.
Never use retired content for examples, stills, tests or tuning, and never "fix" or extend it.

## LIVE (this is the game)
- **Thimblewick, the gnome village** (the hub): `map_village.js`, `village*.js`. Entered with `game.villageRT.enter()`.
- **The 19 levels** (22 with the three Behemoth levels), one destination each, in five regions down the valley (the Vale, the Wildwood, the Works, Under the Hill, the Rot): `levels.js`, `dest.js`, `dest_*.js`, `dest_props_*.js`, `level_done.js`.
  Keys: bramble, orchard, mill, inn, oakwoods, fen, lake, ridge, depot, market, brew, iron, mine, caves, hold, cata, sporefall, abbey, garden. (`root` is still being built: test builds only.)
  A level is one seamless fight at one power; every fifth and the last end with a boss, fought in the level's own place.
- **Behemoth levels** (NOTES 228): a level that is only a raid-style fight, one after each boss level that has one built. Today: level 6, The Hollow Deep (`pit`), the Mother Mold (`raid.js`); level 12, The Root Web (`web`), the Hive Mind (`hive.js`). Level 18, The Drowned Cistern (`cistern`), the Drowned Bell (`bell.js`). Arenas in `dest_behemoth.js`. Level numbers after each moved up by one; tables are written in the old numbers and passed through `LV()` (meta.js `BEH_AFTER`).
- **The world that holds them**: map 6 ("The Valley", `mode: 'descent'`), built by `map_descent.js` (the village, then each level in its own chunk). The flow is `descent.js` with `LEVELS = true`: `D.setLevel(n)`, `D.enter(1)`.
- **The Blight** (enemies and bosses), the 55 guns, hands and view model, classes and their melee, spells, mods, jewels, crafting, cosmetics, the gnome character, multiplayer.
- **Lighting and surfaces** (NOTES 198 to 200): lamp light, glow, sun shadows, rim light, painted variation, the Blight's creep.
- **The Training Ground** (its own artifact; `range.js`).
- **The title screen's battle** (`title_battle.js`), which is staged in live levels.

## PARKED (planned, not reachable by a player today)
- **More Behemoths** (`raid_designs.md`): one more is to be built, after the boss at old level 19.
- **The ascension rework** (alternate signatures for all 55 guns).

## RETIRED (kept in the repository for reference; not part of the game)
- **The old survival maps**, from when the game was a round-based zombies shooter: Deadwater Gulch / Main Street (map 0, with `casino_world.js`, `town.js` scenery), Blackwater Mine (`map_mine.js`), and the maps in `map_frost.js`, `map_bayou.js`, `map_carnival.js`, `map_wharf.js`, with `mapx.js`. Their rounds, quests (`quest.js`), machines (`mech.js`), mystery box and "Survival" game type go with them.
  The game always loads the Valley now. Only a test build can load one: `?test&map=N`.
- **The old Descent rooms** (the themed boxes of the five-room run): `descent_rooms*.js`, `descent_props.js`, the room loop in `map_descent.js`, `THEMES`, and every `if (LEVELS) ... else` branch in `descent.js`. They are no longer built into the world. A test build can put them up with `?test&old=1`.
- **The old lobby's run chooser** (game type and map chips) and anything that speaks of "rooms", "rounds" or "the Descent: 20 rooms".
- **Unclear, treat as retired until the user says otherwise:** contracts and the daily run (`Meta.contract`, `Meta.setDaily`).

## Shared code that looks old but is live
`descent_shapes.js` (shapes the village and levels use), `mapkit.js`, `propkit.js`, `casino_symbols.js` and parts of `casino_world.js` (used by the village's machines), `town.js` (used by the village and `descent.js`), `sector.js`.

## For tests and stills
- Village: `tests/vs/look.py`, `tests/lx/ba.py out "name:cx,cy,cz>tx,ty,tz"`.
- A level: `tests/lx/ba.py out "name@key"` (for example `"farm@bramble"`).
- `tests/fl/wt.json` (the weapon checks) now stands in Bramble Farm. `tests/fl/wt_old_rooms.json` and the other `fl/` scans that name an arena number are for the retired rooms.


## Classes (NOTES 215)
All seven classes are LIVE: Gunner (start), Mage (opens at level 5), Gunslinger (7), Brawler (9), Engineer (11), Sniper (13), Bomber (15). Each has four class spells on keys 1 to 4 (spells.js CLASS_SPELLS). Blades and melee wield (FEAT.melee), the mystery box and the workbench stay retired.

## Testing notes
- Test builds unlock everything; call `__metaOff()` to see what a player sees (NOTES 214).
- Co-op changes: test with `tests/mp/duo.py` (two connected players in one browser).
