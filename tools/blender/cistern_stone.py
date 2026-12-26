# (NOTES 505) What is carved for the Drowned Cistern (level 20): python3 cistern_stone.py OUTDIR. The same hand as hold_men.py; pale stone gone green at the water.
# One file, a bone to a piece: up, down, side: the heads the pillars stand on, one the right way up, one on its hat, one on its ear. crest: the kings' beast, curled up, on a round stone.
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import stone; from stone import *
import hold_men; from hold_men import block

OUT = sys.argv[1] if len(sys.argv) > 1 else '.'
PALE = [hexc(0xcfc6ae), hexc(0xc0b69c), hexc(0xdcd4be), hexc(0xb0a68c)]; SLIME = hexc(0x5c7c5c); stone.GOLD[:] = [hexc(0xb88a3c), hexc(0x9a7030), hexc(0xd8ac58)]; stone.DEEP[:] = hexc(0x5c5c4c); stone.EYE[:] = hexc(0x2c2c26); Mason.pal = PALE
M = Mason('cis', ['up', 'down', 'side', 'crest'], grain=12.0, seed=205); st = M.st; q = lambda i, d=0.0: mixc(st(i), stone.DEEP, d); f = Fr()
def foot(top=640):      # what a head stands on, and what is laid on it to carry the pillar
    M.lathe([(0, 34), (452, 34), (470, 20), (470, -60)], f(0, 0, 0), M.bone, q(3, 0.25), seg=16, mat=STONE, tag='foot'); M.lathe([(0, top + 66), (262, top + 66), (286, top + 50), (290, top + 18), (268, top), (0, top)], f(0, 0, 0), M.bone, st(2), seg=16, mat=STONE, tag='foot'); M.lathe([(270, top + 4), (276, top - 12), (258, top - 26), (150, top - 26)], f(0, 0, 0), M.bone, stone.GOLD[0], seg=16, mat=BRASS, tag='brass')
def mane(g, k, n=7, L=1.0):      # the hair on the back of its head, in locks to its neck
    for i in range(n):
        u = (i - (n - 1) / 2) / ((n - 1) / 2); a = math.pi + u * 1.25; s, c = math.sin(a), math.cos(a); M.lock(g.L([(s * 60, 58, c * 60 - 6), (s * 86, 26, c * 90 - 8), (s * 90, -20, c * 94 - 8), (s * 74, -58 - 14 * L * (i % 2), c * 80 - 6)]), [40 * k, 50 * k, 48 * k, 26 * k], 24 * k, M.bone, st(i), up=g.d(s, 0.1, c), ridges=3, st=7, mat=STONE, groove=0.5, tag='hair', dark=0.6)
