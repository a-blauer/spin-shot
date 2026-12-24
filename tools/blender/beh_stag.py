# The Grafted Stag (NOTES 459), the old stag of the Wildwood, whom the two Sisters have grafted themselves into, half and half: Bloom has his
# right side (x < 0 here: moss and leaves for a coat, blossom on the antler), Wither his left (x > 0: hide gone grey over the ribs, bone
# showing, dead branches). Roots are sewn down the middle of him. One sculpted, painted, boned skin (rig.py); his eyes are the game's
# (src/boss_stag.js), which has the same joints as here.
#   HART=1 makes him as he was, and is again at the end: the same bones, a whole stag (public/beh_hart.json).
# In centimetres, x right, y up, z ahead, the ground at 0; exported in tenths.
import bpy, bmesh, math, sys, os, random
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from mathutils import Vector, Matrix
import bkit, rig
from rig import hexc, lerp, sstep, fbm, ridged, voronoi, tube, ball, cone, strand, oball

HART = bool(os.environ.get('HART')); M = rig.Model('hart' if HART else 'stag'); TAU = math.tau; R = random.Random(31)
BONES = ['pel', 'chest', 'neck1', 'neck2', 'head', 'jaw', 'antL', 'antR', 'tail', 'fuL', 'flL', 'fhL', 'fuR', 'flR', 'fhR', 'huL', 'hmL', 'hlL', 'hhL', 'huR', 'hmR', 'hlR', 'hhR']
PEL, CHE, N1, N2, HD, JW, TL = (0, 138, -58), (0, 134, 16), (0, 150, 44), (0, 184, 70), (0, 215, 88), (0, 207, 100), (0, 150, -92)
FS, FK, FF, FT = (24, 118, 34), (25, 62, 38), (26, 17, 32), (26, 5, 46); HH, HS, HK, HF, HT = (20, 136, -64), (30, 98, -40), (27, 57, -86), (28, 17, -78), (28, 5, -64)
HK_ = 1.0 if HART else 1.24; AK = 1.0 if HART else 1.16      # how much bigger than a stag's his head is; and his antlers again
_add = M.add
def big(v, b):
    v = Vector(v)
    if b in ('antL', 'antR'): o = Vector((-9 if b == 'antL' else 9, 231, 87)); v = o + (v - o) * AK
    return Vector(HD) + (v - Vector(HD)) * HK_
def add(ob, region, bone, hard=False, prio=0):
    if HK_ != 1 and bone in ('head', 'jaw', 'antL', 'antR'): bkit.bake_world(ob); bkit.deform(ob, lambda v: big(v, bone))
    return _add(ob, region, bone, hard, prio)
M.add = add
bloom = lambda e: e < 0 and not HART; wither = lambda e: e > 0 and not HART
waist = lambda p: (lambda t: {'chest': t, 'pel': 1 - t})(sstep(-34, 2, p.z))
def two(a, b, A, B, lo=0.84, hi=1.16):
    A, B = Vector(A), Vector(B); d = B - A; L2 = d.length_squared; return lambda p: (lambda t: {a: 1 - t, b: t})(sstep(lo, hi, (p - A).dot(d) / L2))
def neckw(p):   # down the neck: chest, first length, second, head
    a = sstep(38, 58, p.z * 0.62 + (p.y - 128) * 0.5); b = sstep(-9, 9, (Vector(p) - Vector(N2)).dot(Vector((0, 0.8, 0.6)))); c = sstep(-7, 7, (Vector(p) - Vector(HD)).dot(Vector((0, 0.7, 0.7)))); return {'chest': 1 - a, 'neck1': a * (1 - b), 'neck2': a * b * (1 - c), 'head': a * b * c}
def thin(n, pts, r0, r1, seg=5): k = len(pts); return bkit.decimate(tube(pts, [r0 + (r1 - r0) * i / (k - 1) for i in range(k)], sub=1), n)
def rope(pts, r, region, bone, prio=0, hard=False, tris=0):
    ob = tube(pts, r, sub=1 if hard else 2); return M.add(bkit.decimate(ob, tris) if tris else ob, region, bone, prio=prio, hard=hard)
J0 = 0.24   # how far his mouth is open in the bind
def J(ob): ob.matrix_world = Matrix.Translation(Vector(JW)) @ Matrix.Rotation(J0, 4, 'X') @ Matrix.Translation(-Vector(JW)) @ ob.matrix_world; return bkit.bake_world(ob)

