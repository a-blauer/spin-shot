# (NOTES 501) The men of the King's Table: python3 hold_men.py OUTDIR [guard hare king elder0 elder1 player ...]
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from stone import *

OUT = sys.argv[1] if len(sys.argv) > 1 else '.'; WHO = sys.argv[2:] or ['guard']

def cloak(M, f, rows, a0, a1, k=12, col=None, fold=0.05, hem=True):
    """a cloak behind: rows (height, across, ahead), from the angle a0 round the back to a1; it has a hem of its own all the way round"""
    j = [M.R.uniform(-0.2, 0.2) for _ in range(k)]; pt = lambda i, q: f(math.sin(a0 + (a1 - a0) * (i + (j[i] if 0 < i < k - 1 else 0)) / (k - 1)) * q[1] * (1 + fold * (1 if i % 2 else -1)), q[0], math.cos(a0 + (a1 - a0) * (i + (j[i] if 0 < i < k - 1 else 0)) / (k - 1)) * q[2] * (1 + fold * (1 if i % 2 else -1)))
    cn = [[pt(i, q) for i in range(k)] for q in rows]; M.loft(cn, M.bone, col if col is not None else M.st(3), hard=[1] * k, C=[f(0, q[0], 0) for q in rows], closed=False, mat=STONE, bev=0.1, rigid=True, tag='cloak', tone=lambda p, t: 0.88 + 0.16 * t)
    if hem:
        s = f.k
        for i in (0, k - 1): M.strand([cn[r][i] for r in range(len(rows))], 11 * s, M.bone, M.st(2), sec=BLOCK, n=len(rows) + 2, mat=STONE, up=f.d(0, 0, 1), ends=('round', 'round'), rigid=True, tag='hem', bev=0.0)
        M.strand([cn[0][i] for i in range(k)], 9 * s, M.bone, M.st(2), sec=BLOCK, n=k, mat=STONE, up=f.d(0, 1, 0), ends=('round', 'round'), rigid=True, tag='hem', bev=0.0)

def shield(M, f, w=250, h=300, T=24):
    k = f.k; out = [(-w / 2, h * 0.28), (-w * 0.47, h * 0.42), (-w * 0.34, h * 0.485), (0, h * 0.5), (w * 0.34, h * 0.485), (w * 0.47, h * 0.42), (w / 2, h * 0.28), (w * 0.49, -h * 0.05), (w * 0.40, -h * 0.3), (w * 0.22, -h * 0.45), (0, -h * 0.5), (-w * 0.22, -h * 0.45), (-w * 0.40, -h * 0.3), (-w * 0.49, -h * 0.05)]
    bow = lambda x, y: -34 * (x / (w / 2)) ** 2 - 6 * (y / (h / 2)) ** 2
    M.shard(f.L([(x, y, bow(x, y)) for x, y in out]), f.d(0, 0, 1), T * k, M.bone, M.st(0), ridge=f.L([(0, h * 0.26, 12), (0, 0, 14), (0, -h * 0.26, 12)]), mat=STONE, tag='shield', back=True, bev=5 * k)
    M.bar(f, [(x, y, bow(x, y) + 5) for x, y in out], (13, 11), GOLD[0], mat=BRASS, sec=BLOCK, n=len(out) * 2, close=True, up=(0, 0, 1), tag='brass')
    # what is cut into it: a crown over a knot, and a boss in the middle
    M.lathe([(6 * k, 34 * k), (24 * k, 30 * k), (37 * k, 17 * k), (40 * k, 6 * k), (52 * k, 3 * k), (54 * k, -8 * k)], f(0, 0, 8), M.bone, GOLD[2], axis=f.d(0, 0, 1), ahead=f.d(0, 1, 0), seg=16, mat=BRASS, tag='brass')
    for a in range(4):
        t = a * TAU / 4 + TAU / 8; q = lambda r, da, z: (math.cos(t + da) * r * w / 250, math.sin(t + da) * r * h / 270, z + bow(math.cos(t + da) * r * w / 250, math.sin(t + da) * r * h / 270) + 10)
        M.bar(f, [q(54, -0.34, 6), q(84, -0.42, 7), q(112, -0.16, 6), q(118, 0.0, 6), q(112, 0.16, 6), q(84, 0.42, 7), q(54, 0.34, 6)], (9, 9), M.st(2), sec=KEEL, n=11, up=(0, 0, 1), tag='knot')
        M.bar(f, [q(56, 0, 5), q(98, 0, 7)], [(10, 10), (4, 6)], M.st(2), sec=KEEL, n=3, up=(0, 0, 1), ends=('open', 'point'), tag='knot')
    for x, y in out[::2]: M.stud(f(x * 0.99, y * 0.99, bow(x, y) + 15), f.d(0, 0, 1), 8 * k)

def axe(M, f, h0, h1, s=1.0, two=False):
    """upright, its middle at the frame's: a haft from h0 to h1, its head at the top looking to +x"""
    k = f.k; M.bar(f, [(0, h0, 0), (0, (h0 + h1) / 2, 0), (0, h1, 0)], (12 * s, 12 * s), mixc(M.st(3), DEEP, 0.3), sec=ngon(8), n=4, ends=('round', 'open'), tag='haft'); y = h1 - 62 * s
    for q in (h0 + 40 * s, y - 74 * s, y + 66 * s): M.lathe([(9 * s * k, 13 * s * k), (17 * s * k, 11 * s * k), (19 * s * k, 5 * s * k), (19 * s * k, -5 * s * k), (17 * s * k, -11 * s * k), (9 * s * k, -13 * s * k)], f(0, q, 0), M.bone, GOLD[0], axis=f.d(0, 1, 0), ahead=f.d(0, 0, 1), seg=10, mat=BRASS, tag='brass')
    M.bar(f, [(0, h1 - 6 * s, 0), (0, h1 + 34 * s, 0)], [(13 * s, 13 * s), (4 * s, 4 * s)], GOLD[2], sec=ngon(6), n=2, ends=('open', 'point'), mat=BRASS, tag='brass')
    for e in ((1, -1) if two else (1,)):
        P = [(8, 30, 0), (44, 38, 0), (86, 78, 0), (112, 92, 0), (128, 44, 0), (132, 0, 0), (126, -44, 0), (108, -90, 0), (82, -72, 0), (44, -34, 0), (8, -28, 0)]
        for z in (1, -1): M.shard(f.L([(e * x * s, y + v * s, z * (13 if x < 100 else 2) * s) for x, v, _ in P]), f.d(0, 0, z), 12 * s * k, M.bone, M.st(2), ridge=f.L([(e * 40 * s, y, z * 21 * s), (e * 96 * s, y, z * 15 * s)]), mat=STONE, tag='axe', bev=3 * s * k)
        M.bar(f, [(e * 110 * s, y + 90 * s, 0), (e * 127 * s, y + 44 * s, 0), (e * 132 * s, y, 0), (e * 127 * s, y - 44 * s, 0), (e * 108 * s, y - 88 * s, 0)], (9 * s, 8 * s), GOLD[2], sec=ngon(6), n=7, ends=('point', 'point'), up=(0, 0, 1), mat=BRASS, tag='brass')
    if not two: M.bar(f, [(-46 * s, y, 0), (-20 * s, y, 0), (9 * s, y, 0)], [(25 * s, 18 * s), (28 * s, 20 * s), (20 * s, 15 * s)], M.st(1), n=3, ends=('round', 'open'), up=(0, 0, 1), bev=0.12, tag='axe')

def cape(M, f, rows, k=16, brass=True):
    """over both shoulders and all the way round: rows (height, across, ahead) from the hem up to the neck"""
    j = [M.R.uniform(-0.12, 0.12) for _ in range(k)]; cn = [[f(math.sin((i + j[i]) / k * TAU) * q[1] * (1 + 0.035 * (1 if i % 2 else -1)), q[0] - (14 if n == 0 and i % 2 else 0), math.cos((i + j[i]) / k * TAU) * q[2] * (1 + 0.035 * (1 if i % 2 else -1))) for i in range(k)] for n, q in enumerate(rows)]
    M.loft(cn, M.bone, M.st(1), hard=[1] * k, C=[f(0, q[0], 0) for q in rows], mat=STONE, bev=0.1, rigid=True, tag='cape', tone=lambda p, t: 0.94 + 0.12 * t); M.strand(cn[0], 8 * f.k, M.bone, GOLD[0] if brass else M.st(2), sec=BLOCK, n=k * 2 + 1, mat=BRASS if brass else STONE, up=f.d(0, 1, 0), close=True, rigid=True, tag='hem', bev=0.0)

def guard(end=True):
    M = Mason('man', ['all'], grain=6.0, seed=4); f = Fr(); M.plinth(f, 230, 62); b = f.at(0, 58, 0)
    M.robe(b, [(0, 184, 164, 0.06), (26, 182, 162, 0.06), (120, 164, 144, 0.05), (196, 152, 128, 0.025), (262, 160, 126, 0.02), (318, 150, 110, 0.01), (356, 112, 88, 0.0), (380, 66, 60, 0.0)], k=18)
    cloak(M, b, [(6, 200, 190), (110, 186, 172), (220, 178, 156), (310, 166, 134), (352, 128, 104)], 1.25, TAU - 1.25, k=13)
    M.belt(b, 205, 154, 133)
    g = b.at(0, 412, 26, 1.14); M.head(g, beard=196, look=0, wide=1.12, over=112, locks=5); M.hat(g, h=170, lean=0.34)
    s = b.at(-6, 146, 208, 1.0, 0, -0.10); shield(M, s, 262, 296)
    # the right hand has the axe, standing on the plinth; the left holds the shield by its edge
    cape(M, b, [(262, 196, 158), (318, 178, 138), (356, 134, 106), (384, 78, 72)])
    M.sleeve(b, [(142, 322, 0), (204, 236, 34), (196, 214, 112)]); h = b.at(196, 214, 152); M.fist(h, 13); axe(M, b.at(196, 0, 152), 2, 446)
    M.sleeve(b, [(-142, 322, 0), (-208, 238, 40), (-168, 206, 142)]); h = b.at(-146, 200, 176, 1.0, 0.7); M.fist(h, 8)
    if end: done(M, 'man', 170)
    return M
