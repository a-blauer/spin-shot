# The Great Rootworm (NOTES 493): a worm as thick as a house that the Blight has made out of the roots of the hill. Carved, not folded out of
# cardboard (carve.py): a dark body that bends, saddles of bark over its back that lie on one another toward the tail with a thorn on each,
# great roots wound along its flanks from end to end, a pale belly in broad scutes; and a head to dig with: a hooked beak above, two jaws
# that close from the sides under it, a gullet, six eyes under a brow, and a collar of long plates that stand up behind.
# Bind pose: straight, x right, y up, z ahead, its head at the origin, its rings one behind another every ST. Segments B0..B1 are periodic: rigged.js
# can lay them end to end again (loadRig('worm', 2)), so one model makes a worm of 14, 20 or 26 rings.
import sys, os, math, time
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import numpy as np
from carve import *

T0 = time.time(); NS, ST, RB, B0, B1 = 14, 232.0, 250.0, 4, 9
BONES = ['skull', 'beak', 'manL', 'manR', 'tongue'] + ['s%d' % i for i in range(NS)]
M = Carve('worm', BONES, grain=14.0, seed=9); R = M.R; H = lambda *a: [hexc(h) for h in a]
BARKS = H(0x7c5a40, 0x94704e, 0x664631, 0x86623f, 0x70503a); ROOTC = H(0x8a4f34, 0xa3653f, 0x70402c, 0x955a3a); DARKB, SKIN, BELLY, BELLYD, THORN, THORND, FLESH, FLESHL, FLESHD, TOOTH, TOOTHD = H(0x24130f, 0x4a2a24, 0xd6b480, 0xa67c50, 0xe2c48c, 0x7a5234, 0xa8323e, 0xd05a56, 0x541822, 0xf0e2ba, 0xc09a5c)
HORNB, HORNL, NOSED = H(0x8a5426, 0xb97f3c, 0x2a120c)
MOSSC, MOSSL, MOSSD, CAPC, CAPD, SPOT, GILL, STEM, SHELF, SHELFL = H(0x5f8c3a, 0x8fb552, 0x3f6228, 0xc93a2c, 0x962a22, 0xf6ead2, 0xf0dcb8, 0xe8d8b8, 0xd08a42, 0xf0bc70)
Zc = lambda i: -ST * (i + 1); D = math.radians
def rad(z):                                            # how thick it is there
    s = -z / ST - 1
    if s < 9.4: return 1.0 + 0.05 * sstep(0.2, -1.4, s)
    P = [(9.4, 1.0), (10.4, 0.95), (11.4, 0.84), (12.4, 0.68), (13.3, 0.47), (14.1, 0.25)]
    for (a, x), (b, y) in zip(P, P[1:]):
        if s <= b: return lerp(x, y, (s - a) / (b - a))
    return 0.25
crease = lambda z: 1 - 0.085 * (0.5 + 0.5 * math.cos((-z / ST - 1 - 0.5) * TAU)) ** 3 if z < -20 else 1.0
def wz(p):                                             # a place on it goes with the ring it is in, and near a join with both
    s = -p[2] / ST - 1; i = math.floor(s); t = sstep(0.12, 0.88, s - i); n = lambda k: 'skull' if k < 0 else 's%d' % min(NS - 1, k)
    a, b = n(i), n(i + 1); return {a: 1.0} if a == b or t <= 0 else {b: 1.0} if t >= 1 else {a: 1 - t, b: t}
def skin(z0, z1, n, shr=1.0, sides=22): zs = [z0 + (z1 - z0) * i / (n - 1) for i in range(n)]; V_, F_ = [], []; [V_.append((math.cos(a) * RB * 0.9 * rad(z) * crease(z) * shr, math.sin(a) * RB * 0.87 * rad(z) * crease(z) * shr, z)) for z in zs for a in [j / sides * TAU for j in range(sides)]]; [F_.append((i * sides + j, i * sides + (j + 1) % sides, (i + 1) * sides + (j + 1) % sides, (i + 1) * sides + j)) for i in range(n - 1) for j in range(sides)]; return Surf(V_, F_)
ALL = skin(240, -ST * 15.2, 64, sides=28)
if float(ALL.N[5] @ ALL.V[5] * 1.0) < 0: ALL = Surf(ALL.V, [(a, c, b) for a, b, c in ALL.F])
flip = lambda S: Surf(S.V, [(a, c, b) for a, b, c in S.F])
def out_(S): i = len(S.V) // 2; v = S.V[i].copy(); v[2] = 0; return S if float(S.N[i] @ v) > 0 else flip(S)
at = lambda a, z, h=0.0: V(math.cos(D(a)) * (RB * 0.9 * rad(z) + h), math.sin(D(a)) * (RB * 0.87 * rad(z) + h), z)       # a in degrees: 0 its right side, 90 its back
upof = lambda p, t=0: unit(V(p[0], p[1], 0.0001))
def bark(k=None, dk=1.0):
    b = BARKS[R.randrange(5) if k is None else k] * R.uniform(0.9, 1.12) * dk; g = R.uniform(0.2, 1.0)
    return lambda p, n, t: mixc(mixc(b, MOSSC * 0.8, 0.42 * g * sstep(0.72, 0.98, n[1]) * sstep(150, 240, p[1])), DARKB, 0.22 * sstep(40, -120, p[1]))
