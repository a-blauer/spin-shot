# The Graft Sisters (NOTES 470), made again from scratch. WHO=bloom or WHO=wither: one sculpted, painted, boned skin each (rig.py).
#   Bloom   round and heavy: a doll's face asleep in the middle of a great peony, a gown of petals, arms like boughs, thorns for nails.
#   Wither  long and thin: a cracked mask with nothing behind the eyes, ribs you can see the gold through, a crinoline of bone under torn
#           strips of bark, a high collar of twigs and cobweb, dead branches.
# Each has the wound down her back where the other was. Their legs are not here: they are roots, and the game walks them (src/graft_body.js,
# which has the same joints as this). In tenths of the game's units: x right, y up, z ahead, the ground at 0.
import bpy, bmesh, math, sys, os, random, time
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from mathutils import Vector, Matrix
import bkit, rig
from rig import hexc, lerp, sstep, fbm, ridged, voronoi, tube, ball, cone, oball, helix, membrane

WHO = os.environ.get('WHO', 'bloom'); BL = WHO == 'bloom'; M = rig.Model(WHO); TAU = math.tau; R = random.Random(12 if BL else 41)
BONES = ['hip', 'waist', 'chest', 'neck', 'head', 'jaw', 'crown', 'hairL', 'hairR', 'uaL', 'faL', 'haL', 'fgL', 'ftL', 'thL', 'uaR', 'faR', 'haR', 'fgR', 'ftR', 'thR', 'skF', 'skB', 'skL', 'skR']
J = dict(hip=(0, 100, 0), waist=(0, 122, 0), chest=(0, 146, 1), neck=(0, 176, 3), head=(0, 196, 7), jaw=(0, 195.5, 11), crown=(0, 222, -2), hair=(17, 206, -4), sh=(33, 166, 1), el=(54, 131, 6), wr=(64, 93, 22), kn=(69, 67, 31), ft=(72, 46, 36)) if BL else \
    dict(hip=(0, 106, 0), waist=(0, 130, -2), chest=(0, 160, 0), neck=(0, 192, 2), head=(0, 222, 8), jaw=(0, 224, 13), crown=(0, 250, 0), hair=(10, 238, -4), sh=(32, 184, 0), el=(59, 137, 6), wr=(70, 83, 22), kn=(75, 58, 31), ft=(78, 31, 38))
V = lambda k, e=1: Vector((J[k][0] * e, J[k][1], J[k][2]))
SD = ((-1, 'L'), (1, 'R'))
def two(a, b, y0, y1):   # from one bone to the next, by height
    return lambda p: (lambda t: {a: 1 - t, b: t})(sstep(y0, y1, p.y))
def joint(a, b, A, B, lo=0.86, hi=1.14):
    A, B = Vector(A), Vector(B); d = B - A; L2 = d.length_squared; return lambda p: (lambda t: {a: 1 - t, b: t})(sstep(lo, hi, (p - A).dot(d) / L2))
def torso(p):
    a = sstep(J['hip'][1] + 4, J['waist'][1] + 2, p.y); b = sstep(J['waist'][1] + 4, J['chest'][1] - 2, p.y); return {'hip': 1 - a, 'waist': a * (1 - b), 'chest': a * b}
def skirt(p, y0=None, y1=None):   # the gown: more and more its own as it goes down, a quarter to each side
    y0 = y0 or J['hip'][1] + 6; k = sstep(y0, y0 - 40, p.y); a = math.atan2(p.x, p.z); w = {'skF': max(0, math.cos(a)) ** 2, 'skB': max(0, -math.cos(a)) ** 2, 'skR': max(0, math.sin(a)) ** 2, 'skL': max(0, -math.sin(a)) ** 2}
    return {'hip': 1 - k, **{q: x * k for q, x in w.items() if x > 0.001}}
def rope(pts, r, region, bone, prio=0, hard=False, tris=0):
    ob = tube(pts, r, sub=1 if hard else 2); return M.add(bkit.decimate(ob, tris) if tris else ob, region, bone, prio=prio, hard=hard)
def bez(A, B, C, t): return Vector(A) * (1 - t) ** 2 + Vector(B) * 2 * t * (1 - t) + Vector(C) * t * t
def lens(rows, t=0.8):
    """a petal, a leaf: a skin through a grid of points, thickest in the middle, nothing at its edge"""
    Rn, Cn = len(rows), len(rows[0]); P = [[Vector(p) for p in r] for r in rows]; bm = bmesh.new(); nrm = [[Vector((0, 0, 0)) for _ in r] for r in rows]
    for i in range(Rn - 1):
        for j in range(Cn - 1):
            n = (P[i + 1][j] - P[i][j]).cross(P[i][j + 1] - P[i][j])
            for a, b in ((i, j), (i + 1, j), (i, j + 1), (i + 1, j + 1)): nrm[a][b] += n
    edge = lambda i, j: i in (0, Rn - 1) or j in (0, Cn - 1)
    A = [[bm.verts.new(P[i][j] + nrm[i][j].normalized() * (0 if edge(i, j) else t / 2)) for j in range(Cn)] for i in range(Rn)]; B = [[A[i][j] if edge(i, j) else bm.verts.new(P[i][j] - nrm[i][j].normalized() * t / 2) for j in range(Cn)] for i in range(Rn)]
    for i in range(Rn - 1):
        for j in range(Cn - 1):
            bm.faces.new((A[i][j], A[i + 1][j], A[i + 1][j + 1], A[i][j + 1]))
            try: bm.faces.new((B[i][j], B[i][j + 1], B[i + 1][j + 1], B[i + 1][j]))
            except ValueError: pass
    return bkit._obj('lens', bm)
def blade(P, w, region, bone, out=None, n=6, m=2, t=0.7, cup=0.25, prof=None, wave=0.0, seed=0, round_=0.35, notch=0.0):
    """a leaf or a petal along the curve P (three points): w its half width, out the way its back faces, cup how much its edges come up"""
    A, B, C = [Vector(p) for p in P]; rows = []; out = Vector(out) if out else None
    for i in range(n + 1):
        v = i / n; p = bez(A, B, C, v); d = (bez(A, B, C, min(1, v + 0.02)) - bez(A, B, C, max(0, v - 0.02))).normalized(); o = out or Vector((0, 1, 0)); s = d.cross(o); s = s.normalized() if s.length > 1e-3 else Vector((1, 0, 0)); u = s.cross(d); k = w * (prof(v) if prof else math.sin(math.pi * min(1, v * 0.94 + 0.05)) ** 0.8 + 0.02); row = []
        for j in range(-m, m + 1): q = j / m; row.append(p + s * q * k + u * (cup * k * q * q + wave * k * math.sin(q * 5 + v * 6 + seed) * abs(q) * v) - d * w * (round_ * q * q + (notch if j == 0 else 0)) * sstep(0.6, 1.0, v))
        rows.append(row)
    return M.add(lens(rows, t * 1.5), region, bone, hard=True)
