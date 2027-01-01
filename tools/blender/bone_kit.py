# What the dead are made of (NOTES 605): skulls, ribs, long bones with their knuckles, hands and feet, wax and flames. Shared by bon_*.py and cul_*.py; the carving itself is folk.py.
# A skeleton is one closed surface like everybody else (folk_whole.py): a skull grows out of its neck, a rib out of its back, a shin out of its knee. Every bone is painted in the
# middle of the first dye (SK0), so that in the game it takes the colour of old bone (M.dye). What burns in a skeleton's chest is why it walks: the cult puts a light into it.
from gob_kit import *
import folk_whole as fw
EARTH = hexc(0x4a3a28); WAX, WAXD, WAXL = hexc(0xe6d6a8), hexc(0xb89a62), hexc(0xf6ecc8); EMB = (hexc(0xff8a2a), hexc(0xffd66a)); DEEP = hexc(0x1c100c); BNT = hexc(0xe2d2a0)
BONES_DYE = [0xe6d8b2, 0xd8c69a, 0xeee2c4, 0xccb88c]
fw.SOFT.update({'rib': 0.16, 'vert': 0.30, 'bone': 0.34, 'knob': 0.42, 'brow': 0.80, 'zyg': 0.34, 'sock': 0.0, 'gash': 0.0, 'sternum': 0.30, 'pelvis': 0.45, 'bfinger': 0.02, 'tcav': 0.0})

def bpaint(M, tone=0, dirt=0.0, y0=0.0, y1=30.0, k=1.0):
    """old bone: no two places quite alike, and brown with earth lower down (dirt at y0, none at y1)"""
    c0 = M.st(tone); brown = mixc(M.st(0), EARTH, 0.80); pale = sh(M.st(2), 1.12)
    def f(q, n, t=None):
        x, y, z = float(q[0]), float(q[1]), float(q[2]); u = math.sin(x * 0.29 + 1.7 * math.sin(y * 0.16)) * math.sin(y * 0.21 + z * 0.27 + 0.8 * math.sin(x * 0.2)); c = sh(c0, k * (1.0 + 0.05 * u)); c = mixc(c, pale, 0.30 * max(0.0, u - 0.35)); c = mixc(c, brown, 0.34 * max(0.0, -u - 0.42))
        return mixc(c, brown, dirt * sstep(y1, y0, y + 3.0 * u)) if dirt else c
    return f
def lit_(f, at, reach=15.0, k=0.55, c=hexc(0xffb060)):
    """the same paint with the light of a flame on it (at: where the flame is)"""
    at = V(at); return lambda q, n, t=None: mixc(f(q, n, t), V(c), k * math.exp(-(float(np.linalg.norm(V(q) - at)) / reach) ** 2) * (0.35 + 0.65 * max(0.0, float(unit(at - V(q)) @ V(n)))))
def soft_(M, i0, v):
    for q in M.src[i0:]: q['soft'] = v

def shaft(M, a, b, r, bone, col, ka=1.35, kb=1.30, mid=0.74, wide=(1, 0, 0), tag='leg', twin=(True, True), bow=(0, 0, 0), n=9):
    """a long bone: thin in the middle, two knuckles at each end"""
    a, b = V(a), V(b); d = unit(b - a); x = flat(V(wide), d); bw = V(bow); m0 = len(M.src)
    M.strand([a, lerp(a, b, 0.14) + bw * 0.5, lerp(a, b, 0.5) + bw, lerp(a, b, 0.86) + bw * 0.5, b], [r * ka * 0.84, r * 0.98, r * mid, r * 0.94, r * kb * 0.84], bone, col, sec=ngon(7, 90), n=n, mat=GSKIN, up=(0, 0, 1) if abs(d[2]) < 0.9 else (0, 1, 0), ends=('round', 'round'), bev=0.12, tag=tag, lit=0.3); soft_(M, m0, 0.34)
    for e, k, tw in ((a, ka, twin[0]), (b, kb, twin[1])):
        m0 = len(M.src)
        if tw: [M.hull(e + x * s * r * k * 0.46, (r * k * 0.66, r * k * 0.66, r * k * 0.68), bone, col, k=16, jit=0.05, mat=GSKIN, tag='knee' if tag == 'leg' else 'elbow', bev=0.08) for s in (-1, 1)]
        else: M.hull(e, r * k * 0.92, bone, col, k=18, jit=0.05, mat=GSKIN, tag='knee' if tag == 'leg' else 'elbow', bev=0.08)
        soft_(M, m0, 0.42)

