# The Grafted Stag (NOTES 459, 487), the old stag of the Wildwood, whom the two Sisters have grafted themselves into, half and half: Bloom has his
# right side (x < 0 here: moss and leaves for a coat, legs of living wood, blossom on the antler), Wither his left (x > 0: hide gone grey and torn
# off the ribs, his heart to be seen between them, bone showing, dead branches). Roots are sewn down the middle of him. Carved, not kneaded
# (carve.py): planes of muscle told ring by ring, slabs of shoulder and haunch over them, hair in wedges that lie the way it grows, and bone, horn,
# hoof, leaf and petal each a piece of its own. His eyes and his heart are the game's (src/boss_stag.js), which has the same joints as here.
#   HART=1 makes him as he was, and is again at the end: the same bones, a whole stag (public/beh_hart.json).
# What a shot can hit (public/bl_B_GraftStag.json) was cut from his first skin and stays as it is.
# In centimetres, x right, y up, z ahead, the ground at 0; exported in tenths.
import sys, os, math, time
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import numpy as np
from carve import *

T0 = time.time(); HART = bool(os.environ.get('HART')); NAME = 'hart' if HART else 'stag'
BONES = ['pel', 'chest', 'neck1', 'neck2', 'head', 'jaw', 'antL', 'antR', 'tail', 'fuL', 'flL', 'fhL', 'fuR', 'flR', 'fhR', 'huL', 'hmL', 'hlL', 'hhL', 'huR', 'hmR', 'hlR', 'hhR']
PEL, CHE, N1, N2, HD, JW, TL = (0, 138, -58), (0, 134, 16), (0, 150, 44), (0, 184, 70), (0, 215, 88), (0, 207, 100), (0, 150, -92)
FS, FK, FF, FT = (24, 118, 34), (25, 62, 38), (26, 17, 32), (26, 5, 46); HH, HS, HK, HF, HT = (20, 136, -64), (30, 98, -40), (27, 57, -86), (28, 17, -78), (28, 5, -64)
HK_ = 1.0 if HART else 1.24; AK = 1.0 if HART else 1.16      # how much bigger than a stag's his head is; and his antlers again
M = Carve(NAME, BONES, grain=1.35, unit=10, seed=31); R = M.R; F = math.pi / 2; UP = (0, 1, 0)
H = lambda *a: [hexc(h) for h in a]
bloom = lambda e: e < 0 and not HART; wither = lambda e: e > 0 and not HART
def big(v, b='head'):
    v = V(v)
    if b in ('antL', 'antR'): o = V(-9 if b == 'antL' else 9, 231, 87); v = o + (v - o) * AK
    return V(HD) + (v - V(HD)) * HK_
FAWN, FAWNL, FAWND, CREAM, CREAMD, DUSK = H(0xb87c48, 0xdba268, 0x78442a, 0xf8e4b8, 0xe2c088, 0x502e1e); MOSS, MOSSL, MOSSD, LEAFC, LEAFL = H(0x6c8e36, 0x9cbc4c, 0x4a6428, 0x6d9438, 0x9cbe4e); ASH, ASHL, ASHD, HOLLOW = H(0x968a7a, 0xc2b49c, 0x5e5252, 0x1d1218); BON, BONL, BOND = H(0xdccfb2, 0xf2ead6, 0x9c8c70); BRK, BRKL, BRKD = H(0x7c5a38, 0xa07e50, 0x503822); PINK, PINKL, PINKD, YOLK = H(0xff86ae, 0xffc6da, 0xd84a84, 0xf4bc3c); HOOF, HOOFL, NOSE_ = H(0x33281f, 0x6b5644, 0x2a1e1e)

def mixw(a, b, t): return {b: 1.0} if t >= 1 else {a: 1.0} if t <= 0 else {a: 1 - t, b: t}
waist = lambda p: mixw('pel', 'chest', sstep(-34, 2, p[2]))
def two(a, b, A, B, lo=0.84, hi=1.16): A, B = V(A), V(B); d = B - A; L2 = float(d @ d); return lambda p: mixw(a, b, sstep(lo, hi, float((V(p) - A) @ d) / L2))
def neckw(p):                                            # down the neck: chest, first length, second, head
    p = V(p); a = sstep(38, 58, p[2] * 0.62 + (p[1] - 128) * 0.5); b = sstep(-9, 9, float((p - V(N2)) @ V(0, 0.8, 0.6))); c = sstep(-7, 7, float((p - V(HD)) @ V(0, 0.7, 0.7))); w = {'chest': 1 - a, 'neck1': a * (1 - b), 'neck2': a * b * (1 - c), 'head': a * b * c}; return {k: x for k, x in w.items() if x > 0.004}
def stiff(w):
    def fn(p): q = w(p); k = max(q, key=q.get); return {k: 1.0} if q[k] > 0.8 else {b: 0.5 for b in sorted(q, key=q.get)[-2:]}
    return fn
def bodyw(p): return neckw(p) if p[2] > 30 and p[1] > 128 else waist(p)

# ------------------------------------------------------------------ his coat. e: whose side
def fur(e, k=1.0, base=None):
    j = R.uniform(0.94, 1.06)
    def fn(p, n, t):
        if wither(e): c = mixc(ASH, ASHL, 0.7 * sstep(150, 104, p[1])); c = mixc(c, ASHD, 0.75 * sstep(146, 168, p[1]) * sstep(60, 30, p[2]))
        else:
            c = mixc(FAWN, FAWNL, sstep(146, 114, p[1])); c = mixc(c, FAWND, 0.9 * sstep(147, 164, p[1]) * sstep(62, 34, p[2])); c = mixc(c, FAWND, 0.6 * sstep(166, 196, p[1]) * sstep(74, 62, p[2] - 0.45 * (p[1] - 184))); c = mixc(c, CREAM, 0.95 * sstep(109, 99, p[1] - 0.10 * (p[2] + 40)) * (1 if p[1] > 80 else 0) * sstep(0.35, -0.15, n[1]) * sstep(31, 24, abs(p[0]))); c = mixc(c, FAWND, 0.7 * sstep(96, 70, p[1]))
            if bloom(e): c = mixc(c, MOSS, 0.55 * sstep(-0.1, 0.7, n[1]))
            elif p[2] < -80 and abs(p[0]) < 13: c = mixc(c, CREAM, 0.9 * sstep(-82, -89, p[2]) * sstep(157, 150, p[1]) * sstep(13, 10, abs(p[0])))
        return (c if base is None else mixc(c, V(base), 0.8)) * j * k
    return fn
def cloth(e, a, b, k=0.6): j = R.uniform(0.95, 1.05); c = mixc(V(a), V(b), k * R.random()); return lambda p, n, t: c * j      # hair of one colour somewhere between two
def bark_(e): b = (BRK, BRKL, BRKD)[R.randrange(3)] * R.uniform(0.95, 1.08); return lambda p, n, t: mixc(b, MOSS, 0.4 * sstep(0.4, 0.9, n[1]))
def bone_(k=1.0): b = mixc(BON, BONL, R.random()) * k; return lambda p, n, t: mixc(b, BOND, 0.45 * sstep(0.0, -0.8, n[1]))
def shank(e): return bark_(e) if bloom(e) else bone_() if wither(e) else (lambda p, n, t: mixc(FAWND, DUSK, sstep(52, 16, p[1])))
SM = lambda e: BARK if bloom(e) else BONE if wither(e) else HIDE

