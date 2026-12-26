# Limbs, trunks and faces for the root folk, hewn instead of kneaded (NOTES 489). A limb is a dark core with a handful of roots bound round it, each a
# rod with flat sides that starts and ends somewhere; bark lies on it in slabs with an edge; a hand is a palm, knuckles and jointed fingers. leg() and
# arm() take what hum.py's take and give the same back (joint, claws, pivot, main to lay things on), so a creature changes over by its import line:
#     from hum import *; from hew import *
# Every facet is flat here (bkit.export), so no bevels: an edge is where two planes meet. What a piece becomes far away is said here too (FAR).
import random as _rnd, sys, os, math, bmesh
import numpy as np
from hum import *
from bkit import _obj, FAR
import carve as _cv
from carve import ngon, V as _V, unit as _u, cross as _x

Q = _cv.Carve('hew', ['b'], grain=1.0, seed=5); W1 = (1.0, 1.0, 1.0)
KEEL4 = [(0, 1, 1), (90, 1.05, 1), (180, 1, 1), (270, 0.8, 1)]; FLAT5 = [(20, 1, 1), (70, 1, 1), (110, 1, 1), (160, 1, 1), (270, 0.8, 1)]
def _faces(i0): return [tuple(tuple(float(c) for c in Q.P[i]) for i in f) for f in Q.F if f[0] >= i0]
def _mesh(T, name):
    bm = bmesh.new(); at = {}; done = set()
    for t in T:
        k = [tuple(round(c, 2) for c in p) for p in t]
        if len(set(k)) < 3 or frozenset(k) in done: continue
        done.add(frozenset(k)); vs = []
        for p in k:
            if p not in at: at[p] = bm.verts.new(p)
            vs.append(at[p])
        try: bm.faces.new(vs)
        except ValueError: pass
    return _obj(name, bm)
def put(P, T, paint, name, far=None):
    """T: triangles, wound outward. far: what it is from a long way off (triangles; [] for nothing)"""
    ob = _mesh(T, name); P.add(ob, paint)
    if far is not None: FAR[ob.name] = [tuple(Vector(p) for p in t) for t in far]
    P.hewn = getattr(P, 'hewn', []) + list(T); return ob
def _obj_of(P): return _mesh(P.hewn, 'all')                    # all that has been hewn on a part so far, as one skin to lay things on
def tone(p, r, a=0.0, b=0.55, under=0.35, dark=None):
    """a paint for one piece: somewhere from p toward its light or dark kin (r: a random), darker where it looks down. p: a colour, or (middle, light, dark), or a
    creature's own paint(point, normal), which is asked once for the whole piece"""
    if callable(p):
        j = r.uniform(-0.30, 0.22); got = []
        def fn(m, n):
            if not got: q = p(m, Vector((0, 0.3, 1))); got.append(mix(q, C(0xf0d8b0), j * 0.6) if j > 0 else mix(q, BLACK, -j))
            return mix(got[0], BLACK, under * 0.7) if n.y < -0.35 else got[0]
        return fn
    lo, hi, dk = p if isinstance(p, (list, tuple)) and isinstance(p[0], (list, tuple)) else (p, mix(p, C(0xffffff), 0.18), mix(p, BLACK, 0.4)); q = mix(lo, hi, r.uniform(0, 1)) if r.random() < 0.6 else mix(lo, dk, r.uniform(a, b)); q = mix(q, C(0x7c7064), 0.34) if r.random() < 0.26 else q; return lambda m, n: mix(q, dk, under) if n.y < -0.35 else q