# ------------------------------------------------------------------------------------------------ the skull
def skull(M, c, r, gape=0.20, eye=(0.41, 0.03, 0.285, 0.30), slant=0.16, brow=1.0, cheek=1.0, jaw=(1.0, 1.0), teeth=(6, 6), gaps=(), light=EMB[0], core=EMB[1], col=None, crack=((0.34, 0.92, 0.30), (0.46, 0.66, 0.66), (0.28, 0.52, 0.80), (0.44, 0.38, 0.90)), lights=True, bone='Head', dome=1.0, tooth=1.0, chin=0.0, grin=0.10, big=1.0):
    """a skull in one piece with its jaw. c, r: middle and half sizes (the head of a folk: width, height, depth). gape: how far the jaw hangs as it is carved (radians).
    eye: how far apart, how high, how wide, how high the holes are. slant: the inner corner of the brow lower than the outer. teeth: upper, lower; gaps: which upper ones are missing"""
    w, h, d = r; cx, cy, cz = c; p = lambda x, y, z: V(cx + x * w, cy + y * h, cz + z * d); m = (w + h + d) / 3; col = bpaint(M, 0) if col is None else col; cm = lambda k: (lambda q, n, t=None: sh(col(q, n, t), k)); m00 = len(M.src)
    hy, hz = -0.22, -0.02; cg, sg = math.cos(gape), math.sin(gape)
    def J(q):      # with the jaw
        q = V(q); o = p(0, hy, hz); y, z = q[1] - o[1], q[2] - o[2]; return V(q[0], o[1] + y * cg - z * sg, o[2] + z * cg + y * sg)
    G = lambda x, y, z: J(p(x * jaw[0], y, z))
    # ---- what holds the brain: round, wide behind, narrower at the temples
    N = 14; U = [(-0.34, 0.62, 0.20, -0.84), (-0.14, 0.80, 0.50, -0.98), (0.10, 0.90, 0.80, -1.04), (0.34, 0.98, 0.90, -1.05), (0.58, 0.95 * dome, 0.84, -1.00), (0.78, 0.78 * dome, 0.66, -0.84), (0.93, 0.48 * dome, 0.38, -0.56), (1.00, 0.16, 0.08, -0.22)]; rings = []
    for y, W, f, b in U:
        o = []
        for j in range(N): a = j / N * TAU; sx, ca = math.sin(a), math.cos(a); zc, hd = (f + b) / 2, (f - b) / 2; back = max(0.0, -ca); o.append(p(math.copysign(abs(sx) ** 0.86, sx) * W * (1 - 0.14 * max(0.0, ca) * (1 if y < 0.5 else 0.3)), y * (1.0 if y > 0 else 1.0), zc + math.copysign(abs(ca) ** 0.84, ca) * hd))
        rings.append(o)
    M.loft(rings, bone, col, hard=[1] * N, mat=GSKIN, bev=0.10, ends=('round', 'round'), rigid=True, tag='skull')
    # ---- the face: what the upper teeth stand in
    F = [(0.30, 0.60, 0.92, -0.10), (0.06, 0.60, 0.93, -0.10), (-0.18, 0.60, 0.92, -0.10), (-0.40, 0.57, 0.96, -0.06), (-0.57, 0.53, 0.98, 0.02)]; rings = []
    for y, W, f, b in F: rings.append([p(*q) for q in ((0, y, f), (W * 0.52, y, f - 0.05), (W * 0.90, y, f - 0.28), (W, y, 0.30), (W * 0.80, y, b), (0, y, b), (-W * 0.80, y, b), (-W, y, 0.30), (-W * 0.90, y, f - 0.28), (-W * 0.52, y, f - 0.05))])
    M.loft(rings, bone, col, hard=[1] * 10, mat=GSKIN, bev=0.10, ends=('round', 'round'), rigid=True, tag='face')
    # ---- the ledge over the eyes, the bridge between them, the arch of the cheek
    ex, ey, ew, eh = eye; by = ey + eh * 0.98
    for s in (-1, 1):
        M.strand([p(s * 0.04, by - slant * 0.55, 0.92), p(s * ex * 0.75, by - slant * 0.10, 0.97), p(s * ex * 1.45, by + slant * 0.50, 0.80), p(s * ex * 2.05, by + slant * 0.25, 0.42)], [(0.12 * m * brow, 0.13 * m * brow), (0.15 * m * brow, 0.15 * m * brow), (0.14 * m * brow, 0.15 * m * brow), (0.06 * m, 0.08 * m)], bone, cm(1.03), sec=ngon(7), n=9, mat=GSKIN, up=(0, 0, 1), ends=('round', 'round'), tag='brow', bev=0.1)
        M.strand([p(s * 0.34, -0.26, 0.86), p(s * 0.62, -0.28, 0.74), p(s * 0.86 * cheek, -0.20, 0.44), p(s * 0.93 * cheek, -0.06, 0.06), p(s * 0.80, 0.02, -0.24)], [(0.13 * m, 0.13 * m), (0.155 * m, 0.14 * m), (0.14 * m, 0.11 * m), (0.11 * m, 0.09 * m), (0.07 * m, 0.07 * m)], bone, cm(1.02), sec=ngon(7), n=11, mat=GSKIN, up=(0, 1, 0), ends=('round', 'round'), tag='zyg', bev=0.1)
        M.strand([p(s * (ex + ew * 0.90), ey + eh * 0.95, 0.66), p(s * (ex + ew * 1.25), ey - eh * 0.1, 0.60), p(s * (ex + ew * 0.95), ey - eh * 1.0, 0.66)], [0.10 * m, 0.095 * m, 0.11 * m], bone, col, sec=ngon(6), n=6, mat=GSKIN, up=(0, 0, 1), ends=('round', 'round'), tag='zyg', bev=0.1)      # the outer rim of the hole
    M.strand([p(0, by - 0.06, 0.90), p(0, ey - 0.02, 0.99), p(0, ey - 0.16, 1.07)], [(0.11 * m, 0.10 * m), (0.095 * m, 0.10 * m), (0.075 * m, 0.06 * m)], bone, cm(1.03), sec=ngon(6), n=6, mat=GSKIN, up=(0, 0, 1), ends=('round', 'round'), tag='nose', bev=0.1)
    M.hull(p(0, -0.24, -0.78), (0.42 * w, 0.20 * h, 0.26 * d), bone, cm(0.94), k=14, jit=0.05, mat=GSKIN, tag='skull', bev=0.1)      # the bump at the back
    # ---- the jaw: up to the hinge, round the corner and forward to the chin; its inside is filled
    jh = jaw[1]; lip = -0.64; Q = [(0.74, -0.20, -0.06), (0.72, -0.50, -0.02), (0.62, -0.84, 0.16), (0.42, -0.94, 0.62), (0.14, -0.96 - chin * 0.3, 0.84 + chin), (0, -0.96 - chin * 0.3, 0.86 + chin)]; Q = Q + [(-a, b, z) for a, b, z in Q[-2::-1]]
    R_ = [(0.10 * m, 0.12 * m), (0.13 * m, 0.17 * m), (0.15 * m, 0.20 * m * jh), (0.15 * m, 0.19 * m * jh), (0.155 * m, 0.20 * m * jh), (0.16 * m, 0.21 * m * jh)]; R_ = R_ + R_[-2::-1]
    i0 = len(M.src); M.strand([G(*q) for q in Q], R_, bone, cm(0.98), sec=ngon(8, 90), n=25, mat=GSKIN, up=(0, 1, 0.01), ends=('round', 'round'), tag='jaw', bev=0.1)
    L = [(0.56, 0.06), (0.52, 0.30), (0.40, 0.62), (0.20, 0.82), (0, 0.87), (-0.20, 0.82), (-0.40, 0.62), (-0.52, 0.30), (-0.56, 0.06)]; M.loft([[G(x * k, y, 0.06 + (z - 0.06) * k) for x, z in L] + [G(x * k, y, -0.02) for x in (-0.30, 0.30)] for y, k in ((-1.02, 0.86), (-0.90, 0.99), (-0.76, 1.0), (lip - 0.04, 0.97))], bone, cm(0.97), hard=[1] * 11, mat=GSKIN, bev=0.1, ends=('round', 'open'), rigid=True, tag='jaw')
    # ---- what is hollow: the eyes, the nose, the temples, the mouth
    dk = lambda q, n, t=None: mixc(DEEP, hexc(0x5a3c26), 0.55 * sstep(0.35, 0.95, (float(q[2]) - cz) / d)); import folk_face as ff
    for s in (-1, 1):
        out = unit(V(s * 0.16, 0.02, 1)); ax = unit(cross((0, 1, 0), out)); a_ = -s * slant * 0.9; X = ax * math.cos(a_) + V(0, 1, 0) * math.sin(a_); Y = cross(out, X); M.cut_(*ff.egg(p(s * ex, ey, 0.82), (ew * w, eh * h, 0.50 * d), (X, Y, out)), bone, dk, 'sock')
        a_ = s * 0.34; X = V(math.cos(a_), math.sin(a_), 0); M.cut_(*ff.egg(p(s * 0.085, -0.205, 0.99), (0.088 * w, 0.130 * h, 0.26 * d), (X, cross(V(0, 0, 1), X), (0, 0, 1))), bone, dk, 'sock')
        M.cut_(*ff.egg(p(s * 1.05, 0.02, 0.44), (0.17 * w, 0.24 * h, 0.27 * d)), bone, lambda q, n, t=None: sh(col(q, n, t), 0.72), 'sock')
    def share(q): u = math.atan2(float(q[1]) - p(0, hy, hz)[1], max(1e-3, float(q[2]) - p(0, hy, hz)[2])); mid = math.atan2((-0.58 - hy) * h, 0.9 * d) - gape / 2; k = sstep(mid + 0.16, mid - 0.16, u); return {'Jaw': k, 'Head': 1 - k}
    M.cut_(*ff.egg((p(0, -0.56, 0.42) + G(0, -0.66, 0.42)) / 2, (0.40 * w, (0.13 + 0.25 * gape) * h, 0.66 * d), ((1, 0, 0), (0, cg, -sg * 0.5), (0, sg * 0.5, cg))), bone, dk, 'tcav', share)
    if crack:      # a crack runs down from the crown
        C = [p(*q) for q in crack]; cen = p(0, 0.25, -0.05)
        for i in range(len(C) - 1):
            a, b = C[i], C[i + 1]; n = unit((a + b) / 2 - cen); t_ = unit(b - a); x = unit(cross(t_, n)); wd = 0.050 * m * (1 - 0.22 * i); a, b = a - t_ * 0.03 * m, b + t_ * 0.03 * m; o_ = lambda q: q + n * 0.5 * m; q0, q1 = a - n * 0.30 * m, b - n * 0.30 * m
            M.cut_(np.array([o_(a) + x * wd, o_(a) - x * wd, q0, o_(b) + x * wd * 0.8, o_(b) - x * wd * 0.8, q1]), [(0, 1, 2), (3, 5, 4), (0, 3, 4, 1), (1, 4, 5, 2), (2, 5, 3, 0)], bone, lambda q, n_, t=None: sh(col(q, n_, t), 0.45), 'gash', None, 2)
    # ---- teeth: blocks, no two alike
    up_, dn_ = teeth; R = M.rr; ty = -0.565
    for k_, n_ in ((0, up_), (1, dn_)):
        for i in range(n_):
            if (k_ == 0 and i in gaps) or (k_ == 1 and (i + 20) in gaps): continue
            u = ((i + 0.5) / n_) * 2 - 1; x = 0.50 * math.sin(u * 1.25) / math.sin(1.25) * (1.0 if k_ == 0 else 0.90); z = (0.93 if k_ == 0 else 0.90) - 0.46 * u * u; wd = (1.02 / n_) * 0.56 * w * (1.0 - 0.10 * abs(u)) * min(1.0, tooth); L_ = h * (0.215 + 0.025 * R.uniform(-1, 1)) * tooth * (1.08 if abs(u) < 0.3 else 1.0); g_ = grin * u * u; nn = unit(V(math.sin(u * 0.95), 0, math.cos(u * 0.95))); xx = unit(cross((0, 1, 0), nn)); P_ = (lambda y: p(x, y, z)) if k_ == 0 else (lambda y: G(x, y, z)); sg_ = -1 if k_ == 0 else 1; top = P_((ty + 0.03 + g_) if k_ == 0 else (lip - 0.06 + g_ * 0.5)); dr = V(0, sg_, 0) if k_ == 0 else unit(G(0, 1, 0) - G(0, 0, 0)); rk = R.uniform(-0.10, 0.10); dr = unit(dr + xx * rk)
            rows = [[top + dr * L_ * t + xx * sx * wd * ws + nn * sz * wd * 0.52 * ws for sx, sz in ((1, 1), (-1, 1), (-1, -1), (1, -1))] for t, ws in ((-0.22, 0.84), (0.30, 1.0), (0.86, 0.98), (1.0, 0.80))]; M.loft(rows, bone, sh(mixc(BNT, hexc(0xb89a5a), R.uniform(0.0, 0.45)), R.uniform(0.96, 1.06)), hard=[1] * 4, mat=BONE, bev=0.08, ends=('open', 'round'), rad=[wd * 0.2] * 4, rigid=True, tag='tooth' if k_ == 0 else 'tooth_l', lit=0.35)
    if lights:      # two embers at the back of the holes
        for s in (-1, 1):
            e = p(s * ex * 0.97, ey - 0.02, 0.56); rr_ = 0.118 * m * big; i0 = len(M.P); M.lathe([(0, rr_), (rr_ * 0.5, rr_ * 0.87), (rr_ * 0.87, rr_ * 0.5), (rr_, 0), (rr_ * 0.87, -rr_ * 0.5), (0, -rr_)], e, bone, lambda q, n, t, e=e: mixc(V(light), V(core), sstep(0.55, 0.05, float(np.linalg.norm((V(q) - e)[:2])) / rr_)), axis=(s * 0.08, 0, 1), ahead=(0, 1, 0), seg=9, mat=EYE, tag='ember', lit=1.0); M.glow.update(range(i0, len(M.P)))
    M.hp = p; M.hr = m; M.jawf = J; M.jnt['Head'] = [[cx, float(p(0, hy, 0)[1]), float(p(0, 0, hz)[2])], [cx, float(p(0, -0.9, 0)[1]), float(p(0, 0, 0.5)[2])]]; return p

