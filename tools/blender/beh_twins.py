# The Sisters' Tree (NOTES 497): what the Graft Sisters are when it is over. Two trunks side by side, grown into each other above, a face asleep in the
# wood of each, their heads together, holding hands. Carved, not kneaded (carve.py). Bloom on the left as you stand before them, Wither on the right.
# The blossom of the crown is the game's (src/props_crown.js twinCrown); where it sits is told by points.heads.
# World units, the ground at 0, x right, y up, z ahead: they look along z.
import sys, os, math, time
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import numpy as np
from carve import *

T0 = time.time(); BONES = ['root', 'top', 'bloom', 'wither']
M = Carve('twins', BONES, grain=9.0, seed=19); R = M.R; H = lambda *a: [hexc(h) for h in a]
one = lambda a, b, lo=0.0, hi=1.0: mixc(a, b, R.uniform(lo, hi)); gs = lambda x, y, a, b=None: math.exp(-((x / a) ** 2 + (y / (b or a)) ** 2))
MOSSC, MOSSL, MOSSD, AMBER_ = H(0x6f8f3a, 0x9dbb52, 0x45602a, 0xffb23c)
# what each is made of: bark, the bare wood of the face, what is dark in it, the hair
K = [dict(n='bloom', e=-1, barks=H(0x7b5045, 0x8d6152, 0x653f38, 0x95685a, 0x704840), dark=hexc(0x4c3029), wood=hexc(0xcc9374), light=hexc(0xe8b795), shade=hexc(0x8c5645), blush=hexc(0xd97263), lid=hexc(0xb97a64), lash=hexc(0x3a1c1a), lip=H(0xa34d48, 0xbb6458), hair=H(0x7a4640, 0x94584c, 0x5c3230), petals=H(0xffd9e4, 0xffb3cb, 0xf28fb2), leaf=H(0x5f8a35, 0x83ab48)),
     dict(n='wither', e=1, barks=H(0x857c6c, 0x9a9180, 0x6d6558, 0xa79e8c, 0x786f61), dark=hexc(0x4a433a), wood=hexc(0xc0b399), light=hexc(0xe0d6be), shade=hexc(0x7a6e5c), blush=hexc(0xb89a80), lid=hexc(0x968a74), lash=hexc(0x2c2622), lip=H(0x836a5a, 0x9c8270), hair=H(0x8f8676, 0xaaa190, 0x6b6357), petals=H(0xffffff, 0xf4ece6, 0xe6dcd6), leaf=H(0x7fa04a, 0xa8c264))]
AX = [Axis([(-215, -90, -10), (-226, 160, 8), (-230, 420, 22), (-207, 670, 28), (-150, 900, 8), (-30, 1110, -70), (130, 1300, -96), (276, 1500, -30)], [280, 236, 216, 210, 186, 152, 132, 112], n=64),
      Axis([(215, -90, -10), (232, 170, 8), (234, 450, 20), (207, 730, 28), (140, 960, 20), (10, 1160, 66), (-140, 1340, 80), (-284, 1540, 20)], [262, 218, 198, 190, 172, 142, 124, 106], n=64)]
SF = [A.surf(18, 26, lambda a, t, k=k: 1 + 0.03 * math.sin(a * 4 + 1.1 + k + t * 5)) for k, A in enumerate(AX)]
bend_ = lambda p: (lambda t: {'root': 1 - t, 'top': t} if 0 < t < 1 else {'top' if t else 'root': 1.0})(sstep(700, 1500, p[1]))
def stiff(p): t = sstep(760, 1400, p[1]); return {'root': 1.0} if t < 0.3 else {'top': 1.0} if t > 0.7 else {'root': 0.5, 'top': 0.5}
def bark(k, g=1.0):
    b = K[k]['barks'][R.randrange(5)] * R.uniform(0.92, 1.08); grn = g * R.uniform(0.7, 1.2)
    def fn(p, n, t): c = mixc(b, MOSSC * 0.8, grn * (0.34 * sstep(240, 0, p[1]) + 0.26 * sstep(0.62, 0.96, n[1]))); return c * (0.9 + 0.14 * sstep(200, 1300, p[1]))
    return fn
def along(A, tw=0.0, sg=-1):                             # the way the bark runs: down the trunk, wound a little
    def fn(p, n): d = [float((q - p) @ (q - p)) for q in A.C]; y = A.F[d.index(min(d))][1]; return y * sg + cross(y, n) * tw
    return fn

