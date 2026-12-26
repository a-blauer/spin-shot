# The Old Ones (NOTES 456, 487): the trees of the Wildwood that walk. Carved, not kneaded (carve.py): a dark bole with great plates of bark laid
# over it that lie on each other and slide where he bends, a face cut out of the wood, moss that hangs. KIND=oak | birch | willow.
# The crown, the eyes, the moss of the brows and the gnome house each one carries are the game's own pieces (src/oldone.js, props_wild.js).
# Bind pose: upright, arms held well out, x right, y up, z ahead, world units, the ground at 0. Joints: oldone.js J has the same.
import sys, os, math, time
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import numpy as np
from carve import *
import carve

KIND = os.environ.get('KIND', 'oak'); T0 = time.time()
BONES = ['pel', 'trunk', 'upL', 'loL', 'handL', 'upR', 'loR', 'handR', 'thL', 'shL', 'ftL', 'thR', 'shR', 'ftR']
SH, EL, WR, TIP = (440, 1990, -10), (1090, 1600, -60), (1560, 1000, 170), (1720, 660, 260)
HP, KN, AN = (265, 930, 0), (350, 540, 90), (385, 170, 0)
H = lambda *a: [hexc(h) for h in a]
# what makes each its own: the oak in great broken slabs; the birch in smooth white sheets that peel, black and rugged at the foot; the willow in long narrow strips, wrung round
K = {'oak': dict(name='old', seed=11, barks=H(0x7a6149, 0x92785a, 0x634b38, 0x86725a, 0x6f5540), dark=0x2b1d15, moss=H(0x6d9634, 0x96b848, 0x4a6c28), beard=H(0x98a66c, 0xc4cc90, 0x6e7c4c), nose=H(0xa87c56, 0xa8664e), mat=BARK, N=11, w=262, T=58, lens=(520, 1050), tw=0.10, cols=6, ltw=0.3, lT=1.0, chips=0.2, ends=None, bl=1.0, ribs=1, legs=6, bs=0.98),
     'birch': dict(name='birch', seed=24, barks=H(0xe6decd, 0xf1ebde, 0xd3c8b4, 0xdfd5c2, 0xe9e2d3), dark=0x2c2320, moss=H(0x8f9c58, 0xb6be78, 0x626c3a), beard=H(0xd0a856, 0xf0d690, 0xa07c36), nose=H(0xd0a478, 0xc0785c), mat=BIRCH, N=9, w=322, T=40, lens=(420, 860), tw=0.03, cols=5, ltw=0.08, lT=0.74, chips=0.08, ends='blunt', bl=0.94, ribs=0, legs=5, bs=1.12),
     'willow': dict(name='willow', seed=37, barks=H(0x7d816a, 0x979c80, 0x626650, 0x8b8e76, 0x707460), dark=0x20231a, moss=H(0x7f9c52, 0xaac274, 0x587040), beard=H(0x9cb27a, 0xc8d8a0, 0x708656), nose=H(0x9a8a68, 0xa07058), mat=BARK, N=14, w=206, T=62, lens=(620, 1250), tw=0.26, cols=7, ltw=0.62, lT=1.05, chips=0.12, ends='split', bl=1.12, ribs=1, legs=7, bs=0.86)}[KIND]
M = Carve(K['name'], BONES, grain=15.0, seed=K['seed']); R = M.R; MAT = K['mat']; BIR = KIND == 'birch'
BARKS = K['barks']; FACE = 1.0 if BIR else 1.16; DARKB = hexc(K['dark']); MOSSC, MOSSL, MOSSD = K['moss']; BEARD, BEARDL, BEARDD = [c * 1.10 for c in K['beard']]; NOSE, NOSER = K['nose']; CUTC, SHELF, SHELFL, GILL, RUG = H(0xd9b27c, 0xc98a4a, 0xe6b870, 0xefe0c0, 0x5a4a40)

waist = lambda p: (lambda t: {'trunk': t, 'pel': 1 - t} if 0 < t < 1 else {'trunk' if t else 'pel': 1.0})(sstep(980, 1320, p[1]))
def stiff(w):                                          # a stiff piece near a joint goes with one bone, the other, or half and half
    def fn(p):
        q = w(p); k = max(q, key=q.get); return {k: 1.0} if q[k] > 0.8 else {b: 0.5 for b in sorted(q, key=q.get)[-2:]}
    return fn
def two(a, b, A, B, lo=0.84, hi=1.16):
    A, B = V(A), V(B); d = B - A; L2 = d @ d
    def fn(p): t = sstep(lo, hi, float((V(p) - A) @ d) / L2); return {a: 1 - t, b: t} if 0 < t < 1 else {b if t else a: 1.0}
    return fn
def col(base=None, green=1.0):                         # one plate's colour: its own brown; greener toward the foot and on top; warmer up at the light
    b = V(base) if base is not None else BARKS[R.randrange(len(BARKS))]; b = b * (R.uniform(0.9, 1.1) if not BIR else R.uniform(0.96, 1.04)); u = R.uniform(0.8, 1.25)
    def fn(p, n, t):
        c = mixc(b, MOSSC * 0.72, green * (0.26 * sstep(420, 30, p[1]) + 0.34 * sstep(0.6, 0.95, n[1]))) if not BIR else mixc(b, RUG * u, green * sstep(760, 240, p[1] + 120 * u)); return c * (0.94 + 0.12 * sstep(900, 2100, p[1]))
    return fn
