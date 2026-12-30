# The Leviathan (NOTES 505), the fourth chapter's Behemoth: an axolotl as long as a street. The old kings kept it in their cistern, blind and white, and it has lain there so
# long that the dripping vault has grown stone on its back. Carved, not kneaded (carve.py).
#   What a child would draw, and so the largest and clearest things on it: six red feather gills, a broad flat head with one long smile across it, a finned tail, four short legs with fingers.
#   Its own measures (Z of leviathan.js to the ground's): x right, y up, z ahead, the middle of its neck at 0, the floor at FLOOR. Bind pose: straight, its legs out to the sides, its gills spread, its mouth shut.
#   The body is told by handles, one behind another down its middle (head, s0..s8, t0..t7): the game lays them along the way it has come.
# It writes public/beh_levi.json (the skin) and src/levi_rig.js (the bones as they stand here).
import sys, os, math, time, json
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import numpy as np
from carve import *

T0 = time.time(); UP = V(0, 1, 0); D = math.radians; H = lambda *a: [hexc(h) for h in a]; FLOOR = -360.0; GILL_, PIT_ = 18, 19;      # what can shine is carved with the rest and marked: the filaments of its gills, its eyes and the pits it feels with (the game draws each in a light of its own)
MOSS_, BRASS_, STONE_ = MOSS, BRASS, STONE
PALE, PALEL, PALED, ROSE, ROSEL, LILAC, LILACD, BELLY, BELLYD, DARK = H(0xf0dcd6, 0xfff2ea, 0xc9a8ac, 0xe79a98, 0xffc4b8, 0xa58cab, 0x6e5a80, 0xfbead6, 0xd8b6a4, 0x4a2c3e)
RED, REDL, REDD, CORAL, FLESH, FLESHL, FLESHD, MAW, TOOTH, TOOTHD = H(0xd8262c, 0xff5a44, 0x8c1220, 0xff9478, 0xc23a4a, 0xe8707a, 0x6a1628, 0x22060e, 0xfff0d0, 0xc8a878)
LIME, LIMEL, LIMED, BRZ, BRZL, BRZD, VERD, VINE, VINEL, LEAFC, LEAFL, BERRY, BERRYL, BLOOM, YOLK, PIT, MILK, MILKD = H(0xd9c9a0, 0xfdf3d4, 0x8f7f62, 0xb07a34, 0xe8b85c, 0x6a4520, 0x4f9a86, 0x4a3458, 0x74548a, 0x3a6a44, 0x6a9a58, 0x1c1230, 0x6a5aa8, 0x9a6ae0, 0xffd24a, 0x9ce8f4, 0xeaf6f4, 0xb4d0d4)

# ================================================================== the bones
BN, BF = [], []
def bone(name, o, X=(1, 0, 0), Y=(0, 1, 0), Z=(0, 0, 1)): BN.append(name); BF.append([V(X), V(Y), V(Z), V(o)]); return name
def fr(a, b, ref): y = unit(V(b) - V(a)); z = flat(V(ref), y); return cross(y, z), y, z
def bend(a, m, b): d = unit(V(b) - V(a)); v = V(m) - V(a); return unit(v - d * float(v @ d))
NS, ST, NT, TT = 9, 230.0, 8, 240.0
ZS = [-130 - ST * i for i in range(NS)]; ZT = [ZS[-1] - 230 - TT * j for j in range(NT)]; HZ = [0.0] + ZS + ZT; HN = ['head'] + ['s%d' % i for i in range(NS)] + ['t%d' % i for i in range(NT)]
JAW = V(0, -16, 96); bone('head', V(0, 0, 0)); bone('jaw', JAW)
SD = ((1, 'R'), (-1, 'L'))
# the gills: three to a side, stood one below another at the back of its head; each a stalk on two bones
GR = [(V(140, 196, 4), V(0.30, 0.86, -0.42), 620), (V(236, 128, -10), V(0.78, 0.50, -0.38), 690), (V(268, 18, -14), V(0.92, -0.02, -0.40), 590)]; GILL = {}
for e, s in SD:
    for k, (o, d, L) in enumerate(GR):
        o = V(o[0] * e, o[1], o[2]); d = unit(V(d[0] * e, d[1], d[2])); z = flat(V(0, 0, 1), d); x = cross(d, z); bone(f'g{s}{k}a', o, x, d, z); m = o + d * L * 0.42; bone(f'g{s}{k}b', m, x, d, z); GILL[s, k] = (o, d, L, x, z)
for n, z in zip(HN[1:], HZ[1:]): bone(n, V(0, 0, z))
# the legs. Shoulder and hip go with s1 and s8; elbows point back, knees ahead
LEG = {'F': dict(h=V(206, -66, -400), k=V(446, 22, -486), a=V(566, -236, -352), n=4, r=(118, 90, 68), L=(200, 232, 226, 182), sp=(-46, -12, 20, 54), yaw=16), 'B': dict(h=V(186, -58, -1960), k=V(430, 30, -1850), a=V(548, -236, -1990), n=4, r=(126, 94, 70), L=(190, 222, 220, 188), sp=(-50, -16, 18, 52), yaw=30)}
HAND = {}
for e, s in SD:
    for q in 'FB':
        G = LEG[q]; h, k, a = [V(p[0] * e, p[1], p[2]) for p in (G['h'], G['k'], G['a'])]; b = bend(h, k, a); n = q + s; bone('u' + n, h, *fr(h, k, b)); bone('l' + n, k, *fr(k, a, b)); yw = D(G['yaw']) * e; Y = V(math.sin(yw), 0, math.cos(yw)); X = cross(Y, UP); bone('h' + n, a, X, Y, UP); F = []      # the hand lies flat: y the way its fingers point, z up out of its back
        for i in range(G['n']): an = yw + D(G['sp'][i]) * e; d = V(math.sin(an), 0, math.cos(an)); o = V(a[0], FLOOR + 40, a[2]) + Y * 34 + d * 74; bone(f'f{n}{i}', o, cross(d, UP), d, UP); F.append((o, d, G['L'][i]))
        HAND[n] = (h, k, a, Y, X, F, G)
COL = V(0, 0, -150); bone('collar', COL); BLL = V(0, -292, -118); bone('bell', BLL)
for i in range(1, NS): bone('k%d' % i, V(0, 0, ZS[i]))
M = Carve('levi', BN, grain=11.0, seed=20); R = M.R

# ------------------------------------------------------------------ how it goes with its handles, and how thick it is
def wz(p):
    z = p[2]
    if z >= 0: return {'head': 1.0}
    for i in range(len(HZ) - 1):
        if z >= HZ[i + 1]: t = sstep(0.1, 0.9, (HZ[i] - z) / (HZ[i] - HZ[i + 1])); return {HN[i]: 1.0} if t <= 0.001 else {HN[i + 1]: 1.0} if t >= 0.999 else {HN[i]: 1 - t, HN[i + 1]: t}
    return {HN[-1]: 1.0}