PETAL = lambda v: 0.34 + 0.66 * math.sin(math.pi * min(0.86, 0.1 + 0.7 * v)) if v < 0.97 else 0.6
def flower(p, n, r, bone, k=0.0, reg='petl', rings=1):
    n = Vector(n).normalized(); u = n.orthogonal().normalized(); w = n.cross(u); p = Vector(p)
    for q in range(rings):
        m = 5 if rings == 1 else 7 - q; rr = r * (1 - 0.3 * q)
        for i in range(m): a = i / m * TAU + k + q * 0.5; d = u * math.cos(a) + w * math.sin(a); blade([p + n * r * 0.08 * q, p + d * rr * 0.55 + n * rr * (0.12 + 0.3 * q), p + d * rr + n * rr * (0.34 + 0.4 * q)], rr * (2.3 / m), reg, bone, out=n, n=3, m=1, t=0.5, cup=0.4, prof=PETAL)
    M.add(ball(p + n * r * 0.22, (r * 0.26,) * 3, seg=10 if r > 15 else 6), 'pist', bone, hard=True)
def puff(c, r, bone, reg):
    c = Vector(c); o = ball(c, (r, r * 0.86, r), seg=10); bkit.deform(o, lambda v: c + (v - c) * (1 + 0.24 * fbm(v, r * 0.5))); M.add(o, reg, bone, hard=True)
def on(pj, p0, d, lift=0.0):
    d = Vector(d).normalized(); p0 = Vector(p0); h = pj.ray_cast(p0 + d * 120, -d, 140); return (h[0] + d * lift, h[1]) if h[0] is not None else (p0 + d * 16, d)

# ---------------------------------------------------------------- the two arms, the same bones, very different arms
def arm(e, s):
    a, b, c, k, t = [V(q, e) for q in ('sh', 'el', 'wr', 'kn', 'ft')]; ua, fa, ha, fg, ft, th = [q + s for q in ('ua', 'fa', 'ha', 'fg', 'ft', 'th')]; reg = 'bough' if BL else 'limb'
    ru, rf = ([13.4, 12.6, 10.6, 10.2], [10, 11, 13.4, 11]) if BL else ([7, 5.6, 5, 5.8], [5.6, 5.4, 6, 5]); d = b - a; f = c - b
    M.add(ball(a, (13.5, 13.5, 12.5) if BL else (8.4, 8.4, 8)), reg, lambda p: {'chest': 0.45, ua: 0.55}, prio=1)
    rope([a - d * 0.03, a + d * 0.34 + Vector((0, 0, -1.5)), a + d * 0.7, b + d * 0.02], ru, reg, joint(ua, fa, a, b), 1); M.add(ball(b + Vector((0, 0, -1)), (9.8, 10, 10) if BL else (7.6, 7.2, 7.8)), reg, lambda p: {ua: 0.5, fa: 0.5}, prio=1)
    rope([b - f * 0.02, b + f * 0.36, b + f * 0.74, c + f * 0.03], rf, reg, joint(fa, ha, b, c), 1)
    # the hand: a palm, four fingers in two lengths, a thumb on the side of her body
    D = (k - c).normalized(); X = Vector((0, 0, 1)); X = (X - D * X.dot(D)).normalized(); N_ = D.cross(X) * e; q = 1.0 if BL else 0.72      # D down the hand, X across it (to the front), N_ out of its back
    M.add(oball(c.lerp(k, 0.52), D, X, N_, (15.5, 14 * q, 7.6 * q) if BL else (15, 11, 5)), reg, ha, prio=2); L1, L2 = (18, 19) if BL else (25, 28)
    for i in range(4):
        u = (i - 1.5) / 1.5; r = (4.8 if BL else 2.8) * (1 - 0.1 * abs(u)); root = k + X * u * (10.6 if BL else 8.2) - D * (2 + 2.4 * abs(u)); dd = (D + X * u * 0.24 - N_ * 0.1).normalized(); m = root + dd * L1 * (1 - 0.08 * abs(u)); d2 = (dd - N_ * 0.42).normalized(); tp = m + d2 * L2 * (1 - 0.12 * abs(u))
        rope([root - dd * 3, root + dd * L1 * 0.5, m], [r * 1.12, r * 0.94, r], reg, joint(ha, fg, root - dd * 6, root + dd * 2), 3); M.add(ball(m, (r * 1.22,) * 3, seg=12), reg, lambda p, fg=fg, ft=ft: {fg: 0.5, ft: 0.5}, prio=3)
        rope([m, m.lerp(tp, 0.5), tp], [r * 0.98, r * 0.86, r * 0.6], reg, joint(fg, ft, m - d2 * 5, m + d2 * 3, 0.4, 1.0), 3); M.add(cone(tp - d2 * 2, tp + d2 * (9 if BL else 11) - N_ * 3, r * 0.86, 7), 'nail', ft, hard=True)
    root = c.lerp(k, 0.3) + X * (11 if BL else 8) - N_ * 2; dd = (D * 0.62 + X * 0.8 - N_ * 0.35).normalized(); r = 5 if BL else 2.9; m = root + dd * L1 * 0.8; tp = m + (dd + D * 0.7).normalized() * L2 * 0.7
    rope([root - dd * 4, root.lerp(m, 0.5), m, m.lerp(tp, 0.5), tp], [r * 1.2, r, r * 1.06, r * 0.86, r * 0.6], reg, joint(ha, th, root - dd * 5, root + dd * 3, 0.5, 1.2), 3); M.add(cone(tp - dd * 2, tp + (tp - m).normalized() * (8 if BL else 10), r * 0.86, 7), 'nail', th, hard=True)
    J.setdefault('hands', {})[s] = dict(palm=list(c.lerp(k, 0.6) - N_ * 5), th=list(root), fg=list(k), ft=list(k + (D - N_ * 0.1).normalized() * L1), n=list(N_), d=list(D))
    return a, b, c, k, D, X, N_

# ---------------------------------------------------------------- the wound down her back, where her sister was: gold in it, and torn roots
def wound(y0, y1, z0, z1, z2, r):
    ym = (y0 + y1) / 2; rope([(0, y0, z0), (0, ym, z1), (0, y1, z2)], [r * 0.7, r, r * 0.66], 'wound', torso, 1); n = 7
    for i in range(n):
        t = i / (n - 1); y = y0 + (y1 - y0) * t; z = (z0 * (1 - t) ** 2 + 2 * z1 * t * (1 - t) + z2 * t * t)
        for e in (-1, 1): a = Vector((e * (r + 4), y + R.uniform(-2, 2), z + 3)); rope([a, a + Vector((-e * 5, 1, -7)), a + Vector((-e * 9 + R.uniform(-3, 3), 3, -14 - R.uniform(0, 6)))], [2.5, 1.9, 0.5], 'root', torso, hard=True, tris=60)