def medal(M, f, r=26, w=120, drop=70):
    """a chain round the neck with a great coin on it, a crowned face cut into the coin"""
    k = f.k; M.bar(f, [(-w, 0, -30), (-w * 0.62, -drop * 0.6, 20), (0, -drop, 34), (w * 0.62, -drop * 0.6, 20), (w, 0, -30)], (8, 7), GOLD[1], sec=BLOCK, n=13, mat=BRASS, tag='brass')
    g = f.at(0, -drop - r * 0.7, 40); M.lathe([(0, 9 * k), (r * 0.72 * k, 8 * k), (r * 0.8 * k, 11 * k), (r * 0.97 * k, 10 * k), (r * k, 4 * k), (r * k, -5 * k)], g(0, 0, 0), M.bone, GOLD[2], axis=g.d(0, 0.1, 1), ahead=g.d(0, 1, 0), seg=16, mat=BRASS, tag='brass')

def king():
    M = Mason('king', ['all'], grain=6.5, seed=11); f = Fr(); M.plinth(f, 262, 74, seg=20); M.lathe([(0, 20), (214, 20), (222, 14), (222, 0)], (0, 74, 0), 'all', M.st(3), seg=20, mat=STONE, tag='plinth'); b = f.at(0, 90, 0)
    M.robe(b, [(0, 178, 164, 0.075), (40, 172, 158, 0.07), (150, 152, 138, 0.05), (240, 142, 124, 0.03), (320, 156, 122, 0.02), (382, 146, 106, 0.01), (420, 108, 84, 0.0), (446, 64, 58, 0.0)], k=20)
    cloak(M, b, [(-8, 236, 222), (22, 222, 210), (130, 194, 182), (260, 182, 160), (370, 172, 140), (420, 130, 106)], 1.0, TAU - 1.0, k=17, fold=0.055)
    for r in range(11): a = 1.0 + (TAU - 2.0) * (r + 0.5) / 11; g = b.at(math.sin(a) * 236, 24, math.cos(a) * 222, 1.0, a); M.shard(g.L([(-26, 26, -2), (26, 26, -2), (20, -6, 8), (0, -26, 11), (-20, -6, 8)]), g.d(0, 0.2, 1), 9, 'all', M.st(2), dome=3, mat=STONE, tag='hem', bev=2)
    cape(M, b, [(318, 206, 166), (372, 186, 146), (412, 142, 112), (446, 82, 76)], k=18)
    M.belt(b, 246, 146, 128, 28); M.buckle(b.at(0, 246, 134)); medal(M, b.at(0, 392, 96), 34, 112, 74)
    g = b.at(0, 492, 28, 1.2); M.head(g, beard=150, look=2, wide=1.2, over=46, locks=6, braid=1, stache=1.12); M.hat(g, h=188, lean=0.42, crown=1, k=9)
    # his sword, point down before him, one hand laid over the other on the pommel
    s = b.at(0, 0, 222); T = 11
    for e in (-1, 1): M.shard(s.L([(-27, 214, 0), (27, 214, 0), (25, 60, 0), (0, 2, 0), (-25, 60, 0)]), s.d(0, 0, e), T, 'all', M.st(2), ridge=s.L([(0, 200, e * 12), (0, 50, e * 11)]), mat=STONE, tag='sword', bev=3)
    M.bar(s, [(-78, 216, 0), (-46, 222, 0), (0, 224, 0), (46, 222, 0), (78, 216, 0)], [(8, 10), (11, 12), (15, 16), (11, 12), (8, 10)], GOLD[0], n=7, mat=BRASS, ends=('round', 'round'), up=(0, 0, 1), tag='brass', bev=0.12); M.bar(s, [(0, 226, 0), (0, 322, 0)], (13, 13), mixc(M.st(3), DEEP, 0.4), sec=ngon(8), n=3, tag='haft'); M.lathe([(0, 28), (16, 24), (26, 10), (26, -8), (14, -20)], s(0, 334, 0), 'all', GOLD[2], seg=12, mat=BRASS, tag='brass')
    for e in (-1, 1):
        up_ = 0 if e < 0 else 17; M.sleeve(b, [(e * 146, 380, 0), (e * 226, 296, 70), (e * 118, 330, 178)], (54, 50, 42, 46)); g = b.at(e * 40, 352 + up_, 216, 1.0, -e * 0.5)
        M.bar(b, [(e * 158, 318, 148), (e * 104, 338 + up_ * 0.6, 188), (e * 66, 350 + up_, 206), (e * 32, 357 + up_, 220)], [(29, 27), (31, 25), (37, 21), (33, 15)], M.st(0), n=7, ends=('open', 'round'), up=(0, 1, 0), bev=0.14, tag='hand')
        for q in range(4): z = 27 - q * 17; M.bar(g, [(e * 4, 6, z), (-e * 26, 9, z * 0.96), (-e * 50, -2, z * 0.9), (-e * 58, -22, z * 0.86)], [(9.5, 9), (9.5, 10), (9, 9), (7, 7)], M.st(q), sec=ngon(6), n=6, ends=('open', 'round'), up=(0, 1, 0), tag='finger')
    done(M, 'king', 190)

def elder0():   # with a bowl of fire held before him in both hands
    M = Mason('elder0', ['all'], grain=5.0, seed=21); f = Fr(); b = f.at(0, 0, 0)
    M.robe(b, [(0, 186, 160, 0.08), (30, 182, 156, 0.075), (150, 160, 134, 0.055), (250, 150, 118, 0.03), (320, 158, 116, 0.02), (376, 146, 100, 0.01), (410, 106, 80, 0.0), (436, 62, 56, 0.0)], k=22)
    cloak(M, b, [(0, 214, 176), (120, 196, 160), (260, 184, 146), (360, 172, 130), (412, 130, 100)], 1.15, TAU - 1.15, k=13)
    cape(M, b, [(312, 202, 160), (364, 182, 140), (404, 138, 108), (436, 80, 74)]); M.belt(b, 252, 154, 122, 28); medal(M, b.at(0, 384, 90), 30, 108, 66)
    g = b.at(0, 470, 26, 1.18); M.head(g, beard=300, look=0, wide=1.0, over=34, locks=6, stache=1.1); M.hat(g, h=150, lean=0.3, crown=1, k=9)
    w = b.at(0, 236, 236); M.lathe([(96, 70), (118, 74), (126, 66), (122, 52), (104, 18), (66, -14), (30, -26), (0, -28)], w(0, 0, 0), 'all', GOLD[0], seg=20, mat=BRASS, tag='brass'); M.lathe([(0, 44), (100, 52), (104, 66)], w(0, 0, 0), 'all', DEEP, seg=16, mat=PLAIN, tag='bowl')
    for j in range(8): a = (j + 0.5) / 8 * TAU; M.stud(w(math.sin(a) * 121, 61, math.cos(a) * 121), V(math.sin(a), -0.2, math.cos(a)), 9)
    for e in (-1, 1):
        M.sleeve(b, [(e * 146, 372, 0), (e * 218, 250, 60), (e * 142, 226, 190)], (54, 52, 46, 54)); M.hull(b(e * 118, 214, 226), (32, 24, 34), 'all', M.st(0), k=16, mat=STONE, tag='hand', jit=0.05, sq=0.75)
        for q in range(4): u = 0.5 + q * 0.26; M.bar(w, [(e * math.sin(1.57 + e * 0 - u + 0.9) * 88, -24, math.cos(1.57 - u + 0.9) * 88), (e * math.sin(1.57 - u + 0.9) * 112, 4, math.cos(1.57 - u + 0.9) * 112), (e * math.sin(1.57 - u + 0.9) * 124, 34, math.cos(1.57 - u + 0.9) * 124)], [(11, 11), (11, 11), (8, 8)], M.st(q), sec=ngon(6), n=4, ends=('open', 'round'), tag='finger')
    done(M, 'elder0', 190, {'fire': [0, 300, 236]})

def elder1():   # with a staff that has a basket of fire on it, and the book of the hold under his arm
    M = Mason('elder1', ['all'], grain=5.0, seed=33); f = Fr(); b = f.at(0, 0, 0)
    M.robe(b, [(0, 182, 158, 0.08), (30, 178, 154, 0.075), (150, 158, 132, 0.055), (240, 146, 116, 0.03), (316, 156, 114, 0.02), (376, 144, 98, 0.01), (410, 104, 78, 0.0), (436, 62, 56, 0.0)], k=20)
    cloak(M, b, [(0, 212, 176), (120, 194, 160), (260, 182, 146), (360, 170, 130), (412, 128, 100)], 1.35, TAU - 1.35, k=12)
    cape(M, b, [(326, 198, 156), (370, 180, 138), (406, 136, 106), (436, 80, 74)], brass=False); M.belt(b, 226, 150, 120, 26); M.buckle(b.at(0, 226, 126), 0.9)
    g = b.at(0, 470, 26, 1.18); M.head(g, beard=250, look=1, wide=1.24, over=52, locks=5, braid=1, stache=1.0); M.hat(g, h=205, lean=0.62, k=10, side=0.3)
    h = b.at(206, 0, 116); M.bar(h, [(0, 0, 0), (0, 250, 0), (0, 520, 0)], (13, 13), mixc(M.st(3), DEEP, 0.3), sec=ngon(8), n=5, tag='haft')
    for y in (30, 180, 330, 500): M.lathe([(9, 13), (18, 11), (20, 5), (20, -5), (18, -11), (9, -13)], h(0, y, 0), 'all', GOLD[0], seg=10, mat=BRASS, tag='brass')
    M.lathe([(40, 556), (52, 554), (54, 546), (44, 534), (20, 516), (0, 512)], h(0, 0, 0), 'all', GOLD[0], seg=14, mat=BRASS, tag='brass'); M.lathe([(56, 628), (62, 624), (62, 612), (56, 608)], h(0, 0, 0), 'all', GOLD[0], seg=14, mat=BRASS, tag='brass')
    for j in range(7): a = j / 7 * TAU; M.bar(h, [(math.sin(a) * 50, 548, math.cos(a) * 50), (math.sin(a) * 64, 590, math.cos(a) * 64), (math.sin(a) * 60, 622, math.cos(a) * 60), (math.sin(a) * 66, 652, math.cos(a) * 66)], [(6, 6), (6, 6), (6, 6), (3, 3)], GOLD[2], sec=ngon(5), n=5, mat=BRASS, ends=('open', 'point'), tag='brass')
    M.sleeve(b, [(144, 372, 0), (224, 282, 20), (212, 262, 78)], (54, 50, 46, 52)); M.fist(b.at(206, 256, 116), 14)
    M.sleeve(b, [(-144, 372, 0), (-216, 246, 30), (-130, 214, 150)], (54, 52, 46, 54)); k = b.at(-116, 262, 142, 1.0, 0.24, 0, 0.12)
    for z, c in ((20, M.st(3)), (-20, M.st(3))): M.shard(k.L([(-70, -92, z), (70, -92, z), (74, 92, z), (-70, 92, z)]), k.d(0, 0, 1 if z > 0 else -1), 9, 'all', c, mat=STONE, tag='book', back=True, bev=4)
    M.shard(k.L([(-62, -84, 10), (68, -84, 10), (68, 84, 10), (-62, 84, 10)]), k.d(0, 0, 1), 20, 'all', M.st(2), mat=PLAIN, tag='book', bev=1); M.lathe([(4, 8), (20, 8), (26, 4), (28, 0)], k(0, 0, 20), 'all', GOLD[0], axis=k.d(0, 0, 1), ahead=(0, 1, 0), seg=10, mat=BRASS, tag='brass')
    for x, y in ((-54, -76), (56, -76), (58, 76), (-54, 76)): M.stud(k(x, y, 20), k.d(0, 0, 1), 13, GOLD[0])
    M.hull(k(14, -92, 12), (40, 22, 30), 'all', M.st(0), k=16, mat=STONE, tag='hand', jit=0.05, sq=0.75)
    for q in range(4): M.bar(k, [(-20 + q * 22, -96, 22), (-24 + q * 22, -74, 33), (-26 + q * 22, -48, 32)], [(10, 10), (10, 10), (8, 8)], M.st(q), sec=ngon(6), n=4, ends=('open', 'round'), tag='finger')
    done(M, 'elder1', 190, {'fire': [206, 600, 116]})
