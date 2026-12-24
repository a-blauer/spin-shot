# Grandfather Toad (NOTES 457), who has the pool under the dam at Reedwick. One sculpted, painted, boned skin (rig.py); its eyes, its lids,
# the lily pad it wears and its tongue are the game's (src/boss_toad.js), which has the same joints as here.
# Bind pose: laid out like a frog in a book, arms and legs clear of the body and the mouth open, so that nothing is welded to anything.
# In centimetres, x right, y up, z ahead, the ground at 0; exported in tenths.
import bpy, bmesh, math, sys, os, random
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from mathutils import Vector, Matrix
import bkit, rig
from rig import hexc, lerp, sstep, fbm, ridged, voronoi, tube, ball, cone, strand, oball

M = rig.Model('toad'); TAU = math.tau; R = random.Random(23); HARD = []
BONES = ['hip', 'chest', 'head', 'jaw', 'sac', 'upL', 'loL', 'haL', 'upR', 'loR', 'haR', 'thL', 'shL', 'ftL', 'thR', 'shR', 'ftR']
NECK, JAW, JAW0, SAC = (0, 92, 32), (0, 84, 30), 0.5, (0, 74, 40)
SH, EL, WR, HT = (52, 70, 26), (95, 60, 22), (139, 38, 30), (176, 26, 40)
HP, KN, AN, TT = (48, 58, -52), (104, 68, -76), (150, 46, -112), (206, 26, -148)
waist = lambda p: (lambda t: {'chest': t, 'hip': 1 - t})(sstep(-36, 8, p.z))
def two(a, b, A, B, lo=0.82, hi=1.18):
    A, B = Vector(A), Vector(B); d = B - A; L2 = d.length_squared
    return lambda p: (lambda t: {a: 1 - t, b: t})(sstep(lo, hi, (p - A).dot(d) / L2))
def rope(pts, r, region, bone, prio=0, hard=False): return M.add(tube(pts, r), region, bone, prio=prio, hard=hard)
def jw(p):   # a point of the jaw, shut, as it stands open in the bind
    y, z = p[1] - JAW[1], p[2] - JAW[2]; c, s = math.cos(JAW0), math.sin(JAW0); return Vector((p[0], JAW[1] + y * c - z * s, JAW[2] + y * s + z * c))
def press(ob, y0, k, above=False):   # what is past y0 is pressed flat
    return bkit.deform(ob, lambda v: Vector((v.x, y0 + (v.y - y0) * k, v.z)) if (v.y > y0) == above else v)

# ---- the trunk: a sack of a body, more belly than back
T0 = [ball((0, 54, -50), (66, 45, 48)), ball((0, 60, -16), (82, 54, 56)), ball((0, 63, 6), (74, 50, 44)), ball((0, 98, -24), (52, 28, 50))]
for o in T0: M.add(o, 'hide', waist)
pj = bkit.projector(*[bpy.data.objects[o.name] for o in T0])
def on(d, c=(0, 66, -20), lift=0.0):   # where the body's surface is, out from its middle along d
    d = Vector(d).normalized(); c = Vector(c); h = pj.ray_cast(c + d * 220, -d, 220); return (h[0] + d * lift, h[1]) if h[0] is not None else (c + d * 60, d)
for e in (-1, 1):
    rope([(e * 44, 118, 10), (e * 58, 110, -16), (e * 60, 92, -48), (e * 44, 72, -82)], [9, 10, 9, 5], 'hide', waist)          # the fold down either side of the back
    for k in range(3): y = 62 - k * 17; rope([(e * (62 - k * 3), y + 6, 30), (e * (83 - k * 7), y - 6, 2), (e * (80 - k * 8), y - 12, -34), (e * (52 - k * 4), y - 10, -72)], [6, 10.5, 10, 6], 'belly' if k > 0 else 'hide', waist)   # rolls of him
    M.add(ball((e * 48, 113, 0), (18, 13, 34), rot=(0.12, e * 0.2, e * 0.3)), 'gland', 'chest')
for k in range(4): rope([(-60 + k * 6, 44 - k * 9, 30 - k * 4), (0, 34 - k * 9, 50 - k * 9), (60 - k * 6, 44 - k * 9, 30 - k * 4)], [6, 9, 6], 'belly', 'chest')

