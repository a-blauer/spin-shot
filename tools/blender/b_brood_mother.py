# The Brood Mother (boss, eggs; resculpted, NOTES 365): an upright queen grown out of her own nest. A long armoured trunk,
# ribbed and gilled down the front, two pairs of long jointed arms, a carapace of root plates on her shoulders; behind her
# drags a vast segmented egg sac, its skin stretched thin over lit eggs. Her face is a pale mask with four eyes and a pair
# of hooked mandibles under a crown: a spotted cap ringed with tall horns.
import sys, os, math, random
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from hum import *
from bkit import _obj
reset(); parts = []; rg = random.Random(3); LEGP, ARM1, ARM2 = (22, 60, 26), (34, 150, 34), (28, 118, 40)
R = bark(ROOT, ROOT_D, ROOT_L, f=(0.1, 0.03, 0.1), seed=201); LB = bark(ROOT, ROOT_D, ROOT_L, seed=202, foot=(0, 40, mix(ROOT_D, BLACK, 0.4))); PALE = bark(mix(FLESH(0.86), C(0x8a7a62), 0.2), mix(FLESH(0.45), C(0x3a2a20), 0.55), FLESH(1.0), f=(0.12, 0.08, 0.12), seed=203); CLAW = flat(C(0x22160f)); SK = mix(CAP(0.42), FLESH(0.72), 0.62); SKD = mix(CAP(0.45), C(0x3a1a16), 0.5)
BODY = Part('Body', [0, 60, 20]); K = Clay(1.35)
K.limb([(0, 62, 14), (0, 80, 10), (0, 102, 12), (0, 126, 24), (0, 144, 34), (0, 158, 40)], [24, 22, 25, 27, 21, 13], R, k=0, wide=(1.08, 1, 0.95)); K.egg((0, 62, 8), (26, 13, 21), R, k=7); K.egg((0, 140, 24), (36, 12, 18), R, k=8)
def gill(m, n): return mix(FLESH(0.7), C(0x4a3024), 0.75) if math.sin(m.y * 0.62) > 0.45 else mix(FLESH(0.8), C(0x6a4a38), 0.25)
K.limb([(0, 82, 27), (0, 104, 31), (0, 128, 41)], [13, 16, 12], gill, k=4)
for i, (y, z, w) in enumerate(((150, 12, 30), (138, 3, 34), (124, -4, 32), (109, -9, 28), (94, -11, 24))): K.limb([(-w, y - 8, z + 12), (-w * 0.6, y, z + 1), (0, y + 3, z - 4), (w * 0.6, y, z + 1), (w, y - 8, z + 12)], [2.4, 6, 7.4, 6, 2.4], R, k=1.6)
b, bp = K.build(3000, 'body'); BODY.add(b, bp); pj = projector(b)
for i, y in enumerate((126, 115, 104, 93, 82)):
    for s in (-1, 1): h = pj.ray_cast(Vector((s * (7 - i * 0.6), y, 90)), Vector((0, 0, -1)), 90); (h[0] is not None) and BODY.add(blob(tuple(h[0]), (2.6, 3.2, 1.8), seg=8, name='lit'), flat(GLOW(1)), 22)