# ================================================================== the trunk, told ring by ring: how far back, its top, its bottom, half its width
TR = [(-96, 151, 130, 6), (-89, 159, 115, 18), (-73, 166.5, 106, 27.5), (-54, 166, 103, 28.5), (-36, 160.5, 98, 26.5), (-18, 160, 92.5, 29.5), (0, 165.5, 87.5, 33), (18, 174, 84, 35), (34, 177, 83, 32.5), (48, 168, 87, 27), (60, 150, 94, 19), (69, 133, 106, 8)]
Z_ = [r[0] for r in TR]; at = lambda z: [float(np.interp(z, Z_, [r[k] for r in TR])) for k in (1, 2, 3)]
def ring(z, e, k=1.0): t, b, w = at(z); h = t - b; w *= k; return [(0, t, z), (e * 0.40 * w, t - 0.055 * h, z), (e * 0.80 * w, t - 0.23 * h, z), (e * w, t - 0.50 * h, z), (e * 0.93 * w, t - 0.73 * h, z), (e * 0.55 * w, t - 0.93 * h, z), (0, b, z)]
def whole(V_, k, m):                                     # a closed mesh of m rings of k corners, wound to face out
    f = [(i * k + j, i * k + (j + 1) % k, i * k + k + (j + 1) % k, i * k + k + j) for i in range(m - 1) for j in range(k)]; S = Surf(V_, f); return S if (S.N * (S.V - S.V.mean(0))).sum() > 0 else Surf(V_, [tuple(reversed(q)) for q in f])
TS = whole([p for r in TR for p in ring(r[0], 1)[:-1] + ring(r[0], -1)[::-1][:-1]], 12, len(TR))
HARDB = (1, 0, 1, 0, 1, 0, 1); C_ = lambda zs: [(0, sum(at(z)[:2]) / 2, z) for z in zs]
def half(e, zs, c, corners=slice(0, 7), mat=HIDE, k=1.0, **kw): rs = [ring(z, e, k)[corners] for z in zs]; return M.loft(rs, waist, c, hard=HARDB[corners], C=C_(zs), closed=False, mat=mat, tag='trunk', bev=0.09, lit=0.5, **kw)
for e in (-1, 1):
    if not wither(e): half(e, Z_, fur(e)); continue
    half(e, [22, 34, 48, 60, 69], fur(e)); half(e, [-96, -89, -73, -54, -46], fur(e)); half(e, [-46, -30, -12, 6, 22], fur(e), slice(0, 3)); half(e, [-46, -30, -12, 6, 22], fur(e), slice(5, 7))
    zs = [-49, -44, -34, -16, 2, 14, 21, 25]; dp = [0.0, 0.7, 1, 1, 1, 1, 0.7, 0.0]; rs = []      # and between them he is hollow
    for z, d in zip(zs, dp): t, b, w = at(z); h = t - b; rs.append([(0.80 * w, t - 0.23 * h, z), (lerp(0.8 * w, 0.60 * w, d), t - (0.23 + 0.03 * d) * h, z), (lerp(0.96 * w, 0.06 * w, d), t - 0.36 * h, z), (lerp(0.96 * w, 0.02 * w, d), t - 0.62 * h, z), (lerp(0.8 * w, 0.30 * w, d), t - 0.84 * h, z), (0.55 * w, t - 0.93 * h, z)])
    M.loft(rs, waist, lambda p, n, t: mixc(HOLLOW, hexc(0x4a2430), 0.8 * sstep(8, 26, p[0])), hard=[0] * 6, C=[(-80, 125, z) for z in zs], closed=False, mat=PLAIN, tag='trunk')
    for i in range(7):                                   # his ribs
        z = 19 - i * 10.2; P = []; cut_ = i == 4
        for q in range(8 if not cut_ else 5): a = 0.10 + q / 7 * 0.80; zz = z - 7 * math.sin(a * 2.8); r = ring(zz, 1, 1.0); s = a * 6; j = min(5, int(s)); p = lerp(V(r[j]), V(r[j + 1]), s - j); P.append(V(p[0] * 1.01, p[1], zz))
        M.strand(P, [(1.7, 1.3)] + [(2.7 - 0.08 * i, 1.9)] * (len(P) - 2) + [(1.5, 1.2)], 'chest' if z > -18 else 'pel', bone_(), sec=[(20, 1, 1), (90, 1.0, 0), (160, 1, 1), (270, 0.9, 0)], n=9 if not cut_ else 6, up=lambda p, t: V(p[0], p[1] - 128, 0), mat=BONE, rigid=True, ends=('open', 'cut' if cut_ else 'point'), endcol=BOND, tag='rib', jag=0.05)
# ---- slabs of muscle: the shoulder blade, the arm below it, the haunch and the ham behind it
def slab(p, d, L, w, T, bone, e, ridge, prof, k=1.0, S=TS, **kw): return M.plate(S, p, d, L, w, T, bone, fur(e, k), mat=HIDE, st=6, ridge=ridge, peak=0.4, tuck=0.45, prof=prof, jag=0.03, flare=1.1, bev=min(2.0, T * 0.35), end='blunt', split=0.0, tag='slab', dark=0.82, light=1.05, **kw)
drop = lambda m, a, b: (lambda t: a + (1 - a) * math.sin(math.pi / 2 * min(1, t / m)) if t < m else 1 - (1 - b) * ((t - m) / (1 - m)) ** 1.4)
for e, s in ((-1, 'L'), (1, 'R')):
    g = 0.88 if wither(e) else 1.0
    slab((e * 13, 171, 25), (e * 0.3, -1, 0.17), 58, 36 * g, 6.6, {'chest': 0.8, 'fu' + s: 0.2}, e, -e * 0.14, drop(0.42, 0.42, 0.5)); slab((e * 30, 138, 42), (0, -1, -0.26), 40, 27 * g, 7.0, 'fu' + s, e, e * 0.1, drop(0.45, 0.34, 0.36), top=True)
    slab((e * 12, 162, -66), (e * 0.3, -1, 0.30), 74, 50 * g, 7.2, 'hu' + s, e, e * 0.10, drop(0.36, 0.42, 0.42)); slab((e * 13, 152, -86), (e * 0.35, -1, 0.10), 58, 25 * g, 6.0, {'pel': 0.6, 'hu' + s: 0.4}, e, e * 0.08, drop(0.4, 0.5, 0.45), k=0.93)

# ================================================================== the neck, held up and forward
NP_, NR_ = [(0, 130, 28), (0, 148, 45), (0, 166, 58), (0, 184, 70), (0, 200, 79), (0, 215, 88)], [(25, 36), (23, 31), (19.5, 26), (16.2, 21), (13.8, 17.5), (12.2, 15)]; NUP = (0, 0.62, -0.78)
NSEC = [(90, 1.0, 1), (50, 0.98, 0), (12, 1.0, 1), (-38, 0.96, 0), (-90, 1.02, 1), (218, 0.96, 0), (168, 1.0, 1), (130, 0.98, 0)]
def sided(fn): a, b = fn(-1), fn(1); return lambda p, n, t: a(p, n, t) if (p[0] if abs(p[0]) > 0.02 else n[0]) < 0 else b(p, n, t)
M.strand(NP_, NR_, neckw, sided(fur), sec=NSEC, n=8, up=NUP, mat=HIDE, bev=0.08, tag='neck'); NS = join(TS, Carve.tube(NP_, NR_, sides=14, rings=8, up=NUP))
# hair: a wedge laid on him from p, the way it grows, its end lifted off
def tuft(S, p, flow, L, w, T, bone, c, lift=2.0, mat=FUR, st=4, **k):
    k.setdefault('prof', HAIR); W = S.walk(p, None if callable(flow) else flow, L, 4, flow if callable(flow) else None); n = unit(W[0][1] + W[2][1]); return M.clump([q + m * (T * 0.2 + lift * (i / 3) ** 1.6) for i, (q, m, d) in enumerate(W)], w, T, stiff(bone) if callable(bone) else bone, c, up=n, st=st, mat=mat, tag='hair', **k)