# ================================================================== the two faces. (x, y) on a face go from -1 to 1 over the cheekbones and from the chin (-1.3) to the hair (1.25)
class Face:
    def __init__(self, k, y, S, tall, yaw, roll):
        self.k, self.S, self.tall, self.q = k, S, tall, K[k]; A = AX[k]; i = min(range(A.n), key=lambda j: abs(A.C[j][1] - y)); r = A.r[i][0]; self.bone = self.q['n']
        a, b = math.radians(yaw), math.radians(roll); self.Z = V(math.sin(a), 0.05, math.cos(a)); self.Z = unit(self.Z); up = unit(V(0, 1, 0) - self.Z * self.Z[1]); X = cross(up, self.Z); self.X = X * math.cos(b) + up * math.sin(b); self.Y = up * math.cos(b) - X * math.sin(b); self.O = V(A.C[i]) + self.Z * (r - 0.60 * S); self.r = r
    def z(self, x, y):
        w = self.k; X, a = x, abs(x); h = 0.96 * math.sqrt(max(0.02, 1 - 0.74 * (x / 1.10) ** 2 - 0.55 * ((y - 0.05) / 1.5) ** 2))
        h += 0.05 * gs(x, y - 0.9, 0.7, 0.4) - 0.17 * gs(a - 0.43, y - 0.20, 0.25, 0.2) + 0.075 * gs(a - 0.45, y - 0.50, 0.36, 0.11) + 0.075 * gs(x, y + 0.70, 0.30, 0.2) + 0.11 * gs(x, y + 1.08, 0.26, 0.2) - 0.05 * gs(x, y + 0.90, 0.22, 0.07)      # brow, sockets, mouth, chin
        h += (0.15 * gs(a - 0.55, y + 0.22, 0.32, 0.30) - 0.05 * gs(a - 0.33, y + 0.5, 0.08, 0.2)) if w == 0 else (0.13 * gs(a - 0.66, y - 0.02, 0.24, 0.13) - 0.20 * gs(a - 0.56, y + 0.48, 0.23, 0.32))      # round cheeks; or high ones with a hollow under them
        return h + 0.10 * gs(x, y - 0.1, 0.15, 0.36)
    def wide(self, y): return lerp(0.40, 1.0, sstep(-1.42, -0.30, y)) * lerp(1.0, 0.80, sstep(0.5, 1.35, y)) if self.k == 0 else lerp(0.34, 1.0, sstep(-1.42, -0.12, y)) * lerp(1.0, 0.76, sstep(0.4, 1.35, y))
    def at(self, x, y, h=0.0): return self.O + self.X * (x * self.S) + self.Y * (y * self.S * self.tall) + self.Z * ((self.z(x, y) + h) * self.S)
    def out(self, x, y): e = 0.03; a = self.at(x + e, y) - self.at(x - e, y); b = self.at(x, y + e) - self.at(x, y - e); n = unit(cross(a, b)); return n if n @ self.Z > 0 else -n
    def col(self, p, n=None, t=None):
        q = self.q; d = V(p) - self.O; x, y = float(d @ self.X) / self.S, float(d @ self.Y) / self.S / self.tall; a = abs(x)
        c = mixc(q['wood'], q['light'], 0.75 * gs(x, y - 0.8, 0.8, 0.5) + 0.5 * gs(x, y + 1.05, 0.3) + 0.45 * gs(a - 0.5, y + 0.02, 0.3, 0.14)); c = mixc(c, q['shade'], 0.72 * gs(a - 0.43, y - 0.20, 0.30, 0.22) + 0.55 * sstep(0.74, 1.05, a) + 0.5 * sstep(-1.1, -1.4, y) + (0.45 * gs(a - 0.56, y + 0.5, 0.2, 0.3) if self.k else 0)); return mixc(c, q['blush'], (0.62 if self.k == 0 else 0.35) * gs(a - 0.56, y + 0.24, 0.24, 0.2))
    def build(self):
        S, q, B, at, k = self.S, self.q, self.bone, self.at, self.k; U = [-1.12, -0.94, -0.74, -0.56, -0.40, -0.25, -0.12, 0, 0.12, 0.25, 0.40, 0.56, 0.74, 0.94, 1.12]; ys = [-1.42, -1.30, -1.16, -1.0, -0.86, -0.7, -0.54, -0.38, -0.22, -0.08, 0.06, 0.2, 0.34, 0.48, 0.62, 0.78, 0.96, 1.16, 1.36]
        rows = [[at(u * self.wide(y), y) for u in U] for y in ys]; rows = [[p - self.Z * (d * S) + self.Y * (b * S) for p in rows[0]] for d, b in ((1.0, 0.16), (0.55, -0.03), (0.16, -0.05))] + rows; ys = [-1.42, -1.42, -1.42] + ys; hard = [1, 0, 1, 0, 0, 1, 0, 0, 0, 1, 0, 0, 1, 0, 1]
        M.loft(rows, B, self.col, hard=hard, C=[self.O + self.Y * (y * S * self.tall) for y in ys], closed=False, mat=WOOD, bev=0.10, tag='face', lit=0.72, light=1.0, soft=1.0)
        # ---- the eyes, shut: a dome of a lid, a fold over it, a line of lashes that hangs like a smile, and a bag under it
        for e in (-1, 1):
            ec = (e * 0.44, 0.185); n = self.out(*ec); n = unit(n + self.Z * 0.6); up = unit(self.Y - n * float(self.Y @ n)); sx = unit(cross(up, n)); c = at(*ec, -0.03); w, h = 0.315 * S, 0.222 * S
            M.lathe([(0, 0.150 * S), (0.11 * S, 0.139 * S), (0.19 * S, 0.105 * S), (0.248 * S, 0.050 * S), (0.276 * S, -0.03 * S)], tuple(c), B, lambda p, n_, t, c=c, up=up: mixc(q['lid'], q['light'], 0.55 * sstep(-0.05 * S, 0.17 * S, float((V(p) - c) @ up))), axis=tuple(n), ahead=tuple(up), seg=18, sx=1.16, sz=0.80, mat=WOOD, tag='lid', lit=0.55)
            arc = lambda r, a0, a1, dz, m=9, sag=0.0: [tuple(c + sx * (math.cos(a) * w * r) + up * (math.sin(a) * h * r) + n * dz * S * (1 - 0.55 * abs(math.cos(a)))) for a in [math.radians(a0 + (a1 - a0) * i / (m - 1)) for i in range(m)]]
            M.strand(arc(0.97, 192, 348, 0.165), [(0.016 + 0.024 * math.sin(math.pi * i / 8)) * S for i in range(9)], B, q['lash'], sec=ngon(4, 45), n=11, mat=PLAIN, tag='lash', bev=0, up=tuple(n), lit=0.4, ends=('point', 'point'))
            for i in range(5): t = (i + 0.7) / 5.4; a = math.radians(196 + 148 * t); p = c + sx * (math.cos(a) * w) + up * (math.sin(a) * h) + n * 0.165 * S * (1 - 0.55 * abs(math.cos(a))); d = unit(sx * (math.cos(a) * 0.9) + up * -0.75 + n * 0.8); L = (0.11 if k == 0 else 0.07) * S; M.strand([tuple(p), tuple(p + d * L * 0.6 - up * L * 0.1), tuple(p + d * L + up * L * 0.14)], [0.017 * S, 0.012 * S, 0.004 * S], B, q['lash'], sec=ngon(3), n=3, mat=PLAIN, tag='lash', bev=0, rigid=True, lit=0.4)
            M.strand(arc(1.22, 20, 160, 0.055), [(0.016 + 0.022 * math.sin(math.pi * i / 8)) * S for i in range(9)], B, mixc(q['shade'], q['wood'], 0.25), sec=ngon(4, 45), n=9, mat=WOOD, tag='lid', up=tuple(n), lit=0.45, ends=('point', 'point'))
            M.strand(arc(1.30, 205, 335, 0.10), [(0.014 + 0.022 * math.sin(math.pi * i / 8)) * S for i in range(9)], B, mixc(q['shade'], q['wood'], 0.55), sec=ngon(4, 45), n=9, mat=WOOD, tag='lid', up=tuple(n), lit=0.5, ends=('point', 'point'))
            # the brow: a ledge of dark wood
            by = [(0.13, 0.43), (0.30, 0.56), (0.52, 0.60), (0.74, 0.50), (0.90, 0.34)] if k == 0 else [(0.12, 0.50), (0.28, 0.57), (0.50, 0.55), (0.74, 0.41), (0.92, 0.18)]
            M.strand([tuple(at(e * x, y, 0.02)) for x, y in by], [(0.045 * S, 0.055 * S), (0.062 * S, 0.075 * S), (0.060 * S, 0.075 * S), (0.045 * S, 0.055 * S), (0.018 * S, 0.02 * S)], B, one(q['hair'][0], q['hair'][2]), sec=BLOCK, n=9, up=lambda p, t: tuple(self.Z), mat=BARK, tag='brow', lit=0.45, ends=('point', 'point'), jag=0.10)
        # ---- the nose, one bevelled form; the lips; what runs from the one to the other
        pt = lambda x, y, h: tuple(at(x, y, h)); nw = 0.155 if k == 0 else 0.125; tip = 0.16 if k == 0 else 0.20
        NP = [pt(0, 0.42, 0.0), pt(-0.07, 0.30, -0.02), pt(0.07, 0.30, -0.02), pt(0, 0.12, 0.09), pt(-0.075, 0.08, 0.02), pt(0.075, 0.08, 0.02), pt(0, -0.17, tip + 0.02), pt(-0.075, -0.17, tip - 0.03), pt(0.075, -0.17, tip - 0.03), pt(-nw, -0.245, 0.0), pt(nw, -0.245, 0.0), pt(-nw * 0.92, -0.19, 0.05), pt(nw * 0.92, -0.19, 0.05), pt(0, -0.27, tip * 0.72), pt(-0.07, -0.30, 0.04), pt(0.07, -0.30, 0.04), pt(0, -0.33, -0.02)]
        P = np.array([V(p) for p in NP]); M.hull(tuple(P.mean(0)), tuple((P.max(0) - P.min(0)) / 2), B, lambda p, n, t: mixc(self.col(p), q['light'], 0.45 * max(0.0, float(V(n) @ self.Y) * 0.5 + 0.35)) * 1.03, pts=NP, mat=WOOD, bev=0.07, tag='nose', lit=0.55)
        for e in (-1, 1): M.dab(M.outside(len(M.P) - 1) if False else Surf([V(p) for p in NP], [(6, 7, 9), (6, 10, 8), (13, 14, 15)]), pt(e * 0.07, -0.285, 0.035), (0.032 * S, 0.02 * S), B, q['lash'], off=1.0, k=7, tag='nose', long=tuple(self.X), lit=0.3) if False else None
        lw = 0.27 if k == 0 else 0.36; my = -0.69; cy = 0.055 if k == 0 else 0.045      # the corners of her mouth are a little up
        def lip(xs, B_=B):
            P = np.array([at(x, y, h) for x, y, h in xs]); return M.hull(tuple(P.mean(0)), tuple((P.max(0) - P.min(0)) / 2), B_, one(q['lip'][0], q['lip'][1], 0.1, 0.5), pts=[tuple(p) for p in P], mat=WOOD, bev=0.06, tag='lip', lit=0.55)
        f = 1.0 if k == 0 else 0.62
        for e in (-1, 1): lip([(0, my + 0.055 * f, 0.02), (0, my, 0.06), (e * 0.07, my + 0.095 * f, 0.03), (e * 0.07, my - 0.004, 0.075 * f + 0.01), (e * lw, my + cy, 0.0), (e * lw * 0.62, my + 0.02, 0.055 * f), (e * lw * 0.6, my + 0.075 * f + 0.01, 0.015), (0, my, -0.03)])
        lip([(-lw * 0.86, my + cy * 0.6, 0.0), (lw * 0.86, my + cy * 0.6, 0.0), (0, my - 0.012, 0.055), (-0.10, my - 0.055 * f, 0.075 * f + 0.02), (0.10, my - 0.055 * f, 0.075 * f + 0.02), (0, my - 0.12 * f, 0.02), (-0.13, my - 0.105 * f, 0.01), (0.13, my - 0.105 * f, 0.01), (0, my, -0.03)])
        M.strand([pt(-lw * 1.08, my + cy * 1.25, 0.008), pt(-lw * 0.5, my + 0.006, 0.055 * f + 0.012), pt(0, my - 0.008, 0.068), pt(lw * 0.5, my + 0.006, 0.055 * f + 0.012), pt(lw * 1.08, my + cy * 1.25, 0.008)], [0.010 * S, 0.016 * S, 0.017 * S, 0.016 * S, 0.010 * S], B, q['lash'], sec=ngon(4, 45), n=9, mat=PLAIN, tag='lip', bev=0, up=tuple(self.Z), lit=0.35, ends=('point', 'point'))
        for e in (-1, 1): M.strand([pt(e * 0.17, -0.20, 0.0), pt(e * 0.30, -0.42, 0.004), pt(e * (lw + 0.08), -0.60, 0.0)], [0.010 * S, 0.018 * S, 0.006 * S], B, mixc(q['shade'], q['wood'], 0.3), sec=ngon(3), n=6, mat=WOOD, tag='face', bev=0, up=tuple(self.Z), lit=0.5, ends=('point', 'point'))
        if k: # the years on her: two folds in each cheek
            for e in (-1, 1):
                for x0, y0, x1, y1 in ((0.70, -0.16, 0.52, -0.78), (0.84, -0.10, 0.70, -0.62)): M.strand([pt(e * x0, y0, 0.0), pt(e * (x0 + x1) / 2 - e * 0.03, (y0 + y1) / 2, 0.006), pt(e * x1, y1, 0.0)], [0.010 * S, 0.022 * S, 0.006 * S], B, mixc(q['shade'], q['wood'], 0.2), sec=ngon(3), n=6, mat=WOOD, tag='face', bev=0, up=tuple(self.Z), lit=0.45, ends=('point', 'point'))
