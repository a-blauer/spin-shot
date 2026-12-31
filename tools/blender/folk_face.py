# (NOTES 588) The face of a goblin, made again. The first one had a jaw that was only a hoop (one looked through the open mouth at the scarf behind it: "one of the goblin models has a see through mouth",
# 2026-12-30), a lower lip that hung before it like a string, brows that stood out like planks and nostrils beside the nose. Now the skull, brows, nose, cheeks, lips and a whole lower jaw are one skin, and the mouth,
# the nostrils and the hollows of the eyes are cut out of it (Folk.cut_, folk_whole.make): a mouth has a roof, a floor and cheeks, and stays shut behind however far it opens.
import math
import numpy as np
from carve import *
import carve as _c
GSKIN = 21; EYE = 26
SOFT7 = [(90, 1, 1), (141, 1, 0), (193, 1, 1), (244, 1, 0), (296, 1, 1), (347, 1, 0), (39, 1, 1)]
FAT6 = [(10, 1.05, 1), (62, 1.0, 1), (118, 1.0, 1), (170, 1.05, 1), (225, 0.95, 1), (315, 0.95, 1)]
def _in(x, xs, ys): return float(np.interp(x, xs, ys))
def sh(c, k): return np.clip(V(c) * k, 0, 1)

def egg(c, r, axes=None, n=(9, 14)):
    """a closed egg, as corners and faces: what is cut out"""
    X, Y, Z = [unit(V(a)) for a in (axes or ((1, 0, 0), (0, 1, 0), (0, 0, 1)))]; c = V(c); P, F = [c + Y * r[1]], []
    for i in range(1, n[0]):
        a = math.pi * i / n[0]
        for j in range(n[1]): b = TAU * j / n[1]; P.append(c + Y * math.cos(a) * r[1] + (X * math.cos(b) * r[0] + Z * math.sin(b) * r[2]) * math.sin(a))
    P.append(c - Y * r[1]); m = n[1]; q = len(P) - 1
    for j in range(m):
        j2 = (j + 1) % m; F.append((0, 1 + j, 1 + j2)); F.append((q, 1 + (n[0] - 2) * m + j2, 1 + (n[0] - 2) * m + j))
        for i in range(n[0] - 2): F.append((1 + i * m + j, 1 + i * m + m + j, 1 + i * m + m + j2, 1 + i * m + j2))
    return np.array(P), F

