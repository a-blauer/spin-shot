# (NOTES 522) What is carved for Thistlekeep (levels 1 to 5): python3 castle_men.py OUTDIR. The same hand as hold_men.py, in the castle's own cream stone.
# One file (beh_vale.json), a bone to a piece: axe: the king who held it, his hands on the end of a great axe that stands on its head; built: the king who built it, its
# tower in his arm and his hammer in his hand; mail: a suit of steel with nobody in it, leaning on its halberd.
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import stone; from stone import *
from hold_men import cloak, cape, medal, block

OUT = sys.argv[1] if len(sys.argv) > 1 else '.'
Mason.pal = [hexc(0xd8ceb4), hexc(0xccc0a4), hexc(0xe4dac2), hexc(0xbeb296)]; stone.DEEP[:] = hexc(0x6e6250); stone.GOLD[:] = [hexc(0xc89a44), hexc(0xb08438), hexc(0xe0b45c)]
M = Mason('vale', ['axe', 'built', 'mail'], grain=6.0, seed=522); st = M.st; q = lambda i, d=0.0: mixc(st(i), stone.DEEP, d); GAP = 1500
def thistle(f, s=1.0, c=None):      # cut on a round boss: what the castle is called after
    k = f.k; c = st(2) if c is None else c; M.hull(f(0, -10 * s, 3), (15 * s * k, 14 * s * k, 8 * s * k), M.bone, c, axes=(f.d(1, 0, 0), f.d(0, 1, 0), f.d(0, 0, 1)), k=14, mat=STONE, tag='thistle', jit=0.05)
    for i in range(5): u = (i - 2) / 2; M.bar(f, [(u * 7 * s, 0, 4), (u * 13 * s, 14 * s, 6), (u * 21 * s, (30 - 5 * abs(u)) * s, 5)], [(4 * s, 4), (5 * s, 5), (2 * s, 2)], c, sec=KEEL, n=4, up=(0, 0, 1), ends=('open', 'point'), tag='thistle')
    M.bar(f, [(0, -22 * s, 3), (0, -46 * s, 3)], (3.4 * s, 4), c, sec=KEEL, n=2, up=(0, 0, 1), tag='thistle')
    for e in (-1, 1): M.bar(f, [(0, -40 * s, 3), (e * 15 * s, -30 * s, 5), (e * 26 * s, -12 * s, 3)], [(4 * s, 4), (6 * s, 5), (1, 1)], c, sec=KEEL, n=5, up=(0, 0, 1), ends=('open', 'point'), tag='thistle')
def plinth(f, r=118, H=100):     # squared: a foot, a dado with a shield on each side, a cap with its edge rolled
    for z0, z1, a, b_, c in ((0, 24, r + 22, r + 22, q(3, 0.2)), (24, 36, r + 18, r + 6, q(1)), (36, H - 16, r, r, st(1)), (H - 16, H - 6, r + 4, r + 16, q(2)), (H - 6, H + 4, r + 16, r + 10, q(0))):
        M.loft([[f(x * a, z0, z * a) for x, z in ((1, 0.93), (0.93, 1), (-0.93, 1), (-1, 0.93), (-1, -0.93), (-0.93, -1), (0.93, -1), (1, -0.93))], [f(x * b_, z1, z * b_) for x, z in ((1, 0.93), (0.93, 1), (-0.93, 1), (-1, 0.93), (-1, -0.93), (-0.93, -1), (0.93, -1), (1, -0.93))]], M.bone, c, hard=[1] * 8, mat=STONE, bev=0.08, rigid=True, tag='plinth')
    M.shard(f.L([(x * (r + 10), H + 4, z * (r + 10)) for x, z in ((1, 0.93), (0.93, 1), (-0.93, 1), (-1, 0.93), (-1, -0.93), (-0.93, -1), (0.93, -1), (1, -0.93))]), f.d(0, 1, 0), 8, M.bone, st(0), mat=STONE, tag='plinth', bev=4)
    for a in range(4):
        g = f.at(0, 0, 0, 1.0, a * math.pi / 2).at(0, H * 0.52, r + 1); w, h = r * 0.62, H * 0.27; M.bar(g, [(-w, -h, 0), (w, -h, 0), (w, h, 0), (-w, h, 0)], (5, 5), q(2), sec=BLOCK, n=17, close=True, up=(0, 0, 1), tag='panel')
        if a % 2 == 0: thistle(g.at(0, 2, 0), 0.42, stone.GOLD[0])
        else:
            for i in range(5):
                for (x0, y0, x1, y1) in ([(-7, -11, -7, 11), (-7, 11, 7, 4), (7, 4, -7, -2)], [(-6, -11, -6, 11), (6, -11, 6, 11), (-6, 4, 6, -4)], [(0, -11, 0, 11), (0, 11, 8, 4), (0, 11, -8, 4)], [(-5, -11, -5, 11), (-5, 11, 7, 6), (-5, 3, 7, -2)], [(-6, -11, 0, 11), (0, 11, 6, -11), (-3, -1, 3, -1)])[(i + a) % 5]: M.bar(g.at((i - 2) * 27, 0, 0), [(x0, y0, 1), (x1, y1, 1)], (2.4, 3), q(3, 0.55), sec=BLOCK, n=2, up=(0, 0, 1), tag='rune')
