# Old Clatter (level 35, the Behemoth of the sea chapter): a hermit crab as wide as a house front, who changes his house. This is what lives in it: a red shell, a face with a white
# moustache and white brows, eyes on stalks, one claw as big as a cart and a small one, and a soft pink back that nobody is supposed to see. He is as old as he looks.
# Two bodies, because he has more joints than one of the folk may have (23): Clatter (all but his legs) and ClatterLegs. Half his size in the game.  python3 sea_clatter.py [body|legs]
#   Clatter:  Hip the shell and the face   Chest, Head, Jaw his soft back, from the shell to its hook   EarF, EarB the eyestalks (left, right)   ArmF1 2 3 LegF1 the big claw (his right): upper arm, forearm, hand, finger
#             ArmB1 2 3 LegF2 the small one   LegF3, LegB1 the two halves of his moustache   LegB2, LegB3 the plates his mouth shuts with   Tail, Prop the roots of his feelers   Rag, Cape his brows
#   ClatterLegs:  ArmF front left, ArmB front right, LegF back left, LegB back right, three bones each
import sys
from sea_kit import *
from folk_face import _c_loft
W0 = fw.weights; fw.weights = lambda H, b, n=70, slow=None: W0(H, b, n=22, slow=None)      # (armor: a joint is short)
SH_, SHD_, SHL_, CREAM_, TEAL_, TEALD_, TIP_ = hexc(0xc64c28), hexc(0x842a20), hexc(0xe88a46), hexc(0xf3dcb0), hexc(0x2c6d86), hexc(0x1b4058), hexc(0x33232e); PINK_, PINKD_, LILAC_ = hexc(0xf0a898), hexc(0xd47e7c), hexc(0xb87a9a); WHITE_ = hexc(0xf4efe2)
class Crab(Folk):
    def __init__(self, *a, **k): self.cur = 'Hip'; self.bn = {}; super().__init__(*a, **k); self.boneof = {'Body': lambda p, t: t[2:] if t.startswith('b:') else 'Hip'}; self.spread = {'Arm': 0.0, 'Leg': 0.0}; self.nodye = True; self.nohem = True
    def solid(self, V_, F_, bone, col, tag, mat): super().solid(V_, F_, bone, col, tag, mat); self.bn[self.n - 1] = self.cur
    def bone_of(self, q, p):
        if q.get('share'): return q['share'](V(p))
        t = q.get('tag', '')
        if t.startswith('b:'): return t[2:]
        b = self.bn.get(q.get('pid'), 'Hip'); return b(V(p)) if callable(b) else b
    @property
    def tg(self): return 'b:' + (self.cur if isinstance(self.cur, str) else 'Hip')
HASH = lambda c, s: np.modf(np.abs(np.sin(c @ np.array([127.1, 311.7, 74.7]) + s) * 43758.5453))[0]; CELLS = np.array([(x, y, z) for x in (-1, 0, 1) for y in (-1, 0, 1) for z in (-1, 0, 1)], float)
def dots(q, s, r, seed=0.0):
    """round spots, one to a cell of size s, not every cell has one: 0 outside, 1 in the middle of one. r: how big, a share of s"""
    g = V(q) / s; c = np.floor(g) + CELLS; o = np.stack([HASH(c, seed), HASH(c, seed + 1.7), HASH(c, seed + 3.1)], 1) * 0.6 + 0.2; rr = r * (0.45 + 0.75 * HASH(c, seed + 5.3)) * (HASH(c, seed + 7.7) > 0.30); d = np.linalg.norm(c + o - g, axis=1); k = np.where(rr > 0.02, d / np.maximum(rr, 1e-3), 9); return sstep(1.0, 0.72, float(k.min()))
KW = dict(mat=GSKIN, rigid=True, lit=0.3)
def spike(M, b, d, L, r, col=None, base=None): b, d = V(b), unit(V(d)); base = SH_ if base is None else base; col = CREAM_ if col is None else col; return M.strand([b - d * r * 0.8, b + d * L * 0.35, b + d * L * 0.75, b + d * L], [(r * 1.15, r * 1.15), (r * 0.80, r * 0.80), (r * 0.42, r * 0.42), (r * 0.06, r * 0.06)], 'Body', lambda q, n, t: mixc(base, col, sstep(0.15, 0.75, float((V(q) - b) @ d) / L)), sec=ngon(7), n=7, up=(0.1, 0.2, 1), ends=('round', 'round'), tag='horn', **KW)

