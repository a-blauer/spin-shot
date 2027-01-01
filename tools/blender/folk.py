# (NOTES 569) The folk of the other realms: goblins (chapter 6) and seafolk (chapter 7). Carved with carve.py like the bosses, and drawn by the hundred like the horde:
# every piece belongs to one part (Body, Head, Ears, ArmFront, ArmBack, LegFront, LegBack ...), a part is stiff but for its elbow or knee (and a head for its jaw), and
# folk_pack.mjs puts all of them into public/folk_<set>.json. Space as in rig.py: x to its left hand (x > 0 is the Front side), y up, z ahead; one unit a centimetre.
#   python3 gob_basher.py            sculpts one, writes out/folk/<Name>.json and pub/beh_<name>.json for the studio (tools/look/look.py)
# What is dyed: skin and cloth come in several colours, picked for each creature in the game. A piece in GSKIN takes the first dye, one in CLOTH the second (dye=0: it stays as painted).
from scipy.spatial import cKDTree
import sys, os, json, math
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from carve import *
import carve as _c
import folk_whole as fw
import numpy as np
from mathutils import Vector
from mathutils.bvhtree import BVHTree
ROLES = ['Body', 'LegBack', 'LegFront', 'ArmBack', 'ArmFront', 'Head', 'Ears', 'Tail', 'Prop']
GSKIN, CLOTH, IRON, LEATHER, ROPE, EYE, STRIPES = 21, 22, 23, 24, 25, 26, 27
H7 = ngon(7, 90); H6 = ngon(6, 90); H5 = ngon(5, 90); H8 = ngon(8, 90); SOFT7 = [(90, 1, 1), (141, 1, 0), (193, 1, 1), (244, 1, 0), (296, 1, 1), (347, 1, 0), (39, 1, 1)]
SK0 = hexc(0x7a9a48); CL0 = hexc(0x9a4a32)      # the middle of each dye: what a piece looks like when the game gives it its own colour
def sh(c, k): return np.clip(V(c) * k, 0, 1)
def warm(c, t, k=hexc(0xc86a4a)): return mixc(V(c), k, t)