def leaf(p, d, n, L, w, bone, c=None, under=True, st=3): d, n = unit(V(d)), V(n); p = V(p); c = V(c) if c is not None else mixc(LEAFC, LEAFL, R.random()) * R.uniform(0.92, 1.08); M.clump([p, p + d * L * 0.5 + unit(n) * L * 0.10, p + d * L - unit(n) * L * 0.08], w, w * 0.16, bone, c, up=n, st=st, mat=LEAF, under=under, prof=lambda t: math.sin(math.pi * min(1, 0.16 + t * 0.84)) ** 0.8, tag='leaf', dark=0.86, ridge=0.0)
# ---- the ruff: from under his jaw to between his forelegs, row over row
CREST = [(0, 197, 95), (0, 178, 92), (0, 158, 87), (0, 138, 82), (0, 119, 74), (0, 103, 62)]
for row, (t, n_, L0, span) in reversed(list(enumerate(((0.00, 5, 32, 1.2), (0.17, 7, 40, 1.5), (0.36, 7, 44, 1.55), (0.55, 7, 42, 1.45), (0.76, 6, 30, 1.15))))):
    f = t * 5; i = min(4, int(f)); c = lerp(V(CREST[i]), V(CREST[i + 1]), f - i)
    for k in range(n_):
        u = (k + 0.5) / n_ * 2 - 1; u += R.uniform(-0.05, 0.05); a = u * span; e = -1 if u < 0 else 1; o = V(0, c[1] + 7 * abs(u) + R.uniform(-5, 5) * (row > 0), c[2] - 26); h = NS.ray(o, V(math.sin(a), 0.0, math.cos(a)))
        if not h: continue
        L = L0 * R.uniform(0.86, 1.16) * (1 - 0.18 * abs(u)); w = R.uniform(14.5, 19)
        if HART: cc = mixc(CREAM, CREAMD, 0.7 * R.random()) if abs(u) < 0.5 else mixc(CREAMD, FAWNL, 0.4 + 0.6 * R.random())
        elif e < 0: cc = mixc(CREAMD, FAWNL, R.random()) if R.random() < 0.5 else mixc(MOSSL, MOSS, R.random())
        else: cc = mixc(ASHL, ASHD, 0.9 * R.random()); L *= R.uniform(0.7, 1.12); w *= 0.8
        W = NS.walk(h[0], (math.sin(a) * 0.30, -1, -0.16 * abs(u)), L, 4); q = R.uniform(-2.4, 2.4); M.lock([W[0][0] + W[0][1] * 0.2, W[1][0] + W[1][1] * 2.8 + V(q * 0.5, 0, 0), W[2][0] + W[2][1] * 3.6 + V(q, 0, 0), W[3][0] + W[3][1] * R.uniform(1.0, 4.5) - V(q * 0.8, 0, 0)], w, 4.0, stiff(neckw), lambda p, n, t, cc=cc, y=h[0][1], L=L: mixc(cc * 0.86, cc * 1.06, (y - p[1]) / L), up=lambda p, t, a=a: (math.sin(a), 0.12, math.cos(a)), ridges=2, st=5, prof=HAIR, tag='hair', dark=0.74)
# down the back of his neck and over the withers
for k in range(11):
    t = k / 10; P = lerp(V(0, 226, 74), V(0, 178, 26), t) if t < 0.75 else lerp(V(0, 190, 38), V(0, 176, 14), (t - 0.75) / 0.25)
    for e in (-1, 1):
        if bloom(e): continue
        q, n = NS.near(P + V(e * 5, 8, -6)); tuft(NS, q, (e * 0.32, -0.45, -0.85), R.uniform(13, 18), 8.5, 3.0, bodyw, cloth(e, FAWND, DUSK, 0.6) if HART else cloth(e, ASHD, HOLLOW, 0.4), lift=3.0, under=True)
# ---- tufts where the big planes end: behind the elbow, along the belly, down the back of the haunch, on the flank
for e, s in ((-1, 'L'), (1, 'R')):
    for x, y, z, d, L, w, b in ((30, 112, 22, (0, -0.85, -0.6), 20, 12, 'chest'), (28, 104, 26, (0, -0.8, -0.65), 18, 12, 'chest'), (31, 106, 15, (0, -0.75, -0.75), 17, 11, 'chest')) + (((25, 97, 8, (0, -0.35, -0.95), 16, 10, 'chest'), (23, 98, -6, (0, -0.3, -0.95), 16, 10, 'chest'), (21, 101, -20, (0, -0.2, -0.95), 15, 10, 'pel'), (28, 112, -30, (0, -0.7, -0.7), 17, 11, 'pel'), (28, 124, -33, (0, -0.6, -0.8), 17, 11, 'pel')) if not wither(e) else ()) + ((22, 116, -88, (0, -1, -0.25), 19, 11, 'pel'), (21, 130, -92, (0, -1, -0.2), 19, 11, 'pel'), (16, 144, -94, (0, -1, -0.15), 18, 10, 'pel'), (29, 106, -70, (0, -0.85, -0.5), 17, 11, 'hu' + s)):
        if wither(e) and R.random() < 0.2: continue
        q, n = TS.near((e * x, y, z)); tuft(TS, q + n * 2.4, d, L * R.uniform(0.9, 1.15), w, 3.0, b, fur(e, 1.06), lift=1.6, st=5, under=True)
    if wither(e):                                        # torn hide hanging round the hole
        for x, y, z, d, L in ((25, 150, 20, (0.1, -1, -0.3), 13), (24, 147, 4, (0.1, -1, 0.1), 17), (22, 146, -10, (0.1, -1, -0.1), 12), (22, 145, -24, (0.1, -1, 0.1), 16), (23, 146, -40, (0.1, -1, 0.3), 14), (29, 128, -45, (0.1, -0.3, 1), 13), (28, 112, -46, (0, -0.2, 1), 12), (33, 128, 23, (0, -0.4, -1), 13), (31, 110, 24, (0, -0.2, -1), 12)): q, n = TS.near((x, y, z)); M.clump([q + n * 0.6, q + n * 1.8 + unit(V(d)) * L * 0.5, q + n * 0.4 + unit(V(d)) * L], R.uniform(8, 12), 1.6, 'chest' if z > -18 else 'pel', fur(e, 0.9), up=n, st=3, mat=HIDE, under=True, tag='hair')

# ================================================================== the head: a long wedge with planes
HR = [(75, 223, 3.6, 8, 219, 9, 212, 5, 204), (86, 231.5, 5.6, 12.0, 227, 12.8, 214, 7.4, 201.5), (97, 232, 6.2, 13.6, 227.5, 12.8, 213, 7.8, 200), (108, 228.4, 5.8, 12.6, 224.4, 11.6, 212, 7.6, 199.6), (118, 222.6, 5.0, 9.4, 219.4, 10.0, 210, 7.2, 199.2), (130, 217, 4.6, 7.8, 214.2, 9.0, 207, 6.6, 198.4), (141, 213.4, 4.6, 7.4, 210.8, 8.8, 204.4, 6.6, 196.8), (150, 211, 4.8, 7.4, 208.4, 8.4, 202.6, 6.2, 196), (155, 208, 3.4, 5.6, 205.6, 6.2, 201.4, 4.4, 196.8)]
def face(e):
    def fn(p, n, t):
        y, z = 215 + (p[1] - 215) / HK_, 88 + (p[2] - 88) / HK_
        if wither(e): return mixc(BON, BONL, 0.5 + 0.5 * sstep(-0.2, 0.7, n[1]))
        c = mixc(FAWN, FAWND, 0.6 * sstep(0.5, 0.95, n[1])); c = mixc(c, CREAM, sstep(206, 200, y) + 0.9 * sstep(134, 144, z) * sstep(209, 203, y)); return mixc(c, MOSS, 0.6 * sstep(-0.2, 0.6, n[1])) if bloom(e) else c
    return fn