# ---- the head: nearly all of it is mouth
rim = lambda a, y, r=1.0: (64 * r * math.sin(a), y, 42 + 68 * r * math.cos(a))
M.add(press(ball((0, 103, 44), (65, 31, 56)), 92, 0.1), 'hide', 'head'); M.add(press(ball((0, 99, 66), (53, 22, 42)), 92, 0.1), 'hide', 'head')
M.add(ball((0, 90, 46), (54, 4, 52)), 'maw', 'head')
AR = [i / 12 * 3.5 - 1.75 for i in range(13)]; corner = lambda b: (lambda p: (lambda t: {b: t, 'chest': 1 - t})(sstep(22, 44, p.z)))
rope([rim(a, 90 + 2.6 * math.cos(a * 2)) for a in AR], [4] + [6.4] * 11 + [4], 'lip', corner('head'), 1)
for e in (-1, 1):
    M.add(ball((e * 38, 119, 40), (23, 20, 25)), 'hide', 'head'); rope([(e * 14, 124, 58), (e * 34, 140, 50), (e * 56, 134, 38), (e * 62, 120, 28)], [5, 8, 7.5, 5], 'hide', 'head')          # the knuckle the eye sits on, and its brow
    M.add(ball((e * 43, 127, 47), (15.5, 15, 15.5)), 'sock', 'head')
    M.add(ball((e * 13, 112, 97), (6.5, 5, 7)), 'hide', 'head'); M.add(ball((e * 14.5, 114.5, 101.5), (2.8, 2.2, 2.4)), 'sock', 'head')
    rope([(e * 12, 112, 92), (e * 20, 120, 72), (e * 22, 124, 52)], [4, 5, 4], 'hide', 'head')
# the jaw, and what hangs under it
def J(ob): ob.matrix_world = Matrix.Translation(Vector(JAW)) @ Matrix.Rotation(JAW0, 4, 'X') @ Matrix.Translation(-Vector(JAW)) @ ob.matrix_world; return bkit.bake_world(ob)
M.add(J(press(ball((0, 80, 46), (62, 19, 58)), 84, 0.1, above=True)), 'throat', corner('jaw')); M.add(J(ball((0, 85, 46), (53, 4, 50))), 'maw', 'jaw'); M.add(J(ball((0, 89, 48), (21, 7, 36))), 'tong', 'jaw')
rope([jw(rim(a, 84 + 2 * math.cos(a * 2), 0.985)) for a in AR], [4] + [6.6] * 11 + [4], 'lip', corner('jaw'), 1)
M.add(J(ball((0, 61, 56), (43, 20, 37))), 'sac', lambda p: {'sac': 1.0}, prio=1)
for k in range(3): rope([jw((-46 + k * 7, 66 - k * 5, 34 + k * 3)), jw((0, 56 - k * 5, 52 + k * 13)), jw((46 - k * 7, 66 - k * 5, 34 + k * 3))], [3, 5.5, 3], 'sac', 'sac', 1)