# the sac: swollen rings, each lapping the next, the eggs showing through as lit blisters
SAX = spline([(0, 58, 2), (0, 56, -22), (0, 52, -52), (0, 47, -86), (0, 40, -118), (0, 30, -146)], 5); SR = spline([15, 27, 41, 43, 35, 15], 5); K = Clay(2.0)
def sacp(m, n): v = n1(m, 0.05, 5); p = mix(SK, FLESH(0.95), max(0, n.y) * 0.5); return mix(p, SKD, max(0, min(0.85, (0.46 - v) * 5 + max(0, -n.y) * 0.5)))
K.limb([tuple(p) for p in SAX], [r * 0.95 for r in SR], sacp, k=0, n=1)
for i in range(1, 9): t = i / 9 * (len(SAX) - 1); j = int(t); c = SAX[j] + (SAX[min(j + 1, len(SAX) - 1)] - SAX[j]) * (t - j); r = float(SR[j] + (SR[min(j + 1, len(SR) - 1)] - SR[j]) * (t - j)); K.egg(tuple(c), (r * 1.07, r * 1.05, 11), sacp, k=3)
s_, sp = K.build(2600, 'sac', floor=0.6); BODY.add(s_, sp); ps = projector(s_)
for i in range(22):
    t = rg.uniform(0.18, 0.86) * (len(SAX) - 1); j = int(t); c = Vector(map(float, SAX[j])); a = rg.uniform(-0.15, math.pi + 0.15); d = Vector((math.cos(a), math.sin(a), rg.uniform(-0.2, 0.2))).normalized(); h = ps.ray_cast(c + d * 90, -d, 90)
    if h[0] is None: continue
    r = rg.uniform(5.5, 9.5); BODY.add(decal(ps, h[0], h[1], r * 1.35, seg=16, rings=2, lift=0.5, wobble=0.18, seed=i), flat(SKD)); e = blob((0, 0, 0), (r * 0.8, r * 0.62, r), seg=10, name='egg'); e.matrix_world = Matrix.Translation(h[0] + h[1] * r * 0.08) @ Vector((0, 1, 0)).rotation_difference(h[1]).to_matrix().to_4x4(); bake_world(e); BODY.add(e, (lambda m, n, c=h[0], d2=h[1], r=r: GLOW(1) if (m - c).dot(d2) > r * 0.42 else mix(FLESH(1), GLOW(0.4), 0.4)), 60)
for i in range(16): t = (i + 0.5) / 16 * (len(SAX) - 1); j = int(t); c = Vector(map(float, SAX[j])); r = float(SR[j]); s = 1 if i % 2 else -1; q = c + Vector((s * r * 0.86, -r * 0.4, 0)); BODY.add(skin([tuple(q), tuple(q + Vector((s * 9, -4, -3))), tuple(q + Vector((s * 16, -max(4, c.y - r * 0.4 - 3), -7)))], [4, 2.8, 0.4], sub=1, name='rootlet'), flat(ROOT_D), 30)
rot_patch(BODY.add, ps, (-34, 66, -70), (-0.8, 0.6, 0), 12, 8); rot_patch(BODY.add, ps, (26, 74, -40), (0.6, 0.8, 0), 10, 5); shag(BODY, (0, 66, 8), 27, 21, 34, [flat(ROOT_D), flat(C(0x4c4a26)), flat(ROOT)], n=24, r=4.4, seed=2, gap=(3.9, 5.5)); parts.append(BODY)
for s in (-1, 1): parts.append(leg(s, (19, 62, 14), (28, 38, 26), (27, 15, 14), 13, LB, toes=3, foot=20, toe=15, toe_r=4.6, spread=13, claw=CLAW, tris=900, voxel=1.15, pivot=LEGP))
for s in (-1, 1): parts.append(arm(s, (34, 142, 26), (56, 112, 24), (52, 92, 58), 9.5, LB, fingers=3, flen=30, fr=2.8, claw=CLAW, tris=1050, voxel=1.1, aim=(-0.1, -0.35, 0.95), curl=(-0.12, -0.7, -0.1), fan=0.36, thick=(1.1, 1.0, 0.8, 0.7, 0.86, 0.62, 0.5), palm=1.2, pivot=ARM1))
for s in (-1, 1): parts.append(arm(s, (27, 118, 22), (47, 88, 16), (40, 72, 46), 7.6, LB, fingers=3, flen=24, fr=2.3, claw=CLAW, tris=850, voxel=1.1, aim=(-0.15, -0.5, 0.85), curl=(-0.12, -0.5, -0.1), fan=0.36, thick=(1.1, 1.0, 0.8, 0.7, 0.86, 0.62, 0.5), palm=1.2, pivot=ARM2))
HEAD = Part('Head', [0, 160, 38])
def ex(K, zf):
    for s in (-1, 1): K.limb([(s * 11, 169, 58), (s * 15, 160, 68)], [5.4, 4.6], PALE, k=3); K.egg((s * 18, 189, 57), (4.4, 3.6, 5), lambda m, n: mix(PALE(m, n), BLACK, 0.6), k=1.6, cut=True)
