# The Pincher: a crab as wide as a door. Six legs in two sets that take turns; one claw he holds before him like a shield, one to pinch with; eyes on stalks that look round it; barnacles, weed and somebody's anchor chain on his back.
from sea_kit import *
M = Folk('pincher', 128, grain=1.05, seed=41); M.spread = {'Arm': 0.0, 'Leg': 0.0}; also(M, 'whisker')
M.dye = {'skin': [0xc8482e, 0xd8662e, 0xb43a3c], 'cloth': [0x7a4a2a]}
M.part('Body', (0, 56, 0)); M.part('Head', (0, 66, 24), [[0, 70, 30], [0, 58, 30]]); M.part('Ears', (0, 76, 24)); M.part('LegFront', (0, 58, 0), None); M.part('LegBack', (0.01, 58, 0), None)
SP = lambda q: math.sin(q[0] * 0.13 + 2) * math.sin(q[2] * 0.15 + 1) + 0.35 * math.sin(q[0] * 0.31 + q[2] * 0.22)
def skin(q, n, t):
    dn = sstep(0.0, -0.6, float(n[1])); c = mixc(M.st(0), sh(M.pale, 1.08), 0.85 * dn); return sh(c, 0.72) if dn < 0.2 and q[1] > 60 and SP(q) > 0.52 else (mixc(c, M.pale, 0.25) if dn < 0.2 and SP(q) < -0.62 else c)
M.trunk([(37.6, -2, 6, 4, 0.0), (38.6, -2, 17, 11, 0.0), (41, -2, 28, 18, 0.0), (46, -1, 43, 26, 0.04), (54, 0, 52, 32, 0.08), (62, 0, 54, 33, 0.10), (70, -1, 49, 30, 0.08), (78, -3, 39, 24, 0.04), (84, -5, 26, 16, 0.0), (87, -6, 12, 8, 0.0)], k=22, paint=skin, sq=0.92)
# ridges over the shell, and thorns along its rim
for x0, z0, x1, z1 in ((0, 26, 0, -26), (-22, 20, -26, -16), (22, 20, 26, -16)): M.strand(M.lay([(lerp(x0, x1, u), 100, lerp(z0, z1, u)) for u in np.linspace(0, 1, 6)], -1.2, (0, 1, 0)), [(2.0, 1.6), (3.6, 2.6), (4.0, 2.8), (3.8, 2.6), (3.2, 2.2), (1.6, 1.2)], 'Body', lambda q, n, t: sh(M.st(0), 0.92), sec=ngon(6), n=9, mat=GSKIN, up=(0, 1, 0), ends=('round', 'round'), rigid=True, tag='ridge')
for s in (-1, 1):
    for i, (a, L) in enumerate(((0.62, 9), (0.92, 12), (1.22, 14), (1.54, 15), (1.88, 12), (2.22, 9))): d = V(s * math.sin(a), 0.16, math.cos(a)); b = V(s * math.sin(a) * 53, 63, math.cos(a) * 34); M.strand([b - d * 5, b + d * L * 0.4, b + d * L + V(0, 2, 0)], [(5.0, 4.2), (3.0, 2.6), (0.3, 0.3)], 'Body', lambda q, n, t, b=b: mixc(M.st(0), NEEDLE[0], 0.75 * sstep(3, 11, float(np.linalg.norm(V(q) - b)))), sec=ngon(6), n=4, mat=GSKIN, up=(0, 1, 0), ends=('open', 'round'), rigid=True, tag='thorn')
# ---- the face: under the edge of the shell; feelers that never rest, a mouth of plates
M.hull((0, 62, 31), (17, 9.5, 7), 'Head', skin, k=20, jit=0.04, mat=GSKIN, tag='skull', bev=0.08); M.hr = 14
for s in (-1, 1):
    M.shard([(s * 1.0, 65, 38), (s * 7.6, 64, 36.4), (s * 7.0, 54, 36), (s * 3.4, 50.5, 37), (s * 0.8, 53, 38)], (s * 0.16, -0.10, 1), 2.6, 'Head', sh(M.st(3), 0.96), mat=GSKIN, tag='jaw', dome=1.4, back=True)
    M.strand([(s * 5, 66, 36), (s * 10, 71, 47), (s * 21, 72, 56), (s * 33, 66, 60)], [1.0, 0.8, 0.55, 0.15], 'Head', sh(M.st(0), 0.72), sec=ngon(4), n=8, mat=GSKIN, ends=('open', 'point'), bev=0, rigid=True, tag='whisker')
    # an eye on a stalk
    a, b = V(s * 10, 70, 27), V(s * 15.5, 91, 33); M.strand([a - (b - a) * 0.15, lerp(a, b, 0.5) + V(s * 1.0, 0, 1.0), b], [4.2, 3.0, 3.6], 'Ears', skin, sec=ngon(7), n=6, mat=GSKIN, ends=('open', 'round'), rigid=True, tag='ear'); fisheye(M, b + V(0, 4.5, 1), 6.6, (s * 0.25, 0.05, 1), 'Ears', M.st(0), yc=hexc(0xffcf3a), pup=0.40, lid=0.44, slant=0.40, s=s)
