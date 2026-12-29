# Grandfather Toad (NOTES 457, 489), who has the pool under the dam at Reedwick. Carved, not kneaded (carve.py): a mantle of thick green hide with a
# hard rim over a cream belly that lies in rolls, a wide wedge of a head that is nearly all mouth, haunches as slabs, warts and glands as pieces with
# faces, crisp dark spots with a pale edge down his back and bars across his legs. His eyes, his lids, the lily pad he wears and his tongue are the
# game's (src/boss_toad.js), which has the same joints as here. What a shot can hit (public/bl_B_OldToad.json) was cut from his first skin and stays.
# Bind pose: laid out like a frog in a book, arms and legs clear of the body and the mouth open. In centimetres, x right, y up, z ahead, the ground
# at 0; exported in tenths.
import sys, os, math, time
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import numpy as np
from carve import *

T0 = time.time(); F = math.pi / 2; UP = (0, 1, 0)
BONES = ['hip', 'chest', 'head', 'jaw', 'sac', 'upL', 'loL', 'haL', 'upR', 'loR', 'haR', 'thL', 'shL', 'ftL', 'thR', 'shR', 'ftR']
NECK, JAW, JAW0, SAC = (0, 92, 32), (0, 84, 30), 0.5, (0, 74, 40)
SH, EL, WR, HT = (52, 70, 26), (95, 60, 22), (139, 38, 30), (176, 26, 40)
HP, KN, AN, TT = (48, 58, -52), (104, 68, -76), (150, 46, -112), (206, 26, -148)
M = Carve('toad', BONES, grain=1.5, unit=10, seed=23); R = M.R
H = lambda *a: [hexc(h) for h in a]
HID, HIDL, HIDD, SPOT, RIM, OCH, OCHL = H(0x6e7e30, 0x93a043, 0x4a5824, 0x344019, 0xd0c472, 0xb9722e, 0xeca74e); BEL, BELL, BELD = H(0xead59a, 0xf8ebc0, 0xc6a866); LIP, LIPL, MAW, TONG, SACC, SACL = H(0xd8c684, 0xf0e2ac, 0x6a1c2a, 0xdc6a72, 0xf2c66a, 0xfce6a8); MOSS, MOSSL, MOSSD = H(0x5f8a30, 0x94b848, 0x40602a)
CAPC, CAPD, GILL, STEM, WHITE, WOOD_, IRON, ROPE_, BRASS, RED, SEDGE, SEDGEL = H(0xc8402c, 0x8e2a20, 0xf0dfc0, 0xe8d8b6, 0xfaf0da, 0x8a6440, 0x6c6c74, 0xc8ac78, 0xd8a840, 0xc23a30, 0x6a8a38, 0xa0b850)

def mixw(a, b, t): return {b: 1.0} if t >= 1 else {a: 1.0} if t <= 0 else {a: 1 - t, b: t}
waist = lambda p: mixw('hip', 'chest', sstep(-36, 8, p[2]))
def two(a, b, A, B, lo=0.82, hi=1.18): A, B = V(A), V(B); d = B - A; L2 = float(d @ d); return lambda p: mixw(a, b, sstep(lo, hi, float((V(p) - A) @ d) / L2))
def stiff(w):
    def fn(p): q = w(p); k = max(q, key=q.get); return {k: 1.0} if q[k] > 0.8 else {b: 0.5 for b in sorted(q, key=q.get)[-2:]}
    return fn
cj, sj = math.cos(JAW0), math.sin(JAW0)
def J(p): y, z = p[1] - JAW[1], p[2] - JAW[2]; return V(p[0], JAW[1] + y * cj - z * sj, JAW[2] + y * sj + z * cj)      # a point of the jaw, shut, as it stands open in the bind

def Jw(p):
    P = V(p); O = V(JAW)
    for _ in range(12): w = sstep(22, 44, P[2]); A = np.array(((1, 0, 0), (0, 1 - w + w * cj, w * sj), (0, -w * sj, 1 - w + w * cj))); P = O + np.linalg.solve(A, V(p) - O)
    return P

# ------------------------------------------------------------------ his hide: olive, darker down the middle of his back, yellower at the sides, cream where a plane looks down
def hide(k=1.0, under=-0.42, lo=None):
    j = R.uniform(0.95, 1.05) * k
    def fn(p, n, t): c = mixc(HIDL, HID, sstep(66, 112, p[1])); c = mixc(c, HIDD, 0.5 * sstep(24, 4, abs(p[0])) * sstep(100, 120, p[1])); return (mixc(c, BEL, 0.92) if n[1] < under else c) * j
    return fn
def moss(p, n, t): return mixc(mixc(MOSS, MOSSL, 0.6 * sstep(0.1, 0.9, n[1])), MOSSD, 0.5 * sstep(-0.1, -0.7, n[1]))

