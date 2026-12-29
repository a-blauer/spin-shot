# The Mother Mold (NOTES 550): what the mold became that got into the dead dragon's warm heart, and what everything of the Blight sprouts from. The great sister of the Rotcap: a red
# toadstool as wide as a house on a body of pale stalk; the dragon's ribs grown round its last fire, and five of its horns through her cap for a crown; arms that hang to the floor and
# end in claws; and for legs the roots she came up with. No clothes on her: everything is grown.
# Bind pose: upright, arms out and down, x to HER LEFT, y up, z ahead, world units, the ground at 0. mother_body.js has the same joints ("points").      python3 beh_mother.py [OUTDIR]
import sys, os, math, time
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import numpy as np
from carve import *

T0 = time.time(); SIDES = ((0, 1), (1, -1))
BONES = ['pelvis', 'spine', 'chest', 'neck', 'head', 'jaw', 'cap', 'rib0', 'rib1', 'up0', 'lo0', 'hand0', 'up1', 'lo1', 'hand1'] + [f'f{s}{q}{j}' for s in (0, 1) for q in range(5) for j in 'ab'] + [f'g{i}{j}' for i in range(8) for j in 'abc'] + ['hair0', 'hair1', 'hair2']
P0, P1, P2, P3, P4 = (0, 330, 0), (0, 470, -5), (0, 640, -10), (0, 872, 12), (0, 996, 44); CAPP = (0, 1228, 32); HEART = (0, 652, 92); JAWP = (0, 1052, 44)
SH, EL, WR = (262, 815, -10), (597, 590, -40), (927, 375, 40)
M = Carve('mother', BONES, grain=8.0, seed=7); R = M.R
H = lambda *a: [hexc(h) for h in a]
STEM = H(0xe9dfc6, 0xdccfb2, 0xf2ead6, 0xcfc2a6, 0xe2d6c8); BARK_ = H(0x6b4733, 0x7f573c, 0x573828, 0x8d6646, 0x634434); IVO = H(0xf3e8cc, 0xe6d7b2, 0xd8c69c); HORNC, HORND = H(0x8a6a48, 0x3e2a1e); DARK, HOLE, FLESH = H(0x2a1a1c, 0x1c0f12, 0x5a2328)
RED = H(0xd4291c, 0xbd1f18, 0xe33a24, 0x9c1a18); WART = H(0xfbf4e2, 0xefe3c8); GILLC, GILLD = H(0xf0e2c6, 0xc7ae8c); BLUE = H(0x3f6fa0, 0x5a8fbe, 0x2f5a80, 0x4a8f96); WHITE = hexc(0xeef4f4); SHELF = H(0xd8572a, 0xb63a22, 0xf0c27a)

def blend(p, A, B, lo, hi): A, B = V(A), V(B); d = B - A; return sstep(lo, hi, float((V(p) - A) @ d) / float(d @ d))
def mixw(a, b, t): return {b: 1.0} if t >= 1 else {a: 1.0} if t <= 0 else {a: 1 - t, b: t}
def torso(p):
    y = p[1]
    if y < 420: return mixw('pelvis', 'spine', sstep(330, 440, y))
    if y < 640: return mixw('spine', 'chest', sstep(500, 620, y))
    return mixw('chest', 'neck', sstep(835, 905, y)) if y < 905 else mixw('neck', 'head', sstep(965, 1025, y))
def stiff(w):
    def fn(p): q = w(p); k = max(q, key=q.get); return {k: 1.0} if q[k] > 0.8 else {b: 0.5 for b in sorted(q, key=q.get)[-2:]}
    return fn
def tone(c, a=0.10): c = V(c) * R.uniform(1 - a, 1 + a); return c
def stalk(i=None, foot=0.8):     # pale flesh of the stalk; greyer and browner toward the ground, a little blue where mold has been at it
    b = tone(STEM[R.randrange(5) if i is None else i % 5], 0.05)
    def fn(p, n, t): c = mixc(b, BARK_[1], foot * 0.62 * sstep(420, 190, p[1])); c = mixc(c, BLUE[1], 0.16 * sstep(-0.2, -0.9, n[1])); return c
    return fn
def rnd(b, c, nn, s, k=0, tall=0.30):      # a round of mold: a cushion, blue, with the white it grows by round it. c: where, nn: off what it lies on, s: how big
    c = V(c); nn = unit(V(nn)); u = unit(cross(nn, V(0.31, 0.2, 0.93))); B = tone(BLUE[k % 4], 0.05)
    def fn(p, n, t): d = V(p) - c; r = float(np.linalg.norm(d - nn * float(d @ nn))) / s; return B * 0.66 if r < 0.2 else B if r < 0.62 else mixc(B, WHITE, 0.5) if r < 0.78 else WHITE
    M.lathe([(0, s * tall), (s * 0.52, s * tall * 0.78), (s * 0.74, s * 0.13), (s * 0.80, s * 0.14), (s * 1.0, s * 0.03), (s * 1.02, -s * 0.16)], tuple(c), b, fn, axis=tuple(nn), ahead=tuple(u), seg=10, mat=PETAL, tag='mold', wav=0.10, crease=40)
def pin(b, c, nn, h, k=0):       # the mold in fruit: a white stalk, a blue head
    c = V(c); nn = unit(V(nn)); g = unit(nn + V(math.sin(k * 2.3), 0.3, math.cos(k * 1.9)) * 0.30); t = c + g * h; M.strand([tuple(c - nn * 8), tuple(c + nn * h * 0.5), tuple(t)], [(h * 0.054 + 1.6,) * 2, (h * 0.040 + 1.3,) * 2, (h * 0.036 + 1.2,) * 2], b, WHITE, sec=ngon(4, hard=[0]), n=3, bev=0, mat=PLAIN, rigid=True, ends=('open', 'open'), tag='pin'); q = h * 0.13 + 3; M.lathe([(0, q * 0.95), (q * 0.75, q * 0.55), (q, -q * 0.1), (q * 0.6, -q * 0.8)], tuple(t), b, tone(BLUE[(k + 1) % 4], 0.05), axis=tuple(g), ahead=tuple(unit(cross(g, V(0.3, 0, 1)))), seg=6, mat=MOSS, tag='pin', crease=80)
