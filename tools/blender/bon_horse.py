# Cinder, the Headless Knight's horse (level 37): bones as thick as fence posts, a long face under an iron mask with a horn on it, and wherever a horse has hair, green fire. What is left of his colours over his back,
# a saddle with a high back. One skin for the bones (folk_whole.py). His fore legs are his arms (a beast, body3d.js). 23 bones as the wolf has: the neck is 'Prop', the tail is Tail, Rag, Cape.
# src/horse.js has the same joints.
from bone_kit import *
import folk_face as ff
import gob_kit as gk
gk.IRON = IRON = BRASS      # beaten metal without the rust that iron has
GRN = (hexc(0x30cc6a), hexc(0xb0ffcc)); STL, STLD, STLL = hexc(0x7e8794), hexc(0x535b68), hexc(0xa4adb8); CRM, CRMD = hexc(0x8a2430), hexc(0x64181f); BRS = hexc(0xc8923e)
M = Folk('horse', 150, grain=1.25, seed=371); M.spread = {}; M.dye = {'skin': BONES_DYE}
ND = unit(V(0, 0.76, 0.65)); NJ = V(0, 128, 46); NECK = lambda p: float((V(p) - NJ) @ ND) > 0
M.boneof = {'Body': lambda p, t: 'Prop' if NECK(p) and p[2] > 34 else 'Chest' if p[2] > -8 else 'Hip', 'Tail': lambda p, t: 'Tail' if p[2] > -104 else 'Rag' if p[2] > -126 else 'Cape'}
M.part('Body', (0, 108, 0)); M.part('Head', (0, 184, 90), [[0, 176, 96], [0, 150, 104]]); M.part('Ears', (0, 202, 84)); M.part('Tail', (0, 124, -82), [[0, 124, -82], [0, 60, -140]])
FL = (0, 100, 16); bc = lit_(bpaint(M, 0), FL, 34, c=hexc(0x80ffb0)); sp = lit_(bpaint(M, 2), FL, 34, c=hexc(0x80ffb0))
SP = [(0, 122, -84), (0, 132, -62), (0, 134, -38), (0, 131, -12), (0, 133, 12), (0, 138, 30), (0, 141, 46), (0, 153, 62), (0, 170, 76), (0, 184, 88)]
A = spine(M, SP, 6.6, n=14, back=(0, 1, 0), col=sp); hribs(M, A, 0.30, 0.60, 24, 56, n=6, r=3.7, col=bc, prof=(0.62, 0.90, 1.0, 1.0, 0.90, 0.70), sweep=11, broken=((1, 1),))
fire(M, (0, 84, 14), 13, 'Body', GRN, tongues=5); M.lathe([(0.01, 4), (9, 2.6), (12, -0.6), (8, -4.6), (0.01, -6)], (0, 82, 14), 'Body', IROND, seg=12, mat=IRON, tag='plate', lit=0.4)
for s in (-1, 1):
    m0 = len(M.src); M.strand([(s * 3, 126, -74), (s * 13, 139, -56), (s * 19, 128, -50), (s * 16, 114, -57)], [(7.0, 5.4), (8.6, 5.0), (8.0, 5.4), (6.4, 6.0)], 'Body', bpaint(M, 0), sec=ngon(8), n=10, mat=GSKIN, ends=('round', 'round'), tag='pelvis', up=(s, 0.5, 0)); M.strand([(s * 16, 114, -57), (s * 10, 108, -72), (s * 4, 110, -84)], [(5.6, 5.0), (4.8, 4.4), (5.2, 4.4)], 'Body', bpaint(M, 0), sec=ngon(7), n=7, mat=GSKIN, ends=('round', 'round'), tag='pelvis', up=(s, 0.5, 0)); soft_(M, m0, 0.45)
    m0 = len(M.src); M.strand([(s * 7, 144, 26), (s * 17, 130, 32), (s * 21, 112, 37), (s * 20, 98, 37)], [(13, 3.0), (11.5, 3.2), (7.6, 4.4), (6.4, 6.0)], 'Body', bpaint(M, 0), sec=ngon(8), n=9, mat=GSKIN, ends=('round', 'round'), tag='yoke', up=(0, 0.3, 1)); M.strand([(s * 12, 140, 29), (s * 21.5, 122, 34), (s * 22.5, 106, 37)], [(1.6, 2.4), (1.8, 2.8), (1.2, 1.6)], 'Body', bpaint(M, 2), sec=ngon(6), n=6, mat=GSKIN, ends=('round', 'round'), tag='yoke', up=(s, 0, 0)); soft_(M, m0, 0.35)
