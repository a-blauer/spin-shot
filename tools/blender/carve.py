# Carved models (NOTES 487): a body made of pieces that have edges, instead of balls and tubes melted into one skin.
#
# rig.py fuses everything, pushes noise into it and shades it smooth, and whatever it makes looks like modelling clay: every edge
# has the same soft radius. Here nothing is fused. A dark under-body (core) bends with the bones, and over it lie hundreds of pieces,
# each with planes, a bevel, real thickness and a grain of its own:
#   plate   a slab of bark (scale, armour, hide) laid on a surface along a flow, two planes and a ridge, its free end split and lifted
#   strand  a root, a bough, a finger, a horn: a line with a cornered section; the corners are edges that run along it
#   clump   a lock of fur, a wisp of beard, a leaf: a wedge with a ridge, wide at its root, pointed at its end
#   pad     moss (snow, cloth): a cushion with an edge, ragged round it and hanging down
#   hull    a knob, a knuckle, a nose, a hoof, a stone: a few big flat faces with the edges between them taken off
#   lathe   a shelf of bracket, a cap, a ring
# Three rules make it look made rather than kneaded:
#   1. Every corner belongs to ONE plane and has that plane's normal; a narrow bevel between two planes does all the turning. That
#      costs no more corners than a split edge, and it catches the light along the edge.
#   2. A piece is stiff: it follows its bones as a whole (weights taken once, at its middle), so bark slides over bark at a joint as
#      plates of armour do. That is also the cheap way through rigged.js. Only the core and long strands bend.
#   3. The grain is drawn in the shader from the piece's own coordinates (toonMaterial carve: across, along, what it is made of, how
#      near an edge), so it runs along the form, stays put on it, and costs no triangles.
# Space as in rig.py: x right, y up, z ahead. Colours 0..1. Output: public/beh_<name>.json with one more list, 'tx'.
import bpy                                           # first: it brings mathutils with it
import math, json, base64, random
from array import array
import numpy as np
from mathutils import Vector
from mathutils.bvhtree import BVHTree

BARK, ROOT, MOSS, FUR, BONE, WOOD, BIRCH, HORN, PLAIN, LEAF, HIDE, CUT, SKIN, SCALE, PETAL, STONE, BRASS, CHINA, GILT, JEWEL = range(1, 21)      # what a piece is made of (render.js, LX_CARVE)
TAU = math.tau
HAIR = lambda t: (0.66 + 0.34 * min(1.0, t / 0.22)) * max(0.0, 1 - max(0.0, (t - 0.22) / 0.78)) ** 0.8        # how wide a lock of hair is along it: soon at its widest, then a long point


# ------------------------------------------------------------------ small sums
def V(*a): return np.array(a[0] if len(a) == 1 else a, dtype=float)
def unit(a):
    n = float(np.sqrt(a @ a)); return a / n if n > 1e-9 else np.array((0.0, 1.0, 0.0))
def cross(a, b): return np.array((a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]))
def flat(d, n): return unit(d - n * float(d @ n))    # d laid down in the plane whose normal is n
def lerp(a, b, t): return a + (b - a) * t
def sstep(a, b, x): t = max(0.0, min(1.0, (x - a) / (b - a))) if b != a else float(x >= b); return t * t * (3 - 2 * t)
def hexc(h): return np.array((((h >> 16) & 255) / 255, ((h >> 8) & 255) / 255, (h & 255) / 255))
def mixc(a, b, t): return a + (b - a) * max(0.0, min(1.0, t))
def rot(v, ax, a): return v * math.cos(a) + cross(ax, v) * math.sin(a) + ax * float(ax @ v) * (1 - math.cos(a))
def spline(pts, n, vals=None):
    """n points spread evenly along a smooth line through pts; vals (numbers or tuples, one to a point) are carried along"""
    P = [V(p) for p in pts]; k = len(P); X = vals is not None and [np.atleast_1d(np.array(v, float)) for v in vals]
    if k == 2: P = [P[0], (P[0] + P[1]) / 2, P[1]]; X = X and [X[0], (X[0] + X[1]) / 2, X[1]]; k = 3
    def at(A, i, t):
        a, b, c, d = A[max(i - 1, 0)], A[i], A[i + 1], A[min(i + 2, k - 1)]
        return 0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t ** 3)
    m = 10; fine = [(i, j / m) for i in range(k - 1) for j in range(m)] + [(k - 2, 1.0)]; Q = [at(P, i, t) for i, t in fine]
    L = [0.0]
    for a, b in zip(Q, Q[1:]): L.append(L[-1] + float(np.linalg.norm(b - a)))
    out, val, j = [], [], 0
    for i in range(n):
        s = L[-1] * i / (n - 1)
        while j < len(L) - 2 and L[j + 1] < s: j += 1
        u = (s - L[j]) / max(1e-9, L[j + 1] - L[j]); out.append(lerp(Q[j], Q[j + 1], u))
        if X is not False and X: i0, t0 = fine[j]; i1, t1 = fine[j + 1]; val.append(lerp(lerp(X[i0], X[i0 + 1], t0), lerp(X[i1], X[i1 + 1], t1) if i1 != i0 else lerp(X[i0], X[i0 + 1], t1 if t1 > t0 else 1.0), u))
    return (out, val, L[-1]) if vals is not None else (out, L[-1])


# ------------------------------------------------------------------ something to lay pieces on
class Surf:
    """A closed or open mesh that can be asked for its nearest point and its smooth normal there. V: points, F: triangles or quads"""
    def __init__(self, Vs, F):
        self.V = np.array(Vs, float); self.F = []
        for f in F: self.F.extend((f[0], f[k], f[k + 1]) for k in range(1, len(f) - 1))
        T = np.array(self.F); fn = np.cross(self.V[T[:, 1]] - self.V[T[:, 0]], self.V[T[:, 2]] - self.V[T[:, 0]]); N = np.zeros_like(self.V)
        for k in range(3): np.add.at(N, T[:, k], fn)
        self.N = N / np.maximum(np.linalg.norm(N, axis=1), 1e-9)[:, None]; self.bvh = BVHTree.FromPolygons([tuple(p) for p in self.V], self.F)
    def grow(self, d): return Surf(self.V + self.N * d, self.F)      # the same, thicker by d: to lay moss on top of the plates that lie on it
    def _n(self, q, i):
        a, b, c = self.F[i]; A, B, C = self.V[a], self.V[b], self.V[c]; e1, e2, d = B - A, C - A, q - A; d11, d12, d22, d1, d2 = e1 @ e1, e1 @ e2, e2 @ e2, d @ e1, d @ e2; k = d11 * d22 - d12 * d12
        if abs(k) < 1e-9: return self.N[a]
        v = (d22 * d1 - d12 * d2) / k; w = (d11 * d2 - d12 * d1) / k; return unit(self.N[a] * (1 - v - w) + self.N[b] * v + self.N[c] * w)
    def near(self, p): h = self.bvh.find_nearest(Vector(p)); q = np.array(h[0]); return q, self._n(q, h[2])
    def ray(self, o, d, far=1e6):
        """where a ray meets it: (point, normal), or None"""
        h = self.bvh.ray_cast(Vector(o), Vector(unit(V(d))), far)
        if h[0] is None: return None
        q = np.array(h[0]); return q, self._n(q, h[2])
    def walk(self, p, d, L, n, flow=None):
        """n steps over it from p, L long in all, along d or a flow(p, normal): [(point, normal, direction)]"""
        p, nn = self.near(V(p)); d = None if d is None else V(d); out = []; ds = L / max(1, n - 1)
        for i in range(n):
            f = flow(p, nn) if flow else None; d = flat(V(f) if f is not None else d, nn); out.append((p, nn, d))
            for _ in range(2): q, nn = self.near(p + d * ds / 2); d = flat(d, nn); p = q
        return out
def join(*S):
    Vs, F, o = [], [], 0
    for s in S: Vs.append(s.V); F += [(a + o, b + o, c + o) for a, b, c in s.F]; o += len(s.V)
    return Surf(np.vstack(Vs), F)


