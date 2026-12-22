# Sporecaller (Priest; resculpted, NOTES 365): the veiled one. A tall stooped priest in a robe of pale mycelium falling in
# deep folds to a torn hem, a stole of gill cloth down the front, a wide mantle on its shoulders; one long root hand raised
# to call, the other round a crooked staff hung with a lit spore lantern. Its head is a tall morel, a true honeycomb of pits
# with something lit in them, over a narrow dark face with four small eyes.
import sys, os, math, random
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from cloth import *
from bkit import _obj
reset(); parts = []; rg = random.Random(4)
VE = (mix(FLESH(0.9), C(0x8a7a64), 0.14), mix(FLESH(0.55), C(0x5a4a3c), 0.45), FLESH(1.0), ROT2); GI = (mix(CAP(0.75), C(0x3a1c14), 0.3), mix(CAP(0.4), C(0x20100c), 0.6), CAP(1), ROT)
RT = bark(ROOT, ROOT_D, ROOT_L, seed=151); DK = bark(C(0x3a281c), C(0x20140e), C(0x503828), seed=152); CLAW = flat(C(0x22160f))
BODY = Part('Body', [0, 60, 0])
o, p = gown([(10, 158), (16, 150), (17.5, 136), (17, 120), (21, 98), (27, 72), (34, 42), (40, 12)], 80, 1.0, 13, lean=-4, cols=VE, deep=0.1); BODY.add(o, p, 1500); pj = projector(o)
o, p = gown([(11, 163), (19, 158), (28, 147), (33, 132)], 66, 3.0, 15, k=9, deep=0.13, cols=VE); BODY.add(o, p, 620)
o, p = gown([(9, 170), (12.5, 167), (14, 161), (11, 157)], 26, 2.0, 0, k=6, deep=0.06, cols=GI); BODY.add(o, p, 160)
K = Clay(1.0); K.limb([(0, 146, 0), (0, 160, 1), (0, 174, 4)], [11, 8, 7], DK, k=0); K.egg((0, 152, 0), (20, 7, 10), DK, k=5); o, p = K.build(300); BODY.add(o, p)
for a, y in ((0.9, 60), (2.2, 46), (3.6, 70), (4.6, 52), (5.6, 84)): d = Vector((math.cos(a), 0, math.sin(a))); h = pj.ray_cast(Vector((0, y, 0)) + d * 80, -d, 80); (h[0] is not None) and BODY.add(decal(pj, h[0], h[1], 3.4, seg=12, rings=1, lift=0.6, wobble=0.3, seed=a), flat(GLOW(0.9)))
rot_patch(BODY.add, pj, (-24, 40, 24), (-0.7, 0, 0.7), 8, 5); parts.append(BODY)
for s in (-1, 1): parts.append(leg(s, (10, 40, 0), (11, 24, 4), (12, 9, -2), 6.4, RT, toes=3, foot=14, toe=12, toe_r=2.8, spread=8, claw=CLAW, tris=380, pivot=(10, 40, 0)))
def sleeve(A, a, b, r0, r1, drop):
    a, b = Vector(a), Vector(b); bm = bmesh.new(); rows = []; ax = (b - a).normalized(); up = Vector((0, 1, 0)); up = (up - ax * up.dot(ax)).normalized(); sd = ax.cross(up); S = 14
    for q in range(6):
        t = q / 5; c = a.lerp(b, t); r = r0 + (r1 - r0) * t; row = []
        for j in range(S): an = 2 * math.pi * j / S; f = 1 + 0.08 * math.sin(an * 5) * t; low = max(0, -math.sin(an)); row.append(bm.verts.new(c + sd * math.cos(an) * r * f * 0.82 + up * math.sin(an) * r * f - Vector((0, low ** 2 * drop * t * t * (0.8 + 0.2 * math.sin(j * 3)), 0))))
        rows.append(row)
    for A1, B1 in zip(rows, rows[1:]):
        for j in range(S): bm.faces.new((A1[j], A1[(j + 1) % S], B1[(j + 1) % S], B1[j]))
    inn = [bm.verts.new(a.lerp(b, 0.62) + (v.co - b) * 0.55) for v in rows[-1]]
    for j in range(S): bm.faces.new((rows[-1][j], rows[-1][(j + 1) % S], inn[(j + 1) % S], inn[j]))
    bm.faces.new(inn); bmesh.ops.recalc_face_normals(bm, faces=bm.faces); m0 = (a + b) / 2
    A.add(_obj('sleeve', bm), lambda m, n: VE[1] if n.dot(ax) > 0.35 and (m - b).dot(ax) > -8 and (m - m0).dot(n) < 14 and (m - a.lerp(b, 0.8)).length < r1 * 0.7 else mix(VE[0], VE[2], max(0, n.y)) if n.y > -0.2 else mix(VE[0], VE[1], min(1, -n.y)))
