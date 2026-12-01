# Crystal Shroom (NOTES 152), Under the Hill: a stone-grey mushroom man whose cap has turned to a cluster of glowing
# crystal prisms. A squat stone trunk with crystal veins, short root legs, long arms whose fingers have become crystal
# shards; a shallow stone face under the crystals with glowing eyes and a slot of teeth. Hitting it makes the crystals
# ring and throw shards back.
# Run: python3 tools/blender/crystal_shroom.py   (writes tools/blender/out/CrystalShroom.json)
import sys, os, math
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from common import *

STONE, STONE_D, STONE_L = C(0x6a6670), C(0x46424c), C(0x8e8a94)
reset(); parts = []
stone = lambda m, n: STONE_D if n.y < -0.4 else STONE

def prism(base, up, L, r, sides=6):
    """A crystal: a six-sided prism with a pointed top, standing on base along up."""
    u = Vector(up).normalized(); top = Vector(base) + u * L
    ob = lathe([(0, -1), (r, -1), (r, L * 0.72), (0, L)], seg=sides, name='prism')
    q = Vector((0, 1, 0)).rotation_difference(u)
    ob.matrix_world = Matrix.Translation(Vector(base)) @ q.to_matrix().to_4x4(); bake_world(ob)
    return ob
def crystal_paint(m, n):
    return GLOW(0.9) if n.y > 0.55 else (CAP(1) if n.y > -0.2 else mix(CAP(1), C(0x000000), 0.3))

for s in (-1, 1):
    P, _ = root_leg(s, [s * 16, 60, 0], (s * 17, 64, 0), (s * 21, 36, 5), (s * 21, 12, 3), [14, 12, 10.5], toes=3, toe_len=18, spread=1.2, paint=stone)
    parts.append(P)

BODY = Part('Body', [0, 60, 0])
tr = skin([(0, 58, 0), (0, 80, 3), (0, 104, 3), (0, 124, 2)], [(28, 24), (31, 27), (29, 25), (24, 21)], sub=2, name='trunk')
socks = [blob((s * 17, 60, 0), (14, 13, 14), name='hip') for s in (-1, 1)] + [blob((s * 26, 116, 4), (12, 12, 12), name='sho') for s in (-1, 1)]
body, bp = fuse([(tr, stone)] + [(o, stone) for o in socks], voxel=1.0, smooth=3, tris=2000, name='body')
BODY.add(body, bp); pj = projector(body)
# crystal veins: lit cracks down the trunk, and crystals pushing out of the back and a shoulder
for pts in (((-8, 118, 24), (-12, 100, 28), (-6, 84, 29), (-12, 70, 26)), ((14, 112, -22), (18, 94, -26), (12, 76, -26))):
    BODY.add(ribbon(pj, list(pts), 2.2, lambda p: (p.x * 0.03, 0, 1 if p.z > 0 else -1), lift=0.6), lambda m, n: GLOW(0.85))
for base, up, L, r in (((10, 104, -24), (0.3, 0.4, -1), 24, 5), ((-6, 96, -26), (-0.2, 0.2, -1), 18, 4), ((2, 112, -22), (0, 0.8, -0.6), 16, 3.6), ((26, 122, 0), (0.7, 1, -0.1), 16, 4), ((-24, 124, 2), (-0.6, 1, 0.1), 12, 3.4), ((-18, 121, -6), (-0.5, 0.8, -0.5), 9, 2.6), ((-14, 86, 22), (-0.5, 0.1, 1), 9, 2.6), ((-18, 90, 18), (-0.8, 0.5, 0.6), 6, 1.9), ((20, 72, -18), (0.6, -0.1, -0.8), 8, 2.2)):
    h = pj.ray_cast(Vector(base) + Vector(up).normalized() * 30, -Vector(up).normalized(), 80)
    b = h[0] - Vector(up).normalized() * 2 if h[0] is not None else Vector(base)
    BODY.add(prism(tuple(b), up, L, r), crystal_paint, 60)
