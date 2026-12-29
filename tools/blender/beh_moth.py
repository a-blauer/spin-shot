# (NOTES 518, 549) The Mother Mold, what of her is carved: a long pale face like a mushroom's flesh (its lids, brows and jaw move), the toadstool that grows on her, hands in pieces, and what
# she has grown or taken: two long bones out of the dragon's wing, two halves of a jaw, a claw, a toadstool that spins, a ball of mold, thin mushrooms sharp as nails; and what stands on
# her and round her: mushrooms, pins of mold, and her children, half grown. The rest of her is living mold (src/mold.js, src/moth_body.js).
# python3 beh_moth.py OUTDIR   ->   beh_moth.json, one plain mesh to a name (src/stone.js). x right, y up, z ahead; game units.
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from stone import *

OUT = sys.argv[1] if len(sys.argv) > 1 else '.'
PARTS = ['head', 'jaw', 'lidL', 'lidR', 'browL', 'browR', 'hat', 'spike', 'palm', 'fa', 'fb', 'fc', 'wing', 'bladeA', 'bladeB', 'top', 'ball', 'claw', 'wheel', 'eye', 'toad', 'thin', 'puff', 'pins', 'child', 'childb', 'you']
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

# ================================================================ the head. 0 is where it sits on the neck; the eyes are at 150, the chin at -20, the top of the skull at 270
def ring(y, *q): return [(-x, y + dy, z) for x, dy, z in q[::-1] if x > 0] + [(x, y + dy, z) for x, dy, z in q]          # one half of a ring, from the front round to the back; the other half is its mirror
def head():
    M.bone = 'head'; b = 'head'
    # skull and face in one: brow, temples, the sockets drawn in, cheekbones out, the cheeks fallen in under them, the upper lip
    sk = [ring(272, (0, 0, -4), (24, -4, -10), (38, -12, -30), (36, -14, -52), (18, -10, -72)), ring(236, (0, 0, 66), (52, -2, 54), (88, -8, 4), (84, -10, -62), (40, -8, -100)), ring(196, (0, 0, 92), (48, 2, 84), (96, 0, 34), (104, -2, -34), (56, -4, -108)), ring(166, (0, 0, 84), (40, 0, 76), (92, 0, 50), (106, 0, -22), (60, 0, -106)),
          ring(138, (0, 0, 80), (40, 0, 68), (96, 0, 50), (104, 0, -18), (58, 0, -100)), ring(112, (0, 0, 86), (54, 0, 84), (104, 2, 58), (100, 0, -12), (54, 0, -92)), ring(80, (0, 0, 88), (46, 0, 78), (78, 0, 48), (84, 0, -6), (46, 0, -78)), ring(46, (0, 0, 98), (40, 0, 80), (58, 0, 46), (66, 0, 0), (36, 0, -62)), ring(30, (0, 0, 90), (36, 0, 70), (50, 0, 40), (54, 0, 0), (30, 0, -50))]
    M.loft([f.L(r) for r in sk], b, st(0), hard=[1] * len(sk[0]), C=[f(0, r[0][1], -10) for r in sk], mat=BONE, bev=0.10, rigid=True, tag='skull', ends=('open', 'open'))
    # the neck: a stalk, fibres down it, and the torn ring of skin every toadstool has
    M.lathe([(44, 40), (46, 10), (43, -30), (48, -80), (60, -122)], f(0, 0, -14), b, st(1), seg=12, mat=BONE, tag='neck')
    for i in range(12): a = i / 12 * TAU; rod([(math.sin(a) * 44, 30, math.cos(a) * 44 - 14), (math.sin(a + 0.1) * 47, -30, math.cos(a + 0.1) * 47 - 14), (math.sin(a + 0.2) * 62, -116, math.cos(a + 0.2) * 62 - 14)], [(4, 4), (6, 5), (9, 7)], st(i), sec=KEEL, n=6, up=lambda p, t: unit(V(p[0], 0, p[2] + 14)), mat=ROOT, tag='neck', ends=('point', 'point'))
    for e in (-1, 1):
        # sockets: deep, dark, wide open at the outer corner; what looks out of them is a light of the game's own
        g = f.at(e * 47, 151, 70, 1.0, e * 0.30)
        M.shard(g.L([(-40, -6, -4), (-30, 18, 2), (-4, 27, 5), (24, 21, 1), (41, 2, -9), (28, -20, -5), (-2, -26, 2), (-28, -20, 1)]), g.d(0, 0, 1), 9, b, DK, mat=PLAIN, tag='eye', bev=1.0)
        # the cheekbone: one big plane that turns under
        M.shard(f.L([(e * 40, 124, 86), (e * 76, 132, 78), (e * 108, 128, 40), (e * 112, 108, 30), (e * 96, 84, 48), (e * 66, 74, 80), (e * 42, 92, 92)]), f.d(e * 0.55, 0.1, 0.85), 20, b, st(2), ridge=f.L([(e * 64, 112, 97), (e * 88, 110, 80)]), mat=BONE, tag='cheek', bev=4)
        # the hollow under it, drawn down to the corner of the mouth
        M.bar(f, [(e * 74, 78, 62), (e * 70, 48, 54), (e * 58, 22, 46)], [(3, 3), (5, 5), (2, 2)], st(0), sec=KEEL, n=5, up=(e * 0.8, 0, 0.8), mat=BONE, tag='fold', ends=('point', 'point'))
        # where an ear would be: brackets, one over the other
        for i, (y, w, z) in enumerate(((158, 46, -14), (126, 58, -20), (92, 44, -10))):
            g = f.at(e * 100, y, z, 1.0, e * 0.9, 0.0); P = [(-w * 0.9, 0, -6), (-w * 0.95, 2, w * 0.35), (-w * 0.5, 5, w * 0.80), (0, 7, w * 0.95), (w * 0.5, 5, w * 0.80), (w * 0.95, 2, w * 0.35), (w * 0.9, 0, -6)]
            M.shard(g.L(P), g.d(0, 1, 0.25), 13, b, MOLD[i % 3], dome=5, mat=PETAL, tag='ear', back=True, bev=4); M.bar(g, P[1:6], [(3, 3), (5, 5), (5.5, 5.5), (5, 5), (3, 3)], HAIRC[2], sec=ngon(6), n=11, up=(0, 1, 0), mat=PETAL, tag='ear', ends=('round', 'round'))
    # the nose: long, thin at the root, a bump, hooked, a drop at its end, cut in planes
    nr = [(168, 0, 88, 10, 8), (148, 0, 97, 11, 11), (128, 0, 109, 13, 15), (110, 0, 120, 14, 17), (92, 0, 130, 15, 18), (76, 0, 135, 16, 17), (64, 0, 131, 14, 13), (58, 0, 122, 9, 8)]
    M.loft([[f(-w, y - h * 0.2, z - h * 1.5), f(-w * 0.86, y + h * 0.10, z - h * 0.1), f(-w * 0.32, y + h * 0.36, z + h * 0.42), f(w * 0.32, y + h * 0.36, z + h * 0.42), f(w * 0.86, y + h * 0.10, z - h * 0.1), f(w, y - h * 0.2, z - h * 1.5)] for y, _, z, w, h in nr], b, st(2), hard=[0, 1, 1, 1, 1, 0], C=[f(0, y - h * 0.3, z - h) for y, _, z, w, h in nr], mat=BONE, bev=0.13, ends=('open', 'round'), rigid=True, tag='nose')
    for e in (-1, 1): M.hull(f(e * 14, 78, 106), (9, 11, 20), b, st(2), axes=(f.d(1, 0, -0.3 * e), f.d(0, 1, 0.3), f.d(0.3 * e, -0.3, 1)), k=12, mat=BONE, tag='nose', jit=0.06, bev=0.13)
    # the upper lip: short, with a dip in the middle and two shallow folds on either side of it; a small painted mouth, drawn up in a bow
    M.shard(f.L([(-46, 28, 72), (-34, 46, 84), (-12, 55, 97), (0, 53, 99), (12, 55, 97), (34, 46, 84), (46, 28, 72), (22, 22, 90), (0, 25, 97), (-22, 22, 90)]), f.d(0, 0.1, 1), 16, b, st(0), ridge=f.L([(-16, 38, 101), (16, 38, 101)]), mat=BONE, tag='lip', bev=4)
    for e in (-1, 1): M.bar(f, [(e * 40, 22, 76), (e * 26, 27, 91), (e * 11, 33, 100), (0, 28, 101)], [(1.5, 1.5), (6, 6), (8.5, 7), (6, 6)], LIP[0], sec=KEEL, n=8, up=(0, 0.3, 1), mat=PETAL, tag='lip', ends=('point', 'open'))
    # behind it, when the jaw goes down: dark, and small sharp teeth
    M.hull(f(0, 22, 40), (44, 18, 36), b, DK, k=14, mat=PLAIN, tag='maw', jit=0.02)
    for i, x in enumerate((-30, -20, -10, 0, 10, 20, 30)): M.bar(f, [(x, 26, 82 - abs(x) * 0.5), (x * 0.97, 16, 84 - abs(x) * 0.5), (x * 0.94, 5 - (i % 2) * 6, 82 - abs(x) * 0.5)], [(5, 4), (4, 3.4), (0.6, 0.6)], TOOTH[i % 2], sec=ngon(5), n=4, up=(0, 0, 1), mat=BONE, tag='tooth', ends=('open', 'point'))
    # threads instead of hair: they hang down from under the cap, long before the shoulders, a curtain of them behind
    for e in (-1, 1):
        for i in range(5): t = i / 4; M.lock(f.L([(e * (60 + 40 * t), 238 - 34 * t, 60 - 84 * t), (e * (100 + 18 * t), 196 - 40 * t, 26 - 92 * t), (e * (112 + 10 * t), 110 - 40 * t, -10 - 84 * t), (e * (104 + 14 * t), 10 - 50 * t, -14 - 82 * t), (e * (112 + 10 * t), -70 - 40 * t, -8 - 80 * t)]), [26, 32, 30, 24, 6], 13, b, M.tone(HAIRC, i), up=lambda p, t_, e=e: f.d(e * 0.8, 0.15, -0.1), ridges=3, st=8, mat=FUR, tag='hair', dark=0.6)
        for i, (x, z, L) in enumerate(((96, 50, 190), (106, 22, 300), (90, 60, 130))): M.lock(f.L([(e * (x - 14), 216, z - 2), (e * x, 170, z + 6), (e * (x + 12), 170 - L * 0.42, z + 6 - i * 6), (e * (x + 2), 170 - L * 0.75, z + 12), (e * (x + 14), 170 - L, z + 2)]), [13, 15, 13, 9, 2], 8, b, M.tone(HAIRC, i * 2), up=f.d(e * 0.7, 0.1, 0.7), ridges=2, st=9, mat=FUR, tag='hair', dark=0.7)
    for i in range(7): a = (i - 3) / 3 * 0.95; M.lock(f.L([(math.sin(a) * 92, 200, -92 * math.cos(a) - 6), (math.sin(a) * 112, 110, -118 * math.cos(a) - 6), (math.sin(a) * 118, 0, -122 * math.cos(a) - 4), (math.sin(a) * 124, -110 - 26 * (i % 3), -116 * math.cos(a))]), [30, 38, 32, 6], 13, b, M.tone(HAIRC, i), up=lambda p, t_, a=a: f.d(math.sin(a), 0.1, -math.cos(a)), ridges=3, st=8, mat=FUR, tag='hair', dark=0.6)

