# Rootbound Knight (NOTES 152, resculpted 365), the Rot: a knight of the old abbey, long dead, his plate held up by the roots
# that have grown through it. A keeled breastplate split and lit from within, a gorget, layered pauldrons, a skirt of plates
# over torn cloth, a great helm with a lit slit and roots grown out of the top like antlers; one arm a steel gauntlet, the
# other all root, twisted into a great club set with thorns. It walks you down and swings.
# Run: python3 tools/blender/rootbound_knight.py   (writes tools/blender/out/RootboundKnight.json)
import sys, os, math, random
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from hum import *
from bkit import _obj
reset(); parts = []
P0, P1, P2, RU, RU2 = C(0x6f737c), C(0x454850), C(0x969aa4), C(0x7a4426), C(0x55301c)
def plate(m, n):
    v = n1(m, 0.06, 3) * 0.65 + n1(m, 0.17, 4) * 0.35; p = mix(P0, P2, 0.7) if n.y > 0.45 else mix(P0, P1, 0.75) if n.y < -0.3 else P0
    return RU2 if v > 0.735 else mix(p, RU, 0.8) if v > 0.665 else p
RT = bark(ROOT, ROOT_D, ROOT_L, seed=51); MAIL = bark(C(0x34343a), C(0x222226), C(0x46464e), f=(0.5, 0.5, 0.5), seed=6); CL = bark(C(0x5a1a1e), C(0x32100f), C(0x74282a), f=(0.2, 0.02, 0.2), seed=7)
def rivets(P, pj, pts, out, r=1.25, paint=flat(P2)):
    for p in pts:
        o = Vector(out(Vector(p))).normalized(); h = pj.ray_cast(Vector(p) + o * 30, -o, 60)
        if h[0] is not None: P.add(blob(tuple(h[0]), (r, r, r), seg=8, name='rivet'), paint, 14)
def shell(c, r, ang, M=None, lip=1.4, sq=2.3):
    """A curved plate: the part of an egg above the angle ang (from its top), turned out at the rim."""
    pr = [(math.sin(t) ** (2 / sq) * r[0], math.cos(t) ** (2 / sq) * r[1] if t < math.pi / 2 else math.cos(t) * r[1]) for t in [ang * i / 7 for i in range(8)]]; y = pr[-1][1]; R0 = pr[-1][0]; pr += [(R0 + lip, y - 0.6), (R0 + lip * 0.8, y - 2.0), (R0 - 1.2, y - 1.2), (R0 * 0.6, y + 2)]
    ob = lathe(pr, seg=30, name='plate'); ob.matrix_world = Matrix.Translation(Vector(c)) @ (M or Matrix.Identity(4)) @ Matrix.Diagonal((1, 1, r[2] / r[0], 1)); bake_world(ob); return ob
BODY = Part('Body', [0, 84, 0]); K = Clay(1.1)
K.limb([(0, 88, 0), (0, 100, 0), (0, 116, 1), (0, 134, 0), (0, 147, -1)], [20, 19, 24, 26, 19], plate, k=0, wide=(1.18, 1, 0.92)); K.egg((0, 126, 14), (17, 17, 13), plate, k=8); K.egg((0, 124, 25), (2.6, 19, 5.5), plate, k=5)     # the breastplate and its keel
K.egg((0, 98, 0), (30, 4, 24), plate, k=1.2, cut=False, e=3.5); K.egg((0, 99.5, 0), (40, 1.0, 40), flat(C(0x2a2a30)), k=0.8, cut=True)
for x0, y0, x1, y1, w in ((-3, 142, 2, 131, 2.8), (2, 131, -5, 121, 3.4), (-5, 121, 3, 110, 3.0), (3, 110, -1, 101, 2), (-5, 121, -14, 115, 2), (2, 131, 12, 127, 2)): K.limb([(x0, y0, 27), (x1, y1, 27)], [w, w * 0.9], flat(C(0x1c1416)), k=0.6, cut=True, wide=(1, 1, 3.4))
b, bp = K.build(2300, 'body'); BODY.add(b, bp); pj = projector(b); BODY.add(blob((0, 121, 8), (17, 21, 15), name='glow'), flat(GLOW(0.95)), 120)
BODY.add(lathe([(12, 158), (15, 156), (17, 150), (20, 146), (19, 143), (12, 147)], c=(0, 0, 0), seg=26, name='gorget'), plate)
rivets(BODY, pj, [(math.cos(a) * 26, y, math.sin(a) * 22) for y in (95.5,) for a in [i * math.pi / 8 for i in range(16)]] + [(s * x, y, 26) for s in (-1, 1) for x, y in ((18, 138), (22, 126), (21, 113))], lambda p: (p.x, 0, p.z))
def root(P, pts, r, seed, thorn=2, tris=170):
    k = Clay(0.95); k.limb(pts, r, RT, k=0, n=6); rg = random.Random(seed)
    for i in range(thorn): t = rg.randrange(1, len(pts) - 1); q = Vector(pts[t]); d = Vector((rg.uniform(-1, 1), rg.uniform(0, 1), rg.uniform(0, 1))).normalized(); k.limb([tuple(q), tuple(q + d * 6), tuple(q + d * 11 + Vector((0, 2, 0)))], [r[t] * 0.7, r[t] * 0.4, 0.25], RT, k=1)
    o, p = k.build(tris); P.add(o, p); return o