sore(BODY.add, pj, (-22, 78, 14), (-0.8, 0, 0.6), 4, 3)
for k, (c, d, r) in enumerate((((10, 104, 24), (0.4, 0, 1), 8), ((-20, 66, -14), (-0.6, 0, -0.8), 9), ((24, 96, 6), (1, 0, 0.2), 6))):   # paler weathered stone
    BODY.add(decal(pj, c, d, r, seg=18, rings=2, lift=0.35, wobble=0.5, seed=k * 3 + 2), lambda m, n: STONE_L)
rot_patch(BODY.add, pj, (20, 90, 18), (0.8, 0, 0.6), 7, 7, mold=False)
parts.append(BODY)

# arms: long stone arms, the fingers grown into crystal shards
for s in (-1, 1):
    X = lambda x: s * x
    P, ob = root_arm(s, [X(26), 116, 4], (X(28), 115, 4), (X(38), 90, 9), (X(40), 66, 14), [11, 9.5, 8.5], fingers=0, f_len=1, paint=stone, thumb=False)
    W = Vector((X(40), 66, 14))
    for k, d in enumerate(((s * 0.15, -1, 0.35), (s * 0.45, -0.9, 0.2), (-s * 0.15, -0.95, 0.45))):
        P.add(prism(tuple(W + Vector(d) * 4), d, 16 + k * 3, 3.2), crystal_paint, 40)
    parts.append(P)

# head: a shallow stone face under a crown of crystals
EYES = [{'at': [s * 9, 136, 22], 'r': 4.6, 's': s, 'out': [s * 0.25, 0.05, 0.96]} for s in (-1, 1)]
HEAD = Part('Head', [0, 126, 4], eyes=EYES)
face = [(skin([(0, 118, 3), (0, 132, 5), (0, 146, 4)], [19, 21, 19], sub=2, name='neck'), lambda m, n: STONE_L if n.z > 0.4 else STONE)]
for s in (-1, 1): face.append((blob((s * 9.5, 143, 20), (9, 3.2, 5), rot=(0, 0, s * 0.12), name='brow'), lambda m, n: STONE_D))
fo, fp = fuse(face, voxel=0.6, smooth=3, tris=1300, name='face')
HEAD.add(fo, fp); pf = projector(fo)
seat_eyes(EYES, pf)
HEAD.add(decal(pf, (0, 124, 22), (0, -0.1, 1), 10, seg=28, rings=2, lift=0.5, squash=(1, 0.4), wobble=0.08, seed=9), lambda m, n: MOUTH)
for i in range(6):
    x = -7.5 + i * 3; top = i % 2 == 0
    h = pf.ray_cast(Vector((x, 127 if top else 121, 50)), Vector((0, 0, -1)), 60)
    if h[0] is not None: HEAD.add(skin([tuple(h[0] - h[1] * 0.4), tuple(h[0] + h[1] * 1.0 + Vector((0, -2.8 if top else 2.8, 0)))], [1.3, 0.12], sub=1, name='t'), lambda m, n: C(0xd8d0e8), 14)
HEAD.add(blob((0, 148, 3), (17, 8, 16), name='crown'), lambda m, n: STONE_D, 300)
for k, (x, z, L, r, lx, lz) in enumerate(((0, 0, 46, 8, 0, 0), (12, 6, 34, 6.5, 0.4, 0.2), (-13, 4, 36, 6.5, -0.4, 0.1), (6, -12, 30, 5.5, 0.2, -0.4), (-8, -10, 28, 5, -0.3, -0.4), (16, -6, 22, 4.5, 0.6, -0.2), (-17, -4, 22, 4.5, -0.6, -0.1), (2, 14, 24, 5, 0.1, 0.6))):
    HEAD.add(prism((x, 150, z), (lx, 1, lz), L, r), crystal_paint, 60)
parts.append(HEAD)

export('CrystalShroom', parts, out_path('CrystalShroom'), height=200)
