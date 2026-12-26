# The Graft Sisters (NOTES 470, 489), carved, not kneaded (carve.py). WHO=bloom or WHO=wither: one boned skin each.
#   Bloom   round and heavy: a china doll's face asleep in the middle of a great peony, a gown of petals, arms like boughs, thorns for nails.
#   Wither  long and thin: a mask broken in pieces with nothing behind the eyes, ribs you can see the gold through, a crinoline of bone under
#           torn strips of bark, a high collar of twigs and cobweb, dead branches.
# Each has the wound down her back where the other was. Their legs are not here: they are roots, and the game walks them (src/graft_body.js,
# which has the same joints as this; K.leg in src/props_graft.js). In tenths of the game's units: x right, y up, z ahead, the ground at 0.
import math, sys, os, time
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import numpy as np
from carve import *

T0 = time.time(); WHO = os.environ.get('WHO', 'bloom'); BL = WHO == 'bloom'
BONES = ['hip', 'waist', 'chest', 'neck', 'head', 'jaw', 'crown', 'hairL', 'hairR', 'uaL', 'faL', 'haL', 'fgL', 'ftL', 'thL', 'uaR', 'faR', 'haR', 'fgR', 'ftR', 'thR', 'skF', 'skB', 'skL', 'skR']
J = dict(hip=(0, 100, 0), waist=(0, 122, 0), chest=(0, 146, 1), neck=(0, 176, 3), head=(0, 196, 7), jaw=(0, 195.5, 11), crown=(0, 222, -2), hair=(17, 206, -4), sh=(33, 166, 1), el=(54, 131, 6), wr=(64, 93, 22), kn=(69, 67, 31)) if BL else \
    dict(hip=(0, 106, 0), waist=(0, 130, -2), chest=(0, 160, 0), neck=(0, 192, 2), head=(0, 222, 8), jaw=(0, 224, 13), crown=(0, 250, 0), hair=(10, 238, -4), sh=(32, 184, 0), el=(59, 137, 6), wr=(70, 83, 22), kn=(75, 58, 31))
JR = 0.42 if BL else 0.36                                 # her mouth stands open in the bind
M = Carve(WHO, BONES, grain=1.7 if BL else 1.5, unit=10, seed=12 if BL else 41); R = M.R; SD = ((-1, 'L'), (1, 'R')); H = lambda *a: [hexc(h) for h in a]
P_ = lambda k, e=1: V(J[k][0] * e, J[k][1], J[k][2])
def mixw(a, b, t): return {b: 1.0} if t >= 0.999 else {a: 1.0} if t <= 0.001 else {a: 1 - t, b: t}
def torso(p):
    a = sstep(J['hip'][1] + 4, J['waist'][1] + 2, p[1]); b = sstep(J['waist'][1] + 4, J['chest'][1] - 2, p[1]); return {k: w for k, w in (('hip', 1 - a), ('waist', a * (1 - b)), ('chest', a * b)) if w > 0.001}
def skirt(p, y0=None):                                    # the gown: more and more its own as it goes down, a quarter to each side
    y0 = y0 or J['hip'][1] + 6; k = sstep(y0, y0 - 40, p[1]); a = math.atan2(p[0], p[2]); w = {'skF': max(0, math.cos(a)) ** 2, 'skB': max(0, -math.cos(a)) ** 2, 'skR': max(0, math.sin(a)) ** 2, 'skL': max(0, -math.sin(a)) ** 2}
    return {q: x for q, x in {'hip': 1 - k, **{q: x * k for q, x in w.items()}}.items() if x > 0.004}
def neck_(p):
    a, b = (sstep(168, 178, p[1]), sstep(187, 197, p[1])) if BL else (sstep(186, 196, p[1]), sstep(212, 224, p[1])); return {k: w for k, w in (('chest', 1 - a), ('neck', a * (1 - b)), ('head', a * b)) if w > 0.001}
def TJ(p): p = V(p) - V(J['jaw']); c, s = math.cos(JR), math.sin(JR); return V(J['jaw']) + V(p[0], p[1] * c - p[2] * s, p[1] * s + p[2] * c)      # a point of the jaw, shut, as it stands open
def one(a, b, lo=0.0, hi=1.0): c = mixc(a, b, R.uniform(lo, hi)); return c      # every piece a shade of its own
def frame_(p, d):                                         # two directions across d
    d = unit(V(d)); u = V(0, 1, 0) if abs(d[1]) < 0.9 else V(1, 0, 0); x = unit(cross(u, d)); return x, cross(d, x)
def ring_(p, d, r, n, ph=0.0): x, y = frame_(p, d); return [V(p) + (x * math.cos(ph + i / n * TAU) + y * math.sin(ph + i / n * TAU)) * r for i in range(n)]
def fingers(e):                                           # the hand as the game bends it: palm frame, four fingers, a thumb
    a, b, c, k = [P_(q, e) for q in ('sh', 'el', 'wr', 'kn')]; D = unit(k - c); X = V(0, 0, 1); X = unit(X - D * float(X @ D)); N_ = cross(D, X) * e; L1, L2 = (18, 19) if BL else (25, 28); F = []
    for i in range(4):
        u = (i - 1.5) / 1.5; root = k + X * u * (10.6 if BL else 8.2) - D * (2 + 2.4 * abs(u)); dd = unit(D + X * u * 0.24 - N_ * 0.1); m = root + dd * L1 * (1 - 0.08 * abs(u)); d2 = unit(dd - N_ * 0.42); F.append((root, m, m + d2 * L2 * (1 - 0.12 * abs(u)), dd, d2))
    root = lerp(c, k, 0.3) + X * (11 if BL else 8) - N_ * 2; dd = unit(D * 0.62 + X * 0.8 - N_ * 0.35); m = root + dd * L1 * 0.8; d2 = unit(dd + D * 0.7); return a, b, c, k, D, X, N_, F, (root, m, m + d2 * L2 * 0.7, dd, d2)
OCT = ngon(8); PENT = ngon(5, 90); SIX = ngon(6, 90); QUAD = ngon(4, 45); TRI3 = ngon(3, 90)
def twig(P, r, bone, col, sec=PENT, n=None, mat=BARK, ends=('open', 'point'), rigid=False, tag='twig', bev=0.0, **k): return M.strand([tuple(p) for p in P], r, bone, col, sec=sec, n=n or 2 * len(P), mat=mat, ends=ends, rigid=rigid, tag=tag, bev=bev, **k)      # (thin: no bevels, the edges are drawn by the shader)
def poly(pts, bone, col, **k): P = np.array([V(p) for p in pts]); return M.hull(P.mean(0), (P.max(0) - P.min(0)) / 2, bone, col, pts=[tuple(p) for p in P], **k)      # flat faces through given points
GOLD0, GOLD1, RT, RTL = H(0xc46a10, 0xffc850, 0x4e3220, 0x7c5634)

# ---------------------------------------------------------------- the wound down her back, where her sister was: amber in it, and the torn ends of roots that went across
def wound(y0, y1, z0, z1, z2, r):
    zt = lambda t: z0 * (1 - t) ** 2 + 2 * z1 * t * (1 - t) + z2 * t * t
    for i in range(9): t = (i + 0.5) / 9; M.hull((R.uniform(-1, 1) * r * 0.22, y0 + (y1 - y0) * t, zt(t)), (r * R.uniform(0.62, 0.86), (y1 - y0) / 13, r * 0.8), torso, one(GOLD0, GOLD1, 0.25, 1.0), k=9, bev=0, mat=PLAIN, tag='wound', light=1.2, lit=0.8)
    for i in range(9):
        t = (i + 0.3) / 9; y = y0 + (y1 - y0) * t; z = zt(t)
        for e in (-1, 1): a = V(e * (r + 4.6), y + R.uniform(-2, 2), z + 4); L = R.uniform(0.8, 1.35); twig([a + V(e * 3, -1, 6), a, a + V(-e * 5.4, 1, -6.5) * L, a + V(-e * 8.5 * R.uniform(0.7, 1.2), 3.4, -13 * L)], [2.9, 2.7, 1.9, 0.5], torso, one(RT, RTL), rigid=True, tag='wound', mat=ROOT, sec=QUAD, n=5)