FC = [Face(0, 560, 168, 1.06, -13, -10), Face(1, 640, 150, 1.26, 13, 10)]
for k in (0, 1):
    q = K[k]; M.core(SF[k], bend_, lambda p, n, t, q=q: q['barks'][2] * 0.86, lit=0.5); FC[k].build()

# ================================================================== the bark: long slabs one under another down each trunk; the face, and what is between the two, left out
def column(k, a, t0, t1, w, T, tw, lens):
    A, S = AX[k], SF[k]; t = t0
    while t > t1 + 0.02:
        L = min(R.uniform(*lens), (t - t1) * A.L + 40); p = A.on(t, a, 0.0); W = w * R.uniform(0.86, 1.12) * (0.55 + 0.45 * A.r[A._i(t)[0]][0] / 215)
        M.plate(S, tuple(p), along(A, tw), L + 60, W, T * R.uniform(0.85, 1.25), stiff, bark(k), mat=BARK, st=6 if L > 330 else 5, tag='bark', end=None if R.random() < 0.7 else 'split')
        if R.random() < 0.22: M.plate(S, tuple(A.on(t - R.uniform(0.02, 0.05), a + R.uniform(-0.1, 0.1), 0)), along(A, tw), R.uniform(110, 190), W * R.uniform(0.34, 0.5), T * 1.8, stiff, bark(k), mat=BARK, st=4, tag='chip')
        a += tw * L / 215; t -= L / A.L