# ---- the right way up: he has the whole of it on his head, and his cheeks are full of wind
M.bone = 'up'; foot(); g = f.at(0, 352, 18, 4.55); M.head(g, beard=0, look=0, stache=1.0); mane(g, g.k)
for e in (-1, 1): M.hull(g(e * 58, -34, 54), (44 * g.k, 34 * g.k, 40 * g.k), 'up', st(2), axes=(g.d(1, 0, -0.5 * e), g.d(0, 1, 0), g.d(0.5 * e, 0, 1)), k=22, jit=0.04, bev=0.12, mat=STONE, tag='cheek')
for i in range(9): u = (i - 4) / 4; M.lock(g.L([(u * 64, -44 - 6 * (1 - abs(u)), 70 - 42 * u * u), (u * 84, -62, 92 - 48 * u * u), (u * 108, -72 + 4 * (i % 2), 104 - 60 * u * u)]), [26 * g.k, 34 * g.k, 14 * g.k], 20 * g.k, 'up', st(i), up=g.d(u * 0.5, 0.6, 1), ridges=3, st=6, mat=STONE, tag='beard', dark=0.6)
# ---- on his hat: he was put in the wrong way up, and has not got over it
M.bone = 'down'; foot(); g = f.at(0, 296, 18, 4.5, 0, 0, math.pi); M.head(g, beard=96, look=1, wide=1.15, stache=0.94, over=14, locks=5); mane(g, g.k, L=0)
# ---- on his ear, asleep
M.bone = 'side'; foot(); g = f.at(-24, 330, 14, 4.0, 0, 0, math.pi / 2 + 0.06); M.head(g, beard=74, look=3, wide=0.9, stache=0.96, over=6, locks=5); mane(g, g.k, L=1.4)
M.lathe([(318, -20), (318, -170), (300, -214), (226, -246), (196, -262), (0, -262)], g(0, 0, -8), 'side', q(1, 0.1), axis=tuple(g.d(0, 1, 0)), ahead=tuple(g.d(0, 0, 1)), seg=16, mat=STONE, tag='neck'); M.lathe([(168, -260), (160, -278), (128, -278), (120, -260)], g(0, 0, -8), 'side', stone.GOLD[0], axis=tuple(g.d(0, 1, 0)), ahead=tuple(g.d(0, 0, 1)), seg=16, mat=BRASS, tag='brass')
# in his nightcap
_u = V(*g.d(0, 1, 0)); _o = V(*g(0, 0, -6)); _c = lambda y, dx=0, dy=0, dz=0: _o + _u * y + V(dx, dy, dz)
M.hull(tuple(_c(84)), (322, 226, 322), 'side', st(2), axes=(g.d(1, 0, 0), g.d(0, 1, 0), g.d(0, 0, 1)), k=46, jit=0.03, bev=0.10, mat=STONE, tag='cap'); M.lathe([(310, 112), (346, 102), (356, 74), (346, 46), (300, 34)], tuple(_o), 'side', q(0, 0.05), axis=tuple(_u), ahead=tuple(g.d(0, 0, 1)), seg=16, mat=STONE, tag='cap')
M.strand([_c(236, 0, 10, 0), _c(300, 0, -4, 6), _c(344, 4, -96, 30), _c(330, 4, -206, 60), _c(314, 0, -262, 70)], [(190, 190), (132, 132), (78, 78), (46, 46), (22, 22)], 'side', st(1), sec=ngon(7, 10), n=13, up=(0, 0, 1), mat=STONE, tag='cap', rigid=True, bev=0.1, ends=('open', 'round')); M.hull(tuple(_c(314, 0, -286, 74)), (46, 44, 46), 'side', stone.GOLD[0], k=22, jit=0.05, mat=BRASS, tag='tassel', bev=0.1)
# ---- the crest: a round stone, and the kings' beast curled up on it with its tail to its nose
M.bone = 'crest'; M.lathe([(0, -8), (700, -8), (726, 26), (790, 34), (812, 12), (812, -80)], (0, 0, 0), 'crest', q(3, 0.12), axis=(0, 0, 1), ahead=(0, 1, 0), seg=32, mat=STONE, tag='round'); M.lathe([(738, 38), (752, 52), (776, 52), (790, 36)], (0, 0, 0), 'crest', stone.GOLD[0], axis=(0, 0, 1), ahead=(0, 1, 0), seg=32, mat=BRASS, tag='brass')
P = lambda a, r=430, z=40: V(math.sin(a) * r, math.cos(a) * r, z); A = np.linspace(-0.62, -5.55, 13); W = [(150, 118), (176, 140), (186, 148), (188, 150), (184, 146), (172, 138), (152, 122), (126, 104), (100, 86), (76, 68), (54, 50), (34, 34), (12, 14)]
i0 = M.strand([P(a) for a in A], W, 'crest', st(2), sec=[(0, 1, 1), (45, 0.98, 1), (90, 1.05, 1), (135, 0.98, 1), (180, 1, 1), (270, 0.5, 0)], n=34, up=(0, 0, 1), mat=STONE, tag='beast', ends=('round', 'point'), rigid=True, bev=0.12)
for i, a in enumerate(np.linspace(-0.95, -3.1, 12)): M.strand([P(a, 430 - r_, z_) for r_, z_ in ((-170, 70), (-100, 158), (0, 196), (100, 158), (168, 70))], [(5, 4), (17, 12), (20, 14), (17, 12), (5, 4)], 'crest', q(i, 0.04), sec=KEEL, n=9, up=(0, 0, 1), mat=STONE, tag='rib', ends=('point', 'point'), rigid=True, bev=0)
rows = [[P(a, r_, 74 + 6 * (j % 2)) for j, a in enumerate(np.linspace(-3.0, -5.5, 24))] for r_ in (500, 610)]; M.sheet(rows, (0, 0, 1), 22, 'crest', stone.GOLD[1], hard=[1] * 24, mat=BRASS, tag='fin', rigid=True, bev=0)
hd = Fr(P(-0.40, 392, 96), 1.0); hd.m = np.array([[1, 0, 0], [0, 1, 0], [0, 0, 1]], float)      # its head, seen from above, looking to the middle of the stone and down
ax = unit(V(0.34, -1, 0)); sx = V(ax[1], -ax[0], 0) * -1; H_ = lambda x, y, z: hd.o + sx * x + ax * y + V(0, 0, z)
M.loft([[H_(x * w, y, z * h) for x, z in ((1, 0), (0.92, 0.55), (0.5, 0.95), (0, 1.02), (-0.5, 0.95), (-0.92, 0.55), (-1, 0))] for y, w, h in ((-150, 120, 96), (-90, 168, 118), (0, 196, 124), (90, 178, 108), (170, 132, 84), (216, 70, 54), (232, 22, 24))], 'crest', st(2), hard=[0, 1, 1, 0, 1, 1, 0], C=[H_(0, y, -40) for y in (-150, -90, 0, 90, 170, 216, 232)], closed=False, mat=STONE, rigid=True, tag='beast', bev=0.12)
for e in (-1, 1):
    M.strand([H_(e * x, y, z) for x, y, z in ((196, -40, 40), (186, 70, 58), (142, 160, 56), (70, 214, 48), (0, 230, 44))], (11, 11), 'crest', stone.DEEP, sec=ngon(5, 90), n=11, up=(0, 0, 1), mat=STONE, tag='mouth', rigid=True, bev=0, ends=('point', 'round')); M.hull(H_(e * 122, 96, 92), (24, 24, 18), 'crest', stone.GOLD[2], k=14, jit=0.03, mat=BRASS, tag='eye', bev=0.1); M.hull(H_(e * 34, 190, 72), (10, 13, 8), 'crest', stone.EYE, k=9, mat=PLAIN, tag='eye', bev=0)
    for k, (an, L) in enumerate(((0.42, 300), (0.98, 330), (1.56, 280))):      # the gills
        d = sx * e * math.sin(an) - ax * math.cos(an); o = H_(e * (110 + 34 * k), -110 + 36 * k, 60); M.clump([o, o + d * L * 0.5 + V(0, 0, 40), o + d * L + V(0, 0, 14)], 92, 36, 'crest', stone.GOLD[k % 2], up=(0, 0, 1), st=5, mat=BRASS, ridge=0.0, tag='gill', under=False, prof=lambda t: math.sin(min(1, 0.12 + t * 0.95) * math.pi) ** 0.7)
        for j in range(5):
            for s in (-1, 1): p = o + d * L * (0.2 + 0.14 * j) + V(0, 0, 34); x = V(-d[1], d[0], 0) * s; M.bar(f, [tuple(p + x * 4), tuple(p + x * 40 + d * 34 - V(0, 0, 10))], (5, 5), stone.GOLD[2], mat=BRASS, sec=ngon(4, 45), n=2, up=(0, 0, 1), tag='gill', ends=('round', 'point'))
