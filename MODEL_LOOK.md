# How to make a model that does not look like playdough

**Why the old ones did:** balls and tubes melted into one skin, noise pushed in, smooth normals over all of it. Every edge gets the same soft radius, and no surface says what it is made of. Paint and noise cannot mend that; the way it is built has to change.

**What works:** nothing is fused. An under-body bends with the bones, and over it lie 200 to 400 separate pieces, each with flat planes, a bevel, real thickness and its own grain. Working examples: `old_one.py` (bark plates), `beh_keep.py` (roots), `beh_stag.py` (hide, hair, bone, leaf).

## Three rules
1. **Every corner belongs to one plane** and has that plane's normal; a narrow bevel between two planes does the turning. No more corners than a split edge, and it catches the light.
2. **A piece is stiff.** It takes its bone weights once, at its middle, so pieces slide over each other at a joint like armour. Only the core, long strands and a body told in rings bend. Give a piece one bone, or two at half each beside a joint (`stiff()`). A slab of muscle goes with the limb it moves, about that limb's own joint.
3. **The grain is in the shader**, from coordinates each piece brings (across, along, material, how near an edge). It runs along the form, never slides, fades by itself when a stroke gets smaller than a pixel, costs no triangles.

## The kit: `tools/blender/carve.py` (plain python3, 3 to 5 s a model, no remesh)
```python
from carve import *
M = Carve('worm', BONES, grain=15.0, seed=3)      # grain: width of one stroke in model units (giant 15, stag in cm 1.35); unit=10 stores tenths
S = Carve.tube(points, radii, sides=20, rings=12)  # a Surf to lay pieces on. join(S1, S2); S.grow(40); S.near(p); S.ray(o, d); S.walk(p, d, L, n)
M.core(S, bone, DARK, lit=0.4)                     # bone: 'name', {'a': .5, 'b': .5} or fn(p) -> weights. lit: armpits and sockets, which open when it moves
M.loft(rings, bone, col, hard=[1, 0, 1, ..])       # a body or a head told ring by ring: corners where you want them, hard = an edge. closed=False: half of it
M.plate(S, p, flow, L, w, T, bone, col, end='blunt')   # a slab: bark, scale, armour, muscle. flow: direction or fn(p, n). ends blunt|split|point; tuck, curl, top, prof
i = M.strand(points, radii, bone, col, sec=HEX, up=..) # root, bough, finger, horn, rib, leg. sections HEX, KEEL, BLOCK, ngon(k) or your own; ends open|point|cut|round; close=True a ring
A = Axis(points, radii); A.wind(a0, turns, t0, t1)     # the line of a root, strap or stripe wound round a limb; hand A.out to strand(up=)
M.lock(points, w, T, bone, col, ridges=3)          # beard, mane, tail: a thick lock with grooves down it. prof=HAIR gives a long point
M.clump(points, w, T, bone, col, up=..)            # one tuft, leaf, petal, feather: a wedge with a ridge. under=True closes it below
M.pad(M.outside(), p, r, T, bone, col, drape=260, out=dir)   # moss let down on whatever is outermost; M.saddle(i, ..) on one strand; M.dab(..) a painted spot
M.hull(c, r, bone, col, k=16, axes=.., pts=..)     # knuckle, stone, hoof: a few big flat faces, bevelled. M.lathe(profile, ..) shelves, caps
M.finish(reach=430); M.report(); M.export('.../public/beh_worm.json', points)   # reach: about the thickness of a thigh
```
Materials (`mat`, drawn in `render.js` under `LX_CARVE`): BARK ROOT MOSS FUR BONE WOOD BIRCH HORN PLAIN LEAF HIDE CUT. `col` is a colour or `fn(p, n, t)`. `rigged.js` turns the shader on when the file has `tx`; the game code needs nothing. Keep a model in its own measures; scale in the code.