# ================================================================== the trunk, told ring by ring: how far back, its top, its bottom, half its width
TR = [(-105, 58, 50, 3), (-101, 70, 38, 20), (-90, 88, 22, 42), (-72, 105, 10, 62), (-47, 119, 5, 76), (-18, 127, 4, 84), (8, 126, 8, 80), (30, 118, 20, 69), (41, 108, 30, 57), (47, 96, 40, 40), (51, 83, 52, 20), (52, 72, 62, 2)]
Z_ = [r[0] for r in TR]; at = lambda z: [float(np.interp(z, Z_, [r[k] for r in TR])) for k in (1, 2, 3)]
BACK = [(1.0, 0.50), (0.90, 0.30), (0.64, 0.085), (0.32, 0.015), (0.0, 0.0)]      # half of the mantle, from its rim up to the spine: (of the width, how far down from the top)
def mantle(z, k=1.0): t, b, w = at(z); h = t - b; L = [(w * k * x, t - h * y, z) for x, y in BACK]; return L + [(-x, y, z_) for x, y, z_ in L[:-1][::-1]]
def under(z, k=0.985): t, b, w = at(z); h = t - b; L = [(w * k, t - 0.46 * h, z), (w * k * 0.97, t - 0.66 * h, z), (w * k * 0.72, t - 0.87 * h, z), (w * k * 0.36, b + 0.02 * h, z)]; return L + [(0, b, z)] + [(-x, y, z_) for x, y, z_ in L[::-1]]
MB = M.loft([mantle(z) for z in Z_], waist, hide(), hard=[1, 0, 1, 0, 0, 0, 1, 0, 1], C=[(0, at(z)[0] - 60, z) for z in Z_], closed=False, mat=SKIN, tag='trunk', bev=0.10, u0=4, lit=0.35)
M.loft([under(z) for z in Z_], waist, lambda p, n, t: mixc(BEL, BELD, 0.5 * sstep(-20, -80, p[2])), hard=[0, 0, 1, 0, 0, 0, 1, 0, 0], C=[(0, at(z)[0] - 50, z) for z in Z_], closed=False, mat=SKIN, tag='trunk', bev=0.1, lit=0.3)
TS = Surf([p for z in Z_ for p in mantle(z)[::-1][:-1] + under(z, 1.0)[::-1][0:0] + mantle(z)[::-1][-1:] + under(z, 1.0)[1:-1]], [(i * 16 + j, i * 16 + (j + 1) % 16, i * 16 + 16 + (j + 1) % 16, i * 16 + 16 + j) for i in range(len(Z_) - 1) for j in range(16)])
if (TS.N * (TS.V - TS.V.mean(0))).sum() < 0: TS = Surf(TS.V, [(a, c, b) for a, b, c in TS.F])
# the rim of it: a thick hem that hangs over his side
for e in (-1, 1):
    P = [V(mantle(z)[0 if e > 0 else -1]) + V(e * 1.0, 0.5, 0) for z in Z_[2:-3]]; M.strand([tuple(p) for p in P], [(3.4 + 4.6 * math.sin(i / (len(P) - 1) * math.pi) ** 0.6, 2.6 + 2.8 * math.sin(i / (len(P) - 1) * math.pi) ** 0.6) for i in range(len(P))], waist, hide(0.94, under=-2), sec=[(4, 1.0, 1), (62, 0.9, 1), (128, 0.95, 0), (180, 1, 0), (270, 0.5, 0)], n=15, up=lambda p, t, e=e: (e, 0.1, 0), mat=SKIN, tag='trunk', ends=('point', 'point'), lit=0.3)
# ---- rolls of belly: each goes from one flank round the front of him to the other, its lower edge over the next
def round_(y, a, zc=-22): h = TS.ray(V(0, y, zc), V(math.sin(a), 0, math.cos(a))); return h if h else (V(math.sin(a) * 60, y, zc + math.cos(a) * 60), V(math.sin(a), 0, math.cos(a)))
for k, (y, span, r, d) in enumerate(((15, 2.25, 10, 7.0), (27, 2.4, 11, 8.6), (40.5, 2.45, 11.5, 9.4), (54, 2.3, 11, 8.6), (66, 1.2, 9.6, 6.4), (76, 0.85, 8.4, 4.6))):
    n_ = 13; pts, rad = [], []
    for i in range(n_): a = (i / (n_ - 1) * 2 - 1) * span; f = math.cos(a / span * F) ** 0.6; p, n = round_(y + 5 * (abs(a) / span) ** 2, a); pts.append(p + n * d * 0.12); rad.append((r * (0.5 + 0.5 * f), d * (0.25 + 0.75 * f)))
    M.strand(pts, rad, waist, lambda p, n, t, k=k: mixc(mixc(BEL, BELL, 0.25 * k), BELD, 0.55 * sstep(-10, -70, p[2])) * (1.0 if n[1] > -0.5 else 0.9), sec=[(12, 1.06, 1), (54, 0.98, 1), (108, 0.9, 0), (165, 1.05, 0), (270, 0.4, 0)], n=23, up=lambda p, t: V(p) - V(0, p[1] + 2, -22), mat=SKIN, tag='belly', ends=('point', 'point'), lit=0.72)