def stiff(p0, lim=0.2): w = {k: x for k, x in wz(V(p0)).items() if x > lim}; return lambda p, w=w: w
ZK = [40, 0, -110, -230, -420, -760, -1250, -1650, -1970, -2160, -2420, -2800, -3250, -3650, -3960, -4060]
WK = [262, 246, 214, 232, 298, 312, 298, 274, 246, 204, 156, 112, 74, 44, 20, 8]; TK = [196, 190, 184, 202, 246, 262, 252, 238, 226, 210, 186, 150, 112, 74, 36, 12]; BK = [186, 184, 190, 206, 250, 268, 262, 246, 220, 200, 176, 142, 106, 70, 34, 12]
prof = lambda z: [float(np.interp(-z, [-q for q in ZK], T)) for T in (WK, TK, BK)]
def at(a, z, h=0.0, sq=2.2):                             # a place on it, a degrees round (0 its right side, 90 its back), h above its skin
    w, t, b = prof(z); c, s = math.cos(D(a)), math.sin(D(a)); q = 2 / sq; n = unit(V(c / max(w, 1), s / max(t if s > 0 else b, 1), 0)); return V(math.copysign(abs(c) ** q, c) * w, math.copysign(abs(s) ** q, s) * (t if s > 0 else b), z) + n * h