def mane(g, k, n=9, L=1.0):      # the hair at the back of his head, in locks down to his collar
    for i in range(n):
        u = (i - (n - 1) / 2) / ((n - 1) / 2); a = math.pi + u * 1.5; x, c = math.sin(a), math.cos(a); M.lock(g.L([(x * 60, 50, c * 62 - 4), (x * 84, 16, c * 88 - 8), (x * 92, -30, c * 98 - 10), (x * 78, -76 - 18 * L * (i % 2), c * 92 - 10)]), [34 * k, 42 * k, 40 * k, 20 * k], 22 * k, M.bone, st(i), up=g.d(x, 0.1, c), ridges=3, st=7, mat=STONE, groove=0.5, tag='hair', dark=0.6)
def dome(c, ax, r, h, col, ahead=(0, 0, 1), seg=12, sx=1.0, sz=1.0, rim=3.0): M.lathe([(0, h), (r * 0.42, h * 0.9), (r * 0.78, h * 0.6), (r * 0.98, h * 0.14), (r * 1.03, -rim), (r * 0.9, -rim * 1.6)], c, M.bone, col, axis=ax, ahead=ahead, seg=seg, sx=sx, sz=sz, mat=BRASS, tag='plate', crease=34)
def shoes(b, x=52, z=112):
    for e in (-1, 1): M.bar(b, [(e * x, 16, z - 34), (e * (x + 5), 10, z + 4), (e * (x + 8), 4, z + 34)], [(30, 24), (34, 26), (25, 18)], q(3, 0.2), n=6, ends=('open', 'round'), up=(0, 1, 0.2), bev=0.13, tag='shoe')
def clasp(h, e, n=4):     # a hand laid over the other: h its middle, its fingers going down over the edge in front
    M.hull(h(0, 4, -6), (34 * h.k, 17 * h.k, 28 * h.k), M.bone, st(0), axes=(h.d(1, 0, 0), h.d(0, 1, 0), h.d(0, 0, 1)), k=16, mat=STONE, tag='hand', jit=0.05, bev=0.12, sq=0.8)
    for i in range(n): x = (i - (n - 1) / 2) * 16; M.bar(h, [(x, 10, 6), (x * 1.04, 8, 26), (x * 1.02, -10, 35), (x, -27, 31)], [(8.6, 9), (9, 10), (8.6, 9), (7, 7)], st(i), sec=ngon(6), n=6, ends=('open', 'round'), up=(0, 0.6, 1), tag='finger')
    M.bar(h, [(-e * 28, 6, -8), (-e * 40, 2, 10), (-e * 38, -12, 22)], [(10, 10), (10, 10), (7, 7)], st(2), sec=ngon(6), n=4, ends=('open', 'round'), up=(0, 0.6, 1), tag='finger')