T_ = time.time(); log = lambda m: print(f'[{time.time() - T_:.0f}s] {m}', flush=True)
if BL:
    # ------------------------------------------------------------ BLOOM
    M.add(ball((0, 78, 0), (31, 25, 31)), 'bulb', 'hip'); M.add(ball((0, 60, 0), (23, 15, 23)), 'bulb', 'hip'); M.add(ball((0, 102, 0), (26, 17, 22)), 'stem', torso)
    rope([(0, 96, 0), (0, 110, 0), (0, 123, 0), (0, 136, 1), (0, 150, 1)], [23, 19, 16.5, 18.5, 21], 'stem', torso); M.add(ball((0, 150, 1), (26, 21, 17.5)), 'stem', 'chest'); M.add(ball((0, 146, 9), (20, 15, 11)), 'stem', 'chest'); M.add(ball((0, 165, 0), (31, 9.5, 12.5)), 'stem', 'chest')
    T0 = [P.ob for P in M.pieces]; pj = bkit.projector(*T0)
    rope([(0, 166, 1), (0, 180, 4), (0, 196, 5)], [10.5, 8.4, 9.4], 'skin', two('neck', 'head', 184, 194) if False else (lambda p: (lambda a, b: {'chest': 1 - a, 'neck': a * (1 - b), 'head': a * b})(sstep(168, 178, p.y), sstep(187, 197, p.y))))
    # her face: a doll's, heavy in the cheeks, chin tucked down
    M.add(ball((0, 210, 6), (19.5, 21, 18.5)), 'skin', 'head'); M.add(ball((0, 200, 12), (15.5, 12, 12.5)), 'skin', 'head'); M.add(ball((0, 219, 13), (13.5, 10, 9.5)), 'skin', 'head')
    for e, s in SD: M.add(ball((e * 10, 201.4, 16.8), (7.4, 7, 6.6)), 'skin', 'head')
    for e in (-1, 1):
        M.add(ball((e * 8, 211.8, 19.4), (6.4, 5.2, 4.3), rot=(0, e * 0.34, 0)), 'lid', 'head'); L_ = [Vector((e * x, y, z)) for x, y, z in ((2.4, 210.0, 22.6), (5.0, 207.7, 23.8), (8.4, 207.1, 23.4), (11.6, 208.6, 21.2), (14.0, 211.4, 18.2))]; rope(L_, [0.5, 0.9, 1.0, 0.9, 0.4], 'lash', 'head', hard=True, tris=80)
        for i in range(1, 5): p = L_[i]; M.add(cone(p, p + Vector((e * (0.5 + 1.0 * i), -2.8 + 0.6 * i, 1.5 - 0.3 * i)), 0.62, 4), 'lash', 'head', hard=True)
        rope([(e * 3.4, 219.8, 23.6), (e * 8.8, 222.6, 21.8), (e * 14.2, 219.6, 17.0)], [0.5, 1.0, 0.3], 'lash', 'head', hard=True, tris=44)
    rope([(0, 214, 23), (0, 209, 24.2), (0, 205.4, 25.2)], [1.3, 1.6, 2.1], 'skin', 'head'); M.add(ball((0, 204.8, 25.4), (2.7, 2.0, 2.0)), 'skin', 'head'); M.add(ball((0, 197.6, 22.0), (5.6, 1.9, 4.4)), 'lip', 'head')
    for e in (-1, 1): M.add(ball((e * 2.1, 198.4, 24.4), (2.5, 1.4, 2.1)), 'lip', 'head')
    JR = 0.42; TJ = lambda ob: (setattr(ob, 'matrix_world', Matrix.Translation(Vector(J['jaw'])) @ Matrix.Rotation(JR, 4, 'X') @ Matrix.Translation(-Vector(J['jaw'])) @ ob.matrix_world), bkit.bake_world(ob), ob)[2]      # sculpted with her mouth open
    M.add(TJ(ball((0, 189.8, 13.6), (12.8, 7, 10))), 'skin', 'jaw', prio=1); M.add(TJ(ball((0, 187.4, 19.2), (6.8, 5.2, 4.8))), 'skin', 'jaw', prio=1); M.add(TJ(ball((0, 194.8, 22.0), (5.7, 2.2, 4.3))), 'lip', 'jaw', prio=1); M.add(ball((0, 196, 11.5), (9, 4.4, 8)), 'maw', 'head')
    for i in range(7): u = (i - 3) / 3; M.add(cone((u * 5.4, 198.4, 22.4 - 3.2 * u * u), (u * 5.0, 192.8 + 0.9 * abs(u), 22.2 - 3.0 * u * u), 1.1, 5), 'thorn', 'head', hard=True); M.add(TJ(cone((u * 4.8, 193.6, 20.4 - 3.0 * u * u), (u * 4.6, 197.6, 20.6 - 2.8 * u * u), 0.95, 5)), 'thorn', 'jaw', hard=True)
    # two ropes of hair, plaited vine, down behind her shoulders
    for e, s in SD:
        P = [Vector((e * 16, 210, -5)), Vector((e * 25, 194, -9)), Vector((e * 29, 172, -13)), Vector((e * 26, 146, -17)), Vector((e * 23, 122, -17)), Vector((e * 24, 102, -14))]; w = (lambda p, s=s: (lambda a: {'head': 1 - a, 'hair' + s: a})(sstep(210, 196, p.y))); rope(P, [6.4, 8, 8, 7.2, 6, 3], 'braid', w)
        for i in (2, 4): flower(P[i] + Vector((e * 5, 2, 4 if i < 3 else -3)), (e * 0.8, 0.2, 0.5 if i < 4 else -0.4), R.uniform(5.5, 7.5), 'hair' + s, i * 0.7, 'petl' if i % 2 else 'peta')
    wound(108, 176, -17, -18, -9, 7.5)
    for e, s in SD:
        a, b, c, k, D, X, N_ = arm(e, s)
        # a peony on each shoulder, a ruff at each wrist, briar round the arm
        o = Vector((e * 0.62, 0.72, 0.1)); flower(a + o * 6, o, 21, 'ua' + s, 0.3, 'peta', 3); f = (c - b).normalized()
        for q in range(2):
            for i in range(9): g = i / 9 * TAU + q * 0.35; r1 = X * math.cos(g) + N_ * math.sin(g); p = b.lerp(c, 0.84 - q * 0.07); blade([p + r1 * 8.5, p + r1 * (15 - 2 * q) - f * 3, p + r1 * (21 - 3 * q) - f * (11 + 3 * q)], 6.2, 'peta' if q else 'petl', 'fa' + s, out=r1, n=4, m=1, t=0.6, cup=0.3, prof=PETAL)
        for A, B, bn, r in ((a, b, 'ua' + s, 11.4), (b, c, 'fa' + s, 10.4)):
            P = helix(A.lerp(B, 0.12), A.lerp(B, 0.8), r, 1.5, R.uniform(0, 6), 11); rope(P, [1.9] * 11 + [0.8], 'briar', bn, hard=True, tris=230)
            for i in range(1, 11): h = (P[i] - A.lerp(B, 0.12 + 0.68 * i / 11)).normalized(); M.add(cone(P[i], P[i] + h * 5.4 + Vector((0, 1.5, 0)), 1.1, 4), 'thorn', bn, hard=True) if i % 2 else blade([P[i], P[i] + h * 5 + Vector((0, 3, 0)), P[i] + h * 11], 3.2, 'leaf', bn, n=3, m=1, t=0.5)
    # the bodice: leaves laid like scales, points up at the top
    for row, (y, L, n, w) in enumerate(((112, 15, 11, 7), (123, 15, 10, 6.4), (134, 16, 11, 6.8), (146, 17, 12, 7.4))):
        for i in range(n):
            g = (i + 0.5 * (row % 2)) / n * TAU; d = Vector((math.sin(g), 0, math.cos(g)))
            if d.z < -0.72: continue
            p, nn = on(pj, (0, y, 0), d, 0.6); q, n2 = on(pj, (0, y + L * 0.5, 0), d, 2.6); z, n3 = on(pj, (0, min(168, y + L), 0), d, 3.6 if row < 3 else 7); blade([p, q, z + Vector((0, 2, 0))], w, 'leal' if (i + row) % 3 == 0 else 'leaf', torso, out=d, n=4, m=1, t=0.7, cup=-0.18)
    for i in range(13):
        g = (i - 6) / 6 * 2.5; d = Vector((math.sin(g), 0, math.cos(g))); p = Vector((d.x * 13, 170, d.z * 9)); blade([p, p + d * 9 + Vector((0, 6, 0)), p + d * (23 - 5 * math.cos(g)) + Vector((0, 12 + 7 * (1 - math.cos(g)) / 2, 0))], 6.6, 'leaf' if i % 2 else 'leal', 'chest', out=(d.x * -0.4, 1, d.z * -0.4), n=5, m=1, t=0.7, cup=0.3)
    # the gown: a bell in three tiers, every petal full in the middle, its lip turned up; green sepals over the top of it
    def gown(g, r0, y0, r1, y1, w, off, reg, seed, n=7, m=2):
        rows = []
        for i in range(n + 1):
            v = i / n; r = r0 + (r1 - r0) * math.sin(min(1, v * 1.02) * math.pi / 2) ** 0.8; y = y0 - (y0 - y1) * (1 - math.cos(v * math.pi / 2)) ** 0.86; c = max(0, (v - 0.72) / 0.28); r += 9 * c * c; y += 7 * c * c; k = w * (0.5 + 0.5 * math.sin(math.pi * min(0.8, 0.02 + 0.72 * v))) * (0.74 if v > 0.98 else 1); row = []
            for j in range(-m, m + 1): q = j / m; a = g + q * k / max(20, r); rr = r * (1 + 0.035 * off) + 7.5 * (1 - 1.5 * q * q) * math.sin(math.pi * min(1, v * 0.9 + 0.05)) + 2.2 * v * math.sin(q * 4 + seed); row.append(Vector((math.sin(a) * rr, y + (w * 0.42 * q * q - (0 if j else 0.0)) * sstep(0.62, 1, v), math.cos(a) * rr)))
            rows.append(row)
        M.add(lens(rows, 1.6), reg, skirt, hard=True)
    for tier, (n, r0, y0, r1, y1, w) in enumerate(((10, 22, 92, 83, 16, 31), (9, 22, 102, 67, 44, 28), (8, 20, 110, 48, 73, 22))):
        for i in range(n): gown((i + 0.5 * (tier % 2)) / n * TAU + 0.07 * R.uniform(-1, 1), r0, y0, r1 * R.uniform(0.95, 1.05), y1 + R.uniform(-3, 3), w, (1 if i % 2 else -1) if i < n - (n % 2) else 0, ('gown', 'gowd', 'gown')[tier], i * 2 + tier)
    for i in range(9): g = (i + 0.5) / 9 * TAU; d = Vector((math.sin(g), 0, math.cos(g))); blade([d * 16 + Vector((0, 117, 0)), d * 29 + Vector((0, 113, 0)), d * 38 + Vector((0, 90, 0))], 8.5, 'leaf' if i % 2 else 'leal', skirt, out=d + Vector((0, 0.5, 0)), n=5, m=1, cup=-0.2)
    for i in range(7): g = i / 7 * TAU + 0.4; flower((math.sin(g) * 52, 78, math.cos(g) * 52), (math.sin(g), 0.75, math.cos(g)), R.uniform(7, 10), skirt, i, 'petc')
    # the peony she wears: three rings about her face, and the boughs of the crown behind it
    HC = Vector((0, 209, -5)); W_ = lambda p: (lambda a: {'head': 1 - a, 'crown': a})(sstep(14, 30, (Vector(p) - HC).length))
    for ring, (n, L, w, z, tl) in enumerate(((12, 56, 19, -7, -0.10), (11, 45, 17, -2, 0.12), (10, 33, 13.5, 3, 0.34))):
        for i in range(n):
            g = (i + 0.5 * (ring % 2)) / n * TAU
            if math.cos(g) < -0.74 and ring < 2: continue
            d = Vector((math.sin(g), math.cos(g), 0)); A = HC + d * 13 + Vector((0, 0, z)); L_ = L * (1.0 if math.cos(g) > -0.3 else 0.8); blade([A, A + d * L_ * 0.55 + Vector((0, 0, L_ * (0.02 + tl))), A + d * L_ + Vector((0, 0, L_ * (tl * 1.7 - 0.10)))], w, ('peta', 'petl', 'petc')[ring], W_, out=(0, 0, 1), n=5, m=2, t=0.9, cup=0.42, prof=PETAL, wave=0.10, seed=i + ring * 5, notch=0.13)
    def bough(P, r, n, sz):
        P = [Vector(p) for p in P]; rope(P, [r * (1 - 0.82 * i / (len(P) - 1)) for i in range(len(P))], 'twigb', 'crown', hard=True, tris=170); T = [P[-1]]
        for i in range(n): a = P[-3].lerp(P[-1], 0.1 + 0.8 * i / max(1, n - 1)); d = Vector((R.uniform(-1, 1), R.uniform(0.2, 1), R.uniform(-0.8, 0.5))).normalized(); t = a + d * R.uniform(13, 22); rope([a, a + d * 7 + Vector((0, 2, 0)), t], [r * 0.4, r * 0.3, 0.7], 'twigb', 'crown', hard=True, tris=44); T.append(t)
        for t in T: puff(t, R.uniform(9, 14) * sz, 'crown', R.choice(['puff', 'pufl', 'puff'])); puff(t + Vector((R.uniform(-10, 10), R.uniform(-4, 9), R.uniform(-9, 9))), R.uniform(6, 9) * sz, 'crown', R.choice(['puff', 'pufl', 'pufd']))
    for P, r, n, sz in (([(0, 214, -14), (-4, 246, -18), (2, 280, -14), (-3, 312, -12)], 6, 4, 1.15), ([(-9, 214, -14), (-24, 246, -17), (-42, 270, -12), (-58, 296, -10)], 5.6, 4, 1.1), ([(9, 214, -14), (28, 242, -17), (46, 272, -13), (52, 304, -12)], 5.6, 4, 1.1), ([(-13, 208, -14), (-40, 230, -16), (-66, 244, -10), (-86, 266, -8)], 5, 3, 1.0), ([(13, 208, -14), (42, 226, -16), (68, 246, -10), (90, 260, -8)], 5, 3, 1.0)): bough(P, r, n, sz)