if not BL:
    # ================================================================== WITHER
    BO, BOL, BOD, STAIN = H(0xd9ccae, 0xf3ead2, 0x8c7d62, 0x6e6248); HIDEC, HIDEL, SIN, SINL, KN, KNL = H(0x4c4238, 0x76695a, 0x5e4c3e, 0x8e7a62, 0x3e342c, 0x6e6050); TW, TWL, TWD = H(0x564a40, 0x8c7e6c, 0x352d28); WEB, WEBL = H(0xb8b4aa, 0xe4e0d4); HAIR_, HAIRL, HAIRD = H(0x9a968a, 0xccc8ba, 0x605e52)
    BKS, BKL, BKD, BKE, MO, MOL, MOD, DARK, CLAW, CLAWT, TOOTH = H(0x7c7060, 0xaa9c86, 0x4e463c, 0x4c4a28, 0x6c7444, 0x9aa468, 0x444a26, 0x15100e, 0x2a2420, 0x8a7a64, 0xf2e8d0)
    def bone(lo=0.0, hi=0.8):                             # pale on top, stained where it looks down
        c = one(BO, BOL, lo, hi); return lambda p, n, t: mixc(c, BOD, 0.62 * sstep(0.1, -0.75, n[1]))
    def lbone(a, b, r0, rm, r1, bn, c=None, sec=None, n=7, flat_=1.0, up=(0, 0, 1), rigid=True, mid=0.5, ends=('round', 'round'), bow=(0, 0, 0), tag='bone', bev=0.0, **k):      # a long bone: knuckled at both ends, thin in the middle
        a, b = V(a), V(b); bow = V(bow); at_ = lambda t: tuple(lerp(a, b, t) + bow * 4 * t * (1 - t)); rr = [r0 * 0.86, r0, lerp(r0, rm, 0.8), rm, lerp(r1, rm, 0.8), r1, r1 * 0.86]
        return M.strand([at_(t) for t in (0, 0.07, 0.24, mid, 0.78, 0.94, 1)], [(q, q * flat_) for q in rr], bn, bone() if c is None else c, sec=sec or SIX, n=n, up=up, mat=BONE, ends=ends, rigid=rigid, tag=tag, bev=bev, **k)
    # ---- hips: a knot of dead root that her legs grow out of, a pelvis on it with two wings
    KS = M.tube([(0, 106, -1), (0, 92, -1), (0, 78, -1), (0, 62, 0), (0, 48, 0)], [8, 12.5, 14.5, 12.5, 5], 12, 9); M.core(KS, 'hip', KN * 0.75, tag='knot', lit=0.2)
    for i in range(11): a = i / 11 * TAU + 0.2; tw = R.uniform(0.7, 1.5) * (1 if i % 2 else -1); twig([(math.sin(a + tw * t) * r, y, math.cos(a + tw * t) * r - 1) for t, y, r in ((0, 104, 7.5), (0.25, 92, 12.6), (0.5, 77, 15.2), (0.75, 62, 13.4), (1, 46, 5))], [2.4, 3.8, 4.4, 3.8, 1.2], 'hip', one(KN, KNL), sec=PENT, n=7, up=lambda p, t: (p[0], 0.01, p[2]), rigid=True, tag='knot')
    for e in (-1, 1):
        q = lambda *p: [(e * x, y, z) for x, y, z in p]
        poly(q((3, 98, -9), (4, 109, -9), (15, 118, -7), (24, 117, -1), (25, 111, 3), (18, 101, 6), (9, 95, 5), (6, 101, -2)), 'hip', bone(), mat=BONE, tag='pelvis', bev=0.07); poly(q((1.5, 95, 9), (2, 100, 11), (10, 104, 9), (17, 102, 6), (15, 97, 5), (6, 92, 7)), 'hip', bone(), mat=BONE, tag='pelvis', bev=0.07)
        M.hull((e * 15, 97, 3), (5.6, 5.6, 5.6), 'hip', bone(), k=14, mat=BONE, tag='pelvis')
    # ---- a spine, and nothing in front of it but a few sinews
    for i in range(8):
        t = i / 7; y = 108 + 42 * t; z = -5 - 3 * math.sin(t * 3); M.hull((0, y, z), (5.4 - 0.5 * t, 2.7, 4.8), torso, bone(), k=11, sq=0.7, bev=0, mat=BONE, tag='spine')
        for e in (-1, 1): twig([(e * 3.5, y, z - 0.5), (e * 8.2, y + 1.6, z - 2.2)], [2.0, 1.2], torso, bone(), mat=BONE, rigid=True, tag='spine', n=3, ends=('open', 'round'))
    for e in (-1, 1):
        twig([(e * 9, 107, 4), (e * 5.6, 124, 2.4), (e * 7.6, 140, 5), (e * 5, 151, 10)], [2.6, 1.7, 1.8, 2.4], torso, one(SIN, SINL), mat=ROOT, tag='sinew', n=9); twig([(e * 13, 110, -3), (e * 8.6, 128, -5), (e * 11.5, 147, -4)], [2.4, 1.6, 2.2], torso, one(SIN, SINL), mat=ROOT, tag='sinew', n=8); twig([(e * 5, 109, 7), (-e * 1.5, 127, 3.4), (-e * 6, 146, 9)], [1.3, 1.0, 1.4], torso, one(SIN, SINL), mat=ROOT, tag='sinew', n=8)
    # ---- ribs, a breastbone, collar bones, shoulder blades. What is inside them is the game's to light
    RIB = [(-14, 1.05, 1), (52, 0.94, 1), (128, 0.94, 1), (194, 1.05, 1), (270, 0.8, 0)]
    for i in range(5):
        y = 145 + i * 7.6; w = 15.5 + 4.6 * math.sin((i + 1) / 6 * math.pi); z = 10.5 + 5 * math.sin((i + 1.4) / 6 * math.pi)
        for e in (-1, 1):
            br = (i == 1 and e > 0) or (i == 3 and e < 0); PT = [(e * 2.4, y + 5, -9.5), (e * w * 0.8, y + 5.6, -7), (e * w, y + 2, 1), (e * w * 0.72, y - 1.6, z * 0.86), (e * 2.0, y + 0.4, z + 2.4)]
            if br: PT = PT[:4]; PT[3] = tuple(lerp(V(PT[2]), V(PT[3]), 0.55))      # one on each side is broken off short
            M.strand(PT, [(2.5, 1.7)] * (len(PT) - 1) + [(2.1, 1.4)], 'chest', bone(), sec=RIB, n=9 if not br else 6, up=lambda p, t: (p[0], 0.0, p[2] * 1.2 + 0.001), mat=BONE, rigid=True, tag='rib', ends=('open', 'cut' if br else 'round'), endcol=BOD)
    for k, (y, w, h) in enumerate(((152, 3.0, 6.4), (163.5, 3.6, 6.6), (175, 5.0, 6.4))): M.hull((0, y, 13.4 + 2.2 * math.sin(k * 1.4)), (w, h, 2.5), 'chest', bone(0.3, 1), k=13, sq=0.8, mat=BONE, tag='rib')
    for e in (-1, 1):
        lbone((e * 3, 181, 10.5), (e * 28, 187.5, 3), 3.2, 2.0, 3.1, 'chest', bow=(0, 1.6, 2.6), bev=0.16, tag='rib'); M.hull((e * 12.5, 166, -9), (6.4, 17, 2.8), 'chest', one(HIDEC, HIDEL), k=15, mat=BARK, tag='back'); M.hull((e * 19, 172, -5.5), (4, 10, 2.4), 'chest', one(HIDEC, HIDEL), k=13, mat=BARK, tag='back')
        poly([(e * x, y, z) for x, y, z in ((9, 183, -11), (24, 187, -8), (27, 181, -7), (18, 162, -13.5), (12.5, 154, -13), (9.5, 168, -13.5), (15, 172, -10.5), (17, 178, -14.5))], 'chest', bone(0.2, 0.9), mat=BONE, tag='blade', bev=0.07)
        twig([(e * 2, 182, -3), (e * 14, 187, -4), (e * 27, 187, -3), (e * 34, 183, -1)], [4.4, 5.0, 4.6, 3.4], 'chest', one(HIDEC, HIDEL), sec=HEX, up=(0, 1, 0), n=7, rigid=True, tag='back', ends=('open', 'round'))
    # ---- her neck: bones, one over the other, with cords drawn tight beside them
    M.core(M.tube([(0, 182, -1), (0, 199, 1), (0, 214, 5), (0, 228, 5)], [4, 3.2, 3.2, 5], 8, 7), neck_, HIDEC * 0.7, tag='neck', lit=0.2)
    for i in range(6): t = i / 5; M.hull((0, 187 + 31 * t, -0.5 + 6 * t), (5.2 - 0.6 * t, 2.2, 4.7), neck_, bone(), k=11, sq=0.75, bev=0, mat=BONE, tag='neck')
    for e in (-1, 1): twig([(e * 6.6, 185, 7.5), (e * 4.8, 202, 7.6), (e * 6.6, 220, 6)], [1.9, 1.3, 1.8], neck_, one(SIN, SINL), mat=ROOT, tag='sinew', n=8); twig([(e * 8.4, 186, 0), (e * 5.8, 203, 2), (e * 8.4, 222, 2)], [1.7, 1.2, 1.7], neck_, one(SIN, SINL), mat=ROOT, tag='sinew', n=8)
    # ---- the mask: long, high in the cheek; it has broken in pieces, and what is behind them is dark
    M.hull((0, 244, -0.6), (13.4, 16, 13), 'head', bone(0.1, 0.5), k=26, bev=0, mat=BONE, tag='head', jit=0.08); M.hull((0, 240, 5.6), (12.0, 18.5, 11.4), 'head', DARK, k=20, bev=0, mat=PLAIN, tag='head', lit=0.3)
    zm = lambda x, y: 4.4 + 15.6 * math.sqrt(max(0.05, 1 - (x / 15.2) ** 2 - ((y - 241) / 25) ** 2))
    def tile(pts, up_=0.0, T=2.6, dome=0.9, ridge=None, bn='head', c=None, tj=False, bev=0.7, **k):
        f = TJ if tj else V; q = [f((x, y, zm(x, y) + up_)) for x, y in pts]; cx, cy = [sum(p[i] for p in pts) / len(pts) for i in (0, 1)]; n = unit(V(cx * 0.95, (cy - 241) * 0.36, 11)); n = unit(TJ(V(J['jaw']) + n) - V(J['jaw'])) if tj else n
        return M.shard(q, n, T, bn, bone(0.45, 1.0) if c is None else c, bev=bev, dome=dome, ridge=[f((x, y, zm(x, y) + up_ + h)) for x, y, h in ridge] if ridge else None, tag='mask', lit=0.45, **k)
    tile([(-8.2, 254.4), (-5.4, 261.4), (0.4, 264), (6, 261.2), (8.7, 253.4), (4.8, 250), (0, 251.4), (-4.6, 250.2)], dome=1.4)
    for e in (-1, 1):
        m = lambda L: [(e * x, y) for x, y in L]; rg = lambda L: [(e * x, y, h) for x, y, h in L]
        tile(m([(0.8, 250.6), (5, 249.2), (9.2, 252.6), (14.0, 247.4), (13.2, 243.2), (8.0, 246.2), (2.4, 243.8)]), 1.6, T=4.2, ridge=rg([(3, 247.6, 1.6), (8.4, 249.4, 2.0), (13, 245.8, 0.8)]))            # the brow
        if e > 0: tile(m([(9.6, 253.6), (6.8, 260.9), (11.2, 256.6), (14.0, 249.4)]), dome=0.7)
        else: tile(m([(9.4, 254.2), (7.4, 259.6), (10.4, 257), (11.8, 253.2)]), -0.6, dome=0.4)                                                                                                             # a piece of that temple is lost
        tile(m([(14.2, 241.6), (14.6, 237), (12.2, 230.6), (7.6, 228.8), (3.7, 231), (3.6, 234.4), (6.8, 233.6), (10.8, 235.8)]), 1.2, T=4.0, ridge=rg([(5, 232.4, 0.8), (10.2, 233, 2.0), (13.4, 237.6, 1.0)]))      # the cheekbone
    tile([(0, 249.8), (-2.0, 245), (-1.5, 238.6), (-2.9, 234.4), (0, 232.4), (2.9, 234.4), (1.5, 238.6), (2.0, 245)], 1.2, T=4.4, ridge=[(0, 246, 1.0), (0, 240, 2.2), (0, 235.4, 2.8)])                                    # the nose
    tile([(-9.6, 228.6), (-3.6, 230.4), (0, 231.4), (3.6, 230.4), (9.6, 228.6), (9.2, 224.8), (4.6, 226.6), (0, 226.0), (-4.4, 226.8), (-9.2, 224.8)], 0.2, T=3.4, dome=1.2)                                                # over the mouth
    for e in (-1, 1):
        M.hull((e * 6.7, 239.6, 12.8), (5.9, 5.9, 4), 'head', DARK, k=12, bev=0, mat=PLAIN, tag='head', lit=0.3)
        for x, L in ((5.6, 7.5), (8.6, 5.2)): twig([(e * x, 235.6, zm(x, 235.6) + 2.2), (e * (x + 0.2), 235.4 - L * 0.5, zm(x, 235.4 - L * 0.5) + 2.9), (e * (x + 0.5), 235.2 - L, zm(x, 235.2 - L) + 1.8)], [0.75, 0.8, 0.3], 'head', BKE * 0.55, sec=TRI3, n=4, mat=PLAIN, rigid=True, tag='tears', lit=0.5)      # what has run down out of her eyes
    # her jaw
    M.strand([tuple(TJ(p)) for p in ((-10.4, 230, 2), (-9.8, 222.6, 9), (-5.4, 219.4, 15.4), (0, 218.6, 17.6), (5.4, 219.4, 15.4), (9.8, 222.6, 9), (10.4, 230, 2))], [(2.4, 1.8), (3.2, 2.2), (3.8, 2.4), (4.2, 2.6), (3.8, 2.4), (3.2, 2.2), (2.4, 1.8)], 'jaw', bone(0.4, 0.9), sec=[(20, 1.05, 1), (90, 0.9, 1), (160, 1.05, 1), (214, 0.9, 1), (326, 0.9, 1)], n=13, up=lambda p, t: (p[0], -1.0, p[2] - 4), mat=BONE, rigid=True, tag='mask', ends=('round', 'round'), lit=0.4)
    M.hull(TJ((0, 215, 17.6)), (3.6, 4.2, 2.8), 'jaw', bone(0.5, 1), k=13, mat=BONE, tag='mask', lit=0.4); M.hull(TJ((0, 222.5, 8)), (8.4, 2.2, 7.4), 'jaw', DARK, k=10, bev=0, mat=PLAIN, tag='head', lit=0.3)
    for i in range(8):
        u = (i - 3.5) / 3.5; L = 5.2 + 2.0 * math.sin(i * 2.4); a = V(u * 7.6, 227.4, 19.6 - 4.6 * u * u); twig([a, a + V(0, -L * 0.6, 0.2), a + V(0, -L, -0.4)], [1.15, 0.95, 0.2], 'head', TOOTH, sec=QUAD, n=3, mat=BONE, rigid=True, tag='teeth', lit=0.6)
        if i % 3 != 1: L = 4.6 + 1.6 * math.cos(i * 1.9); a = V(u * 6.8, 221.4, 17.8 - 4.4 * u * u); twig([TJ(a), TJ(a + V(0, L * 0.6, 0.2)), TJ(a + V(0, L, -0.3))], [1.05, 0.9, 0.2], 'jaw', TOOTH, sec=QUAD, n=3, mat=BONE, rigid=True, tag='teeth', lit=0.6)
    for i in range(6): u = (i - 2.5) / 2.5; a = V(u * 8.6, 229.4, zm(u * 8.6, 229.4) + 1.6); twig([a, a + V(u * 0.6, -3.4, 1.5), a + V(u * 1.2, -7.5 - R.uniform(0, 4), 0.2)], [0.75, 0.62, 0.25], 'head', one(RT, RTL), sec=TRI3, n=4, rigid=True, tag='stitch', lit=0.4)      # threads of the old stitches
    wound(116, 188, -13, -13, -8, 5.6)
    # ---- her arms: a bone, then two side by side, dead root wound about them, rags of bark; a hand of bones
    for e, s in SD:
        a, b, c, k, D, X, N_, F, TH = fingers(e); ua, fa, ha, fg, ft, th = [q + s for q in ('ua', 'fa', 'ha', 'fg', 'ft', 'th')]; d = unit(b - a); f = unit(c - b); side = unit(cross(f, N_)); L_ = float(np.linalg.norm(b - a)); L2_ = float(np.linalg.norm(c - b))
        M.hull(a, (8.2, 7.8, 7.6), ua, bone(), k=18, mat=BONE, tag='arm'); lbone(a + d * 3, b - d * 1.5, 6.0, 4.1, 5.8, ua, bow=(e * 1.2, 0, -1.5), n=7, tag='arm', bev=0.16)
        M.hull(b, (6.6, 6.0, 6.6), fa, bone(), k=16, mat=BONE, tag='arm'); twig([b + V(e * 2, 1, -3), b + V(e * 6, 3, -12), b + V(e * 9, 7, -23)], [3.6, 2.6, 0.5], fa, lambda p, n, t: mixc(BOD, BOL, sstep(-6, -24, p[2])), mat=HORN, n=5, rigid=True, tag='arm')
        for q in (-1, 1): o = side * 3.3 * q; lbone(b + o * 0.9 + f * 2, c + o * 0.8 - f * 1, 3.6, 2.2, 3.3, fa, bow=o * 0.35, tag='arm', bev=0.14)
        AX = Axis([a, lerp(a, b, 0.33), lerp(a, b, 0.67), b], [6.0, 4.8, 4.8, 6.0]); AX2 = Axis([b, lerp(b, c, 0.33), lerp(b, c, 0.67), c], [6.4, 5.8, 5.6, 5.2])
        for q, (ax, bn) in enumerate(((AX, ua), (AX, ua), (AX2, fa))): twig(ax.wind(R.uniform(0, TAU), (1.6, -1.2, 1.8)[q], 0.02, 0.96, n=10, lift=0.9), [1.9] + [1.8] * 8 + [0.6], bn, one(RT, RTL), sec=TRI3, n=12, mat=ROOT, rigid=True, tag='vine', up=ax.out)
        # rags of bark still on it
        for (ax, bn, n_) in ((AX, ua, 4), (AX2, fa, 4)):
            S_ = ax.surf(9, 6)
            for i in range(n_): t = 0.12 + 0.62 * i / n_ + R.uniform(0, 0.08); g = R.uniform(0, TAU); p = V(ax.on(t, g, 1.6)); M.plate(S_, p, d if bn == ua else f, R.uniform(15, 21), R.uniform(6.5, 8.5), 1.5, bn, one(BKD, BKS), mat=BARK, st=4, ridge=R.uniform(-0.2, 0.2), tuck=0.5, jag=0.16, split=0.3, curl=0.6, bev=0.45, tag='rag')
        # the hand
        M.hull(c + D * 1.5, (5.8, 5.4, 4.6), ha, bone(), k=13, mat=BONE, tag='hand', axes=(X, D, N_)); M.hull(lerp(c, k, 0.52), (9.4, 11.6, 2.6), ha, one(HIDEC, KN), k=14, mat=BARK, tag='hand', axes=(X, D, N_))
        for i, (r0, m, tp, dd, d2) in enumerate(F):
            u = (i - 1.5) / 1.5; lbone(c + X * u * 4.2 + D * 3 + N_ * 1.6, r0 + N_ * 0.8, 2.6, 1.7, 2.7, ha, n=5, tag='hand', up=N_, sec=PENT); M.hull(r0, (3.1, 3.1, 3.1), fg, bone(0.4, 1), k=10, bev=0, mat=BONE, tag='hand'); dk = lambda t: mixc(BO, CLAWT, t)
            lbone(r0 + dd * 1.5, m - dd * 1, 2.6, 1.75, 2.5, fg, c=dk(0.35), n=5, tag='finger', up=N_, sec=PENT); M.hull(m, (2.9, 2.9, 2.9), ft, dk(0.45), k=9, bev=0, mat=BONE, tag='finger'); lbone(m + d2 * 1.4, tp - d2 * 0.5, 2.3, 1.55, 2.2, ft, c=dk(0.75), n=5, tag='finger', up=N_, sec=PENT)
            twig([tp - d2 * 2.5, tp + d2 * 5 - N_ * 0.6, tp + d2 * 13 - N_ * 4.6], [2.5, 1.9, 0.25], ft, lambda p, n, t: CLAW, sec=[(0, 1, 1), (90, 1.1, 1), (180, 1, 1), (270, 0.7, 0)], up=N_, n=5, mat=HORN, rigid=True, tag='claw')
        r0, m, tp, dd, d2 = TH; lbone(c + X * 4 + D * 3, r0, 2.8, 2.0, 2.8, ha, n=5, tag='hand', up=N_, sec=PENT); M.hull(r0, (3.2, 3.2, 3.2), th, bone(0.4, 1), k=10, bev=0, mat=BONE, tag='hand'); lbone(r0 + dd * 1.4, m, 2.6, 1.8, 2.5, th, n=5, tag='finger', up=N_, sec=PENT); M.hull(m, (2.8, 2.8, 2.8), th, mixc(BO, CLAWT, 0.4), k=9, bev=0, mat=BONE, tag='finger')
        lbone(m + d2 * 1.4, tp, 2.3, 1.6, 2.1, th, c=mixc(BO, CLAWT, 0.7), n=5, tag='finger', up=N_, sec=PENT); twig([tp - d2 * 2, tp + d2 * 5, tp + d2 * 11 - N_ * 3], [2.4, 1.8, 0.25], th, CLAW, sec=QUAD, up=N_, n=5, mat=HORN, rigid=True, tag='claw')
        # dead branches out of the shoulder, moss in the crook of them
        for q, (dx, dy, dz, L) in enumerate(((0.7, 1, -0.2, 36), (1, 0.55, 0.1, 29), (0.9, 0.85, -0.7, 28), (0.45, 1, 0.35, 21))):
            w = {'chest': 0.4, ua: 0.6}; d_ = unit(V(e * dx, dy, dz)); p = a + d_ * 5; m = p + d_ * L * 0.5 + V(R.uniform(-4, 4), 3, R.uniform(-4, 4)); t = p + d_ * L + V(0, 7, 0); twig([p - d_ * 4, lerp(p, m, 0.5), m, t], [3.4, 2.9, 2.2, 0.5], w, one(TW, TWL), n=6, rigid=True); j = unit(d_ + V(R.uniform(-1, 1), 0.4, R.uniform(-1, 1))); twig([m - d_ * 1, m + j * L * 0.22, m + j * L * 0.45 + V(0, 3, 0)], [1.7, 1.3, 0.35], w, one(TW, TWL), sec=QUAD, n=4, rigid=True)
        M.pad(M.tube([a + V(0, 7, 0), a + V(e * 2, 9, 0), a + V(e * 3, 6, 0)], [6, 8, 6], 10, 5), a + V(0, 17, 0), (9.5, 8), 2.4, {'chest': 0.4, ua: 0.6}, lambda p, n, t: mixc(mixc(MO, MOL, 0.7 * sstep(0.1, 0.9, n[1])), MOD, 0.5 * sstep(-0.1, -0.7, n[1])), m=11, hang=0.8, tufts=4)
    # ---- a crinoline: hoops and staves of bone, some of it broken, and strips of bark and moss hung over it
    HOOP = ((92, 27), (74, 42), (53, 55), (30, 64), (12, 69))
    for q, (y, r) in enumerate(HOOP):
        n = 24; gap = {3: (5, 9), 4: (14, 19)}.get(q); pts = [(math.sin(i / n * TAU) * r, y + 1.5 * math.sin(i * 1.7 + q), math.cos(i / n * TAU) * r) for i in range(n)]
        if not gap: M.strand(pts, 2.4, skirt, bone(), sec=PENT, n=n + 1, close=True, up=lambda p, t: (p[0], 0.0, p[2]), mat=BONE, tag='hoop', bev=0)
        else: M.strand(pts[gap[1]:] + pts[:gap[0] + 1], 2.4, skirt, bone(), sec=PENT, n=n - gap[1] + gap[0] + 1, up=lambda p, t: (p[0], 0.0, p[2]), mat=BONE, tag='hoop', ends=('cut', 'cut'), endcol=BOD, bev=0)
    for i in range(12):
        g = (i + 0.5) / 12 * TAU; d = V(math.sin(g), 0, math.cos(g)); cut = {2: 3, 7: 2, 10: 4}.get(i, 5); P = [V(0, 105, 0) + d * 14] + [d * (r + 0.6) + V(0, y, 0) for y, r in HOOP[:cut]]
        M.strand([tuple(p) for p in P], [3.6 - 0.32 * k for k in range(len(P))], skirt, bone(), sec=PENT, n=len(P) + 1, up=lambda p, t: (p[0], 0.0, p[2] + 0.001), mat=BONE, tag='stave', ends=('open', 'round' if cut == 5 else 'cut'), endcol=BOD, bev=0)
        for y, r in HOOP[3:min(cut, 5)]: M.hull(d * (r + 0.4) + V(0, y, 0), (3.5, 2.8, 3.5), skirt, one(RT, RTL), k=7, bev=0, mat=ROOT, tag='lash')      # lashed where they cross
    YS = [114, 104, 92, 80, 66, 50, 34, 18, 4]; rs_ = lambda y: 14.5 + 56 * (1 - max(0, (y - 8) / 104) ** 1.45) + 3.0; SK = M.tube([(0, y, 0) for y in YS], [rs_(y) for y in YS], 18, 12); SK2 = SK.grow(3.0)
    for i in range(24):                                      # torn plates of bark, split at the foot, the odd one over two others
        g = i / 24 * TAU + R.uniform(-0.05, 0.05); d = V(math.sin(g), 0, math.cos(g)); over = i % 3 == 2; L = R.choice([62, 74, 88, 100, 108]) if not over else R.uniform(46, 66); c0, c1 = (BKD, BKS) if i % 4 == 1 else (BKS, BKL); c = one(c0, c1)
        M.plate(SK2 if over else SK, d * 17 + V(0, 112 - (3 if over else 0), 0), lambda p, n: (0, -1, 0), L, R.uniform(18, 24) if not over else R.uniform(13, 17), 2.0, skirt, lambda p, n, t, c=c: mixc(c, BKE, 0.65 * sstep(48, 12, p[1])), mat=BARK, st=5, ridge=R.uniform(-0.25, 0.25), peak=0.5, tuck=0.6, jag=0.13, split=R.uniform(0.16, 0.34), bev=0.5, prof=lambda t: 0.42 + 0.62 * min(1, t / 0.6), curl=1.2, flare=0.1, tag='strip', lit=0.3)
    for i in range(7):                                       # moss hanging between them in points
        g = (i + 0.5) / 7 * TAU + R.uniform(-0.2, 0.2); d = V(math.sin(g), 0, math.cos(g)); s_ = V(math.cos(g), 0, -math.sin(g)); y0 = R.uniform(84, 100); y1 = y0 - R.uniform(34, 62); P = [tuple(d * (rs_(y) + 4.2) + V(0, y, 0) + s_ * 2.0 * math.sin(y * 0.1 + i)) for y in np.linspace(y0, y1, 5)]; c = one(MO, MOL)
        M.lock(P, [8, 10, 8.5, 6, 2.5], 1.8, skirt, lambda p, n, t, c=c: mixc(c, MOD, 0.4 * t[3] if len(t) > 3 else 0), up=tuple(d), ridges=4, st=6, mat=FUR, tag='strip', bow=0.3, lit=0.3)
    M.strand([(math.sin(i / 14 * TAU) * 14.5, 112 + 1.2 * math.sin(i * 2.3), math.cos(i / 14 * TAU) * 12.5) for i in range(14)], (3.2, 2.6), 'hip', one(RT, RTL), sec=HEX, n=15, close=True, up=lambda p, t: (p[0], 0.0, p[2]), mat=ROOT, tag='strip')                    # what they all hang from
    # ---- hair: long hanks of grey moss
    for i in range(15):
        g = 0.72 + (i / 14) * (TAU - 1.44); d = V(math.sin(g), 0, math.cos(g)); s = 'L' if d[0] < 0 else 'R'; p = V(d[0] * 12.4, 252, 2 + d[2] * 11); L = R.uniform(76, 108) if d[2] < 0.2 else R.uniform(52, 70); o = 1.25 if d[2] < 0.2 else 1.75; P = []
        for k in range(7): v = k / 6; P.append(tuple(p + d * (6 * math.sin(v * 2.6) * o + 5 * v) + V(1.6 * math.sin(v * 8 + i), -L * v, -4 * v)))
        c = one(HAIR_, HAIRL) if i % 3 else one(HAIRD, HAIR_); M.lock(P, [8.4, 8.6, 7.8, 6.6, 5.2, 3.8, 2], 1.9, (lambda q, s=s: mixw('head', 'hair' + s, sstep(244, 226, q[1]))), lambda p, n, t, c=c: mixc(c, HAIRD * 0.8, 0.5 * sstep(190, 150, p[1])), up=tuple(d), ridges=3, st=8, mat=FUR, rigid=False, tag='hair', lit=0.3)
    # ---- the collar: twigs standing up in a fan behind her head, cobweb between them
    HC = V(0, 214, -9); TP = []; n = 13; W_ = lambda p: mixw('chest', 'neck', sstep(200, 240, p[1]) * 0.6)
    for i in range(n):
        g = (i / (n - 1) - 0.5) * 3.7; d = V(math.sin(g), math.cos(g) * 0.96 + 0.1, 0); L = 68 + 9 * math.sin(i * 2.6) - 8 * abs(math.sin(g)); a = V(math.sin(g) * 11, 190 + 3 * math.cos(g), -6); t = a + d * L + V(0, 0, -4 + 13 * math.sin(abs(g) * 0.8)); TP.append((a, t)); c = one(TW, TWL)
        twig([a, lerp(a, t, 0.5) + V(0, 0, -4), t, t + d * 9], [3.0, 2.3, 1.4, 0.3], W_, c, n=5, tag='collar')
        for q in range(2): u = 0.42 + 0.28 * q + R.uniform(-0.05, 0.05); m = lerp(a, t, u) + V(0, 0, -3); j = unit(d + unit(cross(d, V(0, 0, 1))) * (0.9 if (i + q) % 2 else -0.9) + V(0, 0, R.uniform(-0.4, 0.2))); twig([m, m + j * 6, m + j * 12 + d * 4], [1.5, 1.1, 0.3], W_, c * 0.95, sec=TRI3, n=3, tag='collar', rigid=True)
    for i in range(n - 1):
        if i in (3, 8): continue
        (a, b), (c, d) = TP[i], TP[i + 1]; sag = lambda v: V(0, 0, -4 * math.sin(v * 3.1)); rows = []
        for k in range(5): v = 0.10 + 0.52 * k / 4; p, q = lerp(a, b, v) + sag(v), lerp(c, d, v) + sag(v); m = lerp(p, q, 0.5); rows.append([p, lerp(p, m, 0.5) - unit(m - HC) * (1 + 5 * v), m - unit(m - HC) * (1.5 + 9 * v * v), lerp(m, q, 0.5) - unit(m - HC) * (1 + 5 * v), q])
        M.sheet(rows, (0, 0, 1), 0.7, W_, one(WEB, WEBL) * 0.92, hard=[0] * 5, mat=PETAL, tag='web', one=True, lit=0.5)
        for k in range(2): v = 0.72 + 0.14 * k; p, q = lerp(a, b, v) + sag(v), lerp(c, d, v) + sag(v); m = lerp(p, q, 0.5) - unit(lerp(p, q, 0.5) - HC) * (4 + 3 * k); M.strand([tuple(p), tuple(m), tuple(q)], 0.42, W_, WEBL, sec=TRI3, n=5, mat=PLAIN, tag='web', ends=('open', 'open'), lit=0.8)      # single threads above it
        p, q = lerp(rows[-1][2], rows[-1][2], 0), lerp(lerp(a, b, 0.9), lerp(c, d, 0.9), 0.5) + sag(0.9) - V(0, 6, 0); M.strand([tuple(p), tuple(lerp(p, q, 0.5)), tuple(q)], 0.36, W_, WEBL, sec=TRI3, n=3, mat=PLAIN, tag='web', ends=('open', 'open'), lit=0.8)
    # ---- the crown: branches with nothing on them
    def bough(P, r, n, ph):
        P = [V(p) for p in P]; c = one(TW, TWL); twig(P, [r * (1 - 0.88 * i / (len(P) - 1)) for i in range(len(P))], 'crown', c, sec=PENT, n=2 * len(P) + 1, rigid=True, tag='crown', jag=0.05)
        for i in range(n):
            u = 0.25 + 0.7 * i / max(1, n - 1); k = min(len(P) - 2, int(u * (len(P) - 1))); a = lerp(P[k], P[k + 1], u * (len(P) - 1) - k); g = i * 2.4 + ph; ax = unit(P[k + 1] - P[k]); x, y = frame_(a, ax); d = unit(ax * 0.75 + (x * math.cos(g) + y * math.sin(g)) * 0.95 + V(0, 0.3, 0)); L = R.uniform(18, 31) * (1 - 0.35 * u); q = r * (1 - 0.88 * u) * 0.8 + 0.3
            m = a + d * L * 0.5 + V(0, 2, 0); e_ = a + d * L + V(0, 7, 0); twig([a - d * 0.6, m, e_], [q, q * 0.72, 0.3], 'crown', c * R.uniform(0.9, 1.1), sec=QUAD, n=4, rigid=True, tag='crown'); j = unit(d + ax * 0.8); twig([m, m + j * L * 0.34], [q * 0.6, 0.25], 'crown', c, sec=TRI3, n=2, rigid=True, tag='crown')
    for i, (P, r, n) in enumerate((([(0, 254, 0), (3, 284, -5), (-3, 314, -3), (2, 348, -6)], 5, 6), ([(-7, 253, 2), (-20, 280, -3), (-36, 300, 0), (-44, 332, -4)], 4.8, 6), ([(7, 253, 2), (24, 278, -3), (34, 306, 0), (50, 330, -4)], 4.8, 6), ([(-10, 248, 2), (-36, 264, -4), (-60, 272, 0), (-80, 294, -4)], 4.4, 5), ([(10, 248, 2), (34, 266, -4), (62, 270, 0), (78, 298, -4)], 4.4, 5), ([(-5, 256, 8), (-12, 270, 14), (-14, 288, 13)], 3, 3), ([(5, 256, 8), (13, 272, 14), (12, 292, 12)], 3, 3))): bough(P, r, n, i * 1.3)
    M.strand([(math.sin(i / 12 * TAU) * 12.6, 254.5 + 0.8 * math.sin(i * 2.1), 0.4 + math.cos(i / 12 * TAU) * 12.2) for i in range(12)], (2.6, 2.2), 'head', one(RT, RTL), sec=HEX, n=15, close=True, up=lambda p, t: (p[0], 0.0, p[2]), mat=ROOT, tag='crown')                    # a band of root about her brow, that they grow from
    REACH = 34