# ---------------------------------------------------------------- the king who held it
M.bone = 'axe'; f0 = Fr((0, 0, 0)); plinth(f0); b = f0.at(0, 102, -10)
M.robe(b, [(0, 168, 140, 0.085), (34, 164, 138, 0.08), (130, 146, 124, 0.06), (214, 134, 108, 0.035), (262, 140, 112, 0.02), (322, 146, 108, 0.01), (366, 128, 92, 0.0), (396, 84, 66, 0.0), (418, 56, 50, 0.0)], k=20)
cloak(M, b, [(-2, 196, 162), (110, 180, 148), (230, 170, 136), (330, 164, 124), (386, 122, 96)], 1.3, TAU - 1.3, k=13, fold=0.055); shoes(b)
cape(M, b, [(296, 182, 142), (344, 168, 128), (384, 124, 98), (412, 72, 66)], brass=False)
for e in (-1, 1): M.lathe([(0, 13), (12, 11), (23, 5), (26, -2)], b(e * 92, 352, 112), M.bone, stone.GOLD[0], axis=b.d(e * 0.35, 0.3, 1), ahead=b.d(0, 1, 0), seg=10, mat=BRASS, tag='brass')
M.bar(b, [(-92, 350, 116), (-48, 326, 132), (0, 318, 138), (48, 326, 132), (92, 350, 116)], (6, 6), stone.GOLD[1], sec=BLOCK, n=11, mat=BRASS, tag='brass'); M.belt(b, 222, 138, 114, 26)
g = b.at(0, 446, 30, 1.2); M.head(g, beard=212, look=0, wide=1.14, over=26, locks=6, stache=1.14, braid=1); mane(g, g.k); M.hat(g, h=182, lean=0.16, crown=1, k=9)
# the axe, on its head: two great blades low before him, the haft up to his hands
a = b.at(0, 0, 196); top = 268; M.bar(a, [(0, 64, 0), (0, 160, 0), (0, top, 0)], (12, 12), q(3, 0.4), sec=ngon(8), n=5, ends=('open', 'round'), tag='haft')
for y in (150, 200, top - 8): M.lathe([(9, 9), (16, 8), (18, 3), (18, -3), (16, -8), (9, -9)], a(0, y, 0), M.bone, stone.GOLD[0], axis=a.d(0, 1, 0), ahead=a.d(0, 0, 1), seg=10, mat=BRASS, tag='brass')
M.hull(a(0, 62, 0), (26, 52, 21), M.bone, st(1), axes=(a.d(1, 0, 0), a.d(0, 1, 0), a.d(0, 0, 1)), k=20, mat=STONE, tag='axe', jit=0.03, sq=0.8); M.lathe([(0, 20), (12, 14), (17, 0), (12, -12)], a(0, 6, 0), M.bone, stone.GOLD[2], axis=a.d(0, -1, 0), ahead=a.d(0, 0, 1), seg=8, mat=BRASS, tag='brass')
for e in (-1, 1):
    P = [(14, 88), (44, 92), (82, 118), (112, 128), (128, 96), (134, 62), (128, 28), (112, -4), (82, 6), (44, 32), (14, 36)]
    for z in (1, -1): M.shard(a.L([(e * x, y, z * (12 if x < 100 else 2)) for x, y in P]), a.d(0, 0, z), 12, M.bone, st(2), ridge=a.L([(e * 38, 62, z * 20), (e * 98, 62, z * 14)]), mat=STONE, tag='axe', bev=3)
    M.bar(a, [(e * 111, 126, 0), (e * 129, 95, 0), (e * 135, 62, 0), (e * 129, 29, 0), (e * 111, -2, 0)], (8, 8), stone.GOLD[2], sec=ngon(6), n=7, ends=('point', 'point'), up=(0, 0, 1), mat=BRASS, tag='brass')
thistle(a.at(0, 66, 20), 0.62, stone.GOLD[0])
for e in (-1, 1):
    up_ = 0 if e < 0 else 20; M.sleeve(b, [(e * 134, 344, 4), (e * 196, 262, 74), (e * 86, 270 + up_, 158)], (52, 49, 41, 46)); clasp(a.at(e * 4, top + 6 + up_, 0, 1.0, -e * 0.3), e)