def hare():   # a stone hare that sits ready to go, with a rider up
    M = Mason('hare', ['all'], grain=6.0, seed=7); f = Fr(); M.plinth(f, 236, 62); b = f.at(0, 58, -8); st = M.st
    # the body: rump, back, shoulder, neck
    M.strand(b.L([(0, 48, -164), (0, 124, -160), (0, 194, -96), (0, 204, -18), (0, 206, 60), (0, 252, 112), (0, 300, 128)]), [(52, 50), (92, 84), (104, 92), (88, 82), (74, 72), (60, 56), (52, 48)], 'all', st(0), sec=ngon(11), n=9, mat=STONE, up=b.d(0, 1, 0.3), ends=('round', 'open'), rigid=True, tag='body', bev=0.1)
    M.hull(b(0, 120, 78), (70, 96, 60), 'all', st(1), k=20, mat=STONE, tag='chest', jit=0.05)
    for e in (-1, 1):
        # the haunch: one great round slab, a lesser over it, and the long foot
        M.hull(b(e * 78, 112, -88), (54, 100, 108), 'all', st(2), k=22, mat=STONE, tag='haunch', jit=0.05, sq=0.92, axes=(V(1, 0.1 * e, 0.1 * e), V(-0.1 * e, 1, 0.25), V(-0.1 * e, -0.25, 1)))
        M.bar(b, [(e * 100, 18, -150), (e * 112, 24, -60), (e * 116, 20, 20), (e * 114, 16, 60)], [(26, 20), (32, 25), (32, 22), (24, 14)], st(1), n=7, ends=('round', 'round'), up=(0, 1, 0), bev=0.14, tag='foot')
        M.bar(b, [(e * 98, 74, 4), (e * 106, 56, -60), (e * 104, 30, -146)], [(30, 34), (33, 40), (25, 24)], st(0), n=6, ends=('round', 'round'), up=(0, 1, 0), bev=0.13, tag='leg')
        for q in (-1, 0, 1): M.bar(b, [(e * 114 + q * 17, 14, 34), (e * 114 + q * 19, 18, 62), (e * 114 + q * 18, 10, 84)], [(10, 12), (11, 13), (7, 8)], st(2), sec=ngon(6), n=4, ends=('open', 'round'), up=(0, 1, 0), tag='toe')
        M.bar(b, [(e * 52, 190, 66), (e * 62, 120, 96), (e * 58, 50, 122), (e * 58, 18, 134)], [(38, 42), (31, 34), (23, 26), (22, 24)], st(0), sec=ngon(8), n=8, ends=('round', 'open'), bev=0.12, tag='leg')
        M.bar(b, [(e * 58, 14, 112), (e * 58, 18, 150), (e * 58, 12, 184)], [(24, 16), (28, 19), (18, 11)], st(1), n=5, ends=('round', 'round'), up=(0, 1, 0), bev=0.14, tag='foot')
        for q in (-1, 0, 1): M.bar(b, [(e * 58 + q * 14, 12, 164), (e * 58 + q * 16, 14, 184), (e * 58 + q * 15, 7, 200)], [(8, 9), (9, 10), (6, 6)], st(2), sec=ngon(6), n=4, ends=('open', 'round'), up=(0, 1, 0), tag='toe')
        # fur over the haunch and the shoulder, cut in thick locks
        for i, (y, z, L) in enumerate(((190, -70, 92), (158, -30, 84), (112, -14, 70))): M.lock(b.L([(e * 104, y, z), (e * 130, y - L * 0.2, z - L * 0.5), (e * 126, y - L * 0.5, z - L)]), [40, 50, 26], 14, 'all', st(i), up=(e, 0.3, 0), ridges=3, st=6, mat=STONE, tag='fur')
        for i, (x, y, z) in enumerate(((66, 236, 70), (72, 200, 60), (40, 262, 128))): M.lock(b.L([(e * x, y, z), (e * (x + 14), y - 40, z + 4), (e * (x + 4), y - 84, z + 2)]), [38, 44, 20], 13, 'all', st(i + 1), up=(e, 0.1, 0.5), ridges=3, st=6, mat=STONE, tag='fur')
    for i, x in enumerate((-34, 0, 34)): M.lock(b.L([(x * 0.8, 214, 152), (x, 160, 150), (x * 0.9, 96, 134 - abs(x) * 0.2)]), [44, 52, 24], 17, 'all', st(i), up=(x * 0.012, 0.1, 1), ridges=3, st=7, mat=STONE, tag='fur')
    M.hull(b(0, 130, -262), (40, 42, 44), 'all', st(3), k=16, mat=STONE, tag='tail', jit=0.06)
    for i in range(9): a = (i + 0.5) / 9 * TAU; q = lambda r, z, up=0: (math.sin(a) * r, 124 + math.cos(a) * r + up, z); M.lock(b.L([q(24, -224), q(50, -252, 3), q(42, -288, 10), q(3, -312, 20)]), [32, 42, 36, 18], 16, 'all', st(i), up=(math.sin(a), math.cos(a), -0.35), ridges=2, st=6, mat=STONE, tag='fur')
    # the head: long, flat-cheeked, looking a little up; its ears laid back
    h = b.at(0, 330, 160, 1.0, 0, -0.10); rg = [(-62, 8, 40, 40), (-34, 10, 56, 54), (6, 4, 60, 56), (44, -8, 48, 44), (78, -18, 35, 33), (100, -24, 22, 21)]
    M.loft([[h(math.cos(a) * w * (1.0 if math.sin(a) > -0.3 else 0.86), y + math.sin(a) * t, z) for a in (math.radians(d) for d in (0, 38, 72, 108, 142, 180, 218, 260, 280, 322))] for z, y, w, t in rg], 'all', st(1), hard=[1, 1, 1, 1, 1, 1, 0, 1, 1, 0], C=[h(0, y, z) for z, y, w, t in rg], mat=STONE, bev=0.13, ends=('round', 'round'), rigid=True, tag='skull')
    for e in (-1, 1):
        g = h.at(e * 56, 20, 18, 1.0, e * 1.25); M.shard(g.L([(-24, 0, 0), (-10, 17, 1), (8, 18, 1), (24, 4, 0), (10, -14, 1), (-10, -13, 1)]), g.d(0, 0, 1), 9, 'all', DEEP, mat=STONE, tag='eye', bev=1); M.shard(g.L([(-18, 0, 3), (-7, 12, 7), (7, 13, 7), (18, 3, 3), (7, -10, 6), (-7, -9, 6)]), g.d(0, 0, 1), 9, 'all', st(2), dome=5, mat=STONE, tag='eye', bev=1.4); M.shard(g.L([(math.cos(a) * 7.5, math.sin(a) * 7.5, 11) for a in (j / 8 * TAU for j in range(8))]), g.d(0, 0, 1), 3, 'all', EYE, mat=PLAIN, tag='eye', bev=0.4)
        M.bar(g, [(-29, 0, 0), (-12, 18, 8), (8, 20, 9), (28, 4, 0)], [(5, 5), (8, 8), (8, 8), (5, 5)], st(0), sec=KEEL, n=6, tag='lid'); M.bar(g, [(-27, -2, 0), (-10, -15, 6), (10, -16, 6), (27, 0, 0)], [(4, 4), (6, 6), (6, 6), (4, 4)], st(0), sec=KEEL, n=6, tag='lid')
        M.hull(h(e * 26, -28, 84), (23, 21, 27), 'all', st(2), k=16, mat=STONE, tag='cheek', jit=0.05)   # the split lip
        r = [(e * 26, 44, -26), (e * 40, 118, -54), (e * 54, 206, -96), (e * 58, 282, -150)]; w = [17, 32, 31, 7]; o = V(e * 0.55, 0.35, 0.72)
        for k_ in range(2): M.loft([[h(*(V(x, y, z) + V(1, 0, 0.3 * e) * q * w_ * (1 if k_ == 0 else 0.62) + unit(o) * ((6 if abs(q) > 0.7 else -7) if k_ == 0 else (4 if abs(q) > 0.7 else -5)))) for q in (-1, -0.45, 0.45, 1)] for (x, y, z), w_ in zip(r, w)], 'all', st(1) if k_ == 0 else mixc(st(0), DEEP, 0.42), hard=[1, 1, 1, 1], C=[h(x, y, z) - V(*h.d(*o)) * 60 for x, y, z in r], closed=False, mat=STONE, bev=0.1, rigid=True, tag='ear')
        M.loft([[h(*(V(x, y, z) + V(1, 0, 0.3 * e) * q * w_ - unit(o) * (9 if abs(q) < 0.7 else -4))) for q in (-1, -0.4, 0.4, 1)] for (x, y, z), w_ in zip(r, w)], 'all', st(0), hard=[1, 1, 1, 1], C=[h(x, y, z) + V(*h.d(*o)) * 60 for x, y, z in r], closed=False, mat=STONE, bev=0.1, rigid=True, tag='ear')
    M.shard(h.L([(-15, -8, 104), (15, -8, 104), (9, -22, 110), (0, -28, 110), (-9, -22, 110)]), h.d(0, 0.3, 1), 9, 'all', mixc(st(3), DEEP, 0.4), mat=STONE, tag='nose', bev=2)
    for e in (-1, 1): M.shard(h.L([(e * 1, -44, 88), (e * 13, -44, 86), (e * 12, -68, 85), (e * 2, -68, 87)]), h.d(0, 0, 1), 9, 'all', st(2), mat=PLAIN, tag='tooth', bev=2)
    M.hull(h(0, -52, 66), (24, 17, 32), 'all', st(1), k=14, mat=STONE, tag='chin', jit=0.05)
    # the harness and the saddle cloth
    M.bar(b, [(math.sin(a) * 82, 218 + math.cos(a) * 78 - 14 * (math.cos(a) < 0), 74 + 26 * math.cos(a)) for a in (j / 12 * TAU for j in range(12))], (11, 7), GOLD[1], sec=BLOCK, n=25, close=True, up=(0, 0.4, 1), mat=BRASS, tag='brass')
    for e in (-1, 1):
        q = [(e * 26, 298, -52), (e * 74, 268, -52), (e * 106, 196, -48), (e * 112, 138, -44)]; M.loft([[b(x, y, z + u) for u in (58, 20, -20, -58)] for x, y, z in q], 'all', mixc(st(3), DEEP, 0.2), hard=[1, 0, 0, 1], C=[b(0, 200, -50)] * 4, closed=False, mat=STONE, bev=0.06, rigid=True, tag='saddle'); M.bar(b, [(q[3][0], q[3][1], q[3][2] + u) for u in (62, 20, -20, -62)], (9, 8), GOLD[0], sec=BLOCK, n=6, mat=BRASS, ends=('round', 'round'), up=(1, 0, 0), tag='brass')
        for u in (46, 16, -16, -46): M.lathe([(0, 10), (8, 4), (10, -8), (0, -14)], b(q[3][0] + e * 2, q[3][1] - 14, q[3][2] + u), 'all', GOLD[2], seg=6, mat=BRASS, tag='brass')
    # who rides it: small, leaning into it, with a lance
    r = b.at(0, 272, -58, 0.62, 0, 0.10); M.robe(r, [(0, 118, 112, 0.05), (60, 122, 108, 0.05), (130, 112, 92, 0.03), (188, 92, 72, 0.01), (222, 54, 50, 0.0)], k=14); M.belt(r, 66, 124, 110, 26); cape(M, r, [(116, 150, 128), (164, 128, 108), (204, 88, 80), (226, 60, 58)], k=12, brass=False)
    M.head(r.at(0, 272, 14, 1.12), beard=136, look=1, wide=1.1, over=40, locks=4, layers=1, stache=1.0); M.hat(r.at(0, 272, 14, 1.12), h=200, lean=0.7, k=8)
    for e in (-1, 1): M.bar(r, [(e * 84, 34, 20), (e * 158, -24, 74), (e * 172, -120, 62)], [(48, 46), (44, 42), (34, 34)], st(1), sec=ngon(8), n=5, ends=('round', 'open'), bev=0.12, tag='leg'); M.bar(r, [(e * 174, -122, 44), (e * 178, -136, 88), (e * 180, -126, 136)], [(28, 22), (30, 24), (16, 14)], mixc(st(3), DEEP, 0.3), n=4, ends=('round', 'round'), up=(0, 1, 0), bev=0.12, tag='foot')
    M.sleeve(r, [(-98, 176, 0), (-150, 96, 50), (-70, 84, 124)], (42, 38, 32, 40)); M.fist(r.at(-52, 84, 150, 0.9, 0.5), 9); M.bar(b, [(-32, 326, 38), (-58, 300, 80), (-70, 262, 104)], (5, 5), GOLD[1], sec=ngon(5), n=5, mat=BRASS, tag='brass')
    M.sleeve(r, [(98, 176, 0), (164, 118, 30), (156, 142, 104)], (42, 38, 32, 40)); l = r.at(156, 142, 142, 1.0, 0, 0.30); M.fist(l, 10); M.bar(l, [(0, -230, 0), (0, 60, 0), (0, 330, 0)], (10, 10), mixc(st(3), DEEP, 0.3), sec=ngon(7), n=4, ends=('round', 'open'), tag='haft')
    for e in (-1, 1): M.shard(l.L([(0, 420, 0), (24, 352, 0), (12, 322, 0), (-12, 322, 0), (-24, 352, 0)]), l.d(0, 0, e), 6, 'all', GOLD[0], ridge=l.L([(0, 396, e * 7), (0, 334, e * 8)]), mat=BRASS, tag='brass', bev=1.5)
    done(M, 'hare', 180)
