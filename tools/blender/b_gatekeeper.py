# The Gatekeeper (boss of the Broken Gate, NOTES 447). The keeper of the castle's inner gate, long dead, whose armour the roots have
# filled and grown too big for: a barrel of riveted iron split down the back by fungus, a red toadstool pushed up through the crown of
# its helm, and on each shoulder the top of a castle turret. It carries the gate itself for a shield, four lengths of plank bound in
# iron under the thistle, and the great key of it for a club.
# The shield is Plate0..3 (0 goes last), the key is its own part: the game (bossact.js) holds both in the hands.
import sys, os, math, random
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from hum import *
from shelfkit import fan
from bkit import _obj
reset(); parts = []; rg = random.Random(7)
I0, I1, I2, RU, RU2 = C(0x5c626c), C(0x3a3e48), C(0x868e9a), C(0x7a4a2a), C(0x573420); GD, GDD = C(0xc89a3e), C(0x8a6424); ST = [C(0xc2b498), C(0xaa9c82), C(0xd2c6ac), C(0x94866e)]; WD = [C(0x7c5534), C(0x8f673f), C(0x6c482c), C(0x9a7046)]; RED, REDD, CRM = C(0xb8382e), C(0x84241f), C(0xe6d8b4)
def iron(m, n):
    v = n1(m, 0.045, 3) * 0.65 + n1(m, 0.13, 4) * 0.35; p = mix(I0, I2, 0.75) if n.y > 0.45 else mix(I0, I1, 0.75) if n.y < -0.3 else I0
    return RU2 if v > 0.74 else mix(p, RU, 0.75) if v > 0.68 else p
RT = bark(ROOT, ROOT_D, ROOT_L, seed=51); MAIL = bark(C(0x34343a), C(0x222226), C(0x46464e), f=(0.4, 0.4, 0.4), seed=6)
def bx(P, c, h, paint, M=None, bev=0.0):
    bm = bmesh.new(); bmesh.ops.create_cube(bm, size=2.0)
    for v in bm.verts: v.co = Vector((v.co.x * h[0], v.co.y * h[1], v.co.z * h[2]))
    if bev: bmesh.ops.bevel(bm, geom=bm.edges[:], offset=bev, segments=1, affect='EDGES')
    ob = _obj('bx', bm); ob.matrix_world = Matrix.Translation(Vector(c)) @ (M or Matrix.Identity(4)); bake_world(ob); P.add(ob, paint if callable(paint) else flat(paint)); return ob
def rivet(P, p, r=2.0, col=I2): P.add(blob(tuple(p), (r, r, r), seg=8, name='rivet'), flat(col), 16)
def oval(prof, zk=0.86, c=(0, 0, 0), seg=30, M=None, name='plate'):
    ob = lathe(prof, seg=seg, name=name); ob.matrix_world = Matrix.Translation(Vector(c)) @ (M or Matrix.Identity(4)) @ Matrix.Diagonal((1, 1, zk, 1)); bake_world(ob); return ob
def root(P, pts, r, seed, thorn=2, tris=170, vx=1.3):
    k = Clay(vx); k.limb(pts, r, RT, k=0, n=6); g = random.Random(seed)
    for i in range(thorn): t = g.randrange(1, len(pts) - 1); q = Vector(pts[t]); d = Vector((g.uniform(-1, 1), g.uniform(0, 1), g.uniform(-0.2, 1))).normalized(); w = r[t]; k.limb([tuple(q), tuple(q + d * w * 1.9), tuple(q + d * w * 3.4 + Vector((0, w * 0.5, 0)))], [w * 0.62, w * 0.4, 0.3], RT, k=1.5)
    o, p = k.build(tris); P.add(o, p); return o

