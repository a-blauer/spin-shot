# The Hollow King (boss of the Keep, NOTES 453). The old king's robes got up without him: red velvet and ermine hanging on nothing
# but a stalk of root, open down the front on the cage of ribs it has grown and the heart lit inside it. No face under the crown,
# only the dark, two lights and a gnome's great nose of root; the beard is root as well, forked, a gold ring on each end. It has no
# legs. What is under the hem trails.
# Heart, Crown and the sceptre (Key) are parts of their own: the game (bossact.js) holds, throws and hides them.
import sys, os, math, random
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from hum import *
from shelfkit import fan
from bkit import _obj
reset(); parts = []; rg = random.Random(11)
V0, V1, V2 = C(0x9c2430), C(0x5a1420), C(0xc23a40); GD, GDD, GDL = C(0xd8a43c), C(0x8e6420), C(0xf4d27a); ERM, ERMD, TICK = C(0xece4d4), C(0xc4b8a6), C(0x2a2226); VOID, LIN = C(0x120c10), C(0x2c1a26); MOSS = C(0x6e7c44)
RT = bark(ROOT, ROOT_D, ROOT_L, seed=71); BEARD = bark(C(0xb0a080), C(0x7c6c4c), C(0xd2c4a4), f=(0.2, 0.03, 0.2), seed=72)
def bx(P, c, h, paint, M=None, bev=0.0):
    bm = bmesh.new(); bmesh.ops.create_cube(bm, size=2.0)
    for v in bm.verts: v.co = Vector((v.co.x * h[0], v.co.y * h[1], v.co.z * h[2]))
    if bev: bmesh.ops.bevel(bm, geom=bm.edges[:], offset=bev, segments=1, affect='EDGES')
    ob = _obj('bx', bm); ob.matrix_world = Matrix.Translation(Vector(c)) @ (M or Matrix.Identity(4)); bake_world(ob); P.add(ob, paint if callable(paint) else flat(paint)); return ob
def ermine(m, n):   # white, with a black tail here and there
    a = math.atan2(m.z, m.x); i, j = math.floor(a * 7 + (math.floor(m.y / 7) % 2) * 0.5), math.floor(m.y / 7); u, v = (a * 7 + (j % 2) * 0.5) % 1 - 0.5, (m.y / 7) % 1 - 0.5
    return mix(ERM, ERMD, 0.6 if n.y < -0.2 else 0.35 if n1(m, 0.12, 3) > 0.6 else 0.0)
def tails(P, pj, L, sz=1.0):   # the black tails of it: small drops lying on the fur. L: (point, way in)
    for c, d in L:
        h = pj.ray_cast(Vector(c), Vector(d).normalized(), 200)
        if h[0] is None: continue
        n = -Vector(d).normalized(); q = h[0] + n * 0.5; P.add(skin([tuple(q + Vector((0, 3.4 * sz, 0))), tuple(q - Vector((0, 1.6 * sz, 0)) + n * 0.3), tuple(q - Vector((0, 5.4 * sz, 0)) + n * 0.2)], [0.5 * sz, 1.7 * sz, 0.3 * sz], sub=0, name='tail'), flat(TICK), 8)
def velvet(m, n):
    f = n1(m, (0.09, 0.012, 0.09), 5); p = mix(V0, V2, max(0, f - 0.5) * 1.8) if f > 0.5 else mix(V0, V1, (0.5 - f) * 2.0); return mix(p, V1, 0.5) if n.y < -0.4 else p