def jaw():      # its hinge is at 0: (0, 62, 14) of the head. A block let in between two slots, as a nutcracker's is
    global OFF; OFF = (0.0, 62.0, 14.0); M.bone = b = 'jaw'; o = f.at(0, -62, -14)
    sk = [ring(20, (0, 0, 80), (26, 2, 74), (42, 4, 54), (46, 10, 20), (40, 16, -6)), ring(0, (0, 0, 92), (30, 1, 82), (47, 4, 54), (52, 12, 18), (46, 22, -10)), ring(-20, (0, 0, 101), (28, 1, 91), (42, 6, 57), (46, 16, 20), (40, 28, -8)), ring(-34, (0, 0, 117), (25, 1, 104), (36, 8, 62), (39, 20, 24), (33, 32, -4)), ring(-52, (0, 0, 119), (24, 2, 104), (31, 10, 64), (33, 22, 26), (27, 34, 0)), ring(-64, (0, 4, 102), (16, 6, 92), (22, 14, 60), (24, 26, 28), (20, 36, 4))]
    M.loft([o.L(r) for r in sk], b, st(0), hard=[1] * 9, C=[o(0, r[4][1], 30) for r in sk], mat=BONE, bev=0.12, rigid=True, tag='jaw', ends=('open', 'round'))
    M.bar(o, [(-42, 19, 58), (-24, 17, 76), (0, 16, 90), (24, 17, 76), (42, 19, 58)], [(1.5, 1.5), (6, 5), (9.5, 8), (6, 5), (1.5, 1.5)], LIP[1], sec=KEEL, n=11, up=(0, 0.2, 1), mat=PETAL, tag='lip', ends=('point', 'point'))
    for i, x in enumerate((-25, -15, -5, 5, 15, 25)): M.bar(o, [(x, 14, 72 - abs(x) * 0.5), (x, 24, 73 - abs(x) * 0.5), (x, 33 + (i % 2) * 5, 71 - abs(x) * 0.5)], [(5, 4), (4, 3.4), (0.6, 0.6)], TOOTH[i % 2], sec=ngon(5), n=4, up=(0, 0, 1), mat=BONE, tag='tooth', ends=('open', 'point'))