def patch(b, at, out, s, k=0, pins=5, small=3, S=None):      # one great round, a few small ones by it, pins in between; laid on whatever is outermost there
    S = S or M.outside(); o = unit(V(out)); h = S.ray(V(at) + o * 260, -o, 600)
    if h is None: return
    c, n = h; n = unit(n + o * 0.8); rnd(b, c, n, s, k); u = unit(cross(n, V(0.2, 0.3, 0.9))); v = cross(n, u)
    for i in range(small + pins):
        a = k + i * 2.399; d = s * (1.12 + 0.22 * math.sin(i * 3.1 + k)) if i < small else s * (0.95 + 0.35 * math.sin(i * 1.7 + k)); q = S.ray(c + (u * math.cos(a) + v * math.sin(a)) * d + o * 200, -o, 500)
        if q is None or abs(float((q[0] - c) @ o)) > s * 1.3: continue
        if i < small: rnd(b, q[0], unit(q[1] + o * 0.7), s * (0.36 + 0.16 * math.sin(i * 2.7 + k)), k + i + 1)
        else: pin(b, q[0], unit(q[1] + o), s * (0.62 + 0.30 * math.sin(i * 2.1 + k)), k + i)
FIVE = ngon(5, 90, (1, 1, 0, 0, 1)); FLAT = [(8, 1.0, 1), (54, 0.94, 1), (90, 1.05, 0), (126, 0.94, 1), (172, 1.0, 1), (270, 0.5, 0)]; SIX = ngon(6, 90)

# ================================================================== the trunk: a stalk, hollow in front, where the fire is
OUT = [(232, 236, 222, 0), (300, 206, 190, 0), (380, 166, 150, -2), (470, 146, 128, -5), (560, 172, 146, -8), (650, 214, 172, -10), (735, 246, 186, -12), (805, 246, 176, -10), (858, 168, 136, 2), (900, 104, 100, 12), (960, 82, 84, 26), (1034, 88, 88, 42)]
def outl(y):
    for a, b in zip(OUT, OUT[1:]):
        if y <= b[0]: t = max(0.0, (y - a[0]) / (b[0] - a[0])); return tuple(a[k] + (b[k] - a[k]) * t for k in (1, 2, 3))
    return OUT[-1][1:]
def on(a, y, d=0.0): rx, rz, cz = outl(y); return V(math.cos(a) * (rx + d), y, cz + math.sin(a) * (rz + d))      # a: 0 to her left, a quarter turn is ahead
dip = lambda a, t: 1 - 0.74 * math.exp(-(((a - math.pi / 2 + math.pi) % TAU - math.pi) / 0.62) ** 4) * sstep(0.30, 0.42, t) * (1 - sstep(0.70, 0.80, t))
M.core(Carve.tube([(0, y, cz) for y, _, _, cz in OUT], [(rx - 22, rz - 22) for _, rx, rz, _ in OUT], sides=26, rings=19, shape=dip), torso, FLESH * 0.8, mat=ROOT, lit=0.30)
FRONT = math.pi / 2
for k in range(15):              # its fibres, broad and flat, all round but for the gate in front
    a0 = FRONT + 0.80 + (k + 0.5) / 15 * (TAU - 1.60); tw = 0.10 * math.sin(k * 1.9); P = [on(a0 + tw * (y - 500) / 300, y, 7 + 5 * math.sin(k * 2.3 + y * 0.012)) for y in (236, 300, 380, 470, 560, 650, 735, 800, 850, 900, 960, 1020)]; w = lambda y: outl(y)[0] * (TAU - 1.6) / 15 * 0.62
    M.strand(P, [(w(p[1]), 15) for p in P], torso, stalk(k), sec=FLAT, n=20, up=lambda p, t: V(p[0], 0, p[2] + 10), mat=WOOD, jag=0.05, ends=('open', 'open'), tag='stalk')
for k in range(7):               # below the gate
    a0 = FRONT + (k - 3) * 0.27; top = 512 - 26 * abs(k - 3) ** 1.3 * -0.6 + 14 * math.sin(k * 2.1); P = [on(a0, y, 9 + 4 * math.sin(k + y * 0.02)) for y in (236, 300, 380, 440, top)]; M.strand(P, [(44, 15), (38, 15), (30, 15), (25, 14), (8, 6)], torso, stalk(k + 2), sec=FLAT, n=9, up=lambda p, t: V(p[0], 0, p[2] + 10), mat=WOOD, jag=0.06, ends=('open', 'point'), tag='stalk')
for s, e in SIDES:               # the collarbones: the dragon's too
    M.strand([(e * 4, 822, 176), (e * 70, 836, 176), (e * 160, 862, 132), (e * 236, 880, 60), (e * 262, 876, -20)], [(15, 14), (24, 21), (22, 19), (20, 17), (9, 8)], 'chest', lambda p, n, t, c=tone(IVO[0] * V(1.0, 0.97, 0.88), 0.03): mixc(c, BARK_[1], 0.35 * sstep(170, 262, abs(p[0]))), sec=ngon(7, 90, (1, 1, 0, 1, 0, 0, 1)), n=13, up=(0, 1, 0.4), mat=BONE, jag=0.03, rigid=True, ends=('round', 'point'), tag='rib', lit=0.3)
for k in range(9):               # over it, up her throat
    a0 = FRONT + (k - 4) * 0.30; P = [on(a0 * 1.0, y, 4) for y in (838, 862, 890, 930, 980, 1024)]; M.strand(P, [(16, 8), (26, 13), (22, 13), (16, 11), (15, 10), (15, 9)], torso, stalk(k + 1), sec=FLAT, n=9, up=lambda p, t: V(p[0], 0.1, p[2]), mat=WOOD, jag=0.05, ends=('point', 'open'), tag='stalk')
TRUNK = M.outside()
# the dragon's ribs, grown in: five pairs, open in front
for s, e in SIDES:
    for i in range(5):
        y = 792 - 58 * i; rx, rz, cz = outl(y); q = (0.92, 1.0, 1.0, 0.98, 0.92)[i]; b = f'rib{s}'; r = (21, 24, 24, 21, 17)[i]
        P = [(e * 34, y + 40, cz - rz - 6), (e * rx * 0.62, y + 34, cz - rz * 0.72 - 16), (e * (rx + 22), y + 16, cz - 10), (e * (rx * 0.92 + 12), y - 10, cz + rz * 0.62 + 12), (e * rx * 0.56, y - 32, cz + rz + 24), (e * 46 * q, y - 46, cz + rz + 30 - 6 * i)]
        M.strand(P, [(r * 0.8, r * 0.7), (r, r * 0.8), (r * 1.1, r * 0.86), (r * 1.0, r * 0.8), (r * 0.8, r * 0.66), (r * 0.34, r * 0.3)], b, lambda p, n, t, c=tone(IVO[i % 2] * V(1.0, 0.97, 0.88), 0.04): mixc(c, BARK_[1], 0.45 * sstep(60, -170, p[2])), sec=ngon(7, 90, (1, 1, 0, 1, 0, 0, 1)), n=15, up=lambda p, t, cz=cz: V(p[0], 0, p[2] - cz), mat=BONE, jag=0.03, rigid=True, ends=('open', 'point'), tag='rib', lit=0.3)
