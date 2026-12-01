# Hollow Husk (NOTES 152), the Rot: what is left of a Rotcap the Blight has eaten from inside. A dried, papery grey
# husk of a mushroom man, hunched, its back split open down the spine and lit from inside where two smaller things are
# curled up waiting; a cap gone thin and torn like old paper, a sunken face with glowing eyes and a gaping jaw. Kill it
# and the two inside come out.
# Run: python3 tools/blender/hollow_husk.py   (writes tools/blender/out/HollowHusk.json)
import sys, os, math
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from common import *

HUSK, HUSK_D, HUSK_L = C(0x8a8070), C(0x5a5246), C(0xb0a690)
reset(); parts = []
husk = lambda m, n: HUSK_D if n.y < -0.4 else HUSK

for s in (-1, 1):
    P, _ = root_leg(s, [s * 15, 56, -4], (s * 16, 60, -4), (s * 20, 34, 2), (s * 20, 11, 0), [11, 9, 8], toes=3, toe_len=16, spread=1.2, paint=husk)
    parts.append(P)

# ---------------------------------------------------------------- body: hunched, the back split open and lit
BODY = Part('Body', [0, 56, -4])
tr = skin([(0, 56, -4), (0, 78, -6), (0, 100, -2), (0, 116, 8)], [(24, 20), (26, 22), (25, 21), (20, 18)], sub=2, name='trunk')
socks = [blob((s * 15, 56, -4), (12, 11, 12), name='hip') for s in (-1, 1)] + [blob((s * 24, 110, 6), (11, 11, 11), name='sho') for s in (-1, 1)]
body, bp = fuse([(tr, husk)] + [(o, husk) for o in socks], voxel=0.9, smooth=3, tris=2000, name='body')
# the split: a long cut down the back, its lips curled out
cut = blob((0, 92, -24), (8, 30, 10), name='cut')
carve(body, cut)
BODY.add(body, bp); pj = projector(body)
BODY.add(blob((0, 92, -14), (9, 26, 8), name='inside'), lambda m, n: GLOW(0.85), 300)
for s in (-1, 1):   # the two curled up inside: just their backs and caps showing
    BODY.add(blob((s * 4, 100 - s * 12, -16), (6, 8, 6), name='curl'), lambda m, n: FLESH(0.9), 80)
    BODY.add(blob((s * 4, 106 - s * 12, -18), (6.5, 3, 6.5), name='curlcap'), lambda m, n: CAP(1), 60)
for k in range(6):   # the torn lips of the split, flaking
    y = 72 + k * 8; s = 1 if k % 2 else -1
    BODY.add(blob((s * 8, y, -22), (4, 4, 2), rot=(0, s * 0.6, 0), name='flake'), lambda m, n: HUSK_L, 30)
gill_chest(BODY.add, pj, (0, 90, 22), 16, squash=(0.9, 1.4), n=6, lift=0.9)
sore(BODY.add, pj, (22, 76, 12), (0.8, 0, 0.6), 4, 3)
rot_patch(BODY.add, pj, (-20, 70, 10), (-0.8, 0, 0.5), 7, 7)
parts.append(BODY)

for s in (-1, 1):
    X = lambda x: s * x
    P, _ = root_arm(s, [X(24), 110, 6], (X(26), 109, 6), (X(36), 84, 14), (X(36), 60, 24), [9, 7.5, 6.5], fingers=3, f_len=16, paint=husk)
    parts.append(P)

# ---------------------------------------------------------------- head: sunken face, gaping jaw, a torn papery cap
EYES = [{'at': [s * 8, 128, 26], 'r': 4.2, 's': s, 'out': [s * 0.3, 0, 0.95]} for s in (-1, 1)]
HEAD = Part('Head', [0, 116, 8], eyes=EYES)
fo, fp = fuse([(skin([(0, 106, 6), (0, 114, 9), (0, 124, 14), (0, 136, 14)], [14, 15, 16, 14], sub=2, name='face'), lambda m, n: HUSK_L if n.z > 0.3 else HUSK)]
              + [(blob((s * 8, 134, 24), (7, 2.8, 4), rot=(0, 0, s * 0.15), name='brow'), lambda m, n: HUSK_D) for s in (-1, 1)], voxel=0.6, smooth=3, tris=1200, name='face')
HEAD.add(fo, fp); pf = projector(fo)
seat_eyes(EYES, pf)
HEAD.add(decal(pf, (0, 116, 28), (0, -0.2, 1), 8, seg=24, rings=2, lift=0.5, squash=(0.8, 0.8), wobble=0.12, seed=4), lambda m, n: MOUTH)
for i in range(5):
    x = -6 + i * 3
    h = pf.ray_cast(Vector((x, 121, 50)), Vector((0, 0, -1)), 60)
    if h[0] is not None: HEAD.add(skin([tuple(h[0] - h[1] * 0.4), tuple(h[0] + h[1] * 1.0 + Vector((0, -3.2, 0)))], [1.2, 0.12], sub=1, name='t'), lambda m, n: TOOTH, 14)
M = Matrix.Translation((0, 138, 8)) @ Matrix.Rotation(0.15, 4, 'X')
cap, cpaint, brim = rotten_cap([(0, 14), (14, 13), (28, 8), (38, 2), (40, -2), (36, -3), (18, 0), (0, 1)], M, [(0.5, 0.4, 10), (2.0, 0.3, 8), (3.7, 0.45, 12), (5.4, 0.3, 7)], rim_from=24, rim_to=40)
HEAD.add(cap, lambda m, n: mix(cpaint(m, n), HUSK_L, 0.55), 1200)
pc = projector(cap)
for k, a in enumerate((0.9, 2.8, 4.6)):   # holes torn through the cap, lit from under
    c = Vector((math.cos(a) * 22, 146, math.sin(a) * 22 + 8)); HEAD.add(decal(pc, tuple(c), (0, 1, 0), 4.5, seg=14, rings=1, lift=0.4, wobble=0.3, seed=k), lambda m, n: GLOW(0.7))
parts.append(HEAD)

export('HollowHusk', parts, out_path('HollowHusk'), height=150)