else:
    # ------------------------------------------------------------ WITHER
    M.add(ball((0, 82, -1), (15, 21, 15)), 'knot', 'hip'); M.add(ball((0, 64, 0), (12, 14, 12)), 'knot', 'hip'); M.add(ball((0, 107, -1), (19, 8.5, 12)), 'bone', 'hip'); M.add(ball((0, 100, 5), (9, 9, 7)), 'bone', 'hip')
    for i in range(8): t = i / 7; M.add(ball((0, 108 + 42 * t, -6 - 3 * math.sin(t * 3)), (5.6, 4, 5.4)), 'bone', torso)       # a spine, and nothing in front of it
    rope([(0, 104, -5), (0, 130, -9), (0, 154, -8)], [4.4, 4, 4.4], 'bone', torso)
    for e in (-1, 1): rope([(e * 9, 107, 3), (e * 6, 124, 2), (e * 7, 140, 5), (e * 5, 150, 9)], [2.6, 1.8, 1.9, 2.4], 'sinew', torso); rope([(e * 13, 108, -3), (e * 9, 128, -5), (e * 11, 146, -4)], [2.4, 1.7, 2.2], 'sinew', torso)
    # ribs, a breastbone, collar bones; what is inside them is the game's to light
    M.add(ball((0, 164, -8), (14, 21, 4.6)), 'hide', 'chest'); rope([(0, 148, 13.6), (0, 164, 15), (0, 181, 10)], [2.5, 3.0, 3.4], 'bone', 'chest', 1)
    for i in range(5):
        y = 145 + i * 7.6; w = 15.5 + 4.6 * math.sin((i + 1) / 6 * math.pi); z = 10.5 + 5 * math.sin((i + 1.4) / 6 * math.pi)
        for e in (-1, 1): rope([(e * 2.4, y + 5, -9.5), (e * w * 0.8, y + 5.6, -7), (e * w, y + 2, 1), (e * w * 0.72, y - 1.6, z * 0.86), (e * 2.0, y + 0.4, z + 2.4)], [2.2, 2.2, 2.0, 1.8, 2.0], 'bone', 'chest', 1)
    M.add(ball((0, 183, -1), (25, 5.4, 8)), 'hide', 'chest'); T0 = [P.ob for P in M.pieces]; pj = bkit.projector(*T0)
    for e in (-1, 1): rope([(e * 3, 181, 10.5), (e * 14, 185, 9), (e * 27, 187, 2)], [2.8, 2.4, 3.0], 'bone', 'chest', 1)
    rope([(0, 184, -1), (0, 199, 2), (0, 214, 6), (0, 226, 6)], [7.4, 5.4, 5.2, 6.6], 'hide', lambda p: (lambda a, b: {'chest': 1 - a, 'neck': a * (1 - b), 'head': a * b})(sstep(186, 196, p.y), sstep(212, 224, p.y)))
    for e in (-1, 1): rope([(e * 5.5, 186, 7), (e * 5, 202, 7), (e * 6, 219, 6)], [1.8, 1.5, 1.8], 'sinew', 'neck')
    # the mask: long, high in the cheek, hollow; a mouth that has been sewn and has come undone
    M.add(ball((0, 240, 5), (14.6, 19, 14.5)), 'mask', 'head'); M.add(ball((0, 231, 12), (10.6, 9, 8.6)), 'mask', 'head'); M.add(ball((0, 247, 12.5), (10.8, 9.5, 7.6)), 'mask', 'head')
    for e in (-1, 1):
        rope([(e * 12.6, 236, 8), (e * 10.4, 233.4, 15.6), (e * 5, 230, 19.6)], [2.8, 3.0, 2.0], 'mask', 'head'); rope([(e * 2.4, 244.2, 20.6), (e * 7.4, 247.6, 19.4), (e * 12.8, 244.6, 13.4)], [1.9, 2.3, 1.5], 'mask', 'head'); M.add(ball((e * 6.7, 239.4, 17.6), (4.4, 4.8, 3.6)), 'sock', 'head')
    rope([(0, 244, 20.4), (0, 238, 21.4), (0, 234.4, 21.4)], [1.6, 1.7, 1.5], 'mask', 'head'); M.add(ball((0, 228.4, 15.4), (7.6, 2.4, 5.2)), 'mask', 'head'); M.add(ball((0, 225.4, 9), (7.6, 4.6, 7)), 'maw', 'head')
    JR = 0.36; TJ = lambda ob: (setattr(ob, 'matrix_world', Matrix.Translation(Vector(J['jaw'])) @ Matrix.Rotation(JR, 4, 'X') @ Matrix.Translation(-Vector(J['jaw'])) @ ob.matrix_world), bkit.bake_world(ob), ob)[2]
    M.add(TJ(ball((0, 220.4, 12.6), (7.8, 5.2, 7))), 'mask', 'jaw', prio=1); M.add(TJ(ball((0, 217, 16), (4.6, 5.4, 4.2))), 'mask', 'jaw', prio=1); M.add(TJ(ball((0, 224.2, 15), (6.4, 1.6, 4.4))), 'mask', 'jaw', prio=1)
    for i in range(6): u = (i - 2.5) / 2.5; M.add(cone((u * 5.8, 227.4, 19.2 - 3 * u * u), (u * 5.7, 222.8, 19.2 - 3 * u * u), 1.05, 5), 'tooth', 'head', hard=True); M.add(TJ(cone((u * 5.4, 224.4, 18.2 - 3 * u * u), (u * 5.3, 228.4, 18.2 - 3 * u * u), 0.95, 5)), 'tooth', 'jaw', hard=True)
    for i in range(5): u = (i - 2) / 2; a = Vector((u * 7, 230.4, 19.6 - 3.6 * u * u)); rope([a, a + Vector((u * 0.6, -3, 1.6)), a + Vector((u * 1.2, -6.5 - R.uniform(0, 3), 0.4))], [0.8, 0.7, 0.3], 'root', 'head', hard=True, tris=40)       # threads of the old stitches
    wound(116, 188, -13, -13, -8, 5.6)
    for e, s in SD:
        a, b, c, k, D, X, N_ = arm(e, s)
        for A, B, bn, r in ((a, b, 'ua' + s, 5.6), (b, c, 'fa' + s, 5.4)): P = helix(A.lerp(B, 0.06), A.lerp(B, 0.94), r, 1.7, R.uniform(0, 6), 12); rope(P, [1.5] * 12 + [0.6], 'root', bn, hard=True, tris=200)
        M.add(cone(b + Vector((e * 3, 2, -5)), b + Vector((e * 10, 5, -21)), 3.4, 7), 'spike', 'fa' + s, hard=True)
        # dead branches out of the shoulder
        for (dx, dy, dz, L) in ((0.7, 1, -0.2, 34), (1, 0.55, 0.1, 27), (0.9, 0.85, -0.7, 26), (0.45, 1, 0.35, 20)):
            d = Vector((e * dx, dy, dz)).normalized(); p = a + d * 5; m = p + d * L * 0.5 + Vector((R.uniform(-4, 4), 3, R.uniform(-4, 4))); t = p + d * L + Vector((0, 7, 0)); rope([p - d * 3, m, t], [3.0, 2.0, 0.4], 'twig', lambda p, s=s: {'chest': 0.4, 'ua' + s: 0.6}, hard=True, tris=90); q = (d + Vector((R.uniform(-1, 1), 0.4, R.uniform(-1, 1)))).normalized(); rope([m, m + q * 6, m + q * 13 + Vector((0, 3, 0))], [1.5, 1.0, 0.3], 'twig', lambda p, s=s: {'chest': 0.4, 'ua' + s: 0.6}, hard=True, tris=50)
    # a crinoline: hoops and staves of bone, some of it broken, and strips of bark and moss hung over it
    HOOP = ((92, 27), (74, 42), (53, 55), (30, 64), (12, 69))
    for q, (y, r) in enumerate(HOOP):
        n = 26; gap = {3: (5, 9), 4: (14, 20)}.get(q); pts = [Vector((math.sin(i / n * TAU) * r, y + 1.5 * math.sin(i * 1.7 + q), math.cos(i / n * TAU) * r)) for i in range(n + 1)]
        for seg in ([pts] if not gap else [pts[:gap[0] + 1], pts[gap[1]:]]): rope(seg, [2.5] * len(seg), 'bone', skirt, hard=True, tris=len(seg) * 18)
    for i in range(12):
        g = (i + 0.5) / 12 * TAU; d = Vector((math.sin(g), 0, math.cos(g))); cut = {2: 3, 7: 2, 10: 4}.get(i, 5); P = [Vector((0, 104, 0)) + d * 15] + [d * (r + 0.6) + Vector((0, y, 0)) for y, r in HOOP[:cut]]; rope(P, [4.4 - 0.5 * k for k in range(len(P))], 'bone', skirt, hard=True, tris=130)
    for i in range(19):
        g = i / 19 * TAU + R.uniform(-0.07, 0.07); d = Vector((math.sin(g), 0, math.cos(g))); s_ = Vector((math.cos(g), 0, -math.sin(g))); y1 = R.choice([8, 14, 22, 30, 40, 52, 16]); w = R.uniform(7, 11.5); rows = []; n = 9
        for k in range(n + 1):
            v = k / n; y = 111 + (y1 - 111) * v; r = 15 + 56 * (1 - ((y - 8) / 103) ** 1.45) + 2.6 + 2.4 * math.sin(v * 7 + i); row = []
            for j in range(-2, 3): q = j / 2; rag = (0.5 + 0.5 * math.sin(v * 9 + i * 2 + q * 3)) * v; row.append(d * (r + 2.4 * math.sin(q * 3 + i)) + s_ * q * w * (1 - 0.35 * rag * abs(q)) * (0.55 + 0.7 * v if v < 0.9 else 1.0) + Vector((0, y - (R.uniform(0, 9) if k == n else 0), 0)))
            rows.append(row)
        M.add(lens(rows, 1.4), ('strip', 'stripd', 'moss')[i % 3], skirt, hard=True)
    # hair: long hanks of grey moss
    for i in range(13):
        g = 0.7 + (i / 12) * (TAU - 1.4); d = Vector((math.sin(g), 0, math.cos(g))); s = 'L' if d.x < 0 else 'R'; p = Vector((d.x * 12, 250, 3 + d.z * 11)); L = R.uniform(74, 108) if d.z < 0.2 else R.uniform(52, 70); rows = []; sd_ = Vector((d.z, 0, -d.x)); o = 1.25 if d.z < 0.2 else 1.7
        for k in range(9): v = k / 8; c = p + d * (6 * math.sin(v * 2.6) * o + 5 * v) + Vector((1.6 * math.sin(v * 8 + i), -L * v, -4 * v)); w = 3.6 * (1 - 0.72 * v) * (0.8 + 0.2 * math.sin(v * 13 + i)); rows.append([c - sd_ * w, c + d * 0.9, c + sd_ * w])
        M.add(lens(rows, 1.6), 'hair' if i % 3 else 'haird', lambda p, s=s: (lambda a: {'head': 1 - a, 'hair' + s: a})(sstep(244, 226, p.y)), hard=True)
    # the collar: twigs standing up in a fan behind her head, cobweb between them
    HC = Vector((0, 214, -9)); TP = []; n = 13; W_ = lambda p: (lambda a: {'chest': 1 - a, 'crown': 0.0, 'neck': a})(sstep(200, 240, p.y) * 0.6)
    for i in range(n):
        g = (i / (n - 1) - 0.5) * 3.7; d = Vector((math.sin(g), math.cos(g) * 0.96 + 0.1, 0)); L = 68 + 9 * math.sin(i * 2.6) - 8 * abs(math.sin(g)); a = Vector((math.sin(g) * 11, 190 + 3 * math.cos(g), -6)); t = a + d * L + Vector((0, 0, -4 + 13 * math.sin(abs(g) * 0.8))); TP.append((a, t)); rope([a, a.lerp(t, 0.5) + Vector((0, 0, -4)), t, t + d * 7], [2.8, 2.1, 1.3, 0.3], 'twig', W_, hard=True, tris=70)
    for i in range(n - 1):
        (a, b), (c, d) = TP[i], TP[i + 1]; rows = []
        for k in range(6): v = 0.12 + 0.8 * k / 5; p, q = a.lerp(b, v) + Vector((0, 0, -4 * math.sin(v * 3.1))), c.lerp(d, v) + Vector((0, 0, -4 * math.sin(v * 3.1))); m = p.lerp(q, 0.5); rows.append([p, m - (m - HC).normalized() * (1.5 + 9 * v * v), q])
        if i not in (3, 8): M.add(lens(rows, 0.7), 'web', W_, hard=True)
    # the crown: branches with nothing on them
    def bough(P, r, n):
        P = [Vector(p) for p in P]; rope(P, [r * (1 - 0.92 * i / (len(P) - 1)) for i in range(len(P))], 'twig', 'crown', hard=True, tris=220)
        for i in range(n):
            u = 0.25 + 0.7 * i / max(1, n - 1); k = min(len(P) - 2, int(u * (len(P) - 1))); a = P[k].lerp(P[k + 1], u * (len(P) - 1) - k); d = ((P[k + 1] - P[k]).normalized() + Vector((R.uniform(-1.1, 1.1), R.uniform(-0.1, 0.6), R.uniform(-0.6, 0.6)))).normalized(); L = R.uniform(16, 30) * (1 - 0.35 * u); m = a + d * L * 0.5 + Vector((0, 2, 0)); rope([a, m, a + d * L + Vector((0, 6, 0))], [r * 0.46 * (1 - 0.4 * u), r * 0.3, 0.3], 'twig', 'crown', hard=True, tris=70)
    for P, r, n in (([(0, 254, 0), (3, 284, -5), (-3, 314, -3), (2, 348, -6)], 5, 6), ([(-7, 253, 2), (-20, 280, -3), (-36, 300, 0), (-44, 332, -4)], 4.8, 6), ([(7, 253, 2), (24, 278, -3), (34, 306, 0), (50, 330, -4)], 4.8, 6), ([(-10, 248, 2), (-36, 264, -4), (-60, 272, 0), (-80, 294, -4)], 4.4, 5), ([(10, 248, 2), (34, 266, -4), (62, 270, 0), (78, 298, -4)], 4.4, 5), ([(-5, 256, 8), (-12, 270, 14), (-14, 288, 13)], 3, 3), ([(5, 256, 8), (13, 272, 14), (12, 292, 12)], 3, 3)): bough(P, r, n)