F = math.pi / 2
for k in (0, 1):
    N = 12; e = K[k]['e']; w = 126 if k == 0 else 108; T = 34 if k == 0 else 28; tw = (-0.10, 0.12)[k]
    for i in range(N):
        a = F + (i + 0.5) / N * TAU; off = min(i + 0.5, N - 0.5 - i) / N * TAU
        if off < 0.95: column(k, a, 0.98, 0.50, w, T, tw, (260, 420)); column(k, a, 0.27, 0.03, w, T, tw * 0.4, (200, 300))      # over her brow, and under her chin
        else: column(k, a, 0.98 - 0.03 * R.random(), 0.03, w, T, tw, (280, 520))
    for j in range(5):                                  # what has grown round it from top to bottom: up the back and over the shoulder, never across her face
        a0 = F + math.pi + (j - 2) * 0.62; sg = (1, -1)[k]; P = [AX[k].on(1.0 - 0.09 * i, a0 + sg * 0.16 * i * (1 if j % 2 else -0.6), 20) for i in range(11)]; M.strand([tuple(p) for p in P], [15, 26, 30, 33, 34, 34, 36, 38, 40, 40, 30], stiff, bark(k, 0.8), sec=HEX, n=24, mat=ROOT, tag='wound', jag=0.08, up=lambda p, t, A=AX[k]: tuple(A.out(p)), lit=0.15, ends=('point', 'open'))
    # ---- hair. Bloom's in thick waves parted in the middle and tumbling over her shoulders; Wither's long and straight, and it goes into the ground
    q, f = K[k], FC[k]; S = SF[k]; X = f.S
    def lay(x, y, h=0.0):                               # a place beside the face, on the trunk
        p = f.O + f.X * (x * X) + f.Y * (y * X * f.tall) + f.Z * (0.4 * X * max(0.0, 1.2 - abs(x))); s, n = S.near(p); d = f.at(max(-1.1, min(1.1, x)), max(-1.35, min(1.35, y))) if abs(x) < 1.1 and -1.35 < y < 1.35 else None
        if d is not None and float((d - s) @ f.Z) > 0: s = d
        return s + n * h
    for sd in (-1, 1):
        if k == 0:
            for j in range(5):
                x = 0.86 + 0.17 * j; P = [lay(sd * (0.04 + 0.05 * j), 1.10 + 0.10 * j, 14), lay(sd * (0.42 + 0.08 * j), 1.12 + 0.085 * j, 22), lay(sd * (x + 0.02), 0.70 + 0.05 * j, 22), lay(sd * (x + 0.15), 0.12, 24), lay(sd * (x - 0.02), -0.50, 22), lay(sd * (x + 0.10 + 0.05 * j), -1.10, 24), lay(sd * (x - 0.10 + 0.10 * j), -1.70 - 0.12 * j, 20), lay(sd * (x + 0.10 + 0.12 * j), -2.15 - 0.16 * j, 10)]
                M.lock([tuple(p) for p in P], [46, 62, 74, 78, 74, 66, 50, 18], 44, stiff, lambda p, n, t, c=one(q['hair'][0], q['hair'][1 + j % 2], 0.1, 0.9): c * (0.92 + 0.16 * sstep(150, 800, p[1])), up=lambda p, t, S=S: tuple(S.near(p)[1]), ridges=3, st=22, mat=ROOT, tag='hair', groove=0.5, lit=0.25)
        else:
            for j in range(7):
                x = 0.74 + 0.13 * j; ye = -1.6 - 0.42 * ((j * 3) % 5); P = [lay(sd * (0.02 + 0.035 * j), 1.02 + 0.075 * j, 10), lay(sd * (0.36 + 0.06 * j), 1.00 + 0.06 * j, 18), lay(sd * (x + 0.04), 0.52, 18), lay(sd * (x + 0.13), -0.15, 18), lay(sd * (x + 0.10), -0.95, 18), lay(sd * (x + 0.02), ye, 16), lay(sd * (x + 0.10 * (1 if j % 2 else -1)), ye - 0.5, 6)]
                M.lock([tuple(p) for p in P], [30, 40, 46, 46, 42, 34, 10], 30, stiff, lambda p, n, t, c=one(q['hair'][0], q['hair'][1 + j % 2], 0.1, 0.9): c * (0.92 + 0.16 * sstep(150, 800, p[1])), up=lambda p, t, S=S: tuple(S.near(p)[1]), ridges=2, st=13, mat=ROOT, tag='hair', groove=0.5, lit=0.25)