# ================================================================== the head: a broad wedge with planes, nearly all of it mouth
corner = lambda b: (lambda p: mixw('chest', b, sstep(22, 44, p[2])))
rim = lambda a, y, r=1.0: (64 * r * math.sin(a), y, 42 + 68 * r * math.cos(a))
HR = [(4, 121, 23, 47, 116, 62, 104, 66, 90), (28, 126, 27, 51, 121, 65, 106, 66, 90), (52, 125, 26, 47, 120, 62, 105, 64.6, 90), (74, 118, 22, 38, 114, 53, 102, 57, 90), (91, 111, 16, 28, 108, 41, 99, 45, 90), (103, 104.5, 10, 18, 102, 27, 96.5, 30, 90), (110, 98, 5, 9, 96.6, 12, 94, 13, 90), (113.5, 92.6, 4, 8, 92, 10, 91, 11, 89)]
rs = []
for z, yt, a, w1, y1, w2, y2, w3, y3 in HR: L = [(w3, y3, z), (w2, y2, z), (w1, y1, z), (a, yt, z)]; rs.append(L + [(0, yt + 0.4, z)] + [(-x, y, z_) for x, y, z_ in L[::-1]])
HB = M.loft(rs, 'head', lambda p, n, t: mixc(mixc(HIDL, HID, sstep(96, 120, p[1])), HIDD, 0.25 * sstep(0.8, 1.0, n[1])), hard=[1, 0, 1, 1, 0, 1, 1, 0, 1], C=[(0, 84, z - 14) for z, *_ in HR], closed=False, mat=SKIN, tag='head', bev=0.10, u0=4, rigid=True, ends=('open', 'open'))   # (NOTES 558) open under his nose, where the lip lies over it: the round end hung down into his mouth as a green beak
HS = M.of(HB)
AR = [i / 16 * 3.6 - 1.8 for i in range(17)]; AJ = [i / 14 * 2.96 - 1.48 for i in range(15)]; LIPS = [(14, 1.0, 1), (66, 0.92, 1), (126, 1.0, 1), (178, 1.0, 1), (270, 0.7, 0)]
M.strand([rim(a, 90.6 + 2.8 * math.cos(a * 2), 1.0) for a in AR], [(2.4, 2.6)] + [(4.2, 5.0)] * 15 + [(2.4, 2.6)], corner('head'), lambda p, n, t: mixc(HID, HIDL, 0.4) if n[1] > 0.1 else RIM * 0.96, sec=LIPS, n=25, up=lambda p, t: V(p) - V(0, p[1] - 0.1, 42), mat=SKIN, tag='lip', ends=('point', 'point'), lit=0.3)
def dish(edge, r0, ys, zc, bone, turn=lambda p: p, up=1):   # (NOTES 558) the roof of his mouth, vaulted, looks down, and its floor, a hollow, up: both were turned away, and one looked in at his lips and out through his eyes
    n = len(AR); V_ = [turn(p) for y, r in ys for p in [rim(a, y, r) for a in AR]] + [turn((0, ys[-1][0] + (ys[-1][0] - ys[-2][0]) * 0.35, zc))]; F_ = []
    for k in range(len(ys) - 1):
        for i in range(n - 1): q = k * n + i; F_ += [(q, q + 1, q + n + 1), (q, q + n + 1, q + n)]
    k = (len(ys) - 1) * n; F_ += [(k + i, k + i + 1, len(V_) - 1) for i in range(n - 1)]; M.core(Surf(V_, F_ if up > 0 else [(b, a, c) for a, b, c in F_]), bone, lambda p, n, t: MAW, tag='maw', lit=0.3)
dish(None, 1, [(90, 1.0), (97, 0.8), (103, 0.5)], 36, 'head', up=-1)
def vault(x, z): r = math.hypot(x / 64, (z - 42) / 68); return float(np.interp(r, (0, 0.5, 0.8, 1.0), (105, 103, 97, 90)))
for z, w in ((90, 21), (79, 31), (67, 38), (55, 42)): M.strand([(x * w, vault(x * w, z - 7 * x * x) - 1.0, z - 7 * x * x) for x in [j / 8 * 2 - 1 for j in range(9)]], [(1.2, 1.2)] + [(2.4, 2.4)] * 7 + [(1.2, 1.2)], 'head', mixc(MAW, TONG, 0.38), sec=ngon(5, 90, (1, 1, 0, 0, 1)), n=11, up=(0, -1, 0), mat=PLAIN, rigid=True, tag='maw', ends=('point', 'point'), lit=0.3)
for e in (-1, 1):
    # the knuckle the eye sits on, and the brow over it
    M.hull((e * 40, 118, 38), (23, 19, 25), 'head', hide(1.02, under=-2), k=26, sq=0.95, bev=0.07, mat=SKIN, seed=4 + e, jit=0.07, tag='head', lit=0.7, hide=lambda n, p: n[1] < -0.5); c = V(e * 43, 127, 47); o = unit(V(e * 0.62, 0.22, 1)); ax = flat(V(0, 1, 0), o); az = cross(ax, o); q = [c + az * math.cos(a) * 15.4 + ax * math.sin(a) * 14.4 + o * 5.0 for a in [i / 14 * TAU for i in range(14)]]
    fan = [(i, (i + 1) % 14, 14) for i in range(14)]; hole = Surf(q + [c - o * 7], fan); hole = hole if float(hole.N[14] @ o) > 0 else Surf(hole.V, [(b, a, k) for a, b, k in fan]); M.core(hole, 'head', hexc(0x1c160c), tag='head')
    M.strand(q, [(3.0, 3.6)] * 14, 'head', OCHL * 0.92, sec=ngon(5, 90, (1, 1, 0, 0, 1)), n=19, up=tuple(o), close=True, mat=PLAIN, rigid=True, tag='head')
    M.strand([(e * 12, 125, 66), (e * 24, 138, 62), (e * 44, 144.5, 50), (e * 60, 138, 38), (e * 66, 122, 26)], [(3.0, 2.4), (6.4, 5.0), (7.4, 5.8), (6.6, 5.2), (3.0, 2.4)], 'head', hide(1.06, under=-2), sec=[(6, 1, 1), (58, 1, 1), (118, 1, 1), (172, 1, 1), (270, 0.8, 0)], n=9, up=(e * 0.3, 1, 0.2), mat=SKIN, rigid=True, tag='head', ends=('point', 'point'))
    # the ridge from the eye to the nose, and the nostril
    M.strand([(e * 27, 124, 62), (e * 22, 119, 78), (e * 14, 112.6, 93), (e * 9, 108, 101)], [(4.4, 2.0), (6.0, 2.8), (5.4, 2.6), (3.0, 1.6)], 'head', hide(1.03, under=-2), sec=ngon(5, 90, (1, 1, 0, 0, 1)), n=6, up=(e * 0.2, 1, 0.2), mat=SKIN, rigid=True, tag='head', ends=('point', 'point'))
    M.strand([V(e * 13.5, 107.4, 98.5) + V(math.cos(a) * 3.8, math.sin(a) * 2.8 + math.cos(a) * -1.0 * e, math.sin(a) * -2.0) for a in [i / 8 * TAU for i in range(8)]], [(1.5, 1.7)] * 8, 'head', hide(0.98, under=-2), sec=ngon(4, 90, (1, 1, 0, 1)), n=10, up=(e * 0.25, 0.5, 1), close=True, mat=SKIN, rigid=True, tag='head'); M.dab(HS, (e * 13.5, 107.4, 98.5), (3.4, 2.4), 'head', hexc(0x201808), off=1.0, k=7)
    # the gland behind the eye: a long loaf with pores in it
    M.loft([[V(e * (46 + 9 * u + math.cos(a) * 13 * f), 113 - 9 * u * u + math.sin(a) * 11.5 * f, z) for a in [i / 8 * TAU for i in range(8)]] for z, f, u in ((22, 0.42, 0.0), (14, 0.86, 0.15), (0, 1.06, 0.4), (-16, 0.92, 0.7), (-29, 0.38, 0.95))], 'chest', lambda p, n, t: mixc(OCH, OCHL, 0.7 * sstep(0.1, 0.9, n[1])), hard=[1, 0] * 4, ends=('round', 'round'), mat=SKIN, tag='gland', bev=0.10, rigid=True)