# ---------------------------------------------------------------- the king who built it
M.bone = 'built'; f0 = Fr((GAP, 0, 0)); plinth(f0); b = f0.at(0, 102, -10)
M.robe(b, [(0, 172, 142, 0.085), (34, 168, 140, 0.08), (130, 152, 128, 0.06), (214, 142, 116, 0.035), (262, 148, 120, 0.02), (322, 150, 110, 0.01), (366, 130, 92, 0.0), (396, 84, 66, 0.0), (418, 56, 50, 0.0)], k=22)
cloak(M, b, [(-2, 198, 162), (110, 184, 150), (230, 174, 138), (330, 166, 124), (386, 124, 96)], 1.4, TAU - 1.4, k=12, fold=0.055, hem=True); shoes(b, 56)
cape(M, b, [(306, 180, 140), (350, 166, 126), (386, 122, 96), (412, 72, 66)], brass=True); M.belt(b, 226, 146, 120, 28); M.buckle(b.at(0, 226, 124), 0.95)
# his apron: a builder's, with a pocket and what is in it
M.shard(b.L([(-60, 206, 128), (60, 206, 128), (74, 120, 142), (66, 44, 148), (0, 30, 152), (-66, 44, 148), (-74, 120, 142)]), b.d(0, 0.1, 1), 12, M.bone, q(2), dome=9, mat=STONE, tag='apron', bev=4); M.shard(b.L([(-34, 128, 156), (34, 128, 156), (32, 82, 160), (0, 74, 161), (-32, 82, 160)]), b.d(0, 0.1, 1), 9, M.bone, st(0), dome=5, mat=STONE, tag='apron', bev=3)
M.bar(b, [(-14, 122, 162), (-18, 168, 160)], (4.5, 5), q(3, 0.35), sec=ngon(6), n=2, ends=('open', 'round'), tag='haft'); M.bar(b, [(10, 122, 162), (13, 156, 160), (20, 176, 159)], (4, 4), stone.GOLD[0], sec=ngon(6), n=3, ends=('open', 'point'), mat=BRASS, tag='brass')
g = b.at(0, 446, 30, 1.2); M.head(g, beard=168, look=2, wide=1.3, over=30, locks=7, stache=1.05); mane(g, g.k, 8, 0.4); M.hat(g, h=150, lean=0.62, crown=1, k=9, side=0.4, up=40)
# the tower, in the crook of his left arm: a gnome's hat on it, like all of them
t = b.at(-128, 196, 150, 1.0, 0.0, 0.05, 0.10); n = 14
M.lathe([(0, 176), (44, 176), (50, 170), (50, 142), (42, 134), (40, 40), (47, 14), (50, 0), (0, 0)], t(0, 0, 0), M.bone, st(2), axis=t.d(0, 1, 0), ahead=t.d(0, 0, 1), seg=n, mat=STONE, tag='tower'); M.lathe([(0, 292), (10, 262), (24, 226), (42, 196), (62, 176), (60, 168), (40, 170)], t(0, 0, 0), M.bone, stone.GOLD[0], axis=t.d(0, 1, 0), ahead=t.d(0, 0, 1), seg=n, mat=BRASS, tag='brass'); M.hull(t(0, 296, 0), (9, 9, 9), M.bone, stone.GOLD[2], k=10, mat=BRASS, tag='brass', jit=0.04)
for j in range(9): a_ = j / 9 * TAU; M.hull(t(math.sin(a_) * 48, 156, math.cos(a_) * 48), (6, 9, 6), M.bone, st(0), k=8, mat=STONE, tag='tower', jit=0.02, sq=0.5, bev=0.05)
for a_, y in ((0.5, 96), (-0.5, 62), (1.2, 40)): h_ = t.at(math.sin(a_) * 41, y, math.cos(a_) * 41, 1.0, a_); M.shard(h_.L([(-7, -13, 0), (7, -13, 0), (7, 5, 0), (0, 13, 0), (-7, 5, 0)]), h_.d(0, 0, 1), 4, M.bone, q(3, 0.7), mat=STONE, tag='tower', bev=1.2)
M.sleeve(b, [(-138, 346, 0), (-216, 240, 36), (-196, 196, 128)], (54, 52, 44, 50)); M.hull(b(-160, 184, 168), (40, 22, 36), M.bone, st(0), k=16, mat=STONE, tag='hand', jit=0.05, sq=0.78)
for i in range(4): u = -0.9 + i * 0.44; M.bar(t, [(math.sin(u) * 30, -14, 26 + math.cos(u) * 20), (math.sin(u) * 50, -4, math.cos(u) * 58), (math.sin(u) * 47, 24, math.cos(u) * 56)], [(9, 9), (10, 10), (7, 7)], st(i), sec=ngon(6), n=5, ends=('open', 'round'), tag='finger')
# his hammer, hanging in his right hand
M.sleeve(b, [(138, 346, 0), (212, 258, 6), (214, 186, 56)], (54, 50, 44, 50)); h = b.at(216, 158, 74, 1.0, 0.2, 0.18); M.fist(h, 12); M.bar(h, [(0, 84, 0), (0, 0, 0), (0, -96, 0)], (11, 12), q(3, 0.4), sec=ngon(8), n=4, ends=('round', 'open'), tag='haft'); block(M, h, (-34, -142, -52), (34, -90, 52), st(2), 7, 'hammer')
for z in (-44, 44): block(M, h, (-38, -146, z - 8), (38, -86, z + 8), stone.GOLD[0], 4, 'brass', BRASS)
M.lathe([(0, 16), (12, 12), (16, 2), (12, -8)], h(0, 88, 0), M.bone, stone.GOLD[2], axis=h.d(0, 1, 0), ahead=h.d(0, 0, 1), seg=8, mat=BRASS, tag='brass')