def lids():      # a lid turns about the middle of its eye: (e 47, 151, 62) of the head, turned out by 0.30. As it is made it is shut
    for e, b in ((-1, 'lidL'), (1, 'lidR')):
        global OFF; OFF = (e * 20.0, 151.0, 62.0); g = f.at(0, 0, 0, 1.0, e * 0.30); rows = []
        for i in range(5):
            a = lerp(0.80, -0.42, i / 4); rows.append([(-40, 26 * math.sin(a) * 0.45 + 2, 20 * math.cos(a) * 0.55), (-24, 26 * math.sin(a) * 0.92 + 1, 29 * math.cos(a) * 0.88), (0, 27 * math.sin(a), 33 * math.cos(a)), (24, 26 * math.sin(a) * 0.92 + 1, 29 * math.cos(a) * 0.88), (42, 26 * math.sin(a) * 0.4 + 2, 14 * math.cos(a) * 0.55)])
        M.sheet([g.L(r) for r in rows], g.d(0, 0.3, 1), 5, b, st(3), hard=[1, 1, 1, 1, 1], mat=BONE, rigid=True, tag='lid', back=DK, bev=0.05)
        M.bar(g, [(-41, -3, 13), (-24, -11, 29), (0, -13, 33), (24, -11, 29), (43, -3, 9)], [(2.4, 2.4), (4, 4), (4.4, 4.4), (4, 4), (2.4, 2.4)], hexc(0x44607a), sec=KEEL, n=9, up=(0, 0, 1), mat=BONE, tag='lid', ends=('point', 'point'))
def brows():      # 0 is on the ridge over the eye: (e 50, 186, 84) of the head
    for e, b in ((-1, 'browL'), (1, 'browR')):
        global OFF; OFF = (e * 20.0, 186.0, 84.0); M.bone = b; P = [(-e * 40, -13, 6), (-e * 20, -2, 12), (e * 8, 6, 6), (e * 34, 1, -13), (e * 50, -12, -34)]; M.bar(f, P, [(7, 8), (11, 12), (12, 13), (10, 11), (5, 6)], st(2), sec=ngon(7), n=11, up=(0, 0.3, 1), mat=BONE, tag='brow', bev=0.14, ends=('round', 'round'))
        M.bar(f, [(x, y + 7, z + 10 - abs(x) * 0.02) for x, y, z in P[:4]] + [(e * 53, -4, -26)], [(2, 2), (5.4, 4.6), (5.4, 4.6), (4, 3.6), (1, 1)], INK, sec=KEEL, n=11, up=(0, 0.35, 1), mat=FUR, tag='brow', ends=('point', 'point'))