# ---- the limbs
def seg(A, B, r, reg, bone, prio=1): A, B = Vector(A), Vector(B); D = B - A; rope([A - D * 0.05, A.lerp(B, 0.33), A.lerp(B, 0.68), B + D * 0.04], r, reg, bone, prio)
def axes(a, b, up): Y0 = Vector(up); Z = (Vector(b) - Vector(a)).normalized(); Y = (Y0 - Z * Y0.dot(Z)).normalized(); return Y.cross(Z), Y, Z
def side(e, s):
    X = lambda p: Vector((p[0] * e, p[1], p[2])); up, lo, ha, th, sh, ft = [b + s for b in ('up', 'lo', 'ha', 'th', 'sh', 'ft')]; a, b, c, d = map(X, (SH, EL, WR, HT))
    M.add(ball(a + Vector((e * -4, 0, -2)), (27, 27, 26)), 'hide', lambda p: {'chest': 0.55, up: 0.45}, prio=1)
    seg(a, b, [22, 22, 19, 15], 'up', two(up, lo, a, b)); M.add(ball(b, (16.5, 16, 16)), 'up', lambda p: {up: 0.5, lo: 0.5}, prio=1); seg(b, c, [16, 19.5, 17, 11.5], 'lo', two(lo, ha, b, c))
    x, y, z = axes(c, d, (0, 1, 0)); M.add(oball(c + z * 6, x, y, z, (14.5, 9.5, 16)), 'lo', ha, prio=2)
    for i, (q, L) in enumerate(((-0.62, 33), (-0.2, 41), (0.22, 42), (0.68, 34))): f = z * math.cos(q) + x * math.sin(q); rope([c + z * 6 + f * 8, c + z * 5 + f * (L * 0.62) + y * 2.6, c + z * 5 + f * L - y * 1.5], [7.6, 6.2, 5.2], 'toe', ha, 2); M.add(oball(c + z * 5 + f * (L + 2) - y * 2, f.cross(y), y, f, (7, 5, 8)), 'toe', ha, prio=2)
    a, b, c, d = map(X, (HP, KN, AN, TT))
    M.add(ball(a + Vector((e * -6, 2, 4)), (34, 33, 36)), 'hide', lambda p: {'hip': 0.55, th: 0.45}, prio=1); seg(a, b, [31, 34, 28, 19], 'th', two(th, sh, a, b)); M.add(ball(b, (20, 19, 20)), 'th', lambda p: {th: 0.5, sh: 0.5}, prio=1)
    seg(b, c, [20, 24, 18, 11.5], 'sh', two(sh, ft, b, c)); x, y, z = axes(c, d, (0, 1, 0)); M.add(oball(c - z * 1, x, y, z, (12.5, 11, 14)), 'sh', ft, prio=2); rope([c, c + z * 14, c + z * 24], [11, 12.5, 12], 'sh', ft, 2); tips = []
    for i, (q, L) in enumerate(((-0.62, 40), (-0.32, 54), (-0.02, 63), (0.28, 57), (0.6, 42))): f = z * math.cos(q) + x * math.sin(q); o = c + z * 14; rope([o + f * 4, o + f * (L * 0.6) + y * 3, o + f * L - y * 1], [7, 5.6, 4.4], 'toe', ft, 2); M.add(oball(o + f * (L + 1.5) - y * 1.4, f.cross(y), y, f, (5.8, 4.4, 7)), 'toe', ft, prio=2); tips.append(o + f * (L - 1))
    M.add(rig.fan(c + z * 12, [t + y * 0.2 for t in tips], t=2.2, steps=4), 'web', ft, hard=True)
side(-1, 'L'); side(1, 'R')

# ---- warts, all over the back of him: close along the glands and the folds, smaller toward the edges
W = []
for i in range(1500):
    a, h = R.uniform(0, TAU), R.uniform(0.02, 1); d = Vector((math.cos(a) * math.sqrt(1 - h * h), h, math.sin(a) * math.sqrt(1 - h * h))); p, n = on(d)
    if p.z > 34 and p.y > 80: continue
    r = R.uniform(2.6, 5.4) * (1.35 if abs(abs(p.x) - 52) < 13 else 1) * (0.7 + 0.5 * h)
    if all((p - q).length > (r + t) * 1.75 for q, t in W): W.append((p, r)); M.add(ball(p + n * r * 0.1, (r, r * 0.86, r)), 'wart', waist)
    if len(W) >= 92: break
for e in (-1, 1):
    for x, y, z, r in ((18, 131, 66, 3.6), (30, 128, 74, 3), (8, 131, 50, 4.2), (24, 137, 34, 3.4), (46, 108, 80, 3.4), (56, 104, 62, 3.6), (38, 112, 88, 2.6), (60, 112, 40, 3.2)): M.add(ball((e * x, y - 3, z), (r, r * 0.85, r)), 'wart', 'head')
    for A, B, bone, L in ((SH, EL, 'up', ((0.3, 17, 0.2), (0.62, 15.5, -0.5), (0.85, 13, 0.5))), (EL, WR, 'lo', ((0.25, 15, -0.3), (0.5, 14, 0.5), (0.72, 11, -0.4))), (HP, KN, 'th', ((0.25, 27, 0.3), (0.45, 27, -0.5), (0.6, 24, 0.5), (0.78, 19, -0.2))), (KN, AN, 'sh', ((0.2, 18, 0.3), (0.42, 18, -0.4), (0.66, 13, 0.3)))):
        a, b = Vector((A[0] * e, A[1], A[2])), Vector((B[0] * e, B[1], B[2])); x, y, z = axes(a, b, (0, 1, 0))
        for t, r, q in L: M.add(ball(a.lerp(b, t) + (y * math.cos(q) + x * math.sin(q)) * r, (3.8, 3.4, 3.8)), 'wart', bone + ('L' if e < 0 else 'R'), prio=1)

