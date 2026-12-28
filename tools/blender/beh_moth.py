# (NOTES 518) The Mother Mold, what of her is carved: an old spinner's long face of ivory (its lids, brows and jaw move), her toadstool of a hat, hands in pieces like a jointed doll's,
# and what is in her workbasket: needles, pins, the stork scissors, the spindle, a ball of thread. The rest of her is knitted (src/knit.js, src/moth_body.js).
# python3 beh_moth.py OUTDIR   ->   beh_moth.json, one plain mesh to a name (src/stone.js). x right, y up, z ahead; game units.
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from stone import *

OUT = sys.argv[1] if len(sys.argv) > 1 else '.'
PARTS = ['head', 'jaw', 'lidL', 'lidR', 'browL', 'browR', 'specs', 'hat', 'pin', 'palm', 'fa', 'fb', 'fc', 'thimble', 'needle', 'boot', 'bladeA', 'bladeB', 'spindle', 'ball', 'button', 'darn']
IVO = [hexc(0xe8dcc0), hexc(0xdccfae), hexc(0xf0e7d0), hexc(0xd3c5a2)]; MOULD = hexc(0x6f93b4); DK = hexc(0x43343a); LIP = [hexc(0xb83c34), hexc(0xa8322e)]; ROSE = hexc(0xe09a80); INK = hexc(0x4a3a46)
HAIRC = [hexc(0xe6e8e4), hexc(0xcfd8dc), hexc(0xf4f3ea), hexc(0xbccad4)]; CAP = [hexc(0xb02a1e), hexc(0xc23a26), hexc(0x9c2219), hexc(0xcf4a30)]; WART = [hexc(0xf4ead0), hexc(0xe6d8b6)]; GILL = [hexc(0xefe0c0), hexc(0xe0cda6)]
BONEC = [hexc(0xefe3c6), hexc(0xe2d3b0)]; EBON = [hexc(0x4a2c26), hexc(0x5c382e)]; STEEL = [hexc(0xb9c3cc), hexc(0xa3aeb9), hexc(0xd0d8de)]; BLUE = [hexc(0x3f73b0), hexc(0x5a92c8), hexc(0x2f5a94), hexc(0x7fb2d8)]; LEATH = [hexc(0x5a2f2a), hexc(0x6d3a32), hexc(0x4a2622)]
M = Mason('moth', PARTS, grain=9.0, unit=8, seed=11); f = Fr(); R = M.R
def st(i=None): return M.tone(IVO, i)