root(BODY, [(-1, 104, 16), (4, 108, 29), (12, 104, 27), (22, 108, 20), (28, 118, 8), (24, 132, -8)], [3.4, 3.6, 3.2, 2.9, 2.4, 1.4], 1); root(BODY, [(-3, 122, 18), (-9, 126, 29), (-18, 122, 24), (-27, 128, 12), (-26, 140, -2), (-14, 150, -16)], [3.6, 3.8, 3.4, 3.0, 2.4, 1.4], 2); root(BODY, [(2, 132, 18), (6, 138, 28), (13, 146, 22), (15, 156, 12), (10, 164, 2)], [3, 3.2, 2.8, 2.2, 1.0], 3)
root(BODY, [(4, 88, -14), (-8, 100, -26), (6, 114, -28), (-6, 130, -27), (8, 144, -20), (3, 156, -10)], [4, 4.6, 4.2, 4, 3.4, 1.6], 4, thorn=4, tris=260)
bm = bmesh.new(); F = []                                                                                                        # torn cloth before and behind
for zz, sg in ((19, 1), (-19, -1)):
    G = [[bm.verts.new((x * (1 + 0.1 * r), 92 - r * 9 - (8 * abs(math.sin(x * 0.9 + sg)) if r == 5 else 0), zz + sg * (2.6 * math.sin(x * 0.55 + r * 0.3) + r * 0.6))) for x in range(-14, 15, 4)] for r in range(6)]
    for r in range(5):
        for j in range(len(G[0]) - 1): bm.faces.new((G[r][j], G[r][j + 1], G[r + 1][j + 1], G[r + 1][j])); 
bm.normal_update(); th = bmesh.ops.solidify(bm, geom=bm.faces[:], thickness=1.2); BODY.add(_obj('cloth', bm), CL)
for s in (-1, 1):
    for i, a in enumerate((0.25, 0.95, -0.45)): M = Matrix.Rotation(-s * 0.32, 4, 'Z'); c = Vector((s * math.cos(a) * 23, 86, math.sin(a) * 19)); t = blob(tuple(c), (11, 13, 3.4), e=0.7, rot=(0, math.atan2(s * math.cos(a), math.sin(a)), 0), seg=16, name='tasset'); BODY.add(t, plate, 110)
