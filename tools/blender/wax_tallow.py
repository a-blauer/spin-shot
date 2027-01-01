# Father Tallow, the organist: so thin and so tall that one looks for the candlestick under him. He has been pouring wax over himself for two hundred years; the hood has run down and set so often that it is as high as he is himself,
# and the beard is made of what dropped off his chin. A red robe, a gold mantle that nobody can have paid for, candles on his shoulders. His hands are not here (wax_talhand.py), and his flames are not either (tallow.js).
from cult_kit import *
from ghost_kit import tier, skirted, swing
M = Folk('tallow', 270, grain=1.15, seed=401); M.spread = {}; M.nodye = True; M.skinkind = 6; R = random.Random(41)
WX, WXL, WXD = hexc(0xcfb57c), hexc(0xe9d6a2), hexc(0x8e6238); RD, RDD, RDL = hexc(0x86202c), hexc(0x4c121e), hexc(0xa83038); GO, GOD, GOL = hexc(0xc99a3e), hexc(0x8a5f24), hexc(0xefcf7e)
def wx(q, n=None, t=None):
    """wax: pale and lit through where it is thin and high, dirty where hands and years have been"""
    x, y, z = float(q[0]), float(q[1]), float(q[2]); w = math.sin(x * 0.31 + 2 * math.sin(y * 0.09)) * math.sin(z * 0.27 + 0.7); c = mixc(WX, WXL, 0.75 * sstep(195, 262, y)); dn = max(0.0, -float(n[1])) if n is not None else 0.0; return mixc(c, WXD, min(0.75, 0.34 * max(0.0, w - 0.15) + 0.25 * sstep(170, 90, y) + 0.45 * dn))
M.st = lambda k=0: (sh(WX, 0.96), sh(WX, 1.02), WXL)[max(0, min(2, k))]
M.part('Body', (0, 108, -4)); M.part('Head', (0, 168, 9), [[0, 181, 15], [0, 162, 26]])
# ---- the robe, from his belt to the floor and a good way along it, and what there is of him above the belt
Y0 = 114; skirted(M, Y0, 6, 20, 58, tags=('gown', 'under', 'puff', 'stole', 'whole_gown'), z=-4, waist=112)
sw0 = swing(Y0, 6, 58); M.boneof = {'Body': lambda p, t: sw0(p) if t in ('gown', 'under', 'stole', 'hemb') else 'Hip' if p[1] < 112 else 'Chest', 'Head': lambda p, t: (lambda u: {'Jaw': 1 - u, 'Prop': u})(sstep(162, 146, p[1])) if t == 'beardw' else None,      # (the beard hangs on bone 20)
  'Ears': lambda p, t: (lambda a, b: {'Head': 1 - a, 'EarF': a * (1 - b), 'EarB': a * b})(sstep(208, 226, p[1]), sstep(238, 254, p[1]))}