def moss(p, n, t): return mixc(mixc(MOSSC, MOSSL, 0.5 * sstep(0.1, 0.9, n[1])), MOSSD, 0.55 * sstep(-0.1, -0.7, n[1]))

# ================================================================== the bole
Y = [650, 740, 860, 1050, 1300, 1600, 1880, 2060, 2250, 2420, 2560]; RAD = [(170, 130), (310, 240), (396, 310), (440, 376), (436, 410), (432, 412), (444, 400), (452, 392), (415, 370), (365, 330), (330, 300)]
bole = Carve.tube([(0, y, -8 * sstep(1500, 2500, y)) for y in Y], RAD, sides=22, rings=13, shape=lambda a, t: 1 + 0.022 * math.sin(a * 5 + 1.3 + t * 3))
M.core(bole, waist, DARKB)
at = lambda a, y: (lambda h: h[0] if h else V(math.cos(a) * 430, y, math.sin(a) * 410))(bole.ray(V(0, y, 0), V(math.cos(a), 0, math.sin(a))))
def down(tw=0.10, k=0.0):                              # the way the bark runs: down, wound a little, spreading at the hips
    def fn(p, n): s = cross(V(0, 1, 0), n); return V(0, -1, 0) + s * (tw + k * math.sin(p[1] * 0.004 + p[0] * 0.003))
    return fn
end_ = lambda: None if K['ends'] is None or R.random() < 0.3 else K['ends']
def column(a, y0, y1, w, T, lens=(420, 760), tw=0.10, chips=True):
    """plates one under another down the bole at angle a, each one's foot over the next one's head"""
    y = y0
    while y > y1 + 120:
        L = min(R.uniform(*lens), y - y1 + 40); L = L if y - L > y1 + 170 else y - y1; k = R.uniform(0.86, 1.12)
        M.plate(bole, at(a, y), down(tw, 0.10), L + 70, w * k, T * R.uniform(0.85, 1.25), stiff(waist), col(), mat=MAT, st=6 if L > 500 else 5, tag='bole', end=end_())
        if chips and R.random() < K['chips'] * 2: b = a + R.uniform(-0.1, 0.1); M.plate(bole, at(b, y - L * R.uniform(0.15, 0.5)), down(tw, 0.1), R.uniform(150, 260), w * R.uniform(0.34, 0.5), T * 1.75, stiff(waist), col(), mat=MAT, st=4, tag='chip')
        a += tw * L / 430; y -= L
F = math.pi / 2                                        # ahead
N = K['N']
for k in range(N):
    a = F + (k + 0.5) / N * TAU
    if min(k + 0.5, N - 0.5 - k) / N * TAU < 1.05: continue    # the face and the beard have the front
    column(a, 2450 + 60 * math.sin(k * 2.1), 800 + 170 * R.random(), K['w'], K['T'], lens=K['lens'], tw=K['tw'])
for k in range(N):                                     # ribs of it over some of the seams
    a = F + k / N * TAU
    if min(k, N - k) / N * TAU < 1.1 or k % 3 == 1 or not K['ribs']: continue
    y = 2300 - 500 * R.random(); L = R.uniform(520, 900); M.plate(bole, at(a, y), down(0.1, 0.1), L, R.uniform(84, 118), R.uniform(80, 100), stiff(waist), col(BARKS[2]), st=6, ridge=R.uniform(-0.1, 0.1), peak=0.3, tag='rib', end='point')
for e in (-1, 1): column(F - e * K['bs'], 1800, 860, 214, K['T'] * 0.93, lens=(400, 620), tw=0.02)      # beside the beard
# the belly under the beard
for k, (a, y, L, w) in enumerate(((F - 0.62, 1420, 600, 230), (F - 0.18, 1330, 520, 230), (F + 0.24, 1360, 540, 220), (F + 0.64, 1430, 600, 230))): M.plate(bole, at(a, y), down(0.05), L, w, K['T'] * 0.83, stiff(waist), col(), mat=MAT, st=5, tag='bole', end=end_())
for a, y, L in ((F - 0.5, 1040, 300), (F + 0.02, 1010, 300), (F + 0.52, 1040, 300), (-F - 0.36, 1010, 300), (-F + 0.4, 1020, 300)): M.plate(bole, at(a, y), down(0.0), L, 250, K['T'] * 0.8, 'pel', col(BARKS[2]), mat=MAT, st=5, tag='hip', end='blunt', tuck=0.6)
for k in range(6): a = k / 6 * TAU + 0.5; M.plate(bole, at(a, 800), lambda p, n: V(-p[0], -260, -p[2]), 300, 210, K['T'] * 0.7, 'pel', col(BARKS[2]), mat=MAT, st=5, tag='hip', end='blunt', tuck=0.8, wall=(1, 1))      # closed below
M.hull((0, 672, 0), (150, 56, 120), 'pel', col(BARKS[2]), k=14, mat=MAT, tag='hip', hide=lambda n, p: n[1] > 0.3)