def body():
    M = Crab('clatter', 250, grain=1.5, seed=35, skin=SH_); also(M, 'mand'); M.pale = CREAM_; M.dark = SHD_; M.part('Body', (0, 110, 0)); M.part('Head', (0, 110, 96))
    def shell(q, n, t=None):
        q = V(q); y = q[1]; c = mixc(SHL_, SH_, sstep(84, 122, y)); c = mixc(c, SHD_, 0.80 * sstep(122, 166, y - 0.10 * q[2])); w = math.sin(q[0] * 0.045 + 1.3) * math.sin(q[2] * 0.052 + 0.4) + 0.5 * math.sin(q[2] * 0.11 + q[0] * 0.05); c = sh(c, 1 + 0.10 * w); c = mixc(c, CREAM_, 0.72 * dots(q, 21, 0.21) * sstep(96, 122, y)); return mixc(c, CREAM_, 0.86 * sstep(-0.05, -0.62, float(n[1])) * sstep(118, 96, y))
    def face(q, n, t=None): q = V(q); c = mixc(SHL_, SH_, 0.55 * sstep(86, 122, q[1])); c = mixc(c, CREAM_, 0.75 * sstep(78, 58, q[1]) + 0.18 * sstep(30, 0, abs(q[0]))); return mixc(c, SHD_, 0.45 * dots(q, 13, 0.20, 4.0))
    # ---- the shell: broad in front, lower behind, a brow in front like the peak of a cap
    M.cur = 'Hip'; RG = [(60, 12, 24, 26, 0), (61.5, 12, 56, 60, 0), (66, 12, 80, 86, 0), (74, 10, 97, 103, 0), (84, 8, 107, 114, 0), (102, 4, 115, 121, 0), (118, 0, 113, 119, 0), (133, -4, 103, 110, 0), (147, -9, 86, 94, 0), (158, -14, 62, 70, 0), (165, -18, 34, 40, 0)]; M.trunk(RG, k=28, paint=shell, sq=0.90)
    rim = [(math.sin(a) * 113, 121 + 13 * math.cos(a) ** 2, 4 + math.cos(a) * 126) for a in np.linspace(-1.75, 1.75, 11)]; M.strand(rim, [(7, 7)] + [(12, 11), (14, 13), (15, 14), (16, 15), (17, 15), (16, 15), (15, 14), (14, 13), (12, 11)] + [(7, 7)], 'Body', shell, sec=ngon(10), n=34, up=(0, 1, 0), ends=('round', 'round'), tag='rim', **KW)
    for s in (-1, 1):
        for a, L in ((0.30, 17), (0.62, 20), (0.95, 23), (1.28, 25), (1.62, 22)): d = V(s * math.sin(a), 0.42, math.cos(a)); spike(M, (s * math.sin(a) * 118, 126 + 12 * math.cos(a) ** 2, 4 + math.cos(a) * 132), d, L, 7.5)
    spike(M, (0, 136, 134), (0, 0.5, 1), 22, 9)
    # ridges and knobs over it: a fold from side to side behind the eyes, two that run back
    for P_, r in (([(-96, 134, 8), (-62, 154, 34), (-24, 164, 42), (24, 164, 42), (62, 154, 34), (96, 134, 8)], 8), ([(-30, 166, 30), (-34, 170, -10), (-28, 166, -52), (-20, 150, -88)], 6.5), ([(30, 166, 30), (34, 170, -10), (28, 166, -52), (20, 150, -88)], 6.5)): Q = M.lay([(x, 260, z) for x, y, z in P_], -2.5, frm=(0, 1, 0), far=260); M.strand(Q, [(r * 0.5, r * 0.4)] + [(r, r * 0.75)] * (len(Q) - 2) + [(r * 0.5, r * 0.4)], 'Body', shell, sec=ngon(8), n=20, up=(0, 1, 0), ends=('round', 'round'), tag='ridge', **KW)
    for i in range(46):
        a, z = M.rr.uniform(-1, 1) * 94, M.rr.uniform(-92, 86); h = M.lay([(a, 300, z)], -1.5, frm=(0, 1, 0), far=300)[0]
        if 112 < h[1] < 200: r = M.rr.uniform(3.6, 8.0); M.hull(h, (r, r * 0.8, r), 'Body', shell, k=14, jit=0.05, mat=GSKIN, tag='bump', bev=0)
    # ---- the face under it
    M.hull((0, 95, 104), (66, 35, 33), 'Head', face, k=40, jit=0.02, mat=GSKIN, tag='skull', bev=0.05); [M.hull((s * 50, 94, 96), (30, 28, 26), 'Head', face, k=26, jit=0.03, mat=GSKIN, tag='cheek', bev=0.05) for s in (-1, 1)]; M.hull((0, 66, 98), (44, 15, 26), 'Head', face, k=26, jit=0.03, mat=GSKIN, tag='cheek', bev=0.05)
    G = [[(math.cos(a) * w, yc + math.sin(a) * h, z) for a in [i / 18 * TAU for i in range(18)]] for z, w, h, yc in ((152, 31, 19, 82), (134, 31, 20, 82), (118, 28, 18, 83), (98, 20, 12, 85), (80, 6, 4, 86))]; M.cut_(*_c_loft(np.array(G)), 'Head', lambda q, n, t=None: mixc(hexc(0x240a12), hexc(0x9a3f3c), sstep(92, 134, float(q[2]))), 'cavity', lambda q: {'Hip': 1.0})
    # its lips: a soft ring round it
    M.strand([(math.cos(a) * 34, 82 + math.sin(a) * 22, 133 - 6 * math.cos(a) ** 2) for a in [i / 16 * TAU for i in range(16)]], (4.6, 4.2), 'Head', mixc(SH_, hexc(0x7a2c30), 0.5), sec=ngon(8), n=33, close=True, up=(0, 0, 1), tag='lip', **KW)
    # the plates it shuts with: sideways, like shutters
    for s, b in ((1, 'LegB2'), (-1, 'LegB3')): M.cur = b; E = [(28, 98), (12, 99), (3, 94), (7, 90), (2, 86), (6.5, 82), (2, 78), (7, 74), (3, 69), (12, 65), (27, 67), (31, 82)]; M.shard([(s * x, y, 128 - 0.10 * x) for x, y in (E if s > 0 else E[::-1])], (0, 0, 1), 6.0, 'Head', lambda q, n, t: mixc(CREAM_, hexc(0xb07a4a), sstep(10, 30, abs(float(q[0])))), dome=4.0, mat=BONE, tag=M.tg, back=True)
    # his moustache: two feelers thick as an arm, and what hangs from them
    for s, b in ((1, 'LegF3'), (-1, 'LegB1')):
        M.cur = b; P_ = [V(s * 8, 108, 134), V(s * 24, 111, 152), V(s * 46, 101, 157), V(s * 64, 82, 151), V(s * 68, 64, 142)]; M.strand(P_, [(8, 8), (10.5, 10), (10, 9.5), (8, 7.5), (4, 4)], 'Head', face, sec=ngon(9), n=17, up=(0, 0, 1), ends=('round', 'round'), tag='horn', **KW)
        C_, _, _ = spline(P_, 40, [(1,)] * 5)
        for row in range(2):
            for i in range(7 - row): u = 0.10 + 0.88 * (i + 0.5 * row) / 6; q = V(C_[int(u * 39)]) + V(0, -5, 5 - 7 * row); L = (38 + 34 * math.sin(0.35 + u * 2.3)) * M.rr.uniform(0.9, 1.12); o = V(s * (0.10 + 0.55 * u), -1, 0.10 - 0.1 * row); M.lock([q + V(0, 3, 0), q + unit(o) * L * 0.40 + V(0, 0, 5), q + unit(o + V(s * 0.12, 0, 0)) * L * 0.78 + V(0, 0, 4), q + unit(o + V(s * 0.42, 0.1, 0)) * L * 1.06], 25, 13, 'Head', sh(WHITE_, M.rr.uniform(1.0, 1.1)), up=(0, 0, 1), mat=FUR, tag=M.tg, ridges=3, st=7, light=1.04, dark=0.90, lit=0.75)
    # ---- eyes on stalks. The ball itself, its lids and what it looks at are made in the game
    for s, b, br in ((1, 'EarF', 'Rag'), (-1, 'EarB', 'Cape')):
        M.cur = b; M.strand([(s * 27, 128, 100), (s * 33, 150, 114), (s * 40, 176, 122), (s * 45, 196, 124)], [(15, 15), (11, 11), (10, 10), (13, 13)], 'Head', lambda q, n, t: mixc(face(q, n), SHD_, 0.4 * sstep(150, 190, float(q[1]))), sec=ngon(11), n=15, up=(0, 0, 1), ends=('round', 'round'), tag='horn', **KW); M.hull((s * 46, 201, 124), (19, 9, 19), 'Head', SH_, k=26, jit=0.02, mat=GSKIN, tag='bump', bev=0.05)
        for i in range(3): ring_(M, (s * (30.5 + 4.2 * i), 146 + 15 * i, 112 + 4 * i), (s * 0.22, 1, 0.22), 12.0 - 0.6 * i, (2.6, 2.6), 'Head', sh(SHD_, 1.15), mat=GSKIN, k=14, tag='bump', sec=ngon(6))
        M.cur = br; e = V(s * 47, 216, 126)
        for row in range(3):      # two bushes that hang over the outer corners
            for i in range(6): u = i / 5 * 2 - 1; q = e + V(s * (u * 23 - 1), 17.5 - 5 * u * u + 5.5 * row, 11 - 7 * abs(u) - 7.5 * row); o = V(s * (0.62 + 0.55 * u), 0.66 - 0.10 * row, 0.62 - 0.25 * row); L = M.rr.uniform(24, 31) * (1.0 + 0.30 * u); M.lock([q - unit(o) * 4, q + unit(o) * L * 0.36 + V(0, 3, 0), q + unit(o) * L * 0.75 + V(s * 2, -1 - 2 * u, 0), q + unit(o) * L * 1.12 + V(s * 5, -12 - 6 * u, 0)], 20, 11, 'Head', sh(WHITE_, M.rr.uniform(1.0, 1.1)), up=(0, 1, 0.35), mat=FUR, tag=M.tg, ridges=3, st=6, light=1.04, dark=0.90, lit=0.75)
    for s, b in ((1, 'Tail'), (-1, 'Prop')): M.cur = b; M.strand([(s * 56, 112, 108), (s * 66, 116, 126), (s * 78, 126, 146), (s * 85, 136, 158)], [(11, 11), (9.5, 9.5), (7, 7), (4.5, 4.5)], 'Head', lambda q, n, t: mixc(SH_, SHD_, 0.5 * sstep(120, 150, float(q[2]))), sec=ngon(9), n=12, up=(0, 1, 0), ends=('round', 'round'), tag='horn', **KW); ring_(M, (s * 71, 120, 134), (s * 0.5, 0.35, 0.8), 9.6, (2.6, 2.6), 'Head', CREAM_, mat=GSKIN, k=12, tag='bump', sec=ngon(6))
    # ---- his claws. k: how big. The finger on top is the one that moves; it stands open here
    def nip(s, names, sho, elb, wri, look, k, r, knobs, anchor=False):
        a, e, w = V(sho), V(elb), V(wri); f = unit(V(look)); u = flat(V(0, 1, 0), f); x = cross(u, f); out = x * (1 if float(x[0]) * s > 0 else -1); B1, B2, B3, B4 = names
        def arm(q, n, t=None): q = V(q); c = mixc(SH_, SHL_, 0.6 * sstep(0.2, -0.7, float(n[1]))); c = mixc(c, CREAM_, 0.7 * dots(q, 17, 0.22, 2.0)); return mixc(c, SHD_, 0.5 * sstep(0.4, 1.0, float(n[1])))
        def hand(q, n, t=None):
            q = V(q); z = float((q - w) @ f) / k; y = float((q - w) @ u) / k; c = mixc(SHL_, SH_, sstep(-0.55, 0.35, y)); c = mixc(c, SHD_, 0.62 * sstep(0.42, 0.95, y)); c = mixc(c, CREAM_, 0.80 * sstep(-0.55, -0.95, y)); c = mixc(c, CREAM_, 0.70 * dots(q, 0.30 * k, 0.20, 6.0) * sstep(2.1, 1.7, z)); c = mixc(c, TIP_, 0.92 * sstep(2.12, 2.55, z + 0.10 * math.sin(y * 9)))
            if False and anchor and float(n @ out) > 0.45:      # an anchor somebody once pricked into it
                p, v = z - 0.86, y - 0.02; ln = lambda ax, ay, bx, by: (lambda t_: math.hypot(p - ax - (bx - ax) * t_, v - ay - (by - ay) * t_))(max(0.0, min(1.0, ((p - ax) * (bx - ax) + (v - ay) * (by - ay)) / max(1e-6, (bx - ax) ** 2 + (by - ay) ** 2)))); ring = abs(math.hypot(p, v - 0.36) - 0.075); arc = abs(math.hypot(p, v + 0.02) - 0.30) if v < -0.06 else 9; d = min(ln(0, 0.28, 0, -0.32), ln(-0.15, 0.18, 0.15, 0.18), ring, arc, ln(-0.29, -0.06, -0.33, -0.20), ln(-0.29, -0.06, -0.18, -0.10), ln(0.29, -0.06, 0.33, -0.20), ln(0.29, -0.06, 0.18, -0.10)); c = mixc(c, TEALD_, 0.88 * sstep(0.060, 0.030, d))
            return c
        M.cur = B1; M.strand([lerp(a, e, -0.25), a, lerp(a, e, 0.55) + V(0, r * 0.2, 0), e], [(r * 1.1, r * 1.1), (r * 1.12, r * 1.05), (r * 1.05, r * 0.95), (r * 0.86, r * 0.84)], 'Body', arm, sec=ngon(12), n=11, up=(0, 1, 0), ends=('round', 'round'), tag='horn', **KW)
        M.cur = B2; M.hull(e, (r * 1.06, r * 1.0, r * 1.0), 'Body', arm, k=24, jit=0.03, mat=GSKIN, tag='bump', bev=0.05); M.strand([lerp(e, w, 0.0), lerp(e, w, 0.5) + out * r * 0.22, w - f * k * 0.02], [(r * 0.92, r * 0.92), (r * 1.10, r * 1.02), (r * 0.92, r * 0.90)], 'Body', arm, sec=ngon(12), n=9, up=(0, 1, 0), ends=('round', 'round'), tag='horn', **KW); [spike(M, lerp(e, w, 0.35 + 0.3 * i) + u * r * 0.95, u + out * 0.3, r * 0.75, r * 0.26) for i in range(2)]
        M.cur = B3; pc = w + f * k * 0.80; M.hull(w + f * k * 0.18, (k * 0.28, k * 0.32, k * 0.30), 'Body', hand, axes=(x, u, f), k=26, jit=0.02, mat=GSKIN, tag='bump', bev=0.05); M.hull(pc - f * k * 0.10, (k * 0.45, k * 0.68, k * 0.70), 'Body', hand, axes=(x, u, f), k=44, jit=0.03, mat=GSKIN, tag='palm', bev=0.05, sq=0.92); M.hull(pc + f * k * 0.34 - u * k * 0.06, (k * 0.40, k * 0.66, k * 0.46), 'Body', hand, axes=(x, u, f), k=40, jit=0.03, mat=GSKIN, tag='palm', bev=0.05, sq=0.92); M.hull(pc + out * k * 0.16 - f * k * 0.02 - u * k * 0.04, (k * 0.40, k * 0.50, k * 0.56), 'Body', hand, axes=(x, u, f), k=34, jit=0.02, mat=GSKIN, tag='palm', bev=0.05)
        lo = [pc + f * k * 0.40 - u * k * 0.30, pc + f * k * 0.95 - u * k * 0.50, pc + f * k * 1.42 - u * k * 0.40, pc + f * k * 1.80 - u * k * 0.02]; M.strand(lo, [(k * 0.30, k * 0.40), (k * 0.25, k * 0.29), (k * 0.17, k * 0.19), (k * 0.03, k * 0.03)], 'Body', hand, sec=ngon(12), n=17, up=tuple(u), ends=('round', 'round'), tag='finger', **KW)
        keel = [pc - f * k * 0.62 + u * k * 0.36, pc - f * k * 0.18 + u * k * 0.62, pc + f * k * 0.24 + u * k * 0.66, pc + f * k * 0.52 + u * k * 0.56]; M.strand(keel, [(k * 0.08, k * 0.06), (k * 0.15, k * 0.10), (k * 0.15, k * 0.10), (k * 0.08, k * 0.06)], 'Body', hand, sec=ngon(9), n=13, up=tuple(u), ends=('round', 'round'), tag='ridge', **KW)
        for i in range(4): q = lerp(keel[0], keel[3], 0.12 + 0.25 * i); spike(M, q + u * k * (0.10 + 0.08 * math.sin(i / 3 * math.pi)), u - f * 0.25 + out * 0.12, k * 0.24, k * 0.085)
        for row, n_, z0 in ((0.30, knobs, -0.42), (-0.10, knobs, -0.34), (-0.42, knobs - 1, -0.26)):
            if anchor and row == -0.10: continue
            for i in range(n_): c_ = pc + f * k * (z0 + 0.24 * i) + u * k * row + out * k * 0.9; h = M.lay([c_], -1.0, frm=tuple(out), far=k * 1.4)[0]; r_ = k * (0.078 - 0.004 * i); M.hull(h, (r_, r_, r_), 'Body', lambda q, n, t: mixc(hand(q, n), CREAM_, 0.5), axes=(x, u, f), k=16, jit=0.03, mat=GSKIN, tag='bump', bev=0)
        if anchor:      # an anchor somebody once pricked into it: blue lines that lie on the shell of the hand
            at_ = lambda p, v: pc + f * k * p + u * k * v + out * k * 0.9
            def line(P_, w_, close=False): Q = M.lay([at_(*q) for q in P_], 0.5, frm=tuple(out), far=k * 1.4); M.strand(Q, (w_, 1.3), 'Body', TEALD_, sec=ngon(6), n=max(7, len(Q) * 2 - 1), close=close, up=tuple(out), mat=PLAIN, ends=('round', 'round'), rigid=True, tag=M.tg, bev=0, lit=0.4)
            z_ = 0.06; line([(z_, 0.24), (z_, 0.10), (z_, -0.05), (z_, -0.20), (z_, -0.32)], k * 0.032); line([(z_ - 0.15, 0.15), (z_, 0.17), (z_ + 0.15, 0.15)], k * 0.030); line([(z_ + 0.075 * math.cos(q), 0.325 + 0.075 * math.sin(q)) for q in [i / 9 * TAU for i in range(9)]], k * 0.026, True); line([(z_ + 0.30 * math.sin(q), -0.02 - 0.30 * math.cos(q)) for q in np.linspace(-1.35, 1.35, 9)], k * 0.034)
            for e_ in (-1, 1): line([(z_ + e_ * 0.29, -0.085), (z_ + e_ * 0.36, -0.185)], k * 0.030); line([(z_ + e_ * 0.29, -0.085), (z_ + e_ * 0.19, -0.115)], k * 0.030)
        hg = pc + f * k * 0.40 + u * k * 0.40; M.cur = B4; up_ = [hg - f * k * 0.10 + u * k * 0.02, hg + f * k * 0.42 + u * k * 0.42, hg + f * k * 0.98 + u * k * 0.46, hg + f * k * 1.42 + u * k * 0.10]; M.strand(up_, [(k * 0.23, k * 0.25), (k * 0.24, k * 0.27), (k * 0.17, k * 0.19), (k * 0.03, k * 0.03)], 'Body', hand, sec=ngon(12), n=17, up=tuple(u), ends=('round', 'round'), tag='finger', **KW)
        for i in range(3): b = V(spline(up_, 21, [(1,)] * 4)[0][5 + 4 * i]); spike(M, b + u * k * (0.24 - 0.03 * i), u + out * 0.15, k * 0.17, k * 0.07)
        for P_, sg, nm in ((lo, 1, B3), (up_, -1, B4)):
            M.cur = nm; C_ = spline(P_, 41, [(1,)] * 4)[0]
            for i in range(6): j = int(13 + 4.4 * i); c_ = V(C_[j]); d = unit(V(C_[min(40, j + 1)]) - V(C_[j - 1])); v = unit(u - d * float(u @ d)) * sg; rr = k * (0.105 - 0.011 * i); dep = k * (0.27 - 0.030 * i) if sg > 0 else k * (0.25 - 0.028 * i); M.hull(c_ + v * dep * 0.94, (rr * 0.95, rr * 0.95, rr * 1.05), 'Body', lambda q, n, t: mixc(CREAM_, hexc(0xd8b07a), 0.3), axes=(cross(v, d), v, d), k=14, jit=0.05, mat=BONE, tag=M.tg, bev=0.10)
        return w, hg, x, u, f
    big = nip(-1, ('ArmF1', 'ArmF2', 'ArmF3', 'LegF1'), (-78, 88, 74), (-140, 98, 122), (-128, 86, 176), (0.30, 0.03, 0.95), 84, 29, 5, True); small = nip(1, ('ArmB1', 'ArmB2', 'ArmB3', 'LegF2'), (78, 86, 74), (132, 92, 118), (116, 78, 164), (-0.32, 0.02, 0.95), 46, 20, 4)
    # ---- his soft back: rings of it, thinner and thinner, bent aside, and at the end what he holds on with
    AB = [V(0, 104, -88), V(2, 112, -128), V(12, 122, -166), V(32, 140, -196), V(56, 166, -204), V(68, 190, -188)]; C_ = spline(AB, 60, [(1,)] * 6)[0]
    def back(p): i = int(np.argmin(np.linalg.norm(np.array(C_) - V(p), axis=1))) / 59; a, b = sstep(0.05, 0.22, i), sstep(0.34, 0.50, i); c = sstep(0.62, 0.78, i); return {'Hip': 1 - a, 'Chest': a * (1 - b), 'Head': b * (1 - c), 'Jaw': c}
    M.cur = back; Rr = [66, 64, 56, 43, 28, 13]; U = np.linspace(0, 1, 27); M.strand([V(C_[int(u * 59)]) for u in U], [(float(np.interp(u * 5, range(6), Rr)) * (1 + 0.055 * math.cos(u * TAU * 7.5)),) * 2 for u in U], 'Body', lambda q, n, t: mixc(mixc(PINK_, PINKD_, 0.6 * sstep(0.3, 1.0, float(n[1]))), LILAC_, 0.6 * dots(q, 19, 0.20, 9.0)), sec=ngon(18), n=44, up=(0, 1, 0), ends=('round', 'round'), tag='tail_', **KW)
    M.cur = 'Jaw'; [M.strand([V(66, 184, -190), V(66 + s * 10, 200, -178), V(66 + s * 13, 210, -160)], [(6.5, 6), (5, 4.5), (0.6, 0.6)], 'Body', lambda q, n, t: mixc(PINKD_, SHD_, 0.9), sec=ngon(8), n=8, up=(0, 0, 1), ends=('round', 'round'), tag='horn', **KW) for s in (-1, 1)]
    # ---- what has grown on him
    M.cur = 'Hip'; near_ = lambda P, f: [tuple(q + V(f) * 12) for q in M.lay(P, 0.0, frm=f, far=400)]; barnacles(M, near_([(-70, 300, 40), (-80, 300, 28), (-62, 300, 26), (-74, 300, 14), (-54, 300, 44), (66, 300, 52), (76, 300, 40), (58, 300, 40), (88, 300, 14), (-88, 300, 0)], (0, 1, 0)), 'Body', 7.5, (0, 1, 0))
    for x, z, r in ((44, 26, 13), (58, 12, 10), (-40, 58, 11)): h = M.lay([(x, 300, z)], -1.0, frm=(0, 1, 0), far=300)[0]; M.lathe([(0, r * 0.72), (r * 0.35, r * 0.56), (r * 0.78, r * 0.18), (r, -r * 0.10)], tuple(h), 'Body', lambda q, n, t: mixc(hexc(0xd8c8a0), hexc(0x7a6a58), 0.6 * abs(math.sin(math.atan2(q[2] - h[2], q[0] - h[0]) * 6))), axis=(x * 0.004, 1, 0.1), seg=14, mat=BONE, tag='shell')
    st = M.lay([(-96, 112, 300)], 0, frm=(0, 0, 1), far=400)[0]; sq = M.lay([(-300, 118, 20)], 1.5, frm=(-1, 0, 0), far=300)[0]
    for i in range(5): a = i / 5 * TAU + 0.3; d = V(0, math.cos(a), math.sin(a)); M.strand([sq, sq + d * 11 + V(-2, 0, 0), sq + d * 23 + V(3, 0, 0)], [(6.5, 4.5), (5.2, 3.6), (1.2, 1.0)], 'Body', lambda q, n, t: mixc(hexc(0xe8a83c), hexc(0xb86a24), 0.4 * dots(q, 6, 0.3)), sec=ngon(7), n=6, up=(-1, 0, 0), ends=('round', 'round'), mat=BONE, rigid=True, tag='shell', bev=0.05)
    void = st; print('KNOTS', 'big', [np.round(q, 2).tolist() for q in big], 'small', [np.round(q, 2).tolist() for q in small], 'back', [np.round(q, 1).tolist() for q in AB]); M.write('Clatter', 250, tris=(17000, 6200, 3200, 1100), vox=1.35, waist=20, reach=60)

