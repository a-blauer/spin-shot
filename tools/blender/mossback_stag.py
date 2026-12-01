# Mossback Stag (NOTES 152), a Wildwood heavy: a big gaunt stag gone to the Blight. A heavy barrel of grey-brown hide
# with a hump of moss down its back and bracket fungus stepping along its flanks, long legs ending in split black
# hooves, a long neck with a shaggy ruff, a narrow skull face with glowing eyes and a snarl of teeth, and antlers grown
# into branching roots, little glowing mushrooms on their tines. It charges.
# Run: python3 tools/blender/mossback_stag.py   (writes tools/blender/out/MossbackStag.json)
import sys, os, math
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from common import *

HIDE, HIDE_D, HIDE_L = C(0x6a5a48), C(0x4a3e32), C(0xa6947a)
MOSS, MOSS_D = CAP(1.0), mix(CAP(1.0), C(0x000000), 0.35)
HOOF, ANTLER, ANTLER_D = C(0x221a16), C(0x6e5a44), C(0x4a3a2a)
reset(); parts = []

# ---------------------------------------------------------------- body: a deep chest, a hump of moss, bracket shelves
BODY = Part('Body', [0, 92, 0])
sk = skin([(0, 98, -48), (0, 102, -20), (0, 106, 12), (0, 110, 38)], [(23, 22), (26, 27), (28, 30), (21, 22)], sub=2, name='body')
socks = [blob((s * 14, 94, -38), (13, 18, 17), name='haunch') for s in (-1, 1)] + [blob((s * 14, 98, 30), (12, 16, 13), name='shoulder') for s in (-1, 1)]
hide = lambda m, n: HIDE_L if n.y < -0.4 else HIDE
body, bp = fuse([(sk, hide)] + [(o, hide) for o in socks], voxel=1.1, smooth=6, tris=2600, name='body')
BODY.add(body, bp)
pj = projector(body)
# the moss hump: overlapping lumps down the spine, darker underneath
for i, z in enumerate((-36, -20, -4, 12, 28)):
    BODY.add(blob((0, 128 - abs(z) * 0.08, z), (20 - abs(z) * 0.12, 9, 13), name='moss'), lambda m, n: MOSS if n.y > 0 else MOSS_D, 220)
    for s in (-1, 1): BODY.add(blob((s * 14, 120, z + 6), (8, 6, 9), name='moss2'), lambda m, n: MOSS if n.y > 0 else MOSS_D, 90)
# bracket fungus stepping along each flank: half-discs sticking straight out
for s in (-1, 1):
    for (y, z, r) in ((102, -32, 13), (92, -16, 10), (106, 2, 12), (96, 20, 9)):
        hit = pj.ray_cast(Vector((s * 60, y, z)), Vector((-s, 0, 0)), 80)
        x = hit[0].x if hit[0] is not None else s * 30
        br = blob((x + s * r * 0.45, y, z), (r * 0.95, 2.4, r), name='bracket')
        BODY.add(br, lambda m, n: CAP(0.9) if n.y > 0.2 else GILL_A, 120)
# where the hide has rotted away: pale ribs showing in a dark wound on the left flank, lit from inside
BODY.add(decal(pj, (-26, 100, 6), (-1, 0.05, 0), 13, seg=26, rings=3, lift=1.0, wobble=0.4, seed=11), lambda m, n: ROT, None)
BODY.add(decal(pj, (-26, 100, 6), (-1, 0.05, 0), 7, seg=18, rings=2, lift=1.3, wobble=0.3, seed=12), lambda m, n: OOZE, None)
for k in range(4):
    z = -4 + k * 6.5
    BODY.add(skin([(-27, 110, z), (-31, 101, z + 1), (-28, 91, z + 2)], [1.9, 2.1, 1.6], sub=1, name='rib'), lambda m, n: C(0xd8ccae), 60)
