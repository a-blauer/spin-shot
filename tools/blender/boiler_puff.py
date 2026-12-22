# Boiler Puff (NOTES 152), a Works bloater: a puffball grown inside a copper boiler until it burst the seams. A fat
# riveted copper drum, its bands split and fungus bulging out of the gaps with the strain's glow inside, a pressure
# gauge for a face and a grate of a mouth, a whistle on top venting, valves on its flanks, and four stubby pipe legs
# on iron feet. When it dies it goes up in a cloud of hot spores.
# Run: python3 tools/blender/boiler_puff.py   (writes tools/blender/out/BoilerPuff.json)
import sys, os, math
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from common import *

COPPER, COPPER_D, VERD = C(0xb06a3c), C(0x7a4426), C(0x5e9a84)
IRON, IRON_D, BRASS = C(0x55504c), C(0x34302e), C(0xc8a050)
reset(); parts = []
def cpaint(m, n): return COPPER_D if n.y < -0.5 else COPPER

# ---------------------------------------------------------------- body: the drum, split bands, fungus bulging through
BODY = Part('Body', [0, 56, 0])
drum = skin([(0, 28, 0), (0, 58, 0), (0, 92, 0)], [(34, 33), (39, 38), (31, 30)], sub=2, name='drum')
db, dp = fuse([(drum, cpaint)], voxel=1.0, smooth=4, tris=2200, name='drum')
BODY.add(db, dp); pj = projector(db)
# the bands: two iron hoops, rivets along them
for y in (42, 78):
    BODY.add(ribbon(pj, [(math.sin(a) * 46, y, math.cos(a) * 44) for a in [k * 0.33 - 3.14 for k in range(20)]], 3.0, lambda p: (p.x, 0, p.z), lift=0.6), lambda m, n: IRON_D)
    for k in range(12):
        a = k * math.pi / 6; d = Vector((math.sin(a), 0, math.cos(a))); h = pj.ray_cast(Vector((0, y + 4, 0)) + d * 60, -d, 80)
        if h[0] is not None: BODY.add(blob(tuple(h[0]), (2, 2, 2), name='rivet'), lambda m, n: BRASS, 16)
# split seams: fungus bulging out, lit inside
for k, (c, d) in enumerate((((-38, 56, 14), (-1, 0, 0.35)), ((30, 60, -26), (0.8, 0, -0.6)), ((10, 50, -40), (0.2, 0, -1)), ((-26, 80, -18), (-0.7, 0.3, -0.5)))):
    h = pj.ray_cast(Vector(c) + Vector(d).normalized() * 40, -Vector(d).normalized(), 90)
    if h[0] is None: continue
    BODY.add(decal(pj, tuple(h[0]), tuple(h[1]), 12, seg=20, rings=2, lift=0.6, wobble=0.5, seed=k * 7 + 1), lambda m, n: BLACK)   # the torn edge of the split copper
    BODY.add(blob(tuple(h[0] - h[1] * 3), (10, 12, 10), name='bulge'), lambda m, n: FLESH(0.95), 200)
    BODY.add(blob(tuple(h[0] + h[1] * 4.5), (4, 6, 4), name='glowgap'), lambda m, n: GLOW(0.9), 80)
# verdigris: green-blue stains run down the copper
for k, (c, d, r) in enumerate((((22, 86, 20), (0.5, 0.3, 0.8), 8), ((-30, 62, -18), (-0.8, 0, -0.5), 8))):
    BODY.add(decal(pj, c, d, r, seg=20, rings=2, lift=0.7, wobble=0.45, seed=k * 5), lambda m, n: VERD)
# valves on the flanks: a short pipe and a wheel
for s in (-1, 1):
    BODY.add(skin([(s * 40, 64, 0), (s * 50, 66, 0)], [3.4, 3.4], sub=1, name='pipe'), lambda m, n: IRON_D, 60)
    BODY.add(blob((s * 51, 66, 0), (2, 7, 7), name='wheel'), lambda m, n: C(0xa02a1e), 60)
# the whistle on top, and the lid round it
BODY.add(blob((0, 88, 0), (24, 7, 23), name='lid'), lambda m, n: IRON_D, 200)
BODY.add(skin([(0, 92, -4), (0, 98, -4), (0, 100, -4), (0, 108, -4), (0, 112, -4)], [6, 4, 3.6, 3.8, 5.4], sub=1, name='whistle'), lambda m, n: BRASS, 140)
BODY.add(blob((0, 104, -0.6), (2.4, 2, 1.2), name='slot'), lambda m, n: BLACK, 20)
grow_mushrooms(BODY, pj, [((24, 80, 14), (0.7, 0.7, 0.2), 9, 7), ((-24, 82, -6), (-0.7, 0.7, -0.1), 7, 5.5)], glow_spots=True)
sore(BODY.add, pj, (-20, 34, 30), (-0.5, -0.2, 0.8), 4.5, 7)
parts.append(BODY)

