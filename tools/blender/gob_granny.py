# Granny Gulp, the witch who made the brew: bent, broad, quick on her feet. A kerchief with dots, glasses as thick as bottles, a nose that comes before her; a ladle as long as she is tall, bottles all round her belt, and
# a basket on her back with leeks in it and a hen that lives there. When she drinks one of the bottles something of her grows (granny.js): so her skirt has a bone of its own (Rag), and so has the hen (Tail).
from gob_kit import *
M = Folk('granny', 190, grain=1.0, seed=229, skin=hexc(0x8a9e54)); M.dye = {'skin': [0x8a9e54], 'cloth': [0x7c2836]}
WINE, TEAL, MUST, CREAM, RED = hexc(0x7c2836), hexc(0x3c6a66), hexc(0xd2a03c), hexc(0xe0d2ae), hexc(0xc43a2a); GREY = [hexc(0xb8b2a6), hexc(0xa39c92), hexc(0xcbc6ba)]
M.part('Body', (0, 62, -6)); M.part('Head', (0, 140, 20), [[0, 146, 26], [0, 128, 28]]); M.part('Ears', (0, 153, 27)); M.part('Tail', (12, 122, -44)); M.nohem = True
SKIRTY = ('robe_', 'hem_', 'apron')
def body_(p, t):
    if t in SKIRTY or p[1] < 60: return 'Rag' if p[1] < 62 else 'Hip'
    return 'Hip' if p[1] < 96 else 'Chest'
M.boneof = {'Body': body_}
def swing(p): u = sstep(88, 42, p[1]); return {'Hip': 1 - u, 'Rag': u}
def hem_(H, W):      # the skirt gives more and more to its own bone the further down it is
    for i, p in enumerate(H['V']):
        if p[1] < 89 and W[i][fw.BI['Hip']] + W[i][fw.BI['Rag']] > 0.3: w = swing(p); W[i][:] = 0; W[i][fw.BI['Hip']] = w['Hip']; W[i][fw.BI['Rag']] = w['Rag']
    return W
M.hem = hem_; M.along = (('apron', 'hem_', 'patch'), ('garlic', 'flask', 'lace'), swing)
# ---- what is under it all, and the skirt over it
M.trunk([(70, -2, 24, 22, 0.2), (88, -1, 24, 21, 0.2), (104, 1, 25, 20, 0.2), (118, 4, 23, 17, 0.08), (130, 9, 17, 13, 0), (138, 14, 10, 9, 0)], k=14, col=M.st(1)); neck(M, (0, 130, 11), (0, 146, 25), 8.6)
def skirt(q, n, t):
    a = math.atan2(q[0], q[2]); y = q[1]; c = WINE if int((a + math.pi) / TAU * 20) % 2 else sh(WINE, 0.84); return sh(WINE, 0.62) if y < 27 else c
M.trunk([(21, -6, 48.5, 44, 0.06), (26, -6, 47, 43, 0.07), (32, -6, 45, 41, 0.08), (44, -5, 41, 38, 0.12), (60, -4, 36, 34, 0.18), (78, -3, 32.4, 30, 0.24), (90, -2, 29.8, 27, 0.22), (97, -1, 27, 24, 0.15)], k=20, paint=skirt, mat=CLOTH, ragged=3.0, fold=0.15, ends=('open', 'round'), tag='robe_', lit=0.22, bev=0.07); M.sew('robe', ('robe_',), tris=(3000, 1000))
HB = [M.lay([(0, 33.5, 0)], d=0.7, frm=(math.sin(a), 0, math.cos(a)), far=90)[0] for a in [i / 46 * TAU for i in range(46)]]; M.strand(HB, (0.9, 2.7), 'Body', CREAM, sec=BLOCK, n=70, close=True, up=(0, 1, 0), mat=CLOTH, rigid=True, tag='hem_', bev=0.05)
for x, y, w_, h_, col, a in ((-30, 56, 13, 14, hexc(0x9a6a3a), 0.2), (33, 47, 15, 13, hexc(0x4a6a5a), -0.15), (24, 66, 10, 10, hexc(0xa88a4a), -0.2)):
    d = unit(V(x, 0, math.sqrt(max(4, 1600 - x * x)))); f = M.lay([(x, y, 0)], d=0.9, frm=tuple(d), far=90)[0]; patch_(M, f, w_, h_, col, a, tuple(d), d=0.9)