# ---------------------------------------------------------------- one skin of it
VOX = float(os.environ.get('VOX', '1.35')); TRI = int(os.environ.get('TRI', '10500')); log(f'{WHO}: {len(M.pieces)} soft, {len(M.hard)} hard');
tally = {}
for p_ in M.hard: tally[p_.region] = tally.get(p_.region, 0) + len(p_.vs)
print('hard verts', sum(tally.values()), sorted(tally.items(), key=lambda q: -q[1]))
M.fuse(voxel=VOX, smooth=2, factor=0.45); log(f'fused {len(M.body.data.vertices)}'); bkit.decimate(M.body, 240000)
EY = ((8.0, 211.6, 23.2), 5.6) if BL else ((6.7, 239.4, 19.5), 4.4)      # where her eyes go
def sculpt(p, n):
    r = M.region(p, 26.0); d = 0.0
    if r in ('skin', 'mask'):
        for e in (-1, 1): q = (Vector(p) - Vector((EY[0][0] * e, EY[0][1], EY[0][2]))); k = math.sqrt((q.x / EY[1]) ** 2 + (q.y / (EY[1] * (0.86 if BL else 1.08))) ** 2); d -= (0.0 if BL else 5.4) * sstep(1.25, 0.55, k) * sstep(-4, 4, p.z - 8)
        if not BL: v = voronoi(Vector(p) + Vector((3, 5, 0)), 13.0); d -= 0.55 * sstep(0.1, 0.02, v[1] - v[0]) * sstep(0.0, 0.25, fbm(p, 20) + 0.12) + 0.25 * fbm(p, 5)
        return d
    if r == 'sock': return -3.6
    if r == 'bough': return -1.5 * sstep(1.0, 1.6, ridged((p.x * 1.5, p.y * 0.32, p.z * 1.5), 8, 2)) + 1.1 * fbm(p, 9)
    if r == 'limb': return -0.8 * sstep(1.0, 1.6, ridged((p.x * 1.7, p.y * 0.3, p.z * 1.7), 5, 2)) + 0.5 * fbm(p, 6)
    if r == 'braid': a = p.y * 0.42; s = -1 if p.x < 0 else 1; return 2.0 * abs(math.sin(a + (p.z * 0.16) * s)) - 1.4 + 0.4 * fbm(p, 4)
    if r == 'bulb': a = math.atan2(p.x, p.z); return 2.0 * abs(math.sin(a * 6 + p.y * 0.03)) - 1.2 + 0.8 * fbm(p, 8)
    if r == 'knot': return 2.4 * fbm(p, 9) - 1.6 * sstep(1.0, 1.6, ridged((p.x, p.y * 0.5, p.z), 8, 2))
    if r == 'stem': return -0.8 * sstep(1.0, 1.6, ridged((p.x * 1.3, p.y * 0.3, p.z * 1.3), 9, 2))
    if r == 'wound': return 1.8 * fbm(p, 5) - 1.0
    if r in ('bone', 'hide', 'sinew'): return 0.45 * fbm(p, 5) - (0.5 * sstep(1.05, 1.6, ridged(p, 7, 2)) if r != 'bone' else 0)