# ================================================================== flowers in their hair: a wreath of them on Bloom's brow; on Wither's twigs the first white ones there have ever been
def flower(c, n, r, cols, bone, ph=0.0, cup=0.30, k=5):
    n = unit(V(n)); x = unit(cross(n, V(0.2, 1, 0.1))); y = cross(n, x); c = V(c)
    for i in range(k): a = ph + i / k * TAU; d = x * math.cos(a) + y * math.sin(a); M.clump([tuple(c + n * 2), tuple(c + d * r * 0.55 + n * r * cup), tuple(c + d * r + n * r * cup * 0.7)], r * 0.86, r * 0.13, bone, lambda p, n_, t, a_=one(cols[0], cols[1]), b_=cols[2], c=c: mixc(b_, a_, sstep(0.1, 0.62, float(np.linalg.norm(V(p) - c)) / r)), up=tuple(n), st=4, mat=PETAL, tag='flower', lit=0.6, prof=lambda t: math.sin(math.pi * min(1.0, 0.16 + 0.78 * t)) ** 0.7)
    M.hull(tuple(c + n * r * 0.16), r * 0.19, bone, one(hexc(0xffd25a), hexc(0xffb030)), k=9, mat=PLAIN, tag='flower', lit=0.6)
def leaf(c, d, n, L, bone, cols): c, d, n = V(c), unit(V(d)), unit(V(n)); M.clump([tuple(c), tuple(c + d * L * 0.5 + n * L * 0.16), tuple(c + d * L)], L * 0.46, L * 0.09, bone, one(*cols), up=tuple(n), st=4, mat=LEAF, tag='leaf', lit=0.5, prof=lambda t: math.sin(math.pi * min(1.0, 0.1 + 0.9 * t)) ** 0.8)
f = FC[0]; X = f.S
for i in range(9):
    u = (i - 4) / 4; x, y = 0.98 * math.sin(u * 1.35), 1.02 - 0.62 * abs(u) ** 2.2; p = f.O + f.X * (x * X) + f.Y * (y * X * f.tall) + f.Z * ((f.z(max(-1, min(1, x * 0.92)), min(1.2, y)) + 0.16) * X); n = unit(f.Z * 0.8 + f.X * x * 0.75 + f.Y * 0.30); r = (46, 36, 50, 38, 56, 40, 48, 36, 44)[i]
    flower(p + n * 12, n, r, K[0]['petals'], 'bloom', ph=i * 0.9)
    for sg in (-1, 1): d = unit(f.X * sg * 0.8 + f.Y * (0.7 if i % 2 else -0.35) + f.Z * 0.1); leaf(p + d * r * 0.5, d, n, r * 1.35, 'bloom', K[0]['leaf'])