def block(M, f, a, b, col, bev=5, tag='block', mat=STONE):
    """a squared stone from corner a to corner b, its edges taken off"""
    a, b = V(a), V(b); P = [f(*(a[0] if i & 1 else b[0], a[1] if i & 2 else b[1], a[2] if i & 4 else b[2])) for i in range(8)]; d = float(np.abs(b - a).max()) * f.k / 2; M.hull(f(*((a + b) / 2)), 1, M.bone, col, pts=P, bev=bev * f.k / d, mat=mat, tag=tag, mid=False, axes=(f.d(1, 0, 0), f.d(0, 1, 0), f.d(0, 0, 1)))

def player(end=True):   # one of the two who play: a king on his throne, 3.6 times this. His head, and his right arm in three parts, can move
    M = Mason('player', ['base', 'head', 'arm', 'fore', 'hand'], grain=2.6, seed=5); M.bone = 'base'; f = Fr(); st = M.st; q = lambda i, d=0.0: mixc(st(i), DEEP, d)
    # ---- the throne
    for j in range(3):
        for i in range(4): block(M, f, (-196 + i * 98 + 1.5, j * 62 + 1, -196), (-196 + i * 98 + 96.5, j * 62 + 61, 96 - (2 if j == 1 else 0)), q(i + j, 0.10 + 0.08 * ((i * 3 + j) % 3)), 4)
    block(M, f, (-206, 186, -200), (206, 206, 104), st(2), 5); block(M, f, (-214, -4, -200), (214, 20, 112), st(1), 5); block(M, f, (-130, 0, 112), (130, 26, 300), st(3), 6); block(M, f, (-150, -4, 112), (150, 12, 318), st(1), 5)
    for i in range(3): w = 60; block(M, f, (-186 + i * 124 + 2, 206, -200), (-186 + i * 124 + 122, 330, -150), q(i, 0.12), 5); block(M, f, (-186 + i * 124 + 2, 331, -200), (-186 + i * 124 + 122, 470, -152), q(i + 2, 0.06), 5)
    M.shard(f.L([(-190, 470, -150), (190, 470, -150), (184, 560, -150), (150, 640, -150), (92, 700, -150), (0, 730, -150), (-92, 700, -150), (-150, 640, -150), (-184, 560, -150)]), (0, 0, 1), 50, 'base', st(0), mat=STONE, tag='back', bev=7, dome=2, back=True)
    M.bar(f, [(-176, 478, -146), (-170, 556, -146), (-138, 630, -146), (-86, 684, -146), (0, 712, -146), (86, 684, -146), (138, 630, -146), (170, 556, -146), (176, 478, -146)], (9, 9), GOLD[0], mat=BRASS, sec=BLOCK, n=19, up=(0, 0, 1), tag='brass')
    for e in (-1, 1):
        for y in (300, 420): block(M, f, (e * 192 - 16, y - 100, -204), (e * 192 + 16, y + 22, -136), st(1), 5)
        M.lathe([(0, 44), (14, 40), (26, 26), (28, 10), (22, -2), (26, -8), (26, -16)], (e * 192, 458, -170), 'base', GOLD[0], seg=12, mat=BRASS, tag='brass')
        block(M, f, (e * 178 - 34, 206, -148), (e * 178 + 34, 246, 136), st(1), 6); block(M, f, (e * 178 - 40, 246, -150), (e * 178 + 40, 264, 146), st(2), 5); M.lathe([(0, 82), (20, 82), (33, 76), (33, -76), (20, -82), (0, -82)][::1], (e * 178, 236, 142), 'base', st(0), axis=(1, 0, 0), ahead=(0, 0, 1), seg=14, mat=STONE, tag='scroll')
        for u in (-1, 1): M.lathe([(0, 5), (9, 4), (12, 0)], (e * 178 + u * 82, 236, 142), 'base', GOLD[2], axis=(u, 0, 0), ahead=(0, 0, 1), seg=8, mat=BRASS, tag='brass')
        # a knot on the throne's cheek and one on its front
        for a in range(4): t = a * TAU / 4; g = lambda r, d: (e * 197, 96 + math.sin(t + d) * r, -50 + math.cos(t + d) * r); M.bar(f, [g(14, 0), g(52, -0.5), g(74, 0), g(52, 0.5), g(14, 0)], (6, 6), st(2), sec=KEEL, n=9, up=(e, 0, 0), tag='knot')
        for a in range(4): t = a * TAU / 4 + TAU / 8; g = lambda r, d: (e * 160 + math.cos(t + d) * r * 0.55, 100 + math.sin(t + d) * r, 97); M.bar(f, [g(10, 0), g(46, -0.5), g(66, 0), g(46, 0.5), g(10, 0)], (5.5, 5.5), st(2), sec=KEEL, n=9, up=(0, 0, 1), tag='knot')
    # ---- the king: his robe over his lap and knees, down to his shoes
    us = [-1.0, -0.86, -0.7, -0.52, -0.34, -0.17, 0.0, 0.17, 0.34, 0.52, 0.7, 0.86, 1.0]; knee = lambda u: math.exp(-((abs(u) - 0.52) / 0.24) ** 2); rows = []
    for i, (y, z, uy, uz, w, kn, fo) in enumerate(((222, -30, 1, 0.05, 138, 14, 3), (226, 50, 1, 0.1, 140, 26, 4), (222, 112, 0.92, 0.4, 140, 34, 4), (204, 152, 0.7, 0.7, 139, 36, 3), (168, 174, 0.25, 0.97, 138, 30, 4), (118, 182, 0.0, 1, 138, 20, 7), (68, 190, 0.02, 1, 144, 14, 9), (28, 204, 0.06, 1, 152, 12, 11))):
        rows.append([f(u * w, y + uy * (kn * knee(u) + fo * (1 if j % 2 else -1)) - 46 * max(0, abs(u) - 0.7) / 0.3 * uy, z + uz * (kn * knee(u) + fo * (1 if j % 2 else -1)) - 60 * max(0, abs(u) - 0.7) / 0.3 * uz) for j, u in enumerate(us)])
    M.loft(rows, 'base', st(0), hard=[1] * len(us), C=[f(0, 120, 60)] * len(rows), closed=False, mat=STONE, bev=0.1, rigid=True, tag='robe'); M.bar(f, [tuple(p) for p in rows[-1]], (8, 8), GOLD[0], mat=BRASS, sec=BLOCK, n=len(us), up=(0, 0, 1), tag='brass')
    for e in (-1, 1): M.bar(f, [(e * 62, 44, 180), (e * 66, 46, 232), (e * 70, 44, 270), (e * 73, 62, 296), (e * 74, 82, 292)], [(30, 22), (34, 24), (28, 20), (14, 12), (6, 6)], q(3, 0.25), n=9, ends=('open', 'round'), up=(0, 1, 0), bev=0.13, tag='shoe')
    M.robe(f, [(196, 146, 116, 0.04), (250, 142, 112, 0.03), (320, 156, 116, 0.02), (384, 148, 104, 0.01), (420, 108, 82, 0.0), (448, 64, 58, 0.0)], k=20)
    cloak(M, f, [(210, 176, 128), (300, 180, 138), (372, 172, 130), (424, 130, 102)], 1.45, TAU - 1.45, k=11); cape(M, f, [(318, 206, 164), (374, 186, 144), (414, 142, 112), (448, 82, 76)], k=20); M.belt(f, 256, 146, 116, 30); medal(M, f.at(0, 396, 94), 36, 112, 70)
    # ---- his left hand on the end of his throne's arm
    def grip(b_, e, point=False):
        g = f.at(e * 178, 268, 116); M.bar(f, [(e * 186, 296, 60), (e * 180, 288, 96), (e * 178, 276, 130)], [(28, 23), (35, 19), (34, 17)], st(0), n=6, ends=('open', 'round'), up=(0, 1, 0.3), bev=0.14, tag='hand')
        for i in range(4):
            x = e * 178 + (i - 1.5) * 17; P = [(x, 276, 124), (x, 276, 156), (x, 252, 180), (x, 226, 182)] if not (point and i == (1 if e > 0 else 2)) else [(x, 277, 124), (x, 281, 164), (x, 276, 204), (x, 266, 234)]
            M.bar(f, P, [(8.6, 10), (9, 11), (9, 10), (7, 8)], st(i), sec=ngon(7), n=7, ends=('open', 'round'), up=(0, 1, 0), tag='finger')
        M.bar(f, [(e * 178 - e * 30, 276, 96), (e * 178 - e * 50, 262, 126), (e * 178 - e * 46, 246, 148)], [(11, 12), (11, 12), (8, 9)], st(1), sec=ngon(7), n=5, ends=('open', 'round'), up=(0, 1, 0), tag='finger')
        i = 1 if e > 0 else 2; x = e * 178 + (i - 1.5) * 17; y, z = (279, 146); M.lathe([(9, 6), (13, 5), (14, 0), (13, -5), (9, -6)], (x, y, z), M.bone, GOLD[2], axis=(0, 0, 1), ahead=(0, 1, 0), seg=10, mat=BRASS, tag='brass'); M.hull((x, y + 15, z), (8, 7, 8), M.bone, hexc(0xb23a2c) if e < 0 else hexc(0x3c8a62), k=12, mat=PLAIN, tag='gem', jit=0.03)
    M.sleeve(f, [(-146, 390, 0), (-218, 306, 14), (-188, 296, 66)], (56, 52, 44, 52)); grip('base', -1)
    # ---- and the right, which plays
    M.bone = 'arm'; M.bar(f, [(146, 390, 0), (176, 352, 8), (216, 308, 16)], [(56, 56), (54, 54), (50, 50)], st(0), sec=ngon(9, hard=[1, 1, 0]), n=5, ends=('round', 'round'), bev=0.12, tag='sleeve')
    M.bone = 'fore'; M.bar(f, [(216, 308, 16), (204, 302, 42), (188, 296, 66)], [(47, 47), (45, 45), (51, 51)], st(1), sec=ngon(9, hard=[1, 1, 0]), n=5, ends=('round', 'open'), bev=0.12, tag='sleeve'); d = unit(V(188, 296, 66) - V(216, 308, 16)); M.lathe([(38, 14), (57, 12), (59, 4), (59, -10), (50, -14)], V(188, 296, 66) - d * 4, 'fore', GOLD[1], axis=d, ahead=(0, 1, 0), seg=14, mat=BRASS, tag='brass')
    M.bone = 'hand'; grip('hand', 1, True)
    # ---- his head
    M.bone = 'head'; M.R.seed(3); g = f.at(0, 498, 30, 1.24); M.head(g, beard=262, look=0, wide=1.12, over=66, locks=7, braid=1, stache=1.2); M.hat(g, h=170, lean=0.36, crown=1, k=11)
    if end: done(M, 'player', 190, {'neck': [0, 440, 6], 'shoulder': [146, 390, 0], 'elbow': [216, 308, 16], 'wrist': [188, 296, 66], 'eyes': [40.9, 514, 118]})
    return M
