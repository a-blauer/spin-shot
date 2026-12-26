# The old pike of Drowned Reedwick (NOTES 443, 489): one boned fish, as long as a cottage. Carved, not kneaded (carve.py): a back, a side and a belly
# told ring by ring, each its own colour with an edge between, scales, a shovel of a bill with planes, gill covers that lap, pale bars down the side
# with a dark edge, and fins that are sheets between their rays.
# Bind pose: lying straight along z, snout at +z, the back of the skull at the origin, a joint every GAP back to the tail.
# Bones: head, s1..s6, tail, jaw. The jaw stands open (JAW0) so the mouth is a real mouth; the game closes it.
import sys, os, math, time
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import numpy as np
from carve import *

T0 = time.time(); GAP, N, JAW0 = 130, 8, 0.55
BONES = ['head'] + [f's{i}' for i in range(1, 7)] + ['tail', 'jaw']; M = Carve('pike', BONES, grain=12.0, seed=9); R = M.R
H = lambda *a: [hexc(h) for h in a]
BACK, BACKD, SIDE, SIDEL, BELLY, BELLYD, BAR, BARD = H(0x56702c, 0x3a5022, 0x8a9a36, 0xb4be50, 0xf6ecd0, 0xdccb98, 0xf3e8a0, 0x4c6026); FIN, FINL, FIND, MAW, TONG, TOOTH, GOLD, GOLDD = H(0xec5a22, 0xfb8e3a, 0xa83418, 0x5a1a24, 0xd86a70, 0xfff4da, 0xffc93c, 0xc87a1c); MOSS, MOSSL, MOSSD, RED, WHITE, ROPE_ = H(0x5f8a34, 0x92b84a, 0x3f6426, 0xc83a2e, 0xf6ecd4, 0xc4a878); MAWD, FLESH, GILLR = H(0x360c16, 0xc25a62, 0xb83a34)
def spine_w(p):
    f = -p[2] / GAP
    if f <= 0.2: return {'head': 1.0}
    i = min(N - 2, int(f)); t = sstep(0.0, 1.0, f - i); return {BONES[i]: 1.0} if t <= 0 else {BONES[i + 1]: 1.0} if t >= 1 else {BONES[i]: 1 - t, BONES[i + 1]: t}
def stiff(p): w = spine_w(p); k = max(w, key=w.get); return {k: 1.0} if w[k] > 0.8 else {b: 0.5 for b in w}
cj, sj = math.cos(JAW0), math.sin(JAW0)
def J(p): return V(p[0], -34 + p[1] * cj - p[2] * sj, 40 + p[1] * sj + p[2] * cj)      # a point of the jaw, told from its joint, as it stands open

# ================================================================== the body: a deep torpedo, taller than wide
RZ = [(70, 100), (-10, 114), (-90, 126), (-190, 134), (-320, 136), (-450, 126), (-580, 104), (-690, 78), (-790, 54), (-880, 42), (-935, 40)]
SEC = [(0.0, 1.14, 0), (0.42, 0.98, 1), (0.74, 0.52, 0), (0.82, 0.02, 0), (0.72, -0.44, 1), (0.42, -0.94, 0)]      # half of a ring: across, up, is it an edge
def ring(r): L = [(x * r, y * r) for x, y, _ in SEC]; return L + [(0, -1.10 * r)] + [(-x, y) for x, y in L[1:][::-1]]
hard = [h for *_, h in SEC]; hard = hard + [0] + hard[1:][::-1]
def flank(p, n, t): c = mixc(SIDE, SIDEL, sstep(40, -50, p[1])); return mixc(BACK, BACKD, sstep(90, 150, p[1])) if n[1] > 0.62 else mixc(BELLY, BELLYD, 0.6 * sstep(-300, -800, p[2])) if n[1] < -0.12 and p[1] < -0.3 * 100 * sstep(-960, -500, p[2]) - 6 else mixc(c, BACK, 0.75 * sstep(35, 90, p[1]))
B0 = M.loft([[(x, y, z) for x, y in ring(r)] for z, r in RZ], spine_w, flank, hard=hard, C=[(0, 0, z) for z, _ in RZ], mat=SCALE, bev=0.07, tag='body', ends=('open', 'round'), u0=0, lit=0.3)
tz = lambda z: next((i + (RZ[i][0] - z) / (RZ[i][0] - RZ[i + 1][0]) for i in range(len(RZ) - 1) if RZ[i + 1][0] <= z), len(RZ) - 1) / (len(RZ) - 1); BS = M.of(B0)
for e in (-1, 1):                                        # bars, and beans between them, each with a dark edge
    U = lambda u: u if e > 0 else 12 - u
    for i in range(10): z = -120 - i * 78; r = float(np.interp(-z, [-a for a, _ in RZ], [b for _, b in RZ])); M.mark(B0, tz(z), U(2.55 + 0.12 * math.sin(i * 2)), (15 + 3 * math.sin(i * 1.7), r * (0.50 + 0.06 * math.sin(i * 2.4))), spine_w, BAR, BARD, w=1.3, off=2.4, n=5, rows_=3, wob=0.14)
    for i in range(10): z = -82 - i * 78; r = float(np.interp(-z, [-a for a, _ in RZ], [b for _, b in RZ])); M.mark(B0, tz(z), U(3.55 if i % 2 else 1.75), (19, r * 0.13), spine_w, BAR, BARD, w=1.38, off=2.0, n=4, wob=0.1)