# the torn cup she grew out of, round her hips: thick flaps that stand up and out
for k in range(11):
    a = (k + 0.3) / 11 * TAU; x, z = math.cos(a), math.sin(a); w = 78 + 14 * math.sin(k * 2.7); h = 118 + 34 * math.sin(k * 1.9 + 1); o = 34 + 16 * math.sin(k * 3.1); t = V(-z, 0, x); c = V(x * 214, 218, z * 200); u = unit(V(x * o, h, z * o)); n = unit(V(x, 0.18, z)); c0 = tone(STEM[k % 5], 0.06)
    M.shard([tuple(c + t * w * s1 + u * h * s2 + n * d) for s1, s2, d in ((-0.62, -0.30, 6), (0.62, -0.30, 6), (0.70, 0.20, 12), (0.54, 0.62, 16), (0.26, 0.80, 22), (0.05, 1.05, 30), (-0.22, 0.74, 22), (-0.50, 0.66, 16), (-0.70, 0.22, 12))], tuple(n), 20, 'pelvis', lambda p, nn, tt, c0=c0: mixc(mixc(c0, BARK_[3], 0.55 * sstep(330, 190, p[1])), RED[3], 0.10), dome=10, mat=WOOD, tag='cup', bev=5, back=True)
    if k % 2 == 0: q = c + u * h * 0.22 + n * 20; M.hull(tuple(q), (13, 11, 7), 'pelvis', WART[k % 2] * 0.94, k=9, axes=(tuple(t), tuple(u), tuple(n)), mat=BONE, tag='wart', jit=0.05)

# ================================================================== her legs: eight great roots. Hip, knee, ankle, tip
LEGS = []
for i in range(8):
    a = (i + 0.5) / 8 * TAU; d = V(math.cos(a), 0, math.sin(a)); A, B, C, D = d * 128 + V(0, 262, 0), d * 372 + V(0, 344, 0), d * 610 + V(0, 146, 0), d * 806 + V(0, 8, 0); LEGS.append([A, B, C, D]); n3 = [f'g{i}{j}' for j in 'abc']; i0 = len(M.P)
    def w(p, A=A, B=B, C=C, D=D, n3=n3):
        t = blend(p, A, B, -0.25, 0.12)
        if t < 1: return mixw('pelvis', n3[0], t)
        t = blend(p, A, B, 0.84, 1.14)
        if t < 1: return mixw(n3[0], n3[1], t)
        return mixw(n3[1], n3[2], blend(p, B, C, 0.86, 1.12))
    X = Axis([A - d * 60 + V(0, 10, 0), A, lerp(A, B, 0.55) + V(0, 26, 0), B, lerp(B, C, 0.5) + V(0, 14, 0), C, lerp(C, D, 0.55) - V(0, 4, 0), D], [96, 94, 84, 78, 62, 50, 33, 12], n=44, ref=(0, 1, 0)); M.core(X.surf(sides=9, rings=13), w, BARK_[1] * 0.78, mat=ROOT, lit=0.48); b0 = BARK_[i % 5]
    cc = lambda base: (lambda p, n, t, c=tone(base, 0.07): mixc(mixc(c, STEM[1], 0.70 * sstep(330, 150, math.hypot(p[0], p[2]))), BARK_[2], 0.4 * sstep(60, 0, p[1])))
    for k in range(5): r = (44, 36, 46, 34, 40)[k]; P = X.wind(k / 5 * TAU + 0.4 * i, 0.34 * (1 if i % 2 else -1), 0.02, 0.985, n=9, lift=lambda u, k=k: 6 + 7 * math.sin(k * 2 + u * 8), wave=0.10, ph=k * 1.7); M.strand(P, [(r * q, r * q * 0.62) for q in (0.9, 1.05, 1.05, 1.0, 0.9, 0.75, 0.58, 0.38, 0.16)], w, cc(BARK_[(i + k) % 5]), sec=FIVE, n=15, up=X.out, mat=ROOT, jag=0.06, ends=('open', 'point'), tag='leg')
    for k in range(3): t = (0.40, 0.60, 0.78)[k]; q = X.on(t, FRONT + (0.5 if k % 2 else -0.6), 0); u = unit(V(X.out(q)) + d * 0.7 + V(0, 0.25, 0)); L = (92, 74, 52)[k]; M.strand([q - u * 12, q + u * L * 0.55, q + u * L + V(0, 10, 0)], [(17, 17), (11, 11), 2], n3[min(2, k)] if k else n3[1], HORND if k == 9 else cc(BARK_[2]), sec=ngon(5), n=4, mat=HORN, rigid=True, ends=('open', 'point'), tag='thorn')
    if i % 2 == 0: patch(n3[0], tuple(lerp(A, B, 0.80)), tuple(V(0, 1, 0) + d * 0.2), 46, i, pins=5, small=3, S=M.outside(i0))
    elif i % 4 == 1: patch(n3[1], tuple(lerp(B, C, 0.35)), tuple(V(0, 1, 0) + d * 0.5), 34, i, pins=3, small=2, S=M.outside(i0))

# ================================================================== her arms: stalk at the shoulder, root at the wrist, claws of horn
def shelf(c, out, r, bone, t=0.30, col=0):
    out = unit(V(out)); up = unit(V(0, 1, 0) - out * out[1]); c = V(c); M.lathe([(0, r * t), (r * 0.55, r * t * 0.95), (r * 0.86, r * t * 0.60), (r * 0.98, r * t * 0.12), (r, -r * t * 0.10), (r * 0.88, -r * t * 0.34), (0, -r * t * 0.6)], tuple(c), bone, lambda p, n, T: GILLC if n @ up < -0.30 else (lambda q: SHELF[2] if q > 0.88 else mixc(SHELF[1], SHELF[0], 0.5 + 0.5 * math.sin(q * 15)))(float(np.linalg.norm(p - c)) / r), axis=tuple(up), ahead=tuple(out), arc=(-1.75, 1.75), seg=11, tag='shelf', wav=0.05, mat=WOOD)