# hanging moss off the hump and the neck
for (x, y, z, L) in ((-16, 118, -24, 18), (17, 116, -6, 22), (-15, 120, 14, 16), (14, 118, 30, 20), (-12, 114, 38, 14)):
    BODY.add(skin([(x, y, z), (x * 1.08, y - L * 0.5, z + 1), (x * 1.1, y - L, z + 1.5)], [2.6, 1.8, 0.4], sub=1, name='hang'), lambda m, n: MOSS_D, 50)
sore(BODY.add, pj, (-30, 98, -6), (-1, 0.1, 0), 6, 3)
rot_patch(BODY.add, pj, (28, 90, 10), (1, -0.2, 0), 9, 6)
tuft_paint = lambda m, n: HIDE_L
for o in tuft(Vector((0, 84, 30)), Vector((0, -1, 0.3)), 9, n=7, seed=4): BODY.add(o, tuft_paint, 60)
parts.append(BODY)

# ---------------------------------------------------------------- legs: long, knobbed, split black hooves
def leg(s, front):
    X = lambda x: s * x
    if front:
        pts = [(X(16), 94, 30), (X(18), 64, 34), (X(17), 34, 30), (X(17), 10, 34), (X(17), 3, 37)]; rad = [13, 8.5, 6.5, 5.2, 5.4]
    else:
        pts = [(X(18), 92, -36), (X(20), 64, -46), (X(18), 40, -30), (X(17), 12, -36), (X(17), 3, -33)]; rad = [16, 10, 6.5, 5.2, 5.4]
    edges = [(0, 1), (1, 2), (2, 3), (3, 4)]
    z0 = pts[4][2]
    tips = digits(pts, rad, edges, 4, [([(X(17 + k * 3), 3, z0 + 4), (X(17 + k * 3.4), 1.8, z0 + 9)], 4.2) for k in (-1, 1)])
    ob, paint = solid_limb(pts, rad, edges, [((X(16 if front else 18), 92, 30 if front else -36), 14 if front else 17)], tips,
                           lambda m, n: HOOF if m.y < 8 else (HIDE_D if m.y < 40 else HIDE), 1300, floor=0.8, tip=HOOF)
    P = Part(('ArmFront' if s > 0 else 'ArmBack') if front else ('LegFront' if s > 0 else 'LegBack'), [X(15), 92, 30 if front else -36]); P.add(ob, paint)
    return P
parts += [leg(-1, False), leg(1, False), leg(-1, True), leg(1, True)]

# ---------------------------------------------------------------- tail: a short ragged flag
TAIL = Part('Tail', [0, 104, -46])
tl, _ = fuse([(skin([(0, 106, -36), (0, 104, -50), (0, 100, -60), (0, 92, -68)], [8, 7, 6, 3.5], sub=2, name='tail'), lambda m, n: HIDE_L)], voxel=0.7, smooth=3, tris=0, name='tail')
sharpen(tl, Vector((0, 96, -64)), Vector((0, 92, -68)), 4); decimate(tl, 400)
TAIL.add(tl, lambda m, n: HIDE_L if n.y < 0 else HIDE)
parts.append(TAIL)

