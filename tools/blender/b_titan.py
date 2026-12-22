# The Stump Titan (boss, ward; resculpted, NOTES 365): a titan of stumps. Its body is one vast sawn trunk, bark in deep
# upright plates, tapering to a rooted waist; its shoulders are two more trunks sawn flat, their rings showing; in the hollow
# of its chest a knotted heart of light behind bars of living root. A squat stump of a head sits between, crowned with
# bracket and jagged broken wood, a split of a mouth and two lit knots under a heavy brow. Arms of whole logs, bound with
# roots, end in great crooked hands. Moss, caps and rot have the rest.
import sys, os, math, random
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from hum import *
from shelfkit import fan
from bkit import _obj
reset(); parts = []; rg = random.Random(8)
B0, B1, B2 = C(0x64452f), C(0x3a271a), C(0x836044); BK = bark(B0, B1, B2, f=(0.06, 0.012, 0.06), seed=211); LB = bark(B0, B1, B2, f=(0.075, 0.016, 0.075), seed=212, foot=(0, 64, C(0x2c1d14))); CLAW = flat(C(0x221711)); MOSS = [flat(C(0x55702c)), flat(C(0x3f5824)), flat(C(0x6e8636))]; WOOD, WOOD2 = C(0xc09a64), C(0x8a6438)
def plates(c, n=13, amp=4.2, f=0.035, seed=0):
    def fn(P): a = np.arctan2(P[:, 2] - c[2], P[:, 0] - c[0]); w = a * n / 2 + (noise3(P, f, seed) - 0.5) * 3.4; return amp * (np.minimum(1, np.abs(np.sin(w)) * 2.4) - 1)
    return fn
def sawn(P, c, up, r, rings=6, seed=0):
    """A sawn face: pale wood in rings, a crack across it, a rim of bark."""
    up = Vector(up).normalized(); q = Vector((0, 1, 0)).rotation_difference(up).to_matrix().to_4x4(); M = Matrix.Translation(Vector(c)) @ q; ob = lathe([(0, 2.2), (r * 0.5, 2.0), (r * 0.86, 1.4), (r * 0.98, 0), (r, -4), (0, -4)], seg=30, name='sawn'); deform(ob, lambda v: Vector((v.x * (1 + 0.05 * math.sin(math.atan2(v.z, v.x) * 5 + seed)), v.y, v.z * (1 + 0.05 * math.sin(math.atan2(v.z, v.x) * 5 + seed))))); ob.matrix_world = M; bake_world(ob); MI = M.inverted()
    P.add(ob, lambda m, n: WOOD); pr = projector(ob)
    for i in range(rings):
        rr = r * (0.16 + 0.76 * i / rings); pts = [tuple(M @ Vector((math.cos(a) * rr * (1 + 0.05 * math.sin(a * 5 + seed)), 6, math.sin(a) * rr * (1 + 0.05 * math.sin(a * 5 + seed))))) for a in [k * 2 * math.pi / 18 for k in range(19)]]; P.add(ribbon(pr, pts, r * 0.05, lambda p: up, lift=0.35, taper=False), flat(WOOD2))
    P.add(ribbon(pr, [tuple(M @ Vector((r * t, 6, r * 0.12 * math.sin(t * 9)))) for t in (0.02, 0.3, 0.6, 0.95)], r * 0.09, lambda p: up, lift=0.6), flat(C(0x2c1c12))); return ob
