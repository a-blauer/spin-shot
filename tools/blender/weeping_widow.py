# Weeping Widow (NOTES 152, resculpted 365), the Rot: a tall gaunt mourner bowed under a drooping black-gilled cap whose rim
# has grown into long weeping strands like a willow's, each ending in a lit drop. A gown of dark gill falls from her narrow
# shoulders in torn folds; thin ash-grey arms are held out before her, the long hands turned up; under the strands a drawn
# grey face with hollow lit eyes, tear tracks and a mouth pulled down. She calls the spores up round her.
# Run: python3 tools/blender/weeping_widow.py   (writes tools/blender/out/WeepingWidow.json)
import sys, os, math
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from hum import *
from bkit import _obj
reset(); parts = []
A0, A1, A2 = C(0x8b8378), C(0x5a524c), C(0xaaa294); ASH = bark(A0, A1, A2, f=(0.15, 0.04, 0.15), seed=41); G0, G1, G2 = C(0x33262c), C(0x1b1216), C(0x4e3c42); CLAW = flat(C(0x1c1414))
def folds(a, k=11, seed=0): return math.sin(a * k + seed) * 0.6 + math.sin(a * (k * 2 + 1) + seed * 2) * 0.25
def gown(prof, seg, seed, hem, c=(0, 0, 0), k=11, deep=0.09, lean=0.0):
    """A skirt of cloth: profile (radius, y) from the top down, folded all round, its hem torn; two-faced so it can be seen into."""
    bm = bmesh.new(); R = []; y0, y1 = prof[0][1], prof[-1][1]
    for q, (r, y) in enumerate(prof):
        t = (y0 - y) / (y0 - y1); row = []
        for j in range(seg):
            a = 2 * math.pi * j / seg; f = folds(a, k, seed); rr = r * (1 + deep * f * (0.25 + t)); yy = y - (hem * (0.5 + 0.5 * math.sin(a * 5 + seed * 3)) * (0.6 + 0.4 * math.sin(a * 13 + seed)) if q == len(prof) - 1 else 0)
            row.append(bm.verts.new((c[0] + rr * math.cos(a), c[1] + yy, c[2] + rr * math.sin(a) * 0.92 + lean * t * t)))
        R.append(row)
    for A, B in zip(R, R[1:]):
        for j in range(seg): bm.faces.new((A[j], A[(j + 1) % seg], B[(j + 1) % seg], B[j]))
    inn = [bm.verts.new((v.co.x * 0.84, v.co.y + 9, v.co.z * 0.84)) for v in R[-1]]
    for j in range(seg): bm.faces.new((R[-1][j], R[-1][(j + 1) % seg], inn[(j + 1) % seg], inn[j]))
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces); ob = _obj('gown', bm)
    def paint(m, n):
        a = math.atan2((m.z - c[2]) / 0.92, m.x - c[0]); t = (y0 + c[1] - m.y) / (y0 - y1); f = folds(a, k, seed); p = mix(G0, G2, max(0, f) * 0.8) if f > 0 else mix(G0, G1, min(1, -f * 1.4))
        return mix(p, ROT2, max(0, t - 0.72) * 1.6 * (0.6 + 0.4 * math.sin(a * 7 + seed)))
    return ob, paint
BODY = Part('Body', [0, 60, 0])
o, p = gown([(8, 166), (12.5, 158), (13.5, 146), (12.2, 134), (13, 122), (18, 100), (24, 74), (30, 44), (36, 14)], 78, 1.0, 11, lean=-5); BODY.add(o, p, 1500)
o, p = gown([(11, 163), (17.5, 158), (22, 149), (24.5, 138)], 60, 4.0, 13, k=9, deep=0.13); BODY.add(o, p, 520)                       # the shawl
o, p = gown([(13.6, 128), (19, 116), (23.5, 102), (27, 88)], 60, 7.0, 16, k=10, deep=0.1); BODY.add(o, p, 520)                         # the overskirt, torn in points
K = Clay(1.0); K.limb([(0, 150, 0), (0, 163, 1), (0, 176, 4), (0, 184, 8)], [9, 7.5, 5.2, 5.4], ASH, k=0); K.egg((0, 157, 0), (18.5, 6.5, 8.5), ASH, k=5)
for s in (-1, 1): K.limb([(s * 15, 160, 2), (s * 4, 162, 7), (0, 165, 6)], [2.4, 2.2, 1.6], ASH, k=2)                                   # collarbones
b, bp = K.build(420, 'neck'); BODY.add(b, bp); pj = projector(BODY.pieces[0][0])
for y, a in ((120, 1.2), (96, 1.9), (70, 1.1), (52, 2.3), (84, 4.4), (60, 5.2)):
    q = Vector((math.cos(a) * 60, y, math.sin(a) * 60)); BODY.add(decal(pj, tuple(q * 0.5 + Vector((0, y * 0.5, 0))), (math.cos(a), 0, math.sin(a)), 3.0, seg=12, rings=1, lift=0.8, wobble=0.25, seed=y), flat(GLOW(0.9)))