for a, s in ((-1.16, 1), (-1.3, -1), (-3.05, 1), (-3.2, -1)):      # its hands and feet
    o = P(a, 430 + s * 150, 60); d = unit(V(math.sin(a), math.cos(a), 0)) * s; t = V(-math.cos(a), math.sin(a), 0) * -1; w = o + d * 96 + t * 50; M.strand([o - d * 40, o + d * 50 + t * 6, w], [(52, 46), (42, 38), (34, 28)], 'crest', st(1), sec=HEX, n=6, up=(0, 0, 1), mat=STONE, tag='leg', rigid=True, bev=0.1, ends=('open', 'round')); [M.strand([w, w + unit(d * math.cos(b) + t * math.sin(b)) * 74], [(17, 15), (13, 11)], 'crest', st(2), sec=ngon(6), n=3, up=(0, 0, 1), mat=STONE, tag='leg', rigid=True, bev=0, ends=('open', 'round')) for b in (-0.5, 0.05, 0.6, 1.15)]
for i, (x, y, r) in enumerate(((0, -40, 150),)): M.lathe([(0, 60), (44, 62), (92, 40), (120, 8)], (x, y, 10), 'crest', stone.GOLD[0], axis=(0, 0, 1), ahead=(0, 1, 0), seg=14, mat=BRASS, tag='bell'); M.lathe([(r - 14, 6), (r - 8, 22), (r + 8, 22), (r + 14, 6)], (x, y, 0), 'crest', stone.GOLD[2], axis=(0, 0, 1), ahead=(0, 1, 0), seg=20, mat=BRASS, tag='bell')
def wet(P_, N, C): return C
M.finish(reach=300, floor=0.52, tint=(0.62, 0.66, 0.62), power=0.95); M.report()
for i, p in enumerate(M.P):      # green where the water stands, for the heads
    if M.W[i] != {'crest': 1.0}: M.C[i] = mixc(V(M.C[i]), SLIME * float(np.mean(M.C[i])) * 1.5, 0.62 * sstep(150, 20, p[1]))
M.export(os.path.join(OUT, 'beh_cis.json'))