def hat():      # 0 is the top of her skull. A toadstool: the cap, a rim rolled under, warts, gills, and a ring of skin where it sits on her
    M.bone = b = 'hat'; k = 22; rows = [(238, 14), (232, 74), (208, 142), (166, 204), (112, 254), (52, 292), (2, 316), (-34, 322), (-54, 308)]; ph = [R.uniform(-0.16, 0.16) for _ in range(k)]; wv = lambda a, t: 1 + 0.035 * t * math.sin(a * 3 + 0.6) + 0.02 * t * math.sin(a * 7 + 2)
    pt = lambda y, r, j, t: f(math.sin((j + ph[j]) / k * TAU) * r * wv(j / k * TAU, t), y - 34 * t * t * (0.5 - 0.5 * math.cos(j / k * TAU * 2 + 0.5)) + 10 * t * math.sin(j / k * TAU * 3 + 1), math.cos((j + ph[j]) / k * TAU) * r * wv(j / k * TAU, t))
    cn = [[pt(y, r, j, i / 8) for j in range(k)] for i, (y, r) in enumerate(rows)]
    M.loft(cn, b, lambda p, n, t: mixc(mixc(CAP[2], CAP[1], min(1, max(0, (260 - p[1]) / 220))), hexc(0xe08a54), 0.45 * sstep(0.86, 1.0, math.hypot(p[0], p[2]) / 318)), hard=[1] * k, C=[f(0, y - 40, 0) for y, _ in rows], mat=PETAL, bev=0.10, rigid=True, tag='cap', ends=('round', 'open'), lit=0.82, tone=lambda p, t: 0.94 + 0.1 * math.sin(p[0] * 0.05) * math.sin(p[2] * 0.04))
    # gills: thin leaves from the stem to the rim, long and short by turns; the skin they hang from
    M.loft([[pt(-40, 300, j, 0.95) for j in range(k)], [pt(-8, 210, j, 0.5) for j in range(k)], [pt(8, 110, j, 0.2) for j in range(k)]], b, GILL[1], hard=[0] * k, C=[f(0, 60, 0)] * 3, mat=PLAIN, bev=0.02, rigid=True, tag='under', ends=('open', 'open'))
    for i in range(64):
        a = i / 64 * TAU; r0 = 104 if i % 2 == 0 else 186; sn, cs = math.sin(a), math.cos(a); w = wv(a, 0.9); dz = -34 * 0.8 * (0.5 - 0.5 * math.cos(a * 2 + 0.5)); T = [(r0, 6), (lerp(r0, 300, 0.5), -2 + dz * 0.4), (300 * w, -34 + dz)]; Bt = [(r0, -20), (lerp(r0, 300, 0.5), -44 + dz * 0.4), (296 * w, -52 + dz)]
        M.sheet([[f(sn * r, y, cs * r) for r, y in T], [f(sn * r, y, cs * r) for r, y in Bt]], f.d(cs, 0, -sn), 3, b, GILL[i % 2], hard=[1, 0, 1], mat=PLAIN, rigid=True, tag='gill', one=True, lit=0.45)
    M.lathe([(104, 6), (112, -8), (110, -22)], f(0, 0, -4), b, GILL[0], seg=18, mat=BONE, tag='collar', sz=0.94)
    n = 26; dn = lambda a: (-84 + 52 * max(0.0, math.cos(a)) ** 0.8 - 40 * max(0.0, -math.cos(a))) * (0.80 + 0.45 * abs(math.sin(a * 6.5 + 1.0)))      # how far down it hangs: high over the brow, low at the nape
    for i in range(n):
        a0 = (i - 0.5) / n * TAU; q = lambda u, r, y: f(math.sin(a0 + u / n * TAU) * r, y, math.cos(a0 + u / n * TAU) * r * 0.96 - 4)
        U = (0, 0.15, 0.32, 0.5, 0.68, 0.85, 1); O = (0, 0.45, 0.88, 1, 0.88, 0.45, 0); frl = [[q(u, 108 + 5 * o, -8) for u, o in zip(U, O)], [q(u, 110 + 24 * o, dn(a0) * 0.5 - 6 + 2 * o) for u, o in zip(U, O)], [q(u + (0.5 - u) * 0.08, 115 + 40 * o, dn(a0) - 6 + 9 * o) for u, o in zip(U, O)]]
        M.sheet(frl, f.d(math.sin(a0 + 0.5 / n * TAU), 0.2, math.cos(a0 + 0.5 / n * TAU)), 4, b, GILL[0] if i % 2 else WART[0], hard=[1, 0, 0, 0, 0, 0, 1], mat=PETAL, rigid=True, tag='frill', back=GILL[1], bev=0.05, lit=0.4)
    # warts: five-sided flakes standing on the cap, big ones toward the top
    n = 0
    for i in range(46):
        t = ((i + 0.6) / 46) ** 0.60; a = i * 2.399 + 0.4; y, r = None, None; q = t * 6.6; j = min(7, int(q)); y = lerp(rows[j][0], rows[j + 1][0], q - j); r = lerp(rows[j][1], rows[j + 1][1], q - j); dy, dr = rows[j + 1][0] - rows[j][0], rows[j + 1][1] - rows[j][1]; nn = unit(V(math.sin(a) * -dy, dr, math.cos(a) * -dy)); tt = j / 8; c = V(math.sin(a) * r * wv(a, tt), y - 34 * tt * tt * (0.5 - 0.5 * math.cos(a * 2 + 0.5)) + 10 * tt * math.sin(a * 3 + 1), math.cos(a) * r * wv(a, tt)); s = (33 - 19 * t) * R.uniform(0.75, 1.3); u = unit(cross(nn, V(math.cos(a), 0, -math.sin(a)))); v = cross(nn, u); m = R.choice((6, 7, 8))
        if math.cos(a - 2.4) > 0.55 and t > 0.45: continue
        M.shard([c + nn * (5 + s * 0.10) + (u * math.cos(q_) + v * math.sin(q_)) * s * R.uniform(0.82, 1.12) for q_ in (z / m * TAU + 0.3 * n for z in range(m))], nn, 11, b, WART[n % 2], dome=R.uniform(1.5, 3.5), mat=BONE, tag='wart', bev=s * 0.22); n += 1

    # the blue mold comes up over it from the back of one side: rounds of it, white at the edge
    for i in range(15):
        u0 = (i + 0.5) / 15; a = 2.4 + 0.95 * math.sin(i * 2.399) * (0.4 + 0.6 * u0); q = 3.4 + 4.0 * u0; j = min(7, int(q)); y = lerp(rows[j][0], rows[j + 1][0], q - j); r = lerp(rows[j][1], rows[j + 1][1], q - j); dy, dr = rows[j + 1][0] - rows[j][0], rows[j + 1][1] - rows[j][1]; tt = q / 8; w = wv(a, tt)
        nn = unit(V(math.sin(a) * -dy, dr, math.cos(a) * -dy)); c = V(math.sin(a) * r * w, y - 34 * tt * tt * (0.5 - 0.5 * math.cos(a * 2 + 0.5)) + 10 * tt * math.sin(a * 3 + 1), math.cos(a) * r * w); rnd(b, c, nn, 24 + 26 * ((i * 7) % 5) / 4, i)

def rnd(b, c, nn, s, k=0, tall=0.24, col=None):      # a round of mold: a cushion, blue, with the white it grows by round it. c: where, nn: off what it lies on, s: how big
    u = unit(cross(nn, V(0.31, 0.2, 0.93))); v = cross(nn, u); m = 11; w = [1 + 0.13 * math.sin(q * 2.1 + k) + 0.07 * math.sin(q * 4.3 + k * 2) for q in range(m)]; P = lambda f_, h: [c + (u * math.cos(q / m * TAU) + v * math.sin(q / m * TAU)) * s * f_ * w[q] + nn * h for q in range(m)]
    M.shard(P(1.0, s * 0.10), nn, s * 0.16, b, HAIRC[k % 3], dome=s * 0.05, mat=PETAL, tag='mold', bev=s * 0.10); M.shard(P(0.78, s * 0.24), nn, s * 0.18, b, col if col is not None else MOLD[k % 4], dome=s * tall, mat=MOSS, tag='mold', bev=s * 0.16)

