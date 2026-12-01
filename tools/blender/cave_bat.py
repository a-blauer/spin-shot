# Cave Bat (NOTES 152), Under the Hill: a fat furry cave bat with mushroom gills grown in its huge ears, little
# glowing caps along its wing fingers, a pug face with a wide fanged mouth and small glowing eyes, hooked feet
# tucked up under it. They come in clusters, fast and erratic.
# Run: python3 tools/blender/cave_bat.py   (writes tools/blender/out/CaveBat.json)
import sys, os, math
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from common import *

FUR, FUR_D, SKIN, MEM = C(0x4a3e40), C(0x2e262a), C(0x8a6a6a), C(0x5a4248)
reset(); parts = []

BODY = Part('Body', [0, 60, 0])
bd, bp = fuse([(blob((0, 58, -2), (13, 15, 12), name='body'), lambda m, n: FUR if n.y > -0.3 else FUR_D)], voxel=0.6, smooth=3, tris=1000, name='body')
BODY.add(bd, bp); pj = projector(bd)
for o in tuft(Vector((0, 70, 8)), Vector((0, 0.3, 1)), 7, n=7, seed=2): BODY.add(o, lambda m, n: FUR_D, 40)
for s in (-1, 1):   # hooked feet tucked up behind
    a, b, c = Vector((s * 6, 46, -8)), Vector((s * 8, 40, -14)), Vector((s * 7, 38, -10))
    lg, _ = fuse([(skin([tuple(a), tuple(b), tuple(c)], [2.4, 1.8, 1.2], sub=1, name='foot'), lambda m, n: SKIN)], voxel=0.4, smooth=1, tris=0, name='foot')
    sharpen(lg, b, c, 1.6); decimate(lg, 120); BODY.add(lg, lambda m, n: SKIN)
sore(BODY.add, pj, (-10, 54, 6), (-0.7, 0, 0.6), 2.6, 4)
parts.append(BODY)

def wing(s):
    P = Part('WingFront' if s > 0 else 'WingBack', [s * 10, 64, 0])
    sh, el, wr = Vector((s * 11, 64, 0)), Vector((s * 28, 72, -4)), Vector((s * 44, 70, 2))
    tips = [Vector((s * 74, 74, 0)), Vector((s * 70, 58, -12)), Vector((s * 56, 46, -16)), Vector((s * 36, 46, -12))]
    bones = [(skin([tuple(sh), tuple(el), tuple(wr)], [2.6, 2.2, 1.8], sub=1, name='arm'), lambda m, n: SKIN), (blob(tuple(el), (2.6, 2.6, 2.6), name='el'), lambda m, n: SKIN)]
    for t in tips: bones.append((skin([tuple(wr), tuple(t)], [1.5, 0.6], sub=1, name='finger'), lambda m, n: SKIN))
    wo, wp = fuse(bones, voxel=0.4, smooth=1, tris=500, name='bones')
    P.add(wo, wp)
    # the membrane, as a thin flattened ellipsoid so its paint stays fine
    flank = Vector((s * 12, 52, -8))
    mpaint = lambda m, n: mix(MEM, CAP(1), 0.25) if (m - wr).length < 14 else MEM
    P.add(fan(tuple(wr), [tuple(el), tuple(tips[0]), tuple(tips[1]), tuple(tips[2]), tuple(tips[3]), tuple(flank)], t=0.9, scallop=0.22, name='mem'), mpaint, 400)
    P.add(fan(tuple(sh), [tuple(el), tuple(wr), tuple(flank)], t=0.9, name='mem2'), mpaint, 120)
    for t in tips[:3]:
        st, cp = mushroom(tuple(t), (s * 0.3, 1, 0), 3, 2.6)
        P.add(st, lambda m, n: FLESH(0.9), 20); P.add(cp, lambda m, n: GLOW(0.9), 30)
    return P
parts += [wing(-1), wing(1)]

EYES = [{'at': [s * 5.5, 72, 14], 'r': 2.4, 'out': [s * 0.5, 0.2, 0.85], 's': s} for s in (-1, 1)]
TEETH = [{'a': [s * 3.4, 64, 17.5], 'b': [s * 3.2, 60, 18], 'r': 1.0} for s in (-1, 1)]
HEAD = Part('Head', [0, 68, 6], eyes=EYES, teeth=TEETH)
hd, hp = fuse([(blob((0, 69, 10), (10, 9, 8), name='head'), lambda m, n: FUR), (blob((0, 67, 16), (5, 4, 3), name='snout'), lambda m, n: SKIN)], voxel=0.5, smooth=3, tris=800, name='head')
HEAD.add(hd, hp); ph = projector(hd)
seat_eyes(EYES, ph, sink=0.3)
HEAD.add(decal(ph, (0, 63.5, 16), (0, -0.2, 1), 5.6, seg=20, rings=1, lift=0.4, squash=(1, 0.45)), lambda m, n: MOUTH)
for s in (-1, 1):   # the huge ears, with gills grown in them
    ear = blob((s * 9, 84, 4), (6.5, 12, 3), rot=(-0.15, 0, -s * 0.35), name='ear')
    HEAD.add(ear, lambda m, n: FUR if n.z < 0 else SKIN, 160)
    pe = projector(ear)
    for k in range(3):
        HEAD.add(decal(pe, (s * (8.4 + k * 0.6), 80 + k * 3.4, 7), (0, 0, 1), 2.6, seg=12, rings=1, lift=0.3, squash=(1, 0.35)), lambda m, n: GILL_A)
parts.append(HEAD)

export('CaveBat', parts, out_path('CaveBat'), height=80)