# ================================================================== the face
T_ = 'trunk'
def face_plate(x, y, L, w, T, d, base=None, **k): return M.plate(bole, (x, y, 470), d, L, w, T, T_, col(BARKS[R.randrange(5)] * FACE if base is None else base), mat=MAT, tag='face', **k)
# the forehead: from between the brows up and out to the boughs, so the free ends stand up like hair
for x, y, L, w, d in ((0, 2150, 380, 150, (0.02, 1, 0)), (-150, 2170, 370, 150, (-0.22, 1, 0)), (150, 2165, 380, 155, (0.2, 1, 0)), (-300, 2140, 380, 150, (-0.3, 1, 0)), (300, 2130, 390, 150, (0.32, 1, 0))): face_plate(x, y, L, w, 46, d, tuck=0.6)
for e in (-1, 1):
    # the brow: a ledge of broken bough over each eye
    M.strand([(e * 26, 2070, 456), (e * 120, 2094, 500), (e * 250, 2084, 474), (e * 400, 2006, 306)], [(56, 54), (68, 72), (66, 68), (38, 38)], T_, col(BARKS[1] * FACE), sec=BLOCK, n=7, up=(0, 0.25, 1), mat=ROOT if BIR else MAT, ends=('cut', 'cut'), jag=0.10, endcol=CUTC, tag='face')
    # the hole the eye looks out of, and the bags under it
    c = V(e * 180, 1965, 398); M.core(Surf([c + V(math.cos(q) * 122, math.sin(q) * 112, 4 - 0.0007 * (math.cos(q) * 122 + e * 60) ** 2) for q in [i / 12 * TAU for i in range(12)]] + [c + V(0, 0, -40)], [(i, (i + 1) % 12, 12) for i in range(12)]), T_, hexc(0x1a100b), tag='face')
    for r, dz, w, k in ((104, 10, 24, 3), (146, 2, 28, 1)): M.strand([c + V(e * math.cos(q) * r * 1.05, math.sin(q) * r, dz + 12 * math.sin(-q) - (0.0009 if math.cos(q) > 0 else 0.0002) * (math.cos(q) * r) ** 2) for q in (0.25, -0.35, -1.0, -1.65, -2.3, -2.95)], [(w * 0.6, w * 0.7), (w, w), (w * 1.1, w * 1.1), (w * 1.1, w * 1.1), (w, w), (w * 0.6, w * 0.7)], T_, col(BARKS[k] * FACE), sec=ngon(5, 90, (1, 1, 0, 0, 1)), n=9, up=(0, 0, 1), mat=ROOT, tag='face', ends=('point', 'point'), jag=0.05)
    # the cheek, and down the side of the face
    M.plate(bole, (e * 262, 1838, 470), (e * 0.16, -1, 0), 300, 200, 104, T_, col(BARKS[1] * FACE), mat=MAT, tag='face', tuck=0.55, ridge=-e * 0.16, end='blunt', st=5)
    for x, y, L, w, d in ((e * 418, 2060, 440, 170, (e * 0.02, -1, 0)), (e * 392, 1690, 440, 180, (-e * 0.02, -1, 0))): face_plate(x, y, L, w, 50, d)
# the nose: what is left of a great bough, worn round and shiny at the end
OCT = ngon(8, 22.5)
NP, NR = {'oak': ([(0, 2060, 396), (1, 1950, 470), (4, 1850, 556), (6, 1790, 640), (6, 1752, 706)], [(44, 34), (60, 48), (92, 78), (136, 116), (112, 94)]), 'birch': ([(0, 2060, 396), (-2, 1950, 476), (-6, 1850, 576), (-8, 1794, 682), (-8, 1766, 752)], [(38, 32), (52, 44), (70, 62), (88, 80), (66, 62)]),
          'willow': ([(0, 2060, 396), (2, 1950, 482), (5, 1830, 560), (4, 1700, 612), (0, 1620, 622)], [(42, 32), (58, 48), (78, 66), (102, 92), (76, 70)])}[KIND]
M.strand(NP, NR, T_, lambda p, n, t: mixc(NOSE, NOSER, 0.8 * sstep(0.55, 1.0, float((p - V(NP[0])) @ (V(NP[-1]) - V(NP[0]))) / float((V(NP[-1]) - V(NP[0])) @ (V(NP[-1]) - V(NP[0]))))), sec=OCT, n=9, up=(0, 0.3, 1), mat=WOOD, jag=0.025, bev=0.16, tag='face', ends=('open', 'round'), v0=40)
for e in (-1, 1): M.strand([V(NP[2]) * 0.6 + V(NP[3]) * 0.4 + V(e * NR[3][0] * 0.45, -6, -86), V(NP[2]) * 0.35 + V(NP[3]) * 0.65 + V(e * NR[3][0] * 0.84, -22, -36), V(NP[3]) + V(e * NR[3][0] * 0.82, -34, 6)], [(34, 30), (NR[3][0] * 0.46, NR[3][0] * 0.4), (NR[3][0] * 0.36, NR[3][0] * 0.3)], T_, lambda p, n, t: mixc(NOSE, NOSER, 0.3), sec=ngon(7), n=5, up=(e, 0.4, 0.4), mat=WOOD, bev=0.16, tag='face', ends=('open', 'round'))
# the mouth, and its lower lip
M.core(Carve.tube([(-200, 1585, 340), (0, 1590, 400), (200, 1585, 340)], [(50, 46), (62, 56), (50, 46)], sides=8, rings=5, up=(0, 1, 0)), T_, hexc(0x24120e), tag='face')
M.strand([(-215, 1560, 350), (-90, 1524, 430), (90, 1524, 430), (215, 1560, 350)], [(40, 34), (50, 42), (50, 42), (40, 34)], T_, col(BARKS[1] * FACE), sec=BLOCK, n=6, up=(0, 0.3, 1), mat=MAT, tag='face')
# ---- moustache and beard: moss that has hung there a long time, in locks
def beardc(k): b = (BEARD, BEARDL, BEARDD)[k]; f = R.uniform(0.93, 1.07); return lambda p, n, t: mixc(b, BEARDL, 0.55 * sstep(1450, 950, p[1])) * f
bw = lambda p: (lambda t: {'trunk': t, 'pel': 1 - t} if 0 < t < 1 else {'trunk' if t else 'pel': 1.0})(sstep(700, 1000, p[1]))
M.core(Carve.tube([(0, 1600, 330), (0, 1450, 392), (0, 1250, 404), (0, 1080, 396)], [(270, 60), (290, 70), (210, 56), (60, 24)], sides=12, rings=6), bw, BEARDD * 0.8, tag='beard')
for z, n_, w, L0, Wd, i in ((416, 7, 176, 660 * K['bl'], 320, 2), (456, 6, 186, 540 * K['bl'], 280, 0), (494, 4, 176, 380 * K['bl'], 190, 1)):
    for k in range(n_):
        u = (k + 0.5) / n_ * 2 - 1; u += R.uniform(-0.05, 0.05); x = u * Wd; L = L0 * (1 - 0.42 * u * u) * R.uniform(0.86, 1.12); zz = z - 150 * u * u; q = R.uniform(-1, 1)
        M.lock([(x * 0.84, 1572, zz - 50), (x * 1.02 + q * 10, 1560 - L * 0.3, zz + 22), (x * 0.96 + q * 34, 1560 - L * 0.66, zz + 22), (x * 0.74 + q * 26, 1560 - L * 0.9, zz + 8), (x * 0.62 + q * 60, 1560 - L, zz + 20)], w * R.uniform(0.9, 1.15), 62, bw, beardc(i if R.random() < 0.75 else 0), up=(u * 0.8, 0, 1), ridges=3 if i else 2, st=7, tag='beard')