M.along = (('hemb', 'frill_', 'gown', 'under', 'stole'), (), sw0); M.part('Ears', (0, 210, 8))
tier(M, Y0 + 2, 2.5, 16.5, 52, 12, 0.13, 2.2, 0.4, RD, RDD, N=72, T=3.0, dz=0.96, dx=0.96, dy=0.0, z=-7, hem=GOD, tag='gown', pow_=0.80)
RB = [(106, -4, 17.6, 15.0, 0), (116, -4, 16.6, 13.8, 0.02), (130, -3, 18.6, 14.6, 0.05), (145, 0, 21.5, 15.6, 0.03), (156, 3, 22.0, 14.6, 0), (164, 6, 15.5, 11.8, 0), (170, 8, 9.0, 8.6, 0)]
M.trunk(RB, k=16, col=RD, mat=CLOTH, ends=('open', 'round'), tag='bodice', lit=0.25, fold=0.05)
for i, (y, k) in enumerate(((115.5, 17.6), (110.5, 18.0))): M.belt(y, -4, k, k - 2.2, 3.6, b=0.05, col=(GO, RDD)[i], mat=(BRASS, LEATHER)[i])
# a stole: two long strips down his front, a skull and an empty place on each
for s in (-1, 1):
    q = M.lay([(s * 7.5, 152, 18), (s * 8.5, 138, 18), (s * 8.5, 122, 16), (s * 9.5, 104, 18), (s * 12, 80, 26), (s * 14, 56, 34), (s * 15.5, 36, 40)], 1.3); M.strand(q, [(4.6, 0.7)] * 5 + [(5.6, 0.7), (6.2, 0.7)], 'Body', hexc(0xd8c48c), sec=BLOCK, n=22, mat=CLOTH, up=(0, 0.1, 1), rigid=True, tag='stole', bev=0.05, ends=('round', 'round')); e, d = q[-1], unit(q[-1] - q[-2]); x = V(1, 0, 0); o_ = unit(cross(x, d)); o_ = o_ if o_[2] > 0 else -o_
    M.hull(e - d * 9 + o_ * 0.7, (3.9, 3.6, 0.7), 'Body', GO, axes=(x, -d, o_), k=12, mat=PLAIN, bev=0, tag='stole'); M.hull(e - d * 5.6 + o_ * 0.7, (2.4, 2.2, 0.7), 'Body', GO, axes=(x, -d, o_), k=8, mat=PLAIN, bev=0, tag='stole')
    for a in (-1, 1): M.hull(e - d * 9.2 + x * a * 1.5 + o_ * 1.35, (1.0, 1.2, 0.3), 'Body', RDD, axes=(x, -d, o_), k=7, mat=PLAIN, bev=0, tag='stole')
    for i in range(5): M.strand([e + x * (i - 2) * 2.6, e + x * (i - 2) * 2.8 + d * 6.5], [(0.9, 0.9), (1.2, 1.2)], 'Body', GO, sec=ngon(5), n=2, mat=ROPE, bev=0, rigid=True, tag='stole', ends=('round', 'round'))
# ---- the mantle: gold, stiff, over his shoulders, its edge turned up with red
tier(M, 170, 126, 9.5, 37, 9, 0.055, 1.6, 1.1, GO, GOD, N=54, T=2.4, dz=0.74, dx=1.0, dy=-9, z=2, hem=RDL, tag='mantle', pow_=0.66, inside=RDD)
# ---- arms: sleeves as wide as sacks, and a wrist as thin as a wick coming out of each
for s in (-1, 1):
    b = 'ArmFront' if s > 0 else 'ArmBack'; a, e, w = V(s * 21, 155, 2), V(s * 43, 124, -9), V(s * 42, 99, 27); M.part(b, tuple(a), [list(map(float, e)), list(map(float, w))]); q = lerp(e, w, 0.80)
    u = unit(w - e); q = lerp(e, w, 0.90) - V(0, 9, 3); hem = lambda q_: sstep(0.90, 0.94, float((V(q_) - e) @ unit(q - e)) / float(np.linalg.norm(q - e)))
    M.strand([a + V(-s * 4, 2, 0), lerp(a, e, 0.5) + V(s * 2, 1, 0), e, lerp(e, q, 0.45) - V(0, 1.5, 0), q], [(9.6, 9.6), (9.8, 9.8), (11.0, 11.0), (15.0, 16.5), (20.0, 27.0)], b, lambda q_, n, t=None, hem=hem: mixc(mixc(mixc(RD, RDD, 0.45 * max(0.0, -float(n[1]))), RDL, 0.25 * max(0.0, float(n[1]))), GO, 0.95 * hem(q_)), sec=ngon(16), n=19, mat=CLOTH, up=(0, 1, 0), ends=('round', 'open'), tag='sleeve', bev=0.05, lit=0.28)
    M.strand([e, lerp(e, w, 0.5), w, w + u * 2.5], [6.0, 5.2, 4.6, 4.4], b, wx, sec=SOFT9, n=9, mat=GSKIN, ends=('round', 'round'), tag='arm', bev=0.05)
    for i in range(4): t = 0.84 + 0.05 * i; p0 = lerp(e, w, t) + V((i % 2 - 0.5) * 4, -3.6, 0); M.strand([p0, p0 - V(0, 3 + i, 0), p0 - V(0, 6 + 2 * (i % 3), 0)], [1.5, 1.0, 1.4], b, wx, sec=ngon(6), n=5, mat=GSKIN, ends=('round', 'round'), tag='arm', bev=0)
