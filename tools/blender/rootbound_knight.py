# Rootbound Knight (NOTES 152), the Rot: a knight of the old abbey, long dead, the Blight's roots grown through his
# armour and holding it up. A broad rusted breastplate split by roots, pauldrons, a great helm with a dark slit lit from
# inside and roots growing up out of it like a crown of antlers; one arm a gauntlet, the other wrapped in roots into a
# heavy root club. Heavy legs in greaves. It walks you down and swings.
# Run: python3 tools/blender/rootbound_knight.py   (writes tools/blender/out/RootboundKnight.json)
import sys, os, math
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from common import *

STEEL, STEEL_D, STEEL_L = C(0x5c5a5e), C(0x38363a), C(0x86848a)
RUST, CLOTH = C(0x6e3a22), C(0x4a1e1e)
reset(); parts = []
steel = lambda m, n: STEEL_D if n.y < -0.4 else STEEL
def rust(P, pj, c, d, r, seed):
    P.add(decal(pj, c, d, r, seg=20, rings=2, lift=0.8, wobble=0.45, seed=seed), lambda m, n: RUST)

# ---------------------------------------------------------------- legs: heavy greaves
for s in (-1, 1):
    X = lambda x: s * x
    P = Part('LegFront' if s > 0 else 'LegBack', [X(20), 82, 0])
    lg, lp = fuse([(skin([(X(20), 82, 0), (X(23), 48, 4), (X(23), 16, 2)], [15, 12.5, 11], sub=2, name='leg'), steel),
                   (blob((X(23), 48, 7), (11, 9, 8), name='knee'), lambda m, n: STEEL_L), (blob((X(23), 9, 8), (12, 8, 18), name='sabaton'), lambda m, n: STEEL_D)],
                  voxel=0.8, smooth=2, tris=1200, name='leg')
    P.add(lg, lp); pl = projector(lg)
    P.add(ribbon(pl, [(X(30), 70, 6), (X(31), 50, 12), (X(29), 30, 10)], 2.4, lambda p, s=s: (s, 0, 0.4), lift=0.6), lambda m, n: ROOT_D)
    parts.append(P)

# ---------------------------------------------------------------- body: a tabard over a broad split breastplate, roots through it
BODY = Part('Body', [0, 84, 0])
tr = skin([(0, 80, 0), (0, 104, 3), (0, 132, 4), (0, 154, 2)], [(32, 25), (34, 28), (40, 30), (34, 25)], sub=2, name='trunk')
socks = [blob((s * 20, 82, 0), (16, 14, 15), name='hip') for s in (-1, 1)] + [blob((s * 38, 150, 2), (15, 15, 15), name='sho') for s in (-1, 1)]
body, bp = fuse([(tr, steel)] + [(o, steel) for o in socks], voxel=1.0, smooth=3, tris=2200, name='body')
BODY.add(body, bp); pj = projector(body)
# the tabard: a torn cloth hanging down the front
tab = skin([(0, 114, 30), (0, 92, 31), (0, 70, 29), (0, 58, 28)], [(17, 2.4), (18, 2.4), (19, 2.2), (17, 2)], sub=2, name='tabard')
deform(tab, lambda v: Vector((v.x, v.y + (6 * abs(math.sin(v.x * 0.45)) if v.y < 64 else 0), v.z)))   # the torn hem
pt = projector(tr)
def _hug(v):   # lay the cloth on the breastplate
    h = pt.ray_cast(Vector((v.x, v.y, 80)), Vector((0, 0, -1)), 200)
    return Vector((v.x, v.y, (h[0].z if h[0] is not None and v.y > 76 else 27) + (v.z - 30) + 2.2)) if True else v
deform(tab, _hug); BODY.add(tab, lambda m, n: CLOTH, 300)
BODY.add(ribbon(pj, [(math.sin(a) * 34, 113, math.cos(a) * 27) for a in [k * 0.35 - 2.8 for k in range(17)]], 3.2, lambda p: (p.x, 0, p.z), lift=0.8), lambda m, n: C(0x3a2a1c))   # the belt
# the split: a lit crack down the breastplate with roots bursting out of it
BODY.add(ribbon(pj, [(-2, 152, 30), (4, 140, 32), (-3, 126, 33), (3, 114, 33)], 3.4, lambda p: (0, 0, 1), lift=0.7), lambda m, n: GLOW(0.9))
for base, tip in (((2, 138, 30), (18, 160, 46)), ((-2, 124, 32), (-20, 136, 50)), ((0, 116, 32), (12, 108, 52))):
    rt, _ = fuse([(skin([base, tuple(Vector(base).lerp(Vector(tip), 0.5) + Vector((0, 4, 0))), tip], [3.4, 2.6, 1.2], sub=1, name='root'), lambda m, n: ROOT)], voxel=0.5, smooth=1, tris=0, name='root')
    sharpen(rt, Vector(base).lerp(Vector(tip), 0.7), Vector(tip), 2.4); decimate(rt, 200); BODY.add(rt, lambda m, n: ROOT)
# pauldrons: layered plates over the shoulders
for s in (-1, 1):
    for k in range(3):
        BODY.add(blob((s * (40 + k * 2), 160 - k * 7, 2), (17 - k, 6, 17 - k), rot=(0, 0, -s * (0.35 + k * 0.1)), name='pauldron'), lambda m, n: STEEL_L if n.y > 0.4 else STEEL, 240)