HAND = {}
def arm(s, e):
    X3 = lambda p: V(p[0] * e, p[1], p[2]); sh, el, wr = X3(SH), X3(EL), X3(WR); up, lo, hd = f'up{s}', f'lo{s}', f'hand{s}'; i0 = len(M.P)
    def w(p):
        a = blend(p, sh, el, -0.18, 0.18)
        if a < 1: return mixw('chest', up, a)
        a = blend(p, sh, el, 0.86, 1.14); return mixw(up, lo, a) if a < 1 else mixw(lo, hd, blend(p, el, wr, 0.95, 1.08))
    A = Axis([sh + V(-e * 120, -10, 0), sh, lerp(sh, el, 0.5), el, lerp(el, wr, 0.38), lerp(el, wr, 0.75), wr], [(110, 100), (112, 104), (78, 78), (74, 74), (88, 86), (74, 70), (52, 46)], n=56); fade = lambda p: sstep(0.35, 1.25, blend(p, sh, el, 0, 1) + blend(p, el, wr, 0, 1)); M.core(A.surf(sides=12, rings=16), w, lambda p, n, t: mixc(STEM[3] * 0.72, BARK_[1] * 0.80, fade(p)), mat=ROOT, lit=0.60)
    def col(k): c0, c1 = tone(STEM[k % 5], 0.05), tone(BARK_[(k + s) % 5], 0.06); return lambda p, n, t: mixc(c0, c1, fade(p))
    # six strands of it from the breast and the back over the shoulder down to the hand
    st = [((e * 60, 842, 118), (e * 180, 842, 108)), ((e * 40, 884, 40), (e * 176, 886, 30)), ((e * 70, 850, -136), (e * 190, 858, -112)), ((e * 120, 700, -176), (e * 218, 760, -124)), ((e * 176, 640, 40), (e * 236, 706, 26)), ((e * 128, 742, 176), (e * 212, 772, 118))]
    for k, (p0, p1) in enumerate(st):
        r = (46, 52, 50, 44, 42, 48)[k]; a0 = min((i / 36 * TAU for i in range(36)), key=lambda a: float(np.linalg.norm(A.on(0.20, a, 30) - V(p1)))); P = A.wind(a0 + e * 0.12, e * 0.42, 0.22, 1.0, n=9, lift=lambda u, k=k: 9 + 7 * math.sin(k * 2.4 + u * 7), wave=0.06, ph=k * 1.9)
        M.strand([p0, p1] + P, [(r * 0.34, r * 0.24), (r * 0.95, r * 0.56)] + [(r * q, r * q * 0.60) for q in (1.08, 1.06, 1.0, 0.98, 1.04, 1.06, 1.0, 0.88, 0.70)], w, col(k), sec=FIVE, n=22, up=lambda p, t: A.out(p) if abs(p[0]) > 230 else unit(V(p) - V(0, 760, -10)), mat=ROOT, jag=0.05, ends=('point', 'open'), tag='arm')
    for k in range(5):           # and over the round of the shoulder
        z = (112, 52, -10, -74, -128)[k]; q = (44, 50, 52, 50, 42)[k]; M.strand([sh + V(-e * 150, (30, 58, 72, 58, 22)[k], z * 0.9), sh + V(-e * 40, (92, 112, 118, 106, 80)[k], z), sh + V(e * 110, (40, 62, 66, 54, 30)[k], z * 0.92), sh + V(e * 226, (-78, -58, -52, -62, -84)[k], z * 0.72 - 12)], [(q * 0.3, q * 0.24), (q, q * 0.5), (q * 1.05, q * 0.52), (q * 0.35, q * 0.24)], lambda p, sh=sh, up=up, e=e: mixw('chest', up, sstep(-110, 60, float((V(p) - sh)[0]) * e)), col(k + 1), sec=FIVE, n=11, up=lambda p, t, sh=sh: V(p) - sh + V(0, 40, 0), mat=ROOT, jag=0.05, ends=('point', 'point'), tag='arm')
    for k in range(7):           # and round the elbow, between the others
        q = (40, 34, 42, 36, 38, 34, 40)[k]; P = A.wind(k / 7 * TAU + 0.35, e * 0.30, 0.33 + 0.02 * (k % 3), 0.84 - 0.03 * (k % 2), n=8, lift=lambda u, k=k: 3 + 5 * math.sin(k * 1.7 + u * 6), wave=0.05, ph=k * 1.3); M.strand(P, [(q * f_, q * f_ * 0.52) for f_ in (0.3, 0.86, 1.05, 1.1, 1.1, 1.0, 0.8, 0.25)], w, col(k + 2), sec=FIVE, n=13, up=A.out, mat=ROOT, jag=0.05, ends=('point', 'point'), tag='arm')
    for k in range(3): P = A.wind(k * 2.1 + 0.7, -e * 0.55, 0.30 + 0.17 * k, 0.60 + 0.15 * k, n=8, lift=lambda u: 4 + 34 * min(1.0, 4.5 * u, 4.5 * (1 - u)), wave=0.1, ph=k * 2); M.strand(P, [(16 * q, 13 * q) for q in (0.3, 0.9, 1, 1, 1, 0.9, 0.6, 0.2)], w, tone((BARK_[2], BARK_[3], STEM[3])[k]), sec=FIVE, n=12, up=A.out, mat=ROOT, jag=0.05, ends=('point', 'point'), tag='arm')
    ax = unit(wr - el); back = unit(flat(V(e * 0.35, 0.80, -0.55), ax)); aside = cross(ax, back)
    # the forearm: slabs of bark over the outside of it, and a row of the dragon's claws
    M.hull(tuple(el + V(0, 4, 0)), (80, 74, 82), {up: 0.5, lo: 0.5}, tone(BARK_[1], 0.03), k=26, jit=0.07, bev=0.10, mat=ROOT, tag='arm', lit=0.45)      # the knot of her elbow
    for k in range(10):
        o = -back * math.cos((k - 4.5) * 0.47) + aside * math.sin((k - 4.5) * 0.47); q = (32, 30, 36, 34, 36, 34, 36, 32, 34, 30)[k]; M.strand([lerp(el, wr, t) + o * h for t, h in ((-0.10, 62), (0.10, 88), (0.32, 100), (0.58, 92), (0.80, 74), (0.99, 54))], [(q * 0.4, q * 0.3), (q, q * 0.56), (q * 1.08, q * 0.60), (q, q * 0.58), (q * 0.8, q * 0.5), (q * 0.5, q * 0.4)], w, tone(BARK_[(k + 2) % 5], 0.06), sec=FIVE, n=11, up=lambda p, t, o=o: tuple(o), mat=ROOT, jag=0.06, ends=('point', 'open'), tag='arm')
    S = A.surf(sides=16, rings=26).grow(22)
    for k in range(6): row = k // 3; a = (k % 3 - 1) * 0.62; o = back * math.cos(a) + aside * math.sin(a); p = el + ax * (22 + 118 * row + 16 * math.sin(k * 2.2)) + o * 130; M.plate(S, tuple(p), tuple(ax), 172 - 18 * row, 92 - 8 * row, 17, lo, tone(BARK_[(k + 1) % 5], 0.08), mat=BARK, st=5, tag='bark', curl=8, end=('blunt', 'split', 'point')[k % 3], sink=0.5)
    for k in range(4): p = el + ax * (34 + 82 * k) + back * (92 - 5 * k); L = 108 - 17 * k; dr = unit(back * 0.86 - ax * 0.62); M.strand([p - dr * 26, p + dr * L * 0.45, p + dr * L * 0.85 - ax * L * 0.10, p + dr * L - ax * L * 0.34], [(22 - 2.4 * k, 20 - 2.2 * k), (17 - 2 * k, 15 - 2 * k), (9 - k, 8 - k), 1.4], lo, lambda p_, n, t, a=p, b=p + dr * L: mixc(IVO[2], HORND, sstep(0.45, 1.05, blend(p_, a, b, 0, 1))), sec=ngon(6), n=7, up=tuple(aside), mat=HORN, rigid=True, ends=('open', 'point'), tag='spur')
    # brackets on her shoulder, with the light on them, and what stands on top
    for k, (dx, dy, dz, r) in enumerate(((58, 96, -6, 150), (118, 38, 20, 128), (166, -26, -10, 104))): shelf(sh + V(e * dx, dy, dz), (e * 0.95, 0.12, (0.10, 0.34, -0.22)[k]), r, {'chest': 0.4, up: 0.6} if k == 0 else up)
    patch('chest', tuple(sh + V(-e * 70, 80, -70)), (e * 0.1, 1, -0.3), 52, s, pins=6, small=3); patch(lo, tuple(lerp(el, wr, 0.42)), tuple(aside * 0.8 * (1 if s == 0 else -1) + V(0, 0.6, 0)), 30, s + 2, pins=3, small=2, S=M.outside(i0))
    # ---- the hand: y along the fingers, z the back of it, the thumb on the side of +x (her left hand) or -x
    Y = ax; Z = back; XX = cross(Y, Z); Q = lambda x, y, z: wr + XX * (e * x) + Y * y + Z * z; HAND[s] = [list(XX), list(Y), list(Z)]
    M.hull(tuple(Q(0, 62, 0)), (66, 72, 34), hd, tone(BARK_[1], 0.04), axes=(tuple(XX), tuple(Y), tuple(Z)), k=22, sq=0.7, jit=0.05, bev=0.10, mat=ROOT, tag='palm', lit=0.4)
    for k in range(4): x = -51 + 34 * k; M.strand([Q(x * 0.55, -26, 22), Q(x * 0.8, 30, 36), Q(x, 84, 36), Q(x * 1.04, 118, 26)], [(15, 12), (18, 14), (19, 15), (15, 12)], hd, tone(BARK_[(k + 2) % 5], 0.06), sec=FIVE, n=7, up=tuple(Z), mat=ROOT, rigid=True, ends=('point', 'open'), tag='palm', lit=0.4)
    for k in range(3): x = -38 + 34 * k; M.strand([Q(x * 0.5 + 6, -30, -18), Q(x * 0.9, 16, -34), Q(x * 1.05, 66, -38), Q(x * 1.12, 112, -20)], [(14, 10), (21, 14), (24, 16), (17, 11)], hd, tone(BARK_[(k + 3) % 5], 0.06), sec=FIVE, n=8, up=tuple(-Z), mat=ROOT, rigid=True, jag=0.05, ends=('point', 'round'), tag='palm', lit=0.4)
    F = []
    for q in range(5):
        b = [f'f{s}{q}{j}' for j in 'ab']
        if q < 4: x, sp, L1, L2, r = ((-52, -0.17, 88, 74, 21), (-18, -0.05, 100, 84, 23), (18, 0.05, 98, 82, 23), (52, 0.18, 84, 70, 20))[q]; o = Q(x, 108, 6); d1 = unit(Y + XX * e * sp - Z * 0.05); z1 = unit(Z - d1 * float(Z @ d1))
        else: o = Q(58, 28, -6); d1 = unit(XX * e * 0.80 + Y * 0.62 - Z * 0.22); z1 = unit(flat(Z * 0.7 + XX * e * -0.3 + Y * 0.3, d1)); L1, L2, r = 78, 66, 24
        d2 = unit(d1 - z1 * 0.16); m = o + d1 * L1; t = m + d2 * L2; F.append([list(o), list(m), list(t), list(z1)]); c = tone(BARK_[(q * 2 + s) % 5], 0.05)
        M.strand([o - d1 * 22, o + d1 * L1 * 0.4, m + d1 * 4], [(r * 0.92, r * 0.90), (r * 0.98, r * 0.94), (r * 1.06, r * 1.02)], b[0], c, sec=SIX, n=5, up=tuple(z1), mat=ROOT, rigid=True, jag=0.03, ends=('open', 'round'), tag='finger', lit=0.4); M.hull(tuple(m + z1 * r * 0.35), (r * 0.95, r * 1.0, r * 0.80), b[0], BARK_[2], axes=(tuple(cross(d1, z1)), tuple(d1), tuple(z1)), k=10, jit=0.05, mat=ROOT, tag='finger', lit=0.4)
        M.strand([m - d2 * 6, m + d2 * L2 * 0.5, t], [(r * 0.94, r * 0.92), (r * 0.90, r * 0.88), (r * 0.80, r * 0.76)], b[1], c * 0.94, sec=SIX, n=4, up=tuple(z1), mat=ROOT, rigid=True, jag=0.03, ends=('open', 'open'), tag='finger', lit=0.4)
        cl = 86 if q < 4 else 70; M.strand([t - d2 * 16 + z1 * 3, t + d2 * cl * 0.36 + z1 * 7, t + d2 * cl * 0.74 - z1 * 2, t + d2 * cl - z1 * 22], [(r * 0.86, r * 0.80), (r * 0.72, r * 0.68), (r * 0.40, r * 0.40), 1.2], b[1], lambda p_, n, tt, a=t, bb=t + d2 * cl: mixc(IVO[1], HORND, sstep(0.25, 1.0, blend(p_, a, bb, 0, 1))), sec=ngon(6), n=8, up=tuple(z1), mat=HORN, rigid=True, ends=('open', 'point'), tag='claw', lit=0.5)
    FIN[s] = F