def legs():
    M = Crab('clatlegs', 200, grain=1.5, seed=36, skin=TEAL_); M.pale = CREAM_; M.part('Body', (0, 90, 0)); [M.part(r, (x, 86, z), None) for r, x, z in (('ArmFront', 70, 30), ('ArmBack', -70, 30), ('LegFront', 66, -16), ('LegBack', -66, -16))]
    LEG = {'ArmF': (1, (70, 86, 30), (176, 186, 56), (252, 84, 78), (284, 0, 94)), 'ArmB': (-1, (70, 86, 30), (176, 186, 56), (252, 84, 78), (284, 0, 94)), 'LegF': (1, (66, 86, -16), (178, 192, -44), (258, 88, -84), (290, 0, -110)), 'LegB': (-1, (66, 86, -16), (178, 192, -44), (258, 88, -84), (290, 0, -110))}
    for nm, (s, h, k, a, t) in LEG.items():
        X = lambda q: V(q[0] * s, q[1], q[2]); h, k, a, t = X(h), X(k), X(a), X(t); fwd = V(0, 0, 1)
        def col(q, n, u=None, h=h, k=k, a=a):
            q = V(q); dj = min(float(np.linalg.norm(q - k)), float(np.linalg.norm(q - a)) * 1.15, float(np.linalg.norm(q - h)) * 0.9); c = mixc(SH_, TEAL_, sstep(20, 40, dj)); c = mixc(c, TEALD_, 0.6 * sstep(0.2, 0.9, float(n[1]))); c = mixc(c, CREAM_, 0.80 * sstep(5.0, 2.6, abs(dj - 31))); c = mixc(c, CREAM_, 0.75 * dots(q, 15, 0.22, 3.0) * sstep(34, 44, dj)); c = mixc(c, CREAM_, 0.45 * sstep(-0.2, -0.9, float(n[1]))); return mixc(c, TIP_, 0.94 * sstep(46, 24, float(q[1])))
        M.cur = nm + '1'; M.hull(h, (27, 25, 24), 'Body', col, k=26, jit=0.03, mat=GSKIN, tag='bump', bev=0.05); d = unit(k - h); u1 = flat(V(0, 1, 0), d); M.strand([h, lerp(h, k, 0.30) + u1 * 7, lerp(h, k, 0.72) + u1 * 6, k], [(23, 19), (32, 22.5), (31, 21.5), (21, 18)], 'Body', col, sec=[(0, 0.92, 1), (38, 1.0, 1), (90, 1.0, 1), (142, 1.0, 1), (180, 0.92, 1), (220, 1.0, 1), (270, 1.0, 1), (320, 1.0, 1)], n=15, up=(0, 0, 1), ends=('round', 'round'), tag='horn', **KW)
        for i in range(4): q = lerp(h, k, 0.30 + 0.17 * i) + u1 * (34 - 1.5 * i); spike(M, q, u1 + d * 0.35, 18 - i, 6.6, base=TEALD_)
        M.cur = nm + '2'; M.hull(k, (24.5, 24, 21), 'Body', col, k=28, jit=0.03, mat=GSKIN, tag='bump', bev=0.05); d2 = unit(a - k); o2 = flat(V(s, 0.4, 0), d2); M.strand([k, lerp(k, a, 0.35) + o2 * 8, lerp(k, a, 0.72) + o2 * 5, a], [(21, 18.5), (27, 19.5), (22.5, 17), (15.5, 14)], 'Body', col, sec=ngon(10), n=13, up=(0, 0, 1), ends=('round', 'round'), tag='horn', **KW); spike(M, k + u1 * 20 + V(s * 5, 0, 0), u1 + V(s * 0.5, 0, 0), 21, 7.5, base=TEALD_)
        for i in range(3): q = lerp(k, a, 0.28 + 0.22 * i) + o2 * (28 - 2.5 * i); spike(M, q, o2 + d2 * 0.4, 15 - i, 5.6, base=TEALD_)
        M.cur = nm + '3'; M.hull(a, (18, 17.5, 16), 'Body', col, k=24, jit=0.03, mat=GSKIN, tag='bump', bev=0.05); M.strand([a, lerp(a, t, 0.35) + V(s * 5, 0, 0), lerp(a, t, 0.72) + V(s * 4.5, 0, 0), t], [(15.5, 13.5), (14, 11.5), (9.5, 8), (1.4, 1.4)], 'Body', col, sec=ngon(9), n=12, up=(0, 0, 1), ends=('round', 'round'), tag='horn', **KW)
        for j, (p, q_, bn, m) in enumerate(((k, a, '2', 8), (h, k, '1', 7))):      # hairs, in tufts, on the under side
            M.cur = nm + bn; d_ = unit(q_ - p); un = flat(V(-s * 0.7, -0.8, 0), d_)
            for i in range(m): c_ = lerp(p, q_, 0.24 + 0.52 * i / max(1, m - 1) + M.rr.uniform(-0.03, 0.03)) + un * (12 if j < 1 else 17) + V(0, 0, M.rr.uniform(-5, 5)); L = M.rr.uniform(15, 22); M.clump([c_ - un * 5, c_ + un * L * 0.55 + d_ * L * 0.30, c_ + un * L * 0.80 + d_ * L * 0.85], 9, 5, 'Body', sh(hexc(0x8a5a34), M.rr.uniform(0.8, 1.1)), up=tuple(fwd), mat=FUR, tag=M.tg, st=4, lit=0.3)
    M.write('ClatterLegs', 200, tris=(9000, 3400, 1700, 620), vox=1.25, waist=20, reach=60)
if __name__ == '__main__':
    w = sys.argv[1] if len(sys.argv) > 1 else ''
    if w != 'legs': body()
    if w != 'body': legs()