# the blouse, its sleeves; the shawl over the shoulders with its fringe, and what holds it
M.trunk([(90, -1, 27.4, 24.4, 0.22), (104, 1, 28.4, 23.4, 0.22), (118, 4, 26, 20, 0.1), (130, 8, 20, 15.6, 0), (138, 13, 13.4, 11.6, 0)], k=16, col=TEAL, mat=CLOTH, ends=('open', 'round'), tag='blouse', lit=0.24, bev=0.08, fold=0.03); M.sew('plain_blouse', ('blouse', 'sleeve'), tris=(2400, 800))
shc = lambda q, n, t: sh(MUST, 0.72) if (q[1] < 110 or abs(q[1] - 119) < 1.6) else MUST
SW = [(104, 0, 35.4, 27, 0.12), (110, 1, 35.2, 26.4, 0.12), (119, 4, 33.6, 25, 0.06), (129, 8, 28.6, 21.4, 0), (137, 13, 20.6, 17, 0), (143, 17, 14, 13, 0)]
M.trunk(SW, k=22, paint=shc, mat=CLOTH, ragged=3.4, fold=0.06, ends=('open', 'open'), tag='shawl_', lit=0.24, bev=0.08); M.sew('plain_shawl', ('shawl_',), tris=(2200, 760))
for i in range(66):
    a = (i + 0.5) / 66 * TAU; o = V(math.sin(a), 0, math.cos(a)); q = V(o[0] * 34.2, 106, o[2] * 26.0 * (1.12 if o[2] > 0 else 1)); L = 11.5 + 2.2 * (i % 3); M.strand([q, q + o * 1.7 - V(0, L * 0.5, 0), q + o * (0.7 + 0.7 * (i % 2)) - V(0, L, 0)], [(1.7, 1.2), (1.9, 1.3), (1.5, 1.0)], 'Body', sh(MUST, (0.92, 0.74, 1.06, 0.84)[i % 4]), sec=ngon(4), n=3, mat=CLOTH, up=tuple(o), bev=0, rigid=True, ends=('open', 'round'), tag='plain')