for e in (-1, 1):                                        # a row of keeled scutes along each edge of the back, so that the outline is a pike's, not a hose's
    for k in range(19): z = -70 - k * 43; r = float(np.interp(-z, [-a for a, _ in RZ], [b for _, b in RZ])); M.plate(BS, (e * 0.43 * r, 0.98 * r, z), (0, 0, -1), 60 - k * 1.2, 0.40 * r, 8, stiff((0, 0, z - 20)), mixc(BACK, SIDE, 0.30 if k % 2 else 0.05), mat=HORN, st=3, ridge=0.16, peak=0.3, tuck=0.2, prof=lambda t: math.sin(math.pi * min(1, 0.34 + t * 0.56)) ** 0.8, jag=0.0, bev=2.5, tag='scute', flare=0.45, lit=0.5)
# ================================================================== the head: a broad flat bill like a shovel
HR = [(-62.5, 116, 36, 76, 74, 84, -12, 80, -24), (-62, 146, 44, 92, 92, 104, -14, 98, -30), (30, 138, 48, 92, 98, 108, 0, 100, -30), (110, 124, 46, 84, 92, 100, 10, 96, -26), (180, 100, 42, 76, 76, 94, 12, 92, -24), (270, 76, 40, 72, 58, 88, 10, 87, -22), (360, 62, 38, 66, 46, 82, 6, 82, -22), (430, 53, 32, 54, 38, 69, 2, 70, -22), (474, 42, 22, 37, 30, 47, -2, 48, -22), (496, 28, 9, 15, 20, 19, -6, 20, -22)]
rs = []
for z, yt, a, w1, y1, w2, y2, w3, y3 in HR: L = [(w3, y3, z), (w2, y2, z), (w1, y1, z), (a, yt, z)]; rs.append(L + [(0, yt + 3, z)] + [(-x, y, q) for x, y, q in L[::-1]])
head = lambda p, n, t: (mixc(BACK, BACKD, 0.4 * sstep(90, 140, p[1])) if n[1] > 0.55 else mixc(mixc(SIDEL, SIDE, sstep(-10, 60, p[1])), BACK, 0.4 * sstep(50, 90, p[1])) if p[1] > -12 or n[1] > -0.2 else BELLYD)
H0 = M.loft(rs, 'head', head, hard=[1, 0, 1, 1, 0, 1, 1, 0, 1], C=[(0, -30, z - 30) for z, *_ in HR], closed=False, mat=PLAIN, bev=0.09, tag='head', rigid=True, ends=('open', 'round'), u0=4); HS = M.of(H0)
rim = [(e * w3, y3, z) for e in (1, -1) for z, *_, w3, y3 in (HR[3:] if e > 0 else HR[3:][::-1])]
def maw(p, n, t): f = sstep(40, 420, p[2]); return mixc(mixc(MAWD, MAW, sstep(20, 150, p[2])), FLESH, 0.75 * f)      # dark down the throat, flesh toward the lips
M.loft([[(x * w3 * 0.98, y3 + h, z) for x, h in ((1, 1), (0.62, 24), (0.2, 27), (0, 16), (-0.2, 27), (-0.62, 24), (-1, 1))] for z, *_, w3, y3 in HR[2:]], 'head', maw, hard=[1, 1, 1, 1, 1, 1, 1], C=[(0, 500, z) for z, *_ in HR[2:]], closed=False, mat=PLAIN, bev=0, tag='mouth', rigid=True, lit=0.4)
M.hull((0, -22, 52), (92, 84, 26), 'head', lambda p, n, t: MAWD, k=20, mat=PLAIN, tag='mouth', lit=0.3)
M.strand([(x, y - 2, z) for x, y, z in rim], [(5, 6)] + [(9, 9)] * (len(rim) - 2) + [(5, 6)], 'head', lambda p, n, t: BELLY if n[1] < 0.2 else SIDEL, sec=[(10, 1, 1), (62, 1, 1), (124, 1, 1), (172, 1, 1), (270, 0.7, 0)], n=30, up=lambda p, t: V(p) - V(0, p[1], 180), mat=PLAIN, rigid=True, tag='head', ends=('point', 'point'))
for e in (-1, 1):
    # brow, eye, lid, nostril
    on = lambda x, y, z, h: (lambda q: tuple(q[0] + q[1] * h))(HS.near((e * x, y, z)))
    M.strand([on(44, 90, 268, 1), on(58, 100, 214, 9), (e * 86, 116, 156), (e * 97, 110, 100), on(98, 96, 40, 4)], [(7, 5), (18, 13), (27, 21), (23, 18), (9, 7)], 'head', lambda p, n, t: mixc(BACK, SIDE, 0.35) if n[1] < 0.5 else BACK, sec=[(6, 1, 1), (58, 1, 1), (118, 1, 1), (172, 1, 1), (270, 0.8, 0)], n=9, up=(e * 0.3, 1, 0), mat=PLAIN, rigid=True, tag='head', ends=('point', 'point'))
    M.strand([on(46, 88, 262, 1), on(44, 80, 330, 1), on(38, 74, 396, 1), on(26, 60, 452, 0)], [(7, 5), (8, 6), (7, 5), (3, 2)], 'head', lambda p, n, t: mixc(BACK, SIDE, 0.3), sec=[(10, 1, 1), (90, 1, 1), (170, 1, 1), (270, 0.7, 0)], n=7, up=(e * 0.4, 1, 0), mat=PLAIN, rigid=True, tag='head', ends=('point', 'point'))
    for q, w, a in (((84, 8, 214), 34, 0.55), ((84, 2, 190), 24, 0.4)): M.dab(HS, (e * q[0], q[1], q[2]), (w, 3.0), 'head', BACKD if e > 0 else BAR, off=1.4, k=6, long=(0, a, 1))
    c = V(e * 84, 76, 142); o = unit(V(e, 0.16, 0.42)); M.lathe([(0, 25), (17, 21), (28, 11), (34, -2), (30, -14)], c, 'head', lambda p, n, t, c=c, o=o: GOLD if float(np.linalg.norm((p - c) - o * float((p - c) @ o))) < 25 else GOLDD, axis=tuple(o), ahead=(0, 1, 0), seg=14, mat=PLAIN, tag='eye', crease=80)
    M.lathe([(0, 27.6), (12, 25.4), (17.5, 21.4)], c, 'head', hexc(0x140e0a), axis=tuple(o), ahead=(0, 1, 0), seg=12, sx=1.35, sz=0.62, mat=PLAIN, tag='eye', crease=80); M.hull(c + o * 24 + V(0, 10, 0) - cross(o, V(0, 1, 0)) * 9 * e, (5, 5, 5), 'head', WHITE, k=8, mid=False, mat=PLAIN, tag='eye', lit=0.9)
    M.strand([c + V(0, 0, 0) + o * 8 + (V(0, 1, 0) * math.sin(a) + unit(cross(o, V(0, 1, 0))) * math.cos(a)) * 36 for a in [math.pi * (0.02 + 0.96 * i / 6) for i in range(7)]], [(4, 5)] + [(9, 9)] * 5 + [(4, 5)], 'head', BACKD, sec=ngon(5, 90, (1, 1, 0, 0, 1)), n=10, up=tuple(o), mat=PLAIN, rigid=True, tag='head', ends=('point', 'point'))
    M.dab(HS, (e * 40, 70, 330), (12, 7), 'head', hexc(0x20180e), off=1.6, k=7, long=(e * 0.3, 0, 1)); M.dab(HS, (e * 78, 30, 236), (26, 11), 'head', BAR, off=1.6, k=8, long=(0, 0.4, 1)); M.dab(HS, (e * 86, 34, 60 + 220), (13, 8), 'head', BAR, off=1.6, k=7, long=(0, 0.3, 1))
    # the gill cover (NOTES 495: it was two slabs, and looked like two boxes from the side): a fan of bone hung from behind the eye, round behind, ribs going out over it, a dark
    # inner half and a pale band; under it the skirt of skin that stands out past its edge, red where the gills show; and the cheekbone in front of it, bent like a sickle
    GS = join(HS, BS); HG = (52, 92); A_ = [74, 60, 46, 32, 18, 4, -10, -24, -38, -52, -66, -82, -100]; RG = lambda a: float(np.interp(a, [-100, -66, -38, -10, 18, 46, 74], [92, 118, 150, 166, 158, 116, 62]))
    def fan_(f, a, h): c, s = math.cos(math.radians(a)), math.sin(math.radians(a)); q, n = GS.near((e * 118, HG[0] + s * RG(a) * f, HG[1] - c * RG(a) * f)); n = unit(n * V(1, 0.55, 0.25)); return q + n * h
    M.loft([[fan_(f, a, h) for a in A_] for f, h in ((0.55, 3), (0.90, 9), (1.06, 13), (1.17, 11))], 'head', lambda p, n, t: mixc(GILLR, mixc(SIDE, SIDEL, 0.4), sstep(1.05, 1.10, math.hypot(p[1] - HG[0], p[2] - HG[1]) / RG(math.degrees(math.atan2(p[1] - HG[0], HG[1] - p[2]))))), hard=[1 if j % 2 else 0 for j in range(len(A_))], C=[(0, 20, 0)] * 4, closed=False, mat=PETAL, bev=0, rigid=True, tag='gill', lit=0.4)
    cover = lambda p, n, t: (lambda r: mixc(mixc(BACK, SIDE, 0.10), SIDEL * 1.04, sstep(0.60, 0.66, r)))(math.hypot(p[1] - HG[0], p[2] - HG[1]) / RG(math.degrees(math.atan2(p[1] - HG[0], HG[1] - p[2]))))
    M.loft([[fan_(f, a, h + (b if j % 2 == 0 else 0)) for j, a in enumerate(A_)] for f, h, b in ((0.10, 7, 0), (0.34, 13, 1.5), (0.60, 17, 2.5), (0.66, 17.5, 2.5), (0.84, 19, 2.5), (0.95, 17.5, 1.5))], 'head', cover, hard=[1] * len(A_), C=[(0, 20, 0)] * 6, closed=False, mat=HORN, bev=0.05, rigid=True, tag='gill', lit=0.45)
    M.strand([tuple(fan_(0.955, a, 15.5)) for a in A_], [(3, 2.5)] + [(6.5, 5)] * (len(A_) - 2) + [(3, 2.5)], 'head', BELLY, sec=[(10, 1, 1), (90, 1, 1), (170, 1, 1), (270, 0.8, 0)], n=20, up=lambda p, t, e=e: (e, 0.1, 0), mat=PLAIN, rigid=True, tag='gill', ends=('point', 'point'), bev=0, lit=0.5)
    for a, r1 in ((58, 0.84), (32, 0.9), (4, 0.9), (-24, 0.9), (-52, 0.88), (-80, 0.82)): M.strand([tuple(fan_(f, a, h)) for f, h in ((0.16, 12), (0.45, 18), (r1, 20.5))], [(3.6, 3), (4.4, 4), (1.6, 1.4)], 'head', mixc(SIDEL, BELLY, 0.45), sec=ngon(4, 90, (1, 1, 1, 0)), n=5, up=lambda p, t, e=e: (e, 0.1, 0), mat=PLAIN, rigid=True, tag='gill', ends=('round', 'point'), bev=0, lit=0.5)
    M.strand([tuple(GS.near((e * 118, y, z))[0] + V(e * h, 0, 0)) for y, z, h in ((92, 66, 2), (70, 84, 8), (34, 98, 11), (0, 92, 9), (-22, 66, 3))], [(6, 4), (12, 8), (14, 10), (11, 8), (4, 3)], 'head', lambda p, n, t: mixc(SIDE, BACK, 0.35 * sstep(20, 90, p[1])), sec=[(8, 1, 1), (64, 1, 1), (120, 1, 1), (172, 1, 1), (270, 0.8, 0)], n=9, up=lambda p, t, e=e: (e, 0.1, 0.1), mat=PLAIN, rigid=True, tag='gill', ends=('point', 'point'), lit=0.4)
    M.pad(BS, (e * 70, 118, -60 + 26 * e), (56, 38), 15, 'head', lambda p, n, t: mixc(MOSS, MOSSL, 0.5), m=12, long=(0, 0, 1), hang=0.7, tufts=5)