# ================================================================ the head. 0 is where it sits on the neck; the eyes are at 150, the chin at -20, the top of the skull at 270
def ring(y, *q): return [(-x, y + dy, z) for x, dy, z in q[::-1] if x > 0] + [(x, y + dy, z) for x, dy, z in q]          # one half of a ring, from the front round to the back; the other half is its mirror
def head():
    M.bone = 'head'; b = 'head'
    # skull and face in one: brow, temples, the sockets drawn in, cheekbones out, the cheeks fallen in under them, the upper lip
    sk = [ring(272, (0, 0, -4), (24, -4, -10), (38, -12, -30), (36, -14, -52), (18, -10, -72)), ring(236, (0, 0, 66), (52, -2, 54), (88, -8, 4), (84, -10, -62), (40, -8, -100)), ring(196, (0, 0, 92), (48, 2, 84), (96, 0, 34), (104, -2, -34), (56, -4, -108)), ring(166, (0, 0, 84), (40, 0, 76), (92, 0, 50), (106, 0, -22), (60, 0, -106)),
          ring(138, (0, 0, 80), (40, 0, 68), (96, 0, 50), (104, 0, -18), (58, 0, -100)), ring(112, (0, 0, 86), (54, 0, 84), (104, 2, 58), (100, 0, -12), (54, 0, -92)), ring(80, (0, 0, 88), (46, 0, 78), (78, 0, 48), (84, 0, -6), (46, 0, -78)), ring(46, (0, 0, 98), (40, 0, 80), (58, 0, 46), (66, 0, 0), (36, 0, -62)), ring(30, (0, 0, 90), (36, 0, 70), (50, 0, 40), (54, 0, 0), (30, 0, -50))]
    M.loft([f.L(r) for r in sk], b, st(0), hard=[1] * len(sk[0]), C=[f(0, r[0][1], -10) for r in sk], mat=BONE, bev=0.10, rigid=True, tag='skull', ends=('open', 'open'))
    # the neck: a turned post with two rings, like a chair's leg
    M.lathe([(52, 44), (60, 30), (50, 12), (62, 0), (62, -10), (46, -22), (52, -60), (58, -96), (70, -120)], f(0, 0, -14), b, st(1), seg=12, mat=BONE, tag='neck')
    for e in (-1, 1):
        # sockets: deep, dark, wide open at the outer corner; what looks out of them is a light of the game's own
        g = f.at(e * 47, 151, 70, 1.0, e * 0.30)
        M.shard(g.L([(-40, -6, -4), (-30, 18, 2), (-4, 27, 5), (24, 21, 1), (41, 2, -9), (28, -20, -5), (-2, -26, 2), (-28, -20, 1)]), g.d(0, 0, 1), 9, b, DK, mat=PLAIN, tag='eye', bev=1.0)
        # under it: a bag, two folds, drawn down to the outer corner
        for i, (y0, r0) in enumerate(((-24, 9), (-38, 7))): M.bar(g, [(-34, y0 + 8, 3), (-14, y0 - 4, 10 - i * 2), (12, y0 - 5, 9 - i * 2), (38, y0 + 8, -4)], [(3, 3), (r0, r0 * 0.9), (r0, r0 * 0.9), (2, 2)], st(i), sec=KEEL, n=7, up=(0, -0.35, 1), tag='bag', mat=BONE, ends=('point', 'point'))
        # the cheekbone: one big plane that turns under
        M.shard(f.L([(e * 40, 124, 86), (e * 76, 132, 78), (e * 108, 128, 40), (e * 112, 108, 30), (e * 96, 84, 48), (e * 66, 74, 80), (e * 42, 92, 92)]), f.d(e * 0.55, 0.1, 0.85), 20, b, st(2), ridge=f.L([(e * 64, 112, 97), (e * 88, 110, 80)]), mat=BONE, tag='cheek', bev=4)
        # a fold from the nose's wing to the corner of the mouth, another behind it
        M.bar(f, [(e * 27, 92, 98), (e * 47, 66, 90), (e * 56, 38, 72), (e * 53, 16, 60)], [(6, 6), (9, 9), (8, 8), (3, 3)], st(1), sec=KEEL, n=7, up=(e * 0.5, 0.2, 1), mat=BONE, tag='fold', ends=('point', 'point')); M.bar(f, [(e * 74, 78, 62), (e * 72, 48, 52), (e * 62, 24, 42)], [(4, 4), (6, 6), (2, 2)], st(0), sec=KEEL, n=5, up=(e * 0.8, 0, 0.8), mat=BONE, tag='fold', ends=('point', 'point'))
        # crow's feet
        for i in range(2): M.bar(f, [(e * 97, 158 - i * 11, 47), (e * 108, 165 - i * 17, 22), (e * 109, 170 - i * 22, 0)], [(3.4, 3.4), (3.0, 3.0), (1, 1)], st(3), sec=KEEL, n=4, up=(e, 0, 0.3), mat=BONE, tag='fold', ends=('point', 'point'))
        # an ear, long, with a hoop of thread's own brass
        g = f.at(e * 104, 134, -18, 1.0, e * 0.7); M.shard(g.L([(0, -44, 0), (e * 20, -40, -2), (e * 34, 0, -8), (e * 46, 46, -18), (e * 28, 58, -14), (e * 8, 34, -2), (-e * 4, 0, 2)]), g.d(e * 0.2, 0, 1), 12, b, st(0), ridge=g.L([(e * 16, -8, 5), (e * 28, 26, -4)]), mat=BONE, tag='ear', back=True, bev=3)
        M.bar(g, [(e * 6 + math.cos(a) * 19, -62 + math.sin(a) * 21, 0) for a in (j / 12 * TAU for j in range(12))], 3.6, GOLD[2], sec=ngon(5), n=13, up=(0, 0, 1), close=True, mat=BRASS, tag='brass')
    # the nose: long, thin at the root, a bump, hooked, a drop at its end, cut in planes
    nr = [(166, 0, 88, 11, 8), (146, 0, 97, 13, 13), (126, 0, 116, 17, 19), (108, 0, 131, 18, 22), (90, 0, 145, 19, 23), (72, 0, 152, 21, 24), (57, 0, 149, 19, 20), (50, 0, 139, 11, 11)]
    M.loft([[f(-w, y - h * 0.2, z - h * 1.5), f(-w * 0.86, y + h * 0.10, z - h * 0.1), f(-w * 0.32, y + h * 0.36, z + h * 0.42), f(w * 0.32, y + h * 0.36, z + h * 0.42), f(w * 0.86, y + h * 0.10, z - h * 0.1), f(w, y - h * 0.2, z - h * 1.5)] for y, _, z, w, h in nr], b, st(2), hard=[0, 1, 1, 1, 1, 0], C=[f(0, y - h * 0.3, z - h) for y, _, z, w, h in nr], mat=BONE, bev=0.13, ends=('open', 'round'), rigid=True, tag='nose')
    for e in (-1, 1): M.hull(f(e * 19, 78, 112), (12, 14, 24), b, st(2), axes=(f.d(1, 0, -0.3 * e), f.d(0, 1, 0.3), f.d(0.3 * e, -0.3, 1)), k=12, mat=BONE, tag='nose', jit=0.06, bev=0.13)
    M.hull(f(24, 112, 118), (8, 8, 7), b, st(1), k=10, mat=BONE, tag='nose', jit=0.05); M.bar(f, [(24, 116, 124), (29, 126, 138), (38, 130, 146)], [(1.6, 1.6), (1.2, 1.2), (0.6, 0.6)], HAIRC[3], sec=ngon(3), n=4, ends=('open', 'point'), tag='nose')      # a wart, and what grows on it
    # the upper lip: short, with a dip in the middle and two shallow folds on either side of it; a small painted mouth, drawn up in a bow
    M.shard(f.L([(-46, 28, 72), (-34, 46, 84), (-12, 55, 97), (0, 53, 99), (12, 55, 97), (34, 46, 84), (46, 28, 72), (22, 22, 90), (0, 25, 97), (-22, 22, 90)]), f.d(0, 0.1, 1), 16, b, st(0), ridge=f.L([(-16, 38, 101), (16, 38, 101)]), mat=BONE, tag='lip', bev=4)
    for x in (-34, -22, 22, 34): M.bar(f, [(x * 0.86, 47 - abs(x) * 0.1, 98 - abs(x) * 0.42), (x, 30 - abs(x) * 0.06, 99 - abs(x) * 0.62)], [(1.6, 1.6), (2.4, 2.4)], st(3), sec=KEEL, n=3, up=(0, 0, 1), mat=BONE, tag='lip', ends=('point', 'point'))
    for e in (-1, 1): M.bar(f, [(e * 40, 22, 76), (e * 26, 27, 91), (e * 11, 33, 100), (0, 28, 101)], [(1.5, 1.5), (6, 6), (8.5, 7), (6, 6)], LIP[0], sec=KEEL, n=8, up=(0, 0.3, 1), mat=CHINA, tag='lip', ends=('point', 'open'))
    # rouge, laid on with a brush: a round patch on either cheek
    for e in (-1, 1): M.shard([f(*(V(e * 74, 100, 92) + V(math.cos(a) * 19 * 0.86, math.sin(a) * 19, -e * math.cos(a) * 11))) for a in (q / 10 * TAU for q in range(10))], f.d(e * 0.52, 0.06, 0.86), 6, b, ROSE, dome=3, mat=BONE, tag='cheek', bev=2.5)
    # behind it, when the jaw goes down: dark, and three teeth of brass wire's width
    M.hull(f(0, 22, 40), (44, 18, 36), b, DK, k=14, mat=PLAIN, tag='maw', jit=0.02)
    for x, h in ((-22, 13), (-6, 10), (16, 15)): M.hull(f(x, 18 - h * 0.4, 78 - abs(x) * 0.3), (7, h, 5), b, hexc(0xe8d8a0), k=10, mat=BONE, tag='tooth', jit=0.04, sq=0.7)
    # wrinkles on the forehead
    for i, (y, w) in enumerate(((206, 62), (222, 50))): M.bar(f, [(-w, y - 6, 80 - w * 0.55), (-w * 0.4, y + 2, 92 - i * 6), (w * 0.4, y + 2, 92 - i * 6), (w, y - 6, 80 - w * 0.55)], [(2, 2), (4.5, 4.5), (4.5, 4.5), (2, 2)], st(i + 1), sec=KEEL, n=9, up=(0, 0.3, 1), mat=BONE, tag='fold', ends=('point', 'point'))
    # the hair: combed back from the temples under the hat, two long wisps before the ears, a loose knot at the nape
    for e in (-1, 1):
        for i in range(6): t = i / 5; M.lock(f.L([(e * (58 + 40 * t), 236 - 40 * t, 58 - 78 * t), (e * (98 + 16 * t), 214 - 58 * t, 20 - 84 * t), (e * (104 + 6 * t), 158 - 62 * t, -30 - 66 * t), (e * (70 - 26 * t), 104 - 40 * t, -92 - 26 * t)]), [36, 44, 40, 18], 17, b, M.tone(HAIRC, i), up=lambda p, t_, e=e: f.d(e * 0.8, 0.25, -0.1), ridges=3, st=7, mat=FUR, tag='hair', dark=0.6)
        for i, (x, z, L) in enumerate(((100, 44, 150), (108, 10, 210))): M.lock(f.L([(e * (x - 14), 214, z - 2), (e * x, 170, z + 6), (e * (x + 10), 170 - L * 0.45, z + 4 - i * 8), (e * (x - 2), 170 - L * 0.78, z + 8), (e * (x + 12), 170 - L, z - 2)]), [16, 18, 16, 11, 3], 10, b, M.tone(HAIRC, i * 2), up=f.d(e * 0.7, 0.1, 0.7), ridges=2, st=9, mat=FUR, tag='hair', dark=0.7)
    for i in range(9): a = i / 9 * TAU; M.lock(f.L([(math.sin(a) * 14, 92 + math.cos(a) * 14, -150), (math.sin(a + 0.7) * 58, 92 + math.cos(a + 0.7) * 52, -142), (math.sin(a + 1.4) * 62, 92 + math.cos(a + 1.4) * 56, -108), (math.sin(a + 1.9) * 34, 92 + math.cos(a + 1.9) * 32, -86)]), [22, 40, 38, 16], 17, b, M.tone(HAIRC, i), up=lambda p, t_: unit(p - V(0, 92, -90)), ridges=3, st=6, mat=FUR, tag='hair', dark=0.6)