def post():   # what holds the vault up: a face as wide as a door with the arch on its head, and its beard, in a plait, all the way down to the floor. 1,800 high, its back at z -150
    M = Mason('post', ['all'], grain=13.0, seed=9); f = Fr(); st = M.st; q = lambda i, d=0.0: mixc(st(i), DEEP, d)
    for i in range(6): y = 96 + i * 262; block(M, f, (-196, y + 2, -170), (196, min(1660, y + 260), -40), q(i, 0.20 + 0.07 * (i % 2)), 9)
    block(M, f, (-262, -20, -180), (262, 58, 236), st(1), 12); block(M, f, (-226, 58, -180), (226, 104, 200), st(2), 10); M.bar(f, [(-240, 60, -170), (-240, 60, 214), (240, 60, 214), (240, 60, -170)], (13, 13), GOLD[0], mat=BRASS, sec=BLOCK, n=4, up=(0, 1, 0), tag='brass')
    block(M, f, (-272, 1722, -190), (272, 1804, 250), st(2), 12); block(M, f, (-240, 1668, -180), (240, 1724, 214), st(1), 10)
    for i in range(7): x = -198 + i * 66; block(M, f, (x - 21, 1732, 236), (x + 21, 1792, 268), q(i, 0.05), 6)
    M.bar(f, [(-246, 1668, -170), (-246, 1668, 222), (246, 1668, 222), (246, 1668, -170)], (12, 12), GOLD[0], mat=BRASS, sec=BLOCK, n=4, up=(0, 1, 0), tag='brass')
    g = f.at(0, 1500, -8, 2.42); M.head(g, beard=0, look=0, wide=1.0, stache=1.0)
    # its hair and its beard, from the cheeks in to where the plait begins
    for e in (-1, 1):
        for i, (x, y, z, x2) in enumerate(((176, 1530, 20, 236), (182, 1450, 60, 206))): M.lock([(e * x, y + 90, z - 60), (e * x2, y - 40, z - 20), (e * (x2 - 60), y - 250, z + 20), (e * (x2 - 120), y - 380, z + 60)], [70, 96, 84, 44], 46, 'all', st(i), up=(e * 0.5, 0.1, 1), ridges=4, st=8, mat=STONE, groove=0.5, tag='beard', dark=0.6)
    for ly in range(2):
        for i in range(5 + ly): u = (i - (4 + ly) / 2) / ((4 + ly) / 2); M.lock([(u * 138, 1392 + 50 * abs(u) ** 1.5, 150 - 80 * u * u + 12 * ly), (u * 150, 1290, 196 - 70 * u * u + 18 * ly), (u * 84, 1170, 196 - 20 * u * u + 14 * ly), (u * 40, 1080, 176 + 8 * ly)], [96, 120, 92, 54], 56, 'all', st(i + ly), up=(u * 0.5, 0.1, 1), ridges=4, st=8, mat=STONE, groove=0.5, tag='beard', dark=0.58)
    n = 15; turns = 1.72
    for s_ in range(3):
        pt = []
        for i in range(n): t = i / (n - 1); a = t * TAU * turns + s_ * TAU / 3; pt.append((94 * (1 - 0.16 * t) * math.sin(a), 1096 - t * 880, 118 + 44 * math.sin(2 * a + 0.4)))
        M.lock(pt, [104] * n, 62, 'all', st(s_), up=(0, 0, 1), ridges=4, st=26, mat=STONE, groove=0.5, tag='braid', dark=0.58, prof=lambda t: 1.0, bow=0.72)
    for y, r in ((1108, 116), (214, 104)): M.lathe([(r - 34, 36), (r - 4, 34), (r + 8, 22), (r + 8, -22), (r - 4, -34), (r - 34, -36)], (0, y, 112), 'all', GOLD[0], seg=16, sz=0.82, mat=BRASS, tag='brass'); [M.stud(V(math.sin(a) * (r + 8), y, 112 + math.cos(a) * (r + 8) * 0.82), V(math.sin(a), 0, math.cos(a)), 13) for a in (-0.9, -0.3, 0.3, 0.9)]
    for i in range(5): u = (i - 2) / 2; M.lock([(u * 60, 200, 118), (u * 96, 140, 140 - 20 * abs(u)), (u * 74, 96, 150 - 20 * abs(u))], [58, 70, 22], 34, 'all', st(i), up=(u * 0.4, 0, 1), ridges=3, st=5, mat=STONE, tag='beard')
    done(M, 'post', 330)