sore(BODY.add, pj, (-20, 106, 12), (-0.8, 0, 0.5), 4, 6); parts.append(BODY)
def grow(K, s): pass
for s in (-1, 1):
    X = s; P = Part('LegFront' if s > 0 else 'LegBack', [s * 15, 82, 0]); K = Clay(1.05)
    K.limb([(s * 14, 84, 0), (s * 16, 66, 4), (s * 17, 50, 6)], [13, 12.5, 9.5], plate, k=0); K.limb([(s * 17, 50, 6), (s * 17.5, 36, 0), (s * 18, 20, -2), (s * 18, 9, -2)], [8.6, 11, 9, 8.4], plate, k=1)
    K.egg((s * 17, 49, 12), (8.6, 9, 6.5), plate, k=2); K.egg((s * 17.6, 34, 7), (3, 14, 5.5), plate, k=3); K.egg((s * 17, 49, 18.5), (2.2, 7, 2.6), plate, k=2); K.limb([(s * 17, 56, -6), (s * 17, 44, -5)], [6, 6], MAIL, k=1)
    K.limb([(s * 18, 6.5, -5), (s * 19, 6.6, 6), (s * 21, 5.0, 17), (s * 22, 3.0, 28)], [7.4, 7.6, 6.6, 1.6], plate, k=2, wide=(1.1, 0.95, 1)); K.egg((s * 19.6, 10, 9), (9.5, 1.0, 1.0), flat(C(0x2a2a30)), k=0.5, cut=True); K.egg((s * 20.4, 9, 15), (9, 0.9, 0.9), flat(C(0x2a2a30)), k=0.5, cut=True)
    P.joint = [[0, 50, 6], [0, 20, -2]]; o, p = K.build(1000, floor=0.5); P.add(o, p); pl = projector(o); rivets(P, pl, [(s * 17 + d, 49, 20) for d in (-6, 6)], lambda q: (0, 0, 1), 1.1); root(P, [(s * 10, 74, 8), (s * 20, 62, 15), (s * 26, 48, 5), (s * 20, 34, -9), (s * 12, 22, 0)], [2.6, 2.8, 2.6, 2.2, 1.0], 7 + s, thorn=1, tris=130); parts.append(P)
def pauldron(P, s):
    for i, (dx, dy, r) in enumerate(((0, 0, 17), (3.6, -8.5, 15.6), (6.6, -16.5, 14))): o = shell((s * (36 + dx), 142 + dy, 0), (r, 12.5, r * 1.02), 1.42, Matrix.Rotation(-s * (0.5 + 0.12 * i), 4, 'Z')); P.add(o, plate, 330)
    pp = projector(P.pieces[-3][0]); rivets(P, pp, [(s * 36 + math.cos(a) * 14, 148, math.sin(a) * 14) for a in (0.6, 1.57, 2.5, -0.6, -1.57, -2.5)], lambda q: (q.x - s * 36, 8, q.z), 1.3)
A = Part('ArmBack', [-34, 142, 2]); A.joint = [[0, 111, -2], [0, 80, 14]]; K = Clay(1.0); K.limb([(-34, 142, 0), (-40, 126, -1), (-43, 112, -2)], [11, 9.6, 8], MAIL, k=0); K.limb([(-43, 112, -2), (-43, 98, 5), (-42, 80, 14)], [8.4, 10.4, 8], plate, k=1); K.egg((-44, 111, -5), (9, 8.5, 9), plate, k=2); K.limb([(-42, 85, 12), (-42, 78, 15)], [11.5, 9.5], plate, k=1)
K.egg((-41, 70, 18), (7, 8.6, 9), plate, k=2, e=2.8)
for i in range(4): x = -46.5 + i * 3.7; K.limb([(x, 66, 23), (x + 0.4, 58, 26), (x + 1.2, 53, 20), (x + 1.4, 56, 14)], [2.4, 2.5, 2.2, 1.8], plate, k=0.8)
K.limb([(-35, 72, 20), (-33, 63, 26), (-36, 57, 27)], [2.7, 2.6, 2.0], plate, k=1); o, p = K.build(1200); A.add(o, p); pauldron(A, -1); parts.append(A)
A = Part('ArmFront', [38, 150, 2]); K = Clay(1.05); K.limb([(35, 143, 0), (43, 124, -1), (47, 106, 4), (47, 88, 16), (46, 70, 28)], [11, 12, 11.5, 13, 14], RT, k=0)
rg = random.Random(3)
for i in range(5):
    a0 = i * 1.2566; pts = [(37 + 10 * math.sin(a0) + 8 * t, 138 - 74 * t, -2 + 34 * t * t + 11 * math.cos(a0 + t * 4.5)) for t in (0.0,)]
    pts = []
    for q in range(7):
        t = q / 6; c = Vector((36 + 11 * min(1, t * 1.6), 140 - 76 * t, 32 * t * t)); a = a0 + t * 4.4; rr = 10 + 5 * t; pts.append((c.x + math.cos(a) * rr, c.y, c.z + math.sin(a) * rr))
    K.limb(pts, [2.6, 3.4, 3.6, 3.8, 4.4, 4.8, 3.6], RT, k=1.6)