for e in (-1, 1):
    rs = [[(0, yt + 0.3, z), (e * a, yt, z), (e * w1, y1, z), (e * w2, y2, z), (e * w3, y3, z), (0, y3 - 0.5, z)] for z, yt, a, w1, y1, w2, y2, w3, y3 in HR]; M.loft([[big(p) for p in r] for r in rs], 'head', face(e), hard=[0, 1, 0, 1, 1, 0], C=[big((0, 211 - 0.05 * (r[0] - 88), r[0])) for r in HR], closed=False, mat=BONE if wither(e) else HIDE, tag='head', bev=0.12, rigid=True)
    # the eye's hole, its rim, the brow over it
    c = big((e * 12.7, 220.5, 104)); o = unit(V(e, 0.10, 0.34)); ax = flat(V(0, 1, 0), o); az = cross(ax, o); er = 6.4 if HART else 7.9; q = [c + az * (math.cos(a) + 0.22 * max(0.0, -math.cos(a)) ** 3 * e) * er * 1.14 + ax * math.sin(a) * er * 0.92 + o * er * 0.24 for a in [i / 12 * TAU for i in range(12)]]
    fan = [(i, (i + 1) % 12, 12) for i in range(12)]; hole = Surf(q + [c - o * er * 0.4], fan); hole = hole if float(hole.N[12] @ o) > 0 else Surf(hole.V, [(b, a, k) for a, b, k in fan])
    M.core(hole, 'head', hexc(0x140d0c), tag='head'); M.strand([p + o * er * 0.05 for p in q], [(er * 0.13, er * 0.18)] * 12, 'head', bone_(0.95) if wither(e) else mixc(FAWND, DUSK, 0.5) if HART else mixc(MOSSD, BRKD, 0.4), sec=ngon(4, 90, (1, 1, 0, 1)), n=14, up=tuple(o), close=True, mat=BONE if wither(e) else HIDE, rigid=True, tag='head')
    M.strand([big(p) for p in ((e * 4.2, 229.0, 113), (e * 10.6, 228.8, 109), (e * 14.0, 226, 99), (e * 12.6, 221, 88))], [(2.2 * HK_, 1.8 * HK_), (3.4 * HK_, 2.4 * HK_), (3.2 * HK_, 2.4 * HK_), (1.4 * HK_, 1.1 * HK_)], 'head', face(e), sec=[(8, 1, 1), (60, 1, 1), (120, 1, 1), (172, 1, 1), (270, 0.8, 0)], n=6, up=(e * 0.6, 1, 0.3), mat=BONE if wither(e) else HIDE, rigid=True, ends=('point', 'point'), tag='head')
    if wither(e):                                        # cheekbone, the hole of the nose
        M.strand([big(p) for p in ((7.2, 209, 134), (11.6, 210, 119), (14.4, 212, 106), (13, 214, 94))], [(1.4 * HK_, 1.2 * HK_), (2.3 * HK_, 1.7 * HK_), (2.4 * HK_, 1.8 * HK_), (1.2 * HK_, 1.0 * HK_)], 'head', bone_(), sec=ngon(5, 90, (1, 1, 0, 0, 1)), n=6, up=(1, 0, 0), mat=BONE, rigid=True, ends=('point', 'point'), tag='head')
        M.hull(big((4.6, 205.6, 149)), V(3.6, 2.6, 5) * HK_, 'head', HOLLOW, k=9, mat=PLAIN, tag='head')
    else:                                                # cheeks: hair standing off them
        for y, z, d, L in ((216, 89, (0.25, -0.75, -0.6), 21), (209, 93, (0.15, -0.9, -0.5), 21), (203, 96, (0.05, -1, -0.35), 18), (223, 85, (0.3, -0.45, -0.85), 18)): p = big((e * 11.4, y, z)); d = unit(V(e * d[0], d[1], d[2])); M.clump([p, p + d * L * 0.5 + V(e * 2.4, 0, 0), p + d * L + V(e * 2.0, 0, 0)], 9 * HK_, 2.6, 'head', cloth(e, FAWNL, CREAMD, 0.8) if HART else cloth(e, MOSSL, FAWN, 0.9), up=(e, 0.2, 0), st=4, mat=FUR, under=True, tag='hair', prof=HAIR)
    def ear(w, dep, c, m_, up, z, wd):                    # rows across it from the root to the tip: its upper edge, its hollow, its lower edge
        A = [big((e * x, y, zz + z)) for x, y, zz in ((9, 227.5, 86), (17, 235, 85), (26, 241.5, 83.5), (35.5, 243.8, 82), (47, 239.5, 80))]; rs = []
        for i, q in enumerate(A): y_ = unit(A[min(4, i + 1)] - A[max(0, i - 1)]); u_ = flat(V(0, 1, 0.1), y_); f_ = cross(y_, u_); f_ = f_ if f_[2] > 0 else -f_; k = (3.4, 7.0, 8.2, 5.8, 0.2)[i] * HK_ * wd; rs.append([q + u_ * k, q + u_ * k * 0.45 - f_ * dep * k * 0.8, q - u_ * k * 0.4 - f_ * dep * k, q - u_ * k * 0.92])
        M.loft(rs, 'head', c, hard=[0, 1, 0, 0], C=[(sum(r) / 4) - V(0, 0, up * 30) for r in rs], closed=False, mat=m_, rigid=True, tag='ear', bev=0.10)
    c1, c2 = ((ASHD, ASHL) if wither(e) else (LEAFC, LEAFL) if bloom(e) else (FAWND, mixc(CREAM, PINKL, 0.3))); m_ = LEAF if bloom(e) else HIDE; ear(1, 0.62, c1, m_, -1, -1.2, 1.0); ear(1, 0.62, c2, m_, 1, 0.0, 0.94)
# nose, mouth, jaw
M.hull(big((0, 205.6, 153.4)), V(6.8, 5.6, 4.8) * HK_, 'head', NOSE_, k=14, sq=0.78, mat=PLAIN, seed=3, tag='head', bev=0.14)
for e in (-1, 1): M.hull(big((e * 3.8, 205.2, 157.2)), V(1.9, 1.4, 1.5) * HK_, 'head', hexc(0x0c0808), k=7, mat=PLAIN, tag='head', mid=False)
M.hull(big((0, 199.4, 152.2)), V(5.6, 3.6, 4.2) * HK_, 'head', sided(face), k=13, sq=0.8, mat=HIDE if HART else BONE, seed=5, tag='head', bev=0.12)
J0 = 0.24; cj, sj = math.cos(J0), math.sin(J0)           # how far his mouth is open in the bind
def J(p): p = big(p); o = big(JW); d = p - o; return V(p[0], o[1] + d[1] * cj - d[2] * sj, o[2] + d[1] * sj + d[2] * cj)
M.strand([J(p) for p in ((0, 203.5, 98), (0, 200.5, 118), (0, 199.0, 134), (0, 198.8, 147))], [(7.8 * HK_, 5.4 * HK_), (6.8 * HK_, 4.6 * HK_), (6.0 * HK_, 3.8 * HK_), (4.8 * HK_, 3.0 * HK_)], 'jaw', sided(lambda e: (lambda p, n, t: mixc(BON, BONL, 0.5)) if wither(e) else (lambda p, n, t: mixc(CREAMD, CREAM, 0.6)) if HART else (lambda p, n, t: mixc(FAWNL, MOSS, 0.35))), sec=[(90, 0.9, 0), (24, 1, 1), (-30, 1, 1), (-90, 1.05, 1), (210, 1, 1), (156, 1, 1)], n=6, up=(0, 1, 0), mat=HIDE if HART else BONE, rigid=True, ends=('open', 'round'), tag='head')
M.core(Carve.tube([big(p) for p in ((0, 205, 104), (0, 203, 122), (0, 201, 142))], [(5.6 * HK_, 1.8 * HK_), (5.2 * HK_, 1.6 * HK_), (4 * HK_, 1.2 * HK_)], sides=8, rings=4, up=(0, 1, 0)), 'head', hexc(0x5a1c28), tag='head')
if not HART:
    for i in range(7):                                   # his teeth, where the lip is gone
        z = 146 - i * 5.4; y = 198.4 + (146 - z) * 0.07; x = 5.6 + 0.10 * i; a = big((x, y, z)); M.strand([a, a - V(-0.2, 2.4, -0.2) * HK_, a - V(-0.3, (5.4, 4.2, 5.0, 3.4, 4.6, 3.6, 3.0)[i], -0.5) * HK_], [1.7 * HK_, 1.3 * HK_, 0.2], 'head', BONL, sec=ngon(4, 45), n=3, mat=BONE, up=(1, 0, 0), rigid=True, tag='tooth'); b = J((x - 1.2, 201.8, z - 2)); M.strand([b, b + V(0.2, (3.6, 4.4, 3.2)[i % 3], 0.3) * HK_], [1.3 * HK_, 0.2], 'jaw', BONL, sec=ngon(4, 45), n=3, mat=BONE, up=(1, 0, 0), rigid=True, tag='tooth')