M.earr = (15, 24); M.jnt['Ears'] = [[10, 70, 27], [16, 94, 34]]
# ---- six legs: three segments each, their ends hard and dark
for s in (-1, 1):
    for i, (z, zz, zf) in enumerate(((17, 27, 36), (0, 1, 2), (-17, -26, -38))):
        A = (s > 0) == (i != 1); R_ = 'LegFront' if A else 'LegBack'; a, k, m_, f = V(s * 40, 53, z), V(s * 73, 78 - 3 * abs(i - 1), zz), V(s * 90, 44, lerp(zz, zf, 0.6)), V(s * 98, 1.0, zf)
        lc = lambda q, n, t: mixc(M.st(1 if s > 0 else 2), hexc(0x3a2c28), 0.85 * sstep(26, 4, float(q[1])))
        M.strand([a, lerp(a, k, 0.5) + V(0, 4, 0), k, lerp(k, m_, 0.5) + V(s * 2.5, 0, 0), m_, lerp(m_, f, 0.5) + V(s * 1.0, 0, 0), f], [(8.4, 6.6), (8.8, 7.0), (6.6, 6.0), (6.9, 5.8), (5.0, 4.6), (4.0, 3.6), (0.8, 0.8)], R_, lc, sec=[(0, 0.96, 1), (52, 1.04, 1), (128, 1.04, 1), (180, 0.96, 1), (232, 1.0, 1), (308, 1.0, 1)], n=16, mat=GSKIN, up=(0, 0.3, 1), ends=('round', 'round'), bev=0.10, tag='leg', lit=0.3)
        M.hull(k + V(0, 0.5, 0), (7.0, 6.8, 6.4), R_, lc, k=18, jit=0.05, mat=GSKIN, tag='knee', bev=0.08)
        if i != 1: M.strand([k + V(0, 5, 0), k + V(s * 3.5, 13, 0)], [(2.4, 2.2), (0.2, 0.2)], R_, NEEDLE[0], sec=ngon(5), n=3, mat=BONE, up=(0, 0, 1), ends=('open', 'point'), bev=0, rigid=True, tag='nail_')
# ---- the claws
claw(M, skin, 1, 'ArmFront', (34, 58, 20), (58, 56, 40), (46, 56, 56), 9.0, 33, (-0.92, 0.10, 0.34)); claw(M, skin, -1, 'ArmBack', (35, 57, 18), (60, 60, 34), (62, 56, 50), 6.6, 17, (-0.30, 0.10, 0.95))
M.boneof = {'ArmFront': clawbones(M, 'ArmFront'), 'ArmBack': clawbones(M, 'ArmBack')}
# ---- what has grown and got caught on him
barnacles(M, [(-30, 100, -6), (-26, 100, 2), (-34, 100, 4), (-20, 100, -14), (18, 100, -18), (25, 100, -10), (12, 100, 14), (33, 100, 6), (36, 100, -3)], 'Body', 3.4, (0, 1, 0))
for i, (x, z) in enumerate(((8, -20), (14, -23), (-9, -23))): q = M.lay([(x, 100, z)], 0, (0, 1, 0))[0]; M.sheet([[q + V(-3.5 * k, y, zz), q + V(0, y + 0.8, zz - 1), q + V(3.5 * k, y, zz)] for y, zz, k in ((-1, 0, 0.8), (3, -9, 1.2), (-6, -17, 1.1), (-17, -21, 1.0), (-29, -20 + 2 * i, 0.3))], (0, 0.4, -1), 0.9, 'Body', (KELP, KELPL, KELPD)[i], hard=[1, 1, 1], mat=LEATHER, rigid=True, tag='strip', bev=0.03, lit=0.3)
M.jnt['Body'] = None
M.write('Pincher', 128, floor=0.30)