def spike():      # a thin mushroom as long as a gnome and a half is tall: its cap at the top; its foot, at 0, sharp as a nail
    M.bone = b = 'spike'; M.bar(f, [(0, 0, 0), (0, 40, 0), (3, 130, 0), (0, 226, 0)], [(0.8, 0.8), (6, 6), (8.5, 8.5), (7, 7)], lambda p, n, t: mixc(DK, HAIRC[2], sstep(0, 120, p[1])), sec=ngon(7), n=8, up=(0, 0, 1), mat=ROOT, tag='stem', ends=('point', 'open'))
    M.lathe([(0, 276), (12, 272), (24, 256), (33, 232), (38, 212), (35, 208)], f(0, 0, 0), b, lambda p, n, t: mixc(BROWN[3], BROWN[2], sstep(270, 214, p[1])), seg=11, mat=PETAL, tag='cap', wav=0.05); M.lathe([(35, 208), (20, 216), (6, 222)], f(0, 0, 0), b, GILL[1], seg=11, mat=PLAIN, tag='under')
    for i in range(3): a = i * 2.1; M.shard([f(math.sin(a + q * 0.35) * r, y, math.cos(a + q * 0.35) * r) for q, r, y in ((-0.5, 25, 258), (0.5, 25, 258), (0.4, 32, 240), (-0.4, 32, 240))], f.d(math.sin(a), 0.6, math.cos(a)), 4, b, WART[0], dome=2, mat=BONE, tag='wart', bev=2)

# ================================================================ a hand, for the right side of her: 0 is the wrist, +y the way the fingers go, +z out of its back, its thumb on +x
def hand():
    M.bone = b = 'palm'; M.lathe([(30, 18), (36, 6), (36, -8), (28, -20)], f(0, 0, 0), b, hd(3), seg=10, sz=0.8, mat=BONE, tag='wrist')
    sk = [[(-30, 4, 14), (0, 2, 21), (30, 4, 14), (34, 4, -10), (0, 2, -20), (-34, 4, -10)], [(-46, 44, 15), (0, 42, 24), (46, 40, 16), (50, 40, -14), (0, 42, -25), (-50, 44, -13)], [(-54, 92, 12), (0, 98, 21), (49, 96, 14), (52, 94, -13), (0, 96, -21), (-57, 90, -12)], [(-52, 108, 5), (0, 116, 12), (46, 113, 7), (46, 111, -9), (0, 113, -13), (-52, 106, -8)]]
    M.loft([f.L(r) for r in sk], b, hd(0), hard=[1, 1, 1, 1, 0, 1], C=[f(0, r[0][1], 0) for r in sk], mat=BONE, bev=0.14, rigid=True, tag='palm', ends=('open', 'round'))
    for i, x in enumerate((-41, -14, 14, 40)): y = (104, 114, 114, 106)[i]; M.hull(f(x, y, 5), (16, 15, 16), b, hd(2), k=14, mat=BONE, tag='knuckle', jit=0.05, bev=0.14); M.bar(f, [(x * 0.4, 14, 15), (x * 0.8, 60, 20), (x, y - 8, 16)], [(2, 2), (4, 3), (3, 3)], hd(1), sec=KEEL, n=5, up=(0, 0, 1), mat=BONE, tag='sinew', ends=('point', 'point'))
    M.hull(f(36, 38, -12), (20, 26, 16), b, hd(2), axes=(f.d(1, 0.3, 0), f.d(-0.3, 1, 0), f.d(0, 0, 1)), k=14, mat=BONE, tag='palm', jit=0.05, bev=0.14)
    # one finger's three pieces; each turns about its own 0 and has the ball of the next joint at its end. (64, 52 and 46 long; the thumb is made of the same)
    for nm, L, r0, r1 in (('fa', 64, 15.5, 13.5), ('fb', 52, 14, 12.2), ('fc', 46, 12.6, 9.0)):
        M.bone = nm; mid = L * 0.5; M.bar(f, [(0, 6, 0), (0, mid, 1.4), (0, L - 6, 0)], [(r0 * 0.90, r0 * 0.90), (r0 * 0.96, r0 * 1.0), (r1 * 0.94, r1 * 0.94)], hd({'fa': 0, 'fb': 2, 'fc': 0}[nm]), sec=ngon(7), n=5, up=(0, 0, 1), mat=BONE, tag='finger', bev=0.13, ends=('open', 'round' if nm == 'fc' else 'open'))
        M.hull(f(0, 0, 0), (r0 * 1.0, r0 * 0.98, r0 * 1.04), nm, hd(1), k=14, mat=BONE, tag='joint', jit=0.04, bev=0.14)
        if nm == 'fc': M.bar(f, [(0, L - 20, 1), (0, L - 2, 0), (0, L + 14, -7), (0, L + 28, -17)], [(r1 * 1.12, r1 * 1.12), (r1 * 1.0, r1 * 1.05), (r1 * 0.62, r1 * 0.7), (0.8, 0.8)], lambda p, n, t: mixc(IVO[1], INK, sstep(30, 52, p[1])), sec=ngon(7), n=7, up=(0, 0, 1), mat=HORN, tag='claw', ends=('open', 'point'))
# ================================================================ what she has grown, and what she has taken from the dragon
def wing():      # a long bone out of the dragon's wing: its point, broken off and whetted, at 0; its knuckle at 1,500
    M.bone = b = 'wing'; bend = lambda y: 13 * math.sin(y / 1500 * 3.3); P = [0, 60, 200, 480, 800, 1120, 1340, 1420]; W = [(1, 1), (13, 12), (23, 20), (24, 21), (23, 20), (27, 23), (36, 29), (44, 34)]
    M.bar(f, [(bend(y), y, 0) for y in P], W, lambda p, n, t: mixc(mixc(BONEC[0], BONEC[3], 0.5 + 0.5 * math.sin(p[1] * 0.021)), hexc(0x8a6c48), 0.75 * sstep(260, 20, p[1])), sec=ngon(9), n=22, up=(0, 0, 1), mat=BONE, tag='bone', ends=('point', 'open'), bev=0.12)
    for e in (-1, 1): M.hull(f(e * 34, 1466, 0), (36, 50, 40), b, BONEC[2], k=18, mat=BONE, tag='bone', jit=0.05, bev=0.12); M.bar(f, [(bend(700), 700, e * 16), (bend(1000), 1000, e * 20), (e * 22, 1330, e * 18), (e * 34, 1430, e * 10)], [(3, 3), (7, 6), (10, 8), (12, 9)], BONEC[1], sec=KEEL, n=9, up=(0, 0, e), mat=BONE, tag='bone', ends=('point', 'point'))
    # mold and its threads round it, where she holds it and where it joins
    A = Axis(f.L([(bend(y), y, 0) for y in (880, 1000, 1120, 1240, 1380)]), [24, 25, 28, 32, 38])
    for w in range(3): M.strand(A.wind(w * 2.1, 2.2 + 0.5 * w, 0.0, 1.0, n=30, lift=3), (6, 5), b, HAIRC[w], sec=KEEL, n=38, up=A.out, mat=ROOT, tag='thread', bev=0.0, ends=('point', 'point'))
    for i, (y, a, s_) in enumerate(((1180, 0.4, 30), (1290, 2.5, 38), (1370, 4.6, 34), (1080, 3.8, 22), (1420, 1.2, 30))): n_ = unit(V(math.sin(a), 0.15, math.cos(a))); rnd(b, V(bend(y), y, 0) + n_ * 30, n_, s_, i)