# ================================================================== the legs
LEG = [(58, 1.0, 1), (4, 1.0, 0), (-58, 0.98, 1), (238, 0.98, 1), (176, 1.0, 0), (122, 1.0, 1)]
def seg(pts, rad, bone, c, mat, n=5, up=(0, 0, 1), jag=0.02, ends=('open', 'open'), rigid=False, lit=0.0): return M.strand(pts, rad, bone, c, sec=LEG, n=n, up=up, mat=mat, jag=jag, ends=ends, tag='leg', bev=0.12, rigid=rigid, lit=lit)
def hoof(f, t, bone, e, k):                              # two toes, each a wedge; the ground at 0
    f, t = V(f), V(t); d = unit(V(t[0] - f[0], 0, t[2] - f[2])); x = cross(V(0, 1, 0), d); c0, c1 = (hexc(0x4a2e1c), hexc(0x8a6034)) if bloom(e) else (hexc(0x2a2322), hexc(0x625850)) if wither(e) else (HOOF, HOOFL)
    for q in (-1, 1): M.hull(t, 1, bone, lambda p, n, T: mixc(c0, c1, sstep(3, 12, p[1])), pts=[V(t[0], 0, t[2]) + x * q * a * k + d * b * k + V(0, y * k, 0) for a, y, b in ((0.5, 11, -9.5), (6.2, 11, -9), (6.0, 10, 1), (0.5, 10, 3), (0.6, 0, -11), (8.0, 0, -10), (7.8, 0, 4), (5.0, 0, 11), (1.4, 0, 13))], bev=0.07, mat=HORN, tag='hoof'); M.hull(f + x * q * 4.2 - d * 6.2 * k - V(0, 3.4, 0), (2.0, 3.4, 2.0), bone, c0, k=8, mat=HORN, mid=False, tag='hoof')
def legs(e, s):
    X = lambda p: V(p[0] * e, p[1], p[2]); k = 0.80 if wither(e) else 1.0; a, b, c, d = map(X, (FS, FK, FF, FT)); fu, fl, fh = ['f' + q + s for q in 'ulh']; hk = 1.0 if HART else 1.18; lo = SM(e)
    seg([a + V(-e * 3, 17, -5), a + V(-e * 1, 3, -2), lerp(a, b, 0.30), lerp(a, b, 0.65), b], [(9 * k, 13 * k), (13 * k, 18 * k), (11.6 * k, 15 * k), (9.4 * k, 11.2 * k), (7.8 * k, 9 * k)], two(fu, fl, a, b), fur(e), HIDE, n=8, ends=('round', 'open'), lit=0.4); M.hull(b + V(0, 0, 0.6), (8.4, 10, 9.2), {fu: 0.5, fl: 0.5}, shank(e), k=15, mat=lo, tag='joint', sq=0.9); q = 0.88 if wither(e) else 1.0
    seg([b, lerp(b, c, 0.35), lerp(b, c, 0.75), c], [(7.4 * q, 8 * q), (5.6 * q, 6.6 * q), (5.4 * q, 6.4 * q), (7 * q, 7.6 * q)], two(fl, fh, b, c), shank(e), lo, n=6, jag=0.05 if bloom(e) else 0.02); M.hull(c, (7.6, 7.8, 8), fh, shank(e), k=13, mat=lo, tag='joint'); seg([c, lerp(c, d, 0.5) + V(0, 1.5, 0), d + V(0, 4, -3)], [(6.6 * hk, 6.8 * hk), (6.4 * hk, 6.6 * hk), (7.2 * hk, 7.0 * hk)], fh, shank(e), lo, n=3, rigid=True); hoof(c, d, fh, e, hk)
    a, b, c, d, t = map(X, (HH, HS, HK, HF, HT)); hu, hm, hl, hh = ['h' + q + s for q in 'umlh']
    seg([a + V(-e * 3, 18, -4), a + V(-e * 1, 4, 0), lerp(a, b, 0.4), lerp(a, b, 0.8), b], [(10 * k, 15 * k), (15 * k, 23 * k), (16.4 * k, 23 * k), (14.6 * k, 18 * k), (12 * k, 14.6 * k)], two(hu, hm, a, b), fur(e), HIDE, n=7, ends=('round', 'open'), lit=0.4); seg([lerp(a, b, 0.62) + V(e * 1.5, 0, 3), b + V(0, 2, 2), lerp(b, c, 0.35), lerp(b, c, 0.75), c], [(9 * k, 12 * k), (12.6 * k, 15.4 * k), (10.8 * k, 13.4 * k), (7.0 * k, 9.0 * k), (6.6 * k, 8.4 * k)], lambda p: two(hu, hm, a, b)(p) if (V(p) - b) @ (c - b) < 0 else two(hm, hl, b, c)(p), fur(e), HIDE, n=8)
    M.hull(c, 1, {hm: 0.5, hl: 0.5}, shank(e), pts=[c + V(x * 0.94, y * 0.92, z * 0.9) for x, y, z in ((6.4, 8, 2), (-6.4, 8, 2), (7, -2, 5), (-7, -2, 5), (5.4, -9, 4), (-5.4, -9, 4), (4.6, 9, -7), (-4.6, 9, -7), (2.6, 14.5, -9.5), (-2.6, 14.5, -9.5), (6.4, -2, -5), (-6.4, -2, -5), (4.6, -9.5, -5.5), (-4.6, -9.5, -5.5), (0, 3, 8.4), (0, 4, -11))], bev=0.07, mat=lo, tag='joint')
    seg([c, lerp(c, d, 0.35), lerp(c, d, 0.75), d], [(6.6 * q, 7.6 * q), (5.6 * q, 6.8 * q), (5.6 * q, 6.8 * q), (7.2 * q, 7.8 * q)], two(hl, hh, c, d), shank(e), lo, n=6, jag=0.05 if bloom(e) else 0.02); M.hull(d, (7.6, 7.8, 8), hh, shank(e), k=13, mat=lo, tag='joint'); seg([d, lerp(d, t, 0.5) + V(0, 1.5, 0), t + V(0, 4, -3)], [(6.6 * hk, 6.8 * hk), (6.4 * hk, 6.6 * hk), (7.2 * hk, 7.0 * hk)], hh, shank(e), lo, n=3, rigid=True); hoof(d, t, hh, e, hk)
    if HART:                                             # a little feather behind each fetlock
        for p, b1 in ((X(FF), fh), (X(HF), hh)):
            for q in (-1, 0, 1): M.clump([p + V(q * 4, 4, -5), p + V(q * 5, -2, -9), p + V(q * 5, -8, -9)], 5.4, 1.6, b1, mixc(DUSK, FAWND, R.random()), up=(q * 0.4, 0.2, -1), st=3, mat=FUR, tag='hair')