class Axis:
    """The middle line of a limb or a body, to wind roots, straps or stripes round. pts, and how thick it is at each (a number or (across, ahead)). t runs 0..1 along it, a round it (0 across, quarter turn ahead)"""
    def __init__(self, pts, rad, n=48, ref=(0, 0, 1)):
        self.C, Q, self.L = spline(pts, n, rad); self.r = [(q[0], q[-1]) for q in Q]; self.n = n; self.F = []; z = V(ref)
        for i in range(n): y = unit(self.C[min(i + 1, n - 1)] - self.C[max(i - 1, 0)]); z = flat(z, y); self.F.append((cross(y, z), y, z))
    def _i(self, t): f = max(0.0, min(1.0, t)) * (self.n - 1); i = min(self.n - 2, int(f)); return i, f - i
    def on(self, t, a, h=0.0):
        i, k = self._i(t); c = lerp(self.C[i], self.C[i + 1], k); x, y, z = [unit(lerp(p, q, k)) for p, q in zip(self.F[i], self.F[i + 1])]; r0, r1 = [lerp(p, q, k) for p, q in zip(self.r[i], self.r[i + 1])]; return c + x * math.cos(a) * (r0 + h) + z * math.sin(a) * (r1 + h)
    def out(self, p, _t=0):                              # which way is outward at p (hand it to strand(up=))
        d = [float((q - p) @ (q - p)) for q in self.C]; i = d.index(min(d)); q = V(p) - self.C[i]; y = self.F[i][1]; q = q - y * float(q @ y); return unit(q) if q @ q > 1e-6 else self.F[i][2]
    def wind(self, a0, turns, t0=0.0, t1=1.0, n=9, lift=0.0, wave=0.0, ph=0.0):
        """the line of a root round it: from angle a0, so many turns on the way from t0 to t1; lift: how far off (a number or lift(u)); wave: how much it strays"""
        o = []
        for i in range(n): u = i / (n - 1); o.append(self.on(t0 + (t1 - t0) * u, a0 + turns * TAU * u + wave * math.sin(ph + u * 7.0), lift(u) if callable(lift) else lift))
        return o
    def surf(self, sides=12, rings=10, shape=None): i = [round(k * (self.n - 1) / (rings - 1)) for k in range(rings)]; return Carve.tube([self.C[k] for k in i], [self.r[k] for k in i], sides, rings, shape)


# sections for strands: corners (angle in degrees, reach, is it an edge), counter-clockwise from +x (across), 90 is up or outward
def ngon(k, start=90.0, hard=None, r=None): return [(start + i * 360.0 / k, 1.0 if r is None else r[i % len(r)], True if hard is None else bool(hard[i % len(hard)])) for i in range(k)]
HEX = [(18, 1.0, 1), (62, 0.96, 1), (112, 1.04, 1), (164, 1.0, 1), (228, 0.9, 0), (312, 0.9, 0)]          # three planes and a half outward, soft behind
KEEL = [(-4, 1.0, 1), (48, 0.92, 1), (100, 1.06, 1), (146, 0.94, 1), (184, 1.0, 1), (270, 0.7, 0)]          # something that lies on the ground: broad below, a ridge on top
BLOCK = [(24, 1.12, 1), (66, 1.0, 1), (118, 1.0, 1), (156, 1.12, 1), (204, 1.12, 1), (246, 1.0, 0), (294, 1.0, 0), (336, 1.12, 1)]


