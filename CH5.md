# Chapter 5, The Rot (plan, 2026-12-26). The Big Folk's garden and house
The user was told this plan on 2026-12-26 (no answer needed: "do them one at a time but dont stop to ask me to proceed"); if they want something else, that comes first.

## The story
The Big Folk (levels 11 to 15: their railway, station, brewery, engine shed) left their house in a hurry, with the table laid. Nobody ate the dinner. It went mouldy, and that was the first of the Blight.
So the last chapter goes from the bottom of their garden into the house. Everything is as big as it is: **13.3 units are one centimetre of theirs** (as in chapter 3); a gnome is 12 cm tall.
The light of the chapter: 21 grey misty morning that clears to sun; 22 noon; 23 late afternoon through the kitchen window; 24 dark, a candle; 25 night, the table by candlelight.
The horde is **mould**: strain 5, dusty blue caps, cream stalks, yellow eyes (`dest.js` entry `strain: 5`, `AIR.strain`). When all five are done it is the strain of the region.

## The levels
- **21 `sporefall` The Bottom of the Garden.** Out of the culvert the Leviathan broke. Long grass as tall as houses: the horde comes through it and you see only the tips move; what you shoot mows it. A glasshouse at its true size: shoot the panes out over them. The compost heap they come out of, and a burning glass (stand on the step, and the sun goes where you look). A robin goes on ahead of you. The mist lifts with the horde; at the end the sun is out and behind the wicket gate stands the house. No boss.
- **22 `abbey` The Croquet Lawn.** Noon. Balls as tall as a gnome that roll the way you shoot them, hoops, a mallet; the fish pond, the sundial, the terrace steps. Boss: **the garden gnome**, china, with a mallet; his glaze cracks off him.
- **23 `garden` The Kitchen.** One huge room at true size: floor, chair, table or worktop, range, sink, dresser. The cat asleep by the range. No boss.
- **24 `pit` The Larder.** Behemoth: **the Mother Mold**, from scratch: grown out of the dinner nobody ate, a copper jelly mould on her head for a crown (mould on a mould). No shockwaves, nothing spammed, no horde of its own.
- **25 `root` The Long Table.** The Last Stand on the laid table by candlelight: it is endless, steps up every 46 s (LS_STEP), leaderboard as it is; a candle goes out at each step. They climb up over the edge from the chairs.
Then: the map picture's rows for 16 to 20 and 21 to 25, and the review of everything (#245).

## 21 in detail
Files: `ch5_garden.js` (the place), `props_plot.js` (its pieces), `sward.js` (the long grass), `rules_garden.js` (what happens), `tools/sfx/sounds_p.py`, `tools/blender/robin.py` if the robin is carved there.
Frame: x across, y the way you go. hx 5,600, hy 8,800.
1. **The long grass**, y -8,600 to -3,000. Start in the mouth of the culvert (brick, a broken grating, the Leviathan's planks). A ditch with a trickle of water, then a meadow of grass 500 to 1,000 tall in islands, a trodden path of pebbles, clearings 900 and more across. Landmarks: the garden fork standing in the ground (a watchtower on it), the watering can (a house), the garden glove (a tent), the wheelbarrow, dandelion clocks, toadstools, a snail. Fence of the neighbour's boards left, the ditch's bank and nettles right.
2. **The glasshouse**, y -3,000 to 3,000. White iron ribs, 4,600 wide, 5,600 long, 2,000 at the eaves, 3,200 at the ridge; door 1,500 wide at each end. Staging with pots down both sides (shelves gnomes live in), tomatoes on strings, a water butt, a trug. About 30 panes of the roof can be shot: a pane falls and goes to pieces over whatever is under it.
3. **The heap**, y 3,000 to 8,600. The compost heap in the middle at the far end, smoking, with holes they come out of; brick garden wall left and right, a yew hedge across the end with a white wicket gate. The burning glass on its step. The sun comes out from behind cloud for a while, then goes in.
Steps: 0.34 of the horde, knot on the glasshouse door; 0.68, knot on its far door; the last on the heap: it burns, falls in, and the gate opens on the lawn, the first hoop and the house.