for e in (-1, 1):
    for P, w, T, k in ((((e * 40, 1700, 500), (e * 150, 1672, 566), (e * 275, 1590, 520), (e * 330, 1450, 440), (e * 318, 1340, 420)), (120, 170, 176, 130, 60), 84, 0), (((e * 22, 1690, 530), (e * 96, 1630, 580), (e * 170, 1520, 552), (e * 196, 1390, 520), (e * 178, 1290, 520)), (100, 150, 156, 120, 60), 74, 1), (((e * 60, 1716, 500), (e * 190, 1716, 530), (e * 330, 1660, 450), (e * 432, 1560, 350), (e * 470, 1490, 330)), (100, 130, 130, 96, 50), 62, 0)):
        if KIND == 'willow': P = [(x * (1 + 0.04 * i), 1700 - (1700 - y) * (1 + 0.16 * i), z) for i, (x, y, z) in enumerate(P)]      # his hang long
        if BIR: P = [(x * (1 + 0.05 * i), y + (0, 6, 30, 70, 130)[i], z) for i, (x, y, z) in enumerate(P)]; w = [q * 0.82 for q in w]      # and the birch's turns up at the ends
        M.lock(P, w, T, T_, beardc(k), up=lambda p, t, e=e: (e * (0.2 + 0.6 * t), 0.5 - 0.4 * t, 1), ridges=3, st=8, tag='beard', prof=lambda t: 1 - max(0, (t - 0.7) / 0.3) ** 2)

# ================================================================== the boughs that hold the crown
def wv(n): q = math.sin(n * 127.1 + 7.7) * 43758.5453; return q - math.floor(q)
if KIND == 'oak': LV = [(math.cos(i / 9 * TAU + 0.2) * (590 + 90 * wv(i * 3)), 2860 + 130 * math.sin(i * 2.3), math.sin(i / 9 * TAU + 0.2) * (590 + 90 * wv(i * 3)) - 30, 330) for i in range(9)] + [(math.cos(i / 5 * TAU) * 340, 3190 + 60 * wv(i), math.sin(i / 5 * TAU) * 340 - 30, 370) for i in range(5)] + [(0, 3420, -30, 380)]
elif BIR: LV = [(math.cos(i * 2.4) * (250 + 420 * wv(i * 3 + 1)), 2620 + 620 * wv(i * 7 + 2) + (i % 3) * 90, math.sin(i * 2.4) * (250 + 420 * wv(i * 3 + 1)) - 20, 190 + 110 * wv(i * 5)) for i in range(17)] + [(0, 3420, 0, 300)]
else: LV = [(math.cos(i / 9 * TAU) * 440, 2900 + 60 * math.sin(i * 2), math.sin(i / 9 * TAU) * 440 - 40, 300) for i in range(9)] + [(0, 3120, -30, 470)]
low = sorted((l for l in LV if l[1] < 3150 and math.hypot(l[0], l[2]) > 200), key=lambda l: math.atan2(l[2], l[0])); MAIN = []
for k in range(8):                                     # eight main ones round the top of the bole, each to the leaves nearest its way
    a = k / 8 * TAU + 0.3 - math.pi; l = min(low, key=lambda l: abs(math.remainder(math.atan2(l[2], l[0]) - a, TAU)) + 0.3 * sum(l is m for m in MAIN)); MAIN.append(l); q = math.atan2(l[2], l[0]); q = a + 0.6 * math.remainder(q - a, TAU); c, s = math.cos(a), math.sin(a); th = R.uniform(0.86, 1.12)
    E = V(l[0], l[1] + l[3] * 0.1, l[2]); P0 = V(c * 190, 2260, s * 175); P1 = V(c * 318, 2470, s * 296); P2 = lerp(P1, E, 0.55) + V(math.cos(q) * 50, -30, math.sin(q) * 50); M.strand([P0, P1, P2, E], [146 * th, 116 * th, 74 * th, 30], T_, col(), sec=ngon(6), n=7, up=(c, 0.2, s), mat=MAT, jag=0.07, tag='bough')