def tube(z0, z1, n, sides, h):
    zs = np.linspace(z0, z1, n); Vs = [at(j / sides * 360, z, h) for z in zs for j in range(sides)]; F = [(i * sides + j, i * sides + (j + 1) % sides, (i + 1) * sides + (j + 1) % sides, (i + 1) * sides + j) for i in range(n - 1) for j in range(sides)]; S = Surf(Vs, F); return S if float(S.N[sides // 4][1]) > 0 else Surf(S.V, [(a, c, b) for a, b, c in S.F])
SKIN_ = tube(30, -4050, 90, 36, 0.0)
nz_ = lambda x: (lambda s: s - math.floor(s))(math.sin(x * 12.9898) * 43758.5453)
def hide(p, n, t=None):                                  # its colour: white with rose in it, lilac down its back, warm below
    a = math.degrees(math.atan2(p[1], abs(p[0]))); z = p[2]; m = 0.5 + 0.5 * math.sin(z * 0.011 + 2.1 * math.sin(p[0] * 0.013) + p[1] * 0.007); c = mixc(PALE, PALEL, 0.5 * sstep(-10, 30, a) * (1 - sstep(40, 62, a))); c = mixc(c, LILAC, (0.32 + 0.30 * m) * sstep(48, 84, a)); c = mixc(c, BELLY, 0.85 * sstep(-22, -52, a)); return mixc(c, ROSE, 0.20 * sstep(-2400, -3600, z) + 0.10 * (1 - m) * sstep(-40, 10, a))
M.core(tube(0, -4040, 46, 20, -13), wz, lambda p, n, t: mixc(DARK, ROSE, 0.42 * sstep(0.0, -0.6, n[1])), mat=HIDE, lit=0.35)

# ================================================================== the trunk. Ribs down each side of it, a slab to a rib with a crease between; a furrow down its back; a frill of skin from arm to leg
RZ = [-290 - 128.0 * i for i in range(14)]
ZF = list(np.linspace(-150, -2150, 44))
for e in (1, -1):
    AN = [68, 48, 26, 4, -18, -38, -56]; M.loft([[at(a if e > 0 else 180 - a, z, (6, 9, 10, 10, 9, 7, 3)[r]) for r, a in enumerate(AN)] for z in ZF], wz, hide, hard=[1, 1, 0, 1, 0, 1, 1], C=[(0, 0, z) for z in ZF], closed=False, mat=SKIN, bev=0.12, tag='flank', lit=0.35)
    for i, z in enumerate(RZ):
        z = z - 10 * nz_(i + e); k = 0.8 + 0.2 * math.sin(math.pi * (i + 0.5) / 14); P = [at(a if e > 0 else 180 - a, z - d, 8) for a, d in ((54, -6), (38, 22), (18, 40), (-4, 44), (-24, 34), (-42, 12))]
        M.strand(P, [(14, 3), (43 * k, 11 * k), (52 * k, 15 * k), (51 * k, 14 * k), (40 * k, 11 * k), (12, 3)], stiff((0, 0, z - 30)), lambda p, n, t: hide(p, n) * 1.02, sec=[(2, 1, 1), (42, 1.0, 1), (90, 1.04, 1), (138, 1.0, 1), (178, 1, 1), (270, 0.5, 0)], n=9, up=lambda p, t: unit(V(p[0], p[1], 0.001)), mat=SKIN, tag='rib', ends=('point', 'point'), rigid=True, bev=0.16, lit=0.4)
ZB = list(np.linspace(-150, -2150, 36))
M.loft([[at(a, z, h + 3 * math.sin(z * 0.027 + a)) for a, h in ((118, 6), (107, 17), (98, 15), (90, -7), (82, 15), (73, 17), (62, 6))] for z in ZB], wz, lambda p, n, t: mixc(hide(p, n), LILACD, 0.34 * sstep(40, 0, abs(p[0]))), hard=[1, 1, 1, 1, 1, 1, 1], C=[(0, 0, z) for z in ZB], closed=False, mat=SKIN, bev=0.14, tag='back', lit=0.35)
M.loft([[at(a, z, h) for a, h in ((-50, 2), (-64, 9), (-80, 12), (-90, 5), (-100, 12), (-116, 9), (-130, 2))] for z in ZB], wz, lambda p, n, t: mixc(BELLY, BELLYD, 0.3 + 0.3 * math.sin(p[2] * 0.053)), hard=[1, 1, 0, 1, 0, 1, 1], C=[(0, 0, z) for z in ZB], closed=False, mat=SKIN, bev=0.14, tag='belly', lit=0.55)
for e in (1, -1):                                        # the frill
    zs = list(np.linspace(-300, -2040, 40)); a = -20 if e > 0 else 200; g = lambda z: min(1, (-250 - z) / 260, (z + 2090) / 260); W = lambda z, k: V(e * k, math.sin(z / 37.0) * 0.40 * k - 0.18 * k, 0)
    M.sheet([[at(a, z, 2) for z in zs], [at(a, z, 0) + W(z, 46 * max(0.1, g(z))) for z in zs], [at(a, z, 0) + W(z, (88 + 14 * nz_(j)) * max(0.1, g(z))) for j, z in enumerate(zs)]], UP, 9, wz, lambda p, n, t: mixc(PALE, ROSE, 0.85 * sstep(300, 400, abs(p[0]))), hard=[1] * 40, mat=SKIN, tag='frill', bev=0.0, lit=0.5, one=True)
print('%.1fs trunk' % (time.time() - T0))

# ================================================================== the tail: tall and flat, a fin above and below it
ZL = list(np.linspace(-1990, -4040, 22)); TA = [90, 66, 40, 12, -14, -42, -66, -90, -114, -138, -166, 168, 140, 114]
M.loft([[at(a, z, 9) for a in TA] for z in ZL], wz, hide, hard=[1, 0, 1, 0, 0, 1, 0, 1, 0, 1, 0, 0, 1, 0], C=[(0, 0, z) for z in ZL], mat=SKIN, bev=0.12, tag='tail', ends=('open', 'point'), lit=0.35)
for z in np.linspace(-2130, -3500, 9):                   # the creases of its muscles, a chevron each
    for e in (1, -1): s = prof(z)[1] / 200; M.strand([at(a if e > 0 else 180 - a, z + d * s, 7) for a, d in ((74, 44), (40, 8), (4, -30), (-34, 6), (-70, 44))], [(3, 1), (12, 4), (16, 5), (12, 4), (3, 1)], stiff((0, 0, z)), lambda p, n, t: mixc(hide(p, n), ROSE, 0.35), sec=[(0, 1, 1), (90, 1, 1), (180, 1, 1), (270, 0.5, 0)], n=9, up=lambda p, t: unit(V(p[0], p[1], 0.001)), mat=SKIN, tag='tail', ends=('point', 'point'), bev=0, lit=0.4)
def fin(zs, sg, hgt, seed):
    n = len(zs); root = [V(0, sg * (prof(z)[1 if sg > 0 else 2] - 16), z) for z in zs]; rag = [1.0 - 0.22 * (j % 3 == 1) - 0.10 * nz_(j + seed) for j in range(n)]; lean = -0.42
    rows = [[root[j] + V(9 * math.sin(j * 1.9 + seed) * k, sg * hgt(zs[j]) * k * (rag[j] if k > 0.9 else 1), lean * hgt(zs[j]) * k) for j in range(n)] for k in (0.0, 0.38, 0.72, 1.0)]
    M.sheet(rows, (1, 0, 0), 8, wz, lambda p, n_, t: (lambda k: mixc(mixc(LILAC, ROSEL, 0.55 + 0.35 * math.sin(p[2] * 0.045)), RED, 0.72 * sstep(0.55, 1.0, k)))((sg * p[1] - prof(p[2])[1 if sg > 0 else 2] + 16) / max(30.0, hgt(p[2]))), hard=[1] * n, mat=PETAL, tag='fin', bev=0.0, lit=0.6, one=True)
    for j in range(1, n - 1, 2): a, b, c = rows[0][j], rows[1][j], rows[3][j]; M.strand([a, b, lerp(b, c, 0.55), c + (c - b) * 0.05], [(8, 8), (6.5, 6.5), (4.5, 4.5), (1, 1)], stiff(a), mixc(ROSE, REDD, 0.35), sec=ngon(4, 45), n=5, up=(0, 0, 1), mat=PLAIN, tag='ray', bev=0, rigid=True, lit=0.55)
fin(list(np.linspace(-1640, -4088, 36)), 1, lambda z: 270 * sstep(-1580, -2300, z) * math.sqrt(max(0.0, 1 - max(0.0, (-2700 - z) / 1392) ** 2.2)) + 10, 1); fin(list(np.linspace(-2230, -4086, 27)), -1, lambda z: 186 * sstep(-2180, -2700, z) * math.sqrt(max(0.0, 1 - max(0.0, (-2900 - z) / 1190) ** 2.2)) + 10, 7)
print('%.1fs tail' % (time.time() - T0))

# ================================================================== the head: a shovel, flat on top, broad at the cheeks, and the smile
KU = [(-40, 246, 194, 40), (40, 300, 212, 88), (110, 342, 220, 118), (180, 354, 220, 92), (270, 352, 212, 52), (370, 340, 198, 18), (480, 314, 180, -10), (590, 272, 156, -32), (700, 210, 126, -48), (776, 134, 92, -57), (814, 66, 60, -58)]      # z, half its width at the lip, its top, the line of the lip
KS = list(np.linspace(-40, 800, 19))
def blunt(ring, zs=((822, 0.70, 0.80), (838, 0.36, 0.46), (844, 0.10, 0.20))): l = (ring[0][1] + ring[-1][1]) / 2; return [[V(p[0] * a, l + (p[1] - l) * b, z) for p in ring] for z, a, b in zs]      # and round the front of it, in three rings more
ku = lambda z: [float(np.interp(z, [k[0] for k in KU], [k[i] for k in KU])) for i in (1, 2, 3)]
def smooth(T, z): return sum(ku(z + d)[T] for d in (-34, -12, 12, 34)) / 4 if -10 < z < 790 else ku(z)[T]
kw, kt, kl = (lambda z: smooth(0, z)), (lambda z: smooth(1, z)), (lambda z: smooth(2, z))
def upper(z, h=0.0): w, t, l = kw(z), kt(z), kl(z); r = lambda f, k: (f * (w + h), lerp(l, t, k) + (h if k > 0.8 else 0), z); R_ = [(0.985 * (w + h), l, z), r(1.035, 0.16), r(1.0, 0.44), r(0.87, 0.76), r(0.60, 0.985), r(0.27, 1.02)]; return [V(p) for p in R_] + [V(0, t + h - 6, z)] + [V(-p[0], p[1], p[2]) for p in R_[::-1]]
def headc(p, n, t=None): z = p[2]; m = 0.5 + 0.5 * math.sin(z * 0.017 + 1.7 * math.sin(p[0] * 0.021 + 0.6)); c = mixc(mixc(PALE, PALEL, 0.4), LILAC, (0.22 + 0.26 * m) * sstep(0.45, 0.95, n[1])); return mixc(c, ROSE, 0.34 * sstep(560, 800, z) + 0.20 * sstep(0.2, -0.4, n[1]))
i_h = M.loft([upper(z) for z in KS] + blunt(upper(800)), 'head', headc, hard=[1, 0, 1, 1, 1, 0, 0, 0, 1, 1, 1, 0, 1], C=[(0, 0, z) for z in KS] + [(0, -30, 780)] * 3, closed=False, mat=SKIN, bev=0.12, tag='head', ends=('open', 'open'), lit=0.35); HS = M.of(i_h)
M.loft([[at(a, z, 2) for a in range(-30, 211, 20)] for z in (26, -20, -70, -130, -190, -250, -300)], wz, lambda p, n, t: mixc(hide(p, n), ROSE, 0.18), hard=[1, 0] * 6 + [1], C=[(0, 0, z) for z in (26, -20, -70, -130, -190, -250, -300)], closed=False, mat=SKIN, tag='neck', bev=0.12, lit=0.4)
side = lambda z, k, e, h=0.0: (lambda q: V(q[0] * e, q[1], q[2]))(lerp(upper(z, h)[int(k)], upper(z, h)[int(k) + 1], k - int(k)))      # on its cheek: k 0 the lip .. 4 the edge of the top
for e in (1, -1):
    # the big muscles that shut its mouth, over the corners of its jaw; folds round the end of the smile
    for (P, W) in ((((300, 2.95), (200, 2.75), (90, 2.6), (-10, 2.7), (-60, 2.9)), ((10, 4), (62, 22), (78, 30), (66, 26), (20, 8))), (((190, 1.55), (110, 1.7), (30, 1.8), (-40, 1.9)), ((8, 3), (54, 20), (62, 24), (18, 8))), (((420, 3.75), (290, 3.72), (140, 3.62), (10, 3.6), (-50, 3.7)), ((6, 3), (44, 14), (62, 22), (56, 20), (14, 6)))):
        M.strand([side(z, k, e, 4) for z, k in P], list(W), 'head', lambda p, n, t: headc(p, n), sec=[(2, 1, 1), (46, 0.98, 1), (92, 1.05, 1), (136, 0.98, 1), (178, 1, 1), (270, 0.4, 0)], n=11, up=lambda p, t, e=e: unit(V(p[0], max(p[1] - 60, 10) * 1.2, 0)), mat=SKIN, tag='cheek', ends=('point', 'point'), rigid=True, bev=0.14, lit=0.4)
    for j, (dz, r0) in enumerate(((0, 13), (-44, 11), (-84, 8))): P = [side(112 + dz, k, e, 5) for k in (0.0, 0.5, 1.2, 1.9)]; P[0] = P[0] + V(0, -26 - 8 * j, 20); M.strand(P, [(r0 * 0.5, r0 * 0.5), (r0, r0), (r0 * 0.9, r0 * 0.9), (2, 2)], 'head', mixc(PALE, ROSE, 0.5), sec=[(0, 1, 1), (60, 1, 1), (120, 1, 1), (180, 1, 1), (270, 0.6, 0)], n=9, up=(e, 0, 0.1), mat=SKIN, tag='fold', ends=('point', 'point'), bev=0, lit=0.4)
    # (NOTES 572) its eyes. Big, round, and set so that both of them look at you: they were small, milk white and out at the sides, and its two nostrils were taken for its eyes. The ball that moves, and the lid that
    # shuts over it, are the game's (axo.js), which goes by EYE; here is only the dark behind it, the ring of skin round it and the heavy brow over it
    c = side(560, 3.02, e, 0); o = unit(V(e * 0.64, 0.47, 0.61)); X = flat(V(e * 0.36, 0, 1), o); X = X if X[0] * e < 0 else -X; Y = cross(o, X); Y = Y if Y[1] > 0 else -Y; ey = c + o * 4; EK = 1.42
    if e == 1: EYE = dict(at=[round(float(q), 2) for q in ey], o=[round(float(q), 4) for q in o], y=[round(float(q), 4) for q in Y], r=round(44 * EK, 1))
    M.hull(ey - o * 34, (74 * EK, 62 * EK, 44 * EK), 'head', mixc(PALE, ROSE, 0.30), axes=(X, Y, o), k=30, jit=0.04, bev=0.05, mat=SKIN, tag='eye', lit=0.5)
    M.lathe([(0, 40), (24, 36), (44, 24), (56, 6), (58, -8)], ey - o * 2, 'head', DARK, axis=tuple(o), ahead=tuple(Y), seg=14, crease=80, mat=PLAIN, tag='eye', lit=0.5)
    M.strand([ey + X * math.cos(a) * 52 * EK + Y * math.sin(a) * 46 * EK + o * 6 for a in [i / 16 * TAU for i in range(16)]], (15, 16), 'head', lambda p, n, t: mixc(PALEL, ROSE, 0.42), sec=ngon(6, 90, (1, 1, 0, 0, 0, 1)), n=22, close=True, up=lambda p, t, ey=ey: p - ey, mat=SKIN, tag='eye', rigid=True, bev=0, lit=0.5)
    M.strand([ey + X * math.cos(a) * 60 * EK + Y * (math.sin(a) * 44 + 10) * EK + o * (22 + 8 * math.sin(a)) for a in np.linspace(-0.15, math.pi + 0.15, 9)], [(5, 5)] + [(23, 17)] * 7 + [(5, 5)], 'head', lambda p, n, t: mixc(PALE, LILAC, 0.35), sec=[(0, 1, 1), (60, 1, 1), (120, 1, 1), (180, 1, 1), (270, 0.7, 0)], n=13, up=tuple(o), mat=SKIN, tag='eye', ends=('point', 'point'), rigid=True, bev=0, lit=0.5)      # a heavy brow of skin over it
    p = V(e * 40, 66, 818); M.hull(p, (10, 5, 6), 'head', FLESHD, k=10, axes=((e * 0.8, 0.3, -0.3), (0, 1, 0), (e * 0.4, 0.2, 0.9)), mat=PLAIN, tag='nostril', bev=0, lit=0.4)      # two small slits, low and close together
    # the rows of little pits it feels the water with
    for (z0, k0), (z1, k1), n, r in (((190, 1.0), (720, 1.25), 9, 7), ((330, 2.3), (440, 2.3), 3, 6), ((580, 2.6), (720, 2.5), 4, 6)):
        for j in range(n): u = j / (n - 1); q = side(lerp(z0, z1, u), lerp(k0, k1, u) + 0.32 * math.sin(u * math.pi), e, 1); M.dab(HS, q, r * 1.9, 'head', mixc(LILACD, PALE, 0.55), k=7, off=1.2, mat=SKIN, tag='pit', wob=0.05); M.dab(HS, q, r, 'head', PIT, k=6, off=2.0, mat=PIT_, tag='pit', wob=0.05, lit=1.0)
for x, z, r in ((60, 300, 34), (-96, 250, 44), (120, 400, 26), (-40, 430, 30), (10, 170, 40), (-150, 380, 24), (150, 220, 30), (70, 560, 22), (-70, 600, 20), (-190, 180, 26), (196, 320, 18), (-20, 690, 15)): q = HS.ray(V(x, 600, z), (0, -1, 0)); q and M.dab(HS, q[0], (r * 1.25, r), 'head', mixc(LILAC, LILACD, R.uniform(0.2, 0.7)), k=9, off=1.4, mat=SKIN, tag='spot', wob=0.2)
# ---- the lips, one long line that goes up at both ends
LZ = [84, 120, 180, 270, 370, 470, 560, 640, 710, 762, 796]; lipU = [V(kw(z) * 1.0 + 4, kl(z) + 4, z) for z in LZ]; lipU[0] = lipU[0] + V(-2, 30, -14); ring = lipU + [V(34, kl(800) + 4, 842)] + [V(-34, kl(800) + 4, 842)] + [V(-p[0], p[1], p[2]) for p in lipU[::-1]]; nl = len(ring)
M.strand(ring, [(6, 6), (17, 15)] + [(22, 19)] * (nl - 4) + [(17, 15), (6, 6)], 'head', lambda p, n, t: mixc(ROSEL, ROSE, 0.55 + 0.3 * sstep(0.2, -0.6, n[1])), sec=[(0, 1, 1), (50, 1, 1), (100, 1.05, 1), (160, 1, 1), (225, 0.9, 1), (300, 0.9, 0)], n=46, up=lambda p, t: unit(V(p[0] * 1.2, 0.0, max(1.0, p[2] - 380))), mat=SKIN, tag='lip', ends=('point', 'point'), rigid=True, bev=0.14, lit=0.5)
# ---- the roof of its mouth
M.hull(V(0, kl(800) + 16, 836), (30, 20, 12), 'head', headc, k=16, jit=0.03, bev=0, mat=SKIN, tag='head', lit=0.45); M.hull(V(0, kl(796) - 26, 834), (34, 24, 12), 'jaw', PALE, k=16, jit=0.03, bev=0, mat=SKIN, tag='jaw', lit=0.45)
PR = list(np.linspace(80, 800, 12)); roof = [[V(0.95 * kw(z) * x, kl(z) + 2 + 70 * (1 - x * x) * min(1.0, (kt(z) - kl(z)) / 180), z) for x in (1, 0.72, 0.38, 0, -0.38, -0.72, -1)] for z in PR]
M.loft(roof, 'head', lambda p, n, t: mixc(FLESHL, FLESHD, sstep(520, 110, p[2])), hard=[1, 0, 1, 1, 1, 0, 1], C=[(0, 900, z) for z in PR], closed=False, mat=HIDE, tag='mouth', bev=0.06, lit=0.6)
for z in (300, 400, 500, 600, 690): M.strand([V(0.95 * kw(z) * x, kl(z) - 6 + 70 * (1 - x * x) * min(1.0, (kt(z) - kl(z)) / 180), z - 26 * x * x) for x in np.linspace(-0.8, 0.8, 7)], [(4, 4)] + [(15, 13)] * 5 + [(4, 4)], 'head', FLESHL * 1.02, sec=ngon(5, 270, (1, 0, 0, 0, 0)), n=9, up=(0, -1, 0), mat=HIDE, tag='mouth', rigid=True, bev=0, lit=0.65)
def tooth(p, d, L, r, b): p, d = V(p), unit(V(d)); M.strand([p - d * 12, p + d * L * 0.5, p + d * L], [(r, r * 0.86), (r * 0.72, r * 0.62), (0.8, 0.8)], b, lambda q, n, t, p=p, L=L: mixc(TOOTHD, TOOTH, sstep(0, L * 0.5, float(np.linalg.norm(q - p)))), sec=ngon(4, 45), n=4, up=(0, 0, 1), mat=BONE, tag='tooth', rigid=True, bev=0, lit=0.7)
def lipat(u, tab): z = 150 + 640 * math.sin(u * math.pi / 2) ** 0.92; return z
for e in (1, -1):
    for j in range(15): u = (j + 0.5) / 15; z = 130 + 668 * math.sin(u * math.pi / 2); L = (74 if j % 3 == 0 else 50) * (0.72 + 0.4 * math.sin(u * math.pi)); tooth((e * 0.93 * kw(z), kl(z) - 2, z), (-e * 0.10, -1, 0.06), L, 13.5 if j % 3 == 0 else 10.5, 'head')
print('%.1fs head' % (time.time() - T0))

# ================================================================== its lower jaw, a tray of the same shape, and the tongue in it
KJ = lambda z: kl(z) - float(np.interp(z, [60, 180, 300, 420, 540, 650, 740, 796, 816, 830], [-172, -186, -190, -184, -170, -150, -128, -112, -104, -98]))        # how deep it is there
JZ = list(np.linspace(70, 796, 16))
def lower(z): w, l, d = kw(z), kl(z), KJ(z); R_ = [(0.975 * w, l - 4), (1.02 * w, l - 0.22 * d), (0.93 * w, l - 0.58 * d), (0.60 * w, l - 0.94 * d)]; return [V(x, y, z) for x, y in R_] + [V(0, l - d, z)] + [V(-x, y, z) for x, y in R_[::-1]]
jawc = lambda p, n, t: mixc(mixc(PALE, BELLY, sstep(0.1, -0.6, n[1])), ROSE, 0.30 * sstep(560, 800, p[2]))
i_j = M.loft([lower(z) for z in JZ] + blunt(lower(796)), 'jaw', jawc, hard=[1, 0, 1, 1, 0, 1, 1, 0, 1], C=[(0, kl(z) + 30, z) for z in JZ] + [(0, -40, 780)] * 3, closed=False, mat=SKIN, bev=0.12, tag='jaw', ends=('open', 'open'), rigid=True, lit=0.4); JS_ = M.of(i_j)
tray = [[V(0.93 * kw(z) * x, kl(z) - 8 - 100 * (1 - x * x) * min(1.0, KJ(z) / 190), z) for x in (1, 0.7, 0.35, 0, -0.35, -0.7, -1)] for z in JZ]
M.loft(tray, 'jaw', lambda p, n, t: mixc(FLESH, FLESHD, sstep(420, 110, p[2])), hard=[1, 0, 1, 0, 1, 0, 1], C=[(0, -900, z) for z in JZ], closed=False, mat=HIDE, tag='mouth', bev=0.06, rigid=True, lit=0.6)
lipL = [V(kw(z) * 0.985 + 2, kl(z) - 20, z) for z in LZ]; ring = lipL + [V(34, kl(800) - 18, 845)] + [V(-34, kl(800) - 18, 845)] + [V(-p[0], p[1], p[2]) for p in lipL[::-1]]
M.strand(ring, [(5, 5), (13, 12)] + [(17, 15)] * (nl - 4) + [(13, 12), (5, 5)], 'jaw', lambda p, n, t: mixc(ROSEL, ROSE, 0.7), sec=[(0, 1, 1), (60, 1, 1), (120, 1, 1), (180, 1, 1), (270, 0.8, 0)], n=44, up=lambda p, t: unit(V(p[0] * 1.2, 0.0, max(1.0, p[2] - 380))), mat=SKIN, tag='lip', ends=('point', 'point'), rigid=True, bev=0.12, lit=0.5)
TZ = [150, 240, 340, 440, 540, 620, 664, 680]; TW = [120, 160, 186, 190, 170, 122, 66, 8]
M.loft([[V(w * x, kl(z) - 78 + 50 * (1 - abs(x) ** 2.4) * (0.62 if x == 0 else 1.0) * (0.5 + 0.5 * min(1, w / 160)), z) for x in (1, 0.8, 0.4, 0, -0.4, -0.8, -1)] for z, w in zip(TZ, TW)], 'jaw', lambda p, n, t: mixc(FLESHL, CORAL, 0.35 * sstep(200, 640, p[2])), hard=[1, 0, 0, 1, 0, 0, 1], C=[(0, -600, z) for z in TZ], closed=False, mat=HIDE, tag='tongue', bev=0.08, rigid=True, ends=('open', 'open'), lit=0.7)
for e in (1, -1):
    for j in range(14): u = (j + 1.0) / 15; z = 130 + 668 * math.sin(u * math.pi / 2); L = (62 if j % 3 == 1 else 42) * (0.72 + 0.4 * math.sin(u * math.pi)); tooth((e * 0.89 * kw(z), kl(z) - 12, z), (-e * 0.10, 1, 0.06), L, 12.0 if j % 3 == 1 else 9.5, 'jaw')
# ---- the dark at the back of it, and the loose skin of its throat
M.core(Carve.tube([(0, 26, 190), (0, 0, 70), (0, -10, -60)], [(210, 74), (170, 84), (90, 60)], 14, 5, up=(0, 1, 0)), {'head': 0.6, 'jaw': 0.4}, lambda p, n, t: mixc(MAW, FLESHD, 0.4 * sstep(20, 180, p[2])), mat=PLAIN, tag='gullet', lit=0.5)
THZ = [120, 60, 0, -70, -140, -210]
M.loft([[(lambda q, z=z, a=a: lerp(q, at(a, z, 5), sstep(100, -90, z)))(V(math.cos(D(a)) * kw(max(z, 0)) * 0.98, math.sin(D(a)) * 190 - 2, z)) for a in (40, 18, -6, -28, -52, -74, -90, -106, -128, -152, -174, -198, -220)] for z in THZ], lambda p: (lambda t: {'jaw': 1.0} if t >= 1 else {'s0': 1.0} if t <= 0 else {'jaw': t, 's0': 1 - t})(sstep(-90, 90, p[2])), lambda p, n, t: mixc(BELLY, ROSE, 0.22 + 0.14 * math.sin(p[2] * 0.09)), hard=[1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1], C=[(0, 20, z) for z in THZ], closed=False, mat=SKIN, tag='throat', bev=0.1, lit=0.5)
print('%.1fs jaw' % (time.time() - T0))

# ================================================================== the gills: a stalk, and down both sides of it a fringe of red filaments, long at the root and short at the tip, as on a feather
for (s, k), (o, d, L, x, z) in GILL.items():
    a_, b_ = f'g{s}{k}a', f'g{s}{k}b'; e = 1 if s == 'R' else -1; sw = lambda t: V(0, 0, -1) * 60 * t * t + V(0, 1, 0) * (46, 30, -24)[k] * t * t      # it curves back
    P = lambda t: o + d * L * t + sw(t); w = lambda p, a_=a_, b_=b_, o=o, d=d, L=L: (lambda t: {a_: 1.0} if t <= 0 else {b_: 1.0} if t >= 1 else {a_: 1 - t, b_: t})(sstep(0.26, 0.58, float((p - o) @ d) / L))
    M.strand([P(-0.10), P(0.0), P(0.2), P(0.45), P(0.7), P(0.9), P(1.0)], [(56, 50), (52, 46), (40, 36), (31, 28), (22, 20), (13, 12), (4, 4)], w, lambda p, n, t, o=o, d=d, L=L: mixc(mixc(ROSE, RED, sstep(0.0, 0.22, float((p - o) @ d) / L)), REDL, 0.6 * sstep(0.6, 1.0, float((p - o) @ d) / L)), sec=[(0, 1, 1), (50, 1, 1), (100, 1.05, 1), (150, 1, 1), (200, 1, 1), (255, 0.95, 1), (308, 0.95, 1)], n=15, up=tuple(z), mat=SKIN, tag='stalk', ends=('open', 'point'), bev=0.12, lit=0.5)
    M.strand([P(-0.02) + (x * math.cos(a) * 60 + z * math.sin(a) * 54) for a in [i / 9 * TAU for i in range(9)]], (17, 20), a_, ROSE, sec=ngon(5, 90, (1, 1, 0, 0, 1)), n=12, close=True, up=lambda p, t, c=P(-0.02): p - c, mat=SKIN, tag='stalk', rigid=True, bev=0, lit=0.45)      # the cuff of skin it comes out of
    n = 19
    for j in range(n):
        t = 0.12 + 0.87 * j / (n - 1); c = P(t); dd = unit(P(min(1, t + 0.04)) - P(t - 0.04)); ln = 236 * (1 - 0.70 * t ** 1.25) * R.uniform(0.92, 1.08); r = lerp(38, 5, t)
        for sg in (1, -1):
            for row, (tz, dr) in enumerate(((0.10, 1.0), (-0.62, 0.82))):      # two rows to a side: the one lies flat, the other behind it
                f = unit(x * sg * math.cos(tz) + z * math.sin(tz) + dd * 0.62); g = unit(f - dd * 0.42 - z * 0.20); q = c + (x * sg * math.cos(tz) + z * math.sin(tz)) * r * 0.7 + dd * (0 if row == 0 else L * 0.022); l = ln * dr; col = mixc(RED, REDD, R.uniform(0.0, 0.5)) if row else mixc(RED, REDL, R.uniform(0.1, 0.8)); tip = mixc(CORAL, REDL, R.uniform(0, 0.7))
                M.clump([q, q + f * l * 0.45, q + f * l * 0.62 + g * l * 0.42], 33 - 15 * t, 8, w(c), lambda p, n_, t_, q=q, l=l, col=col, tip=tip: mixc(col, tip, sstep(0.45, 1.0, float(np.linalg.norm(p - q)) / l)), up=tuple(z), st=3, mat=GILL_, ridge=0.0, tag='gill', lit=0.75, dark=0.86, light=1.08, prof=lambda u: (0.72 + 0.28 * min(1, u / 0.4)) * (1 - max(0, (u - 0.45) / 0.55) ** 1.7))
print('%.1fs gills' % (time.time() - T0))

# ================================================================== four short legs, and hands with fingers that end in pads: it goes up walls with them
for n, (h, k, a, Y, X, F, G) in HAND.items():
    e = 1 if n[1] == 'R' else -1; r0, r1, r2 = G['r']; u_, l_, h_ = 'u' + n, 'l' + n, 'h' + n; b = bend(h, k, a); par = 's1' if n[0] == 'F' else 's8'; d1, d2 = unit(k - h), unit(a - k); OCT = [(10, 1, 1), (55, 0.96, 1), (100, 1.05, 1), (145, 0.98, 1), (190, 1, 1), (235, 0.95, 1), (280, 1, 0), (325, 0.95, 1)]
    legc = lambda p, nn, t: mixc(mixc(PALE, PALEL, 0.5 * sstep(0.0, 0.8, nn[1])), ROSE, 0.10 + 0.40 * sstep(-60, -300, p[1])) if nn[1] > -0.5 else mixc(PALE, ROSE, 0.5)
    M.strand([h - d1 * 90, h - d1 * 10, h + d1 * 46, lerp(h, k, 0.48), lerp(h, k, 0.78), k + d1 * 14], [(r0 * 1.10, r0 * 1.5), (r0 * 1.45, r0 * 1.62), (r0 * 1.34, r0 * 1.36), (r0 * 0.98, r0 * 0.98), (r0 * 0.80, r0 * 0.82), (r0 * 0.66, r0 * 0.7)], lambda p, h=h, d1=d1, par=par, u_=u_: (lambda t: {par: 1.0} if t <= 0 else {u_: 1.0} if t >= 1 else {par: 1 - t, u_: t})(sstep(-90, 40, float((p - h) @ d1))), legc, sec=OCT, n=13, up=tuple(b), mat=SKIN, tag='leg', ends=('round', 'round'), bev=0.12, lit=0.45)
    M.strand([k - d2 * 18, lerp(k, a, 0.16), lerp(k, a, 0.42), lerp(k, a, 0.78), a + d2 * 26], [(r1 * 0.92, r1 * 0.95), (r1 * 1.12, r1 * 1.1), (r1 * 1.08, r1 * 1.0), (r2 * 1.0, r2 * 0.95), (r2 * 0.94, r2 * 0.86)], l_, legc, sec=OCT, n=9, up=tuple(b), mat=SKIN, tag='leg', ends=('round', 'open'), rigid=True, bev=0.12, lit=0.45)
    M.hull(k + b * 8, (r1 * 0.86, r1 * 0.92, r1 * 0.80), l_, mixc(PALEL, ROSE, 0.22), axes=fr(h, a, b), k=20, jit=0.05, bev=0.08, mat=SKIN, tag='leg', lit=0.45)
    for j in range(3): c = lerp(k, a, 0.02 + 0.07 * j) ; M.strand([c + (cross(d2, b) * math.cos(q) * r1 * 1.1 + b * math.sin(q) * r1 * 1.08) for q in np.linspace(-0.3, math.pi + 0.3, 7)], [(3, 3), (10, 8), (12, 9), (12, 9), (12, 9), (10, 8), (3, 3)], l_, mixc(PALE, ROSE, 0.42), sec=[(0, 1, 1), (90, 1, 1), (180, 1, 1), (270, 0.5, 0)], n=11, up=lambda p, t, c=c: p - c, mat=SKIN, tag='fold', ends=('point', 'point'), bev=0, rigid=True, lit=0.45)
    # the hand
    pc = V(a[0], FLOOR + 46, a[2]) + Y * 40; M.hull(pc, (118, 104, 50), h_, lambda p, nn, t: mixc(PALE, ROSE, 0.42 if nn[1] > 0 else 0.75), axes=(tuple(X), tuple(Y), (0, 1, 0)), k=30, sq=0.86, jit=0.05, bev=0.07, mat=SKIN, tag='hand', lit=0.5)
    M.strand([a - d2 * 26, a + V(0, -34, 0) + Y * 6, pc + UP * 8 - Y * 10], [(r2 * 0.92, r2 * 0.86), (r2 * 0.98, r2 * 0.9), (r2 * 1.1, r2 * 0.7)], h_, legc, sec=OCT, n=5, up=tuple(Y), mat=SKIN, tag='hand', ends=('open', 'open'), rigid=True, bev=0.12, lit=0.45)
    for i, (o, d, L) in enumerate(F):
        fb = f'f{n}{i}'; q = lambda t, y=0.0, o=o, d=d, L=L: o + d * L * t + UP * y; c = mixc(PALE, ROSE, 0.40 + 0.08 * i)
        M.strand([pc + (o - pc) * 0.35 + UP * 26, o - d * 26 + UP * 14, o + UP * 5], [(20, 16), (30, 24), (33, 27)], h_, c, sec=HEX, n=5, up=(0, 1, 0), mat=SKIN, tag='hand', ends=('point', 'open'), rigid=True, bev=0, lit=0.5)
        M.strand([q(-0.12, 4), q(0.12, 10), q(0.42, 14), q(0.70, 4), q(0.92, -10)], [(34, 28), (34, 30), (27, 25), (25, 22), (30, 19)], fb, lambda p, nn, t, c=c, o=o, d=d, L=L: mixc(c, ROSEL, 0.5 * sstep(0.5, 1.0, float((p - o) @ d) / L)), sec=HEX, n=9, up=(0, 1, 0), mat=SKIN, tag='finger', ends=('open', 'round'), rigid=True, bev=0, lit=0.5)
        M.lathe([(0, 21), (20, 18), (37, 6), (39, -7), (30, -17), (0, -20)], q(0.97, -19), fb, lambda p, nn, t, o=o: mixc(ROSEL, CORAL, 0.55 if nn[1] < 0 else 0.12), axis=(0, 1, 0), ahead=tuple(d), seg=10, crease=40, mat=SKIN, tag='pad', lit=0.55)
print('%.1fs legs' % (time.time() - T0))

# ================================================================== the collar the old kings put on it: bronze, green in the grooves, and a little bell
def ringat(a, z, h): w, t, b = prof(-150); return V(math.cos(D(a)) * (w + h), math.sin(D(a)) * ((t if math.sin(D(a)) > 0 else b) + h), z)
NC_ = 26; CP = [(-108, 8), (-108, 34), (-122, 42), (-130, 30), (-172, 30), (-180, 42), (-194, 34), (-194, 8)]
M.loft([[ringat(i / NC_ * 360, z, h) for z, h in CP] for i in range(NC_ + 1)], 'collar', lambda p, n, t: mixc(mixc(BRZ, BRZL, 0.5 * max(0.0, float(n @ unit(V(p[0], p[1], 0))))), VERD, 0.55 if -174 < p[2] < -128 and abs(n[2]) < 0.4 and nz_(round(p[0] / 40) + round(p[1] / 40) * 7) > 0.45 else 0.1), hard=[1] * 8, C=[(0, 0, -150)] * (NC_ + 1), closed=False, mat=BRASS_, bev=0.12, tag='collar', rigid=True, lit=0.45)
for i in range(13):
    a = i / 13 * 360 + 90; p = ringat(a, -151, 31); o = unit(V(p[0], p[1], 0)); x = V(0, 0, 1); y = cross(o, x)
    if i % 2 == 0: M.hull(p + o * 3, (15, 15, 11), 'collar', mixc(BRZL, BRZ, 0.3), axes=(tuple(x), tuple(y), tuple(o)), k=14, jit=0.03, bev=0.1, mat=BRASS_, tag='collar', lit=0.5)
    else:                                                # a rune to each plate between
        for q in ([(-14, -16), (-14, 16)], [(-14, 14), (12, 4)], [(-14, 0), (12, -12)]) if i % 4 == 1 else ([(-12, -16), (0, 16)], [(0, 16), (12, -16)], [(-6, 0), (8, 0)]): M.strand([p + x * u * 0.8 + y * v + o * 3 for u, v in q], [(3, 3)] * 2, 'collar', BRZL, sec=ngon(4, 45), n=2, up=tuple(o), mat=BRASS_, tag='collar', ends=('point', 'point'), bev=0, rigid=True, lit=0.6)
for y0, sg in ((-246, 1),): M.strand([V(math.cos(a) * 22, y0 + math.sin(a) * 24, -118) for a in [i / 10 * TAU for i in range(10)]], (7, 7), 'collar', BRZL, sec=ngon(5, 90), n=12, close=True, up=lambda p, t: (0, 0, 1), mat=BRASS_, rigid=True, bev=0, tag='collar', lit=0.5)
M.strand([V(0, -268 + math.sin(a) * 20, -118 + math.cos(a) * 17) for a in [i / 9 * TAU for i in range(9)]], (6, 6), 'bell', BRZ, sec=ngon(5, 90), n=11, close=True, up=lambda p, t: (1, 0, 0), mat=BRASS_, rigid=True, bev=0, tag='bell', lit=0.5)
M.lathe([(0, 0), (22, -3), (42, -16), (52, -42), (60, -72), (78, -94), (82, -104), (72, -108), (56, -84), (40, -30), (0, -14)], BLL + V(0, 6, 0), 'bell', lambda p, n, t: mixc(mixc(BRZL, BRZ, 0.35), BRZD, 0.7 if n[1] < -0.4 else 0.0), axis=(0, 1, 0), ahead=(0, 0, 1), seg=16, crease=34, mat=BRASS_, tag='bell', lit=0.5); M.hull(BLL + V(0, -98, 0), (15, 17, 15), 'bell', BRZD, k=14, mat=BRASS_, tag='bell', lit=0.5, bev=0)
# a broken chain from the staple on its nape
for j, (dy, dz) in enumerate(((0, 0), (24, -34), (28, -78), (18, -122), (4, -164))): c = V(46 + 7 * j, 216 + dy - 4 * j, -196 + dz); x = unit(V(0.25, 0.1 if j % 2 else 0.9, 0.2)); d = unit(V(0.1, -0.15 * j, -1)); y = flat(x, d); M.strand([c + d * math.cos(a) * 31 + y * math.sin(a) * 18 for a in [i / 9 * TAU for i in range(9)]], (7.5, 7.5), 'collar' if j < 1 else stiff((0, 0, -230 - 40 * j)), mixc(BRZD, VERD, 0.3), sec=ngon(5, 90), n=11, close=True, up=lambda p, t, q=cross(d, y): q, mat=BRASS_, rigid=True, bev=0, tag='collar', lit=0.5)
print('%.1fs collar' % (time.time() - T0))

# ================================================================== what a thousand years under a dripping vault have left on its back, a lump to each bone, so that it can be knocked off
OUT = M.outside()
def spire(p, L, r, b, lean): p = V(p); n = 7; d = unit(V(lean[0], 1, lean[1])); M.strand([p - d * 40, p, p + d * L * 0.30, p + d * L * 0.62, p + d * L], [(r * 1.5, r * 1.4), (r * 1.16, r * 1.1), (r * 0.80, r * 0.78), (r * 0.50, r * 0.48), (r * 0.12, r * 0.12)], b, lambda q, nn, t, p=p, L=L: mixc(mixc(LIMED, LIME, sstep(-30, L * 0.35, q[1] - p[1])), LIMEL, 0.75 * sstep(L * 0.45, L * 0.95, q[1] - p[1])), sec=ngon(n, R.uniform(0, 90)), n=8, up=(0, 0, 1), mat=STONE_, tag='spire', ends=('open', 'round'), rigid=True, bev=0.12, wob=0.10, jag=0.05, lit=0.4)
for i in range(1, NS):
    b = 'k%d' % i; z = ZS[i]; big = (0.7, 1.0, 1.0, 0.86, 1.0, 0.8, 0.62, 0.44)[i - 1]; e = 1 if i % 2 else -1
    M.pad(OUT, at(90 + 8 * e, z, 0), (150 * big + 40, 120 * big + 24), 34, b, lambda p, n, t: mixc(LIME, LIMED, 0.55 * sstep(0.7, 0.1, n[1])), mat=STONE_, drape=260, out=(0, 1, 0), long=(0, 0, 1), tufts=0, rag=0.14, tag='crust', m=15, hang=0.0)
    for j, (dx, dz, L, r) in enumerate(((10 * e, 4, 300, 62), (-74 * e, -40, 178, 46), (84 * e, -58, 132, 38), (-46 * e, 74, 108, 34))[:4 if big > 0.8 else 3]): h = OUT.ray(V(dx * big, 700, z + dz), (0, -1, 0)); h and spire(h[0] + V(0, 10, 0), L * big * R.uniform(0.9, 1.12), r * (0.55 + 0.45 * big), b, (dx * 0.0022, -0.16 + dz * 0.0012))
for x, z, L, r in ((26, 116, 74, 22), (-52, 90, 58, 19), (70, 64, 46, 16)): h = HS.ray(V(x, 600, z), (0, -1, 0)); h and spire(h[0] + V(0, 6, 0), L, r, 'head', (x * 0.002, -0.2))
# ---- nightshade: two vines round it, leaves, black berries, a few flowers. Few, so that it stays white
AX = Axis([V(0, 0, z) for z in np.linspace(-420, -2000, 9)], [(prof(z)[0] + 16, (prof(z)[1] + prof(z)[2]) / 2 + 16) for z in np.linspace(-420, -2000, 9)], ref=(0, 1, 0))
def leaf(p, o, d, L, b): x = unit(cross(d, o)); M.clump([p, p + d * L * 0.5 + o * L * 0.16, p + d * L + o * L * 0.02], L * 0.62, 6, b, one_(LEAFC, LEAFL), up=tuple(o), st=4, mat=LEAF, ridge=0.0, tag='leaf', under=True, lit=0.55, prof=lambda t: math.sin(min(1.0, t * 1.02 + 0.06) * math.pi) ** 0.75)
one_ = lambda a, b: mixc(a, b, R.uniform(0, 1))
for a0, tr, t0, t1, r in ((0.6, 1.35, 0.02, 0.96, 19), (3.5, -1.15, 0.10, 0.90, 15)):
    P = AX.wind(a0, tr, t0, t1, n=26, lift=lambda u: 13 + 5 * math.sin(u * 19), wave=0.10); M.strand(P, [(r * (0.55 + 0.45 * math.sin(math.pi * (i + 0.6) / 26.2)), r * 0.9 * (0.55 + 0.45 * math.sin(math.pi * (i + 0.6) / 26.2))) for i in range(26)], wz, lambda p, n, t: mixc(VINE, VINEL, 0.5 * max(0.0, n[1])), sec=ngon(5, 90, (1, 1, 0, 0, 1)), n=64, up=AX.out, mat=ROOT, tag='vine', ends=('point', 'point'), twist=1.5, bev=0, lit=0.4)
    for i in range(2, 25):
        p = P[i]; o = AX.out(p); d = unit(P[i] - P[i - 1]); x = cross(o, d) * (1 if i % 2 else -1); b = stiff(p)
        if o[1] < -0.55: continue
        leaf(p + o * 6, unit(o + x * 0.35), unit(x + d * 0.5 + o * 0.25), R.uniform(74, 104), b)
        if i % 4 == 1:
            for j in range(3): c = p + o * (26 + 6 * j) - x * (26 + 16 * (j % 2)) + d * (j - 1) * 30; M.hull(c, (20, 20, 20), b, lambda q, n, t: mixc(BERRY, BERRYL, 0.6 * sstep(0.55, 0.95, float(n @ unit(V(0.3, 0.85, 0.3))))), k=14, jit=0.02, bev=0, mat=PLAIN, tag='berry', lit=0.6)
        if i % 7 == 3:
            c = p + o * 22 - x * 34; y0 = flat(d, o); x0 = cross(y0, o)
            for j in range(5): q = j / 5 * TAU; f = y0 * math.cos(q) + x0 * math.sin(q); M.clump([c, c + f * 26 + o * 10, c + f * 50 + o * 2], 27, 5, b, one_(BLOOM, mixc(BLOOM, PALEL, 0.4)), up=tuple(o), st=3, mat=PETAL, ridge=0.0, tag='flower', under=True, lit=0.7)
            M.strand([c, c + o * 22], [(8, 8), (3, 3)], b, YOLK, sec=ngon(5, 90), n=2, mat=PLAIN, tag='flower', rigid=True, bev=0, lit=0.8)
print('%.1fs what grows on it' % (time.time() - T0))

gone = M.finish(reach=330.0, floor=0.30, tint=(0.70, 0.52, 0.62)); print('buried', gone, '%.1fs' % (time.time() - T0)); M.report()
here = os.path.dirname(os.path.abspath(__file__)); num = lambda v: [round(float(x), 2) for x in v]
M.export(os.path.join(here, '../../public/beh_levi.json'), points={})
P_ = dict(FLOOR=FLOOR, HZ=HZ, JAW=num(JAW), SNOUT=[0, 40, 822], prof=[[z, *prof(z)] for z in ZK], gillL=[g[2] for g in GR], eye=EYE, legs={q: dict(h=num(LEG[q]['h']), k=num(LEG[q]['k']), a=num(LEG[q]['a'])) for q in 'FB'})
open(os.path.join(here, '../../src/levi_rig.js'), 'w').write('// (NOTES 505) The Leviathan\'s bones as it was carved: written by tools/blender/beh_levi.py together with public/beh_levi.json, and not by hand.\n// BONES: their names, in the skin\'s order. BIND: for each its x, y and z axis and where it is. P: measures, in its own units\nexport const BONES = ' + json.dumps(BN) + ';\nexport const BIND = ' + json.dumps([num(np.concatenate(f)) for f in BF], separators=(',', ':')) + ';\nexport const P = ' + json.dumps(P_, separators=(',', ':')) + ';\n'); print('%.1fs done' % (time.time() - T0))