# ------------------------------------------------------------------------------------------------ the trunk
def spine(M, pts, r, bone='Body', col=None, n=8, spikes=True, back=(0, 0, -1)):
    """the backbone: a knot for every vertebra, and a spur on each that shows from the side"""
    col = bpaint(M, 2) if col is None else col; A = Axis([V(q) for q in pts], [r] * len(pts)); m0 = len(M.src); k = 2 * n + 1; P_ = [A.out.__self__.C[int(round(i / (k - 1) * (A.n - 1)))] for i in range(k)]; M.strand(P_, [(r * (1.16 if i % 2 else 0.80), r * (1.08 if i % 2 else 0.76)) for i in range(k)], bone, col, sec=ngon(7), n=k, mat=GSKIN, ends=('round', 'round'), tag='vert', lit=0.35); soft_(M, m0, 0.25)
    if spikes:
        for i in range(1, k, 2): q = P_[i]; d = unit(V(back) + V(0, -0.35, 0)); m0 = len(M.src); M.strand([q + d * r * 0.5, q + d * r * 1.5, q + d * r * 2.15], [(r * 0.42, r * 0.50), (r * 0.34, r * 0.40), (r * 0.12, r * 0.14)], bone, col, sec=ngon(5), n=3, mat=GSKIN, up=(1, 0, 0), ends=('round', 'round'), tag='vert'); soft_(M, m0, 0.15)
    return A