def jaw():      # its hinge is at 0: (0, 62, 14) of the head. A block let in between two slots, as a nutcracker's is
    M.bone = b = 'jaw'; o = f.at(0, -62, -14)
    sk = [ring(20, (0, 0, 80), (26, 2, 74), (42, 4, 54), (46, 10, 20), (40, 16, -6)), ring(0, (0, 0, 92), (30, 1, 82), (47, 4, 54), (52, 12, 18), (46, 22, -10)), ring(-20, (0, 0, 101), (28, 1, 91), (42, 6, 57), (46, 16, 20), (40, 28, -8)), ring(-34, (0, 0, 117), (25, 1, 104), (36, 8, 62), (39, 20, 24), (33, 32, -4)), ring(-52, (0, 0, 119), (24, 2, 104), (31, 10, 64), (33, 22, 26), (27, 34, 0)), ring(-64, (0, 4, 102), (16, 6, 92), (22, 14, 60), (24, 26, 28), (20, 36, 4))]
    M.loft([o.L(r) for r in sk], b, st(0), hard=[1] * 9, C=[o(0, r[4][1], 30) for r in sk], mat=BONE, bev=0.12, rigid=True, tag='jaw', ends=('open', 'round'))
    M.bar(o, [(-42, 19, 58), (-24, 17, 76), (0, 16, 90), (24, 17, 76), (42, 19, 58)], [(1.5, 1.5), (6, 5), (9.5, 8), (6, 5), (1.5, 1.5)], LIP[1], sec=KEEL, n=11, up=(0, 0.2, 1), mat=CHINA, tag='lip', ends=('point', 'point'))
    for e in (-1, 1): M.bar(o, [(e * 40, 20, 56), (e * 38, -4, 66), (e * 24, -30, 88)], [(3, 3), (5, 5), (2, 2)], st(1), sec=KEEL, n=5, up=(e * 0.7, 0, 0.8), mat=BONE, tag='fold', ends=('point', 'point')); M.bar(o, [(e * 9, 6, 94), (e * 13, -10, 104), (e * 10, -24, 112)], [(3, 3), (4.4, 4.4), (2, 2)], st(3), sec=KEEL, n=4, up=(0, 0, 1), mat=BONE, tag='fold', ends=('point', 'point'))
    for x in (-13, 7): M.hull(o(x, 24, 68), (6, 11, 5), b, hexc(0xe8d8a0), k=10, mat=BONE, tag='tooth', jit=0.04, sq=0.7)