for l in LV:                                           # and a branch to every other clump
    if any(l is m for m in MAIN) or (KIND == 'willow' and l[1] < 3000): continue
    E = V(l[0], l[1], l[2]); A_ = min(MAIN, key=lambda m: (m[0] - l[0]) ** 2 + (m[2] - l[2]) ** 2); q = V(A_[0], A_[1], A_[2]); P1 = V(q[0] * 0.55, 2470 + (q[1] - 2470) * 0.42, q[2] * 0.55); M.strand([P1, lerp(P1, E, 0.5) + V(0, 40, 0), E], [66, 46, 18], T_, col(), sec=ngon(5), n=5, mat=MAT, tag='bough')

# ================================================================== the limbs
def limb(S, A, B, bone, cols, rows, r, T, ph=0.0, tw=0.25, lens=1.25, over=0.0, wk=0.95, chips=None, mat=None):
    """plates down a limb from A to B in cols round it, rows along it, each one's free end toward B"""
    A, B = V(A), V(B); ax = unit(B - A); L = float(np.linalg.norm(B - A)); x = unit(cross(ax, V(0, 0, 1))); z = cross(x, ax)
    def fl(p, n): return ax + cross(ax, n) * tw
    for j in range(rows):
        for k in range(cols):
            a = ph + (k + 0.5 * (j % 2) + R.uniform(-0.08, 0.08)) / cols * TAU; t = max(0.03, (j + R.uniform(-0.12, 0.1) + over) / rows); d = x * math.cos(a) + z * math.sin(a); h = S.ray(A + ax * L * t, d)
            if not h: continue
            l = L / rows * lens * R.uniform(0.86, 1.14); w = TAU * r / cols * wk * R.uniform(0.86, 1.14); M.plate(S, h[0], fl, l, w, T * R.uniform(0.85, 1.2), bone, col(), mat=mat or MAT, st=5 if l > 260 else 4, tag='limb', end=end_())
            if R.random() < (K['chips'] if chips is None else chips): h = S.ray(A + ax * L * (t + 0.3 / rows), x * math.cos(a + 0.5) + z * math.sin(a + 0.5)); h and M.plate(S, h[0], fl, l * 0.5, w * 0.42, T * 1.8, bone, col(BARKS[2]), mat=mat or MAT, st=4, tag='chip')
def knot(c, out, r, bone, k=0):                        # where a bough was: a ring that has healed round it
    c, out = V(c), unit(V(out)); x = flat(V(0, 1, 0.1), out); z = cross(out, x)
    M.strand([c + x * math.cos(q) * r + z * math.sin(q) * r * 0.86 + out * r * 0.10 for q in [i / 9 * TAU for i in range(9)]], [(r * 0.30, r * 0.36)] * 9, bone, col(BARKS[1]), sec=ngon(5, 90, (1, 1, 0, 0, 1)), n=13, up=out, close=True, mat=ROOT, jag=0.08, rigid=True, tag='knot')
    M.hull(c + out * r * 0.04, (r * 0.74, r * 0.66, r * 0.36), bone, col(BARKS[3]), axes=(x, z, out), k=11, mat=WOOD, tag='knot', hide=lambda n, p: n @ out < -0.2)
