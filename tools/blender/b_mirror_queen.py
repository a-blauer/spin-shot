# The Mirror Queen (boss, reflect; resculpted, NOTES 365): tall, still and cold under a wide parasol of a cap polished like
# a shield, a tall spike at its crown and a rim of hanging glass drops. A gown of pale knife-pleated gills falls from a tight
# laced bodice and trails behind her; a high fanned collar stands round a long narrow white face with half-shut lit eyes
# and a thin smile. Her arms are long and jointed like a dancer's, gloved in dark root, the fingers longer still.
import sys, os, math, random
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from cloth import *
from bkit import _obj
reset(); parts = []; rg = random.Random(6)
W0, W1, W2 = mix(FLESH(0.94), C(0xb8b4c0), 0.14), mix(FLESH(0.6), C(0x5a5262), 0.4), FLESH(1.05); FACE_ = bark(mix(FLESH(1.0), C(0xc8c4d0), 0.1), mix(FLESH(0.7), C(0x6a6272), 0.3), FLESH(1.06), f=(0.06, 0.06, 0.06), seed=241); GL = bark(C(0x3a2a34), C(0x1e141c), C(0x56404e), f=(0.14, 0.03, 0.14), seed=242); CLAW = flat(mix(CAP(0.8), FLESH(0.6), 0.4)); COLS = (W0, W1, W2, mix(FLESH(0.5), C(0x4a4252), 0.5))
BODY = Part('Body', [0, 56, 0])
o, p = gown([(11.5, 124), (17, 114), (23, 98), (31, 74), (40, 46), (50, 20), (55, 9)], 120, 0.6, 9, k=20, deep=0.1, lean=-9, cols=COLS); BODY.add(o, p, 2100); pj = projector(o)
o, p = gown([(12, 126), (19, 116), (25, 104), (29, 92)], 96, 2.2, 18, k=16, deep=0.12, lean=-2, cols=(mix(CAP(0.7), C(0x2a1420), 0.35), mix(CAP(0.35), C(0x140a12), 0.65), mix(CAP(0.95), FLESH(0.6), 0.2), mix(CAP(0.5), C(0x140a12), 0.5))); BODY.add(o, p, 760)
K = Clay(0.85)
def bod(m, n): return mix(FLESH(0.9), C(0xc8c4d0), 0.1) if m.y > 161 else GL(m, n)
K.limb([(0, 118, 0), (0, 128, 1), (0, 142, 0), (0, 154, -1), (0, 162, 0)], [11, 9.2, 11.4, 12, 8], bod, k=0, wide=(1.1, 1, 0.84)); K.egg((0, 158, 0), (18, 5, 7.6), bod, k=5); K.limb([(0, 160, 0), (0, 172, 1), (0, 184, 3)], [6, 4.4, 4.8], bod, k=3)
for s in (-1, 1): K.egg((s * 5.4, 149, 7), (6, 5.6, 4.4), GL, k=3); K.limb([(s * 15, 160, 1), (s * 3, 161.5, 6)], [1.6, 1.4], bod, k=1.4)
b, bp = K.build(1000, 'bodice'); BODY.add(b, bp); pb = projector(b)
for i in range(6): y = 126 + i * 4.6; BODY.add(ribbon(pb, [(-4.4, y, 30), (0, y + 2.4, 30), (4.4, y, 30)], 1.3, lambda p: (0, 0, 1), lift=0.4, taper=False), flat(GLOW(0.9)))
N = 23; bm = bmesh.new(); pts = []                                             # the collar: a fan of pleats standing round the neck
for j in range(N): a = math.radians(-218 + 256 * j / (N - 1)); f = 1 + 0.16 * (j % 2); up = 0.5 - 0.5 * math.sin(a); pts.append([bm.verts.new((math.cos(a) * r * f, y0 + (4 * up if r > 8 else 0) + dy, math.sin(a) * r * f)) for r, y0, dy in ((8, 160, 0), (13, 168, 4 * up), (21, 176, 14 * up + 3 * (j % 2)))])
for A_, B_ in zip(pts, pts[1:]):
    for q in range(2): bm.faces.new((A_[q], B_[q], B_[q + 1], A_[q + 1]))
bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bmesh.ops.solidify(bm, geom=bm.faces[:], thickness=0.8); BODY.add(_obj('collar', bm), lambda m, n: mix(W0, mix(CAP(0.9), FLESH(0.6), 0.3), max(0, min(1, (math.hypot(m.x, m.z) - 14) / 8))))
for a, y in ((1.0, 60), (2.0, 44), (1.5, 30), (4.0, 56), (5.2, 40), (0.2, 50), (3.1, 34)): d = Vector((math.cos(a), 0, math.sin(a))); h = pj.ray_cast(Vector((0, y, -4)) + d * 90, -d, 90); (h[0] is not None) and BODY.add(blob(tuple(h[0]), (2, 3, 2), seg=6, name='gem'), flat(GLOW(1)), 14)
rot_patch(BODY.add, pj, (30, 40, 30), (0.7, 0, 0.7), 9, 5); parts.append(BODY)
for s in (-1, 1): parts.append(leg(s, (12, 50, 0), (13, 28, 4), (13, 9, -2), 6, GL, toes=3, foot=14, toe=12, toe_r=2.4, spread=6, claw=CLAW, tris=340, pivot=(12, 56, 0)))
for s in (-1, 1):
    A = arm(s, (16, 158, 0), (52, 134, 4), (84, 142, 24), 5.4, GL, fingers=4, flen=34, fr=1.5, claw=CLAW, tris=1000, voxel=0.85, aim=(0.72, 0.1, 0.68), curl=(0.1, -0.5, 0.1), fan=0.42, thick=(1.1, 0.86, 0.72, 0.66, 0.74, 0.58, 0.44), palm=1.25, pivot=(15, 172, 2)); pa = projector(A.main)
    A.add(lathe([(8.4, 6), (10, 1), (13.5, -5), (12.4, -5.6), (7, 0)], seg=22, name='puff'), lambda m, n: W2 if n.y > 0 else W1); A.pieces[-1][0].matrix_world = Matrix.Translation(Vector((s * 20, 157, 0))) @ Matrix.Rotation(s * 0.9, 4, 'Z'); bake_world(A.pieces[-1][0])
    for t in (0.35, 0.6): c = Vector((s * (52 + 32 * t), 134 + 8 * t, 4 + 20 * t)); A.add(lathe([(4.4, 1), (5.2, 0.8), (5.2, -0.8), (4.4, -1), (4.4, 1)], seg=12, name='bangle'), flat(mix(CAP(0.9), FLESH(0.7), 0.4))); A.pieces[-1][0].matrix_world = Matrix.Translation(c) @ Vector((0, 1, 0)).rotation_difference(Vector((s * 32, 8, 20)).normalized()).to_matrix().to_4x4(); bake_world(A.pieces[-1][0])
    parts.append(A)