def lids():      # a lid turns about the middle of its eye: (e 47, 151, 62) of the head, turned out by 0.30. As it is made it is shut
    for e, b in ((-1, 'lidL'), (1, 'lidR')):
        g = f.at(0, 0, 0, 1.0, e * 0.30); rows = []
        for i in range(5):
            a = lerp(0.80, -0.42, i / 4); rows.append([(-40, 26 * math.sin(a) * 0.45 + 2, 20 * math.cos(a) * 0.55), (-24, 26 * math.sin(a) * 0.92 + 1, 29 * math.cos(a) * 0.88), (0, 27 * math.sin(a), 33 * math.cos(a)), (24, 26 * math.sin(a) * 0.92 + 1, 29 * math.cos(a) * 0.88), (42, 26 * math.sin(a) * 0.4 + 2, 14 * math.cos(a) * 0.55)])
        M.sheet([g.L(r) for r in rows], g.d(0, 0.3, 1), 5, b, st(3), hard=[1, 1, 1, 1, 1], mat=BONE, rigid=True, tag='lid', back=DK, bev=0.05)
        M.bar(g, [(-41, -3, 13), (-24, -11, 29), (0, -13, 33), (24, -11, 29), (43, -3, 9)], [(2.4, 2.4), (4, 4), (4.4, 4.4), (4, 4), (2.4, 2.4)], hexc(0x8a6a62), sec=KEEL, n=9, up=(0, 0, 1), mat=BONE, tag='lid', ends=('point', 'point'))
def brows():      # 0 is on the ridge over the eye: (e 50, 186, 84) of the head
    for e, b in ((-1, 'browL'), (1, 'browR')):
        M.bone = b; P = [(-e * 40, -13, 6), (-e * 20, -2, 12), (e * 8, 6, 6), (e * 34, 1, -13), (e * 50, -12, -34)]; M.bar(f, P, [(7, 8), (11, 12), (12, 13), (10, 11), (5, 6)], st(2), sec=ngon(7), n=11, up=(0, 0.3, 1), mat=BONE, tag='brow', bev=0.14, ends=('round', 'round'))
        M.bar(f, [(x, y + 7, z + 10 - abs(x) * 0.02) for x, y, z in P[:4]] + [(e * 53, -4, -26)], [(2, 2), (5.4, 4.6), (5.4, 4.6), (4, 3.6), (1, 1)], INK, sec=KEEL, n=11, up=(0, 0.35, 1), mat=FUR, tag='brow', ends=('point', 'point'))

def specs():      # half-moon spectacles, low on her nose: as part of the head they stand at (0, 104, 0)
    M.bone = b = 'specs'
    for e in (-1, 1):
        g = f.at(e * 43, 0, 128, 1.0, e * 0.16, 0.12); P = [(-34, 8, 0), (34, 8, 0), (35, -2, 0), (30, -16, 0), (18, -27, 0), (0, -31, 0), (-18, -27, 0), (-30, -16, 0), (-35, -2, 0)]
        M.bar(g, P, (3.4, 3.4), GOLD[2], sec=ngon(5), n=20, up=(0, 0, 1), close=True, mat=BRASS, tag='specs')
        M.bar(f, [(e * 76, 6, 122), (e * 100, 14, 80), (e * 112, 26, 10), (e * 108, 20, -28)], (2.8, 3.4), GOLD[0], sec=ngon(5), n=8, mat=BRASS, tag='specs', ends=('open', 'round'))
    M.bar(f, [(-10, 6, 133), (0, 15, 141), (10, 6, 133)], (3.2, 3.2), GOLD[2], sec=ngon(5), n=5, up=(0, 0, 1), mat=BRASS, tag='specs')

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
    n = 26; dn = lambda a: -74 + 40 * max(0.0, math.cos(a)) ** 0.8 - 26 * max(0.0, -math.cos(a))      # how far down it hangs: high over the brow, low at the nape
    for i in range(n):
        a0 = (i - 0.5) / n * TAU; q = lambda u, r, y: f(math.sin(a0 + u / n * TAU) * r, y, math.cos(a0 + u / n * TAU) * r * 0.96 - 4)
        U = (0, 0.15, 0.32, 0.5, 0.68, 0.85, 1); O = (0, 0.45, 0.88, 1, 0.88, 0.45, 0); frl = [[q(u, 108 + 5 * o, -8) for u, o in zip(U, O)], [q(u, 110 + 24 * o, dn(a0) * 0.5 - 6 + 2 * o) for u, o in zip(U, O)], [q(u + (0.5 - u) * 0.08, 115 + 40 * o, dn(a0) - 6 + 9 * o) for u, o in zip(U, O)]]
        M.sheet(frl, f.d(math.sin(a0 + 0.5 / n * TAU), 0.2, math.cos(a0 + 0.5 / n * TAU)), 4, b, GILL[0] if i % 2 else WART[0], hard=[1, 0, 0, 0, 0, 0, 1], mat=PETAL, rigid=True, tag='frill', back=GILL[1], bev=0.05, lit=0.4)
    M.strand([f(math.sin(a) * 114, -14, math.cos(a) * 110 - 4) for a in (j / 24 * TAU for j in range(24))], (7, 9), b, BLUE[0], sec=BLOCK, n=49, up=lambda p, t: unit(V(p[0], 0, p[2])), close=True, mat=FUR, tag='ribbon', bev=0.0)
    # warts: five-sided flakes standing on the cap, big ones toward the top
    n = 0
    for i in range(46):
        t = ((i + 0.6) / 46) ** 0.60; a = i * 2.399 + 0.4; y, r = None, None; q = t * 6.6; j = min(7, int(q)); y = lerp(rows[j][0], rows[j + 1][0], q - j); r = lerp(rows[j][1], rows[j + 1][1], q - j); dy, dr = rows[j + 1][0] - rows[j][0], rows[j + 1][1] - rows[j][1]; nn = unit(V(math.sin(a) * -dy, dr, math.cos(a) * -dy)); tt = j / 8; c = V(math.sin(a) * r * wv(a, tt), y - 34 * tt * tt * (0.5 - 0.5 * math.cos(a * 2 + 0.5)) + 10 * tt * math.sin(a * 3 + 1), math.cos(a) * r * wv(a, tt)); s = (33 - 19 * t) * R.uniform(0.75, 1.3); u = unit(cross(nn, V(math.cos(a), 0, -math.sin(a)))); v = cross(nn, u); m = R.choice((6, 7, 8))
        M.shard([c + nn * (5 + s * 0.10) + (u * math.cos(q_) + v * math.sin(q_)) * s * R.uniform(0.82, 1.12) for q_ in (z / m * TAU + 0.3 * n for z in range(m))], nn, 11, b, WART[n % 2], dome=R.uniform(1.5, 3.5), mat=BONE, tag='wart', bev=s * 0.22); n += 1