# ================================================================ the body
BODY = Part('Body', [0, 88, 0])
cu = oval([(0, 190), (26, 189), (42, 184), (57, 172), (64, 156), (65, 140), (62, 124), (56, 110), (53, 102), (56, 98), (53, 93), (0, 93)], 0.84)
def belly(v): return Vector((v.x, v.y, v.z * (1.12 if v.z > 0 else 1.0) + (6 * math.exp(-((v.y - 134) / 26) ** 2) if v.z > 10 else 0)))
deform(cu, belly); BODY.add(cu, iron); pj = projector(cu)
def band(y0, y1, r0, r1, paint, out=2.4):
    o = oval([(r0, y0), (r0 + out, y0 + 1), (r1 + out, y1 - 1), (r1, y1)], 0.84, name='band'); deform(o, belly); BODY.add(o, paint, 150)
band(116, 124, 58.6, 61.6, flat(GDD)); band(163, 171, 61.6, 58, flat(GDD)); band(94, 101, 54, 54, flat(I1), 3.4)
for y, r in ((120, 62.5), (167, 62.5)):
    for i in range(15):
        a = -0.35 + i / 14 * (math.pi + 0.7); o = Vector((math.cos(a), 0, math.sin(a))); h = pj.ray_cast(Vector((0, y, 0)) + o * 120, -o, 120); (h[0] is not None) and rivet(BODY, h[0] + o * 2.6, 2.3, GD)
bx(BODY, (0, 143, 61), (3.4, 21, 4), iron, Matrix.Rotation(0.02, 4, 'X'), 1.0)                                              # the keel down the middle
# a rent in the plate with what is inside showing
sore(BODY.add, pj, (-30, 146, 50), (-0.5, 0, 0.85), 9, 5); sore(BODY.add, pj, (36, 132, 44), (0.65, 0, 0.75), 6, 8)
# the skirt of plates, and the cloth of the gate guard hanging before and behind
for i in range(9):
    a = i / 9 * 2 * math.pi + 0.35
    if abs(math.sin(a)) > 0.9: continue
    o = Vector((math.cos(a), 0, math.sin(a))); M = Matrix.Rotation(-math.atan2(o.z, o.x) + math.pi / 2, 4, 'Y') @ Matrix.Rotation(-0.24, 4, 'X'); c = Vector((o.x * 55, 80, o.z * 46)); bx(BODY, c, (17, 17, 2.4), iron, M, 1.2); rivet(BODY, c + o * 6 + Vector((0, 11, 0)), 2.1, GD)
bm = bmesh.new()
for sg in (1, -1):
    W = 21 if sg > 0 else 24; rows, cols = 9, 7
    G = [[bm.verts.new(((c / (cols - 1) * 2 - 1) * W * (1 + 0.03 * r), 103 - r * 8.6 - (11 * abs(math.sin(c * 2.1 + sg)) if r == rows - 1 else 0), sg * ((52 if sg > 0 else 47) + 2.2 * math.sin(c * 1.4 + r * 0.6) + r * 1.1))) for c in range(cols)] for r in range(rows)]
    for r in range(rows - 1):
        for c in range(cols - 1): bm.faces.new((G[r][c], G[r][c + 1], G[r + 1][c + 1], G[r + 1][c]))
bm.normal_update(); bmesh.ops.solidify(bm, geom=bm.faces[:], thickness=1.6)
def cloth(m, n):
    e = abs(m.x) > 16.5 if m.z > 0 else abs(m.x) > 19; return GD if e else mix(RED, REDD, min(1, max(0, (n1(m, (0.16, 0.02, 0.1), 7) - 0.4) * 3)))