## Order of work
1. **Big shapes in black first**: core or rings, then the few longest pieces that lead the eye from one end to the other (foot, knee, hip, flank; breast, shoulder, wrist, finger).
2. **Medium**: rows of plates or locks, each one's free end over the next one's head. Vary length 1 to 2, width 0.85 to 1.15, and stagger the starts. All pointed ends look like feathers, all even ones like a roof, all in line like rings.
3. **Small, and few**: chips, knots, moss, a broken bough, flowers. Leave plain areas; put tufts only where one plane ends on another.
4. **Face by hand**: brow as a ledge over the eye, lids and bags as rings, nose as one long bevelled form, moustache and beard in thick locks, a dark mouth.
5. **Colour**: four or five near tones, one to a piece; gaps dark; one warm accent; deep back to pale belly. Edges are lightened by the shader.

## Traps
- A hull with all faces alike is a dice: not for a nose, a palm or a knee. Use strands and plates.
- Pieces all ending at one height make a skirt; let long strands cross that line. Close the underside.
- Where a body widens, strands part and show holes: bring more in from there.
- Muscle slabs at half weights fold up in a gallop; bind them to one bone.
- Moss as flat cut-outs looks like stickers: drape it, let tufts hang off its lower edge.
- Film the most extreme moves (arm over the head, kick, sit) before calling it done.

## Cost
A giant: 21,500 corners, 31,400 triangles, 1.03 MB (0.42 MB zipped). Bending it takes **0.20 ms** a frame (the old one: 9,500 corners, 0.56 ms), because `rigged.js` now runs the stiff corners through bone by bone. Every boned model gains by it.

## Looking at it: `tools/look/look.py` (25 s: the game's own material, a level's own light)
```
/home/claude/hv python3 tools/look/look.py OUT.jpg old '{"kind":0,"pose":"lie"}' wood 'yaw,dist,eyeheight,x,y,z;...' COLS W H
/home/claude/hv python3 tools/look/look.py OUT.jpg stag '{"film":{"act":"kick","n":5,"dt":0.2}}' oak '1.1,430,130,0,165,0,50' 5
```
WHAT is `old`, `stag`, `hart`, `keep` or any `beh_NAME`; light `wood`, `court`, `oak`. Then still look in the level itself.

## Added in batch 2 (NOTES 489)

**In `carve.py`**
- `lit=0.4` on any piece: it is never shaded darker than that. Use it for whatever is shut in while the model is built and open when it moves (armpits, a mouth, the inside of a raised arm). For a whole limb, set `M.lit[i]` by bone just before `finish()` (see the end of beh_keep.py).
- `mark(i0, t, u, r, ...)`: a bar or spot that follows the planes of a strand or loft exactly. `dab()` on a flat-sided limb sinks into it; `mark()` does not.
- `sheet(rows, up, t, ..., one=True)`: a fin, a petal, a leaf. `one=True` is one face seen from both sides, half the corners; use it when there are hundreds.
- `shard(pts, n, T, ..., ridge=)`: a flat piece of any outline: a broken mask, a plate, a nose.
- `of(i0)`: the surface of one piece, to lay others on. Materials `SKIN` (toad), `SCALE` (fish), `PETAL`.
- **`bev=0` on everything thin** (twigs, fingers, teeth, ropes). The shader draws the light along an edge anyway, and a bevel doubles the triangles. This alone halved Sister Wither.

**`tools/blender/hew.py`: the ordinary creatures** (drawn by the hundred, no grain, every facet flat)
- `from hum import *; from hew import *` and a creature's `leg()` and `arm()` are roots bound round a dark core, with knuckles and claws. Same calls, same joints; they take their colour from the creature's own paint.
- `mug()` instead of `face()`: a face out of blocks, the game's eyes in the same place. `bundle()` for a trunk, `slab()` for bark, `rod()`, `lump()`, `block()`.
- What a piece is from far away is said with the piece (`far=`), not left to the decimator.
- **Keep the body's width and the creature's height exactly as they were**: the game takes the hit shape from them.

