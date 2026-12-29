# (NOTES 518, 549, 550) What goes with the Mother Mold (she herself is beh_mother.py): the roots she sends through the floor, a coal of the dragon's fire, a toadstool that spins, spikes of
# mushroom that fly out of her cap; and what grows round her: mushrooms, pins of mold, and her children, half grown.
# python3 beh_moth.py OUTDIR   ->   beh_moth.json, one plain mesh to a name (src/stone.js). x right, y up, z ahead; game units.
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from stone import *

OUT = sys.argv[1] if len(sys.argv) > 1 else '.'
PARTS = ['root', 'vine', 'coal', 'spike', 'top', 'wheel', 'eye', 'toad', 'thin', 'puff', 'pins', 'child', 'childb']
IVO = [hexc(0xe2ddca), hexc(0xd6d2c0), hexc(0xece8d8), hexc(0xcbcab8)]; MOULD = hexc(0x5f8fb4); MOLD = [hexc(0x4f80a8), hexc(0x6a9cc0), hexc(0x3f6c94), hexc(0x86b2cc)]; DK = hexc(0x2e2430); LIP = [hexc(0x38506e), hexc(0x2f4460)]; INK = hexc(0x2c4460)
HAIRC = [hexc(0xe4e8e2), hexc(0xc8d6da), hexc(0xf2f1e6), hexc(0xaec4d2)]; CAP = [hexc(0xb02a1e), hexc(0xc23a26), hexc(0x9c2219), hexc(0xcf4a30)]; WART = [hexc(0xf4ead0), hexc(0xe6d8b6)]; GILL = [hexc(0xefe0c0), hexc(0xe0cda6)]
BONEC = [hexc(0xeadcb8), hexc(0xdccba2), hexc(0xf2e8cc), hexc(0xccb88c)]; TOOTH = [hexc(0xf6ecd0), hexc(0xeadcb4)]; CLAWC = [hexc(0x3a2c2a), hexc(0x4e3a30)]; BROWN = [hexc(0x8a5630), hexc(0x9c6a3a), hexc(0x74452a), hexc(0xb07c44)]; BARKC = [hexc(0x7a4a30), hexc(0x8e5a3a), hexc(0x643a28)]; CAPB = [hexc(0x3f8fae), hexc(0x4fa2bc), hexc(0x357c9c)]
M = Mason('moth', PARTS, grain=9.0, unit=8, seed=11); f = Fr(); R = M.R
OFF = (0.0, 0.0, 0.0)      # where the piece being made sits on the head
def st(i=None):      # her flesh: pale in the middle of her face, and blue where the mold comes up: at the temples, under the jaw, down the neck
    c0 = M.tone(IVO, i)
    ox, oy, oz = OFF; return lambda p, n, t: mixc(c0, MOULD, 0.75 * max(sstep(70, 112, abs(p[0] + ox)) * sstep(175, 95, p[1] + oy), sstep(-20, -100, p[1] + oy), sstep(-20, -90, p[2] + oz) * 0.8))
def rod(pts, r, col, **k): return M.strand(f.L(pts), r, M.bone, col, **k)      # a bar whose upper side is told place by place
def hd(i=None): c0 = M.tone(IVO, i); return c0      # a hand's

def rnd(b, c, nn, s, k=0, tall=0.24, col=None):      # a round of mold: a cushion, blue, with the white it grows by round it. c: where, nn: off what it lies on, s: how big
    u = unit(cross(nn, V(0.31, 0.2, 0.93))); v = cross(nn, u); m = 11; w = [1 + 0.13 * math.sin(q * 2.1 + k) + 0.07 * math.sin(q * 4.3 + k * 2) for q in range(m)]; P = lambda f_, h: [c + (u * math.cos(q / m * TAU) + v * math.sin(q / m * TAU)) * s * f_ * w[q] + nn * h for q in range(m)]
    M.shard(P(1.0, s * 0.10), nn, s * 0.16, b, HAIRC[k % 3], dome=s * 0.05, mat=PETAL, tag='mold', bev=s * 0.10); M.shard(P(0.78, s * 0.24), nn, s * 0.18, b, col if col is not None else MOLD[k % 4], dome=s * tall, mat=MOSS, tag='mold', bev=s * 0.16)

