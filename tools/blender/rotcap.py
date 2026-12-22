# Rotcap (the Blight's foot soldier; resculpted, NOTES 365): a broad stooped mushroom man, a wide bitten cap pulled low over
# a pale rotten face with a slack toothed mouth, a torn ring of veil round its neck like a ruff, its gilled chest split and
# lit, long heavy arms hanging to hooked hands, thick bowed legs. Little caps sprout from its shoulders. Rot is eating the cap.
import sys, os, math, random
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from hum import *
from bkit import _obj
reset(); parts = []; rg = random.Random(12)
R = bark(ROOT, ROOT_D, ROOT_L, f=(0.12, 0.03, 0.12), seed=141); LB = bark(ROOT, ROOT_D, ROOT_L, seed=142, foot=(0, 42, mix(ROOT_D, BLACK, 0.4))); PALE = bark(mix(FLESH(0.74), C(0x55483c), 0.35), mix(FLESH(0.45), C(0x30261e), 0.6), mix(FLESH(0.92), C(0x7a6c58), 0.12), f=(0.14, 0.07, 0.14), seed=143); CLAW = flat(C(0x2a1a12))
BODY = Part('Body', [0, 72, 0]); K = Clay(1.15)
K.limb([(0, 72, -3), (0, 88, -5), (0, 106, -7), (0, 122, -2), (0, 134, 8)], [17, 19, 23.5, 20, 11], R, k=0, wide=(1.14, 1, 0.95)); K.egg((0, 73, -3), (19, 10, 15), R, k=5); K.egg((0, 122, -3), (32, 11.5, 16), R, k=7)
for s in (-1, 1): K.limb([(s * 5, 126, -15), (s * 9, 108, -23), (s * 6, 86, -18)], [6.5, 8, 5], R, k=4)
def chest(m, n): return mix(mix(FLESH(0.66), C(0x5a4030), 0.35), C(0x2a1a12), 0.62) if math.sin(m.x * 0.98) > 0.35 else mix(FLESH(0.72), C(0x5a4030), 0.3)
K.egg((0, 100, 12), (15.5, 20, 10), chest, k=2.5); K.limb([(6, 114, 23), (3, 106, 25), (7, 98, 25), (3, 90, 23)], [2.0, 3.0, 3.0, 1.6], flat(C(0x20120c)), k=0.8, cut=True, wide=(1, 1, 2.2))
b, bp = K.build(2300, 'body'); BODY.add(b, bp); BODY.add(skin([(5, 113, 18), (4, 106, 19.5), (6, 98, 19.5), (4, 91, 18)], [3.4, 4, 4, 3], sub=1, name='glow'), flat(GLOW(1)), 40); pj = projector(b)
for i in range(9): a = 1.0 + i * 0.27; y = 108 - 5 * math.sin(i * 1.7); 
for (x, y, r) in ((-9, 108, 2.6), (-11, 101, 2.0), (-7, 95, 2.4), (-10, 113, 1.8)): h = pj.ray_cast(Vector((x, y, 60)), Vector((0, 0, -1)), 60); (h[0] is not None) and BODY.add(blob(tuple(h[0]), (r, r, r * 0.8), seg=8, name='pustule'), flat(GLOW(1)), 20)
bm = bmesh.new(); N = 36; rows = []                                                                       # the torn ring of veil
for r, y, t in ((14, 137, 0), (20, 135, 0.3), (28, 129, 0.7), (33, 122, 1)):
    rows.append([bm.verts.new((math.cos(2 * math.pi * j / N) * r * (1 + 0.07 * t * math.sin(j * 1.75)), y - t * (3 * math.sin(j * 1.31) + (5 * (rg.random() ** 2) if t == 1 else 0)) - t * 3 * math.sin(2 * math.pi * j / N), 3 + math.sin(2 * math.pi * j / N) * r * 0.9 * (1 + 0.07 * t * math.sin(j * 1.75)))) for j in range(N)])
for A, B in zip(rows, rows[1:]):
    for j in range(N): bm.faces.new((A[j], A[(j + 1) % N], B[(j + 1) % N], B[j]))
bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bmesh.ops.solidify(bm, geom=bm.faces[:], thickness=1.1); V = _obj('veil', bm); BODY.add(V, lambda m, n: mix(FLESH(0.98), C(0x6a5a44), 0.45 if math.sin(math.atan2(m.z - 3, m.x) * 18) > 0.4 else 0.08) if n.y > 0 else mix(FLESH(0.6), C(0x4a3828), 0.4), 330)
rot_patch(BODY.add, pj, (-10, 84, -22), (-0.2, 0, -1), 8, 6); sore(BODY.add, pj, (17, 86, 8), (0.9, 0, 0.5), 4, 7); shag(BODY, (0, 75, -3), 19, 15, 25, [flat(ROOT_D), flat(C(0x4c4a26)), flat(ROOT)], n=18, r=3.8, seed=3); parts.append(BODY)
for s in (-1, 1): L = leg(s, (13, 74, -3), (18, 44, 9), (18, 16, -4), 12.4, LB, toes=3, foot=17, toe=12, toe_r=4.0, spread=10, claw=CLAW, tris=820, thick=(1.05, 1.14, 0.95, 0.76, 0.94, 0.72, 0.6), pivot=(14, 72, 0)); parts.append(L)
for s in (-1, 1):
    A = arm(s, (32, 122, -2), (45, 90, -5), (45, 56, 15), 11, LB, fingers=3, flen=21, fr=3.4, claw=CLAW, tris=1050, aim=(0.02, -0.85, 0.5), curl=(-0.08, -0.35, 0.15), fan=0.34, thick=(1.05, 1.06, 0.88, 0.74, 1.0, 0.8, 0.62), palm=1.3, pivot=(30, 122, 0)); pa = projector(A.main)
    grow_mushrooms(A, pa, [((s * 38, 136, -4), (s * 0.4, 1, -0.2), 9, 6.4), ((s * 45, 126, 2), (s * 1, 0.8, 0.3), 6, 4.8)] if s > 0 else [((s * 36, 136, -5), (s * 0.3, 1, -0.3), 7, 5.4)]); (sore if s > 0 else rot_patch)(A.add, pa, (s * 54, 84, 0), (s, 0, 0.3), 3.8, 9 + s); parts.append(A)