FIN = {}
for s, e in SIDES: arm(s, e)

# ================================================================== her head: a skull of stalk under the cap. f(x, y, z) from the head's joint
HK = 1.24; f = lambda x, y, z: V(P4[0] + x * HK, P4[1] + y * HK, P4[2] + z * HK); rk = lambda L: [tuple(q * HK for q in (r_ if isinstance(r_, tuple) else (r_, r_))) for r_ in L]
FACE = [(2, 56, 84, 62), (34, 74, 98, 66), (66, 94, 98, 70), (96, 86, 80, 74), (128, 94, 96, 78), (160, 92, 92, 80), (196, 70, 60, 74)]      # y, half as wide, how far ahead, how far behind
def fring(y, w, zf, zb): return [f(math.sin(a) * w * (1.0 if math.cos(a) > 0 else 0.96), y, math.cos(a) * zf if math.cos(a) > 0 else math.cos(a) * zb) for a in (i / 16 * TAU for i in range(16))]
SK = tone(IVO[1], 0.0) * 0.97; M.loft([fring(*r) for r in FACE], 'head', lambda p, n, t: mixc(SK, STEM[3], 0.5 * sstep(0.2, -0.6, n[2])), hard=[1, 0] * 8, C=[f(0, r[0], 0) for r in FACE], mat=BONE, bev=0.10, rigid=True, ends=('open', 'round'), tag='skull', lit=0.35)
M.hull(tuple(f(0, -8, 30)), (62, 56, 62), 'head', HOLE, k=22, jit=0.02, mat=PLAIN, tag='maw', lit=0.5)
M.loft([[tuple(f(x * w, y, z - 26 * abs(x) ** 2.2)) for x in (-1, -0.72, -0.38, 0, 0.38, 0.72, 1)] + [tuple(f(x * w * 0.9, y, z - 60)) for x in (1, 0, -1)] for y, w, z in ((24, 64, 100), (40, 62, 106), (58, 50, 110), (76, 36, 112), (92, 20, 112))], 'head', lambda p, n, t: mixc(IVO[1], IVO[0], 0.5 + 0.5 * math.sin(p[0] * 0.09)), hard=[1, 0, 0, 0, 0, 0, 1, 1, 0, 1], C=[tuple(f(0, y, 60)) for y in (24, 40, 58, 76, 92)], mat=BONE, bev=0.08, rigid=True, ends=('open', 'open'), tag='skull', lit=0.42)      # over the teeth, up to between her eyes
for s, e in SIDES:
    M.shard([tuple(f(e * x, y, z)) for x, y, z in ((11, 88, 99), (20, 70, 99), (46, 60, 96), (74, 74, 82), (84, 104, 70), (70, 128, 80), (44, 128, 95), (18, 110, 101))], (e * 0.26, -0.04, 1), 5, 'head', HOLE, dome=-14, mat=PLAIN, tag='socket', bev=1.0, lit=0.4)      # the sockets; her eyes are drawn in the game
    M.strand([f(e * 3, 100, 116), f(e * 22, 122, 128), f(e * 56, 146, 118), f(e * 92, 166, 72), f(e * 108, 178, 18)], rk([(14, 14), (22, 21), (21, 20), (15, 14), (4, 4)]), 'head', tone(IVO[0], 0.03), sec=SIX, n=11, up=lambda p, t: V(p) - f(0, 118, 0), mat=BONE, rigid=True, jag=0.04, ends=('round', 'point'), tag='brow', lit=0.42)
    M.strand([f(e * 48, 36, 96), f(e * 66, 50, 100), f(e * 90, 68, 78), f(e * 106, 92, 34), f(e * 104, 118, -12)], rk([(6, 6), (14, 13), (18, 16), (14, 12), (5, 5)]), 'head', tone(IVO[1], 0.03), sec=SIX, n=10, up=lambda p, t: V(p) - f(0, 80, 0), mat=BONE, rigid=True, jag=0.04, ends=('point', 'point'), tag='cheek', lit=0.42)      # from the corner of her mouth, under the eye, out to the ear
    M.shard([tuple(f(e * x, y, z)) for x, y, z in ((3, 84, 115), (9, 72, 115), (15, 55, 113), (11, 50, 113), (3, 58, 116))], (e * 0.18, 0, 1), 4, 'head', HOLE, mat=PLAIN, tag='nose', bev=0.6, lit=0.4)
    for k in range(2): M.strand([f(e * (90 - 12 * k), 44 - 40 * k, 36 + 24 * k), f(e * (98 - 12 * k), 6 - 38 * k, 32 + 22 * k), f(e * (90 - 12 * k), -44 - 32 * k, 22 + 16 * k)], rk([(9, 8), (8, 7), 1.5]), 'head' if k == 0 else 'jaw', tone(STEM[3], 0.05), sec=FIVE, n=5, up=(e, 0, 0.3), mat=ROOT, rigid=True, ends=('open', 'point'), tag='rootlet', lit=0.4)
