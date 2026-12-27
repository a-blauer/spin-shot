# The hatchling of level 23 (NOTES 511): the last egg of the dead dragon, still warm. One model for all three of his sizes; src/drake.js has the same joints
# (they go out with the file, points) and makes his head bigger and his wings and horns smaller while he is small. Carved (carve.py): planes of hide told ring by
# ring, scales in rows where a plane ends on the next, broad belly plates from the chin to the tail, a row of fins down his back, skin between the fingers of his wings.
# Three things a child would draw: wings, a row of spikes, fire. And big eyes: he is a baby.
# In centimetres, x right, y up, z ahead, the ground at 0, his wings spread out level; exported in tenths.
import sys, os, math, time
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import numpy as np
from carve import *

T0 = time.time(); SD = ((-1, 'L'), (1, 'R'))
BONES = ['hip', 'bel', 'che', 'n1', 'n2', 'n3', 'head', 'jaw', 't1', 't2', 't3', 't4', 't5', 't6'] + [b + s for s in 'LR' for b in ('fu', 'fl', 'fp', 'hu', 'hl', 'hm', 'hp', 'wa', 'wf', 'a1', 'a2', 'b1', 'b2', 'c1', 'c2', 'ho', 'fr', 'ld', 'ey', 'br')]
HIP, BEL, CHE, N1, N2, N3, HD = (0, 92, -42), (0, 93, -10), (0, 95, 22), (0, 108, 44), (0, 131, 61), (0, 152, 73), (0, 167, 82)
TL = [(0, 93, -62), (0, 84, -90), (0, 72, -117), (0, 61, -143), (0, 53, -168), (0, 50, -192), (0, 55, -216)]
FU, FL, FP, FT = (20, 90, 30), (25, 52, 20), (26, 16, 32), (27, 3, 56); HU, HL, HM, HP, HT = (18, 92, -44), (28, 60, -22), (28, 28, -56), (28, 9, -42), (29, 3, -16)
WA, WF, WW = (12, 117, 20), (50, 136, 4), (100, 150, 30); A1, A2 = (152, 160, 36), (206, 157, 8); B1, B2 = (147, 151, -12), (180, 142, -62); C1, C2 = (116, 141, -34), (123, 131, -88)
M = Carve('drake', BONES, grain=1.7, unit=10, seed=23); R = M.R; UP = (0, 1, 0); OUT = os.environ.get('OUT', os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../public/beh_drake.json'))
H = lambda *a: [hexc(h) for h in a]
RED, REDL, REDD, WINE = H(0xc9482a, 0xe9813c, 0x93292a, 0x641c2a); CREAM, CREAML, CREAMD = H(0xf0d292, 0xfbe9bc, 0xd09a56); TEAL, TEALL, TEALD = H(0x2a9c90, 0x7ad9bc, 0x176268); IVO, IVOD, CLAW, CLAWL = H(0xf4e6c2, 0xb08a5a, 0x33262a, 0x7a5c50); MOU, MOUD, TONG = H(0x8e2230, 0x3c0d18, 0xe0607a)
AMB, AMBD, AMBL = H(0xf6ae22, 0x9a4a12, 0xffe07a)
mir = lambda p, e: V(p[0] * e, p[1], p[2])
def nm(w): s = sum(w.values()); return {k: x / s for k, x in w.items() if x / s > 0.004}
def chain(J, names, blend=0.42):                         # weights along a line of joints: J has one point more than there are names
    J = [V(j) for j in J]; n = len(names)
    def at(p):
        p = V(p); best = (1e9, 0.0)
        for i in range(n):
            a, b = J[i], J[i + 1]; d = b - a; t = float((p - a) @ d) / float(d @ d); u = t if (i == 0 and t < 0) or (i == n - 1 and t > 1) else max(0.0, min(1.0, t)); q = a + d * max(0.0, min(1.0, t)); r = float((p - q) @ (p - q))
            if r < best[0] - 1e-6: best = (r, i + max(0.0, min(0.9999, u)))
        return best[1]
    def fn(p):
        s = at(p); k = min(n - 1, int(s)); f = s - k; h = blend / 2
        if f < h and k > 0: t = 0.5 + f / blend; return nm({names[k - 1]: 1 - t, names[k]: t})
        if f > 1 - h and k < n - 1: t = (f - 1 + h) / blend; return nm({names[k]: 1 - t, names[k + 1]: t})
        return {names[k]: 1.0}
    fn.at = at; return fn
def stiff(w):
    def fn(p): q = w(p); k = max(q, key=q.get); return {k: 1.0} if q[k] > 0.7 else nm({b: 0.5 for b in sorted(q, key=q.get)[-2:]})
    return fn
SPINE = chain([(0, 92, -70), (0, 92, -26), (0, 93, 6), (0, 96, 40)], ['hip', 'bel', 'che'], 0.7); NECK = chain([(0, 98, 26), N1, N2, N3, HD, (0, 172, 96)], ['che', 'n1', 'n2', 'n3', 'head'], 0.6); TAIL = chain([(0, 92, -40)] + TL, ['hip', 't1', 't2', 't3', 't4', 't5', 't6'], 0.7)
def bodyw(p): return NECK(p) if p[2] > 34 else TAIL(p) if p[2] < -52 else SPINE(p)
def noise(p, k=1.0): return math.sin(p[0] * 0.21 * k + 1.3) * math.sin(p[1] * 0.17 * k + p[2] * 0.09 * k) * 0.5 + math.sin(p[2] * 0.13 * k + 2.1) * 0.5

# ================================================================== his coat: dark along the back, glowing toward the belly
def hide(k=1.0, lift=0.0):
    j = R.uniform(0.95, 1.05)
    def fn(p, n, t): c = mixc(RED, REDL, 0.85 * sstep(0.35, -0.55, n[1]) + lift); c = mixc(c, REDD, 0.85 * sstep(0.30, 0.95, n[1])); return c * j * k
    return fn
def leg(k=1.0):
    j = R.uniform(0.95, 1.05); return lambda p, n, t: mixc(mixc(RED, REDL, 0.5 * sstep(0.2, -0.7, n[1])), REDD, 0.75 * sstep(40, 6, p[1])) * j * k
def shade(a, b, k=1.0): t = k * R.random(); c = mixc(a, b, t) * R.uniform(0.96, 1.05); return lambda p, n, t: c
def fin_(): j = R.uniform(0.94, 1.06); return lambda p, n, t: TEAL * j

# ================================================================== the trunk, ring by ring: how far back, its top, its bottom, half its width
TR = [(-66, 100, 82, 9.5), (-56, 105, 74, 15), (-42, 108, 68, 20), (-26, 107, 67, 19.5), (-10, 106, 65, 19.5), (6, 107.5, 61, 22.5), (20, 112, 59, 25), (33, 117, 63, 23.5), (43, 121, 72, 18.5), (52, 124, 88, 12.5)]
Z_ = [r[0] for r in TR]; at = lambda z: [float(np.interp(z, Z_, [r[k] for r in TR])) for k in (1, 2, 3)]
def ring(z, e): t, b, w = at(z); h = t - b; return [(0, t, z), (e * 0.44 * w, t - 0.06 * h, z), (e * 0.86 * w, t - 0.27 * h, z), (e * w, t - 0.52 * h, z), (e * 0.86 * w, t - 0.77 * h, z), (e * 0.52 * w, t - 0.95 * h, z), (0, b, z)]
def whole(V_, k, m): f = [(i * k + j, i * k + (j + 1) % k, i * k + k + (j + 1) % k, i * k + k + j) for i in range(m - 1) for j in range(k)]; S = Surf(V_, f); return S if (S.N * (S.V - S.V.mean(0))).sum() > 0 else Surf(V_, [tuple(reversed(q)) for q in f])
zs = [-66, -58, -49, -40, -29, -18, -7, 4, 14, 24, 33, 43, 52]; TS = whole([p for z in zs for p in ring(z, 1)[:-1] + ring(z, -1)[::-1][:-1]], 12, len(zs))
for e, _ in SD: M.loft([ring(z, e) for z in zs], bodyw, hide(), hard=[0, 1, 1, 0, 1, 1, 0], C=[(0, sum(at(z)[:2]) / 2, z) for z in zs], closed=False, mat=HIDE, bev=0.08, tag='trunk', lit=0.35)

# ================================================================== neck and tail: long lines with corners
SEC = [(90, 1.0, 0), (58, 0.98, 1), (20, 1.0, 1), (-22, 0.98, 1), (-62, 0.98, 1), (-90, 1.0, 0), (242, 0.98, 1), (202, 0.98, 1), (160, 1.0, 1), (122, 0.98, 1)]
NP_ = [(0, 96, 26), (0, 108, 44), (0, 130, 60.5), (0, 151, 72), (0, 168, 81)]; NR_ = [(20, 24), (14.5, 18.5), (11.2, 13.6), (9.6, 11.4), (9.2, 10.6)]; NUP = (0, 0.55, -0.84)
M.strand(NP_, NR_, NECK, hide(), sec=SEC, n=13, up=NUP, mat=HIDE, bev=0.08, tag='neck', lit=0.3); NS = join(TS, Carve.tube(NP_, NR_, sides=16, rings=12, up=NUP))
TP = [(0, 93, -52)] + TL; TR_ = [(14, 16), (11.5, 13), (9.2, 10), (7.2, 7.6), (5.4, 5.6), (3.8, 3.9), (2.5, 2.5), (1.3, 1.3)]
M.strand(TP, TR_, TAIL, hide(), sec=SEC, n=20, up=UP, mat=HIDE, bev=0.08, tag='tail', lit=0.3); TT = Carve.tube(TP, TR_, sides=14, rings=20, up=UP); ALL = join(NS, TT)

# ================================================================== broad plates from his chin to his tail, each over the next
def bp(S, p, d, L, w, T, bone, k=0.0): return M.plate(S, p, d, L, w, T, bone, (lambda c: lambda p, n, t: c)(mixc(CREAM, CREAMD, k + 0.18 * R.random())), mat=HIDE, st=3, ridge=0.0, peak=0.05, tuck=0.3, jag=0.0, split=0.0, bev=T * 0.34, end='blunt', top=False, prof=lambda t: 0.94 + 0.06 * t, light=1.06, dark=0.55, tag='belly', lit=0.42)
def under(S, C, a, b, n, wd, T, W, d, over=1.45):        # n of them along a line C(t), seen from below (d: which way is out)
    for i in range(n):
        t = lerp(a, b, (i + 0.0) / n); q = V(C(t)); h = S.ray(q, V(d(t)));
        if not h: continue
        L = float(np.linalg.norm(V(C(lerp(a, b, 1 / n) - a + t if False else min(1.0, t + (b - a) / n))) - q)) * over; f = unit(V(C(min(1.0, t + 0.02))) - V(C(max(0.0, t - 0.02)))); bp(S, h[0], f, max(3.5, L), wd(t), T, stiff(W), k=0.10 * (i % 2))
line = lambda P: (lambda t: [float(np.interp(t, np.linspace(0, 1, len(P)), [p[k] for p in P])) for k in range(3)])
nk = line(NP_[::-1]); under(NS, nk, 0.03, 0.96, 12, lambda t: lerp(11.5, 27, t ** 1.2), 2.3, NECK, lambda t: (0, lerp(-0.75, -0.62, t), lerp(0.66, 0.80, t)))
bd = line([(0, 86, 50), (0, 84, 32), (0, 86, 0), (0, 88, -30), (0, 90, -64)]); under(TS, bd, 0.0, 1.0, 10, lambda t: float(np.interp(t, [0, 0.2, 0.5, 0.8, 1], [27, 31, 26, 26, 16])), 2.5, bodyw, lambda t: (0, -1, 0.35 * sstep(0.18, 0.0, t)))
tb = line(TP); under(TT, tb, 0.05, 0.86, 13, lambda t: lerp(17, 3.8, t), 1.9, TAIL, lambda t: (0, -1, -0.1))

# ================================================================== scales in rows, three to a side, where the back turns into the flank
def sc(S, p, d, L, w, T, bone, c, st=3, **k): return M.plate(S, p, d, L, w, T, bone, c, mat=HIDE, st=st, ridge=0.0, peak=0.35, tuck=0.25, jag=0.03, split=0.0, bev=T * 0.22, end='point', prof=lambda t: (0.80 + 0.20 * math.sin(min(1, t * 2.2) * math.pi / 2)) * (1 - 0.94 * max(0.0, (t - 0.42) / 0.58) ** 1.6), light=1.12, dark=0.5, tag='scale', lit=0.3, **k)
def rows(S, C, n, angs, a, b, size, W, upv, tone):
    for r, ang in enumerate(angs):
        for i in range(n):
            t = lerp(a, b, (i + 0.5 * (r % 2)) / n)
            if t > b: continue
            q, f = V(C(t)), unit(V(C(min(1, t + 0.03))) - V(C(max(0, t - 0.03)))); u = unit(flat(V(upv(t)), f)); x = cross(f, u)
            for e in (-1, 1):
                h = S.ray(q, u * math.cos(ang) + x * e * math.sin(ang))
                if not h: continue
                s = size(t) * R.uniform(0.93, 1.08) * (1 - 0.06 * r); sc(S, h[0], f + u * 0.02, s * 1.5, s, s * 0.17, stiff(W), tone(r))
dk = lambda r: shade(REDD, WINE, 0.8) if r == 0 else shade(REDD, RED, 0.7) if r == 1 else shade(RED, REDL, 0.45)
bk = line([(0, 92, 50), (0, 90, 30), (0, 88, 0), (0, 88, -30), (0, 90, -60)]); rows(TS, bk, 8, (0.42, 0.86, 1.28), 0.02, 1.0, lambda t: 13.5, bodyw, lambda t: UP, dk)
rows(NS, nk, 9, (0.46, 1.04, 1.62), 0.10, 0.92, lambda t: lerp(7.4, 12.0, t), NECK, lambda t: NUP, dk); rows(TT, tb, 14, (0.44, 1.12), 0.08, 0.90, lambda t: lerp(12.0, 3.8, t), TAIL, lambda t: UP, dk)

# ================================================================== the fins down his back
def fin(p, f, u, h, L, bone, k=0):                       # p: its foot, f along the back toward the tail, u up
    p, f, u = V(p), unit(V(f)), unit(V(u)); D = [(90, 1, 1), (0, 1, 1), (-90, 1, 1), (180, 1, 1)]; c = lambda q, n, t: mixc(TEALD, mixc(TEAL, TEALL, sstep(h * 0.5, h * 1.0, float((q - p) @ u))), sstep(-0.05 * h, 0.35 * h, float((q - p) @ u)))
    M.strand([p - u * h * 0.10, p + u * h * 0.42 + f * L * 0.16, p + u * h * 0.80 + f * L * 0.50, p + u * h + f * L * 0.98], [(L * 0.15, L * 0.52), (L * 0.12, L * 0.44), (L * 0.075, L * 0.25), (L * 0.02, L * 0.04)], bone, c, sec=D, n=5, up=tuple(f), mat=PLAIN, bev=0.0, ends=('open', 'point'), rigid=True, tag='fin', light=1.05, lit=0.4)
def crest(S, C, L_, upv, W):
    for t, h in L_:
        q, f = V(C(t)), unit(V(C(min(1, t + 0.02))) - V(C(max(0, t - 0.02)))); u = unit(flat(V(upv), f)); k = S.ray(q, u)
        if k: fin(k[0], f, u, h, h * 0.86, stiff(W))
crest(NS, nk, [(0.10, 9), (0.26, 11.5), (0.42, 13.5), (0.58, 15.5), (0.74, 17)], NUP, NECK); crest(TS, bk, [(0.06, 18.5), (0.22, 18.5), (0.38, 17.5), (0.54, 16.5), (0.70, 15.5), (0.86, 14.5)], UP, bodyw)
crest(TT, tb, [(0.05, 13.5), (0.15, 12.5), (0.25, 11.5), (0.35, 10.2), (0.45, 9), (0.55, 7.8), (0.65, 6.6), (0.75, 5.4)], UP, TAIL)
# and the leaf at the end of his tail
def leafend():
    a = V(TL[-1]); d = unit(a - V(TL[-2])); s = V(1, 0, 0); u = cross(s, d); u = u if u[1] > 0 else -u; o = [a - d * 9, a - d * 1 + s * 12.5, a + d * 7 + s * 8, a + d * 25, a + d * 7 - s * 8, a - d * 1 - s * 12.5]
    for sg in (1, -1): M.shard(o, u * sg, 1.2, 't6', lambda p, n, t: mixc(TEAL, TEALL, sstep(2, 24, float((p - a) @ d))), ridge=[a - d * 6 + u * sg * 2.0, a + d * 14 + u * sg * 1.6], mat=PLAIN, bev=0.3, tag='fin', along=tuple(d), light=1.08, lit=0.5)
leafend()

# ================================================================== the head: a rounded box with a short snout, big eyes, and cheeks
PIT = -0.13; cp, sp_ = math.cos(PIT), math.sin(PIT)
def hh(p, e=1): x, y, z = p; return V(HD) + V(e * x, y * cp + z * sp_, z * cp - y * sp_)      # the head's own frame: across, up, ahead; his nose a little down
hv = lambda d, e=1: hh(d, e) - V(HD)
HR = [(-11, 11, 5.2, 9.5, 8.5, 10.5, 1.5, 7.5, -5.0), (-4, 17.0, 6.8, 13.8, 12.6, 15.2, 3.0, 11.0, -6.0), (6, 19.4, 7.2, 14.8, 14.0, 16.4, 3.6, 12.8, -6.2), (16, 17.6, 6.6, 12.6, 12.4, 14.4, 3.0, 12.6, -5.8), (24, 12.4, 5.8, 9.8, 8.4, 12.0, 1.8, 11.4, -5.2), (32, 9.4, 5.6, 9.2, 6.6, 11.2, 1.0, 10.4, -5.0), (40, 9.4, 5.4, 9.0, 6.6, 10.4, 0.8, 9.6, -5.2), (46, 8.0, 4.6, 7.6, 5.4, 8.8, 0.4, 8.0, -5.4), (50, 5.2, 3.0, 5.4, 3.2, 6.4, -0.6, 6.2, -5.0), (52.6, 2.4, 1.6, 2.8, 1.0, 3.4, -1.6, 3.4, -4.4)]
def face(p, n, t):
    q = p - V(HD); y = q[1] * cp - q[2] * sp_; z = q[2] * cp + q[1] * sp_; c = mixc(RED, REDL, 0.8 * sstep(4.0, -3.5, y)); c = mixc(c, REDD, 0.8 * sstep(0.35, 0.95, n[1]) * sstep(34, 10, z)); return mixc(c, CREAM, 0.75 * sstep(-2.6, -5.0, y) + 0.30 * sstep(40, 50, z) * sstep(3, -3, y))
for e, s in SD:
    rs = [[(0, yt + 0.4, z), (a, yt, z), (w1, y1, z), (w2, y2, z), (w3, y3, z), (0, y3 - 0.2, z)] for z, yt, a, w1, y1, w2, y2, w3, y3 in HR]; M.loft([[hh(p, e) for p in r] for r in rs], 'head', face, hard=[0, 1, 0, 1, 1, 0], C=[hh((0, 3, r[0])) for r in HR], closed=False, mat=HIDE, tag='head', bev=0.10, rigid=True, lit=0.45)
    M.shard([hh((x, y, 52.6), e) for x, y in ((0, 2.8), (1.6, 2.4), (2.8, 1.0), (3.4, -1.6), (3.4, -4.4), (0, -4.6))], hv((0, 0, 1)), 1.0, 'head', lambda p, n, t: mixc(REDL, CREAM, 0.30 * sstep(0, -4, p[1] - HD[1])), mat=HIDE, tag='head', lit=0.5)
    M.shard([hh((x, y, -11.2), e) for x, y in ((0, 11), (5.2, 11), (9.5, 8.5), (10.5, 1.5), (7.5, -5), (0, -5))], hv((0, 0, -1)), 1.0, 'head', REDD, mat=HIDE, tag='head', lit=0.4)
    # the nose: a bump with a hole in it
    M.hull(hh((4.9, 8.0, 45.0), e), (3.2, 2.7, 4.0), 'head', mixc(RED, REDL, 0.3), axes=(hv((1, 0, 0.25), e), hv((0, 1, 0)), hv((-0.25, 0, 1), e)), k=14, mat=HIDE, tag='head', lit=0.5); M.dab(Surf(*[(lambda c, r: ([c + V(math.cos(a) * math.sin(b) * r, math.cos(b) * r, math.sin(a) * math.sin(b) * r) for b in (0.02, 0.8, 1.6, 2.4, 3.1) for a in [i / 10 * TAU for i in range(10)]], [(i * 10 + j, i * 10 + (j + 1) % 10, i * 10 + 10 + (j + 1) % 10, i * 10 + 10 + j) for i in range(4) for j in range(10)]))(hh((4.9, 8.0, 45.0), e), 3.3)][0]), hh((8.2, 9.2, 47.4), e), (1.7, 1.1), 'head', MOUD, off=0.3, tag='head', lit=0.3)
    # the eye: a ball, its iris, the slit, a spark of light; lid above, lid below
    c = hh((9.6, 9.8, 16.0), e); er = 8.6; o = unit(hv((0.78, 0.08, 0.62), e)); ux = flat(V(0, 1, 0), o); sx = cross(o, ux)
    def cap(a, b, r, col, off=(0, 0), k=14, mat=PLAIN, tag='eye', bone='ey' + s, lit=0.85, rings=(0.5, 1.0)):   # a patch of the ball, a by b degrees round a place off its middle
        P, N, T = [], [], []; base_ = [off[0], off[1]]
        for q in ((0.0,) + tuple(rings)):
            for j in range(1 if q == 0 else k): w = j / k * TAU; tx, ty = math.radians(base_[0] + a * q * math.cos(w)), math.radians(base_[1] + b * q * math.sin(w)); n = unit(o * math.cos(tx) * math.cos(ty) + sx * math.sin(tx) * math.cos(ty) + ux * math.sin(ty)); P.append(c + n * r); N.append(n); T.append((0, 0, 0))
        F = [(0, 1 + j, 1 + (j + 1) % k) for j in range(k)]; F += [f for m in range(len(rings) - 1) for j in range(k) for f in ((1 + m * k + j, 1 + (m + 1) * k + j, 1 + (m + 1) * k + (j + 1) % k), (1 + m * k + j, 1 + (m + 1) * k + (j + 1) % k, 1 + m * k + (j + 1) % k))]
        return M.piece(P, N, T, M._out(P, N, F), col, mat, bone, tag=tag, at=c, lit=lit)
    cap(88, 88, er, lambda p, n, t: mixc(AMB, AMBD, sstep(0.80, 0.42, float(n @ o))), rings=(0.25, 0.5, 0.75, 1.0)); cap(15, 30, er + 0.22, lambda p, n, t: hexc(0x140a0c), k=16); cap(7.5, 7.5, er + 0.42, lambda p, n, t: hexc(0xffffff), off=(13 * e * -1, 19), k=9, rings=(1.0,), lit=1.0); cap(3.6, 3.6, er + 0.42, lambda p, n, t: hexc(0xffe9b0), off=(-11 * e * -1, -17), k=7, rings=(1.0,), lit=1.0)
    def lid(bone, a0, a1, r, col, wide=1.15, m=4, k=9):   # a shell round the ball from a0 to a1 degrees above the way he looks, wide radians to each side
        rows_ = []
        for i in range(m):
            a = math.radians(lerp(a0, a1, i / (m - 1))); d = o * math.cos(a) + ux * math.sin(a); rows_.append([c + unit(d * math.cos(b) + sx * math.sin(b)) * r for b in [lerp(-wide, wide, j / (k - 1)) for j in range(k)]])
        M.loft(rows_, bone, col, hard=[0] * k, C=[c] * m, closed=False, mat=HIDE, rigid=True, tag='lid', bev=0.0, lit=0.55)
        M.strand(rows_[0], [(1.0, 1.0)] * k, bone, mixc(REDD, WINE, 0.6), sec=ngon(4, 45), n=k, up=tuple(o), mat=HIDE, bev=0.0, rigid=True, ends=('point', 'point'), tag='lid', lit=0.5)
    lid('ld' + s, 34, 128, er + 0.8, lambda p, n, t: mixc(RED, REDD, 0.35)); lid('head', -40, -96, er + 0.6, lambda p, n, t: mixc(REDL, RED, 0.5), wide=1.0, m=3)
    # the brow, a ledge over it; the cheek; the corner of the mouth
    M.strand([hh(p, e) for p in ((4.8, 17.2, 27.0), (10.0, 20.2, 22.6), (15.6, 20.2, 13.0), (15.6, 15.6, 2.0))], [(1.0, 1.2), (2.3, 2.4), (2.8, 2.6), (1.3, 1.3)], 'br' + s, lambda p, n, t: mixc(REDD, WINE, 0.35 * sstep(0.0, 0.9, n[1])), sec=[(8, 1, 1), (62, 1, 1), (122, 1, 1), (172, 1, 1), (270, 0.8, 0)], n=8, up=(e * 0.6, 1, 0.3), mat=HIDE, rigid=True, ends=('point', 'point'), tag='head', lit=0.45)
    M.hull(hh((13.6, -1.6, -1.0), e), (4.6, 6.4, 8.0), 'head', mixc(RED, REDL, 0.55), axes=(hv((1, 0, 0), e), hv((0, 1, 0)), hv((0, 0, 1))), k=18, mat=HIDE, tag='head', lit=0.45)
    for (p, d, L, r) in (((15.0, -4.0, -5.0), (0.55, -0.25, -0.9), 9.5, 2.0), ((14.6, 2.0, -7.5), (0.62, 0.05, -0.9), 7.5, 1.6)): q = hh(p, e); v = unit(hv(d, e)); M.strand([q - v * 1.5, q + v * L * 0.5 + V(0, 0.4, 0), q + v * L + V(0, 1.6, 0)], [(r, r), (r * 0.7, r * 0.7), (0.25, 0.25)], 'head', lambda p, n, t: mixc(IVO, IVOD, 0.3), sec=ngon(5), n=4, mat=HORN, bev=0.0, rigid=True, tag='horn', lit=0.4)
    # his horns
    P = [(6.8, 15.5, -1.5), (9.2, 23.5, -8.5), (12.4, 29.0, -20.0), (14.6, 31.5, -32.5), (15.2, 36.0, -43.0)]; q0 = hh(P[0], e)
    M.strand([hh(p, e) for p in P], [(4.0, 4.4), (3.5, 3.8), (2.7, 2.9), (1.8, 1.9), (0.5, 0.5)], 'ho' + s, lambda p, n, t, q0=q0: mixc(mixc(IVOD, IVO, sstep(4, 34, float(np.linalg.norm(p - q0)))), IVOD * 0.8, 0.35 * (math.sin(float(np.linalg.norm(p - q0)) * 1.25) > 0.35)), sec=ngon(6), n=13, up=(e, 0.2, 0), mat=HORN, bev=0.10, jag=0.05, rigid=True, ends=('open', 'point'), tag='horn', lit=0.45)
    # a fin of skin behind his cheek, on four rays
    r0 = hh((12.4, 5.0, -8.0), e); RY = [((0.50, 0.92, -0.62), 21), ((0.78, 0.42, -0.90), 28), ((0.80, -0.18, -0.95), 27), ((0.60, -0.72, -0.72), 18)]; ray = [[r0 + unit(hv(d, e)) * L * t + V(e * 2.4 * math.sin(t * 2.4), 0, 0) for t in (0.0, 0.35, 0.7, 1.0)] for d, L in RY]
    for r_, (d, L) in zip(ray, RY): M.strand(r_, [(1.5, 1.5), (1.15, 1.15), (0.8, 0.8), (0.3, 0.3)], 'fr' + s, lambda p, n, t: mixc(REDL, CREAM, 0.35), sec=ngon(4, 45), n=5, up=(e, 0, 0), mat=HIDE, bev=0.0, rigid=True, tag='frill', lit=0.5)
    for a, b in zip(ray, ray[1:]): G = [[lerp(line(a)(t * (1 - 0.20 * math.sin(math.pi * u))), line(b)(t * (1 - 0.20 * math.sin(math.pi * u))), u) if False else (V(line(a)(t * (1 - 0.20 * math.sin(math.pi * u)))) * (1 - u) + V(line(b)(t * (1 - 0.20 * math.sin(math.pi * u)))) * u) for u in (0, 0.33, 0.67, 1)] for t in (0.05, 0.4, 0.75, 1.0)]; M.sheet(G, (e, 0.1, 0.4), 0, 'fr' + s, lambda p, n, t, r0=r0: mixc(TEALD, mixc(TEAL, TEALL, sstep(14, 27, float(np.linalg.norm(p - r0)))), sstep(3, 12, float(np.linalg.norm(p - r0)))), hard=[0, 0, 0, 0], mat=PLAIN, rigid=True, one=True, bev=0.0, tag='web', lit=0.6)
# down the middle of his face: a small horn on the nose, plates over the snout and the brow
HS_ = Surf([hh(p, e) for e in (1, -1) for z, yt, a, w1, y1, w2, y2, w3, y3 in HR for p in ((0, yt + 0.4, z), (a, yt, z), (w1, y1, z), (w2, y2, z), (w3, y3, z))], [(o + i * 5 + j, o + i * 5 + j + 1, o + i * 5 + 5 + j + 1, o + i * 5 + 5 + j) if o == 0 else (o + i * 5 + j + 1, o + i * 5 + j, o + i * 5 + 5 + j, o + i * 5 + 5 + j + 1) for o in (0, len(HR) * 5) for i in range(len(HR) - 1) for j in range(4)])
if (HS_.N * (HS_.V - HS_.V.mean(0))).sum() < 0: HS_ = Surf(HS_.V, [tuple(reversed(f)) for f in HS_.F])
for z, w, L, c in ((37, 8, 10, REDL), (30, 9.5, 11, RED), (22.5, 11, 13, RED), (12.5, 13, 15, REDD), (1.5, 13, 14, REDD)): q, n = HS_.near(hh((0, 24, z))); sc(HS_, q, hv((0, 0.05, -1)), L, w, 1.5, 'head', shade(c, REDD, 0.3))
q, n = HS_.near(hh((0, 20, 41))); M.strand([q - n * 1.0, q + n * 3.4 + V(0, 0, -0.4), q + n * 7.2 + V(0, 0, -2.6)], [(2.5, 3.1), (1.7, 2.1), (0.3, 0.3)], 'head', lambda p, n, t: mixc(IVOD, IVO, 0.8), sec=ngon(5), n=4, up=(0, 0, 1), mat=HORN, bev=0.0, rigid=True, tag='horn', lit=0.5)
for z, h in ((-2.0, 9.0), (-9.0, 9.5)): q, n = HS_.near(hh((0, 30, z))); fin(q, hv((0, -0.25, -1)), hv((0, 1, -0.2)), h, h * 0.86, 'head')

# ---- his mouth. The jaw turns about JW
JW = hh((0, -3.6, 1.5)); lerp3 = lambda a, b, t: [lerp(x, y, t) for x, y in zip(a, b)]
JR = [(-3, 10.8, -4.8, -12.8), (6, 12.2, -5.8, -14.2), (16, 11.8, -6.2, -13.8), (26, 10.6, -6.0, -12.4), (36, 9.4, -5.8, -11.4), (43, 7.6, -5.8, -10.4), (47.5, 5.2, -6.0, -9.2), (50.0, 2.6, -6.4, -8.2)]
jc = lambda p, n, t: mixc(mixc(RED, REDL, 0.6), CREAM, sstep(0.0, 8.0, (-6.6 - ((p - V(HD))[1] * cp - (p - V(HD))[2] * sp_)) * 1.6))
for e, s in SD:
    M.loft([[hh(p, e) for p in ((w - 1.7, yt + 0.1, z), (w, yt - 0.4, z), (w * 0.98, lerp(yt, yb, 0.45), z), (w * 0.62, yb, z), (0, yb - 0.3, z))] for z, w, yt, yb in JR], 'jaw', jc, hard=[1, 1, 0, 1, 0], C=[hh((0, (yt + yb) / 2, z)) for z, w, yt, yb in JR], closed=False, mat=HIDE, tag='jaw', bev=0.10, rigid=True, lit=0.45)
    M.shard([hh((x, y, 50.0), e) for x, y in ((0, -6.3), (1.4, -6.4), (2.6, -6.8), (2.5, -7.3), (1.6, -8.2), (0, -8.5))], hv((0, -0.1, 1)), 0.8, 'jaw', mixc(REDL, CREAM, 0.6), mat=HIDE, tag='jaw', lit=0.5)
    for z, L in ((33, 7.0), (24, 5.4)): q = hh((5.2, -11.6, z), e); M.strand([q + V(0, 1, 0), q + V(e * 0.6, -L * 0.5, -1.0), q + V(e * 1.0, -L, -3.4)], [(1.7, 1.9), (1.1, 1.3), (0.2, 0.2)], 'jaw', lambda p, n, t: mixc(IVOD, IVO, 0.6), sec=ngon(4, 45), n=4, mat=HORN, bev=0.0, rigid=True, tag='horn', lit=0.45)
def grid(rows_, n, bone, col, tag='mouth', lit=0.3): k = len(rows_[0]); P = [V(p) for r in rows_ for p in r]; F = [f for i in range(len(rows_) - 1) for j in range(k - 1) for f in ((i * k + j, i * k + j + 1, i * k + k + j + 1), (i * k + j, i * k + k + j + 1, i * k + k + j))]; N = [unit(V(n))] * len(P); return M.piece(P, N, [(0, 0, 0)] * len(P), M._out(P, N, F), col, PLAIN, bone, tag=tag, lit=lit)
deep = lambda p, n, t: mixc(MOUD, MOU, sstep(4, 34, (p - V(HD))[2])); w_ = lambda z, T, k: float(np.interp(z, [r[0] for r in T], [r[k] for r in T]))
grid([[hh((x * (w_(z, HR, 7) - 1.6), w_(z, HR, 8) + 0.9 + 2.2 * (1 - x * x), z)) for x in (-1, -0.5, 0, 0.5, 1)] for z in (-4, 8, 20, 32, 42, 47.5)], hv((0, -1, 0)), 'head', deep); grid([[hh((x * (w_(z, JR, 1) - 1.5), w_(z, JR, 2) - 0.3 - 1.8 * (1 - x * x), z)) for x in (-1, -0.5, 0, 0.5, 1)] for z in (-2, 8, 20, 32, 41, 46)], hv((0, 1, 0)), 'jaw', deep)
M.strand([hh(p) for p in ((0, -6.6, 6), (0, -5.2, 18), (0, -5.0, 30), (0, -5.6, 39))], [(4.2, 1.6), (4.6, 1.7), (3.8, 1.4), (1.4, 0.7)], 'jaw', TONG, sec=[(0, 1, 1), (62, 1, 0), (118, 1, 0), (180, 1, 1), (270, 0.8, 0)], n=8, up=tuple(hv((0, 1, 0))), mat=PLAIN, rigid=True, ends=('open', 'round'), tag='mouth', lit=0.5)
def tooth(p, d, L, r, bone):
    p, d = V(p), unit(V(d)); x = flat(V(0, 0, 1), d); y = cross(d, x); B = [p + x * r, p + y * r, p - x * r, p - y * r]; P, N, F = [], [], []
    for i in range(4): a, b, c = B[i], B[(i + 1) % 4], p + d * L; n = unit(cross(b - a, c - a)); n = n if n @ ((a + b) / 2 - p) > 0 else -n; F.append((len(P), len(P) + 1, len(P) + 2)); P += [a, b, c]; N += [n] * 3
    M.piece(P, N, [(0, 0, 0)] * len(P), M._out(P, N, F), IVO, PLAIN, bone, tag='tooth', lit=0.6)
for e, s in SD:
    for z, L in ((46.2, 4.4), (41.0, 5.8), (35.0, 3.8), (29.4, 4.2), (24.0, 3.4), (18.8, 3.0)): tooth(hh((w_(z, HR, 7) - 1.3, w_(z, HR, 8) + 0.5, z), e), hv((0.10, -1, 0.06), e), L, 1.35, 'head')
    for z, L in ((44.6, 3.4), (38.2, 4.4), (32.2, 3.2), (26.6, 3.0), (21.4, 2.6)): tooth(hh((w_(z, JR, 1) - 1.1, w_(z, JR, 2) - 0.4, z), e), hv((0.08, 1, 0.05), e), L, 1.25, 'jaw')

# ================================================================== his legs. Big paws: he will grow into them
LS = [(90, 1.0, 1), (45, 1.0, 1), (0, 0.98, 1), (-45, 1.0, 1), (-90, 1.0, 1), (225, 1.0, 1), (180, 0.98, 1), (135, 1.0, 1)]
def cone(p, d, L, r, bone, up=(0, 1, 0)): p, d = V(p), unit(V(d)); M.strand([p - d * 1.2, p + d * L * 0.5 + V(up) * L * 0.10, p + d * L - V(up) * L * 0.10], [(r, r * 1.1), (r * 0.72, r * 0.8), (0.2, 0.2)], bone, lambda q, n, t: mixc(CLAW, CLAWL, sstep(0.3 * L, L, float((q - p) @ d))), sec=ngon(5), n=4, up=up, mat=HORN, bev=0.0, rigid=True, tag='claw', lit=0.4)
def paw(c, bone, e, ground=0.0, back=1.0):               # c: the middle of it; three toes ahead and one behind
    c = V(c); M.hull(c, (8.8, 7.0, 9.8), bone, lambda p, n, t: mixc(REDD, RED, 0.45 + 0.3 * sstep(0.4, -0.4, n[1])), k=20, mat=HIDE, tag='paw', sq=0.92, lit=0.35)
    for i, (dx, dz, L) in enumerate(((-6.6, 5.5, 12.0), (0.2, 8.0, 14.0), (6.8, 5.0, 12.0))):
        a = c + V(dx, -0.6, dz); d = unit(V(dx * 0.045, 0, 1)); b = a + d * L; M.strand([a - d * 3, a + d * L * 0.5 + V(0, 2.4, 0), b + V(0, -1.4, 0)], [(3.6, 3.8), (3.7, 3.7), (3.0, 3.0)], bone, lambda p, n, t: mixc(REDD, RED, 0.25 + 0.4 * sstep(0.2, -0.6, n[1])), sec=[(90, 1, 1), (30, 1, 1), (-30, 1, 1), (-90, 1, 0), (210, 1, 1), (150, 1, 1)], n=6, up=UP, mat=HIDE, bev=0.08, rigid=True, ends=('open', 'round'), tag='paw', lit=0.35); cone(b + V(0, -0.6, 0) + d * 0.6, d + V(0, -0.36, 0), 9.0, 2.5, bone)
    cone(c + V(-e * 7.4, 0.5, -4.0), (-e * 0.6, -0.55, 0.4), 6.0, 1.9, bone)
def limb(P, Q, bone, c, n=6, ends=('round', 'round'), up=(0, 0, 1), hard=LS): return M.strand(P, Q, bone, c, sec=hard, n=n, up=up, mat=HIDE, bev=0.09, ends=ends, tag='leg', rigid=True, lit=0.35)
for e, s in SD:
    m = lambda *p: mir(p, e)
    i = limb([m(16.5, 100, 28), m(22, 84, 29), m(25, 66, 23), m(25, 52, 20)], [(8.4, 14.5), (9.6, 13.6), (7.4, 9.0), (5.8, 6.4)], 'fu' + s, leg(), n=7); S = M.of(i)
    for y, z, L, w in ((97, 33, 21, 17), (98, 21, 20, 16), (85, 37, 19, 14), (85, 25, 20, 16), (74, 31, 18, 13), (72, 19, 17, 12)): q, n = S.near(m(40, y, z)); sc(S, q, (e * 0.18, -1, -0.12), L, w, 2.6, 'fu' + s, shade(RED, REDD, 0.55))
    limb([m(25, 55, 20), m(25.6, 40, 22.5), m(26, 25, 28.5), m(26, 9.5, 34.5)], [(6.2, 7.6), (7.6, 8.8), (5.8, 6.4), (5.2, 5.8)], 'fl' + s, leg()); cone(m(25, 54, 14.5), (0, 0.15, -1), 9.0, 2.4, 'fu' + s)
    paw(m(26.4, 7.4, 37.5), 'fp' + s, e)
    i = limb([m(11, 100, -47), m(21, 87, -43), m(28, 70, -30), m(28.6, 58, -21)], [(9.0, 19.5), (11.5, 19.5), (9.4, 13.4), (6.4, 7.6)], 'hu' + s, leg(), n=8); S = M.of(i)
    for y, z, L, w in ((100, -40, 23, 19), (99, -54, 22, 18), (88, -31, 22, 17), (87, -46, 23, 18), (85, -60, 18, 14), (74, -24, 19, 14), (73, -38, 19, 15), (62, -28, 15, 11)): q, n = S.near(m(48, y, z)); sc(S, q, (e * 0.2, -1, 0.35), L, w, 2.8, 'hu' + s, shade(RED, REDD, 0.55))
    limb([m(28.6, 61, -20), m(28.6, 49, -33), m(28.2, 37, -47), m(28, 27, -56)], [(6.8, 8.8), (7.8, 10.0), (5.6, 6.6), (4.8, 5.6)], 'hl' + s, leg()); cone(m(28, 28, -60.5), (0, 0.25, -1), 8.0, 2.2, 'hl' + s); limb([m(28, 30, -57), m(28, 19, -50), m(28, 6, -39.5)], [(4.8, 5.6), (5.0, 5.4), (5.8, 5.8)], 'hm' + s, leg(0.94), n=5); paw(m(28.4, 6.8, -36), 'hp' + s, e)

# ================================================================== his wings: an arm, three long fingers, skin between them and down to his side
def seg(P, names):                                       # a line of two or more bones: where t is on it, and whose it is there
    P = [V(p) for p in P]; L = [float(np.linalg.norm(b - a)) for a, b in zip(P, P[1:])]; T_ = sum(L); C_ = [0.0]
    for l in L: C_.append(C_[-1] + l / T_)
    def on(t):
        t = max(0.0, min(1.0, t)); i = max(k for k in range(len(L)) if t >= C_[k] - 1e-9); i = min(i, len(L) - 1); f = (t - C_[i]) / (C_[i + 1] - C_[i]); return P[i] + (P[i + 1] - P[i]) * f
    def w(t):
        i = min(len(L) - 1, max(k for k in range(len(L)) if t >= C_[k] - 1e-9)); h = 0.07
        if i > 0 and t < C_[i] + h: q = 0.5 + (t - C_[i]) / h / 2; return nm({names[i - 1]: 1 - q, names[i]: q})
        if i < len(L) - 1 and t > C_[i + 1] - h: q = (t - C_[i + 1] + h) / h / 2; return nm({names[i]: 1 - q, names[i + 1]: q})
        return {names[i]: 1.0}
    return on, w
def mixd(a, b, u): o = {k: x * (1 - u) for k, x in a.items()}; [o.__setitem__(k, o.get(k, 0) + x * u) for k, x in b.items()]; return nm(o)
for e, s in SD:
    m = lambda p: mir(p, e); hexs = [(90, 1, 1), (30, 1, 1), (-30, 1, 1), (-90, 1, 1), (210, 1, 1), (150, 1, 1)]
    M.strand([m((4, 112, 20)), m(WA), m((30, 128, 12)), m(WF)], [(7.5, 9.5), (7.6, 9.0), (6.2, 6.8), (5.0, 5.2)], 'wa' + s, leg(), sec=LS, n=7, up=UP, mat=HIDE, bev=0.09, ends=('open', 'round'), rigid=True, tag='wing', lit=0.35)
    M.strand([m(WF), m((66, 141, 10)), m((84, 146.5, 21)), m(WW)], [(5.0, 5.2), (5.2, 5.2), (4.0, 4.0), (3.8, 3.8)], 'wf' + s, leg(), sec=LS, n=6, up=UP, mat=HIDE, bev=0.09, ends=('round', 'round'), rigid=True, tag='wing', lit=0.35); cone(m((99, 154, 33)), (e * 0.1, 0.55, 0.8), 14.0, 2.9, 'wf' + s)
    lines = {}
    for k, (a, b, r) in {'a': (A1, A2, 3.0), 'b': (B1, B2, 2.6), 'c': (C1, C2, 2.5)}.items():
        P = [m(WW), m(a), m(b)]; mid = lambda p, q, u: V(p) * (1 - u) + V(q) * u; on, w = seg(P, [k + '1' + s, k + '2' + s]); lines[k] = (on, w)
        M.strand([P[0], mid(P[0], P[1], 0.5) + V(0, 0.8, 0), P[1]], [(r, r), (r * 0.82, r * 0.82), (r * 0.80, r * 0.80)], k + '1' + s, lambda p, n, t: mixc(REDD, RED, 0.5), sec=hexs, n=6, up=UP, mat=HIDE, bev=0.0, ends=('round', 'round'), rigid=True, tag='wing', lit=0.45); M.strand([P[1], mid(P[1], P[2], 0.5) + V(0, 0.6, 0), P[2]], [(r * 0.78, r * 0.78), (r * 0.55, r * 0.55), (r * 0.18, r * 0.18)], k + '2' + s, lambda p, n, t: mixc(RED, REDL, 0.4), sec=hexs, n=6, up=UP, mat=HIDE, bev=0.0, rigid=True, tag='wing', lit=0.45); cone(P[2], P[2] - P[1], 7.0, 1.0, k + '2' + s)
    lines['d'] = seg([m(WW), m(WF), m((15, 111, 2)), m((14.5, 105, -22)), m((13, 101, -48))], ['wf' + s, 'wa' + s, 'bel', 'hip'])
    def web(a, b, nj, ni, sag, scal, t0=0.02):
        (fa, wa_), (fb, wb_) = lines[a], lines[b]; D = {}; rows_ = []
        for i in range(ni):
            row = []
            for j in range(nj): u = j / (nj - 1); k = math.sin(math.pi * u); t = lerp(t0, 1.0, i / (ni - 1)) * (1 - scal * k * (i / (ni - 1)) ** 2); p = fa(t) * (1 - u) + fb(t) * u + V(0, -sag * k * math.sin(math.pi * min(1, t * 1.05)) , 0); row.append(p); D[tuple(np.round(p, 3))] = (mixd(wa_(t), wb_(t), u), t, k)
            rows_.append(row)
        W = lambda p: D[tuple(np.round(p, 3))][0]
        def c(p, n, t): _, q, k = D[tuple(np.round(p, 3))]; x = mixc(TEALD, TEAL, sstep(0.05, 0.45, q) * (0.55 + 0.45 * k)); return mixc(x, TEALL, 0.85 * sstep(0.62, 1.0, q) * (0.4 + 0.6 * k)) * (0.96 + 0.08 * noise(p, 1.6))
        M.sheet(rows_, UP, 0, W, c, hard=[0] * nj, mat=PLAIN, one=True, bev=0.0, tag='web', lit=0.62)
    web('a', 'b', 6, 9, 5, 0.20); web('b', 'c', 6, 9, 5, 0.22); web('c', 'd', 8, 10, 5, 0.16)
    # and the small piece before the arm
    D = {}; on1, w1 = seg([m((8, 121, 27)), m((50, 141, 26)), m((98, 152, 34))], ['wa' + s, 'wf' + s]); on2, w2 = seg([m((10, 119, 19)), m(WF), m(WW)], ['wa' + s, 'wf' + s]); rs = []
    for i in range(4):
        row = []
        for j in range(8): t = j / 7; u = i / 3; p = on1(t) * u * (1.0) + on2(t) * (1 - u); p = p + V(0, 0, 0) if i else p; D[tuple(np.round(p, 3))] = mixd(w2(t), w1(t), u); row.append(p)
        rs.append(row)
    M.sheet(rs, UP, 0, lambda p: D[tuple(np.round(p, 3))], lambda p, n, t: TEAL * 0.95, hard=[0] * 8, mat=PLAIN, one=True, bev=0.0, tag='web', lit=0.6)

M.finish(reach=60, ground=0.0, floor=0.30, tint=(0.66, 0.46, 0.52)); M.report()
pts = dict(hip=HIP, bel=BEL, che=CHE, n1=N1, n2=N2, n3=N3, hd=HD, nose=hh((0, 2, 50)), jw=JW, tl=TL, fu=FU, fl=FL, fp=FP, ft=FT, hu=HU, hl=HL, hm=HM, hp=HP, ht=HT, wa=WA, wf=WF, ww=WW, a1=A1, a2=A2, b1=B1, b2=B2, c1=C1, c2=C2, ho=hh((6.8, 15.5, -1.5)), fr=hh((12.4, 5.0, -8.0)), ey=hh((9.6, 9.8, 16.0)), eo=unit(hv((0.78, 0.08, 0.62))), br=hh((15.4, 16.6, 6.0)), mouth=hh((0, -5, 40)), pitch=[PIT])
M.export(OUT, pts); print('%.1f s' % (time.time() - T0))