# ---- the jaw sticks out past the bill
JR = [(-20, 60, 48, -30, 26, -58), (70, 88, 74, -36, 44, -72), (190, 96, 84, -36, 50, -76), (300, 91, 80, -34, 46, -70), (400, 78, 68, -30, 36, -62), (462, 55, 46, -26, 22, -52), (496, 26, 20, -20, 9, -38), (508, 8, 6, -12, 3, -22)]
rs = []
for z, w, w2, y2, a, yb in JR: L = [(w, 4, z), (w2, y2, z), (a, yb, z)]; rs.append([J(p) for p in L + [(0, yb - 2, z)] + [(-x, y, q) for x, y, q in L[::-1]]])
JB = M.loft(rs, 'jaw', lambda p, n, t: BELLY if n[1] < -0.45 else mixc(SIDEL, SIDE, 0.35), hard=[1, 1, 0, 0, 0, 1, 1], C=[J((0, 30, z)) for z, *_ in JR], closed=False, mat=PLAIN, bev=0.09, tag='head', rigid=True, ends=('open', 'round'), lit=0.3); JS = M.of(JB)
M.loft([[J((x * w, h, z)) for x, h in ((1, 2), (0.62, -14), (0, -19), (-0.62, -14), (-1, 2))] for z, w, *_ in JR], 'jaw', lambda p, n, t: mixc(mixc(MAWD, MAW, sstep(-20, -80, p[1])), FLESH, 0.7 * sstep(-90, -240, p[1])), hard=[1, 1, 1, 1, 1], C=[J((0, -600, z)) for z, *_ in JR], closed=False, mat=PLAIN, bev=0, tag='mouth', rigid=True, lit=0.4)
for e in (-1, 1):
    for k, z in enumerate((96, 168, 240, 312, 384)): w = float(np.interp(z, [r[0] for r in JR], [r[1] for r in JR])); M.dab(JS, J((e * w, -42, z)), (6.5, 5), 'jaw', hexc(0x3a4a20), off=1.4, k=6)
    for k, z in enumerate((130, 206, 280, 350)): w = float(np.interp(z, [r[0] for r in JR], [r[1] for r in JR])); M.dab(JS, J((e * w, -20, z)), (9, 15), 'jaw', BAR, off=1.4, k=7, long=V(0, cj, sj))