BODY.add(_obj('cloth', bm), cloth)
for p, r, c in (((0, 76, 55.5), (7.5, 8, 2.4), C(0x5c7a44)), ((0, 84, 56), (8.4, 5.4, 2.6), C(0x9a4a86)), ((0, 89.5, 55.6), (6, 4, 2.2), C(0xb666a0))): BODY.add(blob(p, r, seg=10, name='thistle'), flat(c), 40)
# the neck of root, and the roots that have come out over the plate
K = Clay(1.6); K.limb([(0, 176, -4), (0, 192, 0), (0, 204, 4)], [30, 23, 19], RT, k=0)
for i in range(7): a = i * 0.9; K.limb([(math.cos(a) * 24, 178, math.sin(a) * 20 - 2), (math.cos(a) * 21, 192, math.sin(a) * 18), (math.cos(a) * 15, 206, math.sin(a) * 13 + 4)], [6, 5.4, 4], RT, k=2)
o, p = K.build(700, 'neck'); BODY.add(o, p)
root(BODY, [(-22, 184, 24), (-34, 172, 44), (-26, 156, 58), (-40, 142, 54), (-54, 128, 38), (-58, 112, 20)], [6.4, 7, 6.4, 5.8, 5, 2.4], 1, 3, 260); root(BODY, [(26, 186, 20), (44, 172, 34), (52, 156, 34), (46, 138, 46), (54, 122, 32)], [6, 6.4, 5.6, 4.6, 2], 2, 2, 210)
root(BODY, [(-10, 92, 40), (-18, 100, 53), (-34, 104, 48), (-48, 112, 32)], [5, 5.4, 4.8, 2.6], 3, 1, 150)
# the back: the plate burst open, a mass of fungus standing out of it, lit in the cracks (the place to shoot it)
K = Clay(1.9); BK = bark(mix(FLESH(0.8), C(0x6a4a36), 0.35), mix(FLESH(0.35), C(0x3a261c), 0.65), FLESH(1), f=(0.05, 0.02, 0.05), seed=9); K.egg((0, 146, -50), (34, 38, 20), BK, k=0); K.egg((-14, 166, -52), (18, 17, 16), BK, k=8); K.egg((16, 130, -56), (19, 20, 15), BK, k=8); K.egg((-16, 126, -52), (15, 15, 14), BK, k=8)
o, p = K.build(900, 'back'); BODY.add(o, p); pb = projector(o)
for i, (x, y, r) in enumerate(((-12, 172, 20), (15, 160, 23), (-14, 148, 25), (10, 136, 26), (-8, 120, 21), (22, 118, 15))): fan(BODY, (x, y, -60), r, 8, (x * 0.012, 0.12, -1), i, tris=170, tilt=0.12)
for c, r in (((2, 170, -64), 5), ((-24, 160, -58), 5.5), ((0, 146, -74), 6), ((22, 146, -62), 5), ((-20, 134, -64), 5), ((4, 124, -70), 5.4)): BODY.add(blob(c, (r, r, r * 0.8), seg=12, name='sac'), flat(GLOW(1)), 60)
for i in range(9): a = math.pi * 1.5 + (i - 4) * 0.27; bx(BODY, (math.cos(a) * 60, 150 + 24 * math.sin(i * 1.7), math.sin(a) * 50), (7, 12, 1.8), iron, Matrix.Rotation(-a + math.pi / 2, 4, 'Y') @ Matrix.Rotation(0.7, 4, 'X') @ Matrix.Rotation(rg.uniform(-0.6, 0.6), 4, 'Z'))
# the turrets on its shoulders
def stone(i): return lambda m, n: mix(ST[(int(math.floor(m.y / 7)) * 3 + int(math.floor(math.atan2(m.z, m.x) * 5)) + i) % 4], ST[3], 0.4 if n.y < -0.4 else 0)
for s in (-1, 1):
    M = Matrix.Translation(Vector((s * 62, 170, -2))) @ Matrix.Rotation(-s * 0.3, 4, 'Z'); T = lambda ob: (setattr(ob, 'matrix_world', M @ ob.matrix_world), bake_world(ob))[0] if False else transform(ob, M)
    o = lathe([(0, 24), (24, 24), (31, 24), (31, 12), (27, 8), (24, 4), (23, -14), (18, -20), (0, -20)], seg=18, name='turret'); T(o); BODY.add(o, stone(s))
    for i in range(7):
        a = i / 7 * 2 * math.pi + 0.2; bad = s < 0 and i in (1, 2, 5); h = 3 if bad else 8; bm = bmesh.new(); bmesh.ops.create_cube(bm, size=2.0)
        for v in bm.verts: v.co = Vector((v.co.x * 4, v.co.y * h, v.co.z * 7.5))
        o = _obj('merlon', bm); o.matrix_world = M @ Matrix.Translation(Vector((math.cos(a) * 27, 24 + h - 1, math.sin(a) * 27))) @ Matrix.Rotation(-a, 4, 'Y'); bake_world(o); BODY.add(o, flat(ST[(i + (s > 0)) % 3]))
    if s > 0:
        o = lathe([(0, 66), (3, 62), (8, 52), (15, 40), (24, 29), (30, 23), (24, 24), (0, 24)], seg=16, name='hat'); deform(o, lambda v: Vector((v.x + max(0, v.y - 40) ** 1.5 * 0.09, v.y, v.z))); T(o); BODY.add(o, lambda m, n: CRM if n.y < -0.3 else mix(RED, REDD, 0.6 if (int(math.floor(m.y / 5)) + int(math.floor(math.atan2(m.z, m.x - 62) * 3))) % 3 == 0 else 0)); BODY.add(blob(tuple(M @ Vector((12.5, 64, 0))), (4, 4, 4), seg=10), flat(GD), 40)
    else:
        for q, r in (((-6, 25, 8), 11), ((8, 25, -6), 9)): st, cp = mushroom(tuple(M @ Vector(q)), (0.2 * s, 1, 0.1), 13, r); BODY.add(st, flat(FLESH(0.9)), 60); BODY.add(cp, lambda m, n: CAP(1) if n.y > -0.2 else GILL_A, 130)