# ---- what grows on him
def align(ob, c, up): ob.matrix_world = Matrix.Translation(Vector(c)) @ Vector((0, 1, 0)).rotation_difference(Vector(up).normalized()).to_matrix().to_4x4() @ ob.matrix_world; return bkit.bake_world(ob)
def stool(c, up, h, r, bone, dome=0.62):
    up = Vector(up).normalized(); c = Vector(c); M.add(tube([c - up * 6, c + up * h * 0.5, c + up * h], [r * 0.3, r * 0.22, r * 0.24]), 'stem', bone, hard=False)
    pr = [(0, dome * r), (r * 0.34, dome * r * 0.95), (r * 0.66, dome * r * 0.76), (r * 0.9, dome * r * 0.42), (r, dome * r * 0.08), (r * 0.98, -r * 0.05), (r * 0.8, -r * 0.02), (r * 0.24, r * 0.1), (0, r * 0.1)]
    M.add(align(bkit.lathe(pr, seg=20 if r > 16 else 14), c + up * h, up), 'cap', bone, hard=True)
    x = up.orthogonal().normalized(); y = up.cross(x); n = 7 if r > 16 else 4
    for i in range(n):
        a = i * 2.4 + r; q = 0.0 if i == 0 else 0.42 + 0.36 * ((i * 7) % 3) / 2; hh = dome * r * (1 - q * q * 0.86); s = r * (0.17 if i % 2 else 0.12); o = (x * math.cos(a) + y * math.sin(a)); nn = (up + o * q * 1.1).normalized()
        M.add(oball(c + up * (h + hh) + o * q * r, nn.orthogonal(), nn.cross(nn.orthogonal()), nn, (s, s, s * 0.42), seg=8), 'spot', bone, hard=True)
for (x, z), h, r, k in (((-4, -34), 26, 31, 'hip'), ((-27, -16), 17, 21, 'chest'), ((22, -20), 20, 24, 'chest'), ((20, -56), 15, 19, 'hip'), ((-24, -58), 14, 16, 'hip'), ((2, -6), 11, 13, 'chest'), ((-44, -36), 10, 11, 'hip'), ((40, -42), 10, 12, 'hip')):
    h0 = pj.ray_cast(Vector((x, 260, z)), Vector((0, -1, 0)), 260); stool(h0[0], (h0[1] * 0.6 + Vector((0, 1, 0))), h, r, k)
def blade(P, r):   # a leaf of sedge: three-sided, bent once
    P = [Vector(p) for p in P]; bm = bmesh.new(); d = (P[1] - P[0]).normalized(); u = d.orthogonal().normalized(); w = d.cross(u); K = [(u * math.cos(a) + w * math.sin(a)) for a in (0, 2.094, 4.189)]
    A = [bm.verts.new(P[0] + k * r) for k in K]; B = [bm.verts.new(P[1] + k * r * 0.8) for k in K]; t = bm.verts.new(P[2])
    for i in range(3): j = (i + 1) % 3; bm.faces.new((A[i], A[j], B[j])); bm.faces.new((A[i], B[j], B[i])); bm.faces.new((B[i], B[j], t))
    return bkit._obj('blade', bm)
for i in range(38):
    x, z = R.uniform(-46, 46), R.uniform(-78, 10); h0 = pj.ray_cast(Vector((x, 260, z)), Vector((0, -1, 0)), 260)
    if h0[0] is None or h0[0].y < 84: continue
    L = R.uniform(18, 40); d = Vector((x * 0.012 + R.uniform(-0.2, 0.2), 1, R.uniform(-0.35, 0.1))).normalized(); q = h0[0]; M.add(blade([q - d * 3, q + d * L * 0.5, q + d * L + Vector((x * 0.1, -L * 0.12, -L * 0.2))], 1.7), 'blade', 'chest' if z > -20 else 'hip', hard=True)