# ---------------------------------------------------------------- legs: four stubby pipes on iron feet
for role, sx, sz in (('LegFront', 1, -1), ('LegBack', -1, -1), ('ArmFront', 1, 1), ('ArmBack', -1, 1)):
    hip = Vector((sx * 22, 40, sz * 18)); knee = Vector((sx * 32, 20, sz * 26)); ft = Vector((sx * 33, 6, sz * 28))
    P = Part(role, list(hip))
    lg, lp = fuse([(skin([tuple(hip), tuple(knee), tuple(ft)], [8, 6.5, 6], sub=2, name='pipe'), lambda m, n: IRON), (blob(tuple(hip), (10, 10, 10), name='hipball'), lambda m, n: IRON_D),
                   (blob(tuple(knee), (8, 8, 8), name='joint'), lambda m, n: BRASS), (blob(tuple(ft + Vector((0, -1, sz * 3))), (9, 5, 11), name='foot'), lambda m, n: IRON_D)],
                  voxel=0.6, smooth=2, tris=700, name='leg')
    P.add(lg, lp); parts.append(P)

# ---------------------------------------------------------------- head: a pressure gauge for a face, a grate mouth
EYES = [{'at': [s * 7.2, 68.5, 41.6], 'r': 4.6, 'out': [0, 0, 1], 's': s} for s in (-1, 1)]
HEAD = Part('Head', [0, 58, 30], eyes=EYES)
DM = Matrix.Translation(Vector((0, 62, 33))) @ Matrix.Rotation(math.pi / 2, 4, 'X')   # (NOTES 365) the dial set in its brass bezel, ticks and needle lying on it
gb = lathe([(0, 9), (14, 9), (14.4, 11.4), (17.4, 11.4), (18.6, 8), (18, 0), (0, 0)], seg=30, name='gauge'); gb.matrix_world = DM; bake_world(gb); DMI = DM.inverted()
HEAD.add(gb, lambda m, n: C(0xe8dcc0) if n.z > 0.9 and math.hypot(m.x, m.y - 62) < 13.9 else BRASS); pg = projector(gb); Z = 42.0
HEAD.add(ribbon(pg, [(math.sin(a) * 11, 62 + math.cos(a) * 11, 50) for a in (1.0, 1.3, 1.6, 1.9, 2.2)], 3.0, lambda p: (0, 0, 1), lift=0.25, taper=False), lambda m, n: C(0xb02a1e))
for k in range(8):   # ticks round the dial
    a = -2.4 + k * 0.68; HEAD.add(ribbon(pg, [(math.sin(a) * r, 62 + math.cos(a) * r, 50) for r in (9.6, 13.2)], 1.3, lambda p: (0, 0, 1), lift=0.35, taper=False), lambda m, n: BLACK)
HEAD.add(ribbon(pg, [(-3.4, 58, 50), (0, 62, 50), (8.4, 71.6, 50)], 2.2, lambda p: (0, 0, 1), lift=0.7), lambda m, n: C(0xb02a1e)); HEAD.add(blob((0, 62, Z), (2.4, 2.4, 1.6), seg=8, name='pin'), lambda m, n: BLACK, 16)
for s2 in (-1, 1): HEAD.add(skin([(s2 * 15.5, 76, 36), (s2 * 9, 79.5, 42), (s2 * 1.5, 76.5, 43.6)], [(2, 3), (2.6, 3.4), (2, 3)], sub=1, name='lid'), lambda m, n: IRON_D, 50)   # two heavy iron lids over the dial: a scowl
HEAD.add(blob((0, 38, 33), (15, 6.5, 6), e=0.8, name='grate'), lambda m, n: GLOW(0.9) if n.z > 0.5 else MOUTH, 90); HEAD.add(lathe([(13.2, -2), (16.4, -2), (16.4, 2), (13.2, 2), (13.2, -2)], seg=16, name='mouthring'), lambda m, n: IRON_D); HEAD.pieces[-1][0].matrix_world = Matrix.Translation(Vector((0, 38, 37))) @ Matrix.Rotation(math.pi / 2, 4, 'X') @ Matrix.Diagonal((1, 1, 0.5, 1)); bake_world(HEAD.pieces[-1][0])
for x in (-8, -4, 0, 4, 8): HEAD.add(skin([(x, 45, 39.4), (x, 31, 39.4)], [1.3, 1.3], sub=1, name='bar'), lambda m, n: IRON_D, 14)
parts.append(HEAD)

export('BoilerPuff', parts, out_path('BoilerPuff'), height=118, beast=True)