def rootc(k): b = ROOTC[k % 4] * R.uniform(0.94, 1.08); return lambda p, n, t: mixc(b, DARKB, 0.3 * sstep(-120, -230, p[1]))
def moss(p, n, t): return mixc(mixc(MOSSC, MOSSL, 0.6 * sstep(0.2, 0.95, n[1])), MOSSD, 0.6 * sstep(0.1, -0.6, n[1]))
TAIL = (0, 0, -1)

# ================================================================== what every ring has. i: which; its things go with its own bone
WAVE = lambda z, m, ph, am: am * math.sin(TAU * m * (z - Zc(B0) - ST * 0.5) / (ST * (B1 - B0 + 1)) + ph)     # the same after every B1 - B0 + 1 rings
SIN = [(26, 1, 0.4, 7, 40, 0), (4, 2, 1.9, 8, 52, 1), (-19, 1, 3.6, 8, 46, 2), (-38, 2, 5.0, 6, 36, 3)]                       # the roots along each flank: where, how it strays, how thick
def ring_(i):
    b = 's%d' % i; z = Zc(i); q = rad(z); wv_ = lambda n: (lambda s: s - math.floor(s))(math.sin(n * 127.1 + 3.3) * 43758.5)
    k = lambda n: wv_(i * 7 + n)
    # its back: the great saddle in the middle, one over each shoulder half a length on, one down each side
    for a, dz, L, w, T, e in ((90 + 5 * (k(1) - 0.5), 0.66, 1.62, 300, 52, 0), (47, 0.16, 1.5, 236, 46, 1), (133, 0.16, 1.5, 236, 46, -1), (13, 0.60, 1.42, 190, 38, 1), (167, 0.60, 1.42, 190, 38, -1)):
        z0 = z + ST * (dz + 0.10 * (k(a) - 0.5)); fl = (lambda p, n, e=e: V(e * 0.05, 0, -1)); M.plate(ALL, at(a, z0), fl, ST * L * (0.94 + 0.14 * k(a + 2)) * (0.72 + 0.28 * q), w * q * (0.94 + 0.12 * k(a + 3)), T * (0.5 + 0.5 * q) * (0.9 + 0.3 * k(a + 4)), b, bark(None if e else (i * 2) % 5), st=6, ridge=(0.0 if not e else -e * 0.12) + 0.1 * (k(a + 5) - 0.5), peak=0.46 if not e else 0.24, tuck=0.30, curl=(30 if not e else 22) * q, end=('blunt', 'split', 'blunt', 'point')[int(k(a + 6) * 4)], tag='saddle', jag=0.09)
    # a thorn on the saddle, bent back, and a lesser one before it
    if q > 0.4:
        for dz, h, r in ((-0.36, 128 if i % 2 else 92, 34), (0.08, 62 if i % 2 else 84, 24)): p = at(90 + 4 * (k(9) - 0.5), z + ST * dz, 34 * q); h *= q; r *= q; M.strand([p + V(0, -34, 26), p + V(0, h * 0.36, 6), p + V(0, h * 0.76, -h * 0.30), p + V(0, h, -h * 0.72)], [(r * 1.3, r * 1.5), (r, r * 1.15), (r * 0.55, r * 0.62), (3, 3)], b, lambda c, n, t, y0=p[1]: mixc(THORND, THORN, sstep(0, h * 0.8, c[1] - y0)), sec=ngon(5, 90, (1, 1, 0, 0, 1)), n=6, up=(0, 0, 1), mat=HORN, tag='thorn', ends=('open', 'point'), rigid=True)
    # a breathing hole on each side with a lip round it (the light in it is the game's: points 'pit')
    if q > 0.5:
        for e in (1, -1): c = at(90 - e * 64, z - ST * 0.10, 20); o = upof(c); x = V(0, 0, 1); y = cross(o, x); M.strand([c + x * math.cos(u) * 40 + y * math.sin(u) * 34 for u in [j / 9 * TAU for j in range(9)]], [(15, 17)] * 9, b, rootc(1), sec=ngon(5, 90, (1, 1, 0, 0, 1)), n=12, up=lambda p, t, o=o: o, close=True, mat=ROOT, rigid=True, tag='pit')
    # the belly: one broad scute to a ring, its hind edge over the next
    rows = []; N = 9
    for t, (dz, h) in enumerate(((0.62, -2), (0.30, 15), (-0.30, 26), (-0.56, 21), (-0.62, 2))):
        zz = z + ST * dz; rows.append([at(-90 + (j / (N - 1) * 2 - 1) * (56 - 5 * (t == 4)), zz + 16 * (1 - (j / (N - 1) * 2 - 1) ** 2) * (1 if t > 1 else 0) * -1, h * q) for j in range(N)])
    f = R.uniform(0.94, 1.06); M.loft(rows, b, lambda p, n, t, f=f: mixc(BELLY * f, BELLYD, 0.75 * sstep(60, 205, abs(p[0])) + 0.35 * sstep(-60, -160, (p[2] - z)) * (1 if n[2] < -0.3 else 0)), hard=[1, 0, 1, 0, 0, 0, 1, 0, 1], closed=False, mat=HIDE, bev=0.2, rigid=True, tag='belly', soft=1.0)
