# Old Mouldwarp (NOTES 495), the boss of the Catacombs: a star-nosed mole as big as a cottage, for three hundred years the sexton of the Old Hold. Carved, not
# kneaded (carve.py). A pear of a body in a black frock coat that will not shut over it, a head hung low off the hump with a star of 22 pink feelers at the end of it,
# hands like shovels; three stolen crowns, a spade made out of a king's shield, a sack of grave goods, and a lantern on his tail.
#   His own centimetres (three of the game's units each): x to his spade hand, y up, z ahead, the floor at 0. Exported in tenths.
#   Bind pose: stood as he stands, arms out from the body, hands and star open, the mouth a little open, the spade stood apart from him.
# It writes two files that belong together: public/beh_mole.json (the skin) and src/mole_rig.js (the bones as they stand here: boss_mole.js moves them).
import sys, os, math, time, json
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import numpy as np
from carve import *

T0 = time.time(); GLOW, LAMP = 18, 19; UP = V(0, 1, 0); H = lambda *a: [hexc(h) for h in a]      # GLOW, LAMP: what shines. Carved with the rest; the actor draws it in a light of its own
FURM, FURL, FURD, SLATE, BEL, BELL, BELD, GREY, GREYL, GREYD = H(0x955f38, 0xcc9054, 0x643e28, 0x535a6c, 0xdc9a58, 0xffcc8c, 0xa46c3c, 0xccbea2, 0xf6ead0, 0x928674)
PINK, PINKL, PINKD, PINKDD, CLAW, CLAWL, CLAWD = H(0xff9080, 0xffcfae, 0xde6054, 0x8a2e32, 0xffd484, 0xffe6a0, 0xc08a48); COAT, COATL, COATD, LIN, LIND, LINL, EARTH = H(0x403939, 0x786e6e, 0x262020, 0x8c2c2c, 0x54181c, 0xc8503e, 0x7a5c38)
BONEC, BONEL, BONED, SCRF, SCRFL, SCRFD = H(0xeadcb4, 0xfff2d0, 0x9c8c6c, 0xb4aea2, 0xd8d2c4, 0x625e5c); MOSSC, MOSSL, MOSSD, SHROOM, STEM, STEMD = H(0x5f7a34, 0x92a850, 0x3c5228, 0x66921c, 0xd8d0a0, 0x9c8c5c)
SHELF, SHELFL, SHELFD, SMOKE, SMOKEL, BRASS, BRASSL, BRASSD, IRON, IRONL, IROND = H(0x9a6438, 0xe4c890, 0x6a4024, 0x1a262c, 0x9cc0c8, 0xb8883c, 0xecc468, 0x7c5a26, 0x565a64, 0x8c929e, 0x32343c)
GOLD, GOLDL, GOLDD, BLUEG, BLUEL, REDG, REDL, VELV = H(0xe0a634, 0xffd878, 0x9a6c20, 0x2c62c8, 0x8cc4ff, 0xc42436, 0xff7070, 0x3a2f66); ASH, ASHL, ASHD, PAINTR, PAINTC, STEEL, STEELL, STEELD = H(0xb08a58, 0xd2ae78, 0x7c5e3a, 0x9a2a30, 0xdcc690, 0x9aa4b0, 0xdce4ec, 0x5c6470)
SACKC, SACKL, SACKD, PATCH, ROPE_, ROPEL, TAILC, TAILL, TAILD, CORPSE, CORPSEL = H(0x9c7e54, 0xc4a678, 0x6a5236, 0x56708a, 0xb49a68, 0xd8c490, 0x9a6c62, 0xc4938a, 0x6a4644, 0x1c5ca8, 0x7cb8d8); MAW, FLESH, TOOTH, TOOTHD = H(0x4a1220, 0xb84a56, 0xf4c848, 0xb07c24)

# ================================================================== the bones
BN, BF = [], []
def bone(name, o, X=(1, 0, 0), Y=(0, 1, 0), Z=(0, 0, 1)): BN.append(name); BF.append([V(X), V(Y), V(Z), V(o)]); return name
def fr(a, b, ref): y = unit(V(b) - V(a)); z = flat(V(ref), y); return cross(y, z), y, z
def bend(a, m, b): d = unit(V(b) - V(a)); v = V(m) - V(a); return unit(v - d * float(v @ d))
X_ = lambda p, e: V(p[0] * e, p[1], p[2]); SD = ((1, 'R'), (-1, 'L'))
HIP, BELP, CHE, NEK, SNO, JAWP = V(0, 60, -8), V(0, 76, -8), V(0, 106, -10), V(0, 147, 14), V(0, 141, 72), V(0, 137, 52); JAW0 = 0.40
SH, EL, WR = V(61, 138, 2), V(97, 103, -3), V(118, 67, 26); HPJ, KN, AN = V(31, 54, -6), V(44, 37, 14), V(41, 12.5, -6)
for n_, p in (('hip', HIP), ('belly', BELP), ('chest', CHE), ('head', NEK), ('snout', SNO), ('jaw', JAWP)): bone(n_, p)
HAND = {}; HK = 1.14      # HK: how much bigger his hands are than hands
for e, s in SD:
    sh, el, wr = X_(SH, e), X_(EL, e), X_(WR, e); b = bend(sh, el, wr); D = unit(V(0.22 * e, -0.86, 0.46)); N_ = flat(V(0.45 * e, 0.25, 0.86), D); Xh = cross(D, N_)
    bone('up' + s, sh, *fr(sh, el, b)); bone('lo' + s, el, *fr(el, wr, b)); bone('ha' + s, wr, Xh, D, N_); F = []
    for i in range(5):                                       # five claws: 0 on the thumb's side
        a = math.radians((27, 12, 0, -12, -28)[i]) * e; Y = D * math.cos(a) + Xh * math.sin(a); K = wr + (Xh * e * (17.5 - 8.75 * i) + D * (21.5, 28.5, 31, 28.5, 22)[i] + N_ * 0.6) * HK; pr, cl = (8, 11, 12, 11, 8.5)[i] * HK, (24, 29, 31, 29, 25)[i] * HK; x = cross(Y, N_)
        bone(f'{s}{i}a', K, x, Y, N_); bone(f'{s}{i}b', K + Y * pr, x, Y, N_); F.append((K, Y, x, pr, cl))
    HAND[s] = (sh, el, wr, D, N_, Xh, F)
for e, s in SD:
    a, k, n = X_(HPJ, e), X_(KN, e), X_(AN, e); b = bend(a, k, n); bone('th' + s, a, *fr(a, k, b)); bone('sn' + s, k, *fr(k, n, b)); z = unit(V(0.34 * e, 0, 1)); bone('ft' + s, n, cross(UP, z), UP, z)
# the star: where it sits, the way it looks, its up; eleven feelers a side, from the top round to the two short ones in the middle at the bottom
NZ = unit(V(0, -0.36, 0.93)); NU = flat(UP, NZ); NC = V(0, 113.5, 112); STAR = []
for e, s in SD:
    for k in range(11):
        th = math.radians((8, 24, 40, 56, 72, 88, 104, 121, 138, 155, 171)[k]); L = (21, 24.5, 22, 26, 23, 25.5, 22, 22.5, 17.5, 16, 8.5)[k]; Y0 = NU * math.cos(th) + V(1, 0, 0) * e * math.sin(th); tl = math.radians((20, 4)[(k + (s == 'L')) % 2]); Y = Y0 * math.cos(tl) + NZ * math.sin(tl); o = NC + Y0 * 9.6 + NZ * (1.6, 0.0)[(k + (s == 'L')) % 2]; Zf = flat(NZ, Y); x = cross(Y, Zf)
        bone(f's{s}{k}a', o, x, Y, Zf); bone(f's{s}{k}b', o + Y * L * 0.48, x, Y, Zf); STAR.append((s, k, e, th, L, Y, o))
# his tail: out from under the coat, back and up past the sack on his left, and over his shoulder. The actor has the same line (P.tail) and lays its bones along it
TAILP = [(0, 58, -50), (-22, 50, -92), (-58, 78, -128), (-86, 134, -128), (-96, 192, -92), (-92, 228, -40), (-80, 232, 14)]; NT = 9; TA = Axis(TAILP, [1] * len(TAILP), n=96)
for i in range(NT): j = round(i / NT * 95); bone(f't{i}', TA.C[j], *TA.F[j])
LMP = TA.C[-1] + V(0, -3, 1); bone('lamp', LMP)
SPD = V(212, 110, 0); bone('spade', SPD)
SCK = V(14, 170, -78); bone('sack', SCK); bone('strap', CHE); bone('strapB', BELP); bone('strapH', HIP)
CRP = [V(0, 184, 31), V(0, 195, 30), V(3, 223, 28)]
for i, p in enumerate(CRP): bone(f'cr{i + 1}', p)
GDS = dict(gob=V(38, 186, -84), scp=V(20, 198, -96), cnd=V(-8, 192, -88), pic=V(2, 180, -112))
for k in GDS: bone(k, GDS[k])
SKT = dict(skBR=V(30, 68, -56), skBL=V(-30, 68, -56), skR=V(72, 68, -4), skL=V(-72, 68, -4))
for k in SKT: bone(k, SKT[k])
SC1, SC2, KEY = V(-24, 137, 42), V(-28, 112, 62), V(-70, 70, 32); bone('sc1', SC1); bone('sc2', SC2); bone('keys', KEY)

M = Carve('mole', BN, grain=1.7, unit=10, seed=19); R = M.R; ONLY = os.environ.get('ONLY', '')

# ------------------------------------------------------------------ how the parts of him follow their bones
def mixw(a, b, t): return {b: 1.0} if t >= 0.999 else {a: 1.0} if t <= 0.001 else {a: 1 - t, b: t}
def along(p, a, b, lo, hi): d = V(b) - V(a); return sstep(lo, hi, float((V(p) - V(a)) @ d) / float(d @ d))
def torso(p): a, b = sstep(54, 74, p[1]), sstep(84, 116, p[1]); return {k: w for k, w in (('hip', 1 - a), ('belly', a * (1 - b)), ('chest', a * b)) if w > 0.002}
def stiff(w): return lambda p: (lambda q: {k: x for k, x in q.items() if x > 0.12})(w(p))
one = lambda a, b, lo=0.0, hi=1.0: mixc(a, b, R.uniform(lo, hi))
def twig(P, r, bone_, col, sec=None, n=None, mat=ROOT, ends=('open', 'point'), rigid=True, tag='twig', bev=0.0, **k): return M.strand([tuple(p) for p in P], r, bone_, col, sec=sec or ngon(5, 90), n=n or 2 * len(P), mat=mat, ends=ends, rigid=rigid, tag=tag, bev=bev, **k)
def ball(c, r, bone_, col, k=11, **kw): kw.setdefault('bev', 0.05); return M.hull(c, r if isinstance(r, tuple) else (r,) * 3, bone_, col, k=k, **kw)

# ================================================================== the trunk: at every height half its width, how far it comes ahead, how far back
YT = [28, 38, 50, 64, 80, 96, 112, 126, 138, 149, 159, 167, 174]; WT = [22, 44, 62, 73, 78, 77, 74, 70, 65, 57, 45, 30, 11]; FT = [16, 38, 54, 65, 70, 68, 60, 50, 40, 30, 17, 2, -18]; BT = [-32, -48, -58, -65, -68, -69, -70, -71, -71, -68, -61, -51, -36]
prof = lambda y: [float(np.interp(y, YT, T)) for T in (WT, FT, BT)]
def body(a, y, h=0.0, sq=2.35): w, f, b = prof(y); s, c = math.sin(a), math.cos(a); q = 2 / sq; return V((w + h) * math.copysign(abs(s) ** q, s), y, (f + b) / 2 + ((f - b) / 2 + h) * math.copysign(abs(c) ** q, c))
def grid(f, na, ys):
    Vs = [f(j / na * TAU, y) for y in ys for j in range(na)]; F = [(i * na + j, i * na + (j + 1) % na, (i + 1) * na + (j + 1) % na, (i + 1) * na + j) for i in range(len(ys) - 1) for j in range(na)]; k = len(Vs); Vs += [f(0, ys[0]) * V(0, 1, 0) + V(0, 0, -8), f(0, ys[-1]) * V(0, 1, 0) + V(0, 0, -27)]; m = (len(ys) - 1) * na; F += [(j, k, (j + 1) % na) for j in range(na)] + [(m + j, m + (j + 1) % na, k + 1) for j in range(na)]; S = Surf(Vs, F)
    return S if (S.N * (S.V - S.V.mean(0))).sum() > 0 else Surf(S.V, [(a, c, b) for a, b, c in S.F])