def spout():   # one of the mouths the gold is poured into the strong room by: a face twice as high as a gnome, let into the wall, with its mouth open. Its middle at 0, about 1,300 across
    M = Mason('spout', ['all'], grain=13.0, seed=14); f = Fr(); st = M.st; M.lathe([(0, -10), (560, -10), (590, 30), (640, 40), (664, 20), (664, -60)], (0, 0, 0), 'all', st(3), axis=(0, 0, 1), ahead=(0, 1, 0), seg=28, mat=STONE, tag='round')
    M.lathe([(604, 44), (618, 58), (640, 58), (652, 40)], (0, 0, 0), 'all', GOLD[0], axis=(0, 0, 1), ahead=(0, 1, 0), seg=28, mat=BRASS, tag='brass')
    for j in range(14): a = (j + 0.5) / 14 * TAU; M.stud(V(math.sin(a) * 574, math.cos(a) * 574, 26), V(0, 0, 1), 26)
    g = f.at(0, 150, -150, 4.7); M.head(g, beard=0, look=1, wide=1.0, stache=1.0, ears=False)
    # the mouth: a ring of brass round the dark, and a lip that carries out over the floor
    k = 24; mo = lambda a, r, z: V(math.sin(a) * 196 * r, -196 + math.cos(a) * 128 * r, z)
    M.loft([[mo(j / k * TAU, 1.22, 236) for j in range(k)], [mo(j / k * TAU, 1.12, 268) for j in range(k)], [mo(j / k * TAU, 1.0, 262) for j in range(k)], [mo(j / k * TAU, 0.96, 60) for j in range(k)]], 'all', GOLD[1], hard=[0] * k, C=[V(0, -196, 0)] * 2 + [V(0, -196, 900)] * 2, mat=BRASS, bev=0.0, rigid=True, tag='brass')
    M.shard([mo(j / 14 * TAU, 0.97, 70) for j in range(14)], (0, 0, 1), 6, 'all', hexc(0x17110c), mat=PLAIN, tag='dark', bev=1)
    A = [math.radians(d) for d in range(-90, 91, 18)]; RW = ((172, 92, -190, 110), (178, 96, -192, 260), (184, 90, -200, 400), (180, 78, -214, 500))
    M.loft([[V(math.sin(a) * (w + 20), y - math.cos(a) * (h + 20), z) for a in A] for w, h, y, z in RW], 'all', GOLD[0], hard=[0] * len(A), C=[V(0, y, z) for w, h, y, z in RW], closed=False, mat=BRASS, bev=0.0, rigid=True, tag='lip')
    P, N, T, F = [], [], [], []
    for r, (w, h, y, z) in enumerate(RW):
        for a in A: P.append(V(math.sin(a) * w, y - math.cos(a) * h, z)); N.append(V(-math.sin(a), math.cos(a), 0)); T.append((a * 14, z / 13, 0))
    n = len(A); F = [f_ for r in range(3) for c_ in range(n - 1) for f_ in ((r * n + c_, r * n + c_ + 1, r * n + n + c_ + 1), (r * n + c_, r * n + n + c_ + 1, r * n + n + c_))]; M.piece(P, N, T, M._out(P, N, F), GOLD[1], BRASS, 'all', tag='lip', lit=0.5)
    w, h, y, z = RW[-1]; M.strand([V(math.sin(a) * (w + 10), y - math.cos(a) * (h + 10), z) for a in A], (15, 15), 'all', GOLD[2], sec=ngon(6), n=n, mat=BRASS, up=(0, 0, 1), bev=0.0, ends=('round', 'round'), rigid=True, tag='lip')
    for e in (-1, 1): M.strand([V(e * (w_ + 10), y_ + 2, z_) for w_, h_, y_, z_ in RW], (13, 11), 'all', GOLD[2], sec=ngon(6), n=5, mat=BRASS, bev=0.0, ends=('open', 'round'), rigid=True, tag='lip')
    for ly in range(2):
        for i in range(7 + ly): u = (i - (6 + ly) / 2) / ((6 + ly) / 2); M.lock([(u * 300, -300 + 180 * u * u, 170 - 110 * u * u + 14 * ly), (u * 340, -430 + 130 * abs(u), 200 - 120 * u * u + 20 * ly), (u * 270, -570 + 110 * abs(u), 160 - 90 * u * u + 16 * ly), (u * 210, -670 + 120 * abs(u), 100 - 50 * u * u)], [120, 150, 120, 40], 64, 'all', st(i + ly), up=(u * 0.5, -0.1, 1), ridges=4, st=8, mat=STONE, groove=0.5, tag='beard', dark=0.58)
    done(M, 'spout', 330)

RUNE = ([((-.4, -1), (-.4, 1)), ((-.4, 1), (.5, .3)), ((.5, .3), (-.4, -.1))], [((-.4, -1), (-.4, 1)), ((.4, -1), (.4, 1)), ((-.4, .4), (.4, -.3))], [((0, -1), (0, 1)), ((0, 1), (.55, .4)), ((0, 1), (-.55, .4))], [((-.4, -1), (-.4, 1)), ((-.4, 1), (.5, .5)), ((-.4, .3), (.5, -.2))], [((0, -1), (0, 1)), ((-.5, .5), (.5, -.3))], [((-.45, -1), (0, 1)), ((0, 1), (.45, -1)), ((-.25, -.1), (.25, -.1))], [((-.4, 1), (.4, .4)), ((.4, .4), (-.4, -.3)), ((-.4, -.3), (.4, -1))])
def coin():   # the door of the strong room: a coin as high as a house, with the first king's face on it. Its middle at 0, 800 across from there, 170 thick
    M = Mason('coin', ['all'], grain=12.0, seed=6); M.pal = [hexc(0xe0ac44), hexc(0xcf9a38), hexc(0xecc05c), hexc(0xb98530)]; M.mt = BRASS; f = Fr(); st = M.st; c = (0, 0, 0)
    for z in (1, -1):
        M.lathe([(0, 40), (560, 40), (566, 58), (590, 62), (596, 46), (712, 46), (724, 84), (786, 84), (800, 66), (800, 0)], c, 'all', st(0), axis=(0, 0, z), ahead=(0, 1, 0), seg=40, mat=BRASS, tag='coin')
        for j in range(22):
            a = j / 22 * TAU; r = f.at(math.sin(a) * 654 * z, math.cos(a) * 654, 48 * z, 1.0, 0 if z > 0 else math.pi, 0, 0); ca, sa = math.cos(a), math.sin(a)
            for p, q in RUNE[(j * 3 + (z > 0)) % 7]: w = lambda v: (v[0] * 34 * ca + v[1] * 44 * sa, -v[0] * 34 * sa + v[1] * 44 * ca, 4); M.bar(r, [w(p), w(q)], (8, 9), hexc(0x9a6c28), sec=KEEL, n=2, up=(0, 0, 1), ends=('round', 'round'), tag='rune')
    for j in range(60): a = (j + 0.5) / 60 * TAU; d = V(math.sin(a), math.cos(a), 0); M.strand([d * 800 + V(0, 0, -58), d * 806, d * 800 + V(0, 0, 58)], [(15, 9), (17, 10), (15, 9)], 'all', st(2), sec=KEEL, n=3, mat=BRASS, up=d, bev=0.0, ends=('round', 'round'), rigid=True, tag='rim')
    g = f.at(0, 60, 40, 3.5); g.m = g.m @ np.diag([1, 1, 0.42]); M.head(g, beard=112, look=0, wide=1.35, over=0, locks=7, stache=1.05); M.hat(g, h=60, lean=0.1, crown=1, k=8, up=20)
    done(M, 'coin', 330)

BRK = [hexc(0x6a4630), hexc(0x54372a), hexc(0x7d563a), hexc(0x4a3026)]; BERRY = [hexc(0x4a2f70), hexc(0x5e3d8c), hexc(0x3a2456)]; LEAFC = [hexc(0x3f5c34), hexc(0x4f7040), hexc(0x33492c)]
def wound(M, S, pts, r, seed=0, c=(0, 0), far=560, lift=0.55, thorns=5, berries=2, leaves=3, bone='all', cap=250, tip=True):
    """a root of the Blight wound round what stands there. pts: (angle, height[, more off it]) one after another; r: its thickness, thinner toward its end"""
    R = random.Random(seed); P = []; U = []
    for q in pts:
        a, y = q[0], q[1]; d = V(math.sin(a), 0, math.cos(a)); h = S.ray(V(c[0], y, c[1]) + d * far, -d); rr = min(cap, float((h[0] - V(c[0], y, c[1])) @ d)) if h is not None and h[0] is not None else 90.0; P.append((d, y, rr, q[2] if len(q) > 2 else 0.0))
    rs = [max(p[2], 0.5 * (max(P[max(i - 1, 0)][2], P[min(i + 1, len(P) - 1)][2]) + p[2]) - 12) for i, p in enumerate(P)]; L = [V(c[0], y, c[1]) + d * (rr + r * lift + o) for (d, y, _, o), rr in zip(P, rs)]; n = len(L)
    rad = [(r * (1 - 0.62 * (i / (n - 1)) ** 1.6), r * (1 - 0.62 * (i / (n - 1)) ** 1.6) * 0.9) for i in range(n)]; mid = V(c[0], 0, c[1]); up = lambda p, t: unit(V(p[0] - mid[0], 0, p[2] - mid[2]))
    M.strand(L, rad, bone, BRK[seed % 4], sec=HEX, n=n * 2 + 1, mat=ROOT, up=up, twist=0.5, bev=0.0, ends=('round', 'point' if tip else 'round'), jag=0.09, rigid=True, tag='root', lit=0.35); Q, _ = spline(L, 40)
    for i in range(thorns): k = 2 + int(R.random() * 34); p = Q[k]; o = up(p, 0); t = unit(Q[k + 1] - Q[k - 1]); s_ = cross(t, o) * R.choice((-1, 1)); d = unit(o + s_ * R.uniform(0.1, 0.9) + t * 0.5); w = r * (1 - 0.6 * k / 40); M.strand([p + d * w * 0.4, p + d * w * 1.7, p + d * w * 2.6 + t * w * 0.7], [w * 0.36, w * 0.24, w * 0.05], bone, hexc(0xc9a878), sec=ngon(4), n=3, mat=HORN, bev=0.0, ends=('open', 'point'), rigid=True, tag='thorn', lit=0.35)
    for i in range(berries):
        k = 5 + int(R.random() * 30); p = Q[k]; o = up(p, 0); t = unit(Q[k + 1] - Q[k - 1]); s_ = cross(t, o); b0 = p + o * r * 0.7
        for j in range(3): e = b0 + o * r * R.uniform(0.5, 1.0) + s_ * r * (j - 1) * 0.95 + t * r * R.uniform(-0.5, 0.5); z = r * R.uniform(0.52, 0.72); M.hull(e, z, bone, BERRY[(i + j) % 3], k=12, mat=PLAIN, tag='berry', jit=0.03, bev=0.0, mid=False, lit=0.4); M.dab(Surf([e + V(x, y, w) * z * 0.8 for x, y, w in ((1, 0, 0), (-1, 0, 0), (0, 1, 0), (0, -1, 0), (0, 0, 1), (0, 0, -1))], [(0, 2, 4), (2, 1, 4), (1, 3, 4), (3, 0, 4), (2, 0, 5), (1, 2, 5), (3, 1, 5), (0, 3, 5)]), e + unit(o + V(0, 0.8, 0)) * z, z * 0.2, bone, hexc(0xd8b0f0), off=z * 0.36, k=5, tag='berry', lit=0.6)
    for i in range(leaves): k = 4 + int(R.random() * 32); p = Q[k]; o = up(p, 0); t = unit(Q[k + 1] - Q[k - 1]); s_ = cross(t, o) * (1 if i % 2 else -1); M.clump([p + o * r * 0.6, p + o * r * 1.2 + s_ * r * 1.3 + V(0, r * 0.5, 0), p + o * r * 1.0 + s_ * r * 2.7 - V(0, r * 0.6, 0)], r * 1.6, r * 0.34, bone, LEAFC[i % 3], up=unit(o + V(0, 0.6, 0)), st=4, mat=LEAF, tag='leaf', under=True, lit=0.4)
    return L