# ---- the trunk: all chest and shoulder, tucked up behind the ribs
T0 = [ball((0, 129, 20), (35, 41, 43)), ball((0, 110, 44), (24, 28, 27)), ball((0, 163, 20), (15, 16, 29)), ball((0, 127, -18), (28.5, 30, 40)), ball((0, 122, -36), (24, 24, 28)), ball((0, 137, -58), (28, 28, 34))]
for o in T0: M.add(o, 'coat', waist)
for e in (-1, 1):
    M.add(ball((e * 20, 135, 29), (18.5, 35, 27), rot=(0.16, 0, 0)), 'coat', 'chest'); M.add(ball((e * 16, 133, -62), (18, 32, 29), rot=(-0.12, 0, 0)), 'coat', 'pel')
pj = bkit.projector(*[bpy.data.objects[o.name] for o in T0])
def on(p0, d, lift=0.0):
    d = Vector(d).normalized(); p0 = Vector(p0); h = pj.ray_cast(p0 + d * 160, -d, 200); return (h[0] + d * lift, h[1]) if h[0] is not None else (p0 + d * 30, d)

# ---- the neck, held up and forward, with a ruff under it
rope([(0, 138, 36), (0, 162, 56), (0, 187, 73), (0, 211, 87)], [32, 28.5, 22, 17], 'neck', neckw)
M.add(ball((0, 148, 65), (21, 32, 20), rot=(0.5, 0, 0)), 'ruff', neckw); M.add(ball((0, 126, 66), (17, 21, 15)), 'ruff', 'chest'); M.add(ball((0, 172, 74), (15, 22, 13), rot=(0.5, 0, 0)), 'ruff', neckw)

# ---- the head: a long wedge
M.add(ball((0, 219, 93), (14.5, 13.5, 17)), 'face', 'head'); rope([(0, 217, 100), (0, 210, 120), (0, 203, 137), (0, 200, 147)], [13, 10.5, 8.8, 7.4], 'face', 'head')
M.add(ball((0, 202, 150), (7.6, 6, 5)), 'nose', 'head'); M.add(ball((0, 226, 104), (8.5, 6, 13), rot=(0.42, 0, 0)), 'face', 'head')
for e in (-1, 1):
    M.add(ball((e * 9.5, 212, 106), (6.5, 9.5, 13), rot=(0.3, e * 0.1, 0)), 'face', 'head'); rope([(e * 6, 231, 110), (e * 12, 229, 104), (e * 15.5, 224, 95)], [3, 4, 3], 'face', 'head'); M.add(ball((e * 13.2, 220.5, 104), (5.6, 6.2, 6.6)), 'sock', 'head'); M.add(ball((e * 4, 203.5, 153), (2, 1.8, 2)), 'sock', 'head')
M.add(J(ball((0, 203, 116), (7.4, 4.6, 20), rot=(0.28, 0, 0))), 'jaw', 'jaw', prio=1); M.add(J(ball((0, 197.5, 136), (6, 4, 9), rot=(0.2, 0, 0))), 'jaw', 'jaw', prio=1); M.add(ball((0, 204.6, 124), (5.6, 2, 18), rot=(0.34, 0, 0)), 'maw', 'head')

# ---- the legs. s: 'L' (x < 0) or 'R'
def seg(A, B, r, reg, bone, prio=1): A, B = Vector(A), Vector(B); D = B - A; rope([A - D * 0.04, A.lerp(B, 0.33), A.lerp(B, 0.68), B + D * 0.03], r, reg, bone, prio)
def hoof(c, t, e, reg, bone, k=1.0):
    c, t = Vector(c), Vector(t); f = Vector((t.x - c.x, 0, t.z - c.z)).normalized(); x = Vector((0, 1, 0)).cross(f)
    rope([c, c.lerp(t, 0.5) + Vector((0, 1.5, 0)), t + Vector((0, 3, 0)) - f * 2], [7.4 * k, 7.8 * k, 7.4 * k], reg, bone, 2)
    for q in (-1, 1): M.add(oball(t + x * q * 4.6 + f * 1 + Vector((0, 2.2, 0)), x, Vector((0, 1, 0)) + f * -0.45, f, (5.2 * k, 7.6 * k, 9.5 * k), e=0.8, seg=18), 'hoof', bone, prio=2)
    for q in (-1, 1): M.add(oball(c - f * 6.4 * k + x * q * 4 - Vector((0, 3, 0)), x, Vector((0, 1, 0)), f, (2.4, 4, 2.4), seg=10), 'hoof', bone, prio=2)