def ribs(M, A, t0, t1, w, d, n=4, r=2.3, zf=None, bone='Body', col=None, drop=5.0, prof=(0.74, 0.94, 1.0, 0.92, 0.80), stern=True, broken=(), wide=1.0):
    """n pairs of ribs off the backbone A between t0 (the lowest) and t1: out from the back, round and down to the breastbone. w, d: half the width, how far forward. broken: (pair, side) that end half way"""
    col = bpaint(M, 0) if col is None else col; tips = []
    for i in range(n):
        u = i / max(1, n - 1); t = lerp(t0, t1, u); o = A.C[int(t * (A.n - 1))]; k = float(np.interp(u, np.linspace(0, 1, len(prof)), prof[::-1] if False else prof)); W, D = w * k, d * (0.86 + 0.14 * k); dr = drop * (1.0 + 0.25 * (1 - u)); rr = r * (1.0 if u > 0.2 else 0.92)
        for s in (-1, 1):
            pts = [o + V(s * 1.0, 0, 0.5), o + V(s * W * 0.62, 1.2, -0.8), o + V(s * W * 0.98, -dr * 0.10, D * 0.34), o + V(s * W * 0.96, -dr * 0.46, D * 0.76), o + V(s * W * 0.56, -dr * 0.86, D * 1.02), o + V(s * W * 0.14, -dr, D * 1.07)]; R_ = [(rr * 0.9, rr * 0.85), (rr, rr * 0.90), (rr * 0.90, rr * 1.12), (rr * 0.88, rr * 1.18), (rr * 0.88, rr * 1.10), (rr * 0.95, rr * 0.95)]; N_ = 13
            if (i, s) in broken: pts, R_, N_ = pts[:4], R_[:3] + [(rr * 0.55, rr * 0.6)], 8
            else: tips.append((i, s, pts[-1]))
            m0 = len(M.src); M.strand(pts, [(a, b * wide) for a, b in R_], bone, col, sec=ngon(6, 30), n=N_, mat=GSKIN, up=lambda q, t, o=o: unit(V(q) - o - V(0, float(q[1]) - o[1], D * 0.45)), ends=('round', 'round'), tag='rib', lit=0.30, bev=0.1); soft_(M, m0, 0.10)
    if stern and tips:
        ys = [q[2][1] for q in tips]; zs = [q[2][2] for q in tips]; hi, lo = max(ys), min(ys); zt, zb = zs[int(np.argmax(ys))], zs[int(np.argmin(ys))]; m0 = len(M.src); M.strand([(0, hi + r * 1.6, zt - r * 0.2), (0, lerp(hi, lo, 0.35), lerp(zt, zb, 0.35) + r * 0.3), (0, lerp(hi, lo, 0.8), lerp(zt, zb, 0.8) + r * 0.2), (0, lo - r * 1.3, zb - r * 0.5)], [(r * 2.0, r * 0.95), (r * 1.55, r * 0.95), (r * 1.70, r * 0.95), (r * 0.8, r * 0.7)], bone, col, sec=ngon(8), n=8, mat=GSKIN, up=(0, 0, 1), ends=('round', 'round'), tag='sternum', lit=0.3); soft_(M, m0, 0.22)
def girdle_(M, sho, top, back, r, bone='Body', col=None, blade=True):
    """collar bones and shoulder blades. sho: the left shoulder (x > 0); top: where the collar bones meet; back: a place on the backbone"""
    col = bpaint(M, 0) if col is None else col; sho, top, back = V(sho), V(top), V(back)
    for s in (-1, 1):
        S = V(s * sho[0], sho[1], sho[2]); m0 = len(M.src); M.strand([top + V(s * r * 0.5, 0, 0), lerp(top, S, 0.5) + V(0, r * 0.9, r * 1.1), S], [r * 1.0, r * 0.85, r * 1.15], bone, col, sec=ngon(6), n=7, mat=GSKIN, up=(0, 1, 0), ends=('round', 'round'), tag='yoke', lit=0.3); soft_(M, m0, 0.25)
        if blade:
            q = [S + V(-s * r * 0.2, r * 0.4, -r * 0.6), S + V(-s * sho[0] * 0.42, r * 1.0, back[2] - S[2] - r * 0.6), V(s * sho[0] * 0.38, back[1] - r * 4.6, back[2] - r * 0.9), V(s * sho[0] * 0.80, S[1] - r * 3.0, back[2] + r * 0.4)]; m0 = len(M.src); n_ = unit(V(s * 0.45, 0.10, -1)); M.hull(None if False else sum(q) / 4, 1.0, bone, col, pts=[a + n_ * k * r * 0.55 for a in q for k in (-1, 1)], k=8, mat=GSKIN, tag='yoke', bev=0.08); soft_(M, m0, 0.35)
def hips(M, c, w, h, d, bone='Body', col=None):
    """the pelvis: two wings, a bar in front, a hole on each side"""
    col = bpaint(M, 0) if col is None else col; c = V(c)
    for s in (-1, 1):
        m0 = len(M.src); M.strand([c + V(s * w * 0.10, h * 0.25, -d * 0.75), c + V(s * w * 0.62, h * 0.78, -d * 0.42), c + V(s * w * 0.98, h * 0.55, d * 0.10), c + V(s * w * 0.86, -h * 0.02, d * 0.52), c + V(s * w * 0.40, -h * 0.42, d * 0.78), c + V(s * w * 0.04, -h * 0.46, d * 0.80)], [(h * 0.20, h * 0.34), (h * 0.20, h * 0.46), (h * 0.20, h * 0.44), (h * 0.24, h * 0.30), (h * 0.20, h * 0.22), (h * 0.18, h * 0.20)], bone, col, sec=ngon(7), n=12, mat=GSKIN, up=lambda q, t, s=s: unit(V(s * 0.7, 0.9, 0.2)), ends=('round', 'round'), tag='pelvis', lit=0.3); soft_(M, m0, 0.45)
    m0 = len(M.src); M.strand([c + V(0, h * 0.60, -d * 0.80), c + V(0, h * 0.10, -d * 0.95), c + V(0, -h * 0.55, -d * 0.60)], [(w * 0.34, h * 0.30), (w * 0.28, h * 0.26), (w * 0.09, h * 0.12)], bone, col, sec=ngon(7), n=6, mat=GSKIN, up=(0, 0, 1), ends=('round', 'round'), tag='pelvis', lit=0.3); soft_(M, m0, 0.45)