HEAD = Part('Head', [0, 136, 8])
face(HEAD, (0, 147, 13), 15, 15, 14, PALE, eye=(6.8, 3.4, 4.4), mouth=(8, 4.6, -7.4), teeth=(5, 5.4), brow=1.25, nose=0.8, jaw=1.1, cheek=1.0, sq=2.3, sad=0.25, neck=[([(0, 128, 3), (0, 140, 9)], [11.5, 13])], tris=1250)
M = Matrix.Translation(Vector((0, 160, 6))) @ Matrix.Rotation(0.03, 4, 'X') @ Matrix.Rotation(-0.05, 4, 'Z'); BT = ((0.7, 0.13, 16), (2.75, 0.18, 13), (4.4, 0.12, 18), (5.5, 0.2, 11)); rim = 60; prof = [(0, 42), (12, 41), (25, 37), (37, 29.5), (47, 20), (55, 9), (60, -1), (60.6, -4), (58, -6), (53, -2), (42, 3), (28, 7), (0, 9)]
cap = lathe(prof, seg=84, name='cap')
def bitten(v):
    r = math.hypot(v.x, v.z); a = math.atan2(v.z, v.x); k = max(0, (r - 24) / 36); bite = 0
    for a0, w, d in BT: da = (a - a0 + math.pi) % (2 * math.pi) - math.pi; bite = max(bite, d * math.exp(-(da / w) ** 2))
    nr = r - bite * k; up = 5 * max(0, math.sin(a)) ** 3 * k; return Vector((v.x * nr / max(r, 1e-3), v.y + up - k * k * (3.4 + 3 * math.sin(a * 3 + 1) + 1.6 * math.sin(a * 7)), v.z * nr / max(r, 1e-3)))
deform(cap, bitten); cap.matrix_world = M; bake_world(cap); decimate(cap, 1700); MI = M.inverted()
def cp(m, n):
    q = MI @ m; r = math.hypot(q.x, q.z); a = math.atan2(q.z, q.x)
    if (MI.to_3x3() @ n).y < -0.2: return GILL_B if math.sin(a * 24) > 0.1 else GILL_A
    t = max(0, min(1, (r - 38) / 24)); p = mix(CAP(1), C(0x2a120c), 0.34 * t + 0.16 * t * (math.sin(a * 32) > 0.2)); return p
HEAD.add(cap, cp); pc = projector(cap)
for a, t, r in ((1.35, 0.42, 7), (0.55, 0.62, 5.4), (2.2, 0.66, 6), (3.2, 0.36, 7.4), (4.9, 0.55, 6.4), (5.7, 0.3, 5.4), (1.75, 0.8, 4), (3.9, 0.72, 5)):
    h = pc.ray_cast(M @ Vector((math.cos(a) * t * rim, 90, math.sin(a) * t * rim)), Vector((0, -1, 0)), 150)
    if h[0] is not None: k = lathe([(0, r * 0.3), (r * 0.6, r * 0.24), (r * 0.95, 0.2), (r, -1.2)], seg=9, name='wart'); k.matrix_world = Matrix.Translation(h[0]) @ Vector((0, 1, 0)).rotation_difference(h[1]).to_matrix().to_4x4(); bake_world(k); HEAD.add(k, lambda m, n: SPOT)
rot_patch(HEAD.add, pc, tuple(M @ Vector((26, 28, 22))), (0.5, 1, 0.4), 11, 21); rot_patch(HEAD.add, pc, tuple(M @ Vector((-24, 28, -26))), (-0.5, 1, -0.5), 13, 25)
for a, L in ((0.95, 10), (1.9, 7), (2.5, 11), (3.6, 8), (4.75, 10), (5.9, 7)): h = pc.ray_cast(M @ Vector((math.cos(a) * 55, -60, math.sin(a) * 55)), Vector((0, 1, 0)), 100); (h[0] is not None) and HEAD.add(skin([tuple(h[0] + Vector((0, 1.5, 0))), tuple(h[0] - Vector((0, L * 0.6, 0))), tuple(h[0] - Vector((0, L, 0)))], [2.2, 1.3, 1.7], sub=1, name='drip'), flat(OOZE), 26)
parts.append(HEAD); export('Rotcap', parts, out_path('Rotcap'), height=205)
