# The hands of Father Tallow: a hand to itself, because each finger of it is a candle and has to be seen to be one. WHO=L or R. The flames are not here (tallow.js): seats says where they stand.
import os
from cult_kit import *
W_ = os.environ.get('WHO', 'L'); S = 1 if W_ == 'L' else -1; M = Folk('talhand' + W_.lower(), 60, grain=1.0, seed=403 + S); M.nodye = True; M.skinkind = 6; R = random.Random(77)
WX, WXL, WXD = hexc(0xcfb57c), hexc(0xefdcaa), hexc(0x8e6238); M.st = lambda k=0: WX
OY = 60.0      # (carved this far over the ground, which would cut it off)
X = lambda x, y, z: V(S * x, y + OY, z); D_ = lambda x, y, z: unit(V(S * x, y, z)); M.part('Body', (0, OY, 0)); M.part('Head', (0, 130, 0), [[0, 131, 1], [0, 129, 2]])
# thumb, and four fingers: [root, which way, how long, how thick]. His left hand lies palm down and points ahead: its thumb is toward the middle of him
FG = [[X(-6.0, -1.5, 5), D_(-0.80, -0.22, 0.58), 30, 3.1], [X(-6.3, 0.6, 18.5), D_(-0.24, 0.02, 1), 40, 2.65], [X(-2.1, 1.2, 20), D_(-0.06, 0.03, 1), 45, 2.75], [X(2.2, 0.9, 19.5), D_(0.12, 0.02, 1), 41, 2.65], [X(6.2, -0.2, 17.5), D_(0.31, -0.01, 1), 33, 2.45]]
SEG = (0.40, 0.72); NM = [['Tail', 'Prop', 'Rag'], ['ArmF1', 'ArmF2', 'ArmF3'], ['ArmB1', 'ArmB2', 'ArmB3'], ['LegF1', 'LegF2', 'LegF3'], ['LegB1', 'LegB2', 'LegB3']]
def bones(p, t=None):
    p = V(p); best = None
    for i, (o, d, L, r) in enumerate(FG):
        u = float((p - o) @ d) / L; q = float(np.linalg.norm(p - (o + d * max(0.0, min(1.0, u)) * L))) - r * 0.6
        if best is None or q < best[0]: best = (q, i, u)
    q, i, u = best; a = sstep(-0.10, 0.10, u) if q < 6 else 0.0; b = sstep(SEG[0] - 0.07, SEG[0] + 0.07, u); c = sstep(SEG[1] - 0.06, SEG[1] + 0.06, u); w = {'Hip': 1 - a, NM[i][0]: a * (1 - b), NM[i][1]: a * b * (1 - c), NM[i][2]: a * b * c}; return {k: v for k, v in w.items() if v > 1e-4}
M.boneof = {'Body': bones}; M.along = (('wax', 'whole_hand', 'line', 'nailx'), (), bones)
def wx(q, n=None, t=None):
    x, y, z = float(q[0]), float(q[1]), float(q[2]); w = math.sin(x * 0.5 + 2 * math.sin(z * 0.21)) * math.sin(y * 0.6 + z * 0.17); dn = max(0.0, -float(n[1])) if n is not None else 0.0; return mixc(mixc(WX, WXL, 0.8 * sstep(22, 56, z)), WXD, min(0.7, 0.30 * max(0.0, w - 0.2) + 0.25 * dn + 0.25 * sstep(8, -12, z)))
SQ = [(k * 40, 1, 0) for k in range(9)]; kw = dict(mat=GSKIN, bev=0, lit=0.3, tag='wax')
M.strand([X(0, 0, -15), X(0, 0, -6), X(0, 0, 1)], [(5.6, 5.0), (5.4, 4.6), (7.2, 4.6)], 'Body', wx, sec=SQ, n=7, ends=('round', 'round'), up=(0, 1, 0), **kw)
M.strand([X(0, 0, -2), X(0, 0.4, 8), X(-0.2, 0.7, 19)], [(7.0, 4.4), (9.4, 5.0), (9.6, 4.3)], 'Body', wx, sec=SQ, n=9, ends=('round', 'round'), up=(0, 1, 0), **kw)
SEAT = []
for i, (o, d, L, r) in enumerate(FG):
    up = V(0, 1, 0); sd = unit(cross(up, d)); up = unit(cross(d, sd)); n = 15; pts = [o - d * 4 + d * (L + 4) * k / (n - 1) for k in range(n)]; rad = [r * (1.10 - 0.16 * k / (n - 1)) * (1 + 0.22 * math.exp(-((k / (n - 1) - SEG[0]) / 0.06) ** 2) + 0.16 * math.exp(-((k / (n - 1) - SEG[1]) / 0.06) ** 2)) * (1.06 if k == n - 1 else 1) for k in range(n)]
    M.strand(pts, rad, 'Body', wx, sec=SQ, n=20, up=tuple(up), ends=('round', 'open'), **kw); T = o + d * L
    M.hull(T - d * 0.9, (r * 0.86, 0.9, r * 0.86), 'Body', lambda q, n, t=None: mixc(WXL, hexc(0xffc060), 0.5), axes=(sd, d, up), k=12, mat=GSKIN, bev=0, tag='nailx')      # the pool at the end of it, and the wick
    M.strand([T - d * 1.2, T + d * r * 0.42 + up * 0.2, T + d * r * 0.85 - up * 0.2], [r * 0.12, r * 0.12, r * 0.14], 'Body', hexc(0x2a1a14), sec=ngon(5), n=4, mat=PLAIN, bev=0, rigid=True, tag='line'); SEAT.append([round(float(x), 2) for x in T + d * r * 0.7])
    for j in range(5):      # what runs back from the flame: over the knuckles, and off underneath
        a = (j + R.uniform(-0.3, 0.3)) / 5 * TAU; q = sd * math.sin(a) + up * math.cos(a); l = L * R.uniform(0.22, 0.62); k = r * R.uniform(0.26, 0.40); M.strand([T - d * 0.3 + q * r * 0.85, T - d * l * 0.5 + q * (r * 1.02) - V(0, 0.3, 0), T - d * l + q * (r * 1.06) - V(0, 0.8, 0)], [(k * 1.0, k * 0.8), (k * 0.9, k * 0.8), (k * 1.4, k * 1.3)], 'Body', wx, sec=ngon(7), n=8, up=tuple(q), ends=('round', 'round'), **kw)
    for j in range(2): u = (0.40, 0.72)[j] - 0.03; l = R.uniform(2.5, 6.5); b = o + d * L * u - V(0, r * 0.8, 0); M.strand([b, b - V(0, l * 0.6, 0), b - V(0, l, 0)], [r * 0.34, r * 0.22, r * 0.34], 'Body', wx, sec=ngon(6), n=5, ends=('round', 'round'), **kw)
for j in range(7): x = (j - 3) * 2.7; z = R.uniform(2, 16); l = R.uniform(3, 9); b = X(x, -3.4, z); M.strand([b, b - V(0, l * 0.5, 0), b - V(0, l, 0)], [1.5, 0.9, 1.4], 'Body', wx, sec=ngon(6), n=6, ends=('round', 'round'), **kw)
M.sew('hand', ('wax',), tris=(7600, 2300), soft=0.75, n=120)
M.write('TalHand' + W_, 130, tris=(7200, 2400, 1300, 460), vox=0.30, ground=0.0, waist=-50)
print('SEATS', SEAT); print('ROOTS', [[[round(float(x), 2) for x in o], [round(float(x), 4) for x in d], L, r] for o, d, L, r in FG])
