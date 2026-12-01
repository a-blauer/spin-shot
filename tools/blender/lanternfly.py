# Lanternfly (NOTES 152), a small Wildwood flyer: a fat furry moth the size of a cat. Under its thorax hangs a swollen
# glowing abdomen like a lantern, ribbed with dark bands; two pairs of broad wings, the forewings spotted dark on pale
# with the strain's colour at their roots, the hindwings bright with a black edge. A round furry head, two huge
# compound eyes, feathered antennae and a curled proboscis; thin legs folded under. It comes in fast and low.
# Run: python3 tools/blender/lanternfly.py   (writes tools/blender/out/Lanternfly.json)
import sys, os, math
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from common import *

FUZZ, FUZZ_D, PALE = C(0x8a7a62), C(0x5a4c3c), C(0xd8ccae)
LEGC, DARK = C(0x2a2018), C(0x1e1812)
reset(); parts = []

# ---------------------------------------------------------------- body: a furry thorax, the lantern abdomen under it
BODY = Part('Body', [0, 66, 0])
thor = blob((0, 68, 2), (13, 12, 15), name='thorax')
collar = blob((0, 70, 14), (11, 10, 6), name='collar')
th, tp = fuse([(thor, lambda m, n: FUZZ if n.y > -0.3 else FUZZ_D), (collar, lambda m, n: PALE)], voxel=0.7, smooth=4, tris=1400, name='thorax')
BODY.add(th, tp)
pj = projector(th)
for o in tuft(Vector((0, 79, 4)), Vector((0, 1, -0.2)), 8, n=8, seed=3): BODY.add(o, lambda m, n: FUZZ, 50)
# the lantern: a ribbed glowing bulb hanging down and back
ab = skin([(0, 62, -6), (0, 50, -14), (0, 38, -16), (0, 30, -12)], [9, 13, 12, 6], sub=2, name='abdomen')
abp = lambda m, n: GLOW(0.95)
ao_, ap = fuse([(ab, abp)], voxel=0.6, smooth=3, tris=0, name='abdomen'); sharpen(ao_, Vector((0, 32, -13)), Vector((0, 26, -10)), 4); decimate(ao_, 900)
BODY.add(ao_, lambda m, n: DARK if m.y > 58 else GLOW(0.95))
for (y, z, rr) in ((52, -13.2, 12.6), (44, -15.6, 12.8), (36, -15, 10.4)):   # dark bands round the lantern
    BODY.add(blob((0, y, z), (rr + 0.8, 1.6, rr + 0.8), rot=(0.3, 0, 0), name='band'), lambda m, n: DARK, 160)
# thin legs folded under the thorax, three a side, sharp at the ends
for s in (-1, 1):
    for k, z in enumerate((10, 2, -6)):
        a = Vector((s * 8, 60, z)); b = Vector((s * 16, 52, z + 4)); c = Vector((s * 13, 44, z + 9))
        lg, _ = fuse([(skin([tuple(a), tuple(b), tuple(c)], [1.8, 1.5, 1.2], sub=1, name='leg'), lambda m, n: LEGC)], voxel=0.4, smooth=1, tris=0, name='leg')
        sharpen(lg, b.lerp(c, 0.5), c, 1.5); decimate(lg, 120)
        BODY.add(lg, lambda m, n: LEGC)
parts.append(BODY)

# ---------------------------------------------------------------- wings: broad spotted forewings over bright hindwings
def wing(s):
    P = Part('WingFront' if s > 0 else 'WingBack', [s * 10, 74, 4])
    r = Vector((s * 10, 74, 6))
    fore = [Vector((s * 34, 92, 22)), Vector((s * 62, 96, 6)), Vector((s * 70, 88, -16)), Vector((s * 52, 80, -28)), Vector((s * 26, 76, -22))]
    hind = [Vector((s * 30, 70, -10)), Vector((s * 50, 66, -26)), Vector((s * 40, 64, -40)), Vector((s * 18, 70, -30))]
    def fpaint(m, n):
        d = (m - r).length
        if d < 14: return CAP(1)
        for c in ((s * 44, 90, 6), (s * 56, 88, -8), (s * 38, 84, -12), (s * 30, 86, 10)):
            if (m - Vector(c)).length < 5.5: return DARK
        return PALE if d < 52 else FUZZ_D
    def hpaint(m, n):
        d = (m - r).length
        return GLOW(0.6) if d < 32 else DARK
    hw = blob((s * 30, 78, -16), (24, 0.9, 14), rot=(-0.05, s * 0.4, s * 0.16), seg=40, name='hindwing')
    fw = blob((s * 38, 86, -2), (30, 1.0, 17), rot=(-0.12, s * 0.28, s * 0.22), seg=48, name='forewing')
    P.add(hw, hpaint, 700)
    P.add(fw, fpaint, 1000)
    return P
parts += [wing(-1), wing(1)]

# ---------------------------------------------------------------- head: round and furry, huge eyes, feathered antennae
EYES = [{'at': [s * 7.5, 74, 24], 'r': 5.4, 'out': [s * 0.7, 0.1, 0.7], 's': s} for s in (-1, 1)]
HEAD = Part('Head', [0, 72, 16], eyes=EYES)
hd, hp = fuse([(blob((0, 72, 22), (9, 8.5, 8), name='head'), lambda m, n: FUZZ)], voxel=0.5, smooth=3, tris=700, name='head')
HEAD.add(hd, hp)
ph = projector(hd)
seat_eyes(EYES, ph, sink=0.25)
for s in (-1, 1):   # feathered antennae
    a, b, c = Vector((s * 3, 79, 26)), Vector((s * 9, 92, 34)), Vector((s * 16, 98, 30))
    HEAD.add(skin([tuple(a), tuple(b), tuple(c)], [0.9, 0.7, 0.4], sub=1, name='ant'), lambda m, n: LEGC, 60)
    for k in range(5):
        p = a.lerp(b, 0.4 + k * 0.12) if k < 3 else b.lerp(c, (k - 2) * 0.35)
        HEAD.add(skin([tuple(p), tuple(p + Vector((s * 3, 1, 3)))], [0.5, 0.15], sub=1, name='plume'), lambda m, n: FUZZ_D, 12)
HEAD.add(skin([(0, 68, 28), (0, 63, 31), (0, 60, 28), (0, 61, 25)], [1.2, 1.0, 0.8, 0.5], sub=1, name='proboscis'), lambda m, n: DARK, 60)
parts.append(HEAD)

export('Lanternfly', parts, out_path('Lanternfly'), height=72)