def legs(e, s):
    X = lambda p: Vector((p[0] * e, p[1], p[2])); k = 0.8 if wither(e) else 1.0; a, b, c, d = map(X, (FS, FK, FF, FT)); fu, fl, fh = ['f' + q + s for q in 'ulh']; lo = 'shank'; hk = 1.0 if HART else 1.18
    M.add(ball(a + Vector((e * -3, 4, -2)), (16, 24, 19)), 'coat', lambda p: {'chest': 0.6, fu: 0.4}, prio=1); seg(a, b, [18.5 * k, 16.5 * k, 11.5 * k, 9.6 * k], 'coat', two(fu, fl, a, b)); M.add(ball(b + Vector((0, 0, 1.5)), (9.6, 11, 10)), lo, lambda p: {fu: 0.5, fl: 0.5}, prio=1); seg(b, c, [9.8 * k, 8.0 * k, 7.6 * k, 9 * k], lo, two(fl, fh, b, c)); M.add(ball(c, (8, 8.2, 8.6)), lo, fh, prio=1); hoof(c, d, e, lo, fh, hk)
    a, b, c, d, t = map(X, (HH, HS, HK, HF, HT)); hu, hm, hl, hh = ['h' + q + s for q in 'umlh']
    M.add(ball(a + Vector((e * -2, -2, 2)), (17, 26, 25)), 'coat', lambda p: {'pel': 0.55, hu: 0.45}, prio=1); seg(a, b, [26 * (k + 1) / 2, 25 * (k + 1) / 2, 19 * k, 14.5 * k], 'coat', two(hu, hm, a, b)); M.add(ball(b, (13.5 * k, 15 * k, 14 * k)), 'coat', lambda p: {hu: 0.5, hm: 0.5}, prio=1); seg(b, c, [14.5 * k, 14 * k, 9.6 * k, 8.4 * k], 'coat', two(hm, hl, b, c)); M.add(ball(c + Vector((0, 2, -2)), (8.6, 11.5, 10)), lo, lambda p: {hm: 0.5, hl: 0.5}, prio=1); seg(c, d, [10 * k, 8.4 * k, 7.8 * k, 9.2 * k], lo, two(hl, hh, c, d)); M.add(ball(d, (8, 8.2, 8.6)), lo, hh, prio=1); hoof(d, t, e, lo, hh, hk)
legs(-1, 'L'); legs(1, 'R')
rope([(0, 152, -86), (0, 149, -97), (0, 138, -104), (0, 126, -104)], [8.5, 8, 6.4, 2.4], 'scut', lambda p: (lambda t: {'tail': t, 'pel': 1 - t})(sstep(-84, -93, p.z)), 1)

# ---- his ears, and what is in his head
def leaf(P, w, region, bone, bend=0.0, n=5, t=0.9, notch=0.0):   # a blade along P (3 points), w wide in the middle
    A, B, C = [Vector(p) for p in P]; rows = []; d = (C - A).normalized(); u = d.cross(Vector((0, 1, 0)) if abs(d.y) < 0.86 else Vector((0, 0, 1))).normalized(); v = u.cross(d)
    for i in range(n + 1):
        q = i / n; p = A * (1 - q) ** 2 + B * 2 * q * (1 - q) + C * q * q; k = w * (math.sin(math.pi * min(1, q * 0.94 + 0.06)) ** 0.8 + 0.02) * (1 - (notch if i % 2 else 0)); rows.append([p - u * k + v * bend * k, p, p + u * k + v * bend * k])
    return M.add(rig.membrane(rows, t), region, bone, hard=True)
for e in (-1, 1): leaf([(e * 11, 229, 86), (e * 27, 240, 82), (e * 38, 232, 80)], 7.5, 'ear', 'head', 0.5, notch=0.35 if wither(e) else 0)

# ---- his antlers: beam, brow tine, and up from there. Bones of their own: they come and go
def antler(e, bone):
    X = lambda p: Vector((p[0] * e, p[1], p[2])); reg = 'antb' if bloom(e) else 'antw' if wither(e) else 'antn'; j = (lambda a: 0.0) if HART else (lambda a: R.uniform(-a, a)); k = 1.18 if wither(e) else 1.0
    B = [X(p) for p in ((9, 231, 87), (17, 247, 76), (36, 270, 66), (58, 296, 72), (70, 326, 90), (64, 350, 112))]; rope(B, [7.4 * k, 6.6 * k, 6 * k, 5.2 * k, 3.9 * k, 1.4], reg, bone, 0, True, 520); tips = [B[-1]]
    for a, m, t, r in (((13, 240, 82), (19, 249, 108), (22, 270, 124), 4.8), ((27, 259, 71), (38, 268, 96), (45, 290, 108), 4.4), ((46, 282, 68), (44, 306, 56), (36, 328, 58), 4.4), ((64, 310, 80), (84, 326, 84), (92, 348, 96), 3.9), ((70, 328, 92), (60, 346, 84), (52, 366, 90), 3.2)):
        q = Vector((j(5), j(5), j(5))); a, m, t = X(a), X(m) + q, X(t) + q * 1.6; rope([a, m, t], [r * k, r * 0.76 * k, 0.8], reg, bone, 0, True, 190); tips.append(t)
        if wither(e): p = a.lerp(m, 0.7); rope([p, p + Vector((e * R.uniform(-9, 9), 12, R.uniform(-10, 2))), p + Vector((e * R.uniform(-14, 14), 21, R.uniform(-15, 0)))], [2.4, 1.7, 0.5], reg, bone, 0, True, 70)
    if bloom(e):
        for i, t in enumerate(tips + [B[3], B[2], B[4]]):
            for n in range(2):
                r = R.uniform(6.5, 10.5) * (1.15 if n == 0 else 0.8); c = t + Vector((R.uniform(-8, 8), R.uniform(-3, 6), R.uniform(-8, 8))) * (0.4 if n == 0 else 1.0); o = ball(c, (r, r * 0.86, r), seg=9); bkit.deform(o, lambda v, c=c: c + (v - c) * (1 + 0.2 * fbm(v, 7))); M.add(o, 'puff' if n % 2 == 0 else 'pufl', bone, hard=True)
            for n in range(2): d = Vector((R.uniform(-1, 1), R.uniform(-0.6, 0.5), R.uniform(-1, 1))).normalized(); leaf([t, t + d * 9 + Vector((0, 2, 0)), t + d * 17], 3.6, 'leaf', bone, 0.3, n=3, t=0.7)