b = M.lay([(0, 122, 0)], d=2.4, far=90)[0]; skull_(M, b, 6.8, 'Body', look=(0, 0.12, 1)); [M.clump([b + V(s_ * 4, 1, -1), b + V(s_ * 11, 6 + 3 * k, 0), b + V(s_ * 16, 14 + 5 * k, -1)], 6.4, 1.3, 'Body', (hexc(0x2f8a7a), hexc(0x24505e))[k], up=(0, 0, 1), st=5, under=True, mat=FUR, tag='plain') for s_ in (-1, 1) for k in (0, 1)]
# the apron, with a pocket; the belt, and the bottles that hang from it
AP = [[M.lay([(x * k, y, 0)], far=90, d=1.3)[0] for x in np.linspace(-1, 1, 13)] for y, k in ((91, 14), (84, 16.2), (77, 18), (70, 19.6), (63, 21), (56, 22.2), (49, 23.2), (43, 24), (38.5, 24.4))]
apc = lambda q, n, t: mixc(CREAM, hexc(0x7a9a3a), 0.55) if ((q[0] - 9) / 7) ** 2 + ((q[1] - 58) / 8) ** 2 < 1 or ((q[0] + 14) / 5) ** 2 + ((q[1] - 47) / 5) ** 2 < 1 else mixc(CREAM, hexc(0xa06a3a), 0.4) if ((q[0] + 6) / 6) ** 2 + ((q[1] - 74) / 5) ** 2 < 1 else CREAM
M.sheet(AP, (0, 0.05, 1), 0.9, 'Body', apc, hard=[1] + [0] * 11 + [1], mat=CLOTH, rigid=True, tag='apron', bev=0.06, lit=0.26)
M.belt(92, -1, 30.6, 27.8, 7.6, b=0.24, col=LEAD, k=18); M.lathe([(0, 1.6), (2.4, 1.4), (3.4, 2.4), (5.6, 2.2), (6.2, 0.6), (5.4, -1.4)], V(0, 92, 33.6), 'Body', GOLD, axis=(0, 0, 1), seg=14, mat=BRASS, tag='buckle', crease=24)
def bottle(M, c, r, h, col, bone='Body', ax=(0, 1, 0), tag='flask', cork=True):
    """round below, a neck, a cork; what is in it shines"""
    c, a = V(c), unit(V(ax)); i0 = len(M.P); pr = [(0.2, r * 0.92), (r * 0.6, r * 0.74), (r * 0.95, r * 0.25), (r * 1.0, -r * 0.2), (r * 0.78, -r * 0.72), (r * 0.3, -r * 0.98), (0, -r)]; M.lathe(pr, c, bone, lambda q, n, t: mixc(col, V(1, 1, 1), 0.30 * sstep(0.4, 1.0, float(n @ unit(V(-0.4, 0.7, 0.7))))), axis=tuple(a), seg=11, mat=EYE, tag=tag, crease=36); M.glow.update(range(i0, len(M.P)))
    M.lathe([(r * 0.38, h), (r * 0.52, h - 0.4), (r * 0.52, h - r * 0.28), (r * 0.34, h - r * 0.36), (r * 0.34, r * 0.80), (r * 0.5, r * 0.62)], c, bone, mixc(col, hexc(0xe8f0e0), 0.62), axis=tuple(a), seg=9, mat=EYE, tag=tag, crease=30)
    if cork: M.lathe([(0, h + r * 0.42), (r * 0.36, h + r * 0.38), (r * 0.30, h - r * 0.1)], c, bone, hexc(0xb08a5a), axis=tuple(a), seg=8, mat=WOOD, tag=tag, crease=30)
POT = [hexc(0xe0341e), hexc(0xf0b818), hexc(0x58b82a), hexc(0x2a7ad8), hexc(0x9a3ac8)]
for i, a in enumerate((-1.42, -0.92, 0.92, 1.42, 2.1, -2.1)):
    o = V(math.sin(a), 0, math.cos(a)); q = V(o[0] * 34.4, 77.5 - 1.5 * (i % 2), o[2] * 31 * (1.2 if o[2] > 0 else 1) - 1); bottle(M, q, 7.0, 12.6, POT[(0, 1, 2, 3, 4, 2)[i]], ax=tuple(unit(V(o[0] * 0.10, 1, o[2] * 0.10)))); ring_(M, q + V(0, 8.2, 0), (0, 1, 0), 3.4, (0.8, 1.3), 'Body', ROPE_, mat=ROPE, k=7); M.strand([q + V(0, 8.6, 0) + o * 1.5, V(o[0] * 32.6, 92, o[2] * 30 * (1.2 if o[2] > 0 else 1) - 1)], (0.9, 0.9), 'Body', ROPE_, sec=ngon(4), n=3, mat=ROPE, bev=0, rigid=True, tag='lace')