TS = grid(body, 40, [float(y) for y in np.linspace(28, 174, 26)]); M.core(grid(lambda a, y: body(a, y, -3.5), 18, YT), torso, FURD * 0.85, mat=FUR, tag='core', lit=0.3)
opn = lambda y: float(np.interp(y, [40, 54, 70, 86, 102, 118, 132, 146, 160], [1.30, 1.16, 1.02, 0.88, 0.70, 0.50, 0.30, 0.17, 0.12]))      # how far round from the middle of him the coat's front edge is at this height
# ---- his belly, where the coat will not shut: locks in rows, each lying over the next one down, light in the middle, slate in the shade under him
i_b0 = len(M.P)
for r in range(11):
    y = 40 + r * 10.4; half = opn(y - 6) + 0.20; w = prof(y)[0]; n = max(3, round(half * w * 2 / 14.0))
    n = n | 1
    for i in range(n):
        a = ((-1 + 2 * i / (n - 1)) * 0.95 + (1.0 / (n - 1) if r % 2 and i < n - 1 else 0)) * half; j = R.uniform(-0.03, 0.03); c = one(BEL, BELL, 0.1, 1.0) if abs(a) < half * 0.62 else one(FURM, BEL, 0.1, 0.8); c = mixc(c, SLATE, 0.45 * sstep(58, 34, y)); c = mixc(c, BELD, 0.6) if R.random() < 0.2 else c
        M.clump([body(a, y + 9), body(a + j, y - 3), body(a + 1.5 * j, y - 16)], R.uniform(15.5, 19), 4.4, stiff(torso), c, S=TS, st=4, lift=4.0, tag='belly', lit=0.6)
# and under him, for when he lies on his back: short fur, lying toward the tail
for r in range(9):
    z = 40 - r * 11.5
    for i in range(9):
        x = (i - 4) * 14 + (7 if r % 2 else 0) + R.uniform(-2, 2); q = [TS.near(V(x * k, 6, z + d))[0] for k, d in ((1.0, 9), (1.0, -3), (0.98, -15))]
        if q[1][1] > 52 or abs(x) > 60: continue
        c = one(BELD, BEL, 0.0, 0.8) if abs(x) < 30 else one(FURD, FURM, 0.2, 1.0); M.clump(q, R.uniform(15, 18), 4.0, stiff(torso), mixc(c, SLATE, 0.2), S=TS, st=3, lift=3.0, tag='under', lit=0.55)
i_b1 = len(M.P); BELLY_ = Surf(M.P[i_b0:i_b1], [(a - i_b0, b - i_b0, c - i_b0) for a, b, c in M.F if a >= i_b0]); print(f'[{time.time() - T0:.1f}s] belly')

# ================================================================== his head: rings square with a line that goes out over the scarf and hangs down at the end
HX = [(0, 157, 2), (0, 159, 22), (0, 156.5, 40), (0, 150, 58), (0, 140.5, 75), (0, 130, 89), (0, 121, 101), (0, 115.5, 108)]; HR = [(30, 25, 26), (39, 30, 34), (41, 31, 36), (36.5, 27.5, 32), (28.5, 21, 24), (21.5, 15.5, 17), (16.5, 12, 12.5), (14.4, 10.6, 11)]
def hframe(t):
    f = t * (len(HX) - 1); i = min(len(HX) - 2, int(f)); k = f - i; P = [V(p) for p in HX]; T = unit(lerp(P[i + 1] - P[max(0, i - 1)], P[min(i + 2, len(P) - 1)] - P[i], k)); return lerp(P[i], P[i + 1], k), unit(cross(T, V(1, 0, 0))), T, [lerp(a, b, k) for a, b in zip(HR[i], HR[i + 1])]