# ---------------------------------------------------------------- a suit of steel
STEEL = [hexc(0x8e98a6), hexc(0x7c8694), hexc(0xa2acb8), hexc(0x6c7684)]; DARK = hexc(0x23262e); s_ = lambda i, d=0.0: mixc(STEEL[i % 4], DARK, d); B0 = stone.GOLD[0]
M.bone = 'mail'; f0 = Fr((GAP * 2, 0, 0)); b = f0.at(0, 0, 0); S = BRASS
M.loft([[f0(x * a, y, z * a) for x, z in ((1, 0.88), (0.88, 1), (-0.88, 1), (-1, 0.88), (-1, -0.88), (-0.88, -1), (0.88, -1), (1, -0.88))] for y, a in ((0, 62), (16, 62), (22, 56))], 'mail', hexc(0x5a3f2c), hard=[1] * 8, mat=PLAIN, bev=0.08, ends=('open', 'cut'), endcol=hexc(0x6b4c35), rigid=True, tag='foot')
for e in (-1, 1):      # sabatons in three lames, greaves, the knee with its wing, the thigh
    for i, (z, y, w, h_) in enumerate(((-6, 30, 14, 18), (8, 26, 15, 17), (22, 24, 14.5, 14), (35, 22, 12, 11))): M.loft([[b(e * 25 + x * w, y + v * h_, z + u) for x, v in ((-1, -0.2), (-0.86, 0.5), (-0.4, 0.96), (0.4, 0.96), (0.86, 0.5), (1, -0.2))] for u in (-9, 10)], 'mail', s_(i), hard=[1, 1, 1, 1, 1, 1], closed=False, mat=S, bev=0.1, rigid=True, tag='shoe')
    M.loft([[b(e * 25 + x * w, 22 + v * h_, z) for x, v in ((-1, -0.1), (-0.8, 0.5), (0, 0.9), (0.8, 0.5), (1, -0.1))] for z, w, h_ in ((40, 12, 11), (52, 8, 8), (62, 1.5, 2))], 'mail', s_(1), hard=[1] * 5, closed=False, mat=S, bev=0.1, rigid=True, tag='shoe')
    M.lathe([(16, 104), (17.5, 92), (19, 74), (15.5, 52), (15, 44), (18, 38)], b(e * 24, 0, -4), 'mail', s_(0), seg=10, mat=S, tag='greave'); dome(b(e * 24, 108, 4), b.d(0, 0.1, 1), 17, 18, s_(2), ahead=(0, 1, 0)); M.shard(b.L([(e * 38, 122, 2), (e * 54, 118, -4), (e * 58, 106, -6), (e * 52, 94, -4), (e * 38, 94, 2)]), b.d(e * 0.4, 0, 1), 4, 'mail', B0, mat=S, tag='knee', back=True, bev=1.6)
    M.lathe([(24, 160), (25, 146), (21, 122), (18, 112)], b(e * 23, 0, -2), 'mail', s_(1), seg=10, mat=S, tag='thigh')
    for i in range(3): M.shard(b.L([(e * 6, 176 - i * 15, 34 + i * 2), (e * 24, 178 - i * 15, 38 + i * 2), (e * 46, 174 - i * 15, 20 + i * 2), (e * 46, 156 - i * 15, 24 + i * 2), (e * 24, 158 - i * 15, 42 + i * 2), (e * 6, 156 - i * 15, 38 + i * 2)]), b.d(e * 0.35, 0.1, 1), 4, 'mail', s_(i), mat=S, tag='tasset', bev=2)