for i in range(4): c = V(5 - 2.6 * (i % 2) * 2, 82 - i * 6.0, 39.4 + 1.0 * i); M.hull(c, (5.2, 4.4, 4.8), 'Body', hexc(0xf0e6d8) if i % 2 else hexc(0xe6d2d0), k=18, mat=PLAIN, tag='garlic', bev=0.10); M.strand([c + V(0, 2.6, 0), c + V(0.4, 6.0, -0.5)], [(1.4, 1.4), (0.8, 0.8)], 'Body', hexc(0xb8a878), sec=ngon(5), n=2, mat=ROPE, bev=0, rigid=True, tag='garlic')
# ---- the head
p = M.head((0, 153, 32), (22.5, 20.5, 22), nose=(1.06, 0.82, 0.24), ears=(1.62, -0.30, 0.34, 0.38), eye=(0.43, 0.15, 0.27), brow=(0.56, 0.60, 0.72), jaw=(0.94, 0.16, 1.05), tusks=((0.30, 0.44),), teeth=4, grin=0.07, lid=0.20, wart=5, chin=1.0, slit=False, eyecol=hexc(0xf6e27a))
hood(M, p, RED, front=0.26, back=-1.16, drop=2.14, r=1.18, thick=0.12)
for i in range(34):       # dots on it: rounds that lie on the cloth
    t = (i + 0.5) / 34; y = 1.0 - 1.5 * t; a = i * 2.3999; r_ = math.sqrt(max(0.0, 1 - min(1, y * y))); n = unit(V(math.sin(a) * r_, y, math.cos(a) * r_))
    if n[2] > 0.26 or (abs(n[0]) > 0.62 and -0.35 < n[1] < 0.42 and n[2] > -0.62): continue
    x = flat(V(1, 0, 0.1) if abs(n[0]) < 0.8 else V(0, 0, 1), n); y_ = cross(n, x); c = p(0, 0, -0.1); L_ = M.lay([c + n * 20 + x * math.cos(b) * 4.0 + y_ * math.sin(b) * 4.0 for b in [k / 9 * TAU for k in range(9)]], d=0.5, frm=tuple(n), far=60); M.shard(L_, n, 0.5, 'Head', CREAM, mat=CLOTH, tag='dot', bev=0.0, dome=0.3)
M.hull(p(0, -1.02, 0.66), (4.4, 4.0, 3.6), 'Head', RED, k=13, mat=CLOTH, tag='knot', bev=0.12); [M.strip(p(s * 0.08, -1.06, 0.70), (s * 0.55, -1, 0.35), 15 + 2 * (s > 0), 8.4, 'Head', sh(RED, 0.94 + 0.08 * (s > 0)), (0, 0.2, 1), mat=CLOTH, wave=0.7) for s in (-1, 1)]
for s in (-1, 1):
    for i, (x0, y0, x1, y1, x2, y2, w_) in enumerate(((0.04, 0.98, 0.42, 0.90, 0.80, 0.50, 8.6), (0.02, 0.86, 0.34, 0.80, 0.72, 0.56, 6.4), (0.30, 1.0, 0.66, 0.84, 0.94, 0.36, 7.6))):
        M.lock([p(s * x0, y0, 0.70 + 0.04 * i), p(s * x1, y1, 0.80 + 0.03 * i), p(s * (x1 * 0.4 + x2 * 0.6), (y1 + y2) * 0.5 + 0.03, 0.80), p(s * x2, y2, 0.62)], [w_ * 0.8, w_, w_ * 0.86, w_ * 0.30], 3.4, 'Head', GREY[(i + (s > 0)) % 3], up=(s * 0.2, 0.5, 1), ridges=2, st=8, tag='tache')
    M.clump([p(s * 0.14, 0.60, 1.06), p(s * 0.42, 0.72, 1.06), p(s * 0.80, 0.60, 0.88)], 6.4, 3.4, 'Head', GREY[0], up=(0, 0.3, 1), st=4, under=True, mat=FUR, tag='plain')