for i, (a, y, r) in enumerate(((0.35, 74, 15), (0.1, 60, 12), (2.85, 70, 15), (3.1, 56, 11), (-0.25, 82, 11), (3.4, 84, 12))):
    d = Vector((math.cos(a), 0, math.sin(a) - 0.25)).normalized(); p, n = on(d, c=(0, y, -34)); u = Vector((0, 1, 0)); M.add(oball(p + d * r * 0.35, d.cross(u), u, d, (r, r * 0.26, r * 0.86), e=0.95, seg=14), 'shelf', waist, hard=True)

# ---- what people have lost to him: a net rope with its floats and a pair of bells over one shoulder, a hook and its line in his lip, two harpoons
L = []
for i in range(23):
    t = i / 22; a = -0.5 + t * (math.pi + 1.0); d = Vector((math.cos(a), math.sin(a) * 1.02 + 0.06, 0)); c = Vector((0, 62, 22 - 58 * t)); p, n = on(d, c=c, lift=2.2); L.append(p)
M.add(strand(L, 2.7, 2.7, 7), 'rope', waist, hard=True)
for i in (3, 6, 9, 12, 15, 18, 20):
    p = L[i]; d = (p - Vector((0, 62, p.z))).normalized(); f = i % 9 == 0
    if f: M.add(align(bkit.lathe([(0, 9), (3, 8.6), (5, 3), (7.6, -5), (9, -8), (7.6, -8), (0, -4)], seg=14), p + d * 7 + Vector((0, -7, 0)), (0, 1, 0)), 'brass', waist, hard=True); M.add(ball(p + d * 7 + Vector((0, -15, 0)), (2.8, 2.8, 2.8), seg=8), 'iron', waist, hard=True)
    else: M.add(ball(p + d * 6.5, (8.4, 8.4, 8.4), seg=14), 'float', waist, hard=True)
hk = Vector(rim(0.86, 92)); o = Vector((math.sin(0.86), 0, math.cos(0.86))); M.add(strand([hk - o * 5 + Vector((0, -9, 0)), hk + o * 5 + Vector((0, -13, 0)), hk + o * 12 + Vector((0, -4, 0)), hk + o * 11 + Vector((0, 10, 0)), hk + o * 5 + Vector((0, 20, 0))], 1.9, 1.7, 7), 'iron', 'head', hard=True)
q = hk + o * 5 + Vector((0, 20, 0)); M.add(strand([q, q + o * 9 + Vector((3, -4, 0)), q + o * 13 + Vector((4, -26, -2)), q + o * 12 + Vector((4, -44, -3))], 0.8, 0.8, 5), 'rope', 'head', hard=True); M.add(ball(q + o * 12 + Vector((4, -51, -3)), (7, 8.4, 7), seg=12), 'float', 'head', hard=True)
for x, z, d in ((-30, -44, (-0.42, 1, -0.5)), (34, -34, (0.5, 1, -0.75))):
    h0 = pj.ray_cast(Vector((x, 260, z)), Vector((0, -1, 0)), 260); d = Vector(d).normalized(); q = h0[0]; M.add(strand([q - d * 7, q + d * 34, q + d * 74], 2.1, 1.7, 6), 'pole', 'hip', hard=True); M.add(strand([q + d * 60, q + d * 58 + Vector((4, -10, 3)), q + d * 60 + Vector((2, -24, 5))], 3, 0.6, 5), 'rag', 'hip', hard=True)