def lines(z0, z1, n, over=0.0):                          # the roots along the flanks, from z0 to z1
    for a0, m, ph, am, r, c in SIN:
        for e in (1, -1):
            pts, rr = [], []
            for j in range(n + 1): z = lerp(z0 + over, z1 - over, j / n); a = a0 + WAVE(z, m, ph + (0.8 if e < 0 else 0), am); q = rad(z); pts.append(at(a if e > 0 else 180 - a, z, r * 0.34 * q + 7 * math.sin(WAVE(z, 3, ph, 1.0)))); w = r * (0.35 + 0.65 * q) * (1 + 0.12 * math.sin(WAVE(z, 2, ph * 2, 2.0))); rr.append((w, w * 0.82))
            M.strand(pts, rr, wz, rootc(c), sec=[(4, 1.0, 1), (56, 0.98, 1), (118, 1.03, 1), (176, 1.0, 1), (236, 0.8, 0), (304, 0.8, 0)], n=n * 2 + 1, up=upof, mat=ROOT, tag='sinew', ends=('open', 'open'), v0=0)
def cap(p, o, r, b, tilt=0.0):                          # one of the Blight's own caps, on its stalk
    o = unit(V(o)); c = p + o * r * 0.9; M.strand([p - o * 20, p + o * r * 0.4, c], [(r * 0.3, r * 0.3), (r * 0.22, r * 0.22), (r * 0.26, r * 0.26)], b, STEM, sec=ngon(6, 90, (0,)), n=4, up=(0.3, 0.1, 1), mat=PLAIN, tag='cap', ends=('open', 'open'), rigid=True)
    M.lathe([(0, r * 0.62), (r * 0.42, r * 0.54), (r * 0.80, r * 0.28), (r * 1.0, -r * 0.06), (r * 0.94, -r * 0.16)], c, b, lambda q, n, t, f=R.uniform(0.92, 1.08): mixc(CAPC * f, CAPD, 0.7 * sstep(0.3, -0.2, float(n @ o))), axis=o, ahead=(0.2, 0.1, 1), seg=11, mat=PLAIN, tag='cap', crease=34); M.lathe([(r * 0.94, -r * 0.16), (r * 0.55, -r * 0.06), (r * 0.2, r * 0.02)], c, b, GILL, axis=o, ahead=(0.2, 0.1, 1), seg=11, mat=PLAIN, tag='cap')
    x = flat(V(0.3, 0.1, 1), o); y = cross(o, x)
    for j in range(5): a = j * 2.4 + r; u = r * (0.0 if j == 0 else 0.62); h = r * (0.60 if j == 0 else 0.42); s = r * (0.17 if j else 0.2); q = c + x * math.cos(a) * u + y * math.sin(a) * u + o * h; nn = unit(o + (x * math.cos(a) + y * math.sin(a)) * (0 if j == 0 else 0.75)); M.lathe([(0, s * 0.42), (s * 0.7, s * 0.26), (s, -s * 0.1)], q, b, SPOT, axis=nn, ahead=flat(x, nn), seg=7, mat=PLAIN, tag='cap')
def shelf(p, o, r, b):                                  # a bracket growing out of its side
    o = unit(V(o)); M.lathe([(0, r * 0.26), (r * 0.6, r * 0.24), (r * 0.94, r * 0.10), (r, 0), (r * 0.8, -r * 0.08), (0, -r * 0.2)], p, b, lambda q, n, t: SHELFL if n[1] > 0.5 and float((q - p) @ o) > r * 0.66 else SHELF if n[1] > 0.1 else GILL * 0.9, axis=(o[0] * 0.2, 1, 0), ahead=o, arc=(-1.7, 1.7), seg=9, mat=PLAIN, tag='shelf', crease=30)