# ================================================================ the robe: a coat of velvet over nothing, open down the front
BODY = Part('Body', [0, 118, 0])
def coat(prof, op, seg, seed, hem, th=2.2, sc=0.86, k=9, deep=0.1, border=0.17):
    """profile (radius, y) from the top down; op: half the opening at the front, in radians, top to bottom (a pair)."""
    bm = bmesh.new(); R = []; y0, y1 = prof[0][1], prof[-1][1]
    for q, (r, y) in enumerate(prof):
        t = (y0 - y) / (y0 - y1); o = op[0] + (op[1] - op[0]) * t; row = []
        for j in range(seg + 1):
            a = math.pi / 2 + o + (2 * math.pi - 2 * o) * j / seg; f = math.sin(a * k + seed) * 0.6 + math.sin(a * (k * 2 + 1) + seed * 2) * 0.3; rr = r * (1 + deep * f * t ** 1.4); yy = y - (hem * (0.5 + 0.5 * math.sin(a * 6 + seed * 3)) * (0.55 + 0.45 * math.sin(a * 17 + seed)) if q == len(prof) - 1 else 0)
            row.append(bm.verts.new((rr * math.cos(a), yy, rr * math.sin(a) * sc - 3 * t)))
        R.append(row)
    for A, B in zip(R, R[1:]):
        for j in range(seg): bm.faces.new((A[j], A[j + 1], B[j + 1], B[j]))
    bm.normal_update(); bmesh.ops.solidify(bm, geom=bm.faces[:], thickness=th); bmesh.ops.recalc_face_normals(bm, faces=bm.faces); ob = _obj('coat', bm)
    def paint(m, n):
        a = math.atan2((m.z) / sc, m.x); t = max(0, min(1, (y0 - m.y) / (y0 - y1))); o = op[0] + (op[1] - op[0]) * t; e = abs(math.atan2(math.sin(a - math.pi / 2), math.cos(a - math.pi / 2))) - o; out = n.x * m.x + n.z * m.z
        if out < -0.5: return LIN if t < 0.8 else mix(LIN, VOID, 0.4)
        if e < border: return ermine(m, n)
        if e < border + 0.06 or 40 < m.y < 51: return GD
        if m.y < 30: return mix(V1, C(0x2a1a14), 0.5)
        return velvet(m, n)
    return ob, paint
o, p = coat([(30, 208), (35, 192), (34, 170), (31, 148), (35, 124), (43, 96), (51, 66), (54.5, 52), (55, 50), (57.4, 41), (57.8, 39), (60, 31), (62, 22)], (0.42, 0.66), 72, 3, 16); BODY.add(o, p); pj = projector(o)
# gilt thistles down the skirts
for i in range(9):
    a = math.pi / 2 + 1.05 + i * 0.52; y = 84 if i % 2 else 58; h = pj.ray_cast(Vector((0, y, 0)) + Vector((math.cos(a), 0, math.sin(a))) * 120, -Vector((math.cos(a), 0, math.sin(a))), 120)
    if h[0] is None: continue
    c = h[0]; u = Vector((math.cos(a), 0, math.sin(a))); BODY.add(blob(tuple(c), (4.6, 4.6, 4.6), seg=8, name='th'), flat(GD), 30)
    for d in (-1, 0, 1): s = Vector((-u.z, 0, u.x)); BODY.add(skin([tuple(c + Vector((0, 3, 0))), tuple(c + s * d * 4 + Vector((0, 10, 0)) + u * 0.6)], [2.4, 0.5], sub=0, name='tuft'), flat(GDL), 10)
# the belt that still holds it in, untied
BODY.add(skin([(-30, 146, 12), (-27, 144, 22), (-34, 128, 34), (-30, 104, 42), (-35, 80, 46)], [2.6, 2.6, 2.4, 2.2, 1.8], sub=1, name='cord'), flat(GD), 90); BODY.add(blob((-35, 74, 46), (4, 7, 4), seg=8, name='tassel'), flat(GDL), 30)
# what stands it up: a stalk of root, and the ribs that have grown off it round to the front
K = Clay(1.5); K.limb([(0, 34, -4), (3, 70, -8), (-3, 108, -10), (2, 146, -12), (-1, 180, -10), (0, 206, -4)], [7, 10, 9, 10, 11, 12], RT, k=0)
for i in range(3): a = i * 2.1; K.limb([(math.cos(a + y * 0.03) * 10, y, -9 + math.sin(a + y * 0.03) * 9) for y in range(50, 206, 22)], [4.4] * 8, RT, k=2)
for i, (y, w, r) in enumerate(((192, 25, 4.6), (178, 28, 5), (143, 27, 4.8), (126, 22, 4.2))):
    for s in (-1, 1): K.limb([(s * 4, y + 3, -10), (s * w, y + 1, -4), (s * (w + 1), y - 4, 13), (s * (w * 0.62), y - 8, 25), (s * 7, y - 11 + 2 * (s > 0), 28)], [r, r, r * 0.95, r * 0.75, r * 0.3], RT, k=2.4)