face(HEAD, (0, 180, 48), 20, 23, 19, PALE, eye=(8.6, 4.4, 5.6), mouth=(7, 5, -13), teeth=(5, 6), brow=1.2, nose=0.7, jaw=0.7, cheek=1.0, sq=2.2, sad=-0.3, neck=[([(0, 150, 36), (0, 164, 42)], [14, 15])], extra=ex, tris=1900, voxel=0.95); HEAD.eyes += [{'at': [s * 18, 189, 58.6], 'r': 3.6, 'out': [s * 0.75, 0.15, 0.6], 's': s} for s in (-1, 1)]
for s in (-1, 1): HEAD.add(skin([(s * 13, 161, 65), (s * 18, 152, 76), (s * 13, 142, 84), (s * 3, 138, 84)], [5.4, 4.6, 3, 0.3], sub=2, name='mandible'), lambda m, n: mix(C(0xcab47c), C(0x3a2414), max(0, min(1, (150 - m.y) / 14))), 170)
M = Matrix.Translation(Vector((0, 196, 44))) @ Matrix.Rotation(-0.1, 4, 'X'); cap, cp = shroom_cap(M, 47, 26, droop=0.0, lip=5, seg=80, gills=26, tris=1500, wob=0.06, seed=4); HEAD.add(cap, cp); pc = projector(cap)
for i in range(11):
    a = 2 * math.pi * i / 11 + 0.28; f = 0.5 + 0.5 * math.sin(a); L = 40 - 12 * f + (i % 2) * 7; b0 = M @ Vector((math.cos(a) * 33, 60, math.sin(a) * 33)); h = pc.ray_cast(b0, Vector((0, -1, 0)), 120)
    if h[0] is None: continue
    o = Vector((math.cos(a), 0, math.sin(a))); q = h[0]; HEAD.add(skin([tuple(q - Vector((0, 3, 0)) - o), tuple(q + o * 6 + Vector((0, L * 0.38, 0))), tuple(q + o * 7 + Vector((0, L * 0.72, 0))), tuple(q + o * 2 + Vector((0, L, 0)))], [5.4, 4.0, 2.4, 0.3], sub=1, name='horn'), lambda m, n, y0=q.y, L=L: mix(C(0x4a2c1c), mix(FLESH(0.9), C(0xc8a878), 0.3), max(0, min(1, (m.y - y0) / L))), 54)
cap_spots(HEAD, cap, M, [(0, 0.0, 8), (0.9, 0.34, 6), (2.2, 0.38, 6.4), (3.5, 0.32, 5.6), (4.8, 0.4, 6)], rim=47, glow=True)
for a in (0.5, 1.2, 2.0, 2.7, 3.6, 4.4, 5.3): h = pc.ray_cast(M @ Vector((math.cos(a) * 43, -60, math.sin(a) * 43)), Vector((0, 1, 0)), 100); L = 8 + (a * 7) % 8; (h[0] is not None) and HEAD.add(skin([tuple(h[0] + Vector((0, 1.5, 0))), tuple(h[0] - Vector((0, L * 0.6, 0))), tuple(h[0] - Vector((0, L, 0)))], [2.4, 1.4, 1.9], sub=1, name='drip'), flat(OOZE), 26)
parts.append(HEAD); export('B_BroodMother', parts, out_path('B_BroodMother'), height=205, lean=0.0)