def jaws():      # two halves of a dragon's lower jaw, and she snaps them like shears. 0 is where they cross; the teeth are toward +y, each half held by its far end
    for s_, b in ((1, 'bladeA'), (-1, 'bladeB')):
        M.bone = b; g = f.at(0, 0, 13 * s_); L = lambda pts: [(s_ * x, y, z) for x, y, z in pts]
        M.bar(g, L([(-6, -40, 0), (36, 40, 0), (62, 190, 0), (58, 420, 0), (34, 640, 0), (4, 800, 0)]), [(46, 17), (44, 18), (36, 17), (30, 15), (24, 13), (4, 4)], lambda p, n, t: mixc(BONEC[0], BONEC[3], 0.5 + 0.5 * math.sin(p[1] * 0.03)), sec=ngon(8), n=20, up=(0, 0, 1), mat=BONE, tag='jaw', bev=0.12, ends=('open', 'round'))
        M.bar(g, L([(-6, -30, 0), (10, -190, 0), (66, -380, 0), (112, -540, 0), (126, -690, 0), (118, -800, 0)]), [(46, 18), (30, 17), (24, 16), (24, 16), (28, 18), (40, 24)], BONEC[1], sec=ngon(8), n=20, up=(0, 0, 1), mat=BONE, tag='jaw', bev=0.12, ends=('open', 'round')); M.hull(g(s_ * 118, -806, 0), (48, 40, 30), b, BONEC[2], k=16, mat=BONE, tag='jaw', jit=0.06, bev=0.13)
        M.bar(g, L([(70, 60, 0), (118, 20, 0), (134, -50, 0)]), [(20, 10), (15, 9), (3, 3)], BONEC[1], sec=ngon(6), n=7, up=(0, 0, 1), mat=BONE, tag='jaw', bev=0.12, ends=('open', 'round'))
        for i in range(8):      # its teeth, that go in between those of the other
            y = 90 + i * 84 + (42 if s_ < 0 else 0); x = 62 - 30 * sstep(300, 760, y) + 4; h = (92 if i % 2 == 0 else 64) * (1 - 0.35 * i / 8)
            if y > 740: continue
            M.bar(g, L([(x - 20, y, 0), (x - 26 - h * 0.5, y + 6, 0), (x - 24 - h, y + 22, 0)]), [(24, 17), (17, 13), (0.8, 0.8)], TOOTH[i % 2], sec=ngon(6), n=7, up=(0, 0, 1), mat=BONE, tag='tooth', bev=0.1, ends=('open', 'point'))
        for i, (x, y, r) in enumerate(((52, 120, 26), (30, -250, 24), (92, -480, 28))): rnd(b, V(*g(s_ * x, y, 15 * s_)), V(0, 0, s_), r, i + (3 if s_ < 0 else 0))
    # the knot of threads they turn on
    M.bone = b = 'bladeA'
    for i in range(5): a = i / 5 * math.pi; M.strand([f(math.cos(q) * math.cos(a) * 46, math.cos(q) * math.sin(a) * 46, math.sin(q) * 40) for q in (j / 16 * TAU for j in range(16))], (8, 7), b, HAIRC[i % 4], sec=ngon(5), n=18, up=lambda p, t: unit(p), mat=ROOT, close=True, tag='thread', bev=0.0)