M.strand([f(0, 150, 100), f(0, 124, 118), f(0, 102, 122), f(0, 86, 118)], rk([(5, 5), (9, 9), (10, 9), (5, 4)]), 'head', tone(IVO[0], 0.02), sec=SIX, n=7, up=(0, 0, 1), mat=BONE, rigid=True, ends=('point', 'point'), tag='nose', lit=0.42)
def tooth(c, d, L, r, b, k): c, d = V(c), unit(V(d)); L *= HK; r *= HK; M.strand([c - d * 12, c + d * L * 0.5, c + d * L], [(r, r * 0.86), (r * 0.74, r * 0.64), 0.8], b, lambda p, n, t, c=c, d=d, L=L: mixc(IVO[2] * 0.9, IVO[0], sstep(0.0, 0.6, float((V(p) - c) @ d) / L)), sec=ngon(5), n=4, up=tuple(unit(V(c[0], 0, c[2] - P4[2]))), mat=BONE, rigid=True, jag=0.05, ends=('open', 'point'), tag='tooth', lit=0.55)
gum = lambda a, y, q=1.0: f(math.sin(a) * 66 * q, y, math.cos(a) * 92 * q + 4)
M.strand([gum(a, 26 - 5 * abs(a) ** 2) for a in (-1.32, -0.9, -0.45, 0, 0.45, 0.9, 1.32)], rk([(6, 6), (11, 10), (13, 11), (13, 11), (13, 11), (11, 10), (6, 6)]), 'head', tone(IVO[1], 0.02), sec=SIX, n=17, up=lambda p, t: V(p) - f(0, 24, 0), mat=BONE, rigid=True, jag=0.04, ends=('point', 'point'), tag='gum', lit=0.45)
for k in range(9): u = (k - 4) / 4; a = u * 1.14; tooth(gum(a, 20 - 5 * abs(a) ** 2), (math.sin(a) * 0.10, -1, 0.06), (26, 38, 64, 40, 44, 42, 60, 40, 24)[k], 13 if k in (2, 6) else 10.5, 'head', k)
# the jaw: hinge under her ears, a chin like a ploughshare, teeth that stand up between the others, two of them tusks
JW = [(-92, 64, 0), (-92, 6, 22), (-66, -52, 74), (0, -80, 108), (66, -52, 74), (92, 6, 22), (92, 64, 0)]; M.strand([f(*p) for p in JW], rk([(8, 11), (15, 18), (19, 21), (23, 24), (19, 21), (15, 18), (8, 11)]), 'jaw', tone(IVO[1], 0.02), sec=SIX, n=21, up=lambda p, t: V(p) - f(0, 30, 0), mat=BONE, rigid=True, jag=0.03, ends=('round', 'round'), tag='jaw', lit=0.45)
M.hull(tuple(f(0, -60, 62)), (62 * HK * 0.8, 16, 50 * HK), 'jaw', FLESH, k=18, jit=0.03, mat=PLAIN, tag='tongue', lit=0.5); M.hull(tuple(f(0, -94, 112)), (17 * HK, 22 * HK, 15 * HK), 'jaw', IVO[1], k=14, jit=0.06, mat=BONE, tag='jaw', lit=0.45)
for k in range(8): u = (k - 3.5) / 3.5; a = u * 1.0; q = 0.90; tooth(f(math.sin(a) * 61, -66 + 24 * abs(u) ** 1.6, math.cos(a) * 88 + 2), (math.sin(a) * 0.08, 1, 0.02), (40, 34, 50, 40, 42, 48, 36, 42)[k], 12 if k in (2, 5) else 10, 'jaw', k)
for s_, e in SIDES: M.strand([f(e * 74, -46, 66), f(e * 90, -34, 76), f(e * 98, 0, 86), f(e * 90, 36, 98)], rk([(12, 11), (12, 11), (8, 8), 1.2]), 'jaw', lambda p, n, t: mixc(IVO[1], IVO[0], 0.5), sec=ngon(6), n=8, up=(e, 0, 0.4), mat=HORN, rigid=True, ends=('open', 'point'), tag='tooth', lit=0.55)
# threads of mold that hang from under the cap, behind her and at her sides, white going blue
for k in range(17):
    a = FRONT + 1.28 + (k + 0.5) / 17 * (TAU - 2.56); x, z = math.cos(a), math.sin(a); L = 250 + 80 * math.sin(k * 2.6) + (50 if z < -0.5 else 0); b = 'hair0' if x > 0.62 else 'hair1' if x < -0.62 else 'hair2'; o = 112 + 10 * math.sin(k * 3.3); sw = 40 if abs(x) > 0.6 else 66; w0 = 25 + 7 * math.sin(k * 1.3)
    g_ = lambda x, y, z: V(P4[0] + x, P4[1] + y, P4[2] + z); M.lock([g_(x * o, 210, z * o - 6), g_(x * (o + 30), 130, z * (o + 30) - 10), g_(x * (o + sw + 8), 20, z * (o + sw + 8) - 16), g_(x * (o + sw + 20), -L * 0.45, z * (o + sw + 20) - 22), g_(x * (o + sw - 4) + 12 * math.sin(k * 5), -L * 0.92, z * (o + sw - 4) - 20)], [w0 * 0.8, w0 * 1.1, w0 * 1.15, w0 * 0.8, 3], 15, b, lambda p, n, t, c=tone(WHITE, 0.05), L=L: mixc(mixc(STEM[2], c, 0.5), BLUE[1], 0.62 * sstep(1000, 700, p[1])), up=(x, 0.1, z), ridges=3, st=9, mat=FUR, tag='threads', dark=0.8, lit=0.62)

