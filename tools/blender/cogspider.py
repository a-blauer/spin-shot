# Cogspider (NOTES 152), a Works leaper: a spider the size of a dog under a cap gone hard and toothed like a cog. Eight
# long thin legs jointed in brass, each ending in a sharp iron point; a cluster of glowing eyes and two hooked mandibles
# under the cap's front edge; a soft pale abdomen behind, lit through. It scuttles and pounces.
# Run: python3 tools/blender/cogspider.py   (writes tools/blender/out/Cogspider.json)
import sys, os, math
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from common import *

IRON, IRON_D, BRASS = C(0x55504c), C(0x2e2a28), C(0xc8a050)
CHIT, CHIT_D = C(0x4a3a30), C(0x2a2018)
reset(); parts = []

# ---------------------------------------------------------------- body: the cog cap, a thorax under it, the abdomen behind
BODY = Part('Body', [0, 44, 0])
th, tp = fuse([(blob((0, 42, 4), (18, 12, 20), name='thorax'), lambda m, n: CHIT if n.y > -0.3 else CHIT_D),
               (skin([(0, 44, -12), (0, 48, -28), (0, 44, -42)], [12, 17, 11], sub=2, name='abdomen'), lambda m, n: FLESH(0.9) if n.y < 0.6 else mix(FLESH(0.9), CHIT, 0.4))],
              voxel=0.8, smooth=4, tris=1600, name='body')
BODY.add(th, tp); pj = projector(th)
for (c, r) in (((0, 52, -30), 6), ((-10, 46, -36), 4), ((9, 44, -24), 3.6)):
    BODY.add(decal(pj, c, (c[0] * 0.08, 1, -0.2), r, seg=16, rings=1, lift=0.6), lambda m, n: GLOW(0.8))
# the cap: a flat dome with a toothed rim, like a gear wheel
cap = lathe([(0, 14), (14, 13), (26, 10), (34, 5), (36, 1), (34, -1), (20, 1), (0, 2)], seg=48, name='cap')
def _teeth(v):
    r = math.hypot(v.x, v.z); a = math.atan2(v.z, v.x)
    if r < 30: return v
    k = 1.0 if (a * 14 / (2 * math.pi)) % 1 < 0.5 else 0.86
    return Vector((v.x * k, v.y, v.z * k))
deform(cap, _teeth); bake_world(transform(cap, Matrix.Translation((0, 52, 6)) @ Matrix.Rotation(0.12, 4, 'X')))
def cap_paint(m, n):
    r = math.hypot(m.x, m.z - 6)
    if n.y < -0.3: return GILL_A if int(r / 3) % 2 else GILL_B
    return mix(CAP(1), IRON, 0.35) if r > 28 else (CAP(1) if int(r / 9) % 2 == 0 else mix(CAP(1), C(0x000000), 0.18))
BODY.add(cap, cap_paint, 1800)
pc = projector(cap)
for k in range(8):   # rivets round the hub
    a = k * math.pi / 4; BODY.add(blob((math.cos(a) * 12, 66, math.sin(a) * 12 + 6), (2, 2, 2), name='rivet'), lambda m, n: BRASS, 16)
BODY.add(blob((0, 67, 6), (6, 3, 6), name='hub'), lambda m, n: IRON, 60)
rot_patch(BODY.add, pc, (-18, 62, -8), (0, 1, 0), 6, 20, mold=False)
parts.append(BODY)

# ---------------------------------------------------------------- legs: eight, two to each rig part, brass joints, iron points
def legs(role, s, front):
    P = Part(role, [s * 14, 42, 10 if front else -4])
    for k, ang in enumerate((0.9, 0.35) if front else (-0.2, -0.75)):
        hip = Vector((s * 14, 42, 4 + math.sin(ang) * 10)); out = Vector((s * math.cos(ang), 0, math.sin(ang)))
        knee = hip + out * 30 + Vector((0, 26, 0)); foot = hip + out * 56 + Vector((0, -42, 0)); tip = foot + out * 4 + Vector((0, -6, 0))
        lg, lp = fuse([(skin([tuple(hip), tuple(knee), tuple(foot), tuple(tip)], [4.2, 3.4, 2.6, 2.0], sub=1, name='leg'), lambda m, n: IRON),
                       (blob(tuple(knee), (4.6, 4.6, 4.6), name='kj'), lambda m, n: BRASS), (blob(tuple(hip), (5, 5, 5), name='hj'), lambda m, n: BRASS)],
                      voxel=0.5, smooth=1, tris=0, name='leg')
        sharpen(lg, foot, tip, 3.0); decimate(lg, 500)
        P.add(lg, lambda m, n, foot=foot: IRON_D if m.y < foot.y + 4 else lp(m, n))
    return P
parts += [legs('ArmFront', 1, True), legs('ArmBack', -1, True), legs('LegFront', 1, False), legs('LegBack', -1, False)]

# ---------------------------------------------------------------- head: a cluster of eyes and hooked mandibles
EYES = [{'at': [x, y, 26], 'r': r, 'out': [x * 0.06, 0.1, 0.95], 's': 1 if x >= 0 else -1} for x, y, r in ((-5, 46, 3.2), (5, 46, 3.2), (-10, 43, 2.2), (10, 43, 2.2))]
HEAD = Part('Head', [0, 42, 20], eyes=EYES)
hd, hp = fuse([(blob((0, 42, 22), (11, 8, 7), name='face'), lambda m, n: CHIT_D)], voxel=0.5, smooth=2, tris=500, name='face')
HEAD.add(hd, hp); ph = projector(hd)
seat_eyes(EYES, ph, sink=0.3)
for s in (-1, 1):
    a, b, c = Vector((s * 4, 37, 26)), Vector((s * 6, 32, 34)), Vector((s * 2, 30, 38))
    md, _ = fuse([(skin([tuple(a), tuple(b), tuple(c)], [2.4, 1.8, 1.2], sub=1, name='mand'), lambda m, n: BRASS)], voxel=0.4, smooth=1, tris=0, name='mand')
    sharpen(md, b, c, 2.0); decimate(md, 160)
    HEAD.add(md, lambda m, n: BRASS)
parts.append(HEAD)

export('Cogspider', parts, out_path('Cogspider'), height=70, beast=True)