jr = [(e * w, 4, z) for e in (1, -1) for z, w, *_ in (JR if e > 0 else JR[::-1])]
M.strand([J((x, y + 2, z)) for x, y, z in jr], [(6, 6)] + [(10, 9)] * (len(jr) - 2) + [(6, 6)], 'jaw', lambda p, n, t: BELLY if n[1] < 0.2 else SIDEL, sec=[(10, 1, 1), (62, 1, 1), (124, 1, 1), (172, 1, 1), (270, 0.7, 0)], n=30, up=lambda p, t: V(p) - J((0, 4, 180)), mat=PLAIN, rigid=True, tag='head', ends=('point', 'point'))
M.loft([[J((x * w, 2 + h, z)) for x, h in ((1, 0), (0.55, 17), (0, 11), (-0.55, 17), (-1, 0))] for z, w in ((40, 26), (120, 40), (260, 42), (340, 32), (370, 10))], 'jaw', TONG, hard=[0, 1, 1, 1, 0], C=[J((0, -40, z)) for z in (40, 120, 260, 340, 370)], closed=False, mat=PLAIN, rigid=True, tag='mouth', lit=0.4)
# ---- teeth: a few big ones, uneven, like a toy's
wide = lambda z, T, k: float(np.interp(z, [r[0] for r in T], [r[k] for r in T]))
def tooth(a, d, L, r, bone): a, d = V(a), unit(V(d)); M.strand([a + d * r * 0.1, a + d * L * 0.5, a + d * L], [r, r * 0.72, r * 0.08], bone, TOOTH, sec=ngon(5, 90, (1, 1, 0, 0, 1)), n=4, up=(0, 0, 1), mat=BONE, rigid=True, tag='tooth', ends=('open', 'point'), lit=0.6)
for i, z in enumerate([140, 192, 244, 296, 342, 388, 428, 462]):
    for e in (-1, 1): tooth((e * wide(z, HR, 7) * 0.95, -28, z), (0, -1, 0.12), [40, 30, 46, 32, 50, 36, 52, 34][i], 11.5, 'head')