HEAD = Part('Head', [0, 180, 2])
def ex(K, zf):
    for s in (-1, 1): K.limb([(s * 8.6, 196, 10), (s * 6, 187.5, 13), (s * 2, 183.6, 15)], [2.2, 2.0, 1.6], FACE_, k=2)
pf = face(HEAD, (0, 196, 5), 10, 16, 10.5, FACE_, eye=(4.4, 1.6, 3.5), mouth=(5, 1.3, -8.2), teeth=(0, 1), brow=0.7, sad=-0.25, nose=0.9, jaw=0.5, cheek=1.0, neck=[([(0, 176, 2), (0, 186, 4)], [5, 6])], extra=ex, tris=1300, voxel=0.65)
HEAD.add(ribbon(pf, [(-6.4, 189.6, 30), (-3, 187.6, 30), (0, 187.1, 30), (3, 187.6, 30), (6.4, 189.6, 30)], 1.3, lambda p: (0, 0, 1), lift=0.35, taper=False), flat(mix(CAP(0.8), C(0x1a0a10), 0.4)))
for s in (-1, 1): HEAD.add(ribbon(pf, [(s * 1.6, 202.4, 30), (s * 4.6, 204.4, 30), (s * 9, 205, 30)], 1.2, lambda p: (0, 0, 1), lift=0.5), flat(C(0x2a1c26))); HEAD.add(ribbon(pf, [(s * 4.4, 194, 30), (s * 4.6, 190, 30), (s * 4.2, 185, 30)], 0.9, lambda p: (0, 0, 1), lift=0.4), flat(GLOW(0.9)))
HEAD.add(lathe([(0, 214), (8, 212.6), (11.6, 207), (11.8, 201), (10.6, 201)], c=(0, 0, 3.4), seg=20, name='hair'), flat(C(0x2a1c26)), 130)
def cap3(m, n):
    r = math.hypot(m.x, m.z - 2); a = math.atan2(m.z - 2, m.x)
    if n.y < -0.2: return mix(FLESH(0.9), C(0x5a4a5a), 0.55 if math.sin(a * 40) > 0 else 0.12)
    p = CAP(1); k = 0.5 + 0.5 * math.cos(3 * (a - 0.9)); p = mix(p, FLESH(1.1), 0.62 * max(0, k - 0.62) / 0.38 * (1 if 18 < r < 84 else 0.3)); return mix(p, C(0x1a0a10), 0.45 if r > 88 else 0.24 if int(r / 11) % 2 else 0)     # light lying on it in shafts, as on a shield
cap = lathe([(0, 232), (10, 230), (22, 224.5), (40, 220), (62, 217), (82, 213), (96, 206.5), (97, 204.6), (92, 206), (70, 210.4), (40, 212.6), (12, 212), (0, 212)], c=(0, 0, 2), seg=64, name='cap'); deform(cap, lambda v: Vector((v.x, v.y - 2.4 * (0.5 + 0.5 * math.cos(math.atan2(v.z - 2, v.x) * 16)) * max(0, (math.hypot(v.x, v.z - 2) - 60) / 36), v.z))); HEAD.add(cap, cap3, 2000)
HEAD.add(lathe([(0, 272), (1.4, 262), (3, 250), (4.6, 240), (7.6, 233), (11, 229), (0, 228)], c=(0, 0, 2), seg=12, name='spike'), flat(mix(CAP(1), FLESH(1), 0.35)), 90); HEAD.add(lathe([(0, 251), (4, 249), (5.6, 246), (4, 243), (0, 241.6)], c=(0, 0, 2), seg=10, name='bead'), flat(GLOW(1)), 40)
for i in range(32):
    a = 2 * math.pi * i / 32; r = 94.6; L = 7 + (i % 4 == 0) * 9 + (i % 2) * 3; y = 206.5 - 2.4 * (0.5 + 0.5 * math.cos(a * 16)); c = Vector((math.cos(a) * r, y - L, 2 + math.sin(a) * r)); HEAD.add(skin([(c.x, y + 1.5, c.z), (c.x, y - L * 0.5, c.z), tuple(c)], [0.6, 0.5, 0.5], sub=0, name='thread'), flat(C(0x2a1c26)), 10); HEAD.add(lathe([(0, 4), (1.7, 0.6), (0, -2.6)], c=tuple(c), seg=5, name='drop'), flat(GLOW(1) if i % 4 == 0 else mix(FLESH(1), CAP(0.5), 0.3)))
parts.append(HEAD); export('B_MirrorQueen', parts, out_path('B_MirrorQueen'), height=250)
