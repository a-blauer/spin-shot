# (NOTES 503) What is carved for the Well of the First King (level 19): python3 tomb_kings.py OUTDIR [first warden sarco censer skull ...]
# The same hand as hold_men.py, older stone: blue-grey, and bronze that has gone green.
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import stone; from stone import *
import hold_men; from hold_men import cloak, cape, block, medal, only, RUNE

OUT = sys.argv[1] if len(sys.argv) > 1 else '.'; WHO = sys.argv[2:] or ['first']
SLATE = [hexc(0xb4bcbd), hexc(0xa4afb3), hexc(0xc2c8c5), hexc(0x949fa5)]; VERD = [hexc(0x63a08a), hexc(0x4f8875), hexc(0x82bca4)]; MOSSC = [hexc(0x6f8a4a), hexc(0x5c7540), hexc(0x87a058)]
stone.GOLD[:] = VERD; stone.DEEP[:] = hexc(0x5a666c); stone.EYE[:] = hexc(0x232b30); Mason.pal = SLATE
def done(M, name, reach, points=None, floor=0.34, **k):
    M.finish(reach=reach, ground=k.pop('ground', 0), floor=floor, tint=(0.52, 0.60, 0.68), power=1.0, **k); M.report(); M.export(os.path.join(OUT, 'beh_%s.json' % name), points)
def runes(M, f, n, x0, dx, y, z, s, col, th=(7, 8), at=None, i0=0):   # letters in a row on a flat face: n of them from x0 on
    for j in range(n):
        r = f.at(x0 + j * dx, y, z) if at is None else at(j)
        for p, q in RUNE[(j * 2 + i0) % 7]: M.bar(r, [(p[0] * s, p[1] * s, 3), (q[0] * s, q[1] * s, 3)], th, col, mat=BRASS, sec=KEEL, n=2, up=(0, 0, 1), ends=('round', 'round'), tag='rune')

# rows of a robe or a cloak with the joints of its drums cut in: he was built, course on course
def joints(rows, ys, d=1.6, w=1.5):
    Y = [q[0] for q in rows]; at = lambda y: [float(np.interp(y, Y, [q[i] for q in rows])) for i in range(1, len(rows[0]))]; out = [tuple(q) for q in rows if all(abs(q[0] - y) > 6 for y in ys)]
    for y in ys:
        a = at(y); lo = [a[0] - d, a[1] - d] + a[2:]; out += [(y - w, *a), (y - w * 0.4, *lo), (y + w * 0.4, *lo), (y + w, *a)]
    return sorted(out)