for i, z in enumerate([110, 160, 212, 264, 316, 366, 414, 456, 488]):
    for e in (-1, 1): a = J((e * wide(z, JR, 1) * 0.92, 6, z)); tooth(a, J((e * wide(z, JR, 1) * 0.92, 7, z + 0.1)) - a, [30, 44, 32, 50, 36, 54, 38, 56, 40][i], 11.5, 'jaw')
# ================================================================== fins: sheets between proud rays
def fin(rows, up, bone, t=11, ray=8.0, ends=1.06, cc=(FIND, FIN, FINL), lit=0.95):
    A = np.array([[V(p) for p in r] for r in rows]); m, k = A.shape[:2]; a0 = A[0].mean(0); d1 = float(np.linalg.norm(A[-1].mean(0) - a0)) or 1
    def c(p, n, t): f = float(np.linalg.norm(p - a0)) / d1; return mixc(cc[0], cc[1], sstep(0.15, 0.55, f)) if f < 0.75 else mixc(cc[1], cc[2], sstep(0.75, 1.0, f))
    M.sheet(rows, up, t, bone, c, mat=PETAL, tag='fin', lit=lit, rigid=isinstance(bone, str))
    for j in range(0, k, 1 if k < 9 else 2): L = [A[i][j] for i in range(m)]; L[-1] = L[-2] + (L[-1] - L[-2]) * ends; M.strand([tuple(p) for p in L], [ray, ray * 0.9] + [ray * 0.7] * (m - 3) + [ray * 0.3], bone, cc[0] * 1.15, sec=ngon(4, 45), n=max(4, m + 1), up=up, mat=HORN, rigid=isinstance(bone, str), tag='fin', ends=('open', 'point'), lit=lit)