# ------------------------------------------------------------------------------------------------ limbs
def bleg(M, s, hip, knee, ank, r, foot=(22, 12, 7), toes=3, col=None, turn=0.20, bone=None, ka=1.4, shoe=False, twin=True):
    """a leg of bones. foot: how long, wide, high"""
    X = lambda q: V(q[0] * s, q[1], q[2]); bone = bone or ('LegFront' if s > 0 else 'LegBack'); a, k, b = X(hip), X(knee), X(ank); M.part(bone, a, [[float(x) for x in k], [float(x) for x in b]]); col = bpaint(M, 0, 0.55, 0.0, 26.0) if col is None else col
    shaft(M, a, lerp(k, a, 0.06), r, bone, col, ka=ka * 0.95, kb=1.28, tag='leg', twin=(False, True)); shaft(M, lerp(k, b, 0.05), b, r * 0.92, bone, col, ka=1.20, kb=1.10, tag='leg', twin=(False, True))
    bk = -1 if knee[2] > (hip[2] + ank[2]) / 2 else 1; m0 = len(M.src); M.hull(k + V(0, 0, -bk * r * 1.15), (r * 0.72, r * 0.80, r * 0.46), bone, col, k=14, jit=0.05, mat=GSKIN, tag='knee', bev=0.1); soft_(M, m0, 0.4)      # the kneecap
    if twin: m0 = len(M.src); o = V(s * r * 1.15, 0, bk * r * 0.3); M.strand([lerp(k, b, 0.13) + o * 0.9, lerp(k, b, 0.5) + o * 1.15, lerp(k, b, 0.95) + o * 0.85], [r * 0.46, r * 0.36, r * 0.48], bone, col, sec=ngon(5), n=5, mat=GSKIN, ends=('round', 'round'), tag='leg', lit=0.3); soft_(M, m0, 0.06)
    if not shoe:
        L, W, Hh = foot; f = unit(V(s * turn, 0, 1)); x = cross((0, 1, 0), f); g = V(b[0], 0.5, b[2]); m0 = len(M.src); M.strand([g - f * L * 0.30 + V(0, Hh * 0.42, 0), g - f * L * 0.04 + V(0, Hh * 0.70, 0), g + f * L * 0.24 + V(0, Hh * 0.50, 0), g + f * L * 0.42 + V(0, Hh * 0.36, 0)], [(W * 0.30, Hh * 0.44), (W * 0.34, Hh * 0.56), (W * 0.42, Hh * 0.44), (W * 0.44, Hh * 0.32)], bone, col, sec=ngon(8), n=8, mat=GSKIN, up=(0, 1, 0), ends=('round', 'round'), tag='foot', lit=0.3); soft_(M, m0, 0.45)
        for i in range(toes):
            t = (i / (toes - 1) * 2 - 1) if toes > 1 else 0; dd = unit(f + x * t * 0.30); o = g + f * L * 0.38 + x * t * W * 0.36 + V(0, Hh * 0.34, 0); q = W * 0.50 / toes; l = L * 0.42 * (1 - 0.14 * abs(t)); m0 = len(M.src); M.strand([o, o + dd * l * 0.42 + V(0, q * 0.50, 0), o + dd * l * 0.58 + V(0, q * 0.5, 0), o + dd * l - V(0, Hh * 0.10, 0)], [(q * 0.84, q * 0.74), (q * 0.72, q * 0.66), (q * 1.06, q * 0.94), (q * 0.84, q * 0.70)], bone, col, sec=ngon(6), n=7, mat=GSKIN, up=(0, 1, 0), ends=('round', 'round'), rigid=True, tag='toe'); soft_(M, m0, 0.03)
    return a, k, b