def under(S, col):                                     # the skin under all of it: dark on his back, and on his belly the colour of the scutes, folded, for it shows between them when he bends back (it was a black hole)
    low = lambda f: all(S.V[k][1] < -RB * 0.30 for k in f); M.core(Surf(S.V, [f for f in S.F if not low(f)]), wz, col, mat=HIDE, lit=0.3)
    M.core(Surf(S.V, [f for f in S.F if low(f)]), wz, lambda p, n, t: mixc(mixc(BELLYD, BELLY, 0.35 * (0.5 + 0.5 * math.sin(p[2] / 29.0))), SKIN, 0.55 * sstep(150, 215, abs(p[0]))), mat=HIDE, lit=0.62, tag='belly')
def group(i0, i1, z0, z1):                              # a stretch of it: its skin, its roots, its rings
    n = (i1 - i0 + 1); S = out_(skin(z0, z1, max(4, round((z0 - z1) / ST * 4) + 1))); under(S, lambda p, n, t: mixc(SKIN, DARKB, 0.8 * (1 - (crease(p[2]) - 0.915) / 0.085))); lines(z0, z1, max(3, round((z0 - z1) / ST * 2)))
    for i in range(i0, i1 + 1): ring_(i)

# ================================================================== the head
SK = 'skull'; PIECE = {}
def head():
    HS = out_(skin(236, -ST * 0.5, 9, 1.03)); under(HS, SKIN); lines(150, -ST * 0.5, 4)
    # ---- the gullet: in through the mouth, ring inside ring, into the dark
    G = [(236, 226), (214, 206), (160, 176), (96, 138), (20, 98), (-60, 62)]; N = 18; Vs = [(math.cos(j / N * TAU) * r * (1 + 0.03 * (j % 2)), math.sin(j / N * TAU) * r * 0.96 * (1 + 0.03 * (j % 2)), z) for z, r in G for j in range(N)]; F = [(i * N + j, i * N + (j + 1) % N, (i + 1) * N + (j + 1) % N, (i + 1) * N + j) for i in range(len(G) - 1) for j in range(N)]; TH = Surf(Vs, F)
    if float(TH.N[N * 2] @ V(TH.V[N * 2][0], TH.V[N * 2][1], 0)) > 0: TH = flip(TH)
    M.core(TH, SK, lambda p, n, t: mixc(FLESHD, FLESH, sstep(-40, 200, p[2])), mat=HIDE, tag='mouth', lit=0.55)
    for z, r, w in ((226, 218, 24), (168, 186, 19), (108, 150, 16), (44, 114, 13)): M.strand([(math.cos(u) * r, math.sin(u) * r * 0.96, z) for u in [j / 16 * TAU for j in range(16)]], [(w, w * 1.1)] * 16, SK, lambda p, n, t, z=z: mixc(FLESHL, FLESH, sstep(220, 40, z)), sec=ngon(6, 90, (1, 0, 0, 0, 0, 0)), n=22, up=(0, 0, 1), close=True, mat=HIDE, tag='mouth', rigid=True, lit=0.6)
    for z, r, n, l in ((196, 196, 13, 92), (128, 160, 11, 72)):       # teeth of the gullet, leaning in and back
        for j in range(n): a = (j + 0.5) / n * TAU; o = V(math.cos(a), math.sin(a) * 0.96, 0); p = o * r + V(0, 0, z); M.strand([p + o * 14, p - o * l * 0.5 + V(0, 0, 16), p - o * l + V(0, 0, -6)], [(17, 14), (12, 10), (2, 2)], SK, lambda q, n, t, p=p: mixc(TOOTHD, TOOTH, sstep(10, l * 0.7, float(np.linalg.norm(q - p)))), sec=ngon(4, 45), n=4, up=(0, 0, 1), mat=BONE, tag='tooth', rigid=True, lit=0.6)
    # ---- the beak: hooked, three ridges down it, armoured like the back
    K = [(130, 268, 262, 4), (270, 262, 250, 2), (410, 236, 222, -4), (540, 190, 176, -18), (650, 132, 124, -40), (740, 72, 78, -72), (806, 22, 34, -116)]; NA = 13; rows, inn = [], []
    for z, w, h, yc in K: rows.append([(math.cos(D(lerp(-14, 194, j / (NA - 1)))) * w, yc + math.sin(D(lerp(-14, 194, j / (NA - 1)))) * h * (1.0 + 0.05 * (j == NA // 2)), z) for j in range(NA)]); th = 46 * min(1, w / 130); inn.append([(math.cos(D(lerp(-12, 192, j / (NA - 1)))) * max(4, w - th), yc + math.sin(D(lerp(-12, 192, j / (NA - 1)))) * max(3, h - th * 1.1) - 4, z - 10) for j in range(NA)])
    hornc = lambda p, n, t: mixc(mixc(HORNB, HORNL, 0.55 * sstep(-60, 200, p[1])), THORN, 0.85 * sstep(520, 800, p[2])); M.loft(rows, 'beak', hornc, hard=[1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1], closed=False, mat=HORN, bev=0.16, tag='beak', ends=('open', 'open'), rigid=True)
    IS = Surf([p for r_ in inn for p in r_], [(i * NA + j, i * NA + j + 1, (i + 1) * NA + j + 1, (i + 1) * NA + j) for i in range(len(K) - 1) for j in range(NA - 1)]); IS = flip(IS) if IS.N[NA * 2 + NA // 2][1] > 0 else IS
    M.core(IS, 'beak', lambda p, n, t: mixc(FLESH, FLESHD, 0.5 * sstep(420, 160, p[2])), mat=HIDE, tag='mouth', lit=0.62)
    for i in range(1, 5): M.strand([V(p) + V(0, -6, 0) for p in inn[i][2:-2]], [(9, 9)] + [(17, 16)] * (NA - 6) + [(9, 9)], 'beak', FLESHL * 0.96, sec=ngon(5, 270, (1, 0, 0, 0, 0)), n=11, up=(0, -1, 0), mat=HIDE, tag='mouth', rigid=True, lit=0.6)      # ridges across it
    for e in (0, -1):                                   # its two edges: gum, with the teeth in it
        L = [V(rows[i][e]) * 0.5 + V(inn[i][e]) * 0.5 + V(0, -4, 0) for i in range(len(K))]; M.strand(L, [(30, 26), (30, 26), (28, 24), (24, 20), (18, 16), (12, 12), (6, 6)], 'beak', lambda p, n, t: mixc(FLESHL, THORND, sstep(560, 700, p[2])), sec=ngon(6, 270, (1, 1, 0, 0, 0, 1)), n=12, up=(0, 1, 0), mat=HIDE, tag='mouth', rigid=True, lit=0.55)
        s = -1 if e else 1
        for j in range(7): u = 0.12 + 0.74 * j / 6; f = u * (len(K) - 1); i = min(len(K) - 2, int(f)); p = lerp(L[i], L[i + 1], f - i); l = (104 if j % 2 == 0 else 74) * (1 - 0.45 * u); M.strand([p + V(s * 4, 16, 0), p + V(-s * 6, -l * 0.5, 6), p + V(-s * 26, -l, -10)], [(19, 17), (14, 12), (2, 2)], 'beak', lambda q, n, t, y0=p[1], l=l: mixc(TOOTHD, TOOTH, sstep(0, l * 0.6, y0 - q[1])), sec=ngon(5), n=5, up=(0, 0, 1), mat=BONE, tag='tooth', rigid=True, lit=0.55)
    BS = Surf([p for r in rows for p in r], [(i * NA + j, i * NA + j + 1, (i + 1) * NA + j + 1, (i + 1) * NA + j) for i in range(len(K) - 1) for j in range(NA - 1)]); BS = BS if BS.N[NA // 2][1] > 0 else flip(BS)
    for x, z, L, w, T, e in ((72, 600, 300, 104, 30, 'split'), (-74, 590, 310, 104, 30, 'blunt'), (84, 440, 330, 138, 40, 'blunt'), (-86, 450, 330, 138, 40, 'split'), (176, 400, 290, 120, 32, 'blunt'), (-174, 392, 290, 120, 32, 'split'), (238, 290, 290, 130, 34, 'split'), (-238, 296, 290, 130, 34, 'blunt'), (0, 268, 320, 250, 54, 'split')): p = BS.ray(V(x, 600, z), (0, -1, 0)); p and M.plate(BS, p[0], TAIL, L, w, T, 'beak', bark(dk=1.06), st=6, ridge=0.0 if not x else R.uniform(-0.15, 0.15), peak=0.42 if not x else 0.22, tuck=0.2, curl=16, end=e, tag='saddle')
    side_ = lambda z, a, e: (lambda d: BS.ray(V(0, -20, z) + d * 600, -d))(V(e * math.cos(D(a)), math.sin(D(a)), 0))      # on its flank, a degrees up from level
    M.strand([V(0, 282, 250), V(0, 252, 400), V(0, 196, 530), V(0, 118, 645), V(0, 22, 740), V(0, -96, 812)], [(30, 26), (46, 44), (44, 46), (36, 40), (25, 28), (8, 9)], 'beak', lambda p, n, t: mixc(HORNL, THORN, sstep(420, 760, p[2])), sec=[(-4, 1.0, 0), (40, 0.96, 1), (90, 1.08, 1), (140, 0.96, 1), (184, 1.0, 0), (270, 0.6, 0)], n=14, up=(0, 0.8, 0.6), mat=HORN, tag='beak', rigid=True, bev=0.16, ends=('open', 'point'))
    for e in (-1, 1):
        L = [h[0] for h in (side_(z, a, e) for z, a in ((270, 40), (390, 46), (510, 53), (620, 58), (710, 62))) if h]; M.strand(L, [(22, 20), (32, 28), (30, 28), (22, 22), (8, 8)], 'beak', lambda p, n, t: mixc(HORNB, HORNL, 0.6), sec=[(-4, 1.0, 0), (48, 0.96, 1), (100, 1.06, 1), (146, 0.94, 1), (184, 1.0, 0), (270, 0.6, 0)], n=11, up=lambda p, t: unit(V(p[0], p[1] + 40, 60)), mat=HORN, tag='beak', rigid=True, bev=0.16, ends=('point', 'point'))
        for a, z, q in FACE_EYES:
            h = side_(z, a, e); o = unit(h[1] + V(e * 0.1, -0.05, 0.34)); X = flat(V(e * 0.55, -0.1, -1), o); Y = cross(o, X); c = h[0] - o * q * 0.06; EY.append([*(c + o * q * 0.22), q * 1.12, *o]) if e > 0 else None
            M.hull(c - o * q * 0.18, (q * 1.42, q * 1.10, q * 0.42), 'beak', NOSED, axes=(X, Y, o), k=16, mat=PLAIN, tag='brow', hide=lambda n, p, o=o: n @ o < -0.3)
            for up_, w, a0, a1, c_ in ((1, 0.42, 0.0, 1.0, HORNL), (-1, 0.30, 0.0, 1.0, HORNB)):      # an upper and a lower lid, meeting in two corners
                M.strand([c + X * math.cos(math.pi * t) * q * 1.42 + Y * up_ * (1 if float(Y[1]) > 0 else -1) * math.sin(math.pi * t) * q * (1.10 if up_ > 0 else 1.0) + o * q * (0.26 + 0.40 * math.sin(math.pi * t) * (1 if up_ > 0 else 0.4)) for t in (0, 0.2, 0.4, 0.6, 0.8, 1)], [(q * w * 0.5, q * w * 0.5), (q * w, q * w * 0.9), (q * w * 1.1, q * w), (q * w * 1.1, q * w), (q * w, q * w * 0.9), (q * w * 0.5, q * w * 0.5)], 'beak', c_ * 1.02, sec=ngon(5, 90, (1, 1, 0, 0, 1)), n=9, up=lambda p, t, o=o: o, mat=HORN, rigid=True, tag='brow', ends=('point', 'point'))
    # ---- the two jaws under it
    for e, b in ((-1, 'manL'), (1, 'manR')):
        P = [(e * 206, -84, 120), (e * 246, -128, 280), (e * 226, -166, 440), (e * 146, -178, 590), (e * 62, -156, 690), (e * 14, -112, 742)]; Q = [(78, 92), (74, 104), (62, 92), (48, 70), (32, 44), (8, 10)]; A = Axis(P, Q, n=30); JS = A.surf(12, 10); JS = JS if float(JS.N[14] @ (JS.V[14] - A.C[3])) > 0 else flip(JS)
        M.strand(P, Q, b, lambda p, n, t: mixc(mixc(HORNB, HORNL, 0.35 * sstep(-220, -60, p[1])), THORN, 0.85 * sstep(500, 720, p[2])), sec=[(0, 1.0, 1), (48, 1.0, 1), (96, 1.06, 1), (150, 0.98, 1), (210, 1.0, 1), (268, 0.96, 1), (318, 0.98, 1)], n=13, up=(e * 0.5, 0.9, 0), mat=HORN, tag='jaw', rigid=True, ends=('round', 'point'), bev=0.16)
        M.hull(V(e * 214, -84, 104), (82, 92, 84), b, bark(1, 1.0), axes=((1, 0, 0), (0, 1, 0), (0, 0, 1)), k=18, sq=0.92, bev=0.10, mat=BARK, tag='jaw')
        for t0, a, L, w, T in ((0.66, 0.05, 210, 74, 20), (0.48, 0.75, 210, 82, 22), (0.46, -0.45, 210, 84, 22), (0.28, 0.2, 170, 96, 24)):
            o = unit(V(e * math.cos(a), math.sin(a), 0)); i, _ = A._i(t0); h = JS.ray(A.C[i] + o * 300, -o); h and M.plate(JS, h[0], lambda p, n: -A.F[min(range(A.n), key=lambda q: float((A.C[q] - p) @ (A.C[q] - p)))][1], L, w, T, b, bark(dk=1.04), st=6, curl=5, tuck=0.3, tag='saddle', end='point' if t0 > 0.6 else 'blunt', flare=0.05)
        M.strand([V(e * 160, -70, 180), V(e * 176, -96, 330), V(e * 146, -118, 470), V(e * 78, -122, 590)], [(34, 26), (38, 30), (30, 24), (12, 10)], b, lambda p, n, t: mixc(FLESHL, FLESH, 0.4), sec=ngon(6, 90, (1, 0, 0, 0, 0, 0)), n=8, up=(-e, 0.5, 0), mat=HIDE, tag='mouth', rigid=True, lit=0.6)
        for j in range(6): u = 0.16 + 0.62 * j / 5; i, k = A._i(u); c = lerp(A.C[i], A.C[i + 1], k); r = lerp(76, 44, u); p = c + V(-e * r * 0.62, r * 0.72, 0); l = (92 if j % 2 else 66) * (1.05 - 0.4 * u); M.strand([p + V(e * 10, -20, 0), p + V(-e * l * 0.42, l * 0.42, 4), p + V(-e * l * 0.7, l * 0.95, -14)], [(18, 16), (13, 12), (2, 2)], b, lambda q, n, t, p=p, l=l: mixc(TOOTHD, TOOTH, sstep(4, l * 0.6, float(np.linalg.norm(q - p)))), sec=ngon(5), n=5, up=(0, 0, 1), mat=BONE, tag='tooth', rigid=True, lit=0.5)
    # ---- its tongues: three roots with a mind of their own
    for k, (x, y, z) in enumerate(((-46, -30, 470), (40, 10, 560), (8, -64, 400))): M.strand([(x * 0.2, -24, -30), (x * 0.5, y * 0.4 - 20, 150), (x * 1.3, y - 26, z * 0.62), (x * 0.9, y + 30, z * 0.86), (x * 1.7, y + 10, z)], [(30, 28), (28, 26), (22, 20), (15, 14), (4, 4)], 'tongue', lambda p, n, t, z=z: mixc(FLESH * 0.9, SHELFL, 0.9 * sstep(z * 0.62, z, p[2])), sec=ngon(6, 90, (1, 0, 1, 0, 1, 0)), n=12, up=(0, 1, 0), mat=HIDE, tag='mouth', rigid=True, lit=0.55)
    # ---- the brow, a ledge of bough round the back of the beak
    for e in (-1, 1):
        M.strand([(e * 34, 268, 262), (e * 122, 262, 262), (e * 206, 206, 236), (e * 256, 128, 176), (e * 268, 60, 90)], [(40, 36), (50, 48), (54, 52), (44, 40), (20, 18)], SK, bark(1, 1.08), sec=BLOCK, n=9, up=lambda p, t: unit(V(p[0], p[1] + 60, 60)), mat=BARK, jag=0.08, tag='brow', ends=('cut', 'point'), endcol=THORN, rigid=True)
    # ---- the collar: long plates that stand up behind the head
    for a, L, w, up in ((90, 640, 250, 250), (63, 590, 220, 230), (117, 590, 220, 230), (37, 540, 205, 200), (143, 540, 205, 200), (13, 470, 185, 150), (167, 470, 185, 150)):
        L *= R.uniform(0.94, 1.06); o = upof(at(a, 0)); q = lambda u, h: at(a, 110 - L * u, h); M.clump([q(0, -8), q(0.2, 18), q(0.48, 30 + up * 0.24), q(0.78, 30 + up * 0.66), q(1, 30 + up)], w, 70, SK, bark(R.choice((0, 1, 3)), 1.08), up=lambda p, t: unit(upof(p) + V(0, 0, 0.45 * t)), st=8, mat=BARK, ridge=0.0, under=True, tag='collar', prof=lambda t: (0.74 + 0.26 * math.sin(min(1, t / 0.4) * math.pi / 2)) * (1 - max(0, (t - 0.42) / 0.58) ** 1.7))
        M.strand([q(0.10, 62), q(0.36, 84 + up * 0.12), q(0.66, 74 + up * 0.46), q(0.90, 44 + up * 0.84)], [(18, 16), (24, 22), (18, 18), (4, 4)], SK, HORNL, sec=ngon(5, 90, (1, 1, 0, 0, 1)), n=9, up=lambda p, t: upof(p), mat=HORN, tag='collar', rigid=True, ends=('point', 'point'))
    for a, L in ((76, 330), (104, 330), (50, 320), (130, 320), (25, 300), (155, 300)): M.plate(HS, at(a, 30), TAIL, L, 170, 46, SK, bark(2), st=5, peak=0.4, ridge=0.0, curl=46, end='blunt', tag='collar')
    # ---- roots that trail from the corners of its mouth, and a beard of moss
    for e in (-1, 1):
        for j, (y, z, dx, dy, l) in enumerate(((-40, 150, 1.0, 0.25, 520), (-120, 170, 0.9, -0.35, 600), (-180, 150, 0.55, -0.8, 460), (20, 110, 1.0, 0.7, 420))): p = V(e * 236 * (1 if j < 2 else 0.8), y, z); d = unit(V(e * dx, dy, -0.35)); g = V(0, -1, -0.8); M.strand([p - d * 30, p + d * l * 0.24, p + d * l * 0.52 + g * l * 0.05, p + d * l * 0.74 + g * l * 0.22, p + d * l * 0.82 + g * l * 0.46], [(28, 26), (24, 22), (18, 16), (11, 10), (3, 3)], SK, rootc(j), sec=ngon(5, 90, (1, 0, 1, 0, 1)), n=11, up=(0, 1, 0), mat=ROOT, tag='feeler', rigid=True)
    for j in range(5): x = (j - 2) * 74; l = 250 - 40 * abs(j - 2) + 40 * (j % 2); M.lock([(x, -196 + 0.0016 * x * x, 150), (x * 1.05, -240, 110), (x * 1.1 + 14, -240 - l * 0.5, 70), (x * 0.9, -240 - l, 20)], (90, 104, 82, 30), 44, SK, moss, up=(0, 0.2, 1), ridges=2, st=6, mat=MOSS, tag='moss')
FACE_EYES = [(31, 556, 43), (25, 446, 27), (20, 366, 20)]; EY = []
k0 = 0; head(); group(0, B0 - 1, -ST * 0.5, Zc(B0) + ST * 0.5); K0 = M.n; group(B0, B1, Zc(B0) + ST * 0.5, Zc(B1) - ST * 0.5); K1 = M.n
def outside(): return M.outside()
# ---- what grows on it, in each stretch (moss laid on the plates themselves)
def grow(i, L):
    S = M.outside(); b = 's%d' % i; z = Zc(i)
    for kind, a, dz, r in L:
        o = unit(V(math.cos(D(a)), math.sin(D(a)), 0)); h = S.ray(o * 700 + V(0, 0, z + dz * ST), -o)
        if not h: continue
        if kind == 'moss': M.pad(S, h[0], (r * 1.25, r), 26, b, moss, drape=200, out=o, long=(0, 0, 1), tufts=4)
        elif kind == 'cap': cap(h[0], unit(o + V(0.1, 0.35, 0.12)), r, b)
        else: shelf(h[0] - o * 6, o, r, b)
grow(6, [('moss', 62, 0.05, 104), ('cap', 38, 0.1, 58), ('cap', 27, -0.18, 38), ('cap', 45, -0.3, 30)]); grow(8, [('moss', 124, -0.1, 118), ('shelf', 158, 0.1, 78), ('shelf', 150, -0.25, 58)]); grow(4, [('shelf', 24, 0.0, 70), ('shelf', 32, 0.28, 50)]); K1 = M.n
grow(1, [('cap', 142, 0.1, 64), ('cap', 153, -0.2, 42), ('cap', 131, -0.24, 30), ('moss', 118, -0.05, 96)]); grow(2, [('moss', 58, 0.1, 110), ('shelf', 20, -0.1, 72)]); KG = M.n
group(B1 + 1, NS - 1, Zc(B1) - ST * 0.5, -ST * 15.1); grow(11, [('cap', 48, 0.0, 46), ('cap', 60, 0.24, 30), ('moss', 118, 0.0, 84)])
# ---- its end: the roots it is made of, coming apart
for j in range(9): a = j * 40 + 12; p = at(a, -ST * 14.6, -14); o = upof(p); l = 520 + 260 * math.sin(j * 2.3); M.strand([at(a, -ST * 13.9, 0), p, p + o * 40 + V(0, 0, -l * 0.4), p + o * (70 + 50 * math.sin(j * 1.7)) + V(18 * math.sin(j), 0, -l * 0.75), p + o * 30 + V(40 * math.sin(j * 2), 20 * math.cos(j * 3), -l)], [(30, 26), (34, 30), (25, 22), (16, 14), (3, 3)], 's13', rootc(j), sec=ngon(5, 90, (1, 0, 1, 0, 1)), n=10, up=upof, mat=ROOT, tag='tail', rigid=True)
print('built %.1fs' % (time.time() - T0)); gone = M.finish(reach=300.0, floor=0.26, tint=(0.66, 0.5, 0.52)); print('buried', gone, '%.1fs' % (time.time() - T0)); M.report()
# which corners belong to the stretch that may be laid again: by the pieces' numbers (what was grown on the first stretch after it counts to the first)
g = [1 if K0 <= k < K1 else 2 if k >= KG else 0 for k in M.K]; runs, s = [], 0
for i in range(1, len(g) + 1):
    if i == len(g) or g[i] != g[s]: runs.append((s, i, g[s])); s = i
pit = at(90 - 64, 0, 8); M.export(os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../public/beh_worm.json'), points=dict(runs=[list(r) for r in runs], rep=[5 + B0, 5 + B1, ST * (B1 - B0 + 1)], pit=[pit[0], pit[1], -ST * 0.10, 27], eye=EY))