antler(-1, 'antL'); antler(1, 'antR')

if not HART:
    # ---- Bloom's side: leaves down the crest and over the shoulder, blossom in clumps, a vine about each leg, moss in cushions
    def flower(p, n, r, bone, k=0):
        n = Vector(n).normalized(); u = n.orthogonal().normalized(); w = n.cross(u); p = Vector(p); bm = bmesh.new(); c0 = bm.verts.new(p + n * r * 0.1)
        for i in range(5):
            a = i / 5 * TAU + k; d = u * math.cos(a) + w * math.sin(a); s = n.cross(d); q = [p + d * r * 0.55 + s * r * 0.42 + n * r * 0.26, p + d * r * 1.05 + s * r * 0.2 + n * r * 0.5, p + d * r * 1.05 - s * r * 0.2 + n * r * 0.5, p + d * r * 0.55 - s * r * 0.42 + n * r * 0.26]; V = [bm.verts.new(v) for v in q]; bm.faces.new([c0] + V)
        M.add(bkit._obj('fl', bm), 'petal' if k % 2 < 1 else 'petl', bone, hard=True); M.add(ball(p + n * r * 0.26, (r * 0.26,) * 3, seg=5), 'pist', bone, hard=True)
    CR = [((-3, 172, 46), 'neck1'), ((-4, 184, 58), 'neck1'), ((-4, 196, 66), 'neck2'), ((-4, 208, 74), 'neck2'), ((-3, 220, 82), 'head'), ((-4, 172, 26), 'chest'), ((-5, 170, 8), 'chest'), ((-5, 160, -14), 'chest')]
    for i, (c, b) in enumerate(CR):
        for n in range(4): d = Vector((R.uniform(-1.1, -0.25), R.uniform(0.35, 1), R.uniform(-1, -0.3))).normalized(); c0 = Vector(c) + Vector((R.uniform(-6, 0), R.uniform(-5, 2), R.uniform(-5, 5))); L = R.uniform(15, 26); leaf([c0 - d * 3, c0 + d * L * 0.55, c0 + d * L + Vector((0, -L * 0.3, 0))], R.uniform(3.6, 5.4), 'leaf' if n % 2 else 'leal', b, 0.35, n=3, t=0.8)
    for z, y in ((38, 140), (24, 154), (12, 134), (28, 118), (-54, 158), (-68, 150), (-58, 132), (-76, 134), (-4, 150), (-30, 150)):
        p, n = on((0, y, z), (-1, 0.18, 0)); b = 'chest' if z > -16 else 'pel'; M.add(ball(p - n * 2, (R.uniform(8, 12), R.uniform(8, 12), R.uniform(9, 13)), seg=14), 'moss', b)
        for n2 in range(2): d = Vector((0, R.uniform(-9, 9), R.uniform(-9, 9))); q, m = on(Vector((0, y, z)) + d, (-1, 0.18, 0)); hit = pj.ray_cast(Vector((0, y, z)) + d + Vector((-1, 0.18, 0)).normalized() * 160, Vector((1, -0.18, 0)).normalized(), 200)[0] is not None; hit and flower(q + m * R.uniform(3, 7), m + Vector((0, 0.3, 0)), R.uniform(5.5, 8.5), b, R.choice((0, 1, 2)))
    for p, n, b in (((-15, 150, 66), (-0.8, 0.1, 0.6), 'neck1'), ((-18, 168, 60), (-1, 0.2, 0.2), 'neck1'), ((-15, 186, 72), (-1, 0.2, 0.3), 'neck2'), ((-9, 228, 98), (-0.6, 1, 0.3), 'head'), ((-11, 130, 74), (-0.5, -0.1, 1), 'chest'), ((-14, 206, 82), (-1, 0.3, 0), 'neck2')): flower(p, n, R.uniform(6.5, 9), b, R.choice((0, 1)))
    for A, B, b, r in ((FS, FK, 'fuL', 17), (FK, FF, 'flL', 8), (HS, HK, 'hmL', 13), (HK, HF, 'hlL', 8.6)):
        A, B = Vector((-A[0], A[1], A[2])), Vector((-B[0], B[1], B[2])); P = rig.helix(A.lerp(B, 0.24), A.lerp(B, 0.96), r * 0.94, 1.6, R.uniform(0, 6), 11); M.add(thin(210, P, 2.4, 1.7), 'vine', b, hard=True)
        for i in (3, 7, 10): d = (P[i] - A.lerp(B, 0.24 + 0.72 * i / 11)).normalized(); leaf([P[i], P[i] + d * 6 + Vector((0, 3, 0)), P[i] + d * 12], 2.9, 'leaf', b, 0.3, n=3, t=0.7)
    # ---- Wither's: ribs, a knuckled spine, teeth where the lip is gone, dead branches out of the shoulder and the hip, roots about the legs
    for i in range(6):
        z = 20 - i * 11.5; y1 = 100 + i * 3.4; P = []
        for q in range(8): a = 0.35 + q / 7 * 2.05; c = Vector((0, 129, z - 5 * math.sin(a * 1.3))); p, n = on(c, (math.sin(a), math.cos(a), 0)); P.append(p + n * (0.4 + 0.9 * math.sin(q / 7 * math.pi)))
        rope(P, [3.4, 3.5, 3.5, 3.3, 3.1, 2.9, 2.6, 1.8], 'rib', 'chest' if z > -16 else 'pel', 2)
    for i in range(13):
        t = i / 12; z = 34 - t * 122; h = pj.ray_cast(Vector((3, 260, z)), Vector((0, -1, 0)), 260)
        if h[0] is None: continue
        L = 7 + 8 * math.sin(t * math.pi) + R.uniform(-1, 2); b = 'chest' if z > -16 else 'pel'; M.add(ball(h[0] + Vector((1, 0, 0)), (4.6, 4.2, 4.4), seg=10), 'rib', b, prio=2); M.add(cone(h[0] + Vector((1, -1, 0)), h[0] + Vector((3.5, L, -L * 0.75)), 3.0, 6), 'spike', b, hard=True)
    for i, (c, b) in enumerate((((3, 166, 42), 'neck1'), ((3, 180, 55), 'neck1'), ((3, 193, 64), 'neck2'), ((3, 206, 73), 'neck2'))): M.add(cone(c, Vector(c) + Vector((3, 10, -9)), 3, 6), 'spike', b, hard=True)
    for i in range(7): z = 144 - i * 5.2; y = 202.4 + i * 1.55; x = 6.6 + 0.28 * i; M.add(cone((x, y, z), (x + 0.5, y - 6.6, z + 0.5), 2.0, 5), 'tooth', 'head', hard=True); M.add(J(cone((x - 0.8, y - 7.6, z - 1), (x - 0.5, y - 3.0, z - 0.8), 1.5, 5)), 'tooth', 'jaw', hard=True)
    rope([(6, 210, 134), (12, 211, 120), (15.5, 213, 107)], [2.4, 3.4, 3.2], 'rib', 'head', 2)
    def bough(P, r, b, n=3):
        P = [Vector(p) for p in P]; rope(P, [r, r * 0.8, r * 0.55, 0.7], 'twig', b, 0, True, 150)
        for i in range(n): a = P[1].lerp(P[2], i / max(1, n - 1)); d = Vector((R.uniform(0.2, 1), R.uniform(0.2, 1), R.uniform(-1, 0.4))).normalized(); rope([a, a + d * 9, a + d * 17 + Vector((0, 5, 0))], [r * 0.5, r * 0.36, 0.4], 'twig', b, 0, True, 60)
    bough([(24, 148, 30), (38, 164, 22), (46, 182, 6), (54, 202, 2)], 4.2, 'chest', 4); bough([(18, 160, 6), (30, 178, -2), (34, 196, -18), (32, 210, -30)], 3.4, 'chest', 3); bough([(24, 146, -66), (38, 160, -74), (46, 176, -90), (52, 190, -94)], 3.8, 'pel', 4); bough([(12, 192, 62), (26, 202, 56), (34, 216, 44), (36, 230, 40)], 3, 'neck2', 3)
    for A, B, b, r in ((FK, FF, 'flR', 7), (HK, HF, 'hlR', 7.4), (FS, FK, 'fuR', 13)): A, B = Vector(A), Vector(B); M.add(thin(190, rig.helix(A.lerp(B, 0.1), A.lerp(B, 0.95), r, 1.3, R.uniform(0, 6), 10), 2.1, 1.5), 'twig', b, hard=True)
    # ---- and the roots that hold the two of them together, right over the top and down his front
    def stitch(p, n, along, b, w=8.0): p, n, along = Vector(p), Vector(n).normalized(), Vector(along).normalized(); x = Vector((1, 0, 0)); M.add(thin(84, [p - x * w - n * 3 + along * 2, p - x * w * 0.5 + n * 1.6 + along, p + n * 2.4, p + x * w * 0.5 + n * 1.6 - along, p + x * w - n * 3 - along * 2], 2.2, 2.2, 5), 'root', b, hard=True)
    for z in (26, 8, -10, -28, -46, -64, -80): h = pj.ray_cast(Vector((0, 260, z)), Vector((0, -1, 0)), 260); stitch(h[0], h[1], (0, 0, 1), 'chest' if z > -16 else 'pel')
    for y, z, b in ((106, 72, 'chest'), (120, 80, 'chest'), (135, 83, 'chest'), (150, 86.5, 'neck1'), (166, 89, 'neck1'), (181, 91, 'neck2')): stitch((0, y, z), (0, -0.25, 1), (0, 1, 0.3), b, 7)
    for p, n, b in (((0, 232.5, 98), (0, 1, 0.3), 'head'), ((0, 227, 112), (0, 1, 0.5), 'head'), ((0, 219, 126), (0, 1, 0.4), 'head'), ((0, 211, 139), (0, 1, 0.4), 'head'), ((0, 206, 66), (0, 0.7, -0.7), 'neck2'), ((0, 192, 53), (0, 0.7, -0.7), 'neck1')): stitch(p, n, (0, -0.4, 1), b, 5.5 if b == 'head' else 7)