def first():   # the first of them all, as high as the well: 4,800, his hands on a sword that is stood in the floor before him. Bones: he himself, his head, his arms, the sword
    M = Mason('first', ['base', 'head', 'arms', 'sword'], grain=15.0, seed=77); M.bone = 'base'; K = 5.7; f = Fr(k=K); st = M.st; q_ = lambda i, d=0.0: mixc(st(i), stone.DEEP, d); R = M.R
    # what he stands on: three rounds of stone with his name in it
    for r0, r1, y0, y1, c in ((202, 202, -10, 15, 1), (190, 190, 15, 30, 2), (178, 178, 30, 41, 0)):
        n = 26
        for j in range(n): a = (j + 0.5) / n * TAU; w = math.pi * r0 / n; g = f.at(math.sin(a) * (r0 - 16), (y0 + y1) / 2, math.cos(a) * (r0 - 16), 1.0, a); block(M, g, (-w + 0.5, -(y1 - y0) / 2, -16), (w - 0.5, (y1 - y0) / 2 - 0.5, 16), q_(c + (j * 5) % 3, 0.05 * ((j * 7) % 4)), 1.8, 'plinth')
        M.shard(f.L([(math.sin(a) * (r0 - 18), y1 - 1.4, math.cos(a) * (r0 - 18)) for a in (j / 26 * TAU for j in range(26))]), (0, 1, 0), 4, 'base', q_(3, 0.1), mat=STONE, tag='plinth', bev=1)
    for j in range(30): a = (j + 0.5) / 30 * TAU; runes(M, f, 1, 0, 0, 0, 0, 6.4, VERD[2], (1.3, 1.6), at=lambda _, a=a: f.at(math.sin(a) * 190.5, 22, math.cos(a) * 190.5, 1.0, a), i0=j * 3)
    b = f.at(0, 40, 0); rows = [(0, 166, 148, 0.075), (36, 161, 143, 0.07), (110, 150, 132, 0.058), (180, 141, 123, 0.045), (240, 135, 117, 0.03), (320, 150, 116, 0.02), (382, 144, 104, 0.01), (420, 108, 84, 0.0), (446, 64, 58, 0.0)]
    M.robe(b, joints(rows, (52, 104, 156, 208, 268)), k=30); M.bar(b, [(math.sin(a) * 169, 3, math.cos(a) * 151) for a in (-1.7 + i * 0.2 for i in range(18))], (4, 5), VERD[0], mat=BRASS, sec=BLOCK, n=36, up=(0, 1, 0), tag='brass')
    cloak(M, b, joints([(-10, 192, 176), (24, 188, 172), (120, 180, 164), (250, 174, 150), (366, 168, 136), (420, 130, 106)], (62, 118, 174, 230, 286)), 1.05, TAU - 1.05, k=27, fold=0.045)
    for r in range(17): a = 1.05 + (TAU - 2.1) * (r + 0.5) / 17; g = b.at(math.sin(a) * 192, 20, math.cos(a) * 177, 1.0, a); M.shard(g.L([(-17, 20, -2), (17, 20, -2), (14, -8, 5), (0, -22, 7), (-14, -8, 5)]), g.d(0, 0.1, 1), 7, 'base', M.st(2), dome=2, mat=STONE, tag='hem', bev=1.5); M.stud(g(0, 2, 8), g.d(0, 0, 1), 4 * K)
    # the cloth that hangs down the front of him from his belt: a crown over a knot, a hem of bronze
    zf = lambda y: float(np.interp(y, [0, 60, 150, 236], [160, 153, 140, 128])); cols = [-1, -0.6, -0.2, 0.2, 0.6, 1]; M.loft([[b(u * (44 + (236 - y) * 0.055), y, zf(y) - 7 * u * u + 2) for u in cols] for y in (238, 200, 150, 100, 54, 16)], 'base', q_(2, 0.0), hard=[1, 0, 0, 0, 0, 1], C=[b(0, y, 60) for y in (238, 200, 150, 100, 54, 16)], closed=False, mat=STONE, bev=0.0, rigid=True, tag='tabard')
    for e in (-1, 1): M.bar(b, [(e * (44 + (236 - y) * 0.055), y, zf(y) - 5) for y in (238, 180, 120, 60, 14)], (3.4, 4), VERD[0], mat=BRASS, sec=BLOCK, n=9, up=(0, 0, 1), tag='brass')
    M.bar(b, [(-56, 14, zf(14) - 5), (-28, 14, zf(14)), (0, 14, zf(14) + 2), (28, 14, zf(14)), (56, 14, zf(14) - 5)], (4, 5), VERD[0], mat=BRASS, sec=BLOCK, n=9, up=(0, 0, 1), tag='brass')
    g = b.at(0, 150, zf(150) + 3)
    for a in range(4): t = a * TAU / 4 + TAU / 8; w = lambda r, d: (math.cos(t + d) * r, math.sin(t + d) * r, 2); M.bar(g, [w(6, 0), w(22, -0.55), w(34, 0), w(22, 0.55), w(6, 0)], (3, 4), st(0), sec=KEEL, n=11, up=(0, 0, 1), tag='knot')
    M.stud(g(0, 0, 3), g.d(0, 0, 1), 6 * K); g = b.at(0, 204, zf(204) + 2); M.shard(g.L([(-20, -9, 0), (20, -9, 0), (24, 12, 0), (12, 3, 0), (0, 17, 0), (-12, 3, 0), (-24, 12, 0)]), g.d(0, 0, 1), 4, 'base', VERD[2], mat=BRASS, tag='brass', bev=1.2 * K); runes(M, b.at(0, 0, 0), 1, 0, 0, 0, 0, 9, VERD[2], (2, 2.4), at=lambda _: b.at(0, 92, zf(92) + 3), i0=3); runes(M, b, 1, 0, 0, 0, 0, 9, VERD[2], (2, 2.4), at=lambda _: b.at(0, 58, zf(58) + 3), i0=5)
    for e in (-1, 1): M.bar(b, [(e * 58, 6, 116), (e * 63, -4, 156), (e * 67, -10, 184), (e * 69, -8, 196)], [(30, 24), (33, 26), (26, 19), (12, 9)], q_(3, 0.22), n=9, ends=('open', 'round'), up=(0, 1, 0.1), bev=0.12, tag='shoe'); g = b.at(e * 64, 18, 158, 1.0, e * 0.1, 0.5); M.shard(g.L([(-13, -9, 2), (13, -9, 2), (13, 9, 2), (-13, 9, 2)]), g.d(0, 0, 1), 4, 'base', VERD[0], mat=BRASS, tag='brass', bev=1.5 * K)
    cape(M, b, [(312, 202, 160), (366, 184, 142), (410, 142, 112), (446, 82, 76)], k=26)
    for r in range(22): a = (r + 0.5) / 22 * TAU; g = b.at(math.sin(a) * 203, 306, math.cos(a) * 161, 1.0, math.atan2(math.sin(a) / 203, math.cos(a) / 161)); M.shard(g.L([(-22, 18, -2), (22, 18, -2), (18, -6, 4), (0, -20, 6), (-18, -6, 4)]), g.d(0, 0.12, 1), 6, 'base', M.st(r), dome=2, mat=STONE, tag='hem', bev=1.4)
    M.belt(b, 246, 140, 122, 28); M.buckle(b.at(0, 246, 128), 1.1)
    # his chain: links from shoulder to shoulder, and the round that hangs on it with a crystal let into it, where the light falls
    lk = [(math.sin(t) * 118, 396 - 62 * math.cos(t * 0.9) ** 2, 84 + 66 * math.cos(t)) for t in (-1.25 + i * 0.156 for i in range(17))]
    for i, p in enumerate(lk): d = unit(V(lk[min(16, i + 1)]) - V(lk[max(0, i - 1)])); out = V(p[0] * 0.5, 40, 90); M.lathe([(5 * K, 4 * K), (11 * K, 3 * K), (12.5 * K, 0), (11 * K, -3 * K), (5 * K, -4 * K)], b(*p), 'base', VERD[i % 3], axis=unit(out - d * float(out @ d)) if i % 2 else unit(cross(d, unit(out))), ahead=tuple(d), seg=9, sz=1.35, mat=BRASS, tag='chain')
    g = b.at(0, 318, 168, 1.0, 0, -0.12); M.lathe([(0, 8 * K), (17 * K, 8 * K), (20 * K, 11 * K), (30 * K, 9 * K), (35 * K, 5 * K), (36 * K, -3 * K), (30 * K, -7 * K)], g(0, 0, 0), 'base', VERD[0], axis=g.d(0, 0, 1), ahead=g.d(0, 1, 0), seg=24, mat=BRASS, tag='medal')
    for j in range(10): a = j / 10 * TAU; M.stud(g(math.sin(a) * 28, math.cos(a) * 28, 8), g.d(0, 0, 1), 3.4 * K)
    # ---- his head
    M.bone = 'head'; g = b.at(0, 494, 26, 1.24); M.head(g, beard=196, look=0, wide=1.2, over=58, locks=9, braid=1, stache=1.16, layers=2); M.hat(g, h=196, lean=0.3, crown=0, k=13)
    for j in range(9): a = (j + 0.5) / 9 * TAU; q = g.at(math.sin(a) * 100, 41, math.cos(a) * 100 - 4, 1.0, a); M.hull(q(0, 0, 0), (9 * g.k, 8 * g.k, 3 * g.k), 'head', stone.EYE * 0.8, axes=(q.d(1, 0, 0), q.d(0, 1, 0), q.d(0, 0, 1)), k=8, sq=0.4, mat=PLAIN, tag='socket', jit=0.02)      # where the points of his crown were let in
    # ---- the sword, and his hands on it
    M.bone = 'sword'; s = b.at(0, -40, 236); T = 11
    for e in (-1, 1): M.shard(s.L([(-28, 252, 0), (28, 252, 0), (27, 70, 0), (0, -12, 0), (-27, 70, 0)]), s.d(0, 0, e), T, 'sword', M.st(2), ridge=s.L([(0, 238, e * 12), (0, 40, e * 11)]), mat=STONE, tag='sword', bev=2.5 * K); runes(M, s, 6, 0, 0, 0, 0, 8.6, VERD[2], (1.8, 2.2), at=lambda j, e=e: s.at(0, 224 - j * 25, 13.4 * e, 1.0, 0 if e > 0 else math.pi), i0=1)
    M.bar(s, [(-88, 252, 0), (-52, 260, 0), (0, 263, 0), (52, 260, 0), (88, 252, 0)], [(8, 10), (12, 13), (17, 18), (12, 13), (8, 10)], VERD[0], n=9, mat=BRASS, ends=('round', 'round'), up=(0, 0, 1), tag='brass', bev=0.12); [M.hull(s(e * 90, 250, 0), (13, 13, 13), 'sword', VERD[2], k=12, mat=BRASS, tag='brass', jit=0.04) for e in (-1, 1)]
    M.bar(s, [(0, 264, 0), (0, 362, 0)], (13, 13), mixc(M.st(3), stone.DEEP, 0.5), sec=ngon(8), n=3, tag='haft'); [M.lathe([(12 * K, 4 * K), (16.5 * K, 3 * K), (16.5 * K, -3 * K), (12 * K, -4 * K)], s(0, y, 0), 'sword', VERD[1], seg=10, mat=BRASS, tag='brass') for y in (284, 312, 340)]; M.lathe([(0, 30 * K), (17 * K, 26 * K), (28 * K, 11 * K), (28 * K, -9 * K), (14 * K, -22 * K)], s(0, 376, 0), 'sword', VERD[2], seg=14, mat=BRASS, tag='brass')
    M.bone = 'arms'
    for e in (-1, 1):
        up_ = 0 if e < 0 else 17; M.sleeve(b, [(e * 146, 380, 0), (e * 214, 296, 74), (e * 118, 330, 190)], (56, 52, 44, 48)); g = b.at(e * 40, 352 + up_, 230, 1.0, -e * 0.5)
        M.bar(b, [(e * 158, 318, 162), (e * 104, 338 + up_ * 0.6, 202), (e * 66, 350 + up_, 220), (e * 32, 357 + up_, 234)], [(29, 27), (31, 25), (37, 21), (33, 15)], M.st(0), n=8, ends=('open', 'round'), up=(0, 1, 0), bev=0.14, tag='hand')
        for q in range(4): z = 27 - q * 17; M.bar(g, [(e * 4, 6, z), (-e * 26, 9, z * 0.96), (-e * 50, -2, z * 0.9), (-e * 58, -22, z * 0.86)], [(9.5, 9), (9.5, 10), (9, 9), (7, 7)], M.st(q), sec=ngon(6), n=6, ends=('open', 'round'), up=(0, 1, 0), tag='finger')
        for q in (1, 3) if e > 0 else (2,): z = 27 - q * 17; M.lathe([(9 * K, 5 * K), (13 * K, 4 * K), (14 * K, 0), (13 * K, -4 * K), (9 * K, -5 * K)], g(-e * 22, 8, z), 'arms', VERD[2], axis=g.d(1, 0, 0), ahead=g.d(0, 1, 0), seg=10, mat=BRASS, tag='brass')
    # moss where the drip has been, and where candles can be stood: every place that looks up
    S = M.outside(0); W = M.W; bone = lambda p: 'head' if p[1] > (40 + 430) * K and abs(p[0]) < 105 * 1.24 * K else 'base'
    for x, y, z, r in ((168, 420, 10, 40), (-176, 410, -20, 46), (-120, 440, -60, 34), (110, 440, -70, 30), (60, 640, 0, 22), (-70, 616, 30, 26), (-150, 60, 60, 26), (184, 30, 40, 20), (-60, 30, 180, 18), (120, 30, 150, 22), (-196, 330, 10, 24), (192, 330, 20, 22), (20, 420, -110, 40)):
        h = S.ray((x * K, y * K + 700, z * K), (0, -1, 0)); 
        if h and h[1][1] > 0.25: M.pad(S, tuple(h[0]), r * K * 0.9, 7 * K, bone(h[0]), mixc(MOSSC[R.randrange(3)], stone.DEEP, 0.12), m=15, hang=1.2, rag=0.12, drape=40 * K, tufts=4, tag='moss')
    cand = []
    for _ in range(9000):
        x, z = R.uniform(-205, 205) * K, R.uniform(-190, 250) * K; h = S.ray((x, 6000, z), (0, -1, 0))
        if h and h[1][1] > 0.86 and h[0][1] > 30 * K and h[0][1] < 700 * K and all(math.dist(h[0], c) > 13 * K for c in cand): cand.append([round(float(v)) for v in h[0]])
        if len(cand) > 130: break
    done(M, 'first', 1500, {'neck': list(map(float, b(0, 440, 6))), 'shoulder': list(map(float, b(0, 382, 0))), 'eyes': list(map(float, g(0, 0, 0))), 'gem': list(map(float, b(0, 318, 168 + 9))), 'point': list(map(float, s(0, -12, 0))), 'eye': list(map(float, b.at(0, 494, 26, 1.24)(33, 13, 79))), 'crown': list(map(float, b.at(0, 494, 26, 1.24)(0, 60, -4))), 'candles': cand}); print(len(cand), 'places for candles')