def pin():      # as long as a gnome and a half is tall: its head at the top, its point at 0
    M.bone = b = 'pin'; M.bar(f, [(0, 0, 0), (0, 40, 0), (0, 230, 0)], [(0.8, 0.8), (4.2, 4.2), (4.6, 4.6)], STEEL[2], sec=ngon(6), n=4, up=(0, 0, 1), mat=BRASS, tag='pin', ends=('point', 'open')); M.lathe([(0, 262), (13, 259), (22, 248), (25, 234), (21, 220), (11, 212), (5, 210)], f(0, 0, 0), b, hexc(0xf2c24a), seg=12, mat=CHINA, tag='pin')

# ================================================================ a hand, for the right side of her: 0 is the wrist, +y the way the fingers go, +z out of its back, its thumb on +x
def hand():
    M.bone = b = 'palm'; M.lathe([(30, 18), (36, 6), (36, -8), (28, -20)], f(0, 0, 0), b, st(3), seg=10, sz=0.8, mat=BONE, tag='wrist')
    sk = [[(-30, 4, 14), (0, 2, 21), (30, 4, 14), (34, 4, -10), (0, 2, -20), (-34, 4, -10)], [(-46, 44, 15), (0, 42, 24), (46, 40, 16), (50, 40, -14), (0, 42, -25), (-50, 44, -13)], [(-54, 92, 12), (0, 98, 21), (49, 96, 14), (52, 94, -13), (0, 96, -21), (-57, 90, -12)], [(-52, 108, 5), (0, 116, 12), (46, 113, 7), (46, 111, -9), (0, 113, -13), (-52, 106, -8)]]
    M.loft([f.L(r) for r in sk], b, st(0), hard=[1, 1, 1, 1, 0, 1], C=[f(0, r[0][1], 0) for r in sk], mat=BONE, bev=0.14, rigid=True, tag='palm', ends=('open', 'round'))
    for i, x in enumerate((-41, -14, 14, 40)): y = (104, 114, 114, 106)[i]; M.hull(f(x, y, 5), (16, 15, 16), b, st(2), k=14, mat=BONE, tag='knuckle', jit=0.05, bev=0.14); M.bar(f, [(x * 0.4, 14, 15), (x * 0.8, 60, 20), (x, y - 8, 16)], [(2, 2), (4, 3), (3, 3)], st(1), sec=KEEL, n=5, up=(0, 0, 1), mat=BONE, tag='sinew', ends=('point', 'point'))
    M.hull(f(36, 38, -12), (20, 26, 16), b, st(2), axes=(f.d(1, 0.3, 0), f.d(-0.3, 1, 0), f.d(0, 0, 1)), k=14, mat=BONE, tag='palm', jit=0.05, bev=0.14)
    # one finger's three pieces; each turns about its own 0 and has the ball of the next joint at its end. (64, 52 and 46 long; the thumb is made of the same)
    for nm, L, r0, r1 in (('fa', 64, 15.5, 13.5), ('fb', 52, 14, 12.2), ('fc', 46, 12.6, 9.0)):
        M.bone = nm; mid = L * 0.5; M.bar(f, [(0, 6, 0), (0, mid, 1.4), (0, L - 6, 0)], [(r0 * 0.90, r0 * 0.90), (r0 * 0.96, r0 * 1.0), (r1 * 0.94, r1 * 0.94)], st({'fa': 0, 'fb': 2, 'fc': 0}[nm]), sec=ngon(7), n=5, up=(0, 0, 1), mat=BONE, tag='finger', bev=0.13, ends=('open', 'round' if nm == 'fc' else 'open'))
        M.hull(f(0, 0, 0), (r0 * 1.0, r0 * 0.98, r0 * 1.04), nm, st(1), k=14, mat=BONE, tag='joint', jit=0.04, bev=0.14)
        if nm == 'fc': M.hull(f(0, L - 6, -1), (r1 * 1.05, r1 * 1.5, r1 * 1.05), nm, st(2), k=13, mat=BONE, tag='tip', jit=0.04, bev=0.14)
    M.bone = 'thimble'; M.lathe([(0, 58), (9, 57), (13, 52), (15, 30), (16.5, 12), (18.5, 10), (18.5, 5), (15, 4)], f(0, 0, 0), 'thimble', GOLD[2], seg=12, mat=BRASS, tag='brass')
    for r in range(3):
        for i in range(8): a = (i + r * 0.5) / 8 * TAU; M.dab(M.of(0), f(math.sin(a) * 15, 20 + r * 10, math.cos(a) * 15), 2.0, 'thimble', mixc(GOLD[1], DK, 0.5), k=5)