o, p = K.build(2300, 'ribs'); BODY.add(o, p)
# the mantle: ermine over the shoulders, scalloped, and the chain of office across it
bm = bmesh.new(); rows = []; prof = [tuple(map(float, q)) for q in spline([(17, 216, 0), (25, 214, 0), (38, 205, 0), (49, 192, 0), (54, 178, 0), (54.5, 171, 0)], 3)]; nq = len(prof)
for q, (r, y, _) in enumerate(prof): rows.append([bm.verts.new((r * math.cos(a) * 1.08, y - 5.5 * abs(math.sin(a * 5)) * max(0, (q / (nq - 1) - 0.6) / 0.4), r * math.sin(a) * 0.86 - 1)) for a in [2 * math.pi * j / 72 for j in range(72)]])
for A, B in zip(rows, rows[1:]):
    for j in range(72): bm.faces.new((A[j], A[(j + 1) % 72], B[(j + 1) % 72], B[j]))
bm.normal_update(); bmesh.ops.solidify(bm, geom=bm.faces[:], thickness=2.4); bmesh.ops.recalc_face_normals(bm, faces=bm.faces); ob = _obj('mantle', bm); BODY.add(ob, lambda m, n: LIN if n.x * m.x + n.z * m.z < -0.5 and m.y < 205 else GD if m.y < 172.4 and n.y < 0.3 and False else ermine(m, n)); pm = projector(ob)
tails(BODY, pm, [((math.cos(a) * 110, y, math.sin(a) * 110), (-math.cos(a), 0.0, -math.sin(a))) for j, y in enumerate((203, 192, 181)) for i in range(15) for a in [2 * math.pi * (i + 0.5 * (j % 2)) / 15] if not (j < 2 and abs(math.atan2(math.sin(a - math.pi / 2), math.cos(a - math.pi / 2))) < 0.55)])
for i in range(13):
    a = math.pi / 2 + (i - 6) * 0.17; u = Vector((math.cos(a), 0, math.sin(a))); y = 202 - 9 * math.cos((i - 6) / 6 * math.pi / 2); h = pm.ray_cast(Vector((0, y, 0)) + u * 90, -u, 90)
    if h[0] is not None: BODY.add(blob(tuple(h[0] + u * 1.4), (3.4, 3.4, 2.4) if i % 2 else (4.6, 4.6, 3), seg=8, name='link'), flat(GD if i % 2 else GDL), 26)
BODY.add(blob((0, 186, 45.5), (6.6, 7.2, 3.2), seg=14, name='medal'), flat(GD), 70); BODY.add(blob((0, 185.6, 48), (3.6, 4, 2.2), seg=10, name='medal'), flat(C(0x2f7a74)), 36)
# what grows on him: shelves down the back, toadstools on the one shoulder, a root through the other
for i, (x, y, r) in enumerate(((-10, 168, 17), (12, 152, 19), (-6, 134, 16), (14, 118, 13))): fan(BODY, (x, y, -34), r, 7, (x * 0.014, 0.12, -1), i + 3, tris=150, tilt=0.12)
grow_mushrooms(BODY, pm, [((38, 205, 6), (0.5, 0.9, 0.1), 17, 12), ((46, 196, -10), (0.8, 0.6, -0.2), 11, 8), ((32, 208, -14), (0.3, 0.9, -0.4), 10, 7)])
K = Clay(1.3); K.limb([(-18, 206, -6), (-34, 214, -8), (-47, 226, -4), (-52, 242, 4), (-48, 254, 10)], [6.4, 6, 4.8, 3, 0.8], RT, k=0); K.limb([(-40, 220, -6), (-52, 222, -14), (-60, 232, -20)], [3.6, 2.8, 0.6], RT, k=1.5); K.limb([(-30, 210, -4), (-44, 204, 10), (-50, 190, 16), (-50, 176, 14)], [4.4, 4.2, 3.4, 1], RT, k=1.5); o, p = K.build(420, 'horn'); BODY.add(o, p); parts.append(BODY)