legs(-1, 'L'); legs(1, 'R')
if HART:
    OUT = M.outside()
    for e, s in ((-1, 'L'), (1, 'R')):
        for x, y, z, r, b in ((30, 152, -52, 3.0, 0), (31, 148, -64, 3.4, 0), (30, 141, -74, 2.8, 0), (31, 138, -56, 3.2, 0), (32, 131, -66, 2.8, 0), (29, 158, -62, 2.6, 0), (26, 155, -42, 2.6, 1), (28, 150, -30, 3.0, 1), (30, 142, -36, 2.6, 1), (29, 152, -16, 2.8, 1), (31, 143, -20, 3.2, 1), (31, 146, -6, 2.8, 1), (32, 136, -10, 2.6, 1), (32, 134, -26, 2.8, 1), (30, 157, -4, 2.4, 1), (26, 160, 14, 2.6, 2), (32, 148, 16, 2.8, 2), (33, 154, 26, 2.4, 2)):
            h = OUT.ray(V(e * 70, y, z), V(-e, 0, 0)); h and M.dab(OUT, h[0], (r * 1.15, r * 0.9), ('hu' + s, 'chest' if z > -18 else 'pel', {'chest': 0.8, 'fu' + s: 0.2})[b], mixc(CREAM, FAWNL, 0.25), off=0.35, k=7, long=(0, 0.2, 1))
tailw = lambda p: mixw('pel', 'tail', sstep(-84, -93, p[2]))
if HART: M.lock([(0, 156, -88), (0, 154, -96), (0, 142, -102), (0, 122, -99)], [13, 17, 17, 9], 6.0, tailw, lambda p, n, t: mixc(FAWND, CREAM, sstep(3.0, 5.5, abs(p[0])) + sstep(130, 122, p[1])), up=(0, 0.3, -1), ridges=3, st=7, rigid=False, tag='tail'); M.lock([(0, 153, -89), (0, 151, -94), (0, 139, -99), (0, 121, -97)], [13, 16, 15, 8], 3.0, tailw, CREAM, up=(0, -0.3, 1), ridges=2, st=6, rigid=False, tag='tail')
else:
    for q, c in ((-1, MOSS), (-0.4, MOSSL), (0.4, ASH), (1, ASHD)): M.lock([(q * 4, 156, -88), (q * 5, 154, -96), (q * 5.6, 141, -102 - abs(q) * 1.5), (q * 4.4, 124 - 6 * R.random(), -100)], [9, 11, 10, 5], 4.6, tailw, c, up=(q * 0.4, 0.3, -1), ridges=2, st=6, rigid=False, tag='tail')

# ================================================================== his antlers: beam, brow tine, and up from there. Bones of their own: they come and go
def blossom(c, r, bone, n=(0, 1, 0), small=False):       # a full round one: petals laid over a ball from its foot up, so that it is pink from below as well, open and pale at the top
    n = unit(V(n)); u = flat(V(0.3, 0.2, 0.9), n); w = cross(n, u); c = V(c); k0 = R.uniform(0, 6); rp = lambda t: (0.52, 0.94, 1.0, 0.0)[round(t * 3)]
    M.hull(c, (r * 0.90, r * 0.82, r * 0.90), bone, mixc(PINKD, PINK, 0.45), axes=(u, n, w), k=11, mat=PLAIN, mid=False, tag='blossom', lit=0.5)
    for lay, (m, th0, th1, wd, k) in enumerate(((5, 2.15, 1.10, 1.14, 1.0), (5, 1.55, 0.58, 1.04, 0.98), (3, 1.0, 0.18, 0.86, 0.90)) if not small else ((4, 2.05, 0.95, 1.28, 1.0), (3, 1.4, 0.38, 1.16, 0.96))):
        for i in range(m):
            a = k0 + lay * 0.65 + i / m * TAU + R.uniform(-0.12, 0.12); d = u * math.cos(a) + w * math.sin(a); f = lambda t, q: c + (d * math.sin(t) + n * math.cos(t)) * r * k * q; cc = mixc(PINK, PINKL, (0.15, 0.5, 0.9)[lay] + 0.15 * R.random())
            M.clump([f(th0, 0.76), f(lerp(th0, th1, 0.4), 1.02), f(lerp(th0, th1, 0.75), 1.08), f(th1, 1.22)], r * wd, r * 0.12, bone, cc, up=lambda p, t, c=c: V(p) - c, st=4, mat=PLAIN, prof=rp, ridge=0.0, tag='blossom', dark=0.86, light=1.05, lit=0.55)
    if not small: M.hull(c + n * r * 0.86, (r * 0.2, r * 0.2, r * 0.2), bone, YOLK, k=6, mat=PLAIN, mid=False, tag='blossom')
def antler(e, bone):
    X = lambda p: big((p[0] * e, p[1], p[2]), bone); j = (lambda a: 0.0) if HART else (lambda a: R.uniform(-a, a)); k = (1.18 if wither(e) else 1.0) * HK_ * AK; mt = BARK if bloom(e) else BONE if wither(e) else HORN; base, top_ = ((BRKD, mixc(BRKL, MOSSL, 0.3)) if bloom(e) else (BONL, hexc(0x3a302c)) if wither(e) else (hexc(0x6e4c30), hexc(0xecdcb8)))
    y0, y1 = X((9, 236, 87))[1], X((9, 348, 87))[1]; cc = lambda p, n, t: mixc(base, top_, sstep(y0, y1, p[1]) if not wither(e) else sstep(lerp(y0, y1, 0.62), y1, p[1])); up = lambda p, t: V(e, 0.2, -0.4)
    B = [(9, 229, 88), (17, 247, 76), (36, 270, 66), (58, 296, 72), (70, 326, 90), (64, 350, 112)]; M.strand([X(p) for p in B], [r * k for r in (7.0, 6.4, 6.0, 5.2, 3.9, 1.6)], bone, cc, sec=ngon(6), n=13, up=up, mat=mt, jag=0.05, rigid=True, tag='antler', bev=0.15)
    M.strand([X(p) for p in [(9 + math.cos(a) * 8.0, 234.5 + math.cos(a) * -2.0, 85 + math.sin(a) * 7.6) for a in [i / 9 * TAU for i in range(9)]]], [(2.2 * k, 2.0 * k)] * 9, bone, base * 0.86, sec=ngon(4, 90, (1, 1, 0, 1)), n=11, up=lambda p, t: V(p) - X((9, 232, 85)), close=True, mat=mt, jag=0.12, rigid=True, tag='antler'); tips = [(B[-1], B[-2])]
    for i, (a, m, t, r) in enumerate((((13, 240, 82), (19, 249, 108), (22, 270, 124), 4.8), ((27, 259, 71), (38, 268, 96), (45, 290, 108), 4.4), ((46, 282, 68), (44, 306, 56), (36, 328, 58), 4.4), ((64, 310, 80), (84, 326, 84), (92, 348, 96), 3.9), ((70, 328, 92), (60, 346, 84), (52, 366, 90), 3.2))):
        q = V(j(5), j(5), j(5)); m, t = V(m) + q, V(t) + q * 1.6; snap_ = wither(e) and i == 1
        if snap_: t = lerp(m, t, 0.35)
        M.strand([X(a), X(m), X(t)], [r * k, r * 0.78 * k, (0.9 if not snap_ else r * 0.7) * k], bone, cc, sec=ngon(5), n=6 if not snap_ else 5, up=up, mat=mt, jag=0.05, rigid=True, tag='antler', ends=('open', 'cut' if snap_ else 'point'), endcol=BOND, bev=0.15); tips.append((t, m))
        if wither(e): p = lerp(V(a), m, 0.7); M.strand([X(p), X(p + V(R.uniform(-9, 9), 12, R.uniform(-10, 2))), X(p + V(R.uniform(-14, 14), 21, R.uniform(-15, 0)))], [2.4 * k, 1.7 * k, 0.4], bone, cc, sec=ngon(4), n=4, up=up, mat=mt, jag=0.1, rigid=True, tag='antler')
    if bloom(e):
        for i, (t, f) in enumerate(tips + [(B[3], B[2]), (B[2], B[1]), (B[4], B[3])]):
            d = unit(X(t) - X(f)); d = unit(d + V(0, 0.5, 0)); r = R.uniform(8.6, 11.4) * HK_; c = X(t) + d * r * 0.35; blossom(c, r, bone, d + V(R.uniform(-0.4, 0.4), 0, R.uniform(-0.4, 0.4)))
            if i < 7: o = unit(V(R.uniform(-1, 1), R.uniform(-0.5, 0.6), R.uniform(-1, 1))); blossom(c + o * r * 1.5 - d * r * 0.5, r * 0.64, bone, o + d * 0.5, True)
            for n in range(3): o = unit(V(R.uniform(-1, 1), R.uniform(-0.7, 0.4), R.uniform(-1, 1))); leaf(X(t) - d * 3, o, V(0, 1, 0) - o * o[1], R.uniform(13, 18), 6.4, bone)