def rod(P, pts, rad, paint, sec=KEEL4, n=5, ends=('open', 'point'), up=(0, 0, 1), twist=0.0, name='rod', far=2, jag=0.0):
    """a root, a finger, a horn: flat sides, any thickness along it. far: how many steps it keeps from a long way off (0: it is not seen there)"""
    i0 = len(Q.P); pts = [tuple(p) for p in pts]; Q.strand(pts, rad, 'b', W1, sec=sec, n=n, up=up, twist=twist, ends=ends, bev=0, jag=jag); T = _faces(i0); f = []
    if far: i1 = len(Q.P); Q.strand(pts, rad, 'b', W1, sec=ngon(3, 90, r=(1.15,)), n=far + 1, up=up, twist=twist, ends=(ends[0], 'open' if ends[1] == 'round' else ends[1]), bev=0); f = _faces(i1)
    return put(P, T, paint, name, f)
def lump(P, c, r, paint, k=11, sq=0.85, name='lump', far=7, axes=None, jit=0.14):
    """a knob with flat faces: a knuckle, a skull, a palm"""
    i0 = len(Q.P); Q.hull(c, r, 'b', W1, k=k, sq=sq, bev=0, axes=axes, jit=jit); T = _faces(i0); f = []
    if far: i1 = len(Q.P); Q.hull(c, r, 'b', W1, k=far, sq=sq, bev=0, axes=axes, jit=0.05); f = _faces(i1)
    return put(P, T, paint, name, f)
def block(P, pts, paint, name='block', far=True):
    """flat faces through given points (what they enclose): a brow, a nose, a cheekbone"""
    i0 = len(Q.P); A = np.array([_V(p) for p in pts]); Q.hull(A.mean(0), (A.max(0) - A.min(0)) / 2, 'b', W1, pts=[tuple(p) for p in A], bev=0); T = _faces(i0); return put(P, T, paint, name, T if far else [])