# ================================================================ the heart: a lit knot hung in the ribs
H = Part('Heart', [0, 152, 9]); H.add(blob((0, 152, 9), (15.5, 17.5, 13.5), seg=18, name='heart'), lambda m, n: GLOW(1) if n1(m, 0.16, 8) < 0.62 else GLOW(0.55), 220)
for i in range(6): a = i * 1.05; H.add(skin([(math.cos(a) * 4, 171, 9 + math.sin(a) * 4), (math.cos(a + 0.4) * 15.6, 160, 9 + math.sin(a + 0.4) * 13.4), (math.cos(a + 0.9) * 15.6, 144, 9 + math.sin(a + 0.9) * 13.4), (math.cos(a + 1.3) * 6, 133, 9 + math.sin(a + 1.3) * 5)], [3.2, 2.6, 2.2, 0.8], sub=1, name='vein'), RT, 40)
H.add(skin([(0, 167, 9), (2, 182, 2), (0, 196, -4)], [5, 4.4, 5], sub=1, name='stalk'), RT, 50); parts.append(H)

# ================================================================ the head: a hat, a beard, and nobody
HEAD = Part('Head', [0, 212, 4]); HEAD.add(blob((0, 234, 5), (21, 21, 19), seg=22, name='void'), flat(VOID), 260)
hd = lathe([(12, 252), (22.5, 248), (24.5, 236), (24, 224), (19, 214), (10, 210)], c=(0, 0, 3), seg=30, name='hood', close=False)
bm = bmesh.new(); bm.from_mesh(hd.data); bmesh.ops.delete(bm, geom=[v for v in bm.verts if v.co.z > 9 + 0.0 * v.co.y], context='VERTS'); bm.normal_update(); bmesh.ops.solidify(bm, geom=bm.faces[:], thickness=1.6); bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bm.to_mesh(hd.data); bm.free(); HEAD.add(hd, lambda m, n: velvet(m, n) if n.x * m.x + n.z * (m.z - 3) > -0.2 else LIN)
K = Clay(1.2); NOSE = bark(mix(ROOT_L, C(0xc89a74), 0.5), ROOT, mix(ROOT_L, C(0xe4bc98), 0.6), seed=9)
K.egg((0, 231, 27), (7.6, 7.4, 8.6), NOSE, k=0); K.limb([(0, 246, 20), (0, 239, 23), (0, 233, 25)], [4, 4.4, 5], NOSE, k=3)
for s in (-1, 1):
    K.limb([(s * 2, 246, 21), (s * 11, 250, 19), (s * 21, 244, 10)], [3.6, 4.6, 2.2], RT, k=2); K.limb([(s * 3, 224, 26), (s * 14, 221, 26), (s * 25, 226, 18), (s * 31, 236, 12)], [4.6, 5.4, 3.8, 0.6], BEARD, k=2)
    # the beard, in two tails, so that what is lit behind it shows
    for i in range(5): x = 5 + i * 4.2; K.limb([(s * x, 220 + i * 0.6, 22 - i * 2.4), (s * (x + 5), 202, 33 - i * 1.6), (s * (21 + i * 1.6), 180, 41 - i * 1.2), (s * (26 + i * 0.8), 158, 44 - i * 1.4), (s * 27, 141, 44)], [4.6, 5.4, 5, 4.2, 2.2], BEARD, k=1.2)
    K.limb([(s * 27, 142, 44), (s * 28, 132, 45), (s * 25, 122, 46), (s * 27, 113, 47)], [4.4, 4, 2.8, 0.5], BEARD, k=1.5)