grow_mushrooms(BODY, pj, [((-46, 172, 22), (-0.4, 0.9, 0.4), 12, 9), ((50, 178, 14), (0.3, 0.9, 0.3), 9, 6.5)])
# keys at its belt
for i, (x, y) in enumerate(((-40, 88), (-46, 84))): bx(BODY, (x, y - 12, 45 + i * 3), (1.4, 12, 1.4), flat(GD), Matrix.Rotation(0.12 * (i * 2 - 1), 4, 'Z')); bx(BODY, (x + 3 - i * 5, y - 21, 45 + i * 3), (3.6, 2.4, 1.2), flat(GD))
o = lathe([(9, 1.6), (11, 0), (9, -1.6), (7, 0), (9, 1.6)], seg=16, name='ring'); o.matrix_world = Matrix.Translation(Vector((-42, 90, 47))) @ Matrix.Rotation(1.4, 4, 'X'); bake_world(o); BODY.add(o, flat(I2)); parts.append(BODY)

# ================================================================ the head: a gate for a face
HEAD = Part('Head', [0, 198, 6]); H0 = Vector((0, 218, 8))
hm = oval([(0, 246), (19, 244), (27, 238), (29, 226), (30, 212), (31, 200), (29, 192), (23, 190), (0, 192)], 1.0, (0, 0, 8), seg=20); HEAD.add(hm, iron); ph = projector(hm)
HEAD.add(oval([(29.6, 232), (32, 231), (32, 227), (29.8, 226)], 1.0, (0, 0, 8), seg=20), flat(GD)); HEAD.add(oval([(31, 199), (33.6, 198), (33.2, 193), (29, 192)], 1.0, (0, 0, 8), seg=20), flat(GDD))
bx(HEAD, (0, 222, 37), (3.2, 24, 3.4), GD, None, 0.8)
for s in (-1, 1): bx(HEAD, (s * 13, 218.5, 35.6), (10.6, 5.4, 3.2), flat(C(0x120c0c)), Matrix.Rotation(s * 0.42, 4, 'Y')); bx(HEAD, (s * 14, 226, 35.6), (12, 2, 4.4), iron, Matrix.Rotation(s * 0.44, 4, 'Y') @ Matrix.Rotation(s * -0.14, 4, 'Z'), 0.6); bx(HEAD, (s * 14, 211.5, 36), (12, 1.8, 3.8), iron, Matrix.Rotation(s * 0.44, 4, 'Y'), 0.6)
HEAD.eyes = [{'at': [s * 12.5, 218.5, 38.2], 'r': 5.6, 's': s, 'out': [s * 0.36, 0.0, 0.93]} for s in (-1, 1)]
for x in (-18, -10.5, 10.5, 18):   # the portcullis over its mouth
    z = 8 + math.sqrt(max(1, 32.6 ** 2 - x * x)); bx(HEAD, (x, 201, z), (1.7, 9.5, 1.7), flat(I1)); HEAD.add(skin([(x, 193, z), (x, 186, z + 0.4)], [1.9, 0.3], sub=1, name='tip'), flat(I1), 14)