sore(BODY.add, pj, (-18, 66, 14), (-0.6, 0, 0.8), 4.4, 5); parts.append(BODY)
for s in (-1, 1): parts.append(leg(s, (8, 40, 0), (9, 24, 3), (10, 9, -2), 5.2, ASH, toes=3, foot=12, toe=11, toe_r=2.2, spread=6, claw=CLAW, tris=360, pivot=(8, 40, 0)))
for s in (-1, 1):
    A = arm(s, (18, 157, 1), (30, 130, 5), (27, 118, 33), 5.2, ASH, fingers=4, flen=24, fr=1.6, claw=CLAW, tris=900, aim=(0.02, -0.1, 1), curl=(-0.06, -0.5, -0.1), fan=0.44, thick=(1.05, 0.92, 0.76, 0.74, 0.78, 0.58, 0.5), palm=1.25)
    bm = bmesh.new(); rows = []                                                                                                        # a sleeve hanging in rags from the forearm
    for q in range(6):
        t = q / 5; c = Vector((s * (27.5 + 1.8 * (1 - t)), 129 - 9 * t, 8 + 20 * t)); rows.append([bm.verts.new(c + Vector((s * 3.6, 2, 0))), bm.verts.new(c + Vector((s * 4.6, -7 - 2 * math.sin(q * 2), 0))), bm.verts.new(c + Vector((s * 2, -20 - (q * 7 % 11) * 1.4, -2))), bm.verts.new(c + Vector((-s * 1.6, -7, 0))), bm.verts.new(c + Vector((-s * 3.4, 2, 0))), bm.verts.new(c + Vector((0, 5.0, 0)))])
    for a1, b1 in zip(rows, rows[1:]):
        for j in range(6): bm.faces.new((a1[j], a1[(j + 1) % 6], b1[(j + 1) % 6], b1[j]))
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces); A.add(_obj('sleeve', bm), lambda m, n: G0 if n.y > 0 else G1); parts.append(A)
HEAD = Part('Head', [0, 178, 3])
def ex(K, zf):
    for s in (-1, 1): K.egg((s * 7.5, 183.5, 15), (3.6, 5.5, 4), ASH, k=2.4, cut=True)                                                  # sunk cheeks
pf = face(HEAD, (0, 190, 8), 10.5, 14.5, 11, ASH, eye=(5, 3.4, 3.7), mouth=(4.2, 3.0, -8.4), teeth=(4, 2.6), brow=0.85, sad=1.0, jaw=0.7, nose=1.0, cheek=0.9, socket=1.25, extra=ex, tris=1100)
for s in (-1, 1): HEAD.add(ribbon(pf, [(s * 5.2, 190.4, 24), (s * 6, 185, 24), (s * 5.4, 179, 24)], 1.5, lambda p: (s * 0.3, 0, 1), lift=0.5), flat(GLOW(0.85)))
M = Matrix.Translation(Vector((0, 207, 1))) @ Matrix.Rotation(-0.08, 4, 'X'); cap, cp = shroom_cap(M, 41, 25, droop=0.12, lip=4, seg=72, gills=26, tris=1300, wob=0.07, seed=2, cap=mix(CAP(0.8), C(0x1a1014), 0.45), gill_a=G1, gill_b=G2); deform(cap, lambda v: Vector((v.x, v.y - 13 * max(0, (math.hypot(v.x, v.z - 1) - 24) / 16) ** 2 * (1 - 0.85 * max(0, (v.z - 1) / max(1, math.hypot(v.x, v.z - 1))) ** 2), v.z))); HEAD.add(cap, cp)
import random; rg = random.Random(4); n = 23
for i in range(n):                                                                                                                     # the strands: short before her face, long at the sides and back
    a = 2 * math.pi * i / n + rg.uniform(-0.08, 0.08); f = max(0, math.sin(a)); L = (rg.uniform(46, 74)) * (1 - 0.86 * f ** 2); r = 37.5; b = Vector((math.cos(a) * r, 194 + 7 * f, 1 + math.sin(a) * r)); o = Vector((math.cos(a), 0, math.sin(a))); sw = rg.uniform(-3, 3)
    pts = [b + Vector((0, 4, 0)) - o * 1.5, b + o * 1.5 - Vector((0, L * 0.3, 0)), b - o * 1.0 + Vector((sw, -L * 0.68, 0)), b - o * 3.0 + Vector((sw * 1.4, -L, 0))]
    HEAD.add(skin([tuple(q) for q in pts], [1.9, 1.35, 1.05, 0.75], sub=1, name='strand'), flat(mix(CAP(0.75), C(0x1a1014), 0.35 + 0.3 * (i % 3) / 2)), 40); e = pts[-1]; HEAD.add(lathe([(0, 5.4), (1.0, 3.4), (2.1, 0.8), (1.7, -1.2), (0, -2.3)], c=tuple(e - Vector((0, 2.2, 0))), seg=6, name='drop'), flat(GLOW(1)))
pc = projector(cap); rot_patch(HEAD.add, pc, (-14, 222, -14), (-0.5, 1, -0.5), 8, 31); parts.append(HEAD)
export('WeepingWidow', parts, out_path('WeepingWidow'), height=240)