g = FC[1]; X = g.S
for sd, x0, y0, tw_ in ((-1, 0.62, 0.92, ((0.35, 0.42, 0.10), (0.62, 0.86, 0.16))), (1, 0.66, 0.90, ((0.38, 0.40, 0.12), (0.72, 0.80, 0.20))), (1, 0.22, 1.10, ((0.10, 0.45, 0.16), (0.26, 0.86, 0.22)))):
    a = g.at(sd * x0, y0, 0.02); P = [a] + [a + g.X * (sd * u * X) + g.Y * (v * X) + g.Z * (w * X) for u, v, w in tw_]; M.strand([tuple(p) for p in P], [13, 9, 3], 'wither', one(K[1]['barks'][1], K[1]['barks'][3]), sec=ngon(5), n=7, mat=BARK, tag='twig', bev=0, lit=0.4)
    for j, (u, r) in enumerate(((0.35, 0), (0.62, 24), (1.0, 32))):
        q_ = lerp(P[0], P[1], u * 2) if u < 0.5 else lerp(P[1], P[2], u * 2 - 1); n = unit(g.Z + g.X * sd * 0.5 + g.Y * 0.3)
        if r: flower(q_ + n * 5, n, r, K[1]['petals'], 'wither', ph=j)
        for s2 in (-1, 1): d = unit(g.X * s2 * 0.8 + g.Y * 0.8); leaf(q_, d, n, 34, 'wither', K[1]['leaf'])

# ================================================================== their arms: a bough from the outer shoulder of each, and their hands in one another's
def bough(k, P, r, tag='arm', n=14, col=None): return M.strand([tuple(p) for p in P], r, 'root', col or bark(k, 0.5), sec=HEX, n=n, mat=BARK, tag=tag, jag=0.07, twist=0.12, up=(0, 0.2, 1), lit=0.2, ends=('open', 'round'))
A0 = [(-330, 415, 10), (-428, 352, 92), (-424, 226, 226), (-300, 150, 322), (-150, 158, 356), (-52, 186, 366)]; A1 = [(330, 440, 10), (418, 372, 92), (412, 236, 222), (294, 146, 318), (150, 150, 350), (52, 178, 366)]
bough(0, A0, [78, 74, 60, 50, 38, 30]); bough(1, A1, [66, 62, 48, 40, 30, 24])
for k, A in ((0, A0), (1, A1)):                         # bark wound round them; a cuff of leaves on hers, a ring of old wood on the other's
    Ax = Axis(A, [78, 74, 60, 50, 38, 30] if k == 0 else [66, 62, 48, 40, 30, 24])
    for j in range(3): M.strand([tuple(p) for p in Ax.wind(j * 2.1 + k, (0.55, -0.6)[k], 0.02, 0.86 - 0.1 * j, n=9, lift=2)], [(20, 11), (18, 10), (16, 9), (8, 5)][0:1] * 8 + [(5, 4)], 'root', bark(k, 0.3), sec=ngon(5), n=14, mat=ROOT, tag='arm', up=lambda p, t, Ax=Ax: tuple(Ax.out(p)), bev=0, lit=0.2)