def needle():      # her knitting needle: its point at 0, its knob at 1,500
    M.bone = b = 'needle'; M.bar(f, [(0, 0, 0), (0, 60, 0), (0, 170, 0), (0, 760, 0), (0, 1400, 0)], [(2.5, 2.5), (13, 13), (21, 21), (23, 23), (21, 21)], BONEC[0], sec=ngon(9), n=13, up=(0, 0, 1), mat=BONE, tag='needle', ends=('point', 'open'))
    A = Axis(f.L([(0, 900, 0), (0, 1380, 0)]), [23, 22]); M.strand(A.wind(0.0, 5.0, 0.0, 1.0, n=50, lift=2), (6, 5), b, CAP[1], sec=KEEL, n=60, up=A.out, mat=WOOD, tag='needle', bev=0.0, ends=('point', 'point')); M.strand(A.wind(math.pi, 5.0, 0.0, 1.0, n=50, lift=2), (4, 4), b, BLUE[0], sec=KEEL, n=60, up=A.out, mat=WOOD, tag='needle', bev=0.0, ends=('point', 'point'))
    M.lathe([(0, 1532), (24, 1528), (46, 1512), (60, 1486), (64, 1462), (58, 1446), (34, 1436), (26, 1424), (36, 1416), (36, 1404), (24, 1396)], f(0, 0, 0), b, CAP[1], seg=14, mat=CHINA, tag='knob')
    for i in range(9): a = i * 2.4; t = 0.3 + 0.6 * (i / 8); y = lerp(1526, 1470, t); r = lerp(30, 63, math.sin(t * 1.5)); nn = unit(V(math.sin(a) * r, (y - 1470) * 0.9, math.cos(a) * r)); u = unit(cross(nn, V(0, 1, 0.1))); v = cross(nn, u); c = V(math.sin(a) * r, y, math.cos(a) * r); M.shard([c + nn * 3 + (u * math.cos(q) + v * math.sin(q)) * 9 for q in (z / 6 * TAU for z in range(6))], nn, 6, b, WART[0], dome=2, mat=BONE, tag='wart', bev=2)

def boot():      # 0 is the ankle; toe ahead. Button boots, up to where the stocking begins
    M.bone = b = 'boot'; sk = [ring(26, (0, 0, 40), (30, 0, 28), (40, 0, -4), (30, 0, -36), (0, 0, -46)), ring(-20, (0, 0, 44), (32, 0, 30), (42, 0, -4), (32, 0, -38), (0, 0, -50)), ring(-62, (0, 0, 74), (38, 0, 52), (46, 0, 0), (36, 0, -40), (0, 0, -54)), ring(-96, (0, 0, 150), (44, 0, 104), (50, 0, 20), (38, 0, -40), (0, 0, -54)), ring(-120, (0, 0, 164), (46, 0, 112), (52, 0, 20), (40, 0, -42), (0, 0, -56))]
    M.loft([f.L([q for q in r]) for r in sk], b, LEATH[0], hard=[1] * len(sk[0]), C=[f(0, r[0][1], 10) for r in sk], mat=HIDE, bev=0.12, rigid=True, tag='boot', ends=('open', 'open'))
    M.bar(f, [(0, -100, 120), (0, -98, 176), (0, -76, 224), (0, -40, 240), (0, -26, 222)], [(38, 22), (28, 18), (16, 13), (9, 8), (5, 5)], LEATH[1], sec=ngon(8), n=10, up=(0, 1, 0), mat=HIDE, tag='boot', bev=0.12, ends=('open', 'round'))
    M.shard(f.L([(-54, -124, 40), (-48, -124, 122), (0, -124, 172), (48, -124, 122), (54, -124, 40), (44, -124, -48), (0, -124, -62), (-44, -124, -48)]), f.d(0, 1, 0), 15, b, EBON[0], mat=WOOD, tag='sole', back=True, bev=3); M.hull(f(0, -152, -26), (36, 24, 32), b, EBON[0], k=16, mat=WOOD, tag='sole', jit=0.03, sq=0.7)
    M.lathe([(38, 34), (48, 32), (50, 24), (48, 16), (38, 14)], f(0, 0, -4), b, GOLD[0], seg=12, sz=1.05, mat=BRASS, tag='brass')
    for i in range(4): M.stud(f(44 - i * 0.5, 8 - i * 26, 10 + i * 9), f.d(1, 0, 0.2), 8)