def warden():   # one of the two at the bronze gate: helm and shield, and his right arm straight up with a sword in it. Bones: he, and that arm (from its shoulder)
    M = Mason('warden', ['body', 'arm'], grain=7.0, seed=12); M.bone = 'body'; f = Fr(); M.plinth(f, 236, 66, seg=20); b = f.at(0, 62, 0)
    M.robe(b, [(0, 176, 158, 0.07), (26, 174, 156, 0.065), (120, 158, 140, 0.05), (196, 148, 124, 0.025), (262, 156, 122, 0.02), (318, 148, 108, 0.01), (356, 112, 88, 0.0), (380, 66, 60, 0.0)], k=20)
    cloak(M, b, [(4, 200, 186), (110, 186, 170), (220, 178, 154), (310, 166, 134), (352, 128, 104)], 1.15, TAU - 1.15, k=15); M.belt(b, 205, 150, 129); g = b.at(0, 412, 26, 1.14); M.head(g, beard=170, look=0, wide=1.1, over=108, locks=6, braid=1); M.hat(g, h=150, lean=0.24)
    for e in (-1, 1): q = g.at(e * 92, 40, 10, 1.0, e * 1.2, 0, 0); M.shard(q.L([(-8, -6, 0), (14, -4, 0), (40, 34, -4), (52, 84, -10), (30, 60, -4), (6, 34, 2)] if e > 0 else [(8, -6, 0), (-14, -4, 0), (-40, 34, -4), (-52, 84, -10), (-30, 60, -4), (-6, 34, 2)]), q.d(0, 0, 1), 8, 'body', VERD[1], mat=BRASS, tag='wing', back=True, bev=2)      # wings on his helm
    s = b.at(-10, 140, 206, 1.0, -0.06, -0.10); hold_men.shield(M, s, 262, 300); cape(M, b, [(262, 196, 158), (318, 180, 140), (356, 136, 108), (384, 78, 72)])
    M.sleeve(b, [(-142, 322, 0), (-208, 238, 40), (-168, 206, 142)]); h = b.at(-146, 200, 176, 1.0, 0.7); M.fist(h, 8)
    # his sword arm: up past his ear, the blade straight up out of his fist
    M.bone = 'arm'; o = b.at(142, 322, 0); M.sleeve(o, [(0, -6, 0), (52, 56, 14), (44, 150, 26)], (54, 48, 41, 46)); h = o.at(44, 196, 26); M.fist(h, 14); s = o.at(44, 196, 26)
    M.bar(s, [(0, -58, 0), (0, 0, 0), (0, 44, 0)], (13, 13), mixc(M.st(3), stone.DEEP, 0.5), sec=ngon(8), n=4, tag='haft'); M.lathe([(0, 22), (17, 18), (24, 6), (22, -8), (10, -16)], s(0, -72, 0), 'arm', VERD[2], seg=12, mat=BRASS, tag='brass')
    M.bar(s, [(-82, 52, 0), (-46, 44, 0), (0, 42, 0), (46, 44, 0), (82, 52, 0)], [(8, 10), (12, 13), (17, 18), (12, 13), (8, 10)], VERD[0], n=9, mat=BRASS, ends=('round', 'round'), up=(0, 0, 1), tag='brass', bev=0.1)
    for e in (-1, 1): M.shard(s.L([(-29, 50, 0), (29, 50, 0), (34, 330, 0), (24, 420, 0), (0, 476, 0), (-24, 420, 0), (-34, 330, 0)]), s.d(0, 0, e), 11, 'arm', M.st(2), ridge=s.L([(0, 70, e * 13), (0, 440, e * 11)]), mat=STONE, tag='sword', bev=3); runes(M, s, 6, 0, 0, 0, 0, 10, VERD[2], (2.2, 2.6), at=lambda j, e=e: s.at(0, 110 + j * 44, 13 * e, 1.0, 0 if e > 0 else math.pi), i0=2)
    done(M, 'warden', 170, {'shoulder': list(map(float, o(0, 0, 0))), 'tip': list(map(float, s(0, 476, 0)))})

