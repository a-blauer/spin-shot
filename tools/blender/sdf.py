# Sculpting by distance fields (NOTES 365). A form is a set of simple solids (tapered bones, eggs, rounded boxes) melted into
# each other as clay is, with others pressed out of it, so a shoulder flows into a chest and a brow into a skull with no ball
# joints and no gaps. The whole is meshed at once (marching cubes), cut down to facets, and each facet takes the paint of the
# solid it came from. Game space throughout: x right, y up, z front, centimetres.
import math
import numpy as np
from skimage import measure
from bkit import *
from bkit import _obj


def _v(p): return np.asarray(p, dtype=np.float32)
def smin(a, b, k):
    if k <= 0: return np.minimum(a, b)
    h = np.clip(0.5 + 0.5 * (b - a) / k, 0, 1); return b + (a - b) * h - k * h * (1 - h)
def _rot(r):
    if r is None: return None
    ax, ay, az = r; cx, sx, cy, sy, cz, sz = math.cos(ax), math.sin(ax), math.cos(ay), math.sin(ay), math.cos(az), math.sin(az)
    X = np.array([[1, 0, 0], [0, cx, -sx], [0, sx, cx]]); Y = np.array([[cy, 0, sy], [0, 1, 0], [-sy, 0, cy]]); Z = np.array([[cz, -sz, 0], [sz, cz, 0], [0, 0, 1]])
    return (Y @ X @ Z).astype(np.float32)
def spline(pts, n=5):
    """A smooth line through pts (Catmull-Rom); works on radii too."""
    P = [_v(p) if not np.isscalar(p) else np.float32(p) for p in pts]; out = []
    for i in range(len(P) - 1):
        a, b, c, d = P[max(i - 1, 0)], P[i], P[i + 1], P[min(i + 2, len(P) - 1)]
        for j in range(n):
            t = j / n; out.append(0.5 * ((2 * b) + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t ** 3))
    out.append(P[-1]); return out
def noise3(P, f, seed=0):
    """Smooth value noise 0..1 at points P (N,3), f its fineness (a number, or one per axis)."""
    Q = P * np.asarray(f, dtype=np.float32) + seed * 17.13; i = np.floor(Q); t = Q - i; t = t * t * (3 - 2 * t); i = i.astype(np.int64)
    def h(x, y, z): n = (x * 73856093) ^ (y * 19349663) ^ (z * 83492791); n = (n ^ (n >> 13)) * 1274126177; return ((n ^ (n >> 16)) & 0xffff) / 65535.0
    r = 0
    for dx in (0, 1):
        for dy in (0, 1):
            for dz in (0, 1): r = r + h(i[:, 0] + dx, i[:, 1] + dy, i[:, 2] + dz) * (t[:, 0] if dx else 1 - t[:, 0]) * (t[:, 1] if dy else 1 - t[:, 1]) * (t[:, 2] if dz else 1 - t[:, 2])
    return r
def n1(m, f, seed=0): return float(noise3(np.array([[m.x, m.y, m.z]], dtype=np.float32), f, seed)[0])