# ---- legs: a long bone, a knee or a hock, a long thin bone, a short one, a hoof with a shoe; fire about the fetlock
def hoof(bone, c, s, k=1.0):
    c = V(c); rr = []
    for y, w, l, dz in ((0.4, 10.6, 12.4, 1.4), (3.2, 10.4, 12.0, 1.0), (9.5, 8.2, 9.2, -1.6), (13.5, 7.0, 7.4, -3.4)): rr.append([c + V(math.sin(a) * w * k, y, (math.cos(a) * l * (1.0 if math.cos(a) > -0.4 else 0.86) + dz) * k) for a in [j / 12 * TAU for j in range(12)]])
    M.loft(rr, bone, lambda q, n, t: mixc(hexc(0x2e2628), hexc(0x54464a), sstep(2, 13, float(q[1]))), hard=[1] * 12, mat=HORN, bev=0.08, ends=('round', 'round'), rigid=True, tag='hoof', lit=0.3); M.strand([c + V(math.sin(a) * 11.0 * k, 1.3, (math.cos(a) * 12.8 + 1.4) * k) for a in np.linspace(-2.5, 2.5, 13)], (1.3, 1.5), bone, STLL, sec=BLOCK, n=17, mat=IRON, up=(0, 1, 0), rigid=True, ends=('round', 'round'), tag='hoof', bev=0.05)
def hleg(bone, s, top, mid, low, tip, r, up=None):
    X = lambda q: V(q[0] * s, q[1], q[2]); a, k, b, t = X(top), X(mid), X(low), X(tip); M.part(bone, a, [[float(x) for x in k], [float(x) for x in b]]); c = bpaint(M, 0, 0.5, 0, 40)
    for p, q, rr, ka, kb in (up or [(a, k, r, 1.35, 1.30)]): shaft(M, p, lerp(V(q), V(p), 0.03), rr, bone, c, ka=ka, kb=kb, mid=0.70, tag='leg', twin=(False, True))
    shaft(M, lerp(k, b, 0.04), b, r * 0.80, bone, c, ka=1.45, kb=1.42, mid=0.78, tag='leg', twin=(True, True)); m0 = len(M.src); M.hull(k + V(0, 0, 1 if mid[2] > (top[2] + low[2]) / 2 else -1) * r * 0.9, (r * 0.9, r * 1.0, r * 0.7), bone, c, k=14, jit=0.05, mat=GSKIN, tag='knee', bev=0.1); M.strand([b, lerp(b, t, 0.45) + V(0, 2.5, 0), t + V(0, 9, -3)], [(r * 0.9, r * 0.9), (r * 0.74, r * 0.78), (r * 1.0, r * 1.0)], bone, c, sec=ngon(8), n=6, mat=GSKIN, ends=('round', 'round'), tag='foot'); soft_(M, m0, 0.4)
    hoof(bone, V(t[0], 0, t[2]), s)
    for i in range(6): an = i / 6 * TAU + 0.3; d = V(math.sin(an), 0, math.cos(an)); o = b + d * r * 0.95 + V(0, 1, 0); i0 = len(M.P); M.strand([o + V(0, -5, 0), o + d * 6.5 + V(0, 2, -3), o + d * 6.0 + V(0, 11, -8), o + d * 9 + V(0, 20, -15)], [(3.0, 1.6), (4.2, 2.0), (3.0, 1.5), (0.1, 0.1)], bone, lambda q, n, t, o=o: mixc(V(GRN[1]), V(GRN[0]), sstep(-4, 14, float(q[1]) - o[1])), sec=ngon(5), n=7, mat=PLAIN, up=tuple(d), bev=0, rigid=True, ends=('open', 'point'), tag='flame', lit=1.0); M.glow.update(range(i0, len(M.P)))
for s in (-1, 1):
    hleg('ArmFront' if s > 0 else 'ArmBack', s, (19, 98, 36), (20, 54, 42), (20, 16, 37), (20, 0, 46), 7.0)
    K = lambda q, s=s: V(q[0] * s, q[1], q[2]); hleg('LegFront' if s > 0 else 'LegBack', s, (17, 102, -48), (18, 52, -72), (18, 15, -62), (18, 0, -54), 6.9, up=[(K((15, 116, -58)), K((20, 92, -34)), 8.2, 1.3, 1.35), (K((20, 92, -35)), K((18, 52, -72)), 7.0, 1.4, 1.35)])