for y in (206.5, 199): 
    for s in (-1, 1): bx(HEAD, (s * 14, y, 8 + 29.6), (9, 1.3, 1.2), flat(I1), Matrix.Rotation(s * 0.46, 4, 'Y'))
# the toadstool up through its crown, the iron torn back round the stalk
for i in range(8): a = i * 0.785; bx(HEAD, (math.cos(a) * 15, 247, 6 + math.sin(a) * 15), (6, 6, 1.4), iron, Matrix.Rotation(-a + math.pi / 2, 4, 'Y') @ Matrix.Rotation(-0.85, 4, 'X') @ Matrix.Rotation(0.78, 4, 'Z'))
K = Clay(1.4); K.limb([(0, 236, 6), (-2, 248, 5), (-6, 260, 3)], [14, 12, 11], bark(FLESH(0.95), mix(FLESH(0.6), C(0x6a4a34), 0.4), FLESH(1), seed=4), k=0); o, p = K.build(200); HEAD.add(o, p)
M = Matrix.Translation(Vector((-8, 254, 3))) @ Matrix.Rotation(0.2, 4, 'Z') @ Matrix.Rotation(0.1, 4, 'X'); o, p = shroom_cap(M, 50, 31, seed=3, gills=24, tris=900, wob=0.07); HEAD.add(o, p); pc = projector(o)
for i in range(9): a = i * 2.4; r = 10 + i * 3.9; q = M @ Vector((math.cos(a) * r, 30 - r * 0.24, math.sin(a) * r)); HEAD.add(decal(pc, tuple(q), tuple((q - (M @ Vector((0, -20, 0)))).normalized()), 5.4 - i * 0.24, seg=12, rings=1, lift=0.5, wobble=0.2, seed=i), flat(SPOT))
root(HEAD, [(16, 240, 14), (25, 244, 18), (33, 232, 20), (31, 216, 24), (34, 204, 16)], [3.6, 4, 3.6, 3, 1.4], 6, 1, 120); parts.append(HEAD)

# ================================================================ the legs: short, thick, shod in iron
for s in (-1, 1):
    P = Part('LegFront' if s > 0 else 'LegBack', [s * 29, 92, 0]); K = Clay(1.5); P.joint = [[0, 54, 5], [0, 22, -2]]
    K.limb([(s * 28, 94, 0), (s * 31, 74, 3), (s * 33, 56, 5)], [23, 22, 17], RT, k=0); K.limb([(s * 33, 56, 5), (s * 34, 38, -1), (s * 34, 16, -2)], [16, 18.5, 17], iron, k=2); K.egg((s * 33, 57, 13), (15, 15, 11), iron, k=3); K.egg((s * 34, 36, 12), (5, 20, 8), iron, k=5)
    K.limb([(s * 34, 10, -10), (s * 35, 10, 8), (s * 38, 8, 28)], [15, 15, 13], iron, k=4, wide=(1.1, 0.95, 1)); o, p = K.build(900, floor=0.4); P.add(o, p); pl = projector(o)
    P.add(oval([(19.6, 44), (22.4, 43), (22, 38), (19, 37)], 1.0, (s * 34, 0, -1), seg=18), flat(GDD)); P.add(oval([(18.6, 24), (21.4, 23), (21, 18), (18, 17)], 1.0, (s * 34, 0, -2), seg=18), flat(I1))
    bx(P, (s * 33, 57, 25), (3, 11, 3), GD, Matrix.Rotation(-0.1, 4, 'X'), 0.8); root(P, [(s * 14, 84, 14), (s * 28, 74, 25), (s * 46, 66, 14), (s * 50, 56, -4), (s * 38, 50, -16)], [4, 4.6, 4.2, 3.6, 1.8], 11 + s, 1, 150); parts.append(P)