def small(M, f, w=0):   # one of the little mourners round a king's coffin: hooded, a candle or a hand over the face
    M.robe(f, [(0, 34, 26, 0.09), (40, 28, 22, 0.06), (84, 27, 20, 0.03), (104, 20, 16, 0.0)], k=11, tag='small'); M.loft([M.ringy(f, y, 8, rx, rz, 0.03, 0.2, cz=cz) for y, rx, rz, cz in ((92, 29, 23, 2), (112, 25, 24, 4), (134, 22, 23, 5), (150, 13, 15, 3), (160, 3, 4, -2))], M.bone, M.st(w), hard=[1] * 8, C=[f(0, y, 0) for y in (92, 112, 134, 150, 160)], mat=STONE, bev=0.1, ends=('open', 'point'), rigid=True, tag='small')
    M.shard(f.L([(-14, 104, 26), (14, 104, 26), (15, 126, 28), (0, 144, 24), (-15, 126, 28)]), f.d(0, 0, 1), 3, M.bone, stone.DEEP * 0.45, mat=PLAIN, tag='small', bev=1); M.hull(f(0, 119, 31), (6, 6, 9), M.bone, M.st(2), k=9, mat=STONE, tag='small', jit=0.05)
    M.lock(f.L([(0, 113, 29), (0, 92, 35), (0, 68, 32)]), [24, 30, 9], 8, M.bone, M.st(1), up=f.d(0, 0, 1), ridges=3, st=4, mat=STONE, tag='small')
    for e in (-1, 1): M.bar(f, [(e * 24, 96, 6), (e * 30, 76, 18), (e * 8, 66 + (18 if w % 2 and e > 0 else 0), 32)], [(9, 9), (9, 9), (7, 7)], M.st(0), sec=ngon(6), n=4, ends=('round', 'round'), tag='small')