# ================================================================ the stork: 0 is the pin it turns on, which is its eye. Its bill is the blades (+y), its legs the handles
def stork():
    for s, b in ((1, 'bladeA'), (-1, 'bladeB')):
        M.bone = b; z = 9 * s; g = f.at(0, 0, z)
        out = [(s * 6, -30), (s * 62, 10), (s * 74, 70), (s * 54, 190), (s * 34, 420), (s * 12, 690), (s * 2, 800), (-s * 7, 690), (-s * 12, 300), (-s * 16, 60)]      # a long bill, its edge on the inner side
        for d in (1, -1): M.shard(g.L([(x, y, d * 6) for x, y in out]), g.d(0, 0, d), 7, b, STEEL[0] if d == s else STEEL[1], ridge=g.L([(s * 34, 80, d * 17), (s * 26, 260, d * 15), (s * 12, 520, d * 10)]), mat=BRASS, tag='blade', bev=3, back=True)
        # the half of its head, a crest behind; its neck and breast, a wing laid on in feathers
        for d in (1, -1):
            M.shard(g.L([(s * 88, 62, d * 9), (s * 104, 14, d * 9), (s * 96, -46, d * 9), (s * 58, -96, d * 9), (-s * 10, -110, d * 9), (-s * 34, -60, d * 9), (-s * 34, 30, d * 9), (0, 74, d * 9), (s * 44, 84, d * 9)]), g.d(0, 0, d), 14, b, GOLD[0], dome=8, mat=BRASS, tag='bird', bev=5, back=True)
            M.shard(g.L([(s * 60, -84, d * 9), (s * 118, -150, d * 10), (s * 150, -250, d * 10), (s * 138, -340, d * 10), (s * 92, -400, d * 9), (s * 44, -392, d * 9), (s * 18, -300, d * 9), (s * 2, -190, d * 9), (-s * 2, -104, d * 9)]), g.d(0, 0, d), 16, b, GOLD[0], ridge=g.L([(s * 60, -170, d * 26), (s * 82, -300, d * 28)]), mat=BRASS, tag='bird', bev=6, back=True)
        for r in range(4):
            for i in range(3): x0 = 52 + i * 26 + r * 8; y0 = -170 - r * 46 - i * 10; M.lock(g.L([(s * x0, y0, s * 24), (s * (x0 + 14), y0 - 40, s * 32), (s * (x0 + 10 - i * 4), y0 - 84, s * 24)]), [24, 28, 8], 9, b, GOLD[(r + i) % 3], up=g.d(0, 0, s), ridges=1, st=4, mat=BRASS, tag='feather', dark=0.6)
        for i in range(4 if s > 0 else 0): M.lock(g.L([(s * 78, 44 - i * 22, 0), (s * (128 + i * 8), 60 - i * 34, 0), (s * (170 + i * 6), 52 - i * 48, 0)]), [22, 22, 4], 14, b, GOLD[2], up=g.d(0, 0, 1), ridges=1, st=4, mat=BRASS, tag='crest', dark=0.6)
        # a leg that is drawn up and round into a ring for the thumb; its toes lie along it
        M.bar(g, [(s * 70, -380, 0), (s * 84, -470, 0), (s * 96, -540, 0)], [(18, 15), (15, 13), (17, 14)], GOLD[1], sec=ngon(7), n=5, up=(0, 0, 1), mat=BRASS, tag='leg', bev=0.12)
        M.bar(g, [(s * 122 + math.cos(a) * 92, -668 + math.sin(a) * 134, 0) for a in (j / 16 * TAU for j in range(16))], (17, 15), GOLD[0], sec=ngon(7), n=33, up=(0, 0, 1), close=True, mat=BRASS, tag='ring', bev=0.12); M.lathe([(12, 13), (24, 11), (27, 0), (24, -11), (12, -13)], g(s * 96, -536, 0), b, GOLD[2], axis=g.d(0.1 * s, -1, 0), seg=10, mat=BRASS, tag='brass')
        if s > 0:
            for d in (1, -1): M.lathe([(0, 21), (13, 20), (20, 14), (22, 0)], f(0, 0, d * 22), b, hexc(0x2a2024), axis=f.d(0, 0, d), ahead=(0, 1, 0), seg=14, mat=CHINA, tag='eye'); M.lathe([(20, 8), (32, 6), (36, 0), (34, -6)], f(0, 0, d * 22), b, hexc(0xd8483a), axis=f.d(0, 0, d), ahead=(0, 1, 0), seg=16, mat=CHINA, tag='eye')

def spindle():      # her spindle, for a top: its point at 0, blue thread wound on it
    M.bone = b = 'spindle'; M.lathe([(4, 700), (12, 696), (15, 684), (9, 668), (13, 640), (17, 560), (20, 330), (24, 150), (22, 90), (26, 80), (26, 66), (14, 40), (0.6, 0)], f(0, 0, 0), b, EBON[1], seg=10, mat=WOOD, tag='shaft'); M.lathe([(26, 78), (28, 62), (15, 34), (0.8, 0)], f(0, 0, 0), b, GOLD[2], seg=10, mat=BRASS, tag='brass')
    M.lathe([(20, 164), (90, 160), (172, 148), (196, 134), (200, 118), (192, 104), (150, 96), (60, 90), (20, 88)], f(0, 0, 0), b, hexc(0x9a5a34), seg=22, mat=WOOD, tag='whorl'); M.lathe([(176, 152), (199, 137), (205, 126), (205, 112), (196, 99)], f(0, 0, 0), b, GOLD[0], seg=22, mat=BRASS, tag='brass')
    for i in range(10): a = i / 10 * TAU; M.bar(f, [(math.sin(a - 0.16) * 60, 163, math.cos(a - 0.16) * 60), (math.sin(a) * 118, 164, math.cos(a) * 118), (math.sin(a + 0.2) * 158, 156, math.cos(a + 0.2) * 158)], [(5, 5), (9, 7), (4, 4)], (CAP[1], WART[0])[i % 2], sec=KEEL, n=5, up=(0, 1, 0), mat=WOOD, tag='whorl', ends=('point', 'point'))
    prof = lambda t: 30 + 96 * math.sin(max(0.0, min(1.0, t)) * math.pi) ** 0.7 * (1 - 0.35 * t); M.lathe([(prof(t) - 5, lerp(168, 560, t)) for t in (1, 0.86, 0.7, 0.5, 0.3, 0.14, 0)], f(0, 0, 0), b, BLUE[2], seg=14, mat=PLAIN, tag='thread')
    for w in range(3):
        P = []
        for i in range(150): t = i / 149; u = 0.5 - 0.5 * math.cos(t * math.pi * (3 + w)); a = t * TAU * (12 + w) + w * 2; r = prof(u) + 3; P.append((math.sin(a) * r, lerp(172, 556, u), math.cos(a) * r))
        M.strand(f.L(P), (8.5, 7.5), b, BLUE[(w * 3) % 4], sec=ngon(4, 45), n=300, up=lambda p, t: unit(V(p[0], 0, p[2])), mat=FUR, tag='thread', bev=0.0, ends=('open', 'open'))