o, p = K.build(2500, 'beard'); HEAD.add(o, p)
for s in (-1, 1): o = lathe([(5.4, 3.4), (7.4, 2.6), (7.4, -2.6), (5.4, -3.4)], seg=14, name='ring'); o.matrix_world = Matrix.Translation(Vector((s * 27.4, 139, 44.4))); bake_world(o); HEAD.add(o, flat(GD), 60)
HEAD.eyes = [{'at': [s * 10.6, 233.6, 22.2], 'r': 6.8, 's': s, 'out': [s * 0.3, 0.0, 0.95]} for s in (-1, 1)]
hat = lathe([(0, 340), (3.4, 334), (7.4, 318), (13, 298), (20, 276), (27, 256), (28, 246), (20, 244), (0, 244)], seg=30, name='hat'); bend = lambda v: Vector((v.x + max(0, v.y - 268) ** 1.6 * 0.055, v.y - max(0, v.y - 290) ** 1.5 * 0.075, v.z - max(0, v.y - 262) ** 1.45 * 0.05 + 4)); deform(hat, bend); HEAD.add(hat, velvet)
br = lathe([(26, 254), (31.6, 252), (33.4, 247), (31.6, 242), (25, 241)], seg=36, name='brim'); deform(br, lambda v: Vector((v.x, v.y + 1.4 * math.sin(math.atan2(v.z, v.x) * 5), v.z + 4))); HEAD.add(br, ermine, 420)
q = bend(Vector((0, 340, 0))); HEAD.add(blob(tuple(q + Vector((2, -2, 0))), (6.4, 6.4, 6.4), seg=12, name='bell'), flat(GD), 70)
K = Clay(1.1); a = bend(Vector((-9, 304, 6))); K.limb([tuple(a + Vector((4, -4, -2))), tuple(a + Vector((-5, 4, 6))), tuple(a + Vector((-14, 12, 8))), tuple(a + Vector((-17, 24, 4)))], [4.4, 3.8, 2.6, 0.5], RT, k=0); K.limb([tuple(a + Vector((-9, 8, 7))), tuple(a + Vector((-20, 6, 12))), tuple(a + Vector((-27, 11, 15)))], [2.6, 1.8, 0.4], RT, k=1); o, p = K.build(150, 'sprig'); HEAD.add(o, p); parts.append(HEAD)

# ================================================================ the crown, over the brim
CR = Part('Crown', [0, 262, 4]); gd = lambda m, n: GDL if n.y > 0.5 else GDD if n.y < -0.4 else GD
CR.add(lathe([(28.6, 268), (31.4, 268), (31.8, 256), (28.8, 256)], c=(0, 0, 4), seg=36, name='band'), gd, 200)
for y in (257, 267): CR.add(lathe([(31, y + 1.6), (33.2, y), (31, y - 1.6)], c=(0, 0, 4), seg=36, name='bead'), gd, 140)
for i in range(8):
    a = i * math.pi / 4 + math.pi / 2; u = Vector((math.cos(a), 0, math.sin(a))); s = Vector((-u.z, 0, u.x)); c = u * 30.4 + Vector((0, 0, 4)); big = i % 2 == 0; h = 24 if big else 14
    bm = bmesh.new(); pr = [(-9, 266), (9, 266), (6.4, 266 + h * 0.5), (0, 266 + h), (-6.4, 266 + h * 0.5)]; f = [bm.verts.new(c + s * x + Vector((0, y, 0)) + u * (1.5 + (y - 266) * 0.12)) for x, y in pr]; b = [bm.verts.new(c + s * x + Vector((0, y, 0)) + u * (-1.3 + (y - 266) * 0.12)) for x, y in pr]; bm.faces.new(f); bm.faces.new(b[::-1]); [bm.faces.new((f[j], b[j], b[(j + 1) % 5], f[(j + 1) % 5])) for j in range(5)]; bmesh.ops.recalc_face_normals(bm, faces=bm.faces); CR.add(_obj('point', bm), gd)
    CR.add(blob(tuple(c + Vector((0, 266 + h + 3, 0)) + u * (1.5 + h * 0.12)), (3.8, 3.8, 3.8) if big else (2.6, 2.6, 2.6), seg=8, name='pearl'), flat(GDL if big else ERM), 26); CR.add(blob(tuple(c + Vector((0, 262, 0)) + u * 1.6), (4.2, 3.6, 2.2) if big else (2.6, 2.6, 1.8), seg=8, name='gem'), flat(C(0x2f9a8a) if big else C(0xc2343c)), 26)
