# Bogwater Toadstool (NOTES 152), a Wildwood spitter: a fat warty bog toad with a wide spotted toadstool cap grown out of
# its back like a shell, gills underneath dripping. A huge wide mouth with a lolling tongue, bulging eyes high on the
# head, glowing warts, folded hind legs and stubby splayed front feet with sharp toes. It squats and lobs spit.
# Run: python3 tools/blender/bog_toadstool.py   (writes tools/blender/out/BogToadstool.json)
import sys, os, math
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from common import *

SKIN, SKIN_D, BELLY = C(0x5e6a3c), C(0x3e4828), C(0xc8bc86)
TONGUE, WART = C(0xb85a5a), C(0x8a8a4a)
reset(); parts = []

# ---------------------------------------------------------------- body: a squat warty sack, the cap on its back
BODY = Part('Body', [0, 34, -4])
sk = skin([(0, 34, -30), (0, 40, -8), (0, 40, 14)], [(30, 22), (36, 28), (30, 24)], sub=2, name='body')
socks = [blob((s * 26, 26, -22), (14, 14, 18), name='thigh') for s in (-1, 1)]
skp = lambda m, n: BELLY if n.y < -0.45 else (SKIN_D if n.y > 0.75 else SKIN)
body, bp = fuse([(sk, skp)] + [(o, skp) for o in socks], voxel=1.0, smooth=6, tris=2400, name='body')
BODY.add(body, bp)
pj = projector(body)
# the cap: a wide flat toadstool over the back, its brim bitten and sagging, spots on top, gills under
M = Matrix.Translation((0, 50, -12)) @ Matrix.Rotation(-0.22, 4, 'X')
cap, cpaint, brim = rotten_cap([(0, 30), (14, 29), (28, 24), (38, 15), (43, 5), (41, 0), (32, 2), (14, 6), (0, 7)], M, [(0.6, 0.3, 6), (2.4, 0.35, 5), (4.2, 0.25, 6)], rim_from=28, rim_to=43)
BODY.add(cap, cpaint, 1800)
cap_spots(BODY, cap, M, [(0, 0, 6), (0.9, 0.5, 5), (2.2, 0.56, 5.5), (3.4, 0.46, 4.5), (4.6, 0.6, 5), (5.6, 0.36, 4)], rim=43, glow=True)
drips(BODY, brim, [0.3, 2.8, 5.3], 43, M)
BODY.add(skin([(0, 44, -10), (0, 54, -12)], [14, 11], sub=1, name='stalk'), lambda m, n: FLESH(0.9), 200)
# warts, a few of them glowing
for k, (x, y, z) in enumerate(((-30, 40, -6), (31, 42, 2), (-22, 50, 12), (24, 30, -24), (-26, 28, -24), (14, 52, 18))):
    hit = pj.ray_cast(Vector((x * 2, y, z)), Vector((-x, 0, 0)).normalized(), 90)
    if hit[0] is None: continue
    BODY.add(blob(tuple(hit[0]), (3.6, 3.6, 3.6), name='wart'), (lambda m, n: GLOW(0.8)) if k % 3 == 0 else (lambda m, n: WART), 60)
sore(BODY.add, pj, (30, 34, -14), (1, 0, -0.2), 5, 3)
parts.append(BODY)

# ---------------------------------------------------------------- legs: big folded hind legs, stubby front ones
def hind(s):
    X = lambda x: s * x
    pts = [(X(26), 28, -22), (X(42), 20, -4), (X(38), 9, -30), (X(34), 4, -12)]; rad = [13, 10, 7, 6]
    edges = [(0, 1), (1, 2), (2, 3)]
    tips = digits(pts, rad, edges, 3, [([(X(30 + k * 5), 3, -8), (X(30 + k * 7), 2, -1)], 3.6) for k in (-1, 0, 1)])
    ob, paint = solid_limb(pts, rad, edges, [((X(24), 28, -22), 13)], tips, lambda m, n: BELLY if n.y < -0.5 else SKIN, 1100, floor=0.8)
    P = Part('LegFront' if s > 0 else 'LegBack', [X(24), 28, -22]); P.add(ob, paint); return P
def fore(s):
    X = lambda x: s * x
    pts = [(X(22), 32, 18), (X(34), 18, 26), (X(36), 7, 30)]; rad = [8, 6, 5.2]
    edges = [(0, 1), (1, 2)]
    tips = digits(pts, rad, edges, 2, [([(X(36 + k * 4), 5.5, 34), (X(36 + k * 6), 4.5, 40)], 3.0) for k in (-1, 0, 1)])
    ob, paint = solid_limb(pts, rad, edges, [((X(20), 30, 18), 9)], tips, lambda m, n: BELLY if n.y < -0.5 else SKIN, 900, floor=0.8)
    P = Part('ArmFront' if s > 0 else 'ArmBack', [X(20), 30, 18]); P.add(ob, paint); return P
parts += [hind(-1), hind(1), fore(-1), fore(1)]

# ---------------------------------------------------------------- head: wide and flat, a huge mouth, eyes up on top
EYES = [{'at': [s * 15, 58, 30], 'r': 6.2, 'out': [s * 0.55, 0.6, 0.55], 's': s} for s in (-1, 1)]
HEAD = Part('Head', [0, 38, 18], eyes=EYES)
headm = skin([(0, 40, 16), (0, 42, 34), (0, 38, 48)], [(28, 18), (30, 17), (20, 12)], sub=2, name='head')
lumps = [blob((s * 15, 54, 30), (9, 9, 9), name='eyelump') for s in (-1, 1)]
jaw = skin([(0, 32, 18), (0, 31, 36), (0, 32, 48)], [(26, 10), (26, 9), (18, 7)], sub=2, name='jaw')
head, hp = fuse([(headm, skp), (jaw, lambda m, n: BELLY if n.y < 0 else SKIN)] + [(l, lambda m, n: SKIN_D) for l in lumps], voxel=0.8, smooth=4, tris=2200, name='head')
HEAD.add(head, hp)
ph = projector(head)
# the mouth: a dark slot right across, a lolling tongue out of it, little bone teeth along the lip
HEAD.add(decal(ph, (0, 35, 56), (0, -0.05, 1), 11, seg=30, rings=2, lift=0.6, squash=(1.55, 0.24)), lambda m, n: MOUTH)
HEAD.add(skin([(0, 34, 50), (0, 32, 58), (2, 27, 62), (3, 23, 60)], [5, 4.6, 4, 3.2], sub=2, name='tongue'), lambda m, n: TONGUE, 300)
for k in range(-4, 5):
    if k == 0: continue
    x = k * 2.6; z = 56.5 - abs(k) * abs(k) * 0.3
    HEAD.add(skin([(x, 37, z), (x, 33.6, z + 0.4)], [1.1, 0.2], sub=1, name='tooth'), lambda m, n: TOOTH, 30)
seat_eyes(EYES, ph)
for k, (x, y, z) in enumerate(((-18, 46, 24), (19, 47, 20), (0, 52, 26))):
    HEAD.add(blob((x, y, z), (3, 3, 3), name='wart'), (lambda m, n: GLOW(0.8)) if k == 2 else (lambda m, n: WART), 40)
parts.append(HEAD)

export('BogToadstool', parts, out_path('BogToadstool'), height=82, beast=True)