def sarco():   # a king's coffin: a chest of stone with mourners in an arcade round it (900 long, x along it), and three lids to put on it, each with its king laid out on top. His head is toward -x, he looks up; the crown belongs at 'crown'
    M = Mason('sarco', ['chest', 'lid0', 'lid1', 'lid2'], grain=8.0, seed=41); M.bone = 'chest'; f = Fr(); st = M.st; q_ = lambda i, d=0.0: mixc(st(i), stone.DEEP, d)
    block(M, f, (-510, -10, -250), (510, 34, 250), q_(1, 0.1), 8); block(M, f, (-486, 34, -228), (486, 62, 228), q_(2, 0.04), 7); block(M, f, (-452, 62, -194), (452, 236, 194), q_(3, 0.34), 5); block(M, f, (-484, 232, -226), (484, 262, 226), q_(0, 0.0), 8)
    M.bar(f, [(-470, 60, 212), (470, 60, 212), (470, 60, -212), (-470, 60, -212)], (6, 7), VERD[0], mat=BRASS, sec=BLOCK, n=4, up=(0, 1, 0), close=True, tag='brass')
    for sd, (L, z, yaw, n) in enumerate(((484, 196, 0, 6), (484, 196, math.pi, 6), (226, 454, math.pi / 2, 3), (226, 454, -math.pi / 2, 3))):
        g = f.at(0, 62, 0, 1.0, yaw); w = 2 * (L - 32) / n
        for j in range(n + 1): x = -(L - 32) + j * w; block(M, g, (x - 15, 0, z - 6), (x + 15, 134, z + 22), q_(j, 0.05), 4); block(M, g, (x - 20, 134, z - 8), (x + 20, 150, z + 28), q_(1), 3)
        for j in range(n):
            x = -(L - 32) + (j + 0.5) * w; r = w / 2 - 17; M.bar(g, [(x + math.cos(a) * r, 126 + math.sin(a) * r * 0.62, z + 10) for a in (i / 8 * math.pi for i in range(9))], (9, 12), q_(j + 1), sec=BLOCK, n=9, up=(0, 0, 1), tag='arch'); h = g.at(x, 2, z + 6, 0.98); h.m = h.m @ np.diag([1, 1, 0.62]); small(M, h, j + sd)
    def king(w):
        b_ = M.bone = 'lid%d' % w; OY = 2000.0 * (w + 1); F = Fr((0, OY, 0)); block(M, F, (-476, 0, -218), (476, 26, 218), q_(1, 0.02), 7); block(M, F, (-452, 26, -196), (452, 44, 196), q_(2, 0.0), 6); runes(M, F, 9, 0, 0, 0, 0, 17, VERD[2], (4, 5), at=lambda j: F.at(-360 + j * 90, 13, 219), i0=w * 2); runes(M, F, 9, 0, 0, 0, 0, 17, VERD[2], (4, 5), at=lambda j: F.at(360 - j * 90, 13, -219, 1, math.pi), i0=w * 2 + 1)
        # his own frame: his up is along -x, ahead of him is up
        o = Fr((330, OY + 46, 0)); o.m = np.array([[0.0, -1.0, 0.0], [0.0, 0.0, 1.0], [-1.0, 0.0, 0.0]]); o.k = 0.92; o.m = o.m @ np.diag([1, 1, 0.62])
        block(M, F, (-428, 44, -110), (-236, 72, 110), q_(0, 0.03), 10, 'pillow'); rows = [(0, 128, 96, 0.08), (60, 122, 94, 0.07), (170, 114, 96, 0.05), (258, 112, 96, 0.03), (330, 126, 98, 0.02), (392, 124, 92, 0.01), (428, 96, 76, 0.0), (450, 58, 52, 0.0)]; M.robe(o, rows, k=16); cloak(M, o, [(-6, 158, 60), (120, 150, 60), (260, 146, 60), (380, 144, 60), (426, 116, 56)], 1.25, TAU - 1.25, k=11, fold=0.05); cape(M, o, [(326, 158, 116), (380, 152, 108), (418, 120, 92), (450, 72, 66)], k=16); M.belt(o, 246, 118, 102, 26)
        for e in (-1, 1): M.bar(o, [(e * 46, 10, 70), (e * 50, -12, 104), (e * 54, -22, 128)], [(26, 22), (30, 24), (22, 17)], q_(3, 0.18), n=5, ends=('open', 'round'), up=(0, 1, 0.2), bev=0.12, tag='shoe')
        g = o.at(0, 498, 26, 1.16); g.m = g.m @ np.diag([1, 1, 1.25]); beard, brd, loc, wd = ((210, 0, 7, 1.3), (150, 1, 6, 1.1), (250, 0, 5, 0.9))[w]; M.head(g, beard=beard, look=3, wide=wd, over=22, locks=loc, braid=brd, stache=(1.15, 1.05, 1.25)[w]); M.hat(g, h=(120, 150, 104)[w], lean=0.05, crown=0, k=10)
        s = o.at(0, 0, 122)
        if w == 0:      # a briar in both hands: he was the thorn king
            M.bar(s, [(-8, 24, 0), (10, 110, 6), (-8, 200, 6), (6, 290, 8)], (11, 11), q_(3, 0.3), sec=ngon(6), n=14, ends=('point', 'round'), tag='briar')
            for i in range(9): y = 40 + i * 27; e = 1 if i % 2 else -1; M.shard(s.L([(0, y - 9, 4), (e * 34, y + 14, 8), (0, y + 9, 4)]), s.d(0, 0, 1), 7, b_, VERD[2], mat=BRASS, tag='thorn', back=True, bev=1.5)
        elif w == 1:    # an orb
            M.hull(s(0, 292, 14), (34, 34, 34), b_, VERD[1], k=26, mat=BRASS, tag='orb', jit=0.02); M.lathe([(30, 6), (37, 5), (37, -5), (30, -6)], s(0, 292, 14), b_, VERD[2], axis=s.d(0.2, 1, 0), ahead=s.d(0, 0, 1), seg=14, mat=BRASS, tag='orb'); M.bar(s, [(0, 324, 14), (0, 352, 14)], (6, 6), VERD[2], n=2, mat=BRASS, tag='orb'); M.bar(s, [(-13, 341, 14), (13, 341, 14)], (6, 6), VERD[2], n=2, mat=BRASS, tag='orb')
        else:           # a sword
            M.shard(s.L([(-22, 214, 0), (22, 214, 0), (20, 40, 0), (0, -14, 0), (-20, 40, 0)]), s.d(0, 0, 1), 10, b_, M.st(2), ridge=s.L([(0, 200, 12), (0, 30, 10)]), mat=STONE, tag='sword', bev=3); M.bar(s, [(-70, 214, 0), (0, 222, 0), (70, 214, 0)], [(8, 9), (14, 15), (8, 9)], VERD[0], n=7, mat=BRASS, ends=('round', 'round'), up=(0, 0, 1), tag='brass'); M.bar(s, [(0, 222, 0), (0, 318, 0)], (12, 12), q_(3, 0.4), sec=ngon(8), n=3, tag='haft'); M.lathe([(0, 26), (18, 20), (24, 6), (18, -12)], s(0, 326, 0), b_, VERD[2], axis=s.d(0, 1, 0), ahead=s.d(0, 0, 1), seg=10, mat=BRASS, tag='brass')
        for e in (-1, 1):
            u_ = 0 if e < 0 else 18; M.sleeve(o, [(e * 128, 384, 10), (e * 160, 292, 50), (e * 92, 292 + u_, 118)], (48, 44, 38, 42)); h = o.at(e * 34, 296 + u_, 146, 1.0, -e * 0.4); M.bar(o, [(e * 92, 292 + u_, 126), (e * 56, 294 + u_, 142), (e * 26, 296 + u_, 146)], [(29, 24), (34, 21), (30, 15)], st(0), n=6, ends=('open', 'round'), up=(0, 1, 0), bev=0.13, tag='hand')
            for i in range(4): z = 25 - i * 16; M.bar(h, [(e * 2, z, 4), (-e * 26, z, 8), (-e * 50, z * 0.9, 0), (-e * 58, z * 0.86, -14)], [(9, 9), (9, 10), (8, 9), (6, 7)], st(i), sec=ngon(6), n=5, ends=('open', 'round'), up=(0, 0, 1), tag='finger')
        return [float(v) for v in g(0, 40, -4) - V(0, OY, 0)]
    P = [king(w) for w in range(3)]      # each lid was made by itself, high over the last, so that it has no shade from the others; now they come down
    M.finish(reach=150, floor=0.36, tint=(0.52, 0.60, 0.68), power=1.0); M.P = [p - V(0, 2000.0 * int(next(iter(w))[3:] or 0) + 2000.0, 0) if next(iter(w)).startswith('lid') else p for p, w in zip(M.P, M.W)]; M.report(); M.export(os.path.join(OUT, 'beh_sarco.json'), {'crown': P[0]})