def spike():      # a thin mushroom as long as a gnome and a half is tall: its cap at the top; its foot, at 0, sharp as a nail
    M.bone = b = 'spike'; M.bar(f, [(0, 0, 0), (0, 40, 0), (3, 130, 0), (0, 226, 0)], [(0.8, 0.8), (6, 6), (8.5, 8.5), (7, 7)], lambda p, n, t: mixc(DK, HAIRC[2], sstep(0, 120, p[1])), sec=ngon(7), n=8, up=(0, 0, 1), mat=ROOT, tag='stem', ends=('point', 'open'))
    M.lathe([(0, 276), (12, 272), (24, 256), (33, 232), (38, 212), (35, 208)], f(0, 0, 0), b, lambda p, n, t: mixc(BROWN[3], BROWN[2], sstep(270, 214, p[1])), seg=11, mat=PETAL, tag='cap', wav=0.05); M.lathe([(35, 208), (20, 216), (6, 222)], f(0, 0, 0), b, GILL[1], seg=11, mat=PLAIN, tag='under')
    for i in range(3): a = i * 2.1; M.shard([f(math.sin(a + q * 0.35) * r, y, math.cos(a + q * 0.35) * r) for q, r, y in ((-0.5, 25, 258), (0.5, 25, 258), (0.4, 32, 240), (-0.4, 32, 240))], f.d(math.sin(a), 0.6, math.cos(a)), 4, b, WART[0], dome=2, mat=BONE, tag='wart', bev=2)

# ================================================================ what she has grown, and what she has taken from the dragon
# a root, 1,000 long from its foot at 0, 50 thick all the way: src/roots.js bends it along whatever way it goes and gives it its thickness there
ROOTC = [hexc(0x9c6c46), hexc(0xb58256), hexc(0x855a3a)]
def root():
    M.bone = b = 'root'; X = Axis([(0, y, 0) for y in (0, 250, 500, 750, 1000)], [27] * 5); M.core(X.surf(sides=7, rings=15), b, ROOTC[2] * 0.8, mat=ROOT, tag='core', lit=0.5)
    for w in range(5): r = (21, 17, 23, 16, 19)[w]; M.strand(X.wind(w / 5 * TAU, 1.15 + 0.12 * math.sin(w * 2), 0.0, 1.0, n=26, lift=lambda u, w=w: 5 + 4 * math.sin(u * 19 + w * 2)), [(r * (1 + 0.16 * math.sin(q * 1.9 + w)), r * 0.72) for q in range(26)], b, lambda p, n, t, c=M.tone(ROOTC, w % 3), w=w: mixc(c, IVO[1], 0.30 * max(0.0, math.sin(p[1] * 0.02 + w * 2.0))), sec=ngon(5, 90, (1, 1, 0, 0, 1)), n=25, up=X.out, mat=ROOT, tag='root', bev=0.12, jag=0.05, ends=('open', 'open'))
    for i in range(17): y = 70 + i * 54; a = i * 2.399; o = V(math.cos(a), 0, math.sin(a)); L = 62 + 20 * math.sin(i * 1.7); M.strand([V(0, y, 0) + o * 30, V(0, y + 14, 0) + o * (34 + L * 0.5), V(0, y + 40, 0) + o * (36 + L)], [(13, 17), (8, 10), 1.4], b, lambda p, n, t, o=o: mixc(ROOTC[2], CLAWC[1], sstep(48, 88, float(V(p) @ o))), sec=ngon(5), n=4, up=(0, 1, 0), mat=HORN, tag='thorn', ends=('open', 'point'), rigid=True)