def keepface(ob, tris, keep):   # fewer triangles, and more of them where her face is
    vg = ob.vertex_groups.new(name='k'); [vg.add([v.index], 1 - keep(v.co), 'REPLACE') for v in ob.data.vertices]; m = ob.modifiers.new('d', 'DECIMATE'); m.vertex_group = 'k'; m.vertex_group_factor = 1.0; lo, hi = 0.0, 1.0
    for _ in range(9): m.ratio = (lo + hi) / 2; bpy.context.view_layer.update(); n = len(ob.evaluated_get(bpy.context.evaluated_depsgraph_get()).data.polygons); lo, hi = (lo, m.ratio) if n > tris else (m.ratio, hi)
    m.ratio = lo; bkit._apply(ob); me = ob.data; print('face tris', sum(1 for f in me.polygons if keep(f.center) > 0.5), 'of', len(me.polygons))
FY = (183, 226) if BL else (210, 256)
M.sculpt(sculpt); M.relax(1, 0.16); log('sculpted'); keepface(M.body, TRI, lambda p: 0.972 * sstep(FY[0] - 3, FY[0] + 2, p.y) * sstep(FY[1] + 6, FY[1], p.y) * sstep(0, 6, p.z)); log('retopo')

C_ = hexc
def grad(a, b, y0, y1, s=12, k=8): a, b = C_(a), C_(b); return lambda p, n: lerp(a, b, sstep(y0, y1, p.y + k * fbm(p, s)))
def mot(a, b, s=12, lo=-0.2, hi=0.3): a, b = C_(a), C_(b); return lambda p, n: lerp(a, b, sstep(lo, hi, fbm(p, s)))
def petal(base, mid, tip, r0, r1, c=(0, 0, 0), flat=False, veins=9):    # by how far out from its middle
    B0, M0, T0_ = C_(base), C_(mid), C_(tip); c = Vector(c)
    def f(p, n):
        q = Vector(p) - c; r = math.hypot(q.x, q.y) if flat else math.hypot(q.x, q.z); t = sstep(r0, r1, r + 3 * fbm(p, 14)); a = math.atan2(q.x, q.y if flat else q.z); k = lerp(B0, M0, sstep(0.0, 0.5, t)); k = lerp(k, T0_, sstep(0.55, 1.0, t)); return lerp(k, B0, 0.24 * sstep(0.72, 0.98, math.sin(a * veins * 4 + 2 * fbm(p, 16))) * (1 - t))
    return f