parts.append(CR)

# ================================================================ the sleeves, with hands of root in them: hanging straight from the shoulder
for s in (-1, 1):
    A = Part('ArmFront' if s > 0 else 'ArmBack', [s * 44, 196, 0]); A.joint = [[0, 150, 0], [0, 104, 0]]; X = s * 44
    bm = bmesh.new(); rows = []; prof = [(6, 206), (15, 202), (18, 190), (17, 170), (15.5, 152), (17, 138), (21.6, 119), (22.8, 115.5), (24.4, 112), (27.4, 99)]
    for q, (r, y) in enumerate(prof): rows.append([bm.verts.new((X + r * math.cos(a) * (1 + 0.05 * math.sin(a * 6 + q)), y - (3 * abs(math.sin(a * 3)) if q == 9 else 0), r * math.sin(a) * (1.12 if q > 5 else 1) - (max(0, q - 5) * 2.4))) for a in [2 * math.pi * j / 28 for j in range(28)]])
    for U, W in zip(rows, rows[1:]):
        for j in range(28): bm.faces.new((U[j], U[(j + 1) % 28], W[(j + 1) % 28], W[j]))
    bm.faces.new(rows[0]); bm.normal_update(); bmesh.ops.solidify(bm, geom=bm.faces[:], thickness=1.8); bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    def sl(m, n, X=X):
        q = max(0, min(len(prof) - 2, next((i for i in range(len(prof) - 1) if prof[i + 1][1] <= m.y), len(prof) - 2))); f = (prof[q][1] - m.y) / (prof[q][1] - prof[q + 1][1]); rr = prof[q][0] + (prof[q + 1][0] - prof[q][0]) * f; zz = m.z + max(0, q + f - 5) * 2.4
        if m.y < 140 and n.x * (m.x - X) + n.z * zz < 0 and (abs(n.y) < 0.9 or m.y > 104): return LIN
        return (ERM if n1(m, 0.12, 3) < 0.6 else mix(ERM, ERMD, 0.35)) if m.y < 112 else GD if m.y < 115.4 else velvet(m, n)
    A.add(_obj('sleeve', bm), sl); A.add(blob((X, 199, 0), (15, 9, 15), seg=14, name='cap'), ermine, 90)
    K = Clay(1.2); K.limb([(X, 178, 0), (X + s * 2, 152, 0), (X, 126, 0), (X, 102, 0)], [8, 7.4, 6.6, 6.2], RT, k=0); K.limb([(X + 6, 150, 3), (X + 2, 126, 6), (X + 5, 104, 3)], [3, 3, 2.4], RT, k=1.5)
    if s > 0:   # closed about the sceptre, fore and aft
        K.egg((X, 92, 0), (10, 9, 11), RT, k=3)
        for i in range(4): z = -8.4 + i * 5.6; K.limb([(X + 9, 92, z), (X + 8, 82, z), (X - 2, 78, z), (X - 9, 84, z)], [3.4, 3.6, 3.2, 1.6], RT, k=0.8)
        K.limb([(X - 8, 94, 6), (X - 10, 87, 8), (X - 4, 82, 9)], [3.4, 3.2, 1.4], RT, k=0.8)
    else:       # open, long in the finger
        K.egg((X, 94, 1), (9, 9, 6.6), RT, k=3)
        for i in range(4): x = X - 7.5 + i * 5; K.limb([(x, 90, 2), (x * 1.0 + (i - 1.5) * 1.6, 77, 5), (x + (i - 1.5) * 2.6, 64, 3), (x + (i - 1.5) * 3, 52, -3)], [3.2, 3, 2.4, 0.4], RT, k=0.7)
        K.limb([(X + 8, 96, 3), (X + 15, 88, 8), (X + 17, 78, 9), (X + 15, 69, 6)], [3.4, 3, 2.2, 0.4], RT, k=0.9)
    o, p = K.build(1100, 'hand'); A.add(o, p); parts.append(A)