for s in (-1, 1):
    for i in range(2): q = p(s * (0.90 - 0.04 * i), 0.30 - 0.30 * i, 0.40 - 0.05 * i); M.clump([q, q + V(s * 2.4, -9, 3), q + V(s * 0.4, -21 + 3 * i, 4.4)], 7.4, 2.4, 'Head', GREY[(i + (s > 0)) % 3], up=(s, 0, 0.5), st=5, under=True, mat=FUR, tag='plain')
    c = p(s * 0.43, 0.145, 0.99); n = unit(V(s * 0.16, 0.0, 1)); ring_(M, c, n, 9.0, (1.7, 2.3), 'Head', GOLD, mat=BRASS, k=16, sec=ngon(6), tag='rim'); M.strand([p(s * 0.86, 0.18, 0.86), p(s * 1.02, 0.20, 0.30), p(s * 1.0, 0.16, -0.10)], (0.9, 1.2), 'Head', GOLD, sec=ngon(5), n=6, mat=BRASS, bev=0, rigid=True, tag='rim', up=(0, 1, 0))
    x = flat(V(1, 0, 0), n); y_ = cross(n, x); M.shard([c + n * 0.4 + (x * math.cos(a) + y_ * math.sin(a)) * r_ for a, r_ in ((2.0, 7.2), (2.35, 7.5), (2.75, 7.2), (2.7, 5.4), (2.35, 5.2), (2.05, 5.6))], n, 0.4, 'Head', hexc(0xffffff), mat=EYE, tag='glint', bev=0, lit=1.0)
M.strand([p(-0.10, 0.20, 1.08), p(0, 0.27, 1.16), p(0.10, 0.20, 1.08)], (1.2, 1.4), 'Head', GOLD, sec=ngon(5), n=5, mat=BRASS, bev=0, rigid=True, tag='rim', up=(0, 0, 1))
# ---- legs: stockings with rings on them, shoes that curl up at the end
for s in (-1, 1):
    r_ = 'LegFront' if s > 0 else 'LegBack'; X = lambda x, y, z: V(x * s, y, z); M.leg(s, (13, 60, -7), (16, 36, 5), (16, 11, -7), 6.2, foot=(29, 15, 10), shoe=(LEATHER, hexc(0x4a2420)))
    M.strand([X(14, 56, -4), X(15.4, 38, 5), X(16.2, 24, -0.5), X(16, 9.5, -7)], [8.6, 8.0, 7.2, 6.4], r_, hexc(0xe6dcc2), sec=ngon(10), n=15, mat=STRIPES, up=(0, 0, 1), ends=('round', 'open'), tag='sock', bev=0.06, lit=0.3); f = unit(V(s * 0.22, 0, 1)); b0 = X(16, 5, -7) + f * 12
    M.strand([b0, b0 + f * 8 + V(0, 0.4, 0), b0 + f * 14 + V(0, 5.5, 0), b0 + f * 12.5 + V(0, 12, 0)], [(5.2, 4.2), (4.0, 3.4), (2.5, 2.3), (1.0, 1.0)], r_, hexc(0x4a2420), sec=ngon(7), n=10, mat=LEATHER, up=(0, 1, 0), rigid=True, ends=('open', 'round'), tag='foot', bev=0.08); M.hull(b0 + f * 12.2 + V(0, 13.4, 0), (2.6, 2.6, 2.6), r_, GOLD, k=12, mat=BRASS, tag='foot', bev=0.1); M.hull(X(16, 10.4, -7) + f * 7.4, (4.6, 3.2, 1.6), r_, GOLD, k=8, mat=BRASS, bev=0.12, tag='foot', sq=0.7)