import time; T0_ = time.time(); log = lambda m: print(f'[{time.time() - T0_:.0f}s] {m}', flush=True)
VOX = float(os.environ.get('VOX', '1.5')); TRI = int(os.environ.get('TRI', '9000' if HART else '11500'))
log(f'{len(M.pieces)} soft, {len(M.hard)} hard'); M.fuse(voxel=VOX, smooth=2, factor=0.45); log(f'fused {len(M.body.data.vertices)}'); bkit.decimate(M.body, 260000)
side = lambda p: 0.0 if HART else sstep(-3.5, 3.5, p.x + 5 * fbm(p, 17))   # 0 Bloom's, 1 Wither's
def sculpt(p, n):
    r = M.region(p, 26.0); w = side(p)
    if r in ('coat', 'neck', 'ruff', 'scut'):
        s = 7.5 if r != 'ruff' else 9; g = ridged((p.x * 1.2, p.y * 0.42 + p.z * 0.2, p.z * 0.8), s, 2); d = -1.3 * sstep(1.0, 1.7, g) + 1.0 * fbm(p, 11)     # hair, lying down and back
        if w > 0.5:
            d = 0.7 * fbm(p, 9) - 0.8 * sstep(1.1, 1.7, ridged(p, 14, 2)); k = sstep(-52, -34, p.z) * sstep(32, 14, p.z) * sstep(96, 106, p.y) * sstep(156, 142, p.y) * sstep(8, 18, p.x); d -= 5.2 * k     # he is hollow behind the ribs
        return d
    if r == 'shank': return (-0.9 * sstep(0.9, 1.6, ridged((p.x * 1.6, p.y * 0.3, p.z * 1.6), 6, 2)) if w < 0.5 else 0.5 * fbm(p, 6)) if not HART else 0.3 * fbm(p, 8)
    if r == 'face': return 0.35 * fbm(p, 7) - (0.8 * sstep(1.0, 1.6, ridged(p, 10, 2)) if w > 0.5 else 0)
    if r == 'moss': return 1.6 * fbm(p, 6)
    if r == 'rib': return 0.3 * fbm(p, 5)