PB, PW = V(-30, 190, 372), V(34, 182, 372)
M.hull(tuple(PB), (46, 33, 24), 'root', K[0]['wood'] * 0.86, k=15, mat=WOOD, tag='hand', lit=0.4); M.hull(tuple(PW), (42, 30, 22), 'root', K[1]['wood'] * 0.9, k=15, mat=WOOD, tag='hand', lit=0.4)
for i in range(4):                                      # one over the other, by turns
    y = 26 - i * 17
    M.strand([tuple(PB + V(18, y + 2, 16)), tuple(PB + V(50, y + 6, 32)), tuple(PB + V(86, y - 2, 26)), tuple(PB + V(104, y - 10, 4))], [10, 9.5, 8, 5], 'root', one(K[0]['wood'], K[0]['light'], 0, 0.5), sec=ngon(6), n=8, mat=WOOD, tag='hand', lit=0.5, ends=('open', 'round'))
    M.strand([tuple(PW + V(-16, y - 6, 14)), tuple(PW + V(-48, y - 3, 27)), tuple(PW + V(-82, y - 8, 20)), tuple(PW + V(-98, y - 14, 0))], [8.5, 8, 7, 4], 'root', one(K[1]['wood'], K[1]['light'], 0, 0.5), sec=ngon(6), n=8, mat=WOOD, tag='hand', lit=0.5, ends=('open', 'round'))

# ================================================================== between them: a lock of hers and two of the other's, plaited together; a flower where it is tied
for j in range(3):
    P = []
    for i in range(34): u = i / 33; y = 985 - 640 * u; f = u * 15.5 + j * TAU / 3; w = 24 * (1 - 0.35 * u); P.append((-2 + 10 * math.sin(u * 3) + w * math.sin(f), y, lerp(150, 214, sstep(0.0, 0.5, u)) + 15 * math.sin(2 * f)))
    k = 0 if j == 0 else 1; M.strand(P, [(12 + 8 * math.sin(math.pi * min(1, 0.15 + 0.8 * i / 33)), 10 + 6 * math.sin(math.pi * min(1, 0.15 + 0.8 * i / 33))) for i in range(34)], stiff, one(K[k]['hair'][0], K[k]['hair'][1], 0.3, 1.0) * 1.12, sec=ngon(6), n=60, mat=ROOT, tag='plait', bev=0.12, lit=0.35, ends=('open', 'point'))
M.strand([(-24, 372, 214), (0, 366, 240), (24, 372, 214), (0, 376, 190)], 8, 'root', K[0]['leaf'][0], sec=ngon(5), n=10, close=True, tag='plait', up=lambda p, t: (p[0], 0, p[2] - 214), bev=0, lit=0.4)
flower((2, 372, 250), (0, 0.1, 1), 40, K[0]['petals'], 'root', ph=0.4)
for q in range(4): M.clump([(-8 + 6 * q, 352, 214), (-14 + 10 * q, 318, 222), (-10 + 7 * q, 280 + 6 * (q % 2), 214)], 17, 10, 'root', K[q % 2]['hair'][q % 2] * 1.1, up=(0, 0, 1), st=4, mat=ROOT, tag='plait', lit=0.35)