def vine():      # the same with less to it, for where there are many
    M.bone = b = 'vine'; X = Axis([(0, y, 0) for y in (0, 250, 500, 750, 1000)], [25] * 5)
    for w in range(3): r = (30, 27, 32)[w]; M.strand(X.wind(w / 3 * TAU, 1.3 + 0.12 * math.sin(w * 2), 0.0, 1.0, n=20, lift=lambda u, w=w: -2 + 4 * math.sin(u * 17 + w * 2)), [(r * (1 + 0.16 * math.sin(q * 1.9 + w)), r * 0.80) for q in range(20)], b, lambda p, n, t, c=M.tone(ROOTC, w), w=w: mixc(c, IVO[1], 0.30 * max(0.0, math.sin(p[1] * 0.02 + w * 2.0))), sec=ngon(5, 90, (1, 1, 0, 0, 1)), n=17, up=X.out, mat=ROOT, tag='root', bev=0.10, jag=0.05, ends=('open', 'open'))
    for i in range(7): y = 110 + i * 125; a = i * 2.399; o = V(math.cos(a), 0, math.sin(a)); L = 60 + 18 * math.sin(i * 1.7); M.strand([V(0, y, 0) + o * 28, V(0, y + 40, 0) + o * (36 + L)], [(14, 18), 1.6], b, CLAWC[1], sec=ngon(4), n=3, up=(0, 1, 0), mat=HORN, tag='thorn', ends=('open', 'point'), rigid=True)
def coal():      # a lump of the dragon's last fire, 100 to its outside: the crust of it; what glows between is drawn in the game (mother_fx.js)
    M.bone = b = 'coal'; n = 0
    for i in range(26):
        z = 1 - 2 * (i + 0.5) / 26; q = math.sqrt(1 - z * z); a = i * 2.399; n_ = V(math.cos(a) * q, z, math.sin(a) * q); s_ = 31 + 7 * math.sin(i * 1.9); m = 6 + i % 2; u = unit(cross(n_, V(0.31, 0.2, 0.93))); v = cross(n_, u); w0 = i * 1.3
        M.shard([n_ * (84 + 3 * math.sin(j * 2.3 + i)) + (u * math.cos(w0 + j / m * TAU) + v * math.sin(w0 + j / m * TAU)) * s_ * (0.86 + 0.2 * math.sin(j * 3.1 + i * 2)) for j in range(m)], n_, 17, b, lambda p, nn, t, c=mixc(hexc(0x3a2a28), hexc(0x5a4038), 0.5 + 0.5 * math.sin(i * 2.7)): mixc(hexc(0xc8501c), c, sstep(80, 93, float(np.linalg.norm(V(p))))), dome=6, mat=STONE, tag='crust', bev=5, back=True)
    for i, (z, a) in enumerate(((0.75, 0.4), (0.1, 2.0), (-0.5, 4.4), (0.35, 5.4))): q = math.sqrt(1 - z * z); n_ = V(math.cos(a) * q, z, math.sin(a) * q); rnd(b, n_ * 94, n_, 19 + 3 * i, i, tall=0.30)