def ball():      # (NOTES 530) a ball of wool, 100 to its outside: hanks of it wound this way and that, each over the ones before, their threads side by side (they all lay equally deep and cut through each other: it was a thistle)
    M.bone = b = 'ball'; M.hull(f(0, 0, 0), 87, b, mixc(BLUE[2], DK, 0.35), k=40, mat=PLAIN, tag='ball', jit=0.0, bev=0.02); H = 8; SEC = [(-28, 1.13, 1), (38, 0.92, 0), (142, 0.92, 0), (208, 1.13, 1)]
    for h in range(H):
        z = 1 - (2 * ((h * 3) % H) + 1) / H; q = math.sqrt(1 - z * z); g = h * 2.4 + 0.5; ax = V(math.cos(g) * q, z, math.sin(g) * q); u = unit(cross(ax, V(0.3, 1, 0.2))); v = cross(ax, u); Rh = 84.0 + 11.6 * h / (H - 1); c = [BLUE[0], BLUE[1], BLUE[0], BLUE[2]][h % 4]
        for i in range(6): o = (i - 2.5) * 12.0; r = math.sqrt(max(1, Rh ** 2 - o * o)); w = 0.16 * ((h * 7 + i * 3) % 5 - 2); M.strand([f(*(ax * (o + 1.6 * math.sin(a * 2 + i + h)) + (u * math.cos(a + w) + v * math.sin(a + w)) * r)) for a in (j / 18 * TAU for j in range(18))], (6.7, 6.4), b, mixc(c, BLUE[3], 0.10 + 0.16 * ((i + h) % 2)), sec=SEC, n=24, up=lambda p, t: unit(p), mat=FUR, close=True, tag='ball', bev=0.0)
def button():      # 50 to its rim, looking to +z
    M.bone = b = 'button'; M.lathe([(20, 7), (32, 7), (38, 12), (46, 11), (50, 4), (49, -5), (40, -8)], f(0, 0, 0), b, hexc(0x2c2a30), axis=(0, 0, 1), ahead=(0, 1, 0), seg=20, mat=CHINA, tag='button'); M.lathe([(0, 5), (32, 7)], f(0, 0, 0), b, hexc(0x3a363e), axis=(0, 0, 1), ahead=(0, 1, 0), seg=20, mat=CHINA, tag='button')
    for a in (0.785, 2.356): M.bar(f, [(math.cos(a) * 15, math.sin(a) * 15, 4), (0, 0, 12), (-math.cos(a) * 15, -math.sin(a) * 15, 4)], (4.4, 4), WART[0], sec=ngon(5), n=5, up=(0, 0, 1), mat=FUR, tag='button', ends=('round', 'round'))

def darn():      # a darning needle, long as three gnomes: its point at 0, its eye at 520
    M.bone = b = 'darn'; M.bar(f, [(0, 0, 0), (0, 60, 0), (0, 220, 0), (0, 400, 0)], [(0.8, 0.8), (9, 9), (14, 13), (13, 11)], STEEL[2], sec=ngon(7), n=8, up=(0, 0, 1), mat=BRASS, tag='darn', ends=('point', 'open'))
    P = [(0, 392, 0), (11, 420, 0), (14, 456, 0), (11, 492, 0), (0, 512, 0), (-11, 492, 0), (-14, 456, 0), (-11, 420, 0)]; M.bar(f, P, (5, 6.5), STEEL[0], sec=ngon(6), n=21, up=(0, 0, 1), close=True, mat=BRASS, tag='darn')

if __name__ == '__main__':
    # each on its own, or they would lie in each other's shade
    whole = M; Q = []
    for fn, reach in ((head, 150), (jaw, 90), (lids, 60), (brows, 60), (specs, 30), (hat, 260), (pin, 30), (hand, 70), (needle, 60), (boot, 130), (stork, 160), (spindle, 160), (ball, 60), (button, 30), (darn, 60)):
        names = {'head': ['head'], 'jaw': ['jaw'], 'lids': ['lidL', 'lidR'], 'brows': ['browL', 'browR'], 'hand': ['palm', 'fa', 'fb', 'fc', 'thimble'], 'stork': ['bladeA', 'bladeB']}.get(fn.__name__, [fn.__name__])
        for nm in (names if len(names) > 1 else [None]):
            M = Mason('moth', PARTS, grain=9.0, unit=8, seed=11); R = M.R; fn()
            if nm is not None: keep = [t for t in M.F if M.W[t[0]].get(nm, 0) > 0.5]; M.F = keep
            M.finish(reach=reach, floor=0.34, tint=(0.60, 0.62, 0.74), power=1.0); Q.append(M); print(fn.__name__, nm or '', len(M.P), len(M.F))
    A = Mason('moth', PARTS, grain=9.0, unit=8, seed=11)
    for q in Q:
        b0 = len(A.P); A.P += q.P; A.N += q.N; A.C += q.C; A.T += q.T; A.W += q.W; A.K += q.K; A.lit += q.lit; A.F += [tuple(b0 + i for i in t) for t in q.F]
    # mould in her hollows: what of her is ivory leans to blue where it is shut in, and lower down on the neck
    A.report(); A.export(os.path.join(OUT, 'beh_moth.json'))