for k, (c, d, r) in enumerate((((-30, 120, 18), (-0.8, 0, 0.6), 9), ((26, 100, 20), (0.7, 0, 0.7), 8), ((10, 136, -26), (0.2, 0, -1), 10))):
    rust(BODY, pj, c, d, r, 40 + k * 3)
sore(BODY.add, pj, (-28, 96, -14), (-0.8, 0, -0.5), 5, 7)
grow_mushrooms(BODY, pj, [((34, 166, -6), (0.5, 1, -0.2), 9, 7), ((-36, 164, 8), (-0.5, 1, 0.1), 7, 5.5)], glow_spots=True)
parts.append(BODY)

# ---------------------------------------------------------------- arms: a gauntlet, and a club of roots
PB, ob = root_arm(-1, [-38, 150, 2], (-40, 149, 2), (-52, 118, 8), (-54, 88, 16), [13, 11, 10], fingers=3, f_len=14, paint=steel)
parts.append(PB)
CA = Part('ArmFront', [38, 150, 2])
arm, ap = fuse([(skin([(40, 149, 2), (52, 120, 10), (54, 94, 22)], [13, 11, 11], sub=2, name='arm'), lambda m, n: ROOT), (blob((40, 149, 2), (14, 14, 14), name='ball'), steel)], voxel=0.9, smooth=3, tris=900, name='arm')
CA.add(arm, ap)
club, cp = fuse([(skin([(54, 94, 22), (56, 70, 36), (57, 48, 50)], [11, 14, 17], sub=2, name='club'), lambda m, n: ROOT), (blob((54, 96, 20), (13, 13, 13), name='elbow'), lambda m, n: ROOT_D)]
                + [(skin([(54 + math.cos(a) * 12, 104, 16 + math.sin(a) * 12), (55 + math.cos(a) * 13, 86, 28 + math.sin(a) * 13)], [3, 2.6], sub=1, name='strand'), lambda m, n: ROOT_D) for a in (0.5, 2.6, 4.4)]
                + [(blob((56 + math.cos(a) * 14, 56 + k * 6, 46 + math.sin(a) * 14), (5, 5, 5), name='knot'), lambda m, n: ROOT_D) for k, a in enumerate((0.3, 1.9, 3.4, 4.9))], voxel=0.9, smooth=3, tris=1200, name='club')
CA.add(club, cp); pc = projector(club)
spikes(CA, pc, [(56 + math.cos(a) * 15, 58 + (a * 3) % 12, 46 + math.sin(a) * 15) for a in (0.6, 1.6, 2.6, 3.6, 4.6, 5.6)], lambda p: (p.x - 56, 0.3, p.z - 46), 10, 2.6, lambda m, n: ROOT_D)
sore(CA.add, pc, (66, 64, 44), (1, 0, 0), 4, 21)
parts.append(CA)

# ---------------------------------------------------------------- head: a great helm, a lit slit, roots up out of it
HEAD = Part('Head', [0, 156, 4])
hm, hp = fuse([(skin([(0, 154, 4), (0, 170, 5), (0, 188, 4)], [(19, 20), (21, 22), (18, 19)], sub=2, name='helm'), steel), (skin([(0, 140, 2), (0, 156, 4)], [17, 18], sub=1, name='gorget'), lambda m, n: STEEL_D)], voxel=0.7, smooth=2, tris=1500, name='helm')
HEAD.add(hm, hp); ph = projector(hm)
HEAD.add(decal(ph, (0, 174, 25), (0, 0, 1), 13, seg=24, rings=2, lift=0.5, squash=(1, 0.16)), lambda m, n: BLACK)
HEAD.add(decal(ph, (0, 174, 25), (0, 0, 1), 9, seg=24, rings=1, lift=0.7, squash=(1, 0.12)), lambda m, n: GLOW(1))
HEAD.add(ribbon(ph, [(0, 192, 18), (0, 176, 26), (0, 160, 23)], 2.4, lambda p: (0, 0, 1), lift=0.5), lambda m, n: STEEL_L)
for k in range(6):   # breaths
    a = k * 0.35 - 0.9; HEAD.add(blob((math.sin(a) * 15, 162, math.cos(a) * 18 + 4), (1.4, 1.4, 1.4), name='hole'), lambda m, n: BLACK, 10)
rust(HEAD, ph, (14, 180, 12), (0.7, 0.2, 0.6), 7, 60)
for s in (-1, 1):   # a crown of roots, branching up like antlers
    pts = [(s * 8, 186, 2), (s * 14, 204, -2), (s * 22, 218, 2), (s * 26, 230, 8)]
    edges = [(0, 1), (1, 2), (2, 3)]; rad = [4, 3.2, 2.4, 1.4]; tips = [(Vector(pts[2]), Vector(pts[3]))]
    for root, ch in ((1, [(s * 6, 212, -10), (s * 4, 222, -14)]), (2, [(s * 30, 222, -6), (s * 36, 226, -10)])):
        i = len(pts); pts += ch; rad += [2, 1]; edges += [(root, i), (i, i + 1)]; tips.append((Vector(ch[0]), Vector(ch[1])))
    rt, _ = fuse([(skin(pts, rad, edges, sub=2, name='crown'), lambda m, n: ROOT)], voxel=0.5, smooth=2, tris=0, name='crown')
    for a, b in tips: sharpen(rt, a, b, 2.6)
    decimate(rt, 500); HEAD.add(rt, lambda m, n: ROOT)
parts.append(HEAD)

export('RootboundKnight', parts, out_path('RootboundKnight'), height=232)