M.sculpt(sculpt); M.relax(1, 0.18); log('sculpted'); M.retopo(TRI); log('retopo')

H = lambda *hs: [hexc(h) for h in hs]
FAWN, FAWNL, FAWND, CREAM, CREAMD = H(0xa8764a, 0xc8986a, 0x7a4e30, 0xf2e2c2, 0xd8c096); MOSS, MOSSL, MOSSD, LEAFC = H(0x66803a, 0x98b254, 0x445a28, 0x7fa040); ASH, ASHL, ASHD, BONE, BONEL, BONED = H(0x8a8276, 0xb0a696, 0x4e4640, 0xd8ccb2, 0xf0e8d4, 0xa0927a); BARK, BARKL, BARKD = H(0x7a5a38, 0x9c7a4e, 0x523a24)
def fur(p, n):
    c = lerp(FAWN, FAWNL, sstep(-0.2, 0.3, fbm((p.x, p.y * 0.5, p.z), 15))); c = lerp(c, FAWND, 0.75 * sstep(140, 168, p.y + 8 * fbm(p, 14)) * sstep(60, 30, p.z)); return lerp(c, CREAM, sstep(0.2, -0.5, n.y) * sstep(126, 104, p.y) * sstep(14, 4, abs(p.x) - 14))
def bcoat(p, n):
    c = lerp(MOSS, MOSSL, sstep(-0.15, 0.3, fbm(p, 9))); c = lerp(c, MOSSD, 0.7 * sstep(0.05, 0.4, fbm((p.z, p.y, p.x), 17))); f = sstep(0.0, 0.34, fbm((p.x + 40, p.y, p.z), 26) + 0.4 * sstep(132, 104, p.y) - 0.25 * n.y); c = lerp(c, lerp(FAWN, FAWNL, sstep(-0.2, 0.3, fbm(p, 10))), 0.86 * f); d0, d1 = voronoi(p, 13); return lerp(c, hexc(0xf0b2c2), 0.75 * sstep(0.2, 0.15, d0) * sstep(118, 136, p.y))