def top():      # a toadstool that spins on its foot like a top: the foot, a point, at 0
    M.bone = b = 'top'; M.lathe([(30, 470), (34, 380), (44, 300), (62, 210), (66, 150), (50, 80), (22, 26), (0.8, 0)], f(0, 0, 0), b, lambda p, n, t: mixc(mixc(HAIRC[2], IVO[1], 0.5), MOLD[0], 0.8 * sstep(150, 0, p[1])), seg=14, mat=ROOT, tag='stem')
    for i in range(14): a = i / 14 * TAU; rod([(math.sin(a) * 34, 440, math.cos(a) * 34), (math.sin(a + 0.25) * 48, 290, math.cos(a + 0.25) * 48), (math.sin(a + 0.5) * 68, 170, math.cos(a + 0.5) * 68), (math.sin(a + 0.7) * 34, 44, math.cos(a + 0.7) * 34)], [(2, 2), (5, 4), (7, 5), (2, 2)], IVO[i % 4], sec=KEEL, n=8, up=lambda p, t: unit(V(p[0], 0, p[2])), mat=ROOT, tag='stem', ends=('point', 'point'))
    # the ring of skin on its stem stands straight out as it spins
    k = 18; M.sheet([[f(math.sin(j / k * TAU) * r * (1 + (0.07 if j % 2 else -0.05) * q), y + 6 * q * math.sin(j * 2.1), math.cos(j / k * TAU) * r * (1 + (0.07 if j % 2 else -0.05) * q)) for j in range(k + 1)] for q, r, y in ((0, 42, 322), (0.5, 78, 330), (1, 118, 322))], f.d(0, 1, 0), 5, b, HAIRC[2], hard=[1] * (k + 1), mat=PETAL, rigid=True, tag='skirt', back=GILL[1], bev=0.05, lit=0.3)
    cap = [(0, 640), (60, 634), (124, 606), (176, 560), (206, 506), (214, 462), (204, 446)]; M.lathe(cap, f(0, 0, 0), b, lambda p, n, t: mixc(CAP[1], CAP[2], sstep(640, 460, p[1])), seg=20, mat=PETAL, tag='cap', wav=0.02); M.lathe([(204, 446), (120, 474), (30, 486)], f(0, 0, 0), b, GILL[1], seg=20, mat=PLAIN, tag='under')
    for i in range(36): a = i / 36 * TAU; sn, cs = math.sin(a), math.cos(a); M.sheet([[f(sn * r, y, cs * r) for r, y in ((40, 484), (120, 472), (200, 448))], [f(sn * r, y, cs * r) for r, y in ((40, 460), (120, 440), (198, 436))]], f.d(cs, 0, -sn), 3, b, GILL[i % 2], hard=[1, 0, 1], mat=PLAIN, rigid=True, tag='gill', one=True, lit=0.4)
    for i in range(20): t = ((i + 0.6) / 20) ** 0.6; a = i * 2.399; q = t * 4.6; j = min(4, int(q)); y = lerp(cap[j][1], cap[j + 1][1], q - j); r = lerp(cap[j][0], cap[j + 1][0], q - j); nn = unit(V(math.sin(a) * (cap[j][1] - cap[j + 1][1]), cap[j + 1][0] - cap[j][0], math.cos(a) * (cap[j][1] - cap[j + 1][1]))); c = V(math.sin(a) * r, y, math.cos(a) * r); u = unit(cross(nn, V(math.cos(a), 0, -math.sin(a)))); v = cross(nn, u); s_ = 25 - 11 * t; M.shard([c + nn * 5 + (u * math.cos(z / 7 * TAU) + v * math.sin(z / 7 * TAU)) * s_ * (0.9 + 0.2 * ((z * 3 + i) % 4) / 3) for z in range(7)], nn, 9, b, WART[i % 2], dome=2.5, mat=BONE, tag='wart', bev=s_ * 0.2)
    for i, (a, y, r) in enumerate(((0.5, 200, 20), (2.6, 150, 24), (4.4, 235, 18))): n_ = V(math.sin(a), 0, math.cos(a)); rnd(b, n_ * (62 if y < 220 else 52) + V(0, y, 0), n_, r, i)

def wheel():      # a toadstool's cap for a wheel: 50 to its rim, looking to +z
    M.bone = b = 'wheel'; P = [(0, 21), (16, 20), (32, 14), (44, 5), (50, -4), (47, -10), (20, -7)]; M.lathe(P, f(0, 0, 0), b, lambda p, n, t: mixc(BARKC[1], BARKC[2], sstep(10, 48, math.hypot(p[0], p[1]))), axis=(0, 0, 1), ahead=(0, 1, 0), seg=18, mat=PETAL, tag='cap')
    for i in range(11): a = i * 2.399; r = 38 * math.sqrt((i + 0.3) / 11); z = lerp(21, 9, (r / 38) ** 2); n_ = unit(V(math.cos(a) * r * 0.02, math.sin(a) * r * 0.02, 1)); M.shard([V(math.cos(a) * r, math.sin(a) * r, z + 1.5) + V(math.cos(q) * 5.5, math.sin(q) * 5.5, 0) for q in (j / 6 * TAU for j in range(6))], n_, 4, b, WART[i % 2], dome=1.5, mat=BONE, tag='wart', bev=1.4)
def eye():      # what looks out of whatever she grows: 50 to its rim, looking to +z
    M.bone = b = 'eye'; M.lathe([(0, 34), (12, 33), (13, 32)], f(0, 0, 0.6), b, hexc(0x140c10), axis=(0, 0, 1), ahead=(0, 1, 0), seg=16, mat=CHINA, tag='eye'); M.lathe([(0, 33.5), (18, 31), (34, 23), (45, 10), (48, 0)], f(0, 0, 0), b, lambda p, n, t: mixc(hexc(0xffe25a), hexc(0xe88a1e), sstep(16, 46, math.hypot(p[0], p[1]))), axis=(0, 0, 1), ahead=(0, 1, 0), seg=18, mat=CHINA, tag='eye'); M.lathe([(44, 9), (52, 8), (57, 0), (54, -8)], f(0, 0, 0), b, BARKC[2], axis=(0, 0, 1), ahead=(0, 1, 0), seg=16, mat=ROOT, tag='lid')