K.egg((45, 56, 36), (18, 19, 18), RT, k=6); K.egg((50, 46, 44), (13, 12, 12), RT, k=5); K.bump(lambda P: (noise3(P, 0.12, 5) - 0.5) * 3.4 * np.clip((86 - P[:, 1]) / 14, 0, 1)); o, p = K.build(1700); A.add(o, p); pa = projector(o)
for i, d in enumerate(((0.2, -0.6, 1), (0.9, -0.2, 0.7), (-0.7, -0.4, 0.8), (1, -0.4, -0.3), (-0.9, 0.2, -0.1), (0.2, -1, -0.2), (0.4, 0.5, 1), (0, -0.4, -1))): d = Vector(d).normalized(); h = pa.ray_cast(Vector((46, 53, 38)) + d * 50, -d, 60); q = h[0] if h[0] is not None else Vector((46, 53, 38)) + d * 18; A.add(skin([tuple(q - d * 3), tuple(q + d * 6), tuple(q + d * (13 + i % 3 * 3) + Vector((0, 3, 0)))], [4.2, 2.5, 0.2], sub=1, name='thorn'), flat(mix(ROOT_D, BLACK, 0.4)), 34)
sore(A.add, pa, (56, 60, 50), (0.6, 0.2, 0.8), 5, 9); pauldron(A, 1); grow_mushrooms(A, projector(A.pieces[2][0] if len(A.pieces) > 2 else o), [((38, 156, -4), (0.2, 1, -0.2), 10, 7), ((46, 152, 5), (0.5, 1, 0.3), 7, 5)]); parts.append(A)
HEAD = Part('Head', [0, 156, 4]); K = Clay(0.95)
K.limb([(0, 154, 3), (0, 166, 4), (0, 178, 4)], [14.5, 15.5, 15], plate, k=0, wide=(1, 1, 1.05)); K.egg((0, 184, 4), (14.5, 10, 15.5), plate, k=3); K.egg((0, 169, 14), (6, 15, 10), plate, k=6); K.egg((0, 166, 25), (1.8, 18, 3.2), plate, k=2.4); K.egg((0, 177.5, 19), (14, 1.9, 9), flat(BLACK), k=0.6, cut=True, e=3)
for s in (-1, 1):
    for i in range(3): K.egg((s * 7, 169 - i * 5.6, 21), (2.9, 1.5, 7), flat(BLACK), k=0.4, cut=True, rot=(0, 0, -s * 0.35))
K.egg((0, 173, 4), (22, 1.6, 21), plate, k=1, e=2) if False else None
o, p = K.build(1500, 'helm'); HEAD.add(o, p); HEAD.add(blob((0, 177.5, 6), (14, 1.7, 9.5), name='slit'), flat(GLOW(1)), 60); ph = projector(o); rivets(HEAD, ph, [(math.sin(a) * 15, 185, 4 + math.cos(a) * 15) for a in (0.5, -0.5, 1.2, -1.2, 2, -2)], lambda q: (q.x, 0, q.z - 4), 1.1)
for s in (-1, 1):
    k = Clay(0.95); k.limb([(s * 6, 186, 0), (s * 13, 200, -6), (s * 22, 212, -7), (s * 27, 226, -2)], [4.6, 3.9, 2.9, 0.5], RT, k=0); k.limb([(s * 13, 200, -6), (s * 9, 212, -2), (s * 11, 224, 3)], [3.2, 2.2, 0.4], RT, k=1.4); k.limb([(s * 21, 211, -7), (s * 31, 213, -11), (s * 37, 221, -11)], [2.6, 1.9, 0.4], RT, k=1.2); k.limb([(s * 15, 203, -6), (s * 17, 208, -14), (s * 15, 218, -19)], [2.4, 1.6, 0.4], RT, k=1.2); k.limb([(s * 6, 186, 0), (s * 14, 182, 8), (s * 16, 170, 11), (s * 11, 160, 13)], [3.4, 2.6, 2.0, 0.8], RT, k=1.4); o, p = k.build(560); HEAD.add(o, p)
parts.append(HEAD); export('RootboundKnight', parts, out_path('RootboundKnight'), height=232)