class Folk(Carve):
    def __init__(self, name, H, grain=1.0, seed=1, skin=SK0, sk=None):
        super().__init__(name, ROLES, grain=grain, unit=20, seed=seed); self.H = H; self.piv = {}; self.jnt = {}; self.eyes = []; self.earr = None; self.held_ = []; self.skin = V(skin); self.rr = random.Random(seed * 13 + 5)
        s = self.skin; self.tones = [sh(s, 1.0), sh(s, 1.10), sh(s, 0.90), mixc(s, hexc(0xb8a040), 0.16), mixc(s, hexc(0x4a7a48), 0.16)]; self.dark = sh(mixc(s, hexc(0x3a4a24), 0.35), 0.72); self.pink = mixc(s, hexc(0xd8785c), 0.55); self.pale = mixc(s, hexc(0xe8dc9a), 0.42)
        self.src = []; self.gone = set(); self.sewn = []; self.spread = {'Arm': 40.0, 'Leg': 7.0}
        self.lo = Carve(name, ROLES, grain=grain, unit=20, seed=seed); self.lo_of = {}      # the same goblin with fewer corners, piece by piece, for when he is further off (low)
        self.glow = set(); self.hide = None; self.hair = ()      # hide: the tags of what makes the body of a beast with fur, which is not dyed; hair: tufts that grow out of it
    def hold(self): self.held_.append([self.n, None])      # from here to let(): what is in a hand, and goes where the hand goes
    def let(self): self.held_[-1][1] = self.n
    def st(self, i): return self.tones[int(i) % len(self.tones)]
    def part(self, role, pivot, joint=None): self.piv[role] = [float(x) for x in pivot]; self.jnt[role] = joint
    def tube_(self, pts, rad, bone, col, mat=GSKIN, sec=SOFT7, n=None, up=(0, 0, 1), ends=('round', 'round'), **k): return self.strand(pts, rad, bone, col, sec=sec, n=n, mat=mat, up=up, ends=ends, bev=k.pop('bev', 0.12), **k)

    # ---- every piece is made a second time with half the rings, half the corners and no bevel: what is drawn from ten metres on. It has the first one's colours (write)
    def low(self, near, make):
        n0, n1 = near, self.lo.n; make(self.lo)
        for q in range(n1, self.lo.n): self.lo_of[q] = n0
    NOMERGE = ('scar', 'navel', 'coat')
    def solid(self, V_, F_, bone, col, tag, mat): self.src.append({'V': V_, 'F': F_, 'role': bone, 'col': col, 'tag': tag, 'mat': mat, 'pid': self.n - 1})
    def sew(self, name, tags, tris=(2600, 900), soft=0.8, n=160):
        """a garment made of several solids becomes one: a shirt and its sleeves"""
        self.sewn.append((name, tags, tris, soft, n))
    def loft(self, cn, bone, col, hard=None, C=None, closed=True, close=False, rad=None, **k):
        near = self.n; i0 = super().loft(cn, bone, col, hard=hard, C=C, closed=closed, close=close, rad=rad, **k); A = np.array([[V(p) for p in r] for r in cn]); m, n = A.shape[:2]; tag = k.get('tag', '')
        if tag in ('nostril', 'wart', 'glint'): return i0
        (closed and isinstance(bone, str)) and self.solid(*(fw.solid_ring(A if np.linalg.norm(A[0] - A[-1]) > 1e-3 else A[:-1]) if close else fw.solid_loft(A, k.get('ends', ('open', 'open')))), bone, col, tag, k.get('mat', HIDE))
        mm = m if m <= 3 else max(3, int(round(m * (0.72 if tag in ('skull', 'ear', 'trunk') else 0.5)))); nn = n if n <= 4 else max(4 if n > 5 else 3, int(round(n * (0.72 if tag in ('skull', 'trunk', 'sack') else 0.58)))) if closed else n
        if tag in ('finger', 'toe', 'thumb'): mm = min(mm, 3); nn = 4
        if tag in ('tooth', 'tooth_l', 'tusk', 'nail', 'nail_', 'spike'): nn = 3
        if close: mm = min(m, max(9 if tag in ('belt', 'collar', 'bandana') else 7, mm))
        ri = sorted({int(round(i * (m - 1) / (mm - 1))) for i in range(mm)}); H_ = [True] * n if hard is None else [bool(h) for h in hard]; ci = sorted({int(round(j * n / nn)) % n for j in range(nn)}) if closed else list(range(n)); kw = {q: k[q] for q in ('mat', 'ends', 'rigid', 'tag', 'L', 'v0', 'u0') if q in k}; kw['u0'] = 0
        if close and mm < m: o_ = A.mean((0, 1)); f_ = 2 / (1 + math.cos(math.pi / mm)); A = o_ + (A - o_) * f_; C = [o_ + (V(c) - o_) * f_ for c in C] if C is not None else None
        Cs = [V(c) for c in C] if C is not None else list(A.mean(1)); self.low(near, lambda M: M.loft([[A[i][j] for j in ci] for i in ri], bone, col, hard=[1] * len(ci), C=[Cs[i] for i in ri], closed=closed, close=close, rad=[rad[i] for i in ri] if rad else None, bev=0, **kw)); return i0
    def hull(self, c, r, bone, col, k=16, pts=None, **q):
        near = self.n; i0 = super().hull(c, r, bone, col, k=k, pts=pts, **q)
        isinstance(bone, str) and self.solid(*fw.solid_hull(np.array(self.P[i0:])), bone, col, q.get('tag', ''), q.get('mat', WOOD))
        if q.get('tag') in ('nostril', 'wart', 'stud'): return i0
        w = {a: b for a, b in q.items() if a not in ('bev', 'mid', 'seed', 'jit')}; self.low(near, lambda M: M.hull(c, r, bone, col, k=max(7, int(k * 0.55)), pts=pts, bev=0.001, mid=False, jit=0.06, **w)); return i0
    def lathe(self, prof, c, bone, col, seg=14, **q):
        near = self.n; i0 = super().lathe(prof, c, bone, col, seg=seg, **q); p2 = [prof[0]] + [prof[i] for i in range(1, len(prof) - 1) if i % 2 or len(prof) < 5] + [prof[-1]]; self.low(near, lambda M: M.lathe(p2, c, bone, col, seg=max(5, int(round(seg * 0.6))), **q)); return i0
    def shard(self, pts, n, T, bone, col, **q):
        near = self.n; i0 = super().shard(pts, n, T, bone, col, **q)
        if q.get('tag') == 'glint': return i0
        def mk(M):
            nn = unit(V(n)); Q = [V(p) for p in pts]; c = sum(Q) / len(Q) + nn * (q.get('dome', 0) or 0); P = [c] + Q; F = [(0, 1 + i, 1 + (i + 1) % len(Q)) for i in range(len(Q))]; N = [nn] * len(P); M.piece(P, N, [(0, 0, 0)] + [(1, i, 1) for i in range(len(Q))], M._out(P, N, F), col, q.get('mat', BONE), bone, tag=q.get('tag', ''))
        self.low(near, mk); return i0
    def clump(self, pts, w, T, bone, col, **q):
        near = self.n; i0 = super().clump(pts, w, T, bone, col, **q); (isinstance(bone, str) and q.get('tag') in self.hair) and self.solid(*fw.solid_leaf([V(p) for p in pts], w * 1.05, T, q.get('up', (0, 0, 1))), bone, col, q.get('tag'), q.get('mat', FUR)); w2 = {a: b for a, b in q.items() if a != 'st'}; self.low(near, lambda M: M.clump(pts, w, T, bone, col, st=3, **w2)); return i0
    def lock(self, pts, w, T, bone, col, **q):
        near = self.n; i0 = super().lock(pts, w, T, bone, col, **q); w2 = {a: b for a, b in q.items() if a not in ('st', 'ridges')}; self.low(near, lambda M: M.lock(pts, w, T, bone, col, st=4, ridges=max(1, q.get('ridges', 3) - 1), **w2)); return i0
    def plate(self, S, p, flow, L, w, T, bone, col, **q):
        near = self.n; i0 = super().plate(S, p, flow, L, w, T, bone, col, **q); w2 = {a: b for a, b in q.items() if a not in ('st', 'bev')}; self.low(near, lambda M: M.plate(S, p, flow, L, w, T, bone, col, st=3, bev=0.001, **w2)); return i0

    # ---------------------------------------------------------------- the head
    def cut_(self, V_, F_, bone, col, tag, share=None, thin=None):
        """(NOTES 588) a hollow in the skin: the closed shape (V_, F_) is taken out of it, and its walls are part of it. share(p) -> {bone: how much} for its walls"""
        self.src.append({'V': np.array(V_, float), 'F': F_, 'role': bone, 'col': col, 'tag': tag, 'mat': GSKIN, 'pid': -1, 'cut': True, 'share': share, 'thin': thin})
    def head0(self, c, r, nose=(0.55, 0.30, 0.20), ears=(1.5, 0.35, 0.25, 0.42), eye=(0.42, 0.19, 0.205), brow=(0.32, 0.50, 1.0), jaw=(1.0, 0.10, 1.0), tusks=((-0.42, 0.34), (0.42, 0.34)), teeth=6, grin=0.0, lid=0.35, bone='Head', wart=3, tone=0, slit=True, cheek=1.0, gap=0.0, chin=0.0, hood=False, look=(0, 0), earskin=None, notch=1, eyecol=None):
        """c: the middle of the skull; r: half its width, height, depth. nose: how long, how far it droops, how thick. ears: how long, how far up, how far back, how wide. eye: how far
        apart, how high, how big. brow: how high at the nose, at the temple, how heavy. jaw: how wide, how far open, how heavy. grin: the corners of the mouth up. lid: how far shut"""
        w, h, d = r; cx, cy, cz = c; p = lambda x, y, z: V(cx + x * w, cy + y * h, cz + z * d); m = (w + h + d) / 3; T = self.st; R = self.rr; dk = sh(self.dark, 0.9); col = T(tone)
        def face(q, n, t=None):      # paler and warmer in front, darker at the crown and behind
            y = (q[1] - cy) / h; z = (q[2] - cz) / d; k = 1.0 + 0.10 * z - 0.10 * max(0, y - 0.35); return sh(mixc(col, self.pale, 0.30 * max(0.0, z) * max(0.0, 0.7 - abs(y + 0.1))), k)
        #        y     w     x1    x2    f0    f1    f2    b
        S = [(-0.38, 0.80, 0.30, 0.62, 0.92, 0.88, 0.60, -0.62), (-0.20, 0.92, 0.32, 0.66, 0.92, 0.88, 0.64, -0.80), (0.00, 1.00, 0.30, 0.70, 0.84, 0.80, 0.66, -0.90), (0.19, 0.97, 0.24, 0.70, 0.78, 0.60, 0.50, -0.95),
             (0.40, 0.96, 0.30, 0.72, 0.88, 0.82, 0.58, -0.96), (0.62, 0.86, 0.30, 0.64, 0.72, 0.66, 0.44, -0.88), (0.84, 0.62, 0.24, 0.46, 0.42, 0.38, 0.22, -0.66), (0.98, 0.28, 0.12, 0.22, 0.10, 0.08, 0.02, -0.30)]
        rings = []
        for y, W, x1, x2, f0, f1, f2, b in S:
            g = grin * max(0.0, 1 - (y + 0.38) / 0.25) if y < -0.1 else 0.0
            half = [(0, y, f0), (x1, y + g * 0.4, f1), (x2, y + g, f2), (W, y + g, 0.24), (W * 0.99, y, -0.22), (W * 0.78, y, b * 0.76), (W * 0.36, y, b), (0, y, b * 1.02)]
            rings.append([p(*q) for q in half] + [p(-q[0], q[1], q[2]) for q in half[-2:0:-1]])
        self.loft(rings, bone, face, hard=[0, 1, 1, 1, 0, 1, 1, 0, 1, 1, 0, 1, 1, 1], mat=GSKIN, bev=0.10, ends=('open', 'round'), rigid=True, tag='skull')
        self.hull(p(0, -0.42, 0.24), (0.62 * w * jaw[0], 0.28 * h, 0.54 * d), bone, hexc(0x3a120e), k=16, mat=PLAIN, tag='maw', lit=0.35, bev=0.02)
        # the jaw: a horseshoe of bone and skin with the chin in front, further out than the lip over it
        jw, op, jh = jaw; oy = -op * 0.55; fz = 0.10 + 0.04 * op; hz = -0.12
        J = [(0.80 * jw, -0.28, hz), (0.76 * jw, -0.50 + oy * 0.35, 0.34), (0.45 * jw, -0.63 + oy * 0.85, 0.80 + fz * 0.6), (0, -0.68 + oy, 0.90 + fz + chin * 0.4)]; J = [(-a, b, z) for a, b, z in J[:3]] + J[::-1]; J = [J[0], J[1], J[2], J[3], (0.45 * jw, J[2][1], J[2][2]), (0.76 * jw, J[1][1], J[1][2]), (0.80 * jw, J[0][1], J[0][2])]
        self.strand([p(*q) for q in J], [(0.10 * w * jh, 0.13 * h * jh), (0.14 * w * jh, 0.18 * h * jh), (0.15 * w * jh, 0.19 * h * jh), (0.16 * w * jh, 0.22 * h * jh * (1 + chin)), (0.15 * w * jh, 0.19 * h * jh), (0.14 * w * jh, 0.18 * h * jh), (0.10 * w * jh, 0.13 * h * jh)], bone, lambda q, n, t: face(q, n) * (0.93 if n[1] < -0.4 else 1.0), sec=[(20, 1.0, 1), (90, 0.96, 0), (160, 1.0, 1), (215, 1.02, 1), (270, 0.96, 0), (325, 1.02, 1)], n=13, up=(0, 1, 0), mat=GSKIN, ends=('round', 'round'), rigid=True, tag='jaw')
        self.hull(p(0, -0.60 + oy * 0.6, 0.30), (0.66 * w * jw, 0.22 * h, 0.62 * d), bone, lambda q, n, t: face(q, n) * 0.86, k=18, mat=GSKIN, tag='throat', sq=0.9, hide=lambda n, q: n[1] > 0.6)
        self.hull(p(0, -0.36, -0.34), (0.70 * w, 0.34 * h, 0.52 * d), bone, lambda q, n, t: face(q, n) * 0.84, k=16, mat=GSKIN, tag='nape', sq=0.92, hide=lambda n, q: n[1] > 0.6)      # what closes it behind the mouth
        for s in (-1, 1): self.hull(p(s * 0.66, -0.36, -0.02), (0.24 * w, 0.26 * h, 0.40 * d), bone, lambda q, n, t: face(q, n) * 0.94, k=18, jit=0.05, mat=GSKIN, tag='jowl', sq=0.95)      # the corner of the jaw
        lipc = mixc(col, hexc(0x8a4434), 0.42)
        self.strand([p(-0.66 * jw, -0.40 + oy * 0.3 + grin * 0.8, 0.52), p(-0.38, -0.40 + oy * 0.55 + grin * 0.25, 0.94), p(0, -0.42 + oy * 0.62, 1.05), p(0.38, -0.40 + oy * 0.55 + grin * 0.25, 0.94), p(0.66 * jw, -0.40 + oy * 0.3 + grin * 0.8, 0.52)], (0.055 * w, 0.06 * h), bone, lipc, sec=H5, n=9, up=(0, 1, 0), mat=PLAIN, ends=('point', 'point'), rigid=True, bev=0, tag='lip2')
        self.strand([p(-0.72, -0.33 + grin, 0.50), p(-0.40, -0.31 + grin * 0.4, 0.90), p(-0.12, -0.27, 1.00), p(0.12, -0.27, 1.00), p(0.40, -0.31 + grin * 0.4, 0.90), p(0.72, -0.33 + grin, 0.50)], [(0.05 * w, 0.06 * h), (0.09 * w, 0.09 * h), (0.09 * w, 0.10 * h), (0.09 * w, 0.10 * h), (0.09 * w, 0.09 * h), (0.05 * w, 0.06 * h)], bone, sh(col, 0.96), sec=H6, n=11, up=(0, 1, 0), mat=GSKIN, ends=('point', 'point'), rigid=True, tag='lip')
        ivory = [hexc(0xe6d6a4), hexc(0xd8c48c), hexc(0xefe2b8)]
        for i in range(teeth):       # small ones above, no two alike
            u = (i + 0.5) / teeth * 2 - 1; x = u * 0.56; z = 0.95 - 0.42 * u * u; L = R.uniform(0.11, 0.19); self.strand([p(x, -0.32 + grin * u * u * 0.8, z), p(x * 1.02 + R.uniform(-.02, .02), -0.34 - L + grin * u * u * 0.8, z + 0.01)], [(0.055 * w, 0.05 * w), (0.022 * w, 0.02 * w)], bone, ivory[i % 3], sec=ngon(4), n=2, up=(0, 0, 1), mat=BONE, ends=('open', 'point'), bev=0, rigid=True, tag='tooth')
        for x, L in tusks: z = 1.02 - 0.5 * x * x + fz * 0.3; y = -0.46 + oy * 0.6; self.strand([p(x, y, z), p(x * 1.07, y + L * 0.55, z + 0.06), p(x * 1.04, y + L, z + 0.01)], [(0.085 * w, 0.075 * w), (0.07 * w, 0.06 * w), (0.02 * w, 0.02 * w)], bone, ivory[0], sec=H5, n=4, up=(0, 0, 1), mat=BONE, ends=('open', 'point'), bev=0, rigid=True, tag='tusk')
        # the nose
        L, dr, th = nose; ny = 0.30; pts = [p(0, ny + 0.10, 0.70), p(0, ny - 0.06, 0.92 + L * 0.35), p(0, ny - 0.10 - dr * 0.45, 0.94 + L * 0.85), p(0, ny - 0.16 - dr, 0.92 + L)]
        nc = lambda q, n, t: mixc(sh(face(q, n), 1.03), self.pink, 0.55 * sstep(0.30, 1.0, (q[2] - cz) / d - 0.85) / 1.0 if L > 0.1 else 0.3)
        self.strand(pts, [(0.12 * w, 0.10 * w), (th * 0.72 * w, th * 0.80 * w), (th * 1.06 * w, th * 1.0 * w), (th * 0.72 * w, th * 0.66 * w)], bone, nc, sec=[(90, 1.04, 1), (142, 0.98, 1), (198, 1.02, 0), (248, 0.86, 1), (292, 0.86, 1), (342, 1.02, 0), (38, 0.98, 1)], n=7, up=lambda q, t: V(0, 1, 0.5), mat=GSKIN, ends=('open', 'round'), rigid=True, tag='nose')
        for s in (-1, 1): self.hull(p(s * th * 0.86, ny - 0.14 - dr * 0.62, 0.92 + L * 0.66), (th * 0.52 * w, th * 0.46 * w, th * 0.62 * w), bone, nc, k=11, mat=GSKIN, tag='nose', bev=0.10); self.hull(p(s * th * 0.46, ny - 0.24 - dr * 0.92, 0.95 + L * 0.84), (th * 0.22 * w, th * 0.16 * w, th * 0.24 * w), bone, hexc(0x2a120c), k=7, mat=PLAIN, tag='nostril', bev=0)
        # the eyes: a wet ball in a hollow, a lid over it, bags under it
        ex, ey, er = eye; ez = 0.60 + (0.42 - ex) * 0.5
        for s in (-1, 1):
            e = p(s * ex, ey, ez); er_ = er * m; out = unit(V(s * 0.30, -0.02, 1)); self.hull(e - out * er_ * 0.55, (er_ * 1.45, er_ * 1.30, er_ * 0.7), bone, dk * 0.55, axes=(unit(cross((0, 1, 0), out)), (0, 1, 0), out), k=14, mat=PLAIN, tag='socket', bev=0.03)
            yc = V(eyecol) if eyecol is not None else hexc(0xffd24a); i0 = len(self.P); self.lathe([(0, er_), (er_ * 0.5, er_ * 0.87), (er_ * 0.87, er_ * 0.5), (er_, 0), (er_ * 0.87, -er_ * 0.5)], e, bone, lambda q, n, t, e=e: mixc(yc, hexc(0xd8702a), 0.55 * sstep(0.55, 1.0, float(np.linalg.norm((q - e) - out * float((q - e) @ out))) / er_)), axis=out, ahead=(0, 1, 0), seg=12, mat=EYE, tag='eye', crease=80, lit=0.75); self.glow.update(range(i0, len(self.P)))
            lk = unit(out + V(look[0], look[1], 0)); q = e + lk * er_ * 0.98; ax = unit(cross((0, 1, 0), lk)); ay = cross(lk, ax); sx = 0.17 if slit else 0.34; pt = [q + ax * math.cos(a) * er_ * sx + ay * math.sin(a) * er_ * 0.52 for a in [i / 8 * TAU for i in range(8)]]; self.shard(pt, lk, er_ * 0.08, bone, hexc(0x120806), bev=0, dome=er_ * 0.07, mat=EYE, tag='pupil', lit=1.0); gq = e + unit(lk + ax * 0.24 * 1 + ay * 0.30) * er_ * 1.03; i0 = len(self.P); self.shard([gq + ax * math.cos(a) * er_ * 0.11 + ay * math.sin(a) * er_ * 0.11 for a in [i / 5 * TAU for i in range(5)]], unit(gq - e), er_ * 0.03, bone, hexc(0xfff6e0), bev=0, mat=EYE, tag='glint', lit=1.0); self.glow.update(range(i0, len(self.P)))
            tl = 0.35 * (brow[1] - brow[0])      # the lids: two rolls of skin round the ball; the upper one comes down over it, and slants as the brow does
            def ring(y0, bow, rr, a0=-1.0, a1=1.0, n=5): return [e + ax * er_ * rr * a + V(0, 1, 0) * er_ * (y0 + bow * (1 - a * a) + tl * a * s) + out * er_ * (0.30 + 0.78 * math.sqrt(max(0.0, 1 - a * a * 0.9))) for a in np.linspace(a0, a1, n)]
            self.strand(ring(0.52 - lid * 0.75, 0.42 * (1 - lid * 0.6), 1.16), [(er_ * 0.16, er_ * 0.20), (er_ * 0.30, er_ * 0.36), (er_ * 0.32, er_ * 0.42), (er_ * 0.30, er_ * 0.36), (er_ * 0.16, er_ * 0.20)], bone, sh(col, 0.92), sec=H6, n=7, up=(0, 1, 0.2), mat=GSKIN, ends=('point', 'point'), rigid=True, tag='lid')
            self.strand(ring(-0.62, -0.26, 1.12), [(er_ * 0.12, er_ * 0.14), (er_ * 0.24, er_ * 0.24), (er_ * 0.26, er_ * 0.28), (er_ * 0.24, er_ * 0.24), (er_ * 0.12, er_ * 0.14)], bone, mixc(sh(col, 0.86), hexc(0x7a3a4a), 0.28), sec=H5, n=6, up=(0, 1, 0.2), mat=GSKIN, ends=('point', 'point'), rigid=True, tag='bag', bev=0)
            b0, b1, bh = brow; self.strand([p(s * 0.05, b0, 0.94), p(s * 0.30, b0 + (b1 - b0) * 0.42, 1.00), p(s * 0.62, b1 - 0.02, 0.84), p(s * 0.93, b1 + 0.02, 0.42)], [(0.10 * w * bh, 0.10 * h * bh), (0.17 * w * bh, 0.13 * h * bh), (0.16 * w * bh, 0.12 * h * bh), (0.07 * w * bh, 0.06 * h * bh)], bone, sh(col, 0.98), sec=[(10, 1.1, 1), (62, 1.0, 1), (118, 1.0, 1), (170, 1.1, 1), (225, 0.95, 1), (315, 0.95, 1)], n=8, up=(0, 1, 0.35), mat=GSKIN, ends=('round', 'point'), rigid=True, tag='brow')
            if cheek: self.hull(p(s * 0.70, -0.05, 0.46), (0.27 * w * cheek, 0.19 * h * cheek, 0.26 * d * cheek), bone, lambda q, n, t: mixc(face(q, n), self.pink, 0.16), k=22, jit=0.05, mat=GSKIN, tag='cheek', bev=0.08)
            self.ear(s, p(s * 0.93, 0.10, -0.10), m, ears, bone='Ears', col=T(tone + 1), notch=notch * (1 if s > 0 else 0.6), hook=earskin)
        for i in range(wart): a = R.choice((-1, 1)); q = p(a * R.uniform(0.3, 0.85), R.uniform(-0.15, 0.75), 0.9); hS = Surf(self.P, [f for f in self.F]) if i == 0 else hS; hit = hS.ray(q + V(0, 0, 60), (0, 0, -1)); (hit is not None) and self.hull(hit[0] - V(0, 0, 0.02 * m), (0.05 * m, 0.05 * m, 0.04 * m), bone, sh(mixc(col, self.pale, 0.5), 0.98), k=12, jit=0.05, mat=GSKIN, tag='wart', bev=0)
        self.earr = (w * 0.95, m * ears[0]); self.jnt['Ears'] = [[w * 0.95, cy + 0.10 * h, 0], [w * 0.95 + m * ears[0], cy + 0.10 * h, 0]]; self.eyes = self.eyes or [[float(x) for x in p(s * ex, ey, ez)] + [er * m] for s in (-1, 1)]
        self.hp = p; self.hr = m; return p

    def ear(self, s, base, m, ears, bone='Ears', col=None, notch=1.0, hook=None, n=8):
        """a long ear: a rim that rolls over a hollow, thin at the tip, a bite or two out of its lower edge"""
        L, up, back, W = ears; b = V(base); a = unit(V(s, up, -back)); u = flat(V(0, 1, -0.05), a); f = cross(a, u) * s; f = f if f[2] > 0 else -f; col = self.st(0) if col is None else col; inner = mixc(self.pink, hexc(0x6a2a22), 0.18); rings = []; R = self.rr; cut = R.uniform(0.45, 0.62)
        prof = [0.44, 0.80, 1.0, 0.96, 0.82, 0.62, 0.36, 0.10]; cur = [0.0, 0.03, 0.05, 0.05, 0.03, -0.02, -0.10, -0.22]
        for i in range(n):
            t = i / (n - 1); c = b + a * L * m * t + u * m * L * (cur[i] - 0.02) ; k = W * m * prof[i]; th = m * 0.085 * (1 - 0.72 * t); lo = 1.0 - notch * (0.42 * math.exp(-((t - cut) / 0.07) ** 2) + 0.22 * math.exp(-((t - cut + 0.24) / 0.05) ** 2))
            rings.append([c + u * k * 0.62 + f * th * 0.2, c + u * k * 0.44 + f * th * 1.5, c + u * k * 0.04 - f * th * 0.6, c - u * k * 0.40 * lo + f * th * 0.9, c - u * k * 0.56 * lo, c - u * k * 0.20 * lo - f * th * 1.5, c + u * k * 0.30 - f * th * 1.7])
        def paint(q, nn, t): g = float((q - b) @ a) / (L * m); hollow = nn @ f > 0.25; return mixc(col, inner, 0.80 * (1 - 0.4 * g)) if hollow and abs(float((q - (b + a * g * L * m)) @ u)) < W * m * 0.36 else mixc(col, self.pink, 0.45 * sstep(0.55, 1.0, g))
        self.loft(rings, bone, paint, hard=[1, 1, 0, 1, 1, 0, 1], mat=GSKIN, bev=0.10, ends=('round', 'point'), rigid=True, tag='ear', lit=0.25)
        if hook: q = b + a * L * m * hook[0] - u * W * m * 0.5 * prof[min(n - 1, int(hook[0] * (n - 1)))]; r = m * hook[1]; self.strand([q + u * math.cos(z) * r + a * math.sin(z) * r - u * r * 0.7 for z in [i / 8 * TAU for i in range(8)]], r * 0.26, bone, hexc(0xd8a040), sec=ngon(5), n=11, close=True, up=tuple(f), mat=BRASS, bev=0, rigid=True, tag='ring')
    def tuft(self, at, dirs, L, w, bone, col, T=None, bend=(0, -0.5, -0.4)):
        for i, d in enumerate(dirs): d = unit(V(d)); l = L * self.rr.uniform(0.75, 1.2); a = V(at) + d * w * 0.3; self.clump([a, a + d * l * 0.5 + V(bend) * l * 0.12, a + d * l + V(bend) * l * 0.5], w * self.rr.uniform(0.8, 1.2), (T or w * 0.35), bone, mixc(col, hexc(0xffffff), 0.10 * (i % 2)), up=lambda q, t, a=a: unit(q - V(at) + d * 0.2 + V(0, 0.2, -0.3)), st=5, mat=FUR, under=True, tag='hair')

    # ---------------------------------------------------------------- limbs
    def leg(self, s, hip, knee, ank, r, bone=None, foot=(24, 13, 9), toes=3, col=None, wrap=None, shoe=None, pad=None, kn=0.95, pants=None, turn=0.22):
        """hip, knee, ankle for the right hand side of the picture (x > 0). foot: how long, wide, high"""
        X = lambda q: V(q[0] * s, q[1], q[2]); bone = bone or ('LegFront' if s > 0 else 'LegBack'); a, k, b = X(hip), X(knee), X(ank); T = self.st; self.part(bone, a, [[float(x) for x in k], [float(x) for x in b]]); c0 = T(1 if s > 0 else 2) if col is None else col; back = -1 if knee[2] > (hip[2] + ank[2]) / 2 else 1
        up_ = lerp(a, k, 0.45) + V(s * r * 0.16, 0, -back * r * 0.18); sh_ = lerp(k, b, 0.38) + V(0, 0, back * r * 0.30); dn = lambda q, n, t: sh(c0, 0.84 + 0.16 * sstep(b[1], a[1], q[1]))
        self.strand([a + unit(a - k) * r * 0.3, up_, k, sh_, b + (b - k) * 0.02], [r * 1.18, r * 1.08, r * 0.80, r * 0.84, r * 0.56], bone, dn, sec=SOFT7, n=13, mat=GSKIN, up=(0, 0, 1), ends=('round', 'open'), bev=0.12, tag='leg', lit=0.3)
        self.hull(k + V(0, r * 0.1, -back * r * 0.40), (r * 0.60, r * 0.70, r * 0.42), bone, sh(c0, 1.02), k=18, jit=0.05, mat=GSKIN, tag='knee', bev=0.10)
        if pants is not None: self.strand([a + unit(a - k) * r * 0.3, up_, lerp(k, a, 0.10)], [r * 1.40, r * 1.42, r * 1.22], bone, pants, sec=ngon(8, 80), n=7, mat=CLOTH, up=(0, 0, 1), ends=('round', 'open'), jag=0.05, bev=0.10, tag='pants', lit=0.3)
        L, W, Hh = foot; f = unit(V(s * turn, 0, 1)); x = cross((0, 1, 0), f); g = 0.5; he = V(b[0], g, b[2]) - f * L * 0.26; fc = shoe[1] if shoe else c0; mt = shoe[0] if shoe else GSKIN
        rings = []       # the foot: heel, instep, ball; toes in front of it
        for u, wd, ht, lift in ((-0.30, 0.50, 0.50, 0.10), (-0.16, 0.74, 0.92, 0), (0.06, 0.78, 1.10, 0), (0.30, 0.92, 0.80, 0), (0.52, 1.0, 0.58, 0), (0.66, 0.92, 0.46, 0.02)):
            o = V(b[0], g, b[2]) + f * L * u; h_ = Hh * ht; w2 = W * wd / 2; rings.append([o + x * w2 + V(0, Hh * lift, 0), o + x * w2 * 0.92 + V(0, h_ * 0.55, 0), o + x * w2 * 0.42 + V(0, h_, 0), o - x * w2 * 0.42 + V(0, h_, 0), o - x * w2 * 0.92 + V(0, h_ * 0.55, 0), o - x * w2 + V(0, Hh * lift, 0)])
        self.loft(rings, bone, (lambda q, n, t: sh(fc, 0.92 if n[1] < 0.2 else 1.02)), hard=[1, 1, 1, 1, 1, 1], mat=mt, bev=0.12, ends=('round', 'round'), rigid=True, tag='foot')
        if not shoe or shoe[2:] == (1,):
            for i in range(toes):
                t = (i / (toes - 1) * 2 - 1) if toes > 1 else 0; d = unit(f + x * t * 0.42); o = V(b[0], g, b[2]) + f * L * 0.56 + x * t * W * 0.34; q = W * 0.24 * (1.12 if i == (0 if s > 0 else toes - 1) else 0.95); l = L * 0.30 * (1 - 0.12 * abs(t))
                self.strand([o + V(0, q * 1.0, 0), o + d * l * 0.55 + V(0, q * 1.25, 0), o + d * l + V(0, q * 0.62, 0)], [(q, q * 0.95), (q * 1.02, q * 0.95), (q * 0.86, q * 0.74)], bone, sh(c0, 0.98), sec=H6, n=5, mat=GSKIN, up=(0, 1, 0), ends=('open', 'round'), rigid=True, tag='toe')
                self.strand([o + d * l * 0.92 + V(0, q * 1.0, 0), o + d * (l + q * 0.9) + V(0, q * 0.86, 0), o + d * (l + q * 1.9) + V(0, q * 0.12, 0)], [(q * 0.70, q * 0.42), (q * 0.56, q * 0.36), (q * 0.12, q * 0.1)], bone, hexc(0x4a3a26), sec=ngon(4, 45), n=3, mat=HORN, up=(0, 1, 0), ends=('open', 'point'), bev=0, rigid=True, tag='nail')
        if wrap is not None: self.wrap(b, k, 0.02, wrap[1], r * 0.74, bone, wrap[0], turns=wrap[2] if len(wrap) > 2 else 4)
        if pad is not None: self.shield_(k + V(0, r * 0.1, -back * r * 0.75), unit(V(s * 0.12, 0.05, -back)), r * pad[1], bone, pad[0])
        return a, k, b
    def wrap(self, a, b, t0, t1, r, bone, col, turns=4, w=None, mat=CLOTH):
        """a rag wound round a limb, from a toward b; its end hangs loose"""
        ax = Axis([a, lerp(V(a), V(b), 0.5), b], [r * 0.96, r * 1.13, r * 1.24]); w = w or r * 0.46
        for i in range(turns): t = t0 + (t1 - t0) * i / max(1, turns); q = [ax.on(t + (t1 - t0) / turns * 0.5 * math.sin(z) * (0.4 if i % 2 else -0.4), z) for z in [j / 9 * TAU for j in range(9)]]; self.strand(q, (w * self.rr.uniform(0.85, 1.1), r * 0.20), bone, sh(col, self.rr.uniform(0.86, 1.10)), sec=[(12, 1, 1), (90, 0.9, 0), (168, 1, 1), (270, 0.5, 0)], n=11, close=True, up=ax.out, mat=mat, bev=0.06, rigid=True, tag='wrap')
    def arm(self, s, sho, elb, wri, r, bone=None, hand='fist', haft=None, col=None, wrap=None, claws=True, fl=1.0, fingers=3, hs=1.0, aim=None, curl=None, sleeve=None):
        """hand: fist (round a haft: the line it holds, as a direction) or paw (open). hs: how big the hand is"""
        X = lambda q: V(q[0] * s, q[1], q[2]); bone = bone or ('ArmFront' if s > 0 else 'ArmBack'); a, e, w = X(sho), X(elb), X(wri); self.part(bone, a, [[float(x) for x in e], [float(x) for x in w]]); T = self.st; c0 = T(2 if s > 0 else 1) if col is None else col; o = unit(e * 2 - a - w)
        dn = lambda q, n, t: sh(mixc(c0, self.pale, 0.10), 0.96)
        self.strand([a + V(0, r * 0.2, 0), lerp(a, e, 0.42) + V(s * r * 0.10, 0, 0), e, lerp(e, w, 0.36) + V(s * r * 0.08, 0, 0), w], [r * 1.05, r * 1.0, r * 0.78, r * 0.98, r * 0.66], bone, dn, sec=SOFT7, n=13, mat=GSKIN, up=(0, 0, 1), ends=('round', 'round'), bev=0.12, tag='arm', lit=0.3)
        self.hull(e + o * r * 0.42, (r * 0.50, r * 0.52, r * 0.40), bone, sh(c0, 1.02), k=16, jit=0.05, mat=GSKIN, tag='elbow', bev=0.10); self.hull(a + V(s * r * 0.06, 0, 0), (r * 1.14, r * 1.16, r * 1.12), bone, sh(c0, 1.0), k=30, jit=0.04, mat=GSKIN, tag='shoulder', bev=0.07)
        yk = V(a[0] * 0.30, a[1] - r * 0.35, a[2] + r * 0.1); self.strand([yk, lerp(yk, a, 0.55) + V(0, r * 0.12, 0), a], [r * 1.75, r * 1.55, r * 1.10], 'Body', sh(c0, 1.0) if getattr(self, 'tpaint', None) is None else self.tpaint, sec=SOFT7, n=5, mat=GSKIN, up=(0, 0, 1), ends=('round', 'round'), bev=0.10, tag='yoke', lit=0.3)
        if sleeve is not None:      # a short sleeve, and what joins it to the shirt; M.sew() makes them one
            sc, st_ = sleeve[0], sleeve[1]; sm = sleeve[2] if len(sleeve) > 2 else CLOTH; self.strand([a + V(0, r * 0.2, 0), lerp(a, e, st_ * 0.5), lerp(a, e, st_)], [r * 1.42, r * 1.46, r * 1.62], bone, sc, sec=ngon(9, 80), n=6, mat=sm, up=(0, 0, 1), ends=('round', 'open'), jag=0.06, bev=0.10, tag='sleeve', lit=0.3)
            self.strand([yk + V(0, r * 0.1, 0), lerp(yk, a, 0.6) + V(0, r * 0.22, 0), a], [r * 2.0, r * 1.84, r * 1.42], 'Body', sc, sec=ngon(9, 80), n=5, mat=sm, up=(0, 0, 1), ends=('round', 'round'), bev=0.10, tag='sleeve', lit=0.3)
        if wrap is not None: self.wrap(w, e, 0.04, wrap[1], r * 0.84, bone, wrap[0], turns=wrap[2] if len(wrap) > 2 else 4)
        fd = unit(w - e); aim = unit(X(aim)) if aim is not None else fd; pr = r * 0.92 * hs; self.grip = None
        if hand == 'fist':
            hx = unit(X(haft)) if haft is not None else V(0, 0, 1); hx = unit(hx - aim * float(hx @ aim) * 0.6); c = w + aim * pr * 1.15; sd = unit(cross(hx, aim)); sd = sd if sd[0] * s > 0 else -sd      # sd: out from the body, the back of the hand
            rh = pr * 0.36; self.grip = (c, hx, sd, rh); self.hull(c + sd * pr * 0.36 - aim * pr * 0.30, (pr * 0.46, pr * 0.74, pr * 0.82), bone, sh(c0, 1.0), axes=(sd, aim, hx), k=16, mat=GSKIN, tag='palm', bev=0.10, sq=0.86)
            nf = fingers; fr = pr * 0.80 / nf * 0.86
            for i in range(nf):
                z = ((i + 0.5) / nf * 2 - 1) * pr * 0.86; o2 = c + hx * z; pts = [o2 - hx * z * 0.35 + sd * rh * 1.7 - aim * rh * 1.4, o2 + sd * rh * 2.1 + aim * rh * 0.75, o2 + sd * rh * 0.75 + aim * rh * 2.25, o2 - sd * rh * 1.15 + aim * rh * 1.55, o2 - sd * rh * 1.4 - aim * rh * 0.35]; self.strand(pts, [(fr * 0.50, fr * 0.45), (fr * 1.24, fr * 1.16), (fr * 1.04, fr * 1.04), (fr * 0.98, fr * 0.92), (fr * 0.70, fr * 0.66)], bone, lambda q, n, t, o3=o2 + sd * rh * 2.1 + aim * rh * 0.75: mixc(sh(c0, 0.99), self.pale, 0.35 * sstep(fr * 1.7, fr * 0.6, float(np.linalg.norm(V(q) - o3)))), sec=H6, n=9, mat=GSKIN, up=lambda q, t, o2=o2: unit(q - o2), ends=('round', 'round'), rigid=True, tag='finger')
            z0 = c + hx * pr * 0.62; self.strand([c + sd * pr * 0.35 - aim * pr * 0.35 + hx * pr * 0.4, z0 - sd * rh * 0.6 - aim * rh * 1.5 + hx * pr * 0.05, z0 - sd * rh * 1.75 - aim * rh * 0.2, z0 - sd * rh * 1.6 + aim * rh * 0.95], [fr * 1.05, fr * 1.05, fr * 0.95, fr * 0.66], bone, sh(c0, 1.05), sec=H6, n=6, mat=GSKIN, up=tuple(hx), ends=('round', 'round'), rigid=True, tag='thumb')
        elif hand == 'knuckle':      # a great ape's: he leans on the middles of his fingers. haft: the way the back of his hand looks
            bk = V(*X(haft)) if haft is not None else V(0, 0, 1); bk = unit(bk - aim * float(bk @ aim)); sd = unit(cross(aim, bk)); sd = sd if sd[0] * s > 0 else -sd; c = w + aim * pr * 0.80; self.grip = (c, aim, bk, pr)
            self.hull(c + bk * pr * 0.04, (pr * 0.92, pr * 0.90, pr * 0.52), bone, sh(c0, 1.0), axes=(sd, aim, bk), k=18, mat=GSKIN, tag='palm', bev=0.10, sq=0.86); fr = pr * 0.80 / fingers * 1.02
            for i in range(fingers):
                t = (i + 0.5) / fingers * 2 - 1; q = 1.0 - 0.10 * abs(t - 0.1); b0 = c + aim * pr * 0.50 + sd * t * pr * 0.80 + bk * pr * 0.10; k1 = b0 + aim * pr * 0.72 * q + bk * pr * 0.16; k2 = k1 - bk * pr * 0.62 + aim * pr * 0.16; k3 = k2 - aim * pr * 0.62 * q - bk * pr * 0.05
                self.strand([b0 - aim * pr * 0.30, b0 + aim * pr * 0.22 + bk * pr * 0.14, k1, lerp(k1, k2, 0.5) + aim * pr * 0.14, k2, k3], [(fr * 0.8, fr * 0.7), (fr * 1.10, fr * 1.05), (fr * 1.12, fr * 1.12), (fr * 1.02, fr * 0.98), (fr * 0.98, fr * 0.92), (fr * 0.66, fr * 0.62)], bone, lambda q_, n, t_, kk=k1: mixc(sh(c0, 0.99), self.pale, 0.40 * sstep(fr * 2.0, fr * 0.6, float(np.linalg.norm(V(q_) - kk)))), sec=H6, n=11, mat=GSKIN, up=tuple(sd), ends=('round', 'round'), rigid=True, tag='finger')
            z0 = c - sd * pr * 0.86 - bk * pr * 0.10; self.strand([z0 - aim * pr * 0.45, z0 - sd * pr * 0.16 + aim * pr * 0.20, z0 + aim * pr * 0.72 - bk * pr * 0.26, z0 + sd * pr * 0.42 + aim * pr * 1.02 - bk * pr * 0.52], [fr * 1.05, fr * 1.15, fr * 1.02, fr * 0.66], bone, sh(c0, 1.05), sec=H6, n=7, mat=GSKIN, up=tuple(bk), ends=('round', 'round'), rigid=True, tag='thumb')
        else:
            cu = X(curl) if curl is not None else V(0, 0, 0.6); sd = cross(V(0, 0, 1), aim); sd = unit(sd) if sd @ sd > 0.05 else V(1, 0, 0); bk = unit(-(cu - aim * float(cu @ aim))) if np.linalg.norm(cu - aim * float(cu @ aim)) > 0.05 else V(0, 0, -1); sd = unit(cross(aim, bk)); c = w + aim * pr * 0.95; self.grip = (c, aim, bk, pr)
            self.hull(c, (pr * 0.92, pr * 0.95, pr * 0.46), bone, sh(c0, 1.0), axes=(sd, aim, bk), k=16, mat=GSKIN, tag='palm', bev=0.10, sq=0.88); fr = pr * 0.30; FL = pr * 1.7 * fl
            def fg(b0, d, l, q, tag='finger'):
                d = unit(d); m_ = b0 + d * l * 0.5; e_ = m_ + unit(d + unit(cu) * 0.8) * l * 0.5; self.strand([b0 - d * q * 0.5, lerp(b0, m_, 0.55) + bk * q * 0.12, m_ + bk * q * 0.18, e_], [q * 1.08, q * 0.94, q * 1.0, q * 0.72], bone, sh(c0, self.rr.uniform(0.95, 1.05)), sec=H6, n=6, mat=GSKIN, up=tuple(bk), ends=('round', 'round'), rigid=True, tag=tag)
                if claws: h = unit(d * 0.4 + unit(cu)); self.strand([e_ - h * q * 0.3, e_ + h * q * 0.9, e_ + unit(h + unit(cu) * 0.6) * q * 2.1], [q * 0.56, q * 0.42, q * 0.08], bone, hexc(0x4a3a26), sec=ngon(4, 45), n=3, mat=HORN, up=tuple(bk), ends=('open', 'point'), bev=0, rigid=True, tag='nail')
            for i in range(fingers): t = (i / (fingers - 1) * 2 - 1) if fingers > 1 else 0; fg(c + aim * pr * 0.72 + sd * t * pr * 0.66, aim + sd * t * 0.34, FL * (1 - 0.12 * abs(t)), fr)
            ts = -1 if sd[0] * s > 0 else 1; fg(c + sd * ts * pr * 0.62 + aim * pr * 0.05 - bk * pr * 0.15, aim * 0.75 + sd * ts * 0.85 - bk * 0.3, FL * 0.74, fr * 1.12, 'thumb')
        return a, e, w

    # ---------------------------------------------------------------- the trunk and what is worn
    def trunk(self, rings, bone='Body', col=None, k=12, mat=GSKIN, hard=None, tag='trunk', ragged=0.0, ends=('round', 'round'), sq=1.0, lit=0.2, bev=0.10, tone=1.0, fold=0.0, paint=None):
        """rings: (y, z of its middle, half width, half depth, belly: how much further it stands out in front, [x]) from the bottom up"""
        col = self.st(0) if col is None else col; self.tpaint = (paint if paint is not None else col) if mat == GSKIN else getattr(self, 'tpaint', None); out = []; R = self.rr; ph = [R.uniform(-1, 1) for _ in range(k)]
        for i, q in enumerate(rings):
            y, z, w, d, b = q[:5]; x0 = q[5] if len(q) > 5 else 0.0; r = []
            for j in range(k):
                a = j / k * TAU; sx, cz = math.sin(a), math.cos(a); f = 1 + fold * (0.5 if j % 2 else -0.5) * (1.0 if i < len(rings) - 1 else 0.2); x = math.copysign(abs(sx) ** sq, sx) * w * f; zz = math.copysign(abs(cz) ** sq, cz) * d * f; zz *= (1 + b) if cz > 0 else 1.0; r.append((x0 + x, y + (ragged * ph[j] * (1.0 if j % 2 else -0.6) if i == 0 and ragged else 0), z + zz))
            out.append(r)
        return self.loft(out, bone, paint or (lambda q, n, t: sh(col, tone * (1.0 + 0.05 * n[2]))), hard=hard or [1] * k, mat=mat, bev=bev, ends=ends, rigid=True, tag=tag, lit=lit)
    def belt(self, y, z, w, d, h, bone='Body', col=hexc(0x5a3a24), k=14, buckle=None, sq=1.0, b=0.0, mat=LEATHER, tilt=0.0):
        pt = []
        for j in range(k): a = j / k * TAU; sx, cz = math.sin(a), math.cos(a); pt.append((math.copysign(abs(sx) ** sq, sx) * w, y + tilt * sx * w, z + math.copysign(abs(cz) ** sq, cz) * d * ((1 + b) if cz > 0 else 1)))
        self.strand(pt, (h * 0.20, h * 0.5), bone, col, sec=[(0, 1, 1), (60, 1, 1), (120, 1, 1), (180, 1, 1), (240, 1, 1), (300, 1, 1)], n=k + 1, close=True, up=(0, 1, 0), mat=mat, bev=0.10, rigid=True, tag='belt')
        if buckle is not None: c = V(0, y, z + d * (1 + b) + h * 0.2); r = h * 0.72; self.strand([c + V(x * r, yy * r, 0) for x, yy in ((-1, -0.9), (1, -0.9), (1, 0.9), (-1, 0.9))], (h * 0.12, h * 0.14), bone, buckle, sec=BLOCK, n=13, close=True, up=(0, 0, 1), mat=IRON, bev=0, rigid=True, tag='buckle')
    def strip(self, at, d, L, w, bone, col, out, n=4, mat=CLOTH, T=1.2, wave=0.5, rag=0.18, under=True, prof=None):
        """a strip of cloth or hide that hangs from `at` along d, its end torn"""
        at, d, out = V(at), unit(V(d)), unit(V(out)); x = unit(cross(d, out)); rows = []; R = self.rr
        for i in range(n):
            t = i / (n - 1); c = at + d * L * t + out * math.sin(t * 3.0) * wave * w * 0.3; k = w / 2 * (prof(t) if prof else (1.0 - 0.18 * t)); j = [R.uniform(-1, 1) * rag * L * (1 if i == n - 1 else 0) for _ in range(4)]; rows.append([c - x * k + d * j[0], c - x * k * 0.34 + out * w * 0.10 + d * j[1], c + x * k * 0.36 - out * w * 0.02 + d * j[2], c + x * k + d * j[3]])
        self.sheet(rows, out, T, bone, col, hard=[1, 1, 1, 1], mat=mat, rigid=True, tag='strip', bev=0.05, lit=0.25)
    def shield_(self, c, n, r, bone, col, mat=IRON, k=7, spike=0.0, T=None, dome=0.28, rim=None):
        """a small round plate: a knee piece, a shoulder piece, a boss"""
        n = unit(V(n)); x = flat(V(0, 1, 0) if abs(n[1]) < 0.8 else V(1, 0, 0), n); y = cross(n, x); c = V(c); self.shard([c + (x * math.cos(a) + y * math.sin(a)) * r for a in [i / k * TAU for i in range(k)]], n, T or r * 0.22, bone, col, dome=r * dome, mat=mat, tag='plate', back=True)
        if spike: self.strand([c + n * r * dome * 0.6, c + n * (r * dome + spike)], [(r * 0.22, r * 0.22), (r * 0.03, r * 0.03)], bone, sh(col, 1.15), sec=ngon(5), n=3, mat=mat, up=tuple(x), ends=('open', 'point'), bev=0, rigid=True, tag='spike')
    def lay(self, pts, d=0.6, frm=(0, 0, 1), i0=0, far=60, skip=()):
        S = self.outside(i0); o = []; self.__dict__.setdefault('laid', set()).add(self.n)      # the piece made next lies on what is there: it is laid again when that has become whole (relay)
        for q in pts:
            q = V(q); n = unit(V(frm(q) if callable(frm) else frm)); h = S.ray(q + n * far, -n, far * 2); o.append(h[0] + n * d if h else q)
        return o
    def studs(self, pts, n, r, bone, col=hexc(0xb8a888), mat=IRON):
        for q in pts: self.hull(V(q), (r, r, r * 0.7), bone, col, axes=(flat(V(1, 0.1, 0), unit(V(n))), cross(unit(V(n)), flat(V(1, 0.1, 0), unit(V(n)))), unit(V(n))), k=8, mat=mat, bev=0, tag='stud')

    # ---------------------------------------------------------------- out
    def turn(self, role, back=False):
        """arms and legs are held away from the body while it is made one, so that a hand does not grow into a hip: the turn about shoulder or hip, or its opposite"""
        k = 'Arm' if role.startswith('Arm') else 'Leg' if role.startswith('Leg') else None; a = math.radians(self.spread.get(role, self.spread.get(k, 0.0))) if k else 0.0
        if not a or role not in self.piv: return None
        sg = 1 if self.piv[role][0] >= 0 else -1; a = a * sg * (-1 if back else 1); c, s_ = math.cos(a), math.sin(a); o = np.array(self.piv[role], float); R = np.array([[c, -s_, 0], [s_, c, 0], [0, 0, 1.0]]); return lambda P, vec=False: (np.asarray(P, float) @ R.T) if vec else (np.asarray(P, float) - o) @ R.T + o
    def bone_of(self, q, p):
        """the bone that a point of a solid follows"""
        if q.get('share'): return q['share'](V(p))
        r = q['role']; J = self.jnt.get(r); t = q['tag']; fn = getattr(self, 'boneof', {}).get(r)
        if fn:
            b = fn(V(p), t)      # (None: as it would be without)
            if b is not None: return b
        if r == 'Body': return 'Hip' if p[1] < self.waist else 'Chest'
        if r == 'Head': return 'Jaw' if t in self.JAWS else 'Head'
        if r == 'Ears': return 'EarF' if p[0] > 0 else 'EarB'
        if r in ('Tail', 'Prop'): return r
        n = {'ArmFront': 'ArmF', 'ArmBack': 'ArmB', 'LegFront': 'LegF', 'LegBack': 'LegB'}[r]
        if J is None: return n + '1'
        a, b = V(J[0]), V(J[1]); d = unit(b - a); e = float((V(p) - a) @ d); L = float(np.linalg.norm(b - a))
        if r in getattr(self, 'flap', ()): return n + ('2' if abs(p[0]) > abs(a[0]) else '1')
        up = unit(V(self.piv[r]) - a); mid = unit(d - up) if np.linalg.norm(d - up) > 1e-3 else d; e1 = float((V(p) - a) @ mid); return n + ('3' if e > L * (0.97 if t not in ('palm', 'finger', 'thumb', 'foot', 'toe') else 0.80) and e1 > 0 else '2' if e1 > 0 else '1')
    JAWS = {'jaw', 'throat', 'lip2', 'lip_l', 'gum_l', 'tooth_l', 'tusk', 'tongue', 'goatee'}
    def write(self, name, height, reach=None, lean=1.0, reachk=1.0, beast=False, floor=0.30, keep=0.08, kids=None, tris=(8200, 2300, 2000, 760), vox=None, fillet=1.0, waist=None, ground=0.4):
        P0 = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'out', 'folk'); os.makedirs(P0, exist_ok=True); k = height / 150.0; vox = vox or 0.62 * k ** 0.9; tris = tuple(int(x) for x in os.environ['TRIS'].split(',')) if os.environ.get('TRIS') else tris; body = self.piv['Body']; self.waist = waist if waist is not None else body[1] + 0.13 * height; self.tags = getattr(self, 'tag_', {})
        self.JAWS = set(self.JAWS) | set(getattr(self, 'jawtags', ()) or ()); X = {r: self.turn(r) for r in ROLES}; X = {r: f for r, f in X.items() if f}; Xi = {r: self.turn(r, True) for r in X}; held = lambda q: any(a <= q < (self.n if b is None else b) for a, b in self.held_)
        skin = [q for q in self.src if (q['tag'] in self.hide if self.hide else q['mat'] == GSKIN and q['tag'] not in self.NOMERGE) and not held(q['pid'])]; SK = getattr(self, 'skinkind', 5 if self.hide else 4); groups = [('skin', skin, tris, fillet, 260)]
        for g, tags, t, soft, n in self.sewn: L_ = [q for q in self.src if q['tag'] in tags and q['mat'] != GSKIN and not (self.hide and q['tag'] in self.hide) and not held(q['pid'])]; groups.append((g, L_, t, soft, n))
        dead = {q['pid'] for _, L_, *_ in groups for q in L_}; wh = []; wh_mat = {g[0]: (g[1][0]['mat'] if g[1] else CLOTH) for g in groups}
        self.F = [f for f in self.F if self.K[f[0]] not in dead]; self.lo.F = [f for f in self.lo.F if self.lo_of.get(self.lo.K[f[0]]) not in dead]
        made = {}; Hs = [(fw.make(L_, vox, X, n=n, soft=soft, floor=ground if g == 'skin' else None) if L_ else None) for g, L_, tr, soft, n in groups]; sk = Hs[0]
        for G in Hs[1:]:
            if G and sk: fw.tuck(sk, G, 1.5 * k, 4.5 * k)
        # the coarse surfaces as they stand at rest, among everything else, so that the shade is right
        def rest(P_, W_, vec=False):
            o = P_.copy()
            for r, f in Xi.items(): w = sum(W_[:, fw.BI[b]] for b in ({'ArmFront': ('ArmF1', 'ArmF2', 'ArmF3'), 'ArmBack': ('ArmB1', 'ArmB2', 'ArmB3'), 'LegFront': ('LegF1', 'LegF2', 'LegF3'), 'LegBack': ('LegB1', 'LegB2', 'LegB3')}[r])); o += (f(P_, vec) - P_) * w[:, None]
            return o
        at = []; Pv = [tuple(p) for p in self.P]; Fv = [tuple(int(i) for i in f) for f in self.F]
        for (g, L_, tr, soft, n), H in zip(groups, Hs):
            if not L_: continue
            H['Xinv'] = {r: (lambda P, f=f: f(P)) for r, f in Xi.items()}; C = fw.colours(H, 9 if g == 'skin' else 3); W = fw.weights(H, self.bone_of, n=int(60), slow=['Jaw'] if g == 'skin' else None); cv = fw.cavity(H)
            if g != 'skin': W = self.hem(H, W)
            Pr = rest(H['V'], W); o = len(Pv); Pv += [tuple(p) for p in Pr]; Fv += [tuple(int(q) + o for q in t) for t in H['T']]; at.append((g, L_, tr, H, C, W, cv, Pr))
        air = BVHTree.FromPolygons(Pv, Fv); far = 0.16 * height
        for g, L_, tr, H, C, W, cv, Pr in at:
            hd = np.array([{'Head': 1.0, 'Ears': 0.55}.get(L_[j]['role'], 0.0) or (1.0 if L_[j]['tag'] in ('finger', 'thumb') else 0.7 if L_[j]['tag'] in ('palm', 'toe') else 0.12) for j in H['near'][:, 0]]) if g == 'skin' else np.full(len(H['V']), 0.3)
            for _ in range(5): hd = H['A'] @ hd
            see = fw.seen({'V': Pr, 'N': fw.vnormals(Pr, H['T']), 'A': H['A']}, air, far); hd = hd * fw.unstep(see, 0.10, 0.30)      # what nobody sees needs no facets
            hol = np.array([1.0 if L_[j].get('cut') else 0.0 for j in H['near'][:, 0]]); hd = np.maximum(hd, 0.32 * hol)      # (but a mouth opens)
            lods = []
            for t in tr[:2]: v, tt = fw.cut(H, t, hd); v = v - fw.vnormals(v, tt) * 0.45 * k if g != 'skin' and t == tr[1] else v; P_, N_, (C_, W_, cv_, hl_), ix = fw.corners(H, v, tt, [C, W, cv, hol], inset=float(os.environ.get('INSET', '0.14')) if g == 'skin' else 0.30); H.setdefault('hol', []).append(hl_); lods.append((P_, N_, np.clip(C_, 0, 1), W_, cv_, ix))
            if g in getattr(self, 'soften', {}):      # (NOTES 578) long hair is lit as the body under it is, more than lock by lock: (how much, over how far)
                q_, R_ = self.soften[g]
                for i_, (P_, N_, *z_) in enumerate(lods): kt = cKDTree(P_); nb = kt.query_ball_point(P_, R_); Ns = np.array([np.mean(N_[b_], 0) for b_ in nb]); Ns /= np.maximum(np.linalg.norm(Ns, axis=1, keepdims=True), 1e-6); N2 = N_ * (1 - q_) + Ns * q_; N2 /= np.maximum(np.linalg.norm(N2, axis=1, keepdims=True), 1e-6); lods[i_] = (P_, N2, *z_)
            wh.append((g, lods, H)); print(f"  {g}: {len(H['V'])} fine corners, facets {' / '.join(str(len(l[5])) for l in lods)}")
        for li, M in ((0, self), (1, self.lo)): self.relay(M, [q for g_ in groups for q in g_[1] if not q.get('cut')], [{'V': lods[li][0], 'T': lods[li][5]} for g, lods, H in wh], k)
        for gi, (g, lods, H) in enumerate(wh):
            for li, M in ((0, self), (1, self.lo)):
                P_, N_, C_, W_, cv_, ix = lods[li]; Pr, Nr = rest(P_, W_), rest(N_, W_, True); b = len(M.P); pid = M.n; M.P += [q for q in Pr]; M.N += [unit(q) for q in Nr]; M.C += [q for q in C_]; M.T += [(gi, li, i, 0.0) for i in range(len(P_))]; M.W += [{'Body': 1.0}] * len(P_); M.K += [pid] * len(P_); M.lit += [(0.30 if g == 'skin' else 0.22) + 0.16 * float(x) for x in H['hol'][li]]; M.F += [tuple(int(b + q) for q in f) for f in ix]; M.n += 1; M.__dict__.setdefault('tag_', {})[pid] = 'whole_' + g
                if li == 0: near = pid
                else: self.lo_of[pid] = near
        isw = lambda K_, M: M.tag_.get(K_, '').startswith('whole_'); gl = self.glow
        for i in range(len(self.T)): self.T[i] = tuple(self.T[i][:4]) + ((1,) if i in gl else (0,))
        gone = self.finish(reach=reach or self.H * 0.20, floor=floor, drop=keep, tint=(0.66, 0.58, 0.60)); gl2 = [t[4] for t in self.T]
        # what each corner is dyed with: (how much, which), and what is left of its colour
        def dye(c, kind):
            c = V(c)
            if getattr(self, 'nodye', False): return 0.0, np.clip(c, 0, 1)      # (NOTES 594) there is only one of him: every colour as it is painted
            b = SK0 if kind == 1 else CL0; q = float(min(1.0, max(0.0, np.min(c / np.maximum(b, 1e-3))))); return q, np.clip(c - b * q, 0, 1)
        PL = ('wrap', 'pants', 'patch', 'plain', 'bag_', 'whole_plain')
        def acc_bones(M, i):      # a carved piece: whole pieces follow whole bones, but for what is long
            r_ = max(M.W[i].items(), key=lambda q: q[1])[0]; kk = M.K[i] if M is self else self.lo_of.get(M.K[i]); t = self.tags.get(kk, '') if M is not self else M.tag_.get(M.K[i], ''); p = V(M.P[i])
            if r_.startswith('Arm') and held(kk): return {('ArmF3' if r_ == 'ArmFront' else 'ArmB3'): 1.0}
            J = self.jnt.get(r_)
            if r_ == 'Body':
                al = getattr(self, 'along', None)      # (NOTES 579) along: (tags that follow the cloth under them corner by corner, tags that do it as a whole, the bones at a place)
                if al and t in al[0]: return al[2](p)
                if al and t in al[1]: return al[2](self.mid[kk])
                if t in ('strip', 'apron'): a, b = self.span[kk]; u = max(0.0, min(1.0, (a - p[1]) / max(1e-3, a - b))) ** 1.2; hi = a > self.waist + 0.10 * height; return {'Cape': u, 'Chest': 1 - u} if hi else {'Rag': u * 0.75, 'Hip': 1 - u * 0.75}
                if t == 'cape': a, b = self.span[kk]; u = max(0.0, min(1.0, (a - p[1]) / max(1e-3, a - b))); return {'Cape': u * 0.5, 'Chest': 1 - u * 0.5}
                fn = getattr(self, 'boneof', {}).get(r_)
                b = fn(self.mid[kk], t) if fn else None
                if b is not None: return b if isinstance(b, dict) else {b: 1.0}
                a, b = self.span[kk]; y = p[1] if a - b > 0.10 * height else self.mid[kk][1]; u = sstep(self.waist - 0.05 * height, self.waist + 0.05 * height, y); w = {'Hip': 1 - u, 'Chest': u}
                return self.legs(p, w) if t in ('sack', 'robe', 'inside') else w
            if r_.startswith('Leg') or r_.startswith('Arm'):
                n = {'ArmFront': 'ArmF', 'ArmBack': 'ArmB', 'LegFront': 'LegF', 'LegBack': 'LegB'}[r_]
                if J is None or t == 'shield': return {n + '1': 1.0}
                if t == 'chain': return {n + '2': 1.0}      # (what hangs from the irons on a wrist goes with the irons)
                a, b = V(J[0]), V(J[1]); d = unit(b - a); L = float(np.linalg.norm(b - a)); q = p if t in ('pants', 'sleeve', 'wing', 'line') else self.mid[kk]
                if r_ in getattr(self, 'flap', ()): u = sstep(abs(a[0]) - 0.06 * height, abs(a[0]) + 0.06 * height, abs(q[0])); return {n + '1': 1 - u, n + '2': u}
                up = unit(V(self.piv[r_]) - a); m = unit(d - up); e = float((q - a) @ m); u = sstep(-0.18 * L, 0.18 * L, e); v = 1.0 if t in ('foot', 'toe', 'nail', 'palm', 'finger', 'thumb', 'hoof') and (float((q - b) @ d) > -0.35 * L or r_ in getattr(self, 'boneof', {})) else sstep(0.94 * L, 1.04 * L, float((q - a) @ d)); return {n + '1': (1 - u) * (1 - v), n + '2': u * (1 - v), n + '3': v}
            b = self.bone_of({'role': r_, 'tag': t}, p); return b if isinstance(b, dict) else {b: 1.0}
        self.span, self.mid = {}, {}; by = {}
        for i, kk in enumerate(self.K): by.setdefault(kk, []).append(i)
        for kk, L_ in by.items(): A = np.array([self.P[i] for i in L_]); self.span[kk] = (float(A[:, 1].max()), float(A[:, 1].min())); self.mid[kk] = (A.max(0) + A.min(0)) / 2
        turns = {r: (X[r] if r in X else None) for r in ROLES}
        def out_(M, li, src):       # src: for the coarser one, where each corner's colour comes from
            o = {'pos': [], 'nor': [], 'rgb': [], 'dye': [], 'tx': [], 'bi': [], 'bw': [], 'idx': []}; at = {}
            for f in M.F:
                q = []
                for i in f:
                    if src is not None and src[i] is None: q = None; break
                    q.append(i)
                if q is None or (src is not None and all(src[i][1] for i in f)): continue
                for i in f:
                    if i not in at:
                        at[i] = len(o['dye']) // 2; j = i if src is None else src[i][0]; c = self.C[j]; g_ = gl2[j]; w_ = isw(M.K[i], M)
                        if w_: gi, l_, vi = M.T[i][:3]; g, lods, H = wh[gi]; P_, N_, C_, W_, cv_, ix = lods[li]; p, n = P_[vi], N_[vi]; bw = {fw.BONES[b]: float(x) for b, x in enumerate(W_[vi]) if x > 0.004}; kind = SK if g == 'skin' else 2 if wh_mat[g] == CLOTH else 0; tx = (p[0] / self.grain * 32, p[1] / self.grain * 32, p[2] / self.grain * 32, float(cv_[vi]) * 100) if g == 'skin' else self.weave(p, float(cv_[vi]), wh_mat[g])
                        else:
                            r_ = max(M.W[i].items(), key=lambda q: q[1])[0]; f_ = turns.get(r_); p, n = (f_(M.P[i]), f_(M.N[i], True)) if f_ else (M.P[i], M.N[i]); bw = acc_bones(M, i); m = int(M.T[i][2]) // 256; t = self.tags.get(M.K[i] if M is self else self.lo_of.get(M.K[i]), ''); kind = 1 if m == GSKIN else 2 if m == CLOTH and t not in PL else 0; T_ = M.T[i]; tx = (T_[0] * 32, T_[1] * 32, T_[2], T_[3] * 100)
                        if w_ and g != 'skin' and g.startswith('plain'): kind = 0
                        if g_: a, cc, kind = 1.0, V(c), 3
                        elif kind in (1, 4, 6): a, cc = dye(c, 1)
                        elif kind == 2: a, cc = dye(c, 2)
                        else: a, cc = 0.0, V(c)
                        b = sorted(bw.items(), key=lambda q: -q[1])[:4]; s_ = sum(x for _, x in b) or 1.0; qb = [int(round(x / s_ * 255)) for _, x in b]; qb[0] += 255 - sum(qb); ib = [fw.BI[a_] for a_, _ in b]; qb += [0] * (4 - len(qb)); ib += [0] * (4 - len(ib))
                        o['pos'] += [round(float(x), 3) for x in p]; o['nor'] += [int(round(x * 127)) for x in unit(V(n))]; o['rgb'] += [int(round(max(0, min(1, x)) * 255)) for x in cc]; o['dye'] += [int(round(a * 255)), kind * 40]; o['tx'] += [int(max(-32767, min(32767, round(float(x))))) for x in tx]; o['bi'] += ib; o['bw'] += qb
                o['idx'] += [at[i] for i in f]
            o['acc'] = [0 if isw(M.K[f[0]], M) else 1 for f in M.F if f[0] in at and f[1] in at and f[2] in at and (src is None or not all(src[i][1] for i in f))]; return o
        # each corner of the coarser ones takes its colour from the same piece of the finest
        Pn, Nn = np.array(self.P), np.array(self.N); byp = {kk: np.array(L_) for kk, L_ in by.items()}
        def look(P_, N_, ids):
            A, B = Pn[ids], Nn[ids]; size = float(np.linalg.norm(A.max(0) - A.min(0))) + 1e-6; o = []
            for p, n in zip(P_, N_): d = np.linalg.norm(A - p, axis=1); q = B @ V(n); j = int(np.argmin(d / size * 3.0 + 0.35 * (1 - q))); o.append((int(ids[j]), float(d.min()) > max(1.4 * k, size * (0.30 if size < 0.2 * height else 0.035))))
            return o
        lo = self.lo; src = [None] * len(lo.P); lp = {}
        for i, kk in enumerate(lo.K): lp.setdefault(kk, []).append(i)
        for kk, L_ in lp.items():
            ids = byp.get(self.lo_of.get(kk))
            if ids is not None and len(ids): [src.__setitem__(i, q) for i, q in zip(L_, look([lo.P[i] for i in L_], [lo.N[i] for i in L_], ids))]
        # and the grain of the same piece runs on: a pot that is rusty in one place is rusty there from far off too
        for kk, L_ in lp.items():
            Q = [(i, src[i][0]) for i in L_ if src[i] is not None]
            if not Q or isw(kk, lo): continue
            du, dv = (float(np.median([self.T[j][a] - lo.T[i][a] for i, j in Q])) for a in (0, 1)); t2 = self.T[Q[0][1]][2]
            for i in L_: lo.T[i] = (lo.T[i][0] + du, lo.T[i][1] + dv, t2, *lo.T[i][3:])
        L0, L1 = out_(self, 0, None), out_(lo, 1, src); more = self.far_(L0, wh, X, k, tris[2:])
        # what is shot at: the second step, part by part, as it stands at rest
        role = {**{b: 'Body' for b in ('Root', 'Hip', 'Chest', 'Rag', 'Cape')}, 'Head': 'Head', 'Jaw': 'Head', 'EarF': 'Ears', 'EarB': 'Ears', 'Tail': 'Tail', 'Prop': 'Prop'}; [role.update({n + str(j): r_ for j in (1, 2, 3)}) for n, r_ in (('ArmF', 'ArmFront'), ('ArmB', 'ArmBack'), ('LegF', 'LegFront'), ('LegB', 'LegBack'))]
        P1 = np.array(L1['pos']).reshape(-1, 3); bi, bw = np.array(L1['bi']).reshape(-1, 4), np.array(L1['bw']).reshape(-1, 4); W1 = np.zeros((len(P1), len(fw.BONES))); [np.add.at(W1, (np.arange(len(P1)), bi[:, j]), bw[:, j] / 255.0) for j in range(4)]; R1 = rest(P1, W1); own = [role[fw.BONES[b[0]]] for b in bi]; parts = []
        for r_ in ROLES:
            if r_ not in self.piv: continue
            F_ = [f for f in np.array(L1['idx']).reshape(-1, 3) if own[f[0]] == r_]
            if not F_: continue
            u = sorted({int(q) for f in F_ for q in f}); at = {q: j for j, q in enumerate(u)}; parts.append({'role': r_, 'pivot': self.piv[r_], 'joint': self.jnt.get(r_), 'pos': [round(float(x), 2) for q in u for x in R1[q]], 'idx': [at[int(q)] for f in F_ for q in f]})
        spine = getattr(self, 'spine', None) or [0, self.waist, body[2] + 1.5 * k]; nk = getattr(self, 'cape', None) or [0, self.piv['Head'][1] - 0.03 * height, self.piv['Head'][2] - 0.05 * height] if 'Head' in self.piv else spine
        J = {'body': body, 'spine': [float(x) for x in spine], 'cape': [float(x) for x in nk], 'jaw': self.jnt.get('Head', [None])[0] if self.jnt.get('Head') else None, 'ear': self.jnt['Ears'][0] if self.jnt.get('Ears') else None, 'rag': [float(x) for x in getattr(self, 'rag', None) or body]}
        out = {'name': name, 'height': height, 'lean': lean, 'reach': reachk, 'beast': beast, 'grain': self.grain, 'kids': kids or {}, 'dye': getattr(self, 'dye', None), 'ghost': getattr(self, 'ghost', 0), 'flap': ['Ears'] + list(getattr(self, 'flap', ())), 'spread': {r: self.spread.get(r, self.spread.get(r[:3], 0.0)) for r in ('ArmFront', 'ArmBack', 'LegFront', 'LegBack')}, 'J': J, 'lod': [L0, L1, *more], 'parts': parts}
        if os.environ.get('STAT'):      # where the facets of the finest step go: by what the pieces are tagged
            n_ = {}; [n_.__setitem__(t, n_.get(t, 0) + len(f) - 2) for f in self.F for t in [self.tag_.get(self.K[f[0]]) or self.tags.get(self.K[f[0]], '?')]]; print('wrote STAT', ' '.join('%s %d' % q for q in sorted(n_.items(), key=lambda q: -q[1])[:24]))
        json.dump(out, open(os.path.join(P0, name + '.json'), 'w'), separators=(',', ':')); print('wrote', name, ' / '.join(str(len(q['idx']) // 3) for q in (L0, L1, *more)), 'triangles', gone, 'buried')
    TINY = {'gum', 'gum_l', 'tooth_l', 'tongue', 'nail', 'nail_', 'tooth', 'stud', 'glint', 'nostril', 'wart', 'spark', 'fuse', 'pupil', 'line'}
    def far_(self, L0, wh, X, k, targets):
        """the two furthest steps of detail: he and all he wears are one surface, and what he holds another, so that nothing is lost and nothing shows its inside; every facet has the
        colour of what is nearest to it on the finest one, and every corner goes with the bones of the point next to it"""
        P0 = np.array(L0['pos']).reshape(-1, 3); N0 = np.array(L0['nor']).reshape(-1, 3) / 127.0; C0 = np.array(L0['rgb']).reshape(-1, 3); D0 = np.array(L0['dye']).reshape(-1, 2); X0 = np.array(L0['tx']).reshape(-1, 4); I0 = np.array(L0['idx']).reshape(-1, 3); W0 = np.zeros((len(P0), len(fw.BONES))); bi, bw = np.array(L0['bi']).reshape(-1, 4), np.array(L0['bw']).reshape(-1, 4); [np.add.at(W0, (np.arange(len(P0)), bi[:, j]), bw[:, j] / 255.0) for j in range(4)]
        kd = np.round(D0[:, 1] / 40).astype(int); b = BVHTree.FromPolygons([tuple(p) for p in P0], [tuple(int(q) for q in t) for t in I0]); held = lambda q: any(a <= q < (self.n if e is None else e) for a, e in self.held_); have = {}
        for q in self.src: have.setdefault(q['pid'], []).append(q)
        by = {}; whole = {kk for kk, t in self.tag_.items() if t.startswith('whole_')}
        for i, kk in enumerate(self.K): by.setdefault(kk, []).append(i)
        def bary(p, t): a, b_, c = P0[I0[t]]; v0, v1, v2 = b_ - a, c - a, p - a; d00, d01, d11, d20, d21 = v0 @ v0, v0 @ v1, v1 @ v1, v2 @ v0, v2 @ v1; q = d00 * d11 - d01 * d01; v = (d11 * d20 - d01 * d21) / q if abs(q) > 1e-12 else 0; w = (d00 * d21 - d01 * d20) / q if abs(q) > 1e-12 else 0; r = np.clip(np.array([1 - v - w, v, w]), 0, 1); return r / max(1e-9, r.sum())
        out = []
        for li, target in enumerate(targets):
            vox = (1.15, 1.7)[li] * k; small = (0.034, 0.075)[li] * self.H; sets = {0: [(H['V'], H['F']) for g, lods, H in wh], 1: []}
            for kk, ids in by.items():
                t = self.tag_.get(kk, '')
                if kk in whole or t in self.TINY: continue
                Q = np.array([self.P[i] for i in ids]); size = np.sort(Q.max(0) - Q.min(0)); role = max(self.W[ids[0]].items(), key=lambda q: q[1])[0]
                if size[2] < small or (li and size[1] < small * 0.6 and t not in ('eye',)): continue
                f = X.get(role); parts = [(np.array(q['V'], float), q['F']) for q in have.get(kk, [])]
                if not parts:
                    try: parts = [fw.solid_hull(Q)]
                    except Exception: continue
                for V_, F_ in parts:      # thin things a little thicker, or the voxels fall through them
                    T_ = fw.tris([tuple(q) for q in F_]); n = fw.vnormals(V_, T_); c = V_.mean(0); vol = float((np.cross(V_[T_[:, 0]] - c, V_[T_[:, 1]] - c) * (V_[T_[:, 2]] - c)).sum()); n = n if vol > 0 else -n; V2 = V_ + n * vox * (0.42, 0.55)[li]; V2 = f(V2) if f else V2; sets[1 if held(kk) or role == 'Prop' else 0].append((V2, F_))
            o = {q: [] for q in ('pos', 'nor', 'rgb', 'dye', 'tx', 'bi', 'bw', 'idx')}; at = {}; vols = {}
            Hs = []
            for w, L_ in sets.items():
                if not L_: continue
                Vs, Fs, n = [], [], 0
                for V_, F_ in L_: Vs.append(V_); Fs += [tuple(int(i) + n for i in f) for f in F_]; n += len(V_)
                Hs.append((w, fw.shell(np.vstack(Vs), Fs, vox)))
            tot = sum(len(H['T']) for _, H in Hs)
            for w, H in Hs:
                near = np.full(len(H['V']), 0.25); ey = [i for i in range(len(P0)) if kd[i] == 3]; hp = np.array(self.piv.get('Head', self.piv['Body'])); hv = H['V'][:, 1] > hp[1]
                if not w: near[hv] = 0.8
                if ey: e = P0[ey]; lo_, hi_ = e.min(0) - 2 * k, e.max(0) + 2 * k; near[((H['V'] > lo_) & (H['V'] < hi_)).all(1)] = 1.0
                v, T_ = fw.cut(H, max(24, int(target * len(H['T']) / tot * (1.0 if not w else 0.7))), near); fb = BVHTree.FromPolygons([tuple(p) for p in H['V']], [tuple(int(q) for q in t) for t in H['T']]); fn = fw.unit(np.cross(v[T_[:, 1]] - v[T_[:, 0]], v[T_[:, 2]] - v[T_[:, 0]])); Wv = np.zeros((len(v), len(fw.BONES)))
                for i, p in enumerate(v): h = b.find_nearest(Vector(p)); Wv[i] = bary(np.array(h[0]), h[2]) @ W0[I0[h[2]]]
                for f, t in enumerate(T_):
                    c = v[t].mean(0); h = b.find_nearest(Vector(c + fn[f] * 0.3 * k)); t0 = h[2]; j0 = I0[t0][0]; K_ = kd[j0]; r0 = bary(np.array(h[0]), t0); m0 = int(X0[j0][2]) // 256
                    for i in t:
                        q = v[i] + (c - v[i]) * 0.22; h1 = b.find_nearest(Vector(q)); t1 = h1[2]; j1 = I0[t1][0]
                        if kd[j1] != K_ or (K_ not in (4, 5) and int(X0[j1][2]) // 256 != m0): t1, r1 = t0, r0
                        else: r1 = bary(np.array(h1[0]), t1)
                        h2 = fb.find_nearest(Vector(v[i] + (c - v[i]) * 0.30)); n = H['N'][H['T'][h2[2]]].mean(0); n = fw.unit(n); n = n if n @ fn[f] > 0.35 else fw.unit(n + fn[f] * 0.9); cc = r1 @ C0[I0[t1]]; dd = float(r1 @ D0[I0[t1], 0]); tx = (v[i] / self.grain * 32).tolist() + [0.0] if K_ in (4, 5) else [float(r1 @ X0[I0[t1], 0]) if int(X0[j0][2]) % 256 == 77 else float(X0[j0][0]), float(r1 @ X0[I0[t1], 1]) if int(X0[j0][2]) % 256 == 77 else float(X0[j0][1]), float(X0[j0][2]), 30.0]
                        key = (w, int(i), K_, *(np.round(n * 5).astype(int)), *(np.round(cc / 10).astype(int)), int(dd / 10), (int(tx[2]), int(tx[0] / 20), int(tx[1] / 20)) if K_ not in (4, 5) else 0)
                        if key not in at:
                            at[key] = len(o['dye']) // 2; ws = sorted(((float(x), a) for a, x in enumerate(Wv[i]) if x > 0.004), reverse=True)[:4]; s_ = sum(x for x, _ in ws) or 1.0; qb = [int(round(x / s_ * 255)) for x, _ in ws]; qb[0] += 255 - sum(qb); ib = [a for _, a in ws]; qb += [0] * (4 - len(qb)); ib += [0] * (4 - len(ib))
                            o['pos'] += [round(float(x), 3) for x in v[i]]; o['nor'] += [int(round(x * 127)) for x in n]; o['rgb'] += [int(round(x)) for x in np.clip(cc, 0, 255)]; o['dye'] += [int(round(dd)), int(K_) * 40]; o['tx'] += [int(max(-32767, min(32767, round(x)))) for x in tx]; o['bi'] += ib; o['bw'] += qb
                        o['idx'].append(at[key])
            o['acc'] = [0] * (len(o['idx']) // 3); out.append(o)
        return out
    def relay(self, M, src, Hs, k):
        """what was laid on the solids is laid on what they have become"""
        L = getattr(self, 'laid', set())
        if not L or not src: return
        V_, F_, o = [], [], 0
        for q in src: V_ += [tuple(p) for p in q['V']]; F_ += [tuple(i + o for i in f) for f in q['F']]; o += len(q['V'])
        a = BVHTree.FromPolygons(V_, F_); bs = [fw.solid(H) for H in Hs]; far = 14 * k
        def shift(P_, rigid, draped=False):
            c = P_.mean(0); D = np.zeros((len(P_), 3)); ok = np.zeros(len(P_), bool)
            for i, p in enumerate(P_):
                h = a.find_nearest(Vector(p))
                if h[0] is None: continue
                n = V(p) - V(h[0]); n = unit(n) if np.linalg.norm(n) > 0.4 * k else V(h[1]); n = n if n @ V(h[1]) > 0 else V(h[1]); o_ = V(h[0]) + n * far; ts = [t[3] for t in (b.ray_cast(Vector(o_), Vector(-n), far * 1.8) for b in bs) if t[0] is not None]
                if ts and abs(far - min(ts)) < 5 * k: D[i] = n * (far - min(ts)); ok[i] = True
            if not ok.any(): return D
            if rigid: return np.repeat(D[ok].mean(0)[None], len(P_), 0)
            out = np.zeros_like(D)
            sm = 1.3 * k if draped else 4.0 * k
            for i, p in enumerate(P_): w = np.exp(-((np.linalg.norm(P_ - p, axis=1) / sm) ** 2)) * ok; out[i] = (D * w[:, None]).sum(0) / max(1e-6, w.sum()) if w.sum() > 1e-6 else D[ok].mean(0)
            return out
        if M:
            by = {}
            for i, q in enumerate(M.K): by.setdefault(q, []).append(i)
            for q, ids in by.items():
                if (q if M is self else self.lo_of.get(q)) not in L: continue
                P_ = np.array([M.P[i] for i in ids]); dr = self.tags.get(q if M is self else self.lo_of.get(q)) == 'patch'; D = shift(P_, float((P_.max(0) - P_.min(0)).max()) < 9 * k and not dr, dr)
                for i, d in zip(ids, D): M.P[i] = M.P[i] + d
    def legs(self, p, w):
        """a hem goes a little with the legs under it"""
        y0 = self.piv['Body'][1]; u = 0.55 * sstep(y0 + 0.01 * self.H, y0 - 0.20 * self.H, p[1])
        if 'LegFront' not in self.piv or u < 0.01: return w
        x = float(p[0]) / max(4.0, abs(self.piv['LegFront'][0]) * 1.6); f = min(1.0, max(0.0, 0.5 + 0.5 * x)); w = {b: v * (1 - u) for b, v in w.items()}; w['LegF1'] = w.get('LegF1', 0) + u * f; w['LegB1'] = w.get('LegB1', 0) + u * (1 - f); return w
    def hem(self, H, W):
        y0 = self.piv['Body'][1]
        if 'LegFront' not in self.piv or getattr(self, 'nohem', False): return W
        for i, p in enumerate(H['V']):
            if p[1] < y0 + 0.01 * self.H and W[i][fw.BI['Hip']] > 0.3: w = self.legs(p, {'Hip': 1.0}); q = W[i][fw.BI['Hip']]; W[i][fw.BI['Hip']] = q * w['Hip']; W[i][fw.BI['LegF1']] += q * w.get('LegF1', 0); W[i][fw.BI['LegB1']] += q * w.get('LegB1', 0)
        return W
    def weave(self, p, cv, mat=CLOTH):
        a = math.atan2(p[0], p[2]); y = p[1]
        if mat == STRIPES:      # they go round an arm, not across it
            for r in ('ArmFront', 'ArmBack'):
                if r in self.piv and abs(p[0]) > abs(self.piv[r][0]) and p[0] * self.piv[r][0] > 0: f = self.turn(r); A, B = V(self.piv[r]), V(self.jnt[r][0]); B = f(B[None])[0] if f else B; y = A[1] - float((V(p) - A) @ unit(B - A))
        return (a * 0.13 * self.H / self.grain * 32, y / self.grain * 32, mat * 256 + 77, cv * 90)
import folk_face
Folk.head = folk_face.head
Folk.browp = lambda self, s, t, o=0.0: self.browp_[s](t, o)