def barm(M, s, sho, elb, wri, r, hand='fist', haft=None, aim=None, curl=None, hs=1.0, fingers=3, col=None, bone=None, fl=1.0, twin=True):
    """an arm of bones; its hand as with arm() in folk.py: fist (round what it holds, along haft) or open (curl: where the palm looks)"""
    X = lambda q: V(q[0] * s, q[1], q[2]); bone = bone or ('ArmFront' if s > 0 else 'ArmBack'); a, e, w = X(sho), X(elb), X(wri); M.part(bone, a, [[float(x) for x in e], [float(x) for x in w]]); col = bpaint(M, 0) if col is None else col
    shaft(M, a, lerp(e, a, 0.05), r, bone, col, ka=1.45, kb=1.22, tag='arm', twin=(False, True)); shaft(M, lerp(e, w, 0.04), w, r * 0.88, bone, col, ka=1.15, kb=1.05, tag='arm', twin=(False, True))
    if twin: d = unit(w - e); o = flat(unit(e * 2 - a - w), d) * r * 1.05; m0 = len(M.src); M.strand([lerp(e, w, 0.02) + o * 0.9, lerp(e, w, 0.5) + o * 1.2, lerp(e, w, 0.94) + o * 0.8], [r * 0.52, r * 0.38, r * 0.46], bone, col, sec=ngon(5), n=5, mat=GSKIN, ends=('round', 'round'), tag='arm', lit=0.3); soft_(M, m0, 0.06)
    aim = unit(X(aim)) if aim is not None else unit(w - e); pr = r * 1.12 * hs
    def fing(P_, q, tag='finger'):      # a finger: a knot at every joint
        m0 = len(M.src); n = len(P_); pts, R_ = [], []
        for i in range(n):
            pts.append(P_[i]); R_.append(q * (1.14 if 0 < i < n - 1 else 0.92 if i == 0 else 0.76))
            if i < n - 1: pts.append(lerp(P_[i], P_[i + 1], 0.5)); R_.append(q * 0.72)
        M.strand(pts, R_, bone, col, sec=H6, n=len(pts) * 2 - 1, mat=GSKIN, up=(0.1, 1, 0.1), ends=('round', 'round'), tag=tag, lit=0.35, bev=0.08); soft_(M, m0, 0.01)
    if hand == 'fist':
        hx = unit(X(haft)) if haft is not None else V(0, 0, 1); hx = unit(hx - aim * float(hx @ aim) * 0.6); c = w + aim * pr * 1.25; sd = unit(cross(hx, aim)); sd = sd if sd[0] * s > 0 else -sd; rh = pr * 0.40; M.grip = (c, hx, sd, rh); m0 = len(M.src); M.hull(c + sd * pr * 0.50 - aim * pr * 0.42, (pr * 0.36, pr * 0.62, pr * 0.78), bone, col, axes=(sd, aim, hx), k=16, mat=GSKIN, tag='palm', bev=0.10, sq=0.86); soft_(M, m0, 0.3); nf = fingers; fr = pr * 0.78 / nf * 0.72
        for i in range(nf): z = ((i + 0.5) / nf * 2 - 1) * pr * 0.84; o2 = c + hx * z; fing([o2 - hx * z * 0.25 + sd * rh * 1.9 - aim * rh * 1.1, o2 + sd * rh * 2.15 + aim * rh * 1.0, o2 + sd * rh * 0.2 + aim * rh * 2.15, o2 - sd * rh * 1.5 + aim * rh * 1.1, o2 - sd * rh * 1.45 - aim * rh * 0.5], fr)
        z0 = c + hx * pr * 0.72; fing([c + sd * pr * 0.40 - aim * pr * 0.55 + hx * pr * 0.5, z0 - sd * rh * 0.4 - aim * rh * 1.9, z0 - sd * rh * 1.85 - aim * rh * 0.3, z0 - sd * rh * 1.5 + aim * rh * 1.1], fr * 1.08, 'thumb')
    else:
        cu = X(curl) if curl is not None else V(0, 0, 0.6); cf = cu - aim * float(cu @ aim); bk = unit(-cf) if np.linalg.norm(cf) > 0.05 else V(0, 0, -1); sd = unit(cross(aim, bk)); c = w + aim * pr * 0.85; M.grip = (c, aim, bk, pr); m0 = len(M.src); M.hull(c, (pr * 0.84, pr * 0.80, pr * 0.34), bone, col, axes=(sd, aim, bk), k=16, mat=GSKIN, tag='palm', bev=0.10, sq=0.88); soft_(M, m0, 0.3); fr = pr * 0.235; FL = pr * 2.0 * fl
        def fg(b0, d, l, q, tag='finger'): d = unit(d); m1 = b0 + d * l * 0.42; d2 = unit(d + unit(cu) * 0.75); m2 = m1 + d2 * l * 0.33; fing([b0 - d * q * 0.6, m1, m2, m2 + unit(d2 + unit(cu) * 0.7) * l * 0.30], q, tag)
        for i in range(fingers): t = (i / (fingers - 1) * 2 - 1) if fingers > 1 else 0; fg(c + aim * pr * 0.62 + sd * t * pr * 0.62, aim + sd * t * 0.36, FL * (1 - 0.12 * abs(t)), fr)
        ts = -1 if sd[0] * s > 0 else 1; fg(c + sd * ts * pr * 0.66 - aim * pr * 0.10 - bk * pr * 0.1, aim * 0.60 + sd * ts * 0.95 - bk * 0.3, FL * 0.72, fr * 1.14, 'thumb')
    return a, e, w

# ------------------------------------------------------------------------------------------------ wax and flames
def candle(M, c, r, L, bone, up=(0, 1, 0), col=WAX, lit=True, drips=3, fs=1.0, cols=EMB, tag='wax', drool=0.55):
    """a candle with what has run down it, and its flame (returns where the flame sits)"""
    c, u = V(c), unit(V(up)); x = flat(V(1, 0.05, 0.1), u); z = cross(x, u); R = M.rr; top = c + u * L; hp = lambda q, n, t: mixc(mixc(sh(col, 0.92), WAXL, sstep(0.3, 1.0, float((V(q) - c) @ u) / max(L, 1e-3))), hexc(0xffc070), 0.35 * sstep(0.55, 1.05, float((V(q) - c) @ u) / max(L, 1e-3)) * (1 if lit else 0))
    M.strand([c - u * r * 0.3, c + u * L * 0.5, top - u * r * 0.1, top + u * r * 0.12], [(r * 1.12, r * 1.12), (r, r), (r * 1.04, r * 1.04), (r * 0.80, r * 0.80)], bone, hp, sec=ngon(8), n=6, mat=PLAIN, up=tuple(x), ends=('open', 'round'), bev=0.1, rigid=True, tag=tag, lit=0.4)
    for i in range(drips): a = (i + R.uniform(-0.2, 0.2)) / max(1, drips) * TAU + 0.5; d = x * math.cos(a) + z * math.sin(a); l = L * R.uniform(0.35, 0.9) * drool * 1.4; q = r * R.uniform(0.26, 0.36); M.strand([top + d * r * 0.72 + u * r * 0.06, top + d * r * 1.04 - u * l * 0.45, top + d * r * 1.08 - u * l], [(q * 0.8, q * 0.6), (q * 0.9, q * 0.8), (q * 1.25, q * 1.15)], bone, hp, sec=H6, n=5, mat=PLAIN, up=tuple(d), ends=('round', 'round'), bev=0.08, rigid=True, tag=tag, lit=0.4)
    w0 = top + u * r * 0.1; M.strand([w0, w0 + u * r * 0.55 + x * r * 0.08], [r * 0.10, r * 0.09], bone, DEEP, sec=ngon(4), n=2, mat=PLAIN, bev=0, rigid=True, tag='line')
    f0 = w0 + u * r * 0.45
    if lit: fire(M, f0, r * 1.05 * fs, bone, cols, up=up)
    return f0
def fire(M, c, s, bone, cols=EMB, up=(0, 1, 0), tongues=4):
    """one flame: a drop that stands on its thick end, a paler one in it, and a few tongues. It glows by itself, and where it is its colour can be changed in the game (M.soul)"""
    c, u = V(c), unit(V(up)); x = flat(V(1, 0.05, 0.1), u); z = cross(x, u); i0 = len(M.P); R = M.rr
    M.lathe([(0.01, -s * 0.10), (s * 0.44, s * 0.16), (s * 0.60, s * 0.58), (s * 0.50, s * 1.05), (s * 0.28, s * 1.60), (s * 0.10, s * 2.10), (0, s * 2.45)], c, bone, lambda q, n, t: mixc(V(cols[1]), V(cols[0]), sstep(0.2, 1.0, float((V(q) - c) @ u) / (s * 2.3))), axis=tuple(u), ahead=tuple(z), seg=7, mat=PLAIN, tag='flame', lit=1.0, wav=0.06)
    for i in range(tongues): a = i / tongues * TAU + 0.6; d = x * math.cos(a) + z * math.sin(a); l = s * R.uniform(1.2, 1.9); M.strand([c + d * s * 0.34 + u * s * 0.2, c + d * s * 0.66 + u * l * 0.55, c + d * s * 0.46 + u * l], [(s * 0.22, s * 0.12), (s * 0.22, s * 0.12), (0.05, 0.05)], bone, V(cols[0]), sec=ngon(4), n=4, mat=PLAIN, up=tuple(d), bev=0, rigid=True, ends=('open', 'point'), tag='flame', lit=1.0)
    M.glow.update(range(i0, len(M.P))); M.__dict__.setdefault('soul', set()).update(range(i0, len(M.P)))