# ---- his neck, and his face: long, hollow, pleased with itself
neck(M, (0, 160, 4), (0, 176, 11), 7.4)
p = waxhead(M, (0, 185, 15), (14.0, 19.5, 15.0), tall=0.92, slant=0.62, eye=(0.41, 0.14, 0.25, 0.135), mouth=(0.56, -0.54, 0.085, 0.20), strings=5, nose=(0.62, 0.46), drips=9, seed=14, wick=False, wide=0.97)
for i in range(11):      # the beard
    a = (i - 5) / 5 * 1.05; b0 = p(math.sin(a) * 0.72, -0.92 + 0.10 * abs(a), math.cos(a) * 0.72 + 0.10); l = (44 - 24 * abs(a)) * R.uniform(0.72, 1.12); k = R.uniform(1.7, 2.6); M.strand([b0 + V(0, 4, -1), b0 - V(-math.sin(a) * 1.5, l * 0.35, -1.5), b0 - V(-math.sin(a) * 1.0, l * 0.72, -1.0), b0 - V(0, l, 0)], [(k * 1.5, k * 1.2), (k * 1.1, k), (k * 0.85, k * 0.8), (k * 1.25, k * 1.2)], 'Head', wx, sec=SOFT9, n=11, mat=GSKIN, ends=('round', 'round'), tag='beardw', bev=0, lit=0.3)
# ---- the hood: wax on wax, as high again as his head, bent by its own weight
AX = [(192, 8.5, 17.2, 17.6), (203, 7.0, 19.4, 20.0), (211, 5.5, 18.0, 18.6), (224, 2.0, 14.2, 14.8), (238, -3.5, 10.8, 11.2), (251, -10.5, 7.8, 8.0), (262, -19.0, 5.0, 5.2), (269, -27.5, 2.9, 3.0)]; K = 20; wob = [R.uniform(-0.05, 0.05) for _ in range(K)]
M.loft([[(math.sin(a) * rx * (1 + wob[j] + 0.035 * math.sin(a * 5 + i)), y + 1.6 * math.sin(a * 3 + i), z + math.cos(a) * rz * (1 + wob[(j + 7) % K] + 0.03 * math.sin(a * 4 + i * 0.7))) for j, a in enumerate([k / K * TAU for k in range(K)])] for i, (y, z, rx, rz) in enumerate(AX)], 'Ears', wx, hard=[0] * K, mat=GSKIN, bev=0, ends=('open', 'round'), tag='hood', lit=0.35)
ax = lambda y, j: float(np.interp(y, [q[0] for q in AX], [q[j] for q in AX]))
for i in range(17):      # what has run down it, each time a little less far
    a = (i + 0.4 * R.uniform(-1, 1)) / 17 * TAU; y0 = R.uniform(216, 262); y1 = max(R.uniform(172, 186) if abs((a + math.pi) % TAU - math.pi) > 0.95 else 200, y0 - R.uniform(30, 84)); k = R.uniform(2.6, 4.4); n = 8; P_ = [(math.sin(a + 0.05 * math.sin(u * 2 + i)) * (ax(y, 2) + 1.6), y, ax(y, 1) + math.cos(a + 0.05 * math.sin(u * 2 + i)) * (ax(y, 3) + 1.6)) for u, y in enumerate(np.linspace(y0, y1, n))]
    M.strand(P_, [(k * 1.1, k * 0.8)] + [(k * (0.95 + 0.06 * u), k * (0.8 + 0.06 * u)) for u in range(n - 2)] + [(k * 1.6, k * 1.5)], 'Ears', wx, sec=SOFT9, n=13, mat=GSKIN, up=(math.sin(a), 0, math.cos(a)), ends=('round', 'round'), tag='hood', bev=0, lit=0.35)
# ---- the crown: a hoop with five candles; what stands on his shoulders. seats: where the flames go (tallow.js)
SEAT = []; cc = V(0, 205.5, 6.6); nn = unit(V(0, 1, 0.10)); ring_(M, cc, tuple(nn), 20.9, (1.5, 3.3), 'Head', GO, mat=BRASS, k=24, tag='crown')
for i in range(5):
    a = i / 5 * TAU; d = V(math.sin(a), 0, math.cos(a)); b = cc + V(d[0] * 21.6, 2.2 - d[2] * 2.0, d[2] * 21.6); M.lathe([(0.01, 1.4), (4.4, 1.2), (5.4, 2.4), (4.9, 0.2), (2.2, -2.4), (0.01, -3.2)], b, 'Head', GO, seg=10, mat=BRASS, tag='crown', crease=30); SEAT.append(('h', candle(M, b + V(0, 0.8, 0), 3.1, (15, 11, 13, 13, 11)[i], 'Head', drips=4, lit=False, drool=0.9)))
    M.hull(cc + V(math.sin(a + TAU / 10) * 21.6, 0.5 - math.cos(a + TAU / 10) * 2.0, math.cos(a + TAU / 10) * 21.6), (2.3, 2.7, 2.3), 'Head', hexc(0xb02a30), k=10, mat=JEWEL, bev=0.1, tag='gem')