def top():      # a toadstool that spins on its foot like a top: the foot, a point, at 0
    M.bone = b = 'top'; M.lathe([(30, 470), (34, 380), (44, 300), (62, 210), (66, 150), (50, 80), (22, 26), (0.8, 0)], f(0, 0, 0), b, lambda p, n, t: mixc(mixc(HAIRC[2], IVO[1], 0.5), MOLD[0], 0.8 * sstep(150, 0, p[1])), seg=14, mat=ROOT, tag='stem')
    for i in range(14): a = i / 14 * TAU; rod([(math.sin(a) * 34, 440, math.cos(a) * 34), (math.sin(a + 0.25) * 48, 290, math.cos(a + 0.25) * 48), (math.sin(a + 0.5) * 68, 170, math.cos(a + 0.5) * 68), (math.sin(a + 0.7) * 34, 44, math.cos(a + 0.7) * 34)], [(2, 2), (5, 4), (7, 5), (2, 2)], IVO[i % 4], sec=KEEL, n=8, up=lambda p, t: unit(V(p[0], 0, p[2])), mat=ROOT, tag='stem', ends=('point', 'point'))
    # the ring of skin on its stem stands straight out as it spins
    k = 18; M.sheet([[f(math.sin(j / k * TAU) * r * (1 + (0.07 if j % 2 else -0.05) * q), y + 6 * q * math.sin(j * 2.1), math.cos(j / k * TAU) * r * (1 + (0.07 if j % 2 else -0.05) * q)) for j in range(k + 1)] for q, r, y in ((0, 42, 322), (0.5, 78, 330), (1, 118, 322))], f.d(0, 1, 0), 5, b, HAIRC[2], hard=[1] * (k + 1), mat=PETAL, rigid=True, tag='skirt', back=GILL[1], bev=0.05, lit=0.3)
    cap = [(0, 640), (60, 634), (124, 606), (176, 560), (206, 506), (214, 462), (204, 446)]; M.lathe(cap, f(0, 0, 0), b, lambda p, n, t: mixc(CAP[1], CAP[2], sstep(640, 460, p[1])), seg=20, mat=PETAL, tag='cap', wav=0.02); M.lathe([(204, 446), (120, 474), (30, 486)], f(0, 0, 0), b, GILL[1], seg=20, mat=PLAIN, tag='under')
    for i in range(36): a = i / 36 * TAU; sn, cs = math.sin(a), math.cos(a); M.sheet([[f(sn * r, y, cs * r) for r, y in ((40, 484), (120, 472), (200, 448))], [f(sn * r, y, cs * r) for r, y in ((40, 460), (120, 440), (198, 436))]], f.d(cs, 0, -sn), 3, b, GILL[i % 2], hard=[1, 0, 1], mat=PLAIN, rigid=True, tag='gill', one=True, lit=0.4)
    for i in range(20): t = ((i + 0.6) / 20) ** 0.6; a = i * 2.399; q = t * 4.6; j = min(4, int(q)); y = lerp(cap[j][1], cap[j + 1][1], q - j); r = lerp(cap[j][0], cap[j + 1][0], q - j); nn = unit(V(math.sin(a) * (cap[j][1] - cap[j + 1][1]), cap[j + 1][0] - cap[j][0], math.cos(a) * (cap[j][1] - cap[j + 1][1]))); c = V(math.sin(a) * r, y, math.cos(a) * r); u = unit(cross(nn, V(math.cos(a), 0, -math.sin(a)))); v = cross(nn, u); s_ = 25 - 11 * t; M.shard([c + nn * 5 + (u * math.cos(z / 7 * TAU) + v * math.sin(z / 7 * TAU)) * s_ * (0.9 + 0.2 * ((z * 3 + i) % 4) / 3) for z in range(7)], nn, 9, b, WART[i % 2], dome=2.5, mat=BONE, tag='wart', bev=s_ * 0.2)
    for i, (a, y, r) in enumerate(((0.5, 200, 20), (2.6, 150, 24), (4.4, 235, 18))): n_ = V(math.sin(a), 0, math.cos(a)); rnd(b, n_ * (62 if y < 220 else 52) + V(0, y, 0), n_, r, i)

def ball():      # a ball of mold, 100 to its outside: threads wound round it every way, rounds of it where they leave room
    M.bone = b = 'ball'; M.hull(f(0, 0, 0), 86, b, mixc(MOLD[2], DK, 0.45), k=40, mat=MOSS, tag='ball', jit=0.0, bev=0.03)
    for i in range(26): z = 1 - 2 * (i + 0.5) / 26; q = math.sqrt(1 - z * z); a = i * 2.399; n_ = V(math.cos(a) * q, z, math.sin(a) * q); rnd(b, n_ * 84, n_, 20 + 9 * ((i * 5) % 4) / 3, i, tall=0.30)
    for h in range(9):
        z = 1 - (2 * ((h * 4) % 9) + 1) / 9; q = math.sqrt(1 - z * z); g = h * 2.4 + 0.5; ax = V(math.cos(g) * q, z, math.sin(g) * q); u = unit(cross(ax, V(0.3, 1, 0.2))); v = cross(ax, u); o = ((h * 5) % 7 - 3) * 13.0; r = math.sqrt(max(1, 93.0 ** 2 - o * o))
        M.strand([f(*(ax * (o + 8 * math.sin(a * 3 + h)) + (u * math.cos(a) + v * math.sin(a)) * r)) for a in (j / 16 * TAU for j in range(16))], [(5.5 + 2.2 * math.sin(j * 2.4 + h), 5.5 + 1.8 * math.sin(j * 1.9 + h)) for j in range(16)], b, HAIRC[h % 4], sec=ngon(5), n=30, up=lambda p, t: unit(p), mat=ROOT, close=True, tag='thread', bev=0.0)