# ---- the skull: long, high over the eyes, a gap between the front teeth and the back ones
C0 = V(0, 189, 84); f = unit(V(0, -0.62, 0.78)); u = V(0, f[2], -f[1]); L, w, h = 78, 14.5, 16.5; m = 15.5; p = lambda x, y, z: C0 + V(x * w, 0, 0) + u * (y * h) + f * (z * L); N = 14; col = bpaint(M, 0); gape = 0.24; hy, hz = -0.30, 0.10; cg, sg = math.cos(gape), math.sin(gape)
def J(x, y, z): dy, dz = (y - hy) * h, (z - hz) * L; return p(x, hy + (dy * cg - dz * sg) / h, hz + (dz * cg + dy * sg) / L)
def rg(z, W, yt, yb): yc, hh = (yt + yb) / 2, (yt - yb) / 2; return [p(math.copysign(abs(math.sin(a)) ** 0.86, math.sin(a)) * W, yc + math.copysign(abs(math.cos(a)) ** 0.84, math.cos(a)) * hh, z) for a in [j / N * TAU for j in range(N)]]
M.loft([rg(*q) for q in ((-0.12, 0.40, 0.50, -0.30), (-0.04, 0.72, 0.86, -0.42), (0.08, 0.86, 1.00, -0.44), (0.22, 0.98, 1.04, -0.40), (0.34, 0.90, 0.96, -0.36), (0.48, 0.62, 0.78, -0.36), (0.64, 0.50, 0.64, -0.38), (0.78, 0.45, 0.50, -0.40), (0.88, 0.47, 0.30, -0.44), (0.96, 0.44, 0.06, -0.48), (1.01, 0.30, -0.16, -0.44))], 'Head', col, hard=[1] * N, mat=GSKIN, bev=0.10, ends=('round', 'round'), rigid=True, tag='skull')
for s in (-1, 1):
    M.strand([p(s * 0.20, 0.92, 0.42), p(s * 0.62, 1.00, 0.34), p(s * 1.02, 0.84, 0.24), p(s * 1.06, 0.44, 0.14)], [(0.15 * m, 0.16 * m), (0.20 * m, 0.22 * m), (0.20 * m, 0.22 * m), (0.11 * m, 0.13 * m)], 'Head', col, sec=ngon(7), n=8, mat=GSKIN, up=tuple(u), ends=('round', 'round'), tag='brow', bev=0.1)
    M.strand([p(s * 0.60, -0.06, 0.62), p(s * 0.92, 0.0, 0.46), p(s * 1.12, 0.10, 0.26), p(s * 0.96, 0.16, 0.06)], [(0.16 * m, 0.15 * m), (0.20 * m, 0.16 * m), (0.18 * m, 0.14 * m), (0.12 * m, 0.12 * m)], 'Head', col, sec=ngon(7), n=8, mat=GSKIN, up=tuple(u), ends=('round', 'round'), tag='zyg', bev=0.1)