# ================================================================ the sceptre: gripped at its own origin, the thistle ahead along z
KEY = Part('Key', [44, 84, 0]); X = 44; sk = lambda pts, r, sub=1: skin([(X + x, 84 + y, z) for x, y, z in pts], r, sub=sub, name='sc')
KEY.add(sk([(0, 0, -58), (0, 0, 30), (0, 0, 108)], [4.2, 3.8, 4.4]), gd, 100); KEY.add(sk([(0, 0, -58), (0, 0, -70), (0, 0, -80)], [4.6, 3, 0.4]), gd, 40)
for z, r in ((-56, 7), (-22, 6), (22, 6), (64, 6.4), (100, 8.4), (110, 7)): o = lathe([(0, 2.6), (r, 2.6), (r + 1.4, 0), (r, -2.6), (0, -2.6)], seg=14, name='collar'); o.matrix_world = Matrix.Translation(Vector((X, 84, z))) @ Matrix.Rotation(math.pi / 2, 4, 'X'); bake_world(o); KEY.add(o, gd, 60)
KEY.add(blob((X, 84, 124), (13.5, 13.5, 14), seg=16, name='bulb'), lambda m, n: C(0x4c7a4a) if (math.floor(math.atan2(m.y - 84, m.x - X) * 3.2) + math.floor(m.z / 5)) % 2 else C(0x3a6440), 180)
for i in range(11): a = i * 2 * math.pi / 11; KEY.add(sk([(math.cos(a) * 11, math.sin(a) * 11, 120), (math.cos(a) * 17.5, math.sin(a) * 17.5, 117), (math.cos(a) * 22, math.sin(a) * 22, 123)], [2.4, 1.8, 0.2]), gd, 16)
for i in range(13): a = i * 2 * math.pi / 13; KEY.add(sk([(math.cos(a) * 7, math.sin(a) * 7, 133), (math.cos(a) * 12.5, math.sin(a) * 12.5, 150), (math.cos(a) * 16, math.sin(a) * 16, 165)], [3.6, 2.8, 0.4]), flat(C(0xb04a86) if i % 2 else C(0xd06aa0)), 18)
KEY.add(blob((X, 84, 148), (9, 9, 11), seg=14, name='light'), flat(GLOW(1)), 110)
K = Clay(1.1); K.limb([(X + 5, 84, -14), (X, 90, 4), (X - 6, 84, 20), (X, 78, 36), (X + 6, 84, 52), (X, 90, 68), (X - 5, 85, 84)], [2.4, 3.2, 3.2, 3, 2.8, 2.6, 0.8], RT, k=0); o, p = K.build(190, 'vine'); KEY.add(o, p); parts.append(KEY)

# ================================================================ what trails
T = Part('Tail', [0, 58, -4]); K = Clay(1.3)
for i in range(11): a = i * 2 * math.pi / 11 + 0.2; r = 9 + 9 * (i % 3); c, s_ = math.cos(a), math.sin(a); L = 12 + 9 * ((i * 5) % 4); K.limb([(c * r * 0.5, 74, s_ * r * 0.5 - 4), (c * r, 50, s_ * r - 5), (c * r * 1.3, 30, s_ * r * 1.2 - 8), (c * r * 1.5 + 4 * s_, max(4, 26 - L), s_ * r * 1.3 - 14 - i % 3 * 4)], [4.6, 4.4, 3.2, 0.5], RT, k=1.2)
o, p = K.build(1100, 'trail'); T.add(o, p); parts.append(T)
export('B_HollowKing', parts, out_path('B_HollowKing'), height=330, lean=0.5)