else:
    # ================================================================== BLOOM
    SKIN_, SKINL, SKING, ROSE, LID, LIDD, LASH, LIP, LIPL, MAW_ = H(0xf4dccc, 0xfff0e4, 0xb4c690, 0xee8a98, 0xf2b2b8, 0xc0607e, 0x4a1830, 0xb8304e, 0xdc5a72, 0x4c0c24); LF, LFL, LFD, LFE = H(0x4c702c, 0x86a848, 0x2f4a1e, 0xb8c86a); BG, BGL, BGD, BW, BWD, NAIL, NAILT = H(0x64803a, 0x90ae52, 0x43562a, 0x7e5a3a, 0x4a3020, 0x5a1c30, 0xd8788a); THORN, PIST, PISTL, TWB, TWBL = H(0xf2e8cc, 0xe0a030, 0xfcd468, 0x5e4228, 0x8c6840)
    PET = {'gown': H(0x8a2456, 0xdc6890, 0xffd6de), 'gowd': H(0x701a48, 0xc64e7c, 0xf8b4c8), 'peta': H(0x7c1c48, 0xd4588a, 0xf6aac2), 'petl': H(0xa03060, 0xea7ea2, 0xfeccd8), 'petc': H(0xc8507a, 0xf6a2ba, 0xffeaea)}
    leafc = lambda lo=0.0, hi=1.0: (lambda c: lambda p, n, t: c)(one(LF, LFL, lo, hi))
    def pcol(k, root, L, dim=1.0):                         # a petal: deep at its foot, pale at its lip
        a, b, c = PET[k]; r = V(root); j = R.uniform(0.95, 1.05) * dim; return lambda p, n, t: (lambda f: (mixc(a, b, sstep(0.04, 0.5, f)) if f < 0.5 else mixc(b, c, sstep(0.55, 1.0, f))) * j)(float(np.linalg.norm(p - r)) / L)
    def petal(root, d, out, L, w, bone, k, rows=4, cup=0.36, curl=0.35, lean=0.0, notch=0.10, wide=False, tag='petal', rigid=True, lit=0.45, hem=0.0, t=0.9):
        """root: where it grows. d: the way it lies. out: the way its face looks. Folded down its middle, its edges up, its lip turned back"""
        root = V(root); d = unit(V(d)); out = unit(flat(V(out), d)); s = cross(d, out); A = []; ph = R.uniform(0, TAU)
        for i in range(rows):
            v = i / (rows - 1); wd = w * (0.30 + 0.70 * math.sin(math.pi * min(0.8, 0.06 + 0.74 * v))) * (0.74 if i == rows - 1 else 1.0); c = root + d * L * v + out * (lean * L * v * v - curl * w * max(0.0, (v - 0.62) / 0.38) ** 2); row = []
            for q in ((-1, -0.5, 0, 0.5, 1) if wide else (-1, 0, 1)): row.append(c + s * wd * q + out * (cup * wd * q * q + (0.05 * w * math.sin(ph + q * 5 + v * 4) * v)) - d * L * (0.17 * q * q * v ** 3 + (notch if q == 0 and i == rows - 1 else 0)))
            A.append(row)
        i0 = M.sheet(A, out, t, bone, pcol(k, root, L), hard=[0, 1, 1, 1, 0] if wide else [0, 1, 0], mat=PETAL, rigid=rigid, tag=tag, one=True, bev=0, lit=lit)
        if hem: M.strand([tuple(p + out * 0.2) for p in A[-1]], [hem * 0.4] + [hem] * (len(A[-1]) - 2) + [hem * 0.4], bone, PET[k][2], sec=TRI3, n=len(A[-1]) + (0 if wide else 2), mat=PLAIN, rigid=rigid, tag='hem', ends=('point', 'point'), up=tuple(out), bev=0, lit=0.6)
        return i0
    def flower(p, n, r, bone, k=0.0, reg='petl', rings=1, m=5, eye=True, rows=3, bud=0.0):       # petals round an eye; the inner rings stand up more
        n = unit(V(n)); x, y = frame_(p, n); p = V(p)
        for q in range(rings):
            mm = m if rings == 1 else (m + max(0, rings - 2) * 2 - q); rr = r * (1 - 0.27 * q); el = 0.34 + 0.42 * q + bud
            for i in range(mm): a = i / mm * TAU + k + q * 0.5; o = x * math.cos(a) + y * math.sin(a); d = unit(o * math.cos(el) + n * math.sin(el)); petal(p + n * r * 0.05 * q, d, n * math.cos(el) - o * math.sin(el), rr, rr * (2.45 / mm), bone, ('peta', 'petl', 'petc')[min(2, q)] if rings > 1 else reg, rows=rows, cup=0.45, tag='flower', t=0.5)
        if eye: M.hull(p + n * r * 0.2, (r * 0.25,) * 3, bone, one(PIST, PISTL), k=9, bev=0, mat=PLAIN, tag='flower', lit=0.7)
    # ---- the bulb her legs grow out of, green over it
    BR = [(98, 20), (90, 28.5), (78, 32), (66, 28), (55, 19), (46, 6)]; M.loft([[(math.sin(j / 20 * TAU) * r * (1.05 if j % 2 else 0.93), y, math.cos(j / 20 * TAU) * r * (1.05 if j % 2 else 0.93)) for j in range(20)] for y, r in BR], 'hip', lambda p, n, t: mixc(LFD, BGD, sstep(50, 90, p[1])) * (1.0 + 0.25 * max(0, n[1])), hard=[1] * 20, C=[(0, y, 0) for y, _ in BR], mat=ROOT, bev=0, rigid=True, tag='bulb', ends=('open', 'point'))
    # ---- her trunk: a stem with planes; the bodice is laid on it
    TR = [(94, 24, 21), (104, 22, 19), (114, 18.6, 16.6), (123, 17.4, 15.6), (134, 20, 17.6), (145, 24.6, 20), (154, 27, 19.4), (162, 29.5, 16.4), (169, 27, 12.6), (175, 14, 9.6)]
    SEC = lambda y, w, d: [(math.sin(j / 12 * TAU) * w, y, (math.cos(j / 12 * TAU) * d + (3.2 * sstep(136, 148, y) * sstep(162, 152, y) if j in (0, 1, 11) else 0) + 0.6)) for j in range(12)]
    TB = M.loft([SEC(*r) for r in TR], torso, lambda p, n, t: mixc(LFD, BGD, 0.5 + 0.5 * n[1]), hard=[1] * 12, C=[(0, y, 0) for y, *_ in TR], mat=BARK, bev=0, tag='trunk', ends=('open', 'round'), lit=0.25); TS = M.of(TB)
    for row, (y, L, n, w) in enumerate(((101, 20, 12, 15), (111, 20, 11, 13.6), (121.5, 20, 11, 13.6), (132.5, 21, 12, 14.4), (144, 22, 12, 15), (155, 19, 12, 13.6))):
        for i in range(n):
            g = (i + 0.5 * (row % 2)) / n * TAU; d = V(math.sin(g), 0, math.cos(g))
            if d[2] < -0.72: continue
            h = TS.ray((0, y, 0), d) or (V(d) * 18 + V(0, y, 0), d); c = one(LF, LFL, 0.1, 0.65) if (i + row) % 3 else one(LF, LFL, 0.75, 1.0)
            M.plate(TS, h[0], (0, 1, 0), L * R.uniform(0.95, 1.08), w, 1.9, torso, lambda p, n_, t, c=c: c * (1.12 if n_[1] > 0.3 else 1.0), mat=LEAF, st=3, ridge=0.0, peak=0.55, tuck=0.35, jag=0.0, bev=0.4, prof=lambda t: math.sin(math.pi * min(1, 0.22 + 0.78 * t)) ** 0.75 if t < 0.97 else 0.06, curl=0.9, flare=0.25, tag='bodice', lit=0.5)
    M.strand([(math.sin(i / 16 * TAU) * 19.4, 117.5, 0.6 + math.cos(i / 16 * TAU) * 17.4) for i in range(16)], (2.3, 1.9), 'waist', one(TWB, TWBL), sec=HEX, n=17, close=True, up=lambda p, t: (p[0], 0.0, p[2]), twist=2, mat=ROOT, tag='bodice', bev=0)                    # a girdle of vine
    flower((0, 118, 19.6), (0, 0.15, 1), 9.5, 'waist', 0.3, 'petc', 2, 5)
    # a high collar of leaves
    for i in range(13):
        g = (i - 6) / 6 * 2.5; d = V(math.sin(g), 0, math.cos(g)); a = V(d[0] * 13, 169, d[2] * 9); L = 27 + 7 * (1 - math.cos(g)) / 2; m = unit(d * (0.9 - 0.2 * math.cos(g)) + V(0, 0.72 + 0.25 * (1 - math.cos(g)) / 2, 0)); s = unit(cross(m, V(0, 1, 0))); o = cross(s, m); o = o if o @ V(0, 1, 0) > 0 else -o; c = one(LF, LFL, 0.0, 0.5) if i % 2 else one(LF, LFL, 0.6, 1.0); A = []
        for k in range(4): v = k / 3; wd = 7.2 * (0.5 + 0.62 * math.sin(math.pi * min(0.92, 0.1 + 0.85 * v))) if k < 3 else 0.5; q = a + m * L * v + o * (-3.4 * v * v); A.append([q - s * wd + o * wd * 0.42, q, q + s * wd + o * wd * 0.42])
        M.sheet(A, tuple(o), 1.3, 'chest', lambda p, n, t, c=c: c, hard=[0, 1, 0], mat=LEAF, rigid=True, tag='collar', one=True, bev=0, lit=0.7)
    # ---- her neck: a stalk
    M.strand([(0, 166, 1), (0, 180, 4), (0, 197, 5)], [10.4, 8.0, 8.8], neck_, lambda p, n, t: mixc(BG, SKIN_, sstep(172, 190, p[1])), sec=OCT, n=7, mat=PLAIN, tag='neck', ends=('open', 'open'), lit=0.4)
    # ---- a china doll's face, asleep. The face itself is smooth, as china is; all that is on it has an edge
    FC, FR = V(0, 209.5, 5.6), V(19.8, 21.6, 18.8); gs = lambda x, y, r: math.exp(-(x * x + y * y) / (r * r))
    def face(az, el):
        d = V(math.sin(az) * math.cos(el), math.sin(el), math.cos(az) * math.cos(el)); p = FC + d * FR; x, y = abs(p[0]), p[1]; fr = sstep(0.1, 0.5, math.cos(az)); h = fr * (-2.3 * gs(x - 8.2, y - 211.6, 6.0) + 1.0 * gs(x - 9, y - 220.5, 6) + 1.9 * gs(x - 10.6, y - 201.4, 6.6) + 0.8 * gs(x, y - 216, 5)); h -= 4.6 * sstep(8.8, 7.4, x) * sstep(199.6, 198.2, y) * fr; return p + d * h
    AZ = [math.radians(a) for a in (-112, -90, -72, -58, -46, -36, -27, -18, -9, 0, 9, 18, 27, 36, 46, 58, 72, 90, 112)]; EL = [math.radians(a) for a in (-64, -48, -36, -30, -26, -18, -8, 2, 12, 22, 34, 48, 64, 82)]; na = len(AZ)
    def china(p, n, t): c = mixc(SKIN_, SKINL, sstep(196, 222, p[1])); return mixc(c, SKING, 0.7 * sstep(192, 184, p[1])) if not (abs(p[0]) < 7.8 and p[1] < 198.8 and p[2] > 8) else MAW_
    FS = Surf([face(a, e) for e in EL for a in AZ], [(i * na + j, i * na + j + 1, (i + 1) * na + j + 1, (i + 1) * na + j) for i in range(len(EL) - 1) for j in range(na - 1)])
    if (FS.N * (FS.V - FC)).sum() < 0: FS = Surf(FS.V, [(a, c, b) for a, b, c in FS.F])
    M.core(FS, 'head', china, mat=PLAIN, tag='face', lit=0.62); on = lambda x, y, h=0.0: (lambda q: q[0] + q[1] * h)(FS.ray((0, y, -4), (x, 0, 30)) or FS.near((x, y, 24)))
    for e in (-1, 1):
        # a lid: a clean dome that ends in a line, the lashes on it
        c = on(e * 8.3, 211.8, -1.9); o = unit(V(e * 0.42, 0.04, 1)); M.lathe([(0, 4.5), (3.2, 3.9), (5.6, 2.3), (6.7, 0.2)], c, 'head', lambda p, n, t: mixc(LIDD, LID, sstep(207.5, 213.5, p[1])), axis=tuple(o), ahead=(0, 1, 0), seg=16, sx=1.06, sz=0.86, mat=PLAIN, tag='face', lit=0.62)
        P = [c + o * z + V(e * x, y, -e * x * e * 0.42 * 0.9) for x, y, z in ((-6.4, -1.0, 1.2), (-3.4, -3.7, 2.4), (0.2, -4.5, 2.8), (3.8, -3.3, 2.3), (7.0, 0.1, 1.0))]; M.strand([tuple(p) for p in P], [0.5, 1.0, 1.15, 1.0, 0.5], 'head', LASH, sec=QUAD, n=8, mat=PLAIN, rigid=True, tag='lash', bev=0, up=tuple(o), lit=0.6, ends=('point', 'point'))
        for i, (t, L) in enumerate(((0.14, 3.2), (0.32, 4.2), (0.52, 4.8), (0.72, 5.2), (0.9, 5.6))): k = t * 4; j = min(3, int(k)); q = lerp(P[j], P[j + 1], k - j); w = V(e * (t - 0.36) * 1.5, -0.9 + 0.6 * t * t, 0.55); twig([q, q + unit(w) * L * 0.55 + V(0, 0, 0.6), q + unit(w) * L + V(0, 0.9, 1.0)], [0.75, 0.55, 0.12], 'head', LASH, sec=TRI3, n=3, mat=PLAIN, rigid=True, tag='lash', lit=0.6)
        twig([on(e * x, y, 0.5) for x, y in ((3.4, 219.6), (8.6, 223.2), (14.4, 219.8))], [0.6, 1.25, 0.3], 'head', LASH * 1.2, sec=QUAD, n=6, mat=PLAIN, rigid=True, tag='lash', lit=0.6, ends=('point', 'point'))
        M.dab(FS, on(e * 11.8, 202.6), (5.6, 4.6), 'head', ROSE, off=0.3, k=12, tag='face', long=(1, 0.1 * e, 0), rings=2, wob=0.02, lit=0.62)      # her rouge, round as a coin
        twig([on(e * 7.9, 199.4, -0.2), on(e * 7.9, 194, 0.0), on(e * 6.8, 188.6, -0.2)], [0.42, 0.55, 0.3], 'head', MAW_, sec=TRI3, n=4, mat=PLAIN, rigid=True, tag='face', lit=0.5)                                        # the slot her jaw moves in
    poly([(0, 216, 23.6), (-1.5, 214, 22.6), (1.5, 214, 22.6), (-2.7, 205.4, 24.0), (2.7, 205.4, 24.0), (0, 204.0, 24.6), (0, 206.6, 28.0), (-1.7, 205.6, 26.6), (1.7, 205.6, 26.6), (0, 211, 25.4)], 'head', lambda p, n, t: mixc(SKIN_, SKINL, 0.5 + 0.5 * n[1]), mat=PLAIN, bev=0.05, tag='face', lit=0.62)      # her nose
    for e in (-1, 1): poly([(0, 201.4, 24.6), (0, 199.0, 25.4), (e * 2.4, 202.8, 24.8), (e * 6.6, 199.6, 21.6), (e * 3.6, 198.6, 24.4), (e * 2.2, 200.8, 26.4)], 'head', one(LIP, LIPL, 0.1, 0.4), mat=PLAIN, bev=0.05, tag='lip', lit=0.62)      # a cupid's bow
    # a crack from her temple across the cheek, and a piece gone
    CR = [(14.6, 221.5), (12.2, 217.4), (13.0, 208.0), (9.6, 205.6), (10.2, 201.2), (6.6, 197.8)]; twig([on(x, y, 0.12) for x, y in CR], [0.62, 0.5, 0.4, 0.42, 0.34, 0.15], 'head', LASH * 0.7, sec=TRI3, n=11, mat=PLAIN, rigid=True, tag='crack', lit=0.4)
    for a, b in (((12.6, 208.2), (16.2, 205.4)), ((9.8, 205.4), (6.4, 206.2)), ((12.4, 217.2), (8.8, 218.8))): twig([on(*a, 0.12), on(*[(a[i] + b[i]) / 2 + 0.3 for i in (0, 1)], 0.12), on(*b, 0.1)], [0.4, 0.3, 0.1], 'head', LASH * 0.7, sec=TRI3, n=3, mat=PLAIN, rigid=True, tag='crack', lit=0.4)
    M.dab(FS, on(-13.0, 220.6), (4.4, 3.2), 'head', LASH * 0.45, off=0.25, k=7, tag='crack', long=(0.5, 1, 0), wob=0.3, lit=0.4); twig([on(-13.2, 219.8, -0.4), on(-14.4, 224, 2.2), on(-12.6, 229, 3.4)], [0.8, 0.6, 0.2], 'head', one(BG, BGL), sec=TRI3, n=5, rigid=True, tag='crack'); 
    # the jaw: a slab of china on a pin, thorns in it
    jr_ = [(198.0, 7.3, 22.6, 19.6), (194.6, 7.5, 23.5, 19.6), (191.0, 7.1, 23.0, 18.4), (188.0, 6.0, 20.8, 15.8), (186.2, 4.2, 16.6, 12.0)]; sec_ = lambda y, w, zf, zs: [TJ(p) for p in ((-w, y, 6), (-w, y, zs), (-w * 0.52, y, zf - 0.8), (0, y, zf), (w * 0.52, y, zf - 0.8), (w, y, zs), (w, y, 6))]
    M.loft([sec_(*r) for r in jr_], 'jaw', lambda p, n, t: mixc(SKIN_, SKINL, 0.35), hard=[1, 1, 0, 0, 0, 1, 1], C=[TJ((0, y, 8)) for y, *_ in jr_], closed=False, mat=PLAIN, bev=0.06, rigid=True, tag='face', ends=('open', 'open'), lit=0.85, light=1.0, soft=1.0); M.shard([TJ(p) for p in sum([[(-6.9, 198, 6), (-6.9, 198, 19), (-3.6, 198, 21.8), (0, 198, 22.6), (3.6, 198, 21.8), (6.9, 198, 19), (6.9, 198, 6)]], [])], TJ(V(J['jaw']) + V(0, 1, 0)) - V(J['jaw']), 0.6, 'jaw', MAW_, bev=0.1, mat=PLAIN, tag='face', lit=0.4)
    poly([TJ(p) for p in ((-5.0, 197.2, 21.4), (5.0, 197.2, 21.4), (-2.6, 198.9, 24.0), (2.6, 198.9, 24.0), (0, 196.0, 25.2), (-3.2, 196.0, 23.8), (3.2, 196.0, 23.8), (0, 197, 20))], 'jaw', one(LIP, LIPL, 0.5, 0.9), mat=PLAIN, bev=0.05, tag='lip', lit=0.7)
    for i in range(7):
        u = (i - 3) / 3; a = V(u * 6.2, 199.4, 22.4 - 3.2 * u * u); twig([a, a + V(0, -2.6, 0.2), a + V(-u * 0.6, -5.4 + 0.8 * abs(u), -0.4)], [1.25, 1.0, 0.15], 'head', THORN, sec=QUAD, n=3, mat=HORN, rigid=True, tag='teeth', lit=0.6)
        if i % 2 == 0: a = V(u * 5.4, 196.6, 20.8 - 3.0 * u * u); twig([TJ(a), TJ(a + V(0, 2.4, 0.2)), TJ(a + V(0, 4.8, -0.2))], [1.1, 0.9, 0.15], 'jaw', THORN, sec=QUAD, n=3, mat=HORN, rigid=True, tag='teeth', lit=0.6)
    # ---- the great peony she wears: three rings about her face, green under them, a calyx behind
    HC = V(0, 209, -5); W_ = lambda p: mixw('head', 'crown', sstep(14, 30, float(np.linalg.norm(V(p) - HC))))
    M.hull((0, 208, -11.5), (17, 17, 9), 'head', one(LF, LFD), k=20, bev=0.05, mat=LEAF, tag='calyx')
    for i in range(8): g = i / 8 * TAU + 0.2; d = V(math.sin(g), math.cos(g), 0); petal_ = [[HC + d * (9 + 34 * v) + V(0, 0, -11 + 1.5 * math.sin(v * 3) - 5 * v) + V(math.cos(g), -math.sin(g), 0) * q * 9.5 * (math.sin(math.pi * min(0.97, 0.2 + 0.78 * v)) if v < 1 else 0.06) + V(0, 0, 1.6 * abs(q)) for q in (-1, 0, 1)] for v in (0, 0.33, 0.7, 1)]; M.sheet(petal_, (0, 0, -1), 1.4, W_, leafc(0.0, 0.6), hard=[0, 1, 0], mat=LEAF, tag='calyx', one=True, bev=0, lit=0.4)
    for ring, (n, L, w, z, tl) in enumerate(((12, 57, 20, -7, -0.10), (11, 46, 18, -2, 0.12), (10, 34, 14.5, 3, 0.34))):
        for i in range(n):
            g = (i + 0.5 * (ring % 2)) / n * TAU + R.uniform(-0.04, 0.04)
            if math.cos(g) < -0.74 and ring < 2: continue
            d = V(math.sin(g), math.cos(g), 0); A = HC + d * 12 + V(0, 0, z); L_ = L * (1.0 if math.cos(g) > -0.3 else 0.8) * R.uniform(0.94, 1.05); dd = unit(d + V(0, 0, tl * 1.35)); petal(A, dd, V(0, 0, 1), L_, w, W_, ('peta', 'petl', 'petc')[ring], rows=5, cup=0.42, curl=0.42 if ring < 2 else 0.25, lean=0.05, wide=ring < 2, rigid=False, hem=0.75 if ring < 2 else 0.6)
    for i in range(16): g = i / 16 * TAU + 0.1; d = V(math.sin(g), math.cos(g), 0); a = HC + d * 19.5 + V(0, 0, 12); twig([a, a + d * 3.4 + V(0, 0, 3.4), a + d * 7.4 + V(0, 0, 4.4)], [0.7, 0.6, 1.2], 'head', PIST if i % 2 else PISTL, sec=TRI3, n=3, mat=PLAIN, rigid=True, tag='flower', ends=('open', 'round'), lit=0.6) if math.cos(g) > -0.8 else None      # stamens round the edge of her face
    # ---- two ropes of hair, plaited vine
    for e, s in SD:
        P = [V(e * 16, 210, -5), V(e * 25, 194, -9), V(e * 29, 172, -13), V(e * 26, 146, -17), V(e * 23, 122, -17), V(e * 24, 102, -14)]; w = lambda p, s=s: mixw('head', 'hair' + s, sstep(210, 196, p[1])); C_, Q_, _ = spline([tuple(p) for p in P], 20, [6.6, 8.2, 8.2, 7.4, 6.2, 3.4])
        for k in range(3):
            pts = []
            for i in range(20): T_ = unit(C_[min(19, i + 1)] - C_[max(0, i - 1)]); x = unit(cross(T_, V(0, 0, 1))); y = cross(T_, x); f = i / 19 * TAU * 4.4 + k * TAU / 3; q = float(Q_[i][0]); pts.append(tuple(C_[i] + x * math.sin(f) * q * 0.62 + y * math.sin(2 * f) * q * 0.34))
            M.strand(pts, [float(Q_[i][0]) * 0.56 for i in range(20)], w, one(LF, BGL, 0.1 + 0.3 * k, 0.4 + 0.3 * k), sec=PENT, n=20, mat=FUR, tag='braid', bev=0, up=(0, 0, 1))
        flower(P[2] + V(e * 6, 2, 5), (e * 0.8, 0.2, 0.6), 7.5, 'hair' + s, 0.7, 'petl'); flower(P[4] + V(e * 5, 2, -3), (e * 0.8, 0.2, -0.4), 7, 'hair' + s, 1.9, 'peta'); flower(P[5] + V(0, -3, 0), (e * 0.2, -1, 0.1), 9.5, 'hair' + s, 0.2, 'petl', rows=3, bud=0.5)
    wound(108, 176, -17, -18, -9, 7.5)
    # ---- arms like boughs, briar round them, a peony on each shoulder, a ruff at each wrist, hands of root
    for e, s in SD:
        a, b, c, k, D, X, N_, F, TH = fingers(e); ua, fa, ha, fg, ft, th = [q + s for q in ('ua', 'fa', 'ha', 'fg', 'ft', 'th')]; d = unit(b - a); f = unit(c - b); bark = lambda lo=0.0, hi=1.0: (lambda j: lambda p, n, t: mixc(mixc(BG, BGL, j), mixc(BW, BWD, 0.4 * j), sstep(140, 92, p[1])))(R.uniform(lo, hi))
        M.hull(a, (13.2, 13, 12.4), ua, bark(), k=20, bev=0.05, mat=BARK, tag='arm'); M.strand([a + d * 2, lerp(a, b, 0.36) + V(0, 0, -1.5), lerp(a, b, 0.7), b - d * 1], [12.8, 12.0, 10.2, 9.6], ua, bark(), sec=[(14, 1, 1), (60, 1.05, 1), (118, 0.96, 1), (176, 1.04, 1), (232, 1, 1), (300, 1, 1)], n=7, twist=0.12, mat=BARK, rigid=True, tag='arm', bev=0.08, ends=('open', 'open'))
        M.hull(b, (10.4, 10.2, 10.6), fa, bark(), k=18, bev=0.05, mat=BARK, tag='arm'); M.strand([b + f * 2, lerp(b, c, 0.36), lerp(b, c, 0.72), c], [9.6, 10.8, 12.8, 10.4], fa, bark(), sec=[(8, 1, 1), (64, 1.04, 1), (122, 0.97, 1), (184, 1.04, 1), (240, 1, 1), (306, 0.98, 1)], n=7, twist=-0.14, mat=BARK, rigid=True, tag='arm', bev=0.08, ends=('open', 'open'))
        for A, B, bn, r0_, r1_ in ((a, b, ua, 12.6, 10), (b, c, fa, 10.2, 12)):
            ax = Axis([A, lerp(A, B, 0.33), lerp(A, B, 0.67), B], [r0_, (r0_ * 2 + r1_) / 3, (r0_ + r1_ * 2) / 3, r1_]); S_ = ax.surf(9, 6); fl = unit(B - A)
            for i in range(4): p = V(ax.on(0.10 + 0.17 * i, R.uniform(0, TAU), 0.2)); M.plate(S_, p, fl, R.uniform(15, 20), R.uniform(8, 11), 1.9, bn, bark(0.3, 1), mat=BARK, st=4, ridge=R.uniform(-0.2, 0.2), jag=0.1, split=0.2, curl=0.4, bev=0.5, tag='bark')
            W = ax.wind(R.uniform(0, TAU), 1.5 * (1 if bn == ua else -1), 0.06, 0.9, n=12, lift=1.4); twig(W, [2.2] + [2.0] * 10 + [0.7], bn, one(BGD, LF, 0.2, 1), sec=QUAD, n=13, mat=ROOT, rigid=True, tag='briar', up=ax.out)
            for i in range(1, 11):
                p = V(W[i]); h = ax.out(p)
                if i % 2: twig([p, p + h * 3.4 + V(0, 0.4, 0), p + h * 7 + V(0, 2.6, 0)], [1.7, 1.0, 0.1], bn, THORN, sec=TRI3, n=3, mat=HORN, rigid=True, tag='briar', lit=0.5)
                elif i % 4 == 0: s_ = unit(cross(h, fl)); L = 11.5; M.sheet([[p - s_ * 0.8, p, p + s_ * 0.8], [p + h * L * 0.45 + V(0, 2.4, 0) - s_ * 3.6, p + h * L * 0.45 + V(0, 1.4, 0), p + h * L * 0.45 + V(0, 2.4, 0) + s_ * 3.6], [p + h * L - s_ * 0.2, p + h * L, p + h * L + s_ * 0.2]], tuple(cross(s_, h)), 0.8, bn, leafc(0.3, 1), hard=[0, 1, 0], mat=LEAF, rigid=True, tag='briar', one=True, bev=0, lit=0.5)
        o = unit(V(e * 0.62, 0.72, 0.1)); flower(a + o * 6, o, 23, ua, 0.3, 'peta', 3, 5, rows=4)
        for i in range(5): g = i / 5 * TAU + 0.4; x, y = frame_(a, o); q = x * math.cos(g) + y * math.sin(g); s_ = cross(o, q); A = [[a + o * 4 + q * (6 + 20 * v) - o * (2 + 9 * v * v) + s_ * w_ * 6.5 * (math.sin(math.pi * min(0.97, 0.25 + 0.72 * v)) if v < 1 else 0.05) for w_ in (-1, 0, 1)] for v in (0, 0.5, 1)]; M.sheet(A, tuple(o), 1.2, ua, leafc(0, 0.7), hard=[0, 1, 0], mat=LEAF, rigid=True, tag='flower', one=True, bev=0, lit=0.4)
        for q in range(2):
            for i in range(8): g = i / 8 * TAU + q * 0.38; r1 = X * math.cos(g) + N_ * math.sin(g); p = lerp(b, c, 0.82 - q * 0.08); petal(p + r1 * 9.4, unit(r1 * 0.72 - f * (0.62 + 0.2 * q)), unit(r1 * 0.6 + f * 0.8), 17 - 1.5 * q, 7.4, fa, 'peta' if q else 'petl', rows=4, cup=0.35, tag='ruff', t=0.6)
        # the hand
        dk = lambda lo=0.0, hi=1.0: mixc(one(BWD, BW, lo, hi), NAIL, 0.25); M.hull(c + D * 1, (10.4, 9, 8), ha, dk(), k=12, bev=0.05, mat=BARK, tag='hand', axes=(X, D, N_)); M.hull(lerp(c, k, 0.56), (14.6, 14, 6.6), ha, dk(0.1, 0.6), k=15, sq=0.75, bev=0.05, mat=BARK, tag='hand', axes=(X, D, N_))
        for i, (r0, m, tp, dd, d2) in enumerate(F):
            u = (i - 1.5) / 1.5; r = 4.9 * (1 - 0.1 * abs(u)); twig([c + X * u * 7 + D * 3 + N_ * 4, lerp(c, r0, 0.6) + N_ * 6.4 + X * u * 1.5, r0 + N_ * 1.5], [2.0, 2.8, 3.4], ha, dk(0.3, 1), n=5, rigid=True, tag='hand', up=tuple(N_), ends=('point', 'open')); M.hull(r0, (r * 1.16,) * 3, fg, dk(0.3, 1), k=13, bev=0, mat=BARK, tag='hand')
            twig([r0, lerp(r0, m, 0.5), m], [r * 1.06, r * 0.86, r * 0.98], fg, dk(), sec=SIX, n=4, rigid=True, tag='finger', up=tuple(N_), ends=('open', 'open')); M.hull(m, (r * 1.1,) * 3, ft, dk(0.3, 1), k=11, bev=0, mat=BARK, tag='finger'); twig([m, lerp(m, tp, 0.5), tp], [r * 0.96, r * 0.8, r * 0.62], ft, dk(), sec=SIX, n=4, rigid=True, tag='finger', up=tuple(N_), ends=('open', 'round'))
            twig([tp - d2 * 3, tp + d2 * 4 - N_ * 0.4, tp + d2 * 12 - N_ * 4.2], [r * 0.82, r * 0.6, 0.2], ft, lambda p, n, t, q=tp, d2=d2: mixc(NAIL, NAILT, sstep(2, 11, float((p - q) @ d2))), sec=[(0, 1, 1), (90, 1.15, 1), (180, 1, 1), (270, 0.7, 0)], n=4, mat=HORN, rigid=True, tag='claw', up=tuple(N_), lit=0.4)
        r0, m, tp, dd, d2 = TH; M.hull(r0, (6, 6, 6), th, dk(0.3, 1), k=13, bev=0, mat=BARK, tag='hand'); twig([r0, lerp(r0, m, 0.5), m], [5.6, 4.6, 5.0], th, dk(), sec=SIX, n=4, rigid=True, tag='finger', up=tuple(N_), ends=('open', 'open')); M.hull(m, (5.4,) * 3, th, dk(0.3, 1), k=11, bev=0, mat=BARK, tag='finger'); twig([m, lerp(m, tp, 0.5), tp], [4.8, 4.0, 3.0], th, dk(), sec=SIX, n=4, rigid=True, tag='finger', up=tuple(N_), ends=('open', 'round'))
        twig([tp - d2 * 3, tp + d2 * 4, tp + d2 * 11 - N_ * 3], [4.0, 3.0, 0.2], th, lambda p, n, t, q=tp, d2=d2: mixc(NAIL, NAILT, sstep(2, 10, float((p - q) @ d2))), sec=QUAD, n=4, mat=HORN, rigid=True, tag='claw', up=tuple(N_), lit=0.4)
    # ---- the gown: a bell in three tiers. Every petal has a fold down its middle and a pale rolled lip turned up; green sepals over the top of it
    def gown(g, r0, y0, r1, y1, w, off, k, seed, n=6):
        A = []; root = V(math.sin(g) * r0, y0, math.cos(g) * r0); QS = (-1, -0.5, 0, 0.5, 1)
        for i in range(n + 1):
            v = i / n; r = r0 + (r1 - r0) * math.sin(min(1, v * 1.02) * math.pi / 2) ** 0.8; y = y0 - (y0 - y1) * (1 - math.cos(v * math.pi / 2)) ** 0.86; c = max(0, (v - 0.72) / 0.28); r += 10 * c * c; y += 7 * c * c; kk = w * (0.5 + 0.5 * math.sin(math.pi * min(0.8, 0.02 + 0.72 * v))) * (0.72 if i == n else 1); row = []
            for q in QS: a = g + q * kk / max(20, r); rr = r * (1 + 0.035 * off) + (4.6 * (1 - 1.5 * q * q) - (4.4 if q == 0 else 0)) * math.sin(math.pi * min(1, v * 0.9 + 0.05)) + 1.8 * v * math.sin(q * 4 + seed); row.append(V(math.sin(a) * rr, y + (w * 0.42 * q * q + (4.0 if q == 0 and i == n else 0)) * sstep(0.62, 1, v), math.cos(a) * rr))
            A.append(row)
        L = float(np.linalg.norm(A[-1][2] - root)); o = V(math.sin(g), 0.25, math.cos(g)); col = pcol(k, root, L); M.sheet(A, tuple(o), 1.6, skirt, col, hard=[0, 1, 1, 1, 0], mat=PETAL, tag='gown', one=True, bev=0, lit=0.45)
        M.strand([tuple(p) for p in [A[-3][0], A[-2][0]] + A[-1] + [A[-2][-1], A[-3][-1]]], [0.3, 1.0] + [1.45] * 5 + [1.0, 0.3], skirt, lambda p, n, t: PET[k][2], sec=TRI3, n=9, mat=PLAIN, tag='hem', ends=('point', 'point'), up=tuple(o), bev=0, lit=0.6)
    for tier, (n, r0, y0, r1, y1, w) in enumerate(((10, 22, 92, 83, 16, 31), (9, 22, 102, 67, 44, 28), (8, 20, 110, 48, 73, 22))):
        for i in range(n): gown((i + 0.5 * (tier % 2)) / n * TAU + 0.07 * R.uniform(-1, 1), r0, y0, r1 * R.uniform(0.95, 1.05), y1 + R.uniform(-3, 3), w, (1 if i % 2 else -1) if i < n - (n % 2) else 0, ('gown', 'gowd', 'gown')[tier], i * 2 + tier, n=(6, 5, 5)[tier])
    for i in range(9): g = (i + 0.5) / 9 * TAU; d = V(math.sin(g), 0, math.cos(g)); s_ = V(math.cos(g), 0, -math.sin(g)); C3 = [d * 17.5 + V(0, 117, 0), d * 26 + V(0, 113, 0), d * 36 + V(0, 103, 0), d * 41 + V(0, 86, 0)]; c = leafc(0.0, 0.6) if i % 2 else leafc(0.6, 1.0); M.sheet([[p + s_ * q * (6.5, 9.5, 8, 0.4)[j] - d * abs(q) * 1.6 - V(0, abs(q) * 2.2, 0) for q in (-1, 0, 1)] for j, p in enumerate(C3)], tuple(unit(d + V(0, 0.6, 0))), 1.6, skirt, c, hard=[0, 1, 0], mat=LEAF, tag='sepal', one=True, bev=0, lit=0.4)
    for i in range(7): g = i / 7 * TAU + 0.4; d = V(math.sin(g), 0, math.cos(g)); flower(d * 53 + V(0, 79, 0), unit(d + V(0, 0.75, 0)), R.uniform(9, 12), skirt, i, 'petc', eye=True)
    # ---- the boughs of her crown, in blossom
    def bough(P, r, n, sz, ph):
        P = [V(p) for p in P]; twig(P, [r * (1 - 0.82 * i / (len(P) - 1)) for i in range(len(P))], 'crown', one(TWB, TWBL), sec=PENT, n=9, rigid=True, tag='crown', ends=('open', 'round')); T = [(P[-1], unit(P[-1] - P[-2]))]
        for i in range(n):
            u = 0.1 + 0.8 * i / max(1, n - 1); a = lerp(P[-3], P[-1], u) if u < 0.5 else lerp(P[-2], P[-1], (u - 0.5) * 2); ax = unit(P[-1] - P[-3]); x, y = frame_(a, ax); g = i * 2.2 + ph; d = unit((x * math.cos(g) + y * math.sin(g)) * 1.0 + ax * 0.35 + V(0, 0.45, 0)); t = a + d * R.uniform(14, 22); twig([a, a + d * 8 + V(0, 2, 0), t], [r * 0.42, r * 0.3, 0.9], 'crown', one(TWB, TWBL), sec=QUAD, n=4, rigid=True, tag='crown', ends=('open', 'open')); T.append((t, unit(d + V(0, 0.5, 0))))
        for j, (t, d) in enumerate(T):
            q = R.uniform(14.5, 18.5) * sz; flower(t - d * 2, d, q, 'crown', j, 'petl', 2, 5, rows=3, bud=0.10, eye=j % 2 == 0)
            if j % 2 == 0: o = unit(d * 0.7 + V(R.uniform(-1, 1), R.uniform(-0.5, 0.5), R.uniform(-1, 1))); b_ = t - d * 5; twig([b_, b_ + o * q * 0.7, b_ + o * q * 1.05], [0.9, 0.8, 0.8], 'crown', TWB, sec=TRI3, n=3, rigid=True, tag='bud', ends=('open', 'open')); z = b_ + o * q * 1.0; twig([z, z + o * 3, z + o * 8, z + o * 12.5], [1.2, 4.2, 4.0, 0.4], 'crown', lambda p, n, t, z=z, o=o: mixc(LF, PET['petl'][1], sstep(2.0, 4.5, float((p - z) @ o))), sec=PENT, n=5, mat=PETAL, rigid=True, tag='bud', lit=0.5)      # and a bud beside it
    for i, (P, r, n, sz) in enumerate((([(0, 214, -14), (-4, 246, -18), (2, 280, -14), (-3, 312, -12)], 6, 5, 1.15), ([(-9, 214, -14), (-24, 246, -17), (-42, 270, -12), (-58, 296, -10)], 5.6, 5, 1.1), ([(9, 214, -14), (28, 242, -17), (46, 272, -13), (52, 304, -12)], 5.6, 5, 1.1), ([(-13, 208, -14), (-40, 230, -16), (-66, 244, -10), (-86, 266, -8)], 5, 3, 1.0), ([(13, 208, -14), (42, 226, -16), (68, 246, -10), (90, 260, -8)], 5, 3, 1.0))): bough(P, r, n, sz, i * 1.1)
    REACH = 34

print(f'[{time.time() - T0:.0f}s] built'); d = M.finish(reach=REACH); print(f'[{time.time() - T0:.0f}s] shaded, {d} hidden triangles left out'); M.report()
M.export(os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../public/beh_%s.json' % WHO), {k: list(v) for k, v in J.items()}); print(f'[{time.time() - T0:.0f}s] done')