# the breastplate: a keel down its middle, rolled at the neck and the arms; the back; the fauld's rings; a sash of red with a thistle on it
prof = [(172, 40, 33), (186, 38, 31), (206, 47, 40), (232, 54, 46), (254, 52, 40), (272, 40, 30), (280, 27, 23)]
M.loft([[b(math.sin(t_) * w * (1 if abs(math.cos(t_)) < 0.98 else 1), y, math.cos(t_) * d * (1.12 if j == 0 else 1.0)) for j, t_ in ((j, j / 14 * TAU) for j in range(14))] for y, w, d in prof], 'mail', s_(2), hard=[1, 0] * 7, C=[b(0, y, 0) for y, _, _ in prof], mat=S, bev=0.1, rigid=True, tag='breast', tone=lambda p, t: 0.94 + 0.1 * t)
for y, r in ((276, 28), (174, 42)): M.bar(b, [(math.sin(j / 12 * TAU) * r, y, math.cos(j / 12 * TAU) * r * 0.84) for j in range(12)], (4, 5), B0, sec=ngon(6), n=24, close=True, up=(0, 1, 0), mat=S, tag='brass')
for i in range(2): M.lathe([(38 + i * 4, 176 - i * 9), (43 + i * 4, 170 - i * 9), (46 + i * 4, 162 - i * 9)], b(0, 0, 0), 'mail', s_(i + 1), seg=16, sz=0.86, mat=S, tag='fauld')
RED = hexc(0xa8372c); M.strand([b(-46, 262, 26), b(-22, 242, 48), b(8, 214, 52), b(36, 188, 38), b(46, 176, 14)], [(12, 4), (14, 4), (14, 4), (13, 4), (11, 3)], 'mail', RED, sec=BLOCK, n=11, mat=PLAIN, up=lambda p, t: unit(V(p[0] - GAP * 2, 0, p[2]) + V(0, 0, 0.1)), rigid=True, tag='sash', bev=0); thistle(b.at(-4, 226, 52, 0.62, 0.0), 1.0, stone.GOLD[2])
for e in (-1, 1):      # shoulders: three lames and a haute-piece; the arm, the elbow with its fan, the gauntlet
    for i, (x, y, r, hh) in enumerate(((66, 230, 21, 15), (54, 250, 28, 26))): dome(b(e * x, y, 0), b.d(e * (1.25 - 0.3 * i), 0.8, 0), r, hh, s_(i), ahead=(0, 0, 1), sx=0.92)
    M.bar(b, [(e * 36, 274, 22), (e * 46, 288, 14), (e * 50, 292, -4), (e * 44, 286, -20)], [(3, 5), (3, 11), (3, 11), (3, 5)], B0, sec=BLOCK, n=7, up=(e, 0.2, 0), ends=('round', 'round'), mat=S, tag='brass')
    arm = [(66, 238, 0), (92, 200, -10), (66, 182, 30)] if e > 0 else [(-66, 238, 0), (-88, 196, -2), (-56, 172, 38)]; M.strand(b.L(arm[:2]), [(14, 14), (12, 12)], 'mail', s_(3, 0.25), sec=ngon(9), n=4, mat=S, rigid=True, tag='arm', bev=0); dome(b(*arm[1]), b.d(e * 0.8, 0.0, -0.75), 15, 15, s_(2), ahead=(0, 1, 0), seg=10)
    M.shard(b.L([(e * 96, 214, -4), (e * 108, 208, -14), (e * 112, 196, -16), (e * 106, 184, -12), (e * 96, 184, -2)]), b.d(e, 0, 0.3), 4, 'mail', B0, mat=S, tag='elbow', back=True, bev=1.6); M.strand(b.L(arm[1:]), [(12, 12), (15, 15)], 'mail', s_(1), sec=ngon(9), n=4, mat=S, rigid=True, tag='arm', bev=0); w = V(*b(*arm[2])); d_ = unit(w - V(*b(*arm[1]))); M.lathe([(13, 16), (19, 8), (21, -6), (17, -10)], tuple(w), 'mail', s_(2), axis=tuple(d_), ahead=(0, 1, 0), seg=10, mat=S, tag='gauntlet')
# the halberd in his right hand; his left on the top of his shield
def glove(h, n=4):
    M.loft([[h(x * 24, y_ * 27, z) for x, y_ in ((-1, -0.6), (-0.8, -1), (0.8, -1), (1, -0.6), (1, 0.6), (0.8, 1), (-0.8, 1), (-1, 0.6))] for z in (-34, -8)], 'mail', s_(1), hard=[1] * 8, mat=S, bev=0.12, ends=('cut', 'cut'), endcol=s_(1), rigid=True, tag='hand')
    for i in range(n): yy = 20 - i * 13.5; M.bar(h, [(20, yy, -14), (24, yy, 4), (6, yy - 1, 18), (-14, yy - 2, 12)], [(8, 8), (8.6, 8.6), (8.6, 8.6), (6, 6)], s_(i), sec=ngon(6), n=5, ends=('open', 'round'), up=(0, 1, 0), mat=S, tag='finger')
    M.bar(h, [(-20, 18, -10), (-22, 26, 6), (-6, 28, 16)], [(8, 8), (8, 8), (6, 6)], s_(2), sec=ngon(6), n=4, ends=('open', 'round'), up=(0, 1, 0), mat=S, tag='finger')