def slab(P, rows, t, paint, out_, name='slab', edge=None, far=True, tuck=0.35):
    """a plate of bark: rows[i] = (left, ridge, right) from its tucked end to its free one; out_: which way it faces; t thick. edge: another paint for its broken sides"""
    A = np.array([[_V(p) for p in r] for r in rows]); m = len(A); n = [_u(_x(A[min(i + 1, m - 1)][1] - A[max(i - 1, 0)][1], A[i][2] - A[i][0])) for i in range(m)]; n = [q if q @ _V(out_) > 0 else -q for q in n]; T, E = [], []
    for i in range(m - 1):
        for j in (0, 1): a, b, c, d = A[i][j], A[i][j + 1], A[i + 1][j + 1], A[i + 1][j]; T += [(a, b, c), (a, c, d)]
        for j in (0, 2): a, b = A[i][j], A[i + 1][j]; h0, h1 = [t * (tuck + (1 - tuck) * q / (m - 1)) for q in (i, i + 1)]; E += [(a, b, b - n[i + 1] * h1), (a, b - n[i + 1] * h1, a - n[i] * h0)]
    L, M_, R_ = A[-1]; N_ = n[-1] * t; E += [(L, M_, M_ - N_), (L, M_ - N_, L - N_), (M_, R_, R_ - N_), (M_, R_ - N_, M_ - N_)]; mid = A.mean((0, 1)) - n[m // 2] * t * 0.5
    def out(F, ref=None):
        o = []
        for a, b, c in F: k = _x(b - a, c - a); g = k @ (((a + b + c) / 3) - mid) if ref is None else k @ ref; o.append(tuple(tuple(map(float, p)) for p in ((a, b, c) if g > 0 else (a, c, b))))
        return o
    T, E = out(T, n[m // 2]), out(E); ob = put(P, T, paint, name, ([T[0], T[-1]] if m < 3 else out([(A[0][0], A[0][2], A[-1][1]), (A[0][0], A[-1][1], A[-1][0]), (A[0][2], A[-1][2], A[-1][1])], n[m // 2])) if far else []); put(P, E, edge or (lambda m, n: mix(paint(m, n), BLACK, 0.45)), name + '_e', []); return ob
def _frame(a, b, ref=(0, 0, 1)):
    d = _u(_V(b) - _V(a)); z = _V(ref) - d * float(_V(ref) @ d); z = _u(z) if z @ z > 1e-4 else _u(_x(d, _V(1, 0, 0))); return _x(d, z), d, z
def _path(pts, R):                                            # a line through pts with a thickness at each: at(t) -> middle, thickness
    p = [_V(q) for q in pts]; L = [0.0]
    for a, b in zip(p, p[1:]): L.append(L[-1] + float(np.linalg.norm(b - a)))
    return lambda t: (np.array([np.interp(t * L[-1], L, [q[k] for q in p]) for k in range(3)]), float(np.interp(t * L[-1], L, R)))
def bundle(P, pts, R, paints, r, k=5, turn=0.3, ts=(0, 0.3, 0.66, 1), core=0.78, fat=0.56, wide=(1, 1), ph=None, n=5, skip=None, over=0.05, ends=('round', 'round'), ref=(0, 0, 1), sec=KEEL4, dark=None, name='root', far=2):
    """roots bound round a dark core, all the way along pts (R: how thick the whole is at each). skip(a): angles left bare (0 is ahead, +x at a quarter)"""
    at = _path(pts, R); a, b = _V(pts[0]), _V(pts[-1]); X, D, Z = _frame(a, b, ref); ph = r.uniform(0, 6.28) if ph is None else ph; dk = dark or flat(mix(ROOT_D, BLACK, 0.45)); c = [at(t) for t in (0.0, 0.35, 0.7, 1.0)]
    rod(P, [q[0] for q in c], [(q[1] * core * wide[0], q[1] * core * wide[1]) for q in c], dk, sec=ngon(6), n=4, ends=('round', 'round'), up=tuple(Z), name=name + '_core', far=1)
    for i in range(k):
        g = ph + i / k * 2 * math.pi + r.uniform(-0.12, 0.12)
        if skip and skip(g % (2 * math.pi)): continue
        tw = turn * r.uniform(0.6, 1.3) * (1 if r.random() < 0.72 else -0.6); s = r.uniform(0.86, 1.14); PT, RD = [], []; lo, hi = -over * r.random(), 1 + over * r.random()
        for t in ts: u = lo + (hi - lo) * t; m, q = at(min(1, max(0, u))); m = m + D * (u - min(1, max(0, u))) * float(np.linalg.norm(b - a)); h = g + tw * t; o = X * math.sin(h) * wide[0] + Z * math.cos(h) * wide[1]; PT.append(m + o * q * (0.66 + 0.03 * r.uniform(-1, 1))); RD.append((q * fat * s * (0.72 if t in (0, 1) else 1.0), q * 0.40 * s))
        rod(P, PT, RD, tone(paints, r), n=n, up=lambda p, t, a=a, b=b: _V(p) - at(min(1, max(0, float((_V(p) - a) @ (b - a)) / max(1e-6, float((b - a) @ (b - a))))))[0], ends=ends, sec=sec, name=name, far=far)
def bark_on(P, pts, R, paints, r, n=3, L=0.42, w=0.9, t=None, t0=0.02, t1=0.5, ang=(0, 6.28), wide=(1, 1), lift=1.0, ref=(0, 0, 1), jag=0.18, name='bark', edge=None, dirn=1):
    """slabs of bark lying along a limb, each split off at its free end"""
    at = _path(pts, R); a, b = _V(pts[0]), _V(pts[-1]); X, D, Z = _frame(a, b, ref)
    for i in range(n):
        u0 = t0 + (t1 - t0) * (i + r.uniform(-0.2, 0.2)) / max(1, n - 1) if n > 1 else t0; g = ang[0] + (ang[1] - ang[0]) * ((i * 0.618 + r.uniform(-0.06, 0.06)) % 1.0); rows = []; l_ = L * r.uniform(0.85, 1.2); hw = w * r.uniform(0.85, 1.15) * 0.5
        for q in range(3):
            u = u0 + l_ * q / 2 * dirn; m, k = at(min(1, max(0, u))); e = lift * (1.0 + 0.08 * q); wd = hw * (0.86, 1.05, 0.62)[q]; row = []
            for j, s in enumerate((-1, 0, 1)): h = g + s * wd; o = X * math.sin(h) * wide[0] + Z * math.cos(h) * wide[1]; row.append(m + o * k * (e + (0.10 if j == 1 else 0)) + D * (r.uniform(-jag, jag) * k if q == 2 else 0) + D * (0.35 * k * dirn if q == 2 and j == 1 else 0))
            rows.append(row if dirn > 0 else row)
        slab(P, rows, (t or 0.16) * k, tone(paints, r, under=0.0), X * math.sin(g) + Z * math.cos(g), name=name, edge=edge)
def finger(P, b, m, e, q, paints, r, claw, cu, hook, clen=3.4):
    b, m, e = _V(b), _V(m), _V(e); d1, d2 = _u(m - b), _u(e - m); up = _x(d1, _V(cu)); up = up if up @ up > 1e-4 else _V(0, 1, 0); bk = _u(-_V(cu) - d1 * float(-_V(cu) @ d1)) if abs(float(_u(_V(cu)) @ d1)) < 0.97 else _V(0, 0, 1)
    rod(P, [b - d1 * q * 0.5, (b + m) / 2, m], [q * 1.12, q * 0.88, q * 0.98], tone(paints, r), n=3, up=tuple(bk), ends=('open', 'open'), name='finger', far=1); lump(P, m, (q * 1.16,) * 3, tone(paints, r), k=7, far=0, name='knuckle')
    rod(P, [m, (m + e) / 2, e], [q * 0.95, q * 0.8, q * 0.72], tone(paints, r), n=3, up=tuple(bk), ends=('open', 'round'), name='finger', far=1)
    if claw: h = _V(hook); rod(P, [e - d2 * q * 0.9, e + _u(d2 + h * 0.3) * q * 1.2, e + _u(d2 + h * 0.7) * q * clen], [q * 0.74, q * 0.58, 0.1], claw, n=3, up=tuple(bk), sec=KEEL4, name='claw', far=0)

def _claw0(claw): return claw or (lambda m, n: mix(ROOT_D, BLACK, 0.6))
def leg(s, hip, knee, ankle, r, paint, toes=3, foot=16, toe=12, toe_r=None, spread=7, claws=True, claw=None, tris=900, voxel=1.0, role=None, pivot=None, thick=(1.0, 1.12, 0.92, 0.7, 0.86, 0.6, 0.5), turn=0.2, extra=None, floor=0.6, digi=False, tones=None, k=5, plates=2, seed=0, kneecap=True):
    X = lambda p: (p[0] * s, p[1], p[2]); toe_r = toe_r or r * 0.36; rr = _rnd.Random(seed * 7 + (1 if s > 0 else 2)); T = tones or paint; h2, k2, a2 = X(hip), X(knee), X(ankle); back = -1 if knee[2] >= (hip[2] + ankle[2]) / 2 else 1
    P = Part(role or ('LegFront' if s > 0 else 'LegBack'), list(X(pivot or hip))); P.joint = [list(k2), list(a2)]; th = [r * t for t in thick]
    up = [h2, add3(lerp(h2, k2, 0.35), (s * r * 0.12, 0, -back * r * 0.12)), lerp(h2, k2, 0.72), k2]; lo = [k2, add3(lerp(k2, a2, 0.3), (0, 0, back * r * 0.25)), lerp(k2, a2, 0.7), a2]
    bundle(P, up, th[:4], T, rr, k=k, turn=0.35 * s, name='thigh'); bundle(P, lo, th[3:], T, rr, k=max(4, k - 1), turn=-0.3 * s, over=0.12, name='shin', ends=('round', 'open'), far=1)
    if kneecap: q = r * thick[3]; z = _V(k2) + _V(0, r * 0.12, -back * q * 0.72); slab(P, [[z + _V(-q * 0.62, q * 0.9, back * q * 0.2), z + _V(0, q * 1.05, -back * q * 0.18), z + _V(q * 0.62, q * 0.9, back * q * 0.2)], [z + _V(-q * 0.8, 0, back * q * 0.14), z + _V(0, 0, -back * q * 0.5), z + _V(q * 0.8, 0, back * q * 0.14)], [z + _V(-q * 0.42, -q * 0.95, back * q * 0.14), z + _V(0, -q * 1.25, -back * q * 0.16), z + _V(q * 0.42, -q * 0.95, back * q * 0.14)]], q * 0.3, tone(T, rr, under=0), (0, 0.2, -back), name='knee')
    if plates: bark_on(P, up, th[:4], T, rr, n=plates, L=0.5, w=1.05, t1=0.3, ang=(s * 0.2, s * 2.6), lift=1.06, name='bark')
    # a foot of roots: each toe comes down out of the shin and out along the ground
    ball = _V(a2[0] + s * foot * turn, floor + toe_r, a2[2] + foot * 0.62); A = _V(a2); g = _claw0(claw); lump(P, lerp(tuple(A), tuple(ball), 0.42), (toe_r * 1.7 + spread * 0.30, toe_r * 1.2, foot * 0.46), tone(T, rr), k=11, name='foot') if not digi else None
    for i in range(toes):
        t = (i / (toes - 1) * 2 - 1) if toes > 1 else 0; d = _u(_V(s * (turn * 0.6 + t * 0.52), 0, 1.0 - abs(t) * 0.18)); L = toe * (1 - 0.18 * abs(t)); b = ball + _V(t * spread * 0.62, 0, -abs(t) * 2); e = b + d * L; e[1] = floor + toe_r * 0.66; m = b + d * L * 0.45 + _V(0, toe_r * 0.35, 0)
        rod(P, [A + _V(t * r * 0.26, -r * 0.05, r * 0.12), lerp(tuple(A), tuple(b), 0.62) + _V(t * spread * 0.10, toe_r * 0.55, 0), m, e] if not digi else [A + _V(t * r * 0.2, 0, 0), b, m, e], [toe_r * 1.05, toe_r * 1.2, toe_r * 1.08, toe_r * 0.72], tone(T, rr), n=5, up=(0, 1, 0), ends=('open', 'round'), name='toe', far=1)
        if claws: rod(P, [e - d * toe_r * 0.6, e + d * toe_r * 0.9 + _V(0, toe_r * 0.22, 0), e + d * toe_r * 2.5 - _V(0, toe_r * 0.5, 0)], [toe_r * 0.68, toe_r * 0.5, 0.12], g, n=3, up=(0, 1, 0), name='claw', far=0)
    if not digi: rod(P, [A + _V(0, 0, -r * 0.1), A * _V(1, 0.45, 1) + _V(0, floor, -r * 0.45), _V(a2[0], floor + toe_r * 0.55, a2[2] - r * 0.95)], [r * 0.42, r * 0.36, toe_r * 0.5], tone(T, rr), n=4, up=(0, 1, 0), ends=('open', 'point'), name='heel', far=1)
    P.main = _mesh(P.hewn, 'legmain'); return P
def arm(s, sh, elbow, wrist, r, paint, fingers=3, flen=18, fr=None, claws=True, claw=None, tris=1000, voxel=1.0, role=None, pivot=None, thick=(1.0, 1.08, 0.9, 0.68, 0.84, 0.62, 0.5), aim=(0, -1, 0.35), curl=(0, 0, 0.5), thumb=True, delt=1.0, extra=None, palm=1.0, fan=0.34, tones=None, k=5, plates=3, seed=0, spike=True, pads=2):
    X = lambda p: (p[0] * s, p[1], p[2]); fr = fr or r * 0.3; rr = _rnd.Random(seed * 5 + (11 if s > 0 else 12)); T = tones or paint; a, e, w = X(sh), X(elbow), X(wrist); th = [r * t for t in thick]; g = _claw0(claw)
    P = Part(role or ('ArmFront' if s > 0 else 'ArmBack'), list(X(pivot or sh))); P.joint = [list(e), list(w)]; up = [a, lerp(a, e, 0.35), lerp(a, e, 0.72), e]; lo = [e, lerp(e, w, 0.28), lerp(e, w, 0.68), w]
    lump(P, _V(a) + _V(s * r * 0.12, r * 0.05, 0), (r * 1.02 * max(delt, 0.6), r * 1.08 * max(delt, 0.6), r * 1.0 * max(delt, 0.6)), tone(T, rr), k=14, name='shoulder'); bundle(P, up, th[:4], T, rr, k=k, turn=0.4 * s, name='upper'); bundle(P, lo, th[3:], T, rr, k=k, turn=-0.45 * s, name='fore', over=0.02, far=1)
    if pads: bark_on(P, up, [q * 1.14 for q in th[:4]], T, rr, n=pads, L=0.44, w=1.5, t0=-0.16, t1=0.04, ang=(s * 0.7, s * 2.5), lift=1.10, name='pad')      # over the point of the shoulder
    if plates: bark_on(P, lo, th[3:], T, rr, n=plates, L=0.52, w=1.0, t0=0.06, t1=0.4, ang=(s * 0.6, s * 3.6), lift=1.08, name='bark')
    lump(P, _V(e) + _V(s * r * 0.06, 0, -r * 0.10), (r * thick[3] * 1.02,) * 3, tone(T, rr), k=9, name='elbow')
    if spike: q = r * thick[3]; o = _u(_V(e) * 2 - _V(a) - _V(w)); rod(P, [_V(e) + o * q * 0.4, _V(e) + o * q * 1.15, _V(e) + o * q * 2.0 + _V(0, q * 0.4, 0)], [q * 0.6, q * 0.42, 0.15], tone(T, rr), n=3, up=(0, 1, 0), name='spur', far=1)
    ad = _u(_V(aim[0] * s, aim[1], aim[2])); cu = _V(curl[0] * s, curl[1], curl[2]); side = _x(_V(0, 0, 1), ad); side = _u(side) if side @ side > 0.04 else _V(1, 0, 0); pr = r * 0.62 * palm; pc = _V(w) + ad * pr * 0.95; bk = _x(side, ad); fc = cu if cu @ cu > 1e-3 else _V(0, 0, 1)
    lump(P, _V(w) + ad * pr * 0.1, (pr * 0.72,) * 3, tone(T, rr), k=8, name='wrist', far=0); lump(P, pc + ad * pr * 0.12, (pr * 1.06, pr * 0.86, pr * 0.66), tone(T, rr), k=13, axes=(side, ad, bk), name='palm'); ends = []
    def fg(b, d, L, q):
        d = _u(d); m = b + d * L * 0.45; t = m + _u(d + cu) * L * 0.5; finger(P, b - d * q * 0.6, m, t, q, T, rr, g if claws else None, fc, _u(d * 0.5 + cu)); ends.append((Vector(t), Vector(_u(d * 0.5 + cu)), q))
        rod(P, [_V(w) + (b - pc) * 0.25 + ad * pr * 0.3, (pc + b) / 2 - _u(fc) * pr * 0.42, b], [q * 0.7, q * 0.95, q * 1.05], tone(T, rr), n=3, up=tuple(-_u(fc)), name='sinew', far=0) if L > flen * 0.8 else None
    for i in range(fingers): t = (i / (fingers - 1) * 2 - 1) if fingers > 1 else 0; fg(pc + ad * pr * 0.75 + side * t * pr * 0.86, ad + side * t * fan, flen * (1 - 0.14 * abs(t)), fr)
    if thumb: fg(pc - side * (s if abs(side[0]) > 0.5 else 1) * np.sign(side[0] or 1) * pr * 0.5 + _V(0, 0, pr * 0.55), ad * 0.6 + _V(-s * 0.5, 0, 0.75), flen * 0.72, fr * 1.05)
    P.tips = ends; P.hand = Vector(pc); P.main = _mesh(P.hewn, 'armmain'); return P

def mug(P, c, w, h, d, tones, eye=(6, 4, 3.6), brow=1.0, cheek=1.0, mouth=(6, 4, -6), teeth=(6, 4.5), nose=1.0, jaw=1.0, neck=None, sad=0.0, tooth=None, inside=None, seed=1, dark=None, wood=True, back=True, sq=2.2, socket=1.0):
    """a face put together of blocks: a skull, a brow in two halves that overhangs, cheekbones, a wedge of a nose, a lip, a jaw that hangs, hooked teeth. Same
    places as hum.face (c the middle; w, h, d half sizes; eye x, y, r; mouth half width, half height, y), so the game's eyes sit where they sat"""
    cx, cy, cz = c; ex, ey, er = eye; mw, mh, my = mouth; r = _rnd.Random(seed); T = tones; dk = dark or flat(mix(ROOT_D, BLACK, 0.72)); inn = inside or flat(MOUTH); p = lambda x, y, z: (cx + x, cy + y, cz + z)
    zf = lambda x, y: d * max(0.05, 1 - (abs(x) / w) ** sq - (abs(y) / h) ** sq) ** (1 / sq); ze = zf(ex, ey); zm = zf(0, my)
    if back: lump(P, p(0, h * 0.10, -d * 0.16), (w * 0.95, h * 0.92, d * 0.92), tone(T, r), k=22, sq=0.86, name='skull', far=12)
    lump(P, p(0, ey - er * 0.2, ze * 0.52), (w * 0.86, er * 1.9, ze * 0.42), dk, k=12, name='dark', far=0); E = []
    for q in neck or []: bundle(P, [tuple(v) for v in q[0]], q[1], T, r, k=6, turn=0.2, ts=(0, 0.5, 1), n=3, name='neck', far=1)
    for s in (-1, 1):
        o = lambda x, y, z: p(s * x, y, z); t0, t1 = er * (0.5 + sad * 0.7), er * (0.95 + 0.62 - sad * 1.5)      # the brow: how high over the eye at the nose, and at the temple
        block(P, [o(er * 0.12, ey + t0 - er * 0.25, ze + er * 1.0 * brow), o(er * 0.12, ey + t0 + er * 1.0 * brow, ze + er * 0.55), o(ex * 0.9, ey + (t0 + t1) / 2 - er * 0.2, ze + er * 0.95 * brow), o(ex * 0.9, ey + (t0 + t1) / 2 + er * 1.1 * brow, ze + er * 0.25), o(w * 0.98, ey + t1 - er * 0.35, ze * 0.62), o(w * 0.94, ey + t1 + er * 0.7 * brow, ze * 0.5), o(er * 0.1, ey + t0 + er * 0.6, ze * 0.5), o(w * 0.8, ey + t1 + er * 0.3, ze * 0.2)], tone(T, r, under=0.5), name='brow')
        block(P, [o(ex * 0.45, ey - er * 1.35, ze + er * 0.42), o(ex * 1.25, ey - er * 1.15, ze + er * 0.55 * cheek), o(w * 1.02, ey - er * 0.7, ze * 0.55), o(w * 0.98, ey - er * 1.9, ze * 0.45), o(ex * 1.2, ey - er * 2.5 * cheek, ze + er * 0.1), o(ex * 0.55, ey - er * 2.3, ze + er * 0.12), o(w * 0.75, ey - er * 1.5, ze * 0.2), o(ex * 0.5, ey - er * 1.7, ze * 0.4)], tone(T, r), name='cheek'); lump(P, o(ex, ey, ze - er * 0.55), (er * 1.15 * socket, er * 1.02 * socket, er * 0.5), dk, k=9, name='dark', far=6)
        E.append({'at': [cx + s * ex, cy + ey, cz + ze - er * 0.35], 'r': er, 'out': [s * min(0.5, ex / w * 0.5), 0.02, 0.93], 's': s})
    if nose: zn = zf(0, 0); block(P, [p(0, ey + er * 0.7, ze + er * 0.75), p(-er * 0.34, ey, ze + er * 0.3), p(er * 0.34, ey, ze + er * 0.3), p(-er * 0.72 * nose, (ey + my) * 0.5 - er * 0.1, zn + er * 0.05), p(er * 0.72 * nose, (ey + my) * 0.5 - er * 0.1, zn + er * 0.05), p(0, (ey + my) * 0.5 + er * 0.12, zn + er * 1.15 * nose), p(0, (ey + my) * 0.5 - er * 0.55, zn + er * 0.5), p(0, ey, ze * 0.4)], tone(T, r), name='nose')
    lump(P, p(0, my, zm * 0.52), (mw * 1.0, mh * 1.05, zm * 0.5), inn, k=12, name='maw', far=8); block(P, [p(x, y, z) for x, y, z in ((-mw * 1.25, my + mh * 0.75, zm * 0.62), (mw * 1.25, my + mh * 0.75, zm * 0.62), (-mw * 0.7, my + mh * 0.95, zm + er * 0.28), (mw * 0.7, my + mh * 0.95, zm + er * 0.28), (-mw * 1.15, my + mh * 1.75, zm * 0.66), (mw * 1.15, my + mh * 1.75, zm * 0.66), (0, my + mh * 1.95, zm + er * 0.2), (0, my + mh * 1.02, zm + er * 0.42), (0, my + mh * 1.2, zm * 0.2))], tone(T, r, under=0.5), name='lip')
    if jaw: rod(P, [p(-w * 0.86, my + mh * 0.7, d * 0.12), p(-mw * 1.12, my - mh * 0.95, zm - d * 0.22), p(-mw * 0.5, my - mh * 1.45, zm + d * 0.03), p(mw * 0.5, my - mh * 1.45, zm + d * 0.03), p(mw * 1.12, my - mh * 0.95, zm - d * 0.22), p(w * 0.86, my + mh * 0.7, d * 0.12)], [(mh * 0.55 * jaw, mh * 0.5 * jaw), (mh * 0.72 * jaw, mh * 0.55 * jaw), (mh * 0.8 * jaw, mh * 0.62 * jaw), (mh * 0.8 * jaw, mh * 0.62 * jaw), (mh * 0.72 * jaw, mh * 0.55 * jaw), (mh * 0.55 * jaw, mh * 0.5 * jaw)], tone(T, r, under=0.5), sec=[(15, 1.05, 1), (90, 0.95, 1), (165, 1.05, 1), (270, 0.9, 1)], n=8, up=lambda q, t: (q[0] - cx, -0.35 * h, q[2] - cz), ends=('round', 'round'), name='jaw', far=4)
    tn, tl = teeth; tp = tooth or flat(TOOTH)
    for i in range(tn):
        u = i / max(1, tn - 1) * 2 - 1; x = u * mw * 0.86; z = zm * (1 - 0.24 * u * u) - er * 0.02; y0 = my + mh * 0.92; L = tl * (1.15 if i in (0, tn - 1) or i % 3 == 1 else 0.72); q = tl * 0.26
        rod(P, [p(x, y0 + 0.8, z), p(x, y0 - L * 0.5, z + 0.2), p(x * 0.97, y0 - L, z - 0.3)], [q, q * 0.72, 0.1], tp, n=3, sec=ngon(4), name='t', far=1)
        if i % 2 == 0 or tn < 5: rod(P, [p(x * 0.84, my - mh * 1.05, z - 0.8), p(x * 0.84, my - mh * 1.0 + L * 0.42, z - 0.5), p(x * 0.84, my - mh * 1.0 + L * 0.8, z - 0.8)], [q * 0.95, q * 0.7, 0.1], tp, n=3, sec=ngon(4), name='t', far=0)
    P.eyes = E; P.face = _mesh(P.hewn, 'facemain'); return projector(P.face)

__all__ = [k for k in dir() if not k.startswith('__')] + ['_obj_of', '_obj']