# ================================================================ what stands on her and round her. A foot at 0, about 100 tall
def shroom(b, x, z, h, r, cap, stem, lean=0.0, wart=0, flat_=0.5, k=0, seg=11):
    d = V(math.sin(k * 1.7), 0, math.cos(k * 1.7)) * lean * h; at = lambda t: V(x, 0, z) + d * t * t + V(0, h * t, 0); M.bar(f, [at(0) - V(0, 8, 0), at(0.5), at(0.92)], [(r * 0.30, r * 0.30), (r * 0.20, r * 0.20), (r * 0.17, r * 0.17)], stem, sec=ngon(6), n=5, up=(0, 0, 1), mat=ROOT, tag='stem', ends=('open', 'open'))
    ax = unit(V(0, 1, 0) + d * (0.8 / max(h, 1))); c = at(1.0) - ax * r * 0.35; P = [(0, r * (0.42 + 0.5 * flat_)), (r * 0.42, r * (0.36 + 0.42 * flat_)), (r * 0.80, r * (0.16 + 0.24 * flat_)), (r, -r * 0.06), (r * 0.92, -r * 0.16)]; M.lathe(P, c, b, cap, axis=ax, seg=seg, mat=PETAL, tag='cap', wav=0.04); M.lathe([(r * 0.92, -r * 0.16), (r * 0.2, r * 0.02)], c, b, GILL[1], axis=ax, seg=seg, mat=PLAIN, tag='under')
    u = unit(cross(ax, V(0.3, 0.1, 1))); v = cross(ax, u)
    for i in range(wart): a = i * 2.399 + k; q = 0.74 * math.sqrt((i + 0.25) / wart); y = r * lerp(0.42 + 0.5 * flat_, 0.18 + 0.26 * flat_, (q / 0.8) ** 2); n_ = unit(ax + (u * math.cos(a) + v * math.sin(a)) * q * 0.9); c2 = c + ax * y + (u * math.cos(a) + v * math.sin(a)) * r * q; u2 = unit(cross(n_, V(0.2, 0.1, 1))); v2 = cross(n_, u2); M.shard([c2 + n_ * 1.6 + (u2 * math.cos(w) + v2 * math.sin(w)) * r * 0.13 for w in (j / 6 * TAU for j in range(6))], n_, 3, b, WART[i % 2], dome=1.0, mat=BONE, tag='wart', bev=r * 0.03)
def toad():
    M.bone = 'toad'; rnd('toad', V(8, -7, 4), V(0, 1, 0), 40, 1, tall=0.10); shroom('toad', 0, 0, 96, 50, CAP[1], HAIRC[2], 0.10, 9, 0.7, 1, 13); shroom('toad', 40, 22, 52, 27, CAP[0], HAIRC[2], 0.2, 5, 0.8, 2, 10)
def thin():
    M.bone = 'thin'; rnd('thin', V(4, -7, -2), V(0, 1, 0), 40, 3, tall=0.10)
    for i, (x, z, h, r) in enumerate(((0, 0, 118, 21), (24, 12, 88, 17), (-20, 16, 70, 15), (4, -24, 98, 18), (30, -18, 54, 12))): shroom('thin', x, z, h, r, BROWN[i % 4], HAIRC[i % 2], 0.22, 0, 1.3, i, 8)
def puff():
    M.bone = b = 'puff'
    for i, (x, z, r) in enumerate(((0, 0, 44), (50, 18, 29), (-34, 34, 24), (14, -44, 20))): M.lathe([(r * 0.08, r * 1.68), (r * 0.5, r * 1.56), (r * 0.88, r * 1.16), (r, r * 0.72), (r * 0.84, r * 0.26), (r * 0.5, 0)], f(x, 0, z), b, mixc(HAIRC[2], MOLD[3], 0.16 * i), seg=10, mat=MOSS, tag='puff', wav=0.04, crease=70); M.lathe([(r * 0.05, r * 1.72), (r * 0.22, r * 1.76), (r * 0.30, r * 1.62)], f(x, 0, z), b, MOLD[2], seg=8, mat=PLAIN, tag='mouth')