p_ = b.at(54, 22, 48); M.bar(p_, [(0, -4, 0), (0, 150, 0), (0, 348, 0)], (4.6, 4.6), hexc(0x5b3a24), sec=ngon(7), n=6, ends=('round', 'open'), mat=PLAIN, tag='haft'); glove(p_.at(0, 158, 0, 0.5, 0.0))
sh_ = b.at(-48, 86, 54, 1.0, -0.12, -0.10); w_, hh = 104, 132; O_ = [(-w_ / 2, hh * 0.40), (-w_ * 0.25, hh * 0.47), (0, hh * 0.5), (w_ * 0.25, hh * 0.47), (w_ / 2, hh * 0.40), (w_ * 0.5, 0), (w_ * 0.38, -hh * 0.26), (w_ * 0.18, -hh * 0.42), (0, -hh * 0.5), (-w_ * 0.18, -hh * 0.42), (-w_ * 0.38, -hh * 0.26), (-w_ * 0.5, 0)]; bow = lambda x: -14 * (x / (w_ / 2)) ** 2
M.shard(sh_.L([(x, y, bow(x)) for x, y in O_]), sh_.d(0, 0, 1), 7, 'mail', RED, ridge=sh_.L([(0, hh * 0.3, 3), (0, -hh * 0.3, 3)]), mat=PLAIN, tag='shield', back=True, bev=2); M.bar(sh_, [(x, y, bow(x) + 1.5) for x, y in O_], (5, 4.4), B0, sec=BLOCK, n=len(O_) * 2, close=True, up=(0, 0, 1), mat=S, tag='brass')
M.shard(sh_.L([(-w_ * 0.30, hh * 0.28, 3), (w_ * 0.30, hh * 0.28, 3), (w_ * 0.30, 0, 3), (w_ * 0.20, -hh * 0.18, 4), (0, -hh * 0.32, 4), (-w_ * 0.20, -hh * 0.18, 4), (-w_ * 0.30, 0, 3)]), sh_.d(0, 0, 1), 4, 'mail', hexc(0xe6dcc4), dome=3, mat=PLAIN, tag='shield', bev=1.4); thistle(sh_.at(0, 0, 8), 0.95, hexc(0xb0508a)); glove(b.at(-50, 160, 46, 0.5, 0.2, 1.45), 4)
y = 330; M.shard(p_.L([(3, y - 26, 0), (18, y - 32, 0), (44, y - 46, 0), (54, y - 16, 0), (54, y + 8, 0), (42, y + 36, 0), (18, y + 20, 0), (3, y + 14, 0)]), p_.d(0, 0, 1), 3, 'mail', s_(2), ridge=p_.L([(14, y - 4, 5), (40, y - 4, 4)]), mat=S, tag='blade', bev=2); M.shard(p_.L([(3, y - 26, 0), (18, y - 32, 0), (44, y - 46, 0), (54, y - 16, 0), (54, y + 8, 0), (42, y + 36, 0), (18, y + 20, 0), (3, y + 14, 0)][::-1]), p_.d(0, 0, -1), 3, 'mail', s_(1), ridge=p_.L([(14, y - 4, -5), (40, y - 4, -4)]), mat=S, tag='blade', bev=2)
M.bar(p_, [(-4, y - 6, 0), (-24, y - 10, 0), (-44, y - 26, 0)], [(5, 9), (4, 7), (1, 2)], s_(2), n=4, up=(0, 0, 1), ends=('open', 'point'), mat=S, tag='blade'); M.bar(p_, [(0, y + 12, 0), (0, y + 36, 0), (0, y + 78, 0)], [(5, 5), (8, 4), (1, 1)], s_(2), n=4, up=(0, 0, 1), sec=KEEL, ends=('open', 'point'), mat=S, tag='blade')
for q_ in (y - 36, y + 18): M.lathe([(4, 6), (8, 5), (9, 0), (8, -5), (4, -6)], p_(0, q_, 0), 'mail', B0, seg=8, mat=S, tag='brass')
for i in range(5): a_ = i * 1.25; M.lock(p_.L([(0, y - 40, 0), (math.sin(a_) * 9, y - 62, math.cos(a_) * 9), (math.sin(a_) * 12, y - 92 - 8 * (i % 2), math.cos(a_) * 12)]), [9, 13, 5], 5, 'mail', [RED, mixc(RED, DARK, 0.25)][i % 2], up=(math.sin(a_), 0, math.cos(a_)), ridges=2, st=5, mat=PLAIN, tag='tassel')
# the helm: a gnome's, so it is a hat: a skull drawn up to a bent peak, a visor with a long nose in it, a slot to look through, a plume
g = b.at(0, 300, 2); rows = [(-20, 27, 26), (-6, 31, 31), (14, 34, 34), (34, 32, 32), (56, 23, 23), (78, 13, 13), (98, 5, 5)]; off = [0, 0, 0, 0, -2, -7, -17]
M.loft([[g(math.sin(j / 12 * TAU) * w, y_, o + math.cos(j / 12 * TAU) * d) for j in range(12)] for (y_, w, d), o in zip(rows, off)], 'mail', s_(1), hard=[1, 0] * 6, C=[g(0, y_, o) for (y_, _, _), o in zip(rows, off)], mat=S, bev=0.1, ends=('open', 'point'), rigid=True, tag='helm', tone=lambda p, t: 0.95 + 0.1 * t)
M.bar(g, [(math.sin(j / 12 * TAU) * 34.6, 26, math.cos(j / 12 * TAU) * 34.6) for j in range(12)], (4, 5), B0, sec=BLOCK, n=24, close=True, up=(0, 1, 0), mat=S, tag='brass')
for e in (-1, 1):      # the visor in two halves with the nose between
    M.shard(g.L([(e * 3, 18, 42), (e * 20, 18, 34), (e * 34, 12, 12), (e * 33, -8, 12), (e * 24, -20, 28), (e * 3, -26, 42)]), g.d(e * 0.5, 0, 1), 5, 'mail', s_(2), ridge=g.L([(e * 5, 2, 50), (e * 5, -14, 50)]), mat=S, tag='visor', bev=1.6); M.shard(g.L([(e * 6, 13, 47.5), (e * 24, 12, 35), (e * 23, 6.4, 35.4), (e * 6, 7, 49)]), g.d(e * 0.5, 0, 1), 2, 'mail', DARK, mat=PLAIN, tag='visor', bev=0.4)
    for i in range(3): M.shard(g.L([(e * 12, -4 - i * 5, 45.5 - i * 0.7), (e * 22, -4 - i * 5, 37 - i), (e * 22, -6.4 - i * 5, 37 - i), (e * 12, -6.4 - i * 5, 45.5 - i * 0.7)]), g.d(e * 0.6, 0, 1), 2, 'mail', DARK, mat=PLAIN, tag='visor', bev=0.3)
    M.lathe([(0, 6), (6, 5), (9, 1), (9, -3)], g(e * 34, 8, 6), 'mail', B0, axis=g.d(e, 0, 0), ahead=g.d(0, 1, 0), seg=9, mat=S, tag='brass')