# the jaw, and what hangs under it
JR = [(30, 66, 64, 76, 44, 64), (52, 64.6, 61, 74, 40, 62), (74, 57, 52, 74, 32, 63), (91, 45, 40, 75, 22, 65), (103, 30, 26, 77, 13, 69), (110, 13, 11, 80, 6, 74)]
rs = [[(w, 85, z), (w2, y2, z), (a, yb, z), (0, yb - 1, z), (-a, yb, z), (-w2, y2, z), (-w, 85, z)] for z, w, w2, y2, a, yb in JR]
M.loft([[Jw(p) for p in r] for r in rs], corner('jaw'), lambda p, n, t: mixc(BEL, BELL, 0.5), hard=[1, 1, 0, 0, 0, 1, 1], C=[J((0, 90, z - 10)) for z, *_ in JR], closed=False, mat=SKIN, tag='head', bev=0.10, ends=('open', 'round'), lit=0.3)
M.strand([J(rim(a, 84 + 2 * math.cos(a * 2), 0.985)) for a in AJ], [(2.6, 2.6)] + [(5.0, 5.2)] * 13 + [(2.6, 2.6)], corner('jaw'), lambda p, n, t: LIPL if n[1] > 0.3 else LIP, sec=LIPS, n=25, up=lambda p, t: V(p) - J((0, 84, 42)) - (V(p) - J((0, 84, 42))) * V(0, 0.4, 0), mat=SKIN, tag='lip', ends=('point', 'point'), lit=0.3)
dish(None, 1, [(86, 0.985), (80, 0.8), (76, 0.5)], 40, 'jaw', J, 1)
# what one sees behind the tongue: a dark throat from the roof to the floor, half on the head and half on the jaw. Without it his belly lay in his mouth
def gullet(n=13, m=4):
    P_, W_, F_ = [], [], []
    for j in range(m):
        for i in range(n): s = i / (n - 1) * 2 - 1; t = j / (m - 1); z = 26.6 + 46 * (1 - abs(s) ** 6); a, b = V(62.3 * s, 90 + 14 * (1 - s * s), z), J((61.4 * s, 86 - 12 * (1 - s * s), z)); P_.append(tuple(a + (b - a) * t)); W_.append({'head': 1.0} if j == 0 else {'jaw': 1.0} if j == m - 1 else {'head': 1 - t, 'jaw': t})
    for j in range(m - 1):
        for i in range(n - 1): q = j * n + i; F_ += [(q, q + n + 1, q + 1), (q, q + n, q + n + 1)]
    S = Surf(P_, F_); k = S.N[n + n // 2][2] > 0; S = S if k else Surf(P_, [(b, a, c) for a, b, c in F_]); at = {tuple(round(v, 2) for v in p): w for p, w in zip(P_, W_)}; M.core(S, lambda p: at[tuple(round(float(v), 2) for v in p)], lambda p, n, t: MAW * 0.42, tag='maw', lit=0.3)
gullet()
M.loft([[J((x * w, 85 + h, z)) for x, h in ((1, -7), (0.94, -1.5), (0.72, 2.8), (0.38, 4.6), (0, 2.6), (-0.38, 4.6), (-0.72, 2.8), (-0.94, -1.5), (-1, -7))] for z, w in ((22, 12), (34, 19), (60, 22), (78, 18.5), (87, 12), (91, 5))], 'jaw', lambda p, n, t: TONG, hard=[0, 0, 0, 0, 1, 0, 0, 0, 0], C=[J((0, 70, z)) for z in (22, 34, 60, 78, 87, 91)], closed=False, mat=PLAIN, tag='maw', rigid=True, lit=0.3, ends=('open', 'round'))
# the sac: pleated like a bellows
pl = 15; rs = []
for t in [i / 7 for i in range(8)]:
    th = 0.12 + t * (math.pi - 0.24); z, q = 56 - math.cos(th) * 38, math.sin(th); row = []
    for i in range(pl): a = -0.25 + (i / (pl - 1)) * (math.pi + 0.5); f = 1.045 if i % 2 else 0.93; row.append(J((math.cos(a) * 43 * q * f, 63 - math.sin(a) * 20.5 * q * f, z)))
    rs.append(row)
M.loft(rs, 'sac', lambda p, n, t: mixc(SACC, SACL, 0.35), hard=[1] * pl, C=[J((0, 66, 56 - math.cos(0.12 + i / 7 * (math.pi - 0.24)) * 38)) for i in range(8)], closed=False, mat=SKIN, tag='sac', bev=0.12, rigid=False, light=1.14, lit=0.45)

# ================================================================== the limbs
ARM = [(50, 1.0, 1), (4, 1.0, 0), (-40, 0.98, 1), (-90, 0.94, 0), (220, 0.98, 1), (176, 1.0, 0), (130, 1.0, 1)]
def seg(pts, rad, bone, c, n=6, ends=('open', 'open'), **kw): return M.strand(pts, rad, bone, c, sec=ARM, n=n, up=kw.pop('up', (0, 1, 0)), mat=SKIN, jag=0.02, bev=0.12, ends=ends, tag='limb', **kw)
def web(root, tips, sag, bone, c):                     # between the toes: a sheet from the foot out, its edge drawn in between them
    root = V(root); rows = []
    for i in range(4):
        f = 0.16 + 0.84 * i / 3; row = []
        for j, t in enumerate(tips):
            row.append(root + (V(t) - root) * f)
            if j < len(tips) - 1: m = (V(t) + V(tips[j + 1])) / 2; row.append(root + (m - root) * f * (1 - sag * i / 3) - V(0, 0.4, 0))
        rows.append(row)
    M.sheet(rows, (0, 1, 0), 2.2, bone, c, hard=[1, 0] * (len(tips) - 1) + [1], mat=PETAL, tag='web', lit=0.4)
def bars(i0, L, bone, r, e):                          # dark bars across a limb, each with its pale edge. (where along it, how far round, how broad)
    for t, w, h in L: M.mark(i0, t, 5.9 + (0.5 if e > 0 else 0.0), (r * h, r * w), bone, SPOT, RIM, w=1.34 if h < 0.4 else 1.22, off=0.45)
def side(e, s):
    X = lambda p: V(p[0] * e, p[1], p[2]); up, lo, ha, th, sh, ft = [b + s for b in ('up', 'lo', 'ha', 'th', 'sh', 'ft')]; a, b, c, d = map(X, (SH, EL, WR, HT)); u1, u2 = two(up, lo, a, b), two(lo, ha, b, c); W0 = lambda p: mixw('chest', up, sstep(38, 60, abs(p[0]))) if abs(p[0]) < 60 else u1(p); W1 = lambda p: u1(p) if abs(p[0]) < 100 else u2(p)
    i0 = seg([a + V(-e * 20, 4, -2), a, lerp(a, b, 0.45), b], [(20, 22), (24, 25), (21, 21), (15.5, 15)], W0, hide(1.02), n=8, ends=('round', 'open'), lit=0.35); i1 = seg([lerp(a, b, 0.9), b, lerp(b, c, 0.32), lerp(b, c, 0.7), c], [(13, 13), (16.4, 16), (19.4, 18.4), (16, 15), (11.4, 10.4)], W1, hide(1.0), n=9)
    M.hull(b + V(-e * 2, 1, -4), (15, 14.5, 15), lo, hide(1.05), k=21, bev=0.07, jit=0.08, mat=SKIN, tag='limb', lit=0.75)
    bars(i0, ((0.52, 1.05, 0.26), (0.80, 0.7, 0.17)), W0, 20, e); bars(i1, ((0.36, 0.95, 0.24), (0.62, 1.1, 0.27), (0.84, 0.6, 0.15)), W1, 17, e)
    z = unit(d - c); y = unit(V(0, 1, 0) - z * z[1]); x = cross(y, z); g = (V(0, 0, 1) @ x)
    M.hull(c + z * 7 - y * 0.5, (15, 8.4, 16), ha, hide(0.98), axes=(x, y, z), k=17, sq=0.8, bev=0.09, mat=SKIN, tag='hand')
    def toe(o, f, L, r0, bone, c0, disc):              # two lengths and a round pad at the end
        q = [o + f * r0 * 0.4, o + f * (L * 0.34) + y * 3.6, o + f * (L * 0.68) + y * 2.2, o + f * L - y * 1.6]; M.strand(q, [(r0, r0 * 0.86), (r0 * 0.94, r0 * 0.84), (r0 * 0.78, r0 * 0.68), (r0 * 0.70, r0 * 0.6)], bone, c0, sec=[(48, 1, 1), (0, 1, 0), (-50, 0.95, 1), (230, 0.95, 1), (180, 1, 0), (132, 1, 1)], n=5, up=tuple(y), mat=SKIN, jag=0.02, rigid=True, tag='hand', ends=('open', 'round'))
        M.hull(o + f * (L + 2) - y * 2.0, (disc, disc * 0.62, disc * 1.12), bone, lambda p, n, t: OCHL if n @ y > 0.3 else OCH, axes=(cross(y, f), y, f), k=11, bev=0.10, mat=PLAIN, tag='hand', mid=False)
    for i, (q, L) in enumerate(((-0.72, 32), (-0.24, 41), (0.24, 42), (0.74, 33))): f = z * math.cos(q) + x * math.sin(q); toe(c + z * 6, f, L, 7.4, ha, hide(0.96 + 0.03 * i), 7.6)
    # ---- the leg: a haunch like a ham, a shin, and the foot of a thing that lives in water
    a, b, c, d = map(X, (HP, KN, AN, TT)); t1, t2 = two(th, sh, a, b), two(sh, ft, b, c); W2 = lambda p: mixw('hip', th, sstep(30, 58, abs(p[0]))) if abs(p[0]) < 58 else t1(p); W3 = lambda p, b=b, c=c: t1(p) if (V(p) - b) @ (c - b) < 0 else t2(p)
    i0 = seg([a + V(-e * 26, 6, 8), a + V(-e * 4, 3, 3), lerp(a, b, 0.38), lerp(a, b, 0.72), b], [(26, 27), (34, 34), (36, 34), (28, 27), (20, 19)], W2, hide(1.02), n=10, ends=('round', 'open'), lit=0.35); i1 = seg([lerp(a, b, 0.9), b, lerp(b, c, 0.32), lerp(b, c, 0.72), c], [(15, 15), (20, 19.6), (24, 22), (17.4, 16), (11.6, 11)], W3, hide(1.0), n=9)
    M.hull(b + V(e * 1, 1, -2), (18.6, 18, 18.6), sh, hide(1.06), k=21, bev=0.07, jit=0.08, mat=SKIN, tag='limb', lit=0.75)
    bars(i0, ((0.36, 0.8, 0.20), (0.56, 1.15, 0.27), (0.80, 0.9, 0.2)), W2, 26, e); bars(i1, ((0.33, 1.1, 0.25), (0.60, 1.0, 0.27), (0.82, 0.62, 0.15)), W3, 21, e)
    z = unit(d - c); y = unit(V(0, 1, 0) - z * z[1]); x = cross(y, z); M.hull(c + z * 10, (13.4, 9.6, 20), ft, hide(0.98), axes=(x, y, z), k=17, sq=0.8, bev=0.09, mat=SKIN, tag='hand'); o = c + z * 15; tips = []
    for i, (q, L) in enumerate(((-0.66, 42), (-0.34, 57), (-0.02, 66), (0.30, 60), (0.64, 44))): f = z * math.cos(q) + x * math.sin(q); toe(o, f, L, 6.4, ft, hide(0.95 + 0.03 * (i % 3)), 6.0); tips.append(o + f * (L * 0.96) + y * 0.4)
    web(o - z * 4, tips, 0.30, ft, lambda p, n, t: mixc(OCH, HIDL, 0.35))
side(-1, 'L'); side(1, 'R')

# ================================================================== his markings: big dark spots in two rows, each with a pale edge, small ones between; the light line down his back

drop = lambda x, z, S=TS: S.ray(V(x, 260, z), V(0, -1, 0))
tz = lambda z: max(0.0, min(1.0, (next(i for i in range(len(Z_) - 1) if Z_[i + 1] >= z) + (z - Z_[next(i for i in range(len(Z_) - 1) if Z_[i + 1] >= z)]) / (Z_[next(i for i in range(len(Z_) - 1) if Z_[i + 1] >= z) + 1] - Z_[next(i for i in range(len(Z_) - 1) if Z_[i + 1] >= z)])) / (len(Z_) - 1)))
for e in (-1, 1):                                        # u: 4 is his spine, 2 the ridge, 0 the rim of the mantle on his right side; 8 on his left
    for z, u, r in ((-2, 2.75, (15, 10)), (-37, 2.8, (16, 11)), (-68, 2.75, (12, 9)), (-24, 1.35, (13, 10)), (-58, 1.3, (13, 11)), (14, 1.4, (10, 8)), (-42, 0.55, (9, 7)), (-6, 0.6, (8, 7)), (-82, 1.6, (8, 7)), (20, 3.2, (8, 6)), (-52, 2.05, (5, 4.4)), (-14, 2.1, (5, 4.4)), (-80, 0.7, (7, 8))): M.mark(MB, tz(z), u if e > 0 else 8 - u, r, waist, SPOT, RIM, off=0.9, w=1.26, rows_=5)
    for t, u, r in ((0.30, 3.3, (7, 5.4)), (0.62, 3.2, (6, 4.4)), (0.42, 0.55, (7.4, 5)), (0.63, 0.55, (6.4, 4.4)), (0.18, 0.7, (7, 5.4)), (0.30, 1.5, (4.4, 3.6))): M.mark(HB, t, u if e < 0 else 8 - u, r, 'head', SPOT, RIM, off=0.6, w=1.28, rigid=True, rows_=5)
# ---- warts: big ones in a row down each side of his back, and in heaps at the shoulder; each has a few faces and a pale top
def wart(p, n, r, bone, k=9): c = R.random(); M.hull(V(p) + V(n) * r * 0.16, (r, r * 0.86, r), bone, lambda q, m, t, n=V(n): mixc(OCH, OCHL, 0.25 + 0.3 * c) if m @ n < 0.72 else mixc(OCHL, BELL, 0.4), axes=(flat(V(0.3, 0.1, 1), V(n)), n, cross(flat(V(0.3, 0.1, 1), V(n)), V(n))), k=k, bev=0.12, mat=PLAIN, tag='wart', mid=False, hide=lambda m, q, n=V(n): m @ n < -0.35)
for e in (-1, 1):
    for i in range(8): z = -84 + i * 12.6; w = at(z)[2]; h = drop(e * w * 0.70, z); h and wart(h[0], h[1], (4.4, 6.0, 5.0, 6.6, 5.4, 6.2, 4.6, 4.0)[i], stiff(waist)(h[0]), 11)
    for x, z, r in ((34, -24, 3.4), (30, -56, 3.8), (49, -40, 4.2), (69, -10, 4.4), (70, -42, 4.6), (12, -48, 3.2), (36, 6, 3.6), (66, 12, 3.8), (52, -72, 4.0), (30, 24, 3.0), (10, -24, 2.8), (48, -4, 3.0)): h = drop(e * x, z); h and wart(h[0], h[1], r, stiff(waist)(h[0]))
    for x, y, z, r in ((22, 126, 30, 3.6), (8, 124, 56, 3.2), (24, 119, 70, 2.8), (52, 112, 66, 3.6), (58, 108, 50, 3.4), (36, 112, 82, 3.0), (60, 111, 22, 3.8), (10, 114, 88, 2.4)): h = HS.near((e * x, y, z)); wart(h[0], h[1], r, 'head')
# ================================================================== what grows on him
def stool(c, up, h, r, bone):
    up = unit(V(up)); c = V(c); lean = c + up * h; M.strand([c - up * 6, c + up * h * 0.5 + V(0.6, 0, 0.8), lean], [r * 0.3, r * 0.22, r * 0.25], bone, STEM, sec=ngon(6), n=3, bev=0, mat=WOOD, rigid=True, ends=('open', 'open'), tag='stool')
    M.strand([lean - up * h * 0.30 + (flat(V(1, 0, 0), up) * math.cos(a) + cross(up, flat(V(1, 0, 0), up)) * math.sin(a)) * r * 0.30 for a in [i / 8 * TAU for i in range(8)]], [(r * 0.07, r * 0.09)] * 8, bone, WHITE, sec=ngon(4, 90, (1, 1, 0, 1)), n=9, bev=0, up=lambda p, t: V(p) - lean + up * h * 0.3, close=True, mat=PLAIN, rigid=True, tag='stool')
    M.lathe([(0, r * 0.64), (r * 0.36, r * 0.60), (r * 0.70, r * 0.44), (r * 0.94, r * 0.16), (r, -r * 0.06), (r * 0.88, -r * 0.12), (0, r * 0.06)], lean, bone, lambda p, n, t, q=lean: GILL * 0.94 if n @ up < -0.2 else mixc(CAPC, CAPD, 0.75 * sstep(0.5, 1.0, float(np.linalg.norm(flat_(p - q, up))) / r)), axis=tuple(up), ahead=(0.2, 0.1, 1), seg=13 if r > 16 else 10, tag='stool')
    x = flat(V(0.2, 0.1, 1), up); y = cross(up, x); n = 7 if r > 16 else 4
    for i in range(n): a = i * 2.4 + r; q = 0.0 if i == 0 else 0.42 + 0.36 * ((i * 7) % 3) / 2; hh = r * 0.64 * (1 - q * q * 0.86); s = r * (0.18 if i % 2 else 0.13); o = x * math.cos(a) + y * math.sin(a); nn = unit(up + o * q * 1.1); M.hull(lean + up * hh + o * q * r, (s, s * 0.42, s), bone, WHITE, axes=(flat(o + up * 0.01, nn), nn, cross(flat(o + up * 0.01, nn), nn)), k=8, mat=PLAIN, tag='stool', mid=False, hide=lambda m, p, nn=nn: m @ nn < -0.3)
flat_ = lambda v, n: v - n * float(v @ n)
for (x, z), h, r, k in (((-4, -34), 26, 31, 'hip'), ((-29, -14), 17, 21, 'chest'), ((23, -19), 20, 24, 'chest'), ((21, -57), 15, 19, 'hip'), ((-25, -60), 14, 16, 'hip'), ((2, -4), 11, 13, 'chest'), ((-46, -36), 10, 11, 'hip'), ((42, -42), 10, 12, 'hip')): h0 = drop(x, z); stool(h0[0], h0[1] * 0.6 + V(0, 1, 0), h, r, k)
OUT = M.outside()
for x, z, r, b in ((-14, -20, (20, 15), 'chest'), (8, -48, (22, 15), 'hip'), (34, -30, (14, 11), 'hip'), (-38, -46, (14, 12), 'hip')): h = drop(x, z); M.pad(TS, h[0], r, 4.0, b, moss, m=14, long=(0.3, 0, 1), hang=0.4, tufts=5)
for i in range(24):                                      # sedge, each blade bent once
    x, z = R.uniform(-44, 44), R.uniform(-76, 6); h = drop(x, z)
    if h is None or h[0][1] < 88: continue
    L = R.uniform(20, 40); d = unit(V(x * 0.012 + R.uniform(-0.25, 0.25), 1, R.uniform(-0.4, 0.1))); q = h[0]; M.clump([q - d * 3, q + d * L * 0.5, q + d * L + V(x * 0.12, -L * 0.14, -L * 0.24)], 4.6, 1.1, 'chest' if z > -20 else 'hip', mixc(SEDGE, SEDGEL, R.random()), up=(R.uniform(-1, 1), 0.2, 1), st=4, mat=LEAF, under=True, tag='sedge', prof=lambda t: 0.8 * (1 - t ** 2.2))
for a, y, r in ((0.35, 76, 16), (0.08, 62, 13), (2.80, 72, 16), (3.06, 58, 12)):
    d = unit(V(math.cos(a), 0, math.sin(a) - 0.25)); h = TS.ray(V(0, y, -34), d); M.lathe([(0, r * 0.28), (r * 0.6, r * 0.27), (r * 0.93, r * 0.14), (r, 0), (r * 0.9, -r * 0.1), (0, -r * 0.18)], h[0] + d * 3, stiff(waist), lambda p, n, t, c=h[0], r=r: GILL if n[1] < -0.35 else mixc(CAPC, CAPD, 0.5 + 0.5 * math.sin(float(np.linalg.norm(p - c)) / r * 11)), ahead=tuple(d), arc=(-1.7, 1.7), seg=9, tag='stool', wav=0.05)

# ================================================================== what people have lost to him: a net rope with its floats and a pair of bells over one shoulder, a hook and its line in his lip, two harpoons
ln = []
for i in range(19): t = i / 18; a = -0.45 + t * (math.pi + 0.9); h = TS.ray(V(0, 62, 22 - 58 * t) + V(math.cos(a), math.sin(a) + 0.06, 0) * 170, V(-math.cos(a), -math.sin(a) - 0.06, 0)); ln.append(h[0] + h[1] * 2.6)
M.strand(ln, [2.6] * 19, waist, ROPE_, sec=ngon(5), n=26, up=lambda p, t: V(p) - V(0, 62, p[2]), mat=ROOT, tag='rope', bev=0, ends=('point', 'point'), twist=5)
for i in (2, 5, 8, 11, 14, 16):
    p = ln[i]; d = unit(p - V(0, 62, p[2])); b = stiff(waist)(p)
    if i in (2, 11): c = p + d * 7 + V(0, -4, 0); M.lathe([(0, 9), (3.4, 8.4), (5.2, 3), (7.6, -5), (9.2, -8.6), (7.4, -8.6), (0, -3)], c, b, BRASS, seg=11, tag='rope', mat=PLAIN); M.hull(c + V(0, -9, 0), (2.8,) * 3, b, IRON, k=9, tag='rope', bev=0, mid=False)
    else: M.hull(p + d * 6.4, (8.2,) * 3, b, lambda q, n, t: WHITE if abs(n[1]) < 0.34 else RED, k=24, bev=0.06, jit=0.05, lit=0.6, mat=PLAIN, tag='rope')
hk = V(rim(0.86, 92)); o = V(math.sin(0.86), 0, math.cos(0.86)); M.strand([hk - o * 5 + V(0, -9, 0), hk + o * 5 + V(0, -13, 0), hk + o * 12 + V(0, -4, 0), hk + o * 11 + V(0, 10, 0), hk + o * 5 + V(0, 20, 0)], [0.6, 1.9, 2.0, 1.9, 1.7], 'head', IRON, sec=ngon(5), n=10, mat=PLAIN, rigid=True, tag='rope', bev=0, ends=('point', 'point'))
q = hk + o * 5 + V(0, 20, 0); M.strand([q, q + o * 9 + V(3, -4, 0), q + o * 13 + V(4, -26, -2), q + o * 12 + V(4, -44, -3)], [0.8] * 4, 'head', ROPE_, sec=ngon(4), n=7, rigid=True, tag='rope', bev=0); M.hull(q + o * 12 + V(4, -51, -3), (7, 8.4, 7), 'head', lambda p, n, t: RED if n[1] > 0.0 else WHITE, k=20, bev=0.06, jit=0.05, lit=0.6, mat=PLAIN, tag='rope')
for x, z, d in ((-33, -44, (-0.42, 1, -0.5)), (37, -32, (0.5, 1, -0.75))):
    h = drop(x, z); d = unit(V(d)); q = h[0]; M.strand([q - d * 7, q + d * 34, q + d * 74], [2.3, 2.1, 1.9], 'hip', WOOD_, sec=ngon(6), n=4, mat=WOOD, rigid=True, tag='rope', bev=0, ends=('open', 'round'))
    M.strand([q + d * 56, q + d * 64], [3.0, 3.0], 'hip', ROPE_, sec=ngon(6), n=3, mat=ROOT, rigid=True, tag='rope', bev=0, ends=('round', 'round')); M.clump([q + d * 60, q + d * 57 + V(5, -9, 3), q + d * 60 + V(4, -26, 6)], 7, 1.0, 'hip', RED, up=(0.3, 0, 1), st=4, mat=PLAIN, under=True, tag='rope', prof=lambda t: 0.8 if t < 0.99 else 0.5)
print(f'[{time.time() - T0:.0f}s] built'); d = M.finish(reach=44); print(f'[{time.time() - T0:.0f}s] shaded, {d} hidden triangles left out'); M.report()
if not os.environ.get('DRY'): M.export(os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../public/beh_toad.json'), dict(hip=(0, 58, -52), che=(0, 64, -6), neck=NECK, jaw=JAW, sac=SAC, sh=SH, el=EL, wr=WR, ht=HT, hp=HP, kn=KN, an=AN, tt=TT))