def pins():      # the mold in fruit, as it stands all over the dragon: white stalks, blue heads
    M.bone = b = 'pins'
    for i in range(9): a = i * 2.399; d = 30 * math.sqrt((i + 0.2) / 9); x, z = math.cos(a) * d, math.sin(a) * d; h = 62 + 58 * ((i * 7) % 9) / 8; q = 0.24; tx, tz = x + math.cos(a) * h * q, z + math.sin(a) * h * q; M.bar(f, [(x, -6, z), (lerp(x, tx, 0.35), h * 0.55, lerp(z, tz, 0.35)), (tx, h, tz)], [(4, 4), (3, 3), (2.6, 2.6)], HAIRC[i % 3], sec=ngon(5), n=5, up=(0, 0, 1), mat=ROOT, tag='stem', ends=('open', 'open')); M.lathe([(0, 11), (7, 9), (11.5, 1), (8, -7), (2, -9)], f(tx, h + 4, tz), b, MOLD[i % 4], seg=7, mat=MOSS, tag='head', crease=70)
    rnd(b, V(0, -2, 0), V(0, 1, 0), 44, 2, tall=0.12)
def child(b='child', cup=True):      # one of hers, half grown: up to its middle in the mat, asleep, its arms round itself. 170 tall
    M.bone = b; rnd(b, V(0, -4, 0), V(0, 1, 0), 92, 1, tall=0.16); rnd(b, V(62, -3, 34), V(0, 1, 0), 46, 2, tall=0.2); rnd(b, V(-58, -3, -30), V(0, 1, 0), 40, 3, tall=0.2)
    M.loft([f.L([(math.sin(j / 9 * TAU) * r * 1.05, y, math.cos(j / 9 * TAU) * r * 0.86 + z) for j in range(9)]) for y, r, z in ((-6, 40, 0), (26, 42, 0), (58, 45, 2), (86, 38, 6), (102, 24, 10))], b, BARKC[1], hard=[1] * 9, C=[f(0, y, 4) for y in (-6, 26, 58, 86, 102)], mat=ROOT, bev=0.12, rigid=True, tag='body', ends=('open', 'round'))
    for i in range(7): a = (i - 3) * 0.42; rod([(math.sin(a) * 41, 2, math.cos(a) * 36), (math.sin(a) * 47, 50, math.cos(a) * 41 + 2), (math.sin(a) * 30, 96, math.cos(a) * 30 + 8)], [(5, 5), (8, 7), (3, 3)], BARKC[i % 3], sec=KEEL, n=6, up=lambda p, t: unit(V(p[0], 0, p[2])), mat=ROOT, tag='body', ends=('point', 'point'))
    for e in (-1, 1):      # an arm, crossed over the chest: shoulder, elbow close to its side, a hand with three long fingers on the other shoulder
        o = 7 if e > 0 else 0
        M.bar(f, [(e * 34, 92, 6), (e * 47, 62, 12), (e * 34, 48, 36 + o), (e * 6, 62, 47 + o), (-e * 13, 74, 44 + o)], [(12, 12), (12.5, 12.5), (11, 11), (9, 9), (8, 7)], mixc(BARKC[0], IVO[1], 0.12), sec=ngon(6), n=11, up=(0, 0, 1), mat=ROOT, tag='arm', bev=0.13, ends=('round', 'open'))
        for q in range(3): M.bar(f, [(-e * 11, 72 + q * 4, 45 + o), (-e * 25, 77 + q * 8, 40 + o), (-e * 38, 78 + q * 11, 27 + o * 0.5)], [(4.8, 4.8), (4.2, 4.2), (0.9, 0.9)], mixc(BARKC[2], DK, 0.2), sec=ngon(5), n=5, up=(0, 0, 1), mat=HORN, tag='finger', ends=('open', 'point'))
    M.hull(f(0, 112, 14), (30, 26, 28), b, BARKC[1], k=18, mat=ROOT, tag='face', jit=0.05, bev=0.13); M.bar(f, [(-11, 101, 40), (0, 98, 43), (11, 101, 40)], [(1, 1), (2.6, 2), (1, 1)], DK, sec=KEEL, n=5, up=(0, 0, 1), mat=PLAIN, tag='mouth', ends=('point', 'point'))
    for e in (-1, 1): M.bar(f, [(e * 5, 113, 41), (e * 12, 110, 40), (e * 20, 114, 34)], [(1.2, 1.2), (3.2, 2.6), (1.2, 1.2)], hexc(0xd8a63a), sec=KEEL, n=6, up=(0, 0.2, 1), mat=PLAIN, tag='eye', ends=('point', 'point')); M.bar(f, [(e * 3, 121, 40), (e * 13, 121, 40), (e * 23, 120, 32)], [(3, 3), (5, 4.4), (2, 2)], BARKC[2], sec=KEEL, n=6, up=(0, 0, 1), mat=ROOT, tag='brow', ends=('point', 'point'))
    if cup:
        P = [(0, 176), (22, 173), (46, 162), (62, 144), (68, 126), (63, 120)]; M.lathe(P, f(0, 0, 8), b, lambda p, n, t: mixc(CAPB[1], CAPB[2], sstep(170, 124, p[1])), seg=13, mat=PETAL, tag='cap', wav=0.03); M.lathe([(63, 120), (26, 126)], f(0, 0, 8), b, GILL[1], seg=13, mat=PLAIN, tag='under')
        for i in range(9): a = i * 2.399 + 0.5; r = 50 * math.sqrt((i + 0.3) / 9); y = 176 - 26 * (r / 50) ** 2.0; n_ = unit(V(math.sin(a) * r * 0.018, 1, math.cos(a) * r * 0.018)); u2 = unit(cross(n_, V(0.2, 0.1, 1))); v2 = cross(n_, u2); M.shard([V(math.sin(a) * r, y + 1, 8 + math.cos(a) * r) + (u2 * math.cos(w) + v2 * math.sin(w)) * 7 for w in (j / 6 * TAU for j in range(6))], n_, 4, b, WART[i % 2], dome=1.5, mat=BONE, tag='wart', bev=1.8)
    else: M.lathe([(0, 214), (9, 206), (20, 180), (30, 152), (34, 130), (28, 122)], f(0, 0, 8), b, lambda p, n, t: mixc(CAPB[0], CAPB[1], sstep(210, 130, p[1])), seg=11, mat=PETAL, tag='cap', wav=0.05)