def skin(p, n):
    c = lerp(C_(0xf6dccb), C_(0xffeee0), sstep(-0.2, 0.3, fbm(p, 14))); bl = max(0, 1 - ((abs(p.x) - 11) ** 2 + (p.y - 201.6) ** 2) / 36) * sstep(6, 14, p.z); c = lerp(c, C_(0xee8c98), 0.78 * bl); c = lerp(c, C_(0xb8c890), 0.75 * sstep(186, 172, p.y + 4 * fbm(p, 9))); return c
def mask(p, n):
    c = lerp(C_(0xe6dcc6), C_(0xf6f0e0), sstep(-0.2, 0.3, fbm(p, 10))); v = voronoi(Vector(p) + Vector((3, 5, 0)), 13.0); c = lerp(c, C_(0x3a3028), 0.9 * sstep(0.075, 0.015, v[1] - v[0]) * sstep(0.0, 0.25, fbm(p, 20) + 0.12)); c = lerp(c, C_(0x8a8470), 0.7 * sstep(226, 214, p.y)); k = sstep(7.2, 3.6, math.hypot(abs(p.x) - 6.7, (p.y - 239) * 0.86)) * sstep(8, 15, p.z); c = lerp(c, C_(0x2a2420), 0.85 * k)
    s = sstep(1.7, 0.6, abs(abs(p.x) - 7.2 - 0.6 * math.sin(p.y * 0.8))) * sstep(236, 232, p.y) * sstep(214, 222, p.y) * sstep(8, 14, p.z); return lerp(c, C_(0x4a5020), 0.7 * s)      # what has run down out of her eyes