BODY = Part('Body', [0, 96, 0]); K = Clay(1.9)
K.limb([(0, 92, -2), (0, 112, -3), (0, 150, -4), (0, 186, -4), (0, 206, -10)], [44, 47, 55, 57, 38], BK, k=0, wide=(1.12, 1, 0.92)); K.egg((0, 98, -2), (44, 16, 36), BK, k=9)
for s in (-1, 1): K.limb([(s * 40, 190, 0), (s * 70, 212, -2), (s * 84, 226, -3)], [32, 30, 30], BK, k=10)
K.egg((0, 164, 56), (28, 33, 30), flat(C(0x24160e)), k=5, cut=True); K.bump(plates((0, 0, -3)))
b, bp = K.build(3600, 'body'); BODY.add(b, bp); pj = projector(b)
K = Clay(1.4); HB = flat(GLOW(1)); K.egg((-3, 168, 34), (15, 16, 12), HB, k=0); K.egg((9, 158, 34), (12, 14, 11), HB, k=6); K.egg((2, 148, 34), (9, 10, 9), HB, k=6); h, hp = K.build(260); BODY.add(h, hp)
def root(pts, r, tris=130): k = Clay(1.2); k.limb(pts, r, BK, k=0, n=5); o, p = k.build(tris); BODY.add(o, p)
root([(-34, 196, 34), (-20, 184, 56), (-12, 166, 58), (-22, 148, 55), (-30, 128, 38)], [6, 6.4, 5.4, 4.6, 3]); root([(33, 198, 34), (24, 180, 54), (10, 172, 60), (14, 150, 58), (28, 136, 44)], [6, 6.4, 5, 4.6, 3]); root([(-8, 206, 44), (2, 190, 57), (-3, 172, 61), (4, 150, 60), (-4, 126, 48)], [5, 5.4, 4.6, 4.4, 3]); root([(-32, 162, 42), (-14, 157, 60), (10, 160, 61), (32, 154, 46)], [4.4, 4, 3.8, 3.4], 100)
for s in (-1, 1):
    sawn(BODY, (s * 86, 254, -3), (s * 0.28, 1, 0), 28, 6, s); 
    for i in range(7): a = i * 0.9 + s; q = Vector((s * 86 + math.cos(a) * 29, 249, -3 + math.sin(a) * 28)); BODY.add(skin([tuple(q - Vector((0, 8, 0))), tuple(q + Vector((math.cos(a) * 1.5, 6, math.sin(a) * 1.5))), tuple(q + Vector((math.cos(a) * 2, 13 + (i % 3) * 6, math.sin(a) * 2)))], [(5, 3), (3.6, 2.2), 0.3], sub=1, name='splinter'), flat([WOOD2, B1, B0][i % 3]), 26)
for i, (y, x, r) in enumerate(((206, -22, 24), (198, 14, 27), (178, -34, 23), (170, 26, 25), (150, -10, 22), (138, 24, 17), (128, -26, 16))):
    d = Vector((x * 0.012, 0.1, -1)).normalized(); h = pj.ray_cast(Vector((x, y, -6)) + d * 100, -d, 110); (h[0] is not None) and fan(BODY, tuple(h[0] - d * 5), r, 8, d, i, tris=150, tilt=0.14)
for q in range(40):
    x = rg.uniform(-96, 96); z = rg.uniform(-40, 26); h = pj.ray_cast(Vector((x, 300, z)), Vector((0, -1, 0)), 160)
    if h[0] is None or h[1].y < 0.25: continue
    L = rg.uniform(11, 20); o = (h[1] + Vector((x * 0.008, 0, 0.3 if z > -5 else -0.4))).normalized(); BODY.add(skin([tuple(h[0] - h[1] * 3), tuple(h[0] + o * L * 0.45), tuple(h[0] + o * L * 0.8 + Vector((x * 0.08, -L * 0.6, 0)))], [(8, 5), (6, 3.6), 0.4], sub=1, name='moss'), MOSS[q % 3], 28)