# ================================================================ the arms: hanging straight, a fist closed about whatever it holds
for s in (-1, 1):
    A = Part('ArmFront' if s > 0 else 'ArmBack', [s * 62, 166, 0]); A.joint = [[0, 118, 0], [0, 70, 0]]; K = Clay(1.4)
    K.limb([(s * 62, 170, 0), (s * 63, 146, 0), (s * 62, 118, 0)], [19, 18.5, 14.5], RT, k=0); K.limb([(s * 62, 122, 0), (s * 62, 100, 0), (s * 62, 76, 0)], [15, 18.5, 14], iron, k=1.5); K.egg((s * 62, 118, -7), (11, 12, 9), iron, k=3)
    for i in range(3): a = i * 2.1 + s; K.limb([(s * 62 + math.cos(a) * 16, 166, math.sin(a) * 15), (s * 62 + math.cos(a + 1) * 18, 146, math.sin(a + 1) * 17), (s * 62 + math.cos(a + 2) * 13, 124, math.sin(a + 2) * 13)], [4.4, 5, 3.6], RT, k=2)
    # the gauntlet: a fist round an axis that runs fore and aft
    K.egg((s * 62, 60, 0), (15, 13, 15), iron, k=3, e=3.2)
    for i in range(4): z = -10.5 + i * 7; K.limb([(s * 62 + 13, 58, z), (s * 62 + 10, 46, z), (s * 62 - 4, 43, z), (s * 62 - 12, 50, z)], [4.6, 4.8, 4.6, 4], iron, k=0.8)
    o, p = K.build(1150, 'arm'); A.add(o, p); A.add(oval([(18, 94), (21.6, 93), (20.4, 87), (17, 86)], 1.0, (s * 62, 0, 0), seg=18), flat(GD)); A.add(oval([(14.6, 78), (18.6, 77), (18.6, 71), (14, 70)], 1.0, (s * 62, 0, 0), seg=18), flat(GDD))
    for i in range(3): a = 0.6 + i * 1.0; rivet(A, (s * 62 + math.cos(a) * 18.4, 106, math.sin(a) * 18.4), 2)
    parts.append(A)

# ================================================================ the key: gripped at its own middle, the bow behind, the bit ahead
KEY = Part('Key', [62, 50, 0]); KG = lambda m, n: mix(GD, C(0xf0cc74), 0.6) if n.y > 0.4 else mix(GD, GDD, 0.8 if n.y < -0.3 else 0.25 if n1(m, 0.09, 5) > 0.55 else 0)
def tor(c, R, r, seg=20):
    o = lathe([(R + r * math.cos(t), r * math.sin(t)) for t in [i / 8 * 2 * math.pi for i in range(9)]], seg=seg, name='tor'); o.matrix_world = Matrix.Translation(Vector(c)) @ Matrix.Rotation(math.pi / 2, 4, 'Z'); bake_world(o); return o