def wcoat(p, n):
    c = lerp(ASH, ASHL, sstep(-0.2, 0.3, fbm((p.x, p.y * 0.5, p.z), 14))); c = lerp(c, ASHD, 0.8 * sstep(0.02, 0.3, fbm((p.z, p.x, p.y), 12))); k = sstep(-54, -36, p.z) * sstep(34, 16, p.z) * sstep(94, 104, p.y) * sstep(158, 144, p.y) * sstep(8, 16, p.x); return lerp(c, hexc(0x2c2026), 0.86 * k)
def coat(p, n): return fur(p, n) if HART else lerp(bcoat(p, n), wcoat(p, n), side(p))
def ruff(p, n): c = lerp(CREAM, CREAMD, sstep(-0.1, 0.3, fbm((p.x * 1.4, p.y * 0.4, p.z), 8))); return c if HART else lerp(lerp(c, lerp(MOSSL, hexc(0xf4c4d0), sstep(0.0, 0.2, fbm(p, 11))), 0.75), lerp(ASHL, ASHD, sstep(-0.1, 0.3, fbm((p.x * 1.4, p.y * 0.4, p.z), 7))), side(p))
def face(p, n):
    c = lerp(fur(p, n), CREAM, 0.8 * sstep(6, 1, abs(p.y - 208 + (p.z - 120) * 0.32) - 1) * sstep(122, 132, p.z)); c = lerp(c, FAWND, 0.55 * sstep(5, 1, abs(p.x)) * sstep(0.3, 0.8, n.y))
    if HART: return c
    return lerp(lerp(lerp(FAWN, FAWNL, sstep(-0.1, 0.3, fbm(p, 8))), lerp(MOSS, MOSSL, sstep(-0.1, 0.3, fbm(p, 6))), 0.85 * sstep(0.02, 0.2, fbm((p.x, p.y + 30, p.z), 14) + 0.2 * n.y)), lerp(lerp(BONE, BONEL, sstep(-0.1, 0.3, fbm(p, 9))), BONED, 0.7 * sstep(1.0, 1.5, ridged(p, 9, 2))), side(p))