def side(e, s):
    up, lo, hand, th, shn, ft = [b + s for b in ('up', 'lo', 'hand', 'th', 'sh', 'ft')]; X = lambda p: V(p[0] * e, p[1], p[2])
    sh, el, wr, tip = [X(p) for p in (SH, EL, WR, TIP)]; uw, lw = two(up, lo, sh, el), two(lo, hand, el, wr)
    # ---- the arm
    root = sh + V(-e * 150, 40, 0); au = Carve.tube([root, sh.copy(), lerp(sh, el, 0.5), el], [150, 172, 140, 132], sides=10, rings=7); al = Carve.tube([el, lerp(el, wr, 0.32), lerp(el, wr, 0.7), wr], [134, 150, 128, 104], sides=10, rings=7)
    M.core(au, lambda p: {'trunk': 0.6, up: 0.4} if (V(p) - sh) @ (el - sh) < 0 else uw(p), BARKS[2] * 0.6, mat=MAT, lit=0.36); M.core(al, lw, BARKS[2] * 0.6, mat=MAT, lit=0.30)
    limb(au, lerp(sh, el, 0.10), el, stiff(uw), K['cols'], 2, 162, 40 * K['lT'], ph=e, tw=K['ltw'], lens=1.3); limb(al, lerp(el, wr, 0.04), wr, stiff(lw), K['cols'], 2, 152, 42 * K['lT'], ph=e * 2, tw=K['ltw'], lens=1.28)
    # the shoulder: great plates from the neck over it
    S = join(bole, au)
    for k, (dz, w, L) in enumerate(((150, 200, 480), (-20, 220, 520), (-190, 200, 470))): M.plate(S, (e * 330, 2240, dz * 0.8), (e * 1, -0.55, dz * 0.0008), L, w, 62 * K['lT'], {'trunk': 0.4, up: 0.6}, col(), mat=MAT, st=5, lay=0.6, tag='shoulder', end=end_())
    for y, z, d, L, w in ((2070, 330, (1, -0.42, -0.62), 430, 200), (1900, 340, (1, -0.35, -0.75), 360, 170), (2050, -340, (1, -0.42, 0.55), 430, 200), (1880, -360, (1, -0.3, 0.7), 340, 170)): M.plate(S, (e * 300, y, z), (e * d[0], d[1], d[2]), L, w, 60 * K['lT'], {'trunk': 0.5, up: 0.5}, col(), mat=MAT, st=5, lay=0.6, tag='shoulder', end='blunt')
    o = unit(V(e * 0.5, 0.35, -0.7)); M.hull(el + o * 66, (112, 124, 96), {up: 0.5, lo: 0.5}, col(BARKS[1]), axes=(cross(unit(wr - sh), o), unit(wr - sh), o), k=16, sq=0.85, bev=0.08, mat=MAT, tag='knee')
    # a broken bough or two, and what is left of them
    d = unit(V(e * 0.5, 0.75, -0.42)); q = lerp(sh, el, 0.55); M.strand([q + d * 60, q + d * 240, q + d * 420 + V(e * 60, 60, 0)], [80, 62, 42], up, col(BARKS[2]), sec=ngon(6), n=5, mat=MAT, jag=0.08, ends=('open', 'cut'), endcol=CUTC, rigid=True, tag='bough')
    d = unit(V(e * 0.7, 0.5, 0.4)); q = lerp(el, wr, 0.4); M.strand([q + d * 60, q + d * 180, q + d * 300], [62, 48, 34], lo, col(), sec=ngon(6), n=4, mat=MAT, jag=0.08, ends=('open', 'cut'), endcol=CUTC, rigid=True, tag='bough')
    # ---- the hand: a palm, four long fingers and a thumb, each three lengths of twig
    Y_ = unit(tip - wr); Z = V(-e * 0.55, 0, 0.83); Z = unit(Z - Y_ * float(Y_ @ Z)); XX = cross(Y_, Z); Q = lambda x, y, z: wr + XX * x + Y_ * y + Z * z
    M.hull(Q(0, 88, 0), (138, 156, 92), hand, col(BARKS[3], 0.2), axes=(XX, Y_, Z), k=18, sq=0.8, mat=WOOD, seed=4 + e, tag='hand')
    pS = Carve.tube([Q(0, -40, 0), Q(0, 60, 0), Q(0, 210, 0)], [(112, 78), (140, 86), (128, 64)], sides=12, rings=5, up=tuple(Z))
    for k, (x, w) in enumerate(((-86, 96), (4, 104), (92, 92))): M.plate(pS, Q(x * 0.8, -40, -120), lambda p, n: Y_, 250, w, 30, hand, col(), st=4, tag='hand')
    for x, y, l, w, T in ((-54, 10, 190, 128, 30), (62, -30, 200, 124, 40)): M.plate(pS, Q(x, y, 130), lambda p, n: Y_, l, w, T, hand, col(BARKS[1], 0.2), st=4, tag='hand', end='blunt', tuck=0.6)
    tw_ = lambda k: col(BARKS[(1, 3, 0, 1)[k % 4]], 0.4)
    def finger(P, r, k):                               # P: the joints; each length a little thicker at its far end, over the next
        for i in range(len(P) - 1):
            a, b = P[i], P[i + 1]; last = i == len(P) - 2; r0, r1 = r[i], r[i + 1]; M.strand([a - unit(b - a) * r0 * 0.35, lerp(a, b, 0.5), b + unit(b - a) * r1 * (0.1 if not last else 0)], [r0, (r0 + r1) / 2 * 0.86, r1 * (1.06 if not last else 0.6)], hand, tw_(k + i), sec=ngon(6, 90, (1, 1, 1, 0, 1, 1)), n=4, up=tuple(-Z), mat=ROOT, jag=0.05, ends=('open', 'point' if last else 'round'), rigid=True, tag='hand')
    for k in range(4):
        x = -114 + 76 * k; w = (0.9, 1.05, 1.0, 0.84)[k]; finger([Q(x * 0.86, 150, 0), Q(x * 1.25, 310 * w, 34), Q(x * 1.45, 450 * w, 10), Q(x * 1.5, 575 * w, 62)], [54, 48, 40, 24], k)
    t = 1 if XX[2] > 0 else -1; finger([Q(t * 96, 40, 20), Q(t * 206, 130, 84), Q(t * 240, 250, 140), Q(t * 220, 345, 186)], [60, 52, 42, 24], 5)
    # ---- the legs, and the roots they stand on
    hp, kn, an = [X(p) for p in (HP, KN, AN)]; tl, sl = two(th, shn, hp, kn), two(shn, ft, kn, an); hipw = lambda p: {'pel': 0.5, th: 0.5}
    lt = Carve.tube([hp + V(-e * 20, 90, 0), hp, lerp(hp, kn, 0.5), kn], [190, 216, 204, 180], sides=11, rings=6); ls = Carve.tube([kn, lerp(kn, an, 0.5), an, V(an[0], 60, 10)], [180, 176, 196, 220], sides=11, rings=6)
    M.core(lt, lambda p: {'pel': 0.5, th: 0.5} if p[1] > 960 else tl(p), DARKB); M.core(ls, sl, DARKB)
    M.core(Carve.tube([hp + V(0, 190, 0), hp + V(0, 60, 0), hp + V(0, -120, 0), hp + V(0, -200, 0)], [70, 222, 200, 60], sides=10, rings=5), {'pel': 0.5, th: 0.5}, BARKS[2] * 0.6, mat=MAT, lit=0.30)      # the socket: something dark to see when the hip opens
    M.core(Carve.tube([sh - V(e * 190, 0, 0), sh - V(e * 60, 0, 0), sh + V(e * 90, -30, 0), sh + V(e * 180, -60, 0)], [60, 196, 176, 60], sides=10, rings=5), {'trunk': 0.5, up: 0.5}, BARKS[2] * 0.6, mat=MAT, lit=0.36)
    limb(lt, hp, kn, stiff(tl), K['legs'], 1, 212, 54, ph=e * 0.7, tw=K['ltw'] * 0.5, lens=1.05); limb(ls, kn, an, stiff(sl), K['legs'], 1, 192, 52, ph=e * 1.9 + 0.3, tw=K['ltw'] * 0.5, lens=1.0, mat=BARK)
    for a, L in ((-1.05, 330), (-1.62, 380), (-2.1, 330)): d = V(math.cos(a) * e, 0, math.sin(a)); M.plate(join(bole, lt), hp + d * 330 + V(0, 250, 0), (0, -1, 0), L, 190, 62, hipw, col(), mat=MAT, st=5, tag='hip', tuck=0.6, top=True)
    # the great roots of him: up from the foot, over the hip and into the bole
    legw = lambda p: (lambda a: {'pel': 1 - a, th: a} if p[1] > 760 else tl(p))(sstep(1130, 800, p[1])) if p[1] > 560 else sl(p)
    for a, y1, r in ((0.0, 1480, 92), (0.95, 1330, 84), (-0.9, 1560, 96), (1.62, 1090, 80), (2.4, 1180, 74), (-1.9, 1420, 88)):
        d = V(math.cos(a) * e, 0, math.sin(a)); f = lambda c, q: c + d * q; top_ = at(math.atan2(d[2] * 0.8, d[0] + e * 0.1), y1)
        M.strand([f(V(an[0], 250, 10), 196), f(kn, 178) + V(0, 40, 0), f(hp, 214) + V(e * 10, 60, 0), at(math.atan2(d[2] * 0.9, d[0] + e * 0.05), 1130) + d * 14, top_ + d * 4], [(r * 0.8, r * 0.7), (r, r * 0.86), (r, r * 0.9), (r * 0.8, r * 0.72), (r * 0.3, r * 0.2)], legw, col(BARKS[int(a * 3) % 5]), sec=KEEL, n=11, up=lambda p, t, d=d: d, mat=BIRCH if BIR else ROOT, jag=0.07, ends=('open', 'point'), tag='root')
    M.hull((an[0], 104, 10), (214, 104, 214), ft, col(BARKS[2]), k=16, mat=BARK, tag='foot', hide=lambda n, p: n[1] > 0.8)
    for k in range(8):
        a = k / 8 * TAU + 0.25; L = (330, 420, 470, 400, 340, 300, 320, 300)[k]; d = V(math.cos(a), 0, math.sin(a))
        if d[0] * e < -0.55: L *= 0.72
        o = V(an[0], 0, 10); sd = V(d[2], 0, -d[0]); b = R.uniform(-40, 40); w = 86 + 12 * math.sin(k * 2.3)
        i0 = M.strand([o + d * 70 + V(0, 262, 0), o + d * 176 + V(0, 168, 0), o + d * L * 0.62 + V(0, 62, 0) + sd * b * 0.5, o + d * L * 1.16 + V(0, 8, 0) + sd * b], [(w, w * 0.9), (w * 1.02, w * 0.95), (w * 0.74, w * 0.72), (w * 0.26, w * 0.2)], ft, col(), sec=KEEL, n=6, up=(0, 1, 0), mat=ROOT, jag=0.07, tag='foot', rigid=True)
        if k in (0, 2, 4, 5, 7): t = R.uniform(0.3, 0.5); M.saddle(i0, o + d * lerp(150, L * 0.8, t) + V(0, 330, 0), (110 + 30 * R.random(), 78), 26, ft, moss, tuple(d + V(0, -0.4, 0)), m=11, hang=0.3, tufts=3)