# ================================================================== roots: out over the ground from both, hers thick and mossy, the other's long and bare
for k in (0, 1):
    e = K[k]['e']; b = V(AX[k].C[0]); n = 8
    for i in range(n):
        a = (math.pi if e < 0 else 0) + (i - (n - 1) / 2) / n * 4.3 + R.uniform(-0.12, 0.12); c, s = math.cos(a), math.sin(a); L = R.uniform(640, 980) * (0.86 if abs(s) > 0.75 and s > 0 else 1.0); r = R.uniform(86, 112) * (1 if k == 0 else 0.86); sw = R.uniform(-150, 150); at = lambda u, y, w=0.0: (b[0] + c * u - s * w, y, b[2] + s * u + c * w)
        P = [at(150, 400), at(224, 210), at(330, 92, sw * 0.08), at(L * 0.58, 44, sw * 0.45), at(L * 0.82, 20, sw), at(L, -34, sw * 1.5)]
        i0 = M.strand(P, [(r * 0.62, r * 0.42), (r, r * 0.8), (r * 0.98, r * 0.86), (r * 0.66, r * 0.62), (r * 0.40, r * 0.40), (r * 0.14, r * 0.14)], 'root', bark(k, 1.2), sec=KEEL, n=13, mat=BARK, tag='root', jag=0.09, up=(0, 1, 0), lit=0.1)
        for j, u in enumerate((0.42, 0.66)):
            sd = 1 if (i + j) % 2 else -1; q = V(at(L * u, 34 - 10 * j, sw * (0.2 if j == 0 else 0.6))); d = V(c * 0.7 - s * sd * 0.8, 0, s * 0.7 + c * sd * 0.8); l = R.uniform(190, 320) * (1 - 0.25 * j)
            M.strand([tuple(q), tuple(q + d * l * 0.5 + V(0, 4, 0)), tuple(q + d * l + V(0, -44, 0) + V(-s, 0, c) * sd * 40)], [r * 0.36, r * 0.24, r * 0.08], 'root', bark(k, 1.0), sec=KEEL, n=6, mat=ROOT, tag='root', jag=0.08, up=(0, 1, 0), bev=0.1, lit=0.1)
        if k == 0 and i % 2 == 0 or k == 1 and i % 4 == 1: M.saddle(i0, at(L * 0.44, 90, sw * 0.24), (r * 0.72, r * 1.5), 15, 'root', lambda p, n_, t: mixc(mixc(MOSSC, MOSSL, 0.6 * sstep(0.2, 0.9, n_[1])), MOSSD, 0.5 * sstep(0.2, -0.5, n_[1])), long=(c, 0, s), tag='moss')

# ================================================================== above: where they part again into boughs, and what holds the crown
HEADS = []
def limb(k, P, r, head, small=()):
    i0 = M.strand(P, r, 'top', bark(k, 0.2), sec=HEX, n=4 * len(P), mat=BARK, tag='limb', jag=0.07, twist=0.15, up=(0, 0, 1), lit=0.15); HEADS.append([*P[-1], head])
    for u, d, l, h in small:
        j = min(len(P) - 2, int(u * (len(P) - 1))); q = lerp(V(P[j]), V(P[j + 1]), u * (len(P) - 1) - j); d = unit(V(d)); w = float(np.atleast_1d(r[j])[0]) * 0.55; T = q + d * l; M.strand([tuple(q), tuple(q + d * l * 0.5 + V(0, 14, 0)), tuple(T)], [w, w * 0.7, w * 0.3], 'top', bark(k, 0.2), sec=ngon(5), n=7, mat=BARK, tag='limb', jag=0.06, lit=0.15, bev=0.1)
        if h: HEADS.append([*T, h])
TB, TW = tuple(AX[0].on(0.90, 0, -108)), tuple(AX[1].on(0.90, 0, -104)); cap = lambda k: [M.plate(SF[k], tuple(AX[k].on(0.955, a, 0)), along(AX[k], 0, 1), 150, 92, 30, 'top', bark(k, 0.2), mat=BARK, st=4, tag='bark', end='point', curl=46) for a in [i / 9 * TAU + k for i in range(9)]]; cap(0); cap(1)
limb(0, [TB, (420, 1660, 60), (640, 1790, 190), (850, 1930, 260)], [104, 84, 60, 34], 370, [(0.6, (0.5, 0.75, -0.6), 330, 300)]); limb(0, [TB, (360, 1740, -160), (470, 1950, -330), (520, 2170, -440)], [96, 80, 56, 32], 360, [(0.62, (-0.8, 0.5, -0.4), 300, 270)]); limb(0, [TB, (230, 1720, 40), (170, 1960, 150), (190, 2230, 210)], [92, 78, 58, 34], 400)
limb(1, [TW, (-440, 1690, 40), (-660, 1810, -60), (-880, 1960, -40)], [98, 78, 56, 32], 370, [(0.6, (-0.3, 0.7, 0.8), 330, 300)]); limb(1, [TW, (-340, 1760, -120), (-420, 1980, -330), (-420, 2200, -430)], [90, 76, 54, 30], 350); limb(1, [TW, (-250, 1760, 130), (-280, 1990, 290), (-240, 2240, 330)], [88, 74, 54, 32], 380, [(0.7, (-0.7, 0.4, 0.6), 290, 260)])
S0 = tuple(AX[0].on(0.60, math.pi * 0.98, -40)); S1 = tuple(AX[1].on(0.62, 0.05, -40))      # and one from the outer side of each
limb(0, [S0, (-430, 1130, -70), (-690, 1330, -20), (-900, 1530, 90)], [88, 76, 54, 30], 340, [(0.55, (-0.2, 0.8, -0.7), 300, 270)]); limb(1, [S1, (420, 1190, -40), (660, 1370, 40), (880, 1530, -20)], [80, 68, 50, 28], 320, [(0.55, (0.1, 0.8, 0.8), 280, 250)])
HEADS.append([0, 2420, -20, 520])

M.finish(reach=260, floor=0.30); M.report(); out = os.environ.get('OUT', os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../public/beh_twins.json'))
M.export(out, {'heads': [[round(float(v)) for v in h] for h in HEADS]}); print(out, os.path.getsize(out) // 1024, 'kB', round(time.time() - T0, 1), 's')