class Clay:
    def __init__(self, voxel=1.1): self.vx, self.L, self.bumps = voxel, [], []
    def _add(self, fn, lo, hi, paint, k, cut=False): self.L.append((fn, _v(lo), _v(hi), paint, k, cut)); return self
    # a tapered bone from a to b
    def bone(self, a, b, ra, rb, paint, k=3.0, cut=False):
        a, b = _v(a), _v(b); r = max(ra, rb)
        def fn(P):
            ba = b - a; l2 = float(ba @ ba) + 1e-6; t = np.clip(((P - a) @ ba) / l2, 0, 1); return np.linalg.norm(P - a - t[:, None] * ba, axis=1) - (ra + (rb - ra) * t)
        return self._add(fn, np.minimum(a, b) - r, np.maximum(a, b) + r, paint, k, cut)
    # a limb: a smooth line with its own thickness along it (one solid, so it does not swell where bones meet). flat: [x, y, z] squash
    def limb(self, pts, rad, paint, k=3.0, n=5, cut=False, wide=None):
        P0 = spline(pts, n); R0 = [max(0.15, float(r)) for r in spline(rad, n)]; W = _v(wide) if wide is not None else None; r = max(R0)
        A = np.array(P0)
        def fn(P):
            d = None
            for i in range(len(A) - 1):
                a, b = A[i], A[i + 1]; ba = b - a; l2 = float(ba @ ba) + 1e-6; t = np.clip(((P - a) @ ba) / l2, 0, 1); q = P - a - t[:, None] * ba
                if W is not None: q = q / W
                e = np.linalg.norm(q, axis=1) - (R0[i] + (R0[i + 1] - R0[i]) * t); d = e if d is None else np.minimum(d, e)
            return d
        w = r * (float(max(W)) if W is not None else 1); return self._add(fn, A.min(0) - w, A.max(0) + w, paint, k, cut)
    def egg(self, c, r, paint, k=4.0, rot=None, cut=False, e=2.0):
        """An ellipsoid; e above 2 squares it off toward a rounded box."""
        c, r = _v(c), _v(r if not np.isscalar(r) else (r, r, r)); R = _rot(rot); m = float(r.max())
        def fn(P):
            q = P - c
            if R is not None: q = q @ R
            q = np.abs(q / r) + 1e-6; l = (q ** e).sum(1) ** (1 / e); g = ((q ** (e - 1) / r) ** 2).sum(1) ** 0.5 / np.maximum(l ** (e - 1), 1e-6); return (l - 1) / np.maximum(g, 1e-6)
        return self._add(fn, c - m * 1.2, c + m * 1.2, paint, k, cut)
    # a lathe: a closed outline [(radius, y), ...] spun round an axis standing at c (M: a mathutils matrix to tip it)
    def field(self, fn, lo, hi, paint, k=3.0, cut=False): return self._add(fn, lo, hi, paint, k, cut)
    def bump(self, fn): self.bumps.append(fn); return self         # fn(P) -> centimetres pushed out
    def mirror(self, i0=0):                                        # nothing: build both sides with s in (-1, 1)
        return self
    def dist(self, P):
        d = np.full(len(P), 1e4, dtype=np.float32)
        for fn, lo, hi, paint, k, cut in self.L:
            f = np.asarray(fn(P), dtype=np.float32); d = -smin(-d, f, k) if cut else smin(d, f, k)
        for b in self.bumps: d = d - b(P).astype(np.float32)
        return d
    def build(self, tris, name='clay', floor=None):
        lo = np.min([l[1] - l[4] for l in self.L if not l[5]], 0) - 3; hi = np.max([l[2] + l[4] for l in self.L if not l[5]], 0) + 3; n = np.ceil((hi - lo) / self.vx).astype(int) + 1
        ax = [lo[i] + np.arange(n[i], dtype=np.float32) * self.vx for i in range(3)]; G = np.stack(np.meshgrid(*ax, indexing='ij'), -1).reshape(-1, 3); D = np.full(len(G), 50.0, dtype=np.float32)
        # near the surface only: a coarse look first
        for s in range(0, len(G), 400000): D[s:s + 400000] = self.dist(G[s:s + 400000])
        V, F, _, _ = measure.marching_cubes(D.reshape(n), 0.0, spacing=(self.vx,) * 3); V = V + lo
        if floor is not None: V[:, 1] = np.maximum(V[:, 1], floor)
        me = bpy.data.meshes.new(name); me.from_pydata([tuple(map(float, v)) for v in V], [], [tuple(int(i) for i in f) for f in F]); me.update()
        bm = bmesh.new(); bm.from_mesh(me); bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=0.02)
        # loose crumbs left by a cut are dropped
        bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bm.to_mesh(me); bm.free(); ob = bpy.data.objects.new(name, me); bpy.context.scene.collection.objects.link(ob)
        decimate(ob, tris); S = [(fn, paint) for fn, lo2, hi2, paint, k, cut in self.L]
        def paint(m, nn):
            P = np.array([[m.x, m.y, m.z]], dtype=np.float32); best, bp = 1e9, S[0][1]
            for fn, p in S:
                if p is None: continue
                d = abs(float(fn(P)[0]))
                if d < best: best, bp = d, p
            return bp(m, nn)
        return ob, paint


# ---- paints
def bark(a, b, c, f=(0.12, 0.03, 0.12), seed=0, foot=None):
    """Fibrous flesh of the root folk: long streaks of a dark b, a light c over a, darker underneath; foot: (y, y2, paint) shades down to a paint at the foot."""
    def fn(m, n):
        v = n1(m, f, seed); p = mix(a, b, min(1, max(0, (0.46 - v) * 5))) if v < 0.46 else mix(a, c, min(1, max(0, (v - 0.58) * 4.5)))
        if n.y < -0.35: p = mix(p, b, 0.7)
        if foot:
            t = (foot[1] - m.y) / (foot[1] - foot[0]); p = mix(p, foot[2], max(0, min(1, t)))
        return p
    return fn
def flat(p): return lambda m, n: p