import time; T0_ = time.time(); log = lambda m: print(f'[{time.time() - T0_:.0f}s] {m}', flush=True)
VOX = float(os.environ.get('VOX', '1.7')); TRI = int(os.environ.get('TRI', '14500'))
log(f'{len(M.pieces)} soft, {len(M.hard)} hard'); M.fuse(voxel=VOX, smooth=2, factor=0.45); log(f'fused {len(M.body.data.vertices)}'); bkit.decimate(M.body, 260000)
def sculpt(p, n):
    r = M.region(p, 26.0)
    if r in ('maw', 'tong'): return 0.35 * fbm(p, 9)
    if r in ('sac', 'throat', 'belly'): return -0.9 * sstep(1.0, 1.6, ridged((p.x * 0.45, p.y * 1.4, p.z), 15, 2)) + 0.4 * fbm(p, 12)
    if r in ('hide', 'gland', 'up', 'lo', 'th', 'sh'): return -0.8 * sstep(1.05, 1.7, ridged(p, 17, 3)) + 0.9 * fbm(p, 9)
    if r == 'lip': return 0.4 * fbm(p, 8)
M.sculpt(sculpt); M.relax(1, 0.2); log('sculpted'); M.retopo(TRI); log('retopo')

HIDE, HIDEL, HIDED, RING, BELLY, BELLYD, SPK, GLAND, WART, WARTL, LIP, MAW, TONG, SACC, MOSS, MOSSL = [hexc(h) for h in (0x7a8636, 0x9fa44c, 0x46542a, 0xc2bc72, 0xe8d49c, 0xc4ac70, 0x7a6a40, 0xb4793a, 0xc86a34, 0xf0b468, 0xb7a65c, 0x7a2030, 0xd8606a, 0xf2c878, 0x55782c, 0x86a03e)]
def blot(p, s=47.0):   # blotches with a pale edge: how dark, how pale
    d0, d1 = voronoi((p.x + 6 * fbm(p, 20), p.y * 1.1, p.z + 6 * fbm((p.z, p.x, p.y), 20)), s); q = d0 + 0.10 * fbm(p, 13); return sstep(0.50, 0.42, q), sstep(0.62, 0.55, q) * sstep(0.42, 0.5, q)
def hide(p, n):
    c = lerp(HIDE, HIDEL, sstep(-0.2, 0.35, fbm(p, 34))); k, e = blot(p); c = lerp(c, RING, 0.6 * e); c = lerp(c, HIDED, 0.86 * k)
    mo = sstep(0.55, 0.9, n.y) * sstep(96, 112, p.y) * sstep(30, 8, p.z) * sstep(-0.12, 0.12, fbm(p, 24)); c = lerp(c, lerp(MOSS, MOSSL, sstep(-0.1, 0.2, fbm(p, 8))), 0.9 * mo)
    t = sstep(52, 34, p.y - 9 * fbm(p, 20)) * sstep(0.4, -0.1, n.y); return lerp(c, belly(p, n), t)
def belly(p, n): c = lerp(BELLY, BELLYD, sstep(-0.1, 0.3, fbm(p, 20))); return lerp(c, SPK, 0.55 * sstep(0.2, 0.32, fbm((p.x + 90, p.y, p.z), 7)))
def limb(A, B):
    A, B = Vector(A), Vector(B); D = B - A
    def fn(p, n):
        q = Vector((abs(p.x), p.y, p.z)); t = (q - A).dot(D) / D.length_squared; c = lerp(HIDE, HIDEL, sstep(-0.2, 0.35, fbm(p, 26))); s = math.sin(t * TAU * 1.6 + 0.8 + 0.9 * fbm(p, 16)); c = lerp(c, RING, 0.6 * sstep(0.1, 0.25, s) * sstep(0.55, 0.35, s)); c = lerp(c, HIDED, 0.88 * sstep(0.32, 0.46, s))
        return lerp(c, belly(p, n), sstep(-0.25, -0.7, n.y))
    return fn