S_ = Surf(M.P, [f for f in M.F])
for s in (-1, 1):
    for i, (x, z, r, l) in enumerate(((15.5, -2, 3.3, 15), (22.5, 5.0, 2.8, 10), (23.5, -7, 2.6, 8))): h = S_.ray(V(s * x, 184, z), V(0, -1, 0), 70); c = h[0] if h else V(s * x, 160, z); SEAT.append(('b', candle(M, c - V(0, 1.2, 0), r, l, 'Body', drips=4, lit=False, drool=0.8)))
    spill(M, [(s * 10, 165, 9), (s * 19, 160, 9), (s * 27, 152, 6), (s * 30, 149, -2)], n=9, r=3.0, frm=lambda q, s=s: unit(V(s * 0.45, 0.35, 1)) if q[2] > 2 else unit(V(s, 0.4, 0.2)), seed=7 + s, L=(12, 40)); spill(M, [(s * 6, 167, -7), (s * 17, 161, -12), (s * 26, 153, -9)], n=8, r=3.1, frm=(s * 0.3, 0.3, -1), seed=17 + s, L=(14, 44))
# ---- what comes after him: the train
TR = [(0, 46, -40), (0, 24, -58), (0, 9, -82), (0, 4.2, -108), (0, 3.4, -130)]; M.part('Tail', (0, 40, -42)); C_ = spline(np.array([V(q) for q in TR]), 9)[0]; rows = []
for i, c in enumerate(C_): u = i / 8; wd = lerp(25, 37, u) * (1 - 0.35 * u ** 6); rows.append([V(c) + V(x * wd, 1.9 * math.cos(x * 9.4) * (0.4 + 0.6 * u) + (1 - x * x) * 5 * (1 - u), -6 * (1 - abs(x)) * u) for x in np.linspace(-1, 1, 19)])
M.sheet(rows, (0, 1, -0.2), 2.0, 'Tail', lambda q, n, t=None: mixc(mixc(RD, RDD, 0.6 + 0.3 * math.sin(float(q[0]) * 0.33)), GOD, 0.9 * sstep(-126, -130, float(q[2]) + 0.0)), hard=[1] + [0] * 17 + [1], mat=CLOTH, rigid=True, tag='train', bev=0, lit=0.2)
# the sign of the Candleheads, sewn on his back: a giant's skull, and over it the place where something is missing
bk = lambda x, y: (lambda h: (h[0], h[1]) if h else (V(x, y, -30), V(0, 0, -1)))(S_.ray(V(x, y, -90), V(0, 0, 1), 120))
for cx_, cy_, rx, ry, c_, o_ in ((0, 139, 7.0, 6.2, GOL, 0.5), (0, 133.5, 4.6, 3.6, GOL, 0.6), (-2.8, 138.4, 1.9, 2.1, RDD, 1.1), (2.8, 138.4, 1.9, 2.1, RDD, 1.1)):
    h, n_ = bk(cx_, cy_); M.hull(h + V(0, 0, -o_), (rx, ry, 0.7), 'Body', c_, k=16, mat=PLAIN, bev=0, tag='sign')
for i in range(5): x = (i - 2) * 3.4; h, n_ = bk(x, 150 - abs(i - 2) * 0.8); M.strand([h + V(0, -2.4, -0.6), h + V(0, 2.6 + (i % 2 == 0) * 1.6, -0.6)], [(1.1, 0.6), (0.3, 0.3)], 'Body', GOL, sec=ngon(5), n=2, mat=PLAIN, bev=0, rigid=True, ends=('round', 'point'), tag='sign')
M.sew('plainwax', ('wax',), tris=(4200, 1300), soft=0.9, n=100)
M.write('Tallow', 270, tris=(9800, 3000, 3000, 1100), vox=0.80, ground=0.4)
print('SEATS', [(k, [round(float(x), 1) for x in q]) for k, q in SEAT])