class Carve:
    """bones: their names in the game's order. grain: how wide one stroke of the grain is, in the units it is modelled in
    (bark of a giant 34 m tall: 14; the hair of a stag in centimetres: 1.2)"""
    def __init__(self, name, bones, grain=14.0, unit=1, seed=1):
        self.name, self.bones, self.bi, self.grain, self.unit = name, bones, {b: i for i, b in enumerate(bones)}, grain, unit
        self.R = random.Random(seed); self.P, self.N, self.C, self.T, self.W, self.F, self.K, self.lit = [], [], [], [], [], [], [], []; self.count = {}; self.n = 0; self.shapes = {}
    # ---- one piece. T: across, along, edge (-1 or 1 at an edge, 0 between); shade: how much of its colour each corner has
    def piece(self, P, N, T, F, col, mat, bone, rigid=True, shade=None, seed=None, tag='', at=None, lit=0.0):
        b = len(self.P); s = seed if seed is not None else self.R.randrange(10, 246); P = [V(p) for p in P]; mid = V(at) if at is not None else sum(P) / len(P)
        wf = bone if callable(bone) else (lambda p, w=({bone: 1.0} if isinstance(bone, str) else bone): w); w0 = wf(mid) if rigid else None
        for i, p in enumerate(P):
            n = unit(V(N[i])); c = V(col(p, n, T[i])) if callable(col) else V(col); self.P.append(p); self.N.append(n); self.C.append(c * (shade[i] if shade is not None else 1.0)); self.T.append((T[i][0], T[i][1], mat * 256 + s, T[i][2])); self.W.append(w0 if rigid else wf(p)); self.K.append(self.n); self.lit.append(lit)
        self.F += [tuple(b + i for i in f) for f in F]; k = self.count.setdefault(tag or 'other', [0, 0, 0]); k[0] += 1; k[1] += len(P); k[2] += len(F); self.__dict__.setdefault('tag_', {})[self.n] = tag; self.n += 1; return b
    def outside(self, i0=0):
        """a Surf of everything added since corner i0 (len(M.P) at the time): to drape moss over the plates themselves (pad drape=True)"""
        return Surf(self.P[i0:], [(a - i0, b - i0, c - i0) for a, b, c in self.F if a >= i0])
    def of(self, i0):
        """a Surf of the one piece that begins at corner i0 (what strand(), loft() and the rest gave back)"""
        i1 = next((i for i in range(i0, len(self.K)) if self.K[i] != self.K[i0]), len(self.K)); return Surf(self.P[i0:i1], [(a - i0, b - i0, c - i0) for a, b, c in self.F if i0 <= a < i1])
    def saddle(self, i0, p, r, T, bone, col, long, **k):
        """moss that rides on one strand or bough: i0 is what strand() gave back"""
        return self.pad(self.of(i0), p, r, T, bone, col, long=long, **k)

    # ---- the under-body: a tube round a line, smooth, dark; it bends. Also what the pieces are laid on
    @staticmethod
    def tube(pts, rad, sides=12, rings=8, shape=None, up=(0, 0, 1), caps=True):
        """a Surf round a smooth line; rad: a number or (across, ahead) to a point; shape(a, t) more or less of it round (a: 0..2 pi, from across toward up) and along"""
        C, R, L = spline(pts, rings, rad); Vs, F = [], []; ref = V(up)
        for i, c in enumerate(C):
            y = unit(C[min(i + 1, rings - 1)] - C[max(i - 1, 0)]); z = ref - y * float(ref @ y)
            if z @ z < 1e-4: z = V(1, 0, 0) - y * y[0]
            z = unit(z); x = cross(y, z); r = R[i] if len(R[i]) > 1 else (R[i][0], R[i][0])
            for j in range(sides): a = j / sides * TAU; k = shape(a, i / (rings - 1)) if shape else 1.0; Vs.append(c + x * math.cos(a) * r[0] * k + z * math.sin(a) * r[1] * k)
        for i in range(rings - 1):
            for j in range(sides): q = (j + 1) % sides; F.append((i * sides + j, (i + 1) * sides + j, (i + 1) * sides + q, i * sides + q))
        if caps:
            for i, fl in ((0, False), (rings - 1, True)):
                k = len(Vs); Vs.append(C[i]); F += [((i * sides + j, i * sides + (j + 1) % sides, k) if not fl else (i * sides + (j + 1) % sides, i * sides + j, k)) for j in range(sides)]
        return Surf(Vs, F)
    def core(self, S, bone, col, mat=PLAIN, tag='core', shrink=0.0, lit=0.0):
        """draws a Surf as it is (smooth), bent by weights taken at every corner. lit: never shaded darker than this much open air (an armpit is shut in the pose it is
        modelled in, and open when the arm goes up: give it 0.4, and a colour that may be seen)"""
        P = S.V - S.N * shrink; return self.piece(list(P), list(S.N), [(0, 0, 0)] * len(P), S.F, col, mat, bone, rigid=False, tag=tag, lit=lit)

    # ---- a slab laid on a surface
    def plate(self, S, p, flow, L, w, T, bone, col, mat=BARK, st=5, ridge=None, peak=0.16, tuck=0.35, jag=0.10, split=None, bev=None, sink=0.25, wall=(1, 1), top=False, lay=0.85, prof=None, curl=0.0, flare=0.14, tag='plate', skew=0.0, light=1.1, dark=0.5, v0=None, end=None, under=0.0, lit=0.0):
        """from p (its tucked end) L long along flow (a direction or flow(p, n)); w wide, T thick at its free end, tuck * T at p.
        ridge: where across it the two planes meet (-0.4..0.4), peak: how much higher that is than the edges (of T). split: how deep the free end is
        split (of L). wall: draw the left, right side of it. top: draw the end at p too. prof(t): how wide along it. curl: its free end stands off by this much more. under: and is closed below, from this far along it"""
        R = self.R; W = S.walk(p, None if callable(flow) else flow, L, st, flow if callable(flow) else None); ridge = R.uniform(-0.28, 0.28) if ridge is None else ridge; end = end or R.choice(('blunt', 'blunt', 'blunt', 'split', 'point')); tp = {'blunt': 0.1, 'split': 0.12, 'point': 0.46}[end]
        split = ({'blunt': R.uniform(0.0, 0.03), 'split': R.uniform(0.12, 0.24), 'point': 0.0}[end] if split is None else split); prof = prof or (lambda t: 0.78 + 0.22 * math.sin(min(1.0, t * 1.7) * math.pi / 2) - tp * max(0.0, t - 0.66) / 0.34); bev = bev if bev is not None else min(0.32 * T, 0.09 * w); g = self.grain; rows, L0 = [], 0.0; v0 = R.uniform(0, 400) if v0 is None else v0
        jl = [R.uniform(-jag, jag) for _ in range(st)]; jr = [R.uniform(-jag, jag) for _ in range(st)]; eo = (0.0, 0.0) if end == 'point' else (R.uniform(0.0, 0.13), R.uniform(0.0, 0.13))
        for i, (c, n, d) in enumerate(W):
            t = i / (st - 1); s = cross(d, n); h = T * (tuck + (1 - tuck) * t ** 0.8) + curl * t ** 3; k = prof(t) * w / 2; c = c + s * skew * (t - 0.5) * w
            l0, n0 = S.near(c - s * k * (1 + jl[i])); r0, n1 = S.near(c + s * k * (1 + jr[i])); n0 = unit(lerp(n, n0, lay)); n1 = unit(lerp(n, n1, lay)); al = ar = am = 0.0
            if i == st - 1: al, ar, am = eo[0] * L, eo[1] * L, (-split if end != 'point' else 0.10) * L
            m, nm = S.near(c + s * ridge * w * prof(t)); hm = h * (1 + peak) if i < st - 1 or split < 0.05 else h * 0.5
            QL = l0 + n0 * h + d * al; QR = r0 + n1 * h + d * ar; M = m + n * hm + d * am; fl = flare * h
            wl, wr = unit(QL - M), unit(QR - M); rows.append([l0 + wl * fl - n0 * T * sink + d * al, QL - n0 * bev, QL - wl * bev, M + wl * bev * 0.4, M + wr * bev * 0.4, QR - wr * bev, QR - n1 * bev, r0 + wr * fl - n1 * T * sink + d * ar]); W[i] = (c, n, d, s)
        A = np.array(rows); nst = len(rows); al = np.gradient(A, axis=0); P, N, Tx, F, Sh = [], [], [], [], []
        def nrm(i, a, b, out): q = cross(al[i][a] + al[i][b], A[i][b] - A[i][a]); q = unit(q); return q if q @ out > 0 else -q
        cols = ([0, 1] if wall[0] else []) + [2, 3, 4, 5] + ([6, 7] if wall[1] else [])
        for i in range(nst):
            n, s, d = W[i][1], W[i][3], W[i][2]; nl, nr, wl, wr = nrm(i, 2, 3, n), nrm(i, 4, 5, n), nrm(i, 0, 1, -s), nrm(i, 6, 7, s); vv = (v0 + L * i / (nst - 1)) / g; us = [0, 0, 0, 0, 0, 0, 0, 0]; us[3] = us[4] = 0.0; us[2] = -float(np.linalg.norm(A[i][3] - A[i][2])) / g; us[5] = float(np.linalg.norm(A[i][5] - A[i][4])) / g; us[1] = us[2] - bev / g; us[6] = us[5] + bev / g; us[0] = us[1] - T / g; us[7] = us[6] + T / g
            nn = [wl, wl, nl, nl, nr, nr, wr, wr]; e = [-0.2, -1, -1, -0.12, 0.12, 1, 1, 0.2]; sh = [dark, 0.92, light, 1.0, 1.0, light, 0.92, dark]
            for j in cols: P.append(A[i][j]); N.append(nn[j]); Tx.append((us[j], vv, e[j])); Sh.append(sh[j])
        k = len(cols)
        for i in range(nst - 1):
            for j in range(k - 1):
                if not wall[0] and False: continue
                a, b = i * k + j, (i + 1) * k + j; F += [(a, a + 1, b + 1), (a, b + 1, b)]
        def endcap(i, sg):                           # the end of it: as thick as it is
            n, d = W[i][1], W[i][2] * sg; r = A[i]; o = len(P); top_ = [r[1] - n * bev * 0.4 + d * bev * 0.7, (r[3] + r[4]) / 2 - n * bev + d * bev * 0.7, r[6] - n * bev * 0.4 + d * bev * 0.7]; bot = [r[0], (r[0] + r[7]) / 2 - n * 0, r[7]]; nl = unit(d + n * 0.15 - W[i][3] * 0.35); nr = unit(d + n * 0.15 + W[i][3] * 0.35)
            for q, nq, e, sh in ((top_[0], nl, -1, 0.95), (top_[1], unit(nl + nr), -0.3, 0.8), (top_[2], nr, 1, 0.95), (bot[0], nl, 0, dark), (bot[1], unit(nl + nr), 0, dark * 0.9), (bot[2], nr, 0, dark)): P.append(q); N.append(nq); Tx.append((float((q - r[3]) @ W[i][3]) / g, (v0 + L * (i / (nst - 1)) + float((r[3] - q) @ n)) / g, e)); Sh.append(sh)
            f = [(o, o + 3, o + 4), (o, o + 4, o + 1), (o + 1, o + 4, o + 5), (o + 1, o + 5, o + 2)]; b0 = i * k + (2 if wall[0] else 0); f += [(b0, o, o + 1), (b0, o + 1, b0 + 1), (b0 + 2, o + 1, o + 2), (b0 + 2, o + 2, b0 + 3), (b0 + 1, o + 1, b0 + 2)]; F.extend(f if sg > 0 else [(a, c, b) for a, b, c in f])
        endcap(nst - 1, 1)
        if top: endcap(0, -1)
        if under:
            o = len(P); i0 = min(nst - 2, int(under * (nst - 1)))
            for i in range(i0, nst):
                for j in (0, 7): q = A[i][j] + W[i][1] * T * sink * 0.9; P.append(q); N.append(-W[i][1]); Tx.append((us[j], (v0 + L * i / (nst - 1)) / g, 0)); Sh.append(0.6)
            for i in range(nst - 1 - i0): a = o + i * 2; F += [(a, a + 1, a + 3), (a, a + 3, a + 2)]
        F = self._out(P, N, F); return self.piece(P, N, Tx, F, col, mat, bone, shade=Sh, tag=tag, at=W[len(W) // 2][0], lit=lit)
    @staticmethod
    def _out(P, N, F):                               # every triangle wound so that it faces the way its corners' normals do
        o = []
        for a, b, c in F:
            n = cross(P[b] - P[a], P[c] - P[a])
            if n @ n < 1e-10: continue
            o.append((a, b, c) if n @ (N[a] + N[b] + N[c]) > 0 else (a, c, b))
        return o

    # ---- a line with corners
    def strand(self, pts, rad, bone, col, sec=HEX, n=None, mat=ROOT, up=(0, 0, 1), twist=0.0, bev=0.13, ends=('open', 'point'), jag=0.0, rigid=False, tag='strand', tone=None, close=False, light=1.08, endcol=None, v0=None, wob=0.0, lit=0.0):
        """rad: a number, or (across, outward), to a point. up: which way its 90 degrees looks (a vector, or up(p, t) at each step). twist: turns along it.
        ends: open | point | cut (sawn or broken flat: endcol shows) | round. tone(p, t): how light along it. close: a ring. jag: how unlike each other its steps are"""
        if isinstance(rad, (int, float)) or (isinstance(rad, tuple) and isinstance(rad[0], (int, float))): rad = [rad] * len(pts)      # one thickness all along
        R = self.R; g = self.grain; k = len(sec); m = n or max(4, len(pts) * 3); C, Q, L = spline(list(pts) + ([pts[0]] if close else []), m, list(rad) + ([rad[0]] if close else [])); X, Y, Z = [], [], []; ref = None
        for i in range(m):
            if close: y = unit(C[(i + 1) % (m - 1)] - C[(i - 1) % (m - 1)])
            else: y = unit(C[min(i + 1, m - 1)] - C[max(i - 1, 0)])
            u = V(up(C[i], i / (m - 1))) if callable(up) else (V(up) if ref is None else ref); z = u - y * float(u @ y)
            if z @ z < 1e-5: z = V(1, 0, 0) - y * y[0]
            z = unit(z); ref = z; a = twist * TAU * i / (m - 1); x = cross(y, z); X.append(x * math.cos(a) + z * math.sin(a)); Y.append(y); Z.append(z * math.cos(a) - x * math.sin(a))
        cn = np.zeros((m, k, 3)); ca = [(math.cos(math.radians(a)) * r, math.sin(math.radians(a)) * r) for a, r, _ in sec]; hard = [bool(q[2]) for q in sec]; jj = [[1 + R.uniform(-jag, jag) for _ in range(k)] for _ in range(m)]
        if wob: ph = [R.uniform(0, TAU) for _ in range(k)]
        for i in range(m):
            r = Q[i] if len(Q[i]) > 1 else (Q[i][0], Q[i][0])
            for j in range(k): q = jj[i if not close or i < m - 1 else 0][j] * (1 + wob * math.sin(ph[j] + i / (m - 1) * TAU * 1.5) if wob else 1); cn[i][j] = C[i] + X[i] * ca[j][0] * r[0] * q + Z[i] * ca[j][1] * r[1] * q
        return self.loft(cn, bone, col, hard=hard, C=C, rad=[q[0] for q in Q], L=L, mat=mat, bev=bev, ends=ends, rigid=rigid, tag=tag, tone=tone, light=light, endcol=endcol, v0=v0, close=close, lit=lit)

    # ---- a body told ring by ring: the same as a strand, with every corner put where it is wanted
    def loft(self, cn, bone, col, hard=None, C=None, closed=True, close=False, rad=None, L=None, mat=HIDE, bev=0.12, ends=('open', 'open'), rigid=False, tag='loft', tone=None, light=1.08, soft=0.94, endcol=None, v0=None, u0=0, lit=0.0):
        """cn: rings of the same number of corners, each [x, y, z], one ring after another along it. hard: which corners are edges. closed: the ring goes all the way round (False: a half, a shell).
        C: the middle of each ring (what is inside), or it is worked out. u0: the corner the grain is measured from (the spine). ends as strand"""
        cn = np.array([[V(p) for p in r] for r in cn]); m, k = cn.shape[:2]; g = self.grain; hard = [True] * k if hard is None else [bool(h) for h in hard]; C = [V(c) for c in C] if C is not None else list(cn.mean(1)); ns = k if closed else k - 1; v0 = self.R.uniform(0, 400) if v0 is None else v0
        al = np.gradient(cn, axis=0); rad = rad or [float(np.linalg.norm(cn[i] - C[i], axis=1).mean()) for i in range(m)]; run = [0.0]
        for i in range(1, m): run.append(run[-1] + float(np.linalg.norm(cn[i].mean(0) - cn[i - 1].mean(0))))
        if L is not None and run[-1] > 0: run = [x * L / run[-1] for x in run]
        if close: al[0] = al[-1] = cn[1] - cn[-2]
        sn = np.zeros((m, k, 3))                                 # the plane between corner j and the next
        for i in range(m):
            for j in range(ns): j2 = (j + 1) % k; q = unit(cross(al[i][j] + al[i][j2], cn[i][j2] - cn[i][j])); mid = (cn[i][j] + cn[i][j2]) / 2 - C[i]; sn[i][j] = q if q @ mid > 0 else -q
        P, N, Tx, Sh, F, ring = [], [], [], [], [], []
        for i in range(m):
            row = []; t = i / (m - 1); vv = (v0 + run[i]) / g; tn = tone(C[i], t) if tone else 1.0; d = [0.0]
            for j in range(ns): d.append(d[-1] + math.dist(cn[i][j], cn[i][(j + 1) % k]))
            d = [x - d[u0] for x in d]
            for j in range(ns):
                j2, jp = (j + 1) % k, (j - 1) % k; sgn = -1 if j % 2 == 0 else 1; a, b = cn[i][j], cn[i][j2]; uu = lambda f: (d[j] + (d[j + 1] - d[j]) * f) / g; lone = not closed and j == 0
                if hard[j]: row.append(len(P)); P.append(lerp(a, b, 0 if lone else bev)); N.append(sn[i][j]); Tx.append((uu(0 if lone else bev), vv, sgn)); Sh.append(light * tn)
                else: row.append(len(P)); P.append(a); N.append(sn[i][j] if lone else unit(sn[i][j] + sn[i][jp])); Tx.append((uu(0), vv, 0.0)); Sh.append(soft * tn)
                last = not closed and j == ns - 1
                if hard[j2] or last: f = 1 if last else 1 - bev; row.append(len(P)); P.append(lerp(a, b, f)); N.append(sn[i][j]); Tx.append((uu(f), vv, -sgn if hard[j2] else 0.0)); Sh.append((light if hard[j2] else soft) * tn)
            ring.append(row)
        q = len(ring[0])
        for i in range(m - 1):
            for j in range(q if closed else q - 1): j2 = (j + 1) % q; a, b, c, e = ring[i][j], ring[i][j2], ring[i + 1][j2], ring[i + 1][j]; F += [(a, b, c), (a, c, e)]
        Y = [unit(C[min(i + 1, m - 1)] - C[max(i - 1, 0)]) for i in range(m)]
        for e, i, sg in ((ends[0], 0, -1), (ends[1], m - 1, 1)):
            if close or e in ('open', 'cut'): continue
            y = Y[i] * sg; r = rad[i]; o = len(P); P.append(C[i] + y * r * (1.6 if e == 'point' else 0.55 if e == 'round' else 0.0)); N.append(y); Tx.append((0, (v0 + run[i] + sg * r) / g, 1 if e == 'point' else 0)); Sh.append(light if e == 'point' else 1.0); F += [(ring[i][j], ring[i][(j + 1) % q], o) for j in range(q if closed else q - 1)]
        F = self._out(P, N, F); i0 = self.piece(P, N, Tx, F, col, mat, bone, rigid=rigid, shade=Sh, tag=tag, lit=lit); self.shapes[i0] = (cn, C, hard, closed)
        for e, i, sg in ((ends[0], 0, -1), (ends[1], m - 1, 1)):  # a cut end is a piece of its own: other wood, rings in it
            if e == 'cut' and not close: self.cut(C[i], [cn[i][j] for j in range(k)], Y[i] * sg, bone, endcol if endcol is not None else hexc(0xd8b07a), rigid=rigid)
        return i0
    def cut(self, c, rim, y, bone, col, bulge=0.0, rigid=False, tag='cut', mat=CUT):
        g = self.grain; c = V(c); x = flat(rim[0] - c, y); z = cross(y, x); r = max(float(np.linalg.norm(p - c)) for p in rim); P = [c + y * r * (bulge - 0.10)]; N = [y]; T = [(0, 0, 0)]; k = len(rim); Sh = [0.92]
        for p in rim: p = V(p); P.append(p + y * 0.5); N.append(unit(y + unit(p - c) * 0.35)); T.append((float((p - c) @ x) / g, float((p - c) @ z) / g, 1)); Sh.append(1.05)
        F = self._out(P, N, [(0, 1 + j, 1 + (j + 1) % k) for j in range(k)]); return self.piece(P, N, T, F, col, mat, bone, rigid=rigid, shade=Sh, tag=tag)

    # ---- a wedge with a ridge
    def clump(self, pts, w, T, bone, col, up=None, S=None, st=4, mat=FUR, ridge=None, under=False, prof=None, tag='clump', light=1.12, dark=0.78, rigid=True, lift=0.0, lit=0.0):
        """through pts (root to tip), w wide where it is widest, its ridge T above its edges. up: which way its back looks (a vector or up(p, t)); S: or the surface it lies on, whose
        normal is used and to which its edges are laid (lift: how far off it the tip stands). under: close it below (what hangs free)"""
        R = self.R; g = self.grain; C, L = spline(pts, st); ridge = R.uniform(-0.2, 0.2) if ridge is None else ridge; prof = prof or (lambda t: (0.66 + 0.34 * math.sin(min(1, t / 0.5) * math.pi / 2)) * (1 - max(0, (t - 0.5) / 0.5) ** 1.8)); v0 = R.uniform(0, 400); P, N, Tx, Sh, F, G = [], [], [], [], [], []
        for i in range(st):
            t = i / (st - 1); y = unit(C[min(i + 1, st - 1)] - C[max(i - 1, 0)]); c = C[i]
            if S is not None: q, u = S.near(c); c = q + u * (T * 0.3 + lift * t * t)
            else: u = V(up(c, t)) if callable(up) else V(up)
            z = flat(u, y); x = cross(y, z); k = w / 2 * prof(t); a, b = c - x * k, c + x * k
            if S is not None and i < st - 1:
                for q_, nm in ((a, 'a'), (b, 'b')):
                    s_, _ = S.near(q_); s_ = s_ + u * (T * 0.05 + lift * t * t * 0.8)
                    if nm == 'a': a = s_
                    else: b = s_
            G.append((a, c + x * ridge * k * 2 + z * T * (0.55 + 0.45 * math.sin(math.pi * min(1, t * 1.15 + 0.12))) * (1 if i < st - 1 else 0.2), b, x, z, y, t))
        A = np.array([[r[0], r[1], r[2]] for r in G]); al = np.gradient(A, axis=0); u_ = w / 2 / g
        for i, (a, m, b, x, z, y, t) in enumerate(G):
            nl = unit(cross(al[i][0] + al[i][1], m - a)); nl = nl if nl @ z > 0 else -nl; nr = unit(cross(al[i][1] + al[i][2], b - m)); nr = nr if nr @ z > 0 else -nr; vv = (v0 + L * t) / g; k = prof(t)
            if i == st - 1: nl = N[-4]; nr = N[-1]; tip = (a + b) / 2 * 0.5 + m * 0.5; a = tip - x * 0.02 * w; b = tip + x * 0.02 * w; m = tip
            for q, nq, e, uu, sh in ((a, nl, -1, -u_ * k, dark + (1 - dark) * t), (m, nl, 0, 0, lerp(dark, light, min(1, 0.35 + t))), (m, nr, 0, 0, lerp(dark, light, min(1, 0.35 + t))), (b, nr, 1, u_ * k, dark + (1 - dark) * t)): P.append(q); N.append(nq); Tx.append((uu, vv, e)); Sh.append(sh)
        for i in range(st - 1): a, b = i * 4, i * 4 + 4; F += [(a, a + 1, b + 1), (a, b + 1, b), (a + 2, a + 3, b + 3), (a + 2, b + 3, b + 2)]
        if under:
            o = len(P)
            for i, (a, m, b, x, z, y, t) in enumerate(G):
                if i == st - 1: P.append((a + b) / 2 * 0.5 + m * 0.5); N.append(-z); Tx.append((0, 0, 0)); Sh.append(0.6)
                else:
                    for q in (a, b): P.append(q); N.append(unit(-z + (q - m) / max(1e-6, w) * 0.4)); Tx.append((0, (v0 + L * t) / g, 0)); Sh.append(0.55)
            for i in range(st - 1):
                a = o + i * 2
                if i == st - 2: F.append((a, a + 1, a + 2))
                else: F += [(a, a + 1, a + 3), (a, a + 3, a + 2)]
        F = self._out(P, N, F); return self.piece(P, N, Tx, F, col, mat, bone, rigid=rigid, shade=Sh, tag=tag, lit=lit)

    # ---- a thick lock with grooves down it: a moustache, a mane, a tail, a sheaf of anything
    def lock(self, pts, w, T, bone, col, up=(0, 0, 1), ridges=3, st=7, mat=FUR, prof=None, groove=0.42, under=True, rigid=True, tag='lock', light=1.12, dark=0.66, bow=0.55, tip=0.05, lit=0.0):
        """through pts, w (a number or one to a point) wide, T thick in the middle; ridges run its whole length and meet at its tip. up: which way its back looks (a vector or up(p, t)). bow: how round its back is across"""
        R = self.R; g = self.grain; w = [w] * len(pts) if isinstance(w, (int, float)) else list(w); C, Q, L = spline(pts, st, w); v0 = R.uniform(0, 400); prof = prof or (lambda t: (0.7 + 0.3 * math.sin(min(1, t / 0.45) * math.pi / 2)) * (1 - max(0, (t - 0.52) / 0.48) ** 1.9)); k = ridges * 2 + 1; xs = [-1.0]; hs = [0.0]
        for j in range(ridges): c = -1 + (2 * j + 1) / ridges; xs.append(c + R.uniform(-0.2, 0.2) / ridges); hs.append(1.0); (xs.append(-1 + (2 * j + 2) / ridges), hs.append(1 - groove * R.uniform(0.75, 1.25))) if j < ridges - 1 else None
        xs.append(1.0); hs.append(0.0); A = np.zeros((st, k, 3)); Zs = []
        for i in range(st):
            t = i / (st - 1); y = unit(C[min(i + 1, st - 1)] - C[max(i - 1, 0)]); u = V(up(C[i], t)) if callable(up) else V(up); z = flat(u, y); x = cross(y, z); h = Q[i][0] / 2 * max(tip, prof(t)); th = T * (0.5 + 0.5 * math.sin(math.pi * min(1, 0.2 + t * 0.9))) * (max(tip * 2, min(1, prof(t) * 1.5))); Zs.append((z, y))
            for j in range(k): A[i][j] = C[i] + x * xs[j] * h + z * th * (hs[j] * (1 - bow * xs[j] ** 2))
        al = np.gradient(A, axis=0); P, N, Tx, Sh, F = [], [], [], [], []
        for i in range(st):
            z, y = Zs[i]; t = i / (st - 1); vv = (v0 + L * t) / g; h = Q[i][0] / 2 * max(tip, prof(t)) / g
            for j in range(k - 1):
                n = unit(cross(al[i][j] + al[i][j + 1], A[i][j + 1] - A[i][j])); n = n if n @ z > 0 else -n
                for q in (j, j + 1): P.append(A[i][q]); N.append(n); Tx.append((xs[q] * h, vv, 1 if hs[q] == 1.0 else 0)); Sh.append((light if hs[q] == 1.0 else dark) * (0.86 + 0.2 * t))
        q = (k - 1) * 2
        for i in range(st - 1):
            for j in range(k - 1): a, b = i * q + j * 2, (i + 1) * q + j * 2; F += [(a, a + 1, b + 1), (a, b + 1, b)]
        if under:
            o = len(P)
            for i in range(st):
                z, y = Zs[i]
                for j in (0, k - 1): P.append(A[i][j]); N.append(unit(-z + (A[i][j] - C[i]) / max(1e-6, w[0]) * 0.5)); Tx.append((0, 0, 0)); Sh.append(0.5)
            for i in range(st - 1): a = o + i * 2; F += [(a, a + 1, a + 3), (a, a + 3, a + 2)]
        F = self._out(P, N, F); return self.piece(P, N, Tx, F, col, mat, bone, rigid=rigid, shade=Sh, tag=tag, lit=lit)

    # ---- a cushion with an edge
    def pad(self, S, p, r, T, bone, col, m=15, mat=MOSS, down=(0, -1, 0), hang=0.5, rag=0.07, long=None, tag='pad', rim=0.6, light=1.08, dark=0.55, tufts=5, drape=0.0, out=None):
        """r: how far it reaches, or (along long, across it). hang: how much further it reaches down than up. rag: how ragged it is round the edge. tufts: wisps that hang off its lower edge. drape: it is let
        down on S from this far off along out (or its own normal), so it lies on whatever is outermost there (M.outside())"""
        R = self.R; g = self.grain; c, n = S.near(V(p)); near = S.near
        if drape:
            n = unit(V(out)) if out is not None else n; h = S.ray(V(p) + n * drape, -n, drape * 3); c = h[0] if h else c
            def near(q, n=n, c=c):
                h = S.ray(q - n * float((q - c) @ n) + n * drape, -n, drape * 2.4)
                if h is None or float((h[0] - c) @ n) < -drape * 0.8: a, m_ = S.near(q); return a, unit(m_ + n)
                return h[0] + n * T * 0.14, unit(h[1] * 0.35 + n)
            def over(q, n=n, x_=None):                   # and never lower than what stands up close by
                b = near(q); top = max(float((near(q + o)[0] - b[0]) @ n) for o in bumps); return b[0] + n * max(0.0, top) * 0.9, b[1]
        r = (r, r) if isinstance(r, (int, float)) else r; x = flat(V(long) if long is not None else V(0.31, 0.2, 0.93), n); z = cross(n, x); dn = V(down); dn = dn - n * float(dn @ n); a0, p2, p3 = R.uniform(0, TAU), R.uniform(0, TAU), R.uniform(0, TAU)
        P, N, Tx, Sh, F = [c + n * T], [n], [(0, 0, 0)], [light], []; mid, top, hangs = [], [], []
        bumps = [x * r[0] * 0.17, -x * r[0] * 0.17, z * r[1] * 0.17, -z * r[1] * 0.17, (x * r[0] + z * r[1]) * 0.14, -(x * r[0] + z * r[1]) * 0.14, (x * r[0] - z * r[1]) * 0.14, (z * r[1] - x * r[0]) * 0.14]
        if drape: P[0] = over(c)[0] + n * T
        for j in range(m):
            a = a0 + j / m * TAU; d = x * math.cos(a) + z * math.sin(a); q = math.sqrt((r[0] * math.cos(a)) ** 2 + (r[1] * math.sin(a)) ** 2) * (1 + 0.13 * math.sin(2 * a + p2) + 0.10 * math.sin(3 * a + p3) + (rag if j % 2 else -rag)) * (1 + hang * max(0.0, float(d @ dn)))
            a1, n1 = near(c + d * q * 0.62); b, n2 = near(a1 + flat(d, n1) * q * 0.38); mid.append(((over(c + d * q * 0.62)[0] if drape else a1) + n1 * T * 0.98, unit(n1 + n * 0.3))); w = flat(b - a1, n2); b2, n3 = b + w * T * 0.1, n2
            top.append((b + n2 * T * rim - w * T * 0.22, unit(n2 + w * 0.45), b + n2 * T * rim * 0.62 + w * T * 0.12, unit(w + n2 * 0.25), b2 - n3 * T * 0.15, unit(w - n3 * 0.1)))
            if float(d @ dn) > 0.35: hangs.append((b + n2 * T * 0.34, w, n2))
        ay = unit(dn) if dn @ dn > 0.03 else z; ax = cross(ay, n); U = lambda q: (float((q - c) @ ax) / g, float((q - c) @ ay) / g)      # its tufts lie downhill
        for q, nq in mid: P.append(q); N.append(nq); Tx.append((*U(q), 0)); Sh.append(1.02)
        for t in top: P.append(t[0]); N.append(t[1]); Tx.append((*U(t[0]), 0)); Sh.append(1.0)
        for t in top: P.append(t[2]); N.append(t[3]); Tx.append((*U(t[2]), 0)); Sh.append(0.86)
        for t in top: P.append(t[4]); N.append(t[5]); Tx.append((*U(t[4]), 0)); Sh.append(dark)
        for j in range(m):
            q = (j + 1) % m; F.append((0, 1 + j, 1 + q))
            for a in range(3): o = 1 + a * m; F += [(o + j, o + m + j, o + m + q), (o + j, o + m + q, o + q)]
        F = self._out(P, N, F); i0 = self.piece(P, N, Tx, F, col, mat, bone, shade=Sh, tag=tag, at=c); R.shuffle(hangs)
        for b, w, n2 in hangs[:tufts]: l = T * R.uniform(1.3, 2.6); d = unit(w * 0.35 + dn); self.clump([b - d * T * 0.6, b + d * l * 0.45 + n2 * T * 0.1, b + d * l], T * R.uniform(0.7, 1.1), T * 0.36, bone, col, up=n2, st=3, mat=mat, under=True, tag=tag, light=0.98, dark=0.7)
        return i0

    def dab(self, S, p, r, bone, col, off=0.4, k=8, mat=PLAIN, tag='dab', long=None, rings=1, wob=0.13, lit=0.0):
        """a flat patch painted on a surface: a spot, a scar, a blaze. r: a number or (along long, across). rings: 2 for a big one, so that it bends with what it lies on"""
        c, n = S.near(V(p)); r = (r, r) if isinstance(r, (int, float)) else r; x = flat(V(long) if long is not None else V(0.31, 0.2, 0.93), n); z = cross(n, x); g = self.grain; P, N, T = [c + n * off], [n], [(0, 0, 0)]; a0 = self.R.uniform(0, 6); q0 = [self.R.uniform(1 - wob, 1 + wob) for _ in range(k)]
        for m in range(1, rings + 1):
            for j in range(k): a = a0 + j / k * TAU; f = m / rings * q0[j]; q, u = S.near(c + (x * math.cos(a) * r[0] + z * math.sin(a) * r[1]) * f); P.append(q + u * off); N.append(u); T.append((math.cos(a) * r[0] * f / g, math.sin(a) * r[1] * f / g, 0))
        F = [(0, 1 + j, 1 + (j + 1) % k) for j in range(k)]
        for m in range(rings - 1):
            o = 1 + m * k
            for j in range(k): j2 = (j + 1) % k; F += [(o + j, o + k + j, o + k + j2), (o + j, o + k + j2, o + j2)]
        return self.piece(P, N, T, self._out(P, N, F), col, mat, bone, tag=tag, at=c, lit=lit)
    def spot(self, S, p, r, bone, col, rim, k=9, w=1.28, off=0.4, **kw):
        """a dab on a paler, wider one: the marking of a frog, a fish, a moth's wing"""
        r = (r, r) if isinstance(r, (int, float)) else r; st = self.R.getstate(); self.dab(S, p, (r[0] * w, r[1] * w), bone, rim, off=off * 0.55, k=k, **kw); self.R.setstate(st); return self.dab(S, p, r, bone, col, off=off, k=k, **kw)

    def mark(self, i0, t, u, r, bone, col, rim=None, w=1.24, off=0.35, n=6, mat=PLAIN, rigid=False, tag='mark', wob=0.1, lit=0.0, rows_=3):
        """a marking that follows the planes of a strand or a loft exactly (i0: what it gave back): a bar across a leg, a spot on a back. t: where along it (0..1), u: at which
        corner of its section (2.5 is half way between corners 2 and 3), r: how far it reaches (along, across). rim: a paler edge, w times as big. bone: give it the weights of what it lies on. rows_: more of them where what it lies on bends along"""
        cn, C, hard, closed = self.shapes[i0]; m, k = cn.shape[:2]; r = (r, r) if isinstance(r, (int, float)) else r; Cs = np.array(C); L = float(np.linalg.norm(np.diff(Cs, axis=0), axis=1).sum()) or 1.0; K = k if closed else k - 1
        def ring(q): f = max(0.0, min(1.0, q)) * (m - 1); i = min(m - 2, int(f)); return cn[i] * (1 - f + i) + cn[i + 1] * (f - i), Cs[i] * (1 - f + i) + Cs[i + 1] * (f - i)
        G = ring(t)[0]; arc = [0.0]
        for j in range(K): arc.append(arc[-1] + float(np.linalg.norm(G[(j + 1) % k] - G[j])))
        tot = arc[-1]; j0 = int(math.floor(u)); s0 = arc[j0 % K] + (u - j0) * (arc[j0 % K + 1] - arc[j0 % K])
        def at(s, q):
            if closed: s %= tot
            s = max(0.0, min(tot - 1e-6, s)); j = max(0, next((i for i in range(K) if arc[i + 1] >= s), K - 1)); f = (s - arc[j]) / max(1e-9, arc[j + 1] - arc[j]); g, c = ring(q); return g[j] * (1 - f) + g[(j + 1) % k] * f, c
        wb = [self.R.uniform(1 - wob, 1 + wob) for _ in range(24)]; i1 = None
        for f, c_, o in (((w, rim, off * 0.5),) if rim is not None else ()) + ((1.0, col, off),):
            ra, rb = r[0] * f, min(r[1] * f, tot * 0.5); ss = [(s0 - rb + 2 * rb * i / n, 0) for i in range(n + 1)]
            for j in range(K + 1):
                for sh in ((-tot, 0, tot) if closed else (0,)):
                    a = arc[j] + sh
                    if s0 - rb * 0.97 < a < s0 + rb * 0.97: ss = [q for q in ss if abs(q[0] - a) > rb * 0.09 or q[0] in (s0 - rb, s0 + rb)] + [(a, hard[j % k])]
            ss = sorted(set(ss)); rows = []; mid = []
            for a in ((-1, 0, 1) if rows_ == 3 else [i / (rows_ - 1) * 2 - 1 for i in range(rows_)]):
                row = []
                for i, (q, _) in enumerate(ss): e = (q - s0) / rb; h = ra * max(0.10, math.sqrt(max(0.0, 1 - e * e))) * wb[i % 24]; p, c = at(q, t + a * h / L); row.append(p + unit(p - c) * o)
                rows.append(row); mid.append(c)
            i1 = self.loft(rows, bone, c_, hard=[h for _, h in ss], C=mid, closed=False, bev=0.0, mat=mat, rigid=rigid, tag=tag, light=1.0, soft=1.0, lit=lit)
        return i1

    # ---- a thin sheet: a web, a fin, a wing, a petal
    def sheet(self, rows, up, t, bone, col, hard=None, mat=PLAIN, rigid=False, tag='sheet', back=None, light=1.06, lit=0.0, u0=0, bev=0.06, one=False):
        """rows[i][j]: i from where it is rooted to its free edge, j across it (its rays, where it folds: hard). up: which way its face looks. t: how thick at the root (nothing at the edge).
        one: one face only, seen from both sides (the whole skin is then drawn two-sided): for petals and webs, of which there are hundreds"""
        A = np.array([[V(p) for p in r] for r in rows]); m = len(A); u = unit(V(up)); d = [0 if one else t / 2 * (1 - i / (m - 1)) for i in range(m)]; self.two = getattr(self, 'two', False) or one; big_ = float(np.abs(A - A.mean((0, 1))).max()) * 4 + t; i0 = None
        for sg, c in ((1, col), (-1, back if back is not None else col))[:1 if one else 2]: i = self.loft([A[i] + u * sg * d[i] for i in range(m)], bone, c, hard=hard if hard is not None else [1] * A.shape[1], C=[A[i].mean(0) - u * sg * big_ for i in range(m)], closed=False, mat=mat, rigid=rigid, tag=tag, light=light, bev=bev, lit=lit, u0=u0); i0 = i if i0 is None else i0
        return i0

    # ---- a flat piece of any outline: a potsherd, a plate of a mask, a chip of bark
    def shard(self, pts, n, T, bone, col, bev=None, dome=0.0, ridge=None, mat=BONE, tag='shard', light=1.1, dark=0.55, rigid=True, along=(0, 1, 0), lit=0.0, back=False):
        """pts: round its edge, in space. n: which way its face looks. T: how thick (inward from its face). dome: its middle stands out by this much, or ridge: the points
        its planes meet at (a nose, a cheekbone). back: draw what is behind it too"""
        g = self.grain; n = unit(V(n)); Q = [V(p) for p in pts]; k = len(Q); c = sum(Q) / k; ar = sum((cross(Q[i] - c, Q[(i + 1) % k] - c) for i in range(k)), V(0, 0, 0))
        if ar @ n < 0: Q = Q[::-1]
        bev = bev if bev is not None else T * 0.3; top = [V(p) for p in ridge] if ridge is not None else [c + n * dome]; y = flat(V(along), n); x = cross(y, n); v0 = self.R.uniform(0, 400); P, N, Tx, Sh, F = [], [], [], [], []
        def add(q, nn, e, sh): P.append(q); N.append(nn); Tx.append((float(q @ x) / g, v0 + float(q @ y) / g, e)); Sh.append(sh); return len(P) - 1
        def tri(a, b, d, e, sh): nn = cross(b - a, d - a); nn = unit(nn) if nn @ nn > 1e-12 else n; nn = nn if nn @ n > 0 else -nn; i = [add(q, nn, w, z) for q, w, z in zip((a, b, d), e, sh)]; F.append(tuple(i))
        out = [unit(cross(Q[(i + 1) % k] - Q[i], n)) for i in range(k)]; inn = []
        for i in range(k):
            m = unit(out[i] + out[i - 1]); f = max(0.45, float(m @ out[i])); inn.append(Q[i] - m * min(bev / f, 0.35 * float(np.linalg.norm(Q[i] - c))))
        ap = [min(range(len(top)), key=lambda t: float(np.linalg.norm(top[t] - (inn[i] + inn[(i + 1) % k]) / 2))) for i in range(k)]
        for i in range(k):
            j = (i + 1) % k; tri(inn[i], inn[j], top[ap[i]], (1, 1, 0), (light, light, 1.0))
            if ap[j] != ap[i]: tri(inn[j], top[ap[j]], top[ap[i]], (1, 0, 0), (light, 1.0, 1.0))
            nb = unit(out[i] + n * 0.9); a = [add(q, nb, 1, light) for q in (inn[i], inn[j])] + [add(Q[z] - n * bev, nb, 1, light * 0.92) for z in (j, i)]; F.extend([(a[0], a[3], a[2]), (a[0], a[2], a[1])])
            w = [add(Q[z] - n * bev, out[i], 0, 0.8) for z in (i, j)] + [add(Q[z] - n * T, out[i], 0, dark) for z in (j, i)]; F.extend([(w[0], w[3], w[2]), (w[0], w[2], w[1])])
        if back: b = [add(q - n * T, -n, 0, dark) for q in Q]; F.extend([(b[0], b[i + 1], b[i]) for i in range(1, k - 1)])
        F = self._out(P, N, F); return self.piece(P, N, Tx, F, col, mat, bone, rigid=rigid, shade=Sh, tag=tag, lit=lit)

    # ---- a knob with flat faces
    def hull(self, c, r, bone, col, axes=None, k=16, bev=0.09, mat=WOOD, seed=None, jit=0.16, sq=1.0, tag='hull', pts=None, light=1.12, hide=None, rigid=True, mid=True, lit=0.0):
        """a few points scattered on an egg (radii r along axes) and the flat faces between them, their edges taken off by bev (of the size). pts: or the points themselves.
        hide(n, p): true for faces nobody will see. sq below 1: boxier"""
        from scipy.spatial import ConvexHull
        c = V(c); r = V(r) if not isinstance(r, (int, float)) else V(r, r, r); X, Y, Z = [unit(V(a)) for a in (axes or ((1, 0, 0), (0, 1, 0), (0, 0, 1)))]; rr = random.Random(seed if seed is not None else self.R.random())
        if pts is None:
            Q = []; ga = math.pi * (3 - math.sqrt(5)); o = rr.uniform(0, TAU)
            for i in range(k):
                y = 1 - 2 * (i + 0.5) / k; q = math.sqrt(1 - y * y); a = o + i * ga; d = V(math.cos(a) * q, y, math.sin(a) * q) + V(rr.uniform(-1, 1), rr.uniform(-1, 1), rr.uniform(-1, 1)) * jit
                d = unit(d); d = np.sign(d) * np.abs(d) ** sq; Q.append(X * d[0] * r[0] + Y * d[1] * r[1] + Z * d[2] * r[2])
        else: Q = [V(p) - c for p in pts]
        Q = np.array(Q); H = ConvexHull(Q); fs = {}
        for s, e in zip(H.simplices, H.equations): fs.setdefault(tuple(np.round(e[:3] * 12).astype(int)), []).append((s, e[:3]))
        P, N, Tx, Sh, F = [], [], [], [], []; corner = {}; g = self.grain; size = float(np.mean(r)) if pts is None else float(np.abs(Q).max()); faces = []
        for L in fs.values():                                    # simplices in one plane make one face
            n = unit(sum(e for _, e in L)); ids = sorted({int(i) for s, _ in L for i in s}); m = Q[ids].mean(0); ax = flat(Q[ids[0]] - m, n); az = cross(n, ax); ids.sort(key=lambda i: math.atan2(float((Q[i] - m) @ az), float((Q[i] - m) @ ax))); faces.append((n, ids, m))
        for fi, (n, ids, m) in enumerate(faces):
            if hide and hide(n, m + c): continue
            b0 = bev * size; ins = []
            for j, i in enumerate(ids):                          # the face drawn in by the bevel, each side as much
                p, a, b = Q[i], Q[ids[j - 1]], Q[ids[(j + 1) % len(ids)]]; d1, d2 = unit(a - p), unit(b - p); s = max(0.35, math.sqrt(max(0.0, (1 - float(d1 @ d2)) / 2))); h = unit(d1 + d2); q = p + h * min(b0 / s, 0.45 * float(np.linalg.norm(m - p))); ins.append(q)
            ax = flat(Y if abs(float(n @ Y)) < 0.95 else X, n); az = cross(n, ax); o = len(P); tn = 1 + 0.07 * (rr.random() - 0.5)
            if mid: P.append(m + c); N.append(n); Tx.append((float(m @ az) / g, float(m @ ax) / g, 0)); Sh.append(tn)
            for j, q in enumerate(ins): P.append(q + c); N.append(n); Tx.append((float(q @ az) / g, float(q @ ax) / g, 1)); Sh.append(light * tn); corner[(fi, ids[j])] = len(P) - 1
            kk = len(ins)
            if mid: F += [(o, o + 1 + j, o + 1 + (j + 1) % kk) for j in range(kk)]
            else: F += [(o, o + j, o + j + 1) for j in range(1, kk - 1)]
        edge, vert = {}, {}
        for fi, (n, ids, m) in enumerate(faces):
            for j, i in enumerate(ids):
                if (fi, i) in corner: edge.setdefault(tuple(sorted((i, ids[(j + 1) % len(ids)]))), []).append(fi); vert.setdefault(i, []).append(fi)
        for (i, j), f in edge.items():
            if len(f) == 2: a, b, c_, d = corner[(f[0], i)], corner[(f[0], j)], corner[(f[1], j)], corner[(f[1], i)]; F += [(a, b, c_), (a, c_, d)]
        for i, f in vert.items():
            if len(f) < 3: continue
            m = unit(sum(faces[q][0] for q in f)); ax = flat(faces[f[0]][0], m); az = cross(m, ax); f.sort(key=lambda q: math.atan2(float(faces[q][0] @ az), float(faces[q][0] @ ax))); a = [corner[(q, i)] for q in f]; F += [(a[0], a[j], a[j + 1]) for j in range(1, len(a) - 1)]
        F = self._out(P, N, F); return self.piece(P, N, Tx, F, col, mat, bone, rigid=rigid, shade=Sh, tag=tag, lit=lit)

    # ---- something turned: a shelf, a cap, a bead
    def lathe(self, prof, c, bone, col, axis=(0, 1, 0), ahead=(0, 0, 1), arc=(0, TAU), seg=14, sx=1.0, sz=1.0, mat=PLAIN, tag='lathe', wav=0.0, crease=50, rigid=True, lit=0.0):
        """prof: [(reach, height), ...] from the top down; a corner sharper than crease degrees is an edge. arc: from, to (0 is ahead)"""
        c, y = V(c), unit(V(axis)); z = flat(V(ahead), y); x = cross(y, z); g = self.grain; k = len(prof); d = [unit(V(prof[i + 1][0] - prof[i][0], prof[i + 1][1] - prof[i][1], 0)) for i in range(k - 1)]; nn = [V(-q[1], q[0], 0) for q in d]; cols = []; R = self.R; ph = R.uniform(0, TAU)
        for i in range(k):
            a, b = nn[max(0, i - 1)], nn[min(k - 2, i)]
            if 0 < i < k - 1 and float(a @ b) < math.cos(math.radians(crease)): cols += [(i, a, 1), (i, b, 1)]
            else: cols.append((i, unit(a + b), 0))
        full = abs(arc[1] - arc[0] - TAU) < 1e-6; P, N, T, F, Sh = [], [], [], [], []; m = seg if full else seg + 1; q = len(cols); s = 0.0
        for j in range(m):
            a = arc[0] + (arc[1] - arc[0]) * j / seg; D = x * math.sin(a) * sx + z * math.cos(a) * sz; w = 1 + wav * math.sin(a * 5 + ph) + wav * 0.6 * math.sin(a * 9 + ph * 2)
            for i, nr, e in cols: r, h = prof[i]; r *= w if r > 0 else 1; P.append(c + D * r + y * h); N.append(unit(D * nr[0] * (1 if True else 0) + y * nr[1])); T.append((a * r / g, sum(math.dist(prof[u], prof[u + 1]) for u in range(i)) / g, e)); Sh.append(1.06 if e else 1.0)
        for j in range(seg):
            j2 = (j + 1) % m
            for i in range(q - 1):
                if cols[i][0] == cols[i + 1][0]: continue
                a, b, c_, d_ = j * q + i, j * q + i + 1, j2 * q + i + 1, j2 * q + i; F += [(a, b, c_), (a, c_, d_)]
        flip = sum(float(cross(P[b] - P[a], P[c_] - P[a]) @ (N[a] + N[b] + N[c_])) for a, b, c_ in F) < 0
        if flip: N = [-n for n in N]
        F = self._out(P, N, F); return self.piece(P, N, T, F, col, mat, bone, shade=Sh, tag=tag, rigid=rigid, lit=lit)

    # ------------------------------------------------------------------ last: how shut in every corner is, then out
    def finish(self, reach=420.0, rays=22, power=1.15, floor=0.24, tint=(0.62, 0.52, 0.60), ground=None, paint=None, drop=0.10, keep_tags=()):
        """ambient shade worked into the colours: reach how far it looks; floor: how much light the most hidden corner keeps; tint: what shade leans to;
        paint(p, n, col, ao, t) may repaint anything last. Triangles whose corners all see less than drop of the open air are buried, and left out"""
        P, N = np.array(self.P), np.array(self.N); F = self.F; bvh = BVHTree.FromPolygons([tuple(p) for p in P], F); rnd = random.Random(7); D = []
        while len(D) < rays:
            i = len(D); y = 1 - 2 * (i + 0.5) / rays; r = math.sqrt(1 - y * y); a = i * math.pi * (3 - math.sqrt(5)); D.append(V(math.cos(a) * r, y, math.sin(a) * r))
        self.ao = []; eps = 0.004 * reach; tn = V(tint)
        for i in range(len(P)):
            n = N[i]; o = P[i] + n * eps * 2; tot = 1e-9; got = 0.0; oo = Vector(o)
            for d in D:
                w = float(d @ n)
                if w < 0.0: d = -d; w = -w
                w = 0.25 + w; tot += w; h = bvh.ray_cast(oo, Vector(d), reach); q = 1.0
                if h[0] is not None: q = min(1.0, (h[3] / reach) ** 0.7)
                if ground is not None and d[1] < 0: q = min(q, min(1.0, (max(0.0, o[1] - ground) / -d[1]) / reach) ** 0.7 * 0.5 + 0.5)
                got += w * q
            self.ao.append(max(got / tot, self.lit[i]))
        for i in range(len(P)):
            k = floor + (1 - floor) * min(1.0, self.ao[i] * 1.12) ** power; c = self.C[i] * (tn + (1 - tn) * k) * k
            if paint: c = V(paint(P[i], N[i], c, self.ao[i], self.T[i]))
            self.C[i] = np.clip(c, 0, 1)
        # (NOTES 543) a long face can have all of its corners inside something and its middle in plain sight (the stone head of a hammer between two gold plates: it was left out,
        # and the plates hung in the air). So the middle is asked too; such a face stays, and its corners are as light as its middle
        tg = getattr(self, 'tag_', None); dark = [a < drop and not (tg and keep_tags and tg.get(k) in keep_tags) for a, k in zip(self.ao, self.K)]; n0 = len(F); keep = []; lift = {}
        for f in F:
            if not (dark[f[0]] and dark[f[1]] and dark[f[2]]): keep.append(f); continue
            best = 0.0
            for wa, wb, wc in ((1 / 3, 1 / 3, 1 / 3), (0.5, 0.5, 0), (0, 0.5, 0.5), (0.5, 0, 0.5)):
                p = P[f[0]] * wa + P[f[1]] * wb + P[f[2]] * wc; n = N[f[0]] + N[f[1]] + N[f[2]]; l = float(np.linalg.norm(n))
                if l < 1e-6: continue
                n = n / l; oo = Vector(p + n * eps * 2); tot = got = 0.0
                for d in D:
                    w = float(d @ n)
                    if w < 0.0: d = -d; w = -w
                    w = 0.25 + w; tot += w; h = bvh.ray_cast(oo, Vector(d), reach); got += w * (1.0 if h[0] is None else min(1.0, (h[3] / reach) ** 0.7))
                best = max(best, got / tot)
            if best > drop * 2.2:
                keep.append(f); self.saved = getattr(self, 'saved', 0) + 1
                for i in f: lift[i] = max(lift.get(i, 0.0), best)
        for i, a in lift.items():
            k = floor + (1 - floor) * min(1.0, a * 1.12) ** power; k0 = floor + (1 - floor) * min(1.0, self.ao[i] * 1.12) ** power; self.C[i] = np.clip(self.C[i] * (tn + (1 - tn) * k) * k / np.maximum(1e-4, (tn + (1 - tn) * k0) * k0), 0, 1); self.ao[i] = a
        self.F = keep
        if lift: print(f'  {self.saved} faces kept that have their corners inside something and their middle in sight')
        used = sorted({i for f in self.F for i in f}); at = {v: i for i, v in enumerate(used)}
        for k in ('P', 'N', 'C', 'T', 'W', 'ao', 'K', 'lit'): L = getattr(self, k); setattr(self, k, [L[i] for i in used])
        self.F = [tuple(at[i] for i in f) for f in self.F]; return n0 - len(self.F)
    def report(self):
        for k, (a, b, c) in sorted(self.count.items(), key=lambda x: -x[1][1]): print(f'  {k:10s} {a:4d} pieces {b:6d} corners {c:6d} triangles')
        one = sum(1 for w in self.W if len([x for x in w.values() if x > 0.002]) == 1); print(f'{self.name}: {len(self.P)} corners ({one * 100 // max(1, len(self.W))}% on one bone), {len(self.F)} triangles')
    def export(self, path, points=None):
        u = self.unit; pos = array('h'); nrm = array('b'); colb = array('B'); bidx = array('B'); bw = array('B'); tx = array('h'); cl = lambda x: max(-32767, min(32767, int(round(x))))
        for i, p in enumerate(self.P):
            pos.extend(cl(x * u) for x in p); nrm.extend(int(round(x * 127)) for x in self.N[i]); colb.extend(int(round(max(0, min(1, x)) * 255)) for x in self.C[i])
            w = sorted(((x, self.bi[b]) for b, x in self.W[i].items() if x > 0.002), reverse=True)[:4]; s = sum(x for x, _ in w); q = [int(round(x / s * 255)) for x, _ in w]; q[0] += 255 - sum(q); ix = [b for _, b in w]
            while len(q) < 4: q.append(0); ix.append(0)
            bidx.extend(ix); bw.extend(q); t = self.T[i]; tx.extend((cl(t[0] * 32), cl(t[1] * 32), cl(t[2]), cl(t[3] * 100)))
        idx = array('H' if len(self.P) < 65536 else 'I'); [idx.extend(f) for f in self.F]; b64 = lambda a: base64.b64encode(a.tobytes()).decode(); num = lambda v: [num(x) for x in v] if hasattr(v, '__len__') else float(v)
        out = {'name': self.name, 'bones': self.bones, 'n': len(self.P), 'tris': len(self.F), 'pos': b64(pos), 'nrm': b64(nrm), 'col': b64(colb), 'bi': b64(bidx), 'bw': b64(bw), 'tx': b64(tx), ('ix' if idx.typecode == 'H' else 'idx'): b64(idx), 'points': {k: num(v) for k, v in (points or {}).items()}}
        if u != 1: out['u'] = u
        if getattr(self, 'two', False): out['two'] = 1
        json.dump(out, open(path, 'w'), separators=(',', ':')); import os; print(f'  -> {os.path.basename(path)} {os.path.getsize(path) // 1024} KB')