KEY.add(skin([(62, 50, -34), (62, 50, 40), (62, 50, 122)], [6, 5.6, 6.4], sub=1, name='shaft'), KG, 120)
for c, R in (((62, 50, -58), 15), ((62, 68, -48), 12.5), ((62, 32, -48), 12.5)): KEY.add(tor(c, R, 4.2), KG, 200)
for z, r in ((-32, 9.4), (-22, 8), (24, 8.6), (62, 8), (108, 9.4), (122, 8.6)): o = lathe([(0, 3), (r, 3), (r + 1.4, 0), (r, -3), (0, -3)], seg=14, name='collar'); o.matrix_world = Matrix.Translation(Vector((62, 50, z))) @ Matrix.Rotation(math.pi / 2, 4, 'X'); bake_world(o); KEY.add(o, KG)
bx(KEY, (62, 22, 92), (4.6, 25, 19), KG, None, 1.4)
for z, y in ((78, -5), (92, -12), (105, -5)): bx(KEY, (62, y, z), (4.4, 11, 4.6), KG, None, 1)
bx(KEY, (62, 24, 92), (5.4, 6, 8), flat(C(0x2a1c10))); root(KEY, [(62, 60, 30), (71, 52, 42), (62, 42, 54), (53, 50, 66), (62, 59, 80)], [3.4, 3.8, 3.6, 3, 1.4], 21, 2, 150); KEY.add(skin([(62, 50, 122), (62, 50, 134), (62, 50, 143)], [6, 4, 0.6], sub=1, name='tip'), KG, 40); parts.append(KEY)