Q = [(0.80, -0.16, 0.05), (0.78, -0.72, 0.08), (0.66, -1.12, 0.24), (0.52, -0.98, 0.46), (0.36, -0.80, 0.70), (0.28, -0.72, 0.90), (0, -0.70, 0.97)]; Q += [(-a, b, z) for a, b, z in Q[-2::-1]]; R_ = [(0.14 * m, 0.20 * m), (0.17 * m, 0.34 * m), (0.20 * m, 0.40 * m), (0.17 * m, 0.30 * m), (0.15 * m, 0.22 * m), (0.17 * m, 0.19 * m), (0.17 * m, 0.19 * m)]; R_ += R_[-2::-1]
M.strand([J(*q) for q in Q], R_, 'Head', col, sec=ngon(8), n=25, mat=GSKIN, up=tuple(u), ends=('round', 'round'), tag='jaw', bev=0.1)
M.loft([[J(x * k, y, z) for x, z in ((0.50, 0.34), (0.40, 0.58), (0.28, 0.86), (0, 0.93), (-0.28, 0.86), (-0.40, 0.58), (-0.50, 0.34))] for y, k in ((-0.92, 0.86), (-0.78, 1.0), (-0.64, 0.96))], 'Head', lambda q, n, t: sh(col(q, n), 0.88), hard=[1] * 7, mat=GSKIN, bev=0.1, ends=('round', 'open'), rigid=True, tag='jaw')
dk = lambda q, n, t=None: DEEP
for s in (-1, 1): out = unit(V(s * 0.86, 0, 0) + u * 0.30 + f * 0.34); X = unit(cross(u, out)); M.cut_(*ff.egg(p(s * 0.90, 0.50, 0.27), (0.36 * m, 0.34 * m, 0.46 * m), (X, cross(out, X), out)), 'Head', dk, 'sock'); M.cut_(*ff.egg(p(s * 0.20, 0.34, 0.86), (0.13 * w, 0.34 * h, 0.10 * L), (V(1, 0, 0), unit(u + f * 0.5), unit(f - u * 0.5))), 'Head', dk, 'sock')
for s in (-1, 1):
    for i in range(3):      # front teeth, like keys
        x = (0.07 + 0.145 * i) * s; z = 0.985 - 0.018 * i * i; a = p(x, -0.40, z); M.strand([a, a - u * 0.24 * h + f * 1.2, a - u * 0.40 * h + f * 2.2], [(0.072 * w, 1.5), (0.078 * w, 1.5), (0.070 * w, 0.9)], 'Head', BNT, sec=BLOCK, n=4, mat=BONE, up=tuple(f), rigid=True, ends=('open', 'round'), tag='tooth', bev=0.06)
        a = J(x * 0.94, -0.60, 0.955 - 0.018 * i * i); uu = unit(J(0, 1, 0.5) - J(0, 0, 0.5)); M.strand([a, a + uu * 0.22 * h + f * 0.8, a + uu * 0.34 * h + f * 1.2], [(0.068 * w, 1.4), (0.072 * w, 1.4), (0.064 * w, 0.9)], 'Head', BNT, sec=BLOCK, n=4, mat=BONE, up=tuple(f), rigid=True, ends=('open', 'round'), tag='tooth_l', bev=0.06)
    for i in range(5): z = 0.38 + i * 0.062; x = s * (0.60 - i * 0.03); a = p(x, -0.34, z); M.strand([a, a - u * 0.24 * h], [(1.5, 0.026 * L), (1.3, 0.024 * L)], 'Head', BNT, sec=BLOCK, n=3, mat=BONE, up=tuple(f), rigid=True, ends=('open', 'round'), tag='tooth', bev=0.06)
    e = p(s * 0.78, 0.50, 0.265); rr_ = 0.19 * m; i0 = len(M.P); M.hull(e, rr_, 'Head', GRN[1], k=14, jit=0.02, mat=EYE, bev=0.02, tag='ember', lit=1.0); M.hull(e - V(s, 0, 0.6) * rr_ * 0.25, rr_ * 1.18, 'Head', GRN[0], k=14, jit=0.02, mat=EYE, bev=0.02, tag='ember', lit=1.0); M.glow.update(range(i0, len(M.P)))
