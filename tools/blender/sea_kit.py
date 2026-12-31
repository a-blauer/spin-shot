# What the seafolk are made of (NOTES 584): heads of fish, fins, shells, weed, nets, spears of bone. Shared by sea_*.py; the carving itself is folk.py, what is common to all folk gob_kit.py
from gob_kit import *
KELP, KELPD, KELPL = hexc(0x5a7430), hexc(0x3c5424), hexc(0x829a48); CORAL, CORALD = hexc(0xd85a3e), hexc(0x9a3428); SHELL_, SHELLD, SHELLP = hexc(0xeadcc0), hexc(0xb89a7a), hexc(0xe8a890); PEARL = hexc(0xf4f0e6); MAW = hexc(0x5e181a); NEEDLE = [hexc(0xe8e2cc), hexc(0xd6ceaa), hexc(0xf4eedc)]; DRIFT, DRIFTD = hexc(0x9a8a72), hexc(0x746650)
def fin(M, base, tips, bone, col, tip=None, T=1.2, out=(1, 0, 0), mat=CLOTH, scal=0.24, sr=0.9, rows=4, sag=(0, 0, 0), ray=None, tag='fin', spots=0.0):
    """a fin: base[i] to tips[i] are its rays, a skin hangs between them that is cut back a little. out: the way its face looks; sag: how it bends toward its tip"""
    B, E = [V(q) for q in base], [V(q) for q in tips]; n = len(B); sg = V(sag); tip = sh(col, 1.18) if tip is None else tip; C = []
    for i in range(2 * n - 1):
        b, e, k = (B[i // 2], E[i // 2], 1.0) if i % 2 == 0 else ((B[i // 2] + B[i // 2 + 1]) / 2, (E[i // 2] + E[i // 2 + 1]) / 2, 1 - scal); C.append([lerp(b, e, t * k) + sg * (t * k) ** 2 for t in np.linspace(0, 1, rows)])
    far_ = lambda q, L: min(float(np.linalg.norm(q - x)) for x in L); B2 = B + [(B[i] + B[i + 1]) / 2 for i in range(n - 1)]; E2 = [e + sg for e in E] + [(E[i] + E[i + 1]) / 2 + sg for i in range(n - 1)]
    paint = lambda q, nn, t: sh(mixc(col, tip, sstep(0.25, 1.0, far_(V(q), B2) / max(1e-6, far_(V(q), B2) + far_(V(q), E2)))), 0.86 if spots and math.sin(q[1] * spots + q[2] * spots * 0.7) * math.sin(q[2] * spots - q[0] * spots * 0.5) > 0.35 else 1.0)
    M.sheet([[C[j][i] for j in range(2 * n - 1)] for i in range(rows)], out, T, bone, paint, hard=[1] * (2 * n - 1), mat=mat, rigid=True, tag=tag, bev=0.03, lit=0.35)
    for i in range(n): b, e = B[i], E[i]; d = e - b; M.strand([b - d * 0.06, lerp(b, e, 0.5) + sg * 0.25, e + sg + unit(d) * sr * 1.4], [(sr * 1.15, sr * 1.15), (sr * 0.95, sr * 0.95), (sr * 0.14, sr * 0.14)], bone, sh(col, 0.70) if ray is None else ray, sec=H5, n=5, mat=mat, ends=('open', 'point'), bev=0, rigid=True, tag='ray', lit=0.2)
def fisheye(M, e, r, out, bone, col, yc=hexc(0xffd84a), pup=0.50, lid=0.34, slant=0.35, s=1, rim=None):
    """a fish's eye: a wet ball that stands out, a wide black pupil, a heavy lid that slants down to the front"""
    e, out = V(e), unit(V(out)); ax = unit(cross((0, 1, 0), out)); ay = cross(out, ax); M.hull(e - out * r * 0.34, (r * 1.38, r * 1.32, r * 0.98), bone, sh(col, 0.90) if rim is None else rim, axes=(ax, ay, out), k=20, jit=0.03, mat=GSKIN, tag='mound', bev=0.03); i0 = len(M.P)      # (NOTES 588) the eye sits in a mound of the head's own skin; it was a dark plate behind the ball
    M.lathe([(0, r * 1.04), (r * 0.36, r * 0.97), (r * 0.68, r * 0.76), (r * 0.92, r * 0.42), (r, 0), (r * 0.87, -r * 0.5)], e, bone, lambda q, n, t: mixc(yc, hexc(0xc85a1e), 0.65 * sstep(0.55, 1.0, float(np.linalg.norm((q - e) - out * float((q - e) @ out))) / r)), axis=out, ahead=(0, 1, 0), seg=14, mat=EYE, tag='eye', crease=80, lit=0.75); M.glow.update(range(i0, len(M.P)))
    lk = unit(out + V(0, 0, 0.35)); q = e + lk * r * 1.02; bx = unit(cross((0, 1, 0), lk)); by = cross(lk, bx); M.shard([q + bx * math.cos(a) * r * pup + by * math.sin(a) * r * pup * 1.05 for a in [i / 10 * TAU for i in range(10)]], lk, r * 0.08, bone, hexc(0x0e0a10), bev=0, dome=r * 0.09, mat=EYE, tag='pupil', lit=1.0)
    gq = e + unit(lk + bx * 0.30 + by * 0.38) * r * 1.09; i0 = len(M.P); M.shard([gq + bx * math.cos(a) * r * 0.15 + by * math.sin(a) * r * 0.15 for a in [i / 6 * TAU for i in range(6)]], unit(gq - e), r * 0.03, bone, hexc(0xffffff), bev=0, mat=EYE, tag='glint', lit=1.0); M.glow.update(range(i0, len(M.P)))
    f = ax if ax[2] > 0 else -ax      # toward the nose
    def ring(y0, bow, rr, tl): return [e + f * r * rr * a + ay * r * (y0 + bow * (1 - a * a) - tl * a) + out * r * (0.22 + 0.68 * math.sqrt(max(0.0, 1 - a * a * 0.9))) for a in np.linspace(-1, 1, 6)]
    M.strand(ring(0.55 - lid * 0.7, 0.40, 1.16, slant), [(r * 0.20, r * 0.24), (r * 0.38, r * 0.46), (r * 0.42, r * 0.52), (r * 0.42, r * 0.50), (r * 0.36, r * 0.44), (r * 0.18, r * 0.22)], bone, sh(col, 0.90), sec=H6, n=9, up=(0, 1, 0.2), mat=GSKIN, ends=('point', 'point'), rigid=True, tag='lidf')
    M.strand(ring(-0.66, -0.24, 1.12, 0.0), [(r * 0.12, r * 0.14), (r * 0.24, r * 0.26), (r * 0.27, r * 0.30), (r * 0.27, r * 0.30), (r * 0.24, r * 0.26), (r * 0.12, r * 0.14)], bone, sh(col, 0.84), sec=H5, n=7, up=(0, 1, 0.2), mat=GSKIN, ends=('point', 'point'), rigid=True, tag='bagf', bev=0)
def fishhead(M, c, r, gape=0.32, under=0.14, snout=1.0, eye=(0.70, 0.36, 0.42, 0.26), teeth=9, needle=1.0, eyecol=hexc(0xffd84a), pup=0.50, lid=0.34, slant=0.35, gills=3, tone=0, bars=0.0, ear=(1.0, 4), crest=(0.75, 5), fincol=CL0, barb=0, lipc=None, wide=1.0, bone='Head'):
    """a fish's head in one piece with whatever carries it. c, r: middle and half sizes; gape: how far the jaw is open (radians); under: how far it stands out under the snout. eye: x, y, z, size.
    needle: how long the teeth are. bars: dark stripes over its back, how close. ear: the fins where others have ears (size, rays); crest: the one on top (height, rays); barb: whiskers"""
    w, h, d = r; cx, cy, cz = c; p = lambda x, y, z: V(cx + x * w, cy + y * h, cz + z * d); m = (w + h + d) / 3; col = M.st(tone); R = M.rr
    def face(q, n, t=None):
        y, z = (q[1] - cy) / h, (q[2] - cz) / d; c_ = sh(col, 1.04 - 0.20 * sstep(0.25, 0.95, y)); c_ = mixc(c_, sh(M.pale, 1.06), 0.80 * sstep(-0.10, -0.52, y)); b = bars and y > -0.12 and math.sin(z * bars + 0.6 * math.sin(y * 5)) > 0.45; return sh(c_, 0.72) if b else c_
    U = [(-1.08, 0.48, 0.40, -0.52), (-0.84, 0.82, 0.76, -0.58), (-0.46, 1.00, 0.95, -0.46), (-0.02, 0.99, 0.96, -0.28), (0.38, 0.90, 0.80, -0.22), (0.70 * snout, 0.76, 0.55, -0.20), (0.95 * snout, 0.56, 0.31, -0.17), (1.09 * snout, 0.32, 0.12, -0.12)]; N = 14
    def rg(z, W, yt, yb, f=None):
        yc, hh = (yt + yb) / 2, (yt - yb) / 2; o = []
        for j in range(N): a = j / N * TAU; sx, cz_ = math.sin(a), math.cos(a); q = (math.copysign(abs(sx) ** 0.84, sx) * W * wide, yc + math.copysign(abs(cz_) ** 0.80, cz_) * hh, z); o.append(p(*(f(*q) if f else q)))
        return o
    M.loft([rg(*q) for q in U], bone, face, hard=[1] * N, mat=GSKIN, bev=0.10, ends=('round', 'round'), rigid=True, tag='skull')
    hy, hz, cg, sg = -0.30, -0.12, math.cos(gape), math.sin(gape)
    def jw(x, y, z): dy, dz = (y - hy) * h, (z - hz) * d; return x, hy + (dy * cg - dz * sg) / h, hz + (dz * cg + dy * sg) / d
    z1 = 1.04 * snout + under; J = [(-0.52, 0.74, -0.34, -0.72), (-0.14, 0.86, -0.32, -0.82), (0.30, 0.84, -0.28, -0.78), (0.70 * snout, 0.70, -0.25, -0.64), (z1 - 0.18, 0.52, -0.20, -0.48), (z1, 0.30, -0.13, -0.30)]
    M.loft([rg(*q, jw) for q in J], bone, lambda q, n, t: sh(face(q, n), 1.0 if n[1] > -0.4 else 0.92), hard=[1] * N, mat=GSKIN, bev=0.10, ends=('round', 'round'), rigid=True, tag='jaw')
    fishmaw(M, p, jw, c, r, gape, snout, z1, wide, bone)
    lipc = mixc(col, hexc(0x7a3a3a), 0.45) if lipc is None else lipc; up_ = [(-0.90, -0.27, 0.06), (-0.82, -0.23, 0.46), (-0.60, -0.19, 0.86 * snout), (-0.25, -0.15, 1.08 * snout), (0.25, -0.15, 1.08 * snout), (0.60, -0.19, 0.86 * snout), (0.82, -0.23, 0.46), (0.90, -0.27, 0.06)]; dn_ = [(-0.88, -0.30, 0.04), (-0.78, -0.26, 0.48), (-0.58, -0.21, z1 - 0.24), (-0.24, -0.15, z1 - 0.01), (0.24, -0.15, z1 - 0.01), (0.58, -0.21, z1 - 0.24), (0.78, -0.26, 0.48), (0.88, -0.30, 0.04)]
    for P_, f, t_ in ((up_, None, 'lip'), (dn_, jw, 'lip2')): Q = [p(*((lambda x, y, z: (f(x * wide, y, z) if f else (x * wide, y, z)))(*q))) for q in P_]; M.strand(Q, [(0.05 * w, 0.06 * h)] + [(0.085 * w, 0.09 * h)] * 6 + [(0.05 * w, 0.06 * h)], bone, lipc, sec=H6, n=15, up=(0, 1, 0), mat=GSKIN, ends=('point', 'point'), rigid=True, tag=t_)
    for P_, f, dy, t_ in ((up_, None, 0.105, 'rim'), (dn_, jw, -0.105, 'jaw')): Q = [p(*((lambda x, y, z: (f(x * wide, y, z) if f else (x * wide, y, z)))(q[0] * 0.985, q[1] + dy, q[2] - 0.02))) for q in P_]; M.strand(Q, [(0.07 * w, 0.09 * h)] + [(0.105 * w, 0.125 * h)] * 6 + [(0.07 * w, 0.09 * h)], bone, face, sec=H6, n=15, up=(0, 1, 0), mat=GSKIN, ends=('point', 'point'), rigid=True, tag=t_)      # (NOTES 588) what joins the lips to the snout and the jaw: they hung there by themselves
    def along(P_, u): k = u * (len(P_) - 1); i = min(len(P_) - 2, int(k)); a, b = V(*P_[i]), V(*P_[i + 1]); return lerp(a, b, k - i)
    for P_, f, sgn, t_, n in ((up_, None, -1, 'tooth', teeth), (dn_, jw, 1, 'tusk', teeth - 1)):
        for i in range(n):
            u = 0.10 + 0.80 * (i + 0.5) / n; a = along(P_, u); mid = 1 - abs(u - 0.5) * 2; L = needle * h * (0.15 + 0.20 * mid) * R.uniform(0.75, 1.25); g = lambda x, y, z: V(*p(*(f(x * wide, y, z) if f else (x * wide, y, z)))); b0 = g(a[0] * 0.96, a[1], a[2] - 0.02); b1 = g(a[0] * 0.98, a[1] + sgn * 0.02, a[2] + 0.02); dr = V(a[0] * 0.10, sgn * 1.0, 0.10 + 0.10 * mid)
            if f: dr = V(dr[0], dr[1] * cg - dr[2] * sg, dr[2] * cg + dr[1] * sg)
            M.strand([b0 - dr * L * 0.10, b1 + dr * L * 0.55, b1 + dr * L + V(0, 0, -L * 0.12)], [(0.052 * w, 0.050 * w), (0.036 * w, 0.034 * w), (0.006 * w, 0.006 * w)], bone, NEEDLE[i % 3], sec=ngon(5), n=3, up=(0, 0, 1), mat=BONE, ends=('open', 'point'), bev=0, rigid=True, tag=t_)
    ex, ey, ez, er = eye
    for s in (-1, 1):
        fisheye(M, p(s * ex * wide, ey, ez), er * m, (s * 0.72, 0.10, 0.70), bone, col, yc=eyecol, pup=pup, lid=lid, slant=slant, s=s)
        M.hull(p(s * 0.80 * wide, -0.10, -0.42), (0.25 * w, 0.50 * h, 0.36 * d), bone, lambda q, n, t: face(q, n), k=22, jit=0.04, mat=GSKIN, tag='cheek', bev=0.08)
        for i in range(gills): z = -0.84 - 0.13 * i; k = 1 - 0.13 * i; M.strand([p(s * 0.80 * k * wide, 0.34 * k, z + 0.02), p(s * 0.99 * k * wide, 0.02, z - 0.05), p(s * 0.86 * k * wide, -0.34 * k, z)], [(0.022 * w, 0.030 * d), (0.034 * w, 0.046 * d), (0.022 * w, 0.030 * d)], bone, mixc(sh(col, 0.5), hexc(0x4a2028), 0.6), sec=H5, n=6, up=(s, 0, 0), mat=PLAIN, ends=('point', 'point'), rigid=True, tag='gill', bev=0, lit=0.1)
        if ear: k, nr = ear; B = [p(s * 0.93 * wide, 0.34 - 0.66 * i / (nr - 1), -0.52 - 0.10 * math.sin(i / (nr - 1) * math.pi)) for i in range(nr)]; E = [B[i] + unit(V(s * 1.0, lerp(0.95, -0.62, i / (nr - 1)), -0.62)) * m * k * (0.86 + 0.24 * math.sin((i + 0.5) / nr * math.pi)) for i in range(nr)]; fin(M, B, E, 'Ears', fincol, out=(s * 0.35, 0, 1), sr=0.045 * m, T=0.07 * m, sag=(0, -m * 0.06, -m * 0.12), spots=0.5)
        for i in range(barb): a = p(s * (0.40 + 0.16 * i) * wide, -0.16, (0.98 - 0.16 * i) * snout); M.strand([a, a + V(s * 0.35 * w, -0.25 * h, 0.22 * d), a + V(s * 0.62 * w, -0.85 * h, 0.10 * d), a + V(s * 0.60 * w, -1.35 * h, 0.22 * d)], [0.055 * w, 0.045 * w, 0.030 * w, 0.010 * w], bone, sh(col, 0.86), sec=H5, n=8, mat=GSKIN, ends=('open', 'point'), rigid=True, tag='barb', bev=0)
    if crest: k, nr = crest; Z = [lerp(0.30, -0.98, i / (nr - 1)) for i in range(nr)]; top = lambda z: float(np.interp(z, [q[0] for q in U], [q[2] for q in U])); B = [p(0, top(z) - 0.03, z) for z in Z]; E = [B[i] + unit(V(0, 1.0, -0.34 - 0.75 * i / (nr - 1))) * m * k * (0.55 + 0.55 * math.sin((i + 0.8) / nr * math.pi * 0.86)) for i in range(nr)]; fin(M, B, E, bone, fincol, sr=0.052 * m, T=0.08 * m, sag=(0, 0, -m * 0.10), spots=0.5)
    M.earr = (w * 0.95, m * 1.0); M.jnt['Ears'] = [[w * 0.95, cy + 0.02 * h, 0], [w * 0.95 + m, cy + 0.02 * h, 0]]; M.hp = p; M.hr = m; return p
def fishmaw(M, p, jw, c, r, gape, snout, z1, wide, bone):
    """(NOTES 588) the mouth of a fish: cut out of the head from one lip to the other, with a vaulted roof, a floor in the jaw and a throat; a tongue on the floor. (It was a red block that hung under the snout and stayed there when the jaw opened.)"""
    from folk_face import _c_loft
    w, h, d = r; cx, cy, cz = c; hy, hz = -0.30, -0.12; T0 = V(0, -0.27, -0.26)
    up_ = [(-0.93, -0.285, 0.05), (-0.82, -0.23, 0.46), (-0.60, -0.19, 0.86 * snout), (-0.25, -0.15, 1.08 * snout), (0.25, -0.15, 1.08 * snout), (0.60, -0.19, 0.86 * snout), (0.82, -0.23, 0.46), (0.93, -0.285, 0.05)]
    dn_ = [(-0.93, -0.285, 0.05), (-0.78, -0.26, 0.48), (-0.58, -0.21, z1 - 0.24), (-0.24, -0.15, z1 - 0.01), (0.24, -0.15, z1 - 0.01), (0.58, -0.21, z1 - 0.24), (0.78, -0.26, 0.48), (0.93, -0.285, 0.05)]
    def along(P_, u): k = u * (len(P_) - 1); i = min(len(P_) - 2, int(k)); a, b = V(*P_[i]), V(*P_[i + 1]); return lerp(a, b, k - i)
    us = [0.5 + 0.5 * math.sin(math.pi / 2 * t) for t in np.linspace(-1, 1, 15)]; kk = lambda u: 0.03 + 0.97 * max(0.0, 1 - abs(2 * u - 1) ** 2.4) ** 0.7; G = []
    for s_, uk, dk in ((-0.30, -0.075, -0.075), (0.0, -0.075, -0.075), (0.10, -0.03, -0.03), (0.21, 0.08, 0.07), (0.45, 0.20, 0.18), (0.74, 0.16, 0.16), (0.95, 0.05, 0.06)):      # (narrower than the lips where it goes through them: they stay round)
        t_, b_ = [], []
        for u in us:
            a, b = along(up_, u), along(dn_, u); q = a + (T0 - a) * s_; q[1] = lerp(a[1], T0[1], max(0.0, s_)) + uk * kk(u); t_.append(p(q[0] * wide, q[1], q[2])); q = b + (T0 - b) * s_; q[1] = lerp(b[1], T0[1], max(0.0, s_)) - dk * kk(u); b_.append(p(*jw(q[0] * wide, q[1], q[2])))
        G.append(t_ + b_[::-1])
    H = p(0, hy, hz); ang = lambda q: math.atan2(q[1] - H[1], max(1e-3, q[2] - H[2])); red, deep = hexc(0xa84a46), hexc(0x2a0a10)
    def corner(q): return max(math.exp(-(((q[0] - cx) / w - s * 0.92 * wide) / 0.16) ** 2 - ((q[1] - cy) / h + 0.29) ** 2 / 0.05 - ((q[2] - cz) / d - 0.05) ** 2 / 0.06) for s in (-1, 1))
    def share(q):
        z = (q[2] - cz) / d; mid = -gape * 0.5 * sstep(-0.05, 0.35, z); wd = math.radians(5 + 30 * (1 - sstep(-0.05, 0.40, z))); u = sstep(mid + wd, mid - wd, ang(q)); cn = corner(q); u = u * (1 - cn) + 0.5 * cn; return {'Jaw': u, 'Head': 1 - u}
    M.cut_(*_c_loft(np.array(G)), bone, lambda q, n, t=None: mixc(deep, red, sstep(-0.10, 0.95, (q[2] - cz) / d)), 'cavity', share)
    tc = hexc(0xc05a58); rg = []
    for z, W, t_, y in ((-0.02, 0.26, 0.05, -0.44), (0.24, 0.40, 0.08, -0.46), (0.52, 0.40, 0.08, -0.43), (0.74, 0.29, 0.065, -0.37), (0.86, 0.14, 0.04, -0.33)): rg.append([p(*jw(x * W * wide, y + hh * t_, z * snout)) for x, hh in ((-1, 0), (-0.62, 0.9), (-0.20, 1.0), (0, 0.5), (0.20, 1.0), (0.62, 0.9), (1, 0), (0.5, -0.8), (-0.5, -0.8))])
    M.loft(rg, bone, lambda q, n, t: mixc(sh(tc, 0.60), tc, sstep(0.05, 0.75, (q[2] - cz) / d)), hard=[1, 0, 0, 1, 0, 0, 1, 1, 1], mat=PLAIN, bev=0.0, ends=('open', 'round'), rigid=True, tag='tongue', lit=0.5)
def scallop(M, c, n, r, bone, col=SHELL_, rim=SHELLP, up=(0, 1, 0), k=9, dome=0.42, T=None):
    """a scallop shell, hollow side to whatever it lies on: ribs from its hinge to a waved edge. n: the way it looks; up: where its hinge is"""
    c, n = V(c), unit(V(n)); y = flat(V(up), n); x = cross(y, n); T = T or r * 0.10; h = c + y * r * 0.86; rows = []
    for t in (0.0, 0.22, 0.48, 0.74, 0.92, 1.0):
        row = []
        for j in range(2 * k + 1): u = j / (2 * k) * 2 - 1; a = u * 1.22; L = r * 1.86 * (1 - 0.16 * u * u) * (1.0 if j % 2 == 0 or t < 0.6 else 0.965); q = h + (x * math.sin(a) - y * math.cos(a)) * L * t; row.append(q + n * (r * dome * math.sin(min(1.0, t * 0.96) * math.pi * 0.86) * (1 - 0.35 * u * u) + (r * 0.050 * t if j % 2 == 0 else 0)))
        rows.append(row)
    M.sheet(rows, tuple(n), T, bone, (lambda q, nn, t: (lambda u: mixc(col, rim, 0.75 * abs(math.sin(u * 7.0)) ** 3 + 0.25 * u))(min(1.0, float(np.linalg.norm(V(q) - h)) / (r * 1.86)))), hard=[1] * (2 * k + 1), mat=BONE, rigid=True, tag='shell', bev=0.02, lit=0.25)
    for s in (-1, 1): M.shard([h + x * s * r * 0.02 + y * r * 0.10, h + x * s * r * 0.44 + y * r * 0.06, h + x * s * r * 0.36 - y * r * 0.16, h - y * r * 0.12], tuple(n), r * 0.10, bone, sh(col, 0.94), mat=BONE, tag='shell', back=True)
def weedskirt(M, y, z, w, d, L, n=11, bone='Body', cols=(KELP, KELPD, KELPL), wd=0.9, a0=0.0, a1=TAU, mat=LEATHER):
    """blades of weed from a cord, each one waved, none as long as the next"""
    for i in range(n):
        a = lerp(a0, a1, (i + 0.5) / n); sx, cz = math.sin(a), math.cos(a); at = V(sx * w, y, z + cz * d); o = unit(V(sx / w, 0, cz / d)); l = L * M.rr.uniform(0.72, 1.18); x = unit(cross((0, 1, 0), o)); ww = wd * (2 * math.pi * (w + d) / 2 / n) * 0.62; rows = []
        for j in range(6): t = j / 5; k = ww * (0.55 + 0.75 * math.sin(min(1, t * 1.15 + 0.12) * math.pi * 0.80)) * (1 if j < 5 else 0.12); q = at + V(0, -l * t, 0) + o * (1.0 + l * 0.16 * t + 1.1 * math.sin(t * 7 + i)); rows.append([q - x * k + o * 0.8 * math.sin(t * 9 + i), q + o * ww * 0.16, q + x * k - o * 0.8 * math.sin(t * 9 + i + 1)])
        M.sheet(rows, tuple(o), 0.8, bone, sh(cols[i % len(cols)], M.rr.uniform(0.9, 1.1)), hard=[1, 1, 1], mat=mat, rigid=True, tag='strip', bev=0.03, lit=0.3)
def net(M, pts, w, bone='Body', col=ROPE_, n=9, r=0.55):
    """a strip of fishing net along pts (they lie on the body), w wide: cords both ways, knots where they cross"""
    P = [V(q) for q in pts]; ax = Axis(P, [1.0] * len(P)) if False else None; m = len(P); up = [unit(q - V(0, q[1], P[0][2] - 14)) for q in P]
    side = [unit(cross(unit(P[min(m - 1, i + 1)] - P[max(0, i - 1)]), up[i])) for i in range(m)]
    for u in (-1, 0, 1): M.strand([P[i] + side[i] * u * w / 2 + up[i] * 0.4 for i in range(m)], (r * (1.3 if u else 0.9), r * (1.3 if u else 0.9)), bone, sh(col, 1.0 if u else 0.92), sec=H5, n=m * 2, mat=ROPE, ends=('round', 'round'), bev=0, rigid=True, tag='net')
    for i in range(m - 1):
        for a, b in ((-1, 1), (1, -1)): M.strand([P[i] + side[i] * a * w / 2 + up[i] * 0.5, (P[i] + P[i + 1]) / 2 + (up[i] + up[i + 1]) * 0.35, P[i + 1] + side[i + 1] * b * w / 2 + up[i + 1] * 0.5], (r * 0.8, r * 0.8), bone, sh(col, 0.94), sec=ngon(4), n=4, mat=ROPE, ends=('open', 'open'), bev=0, rigid=True, tag='net')
def also(M, *tags): M.NOMERGE = tuple(M.NOMERGE) + tags      # pieces that are dyed as the skin is but stay their own (feelers, stings)
def barnacles(M, pts, bone, r=1.6, frm=(0, 0, 1)):
    for i, q in enumerate(M.lay(pts, 0.0, frm)): n = unit(V(frm(q) if callable(frm) else frm) + V(M.rr.uniform(-0.3, 0.3), M.rr.uniform(-0.2, 0.3), 0)); k = r * M.rr.uniform(0.7, 1.3); M.lathe([(0.01, k * 0.40), (k * 0.36, k * 0.42), (k * 0.42, k * 0.90), (k * 0.58, k * 0.95), (k * 0.92, k * 0.55), (k * 1.15, -k * 0.2)], q, bone, lambda p_, n_, t_, q=q, k=k: mixc(hexc(0xd8ccb4), hexc(0x4a3a34), 0.9 if float(np.linalg.norm(np.cross(V(p_) - V(q), n))) < k * 0.38 else 0.0), axis=tuple(n), seg=7, mat=BONE, tag='barnacle', crease=20)
def bonespear(M, c, hx, bone, L0=40, L1=46, r=1.9, head=20, col=DRIFT):
    """a shaft of driftwood, the bill of a swordfish tied to it, barbs down its sides, a shell on a cord"""
    c, hx = V(c), unit(V(hx)); a, b = c - hx * L0, c + hx * L1; pole(M, a, b, r, bone, col, mat=WOOD, k=6, bend=0.015, r1=r * 0.92); A, B, x, y, z = frame(M, a, b); t = b + hx * head
    M.strand([b - hx * 7, b + hx * head * 0.10, b + hx * head * 0.55, t], [(r * 0.95, r * 0.7), (r * 1.45, r * 0.85), (r * 0.95, r * 0.62), (0.12, 0.12)], bone, BONE_, sec=[(0, 1, 1), (90, 1, 1), (180, 1, 1), (270, 1, 1)], n=7, mat=BONE, up=tuple(y), ends=('round', 'point'), bev=0.05, rigid=True, tag='blade')
    for i in range(3):
        for s in (-1, 1): o = b + hx * head * (0.16 + 0.20 * i) + x * s * r * (1.2 - 0.18 * i); M.strand([o, o + x * s * r * 1.05 - hx * r * 1.5], [(r * 0.42, r * 0.34), (0.08, 0.08)], bone, sh(BONE_, 1.05), sec=ngon(4), n=2, mat=BONE, up=tuple(y), ends=('open', 'point'), bev=0, rigid=True, tag='nail_')
    M.wrap(b - hx * 7.5, b + hx * 0.5, 0, 1, r * 1.12, bone, ROPE_, turns=4, w=1.6, mat=ROPE); M.strand([b - hx * 6 + y * r, b - hx * 7 + y * r + V(0, -3, 0), b - hx * 7 + y * r + V(0.4, -7, 0)], (0.4, 0.4), bone, ROPE_, sec=ngon(4), n=4, mat=ROPE, bev=0, rigid=True, ends=('open', 'open'), tag='cord'); return t
# ---- an arm that ends in a claw: a palm with one fixed finger, the other one turns on it (bone 3 of the arm: clawbones)
def claw(M, skin, s, role, sho, elb, wri, r, size, look, yaw=0.0):
    X = lambda q: V(q[0] * s, q[1], q[2]); a, e, w = X(sho), X(elb), X(wri); f = unit(X(look)); u = flat(V(0, 1, 0), f); x = cross(u, f); k = size; pc = w + f * k * 0.62; h = pc + f * k * 0.34 + u * k * 0.20
    M.part(role, a, [[float(q) for q in e], [float(q) for q in w]]); c0 = lambda q, n, t: mixc(skin(q, n, t), sh(hexc(0xd8c49a), 0.9), 0.5 * sstep(0.95, 1.6, float((V(q) - w) @ f) / k))
    M.strand([a, lerp(a, e, 0.5) + V(0, r * 0.3, 0), e, lerp(e, w, 0.6), w], [r * 1.05, r * 1.10, r * 0.90, r * 1.05, r * 0.92], role, skin, sec=SOFT7, n=11, mat=GSKIN, up=(0, 1, 0), ends=('round', 'round'), bev=0.10, tag='arm', lit=0.3); M.hull(e, (r * 1.10, r * 1.10, r * 1.10), role, skin, k=18, jit=0.05, mat=GSKIN, tag='elbow', bev=0.08)
    # the hand of it: longer than high, thick at the back, cut flat on its outer side, a keel along the top and knobs in rows
    out = x * (1 if s > 0 else -1); M.hull(pc - f * k * 0.12 - u * k * 0.02, (k * 0.36, k * 0.47, k * 0.60), role, c0, axes=(x, u, f), k=34, jit=0.10, mat=GSKIN, tag='palm', bev=0.05, sq=0.90); M.hull(pc + f * k * 0.30 + u * k * 0.04, (k * 0.32, k * 0.53, k * 0.52), role, c0, axes=(x, u, f), k=34, jit=0.10, mat=GSKIN, tag='palm', bev=0.05, sq=0.90)
    M.strand([pc - f * k * 0.62 + u * k * 0.18, pc - f * k * 0.20 + u * k * 0.50, pc + f * k * 0.22 + u * k * 0.60, pc + f * k * 0.62 + u * k * 0.52], [(k * 0.10, k * 0.06), (k * 0.17, k * 0.10), (k * 0.17, k * 0.11), (k * 0.08, k * 0.05)], role, c0, sec=ngon(6), n=9, mat=GSKIN, up=tuple(u), ends=('round', 'round'), tag='palm', lit=0.2)
    if k > 24:
        for row, n_ in ((0.16, 5), (-0.12, 4)):
            for i in range(n_): c_ = pc + f * k * (-0.46 + 0.24 * i + (0.10 if row < 0 else 0)) + u * k * row; r_ = k * (0.085 - 0.006 * i); M.hull(c_ + out * k * (0.345 - 0.10 * abs(row)), (r_ * 0.8, r_, r_), role, lambda q, n, t: mixc(skin(q, n, t), hexc(0xe0c8a0), 0.45), axes=(x, u, f), k=12, jit=0.04, mat=GSKIN, tag='palm', bev=0.05)
    lo = [pc + f * k * 0.30 - u * k * 0.24, pc + f * k * 0.85 - u * k * 0.40, pc + f * k * 1.28 - u * k * 0.30, pc + f * k * 1.56 - u * k * 0.02]; M.strand(lo, [(k * 0.27, k * 0.30), (k * 0.24, k * 0.25), (k * 0.17, k * 0.18), (k * 0.03, k * 0.04)], role, c0, sec=ngon(7), n=9, mat=GSKIN, up=tuple(u), ends=('round', 'round'), rigid=True, tag='finger')
    up_ = [h - f * k * 0.16, h + f * k * 0.36 + u * k * 0.22, h + f * k * 0.84 + u * k * 0.16, h + f * k * 1.18 - u * k * 0.14]; M.strand(up_, [(k * 0.23, k * 0.27), (k * 0.23, k * 0.25), (k * 0.16, k * 0.18), (k * 0.03, k * 0.04)], role, c0, sec=ngon(7), n=9, mat=GSKIN, up=tuple(u), ends=('round', 'round'), rigid=True, tag='nipper')
    for P_, sg in ((lo, 1), (up_, -1)):
        for i in range(5): t = 0.36 + 0.13 * i; j = t * 3; q0 = min(2, int(j)); b = lerp(P_[q0], P_[q0 + 1], j - q0) + u * sg * k * (0.20 - 0.028 * i); M.strand([b - u * sg * k * 0.05, b + u * sg * k * (0.115 - 0.012 * i)], [(k * 0.062, k * 0.058), (k * 0.008, k * 0.008)], role, NEEDLE[i % 3], sec=ngon(5), n=3, mat=BONE, up=tuple(f), ends=('open', 'point'), bev=0, rigid=True, tag='tooth' if sg > 0 else 'nip_')
    for i in range(3): b = pc + u * k * 0.56 + f * k * (-0.30 + 0.32 * i); M.strand([b - u * k * 0.06, b + u * k * 0.20 - f * k * 0.05], [(k * 0.09, k * 0.09), (k * 0.01, k * 0.01)], role, NEEDLE[0], sec=ngon(5), n=3, mat=BONE, up=tuple(f), ends=('open', 'point'), bev=0, rigid=True, tag='nail_')
    return h
def clawbones(M, role):
    n = 'ArmF' if role == 'ArmFront' else 'ArmB'; J = [V(q) for q in M.jnt[role]]; a = V(M.piv[role])
    def f(p, t):
        if t in ('nipper', 'nip_'): return n + '3'
        if t in ('palm', 'finger', 'tooth', 'nail_'): return n + '2'
        return n + ('1' if float(np.linalg.norm(p - a)) < float(np.linalg.norm(J[0] - a)) * 1.02 and float((p - J[0]) @ unit(J[1] - J[0])) < 2 else '2')
    return f

def turned(M, prof, c, bone, col, axis=(0, 1, 0), k=16, sx=1.0, sz=1.0, ahead=(0, 0, 1), **q):
    """(NOTES 594) something turned, of skin: rings (radius, how far along its axis), so that it grows into what it sits on. (M.lathe is a thing of its own, also when it is made of skin)"""
    c, ax = V(c), unit(V(axis)); z = V(ahead) - ax * float(V(ahead) @ ax); z = unit(z) if float(z @ z) > 1e-4 else unit(cross(ax, (1, 0, 0))); x = cross(ax, z); R = sorted([(max(0.05, r), h) for r, h in prof], key=lambda e: e[1]) if q.pop('mono', False) else [(max(0.05, r), h) for r, h in prof][::-1]
    return M.loft([[c + ax * h + (x * math.sin(a) * sx + z * math.cos(a) * sz) * r for a in [i / k * TAU for i in range(k)]] for r, h in R], bone, col, hard=[1] * k, ends=('round', 'round'), rigid=True, **{'mat': GSKIN, 'tag': 'skull', 'bev': 0.04, 'lit': 0.3, **q})