# ================================================================ the gate it carries, in four lengths
D = Vector((-12, 98, 74)); top = lambda x: 56 + 38 * math.sqrt(max(0, 1 - (x / 54) ** 2)); STRIP = [(-26, 0), (0, 26), (-52, -26), (26, 52)]
for k, (x0, x1) in enumerate(STRIP):
    P = Part('Plate%d' % k, list(D)); 
    for i in range(2):
        a, b = x0 + (x1 - x0) * i / 2, x0 + (x1 - x0) * (i + 1) / 2; bm = bmesh.new(); L, R = a + 0.5, b - 0.5; pr = [(L, -90 + rg.uniform(0, 5)), (R, -90 + rg.uniform(0, 5)), (R, top(R)), ((L + R) / 2, top((L + R) / 2) + 0.6), (L, top(L))]
        f = [bm.verts.new((x, y, 4.6)) for x, y in pr]; g = [bm.verts.new((x, y, -4.6)) for x, y in pr]; bm.faces.new(f); bm.faces.new(g[::-1]); [bm.faces.new((f[j], g[j], g[(j + 1) % 5], f[(j + 1) % 5])) for j in range(5)]; bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
        o = _obj('plank', bm); o.matrix_world = Matrix.Translation(D); bake_world(o); col = WD[(k * 2 + i) % 4]; P.add(o, lambda m, n, col=col: mix(col, C(0x3a2618), 0.45) if n1(m, (0.5, 0.02, 0.5), 3) > 0.62 or n.z < -0.5 else col)
    xm, w = (x0 + x1) / 2, (x1 - x0) / 2
    for y in (-62, 0, 48): bx(P, D + Vector((xm, y, 6)), (w - 0.3, 6.4, 2.2), iron, None, 0.7); bx(P, D + Vector((xm, y, -6)), (w - 0.3, 6, 1.6), flat(I1)); [rivet(P, D + Vector((x0 + (x1 - x0) * t, y, 8.6)), 2.4, I2) for t in (0.24, 0.76)]
    for xx in ([-52] if k == 2 else [52] if k == 3 else []): bx(P, D + Vector((xx * 0.985, -16, 0)), (3.4, 74, 7), iron, None, 0.8)
    n = 5; [bx(P, D + Vector(((a + b) / 2, (top(a) + top(b)) / 2 + 1, 0)), (math.hypot(b - a, top(b) - top(a)) / 2 + 0.5, 3.2, 7), iron, Matrix.Rotation(math.atan2(top(b) - top(a), b - a), 4, 'Z')) for a, b in [(x0 + (x1 - x0) * j / n, x0 + (x1 - x0) * (j + 1) / n) for j in range(n)]]
    bx(P, D + Vector((xm, -91, 0)), (w, 3.6, 7), iron, None, 0.8)
    if k == 0:   # the thistle on its shield, and the grip behind
        for r, z, c in ((25, 9.5, GD), (21, 11, RED)):
            bm = bmesh.new(); pr = [(math.cos(t) * r, 4 + math.sin(t) * r * 0.55 + r * 0.42) for t in [i / 8 * math.pi for i in range(9)]] + [(-r, 2), (-r * 0.8, -r * 0.55), (0, -r * 1.25), (r * 0.8, -r * 0.55), (r, 2)]; f = [bm.verts.new((x, y + 18, z + 1.6)) for x, y in pr]; g = [bm.verts.new((x, y + 18, 4)) for x, y in pr]; N = len(pr); bm.faces.new(f); [bm.faces.new((f[j], g[j], g[(j + 1) % N], f[(j + 1) % N])) for j in range(N)]; bmesh.ops.recalc_face_normals(bm, faces=bm.faces); o = _obj('sh', bm); o.matrix_world = Matrix.Translation(D); bake_world(o); P.add(o, flat(c))
        P.add(blob(tuple(D + Vector((0, 11, 14))), (7.4, 7, 3), seg=10, name='thistle'), flat(C(0x5c7a44)), 50)
        for t in (-0.75, -0.38, 0, 0.38, 0.75): e = Vector((math.sin(t), math.cos(t), 0)); P.add(skin([tuple(D + Vector((0, 14, 13.4)) + e * 2), tuple(D + Vector((0, 14, 14.6)) + e * 11), tuple(D + Vector((0, 14, 14.2)) + e * (18 - abs(t) * 4))], [3.4, 2.7, 0.3], sub=1, name='petal'), flat(C(0xa852a0) if abs(t) > 0.3 else C(0xc474bc)), 22)
        for t in (-1, 1): P.add(skin([tuple(D + Vector((0, 2, 13))), tuple(D + Vector((t * 7, 5, 13.6))), tuple(D + Vector((t * 13, 11, 13)))], [1.4, 2.4, 0.3], sub=1, name='leaf'), flat(C(0x5c7a44)), 22)
        bx(P, D + Vector((-8, 4, -17)), (3, 3, 17), flat(I1)); bx(P, D + Vector((-8, 26, -11)), (3, 3, 8), flat(I1)); bx(P, D + Vector((-8, -18, -11)), (3, 3, 8), flat(I1)); bx(P, D + Vector((-8, 4, -18)), (3.4, 25, 3.4), flat(WD[2]))
        root(P, [tuple(D + Vector(q)) for q in ((-20, -88, 8), (-8, -66, 14), (-20, -44, 12), (-10, -26, 13), (-24, -10, 10), (-20, 20, 8))], [6, 6.4, 6, 5, 4, 1.6], 31, 3, 240)
    if k == 1: fan(P, tuple(D + Vector((14, -34, 4))), 15, 5, (0.1, 0.1, 1), 3, tris=130, tilt=0.12); fan(P, tuple(D + Vector((8, -46, 4))), 11, 4, (-0.1, 0.1, 1), 5, tris=110, tilt=0.12)
    if k == 2:
        for x, y, a in ((-40, 34, 0.25), (-34, 22, -0.15)): e = D + Vector((x, y, 4)); d = Vector((a, 0.22, 1)).normalized(); P.add(skin([tuple(e), tuple(e + d * 22)], [0.9, 0.9], sub=0, name='arrow'), flat(WD[3]), 12); bx(P, e + d * 22, (0.5, 3.4, 4.4), flat(CRM), Matrix.Rotation(a, 4, 'Y'))
    if k == 3:
        e = D + Vector((38, -24, 4)); d = Vector((0.2, 0.1, 1)).normalized(); P.add(skin([tuple(e), tuple(e + d * 24)], [0.9, 0.9], sub=0, name='arrow'), flat(WD[3]), 12); bx(P, e + d * 24, (0.5, 3.4, 4.4), flat(RED))
        for q in range(3): bx(P, D + Vector((32 + q * 6, 30 - q * 5, 5.2)), (1.2, 9, 0.8), flat(C(0x3a2618)), Matrix.Rotation(-0.5, 4, 'Z'))
    parts.append(P)
export('B_Gatekeeper', parts, out_path('B_Gatekeeper'), height=246, lean=0.5)