def childb(): child('childb', False)
if __name__ == '__main__':
    # each on its own, or they would lie in each other's shade
    whole = M; Q = []; only = sys.argv[2].split(',') if len(sys.argv) > 2 else None
    for fn, reach in ((root, 42), (vine, 42), (coal, 40), (spike, 30), (top, 160), (wheel, 30), (eye, 20), (toad, 60), (thin, 60), (puff, 50), (pins, 50), (child, 90), (childb, 90)):
        names = [fn.__name__]
        if only and fn.__name__ not in only: continue
        for nm in (names if len(names) > 1 else [None]):
            M = Mason('moth', PARTS, grain=9.0, unit=8, seed=11); R = M.R; OFF = (0.0, 0.0, 0.0); fn()
            if nm is not None: keep = [t for t in M.F if M.W[t[0]].get(nm, 0) > 0.5]; M.F = keep
            M.finish(reach=reach, floor=0.34, tint=(0.60, 0.62, 0.74), power=1.0); Q.append(M); print(fn.__name__, nm or '', len(M.P), len(M.F))
    A = Mason('moth', PARTS, grain=9.0, unit=8, seed=11)
    for q in Q:
        b0 = len(A.P); A.P += q.P; A.N += q.N; A.C += q.C; A.T += q.T; A.W += q.W; A.K += q.K; A.lit += q.lit; A.F += [tuple(b0 + i for i in t) for t in q.F]
    A.report(); A.export(os.path.join(OUT, 'beh_moth.json'))