M.loft([[g(-w, y_ - h_ * 0.3, z - 8), g(-w * 0.7, y_ + h_ * 0.4, z), g(0, y_ + h_ * 0.6, z + h_ * 0.5), g(w * 0.7, y_ + h_ * 0.4, z), g(w, y_ - h_ * 0.3, z - 8)] for y_, z, w, h_ in ((20, 42, 5, 6), (8, 54, 7, 9), (-6, 62, 8, 11), (-16, 56, 6, 9), (-22, 44, 3, 5))], 'mail', s_(0), hard=[1, 1, 1, 1, 1], closed=False, mat=S, bev=0.12, rigid=True, tag='nose')
for i in range(6): t_ = i / 5; M.lock(g.L([(0, 88 - i * 3, -12 - i * 2), (0, 118 - 12 * t_, -34 - 14 * t_), (0, 96 - 52 * t_, -72 - 10 * t_), (0, 52 - 60 * t_, -84 - 4 * t_)]), [8, 15, 14, 4], 8, 'mail', [RED, mixc(RED, hexc(0xffffff), 0.12), mixc(RED, DARK, 0.2)][i % 3], up=(1 if i % 2 else -1, 0.4, -0.2), ridges=2, st=7, mat=PLAIN, tag='plume')
M.finish(reach=190, ground=0, floor=0.36, tint=(0.66, 0.58, 0.52), power=1.0); M.report()
SH = {'axe': 0, 'built': GAP, 'mail': GAP * 2}      # each back to the middle
for i, p in enumerate(M.P): k = max(M.W[i], key=M.W[i].get); M.P[i] = V(p[0] - SH[k], p[1], p[2])
M.export(os.path.join(OUT, 'beh_vale.json'))