**In the code-built props: `G.tube(pts, r, c, { S: 6, M: 14, hew: { tw: 1.2, un: 0.14, k: 3 } })`**
- Flat sides with an edge between them, turning `tw` along it, corners unevenly far out (`un`), each side its own shade. One word turns a sausage into a root, with fewer triangles.
- Give a hewn tube **one plain colour**. The old speckle functions smear along the flat sides like tie-dye.
- One hewn tube is still a pole. Wind two or three thinner ones round it (see `greatRoot` in props_castle.js).

**In the studio (`look.py`)**: `crowd` shows any creature or boss from blight.json, `sister` takes `"L":{"eye":1,"jaw":0.9}`, and `"lift":400` drops the ground for something that hangs below its own zero.

**`tools/blender/stone.py`: what the old gnomes carved** (NOTES 501; `hold_men.py` uses it)
- `Fr` is a frame: where a head, a hand or a whole man stands, how big, how it is turned. `Mason` lays parts in it: `plinth`, `robe`, `head(look 0 stern, 1 surprised, 2 one brow up, 3 asleep; beard, braid, wide)`, `hat(crown=)`, `fist`, `sleeve`, `belt`, `stud`.
- Materials STONE (chisel marks, worn edges) and BRASS. Colour is ivory; another stone is laid over it as a tint in the game (`stoneMat(0xb05a50)`).
- **A relief** (a figure half out of a wall: the coin, the tomb door): flatten the frame (`f.m = f.m @ np.diag([1, 1, 0.5])`), lay a plain slab behind it before the figure so that the shade falls right, throw away what is behind the wall, keep only the figure (`only(M, k0)`).
- A flat cut-out with a face drawn on it looks like cardboard at once, however good the drawing is. If it has a face, carve it.
- A light on the floor has to be read on every colour of floor: a pale line with a dark rim, thirty units wide or more. Look at it from where the player stands, and check that it is there at all.

## Added with Old Mouldwarp (NOTES 504)
- **An animal has to be known at a glance.** Ask before carving: what are the three things a child would draw? (A mole: a pointed snout with a pink nose, no neck, hands like shovels.) They have to be the largest and clearest things on him, seen from fifteen metres. An odd kind of animal, however real, only puzzles.
- **Short fur is planes, not locks.** Rows of locks, each over the next, are shingles or a pine cone. A `loft` with every corner hard, material FUR, `M.grain` at two thirds, and over it a few broad wisps (T 1.5 to 2, `dark` 0.92, `light` 1.05) where one plane ends on the next.
- **A fist must show its fingers.** Leave gaps between them: each no wider than two thirds of the way to the next.
- No round pale buttons with holes: they are eyes. Give a dark figure a coat of another colour than itself.

## Added with the gnomes (NOTES 510): shapes made in the browser
- What is swept or lathed in code (sleeves, hats, coats) looks like clay however good its outline is, because its normals run round without a break. `src/carved.js` `chisel(g, rows, cols, wrap, key, { w, h, tilt, vary, warp, flat, tiers })` cuts such a sheet into facets: w how wide a stave, h how long a facet; `free: false` where a pattern runs across (plaid, stripes, knitting), or its lines get torn; `tiers: false` where a straight line all round would show.
- Every facet needs its own corners. Turned normals alone look blurred, not cut.
- Hair: never a smooth tube with lines on it. Blades with a keel (`SEC.lock`), root under the row above, tips at different lengths, two or three shades side by side, a darker sheet underneath so no gap shows skin.
- A hand that holds nothing must not be a fist. Fingers bent a little more from the index to the little finger, thumb away from the palm.
- Pale colours: look at them in full sun. Above 0.74 of white they are pressed together (`keepShape`), or the shape is gone.