q0 = p(0, hy, hz); q1 = p(0, -0.9, 0.5); M.jnt['Head'] = [[0.0, float(q0[1]), float(q0[2])], [0.0, float(q1[1]), float(q1[2])]]; print('jaw joint', [round(float(x), 1) for x in q0])
# ---- a mask of iron over brow and nose, a ridge down it, a horn, two guards where its ears were
rows = []
for z, W, y0, y1 in ((-0.02, 0.70, 1.00, 0.52), (0.10, 0.84, 1.13, 0.66), (0.22, 0.88, 1.16, 0.80), (0.34, 0.70, 1.08, 0.80), (0.48, 0.52, 0.91, 0.62), (0.62, 0.46, 0.77, 0.46), (0.74, 0.34, 0.66, 0.42), (0.80, 0.10, 0.58, 0.50)): rows.append([p(math.sin(a) * W, y1 + (y0 - y1) * max(0.0, math.cos(a)) ** 0.8, z) for a in np.linspace(-1.5, 1.5, 11)])
M.sheet(rows, tuple(u), 1.4, 'Head', lambda q, n, t=None: mixc(STL, STLD, 0.5 * sstep(0.0, 0.8, abs(float(q[0])) / 12)), hard=[1] + [0] * 9 + [1], mat=IRON, rigid=True, tag='plate', bev=0.05, lit=0.3, back=STLD); M.strand([r[5] + u * 1.0 for r in rows], [(1.3, 1.5)] * 8, 'Head', BRS, sec=ngon(6), n=17, mat=BRASS, up=tuple(u), rigid=True, tag='plate', ends=('round', 'round'), bev=0.05)
for e in (0, -1): M.strand([r[e] + u * 0.4 for r in rows], [(1.2, 1.3)] * 8, 'Head', STLL, sec=ngon(5), n=15, mat=IRON, up=tuple(u), rigid=True, tag='plate', ends=('round', 'round'), bev=0.05)
hb = p(0, 1.14, 0.20); hd = unit(u * 0.72 + f * 0.70); M.strand([hb - hd * 2, hb + hd * 9, hb + hd * 20, hb + hd * 33], [(4.6, 4.6), (3.6, 3.6), (2.2, 2.2), (0.2, 0.2)], 'Head', STLL, sec=ngon(7), n=8, mat=IRON, rigid=True, tag='spike', ends=('open', 'point'), bev=0.05); ring_(M, hb + hd * 1.5, hd, 4.9, (1.3, 1.6), 'Head', BRS, mat=BRASS, k=9)
for s in (-1, 1):
    b = p(s * 0.52, 1.02, 0.04); a = unit(V(s * 0.30, 0.90, -0.34)); uu = flat(V(s * 0.5, 0, 0.9), a); ff_ = cross(a, uu) * s; rows_ = []
    for i, k_ in enumerate((0.60, 1.0, 0.92, 0.60, 0.10)): t = i / 4; c_ = b + a * 22 * t; w_ = 6.4 * k_; rows_.append([c_ + uu * w_, c_ + uu * w_ * 0.4 + ff_ * 2.2 * (1 - t), c_ - uu * w_ * 0.4 + ff_ * 2.2 * (1 - t), c_ - uu * w_, c_ - ff_ * 2.8 * (1 - t) - ff_ * 0.4])
    M.loft(rows_, 'Ears', lambda q, n, t: STL, hard=[1] * 5, mat=IRON, bev=0.06, ends=('round', 'point'), rigid=True, tag='ear_', lit=0.25)
M.jnt['Ears'] = [[8, 202, 0], [16, 216, 0]]
for s in (-1, 1): ring_(M, J(s * 0.50, -0.30, 0.80), (1, 0, 0.1), 4.6, (1.0, 1.5), 'Head', BRS, mat=BRASS, k=10); M.strand([p(s * 0.54, -0.20, 0.80), p(s * 0.72, 0.10, 0.56), p(s * 1.10, 0.20, 0.20), p(s * 0.80, 0.70, -0.02)], (0.9, 2.2), 'Head', LEAD, sec=BLOCK, n=11, mat=LEATHER, up=(s, 0.2, 0), rigid=True, ends=('round', 'round'), tag='bridle', bev=0)
# ---- fire for a mane and a tail
AX = Axis([V(q) for q in SP[5:]], [6] * 5)
for i in range(9): t = i / 8; c = AX.C[int(t * (AX.n - 1))]; fire(M, c + V(0, 4.5, -4.0) * (1 - 0.1 * t), 10.5 - 2.2 * t + 1.6 * (i % 2), 'Body', GRN, up=tuple(unit(V(0.16 * (-1) ** i, 0.62, -0.78))), tongues=3)
fire(M, p(0, 0.96, -0.02), 8.5, 'Head', GRN, up=(0, 0.72, -0.68), tongues=3)
for i, (q, d, s_) in enumerate((((0, 125, -86), (0, 0.10, -1), 12), ((0, 121, -98), (0.12, -0.32, -0.95), 13), ((0, 111, -110), (-0.12, -0.62, -0.78), 13), ((0, 97, -119), (0.1, -0.78, -0.62), 12), ((0, 82, -128), (-0.06, -0.86, -0.50), 10.5))): fire(M, q, s_, 'Tail', GRN, up=tuple(unit(V(d))), tongues=4)
M.strand([(0, 123, -82), (0, 124, -96), (0, 115, -110), (0, 100, -120), (0, 84, -128)], [(4.6, 4.6), (4.0, 4.0), (3.4, 3.4), (2.8, 2.8), (1.4, 1.4)], 'Tail', bpaint(M, 2), sec=ngon(7), n=11, mat=GSKIN, ends=('round', 'round'), tag='vert')
# ---- his colours: a cloth over his back, torn, a gold hem; the saddle; a strap with bells across his chest
rb = []; ZS = (-50, -43, -36, -29, -22, -15, -8, -1, 6, 12); NB_ = 11
for i, z in enumerate(ZS):
    r = []; tear = (-10 if i % 2 else 9) * (0.7 + 0.5 * M.rr.random()); mid = (z + 19) / 31
    for k_ in (0, 1):
        for j in (range(NB_) if k_ == 0 else range(NB_ - 1, -1, -1)):
            v = (j / (NB_ - 1) - 0.5) * 2; a = v * (2.02 - 0.10 * abs(mid)); dn = max(0.0, abs(v) - 0.45) / 0.55; q_ = 27.5 - 2.0 * k_ + 5.0 * dn ** 1.5 - 3.0 * (z < -40) * (1 - dn); y = 103 + math.cos(a) * (37 - 2.0 * k_); y = y - 14 * dn ** 2 + (tear if j in (0, NB_ - 1) else 0)
            r.append((math.copysign(1, v) * abs(math.sin(a)) * q_ if abs(a) < 1.57 else math.copysign(1, v) * (q_ + 1.5 * dn), y, z + 9 * mid * dn ** 1.6 + 1.5 * math.sin(i * 1.9 + v * 5) * dn))
    rb.append(r)