# ---- the ladle in her right hand
sl = (TEAL, 0.72, CLOTH)
a, e, w = M.arm(-1, (22, 123, 6), (42, 99, -6), (44, 75, 20), 6.0, hand='fist', haft=(0.02, 1, 0.16), hs=1.6, aim=(0.05, -0.5, 0.86), sleeve=sl); c, hx, sd, rh = M.grip; M.hold(); B_ = 'ArmBack'
pole(M, c - hx * 76, c + hx * 78, 2.5, B_, WOODD, r1=2.2, k=7, n=8, jag=0.05); [ring_(M, c + hx * u, hx, 3.2, (1.0, 2.0), B_, IRON_, k=8) for u in (-74, 60)]; t = c + hx * 78; M.strand([t - hx * 22, t - hx * 4, t + hx * 3 + V(0, 0, 3), t + V(0, -3, 9)], [(2.8, 2.8), (2.8, 2.6), (2.8, 2.4), (2.4, 2.2)], B_, IRON_, sec=ngon(7), n=10, mat=IRON, rigid=True, tag='iron', bev=0.08, up=(1, 0, 0))
bw = t + V(0, -5, 25); M.lathe([(0, -15.5), (7.4, -14.4), (13.6, -10.4), (17.6, -4.0), (18.6, 2.6), (20.0, 3.4), (20.0, 5.4), (17.0, 5.6), (15.6, 1.6)], bw, B_, lambda q, n, t_: sh(IRON_, 0.95 + 0.12 * (n[1] > 0.3)), axis=(0, 1, 0.05), seg=16, mat=IRON, tag='iron', crease=26); i0 = len(M.P); M.hull(bw + V(0, 2.2, 0), (15.4, 2.6, 15.4), B_, hexc(0x86d83a), k=20, jit=0.05, mat=PLAIN, tag='brew', bev=0.05, lit=1.0)
for a_, L in ((0.5, 13), (2.2, 9), (3.6, 15)): o = V(math.sin(a_), 0, math.cos(a_)); q = bw + o * 19.2 + V(0, 4.4, 0); M.strand([q - o * 3, q + o * 1.6, q + o * 1.8 - V(0, L * 0.7, 0), q + o * 1.2 - V(0, L, 0)], [(2.4, 1.4), (2.2, 1.4), (1.4, 1.2), (1.9, 1.7)], B_, hexc(0x86d83a), sec=ngon(6), n=7, mat=PLAIN, up=tuple(o), bev=0, rigid=True, ends=('round', 'round'), tag='brew', lit=1.0)
M.glow.update(range(i0, len(M.P))); M.let()
# ---- the other hand is for the bottles
M.arm(1, (22, 123, 6), (42, 98, -4), (42, 74, 21), 6.0, hand='fist', haft=(0.02, 1, 0.2), hs=1.6, aim=(0.05, -0.5, 0.86), sleeve=sl)
# ---- the basket on her back; leeks, a turnip, and the hen
bk = V(0, 108, -43); wv = lambda q, n, t: sh(hexc(0xd8a862), 0.80 if int((q[1] - 80) / 4.6) % 2 else 1.04); M.lathe([(0, -22), (15, -21), (17.6, -12), (19.4, -2), (21.4, 9), (22.6, 14), (24.4, 14.6), (24.4, 18.4), (20.4, 18.6), (19, 12)], bk, 'Body', wv, axis=(0, 1, -0.06), seg=16, mat=ROPE, tag='basket', crease=30); [ring_(M, bk + V(0, y, 0), (0, 1, -0.06), r, (1.1, 1.8), 'Body', hexc(0xa07a40), mat=ROPE, k=14) for y, r in ((-10, 18.4), (4, 21))]
for s in (-1, 1): M.strand([bk + V(s * 13, 10, 19)] + [q for z in (-20, -13, -7) for q in M.lay([(s * 17, 0, z)], d=0.8, frm=(0, 1, 0), far=170)] + [V(s * 18, 137, 3), V(s * 18.5, 133, 14)] + [q for y in (124, 114, 106) for q in M.lay([(s * 19, y, 0)], d=0.8, far=90)], (1.1, 3.0), 'Body', LEAD, sec=BLOCK, n=16, up=(s * 0.2, 1, 0.2), mat=LEATHER, rigid=True, tag='strap', bev=0.05)
for i, (x, z, h, a_) in enumerate(((-13, -46, 34, -0.35), (-7, -53, 40, -0.12), (-15, -37, 28, -0.5))):
    b0 = V(x, 118, z); d = unit(V(a_, 1, -0.16)); M.strand([b0, b0 + d * h * 0.5, b0 + d * h], [(4.2, 4.2), (4.0, 4.0), (4.6, 3.8)], 'Body', lambda q, n, t: mixc(hexc(0xeef0d8), hexc(0x8ab84a), sstep(130, 148, q[1])), sec=ngon(8), n=6, mat=PLAIN, rigid=True, tag='leek', bev=0.06)
    for j in range(5): o = unit(V(math.sin(j * 1.26 + i), 0, math.cos(j * 1.26 + i))); q = b0 + d * h * 0.92; M.clump([q, q + d * 13 + o * 5, q + d * 17 + o * 16], 6.6, 1.2, 'Body', hexc(0x4a8a3a) if j % 2 else hexc(0x5a9a44), up=tuple(unit(o * -0.6 + d)), st=2, under=True, mat=PLAIN, tag='plain')