def censer():   # the great censer: a bowl of green bronze as big as a house on three chains, a chapel for a lid with a gnome's hat for its roof. Its ring at 0, it hangs down to -900
    M = Mason('censer', ['all', 'fire'], grain=10.0, seed=9); M.pal = VERD; M.mt = BRASS; f = Fr(); G = [hexc(0xd8a648), hexc(0xb98530), hexc(0xecc468)]; c = (0, -690, 0)
    M.lathe([(0, -210), (60, -206), (84, -190), (66, -168), (120, -150), (206, -96), (252, -28), (268, 30), (262, 52), (278, 60), (278, 84), (250, 92), (222, 92)][::-1], c, 'all', VERD[1], seg=24, mat=BRASS, tag='bowl'); M.lathe([(0, 90), (240, 90)], c, 'all', VERD[1] * 0.7, seg=24, mat=BRASS, tag='bowl')
    for j in range(12): a = (j + 0.5) / 12 * TAU; q = lambda r, y: (math.sin(a) * r, -690 + y, math.cos(a) * r); M.bar(f, [q(92, -164), q(178, -124), q(238, -58), q(272, 20)], [(10, 9), (13, 12), (13, 12), (9, 8)], VERD[j % 3], sec=KEEL, n=9, up=(math.sin(a), -0.3, math.cos(a)), tag='rib'); M.stud(V(*q(281, 72)), V(math.sin(a), 0, math.cos(a)), 15, G[2])
    M.bar(f, [(math.sin(i / 24 * TAU) * 271, -690 + 40, math.cos(i / 24 * TAU) * 271) for i in range(24)], (8, 8), G[0], sec=BLOCK, n=48, close=True, up=(0, 1, 0), tag='gilt')
    # the chapel on it: eight arches with the glow behind them, a cornice, and a pointed hat of plates
    for j in range(8):
        a = j / 8 * TAU; g = f.at(math.sin(a) * 196, -604, math.cos(a) * 196, 1.0, a); block(M, g, (-20, 0, -18), (20, 170, 16), VERD[j % 3], 5, 'post', BRASS); h = f.at(math.sin(a + TAU / 16) * 186, -604, math.cos(a + TAU / 16) * 186, 1.0, a + TAU / 16)
        M.shard(h.L([(-60, 4, -10), (60, 4, -10), (60, 104, -10), (44, 138, -10), (0, 156, -10), (-44, 138, -10), (-60, 104, -10)]), h.d(0, 0, 1), 4, 'fire', hexc(0xffc070), mat=PLAIN, tag='fire', bev=0.5, lit=1.0); M.bar(h, [(math.cos(t) * 56, 100 + math.sin(t) * 46, 0) for t in (i / 8 * math.pi for i in range(9))], (9, 14), G[1], sec=BLOCK, n=9, up=(0, 0, 1), tag='gilt'); [M.bar(h, [(x, 6, 0), (x, 96 + (40 if x == 0 else 22), 0)], (5, 7), VERD[1], n=2, tag='bars') for x in (-28, 0, 28)]
    M.lathe([(214, 0), (232, 10), (232, 30), (206, 40), (180, 40)], (0, -436, 0), 'all', VERD[0], seg=16, mat=BRASS, tag='roof'); g = f.at(0, -426, 0, 2.18); M.hat(g, h=150, lean=0.0, crown=0, k=12, band=True, up=0); M.lathe([(0, 26), (22, 20), (26, 4), (14, -12)], (0, 0, 0), 'all', G[2], seg=10, mat=BRASS, tag='gilt')
    for j in range(3):      # its chains
        a = (j + 0.25) / 3 * TAU; p0 = V(math.sin(a) * 276, -618, math.cos(a) * 276); p1 = V(math.sin(a) * 40, -20, math.cos(a) * 40); d = unit(p1 - p0); L = float(np.linalg.norm(p1 - p0)); x = unit(cross(d, V(0, 1, 0))); z = cross(d, x); n = 12; M.lathe([(16, 9), (26, 8), (30, 0), (26, -8), (16, -9)], p0, 'all', G[1], axis=tuple(x), ahead=tuple(d), seg=9, mat=BRASS, tag='gilt')
        for i in range(n): o = p0 + d * (L * (i + 0.5) / n); u = x if i % 2 else z; M.strand([tuple(o + d * math.cos(t) * L / n * 0.66 + u * math.sin(t) * 15) for t in (k / 8 * TAU for k in range(8))], (5.5, 5.5), 'all', VERD[i % 3], sec=ngon(4, 45), n=9, mat=BRASS, close=True, up=lambda p, t, u=u: tuple(cross(d, u)), rigid=True, tag='chain', bev=0)
    done(M, 'censer', 230, {'fire': [0, -520, 0]}, ground=None)