M.loft(rb, 'Body', lambda q, n, t: mixc(CRM, CRMD, 0.75 * sstep(96, 62, float(q[1]))), hard=[1] * (2 * NB_), C=[(0, 116, z) for z in ZS], mat=CLOTH, rigid=True, tag='blanket', bev=0.04, lit=0.2, ends=('open', 'open')); M.sew('blanket', ('blanket',), tris=(1900, 640))
for s in (-1, 1): M.strand([V(r[NB_ - 2 if s > 0 else 1]) + V(s * 1.0, 1.0, 0) for r in rb], (1.2, 2.4), 'Body', BRS, sec=BLOCK, n=21, mat=BRASS, up=(s, 0, 0), rigid=True, tag='hem', ends=('round', 'round'), bev=0)
M.loft([[(x * W, y0 + (hh if abs(x) < 0.1 else 0) - 9 * x * x * (W / 18), z) for x in (-1, -0.6, -0.2, 0.2, 0.6, 1)] + [(x * W * 0.92, y0 - 9 - 9 * x * x * (W / 18), z) for x in (1, 0.4, -0.4, -1)] for z, W, y0, hh in ((-34, 17, 163, 0), (-28, 19, 154, 0), (-16, 17, 146.5, 0), (0, 15, 146, 0), (9, 13, 152, 0), (15, 9, 162, 0))], 'Body', LEA, hard=[1] * 10, mat=LEATHER, bev=0.10, ends=('round', 'round'), rad=[1] * 6, rigid=True, tag='saddle', lit=0.25)
for z, r in ((-20, 28.5), (6, 29.5)): M.strand([(math.sin(a) * r, 103 + math.cos(a) * 38.5, z) for a in np.linspace(-2.5, 2.5, 15)], (1.0, 3.0), 'Body', LEAD, sec=BLOCK, n=19, up=(0, 0, 1), mat=LEATHER, bev=0, rigid=True, tag='girth', ends=('round', 'round'))
for s in (-1, 1): M.strand([(s * 20, 146, -2), (s * 29.5, 138, -2), (s * 34, 124, -1)], (1.0, 2.4), 'Body', LEAD, sec=BLOCK, n=6, up=(s, 0, 0), mat=LEATHER, rigid=True, tag='girth', bev=0); ring_(M, (s * 35, 115, -1), (0.05, 0, 1), 8.0, (1.3, 2.5), 'Body', STLL, k=10)
ch = [V(math.sin(a) * 29, 122 - 15 * max(0, math.cos(a)) ** 1.5, 20 + 36 * max(0.0, math.cos(a)) ** 0.8) for a in np.linspace(-1.55, 1.55, 15)]; M.strand([tuple(q) for q in ch], (1.3, 4.0), 'Body', LEA, sec=BLOCK, n=25, up=(0, 1, 0), mat=LEATHER, rigid=True, tag='girth', bev=0, ends=('round', 'round'))
for i in range(1, 14, 2): q = ch[i]; n_ = unit(V(q[0], 0, q[2] - 14)); M.hull(q + n_ * 2.4 - V(0, 3, 0), (4.2, 4.6, 4.2), 'Body', BRS, k=14, mat=BRASS, bev=0.1, tag='stud')
M.write('Cinder', 150, beast=True, tris=(17000, 5600, 2500, 900), waist=60, vox=0.62)