HEN, H0 = [hexc(0xf0e8d8), hexc(0xe0d4be), hexc(0xfaf4e8)], V(12, 128, -44)
M.hull(H0, (10, 9, 12), 'Tail', HEN[0], k=26, jit=0.05, mat=PLAIN, tag='hen', bev=0.08); M.strand([H0 + V(1, 3, 6), H0 + V(2, 14, 10), H0 + V(2, 24, 10.5)], [(7.2, 7.4), (5.2, 5.4), (4.4, 4.6)], 'Tail', HEN[0], sec=ngon(9), n=8, mat=PLAIN, rigid=True, ends=('open', 'round'), tag='hen', bev=0.08); hh = H0 + V(2, 27, 11.5); M.hull(hh, (4.9, 5.0, 5.8), 'Tail', HEN[2], k=20, jit=0.04, mat=PLAIN, tag='hen', bev=0.07)
M.strand([hh + V(0, 0, 4.4), hh + V(0, -0.6, 8.4), hh + V(0, -2.0, 10.6)], [(2.5, 2.3), (1.7, 1.6), (0.3, 0.3)], 'Tail', hexc(0xf0a02a), sec=ngon(6), n=5, mat=HORN, rigid=True, up=(0, 1, 0), ends=('open', 'point'), tag='hen', bev=0.05)
for i, (z, r_) in enumerate(((4.0, 2.2), (0.6, 2.9), (-2.8, 2.4))): M.hull(hh + V(0, 5.6 + 0.8 * (i == 1), z), (1.3, r_ + 0.5, r_), 'Tail', hexc(0xd42a1e), k=11, mat=PLAIN, tag='hen', bev=0.12)
for s in (-1, 1): M.hull(hh + V(s * 1.0, -4.8, 5.4), (1.2, 2.6, 1.5), 'Tail', hexc(0xd42a1e), k=9, mat=PLAIN, tag='hen', bev=0.12); M.hull(hh + V(s * 4.1, 1.0, 2.4), (1.1, 1.6, 1.6), 'Tail', hexc(0x1a100c), k=9, mat=EYE, tag='hen', bev=0.05, lit=1.0)
for i in range(16):
    a = i * 2.4; q = H0 + V(math.sin(a) * (7.8 - 0.1 * i), 2 + 9 * (i / 16), math.cos(a) * (8.0 - 0.1 * i) + 1.5 * (i / 16) * 4); o = unit(V(math.sin(a), 0.25, math.cos(a))); M.clump([q + o * 0.4 + V(0, 3.4, 0), q + o * 1.8, q + o * 1.2 - V(0, 5.4, 0)], 6.0, 1.4, 'Tail', HEN[i % 3], up=tuple(o), st=2, under=True, mat=PLAIN, tag='plain')
for i in range(5): k = (i - 2) / 2; q = H0 + V(k * 4, 3, -9); M.clump([q, q + V(k * 5, 9, -7), q + V(k * 9, 15, -10)], 5.6, 1.4, 'Tail', HEN[i % 3], up=(0, 0.6, -1), st=2, under=True, mat=PLAIN, tag='plain')
M.write('Granny', 190, tris=(11500, 3900, 2200, 850), vox=0.66, waist=96)