A = arm(-1, (20, 152, 0), (39, 128, 5), (45, 146, 27), 6, RT, fingers=4, flen=22, fr=1.9, claw=CLAW, tris=900, aim=(0.15, 0.85, 0.5), curl=(0, 0.1, 0.45), fan=0.5, thick=(1.1, 0.95, 0.8, 0.74, 0.8, 0.62, 0.5), palm=1.25, pivot=(20, 152, 2)); sleeve(A, (-20, 153, 0), (-40, 129, 7), 11, 13.5, 26); parts.append(A)
A = arm(1, (20, 152, 0), (36, 122, 2), (34, 114, 27), 6, RT, fingers=3, flen=11, fr=2.1, claws=False, tris=760, aim=(0, -0.1, 1), curl=(-1.2, 0, -0.6), thick=(1.1, 0.95, 0.8, 0.74, 0.8, 0.62, 0.5), palm=1.2, pivot=(20, 152, 2)); sleeve(A, (20, 153, 0), (36, 123, 6), 11, 13.5, 26)
K = Clay(0.9); K.limb([(35, 4, 34), (34, 40, 35), (36, 80, 33), (34, 114, 34), (36, 150, 33), (33, 180, 35), (37, 200, 38), (47, 206, 44), (55, 198, 48), (53, 190, 48)], [1.8, 2.4, 2.6, 2.5, 2.7, 3.0, 3.0, 2.7, 2.2, 1.6], DK, k=0, n=6); K.egg((35, 148, 33), (3.8, 4.4, 3.8), DK, k=2); K.egg((34, 80, 33.5), (3.6, 4, 3.6), DK, k=2); K.limb([(33, 180, 35), (26, 190, 32), (24, 200, 34)], [2.4, 1.8, 0.4], DK, k=1.5); o, p = K.build(620); A.add(o, p)
L = Vector((53.5, 170, 48)); A.add(skin([tuple(L + Vector((0, 21, 0))), tuple(L + Vector((0, 12, 0)))], [0.8, 0.8], sub=0, name='chain'), flat(BLACK), 10); cap, cp = shroom_cap(Matrix.Translation(L + Vector((0, 7, 0))), 11.5, 8, lip=1.6, seg=24, gills=8, tris=200); A.add(cap, cp); A.add(blob(tuple(L), (7, 8.4, 7), e=0.8, seg=12, name='light'), flat(GLOW(1)), 80); A.add(blob(tuple(L - Vector((0, 9, 0))), (7.4, 1.6, 7.4), seg=12, name='base'), DK, 40)
for i in range(5): a = i * 1.2566; A.add(skin([tuple(L + Vector((math.cos(a) * 7.2, 7, math.sin(a) * 7.2))), tuple(L + Vector((math.cos(a) * 8.2, 0, math.sin(a) * 8.2))), tuple(L + Vector((math.cos(a) * 7, -9, math.sin(a) * 7)))], [1, 1, 1], sub=0, name='rib'), DK, 24)
parts.append(A)
HEAD = Part('Head', [0, 168, 3]); face(HEAD, (0, 180, 7), 10, 12.5, 10.5, DK, eye=(4.4, 2.8, 3.1), mouth=(4.4, 2.2, -6.6), teeth=(5, 3.2), brow=1.0, nose=1.0, jaw=0.9, cheek=0.9, neck=[([(0, 166, 3), (0, 174, 5)], [7, 8])], tris=900); HEAD.eyes += [{'at': [s * 7.2, 187, 13.4], 'r': 1.9, 'out': [s * 0.55, 0.15, 0.8], 's': s} for s in (-1, 1)]
M = Matrix.Translation(Vector((0, 190, 3))) @ Matrix.Rotation(-0.05, 4, 'X'); prof = [(0, 63), (4, 62), (9.5, 57), (14.5, 48), (18.5, 37), (21.5, 25), (23.4, 12), (24, 3), (22, -2), (16, -2), (8, 2), (0, 3)]; cap = lathe(prof, seg=40, name='morel'); bake_world(cap)
bm = bmesh.new(); bm.from_mesh(cap.data); core = _obj('core', bm); core.matrix_world = M; bake_world(core); HEAD.add(core, lambda m, n: mix(CAP(0.3), C(0x1c0c08), 0.75) if n.y > -0.4 else GILL_A, 420); pc = projector(core); MI = M.inverted()
def at(a, y):                                                            # a point of the morel's skin
    d = M.to_3x3() @ Vector((math.cos(a), 0.0, math.sin(a))); h = pc.ray_cast(M @ Vector((math.cos(a) * 60, y, math.sin(a) * 60)), -d, 60); return (h[0] if h[0] is not None else M @ Vector((0, 62, 0))), d