def only(M, k0):   # keep what was laid on, and forget what it was laid on
    keep = [i for i, k in enumerate(M.K) if k >= k0]; at = {v: i for i, v in enumerate(keep)}; M.F = [tuple(at[i] for i in f) for f in M.F if all(i in at for i in f)]
    for k in ('P', 'N', 'C', 'T', 'W', 'ao', 'K', 'lit'): L = getattr(M, k); setattr(M, k, [L[i] for i in keep])
def rooted(M, name, k0, reach, points=None): M.finish(reach=reach, ground=0, floor=0.42, tint=(0.66, 0.56, 0.5), power=1.0); only(M, k0); M.name = name; M.report(); M.export(os.path.join(OUT, 'beh_%s.json' % name), points)

def manroots():   # what holds a stone man: round his plinth, up him twice about, over the shield
    M = guard(False); S = M.outside(); k0 = M.n; T = TAU
    wound(M, S, [(-0.7 + i * 0.52, 16 + 27 * i + 8 * math.sin(i * 1.7)) for i in range(17)], 25, 1, thorns=8, berries=3, leaves=4)
    wound(M, S, [(2.5 - i * 0.55, 10 + 25 * i + 10 * math.sin(i * 1.3)) for i in range(13)], 21, 2, thorns=6, berries=2, leaves=4)
    wound(M, S, [(0.5 + i * 0.42, 12 + 13 * i) for i in range(9)], 17, 3, thorns=4, berries=1, leaves=2); wound(M, S, [(4.3 - i * 0.3, 90 + 52 * i) for i in range(8)], 15, 5, thorns=4, berries=1, leaves=3)
    for i in range(7): a = i / 7 * T + 0.3; d = V(math.sin(a), 0, math.cos(a)); e = V(-d[2], 0, d[0]) * (1 if i % 2 else -1); M.strand([d * 196 + V(0, 76, 0), d * 240 + V(0, 52, 0), d * 268 + e * 24 + V(0, 14, 0), d * (318 + 26 * (i % 3)) + e * 76 + V(0, 4, 0)], [18, 19, 15, 5], 'all', BRK[i % 4], sec=HEX, n=8, mat=ROOT, up=(0, 1, 0), bev=0.0, ends=('round', 'point'), jag=0.08, rigid=True, tag='foot', lit=0.35)
    rooted(M, 'manroots', k0, 170)

def playerroots():   # and what holds the king it has taken: over his throne and himself, from the floor to his crown
    M = player(False); S = M.outside(); k0 = M.n; c = (0, -20); b = 'base'
    wound(M, S, [(-0.9 + i * 0.42, 10 + 30 * i + 14 * math.sin(i * 1.9)) for i in range(16)], 24, 1, c, thorns=9, berries=4, leaves=5, bone=b, cap=400); wound(M, S, [(3.4 - i * 0.46, 14 + 34 * i + 16 * math.sin(i * 1.3)) for i in range(17)], 21, 2, c, thorns=9, berries=4, leaves=5, bone=b, cap=400)
    wound(M, S, [(1.9 + i * 0.4, 20 + 44 * i) for i in range(14)], 18, 3, c, thorns=7, berries=3, leaves=4, bone=b, cap=400); wound(M, S, [(-1.9 + i * 0.24, 200 + 30 * i) for i in range(12)], 17, 4, c, thorns=6, berries=3, leaves=4, bone=b, cap=400); wound(M, S, [(-2.6 + i * 0.5, 470 + 20 * i) for i in range(10)], 15, 5, c, thorns=5, berries=2, leaves=3, bone=b, cap=400)
    wound(M, S, [(0.2 - i * 0.22, 8 + 44 * i) for i in range(11)], 22, 7, c, thorns=6, berries=3, leaves=4, bone=b, cap=400)
    for i in range(12): a = i / 12 * TAU + 0.2; d = V(math.sin(a), 0, math.cos(a)); e = V(-d[2], 0, d[0]) * (1 if i % 2 else -1); o = V(0, 0, 60 * max(0, d[2])); M.strand([d * 190 + o + V(0, 120 + 40 * (i % 3), 0), d * 246 + o + V(0, 70, 0), d * 300 + o + e * 24 + V(0, 18, 0), d * (400 + 40 * (i % 4)) + o + e * 90 + V(0, 5, 0), d * (500 + 50 * (i % 3)) + o + e * 60 + V(0, -4, 0)], [22, 24, 20, 14, 4], b, BRK[i % 4], sec=HEX, n=9, mat=ROOT, up=(0, 1, 0), bev=0.0, ends=('round', 'point'), jag=0.08, rigid=True, tag='foot', lit=0.35)
    rooted(M, 'playerroots', k0, 190)