## Added with chapter 1 (NOTES 522): props carved in code
- `src/hewn.js` is the kit for anything a level is built of: `stoneAt` (a squared stone, none of its sides quite true), `boulder`, `plate` (any outline, its edges off), `turned` (round things in n flat sides), `slab` (props_home.js: a board on a flat side), `leaf`, `stalk`, `straw`, `band`, `strut`. Give every facet its own corners (`face`), a shade of its own (`fl`), and light on its edges (`sh`).
- A thing is known by what it is made of: boards with gaps, nails and a brace, not a box with stripes; a wall of stones, not a wall with stones painted on; a flower of petals, never a ball.
- A painting is flat: cut its outlines into triangles with `ears` and lay each a hair in front of the last.
- Colours that glow are doubled: they keep their hue now, but pick them a little redder than the flame should look.
- Large flat walls belong to the shader (`lookOf` in world.js): put the name in WALLY or TOWERY, use stone colours, and mark single stones with `single`.
- Look from both sides, from inside if one can walk in, and from above if one can climb.

## Since the review (NOTES 522 to 524)
- The older builders (`G.box`, `G.tube`, `G.lathe`, `G.blob`, `G.surf`) get their edges, grain, whittled sides and facets from the shader (render.js LX_CUT). Give a thing its material by its colour: brown (red a fifth over green, green a sixth over blue) is wood and gets grain. A thing carved by hand with `face` gets none of it.
- A look by name: world.js ROCKY, BARKY, WALLY, TOWERY, BRICKY, TRUNKY, `lookOf`. A new trunk, limb or root: name it there and build it with `bigRoot` or a tube with `hew`, so that the bark runs along it.
- One face for anything thin: two in one place flicker. Boards keep their corners (`knock: 0`).
- Colour that changes from corner to corner is blurred over a whole square of the grid. A patch, a label, a splash, a stripe is a flat piece with an outline (props_paint.js `blot`, `coat`; props_floor.js).
- Moss is cushions with tufts at the rim, never scales with a line round them. Wicker is `weave`, rope is `rope`.
- What glows is multiplied by (1 + glow): give flames and hearts half the colour they should have, dark in the creases.
- Anything that grows out of the ground is widest at its foot and goes into it.
- Look at a prop file whole: allp.sh GLOBAL OUT.jpg COLS CW CH.
- (NOTES 550) A patch that lies on a bending body hangs on what it lies on: ask only that part for the bone, or it floats as soon as the part moves. Joints need something over them (a knot of strands, a collar), or the bare core shows. A held thing is shown beside the body, never behind the head: the player has to see what is coming.

## Whole shapes (the player, 2026-12-29: "when modeling our enemies they need to be whole shapes rather than overlapping objects") - NOTES 569
- An enemy's body is ONE closed surface: nose, brow, jaw, neck, shoulders, arms, hands, fingers, legs and feet flow into each other. No ball for a shoulder, no lump for a cheek, no knee stuck on. The same goes for a shirt and its sleeves, a hood and its cape, a coat.
- Only what is worn or held is its own piece (a pot, a belt, a club, teeth, claws), and it touches what it sits on.
- How: say it in simple solids (tools/blender/folk.py), then folk_whole.py joins them (voxel remesh), fills the hollows between them (fill(): fingers stay fingers) and cuts it down to facets. `M.sew(name, tags)` makes a garment whole. It bends by bones, it does not turn on pivots (src/folk.js, folk_moves.js).
- Far away it is one surface too, clothes and all, with the same colours (far_()): nothing pops, nothing shows its inside.
- Look at it from behind, from above and with its arms up before it goes in: hoods open at the back, aprons that hang in the air, skin through cloth.

## Heads (the player, 2026-12-30: "one of the goblin models has a see through mouth") - NOTES 588
- A mouth is CUT OUT of a whole head, never built as an upper and a lower half with nothing between them. So are nostrils and eye sockets. In the mouth: dark walls, gums, teeth, a tongue. Look into every open mouth, from the front, from above and from below, with `"jaw": 28`: no scarf, no collar, no sky.
- Lips, lids, brows, cheeks and the folds beside the nose grow out of the skin; none of them lies on it.
- What goes round a head (a band, goggles, a crown) follows the head's own shape at that height (`girdle`).
- A hood is a closed shape with the opening for the face cut out.
- Cloth has folds where it is pulled together (belt, armpits, elbows); folds are soft waves, not stripes of light and dark.