def claw():      # one of the dragon's claws, long as three gnomes: its point at 0, its root, with a thread through it, at 520
    M.bone = b = 'claw'; P = [(0, 0, 0), (10, 70, 0), (26, 190, 0), (30, 320, 0), (12, 430, 0), (-8, 492, 0)]; M.bar(f, P, [(0.8, 0.8), (13, 11), (27, 21), (38, 29), (44, 33), (36, 28)], lambda p, n, t: mixc(CLAWC[0], mixc(CLAWC[1], BONEC[3], 0.55), sstep(120, 470, p[1])), sec=ngon(8), n=18, up=(0, 0, 1), mat=HORN, tag='claw', ends=('point', 'round'), bev=0.12)
    M.bar(f, [(-14, 40, 0), (0, 190, 0), (-2, 320, 0), (-22, 430, 0)], [(1, 1), (6, 5), (8, 6), (3, 3)], CLAWC[0], sec=KEEL, n=9, up=(-1, 0, 0), mat=HORN, tag='claw', ends=('point', 'point'))
    for i in range(3): M.strand([f(-4 + math.cos(a) * (46 + i * 2), 446 + i * 15 + 5 * math.sin(a * 2 + i), math.sin(a) * (35 + i * 2)) for a in (j / 14 * TAU for j in range(14))], (7, 7), b, HAIRC[i], sec=ngon(5), n=22, up=lambda p, t: unit(V(p[0] + 4, 0, p[2])), mat=ROOT, close=True, tag='thread', bev=0.0)
    rnd(b, V(30, 400, 0), V(1, 0.1, 0), 24, 1); rnd(b, V(-20, 470, 26), unit(V(-0.3, 0.3, 1)), 20, 2)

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
def you():      # one of you, as she would grow him: a gnome of root and mold, eyes shut. His soles at 0, 330 tall
    M.bone = b = 'you'
    for e in (-1, 1): M.bar(f, [(e * 22, 78, 0), (e * 25, 44, 2), (e * 26, 14, 2)], [(18, 18), (16, 16), (15, 15)], BARKC[2], sec=ngon(7), n=6, up=(0, 0, 1), mat=ROOT, tag='leg', bev=0.12, ends=('open', 'open')); M.hull(f(e * 28, 11, 14), (19, 13, 30), b, BARKC[0], k=18, mat=ROOT, tag='boot', jit=0.05, bev=0.14)
    M.loft([f.L([(math.sin(j / 10 * TAU) * r * 1.04, y, math.cos(j / 10 * TAU) * r * 0.86) for j in range(10)]) for y, r in ((66, 46), (96, 53), (130, 50), (162, 40), (176, 26))], b, MOLD[0], hard=[1] * 10, C=[f(0, y, 0) for y in (66, 96, 130, 162, 176)], mat=MOSS, bev=0.12, rigid=True, tag='coat', ends=('open', 'round'))
    M.strand([f(math.sin(a) * 54, 104, math.cos(a) * 46) for a in (j / 14 * TAU for j in range(14))], (8, 6), b, BARKC[1], sec=BLOCK, n=24, up=lambda p, t: unit(V(p[0], 0, p[2])), close=True, mat=ROOT, tag='belt', bev=0.0)
    for e in (-1, 1): M.bar(f, [(e * 38, 156, 0), (e * 62, 128, 6), (e * 66, 96, 16)], [(16, 16), (15, 15), (13, 13)], MOLD[2], sec=ngon(7), n=7, up=(0, 0, 1), mat=MOSS, tag='arm', bev=0.12, ends=('round', 'open')); M.hull(f(e * 67, 86, 19), (13, 15, 13), b, BARKC[1], k=16, mat=ROOT, tag='hand', jit=0.06, bev=0.14)
    M.hull(f(0, 196, 2), (40, 34, 36), b, IVO[1], k=26, mat=BONE, tag='face', jit=0.03, bev=0.12); M.hull(f(0, 196, 42), (11, 10, 11), b, IVO[3], k=16, mat=BONE, tag='nose', jit=0.03, bev=0.14)
    for e in (-1, 1): M.bar(f, [(e * 9, 205, 38), (e * 17, 201, 36), (e * 26, 205, 29)], [(1.4, 1.4), (3, 2.6), (1.2, 1.2)], DK, sec=KEEL, n=6, up=(0, 0.2, 1), mat=PLAIN, tag='eye', ends=('point', 'point')); M.lock(f.L([(e * 3, 187, 44), (e * 20, 183, 42), (e * 38, 188, 30)]), [9, 10, 2], 6, b, HAIRC[1], up=f.d(e * 0.2, 0.3, 1), ridges=2, st=5, mat=FUR, tag='stache', dark=0.7)
    for i in range(7): a = (i - 3) * 0.36; M.lock(f.L([(math.sin(a) * 37, 186, math.cos(a) * 31), (math.sin(a) * 40, 158, math.cos(a) * 42), (math.sin(a) * 22, 128 + 9 * abs(i - 3), math.cos(a) * 48)]), [15, 17, 3], 9, b, HAIRC[i % 4], up=lambda p, t_, a=a: f.d(math.sin(a), 0.1, math.cos(a)), ridges=2, st=6, mat=FUR, tag='beard', dark=0.6)
    M.lathe([(0.5, 334), (12, 306), (26, 268), (39, 232), (47, 212), (46, 206)], f(0, 0, 0), b, lambda p, n, t: mixc(CAP[1], CAP[2], sstep(330, 210, p[1])), seg=12, mat=PETAL, tag='cap', wav=0.04); M.lathe([(46, 206), (30, 210)], f(0, 0, 0), b, GILL[1], seg=12, mat=PLAIN, tag='under')
    for i, (a, y, r, s_) in enumerate(((0.3, 238, 38, 9), (1.6, 262, 28, 7), (2.7, 232, 40, 9), (4.0, 254, 31, 8), (5.2, 236, 39, 7))): n_ = unit(V(math.sin(a), 0.4, math.cos(a))); u = unit(cross(n_, V(0.2, 1, 0.1))); v = cross(n_, u); M.shard([V(math.sin(a) * r, y, math.cos(a) * r) + n_ * 1.5 + (u * math.cos(w) + v * math.sin(w)) * s_ for w in (j / 6 * TAU for j in range(6))], n_, 5, b, WART[i % 2], dome=2, mat=BONE, tag='wart', bev=2)
    for i, (x, y, z, r) in enumerate(((44, 140, 26, 17), (-40, 96, 34, 15), (28, 250, 12, 13), (-26, 158, -30, 19), (20, 100, -46, 18))): n_ = unit(V(x, 6, z)); rnd(b, V(x, y, z) * V(1.0, 1, 1.0), n_, r, i)

if __name__ == '__main__':
    # each on its own, or they would lie in each other's shade
    whole = M; Q = []; only = sys.argv[2].split(',') if len(sys.argv) > 2 else None
    for fn, reach in ((head, 150), (jaw, 90), (lids, 60), (brows, 60), (hat, 260), (spike, 30), (hand, 70), (wing, 60), (jaws, 90), (top, 160), (ball, 60), (claw, 60), (wheel, 30), (eye, 20), (toad, 60), (thin, 60), (puff, 50), (pins, 50), (child, 90), (childb, 90), (you, 60)):
        names = {'head': ['head'], 'jaw': ['jaw'], 'lids': ['lidL', 'lidR'], 'brows': ['browL', 'browR'], 'hand': ['palm', 'fa', 'fb', 'fc'], 'jaws': ['bladeA', 'bladeB']}.get(fn.__name__, [fn.__name__])
        if only and fn.__name__ not in only: continue
        for nm in (names if len(names) > 1 else [None]):
            M = Mason('moth', PARTS, grain=9.0, unit=8, seed=11); R = M.R; OFF = (0.0, 0.0, 0.0); fn()
            if nm is not None: keep = [t for t in M.F if M.W[t[0]].get(nm, 0) > 0.5]; M.F = keep
            M.finish(reach=reach, floor=0.34, tint=(0.60, 0.62, 0.74), power=1.0); Q.append(M); print(fn.__name__, nm or '', len(M.P), len(M.F))
    A = Mason('moth', PARTS, grain=9.0, unit=8, seed=11)
    for q in Q:
        b0 = len(A.P); A.P += q.P; A.N += q.N; A.C += q.C; A.T += q.T; A.W += q.W; A.K += q.K; A.lit += q.lit; A.F += [tuple(b0 + i for i in t) for t in q.F]
    A.report(); A.export(os.path.join(OUT, 'beh_moth.json'))