def skull():   # what the old wall is built of: the skull of one of the old folk (its middle at 0, 100 high), and a thigh bone (along x)
    M = Mason('skull', ['skull', 'bone'], grain=5.0, seed=5); BONEC = [hexc(0xe6dcc0), hexc(0xd9ccaa), hexc(0xefe7d0)]; M.pal = BONEC; f = Fr(); M.bone = 'skull'; D = hexc(0x2a2119)
    M.hull(f(0, 10, -8), (46, 44, 52), 'skull', BONEC[0], k=30, mat=BONE, tag='skull', jit=0.05, sq=0.95); M.hull(f(0, -18, 20), (32, 24, 26), 'skull', BONEC[1], k=18, mat=BONE, tag='skull', jit=0.05, sq=0.85); M.hull(f(0, -44, 18), (25, 14, 24), 'skull', BONEC[1], k=14, mat=BONE, tag='skull', jit=0.05, sq=0.8)
    for e in (-1, 1): g = f.at(e * 18, 4, 36, 1.0, e * 0.35); M.shard(g.L([(-13, 0, 3), (-8, 11, 4), (5, 12, 4), (13, 3, 2), (9, -10, 3), (-6, -11, 4)]), g.d(0, 0, 1), 4, 'skull', D, mat=PLAIN, tag='eye', bev=1); M.bar(g, [(-15, 2, 3), (-6, 15, 8), (8, 15, 7), (16, 4, 2)], [(4, 4), (6, 6), (6, 6), (4, 4)], BONEC[2], mat=BONE, sec=ngon(5), n=5, up=(0, 0, 1), tag='brow'); M.hull(f(e * 34, -14, 18), (11, 9, 16), 'skull', BONEC[2], k=9, mat=BONE, tag='skull', jit=0.06)
    M.shard(f.L([(-9, -10, 47), (0, 6, 47), (9, -10, 47), (5, -16, 47), (-5, -16, 47)]), (0, 0, 1), 3, 'skull', D, mat=PLAIN, tag='nose', bev=0.8)
    for j in range(6): x = (j - 2.5) * 8; z = 42 - 0.05 * x * x; M.hull(f(x, -32, z), (3.9, 7, 4), 'skull', BONEC[2], k=8, mat=BONE, tag='tooth', jit=0.03, sq=0.8); M.hull(f(x * 0.95, -41, z - 1), (3.7, 5.5, 4), 'skull', BONEC[2], k=8, mat=BONE, tag='tooth', jit=0.03, sq=0.8)
    M.bone = 'bone'; M.bar(f, [(-86, 0, 0), (-60, 2, 0), (0, 5, 0), (60, 2, 0), (86, 0, 0)], [(13, 12), (10, 9.5), (9, 9), (10, 9.5), (13, 12)], BONEC[1], mat=BONE, sec=ngon(7), n=7, up=(0, 1, 0), tag='bone')
    for e in (-1, 1): [M.hull(f(e * 92, y, 3 * u), (15, 13, 14), 'bone', BONEC[0], k=11, mat=BONE, tag='bone', jit=0.06) for y, u in ((9, 1), (-9, -1))]
    done(M, 'skull', 60, ground=None, floor=0.4)

if __name__ == '__main__':
    for w in WHO: globals()[w]()