rad = lambda z: float(np.interp(-z, [-a for a, _ in RZ], [b for _, b in RZ]))
zz = [-60 - k * 37 for k in range(14)]; hgt = lambda z: 214 * math.sin(math.pi * min(1, max(0.0, (-40 - z) / 520)) ** 0.62) ** 0.75
fin([[(0, rad(z) * 1.04 + (hgt(z) * (1 if k % 2 == 0 else 0.86)) * v / 3, z - 62 * (v / 3) ** 1.4) for k, z in enumerate(zz)] for v in range(4)], (1, 0, 0), spine_w, t=13, ray=10, ends=1.12)
def fan(root, tips, up, bone, sag=0.16, **k):            # a fin from one place out to its ray tips
    root = V(root); rows = []
    for v in range(4):
        f = 0.10 + 0.90 * v / 3; row = []
        for i, q in enumerate(tips):
            row.append(root + (V(q) - root) * f)
            if i < len(tips) - 1: m = (V(q) + V(tips[i + 1])) / 2; row.append(root + (m - root) * f * (1 - sag * v / 3))
        rows.append(row)
    A = rows; M.sheet(A, up, k.get('t', 11), bone, lambda p, n, t, r=root, L=max(float(np.linalg.norm(V(q) - root)) for q in tips): mixc(FIND, FIN, sstep(0.15, 0.6, float(np.linalg.norm(p - r)) / L)) if float(np.linalg.norm(p - r)) / L < 0.7 else mixc(FIN, FINL, sstep(0.7, 1.0, float(np.linalg.norm(p - r)) / L)), hard=[1, 0] * (len(tips) - 1) + [1], mat=PETAL, tag='fin', lit=0.95, rigid=True)
    for q in tips: q = V(q); M.strand([root, lerp(root, q, 0.55), root + (q - root) * 1.05], [8.5, 7, 2.4], bone, FIND * 1.15, sec=ngon(4, 45), n=4, up=up, mat=HORN, rigid=True, tag='fin', ends=('open', 'point'), lit=0.45)