# ------------------------------------------------------------------------------------------------ what they carry and wear
RUST = lambda q, n=None, t=None: mixc(hexc(0x8a8680), hexc(0x8a5230), 0.45 if math.sin(q[1] * 0.7 + q[2] * 0.9) > 0.5 else 0.0)
def sickle(M, c, hx, bone, L=27, R_=23.0, w=1.0, t1=2.35):
    """held at c along hx: a grip of wood, and a blade bent like the new moon, rusty"""
    c, hx = V(c), unit(V(hx)); pole(M, c - hx * L * 0.41, c + hx * L * 0.59, 1.55 * w, bone, WOODD, k=6, n=5, bend=0.03); ring_(M, c + hx * L * 0.55, hx, 1.9 * w, (0.5 * w, 1.2 * w), bone, IROND, k=7); b0 = c + hx * L * 0.55; u = unit(flat(V(0, -0.35, 1.0), hx)); ar = [b0 + hx * (2 + R_ * math.sin(t)) + u * (-3 + (R_ + 2) * (1 - math.cos(t))) for t in np.linspace(0, t1, 9)]
    M.strand(ar, [(a * w, b * w) for a, b in [(1.0, 2.0), (1.0, 2.9), (0.95, 3.3), (0.9, 3.3), (0.85, 3.0), (0.8, 2.6), (0.7, 2.0), (0.5, 1.2), (0.1, 0.15)]], bone, RUST, sec=[(0, 1, 1), (70, 0.8, 1), (110, 0.8, 1), (180, 1, 1), (270, 1.0, 1)], n=17, mat=IRON, up=lambda q, t: unit(V(q) - (b0 + hx * 2 + u * (R_ - 1))), ends=('round', 'point'), rigid=True, tag='blade', bev=0.06)
def scarf(M, y, r, rz, z, col, tilt=-2.6, turns=2, ends=(), w=(2.7, 3.4), bone='Body'):
    """a strip of cloth wound round the neck, its ends hanging"""
    for i in range(turns): R_ = r + 1.6 * i; M.strand([(math.sin(a) * R_, y - 4.8 * i + math.cos(a) * (tilt - 0.6 * i) + 0.8 * math.sin(a * 3 + 1.4 * i), z - 0.2 * i + math.cos(a) * (rz + 1.6 * i)) for a in [j / 14 * TAU for j in range(14)]], (w[0], w[1] * (1 - 0.06 * i)), bone, sh(col, 1.0 - 0.1 * i), sec=ngon(7), n=21, close=True, up=(0, 1, 0), mat=CLOTH, tag='scarf', bev=0.08, lit=0.25)
    M.sew('scarf', ('scarf',), tris=(900, 300), soft=0.6, n=60)
    for i, (at, d, L, wd, out) in enumerate(ends): M.strip(at, d, L, wd, bone, sh(col, 1.0 - 0.08 * i), out, n=5, wave=0.5 + 0.2 * i, rag=0.14)

