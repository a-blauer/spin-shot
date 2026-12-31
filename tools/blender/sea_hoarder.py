# The Hoarder: a hermit crab that has found the best shell on the sea floor, a treasure chest, and will not give it back. The lid rattles as it runs, coins fly out.
from sea_kit import *
M = Folk('hoarder', 122, grain=1.0, seed=61); M.spread = {'Arm': 0.0, 'Leg': 0.0}; also(M, 'whisker'); M.dye = {'skin': [0xd86a34, 0xc8503a, 0xd08a3a], 'cloth': [0x7a4a2a]}
M.part('Body', (0, 44, 0)); M.part('Head', (0, 50, 26), [[0, 54, 32], [0, 44, 32]]); M.part('Ears', (0, 58, 26)); M.part('Tail', (0, 79, -29), None); M.part('LegFront', (0, 46, 0), None); M.part('LegBack', (0.01, 46, 0), None)
def skin(q, n, t):
    dn = sstep(0.0, -0.6, float(n[1])); c = mixc(M.st(0), sh(M.pale, 1.08), 0.85 * dn); return sh(c, 0.72) if dn < 0.2 and math.sin(q[0] * 0.3 + 1) * math.sin(q[2] * 0.33) > 0.5 else c
M.trunk([(31, 2, 6, 4, 0.0), (32, 2, 15, 12, 0.0), (35, 2, 26, 21, 0.0), (41, 2, 33, 28, 0.05), (47, 2, 33, 29, 0.05), (52, 0, 26, 24, 0.0)], k=20, paint=skin, sq=0.90)
# ---- the chest: boards, iron round it, a lock that has had enough
C = V(0, 50, -8); W, D, H = 38, 21, 28; O_, O2 = hexc(0x8a5630), hexc(0x744524); tilt = 0.10; ct, st_ = math.cos(-tilt), math.sin(-tilt)
def P_(x, y, z): return C + V(x, y * ct - z * st_, y * st_ + z * ct)
def board(a, b, th, wd, up, bone, i, col=None): M.strand([a, lerp(a, b, 0.33), lerp(a, b, 0.67), b], [(wd, th)] * 4, bone, sh(col if col is not None else (O_ if i % 2 else O2), 0.94 + 0.05 * (i * 7 % 3)), sec=BLOCK, n=4, mat=WOOD, up=up, ends=('open', 'open'), bev=0.12, rigid=True, tag='board')
Y_ = lambda v: tuple(P_(*v) - P_(0, 0, 0))
for i in range(3):
    y = 5 + 9.3 * i
    for z in (-1, 1): board(P_(-W, y, z * D), P_(W, y, z * D), 2.4, 4.5, Y_((0, 0, 1)), 'Body', i + (z > 0))
    for x in (-1, 1): board(P_(x * W, y, -D + 1), P_(x * W, y, D - 1), 2.4, 4.5, Y_((1, 0, 0)), 'Body', i + (x > 0) + 1)
for i in range(4): board(P_(-W + 1, 1.2, -D + 6 + 10 * i), P_(W - 1, 1.2, -D + 6 + 10 * i), 2.0, 5.4, Y_((0, 1, 0)), 'Body', i)
IR = hexc(0x5a5f6a); BR = hexc(0xd0983a)
for x in (-W + 6, 0, W - 6):
    L = [P_(x, H + 2, -D - 2.6), P_(x, 14, -D - 2.8), P_(x, -1.6, -D - 1.4), P_(x, -2.0, 0), P_(x, -1.6, D + 1.4), P_(x, 14, D + 2.8), P_(x, H + 2, D + 2.6)]; M.strand(L, [(2.9, 0.9)] * 7, 'Body', BR if x == 0 else IR, sec=BLOCK, n=15, mat=IRON if x else BRASS, up=lambda p_, t_: unit(V(p_) - P_(0, 14, 0)) * V(0, 1, 1) + V(0, 1e-4, 0), ends=('open', 'open'), bev=0.1, rigid=True, tag='band')
for x in (-1, 1):
    for z in (-1, 1): M.hull(P_(x * W, 3, z * D), (4.6, 5.4, 4.6), 'Body', IR, k=12, jit=0.02, mat=IRON, tag='corner', bev=0.12, sq=0.6)
# what is in it
M.hull(P_(0, H - 1, 0), (W - 5, 8.5, D - 4), 'Body', hexc(0xe8b23c), k=40, jit=0.09, mat=BRASS, tag='gold', bev=0.05); GR = M.rr
for i in range(11): x, z = GR.uniform(-28, 28), GR.uniform(4, 17); q = P_(x, H + 4.5 - abs(x) * 0.09 + GR.uniform(0, 2), z); a = unit(V(GR.uniform(-0.6, 0.6), 1, GR.uniform(-0.2, 0.9))); M.lathe([(0.01, 0.75), (3.0, 0.75), (3.9, 0.5), (3.9, -0.5), (3.0, -0.8), (0.01, -0.8)], q, 'Body', sh(hexc(0xf0c04a), GR.uniform(0.85, 1.1)), axis=tuple(a), seg=9, mat=BRASS, tag='coin', crease=30)
for x, c in ((-14, 0xc83a4a), (17, 0x3a9ac8)): M.hull(P_(x, H + 6, 12), (3.6, 4.4, 3.4), 'Body', hexc(c), k=9, jit=0.05, mat=EYE, tag='gem', bev=0.04)
# the lid, on its hinges at the back (bone: Tail)
OP = 0.34; hy, hz = H + 1.5, -D; co, so = math.cos(-OP), math.sin(-OP)
def Q_(x, a, r): z0 = D - r * math.cos(a) - D; y0 = r * math.sin(a); z1 = D + (z0); dz = (-r * math.cos(a)) + D; yy = y0; zz = dz; y2 = yy * co - zz * so; z2 = yy * so + zz * co; return P_(x, hy + y2, hz + z2)
n_ = 7
for i in range(n_):
    a = math.pi * (i + 0.5) / n_; u = Q_(0, a, D + 8) - Q_(0, a, D); board(Q_(-W, a, D), Q_(W, a, D), 2.4, 4.75, tuple(unit(u)), 'Tail', i)