def tomb():   # the two leaves of the door to the tombs: on each one a king of the hold laid out asleep, half out of the stone, under an arch, with a beast of his at his feet. Each in a frame of its own: its middle at 0, 2,000 high, the door's face at z 0
    M = Mason('tomb', ['l', 'r'], grain=11.0, seed=31); st = M.st; q_ = lambda i, d=0.0: mixc(st(i), DEEP, d)
    for b_ in ('l', 'r'): M.bone = b_; f0 = Fr(); M.shard(f0.L([(-380, 0, 0), (380, 0, 0), (380, 2000, 0), (-380, 2000, 0)]), (0, 0, 1), 60, b_, st(0), mat=STONE, tag='leaf')
    k0 = M.n
    for w, b_ in enumerate(('l', 'r')):
        M.bone = b_; f0 = Fr(); arch = lambda r, h: [(-r, 236, h), (-r, 900, h), (-r, 1552, h)] + [(-math.cos(a) * r, 1552 + math.sin(a) * r * 1.06, h) for a in (i / 12 * math.pi for i in range(1, 12))] + [(r, 1552, h), (r, 900, h), (r, 236, h)]
        # the arch he lies under: a moulding of stone, a line of brass inside it, a sill with his name on it
        M.bar(f0, arch(326, 14), (30, 26), q_(1, 0.08), sec=BLOCK, n=44, up=(0, 0, 1), tag='arch'); M.bar(f0, arch(290, 10), (9, 15), GOLD[0], mat=BRASS, sec=BLOCK, n=44, up=(0, 0, 1), tag='brass')
        block(M, f0, (-352, 96, -20), (352, 214, 44), q_(2, 0.05), 9); block(M, f0, (-366, 214, -20), (366, 244, 62), q_(0, 0.0), 8); block(M, f0, (-366, 70, -20), (366, 98, 56), q_(0, 0.05), 8)
        for j in range(7):
            r = f0.at(-270 + j * 90, 155, 44)
            for p, q in RUNE[(j * 2 + w * 3) % 7]: M.bar(r, [(p[0] * 40, p[1] * 38, 4), (q[0] * 40, q[1] * 38, 4)], (7, 8), GOLD[1], mat=BRASS, sec=KEEL, n=2, up=(0, 0, 1), ends=('round', 'round'), tag='rune')
        for e in (-1, 1):   # a knot of stone in either corner over the arch
            c = f0.at(e * 292, 1888, 8)
            for a in range(4): t = a * TAU / 4 + TAU / 8; g = lambda r, d: (math.cos(t + d) * r, math.sin(t + d) * r, 6); M.bar(c, [g(8, 0), g(36, -0.55), g(56, 0), g(36, 0.55), g(8, 0)], (6.5, 9), st(2), sec=KEEL, n=9, up=(0, 0, 1), tag='knot')
            M.stud(c(0, 0, 8), V(0, 0, 1), 15)
        # the king
        f = f0.at(0, 428, 16, 1.6); f.m = f.m @ np.diag([1.0, 1.0, 0.56]); b = f.at(0, 0, 0)
        rows = [(0, 156, 120, 0.075), (60, 148, 116, 0.07), (170, 134, 112, 0.05), (258, 126, 108, 0.03), (330, 140, 108, 0.02), (392, 134, 98, 0.01), (428, 100, 80, 0.0), (450, 60, 54, 0.0)] if w == 0 else [(0, 168, 124, 0.08), (60, 160, 122, 0.075), (170, 146, 122, 0.05), (258, 144, 124, 0.02), (330, 150, 116, 0.015), (392, 138, 100, 0.01), (428, 102, 82, 0.0), (450, 62, 56, 0.0)]
        M.robe(b, rows, k=18); cloak(M, b, [(-6, 190, 96), (120, 172, 92), (260, 166, 90), (380, 160, 90), (426, 122, 80)], 1.2, TAU - 1.2, k=13, fold=0.05); cape(M, b, [(326, 172, 128), (380, 164, 118), (418, 128, 100), (450, 76, 70)], k=18); M.belt(b, 252, 132 if w == 0 else 148, 114 if w == 0 else 130, 28); M.bar(b, [(math.sin(a) * rows[0][1] * 1.02, 4, math.cos(a) * rows[0][2] * 1.04) for a in (-1.5 + i * 0.25 for i in range(13))], (8, 9), GOLD[0], mat=BRASS, sec=BLOCK, n=25, up=(0, 1, 0), tag='brass')
        for e in (-1, 1): M.bar(f, [(e * 50, 14, 76), (e * 55, -4, 122), (e * 60, -12, 152)], [(29, 24), (33, 26), (24, 19)], q_(3, 0.18), n=6, ends=('open', 'round'), up=(0, 1, 0.2), bev=0.13, tag='shoe')
        g = f.at(0, 500, 34, 1.22); g.m = g.m @ np.diag([1, 1, 1.2])
        if w == 0:   # one with a sword down the middle of him, his hands one on the other on its pommel, his beard in tails with rings on them
            M.head(g, beard=128, look=3, wide=1.16, over=30, locks=6, braid=1, stache=1.12); M.hat(g, h=176, lean=0.1, crown=1, k=9); s = b.at(0, -14, 190)
            M.shard(s.L([(-25, 206, 0), (25, 206, 0), (23, 58, 0), (0, 0, 0), (-23, 58, 0)]), s.d(0, 0, 1), 12, b_, st(2), ridge=s.L([(0, 194, 14), (0, 46, 12)]), mat=STONE, tag='sword', bev=3)
            M.bar(s, [(-86, 206, 0), (-48, 213, 0), (0, 215, 0), (48, 213, 0), (86, 206, 0)], [(9, 11), (12, 14), (16, 18), (12, 14), (9, 11)], GOLD[0], n=7, mat=BRASS, ends=('round', 'round'), up=(0, 0, 1), tag='brass', bev=0.12); M.bar(s, [(0, 216, 0), (0, 318, 0)], (13, 15), mixc(st(3), DEEP, 0.4), sec=ngon(8), n=3, tag='haft'); M.lathe([(0, 30), (17, 26), (28, 11), (28, -8), (14, -22)], s(0, 326, 0), b_, GOLD[2], seg=12, mat=BRASS, tag='brass')
            for e in (-1, 1):
                u_ = 0 if e < 0 else 17; M.sleeve(b, [(e * 138, 384, 0), (e * 184, 292, 70), (e * 104, 322, 156)], (52, 48, 41, 45)); h = b.at(e * 38, 336 + u_, 190, 1.0, -e * 0.4)
                M.bar(b, [(e * 146, 306, 128), (e * 96, 324 + u_ * 0.6, 168), (e * 62, 335 + u_, 184), (e * 30, 341 + u_, 194)], [(29, 27), (31, 25), (37, 21), (33, 15)], st(0), n=7, ends=('open', 'round'), up=(0, 1, 0), bev=0.14, tag='hand')
                for i in range(4): z = 26 - i * 17; M.bar(h, [(e * 4, 6, z), (-e * 26, 9, z * 0.96), (-e * 50, -2, z * 0.9), (-e * 58, -22, z * 0.86)], [(9.5, 9), (9.5, 10), (9, 9), (7, 7)], st(i), sec=ngon(6), n=6, ends=('open', 'round'), up=(0, 1, 0), tag='finger')
        else:        # and one who is broad, with all of his beard, and a hammer held across him
            M.head(g, beard=236, look=3, wide=1.36, over=60, locks=7, stache=1.2); M.hat(g, h=140, lean=0.1, crown=1, k=11); s = b.at(-6, 196, 176, 1.0, 0, 0, 0.9)
            M.bar(s, [(0, -196, 0), (0, 0, 0), (0, 176, 0)], (13, 14), mixc(st(3), DEEP, 0.35), sec=ngon(8), n=4, ends=('round', 'open'), tag='haft'); block(M, s, (-74, 168, -44), (74, 252, 40), st(2), 9, 'hammer')
            for x in (-62, 62): block(M, s, (x - 14, 160, -50), (x + 14, 260, 48), GOLD[0], 6, 'brass', BRASS)
            M.lathe([(16, 20), (24, 14), (24, -14), (16, -20)], s(0, 150, 0), b_, GOLD[1], axis=s.d(0, 1, 0), ahead=s.d(0, 0, 1), seg=10, mat=BRASS, tag='brass'); M.stud(s(0, 210, 40), s.d(0, 0, 1), 17); M.hull(s(0, -204, 0), (20, 22, 20), b_, GOLD[2], k=12, mat=BRASS, tag='brass', jit=0.04)
            for e, y in ((-1, 62), (1, -84)):
                h = s.at(0, y, 0, 1.12, math.pi * 0.5 * e * 0); c = s(0, y, 0); M.sleeve(b, [(e * 142, 384, 0), (e * 190, 288, 66), tuple(((c - b.o) @ np.linalg.inv(b.m).T / b.k) + V(e * 52, 8, -10))], (54, 50, 43, 47)); M.fist(h, 13)
        # what sleeps at his feet: his hare; his hedgehog
        d = f0.at(0, 284, 40, 1.24); d.m = d.m @ np.diag([1, 1, 0.8]); c1, c2, c3 = q_(3, 0.12), q_(1, 0.04), q_(2, 0.0)
        if w == 0:
            M.hull(d(-44, 30, 10), (150, 58, 66), b_, c1, k=26, mat=STONE, tag='beast', jit=0.05, sq=0.9); M.hull(d(-118, 34, 26), (78, 58, 60), b_, c2, k=20, mat=STONE, tag='beast', jit=0.05); M.hull(d(-196, 22, 8), (30, 28, 28), b_, c3, k=14, mat=STONE, tag='beast', jit=0.1); M.hull(d(128, 22, 44), (68, 44, 48), b_, c2, k=22, mat=STONE, tag='beast', jit=0.04, axes=(d.d(1, -0.16, 0), d.d(0.16, 1, 0), d.d(0, 0, 1))); M.hull(d(184, 8, 50), (25, 20, 24), b_, c3, k=14, mat=STONE, tag='beast', jit=0.05); M.hull(d(206, 13, 54), (9, 7, 10), b_, DEEP, k=9, mat=STONE, tag='beast', jit=0.03)
            for z, y in ((58, 52), (26, 62)): M.lock(d.L([(104, y - 6, z), (40, y + 26, z + 6), (-34, y + 18, z + 8), (-92, y - 2, z + 4)]), [20, 40, 34, 8], 18, b_, c3, up=d.d(0, 0.5, 1), ridges=2, st=6, mat=STONE, tag='ear')
            M.bar(d, [(132, 36, 86), (146, 32, 92), (162, 36, 84)], [(3, 4), (4, 5), (3, 4)], DEEP, sec=KEEL, n=5, up=(0, 0, 1), ends=('point', 'point'), tag='eye')
            for x, y in ((70, -14), (-60, -16)): M.bar(d, [(x - 40, y + 8, 58), (x + 6, y, 74), (x + 48, y - 2, 78)], [(18, 18), (18, 16), (13, 11)], c2, sec=ngon(7), n=5, ends=('round', 'round'), up=(0, 1, 0), tag='paw')
        else:
            M.hull(d(-20, 24, 8), (150, 78, 70), b_, q_(3, 0.4), k=26, mat=STONE, tag='beast', jit=0.04)
            for r in range(6):   # his quills, row over row, lying back
                t = 0.16 + r * 0.24; n_ = (9, 9, 8, 7, 5, 3)[r]
                for i in range(n_):
                    a = (i + (0.5 if r % 2 else 0.0) - (n_ - 1) / 2) / 9 * 2.7; n = V(math.sin(a) * math.cos(t), math.sin(t), math.cos(a) * math.cos(t)); p = d(-20 + n[0] * 146, 24 + n[1] * 74, 8 + n[2] * 66); ax = unit(V(n[0] * 0.5 - 0.62, n[1] * 0.8 + 0.22, n[2] * 0.62)); M.lathe([(0, 58), (7, 34), (12, 0), (9, -8)], p, b_, st(i + r), axis=ax, ahead=(0.2, 1, 0.3), seg=5, mat=STONE, tag='quill')
            M.hull(d(122, 6, 40), (58, 34, 40), b_, c2, k=18, mat=STONE, tag='beast', jit=0.05); M.hull(d(176, -4, 46), (24, 15, 18), b_, c3, k=12, mat=STONE, tag='beast', jit=0.04); M.hull(d(200, 0, 48), (10, 9, 10), b_, DEEP, k=9, mat=STONE, tag='beast', jit=0.03); M.hull(d(92, 34, 58), (18, 20, 9), b_, c3, k=11, mat=STONE, tag='ear', jit=0.05); M.bar(d, [(120, 18, 74), (132, 13, 79), (146, 16, 74)], [(3, 4), (4, 5), (3, 4)], DEEP, sec=KEEL, n=5, up=(0, 0, 1), ends=('point', 'point'), tag='eye')
            for x in (70, 118): M.bar(d, [(x - 22, -22, 56), (x + 20, -26, 70)], [(12, 12), (10, 9)], c3, sec=ngon(7), n=3, ends=('round', 'round'), up=(0, 1, 0), tag='paw')
    M.F = [t for t in M.F if M.K[t[0]] < k0 or max(M.P[i][2] for i in t) > -4]; M.finish(reach=230, floor=0.32, tint=(0.66, 0.56, 0.5), power=1.05); only(M, k0); M.report(); M.export(os.path.join(OUT, 'beh_tomb.json'))
def done(M, name, reach, points=None):
    M.finish(reach=reach, ground=0, floor=0.34, tint=(0.66, 0.56, 0.5), power=1.0); M.report(); M.export(os.path.join(OUT, 'beh_%s.json' % name), points)
if __name__ == '__main__':
    for w in WHO: globals()[w]()