def head(self, c, r, nose=(0.55, 0.30, 0.20), ears=(1.5, 0.35, 0.25, 0.42), eye=(0.42, 0.19, 0.205), brow=(0.32, 0.50, 1.0), jaw=(1.0, 0.10, 1.0), tusks=((-0.42, 0.34), (0.42, 0.34)), teeth=6, grin=0.0, lid=0.35, bone='Head', wart=3, tone=0, slit=True, cheek=1.0, gap=0.0, chin=0.0, hood=False,
         look=(0, 0), earskin=None, notch=1, eyecol=None, crease=2, under=6, tongue=1.0, fold=1.0, lipcol=None, sneer=0.0):
    """c: the middle of the skull; r: half its width, height, depth. nose: how long, how far it droops, how thick. ears: how long, how far up, how far back, how wide. eye: how far
    apart, how high, how big. brow: how high at the nose, at the temple, how heavy. jaw: how wide, how far open as he stands there, how heavy. grin: the corners of the mouth up. lid: how far shut.
    crease: wrinkles on the forehead. under: small teeth in the lower jaw. tongue: how big. fold: how deep the folds from nose to mouth. sneer: one side of the upper lip up"""
    w, h, d = r; cx, cy, cz = c; p = lambda x, y, z: V(cx + x * w, cy + y * h, cz + z * d); m = (w + h + d) / 3; T = self.st; R = self.rr; dk = sh(self.dark, 0.9); col = T(tone)
    def face(q, n, t=None):      # paler and warmer in front, darker at the crown and behind
        y = (q[1] - cy) / h; z = (q[2] - cz) / d; k = 1.0 + 0.10 * z - 0.10 * max(0, y - 0.35); return sh(mixc(col, self.pale, 0.30 * max(0.0, z) * max(0.0, 0.7 - abs(y + 0.1))), k)
    jw, op, jh = jaw; mw = 0.63 * min(1.12, max(0.88, jw)); hy, hz = -0.40, -0.10; th = math.radians(op * 24)      # the hinge, and how far the jaw hangs as he is carved
    def J(q, a=None):      # with the jaw
        a = th if a is None else a; q = V(q); o = p(0, hy, hz); y, z = q[1] - o[1], q[2] - o[2]; c_, s_ = math.cos(a), math.sin(a); return V(q[0], o[1] + y * c_ - z * s_, o[2] + z * c_ + y * s_)
    ml = lambda x: -0.36 + grin * 1.0 * min(1.3, abs(x) / mw) ** 2      # the line between the lips
    zf = lambda x: _in(abs(x) / mw * 0.63, (0, 0.18, 0.34, 0.50, 0.63, 0.75), (0.985, 0.955, 0.875, 0.755, 0.60, 0.42))      # how far out the lips are along it
    # (the corners of the mouth belong half to the jaw and half to the head, whichever lip they are on: so they stay a point when it opens, and the lips fan out from them)
    def corner(q): x = (q[0] - cx) / w; y = (q[1] - cy) / h; z = (q[2] - cz) / d; return 0.5 * math.exp(-(((abs(x) - mw * 1.02) / 0.20) ** 2 + ((y - ml(mw)) / 0.20) ** 2 + ((z - zf(mw)) / 0.30) ** 2))
    Jl = lambda q: J(q, th * (1 - corner(q)))
    Ju = lambda q: J(q, th * corner(q))
    def own_(low):
        for q in self.src[self.i0_:]: q['share'] = (lambda q_: {'Jaw': 1 - corner(q_), 'Head': corner(q_)}) if low else (lambda q_: {'Head': 1 - corner(q_), 'Jaw': corner(q_)})
        self.i0_ = len(self.src)
    self.i0_ = len(self.src)
    # ---- the skull
    #        y     w     x1    x2    f0    f1    f2    b
    S = [(-0.40, 0.80, 0.30, 0.62, 0.90, 0.84, 0.58, -0.62), (-0.20, 0.92, 0.32, 0.66, 0.90, 0.85, 0.62, -0.80), (0.00, 1.00, 0.30, 0.70, 0.84, 0.79, 0.64, -0.90), (0.19, 0.97, 0.24, 0.70, 0.79, 0.64, 0.52, -0.95),
         (0.40, 0.96, 0.30, 0.72, 0.86, 0.80, 0.56, -0.96), (0.62, 0.86, 0.30, 0.64, 0.74, 0.68, 0.45, -0.88), (0.84, 0.62, 0.24, 0.46, 0.46, 0.41, 0.24, -0.66), (0.98, 0.28, 0.12, 0.22, 0.12, 0.09, 0.02, -0.30)]
    rings = []
    for y, W, x1, x2, f0, f1, f2, b in S:
        half = [(0, y, f0), (x1, y, f1), (x2, y, f2), (W, y, 0.24), (W * 0.99, y, -0.22), (W * 0.78, y, b * 0.76), (W * 0.36, y, b), (0, y, b * 1.02)]; rings.append([p(*q) for q in half] + [p(-q[0], q[1], q[2]) for q in half[-2:0:-1]])
    self.loft(rings, bone, face, hard=[0, 1, 1, 1, 0, 1, 1, 0, 1, 1, 0, 1, 1, 1], mat=GSKIN, bev=0.10, ends=('open', 'round'), rigid=True, tag='skull'); own_(False)
    fz = lambda x, y: _in(abs(x), (0, _in(y, [s[0] for s in S], [s[2] for s in S]), _in(y, [s[0] for s in S], [s[3] for s in S]), _in(y, [s[0] for s in S], [s[1] for s in S])), (_in(y, [s[0] for s in S], [s[4] for s in S]), _in(y, [s[0] for s in S], [s[5] for s in S]), _in(y, [s[0] for s in S], [s[6] for s in S]), 0.24))      # how far out the skull is there
    # ---- the lower jaw: all of it, down to the chin
    K = [(-0.02, 0.77, 0.30, 0.58, 0.93, 0.87, 0.58, -0.30), (-0.14, 0.80, 0.30, 0.60, 0.98, 0.91, 0.62, -0.36), (-0.28, 0.71, 0.27, 0.53, 0.98, 0.88, 0.58, -0.24), (-0.42, 0.52, 0.21, 0.39, 0.95, 0.83, 0.55, 0.00), (-0.53, 0.27, 0.11, 0.20, 0.84, 0.74, 0.56, 0.26)]; rings = []
    for i, (y, W, x1, x2, f0, f1, f2, b) in enumerate(K):
        ch = chin * (0, 0.15, 0.5, 1.0, 1.0)[i]; f = lambda x, z: Jl(p(x * jw, (ml(x * jw) if i == 0 else mixc(ml(x * jw), -0.36, 0.55 + 0.45 * min(1, i / 2))) + y * jh, z))
        half = [(0, f0 + ch), (x1, f1 + ch * 0.8), (x2, f2 + ch * 0.3), (W, 0.22), (W * 0.97, -0.10), (W * 0.72, b * 0.8), (W * 0.30, b), (0, b)]; rings.append([f(*q) for q in half] + [f(-q[0], q[1]) for q in half[-2:0:-1]])
    self.loft(rings, bone, lambda q, n, t: face(q, n) * (0.90 if n[1] < -0.4 else 1.0), hard=[0, 1, 1, 1, 0, 1, 1, 0, 1, 1, 0, 1, 1, 1], mat=GSKIN, bev=0.10, ends=('open', 'round'), rigid=True, tag='jaw')
    self.hull(J(p(0, -0.36 - 0.46 * jh, 0.86 + chin * 1.05)), (0.25 * w * jw, 0.17 * h * jh, 0.20 * d), bone, lambda q, n, t: mixc(face(q, n), self.pale, 0.12), k=16, jit=0.05, mat=GSKIN, tag='jaw'); own_(True)      # the chin
    self.chinp = J(p(0, -0.36 - 0.52 * jh, 0.88 + chin * 1.05))
    self.tuskp = lambda x, L, t: J(p(x * (1 + 0.05 * math.sin(math.pi * min(1, t))), ml(x) - 0.115 + (L + 0.04) * t, zf(x) + 0.045 + 0.055 * math.sin(math.pi * t)))      # a place on a tusk
    self.hull(p(0, -0.36, -0.34), (0.70 * w, 0.34 * h, 0.52 * d), bone, lambda q, n, t: face(q, n) * 0.84, k=16, mat=GSKIN, tag='nape', sq=0.92, hide=lambda n, q: n[1] > 0.6)      # what closes it behind the mouth
    for s in (-1, 1): self.hull(p(s * 0.68, -0.34, 0.02), (0.22 * w, 0.27 * h, 0.40 * d), bone, lambda q, n, t: face(q, n) * 0.95, k=18, jit=0.05, mat=GSKIN, tag='jowl', sq=0.95)      # the corner of the jaw
    own_(False)
    # ---- the lips, on the line between them
    lc = mixc(col, V(lipcol) if lipcol is not None else hexc(0x8a4434), getattr(self, 'lipk', 0.40)); lw_ = getattr(self, 'lipw', 1.0); X = [-1.03, -0.74, -0.36, 0, 0.36, 0.74, 1.03]; tl = lambda x: sneer * 0.10 * sstep(0.15, 0.6, x / mw) * sstep(1.1, 0.7, x / mw)
    self.strand([Ju(p(x * mw, ml(x * mw) + 0.058 * (1 - 0.35 * abs(x)) + tl(x * mw), zf(x * mw) - 0.045)) for x in X], [(q_[0] * lw_, q_[1] * lw_) for q_ in [(0.045 * w, 0.045 * h), (0.075 * w, 0.075 * h), (0.085 * w, 0.085 * h), (0.080 * w, 0.080 * h), (0.085 * w, 0.085 * h), (0.075 * w, 0.075 * h), (0.045 * w, 0.045 * h)]], bone, lambda q, n, t: mixc(sh(face(q, n), 0.97), lc, 0.35), sec=H6_, n=13, up=(0, 1, 0), mat=GSKIN, ends=('point', 'point'), rigid=True, tag='lip'); own_(False)
    self.strand([Jl(p(x * mw, ml(x * mw) - 0.062 * (1 - 0.35 * abs(x)), zf(x * mw) - 0.015)) for x in X], [(q_[0] * lw_, q_[1] * lw_) for q_ in [(0.045 * w, 0.045 * h), (0.080 * w, 0.075 * h), (0.095 * w, 0.090 * h), (0.095 * w, 0.090 * h), (0.095 * w, 0.090 * h), (0.080 * w, 0.075 * h), (0.045 * w, 0.045 * h)]], bone, lambda q, n, t: mixc(face(q, n), lc, 0.62), sec=H6_, n=13, up=(0, 1, 0), mat=GSKIN, ends=('point', 'point'), rigid=True, tag='lip_l'); own_(True)
    # ---- what is cut out: the mouth
    H = p(0, hy, hz); ang = lambda q: math.atan2(q[1] - H[1], max(1e-3, q[2] - H[2])); a_ = [math.sin(math.pi / 2 * t) for t in np.linspace(-1, 1, 11)]; k_ = lambda a: 0.02 + 0.98 * max(0.0, 1 - abs(a) ** 2.0) ** 0.7; G = []
    for X_, zz, up_, dn_, lv in ((1.02, lambda x: zf(x) + 0.34, 0.012, 0.012, 0), (1.0, lambda x: zf(x) + 0.03, 0.012, 0.012, 0), (0.98, lambda x: zf(x) - 0.085, 0.05, 0.05, 0), (0.93, lambda x: 0.66 * zf(x) + 0.05, 0.12, 0.13, 0.45), (0.76, lambda x: 0.28, 0.14, 0.16, 0.9), (0.46, lambda x: 0.04, 0.08, 0.10, 1.0)):
        L_ = lambda x: mixc(ml(x), -0.36, lv); t_ = [Ju(p(a * mw * X_, L_(a * mw * X_) + up_ * k_(a) + tl(a * mw) * (1 - lv), zz(a * mw * X_))) for a in a_]; b_ = [Jl(p(a * mw * X_, L_(a * mw * X_) - dn_ * k_(a), zz(a * mw * X_))) for a in a_[::-1]]; G.append(t_ + b_)
    red, deep = hexc(0xa24a3e), hexc(0x2c0b0d); mc = lambda q, n, t=None: mixc(deep, red, sstep(0.05, 0.92, (q[2] - cz) / d))
    def share(q):      # how far a place in there goes with the jaw
        x = (q[0] - cx) / w; z = (q[2] - cz) / d; e = p(x, ml(x), zf(x)); mid = ang(e) * sstep(0.0, 0.8, z) - th / 2; wd = math.radians(7 + 26 * (1 - sstep(0.05, 0.7, z))) + th * 0.25; u = sstep(mid + wd, mid - wd, ang(q)); cn = 2 * corner(q); u = u * (1 - cn) + 0.5 * cn; return {'Jaw': u, 'Head': 1 - u}
    self.cut_(*_c_loft(np.array(G)), bone, mc, 'cavity', share); self.mouth_ = dict(p=p, J=J, ml=ml, zf=zf, mw=mw, th=th)
    # ---- in it: gums, teeth, a tongue
    gum = hexc(0x96404a); ivory = [hexc(0xe6d6a4), hexc(0xd8c48c), hexc(0xefe2b8)]; gx = np.linspace(-0.86, 0.86, 7)
    self.strand([p(x * mw, ml(x * mw) + 0.052, zf(x * mw) - 0.125) for x in gx], (0.05 * w, 0.045 * h), bone, gum, sec=ngon(5), n=9, up=(0, 1, 0), mat=PLAIN, ends=('point', 'point'), rigid=True, bev=0, tag='gum', lit=0.45)
    self.strand([J(p(x * mw, ml(x * mw) - 0.058, zf(x * mw) - 0.120)) for x in gx], (0.05 * w, 0.045 * h), bone, gum, sec=ngon(5), n=9, up=(0, 1, 0), mat=PLAIN, ends=('point', 'point'), rigid=True, bev=0, tag='gum_l', lit=0.45)
    for i in range(teeth):       # small ones above, no two alike
        u = (i + 0.5) / teeth * 2 - 1; x = u * 0.84 * mw; z = zf(x) - 0.105; y = ml(x) + 0.03 + tl(x); L = R.uniform(0.11, 0.18) * (1.0 - 0.25 * abs(u)); self.strand([p(x, y, z), p(x * 1.02 + R.uniform(-.02, .02), y - L, z + 0.02)], [(0.056 * w, 0.05 * w), (0.022 * w, 0.02 * w)], bone, ivory[i % 3], sec=ngon(4), n=2, up=(0, 0, 1), mat=BONE, ends=('open', 'point'), bev=0, rigid=True, tag='tooth', lit=0.5)
    for i in range(under):
        u = (i + 0.5) / max(1, under) * 2 - 1; x = u * 0.80 * mw; z = zf(x) - 0.100
        if any(abs(x - tx) < 0.09 for tx, _ in tusks): continue
        y = ml(x) - 0.04; L = R.uniform(0.07, 0.12); self.strand([J(p(x, y, z)), J(p(x + R.uniform(-.015, .015), y + L, z + 0.01))], [(0.05 * w, 0.045 * w), (0.02 * w, 0.02 * w)], bone, ivory[(i + 1) % 3], sec=ngon(4), n=2, up=(0, 0, 1), mat=BONE, ends=('open', 'point'), bev=0, rigid=True, tag='tooth_l', lit=0.5)
    for x, L in tusks: z = zf(x) + 0.045; y = ml(x) - 0.075; self.strand([J(p(x, y - 0.04, z - 0.03)), J(p(x * 1.05, y + L * 0.50, z + 0.055)), J(p(x * 1.02, y + L, z + 0.015))], [(0.088 * w, 0.078 * w), (0.07 * w, 0.06 * w), (0.02 * w, 0.02 * w)], bone, ivory[0], sec=ngon(5, 90), n=4, up=(0, 0, 1), mat=BONE, ends=('open', 'point'), bev=0, rigid=True, tag='tusk')
    if tongue:
        tc = hexc(0xb4524c); A = [(0.10, 0.24, 0.05, -0.10), (0.34, 0.36, 0.07, -0.13), (0.58, 0.35, 0.07, -0.12), (0.76, 0.25, 0.055, -0.095), (0.85, 0.12, 0.035, -0.085)]; rg = []
        for z, W, t_, y in A: W *= tongue * mw / 0.63; rg.append([J(p(x * W, -0.36 + y + hh * t_ * tongue, z)) for x, hh in ((-1, 0), (-0.62, 0.85), (-0.20, 0.95), (0, 0.45), (0.20, 0.95), (0.62, 0.85), (1, 0), (0.5, -0.8), (-0.5, -0.8))])
        self.loft(rg, bone, lambda q, n, t: mixc(sh(tc, 0.62), tc, sstep(0.15, 0.7, (q[2] - cz) / d)), hard=[1, 0, 0, 1, 0, 0, 1, 1, 1], mat=PLAIN, bev=0.0, ends=('open', 'round'), rigid=True, tag='tongue', lit=0.5)
    # ---- the nose: out of the brow, a ball at its end, two wings, two holes
    L, dr, tk = nose; ny = 0.16; pts = [p(0, ny + 0.18, 0.74), p(0, ny + 0.03, 0.86 + L * 0.22), p(0, ny - 0.10 - dr * 0.40, 0.90 + L * 0.72), p(0, ny - 0.18 - dr * 0.95, 0.88 + L)]
    nc = lambda q, n, t: mixc(sh(face(q, n), 1.03), self.pink, 0.60 * sstep(0.12, 0.85, ((q[2] - cz) / d - 0.86) / max(0.1, L)))
    self.strand(pts, [(0.13 * w, 0.12 * w), (tk * 0.66 * w, tk * 0.72 * w), (tk * 0.98 * w, tk * 0.92 * w), (tk * 0.88 * w, tk * 0.80 * w)], bone, nc, sec=[(90, 1.04, 1), (142, 0.98, 1), (198, 1.02, 0), (248, 0.86, 1), (292, 0.86, 1), (342, 1.02, 0), (38, 0.98, 1)], n=9, up=lambda q, t: V(0, 1, 0.5), mat=GSKIN, ends=('open', 'round'), rigid=True, tag='nose')
    ax = unit(pts[3] - pts[2]); nz = unit(cross((1, 0, 0), ax)) * -1
    for s in (-1, 1):
        e = lerp(pts[2], pts[3], 0.45) + V(s * tk * 0.80 * w, -tk * 0.28 * w, 0); self.hull(e, (tk * 0.52 * w, tk * 0.46 * w, tk * 0.62 * w), bone, nc, k=16, jit=0.05, mat=GSKIN, tag='nose', bev=0.10)
        q = lerp(pts[2], pts[3], 0.55) + V(s * tk * 0.70 * w, -tk * 0.82 * w, 0.06 * d); self.cut_(*egg(q, (tk * 0.36 * w, tk * 0.56 * w, tk * 0.50 * w), n=(6, 9)), bone, hexc(0x2a100c), 'nostril_', None)
    # ---- cheekbones, and the folds that run from the nose round the mouth
    for s in (-1, 1):
        if cheek: self.hull(p(s * 0.66, -0.05, 0.47), (0.27 * w * cheek, 0.17 * h * cheek, 0.25 * d * cheek), bone, lambda q, n, t: mixc(face(q, n), self.pink, 0.20), k=22, jit=0.05, mat=GSKIN, tag='cheek', bev=0.08)
        if fold: self.strand([p(s * (tk + 0.03), -0.04, 0.88), p(s * 0.36, -0.13 + grin * 0.4, 0.86), p(s * 0.62, -0.21 + grin * 0.8, 0.66), p(s * 0.77, -0.38 + grin * 0.7, 0.42)], [(0.05 * w * fold, 0.05 * h * fold), (0.10 * w * fold, 0.075 * h * fold), (0.10 * w * fold, 0.085 * h * fold), (0.05 * w * fold, 0.05 * h * fold)], bone, lambda q, n, t: mixc(face(q, n), self.pink, 0.08), sec=H6_, n=9, up=(0, 1, 0.3), mat=GSKIN, ends=('point', 'point'), rigid=True, tag='fold')
    # ---- the eyes: a wet ball in its hollow, a lid over it, bags under it
    ex, ey, er = eye; ez = fz(ex, ey) + 0.02
    for s in (-1, 1):
        e = p(s * ex, ey, ez); er_ = er * m; out = unit(V(s * 0.30, -0.02, 1)); self.cut_(*egg(e, (er_ * 1.045,) * 3, n=(10, 14)), bone, dk * 0.42, 'socket_', None)
        yc = V(eyecol) if eyecol is not None else hexc(0xffd24a); i0 = len(self.P); self.lathe([(0, er_), (er_ * 0.5, er_ * 0.87), (er_ * 0.87, er_ * 0.5), (er_, 0), (er_ * 0.87, -er_ * 0.5)], e, bone, lambda q, n, t, e=e: mixc(yc, hexc(0xd8702a), 0.55 * sstep(0.55, 1.0, float(np.linalg.norm((q - e) - out * float((q - e) @ out))) / er_)), axis=out, ahead=(0, 1, 0), seg=12, mat=EYE, tag='eye', crease=80, lit=0.75); self.glow.update(range(i0, len(self.P)))
        lk = unit(out + V(look[0], look[1], 0)); q = e + lk * er_ * 0.98; ax = unit(cross((0, 1, 0), lk)); ay = cross(lk, ax); sx = 0.17 if slit else 0.34; pt = [q + ax * math.cos(a) * er_ * sx + ay * math.sin(a) * er_ * 0.52 for a in [i / 8 * TAU for i in range(8)]]; self.shard(pt, lk, er_ * 0.08, bone, hexc(0x120806), bev=0, dome=er_ * 0.07, mat=EYE, tag='pupil', lit=1.0); gq = e + unit(lk + ax * 0.24 * 1 + ay * 0.30) * er_ * 1.03; i0 = len(self.P); self.shard([gq + ax * math.cos(a) * er_ * 0.11 + ay * math.sin(a) * er_ * 0.11 for a in [i / 5 * TAU for i in range(5)]], unit(gq - e), er_ * 0.03, bone, hexc(0xfff6e0), bev=0, mat=EYE, tag='glint', lit=1.0); self.glow.update(range(i0, len(self.P)))
        bg_ = getattr(self, 'bagk', 1.0)
        sl = 0.35 * (brow[1] - brow[0])      # the lids: two rolls of skin round the ball; the upper one comes down over it, and slants as the brow does
        def ring(y0, bow, rr, n=5): return [e + ax * er_ * rr * a + V(0, 1, 0) * er_ * (y0 + bow * (1 - a * a) + sl * a * s) + out * er_ * (0.02 + 1.02 * math.sqrt(max(0.0, 1 - a * a * 0.97))) for a in np.linspace(-1.0, 1.0, n)]
        ly = 0.52 - lid * 0.75 + 0.42 * (1 - lid * 0.6); self.hull(e + V(0, 1, 0) * er_ * (ly + 0.36) + out * er_ * 0.22 - ax * s * er_ * sl * 0.0, (er_ * 1.20, er_ * 0.48, er_ * 0.86), bone, sh(col, 0.90), axes=(unit(ax + V(0, 1, 0) * sl * s), unit(V(0, 1, 0) - ax * sl * s), out), k=26, jit=0.02, bev=0.08, mat=GSKIN, tag='lid')      # (what is over the lid is skin too, not eye)
        self.strand(ring(0.52 - lid * 0.75, 0.42 * (1 - lid * 0.6), 1.16), [(er_ * 0.18, er_ * 0.20), (er_ * 0.32, er_ * 0.36), (er_ * 0.34, er_ * 0.42), (er_ * 0.32, er_ * 0.36), (er_ * 0.18, er_ * 0.20)], bone, sh(col, 0.90), sec=H6_, n=9, up=(0, 1, 0.2), mat=GSKIN, ends=('point', 'point'), rigid=True, tag='lid')
        self.strand(ring(-0.62, -0.26, 1.12), [(q_[0] * bg_, q_[1] * bg_) for q_ in [(er_ * 0.14, er_ * 0.14), (er_ * 0.27, er_ * 0.24), (er_ * 0.30, er_ * 0.28), (er_ * 0.27, er_ * 0.24), (er_ * 0.14, er_ * 0.14)]], bone, mixc(sh(col, 0.84), hexc(0x7a3a4a), 0.28), sec=ngon(5, 90), n=8, up=(0, 1, 0.2), mat=GSKIN, ends=('point', 'point'), rigid=True, tag='bag', bev=0)
        # the brow: a ridge of the skull, not a plank before it: it lies in the forehead and hangs over the eye
        b0, b1, bh = brow; bz = lambda x, y: fz(x, y) + 0.035; B_ = [(0.03, b0 - 0.03, 0.88, 0.10), (0.24, b0 + (b1 - b0) * 0.36, bz(0.24, b0) + 0.045, 0.135), (0.52, b1 + 0.01, bz(0.52, b1) + 0.035, 0.125), (0.77, b1 - 0.02, bz(0.77, b1) - 0.05, 0.095)]
        self.__dict__.setdefault('browp_', {})[s] = lambda t, o=0.0, s=s, B_=B_: (lambda q: p(s * q[0], q[1], q[2]) + unit(V(s * 0.45 * t, 0.42, 0.85)) * (q[3] * bh * h * 0.9 + o * m))([float(np.interp(t, (0, 0.3, 0.7, 1), [b[k] for b in B_])) for k in range(4)])      # a place on a brow, for what grows there
        self.strand([p(s * 0.03, b0 - 0.03, 0.88), p(s * 0.24, b0 + (b1 - b0) * 0.36, bz(0.24, b0) + 0.045), p(s * 0.52, b1 + 0.01, bz(0.52, b1) + 0.035), p(s * 0.77, b1 - 0.02, bz(0.77, b1) - 0.05), p(s * 0.90, b1 - 0.10, 0.12)], [(0.10 * w * bh, 0.10 * h * bh), (0.15 * w * bh, 0.135 * h * bh), (0.145 * w * bh, 0.125 * h * bh), (0.11 * w * bh, 0.095 * h * bh), (0.05 * w * bh, 0.05 * h * bh)], bone, lambda q, n, t: sh(face(q, n), 0.99), sec=FAT6, n=11, up=(0, 1, 0.35), mat=GSKIN, ends=('round', 'point'), rigid=True, tag='brow')
        self.ear(s, p(s * 0.93, 0.10, -0.10), m, ears, bone='Ears', col=T(tone + 1), notch=notch * (1 if s > 0 else 0.6), hook=earskin)
    for i in range(crease): y = 0.60 + 0.15 * i; X_ = 0.40 - 0.08 * i; self.strand([p(x, y + 0.03 * abs(x / X_) - 0.02 * math.cos(x * 6), fz(x, y) + 0.0) for x in np.linspace(-X_, X_, 5)], [(0.03 * w, 0.03 * h), (0.055 * w, 0.045 * h), (0.06 * w, 0.05 * h), (0.055 * w, 0.045 * h), (0.03 * w, 0.03 * h)], bone, lambda q, n, t: sh(face(q, n), 0.97), sec=H6_, n=9, up=(0, 1, 0), mat=GSKIN, ends=('point', 'point'), rigid=True, tag='crease')
    for i in range(wart): a = R.choice((-1, 1)); q = p(a * R.uniform(0.3, 0.85), R.uniform(-0.15, 0.75), 0.9); hS = Surf(self.P, [f for f in self.F]) if i == 0 else hS; hit = hS.ray(q + V(0, 0, 60), (0, 0, -1)); (hit is not None) and self.hull(hit[0] - V(0, 0, 0.02 * m), (0.05 * m, 0.05 * m, 0.04 * m), bone, sh(mixc(col, self.pale, 0.5), 0.98), k=12, jit=0.05, mat=GSKIN, tag='wart', bev=0)
    self.earr = (w * 0.95, m * ears[0]); self.jnt['Ears'] = [[w * 0.95, cy + 0.10 * h, 0], [w * 0.95 + m * ears[0], cy + 0.10 * h, 0]]; self.eyes = self.eyes or [[float(x) for x in p(s * ex, ey, ez)] + [er * m] for s in (-1, 1)]
    self.hp = p; self.hr = m; return p
H6_ = ngon(6, 90)
def _c_loft(A):
    import folk_whole as fw
    return fw.solid_loft(A, ('open', 'round'))