# ---------------------------------------------------------------- head and neck: a long neck with a ruff, a narrow skull, root antlers
EYES = [{'at': [s * 8.5, 150, 76], 'r': 4.2, 'out': [s * 0.8, 0.15, 0.55], 's': s} for s in (-1, 1)]
TEETH = [{'a': [s * 3.4, 138, 94], 'b': [s * 3.2, 131, 95], 'r': 1.6} for s in (-1, 1)] + [{'a': [s * 4.8, 138, 87], 'b': [s * 4.6, 132, 88], 'r': 1.3} for s in (-1, 1)] + [{'a': [s * 4.6, 130, 90], 'b': [s * 4.4, 135, 90.5], 'r': 1.2} for s in (-1, 1)]
HEAD = Part('Head', [0, 112, 40], eyes=EYES, teeth=TEETH)
neck = skin([(0, 108, 36), (0, 124, 50), (0, 140, 62)], [14, 11, 10], sub=2, name='neck')
skull = blob((0, 148, 70), (12, 12, 14), name='skull')
snout = skin([(0, 147, 74), (0, 141, 88), (0, 136, 98)], [9.5, 7, 5], sub=2, name='snout')
jaw = skin([(0, 137, 72), (0, 131, 86), (0, 129, 95)], [7.5, 6, 4], sub=2, name='jaw')
brows = [blob((s * 7.5, 154, 76), (6, 2.6, 4.5), rot=(0, 0, -s * 0.2), name='brow') for s in (-1, 1)]
head, hp = fuse([(neck, hide), (skull, lambda m, n: HIDE_L), (snout, lambda m, n: HIDE_L), (jaw, lambda m, n: HIDE_L)] + [(b, lambda m, n: HIDE_D) for b in brows], voxel=0.7, smooth=4, tris=2200, name='head')
HEAD.add(head, hp)
ph = projector(head)
HEAD.add(blob((0, 135, 88), (5.4, 3.4, 10), name='mouth'), lambda m, n: MOUTH, 120)
HEAD.add(blob((0, 140, 99), (3.6, 3, 2.8), name='nose'), lambda m, n: BLACK, 80)
# the ruff: shaggy points round the neck
for k in range(9):
    a = -1.2 + k * 0.3
    base = Vector((math.sin(a) * 15, 118 - abs(a) * 4, 44 + math.cos(a) * 8))
    HEAD.add(skin([tuple(base), tuple(base + Vector((math.sin(a) * 7, -10, 4)))], [4.5, 0.6], sub=1, name='ruff'), lambda m, n: HIDE_D, 50)
# ears, laid back
for s in (-1, 1):
    HEAD.add(blob((s * 13, 156, 66), (8, 3, 4.5), rot=(0.3, s * 0.5, s * 0.5), name='ear'), lambda m, n: HIDE, 120)
# antlers: root branches up and out, each tine sharpened, small glowing mushrooms on a few
def antler(s):
    X = lambda x: s * x
    pts = [(X(6), 158, 68), (X(12), 172, 64), (X(20), 186, 58), (X(30), 198, 54), (X(36), 210, 56)]
    rad = [3.6, 3.2, 2.8, 2.3, 1.6]; edges = [(0, 1), (1, 2), (2, 3), (3, 4)]
    tips = [(Vector(pts[3]), Vector(pts[4]))]
    for root, chain in ((1, [(X(10), 182, 74), (X(9), 194, 80)]), (2, [(X(26), 196, 66), (X(28), 208, 70)]), (3, [(X(38), 202, 46), (X(46), 206, 40)]), (2, [(X(16), 196, 52), (X(14), 206, 46)])):
        i = len(pts); pts += chain; rad += [2.2, 1.2]; edges += [(root, i), (i, i + 1)]; tips.append((Vector(chain[0]), Vector(chain[1])))
    ob, pf = fuse([(skin(pts, rad, edges, sub=2, name='antler'), lambda m, n: ANTLER)], voxel=0.6, smooth=2, tris=0, name='antler')
    for a, b in tips: sharpen(ob, a, b, 3.5)
    decimate(ob, 700)
    HEAD.add(ob, lambda m, n: ANTLER_D if n.y < -0.3 else ANTLER)
    pa = projector(ob)
    grow_mushrooms(HEAD, pa, [((X(20), 186, 58), (s * 0.3, 1, -0.1), 6, 4.5), ((X(28), 208, 70), (s * 0.2, 1, 0.3), 4, 3.4)], glow_spots=True)
antler(-1); antler(1)
seat_eyes(EYES, ph)
sore(HEAD.add, ph, (-11, 128, 54), (-1, 0, 0.3), 3.2, 40)
parts.append(HEAD)

export('MossbackStag', parts, out_path('MossbackStag'), height=215, beast=True)