antler(-1, 'antL'); antler(1, 'antR')

if not HART:
    # ================================================================== Bloom's side: moss in cushions, leaves down the crest and over the shoulder, small flowers, a vine about each leg
    def flower(p, n, r, bone):
        n = unit(V(n)); u = flat(V(0.2, 0.9, 0.3), n); w = cross(n, u); p = V(p); k = R.uniform(0, 6); c = PINK if R.random() < 0.55 else PINKL; P, N, T, Sh, Fc = [], [], [], [], []
        for i in range(5):
            a = k + i / 5 * TAU; d = u * math.cos(a) + w * math.sin(a); s = cross(n, d); m = p + n * r * 0.10; tp = p + d * r * 1.06 + n * r * 0.46; l = p + d * r * 0.62 - s * r * 0.40 + n * r * 0.34; q = p + d * r * 0.62 + s * r * 0.40 + n * r * 0.34; r_ = p + d * r * 0.62 + n * r * 0.20
            for A in (l, q): o = len(P); nn = unit(cross(tp - m, A - m)); nn = nn if nn @ n > 0 else -nn; P += [m, r_, tp, A]; N += [nn] * 4; T += [(0, 0, 0)] * 4; Sh += [0.72, 0.95, 1.08, 1.08]; Fc += [(o, o + 1, o + 3), (o + 1, o + 2, o + 3)]
        M.piece(P, N, T, M._out(P, N, Fc), c, LEAF, bone, shade=Sh, tag='flower'); M.hull(p + n * r * 0.30, (r * 0.22,) * 3, bone, YOLK, k=6, mat=PLAIN, mid=False, tag='flower')
    OUT = M.outside()
    for x, y, z, r, b in ((-20, 168, 26, (17, 13), 'chest'), (-32, 146, 32, (14, 15), 'chest'), (-24, 160, 4, (16, 12), 'chest'), (-30, 134, -6, (15, 12), 'chest'), (-20, 162, -26, (16, 11), 'pel'), (-22, 164, -58, (18, 14), 'pel'), (-31, 142, -62, (15, 17), 'huL'), (-20, 150, -84, (12, 13), 'pel'), (-30, 122, -48, (11, 13), 'huL'), (-22, 176, 40, (12, 11), 'chest'), (-29, 112, 36, (9, 11), 'fuL')):
        M.pad(OUT, (x, y, z), r, 3.8, b, lambda p, n, t: mixc(mixc(MOSS, MOSSL, 0.6 * sstep(0.0, 0.9, n[1])), MOSSD, 0.5 * sstep(-0.1, -0.7, n[1])), m=12, long=(0, 0.1, 1), hang=0.5, tufts=5, drape=22, out=(-1, 0.45, 0) if y > 155 else (-1, 0.12, 0))
        for i in range(R.choice((1, 2, 2))): a = R.uniform(0, 6); q2, n2 = OUT.near((x, y + math.sin(a) * r[1] * 0.45, z + math.cos(a) * r[0] * 0.5)); flower(q2 + n2 * 4.4, n2 + V(-0.2, 0.35, 0), R.uniform(5.2, 7.6), b)
    for i, (c, b) in enumerate((((-3, 172, 46), 'neck1'), ((-4, 184, 58), 'neck1'), ((-4, 196, 66), 'neck2'), ((-4, 208, 74), 'neck2'), ((-3, 220, 80), 'head'), ((-4, 175, 28), 'chest'), ((-5, 171, 10), 'chest'), ((-5, 163, -12), 'chest'), ((-5, 162, -34), 'pel'))):
        for n in range(4): d = unit(V(R.uniform(-1.1, -0.25), R.uniform(0.25, 0.8), R.uniform(-1, -0.4))); leaf(V(c) + V(R.uniform(-6, 0), R.uniform(-5, 0), R.uniform(-5, 5)), d, V(-0.5, 0.8, 0.4), R.uniform(16, 26), R.uniform(7, 10), b)
    for p, n, b in (((-15, 150, 66), (-0.8, 0.1, 0.6), 'neck1'), ((-18, 168, 60), (-1, 0.2, 0.2), 'neck1'), ((-15, 186, 72), (-1, 0.2, 0.3), 'neck2'), ((-10, 234, 98), (-0.6, 1, 0.3), 'head'), ((-13, 206, 82), (-1, 0.3, 0), 'neck2')): q, m = OUT.near(p); flower(q + m * 2.0, unit(V(n)) + m, R.uniform(6.5, 8.5), b)
    OUT = M.outside(); mc = lambda p, n, t: mixc(mixc(MOSS, MOSSL, 0.6 * sstep(0.0, 0.9, n[1])), MOSSD, 0.5 * sstep(-0.1, -0.7, n[1]))
    M.pad(OUT, big((-5.5, 236, 97)), (11, 6.5), 3.2, 'head', mc, m=11, long=(0, -0.3, 1), hang=0.4, tufts=4, drape=12, out=(-0.35, 1, 0.1)); M.pad(OUT, big((-6, 222, 121)), (10, 5), 2.6, 'head', mc, m=10, long=(0, -0.45, 1), hang=0.5, tufts=4, drape=12, out=(-0.6, 1, 0.25)); M.pad(OUT, big((-14, 210, 98)), (8, 7), 2.6, 'head', mc, m=10, long=(0, 0, 1), hang=0.8, tufts=5, drape=12, out=(-1, 0.1, 0))
    for p, d, L in (((-9, 233, 92), (-0.9, 0.5, -0.5), 17), ((-8, 235, 96), (-0.7, 0.8, -0.2), 15), ((-11, 230, 90), (-1, 0.15, -0.6), 18), ((-10, 208, 112), (-0.6, -0.5, -0.8), 13), ((-10, 212, 106), (-0.8, -0.2, -0.9), 14), ((-9, 216, 118), (-0.7, 0.1, -0.8), 12), ((-7, 215, 132), (-0.6, 0.35, -0.8), 11)): leaf(big(p), d, V(-0.4, 0.8, 0.3), L * 1.1, 7.4, 'head')
    flower(big((-9.5, 236.5, 101)), (-0.5, 1, 0.5), 9.5, 'head'); flower(big((-12.4, 212.5, 112)), (-1, 0.2, 0.3), 6.6, 'head'); flower(big((-6.5, 222.5, 126)), (-0.6, 1, 0.3), 5.8, 'head')
    for A, B, b, r in ((FS, FK, 'fuL', 14), (FK, FF, 'flL', 7.2), (HS, HK, 'hmL', 12), (HK, HF, 'hlL', 7.6)):
        A, B = V(-A[0], A[1], A[2]), V(-B[0], B[1], B[2]); X_ = Axis([A, B], [r, r], n=12); P = X_.wind(R.uniform(0, 6), 1.5, 0.22, 0.96, n=9, lift=0.5); M.strand(P, [1.5] * 8 + [0.8], b, mixc(MOSSD, LEAFC, 0.5), sec=ngon(4), n=11, up=X_.out, mat=ROOT, rigid=True, tag='vine', ends=('point', 'point'))
        for i in (2, 4, 6, 8): o = X_.out(P[i]); leaf(P[i], o + V(0, 0.5, 0) + flat(V(R.uniform(-1, 1), 0, R.uniform(-1, 1)), o) * 0.6, V(0, 1, 0) + o * 0.2, R.uniform(9, 13), 5.4, b)
    # ================================================================== Wither's: a knuckled spine, dead branches out of the shoulder and the hip, thorny roots about the legs
    for i in range(13):
        z = 36 - i * 10.0; t, _, w = at(z); L = 6.5 + 8 * math.sin(i / 12 * math.pi) + R.uniform(-1, 2); b = 'chest' if z > -18 else 'pel'; M.hull((2.6, t + 1.2, z), (4.2, 3.6, 4.4), b, bone_(), k=11, mat=BONE, tag='spine', hide=lambda n, p: n[1] < -0.5); M.strand([(2.4, t + 2.5, z), (3.0, t + 2 + L * 0.6, z - L * 0.35), (3.4, t + 2 + L, z - L * 0.95)], [(1.8, 2.8), (1.4, 2.0), 0.3], b, bone_(), sec=ngon(4, 45), n=4, up=(0, 0.4, -1), mat=BONE, rigid=True, tag='spine')
    for c, b in (((3, 172, 40), 'neck1'), ((3, 184, 55), 'neck1'), ((3, 197, 63), 'neck2'), ((3, 209, 73), 'neck2')): c = V(c); M.strand([c, c + V(1, 6, -5), c + V(2, 12, -12)], [(1.8, 2.6), (1.3, 1.8), 0.3], b, bone_(), sec=ngon(4, 45), n=4, up=(0, 0.4, -1), mat=BONE, rigid=True, tag='spine')
    TWIG, TWIGL = H(0x5c4e48, 0x85766a)
    def bough(P, r, b, n=3):
        P = [V(p) for p in P]; M.strand(P, [r, r * 0.8, r * 0.55, 0.5], b, mixc(TWIG, TWIGL, 0.4), sec=ngon(5), n=7, mat=BARK, jag=0.09, rigid=True, tag='bough')
        for i in range(n): a = lerp(P[1], P[2], i / max(1, n - 1)); d = unit(V(R.uniform(0.2, 1), R.uniform(0.2, 1), R.uniform(-1, 0.4))); M.strand([a, a + d * 9, a + d * 17 + V(0, 5, 0)], [r * 0.5, r * 0.36, 0.3], b, TWIGL, sec=ngon(4), n=4, mat=BARK, jag=0.1, rigid=True, tag='bough')
    bough([(24, 148, 30), (38, 164, 22), (46, 182, 6), (54, 202, 2)], 4.2, 'chest', 4); bough([(18, 160, 6), (30, 178, -2), (34, 196, -18), (32, 210, -30)], 3.4, 'chest', 3); bough([(24, 146, -66), (38, 160, -74), (46, 176, -90), (52, 190, -94)], 3.8, 'pel', 4); bough([(12, 192, 62), (26, 202, 56), (34, 216, 44), (36, 230, 40)], 3, 'neck2', 3)
    for A, B, b, r in ((FK, FF, 'flR', 6.6), (HK, HF, 'hlR', 7.0), (FS, FK, 'fuR', 11.5)):
        X_ = Axis([V(A), V(B)], [r, r], n=12); P = X_.wind(R.uniform(0, 6), 1.3, 0.08, 0.95, n=9, lift=0.3); M.strand(P, [1.6] * 8 + [0.6], b, TWIG, sec=ngon(4), n=11, up=X_.out, mat=ROOT, rigid=True, tag='vine', ends=('point', 'point'))
        for i in (2, 4, 6): o = X_.out(P[i]); M.strand([P[i], V(P[i]) + o * 5.5 + V(0, 1.5, 0)], [1.1, 0.15], b, TWIGL, sec=ngon(3), n=3, mat=HORN, rigid=True, tag='vine')
    # ================================================================== and the roots that hold the two of them together, right over the top and down his front
    SK = M.outside()
    def stitch(p, n, along, b, w=8.0): p, n, along = V(p), unit(V(n)), unit(V(along)); x = V(1, 0, 0); M.strand([p - x * w - n * 2.6 + along * 2, p - x * w * 0.5 + n * 1.8 + along, p + n * 2.6, p + x * w * 0.5 + n * 1.8 - along, p + x * w - n * 2.6 - along * 2], [1.4, 2.2, 2.4, 2.2, 1.4], b, mixc(BRKD, BRK, R.random()), sec=ngon(5, 90, (1, 1, 0, 0, 1)), n=7, up=tuple(n), mat=ROOT, rigid=True, tag='stitch')
    for z in (28, 8, -12, -30, -48, -66, -82): t = at(z)[0]; stitch((0, t, z), (0, 1, 0), (0, 0, 1), 'chest' if z > -18 else 'pel', 8.5)
    for y, z, b in ((108, 70, 'chest'), (123, 80, 'chest'), (138, 86, 'chest'), (154, 90, 'neck1'), (170, 93, 'neck1')): h = SK.ray(V(0, y, z + 13), V(0, 0, -1), 30); stitch(h[0] if h else (0, y, z), (0, -0.25, 1), (0, 1, 0.3), b, 7)
    for (y, z), n, b in (((233, 97), (0, 1, 0.2), 'head'), ((226.4, 112), (0, 1, 0.6), 'head'), ((219, 126), (0, 1, 0.5), 'head'), ((213.6, 141), (0, 1, 0.4), 'head')): stitch(big((0, y, z)), n, (0, -0.4, 1), b, 6.5)
    for (y, z), b in (((206, 66), 'neck2'), ((190, 53), 'neck1')): q, n = NS.near((0, y + 6, z - 8)); stitch(q, n, (0, 0.8, 0.6), b, 7)
print(f'[{time.time() - T0:.0f}s] built'); d = M.finish(reach=38, ground=0.0); print(f'[{time.time() - T0:.0f}s] shaded, {d} hidden triangles left out'); M.report()
M.export(os.path.join(os.path.dirname(os.path.abspath(__file__)), f'../../public/beh_{NAME}.json'), {k: list(v) for k, v in dict(pel=PEL, che=CHE, n1=N1, n2=N2, hd=HD, jw=big(JW), aL=big((-9, 231, 87)), aR=big((9, 231, 87)), eye=big((13.2, 220.5, 104)), muz=big((0, 204, 150)), tl=TL, fs=FS, fk=FK, ff=FF, ft=FT, hh=HH, hs=HS, hk=HK, hf=HF, ht=HT).items()})