def dogskull(M, c, L, w, h, gape=0.30, light=EMB[0], core=EMB[1], col=None, bone='Head', pitch=0.0):
    """a dog's skull in one piece with its jaw: a low brow, a long muzzle, fangs. c: where the head sits on the neck, L: how long it is from there to the nose"""
    c = V(c); col = bpaint(M, 0) if col is None else col; cp, sp = math.cos(pitch), math.sin(pitch); p = lambda x, y, z: c + V(x * w, y * h * cp + z * L * sp, z * L * cp - y * h * sp); N = 12; import folk_face as ff; m = (w + h) / 2
    hy, hz = -0.30, 0.12; cg, sg = math.cos(gape), math.sin(gape)
    def J(x, y, z): dy, dz = (y - hy) * h, (z - hz) * L; return p(x, hy + (dy * cg - dz * sg) / h, hz + (dz * cg + dy * sg) / L)
    def rg(z, W, yt, yb, f=p): o = []; yc, hh = (yt + yb) / 2, (yt - yb) / 2; [o.append(f(math.copysign(abs(math.sin(a)) ** 0.84, math.sin(a)) * W, yc + math.copysign(abs(math.cos(a)) ** 0.82, math.cos(a)) * hh, z)) for a in [j / N * TAU for j in range(N)]]; return o
    M.loft([rg(*q) for q in ((-0.16, 0.44, 0.50, -0.22), (-0.06, 0.78, 0.86, -0.34), (0.10, 0.96, 0.98, -0.34), (0.26, 0.92, 0.94, -0.30), (0.40, 0.74, 0.70, -0.26), (0.52, 0.52, 0.42, -0.26), (0.70, 0.42, 0.26, -0.27), (0.86, 0.38, 0.18, -0.28), (0.97, 0.34, 0.10, -0.26), (1.02, 0.22, 0.00, -0.22))], bone, col, hard=[1] * N, mat=GSKIN, bev=0.10, ends=('round', 'round'), rigid=True, tag='skull')
    for s in (-1, 1):
        M.strand([p(s * 0.14, 0.42, 0.52), p(s * 0.50, 0.68, 0.42), p(s * 0.84, 0.66, 0.27), p(s * 0.94, 0.40, 0.10)], [(0.14 * m, 0.14 * m), (0.19 * m, 0.20 * m), (0.17 * m, 0.18 * m), (0.08 * m, 0.10 * m)], bone, col, sec=ngon(7), n=8, mat=GSKIN, up=(0, 1, 0), ends=('round', 'round'), tag='brow', bev=0.1)
        M.strand([p(s * 0.56, -0.08, 0.54), p(s * 0.92, -0.06, 0.38), p(s * 1.10, 0.0, 0.18), p(s * 0.86, 0.10, 0.0)], [(0.15 * m, 0.14 * m), (0.17 * m, 0.13 * m), (0.15 * m, 0.11 * m), (0.10 * m, 0.10 * m)], bone, col, sec=ngon(7), n=8, mat=GSKIN, up=(0, 1, 0), ends=('round', 'round'), tag='zyg', bev=0.1)
    Q = [(0.74, -0.20, 0.06), (0.72, -0.56, 0.10), (0.56, -0.78, 0.34), (0.40, -0.72, 0.62), (0.24, -0.66, 0.88), (0, -0.64, 0.94)]; Q += [(-a, b, z) for a, b, z in Q[-2::-1]]; R_ = [(0.12 * m, 0.16 * m), (0.16 * m, 0.22 * m), (0.17 * m, 0.24 * m), (0.15 * m, 0.19 * m), (0.14 * m, 0.16 * m), (0.14 * m, 0.16 * m)]; R_ += R_[-2::-1]; M.strand([J(*q) for q in Q], R_, bone, col, sec=ngon(7), n=21, mat=GSKIN, up=(0, 1, 0.01), ends=('round', 'round'), tag='jaw', bev=0.1)
    M.loft([[J(x * k, y, z) for x, z in ((0.60, 0.20), (0.46, 0.50), (0.30, 0.84), (0, 0.92), (-0.30, 0.84), (-0.46, 0.50), (-0.60, 0.20))] for y, k in ((-0.86, 0.86), (-0.70, 1.0), (-0.58, 0.96))], bone, lambda q, n, t: sh(col(q, n), 0.9), hard=[1] * 7, mat=GSKIN, bev=0.1, ends=('round', 'open'), rigid=True, tag='jaw')
    dk = lambda q, n, t=None: DEEP
    for s in (-1, 1): out = unit(V(s * 0.74, 0.20, 0.64)); X = unit(cross((0, 1, 0), out)); M.cut_(*ff.egg(p(s * 0.80, 0.34, 0.38), (0.34 * m, 0.34 * m, 0.50 * m), (X, cross(out, X), out)), bone, dk, 'sock'); M.cut_(*ff.egg(p(s * 0.13, 0.02, 1.00), (0.11 * w, 0.14 * h, 0.07 * L)), bone, dk, 'sock')
    for s in (-1, 1):
        for i, (z, k) in enumerate(((0.95, 0.9), (0.86, 1.9), (0.74, 0.9), (0.64, 1.0), (0.54, 0.9))): x = float(np.interp(z, (0.5, 0.86, 1.0), (0.50, 0.36, 0.22))); a = p(s * x, -0.22, z); M.strand([a, a + V(s * 0.3, -0.16 * h * k, 0), a + V(s * 0.1, -0.32 * h * k, -0.1 * k)], [(0.085 * m * (1.25 if k > 1.5 else 1), 0.10 * m), (0.07 * m, 0.08 * m), (0.1, 0.1)], bone, BNT, sec=ngon(5), n=3, mat=BONE, up=(0, 0, 1), rigid=True, ends=('open', 'point'), tag='tooth', bev=0)
        for i, (z, k) in enumerate(((0.90, 0.8), (0.80, 1.5), (0.68, 0.8), (0.56, 0.9))): x = float(np.interp(z, (0.5, 0.86, 1.0), (0.46, 0.30, 0.20))); a = J(s * x, -0.56, z); u = unit(J(0, 1, 0.5) - J(0, 0, 0.5)); M.strand([a, a + u * 0.16 * h * k, a + u * 0.30 * h * k], [(0.08 * m, 0.09 * m), (0.065 * m, 0.07 * m), (0.1, 0.1)], bone, BNT, sec=ngon(5), n=3, mat=BONE, up=(0, 0, 1), rigid=True, ends=('open', 'point'), tag='tooth_l', bev=0)
        e = p(s * 0.66, 0.34, 0.345); rr_ = 0.15 * m; i0 = len(M.P); M.hull(e, rr_, bone, core, k=14, jit=0.02, mat=EYE, bev=0.02, tag='ember', lit=1.0); M.hull(e - V(s, 0, 0.8) * rr_ * 0.25, rr_ * 1.18, bone, light, k=14, jit=0.02, mat=EYE, bev=0.02, tag='ember', lit=1.0); M.glow.update(range(i0, len(M.P)))
    M.hp = p; M.hr = m; M.jnt['Head'] = [[float(c[0]), float(p(0, hy, 0)[1]), float(p(0, 0, hz)[2])], [float(c[0]), float(p(0, -0.9, 0)[1]), float(p(0, 0, 0.5)[2])]]; return p
def hribs(M, A, t0, t1, w, h, n=5, r=2.2, col=None, prof=(0.70, 0.94, 1.0, 0.92, 0.74), sweep=6.0, bone='Body', broken=()):
    """the ribs of one who goes on all fours: out from the back and down, to a keel. A: the backbone from hip to neck"""
    col = bpaint(M, 0) if col is None else col; tips = []
    for i in range(n):
        u = i / max(1, n - 1); o = A.C[int(lerp(t0, t1, u) * (A.n - 1))]; k = float(np.interp(u, np.linspace(0, 1, len(prof)), prof)); W, H = w * k, h * (0.55 + 0.45 * k)
        for s in (-1, 1):
            pts = [o + V(s, -0.5, 0), o + V(s * W * 0.70, -H * 0.10, -sweep * 0.1), o + V(s * W, -H * 0.42, -sweep * 0.35), o + V(s * W * 0.80, -H * 0.80, -sweep * 0.2), o + V(s * W * 0.20, -H, sweep * 0.2)]; R_ = [(r * 0.9, r * 0.9), (r, r), (r * 0.95, r * 1.15), (r * 0.9, r * 1.1), (r, r)]; N_ = 12
            if (i, s) in broken: pts, R_, N_ = pts[:4], R_[:3] + [(r * 0.5, r * 0.5)], 8
            else: tips.append(pts[-1])
            m0 = len(M.src); M.strand(pts, R_, bone, col, sec=ngon(6, 30), n=N_, mat=GSKIN, up=lambda q, t, o=o: unit(V(float(q[0]) - o[0], float(q[1]) - o[1] + H * 0.5, 1e-3)), ends=('round', 'round'), tag='rib', lit=0.3, bev=0.1); soft_(M, m0, 0.10)
    tips.sort(key=lambda q: q[2]); m0 = len(M.src); a, b = tips[0] * V(0, 1, 1), tips[-1] * V(0, 1, 1); M.strand([a, lerp(a, b, 0.5) - V(0, r * 0.6, 0), b + V(0, r * 0.6, r)], [(r * 0.9, r * 0.9), (r * 1.5, r * 1.0), (r * 1.7, r * 1.1)], bone, col, sec=ngon(7), n=7, mat=GSKIN, up=(0, 1, 0), ends=('round', 'round'), tag='sternum', lit=0.3); soft_(M, m0, 0.2)