rowsY = [-1, 9, 19.5, 30, 40, 49, 56.5]; n = 11; K = []
def ridge(p, q, r): d0 = ((p - (M @ Vector((0, 20, 0)))) + (q - (M @ Vector((0, 20, 0))))).normalized(); o = skin([tuple(p + d0 * 0.4), tuple((p + q) / 2 + d0 * 1.2), tuple(q + d0 * 0.4)], [(r, r * 1.35)] * 3, sub=0, name='ridge'); HEAD.add(o, lambda m, nn: mix(CAP(1), FLESH(0.8), 0.22) if nn.dot(d0) > 0.5 else mix(CAP(0.85), C(0x2a120c), 0.2), 16)
nodes = [[at(2 * math.pi * (j + (0.5 if i % 2 else 0) + rg.uniform(-0.1, 0.1)) / n, y + rg.uniform(-1.4, 1.4) * (0 < i))[0] for j in range(n)] for i, y in enumerate(rowsY)]
for i in range(len(rowsY)):
    for j in range(n):
        if i < 6: ridge(nodes[i][j], nodes[i][(j + 1) % n], 1.7) if (i % 2 == 0) or i == 0 else None
        if i + 1 < len(rowsY): ridge(nodes[i][j], nodes[i + 1][j], 1.6); (i % 2 == 0) and ridge(nodes[i][j], nodes[i + 1][(j - 1) % n], 1.6)
HEAD.add(blob(tuple(M @ Vector((0, 60, 0))), (6.4, 5, 6.4), seg=12, name='tip'), lambda m, n: mix(CAP(1), FLESH(0.8), 0.22), 60)
for i, j in ((1, 3), (2, 7), (3, 1), (3, 5), (1, 9), (4, 8), (2, 2)): a = 2 * math.pi * (j + 0.25) / n; p, d = at(a, rowsY[i] + 5); HEAD.add(blob(tuple(p + d * 0.2), (2.4, 3.2, 2.4), seg=8, name='pit'), flat(GLOW(1)), 20)
parts.append(HEAD); export('Sporecaller', parts, out_path('Sporecaller'), height=235)