def skull(t, a, h=0.0): c, u, T, (w, up, dn) = hframe(t); s, k = math.sin(a), math.cos(a); q = 2 / 2.3; return c + V(1, 0, 0) * (w + h) * math.copysign(abs(k) ** q, k) + u * ((up if s > 0 else dn) + h) * math.copysign(abs(s) ** q, s)      # a: 90 degrees is up
if cross(V(0, 0, 1), V(1, 0, 0))[1] < 0: raise SystemExit('up is down')
def hsurf(na=28, nt=20): Vs = [skull(i / (nt - 1), j / na * TAU) for i in range(nt) for j in range(na)]; S = Surf(Vs, [(i * na + j, i * na + (j + 1) % na, (i + 1) * na + (j + 1) % na, (i + 1) * na + j) for i in range(nt - 1) for j in range(na)]); mid = [HX[min(7, i * 8 // nt)] for i in range(nt) for _ in range(na)]; return S if (S.N * (S.V - V(mid))).sum() > 0 else Surf(S.V, [(a, c, b) for a, b, c in S.F])
HS = hsurf(); snw = lambda p: mixw('head', 'snout', sstep(62, 84, p[2])); AH = [90, 64, 38, 10, -18, -48, -90, -132, -162, 170, 142, 116]
fur = lambda c: (lambda p, n, t: mixc(c, SLATE, 0.62 * sstep(0.05, -0.8, n[1])))
M.loft([[skull(t, math.radians(a)) for a in AH] for t in (0, 0.14, 0.28, 0.42, 0.56, 0.68, 0.76)], snw, fur(mixc(FURM, FURD, 0.45)), hard=[0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1], C=[hframe(t)[0] for t in (0, 0.14, 0.28, 0.42, 0.56, 0.68, 0.76)], mat=FUR, tag='head', ends=('round', 'open'), lit=0.35)
bare = lambda p, n, t: mixc(mixc(FURD, PINKD, 0.55), mixc(PINKD, PINK, 0.55), sstep(92, 107, p[2])) * (1.0 if n[1] > -0.3 else 0.86)      # the end of his snout is bare, and wrinkled in rings
M.loft([[skull(t, math.radians(a), h) for a in AH] for t, h in ((0.70, -1.2), (0.76, 0.6), (0.795, -0.9), (0.83, 0.9), (0.865, -0.7), (0.90, 1.0), (0.935, -0.5), (0.97, 1.1), (1.0, 0.4))], 'snout', bare, hard=[0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1], C=[hframe(t)[0] for t in (0.70, 0.76, 0.795, 0.83, 0.865, 0.90, 0.935, 0.97, 1.0)], mat=SKIN, tag='snout', rigid=True, ends=('open', 'round'), lit=0.45)
# ---- his pelt: short locks laid back from the snout in rows, a plane each
for r, t in enumerate((0.72, 0.63, 0.54, 0.45, 0.36, 0.26, 0.16, 0.06)):
    w = hframe(t)[3][0]; n = max(9, round(w * 5.6 / 12.5))
    for i in range(n):
        a = math.radians(90) + (i + 0.5 * (r % 2)) / n * TAU; s = math.sin(a)
        if t < 0.2 and s < -0.25: continue
        q0 = skull(t, a)
        if q0[1] > 150 and q0[2] > 60 and abs(q0[0]) < 27: continue      # (where the spectacles sit)
        q = [skull(max(-0.0, t - k), a + R.uniform(-0.03, 0.03) * j) for j, k in enumerate((0, 0.075, 0.17))]; c = one(FURM, FURL, 0.0, 0.7) if s > 0.35 else one(FURM, FURD, 0.0, 0.6) if s > -0.5 else one(FURD, SLATE, 0.2, 0.8); M.clump(q, R.uniform(12.5, 15.5) * (0.62 + 0.38 * min(1, w / 34)), 3.0 if w < 30 else 3.8, stiff(snw), c, S=HS, st=4, lift=3.0, tag='pelt', lit=0.4)
# ---- an old man's side whiskers and eyebrows, grey, and the last of his hair
for e, s in SD:
    for i, (t, a, L, w, dn, ot) in enumerate(((0.46, 4, 30, 12, 0.35, 0.55), (0.42, -12, 34, 13, 0.65, 0.5), (0.38, -28, 34, 13, 0.95, 0.42), (0.35, 16, 28, 11, 0.12, 0.6), (0.33, -44, 30, 12, 1.2, 0.3), (0.47, -30, 27, 11, 1.1, 0.35))): a = math.radians(a if e > 0 else 180 - a); p = skull(t, a, -1); d = unit(V(e * ot, -dn, -0.8)); M.lock([p, p + d * L * 0.5 + V(e * 3, 1, 0), p + d * L + V(e * 1.5, 3, -2)], [w, w * 0.95, 3], 4.2, 'head', one(GREY, GREYL, 0.0, 0.8) if i % 3 else one(GREY, GREYD, 0.1, 0.6), up=(e, 0.35, 0.3), ridges=2, st=4, tag='whiskers', lit=0.5)
    for i in range(4): u = i / 3; p = V(e * (6.5 + 21 * u), 181.0 - 4.0 * u * u, 80 - 11 * u); d = unit(V(e * (0.80 + 0.4 * u), 0.10 - 0.5 * u, 0.50 - 0.35 * u)); M.lock([p - d * 3 - V(0, 1, 5), p + d * 5, p + d * (12.5 + 3 * u) + V(0, -3.5 * u, 0)], [8.5, 8, 2], 3.6, 'head', one(GREY, GREYL, 0.2, 1.0), up=(e * 0.25, 0.8, 0.6), ridges=2, st=4, tag='brow', lit=0.6)
    for i in range(4): p = skull(0.80 + 0.035 * i, math.radians((8, -8, -22, 20)[i] if e > 0 else 180 - (8, -8, -22, 20)[i])); d = unit(V(e, (0.25, -0.05, -0.35, 0.5)[i], (0.1, 0.0, -0.1, 0.12)[i])); L = (34, 38, 32, 27)[i]; twig([p, p + d * L * 0.5 + V(0, 2.5, -2), p + d * L + V(0, -1.5, -9)], [0.75, 0.55, 0.12], 'snout', GREYL, sec=ngon(3, 90), n=5, mat=PLAIN, tag='feel', lit=0.8)
for i, (x, dx) in enumerate(((-5, -0.5), (0, 0.1), (5, 0.6))): M.lock([V(x, 187.5, 26), V(x + dx * 8, 196, 20), V(x + dx * 18, 197, 9 - i)], [7, 6, 1.5], 2.4, 'head', one(GREY, GREYL), up=(0, 1, -0.4), ridges=2, st=4, tag='brow', lit=0.6)
# ---- a pair of round smoked spectacles on a wire. His eyes are two sparks behind them; the left glass is broken, and there is one of them bare
LENS = {}
for e, s in SD:
    c = V(e * 16.4, 168.5, 80.5); o = unit(V(e * 0.30, 0.10, 0.95)); u = flat(UP, o); x = cross(u, o); r = 14.0; LENS[s] = (c, o); on = lambda q, w, h, c=c, o=o, u=u, x=x: c + x * q + u * w + o * h
    M.lathe([(0, 2.6), (7, 2.1), (11.4, 1.0), (13.3, -0.6)], c, 'head', lambda p, n, t, c=c, u=u: mixc(SMOKE, SMOKEL, 0.42 * sstep(3, 14, float((p - c) @ u))), axis=tuple(o), ahead=tuple(u), seg=16, mat=PLAIN, tag='glass', crease=80, lit=0.8)
    M.strand([tuple(on(math.cos(a) * r, math.sin(a) * r, 0)) for a in [i / 12 * TAU for i in range(12)]], (2.1, 2.4), 'head', lambda p, n, t: mixc(BRASS, BRASSL, 0.5 + 0.5 * n[1]), sec=ngon(4, 45), n=16, close=True, up=lambda p, t, c=c: p - c, mat=PLAIN, rigid=True, tag='glass', bev=0, lit=0.6)
    M.shard([on(*q, 2.6) for q in ((-9.2, 3.0), (-7.2, 7.8), (-2.8, 10.6), (-3.7, 7.3), (-6.4, 3.8))], o, 0.2, 'head', SMOKEL, bev=0, mat=PLAIN, tag='glass', lit=1.0)      # the light on the glass
    ball(on(e * -1.8, -1.4, 2.9), (2.5, 3.0, 1.0), 'head', SHROOM, k=9, axes=(x, u, o), mat=GLOW, tag='eye', bev=0, lit=1.0)
    twig([on(e * 13.6, 1.5, 0), V(e * 35, 167, 60), V(e * 41.5, 161, 40), V(e * 40, 156, 22)], [1.0] * 4, 'head', BRASS, sec=ngon(4, 45), n=8, mat=PLAIN, ends=('open', 'open'), tag='glass', lit=0.5)
    if e < 0:
        for P in ([(-3, 1.2, 3.0), (2.5, 5, 2.7), (5.6, 11.4, 1.1)], [(-3, 1.2, 3.0), (3, -1.9, 2.9), (8, -1.2, 2.0), (12.6, -5, 0)], [(-3, 1.2, 3.0), (-1.9, -5, 2.8), (-5, -10.8, 1.1)], [(-3, 1.2, 3.0), (-11, 4.4, 1.2)], [(2.5, 5, 2.7), (10, 7.5, 0.9)]): twig([on(*q) for q in P], [0.42] * len(P), 'head', BONEL, sec=ngon(3, 90), n=len(P) + 1, mat=PLAIN, tag='glass', lit=1.0)
        M.shard([on(*q, 2.95) for q in ((-2.0, -4.5), (-4.8, -10.0), (4.0, -11.2), (7.8, -2.0), (3.2, -2.4))], o, 0.2, 'head', PINKDD * 0.7, bev=0, mat=PLAIN, tag='glass', lit=0.9); ball(on(1.5, -6.0, 3.0), (3.3, 3.6, 1.4), 'head', SHROOM, k=10, axes=(x, u, o), mat=GLOW, tag='eye', bev=0, lit=1.0); ball(on(1.5, -6.0, 4.2), (1.2, 1.7, 0.7), 'head', IRONL * 0.1, k=7, axes=(x, u, o), mat=PLAIN, tag='eye', bev=0, lit=0.5)
twig([V(-4.0, 169.0, 84.5), V(0, 172.6, 86.5), V(4.0, 169.0, 84.5)], [1.9] * 3, 'head', BRASSL, sec=ngon(4, 45), n=6, mat=PLAIN, ends=('open', 'open'), tag='glass', lit=0.6)
# ---- the star. A disc with two nostrils in it, and round that 22 feelers, blunt and fleshy, each on two bones
M.lathe([(0, 6.0), (4.2, 6.4), (8.0, 4.6), (10.6, 0.8), (10.2, -5)], NC, 'snout', lambda p, n, t: mixc(PINKD, PINK, 0.35 + 0.5 * float(n @ NZ)), axis=tuple(NZ), ahead=tuple(NU), seg=14, crease=35, mat=SKIN, tag='star', lit=0.6)
for e in (-1, 1):
    c = NC + V(e * 4.0, 0, 0) + NU * 0.8 + NZ * 5.9; M.hull(c, (2.6, 3.4, 1.3), 'snout', PINKDD * 0.45, k=10, axes=((1, 0, 0), tuple(NU), tuple(NZ)), mat=PLAIN, tag='star', bev=0, lit=0.4); M.strand([tuple(c + V(math.cos(a) * 3.3, 0, 0) + NU * math.sin(a) * 4.2) for a in [i / 8 * TAU for i in range(8)]], (1.5, 1.8), 'snout', mixc(PINK, PINKL, 0.4), sec=ngon(5, 90), n=11, close=True, up=lambda p, t: tuple(NZ), mat=SKIN, rigid=True, tag='star', bev=0, lit=0.6)
for s, k, e, th, L, Y, o in STAR:
    a_, b_ = f's{s}{k}a', f's{s}{k}b'; j = R.uniform(0.92, 1.08); wv = R.uniform(-1.3, 1.3); cc = one(PINK, PINKL, 0.0, 0.45); f0 = 1.0 if L > 12 else 0.86
    M.strand([tuple(o - Y * 2.5), tuple(o + Y * L * 0.25 + NZ * 0.6 + cross(Y, NZ) * wv), tuple(o + Y * L * 0.62 + NZ * 1.0 - cross(Y, NZ) * wv), tuple(o + Y * L * j * 0.92 + NZ * 2.9 + cross(Y, NZ) * wv * 0.5), tuple(o + Y * L * j * 1.03 + NZ * 3.8 + cross(Y, NZ) * wv * 0.6)], [(2.7 * f0, 2.8 * f0), (2.5 * f0, 2.6 * f0), (2.75 * f0, 2.8 * f0), (2.8 * f0, 2.75 * f0), (1.6 * f0, 1.6 * f0)], lambda p, a_=a_, b_=b_, o=o, Y=Y, L=L: mixw(a_, b_, sstep(0.34, 0.62, float((p - o) @ Y) / L)), lambda p, n, t, o=o, Y=Y, L=L, cc=cc: mixc(mixc(PINKD, cc, sstep(-0.05, 0.38, float((p - o) @ Y) / L)), PINKL, 0.75 * sstep(0.72, 1.0, float((p - o) @ Y) / L)) * (1.0 if n @ NZ > -0.2 else 0.84), sec=ngon(6, 90, (1, 0, 1, 1, 0, 1)), n=8, up=lambda p, t: tuple(NZ), mat=SKIN, tag='star', ends=('open', 'round'), bev=0.10, jag=0.05, lit=0.6)
# ---- under it a small mouth, and in that a few long yellow teeth
JR = lambda p: (lambda q: JAWP + V(q[0], q[1] * math.cos(JAW0) - q[2] * math.sin(JAW0), q[1] * math.sin(JAW0) + q[2] * math.cos(JAW0)))(V(p) - JAWP)      # a point of the jaw, shut, as it stands open here
pal = [(t, w) for t, w in ((0.46, 14), (0.56, 14.5), (0.66, 13), (0.75, 10.5), (0.82, 7))]
M.loft([[(lambda c, u, w=w, q=q, h=h, r=hframe(t)[3]: c + V(w * q, 0, 0) - u * (r[2] * math.sqrt(max(0.1, 1 - (w * q / r[0]) ** 2)) * 1.02 + 1.0 - h))(hframe(t)[0], hframe(t)[1]) for q, h in ((1, 0), (0.55, 3.0), (0, 4.0), (-0.55, 3.0), (-1, 0))] for t, w in pal], snw, lambda p, n, t: mixc(MAW, FLESH, 0.65 * sstep(66, 92, p[2])), hard=[1] * 5, C=[hframe(t)[0] + V(0, 40, 0) for t, _ in pal], closed=False, mat=PLAIN, tag='mouth', bev=0, lit=0.5)
JT = [(50, 134, 20, 17), (60, 126, 17.5, 15), (70, 118.5, 14.5, 12.5), (80, 111, 11, 10), (88, 105, 7.5, 7.5), (92, 102.4, 3.6, 4)]      # z, the edge of the lip, half its width, how deep
M.loft([[JR(p) for p in ((w, y, z), (w * 0.92, y - d * 0.45, z - 1), (w * 0.5, y - d * 0.92, z - 2), (0, y - d, z - 2.4), (-w * 0.5, y - d * 0.92, z - 2), (-w * 0.92, y - d * 0.45, z - 1), (-w, y, z))] for z, y, w, d in JT], 'jaw', lambda p, n, t: mixc(FURM, SLATE, 0.5 * sstep(0.0, -0.8, n[1])), hard=[1, 0, 1, 0, 1, 0, 1], C=[JR((0, y + 8, z)) for z, y, w, d in JT], closed=False, mat=FUR, tag='jaw', rigid=True, ends=('open', 'round'), lit=0.4)
M.loft([[JR(p) for p in ((w, y, z), (w * 0.55, y - 3.4, z), (0, y - 4.6, z), (-w * 0.55, y - 3.4, z), (-w, y, z))] for z, y, w, d in JT], 'jaw', lambda p, n, t: mixc(MAW, FLESH, 0.7 * sstep(60, 84, p[2])), hard=[1] * 5, C=[JR((0, y - 60, z)) for z, y, w, d in JT], closed=False, mat=PLAIN, tag='mouth', rigid=True, bev=0, lit=0.5)
M.strand([tuple(JR((e * w, y + 0.6, z))) for e in (1, -1) for z, y, w, d in (JT if e > 0 else JT[::-1])], [(1.6, 1.4)] + [(2.2, 2.0)] * 10 + [(1.6, 1.4)], 'jaw', lambda p, n, t: mixc(PINKD, PINK, 0.4), sec=ngon(5, 90), n=20, up=lambda p, t: tuple(JR((0, 1, 0)) - JR((0, 0, 0))), mat=SKIN, rigid=True, tag='jaw', ends=('open', 'open'), bev=0, lit=0.5)
M.loft([[JR((x * w, y - 3.6 + h, z)) for x, h in ((1, 0), (0.5, 3.2), (0, 2.2), (-0.5, 3.2), (-1, 0))] for z, y, w in ((58, 127.5, 6), (68, 120, 7.5), (78, 113, 7), (85, 108.4, 3))], 'jaw', FLESH * 1.1, hard=[0, 1, 1, 1, 0], C=[JR((0, y - 12, z)) for z, y, w in ((58, 127.5, 6), (68, 120, 7.5), (78, 113, 7), (85, 108.4, 3))], closed=False, mat=SKIN, tag='mouth', rigid=True, ends=('open', 'round'), bev=0.05, lit=0.6)
tcol = lambda a, L: (lambda p, n, t: mixc(TOOTHD, TOOTH, sstep(0.0, 0.55, float(np.linalg.norm(p - a)) / L)))
for x, L, lean, b_ in ((3.4, 15, 0.06, 0), (-3.4, 13, -0.10, 0), (9.0, 8, 0.12, 0), (-9.2, 8.5, -0.12, 0)): c, u, T, r = hframe(0.80 if abs(x) < 5 else 0.72); a = c + V(x, 0, 0) - u * r[2] * 0.93; d = unit(-u + T * 0.28 + V(lean, 0, 0)); twig([a - d * 2, a + d * L * 0.55 + T * 0.8, a + d * L], [(2.7, 1.9), (2.5, 1.7), (1.7, 0.9)], 'snout', tcol(a, L), sec=[(0, 1, 1), (90, 1.1, 1), (180, 1, 1), (270, 0.8, 0)], n=5, mat=HORN, ends=('open', 'round'), up=tuple(T), tag='teeth', lit=0.7)
for x, L in ((2.6, 12), (-2.6, 13.5), (7.4, 6), (-7.6, 6.5)): z = 88 if abs(x) < 4 else 80; y = 105 if abs(x) < 4 else 111; a = JR((x, y - 1.5, z)); d = unit(JR((x * 1.1, y + 10, z + 3.2)) - a); twig([a - d, a + d * L * 0.55, a + d * L], [(2.3, 1.7), (2.1, 1.5), (1.4, 0.8)], 'jaw', tcol(a, L), sec=[(0, 1, 1), (90, 1.1, 1), (180, 1, 1), (270, 0.8, 0)], n=5, mat=HORN, ends=('open', 'round'), up=(0, 0.3, 1), tag='teeth', lit=0.7)
for i in range(5): u = (i - 2) / 2; p = JR((u * 6, 97 + 4 * abs(u), 84 - 8 * abs(u))); M.lock([p + V(0, 3, 0), p + V(u * 2, -8, 2), p + V(u * 3.5, -17 - 5 * (1 - abs(u)), -1)], [6.5, 6, 1.5], 2.6, 'jaw', one(GREY, GREYL, 0, 0.9), up=(u * 0.5, -0.2, 1), ridges=2, st=4, tag='whiskers', lit=0.5)
print(f'[{time.time() - T0:.1f}s] head')

# ================================================================== arms and hands
def armw(e, s):
    sh, el, wr = HAND[s][:3]
    def f(p): a = along(p, sh, el, -0.34, 0.12); return mixw('chest', 'up' + s, a) if a < 1 else mixw('up' + s, 'lo' + s, along(p, sh, el, 0.84, 1.12))
    return f
def hand(e, s):
    sh, el, wr, D, N_, Xh, F = HAND[s]; ha = 'ha' + s; at = lambda x, y, z: wr + Xh * e * x * HK + D * y * HK + N_ * z * HK; skin_ = lambda c: (lambda p, n, t: mixc(c, PINKD, 0.62 * sstep(0.1, -0.7, float(n @ N_))))
    M.hull(at(0, 16.5, 0), (22.5 * HK, 19.5 * HK, 8.6 * HK), ha, skin_(mixc(PINK, PINKD, 0.18)), axes=(tuple(Xh), tuple(D), tuple(N_)), k=26, sq=0.72, bev=0.05, mat=SKIN, tag='hand', jit=0.08, lit=0.5)
    M.strand([tuple(at(*q)) for q in ((0, -14, 0), (0, -4, 0.5), (0, 6, 0))], [(14.5, 11), (15.5, 10), (19, 8)], lambda p: mixw('lo' + s, ha, along(p, wr - D * 10, wr + D * 4, 0, 1)), skin_(PINKD), sec=ngon(8, 90, (1, 0, 1, 0, 1, 0, 1, 0)), n=4, up=tuple(N_), mat=SKIN, tag='hand', ends=('open', 'open'), lit=0.45)
    for x, y, r in ((-11, 11, 8.5), (10, 10, 8.5), (0, 24, 8)): M.hull(at(x, y, -7.2), (r, r * 0.86, 3.2), ha, mixc(PINKD, PINK, 0.35), axes=(tuple(Xh), tuple(D), tuple(N_)), k=13, bev=0.05, mat=SKIN, tag='hand', lit=0.5)      # the pads of his palm
    for i, (K, Y, x, pr, cl) in enumerate(F):
        a_, b_ = f'{s}{i}a', f'{s}{i}b'; g = lambda u, h, K=K, Y=Y: K + Y * u + N_ * h; c = one(PINK, PINKL, 0.0, 0.4); q = (0.9, 1.04, 1.1, 1.04, 0.92)[i] * HK
        twig([at((17.5 - 8.75 * i) * 0.42, 3, 6.6), lerp(at((17.5 - 8.75 * i) * 0.42, 3, 7.6), K, 0.55) + N_ * 5.0, g(-1, 3.4)], [(2.4, 2.0), (3.9, 3.2), (4.4, 3.6)], ha, skin_(c), sec=[(12, 1, 1), (62, 1, 1), (118, 1, 1), (168, 1, 1), (270, 0.8, 0)], n=5, mat=SKIN, ends=('point', 'open'), up=tuple(N_), tag='hand', lit=0.5)      # the bones of his hand, standing up along the back of it
        M.hull(K + N_ * 0.6, (5.5 * q, 5.3 * q, 5.4 * q), a_, skin_(c), axes=(tuple(x), tuple(Y), tuple(N_)), k=11, bev=0, mat=SKIN, tag='finger', lit=0.5); twig([g(0, 0), g(pr * 0.55, 0.4), g(pr, 0)], [(4.9 * q, 4.5 * q), (4.5 * q, 4.1 * q), (4.8 * q, 4.3 * q)], a_, skin_(c), sec=ngon(6, 90), n=4, mat=SKIN, ends=('open', 'open'), up=tuple(N_), tag='finger', lit=0.5, bev=0)
        M.hull(g(pr, 0.3), (5.6 * q, 5.4 * q, 5.0 * q), b_, skin_(mixc(c, PINKL, 0.3)), axes=(tuple(x), tuple(Y), tuple(N_)), k=11, bev=0, mat=SKIN, tag='finger', lit=0.5)
        o = g(pr, 0); M.strand([tuple(o + Y * u * cl + N_ * h) for u, h in ((0.04, 1.2), (0.30, 2.2), (0.62, 1.4), (0.88, -1.4), (1.0, -3.6))], [(4.6 * q, 3.4 * q), (6.2 * q, 3.8 * q), (6.0 * q, 3.3 * q), (4.4 * q, 2.2 * q), (2.0 * q, 1.0 * q)], b_, lambda p, n, t, o=o, Y=Y, cl=cl: (lambda u: mixc(mixc(CLAWD, CLAW, sstep(0.02, 0.24, u)), mixc(CLAWL, EARTH, 0.35 * sstep(0.86, 1.0, u)), sstep(0.24, 0.6, u)))(float((p - o) @ Y) / cl) * (1.0 if float(n @ N_) > -0.2 else 0.8), sec=[(-4, 1, 1), (50, 0.94, 1), (90, 1.12, 1), (130, 0.94, 1), (184, 1, 1), (270, 0.62, 0)], n=8, up=tuple(N_), mat=HORN, rigid=True, tag='claw', ends=('open', 'round'), bev=0.10, lit=0.6)      # broad, blunt, hollow below, earth at the end of it
    for i in range(9): a = i / 9 * TAU + 0.2; q = Xh * math.cos(a) + N_ * math.sin(a); p = wr - D * 9 + q * 13.5; M.clump([p, p + D * 9 + q * 4.5, p + D * 19 + q * 5.5], 12.5, 3.4, 'lo' + s, one(FURM, FURL, 0, 0.8) if i % 3 else one(FURD, SLATE), up=tuple(q), st=4, under=True, tag='tuft', lit=0.45)
for e, s in SD: hand(e, s)
print(f'[{time.time() - T0:.1f}s] hands')
# ================================================================== the coat: a black frock coat that was good once. It hangs from his shoulders, goes round behind him, and does not meet in front
def coat(lo=0.0, hi=0.5, k=1.0):
    c = one(COAT, COATL, lo, hi) * k; return lambda p, n, t: mixc(mixc(c, COATL, 0.42 * abs(t[2])), EARTH, 0.32 * sstep(34, 14, p[1]))
M.grain = 0.85; i_out = len(M.P); YC = [164, 156, 147, 136, 123, 109, 95, 81, 69, 60]; NJ = 23; PAT = [0, 0.8, -0.3, 1, 0.1, -0.6, 0.7, 0.2, 1, -0.4, 0.5, 0, 0.9, -0.5, 0.3, 1, 0, -0.6, 0.8, 0.2, -0.3, 0.9, 0]; amp = lambda y: 3.6 * sstep(140, 62, y)
def cp(j, y, h=5.2): a0 = opn(y); return body(lerp(a0, TAU - a0, j / (NJ - 1)), y, h + PAT[j] * amp(y) + 2.5 * sstep(84, 60, y))
M.loft([[cp(j, y) for j in range(NJ)] for y in YC], torso, coat(0.0, 0.10), hard=[1] * NJ, C=[(0, y, (prof(y)[1] + prof(y)[2]) / 2) for y in YC], closed=False, mat=HIDE, tag='coat', bev=0.10, lit=0.3)
def panel(b, a0, a1, y0, ys, flare, rows=5, fold=3.0, seed=0, cols=None):      # a tail of it: from the waist to a torn hem, folds in it, the red lining behind
    nc = len(ys); A = []
    for i in range(rows):
        v = i / (rows - 1); A.append([body(lerp(a0, a1, j / (nc - 1)), lerp(y0, ys[j], v), 6.5 + flare * v ** 1.25 + (fold if j % 2 else -fold * 0.5) * v ** 0.8) if lerp(y0, ys[j], v) > 40 else (lambda p, y: V(p[0] * (1 + 0.004 * (40 - y)), y, p[2] * (1 + 0.004 * (40 - y))))(body(lerp(a0, a1, j / (nc - 1)), 42, 6.5 + flare * v ** 1.25 + (fold if j % 2 else -fold * 0.5) * v ** 0.8 + 12), lerp(y0, ys[j], v)) for j in range(nc)])
    am = (a0 + a1) / 2; o = V(math.sin(am), 0.0, math.cos(am)); M.sheet(A, tuple(o), 1.6, lambda p, b=b: mixw('hip', b, sstep(y0 - 2, y0 - 22, p[1])), coat(0.0, 0.25), mat=HIDE, tag='coat', back=lambda p, n, t: mixc(LIN, LIND, 0.5 * sstep(50, 20, p[1])), bev=0.08, lit=0.35)
PI = math.pi
panel('skBR', PI - 0.98, PI - 0.05, 68, [22, 15, 19, 11, 26, 12, 17], 15, seed=1); panel('skBL', PI + 0.05, PI + 0.98, 68, [14, 20, 10, 16, 30, 13, 20], 15, seed=2); panel('skR', 1.00, 2.12, 69, [36, 28, 32, 22, 34, 24, 27], 11, seed=3); panel('skL', TAU - 2.12, TAU - 1.00, 69, [25, 31, 20, 27, 38, 27, 34], 11, seed=4)
# ---- its front edges turned back: a broad lapel, notched, narrowing to a facing all the way down. The lining is red
LW = lambda y: float(np.interp(y, [56, 70, 90, 104, 114, 118, 130, 142, 152], [7, 7, 8, 11, 16, 24, 23, 18, 11]))
for e, s in SD:
    ys = [153, 146, 138, 129, 120, 117, 110, 98, 85, 71, 58]; rows = []
    for y in ys: a = opn(y); r = prof(y)[0] + 8; w = LW(y) / r * (0.92 + 0.16 * R.random()); rows.append([body(e * (a - 0.02), y, 1.0), body(e * (a - 0.03), y, 9.0), body(e * (a + w * 0.5), y, 11.5 + amp(y) * 0.6), body(e * (a + w), y - (3 if y < 118 or y > 130 else 0), 9.6 + amp(y) * 0.8), body(e * (a + w), y - (3 if y < 118 or y > 130 else 0), 5.0)])
    M.loft(rows, torso, lambda p, n, t: mixc(mixc(LIN, LINL, 0.65 * abs(t[2])), LIND, 0.4 * sstep(90, 56, p[1])), hard=[1] * 5, C=[(0, y, (prof(y)[1] + prof(y)[2]) / 2) for y in ys], closed=False, mat=HIDE, tag='lapel', bev=0.10, lit=0.45)
# ---- a high collar behind his neck
CA = [0.95 + i * (TAU - 1.9) / 12 for i in range(13)]; M.sheet([[V(math.sin(a) * (44 + 9 * v), 148 + 24 * v * (0.8 + 0.2 * math.cos(a - PI)) + (2.4 if j % 2 else 0) * v, 4 + math.cos(a) * (38 + 9 * v) - 6 * v) for j, a in enumerate(CA)] for v in (0, 0.5, 1)], (0, 0.15, -1), 1.4, 'chest', coat(0.1, 0.3), mat=HIDE, tag='coat', back=lambda p, n, t: LIN * 1.0, bev=0.08, rigid=True, lit=0.4)
# ---- sleeves: thick cloth, creased at the elbow, a deep cuff turned back
for e, s in SD:
    sh, el, wr = HAND[s][:3]; W_ = armw(e, s); q = lambda x, y, z: sh + V(e * x, y, z); f1 = lerp(el, wr, 0.30); f2 = lerp(el, wr, 0.60); f3 = lerp(el, wr, 0.88)
    i0 = M.strand([tuple(p) for p in (q(-36, 9, -5), q(-14, 7, -1), q(5, -4, 0), lerp(sh, el, 0.40), lerp(sh, el, 0.62), lerp(sh, el, 0.86), el, f1, f2, f3)], [(20, 18), (28.5, 27.5), (28.5, 28), (25, 25), (26.5, 25.5), (23, 23), (25.5, 25), (21.5, 21.5), (22.5, 22), (21.5, 21)], W_, coat(0.0, 0.12), sec=[(0, 1.02, 1), (38, 0.97, 1), (78, 1.05, 1), (118, 0.96, 1), (156, 1.03, 1), (196, 0.97, 1), (236, 1.03, 1), (278, 0.97, 1), (320, 1.03, 1)], n=17, twist=0.10 * e, jag=0.035, up=lambda p, t, e=e: (e, 0.25, 0.05), mat=HIDE, tag='sleeve', ends=('open', 'open'), bev=0.10, lit=0.4)
    A2 = Axis([el, lerp(el, wr, 0.5), wr], [23.5, 23.5, 22.5]); cn, C = [], []
    for t, h in ((0.60, 0.5), (0.62, 5.5), (0.72, 7.4), (0.93, 5.0), (0.955, 1.8), (0.93, -4.5)): cn.append([A2.on(t, i / 10 * TAU + 0.2, h + (1.2 if i % 2 else -0.6)) for i in range(10)]); C.append(A2.on(t if t < 0.955 else 0.90, 0, -A2.r[0][0]))
    M.loft(cn, 'lo' + s, lambda p, n, t, el=el, wr=wr: (lambda k: mixc(LIN, LINL, 0.5 * abs(t[2])) if k > 0.945 else mixc(mixc(COATD, COAT, 0.7), COATL, 0.6 * abs(t[2])))(float((p - el) @ (wr - el)) / float((wr - el) @ (wr - el))), hard=[1] * 10, C=C, mat=HIDE, tag='sleeve', bev=0.08, rigid=True, lit=0.45)
    for k in (0.70, 0.86): p = A2.on(k, (0.9 if e > 0 else PI - 0.9), 7.4); n = A2.out(p); M.lathe([(0, 1.4), (2.0, 1.1), (3.6, 1.6), (4.2, 0.2), (3.8, -1.6)], p + n * 0.6, 'lo' + s, BONEC, axis=tuple(n), ahead=(0, 1, 0), seg=8, crease=30, mat=BONE, tag='button', lit=0.6)
    for t, a, L in ((0.52, 2.4, 26), (0.78, 2.0, 24), (0.94, 2.7, 24)):      # folds that the arm has worn into it
        AX = Axis([sh, lerp(sh, el, 0.5), el], [28.5, 27.5, 26]); P = [AX.on(t + 0.04 * math.sin(u * 5), (a if e > 0 else PI - a) + (u - 0.5) * 1.7 * e, -0.6) for u in np.linspace(0, 1, 5)]; twig(P, [(2, 0.5), (6, 2.0), (7, 2.4), (6, 2.0), (2, 0.5)], stiff(W_), coat(0.05, 0.16), sec=[(0, 1, 1), (80, 1, 1), (180, 1, 1), (270, 0.6, 0)], n=7, up=AX.out, mat=HIDE, ends=('point', 'point'), tag='sleeve', lit=0.4)
S_out = M.outside(i_out); BODY_ = join(S_out, TS, BELLY_)
def onto(p, h=0.0, far=40):      # where a thing let down on him at p comes to lie: from so far outside, along the way out from the middle of him (far: not so far that a sleeve is in the way)
    p = V(p); c = V(0, p[1] - 0.25 * (p[1] - 110), -4); d = unit(p - c); q = BODY_.ray(p + d * far, -d, far + 50); q, n = q if q else BODY_.near(p); n = n if n @ d > 0 else -n; return q + unit(n + d * 0.5) * h, unit(n + d * 0.4)
for k, y in enumerate((131, 113, 95, 78, 63)):      # five bone buttons on the one side, the third pulled off and its threads left; on the other the holes for them
    a = opn(y) + 0.10 + LW(y) / 78; q, n = onto(body(a, y, 10), 0.6, 9); W5 = lambda p, w=stiff(torso)(q): w
    if k != 2: M.lathe([(0, 1.3), (2.8, 1.2), (3.8, 2.2), (5.4, 0.8), (5.0, -1.8)], q, W5, lambda p, n_, t: mixc(BONEC, BONEL, 0.5 + 0.5 * n_[1]), axis=tuple(n), ahead=(0, 1, 0), seg=9, crease=30, mat=BONE, tag='button', lit=0.6); [M.dab(Surf([q + n * 1.35 + V(*o) for o in ((-3, -3, 0), (3, -3, 0), (3, 3, 0), (-3, 3, 0))], [(0, 1, 2, 3)]), q + n * 1.35 + V(dx, 0, 0), (0.95, 0.95), W5, COATD * 0.7, k=5, off=0.25, mat=PLAIN, tag='button', wob=0) for dx in (-1.3, 1.3)]
    else: [twig([q - n, q + n * 3 + V(dx, -1, 0), q + n * 3.4 + V(dx * 2.6, -5.5 - abs(dx), 0)], [0.6, 0.5, 0.2], W5, BONEL, sec=ngon(3, 90), n=4, mat=PLAIN, tag='button', lit=0.7) for dx in (-1.6, 0.2, 1.5)]
for e in (1, -1):      # seams down his back, and a half belt with a button at each end of it
    M.strand([tuple(onto(body(PI + e * u, y, 6), 0.5)[0]) for y, u in ((158, 0.62), (140, 0.52), (120, 0.40), (100, 0.34), (80, 0.36), (66, 0.42))], (0.9, 0.7), torso, COATD * 1.25, sec=ngon(4, 90), n=12, up=lambda p, t: (p[0], 0, p[2]), mat=PLAIN, tag='coat', bev=0, lit=0.4)
M.strand([tuple(onto(body(PI + u, 72 + 2 * abs(u), 6), -0.1)[0]) for u in np.linspace(-1.5, 1.5, 21)], (0.9, 0.7), torso, COATD * 1.25, sec=ngon(4, 90), n=27, up=lambda p, t: (p[0], 0, p[2]), mat=PLAIN, tag='coat', bev=0, lit=0.4)
for e in (1, -1): q, n = onto(body(PI + e * 0.42, 76, 6), 0.8, 12); M.lathe([(0, 1.5), (3.4, 2.0), (4.9, 1.8), (5.4, 0.2), (5.0, -1.8)], q, stiff(torso), BONEC, axis=tuple(n), ahead=(0, 1, 0), seg=9, crease=30, mat=BONE, tag='button', lit=0.6)
print(f'[{time.time() - T0:.1f}s] coat')

M.grain = 1.3
# ================================================================== a grey scarf, twice round where a neck would be
knit = lambda p, n, t: (SCRFD if math.sin(math.atan2(p[0], p[2] - 14) * 9 + p[1] * 0.02) > 0.62 else SCRF) * (1.0 + 0.16 * n[1])
for cy, tilt, rx, rz, r in ((146, 0.20, 45, 41, (8.4, 9.6)), (156, 0.02, 43, 37, (7.4, 8.4))): M.strand([(math.sin(a) * rx, cy - math.cos(a) * rz * tilt + 1.5 * math.sin(a * 3 + cy), 12 + math.cos(a) * rz) for a in [i / 16 * TAU for i in range(16)]], r, {'chest': 0.72, 'head': 0.28}, knit, sec=[(0, 1, 1), (45, 1, 1), (100, 1.04, 1), (150, 0.96, 1), (200, 1, 1), (260, 0.9, 0), (310, 0.95, 1)], n=27, close=True, up=lambda p, t: (p[0], 0.0, p[2] - 12), mat=FUR, tag='scarf', bev=0.08, jag=0.05, lit=0.45)
def tailend(P, b0, b1, y0, y1, w, up):
    M.lock([tuple(p) for p in P], w, 4.6, lambda p: mixw(b0, b1, sstep(y0, y1, p[1])), lambda p, n, t: (SCRFD if math.sin(p[1] * 0.52) > 0.45 else SCRF) * 1.04, up=up, ridges=4, st=9, mat=FUR, tag='scarf', prof=lambda t: 0.86 + 0.14 * t, tip=0.8, bow=0.25, groove=0.35, rigid=False, lit=0.5); q = V(P[-1]); d = unit(V(P[-1]) - V(P[-2])); x = unit(cross(d, V(up)))
    for i in range(5): twig([q + x * (i - 2) * w[-1] * 0.21 - d * 1.5, q + x * (i - 2) * w[-1] * 0.24 + d * 5, q + x * (i - 2) * w[-1] * 0.25 + d * (9 + 2 * (i % 2))], [1.3, 1.5, 0.4], b1, SCRFL, sec=ngon(4, 45), n=4, mat=PLAIN, tag='scarf', lit=0.6)
tailend([V(-20, 148, 50), V(-26, 137, 61), V(-31, 120, 72), V(-33, 100, 81), V(-34, 82, 85)], 'sc1', 'sc2', 118, 104, [15, 18, 18, 17.5, 17], (-0.25, 0.25, 1))

M.grain = 1.7
# ================================================================== short legs in fur, broad pink feet with claws, turned out
for e, s in SD:
    a, k, n = X_(HPJ, e), X_(KN, e), X_(AN, e); th, sn, ft = 'th' + s, 'sn' + s, 'ft' + s; zf, xf = BF[BN.index(ft)][2], BF[BN.index(ft)][0]; W1 = lambda p, a=a, k=k, n=n, th=th, sn=sn: mixw('hip', th, along(p, a, k, -0.2, 0.2)) if along(p, a, k, 0, 1) < 0.7 and p[1] > k[1] else mixw(th, sn, along(p, a, k, 0.8, 1.15)) if p[1] > k[1] - 4 else {sn: 1.0}
    M.strand([tuple(a + V(0, 6, -3)), tuple(lerp(a, k, 0.45)), tuple(k), tuple(lerp(k, n, 0.5)), tuple(n + V(0, 1, 0))], [(24, 24), (23, 24), (18.5, 18), (15, 15), (12, 12)], W1, fur(mixc(FURM, FURD, 0.4)), sec=ngon(8, 90, (1, 0, 1, 0, 1, 0, 1, 0)), n=9, mat=FUR, tag='leg', ends=('open', 'open'), lit=0.35); LS = Carve.tube([a, lerp(a, k, 0.45), k, lerp(k, n, 0.5), n], [23, 23, 18, 15, 12], 12, 10)
    for r in range(4):
        for i in range(7):
            g = (i + 0.5 * (r % 2)) / 7 * TAU; c0 = (lerp(a, k, 0.45), lerp(a, k, 0.9), lerp(k, n, 0.35), lerp(k, n, 0.72))[r]; o = V(math.sin(g), 0, math.cos(g))
            if r < 2 and o[2] < -0.2: continue
            p = LS.near(c0 + o * 26)[0]; M.clump([p + V(0, 5, 0), p + V(0, -5, 0) + o * 1.5, p + V(0, -16, 0) + o * 1.5], R.uniform(12, 15), 3.6, stiff(W1), one(FURM, FURL, 0, 0.6) if o[2] > 0 else one(FURD, SLATE, 0.1, 0.7), up=tuple(o), st=4, under=True, tag='leg', lit=0.4)
    g = lambda x, y, z, n=n, xf=xf, zf=zf, e=e: n + xf * e * x + V(0, y, 0) + zf * z; skin_ = lambda p, n_, t: mixc(mixc(PINK, PINKD, 0.15), PINKD, 0.7 * sstep(0.1, -0.7, n_[1]))
    poly = [g(*q) for q in ((-8, 2, -11), (8, 2, -11), (-11, -12.3, -13), (11, -12.3, -13), (-9, 3, 4), (9, 3, 4), (-14, -12.3, 6), (14, -12.3, 6), (-14, -4, 18), (15, -4, 18), (-16, -12.3, 21), (18, -12.3, 21), (0, 0.5, 13))]; M.hull(g(0, -5, 4), (16, 8, 18), ft, skin_, pts=poly, bev=0.05, mat=SKIN, tag='foot', lit=0.4)
    for i in range(5):
        x = (-13.5, -6.8, 0, 7, 14)[i]; L = (10, 12, 13, 12, 10)[i]; sp = 0.13 * (i - 2); d = unit(zf + xf * e * sp); o = g(x, -8.0, 17); twig([g(x * 0.55, -1.5, 2), g(x * 0.9, -3.4, 13), o + d * L * 0.6 + V(0, 1.0, 0), o + d * L - V(0, 1, 0)], [(3, 2.6), (4.2, 3.4), (4.4, 3.8), (3.8, 3.2)], ft, skin_, sec=ngon(6, 90), n=6, mat=SKIN, up=(0, 1, 0), ends=('point', 'round'), tag='foot', lit=0.4)
        twig([o + d * (L - 2.5), o + d * (L + 4) + V(0, 0.8, 0), o + d * (L + 12.5) - V(0, 3.9, 0)], [(3.5, 2.9), (3.2, 2.5), (0.9, 0.7)], ft, lambda p, n_, t, o=o, L=L: mixc(CLAWD, CLAW, sstep(L - 2, L + 5, float(np.linalg.norm(p - o)))), sec=[(0, 1, 1), (90, 1.1, 1), (180, 1, 1), (270, 0.6, 0)], n=5, mat=HORN, up=(0, 1, 0), ends=('open', 'round'), tag='claw', lit=0.5)
print(f'[{time.time() - T0:.1f}s] legs')

# ================================================================== the tail: ringed, bare, bristles on it, thick at the root; and at the end of it, hooked over, his lantern
def tailw(p, D_=[None]):
    if D_[0] is None: D_[0] = np.array(TA.C)
    i = int(np.argmin(((D_[0] - V(p)) ** 2).sum(1))); f = i / 95 * NT; k = min(NT - 1, int(f)); u = f - k; w = {f't{k}': 1 - u, f't{min(NT - 1, k + 1)}': u} if k < NT - 1 else {f't{NT - 1}': 1.0}; return {b: x for b, x in w.items() if x > 0.002}
NR_ = 39; cn, C = [], []
for i in range(NR_): t = i / (NR_ - 1); r = lerp(13.5, 4.3, t ** 0.72) * (1.10 if i % 2 else 0.95); cn.append([TA.on(t, j / 8 * TAU + 0.2, r - 1) for j in range(8)]); C.append(TA.C[round(t * 95)])
M.loft(cn, tailw, lambda p, n, t: mixc(mixc(TAILC, TAILL, 0.5 + 0.5 * n[1]), TAILD, 0.55 * sstep(-0.2, -0.9, n[1])), hard=[0, 1, 0, 1, 0, 1, 0, 1], C=C, mat=SKIN, tag='tail', bev=0.06, ends=('open', 'round'), lit=0.5)
for i in range(15): t = 0.05 + 0.90 * i / 15 + R.uniform(-0.01, 0.01); a = i * 2.4; r = lerp(13.5, 4.3, t ** 0.72); p = TA.on(t, a, r - 1.5); o = TA.out(p); d = TA.F[round(t * 95)][1]; L = lerp(11, 6, t); M.clump([p, p + o * L * 0.35 + d * L * 0.5, p + o * L * 0.6 + d * L], lerp(3.0, 1.6, t), 1.0, stiff(tailw), FURM, up=tuple(o), st=3, tag='tail', lit=0.5)
lc = LMP; ring = lambda c, r, y, n=6, ph=0.0: [V(c[0] + math.sin(ph + i / n * TAU) * r, y, c[2] + math.cos(ph + i / n * TAU) * r) for i in range(n)]; LY = lc[1]
M.strand([tuple(lc + V(math.cos(a) * 7.2, math.sin(a) * 7.2 - 5.5, 0)) for a in [i / 10 * TAU for i in range(10)]], (1.3, 1.3), 'lamp', IRONL, sec=ngon(5, 90), n=12, close=True, up=lambda p, t: (0, 0, 1), mat=PLAIN, rigid=True, tag='lamp', bev=0, lit=0.5)      # the ring it hangs by, on the hook of his tail
M.loft([ring(lc, r, LY + y) for r, y in ((2.2, -11), (3.0, -13), (3.4, -16), (7.5, -18.5), (15.5, -25), (15.8, -27.5), (12, -28.5))], 'lamp', lambda p, n, t: mixc(IRON, IRONL, 0.45 * abs(t[2]) + 0.3 * max(0, n[1])), hard=[1] * 6, C=[(lc[0], LY - 20, lc[2])] * 7, mat=PLAIN, tag='lamp', rigid=True, ends=('round', 'open'), bev=0.05, lit=0.5)
M.loft([ring(lc, r, LY + y) for r, y in ((12.6, -52.5), (15.2, -53.5), (15.4, -57), (11, -58.5), (4, -61.5))], 'lamp', lambda p, n, t: mixc(IRON, IRONL, 0.45 * abs(t[2])), hard=[1] * 6, C=[(lc[0], LY - 56, lc[2])] * 5, mat=PLAIN, tag='lamp', rigid=True, ends=('open', 'round'), bev=0.05, lit=0.5)
for q0, q1 in zip(ring(lc, 13.2, LY - 28), ring(lc, 13.2, LY - 53)): twig([q0, q1], [1.5, 1.5], 'lamp', mixc(IRON, IRONL, 0.4), sec=ngon(4, 45), n=2, up=tuple((q0 - lc) * V(1, 0, 1)), mat=PLAIN, ends=('open', 'open'), tag='lamp', lit=0.6)
for y in (-36, -45): R6 = ring(lc, 13.0, LY + y); M.strand([tuple(p) for p in R6], (0.8, 0.8), 'lamp', IRON, sec=ngon(4, 45), n=7, close=True, up=lambda p, t: (p[0] - lc[0], 0, p[2] - lc[2]), mat=PLAIN, rigid=True, tag='lamp', bev=0, lit=0.6)
M.loft([ring(lc, r, LY + y, 6, 0.0) for r, y in ((10.6, -29), (11.0, -40), (10.6, -52))], 'lamp', lambda p, n, t: mixc(CORPSE, CORPSEL, 0.30) * (0.55 + 0.25 * sstep(-53, -30, p[1] - LY)), hard=[1] * 6, C=[(lc[0], LY - 40, lc[2])] * 3, mat=LAMP, tag='light', rigid=True, ends=('open', 'open'), bev=0, lit=1.0)
M.loft([[V(lc[0] + math.sin(a) * r + 0.6 * math.sin(y), LY + y, lc[2] + math.cos(a) * r) for a in [i / 6 * TAU for i in range(6)]] for r, y in ((2, -51), (7.5, -47), (8.6, -42), (5.4, -36), (2.4, -31))], 'lamp', CORPSEL, hard=[0] * 6, C=[(lc[0], LY - 42, lc[2])] * 5, mat=LAMP, tag='light', rigid=True, ends=('round', 'point'), bev=0, lit=1.0)

# ================================================================== the spade: a long ash handle with a T to it, and for a blade a king's shield, red and gold, a cog and a crown on it, ground bright along the edge
sp = lambda x, y, z: SPD + V(x, y, z); ash = lambda p, n, t: mixc(mixc(ASH, ASHL, 0.4 * abs(t[2])), ASHD, 0.35 * sstep(-10, 14, p[1] - SPD[1]) * sstep(34, 14, p[1] - SPD[1]))
M.strand([tuple(sp(*q)) for q in ((0, -106, 0), (0.8, -60, 0.4), (-0.8, -10, 0), (0.6, 36, -0.5), (0, 72, -1.5))], [(4.0, 4.0), (4.3, 4.3), (4.1, 4.1), (4.5, 4.5), (4.6, 4.2)], 'spade', ash, sec=ngon(8, 90, (1, 0, 1, 0, 1, 0, 1, 0)), n=14, mat=WOOD, rigid=True, tag='spade', ends=('open', 'open'), bev=0.08, lit=0.6)
twig([sp(-19, -107, 0), sp(-7, -106, 0), sp(7, -106, 0), sp(19, -107, 0)], [(4.2, 4.2), (4.9, 4.9), (4.9, 4.9), (4.2, 4.2)], 'spade', ash, sec=ngon(8, 90), n=7, mat=WOOD, ends=('cut', 'cut'), endcol=ASHD, tag='spade', bev=0.08, lit=0.6); [M.lathe([(5.2, 3), (6.0, 2), (6.0, -2), (5.2, -3)], sp(x, -106.5, 0), 'spade', BRASS, axis=(1, 0, 0), ahead=(0, 1, 0), seg=10, mat=PLAIN, tag='spade', lit=0.6) for x in (-13, 13)]; M.lathe([(4.4, 9), (5.6, 8), (5.6, -2), (7.2, -5), (6.0, -7)], sp(0, -98, 0), 'spade', BRASS, seg=10, mat=PLAIN, tag='spade', lit=0.6)
for y in (-30, -26.5, -23, 4, 7.5, 11, 14.5): M.lathe([(4.4, 1.8), (5.3, 0.9), (5.3, -0.9), (4.4, -1.8)], sp(0, y, 0), 'spade', mixc(ROPE_, SACKD, 0.3 * R.random()), seg=8, mat=PLAIN, tag='spade', lit=0.6)      # whipping where his hands go
SHW = [(56, 31), (60, 33.5), (72, 35), (86, 34.4), (99, 31), (111, 24.5), (121, 16), (129, 7.5), (133, 2.2)]; zq = lambda x, y: 6.2 - 0.0085 * x * x - 0.0006 * (y - 86) ** 2; XS = [-1, -0.72, -0.36, 0, 0.36, 0.72, 1]
shw = lambda y: float(np.interp(y, [a for a, _ in SHW], [b for _, b in SHW]))
def quarter(ys, x0, x1, col, sg=1, off=1.4, nx=4): M.loft([[sp(lerp(x0, x1, j / nx) * shw(y), y, zq(lerp(x0, x1, j / nx) * shw(y), y) + off) for j in range(nx + 1)] for y in ys], 'spade', col, hard=[1] + [0] * (nx - 1) + [1], C=[sp(0, y, -400 * sg) for y in ys], closed=False, mat=PLAIN, tag='shield', rigid=True, bev=0, lit=0.66)
worn = lambda c: (lambda p, n, t: mixc(c, STEELD, 0.35 * (R.random() < 0.16)))
for y0, y1, sw in ((56, 87, 0), (87, 109, 1)): quarter([y0, (y0 * 2 + y1) / 3, (y0 + 2 * y1) / 3, y1], -1, -0.02, worn(PAINTR if sw == 0 else PAINTC)); quarter([y0, (y0 * 2 + y1) / 3, (y0 + 2 * y1) / 3, y1], 0.02, 1, worn(PAINTC if sw == 0 else PAINTR))
quarter([109, 115, 121, 127, 131, 133], -1, 1, lambda p, n, t: mixc(STEEL, STEELL, 0.5 * sstep(114, 132, p[1] - SPD[1])), nx=6); quarter([56, 72, 88, 104, 116, 126, 133], -1, 1, lambda p, n, t: mixc(ASHD, IROND, 0.3) if p[1] - SPD[1] < 106 else STEELD, sg=-1, off=-1.6, nx=6)
M.strand([tuple(sp(x, 87, zq(x, 87) + 1.6)) for x in (-30, -15, 0, 15, 30)], [(1.7, 1.0)] * 5, 'spade', GOLD, sec=ngon(4, 90), n=7, up=(0, 0, 1), mat=PLAIN, rigid=True, tag='shield', bev=0, ends=('open', 'open'), lit=0.75); M.strand([tuple(sp(0, y, zq(0, y) + 1.6)) for y in (58, 74, 90, 108)], [(1.7, 1.0)] * 4, 'spade', GOLD, sec=ngon(4, 90), n=5, up=(0, 0, 1), mat=PLAIN, rigid=True, tag='shield', bev=0, ends=('open', 'open'), lit=0.75); quarter([107.4, 110.6], -1, 1, IRONL, off=2.6, nx=6)
rim = [(-w, y) for y, w in SHW] + [(0, 135.5)] + [(w, y) for y, w in SHW[::-1]]; M.strand([tuple(sp(x, y, zq(x, y))) for x, y in rim[3:-3]], [(2.6, 1.4)] * (len(rim) - 6), 'spade', lambda p, n, t: mixc(STEELL, STEEL, 0.4), sec=[(0, 1.5, 1), (90, 1, 1), (180, 1, 1), (270, 1, 1)], n=30, up=lambda p, t: (0, 0, 1), mat=PLAIN, rigid=True, tag='shield', ends=('open', 'open'), bev=0, lit=0.8)
for sg in (-1, 1): M.strand([tuple(sp(sg * x, y, zq(x, y))) for y, x in ((56, 0), (56, 16), (56, 31), (60, 34), (72, 35.6), (84, 35.2), (92, 33.6))], [(2.8, 2.6)] * 7, 'spade', lambda p, n, t: mixc(IRON, IRONL, 0.4 * abs(t[2])), sec=ngon(5, 90), n=13, up=lambda p, t: (0, 0, 1), mat=PLAIN, rigid=True, tag='shield', ends=('open', 'point'), bev=0, lit=0.65)
twig([sp(-30, 53.5, 0), sp(0, 53.5, 1.5), sp(30, 53.5, 0)], [(3.4, 5.4)] * 3, 'spade', lambda p, n, t: mixc(IRON, STEEL, 0.35 + 0.4 * abs(t[2])), sec=ngon(4, 45), n=5, mat=PLAIN, up=(0, 0, 1), ends=('cut', 'cut'), endcol=IROND, tag='shield', lit=0.65)      # where the foot goes
for i, (x, y) in enumerate([(sg * q, y) for sg in (-1, 1) for y, q in ((62, 29), (76, 30.5), (90, 29))]): ball(sp(x, y, zq(x, y) + 2.2), (2.1, 2.1, 1.6), 'spade', IRONL, k=8, bev=0, mat=PLAIN, tag='shield', lit=0.7)
M.lathe([(0, 0)] and [(9.4, 1.6), (11.6, 1.2), (11.6, -1), (9.4, -1)], sp(0, 87, zq(0, 87) + 1.8), 'spade', GOLD, axis=(0, 0, 1), ahead=(0, 1, 0), seg=16, mat=PLAIN, tag='shield', lit=0.75); ball(sp(0, 87, zq(0, 87) + 2.2), (5.4, 5.4, 3.6), 'spade', lambda p, n, t: mixc(GOLD, GOLDL, 0.5 + 0.5 * n[1]), k=12, mat=PLAIN, tag='shield', lit=0.75)
for i in range(8): a = i / 8 * TAU; o = V(math.cos(a), math.sin(a), 0); x = V(-math.sin(a), math.cos(a), 0); c = sp(0, 87, zq(0, 87) + 1.6); M.shard([c + o * 10.8 + x * 3.2, c + o * 16 + x * 2.3, c + o * 16 - x * 2.3, c + o * 10.8 - x * 3.2], (0, 0, 1), 1.6, 'spade', GOLD, bev=0.5, mat=PLAIN, tag='shield', lit=0.75)
c = sp(0, 72.5, zq(0, 64) + 1.8); M.shard([c + V(x, y, 0) for x, y in ((-10, -4), (-12, -13.5), (-5.5, -9), (0, -15), (5.5, -9), (12, -13.5), (10, -4))], (0, 0, 1), 1.8, 'spade', GOLDL, bev=0.5, mat=PLAIN, tag='shield', lit=0.8)      # (the shield hangs point up when he stands, so its crown is upside down: that is how he feels about kings)
for x, y0, y1 in ((0, 44, 74),): M.strand([tuple(sp(x, y0, 3.5)), tuple(sp(x, 60, 7.5)), tuple(sp(x, y1 - 4, 8.6))], [(6.2, 3), (6.6, 3), (3.4, 2)], 'spade', lambda p, n, t: mixc(IRON, IRONL, 0.4 * abs(t[2])), sec=[(0, 1, 1), (60, 0.9, 1), (120, 0.9, 1), (180, 1, 1), (270, 0.5, 0)], n=5, up=(0, 0, 1), mat=PLAIN, rigid=True, tag='spade', ends=('open', 'round'), bev=0, lit=0.65)
M.lathe([(4.6, 10), (7.0, 8), (7.4, -6), (5.0, -9)], sp(0, 48, 0), 'spade', lambda p, n, t: mixc(IRON, IRONL, 0.4 * abs(t[2])), seg=10, mat=PLAIN, tag='spade', lit=0.65)
print(f'[{time.time() - T0:.1f}s] spade')

# ================================================================== the sack: old burlap with a patch, bulging where something hard is in it; tied with rope, and four things too long to go in
M.grain = 0.8; sk = lambda x, y, z: SCK + V(x, y, z); burl = lambda p, n, t: mixc(mixc(SACKC, SACKL, 0.45 * abs(t[2]) + 0.25 * max(0, n[1])), SACKD, 0.6 * sstep(0.0, -0.9, n[1]))
SR = [(12, 17, 15, 0), (6, 13.5, 12, 0), (0, 9.5, 9, 0), (-6, 15, 13, -6), (-15, 27, 22, -14), (-28, 37, 29, -22), (-44, 42, 33, -28), (-60, 41, 32, -30), (-72, 33, 27, -28), (-81, 19, 17, -25)]; BU = [[1 + 0.09 * math.sin(i * 1.9 + j * 2.7) + (0.14 if (i, j) in ((5, 2), (6, 7), (7, 4), (6, 0)) else 0) for j in range(11)] for i in range(len(SR))]
sackS = [[sk(math.sin(j / 11 * TAU) * rx * BU[i][j], y, oz + math.cos(j / 11 * TAU) * rz * BU[i][j]) for j in range(11)] for i, (y, rx, rz, oz) in enumerate(SR)]; M.loft(sackS, 'sack', burl, hard=[1] * 11, C=[sk(0, y - 0.01, oz) for y, _, _, oz in SR], mat=FUR, tag='sack', rigid=True, ends=('open', 'round'), bev=0.10, lit=0.42); SS = Surf([p for r in sackS for p in r], [(i * 11 + j, i * 11 + (j + 1) % 11, (i + 1) * 11 + (j + 1) % 11, (i + 1) * 11 + j) for i in range(len(SR) - 1) for j in range(11)])
if (SS.N * (SS.V - sk(0, -45, -25))).sum() < 0: SS = Surf(SS.V, [(a, c, b) for a, b, c in SS.F])
M.core(Surf([sk(math.sin(j / 9 * TAU) * 14, 7, math.cos(j / 9 * TAU) * 12) for j in range(9)] + [sk(0, 2, 0)], [(j, (j + 1) % 9, 9) for j in range(9)]), 'sack', SACKD * 0.35, mat=PLAIN, tag='sack')
for i in range(9): a = i / 9 * TAU + 0.3; L = 30 if i % 2 else 21; P9 = [SS.near(sk(math.sin(a) * r_, y, -14 * sstep(0, -30, y) + math.cos(a) * r_ * 0.9))[0] for y, r_ in ((-3, 11), (-L * 0.35, 20), (-L * 0.7, 32), (-L, 38))]; twig(P9, [(2.4, 2.2), (4.2, 2.6), (3.6, 1.8), (0.8, 0.4)], 'sack', burl, sec=[(0, 1, 1), (90, 1, 1), (180, 1, 1), (270, 0.5, 0)], n=5, up=lambda p, t: tuple(SS.near(p)[1]), mat=FUR, tag='sack', lit=0.45)
for (x, y, z), r_, k_ in (((-30, -36, -52), (17, 14, 14), 10), ((30, -62, -40), (16, 16, 14), 14), ((-14, -66, -58), (15, 13, 13), 12)): q, n = SS.near(sk(x, y, z)); M.hull(q - n * 7.5, r_, 'sack', burl, k=k_, bev=0.07, mat=FUR, tag='sack', lit=0.45)
for y in (-1.6, 1.8): M.strand([tuple(sk(math.sin(a) * 10.6, y + math.sin(a * 2 + y), math.cos(a) * 10)) for a in [i / 9 * TAU for i in range(9)]], (2.2, 2.2), 'sack', lambda p, n, t: mixc(ROPE_, ROPEL, 0.6 * abs(t[2])), sec=ngon(4, 45), n=16, close=True, twist=5, up=lambda p, t: (p[0] - SCK[0], 0, p[2] - SCK[2]), mat=FUR, rigid=True, tag='rope', bev=0, lit=0.5)
q, n = SS.near(sk(24, -46, -70)); X9 = flat(V(1, 0, 0), n); Y9 = cross(n, X9); M.shard([q + n * 1.4 + X9 * x + Y9 * y for x, y in ((-13, -11), (-12, 12), (11, 10), (13, -10))], n, 1.5, 'sack', PATCH, bev=0.5, mat=HIDE, tag='sack', lit=0.5); [twig([q + n * 1.6 + X9 * x + Y9 * y, q + n * 2.6 + X9 * x * 1.1 + Y9 * y * 1.1, q + n * 1.0 + X9 * x * 1.22 + Y9 * y * 1.22], [0.7] * 3, 'sack', BONEL, sec=ngon(3, 90), n=3, mat=PLAIN, tag='sack', lit=0.6) for x, y in ((-12, -8), (-12, 0), (-12, 8), (-4, 11), (5, 11), (12, 6), (12, -3), (5, -10.5), (-4, -10.5))]
M.grain = 1.7; gold = lambda a=0.0: (lambda p, n, t: mixc(mixc(GOLD, GOLDL, a + 0.45 * abs(t[2]) + 0.3 * max(0.0, n[1])), GOLDD, 0.5 * sstep(0.0, -0.9, n[1])))
# the goblet
c = GDS['gob']; ax = unit(V(0.42, 1, -0.06)); g = lambda y: tuple(c + ax * y); M.lathe([(6.4, 13), (8.6, 13.4), (9.6, 9), (9.4, 3), (7, -2), (2.4, -4.5), (2.0, -9), (3.6, -10.5), (2.0, -12), (1.9, -22)], c, 'gob', gold(), axis=tuple(ax), seg=10, crease=30, mat=PLAIN, tag='goods', lit=0.55); M.lathe([(8.2, 12), (0, 6)], c, 'gob', GOLDD * 0.6, axis=tuple(ax), seg=10, mat=PLAIN, tag='goods'); X9 = cross(ax, V(0, 0, 1)); [ball(c + ax * 5 + (unit(X9) * math.cos(a) + unit(cross(ax, X9)) * math.sin(a)) * 9.6, 1.9, 'gob', REDG if i % 2 else BLUEG, k=8, mat=PLAIN, tag='goods', bev=0, lit=0.7) for i, a in enumerate([k / 6 * TAU for k in range(6)])]
# the sceptre
c = GDS['scp']; ax = unit(V(0.10, 1, -0.10)); twig([c - ax * 34, c, c + ax * 12], [(2.2, 2.2), (2.2, 2.2), (2.6, 2.6)], 'scp', gold(), sec=ngon(6, 90), n=4, mat=PLAIN, ends=('open', 'open'), tag='goods', lit=0.55); [M.lathe([(2, 2), (4.2, 1), (4.2, -1), (2, -2)], c + ax * y, 'scp', GOLDL, axis=tuple(ax), seg=10, mat=PLAIN, tag='goods', lit=0.6) for y in (0, 12)]; ball(c + ax * 20, (6.6, 7.6, 6.6), 'scp', lambda p, n, t: mixc(BLUEG, BLUEL, 0.5 * max(0, n[1]) + 0.25 * abs(t[2])), k=13, mat=PLAIN, tag='goods', lit=0.7); [twig([c + ax * 12, c + ax * 19 + o * 8.4, c + ax * 27 + o * 4], [(1.5, 1.2), (1.6, 1.2), (0.8, 0.6)], 'scp', GOLD, sec=ngon(4, 45), n=5, mat=PLAIN, up=tuple(o), tag='goods', lit=0.6) for o in (V(1, 0, 0), V(-1, 0, 0), V(0, 0, 1), V(0, 0, -1))]
# the candlestick, a stump of candle still in it
c = GDS['cnd']; ax = unit(V(-0.34, 1, 0.02)); M.lathe([(2.6, 15), (5.6, 14), (5.0, 11.5), (2.2, 10), (2.0, 5), (3.6, 3), (2.0, 1), (2.2, -8), (3.8, -10), (2.4, -12), (2.4, -24)], c, 'cnd', lambda p, n, t: mixc(BRASS, BRASSL, 0.4 * abs(t[2]) + 0.4 * max(0, n[1])), axis=tuple(ax), seg=10, crease=30, mat=PLAIN, tag='goods', lit=0.55); M.lathe([(0, 25), (1.8, 25.5), (2.9, 23), (3.0, 14)], c, 'cnd', BONEL, axis=tuple(ax), seg=8, crease=35, mat=PLAIN, tag='goods', lit=0.7)
# the corner of a painting in its frame
c = GDS['pic']; Y9 = unit(V(-0.30, 1, -0.16)); Z9 = flat(V(0.10, 0.12, -1), Y9); X9 = cross(Y9, Z9); pt = lambda x, y, z=0: c + X9 * x + Y9 * y + Z9 * z
M.shard([pt(-15, -26), pt(-15, 13), pt(15, 13), pt(15, -26)], Z9, 1.4, 'pic', lambda p, n, t: mixc(H(0x2a3a44)[0], H(0x8a6a4a)[0], 0.5), bev=0.2, mat=PLAIN, tag='goods', lit=0.6, back=True); PCOL = H(0xc89878, 0xe8e0d0, 0x7c2830, 0xe0a634)
for L_, c_, h in (((( -12, -26), (-10, -12), (-4, -8), (4, -8), (10, -12), (12, -26)), PCOL[2], 0.5), (((-5.5, -6), (-6, 3), (-3, 6.5), (3, 6.5), (6, 3), (5.5, -6)), PCOL[0], 0.9), (((-6.4, -2), (-5, -13), (0, -18), (5, -13), (6.4, -2), (2.4, -1.2), (0, -2.6), (-2.4, -1.2)), PCOL[1], 1.3), (((-6.4, 5), (-7.4, 11.5), (-3.4, 8), (0, 12.4), (3.4, 8), (7.4, 11.5), (6.4, 5)), PCOL[3], 1.3)): M.shard([pt(x, y, h) for x, y in L_], Z9, 0.7, 'pic', c_, bev=0.15, mat=PLAIN, tag='goods', lit=0.75)
[ball(pt(x, 1.6, 1.2), (0.9, 1.1, 0.5), 'pic', IROND, k=7, bev=0, mat=PLAIN, tag='goods') for x in (-2.4, 2.4)]
for a, b in (((-17, -27), (-17, 17)), ((-19, 15), (19, 15)), ((17, 17), (17, -27))): twig([pt(*a, 0.6), pt((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, 0.6), pt(*b, 0.6)], [(3.4, 2.8)] * 3, 'pic', gold(), sec=[(0, 1, 1), (60, 1, 1), (120, 1, 1), (180, 1, 1), (270, 0.8, 1)], n=3, mat=PLAIN, up=tuple(Z9), ends=('cut', 'cut'), endcol=GOLDD, tag='goods', lit=0.6)
# ---- the rope he carries it by: over his right shoulder, down across him and round behind. The actor draws it in when the sack is off his back
RP = [(13, 168, -82), (30, 176, -56), (43, 172, -22), (42, 160, 14), (33, 142, 42), (17, 122, 64), (-6, 104, 80), (-34, 92, 80), (-62, 84, 56), (-86, 82, 10), (-80, 84, -44), (-44, 90, -84), (0, 98, -96)]
RQ = spline(RP, 46)[0]; RH = [V(p) if i in (0, 45) else onto(p, 4.6, 9)[0] for i, p in enumerate(RQ)]; RC = V(0, 118, -6)      # let down on him all along
for _ in range(2): RH = [RH[0]] + [(lambda m, r=RH[i]: m if np.linalg.norm((m - RC) * V(1, 0.4, 1)) > np.linalg.norm((r - RC) * V(1, 0.4, 1)) else r)((RH[i - 1] + RH[i + 1]) / 2) for i in range(1, 45)] + [RH[45]]      # and drawn tight: it bridges the hollows
ST_ = dict(chest='strap', belly='strapB', hip='strapH'); M.strand([tuple(p) for p in RH], (4.2, 4.2), lambda p: {ST_[k]: w for k, w in torso(p).items()}, lambda p, n, t: mixc(ROPE_, ROPEL, 0.55 * abs(t[2])), sec=ngon(4, 45), n=54, twist=15, up=lambda p, t: (p[0], 0.2, p[2]), mat=FUR, tag='rope', ends=('open', 'open'), bev=0, lit=0.55)
print(f'[{time.time() - T0:.1f}s] sack')

# ================================================================== three stolen crowns, one inside the next, each of its own kind
def crown(b, c, ax, r, band, seg, col, inner, kx=1.0, kz=0.93):      # the band: outside, over the top, down the inside. c: the middle of its lower edge
    h, t = band; M.lathe([(r - t, h - 1), (r - 0.6, h), (r + 1.2, h - 1.6), (r + 0.4, h - 3), (r + 0.4, 3), (r + 1.4, 1.6), (r + 0.4, 0), (r - t, 0)], c, b, col, axis=tuple(ax), ahead=(0, 0, 1), seg=seg, sx=kx, sz=kz, crease=30, mat=PLAIN, tag='crown', lit=0.6); M.lathe([(r - t, h - 1), (r - t - 0.4, 0)], c, b, inner, axis=tuple(ax), ahead=(0, 0, 1), seg=seg, sx=kx, sz=kz, mat=PLAIN, tag='crown', lit=0.35)
def cring(c, ax, r, n, ph=0.0, kx=1.0, kz=0.93): z = flat(V(0, 0, 1), ax); x = cross(ax, z); return [(c + x * math.sin(ph + i / n * TAU) * r * kx + z * math.cos(ph + i / n * TAU) * r * kz, unit(x * math.sin(ph + i / n * TAU) + z * math.cos(ph + i / n * TAU))) for i in range(n)]
c, ax = CRP[0] + V(0, -6, 0), unit(V(0.03, 1, -0.12)); crown('cr1', c, ax, 37, (17, 3.4), 16, lambda p, n, t: mixc(mixc(IRONL * 0.8, IRONL * 1.1, 0.5 * abs(t[2]) + 0.2 * max(0, n[1])), IROND, 0.35 * sstep(0, -0.9, n[1])), IROND * 0.7)
for i, (q, o) in enumerate(cring(c + ax * 15.5, ax, 37, 12)): L = 21 if i % 2 == 0 else 13; twig([q - ax * 5 + o * 0.6, q + ax * 2 + o * 2.4, q + ax * L * 0.6 + o * 4.6, q + ax * L + o * 2.2], [(5.4, 3.0), (5.0, 3.0), (3.0, 2.2), (0.4, 0.4)], 'cr1', gold(0.15), sec=ngon(4, 90), n=6, mat=PLAIN, up=tuple(o), tag='crown', lit=0.65)      # gold thorns
for q, o in cring(c + ax * 8.5, ax, 37.6, 6, TAU / 24): ball(q, (3.4, 3.4, 2.6), 'cr1', GOLD, k=8, bev=0, mat=PLAIN, tag='crown', lit=0.65)
c, ax = CRP[1] + V(0, 2, 0), unit(V(-0.05, 1, -0.06)); crown('cr2', c, ax, 23.5, (10, 2.6), 16, gold(0.1), GOLDD * 0.6)
M.lathe([(0, 17), (9, 16), (17, 12.5), (20.6, 7), (20.4, 1)], c, 'cr2', lambda p, n, t: mixc(VELV, VELV * 1.7, 0.6 * max(0, n[1]) ** 2), axis=tuple(ax), seg=12, sz=0.93, crease=28, mat=HIDE, tag='crown', lit=0.5)
for i, (q, o) in enumerate(cring(c + ax * 8.5, ax, 23.6, 7)):
    x = unit(cross(ax, o)); L = 27; oo = unit(ax + o * 0.16); f = lambda u, v, h=0.0, q=q, x=x, oo=oo, o=o: q + x * u + oo * v + o * h; M.shard([f(-8.6, -1), f(-6.4, 9), f(-9.2, 13.5), f(-4.6, 17), f(0, L), f(4.6, 17), f(9.2, 13.5), f(6.4, 9), f(8.6, -1)], o, 2.0, 'cr2', gold(0.15), bev=0.5, dome=1.4, mat=PLAIN, tag='crown', lit=0.65, along=tuple(oo), back=True); ball(f(0, L + 1.6, -0.6), 2.5, 'cr2', GOLDL, k=7, bev=0, mat=PLAIN, tag='crown', lit=0.8); ball(f(0, 9.5, 1.6), (4.0, 5.0, 2.4), 'cr2', lambda p, n, t: mixc(BLUEG, BLUEL, 0.75 * max(0, n[1])), k=10, bev=0, axes=(tuple(x), tuple(oo), tuple(o)), mat=PLAIN, tag='crown', lit=0.9)
c, ax = CRP[2] + V(0, 0, 0), unit(V(0.27, 1, 0.12)); crown('cr3', c, ax, 14.8, (7.5, 2), 12, gold(0.2), GOLDD * 0.6)
for i, (q, o) in enumerate(cring(c + ax * 7, ax, 14.8, 8)):
    x = unit(cross(ax, o))
    if i == 0:      # in front: the cross of red stones
        for u, v, k in ((0, 4.5, 3.4), (0, 10.5, 3.8), (0, 16.8, 3.4), (-6.2, 10.5, 3.3), (6.2, 10.5, 3.3)): cc = q + x * u + ax * v + o * 1.6; M.shard([cc + x * a * (k + 1.0) + ax * b_ * (k + 1.0) for a, b_ in ((-1, -0.55), (-0.55, -1), (0.55, -1), (1, -0.55), (1, 0.55), (0.55, 1), (-0.55, 1), (-1, 0.55))], o, 2.0, 'cr3', gold(0.2), bev=0.4, mat=PLAIN, tag='crown', lit=0.7, along=tuple(ax), back=True); ball(cc + o * 0.8, (k, k, k * 0.62), 'cr3', lambda p, n, t: mixc(REDG, REDL, 0.8 * max(0, n[1])), k=10, bev=0, axes=(tuple(x), tuple(ax), tuple(o)), mat=PLAIN, tag='crown', lit=0.95)
    else: twig([q - ax * 2, q + ax * 5 + o * 1, q + ax * (9 if i % 2 else 12) + o * 0.4], [(3.4, 1.8), (2.6, 1.6), (1.0, 0.8)], 'cr3', gold(0.2), sec=ngon(4, 90), n=4, mat=PLAIN, up=tuple(o), ends=('open', 'round'), tag='crown', lit=0.7)

# ================================================================== what three hundred years have left on him: moss on both shoulders, shelves and little lights up his back, a ring of keys
S_out = M.outside(i_out); mossc = lambda p, n, t: mixc(mixc(MOSSC, MOSSL, 0.75 * sstep(0.1, 0.95, n[1])), MOSSD, 0.55 * sstep(-0.05, -0.7, n[1]))
for e, s in SD: M.pad(S_out, (e * 60, 172, -2), (27, 21), 5.4, {'chest': 0.45, 'up' + s: 0.55}, mossc, m=17, long=(e * 0.85, -0.3, 0.1), hang=0.35, tufts=2)
M.pad(S_out, (-34, 150, -72), (22, 17), 4.4, 'chest', mossc, m=14, hang=0.8, tufts=3); M.pad(S_out, (52, 122, -58), (17, 14), 4.0, 'chest', mossc, m=13, hang=0.9, tufts=3)
def shelf(p, r, b, sg=1.0):      # a bracket: ringed on top, a pale lip, cream below
    q, n = S_out.near(V(p)); n = unit(n * V(1, 0.3, 1)); ax = unit(UP + n * 0.18); M.lathe([(0, r * 0.30), (r * 0.42, r * 0.29), (r * 0.72, r * 0.20), (r * 0.94, r * 0.08), (r, -r * 0.03), (r * 0.86, -r * 0.13), (0, -r * 0.20)], q + n * r * 0.30, b, lambda p_, n_, t, c=q + n * r * 0.30, r=r: (lambda d: SHELFL if n_[1] < -0.3 or d > 0.9 else SHELFD if (d * 4.6) % 1 < 0.35 else SHELF)(float(np.linalg.norm((p_ - c) * V(1, 0, 1))) / r), axis=tuple(ax), seg=11, crease=34, mat=PLAIN, tag='shelf', lit=0.5)
for p, r, b in (((66, 150, -44), 17, 'chest'), ((74, 137, -40), 13, 'chest'), ((60, 163, -40), 12, 'chest'), ((-40, 128, -74), 15, 'chest'), ((-50, 114, -72), 12, 'belly'), ((-30, 108, -78), 10, 'belly'), ((70, 88, -46), 13, 'belly')): shelf(p, r, b)
def caps(p, L, b, seed):         # a family of little caps, alight
    q0, n0 = S_out.near(V(p)); x = flat(V(1, 0.1, 0.2), n0); z = cross(n0, x)
    for i, (u, v, r, h) in enumerate(L):
        q, n = S_out.near(q0 + x * u + z * v); up = unit(UP * 0.75 + n * 0.8 + x * u * 0.02 + z * v * 0.02); t = q + up * h; twig([q - up * 2, q + up * h * 0.5 + x * 0.8, t], [r * 0.34, r * 0.24, r * 0.26], b, lambda p_, n_, t_: mixc(STEMD, STEM, 0.5 + 0.5 * n_[1]), sec=ngon(5, 90), n=3, mat=PLAIN, ends=('open', 'open'), tag='cap', lit=0.6)
        M.lathe([(0, r * 0.74), (r * 0.42, r * 0.66), (r * 0.78, r * 0.34), (r, -r * 0.08)], t, b, lambda p_, n_, t_: mixc(SHROOM * V(0.62, 0.72, 0.5), SHROOM, 0.35 + 0.65 * max(0, n_[1])), axis=tuple(up), seg=7, crease=30, mat=GLOW, tag='cap', lit=1.0); M.lathe([(r * 0.98, -r * 0.10), (0, r * 0.12)], t, b, SHROOM * V(0.8, 0.85, 0.7), axis=tuple(up), seg=7, mat=GLOW, tag='cap', lit=1.0)
caps((50, 170, -34), ((0, 0, 7.0, 13), (9, 4, 5.0, 9), (-8, 5, 4.4, 8), (3, -9, 3.8, 7), (13, -6, 3.2, 5)), 'chest', 1); caps((-14, 146, -80), ((0, 0, 5.6, 10), (8, 4, 4.0, 7), (-7, 5, 3.4, 6)), 'chest', 2); caps((58, 108, -66), ((0, 0, 5.2, 9), (-8, 3, 3.6, 6), (5, 8, 3.2, 6)), 'belly', 3); caps((-62, 166, -20), ((0, 0, 4.6, 8), (6, 6, 3.4, 6)), 'chest', 4); caps((-22, 92, -82), ((0, 0, 4.4, 7), (7, 3, 3.2, 5)), 'belly', 5)
k0 = KEY; M.strand([tuple(k0 + V(-4 + 0.5 * math.cos(a), -9 + math.sin(a) * 9, math.cos(a) * 9)) for a in [i / 10 * TAU for i in range(10)]], (1.2, 1.2), 'keys', IRONL, sec=ngon(5, 90), n=11, close=True, up=lambda p, t: (1, 0, 0), mat=PLAIN, rigid=True, tag='keys', bev=0, lit=0.6)
for i, (dz, L, cc) in enumerate(((-6, 20, IRON), (0, 24, BRASS), (6, 18, IRONL))): a = k0 + V(-5.5 - i * 1.2, -17, dz); d = unit(V(-0.08, -1, dz * 0.03)); M.strand([tuple(a + V(0, math.sin(g) * 3.6 - 3, math.cos(g) * 3.6)) for g in [j / 7 * TAU for j in range(7)]], (1.2, 1.2), 'keys', cc, sec=ngon(4, 45), n=7, close=True, up=lambda p, t: (1, 0, 0), mat=PLAIN, rigid=True, tag='keys', bev=0, lit=0.6); twig([a + d * 6, a + d * L], [1.4, 1.4], 'keys', cc, sec=ngon(6, 90), n=2, mat=PLAIN, ends=('open', 'round'), tag='keys', lit=0.6); [twig([a + d * y, a + d * y + V(0, 0, 5)], [(1.3, 1.5)] * 2, 'keys', cc, sec=ngon(4, 45), n=2, mat=PLAIN, ends=('open', 'cut'), endcol=cc, tag='keys', lit=0.6) for y in (L - 2, L - 6)]
print(f'[{time.time() - T0:.1f}s] crowns, moss, lights')

d = M.finish(reach=56, tint=(0.70, 0.56, 0.47)); print(f'[{time.time() - T0:.0f}s] shaded, {d} hidden triangles left out'); M.report()
here = os.path.dirname(os.path.abspath(__file__)); num = lambda v: [round(float(x), 3) for x in v]
P_ = dict(HIP=HIP, BEL=BELP, CHE=CHE, NEK=NEK, SNO=SNO, JAW=JAWP, SH=SH, EL=EL, WR=WR, HP=HPJ, KN=KN, AN=AN, NC=NC, NZ=NZ, LMP=LMP, SPD=SPD, SCK=SCK, KEY=KEY); P_ = {k: num(v) for k, v in P_.items()}; P_['tail'] = [num(p) for p in TAILP]; P_['jaw0'] = JAW0; P_['nt'] = NT; P_['L'] = [round(q[4], 2) for q in STAR]
M.export(os.path.join(here, '../../public/beh_mole.json'), {'jaw0': JAW0})
open(os.path.join(here, '../../src/mole_rig.js'), 'w').write('// (NOTES 495) Old Mouldwarp\'s bones as he was sculpted: written by tools/blender/beh_mole.py together with public/beh_mole.json, and not by hand.\n// BONES: their names, in the skin\'s order. BIND: for each its x, y and z axis and where it is. P: his joints, in his own centimetres\nexport const BONES = ' + json.dumps(BN) + ';\nexport const BIND = ' + json.dumps([num(np.concatenate(f)) for f in BF], separators=(',', ':')) + ';\nexport const P = ' + json.dumps(P_, separators=(',', ':')) + ';\n'); print(f'[{time.time() - T0:.0f}s] done')