def capc(p, n): return lerp(hexc(0xb8402a), hexc(0xd86a34), sstep(-0.2, 0.3, fbm(p, 12))) if n.y > -0.25 else lerp(hexc(0xeadcb8), hexc(0xb89a6c), sstep(-0.1, 0.1, math.sin(math.atan2(p.z, p.x) * 60)))
def floatc(p, n): return hexc(0xc83a2e) if n.y > 0.12 else hexc(0xe9ddc4) if n.y < -0.02 else hexc(0x3a2c22)
F = lambda h, h2=None, s=14: (lambda p, n: lerp(hexc(h), hexc(h2 if h2 is not None else h), sstep(-0.2, 0.3, fbm(p, s))))
PAL = {'hide': hide, 'belly': belly, 'gland': lambda p, n: lerp(lerp(GLAND, WARTL, sstep(0.0, 0.4, fbm(p, 9))), HIDED, 0.5 * sstep(0.1, 0.3, fbm((p.x, p.y + 50, p.z), 7))), 'wart': lambda p, n: lerp(WART, WARTL, sstep(0.55, 0.95, n.y)), 'lip': lambda p, n: lerp(LIP, HIDED, sstep(0.3, 0.5, math.sin(math.atan2(p.x, p.z - 42) * 11 + fbm(p, 12)))),
       'maw': lambda p, n: lerp(MAW, hexc(0x4a1220), sstep(70, 44, p.z)), 'tong': lambda p, n: lerp(TONG, hexc(0xb84452), sstep(-0.1, 0.3, fbm(p, 7))), 'throat': lambda p, n: lerp(belly(p, n), hide(p, n), sstep(0.0, 0.5, n.y) * 0.0), 'sac': lambda p, n: lerp(SACC, hexc(0xd89a4c), sstep(-0.1, 0.35, fbm(p, 12))), 'sock': F(0x2a2412),
       'up': limb(SH, EL), 'lo': limb(EL, WR), 'th': limb(HP, KN), 'sh': limb(KN, AN), 'toe': lambda p, n: lerp(HIDEL, hexc(0xc89a4a), 0.55), 'web': F(0xb88a48, 0x9a7038, 9), 'stem': F(0xe0d0a8, 0xc4ae7e, 6), 'cap': capc, 'spot': F(0xf4e8cc), 'blade': lambda p, n: lerp(hexc(0x557a2e), hexc(0x9cb24a), sstep(108, 150, p.y)), 'shelf': lambda p, n: hexc(0xe6d2a4) if n.y < -0.3 else lerp(hexc(0xc88a44), hexc(0x8c5426), sstep(-0.1, 0.3, fbm(p, 6))),
       'rope': F(0xa88a5c, 0x7c6440, 3), 'float': floatc, 'brass': F(0xd8a840, 0xa87a28, 5), 'iron': F(0x6a5a50, 0x8a5a3a, 4), 'pole': F(0x8a6a44, 0x6a4e30, 8), 'rag': F(0x9c3a30)}
def detail(p, n, r, c, ao, cav): return tuple(x * (1 - 0.4 * sstep(0.02, 0.3, cav)) * (1 + 0.2 * sstep(0.03, 0.3, -cav)) for x in c) if r in ('hide', 'belly', 'gland', 'lip', 'throat', 'sac', 'up', 'lo', 'th', 'sh') else c
M.finish(PAL, BONES, blend=3.2, joint=13, ao_reach=44, detail=detail); log('painted and skinned')
here = os.path.dirname(os.path.abspath(__file__)); M.export(os.path.join(here, '../../public/beh_toad.json'), {k: list(v) for k, v in dict(neck=NECK, jaw=JAW, sac=SAC, sh=SH, el=EL, wr=WR, ht=HT, hp=HP, kn=KN, an=AN, tt=TT).items()}, unit=10)
if not os.environ.get('NOPROXY'): M.proxies(os.path.join(here, 'out/B_OldToad.json'), {'hip': 'Rump', 'chest': 'Body', 'head': 'Head', 'jaw': 'Jaw', 'sac': 'Throat', 'upL': 'ArmUpL', 'loL': 'ArmLoL', 'haL': 'HandL', 'upR': 'ArmUpR', 'loR': 'ArmLoR', 'haR': 'HandR', 'thL': 'ThighL', 'shL': 'ShinL', 'ftL': 'FootL', 'thR': 'ThighR', 'shR': 'ShinR', 'ftR': 'FootR'},
    {'hip': HP[0] * 0 and HP or (0, 58, -52), 'chest': (0, 66, 0), 'head': NECK, 'jaw': JAW, 'sac': SAC, **{b + s: tuple(v * (e if k == 0 else 1) for k, v in enumerate(P)) for b, P in (('up', SH), ('lo', EL), ('ha', WR), ('th', HP), ('sh', KN), ('ft', AN)) for s, e in (('L', -1), ('R', 1))}}, height=150)