# ================================================================== the cap. It sits a little back on her head
tl = -0.15; cy, sy = math.cos(tl), math.sin(tl); cp = lambda x, y, z: V(CAPP[0] + x, CAPP[1] + y * cy - z * sy, CAPP[2] + y * sy + z * cy); AXC = (0, cy, sy); AHC = (0, -sy, cy)
PROF = [(0, 246), (70, 242), (150, 224), (232, 190), (308, 142), (376, 82), (430, 14), (460, -48), (468, -88)]; RIM = [(468, -88), (455, -110), (430, -102)]
def capc(p, n, t): q = V(p) - V(CAPP); r = math.hypot(q[0], q[2]); a = math.atan2(q[2], q[0]); c = mixc(RED[2], RED[0], 0.5 + 0.5 * math.sin(a * 13 + r * 0.01)); c = mixc(c, RED[3], 0.45 * sstep(330, 470, r) * (0.5 + 0.5 * math.sin(a * 29))); return mixc(c, hexc(0xf0a050), 0.30 * sstep(445, 468, r))
wv_ = lambda a: 0.030 * math.sin(a * 3 + 0.6) + 0.022 * math.sin(a * 5 + 2.1) + 0.012 * math.sin(a * 11); dy_ = lambda a: 15 * math.sin(a * 3 + 2.0) + 9 * math.sin(a * 7 + 0.7)
N_ = 34; cr_ = lambda r, y, a: tuple(cp(math.sin(a) * max(r, 6) * (1 + wv_(a) * (r / 468) ** 2), y + dy_(a) * (r / 468) ** 4, math.cos(a) * max(r, 6) * (1 + wv_(a) * (r / 468) ** 2))); rings = [[cr_(r, y, i / N_ * TAU) for i in range(N_)] for r, y in PROF]
M.loft([[cr_(r, y, i / N_ * TAU) for i in range(N_)] for r, y in RIM], 'cap', lambda p, n, t: mixc(RED[3], GILLC, 0.35), hard=[0] * N_, C=[tuple(cp(0, 3000, 0))] * 3, mat=PETAL, bev=0, rigid=True, tag='under', lit=0.45)
i0 = M.loft(rings, 'cap', capc, hard=[1, 0] * (N_ // 2), C=[tuple(cp(0, y - 60, 0)) for _, y in PROF], mat=PETAL, bev=0.10, rigid=True, tag='cap', ends=('open', 'open')); DOME = M.of(i0)
G0 = [[cr_(r, y, i / N_ * TAU) for i in range(N_)] for r, y in ((436, -100), (340, -58), (230, -26), (100, -8))]; M.loft(G0, 'cap', lambda p, n, t: mixc(GILLD, FLESH, 0.35), hard=[0] * N_, C=[tuple(cp(0, y + 3000, 0)) for y in (-100, -58, -26, -8)], mat=PLAIN, bev=0, rigid=True, tag='under', lit=0.42)
for i in range(52):              # her gills
    a = (i + 0.5) / 52 * TAU; long = i % 2 == 0; r0, r1 = (104 if long else 236), 442 * (0.985 + 0.02 * math.sin(i * 2.3)); c = lambda r, y: V(cp(math.sin(a) * r, y, math.cos(a) * r)); y_ = lambda r: -8 - 92 * ((r - 100) / 336) ** 1.5; rr = [r0, (r0 + r1) / 2, r1]; M.sheet([[tuple(c(r, y_(r) + 5)) for r in rr], [tuple(c(r, y_(r) - (30 if long else 22) * (0.55 + 0.45 * math.sin((r - r0) / (r1 - r0) * math.pi)))) for r in rr]], tuple(cross(unit(c(200, 0) - c(100, 0)), V(AXC))), 3.0, 'cap', tone(GILLC, 0.05), hard=[1, 1, 1], mat=PLAIN, rigid=True, tag='gill', bev=0, lit=0.45)
k = 0
for r, n, s0 in ((0, 1, 44), (96, 6, 36), (188, 9, 33), (276, 13, 29), (356, 16, 24), (418, 17, 19)):      # white warts
    for i in range(n):
        a = i / max(1, n) * TAU + r * 0.013 + 0.2 * math.sin(k * 3.7); rr = r + 20 * math.sin(k * 2.9) * min(1, r / 90); k += 1
        if k % 9 == 4: continue
        h = DOME.ray(cp(math.sin(a) * rr, 420, math.cos(a) * rr), -V(AXC)); 
        if h is None: continue
        p, n_ = h; z_ = float(s0) * (0.8 + 0.4 * R.random()); u = unit(cross(n_, V(0.3, 0.2, 1))); v_ = cross(n_, u); M.lathe([(0, z_ * 0.46), (z_ * 0.62, z_ * 0.36), (z_, z_ * 0.04), (z_ * 1.02, -z_ * 0.2)], tuple(p), 'cap', tone(WART[k % 2], 0.03), axis=tuple(n_), ahead=tuple(u), seg=7, mat=BONE, tag='wart', wav=0.12, crease=25)
# the dragon's horns, come up through it: a crown
for i, (a, r, L, th) in enumerate(((0.0, 118, 176, 25), (1.12, 150, 226, 29), (-1.12, 150, 226, 29), (2.35, 156, 262, 32), (-2.35, 156, 262, 32))):
    d = V(math.sin(a), 0, math.cos(a)); b = cp(d[0] * r, 196, d[2] * r); o = lambda q, h: V(cp(d[0] * (r + q), 196 + h, d[2] * (r + q))); M.strand([o(-10, -40), o(22, L * 0.30), o(66, L * 0.66), o(78, L * 0.92), o(56, L * 1.16)], [(th * 1.1, th * 1.05), (th, th * 0.94), (th * 0.70, th * 0.66), (th * 0.40, th * 0.38), 1.6], 'cap', lambda p, n, t, b=b, L=L: mixc(IVO[1], HORND, 0.85 * sstep(0.45, 1.05, float((V(p) - b) @ V(AXC)) / (L * 1.1))), sec=ngon(7), n=14, up=tuple(-d), mat=HORN, rigid=True, jag=0.03, ends=('open', 'point'), tag='horn')
    for q in range(3): M.lathe([(th * (1.10 - 0.13 * q), 6), (th * (1.26 - 0.13 * q), 0), (th * (1.10 - 0.13 * q), -7)], tuple(o(4 + 13 * q, L * (0.06 + 0.13 * q))), 'cap', IVO[2] * 0.9, axis=tuple(unit(o(22, L * 0.3) - o(0, 0))), seg=9, mat=HORN, tag='horn')
    for q in range(3): a_ = a + (q - 1) * 0.30; h_ = DOME.ray(cp(math.sin(a_) * (r + (34, 58, 30)[q]), 420, math.cos(a_) * (r + (34, 58, 30)[q])), -V(AXC)); h_ and rnd('cap', h_[0], h_[1], (22, 27, 19)[q], i + q)

# ================================================================== what grows on her back and shoulders
def toad(c, up_, h, w, b, col):
    c, u = V(c), unit(V(up_)); t = c + u * h; M.strand([c - u * 24, c + u * h * 0.5 + V(4, 0, 3), t], [w * 0.24, w * 0.18, w * 0.17], b, tone(STEM[2], 0.03), sec=ngon(7), n=5, mat=WOOD, rigid=True, ends=('open', 'open'), tag='toadstool'); M.lathe([(0, w * 0.62), (w * 0.42, w * 0.54), (w * 0.80, w * 0.26), (w, -w * 0.10), (w * 0.86, -w * 0.20), (0, w * 0.02)], tuple(t), b, lambda p, n, T, t=t, w=w: GILLC if float(n @ u) < -0.15 else mixc(col, col * 0.72, 0.8 * sstep(0.5, 1.0, float(np.linalg.norm(V(p) - t)) / w)), axis=tuple(u), seg=13, tag='toadstool', wav=0.03, mat=PETAL)
    if col[0] > 0.6:
        for q in range(7): a = q * 2.399; d = unit(V(math.cos(a), 0, math.sin(a)) - u * float(V(math.cos(a), 0, math.sin(a)) @ u)); rr = (0.30, 0.62)[q % 2]; M.hull(tuple(t + d * w * rr + u * w * (0.56 if q % 2 == 0 else 0.40)), (w * 0.12, w * 0.055, w * 0.12), b, WART[0], k=8, axes=(tuple(d), tuple(unit(u + d * (0.25 if q % 2 == 0 else 0.7))), tuple(cross(d, u))), mat=BONE, tag='toadstool', mid=False)
for c, u, h, w, b, col in (((-96, 838, -120), (-0.3, 1, -0.7), 150, 92, 'chest', RED[0]), ((60, 800, -172), (0.2, 0.9, -1), 118, 74, 'chest', RED[2]), ((168, 850, -84), (0.35, 1, -0.4), 96, 58, 'chest', hexc(0xa86a34)), ((-196, 836, -70), (-0.5, 1, -0.3), 80, 48, 'chest', hexc(0xa86a34)), ((4, 690, -182), (0, 0.5, -1), 86, 60, 'chest', RED[0]), ((-120, 640, -160), (-0.5, 0.5, -1), 64, 44, 'spine', hexc(0xa86a34))): toad(c, u, h, w, b, V(col))
for at, o, z_, b, k in (((40, 770, -160), (0.1, 0.35, -1), 58, 'chest', 0), ((-150, 560, -110), (-0.6, 0.2, -1), 40, 'spine', 1), ((120, 470, -110), (0.5, 0.2, -1), 34, 'spine', 2), ((-96, 372, 120), (-0.5, 0.2, 1), 34, 'pelvis', 3), ((128, 300, 150), (0.6, 0.2, 1), 40, 'pelvis', 0)): patch(b, at, o, z_, k, pins=5, small=3, S=TRUNK)
for i, w in enumerate(M.W):
    if any(b[:2] in ('up', 'lo') or b[:4] == 'hand' for b, q in w.items() if q > 0.3): M.lit[i] = max(M.lit[i], 0.5)
print(f'[{time.time() - T0:.0f}s] built'); d = M.finish(reach=210, ground=0.0, keep_tags=('gill', 'under')); print(f'[{time.time() - T0:.0f}s] shaded, {d} hidden triangles left out'); M.report()
OUTD = sys.argv[1] if len(sys.argv) > 1 else os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../public'); os.makedirs(OUTD, exist_ok=True)
M.export(os.path.join(OUTD, 'beh_mother.json'), {'spine': [P0, P1, P2, P3, P4], 'cap': CAPP, 'jaw': JAWP, 'heart': HEART, 'sh': SH, 'el': EL, 'wr': WR, 'hand': [HAND[0], HAND[1]], 'fin': [FIN[0], FIN[1]], 'legs': [[list(p) for p in L] for L in LEGS], 'rib': [120, 700, -150]})