fan((0, 58, -690), [(0, 150 + 26 * math.sin(k * 0.9), -735 - k * 34) for k in range(5)], (1, 0, 0), 's6'); fan((0, -62, -690), [(0, -140 - 20 * math.sin(k * 0.9), -735 - k * 34) for k in range(5)], (1, 0, 0), 's6')
fan((0, 0, -912), [(0, 178 * math.sin(a), -915 - 196 * math.cos(a) * (0.72 + 0.28 * abs(math.sin(a)) ** 0.8)) for a in [-1.15, -0.78, -0.4, 0, 0.4, 0.78, 1.15]], (1, 0, 0), 'tail', t=14, sag=0.12)
for e in (-1, 1): fan((e * 84, -52, -60), [(e * (186 + 6 * k), -74 - k * 32, -122 - k * 34) for k in range(5)], (e * 0.3, 1, 0.3), 's1'); fan((e * 66, -84, -420), [(e * (134 + 6 * k), -130 - k * 8, -470 - k * 32) for k in range(4)], (e * 0.3, 1, 0.3), 's3')
# ================================================================== what age has hung on it: a beard of waterweed under the chin, moss on the brow, a float and its line in the lip
for i in range(8): f = (i / 7 - 0.5) * 2.6; x = 58 * math.sin(f); z = 330 + 120 * math.cos(f) - (i % 2) * 40; L = 124 + 44 * math.cos(f * 1.4) - (i % 3) * 14; M.lock([J((x, -48, z)), J((x * 1.12 + 6 * math.sin(i), -48 - L * 0.5, z - 22)), J((x * 0.96, -48 - L, z - 66))], [34, 40, 22], 11, 'jaw', mixc(MOSS, (MOSSL, MOSSD)[i % 2], 0.5), up=lambda p, t, x=x: (x / 58, 0.1, 1), ridges=2, st=5, prof=HAIR, tag='weed', lit=0.35)
M.pad(HS, (6, 140, 30), (52, 40), 14, 'head', lambda p, n, t: mixc(mixc(MOSS, MOSSL, 0.6 * sstep(0.2, 0.9, n[1])), MOSSD, 0.5 * sstep(-0.1, -0.7, n[1])), m=13, long=(0, 0, 1), hang=0.2, tufts=4)
M.strand([(82, 2, 372), (112, -20, 380), (120, -62, 372), (116, -92, 366)], [3.4] * 4, 'head', ROPE_, sec=ngon(4), n=6, rigid=True, tag='weed'); M.hull((116, -120, 366), (27, 27, 27), 'head', lambda p, n, t: RED if n[1] > 0.05 else WHITE, k=22, bev=0.06, jit=0.05, mat=PLAIN, tag='weed', lit=0.5)
print(f'[{time.time() - T0:.0f}s] built'); d = M.finish(reach=190); print(f'[{time.time() - T0:.0f}s] shaded, {d} hidden triangles left out'); M.report()
M.export(os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../public/beh_pike.json'), {'jaw0': JAW0, 'gap': GAP, 'n': N})