def bone(p, n): c = lerp(C_(0xd8ccb2), C_(0xf0e8d4), sstep(-0.2, 0.3, fbm(p, 8))); return lerp(c, C_(0x8a7c64), 0.6 * sstep(0.05, 0.35, fbm((p.z, p.y, p.x), 11)))
def bough_(p, n): c = lerp(C_(0x62803a), C_(0x8cab50), sstep(-0.2, 0.3, fbm((p.x * 2, p.y * 0.4, p.z * 2), 9))); c = lerp(c, C_(0x7c5a3c), sstep(150, 92, p.y + 18 * fbm(p, 20))); c = lerp(c, C_(0x4e3422), 0.6 * sstep(1.1, 1.6, ridged((p.x * 1.5, p.y * 0.32, p.z * 1.5), 8, 2))); return lerp(c, C_(0xb05878), 0.65 * sstep(74, 44, p.y))
def limb(p, n): c = lerp(C_(0x8e8474), C_(0xb8ac98), sstep(-0.2, 0.3, fbm((p.x * 2, p.y * 0.4, p.z * 2), 7))); c = lerp(c, C_(0x4a4038), 0.8 * sstep(1.2, 1.7, ridged((p.x * 1.7, p.y * 0.3, p.z * 1.7), 5, 2))); return lerp(c, C_(0x2e2822), 0.75 * sstep(74, 40, p.y))
def wound_(p, n): c = lerp(C_(0xc46a10), C_(0xffc850), sstep(-0.25, 0.3, fbm(p, 6))); return lerp(c, C_(0x6a2a10), 0.8 * sstep(1.2, 1.7, ridged(p, 7, 2)))
def strip(a, b, edge):
    a, b, edge = C_(a), C_(b), C_(edge); return lambda p, n: lerp(lerp(a, b, sstep(-0.2, 0.3, fbm((p.x * 1.6, p.y * 0.4, p.z * 1.6), 10))), edge, 0.8 * sstep(46, 14, p.y + 16 * fbm(p, 12)))
G0, G1 = (0x9c2f5e, 0xe27a9a), (0x7c2450, 0xc85a84)
PAL = {'skin': skin, 'lid': lambda p, n: lerp(lerp(C_(0xf0b4b4), C_(0xf8ccc4), sstep(-0.2, 0.3, fbm(p, 6))), C_(0xc86a8c), 0.6 * sstep(211.5, 208, p.y)), 'lash': mot(0x4a1830, 0x6a2442, 4), 'lip': mot(0xb8385c, 0xd85474, 6), 'maw': mot(0x5a0e2c, 0x7c1a3a, 6), 'thorn': grad(0xe8dcc0, 0xf6eed8, 100, 220), 'nail': mot(0x4a1a28, 0x7c2a40, 6) if BL else mot(0x2a2420, 0x4a4038, 6), 'stem': mot(0x4f6a30, 0x7c9444, 11), 'bulb': mot(0x3e5228, 0x6a7c3a, 10), 'bough': bough_, 'braid': mot(0x486028, 0x8aa048, 6), 'wound': wound_, 'root': mot(0x5a3a22, 0x7c5634, 5), 'briar': mot(0x4a5a24, 0x6e7c34, 5),
       'leaf': mot(0x446428, 0x6e9038, 9), 'leal': mot(0x7c9a40, 0xa4bc58, 9), 'gown': petal(0x7c2050, 0xd8648c, 0xffd4dc, 26, 84), 'gowd': petal(0x6a1844, 0xc04a78, 0xf6b0c4, 24, 70), 'peta': petal(0x7c1c48, 0xd4588a, 0xf4a4be, 14, 62, (0, 209, 0), True), 'petl': petal(0xa03060, 0xea7ea2, 0xfcc6d4, 12, 52, (0, 209, 0), True), 'petc': petal(0xc8507a, 0xf6a2ba, 0xffe6e6, 10, 42, (0, 209, 0), True), 'pist': mot(0xe0a030, 0xf8cc58, 3), 'twigb': mot(0x6a4c2e, 0x8a6840, 6),
       'puff': lambda p, n: lerp(C_(0xc04a78), C_(0xf6a4bc), sstep(-0.5, 0.7, n.y + 0.5 * fbm(p, 5))), 'pufl': lambda p, n: lerp(C_(0xe088a4), C_(0xffdce2), sstep(-0.5, 0.7, n.y + 0.5 * fbm(p, 5))), 'pufd': lambda p, n: lerp(C_(0x9a2c5c), C_(0xe07898), sstep(-0.5, 0.7, n.y + 0.5 * fbm(p, 5))),
       'mask': mask, 'sock': mot(0x0e0c0a, 0x1c1814), 'tooth': mot(0xe8dcc0, 0xf4ecd8, 3), 'bone': bone, 'hide': mot(0x5c5248, 0x7c7062, 8), 'sinew': mot(0x6e5c4c, 0x8e7c66, 6), 'knot': mot(0x443a32, 0x6a5c4e, 9), 'limb': limb, 'spike': grad(0x8a7c64, 0xf0e8d4, 100, 150), 'twig': mot(0x5c5046, 0x8a7c6c, 7), 'web': mot(0xb4b0a8, 0xdcd8cc, 7), 'strip': strip(0x7c7264, 0xa09482, 0x4c4a28), 'stripd': strip(0x4e463e, 0x72675a, 0x2e2a20), 'moss': strip(0x6e7450, 0x959a70, 0x50562e), 'hair': mot(0x9a968a, 0xc4c0b2, 7), 'haird': mot(0x6c6a5e, 0x8e8a7c, 7)}
def detail(p, n, r, c, ao, cav): return tuple(x * (1 - 0.42 * sstep(0.02, 0.3, cav)) * (1 + 0.24 * sstep(0.03, 0.3, -cav)) for x in c) if r in ('bough', 'limb', 'braid', 'bulb', 'knot', 'stem', 'bone', 'wound') else c
M.finish(PAL, BONES, blend=1.7, joint=11, ao_reach=46, detail=detail); log('painted and skinned'); here = os.path.dirname(os.path.abspath(__file__)); pts = {k: list(v) for k, v in J.items() if k != 'hands'}; pts['hands'] = J['hands']; pts['eye'] = list(EY[0]) + [EY[1]]; pts['jr'] = JR
M.export(os.path.join(here, '../../public/beh_%s.json' % WHO), pts, unit=10); log('done')