for x in (-1, 1): M.shard([Q_(x * (W - 1.6), math.pi * k / 10, D - 0.4) for k in range(11)], tuple(V(x, 0, 0)), 3.0, 'Tail', O2, mat=WOOD, tag='board', back=True)
for x in (-W + 6, 0, W - 6): M.strand([Q_(x, math.pi * k / 8, D + 3.2) for k in range(9)], [(2.9, 0.9)] * 9, 'Tail', BR if x == 0 else IR, sec=BLOCK, n=17, mat=IRON if x else BRASS, up=lambda p_, t_: unit(V(p_) - Q_(0, math.pi / 2, 0)) * V(0, 1, 1) + V(0, 1e-4, 0), ends=('open', 'open'), bev=0.1, rigid=True, tag='band')
q = Q_(0, math.pi * 0.985, D + 4.4); M.shard([q + V(-5, 4, 0), q + V(5, 4, 0), q + V(4.6, -7, 0.6), q + V(0, -10, 0.8), q + V(-4.6, -7, 0.6)], (0, 0.1, 1), 2.6, 'Tail', BR, mat=BRASS, tag='lock', dome=0.8, back=True); M.hull(q + V(0, -2, 1.8), (1.5, 2.4, 0.8), 'Tail', hexc(0x2a1c14), k=8, mat=PLAIN, tag='hole', bev=0)
# ---- its face
M.hull((0, 46, 29), (14.5, 8.5, 7), 'Head', skin, k=20, jit=0.04, mat=GSKIN, tag='skull', bev=0.08); M.hr = 13
for s in (-1, 1):
    M.shard([(s * 0.9, 48, 36), (s * 6.4, 47, 34.6), (s * 6.0, 38, 34), (s * 3.0, 35, 35), (s * 0.7, 37, 36)], (s * 0.16, -0.10, 1), 2.4, 'Head', sh(M.st(3), 0.96), mat=GSKIN, tag='jaw', dome=1.4, back=True)
    M.strand([(s * 4.5, 49, 34), (s * 9, 54, 45), (s * 19, 55, 54), (s * 30, 49, 57)], [1.0, 0.8, 0.55, 0.15], 'Head', sh(M.st(0), 0.72), sec=ngon(4), n=8, mat=GSKIN, ends=('open', 'point'), bev=0, rigid=True, tag='whisker')
    a, b = V(s * 9, 52, 28), V(s * 14, 69, 38); M.strand([a - (b - a) * 0.15, lerp(a, b, 0.5) + V(s * 1.0, 0, 1.0), b], [4.0, 2.9, 3.5], 'Ears', skin, sec=ngon(7), n=6, mat=GSKIN, ends=('open', 'round'), rigid=True, tag='ear'); fisheye(M, b + V(0, 4.2, 1), 6.8, (s * 0.22, 0.05, 1), 'Ears', M.st(0), yc=hexc(0xffd84a), pup=0.44, lid=0.20, slant=-0.10, s=s)
M.earr = (14, 22); M.jnt['Ears'] = [[9, 52, 28], [15, 72, 39]]
for s in (-1, 1):
    for i, (z, zz, zf) in enumerate(((15, 24, 32), (0, 1, 2), (-15, -23, -34))):
        A = (s > 0) == (i != 1); R_ = 'LegFront' if A else 'LegBack'; a, k, m_, f = V(s * 28, 42, z), V(s * 55, 61 - 3 * abs(i - 1), zz), V(s * 70, 34, lerp(zz, zf, 0.6)), V(s * 77, 1.0, zf)
        lc = lambda q, n, t: mixc(M.st(1 if s > 0 else 2), hexc(0x3a2c28), 0.85 * sstep(22, 3, float(q[1])))
        M.strand([a, lerp(a, k, 0.5) + V(0, 3, 0), k, lerp(k, m_, 0.5) + V(s * 2.2, 0, 0), m_, lerp(m_, f, 0.5) + V(s * 0.9, 0, 0), f], [(7.2, 5.6), (7.4, 6.0), (5.6, 5.1), (5.9, 5.0), (4.3, 4.0), (3.4, 3.1), (0.7, 0.7)], R_, lc, sec=[(0, 0.96, 1), (52, 1.04, 1), (128, 1.04, 1), (180, 0.96, 1), (232, 1.0, 1), (308, 1.0, 1)], n=16, mat=GSKIN, up=(0, 0.3, 1), ends=('round', 'round'), bev=0.10, tag='leg', lit=0.3)
        M.hull(k + V(0, 0.5, 0), (6.0, 5.8, 5.4), R_, lc, k=18, jit=0.05, mat=GSKIN, tag='knee', bev=0.08)
claw(M, skin, 1, 'ArmFront', (25, 46, 20), (45, 46, 34), (44, 44, 48), 6.4, 21, (-0.55, 0.12, 0.8)); claw(M, skin, -1, 'ArmBack', (25, 46, 20), (45, 48, 32), (48, 46, 46), 5.6, 15, (-0.30, 0.10, 0.95))
M.boneof = {'ArmFront': clawbones(M, 'ArmFront'), 'ArmBack': clawbones(M, 'ArmBack')}
M.jnt['Body'] = None
M.write('Hoarder', 122, floor=0.30)