side(-1, 'L'); side(1, 'R')

# ================================================================== the birch's own: sheets of bark come loose round it, rust coloured within; black scars where boughs were
def peel(S, p, axis, L, w, bone, sg=1, T=13):
    c = hexc(0xd8a070) * R.uniform(0.92, 1.08); q = BARKS[1]; M.plate(S, p, lambda x, n: cross(axis, n) * sg + axis * 0.08, L, w, T, bone, lambda x, n, t: mixc(q, c, sstep(0.55, 1.0, float(np.linalg.norm(x - V(p))) / L)), mat=BIRCH, st=5, ridge=0.0, peak=0.05, tuck=0.5, curl=R.uniform(46, 84), tag='peel', end='blunt', jag=0.16, top=True, under=0.62)
def scar(S, p, r, bone):
    q, n = S.near(V(p)); y = flat(V(0, 1, 0), n); x = cross(y, n); M.hull(q + n * r * 0.05, (r * 0.62, r * 0.42, r * 0.30), bone, hexc(0x2c211d), axes=(x, y, n), k=12, mat=BARK, tag='scar', hide=lambda m, _: m @ n < -0.2)
    for sg in (-1, 1): M.strand([q + y * r * 0.72 + n * r * 0.16, q + x * sg * r * 0.7 + y * r * 0.34 + n * r * 0.1, q + x * sg * r * 1.36 - y * r * 0.34 + n * r * 0.0], [(r * 0.17, r * 0.15), (r * 0.15, r * 0.14), (r * 0.05, r * 0.05)], bone, hexc(0x3a2c26), sec=ngon(5, 90, (1, 1, 0, 0, 1)), n=5, up=tuple(n), mat=BARK, rigid=True, tag='scar', ends=('open', 'point'))