def shank(p, n): c = lerp(FAWND, hexc(0x4e3020), sstep(50, 14, p.y)); return c if HART else lerp(lerp(lerp(BARK, BARKL, sstep(-0.1, 0.3, fbm((p.x * 2, p.y * 0.4, p.z * 2), 8))), MOSS, 0.7 * sstep(0.05, 0.25, fbm(p, 12))), lerp(lerp(BONE, BONED, sstep(-0.1, 0.35, fbm((p.x * 2, p.y * 0.5, p.z * 2), 8))), BONEL, 0.4), side(Vector((p.x * 0.5, p.y, p.z))))
F = lambda h, h2=None, s=14: (lambda p, n: lerp(hexc(h), hexc(h2 if h2 is not None else h), sstep(-0.2, 0.3, fbm(p, s))))
tip = lambda a, b, y0, y1: (lambda p, n: lerp(a, b, sstep(y0, y1, p.y + 10 * fbm(p, 12))))
PAL = {'coat': coat, 'neck': coat, 'ruff': ruff, 'face': face, 'jaw': lambda p, n: lerp(face(p, n), CREAM if HART else face(p, n), 0.6), 'nose': F(0x2c2020, 0x463430, 4), 'sock': F(0x1c1414), 'maw': F(0x6a2430, 0x8a3a40, 5), 'shank': shank, 'hoof': (lambda p, n: lerp(hexc(0x3a2c24), hexc(0x5c483a), sstep(4, 12, p.y))) if HART else (lambda p, n: lerp(lerp(hexc(0x4e3220), hexc(0x80582e), sstep(2, 14, p.y)), lerp(hexc(0x2c2624), hexc(0x5a5048), sstep(2, 12, p.y)), 0.0 if p.x < 0 else 1.0)),
       'scut': (lambda p, n: lerp(FAWND, CREAM, sstep(0.1, -0.3, n.z * -1 + 0.3)) if HART else coat(p, n)), 'ear': (lambda p, n: lerp(FAWN, CREAM, sstep(0.0, 0.5, n.z))) if HART else (lambda p, n: lerp(LEAFC, hexc(0xc8d88a), sstep(0.0, 0.5, n.z)) if p.x < 0 else lerp(ASHD, ASH, sstep(0.0, 0.5, n.z))),
       'antn': tip(hexc(0x8a6a48), hexc(0xe8d8b8), 250, 350), 'antb': tip(BARK, lerp(BARKL, MOSSL, 0.4), 240, 330), 'antw': lambda p, n: lerp(lerp(BONE, BONEL, sstep(-0.2, 0.3, fbm(p, 8))), hexc(0x3a302c), 0.85 * sstep(1.25, 1.6, ridged(p, 11, 2)) + 0.7 * sstep(332, 362, p.y)),
       'puff': lambda p, n: lerp(hexc(0xc85a84), hexc(0xf4a8c0), sstep(-0.5, 0.7, n.y + 0.5 * fbm(p, 4))), 'pufl': lambda p, n: lerp(hexc(0xe088a4), hexc(0xffd4de), sstep(-0.5, 0.7, n.y + 0.5 * fbm(p, 4))), 'leaf': F(0x5c8434, 0x7ea844, 9), 'leal': F(0x86ac48, 0xb0cc68, 9), 'petal': F(0xe87a9e, 0xf49ab6, 6), 'petl': F(0xfbd2dc, 0xf6b6c8, 6), 'pist': F(0xf2b838), 'vine': F(0x4e7030, 0x6c9040, 6), 'moss': lambda p, n: lerp(lerp(MOSSD, MOSS, sstep(-0.5, 0.2, n.y)), hexc(0xb4c866), sstep(0.1, 0.9, n.y + 0.4 * fbm(p, 5))),
       'rib': lambda p, n: lerp(BONE, BONEL, sstep(-0.2, 0.3, fbm(p, 6))), 'spike': tip(BONED, BONEL, 160, 190), 'tooth': F(0xf2e8cc, 0xd8c89c, 3), 'twig': F(0x5c5048, 0x7e7064, 6), 'root': F(0x5a3a22, 0x7c5634, 5)}
def detail(p, n, r, c, ao, cav): return tuple(x * (1 - 0.42 * sstep(0.02, 0.3, cav)) * (1 + 0.24 * sstep(0.03, 0.3, -cav)) for x in c) if r in ('coat', 'neck', 'ruff', 'face', 'jaw', 'shank', 'scut', 'moss', 'rib') else c
M.finish(PAL, BONES, blend=2.6, joint=12, ao_reach=40, detail=detail); log('painted and skinned')
here = os.path.dirname(os.path.abspath(__file__)); M.export(os.path.join(here, '../../public/beh_%s.json' % ('hart' if HART else 'stag')), {k: list(v) for k, v in dict(pel=PEL, che=CHE, n1=N1, n2=N2, hd=HD, jw=big(JW, 'jaw'), aL=big((-9, 231, 87), 'head'), aR=big((9, 231, 87), 'head'), eye=big((13.2, 220.5, 104), 'head'), muz=big((0, 204, 150), 'head'), tl=TL, fs=FS, fk=FK, ff=FF, ft=FT, hh=HH, hs=HS, hk=HK, hf=HF, ht=HT).items()}, unit=10)
if not HART and not os.environ.get('NOPROXY'):
    m = lambda P, e: (P[0] * e, P[1], P[2])
    M.proxies(os.path.join(here, 'out/B_GraftStag.json'), {'pel': 'Rump', 'chest': 'Body', 'neck1': 'Neck', 'neck2': 'Nape', 'head': 'Head', 'jaw': 'Jaw', 'antL': 'AntlerL', 'antR': 'AntlerR', **{a + s: b + s for a, b in (('fu', 'ArmUp'), ('fl', 'ArmLo'), ('fh', 'Hand'), ('hu', 'Thigh'), ('hm', 'Shin'), ('hl', 'Shank'), ('hh', 'Foot')) for s in 'LR'}},
        {'pel': PEL, 'chest': CHE, 'neck1': N1, 'neck2': N2, 'head': HD, 'jaw': tuple(big(JW, 'jaw')), 'antL': tuple(big((-9, 231, 87), 'head')), 'antR': tuple(big((9, 231, 87), 'head')), **{a + s: m(P, e) for a, P in (('fu', FS), ('fl', FK), ('fh', FF), ('hu', HH), ('hm', HS), ('hl', HK), ('hh', HF)) for s, e in (('L', -1), ('R', 1))}}, height=240)