grow_mushrooms(BODY, projector(*[p[0] for p in BODY.pieces[:1]]), [((-58, 236, 14), (-0.3, 1, 0.3), 22, 13), ((-48, 232, 20), (0, 1, 0.5), 15, 10), ((60, 238, -14), (0.3, 1, -0.2), 26, 15), ((50, 230, 16), (0.2, 1, 0.5), 14, 9)]); rot_patch(BODY.add, pj, (-46, 122, 26), (-0.7, 0, 0.7), 13, 5); sore(BODY.add, pj, (40, 116, 30), (0.6, 0, 0.8), 7, 8); shag(BODY, (0, 97, -2), 46, 36, 36, [flat(B1), MOSS[1], flat(B0), MOSS[0]], n=30, r=6.4, seed=6); parts.append(BODY)
for s in (-1, 1): parts.append(leg(s, (32, 100, -2), (39, 58, 9), (39, 21, -3), 24, LB, toes=4, foot=26, toe=21, toe_r=7.4, spread=26, claw=CLAW, tris=1250, voxel=1.7, thick=(1.0, 1.08, 1.0, 0.9, 1.0, 0.96, 0.92), pivot=(32, 96, -6), extra=lambda K, s: K.bump(plates((s * 37, 0, 0), 9, 2.8, 0.05, 3))))
for s in (-1, 1):
    def ex(K, s):
        for ph in (0.0, 2.1, 4.2):
            pts = []
            for q in range(8): t = q / 7; c = Vector((s * (87 + 14 * t), 196 - 118 * t, 0 + 22 * t * t)); a = ph + t * 5.2; rr = 25 - 3 * t; pts.append((c.x + math.cos(a) * rr, c.y, c.z + math.sin(a) * rr))
            K.limb(pts, [2.6, 4.4, 4.8, 4.8, 4.8, 4.6, 4.2, 2.4], BK, k=1.6)
        K.bump(plates((s * 94, 0, 8), 10, 2.8, 0.05, 5))
    A = arm(s, (84, 200, -2), (99, 138, -6), (102, 80, 24), 25, LB, fingers=4, flen=32, fr=7.4, claw=CLAW, tris=2000, voxel=1.7, aim=(-0.05, -0.85, 0.52), curl=(-0.12, -0.4, 0.2), fan=0.28, thick=(1.06, 1.02, 0.9, 0.86, 1.06, 1.0, 0.86), palm=1.35, delt=1.05, pivot=(74, 190, 4), extra=ex); pa = projector(A.main)
    for j, (y, z, r) in enumerate(((176, -12, 20), (120, -14, 17), (106, -10, 13))): d = Vector((s * 0.85, 0.12, -0.5)).normalized(); h = pa.ray_cast(Vector((s * 94, y, z)) + d * 80, -d, 90); (h[0] is not None) and fan(A, tuple(h[0] - d * 4), r, 7, d, j, tris=140, tilt=0.14)
    (rot_patch if s < 0 else sore)(A.add, pa, (s * 118, 112, 16), (s, 0, 0.4), 8, 17); parts.append(A)
HEAD = Part('Head', [0, 214, 10]); 
face(HEAD, (0, 240, 44), 29, 28, 26, BK, eye=(12, 5, 7), mouth=(16, 5.4, -13), teeth=(7, 8.5), brow=1.6, nose=1.1, jaw=1.5, cheek=1.1, sq=2.9, neck=[([(0, 204, 4), (0, 224, 30)], [32, 28])], tris=2000, voxel=1.4, extra=lambda K, zf: K.bump(plates((0, 0, 38), 11, 2.2, 0.06, 7)))
sawn(HEAD, (0, 267, 38), (0, 1, 0.05), 26, 6, 3)
for i in range(13):
    a = i * 0.483 + 0.2; f = max(0, math.sin(a)); q = Vector((math.cos(a) * 27, 262, 38 + math.sin(a) * 24)); L = rg.uniform(14, 30) * (1 - 0.35 * f); HEAD.add(skin([tuple(q - Vector((0, 9, 0))), tuple(q + Vector((math.cos(a) * 3, L * 0.45, math.sin(a) * 3))), tuple(q + Vector((math.cos(a) * 5, L, math.sin(a) * 5)))], [(6.4, 3.8), (4.4, 2.6), 0.3], sub=1, name='crown'), flat([B0, WOOD2, B1][i % 3]), 30)
for x, dx, r, y in ((-17, -0.6, 17, 254), (17, 0.6, 18, 256)): fan(HEAD, (x, y, 52), r, 7, (dx, 0.12, 1), int(r), tris=130, tilt=0.1)
grow_mushrooms(HEAD, projector(HEAD.pieces[0][0], HEAD.pieces[-17][0] if len(HEAD.pieces) > 17 else HEAD.pieces[0][0]), [((10, 270, 28), (0.2, 1, -0.2), 16, 10), ((-9, 270, 30), (-0.2, 1, 0), 11, 7.4)]); parts.append(HEAD)
export('B_Titan', parts, out_path('B_Titan'), height=250, reach=0.25)