if BIR:
    G = bole.grow(K['T'])
    for a, y, sg in ((-0.5, 2010, 1), (-0.25, 1310, -1), (0.35, 1660, 1), (2.75, 1540, -1), (3.6, 1240, 1), (3.35, 1960, 1), (4.3, 2140, -1), (4.9, 1700, 1), (4.45, 1360, -1), (5.3, 1990, 1), (5.5, 1420, -1), (1.05, 1180, 1), (2.1, 1210, -1)): p = at(a, y); w = R.uniform(90, 170); peel(G, G.near(p)[0], V(0, 1, 0), R.uniform(190, 320), w, stiff(waist), sg)
    for a, y, r in ((0.62, 1420, 96), (2.62, 1830, 84), (4.0, 1660, 104), (5.15, 1240, 90), (4.75, 2140, 84)): scar(G, at(a, y), r, stiff(waist))
    for e, s_ in ((-1, 'L'), (1, 'R')):
        for A, B, b, r in ((SH, EL, 'up', 176), (EL, WR, 'lo', 166)):
            A, B = V(A[0] * e, A[1], A[2]), V(B[0] * e, B[1], B[2]); ax = unit(B - A); S = Carve.tube([A, B], [r, r * 0.9], sides=12, rings=4)
            for t, a in ((0.42, R.uniform(0, 6)), (0.62, R.uniform(0, 6)), (0.76, R.uniform(0, 6))): d = rot(flat(V(0, 1, 0), ax), ax, a); peel(S, lerp(A, B, t) + d * r, ax, R.uniform(150, 230), R.uniform(60, 110), b + s_, R.choice((-1, 1)))
else:
    for a, y, r in ((2.95, 1470, 96), (4.95, 1160, 84), (0.2, 1760, 78)): p = at(a, y); knot(bole.grow(K['T'] * 0.9).near(p)[0], (math.cos(a), 0, math.sin(a)), r, stiff(waist))
# ================================================================== shelves of bracket on it
def shelf(a, y, r, t=0.26):
    c = at(a, y); o = V(math.cos(a), 0, math.sin(a)); c = c + o * 44
    M.lathe([(0, r * t), (r * 0.62, r * t * 0.92), (r * 0.94, r * t * 0.45), (r, 0), (r * 0.9, -r * t * 0.34), (0, -r * t * 0.62)], c, stiff(waist), lambda p, n, T: GILL if n[1] < -0.35 else mixc(SHELF, SHELFL, sstep(0.35, 0.95, float(np.linalg.norm((p - c)[[0, 2]])) / r)), ahead=tuple(o), arc=(-1.75, 1.75), seg=10, tag='shelf', wav=0.05, mat=PLAIN)
for a, y, r in ((-0.35, 1500, 150), (-0.5, 1360, 118), (-0.28, 1250, 94), (3.6, 1980, 138), (3.75, 1850, 104), (2.4, 1130, 122)): shelf(a, y, r)
# ================================================================== moss, let down on whatever is outermost there: shoulders, arms, feet
OUT = M.outside()
for e, s_ in ((-1, 'L'), (1, 'R')):
    X = lambda p: V(p[0] * e, p[1], p[2]); sh, el, wr, an = X(SH), X(EL), X(WR), X(AN)
    for p, o, r, T, b, lg, tf in ((sh + V(e * 10, 330, 90), (e * 0.2, 1, 0.75), (300, 230), 62, {'trunk': 0.5, 'up' + s_: 0.5}, (e, -0.5, 0), 8), (sh + V(e * 190, 230, -190), (e * 0.3, 1, -0.7), (240, 200), 56, {'trunk': 0.4, 'up' + s_: 0.6}, (e, -0.5, 0), 6),
                                  (lerp(sh, el, 0.72) + V(0, 190, 60), (e * 0.25, 1, 0.8), (150, 130), 50, 'up' + s_, tuple(el - sh), 5), (lerp(el, wr, 0.3) + V(e * 60, 170, 60), (e * 0.8, 0.8, 0.75), (190, 140), 54, 'lo' + s_, tuple(wr - el), 6)): M.pad(OUT, p, r, T, b, moss, m=15, long=lg, hang=0.55, tufts=tf - 1, drape=260, out=o)
for x, y, z, o, r in ((-150, 1880, -420, (-0.3, 0.5, -1), (170, 210)), (210, 1420, -430, (0.4, 0.4, -1), (130, 180))): M.pad(OUT, (x, y, z), r, 48, stiff(waist), moss, m=15, long=(1, 0, 0), hang=0.9, tufts=6, drape=300, out=o)
print(f'[{time.time() - T0:.0f}s] built'); d = M.finish(reach=430, ground=0.0); print(f'[{time.time() - T0:.0f}s] shaded, {d} hidden triangles left out'); M.report()
M.export(os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../public/beh_%s.json' % K['name']), {'sh': SH, 'el': EL, 'wr': WR, 'tip': TIP, 'hp': HP, 'kn': KN, 'an': AN})
