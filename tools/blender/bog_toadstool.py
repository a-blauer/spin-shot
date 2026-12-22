# Bogwater Toadstool (Spitter; resculpted, NOTES 371): a bloated bog toad that wears the toadstool grown out of its back like a
# shell. Squat, all belly and jowl, hide loose in folds and thick with warts, some of them lit; the great cap leans over it,
# rim bitten and dripping, moss and a few small caps on top. Wide lipless mouth, stub teeth, tongue hanging; eyes up on
# knuckles. Bowed arms with webbed hooked fingers, haunches folded behind. It squats and lobs spit.
import sys, os, math, random
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from hum import *
from bkit import _obj
reset(); parts = []; rg = random.Random(31)
G0, G1, G2 = C(0x4f7030), C(0x2a421c), C(0x7e9c44); HD = bark(G0, G1, G2, f=(0.08, 0.08, 0.08), seed=421); BL = bark(C(0xb0ac74), C(0x767048), C(0xd2ca94), f=(0.1, 0.1, 0.1), seed=422); MOSS = [flat(C(0x55702c)), flat(C(0x3f5824)), flat(C(0x7a9440))]; CLAW = flat(C(0x241f14)); BN = lambda m, n: mix(C(0xddd0a4), C(0x8a7a50), 0.5 - n.y * 0.4)
def hide(m, n): t = max(0, min(1, (21 - m.y + 9 * n1(m, 0.1, 3) - (4 if n.y > 0 else -5)) / 9)); return mix(HD(m, n), BL(m, n), t)
def warts(P, pj, c, count, reach, front, seed, rr=(1.6, 3.6), lit=5):
    g = random.Random(seed)
    for i in range(count):
        d = Vector((g.uniform(-1, 1), g.uniform(-0.3, 1), g.uniform(-1, 1))).normalized()
        if front(d): continue
        h = pj.ray_cast(Vector(c) + d * reach, -d, reach); r = g.uniform(*rr)
        if h[0] is None: continue
        k = lathe([(0, r * 0.6), (r * 0.5, r * 0.48), (r * 0.85, r * 0.16), (r * 1.05, -r * 0.25)], seg=7, name='wart'); k.matrix_world = Matrix.Translation(h[0]) @ Vector((0, 1, 0)).rotation_difference(h[1]).to_matrix().to_4x4(); bake_world(k); P.add(k, lambda m, n, c2=h[0], d2=h[1].copy(), r=r, L=(i % lit == 0): GLOW(1) if L and (m - c2).dot(d2) > r * 0.4 else mix(G2, C(0xa89a50), 0.45) if (m - c2).dot(d2) > r * 0.28 else mix(G0, G1, 0.3))
BODY = Part('Body', [0, 34, -4]); K = Clay(1.05); K.egg((0, 32, -12), (29, 21, 31), hide, k=0, e=2.2); K.egg((0, 22, 2), (27, 14, 24), hide, k=7); K.limb([(0, 46, 14), (0, 52, -8), (0, 44, -34)], [15, 19, 13], hide, k=8)
for s in (-1, 1):
    K.egg((s * 23, 25, -24), (14, 16, 17), hide, k=5); K.limb([(s * 12, 53, 14), (s * 20, 48, 0), (s * 22, 40, -16)], [4, 5.4, 4], hide, k=4); K.egg((s * 20, 34, 14), (9, 10, 10), hide, k=5)
    for i in range(3): K.limb([(s * 28, 36 - i * 7, -4 - i), (s * 30.6 - s * i * 0.6, 28 - i * 6, 6 - i * 2), (s * 24, 20 - i * 5, 16)], [1.8, 2.8, 1.8], hide, k=2)            # loose hide in folds down the flank
b, bp = K.build(1900, 'body', floor=0.4); BODY.add(b, bp); pj = projector(b); warts(BODY, pj, (0, 32, -12), 46, 60, lambda d: d.z > 0.4 or d.y > 0.72, 5)
M = Matrix.Translation(Vector((0, 60, -11))) @ Matrix.Rotation(-0.16, 4, 'X') @ Matrix.Rotation(0.05, 4, 'Z'); K = Clay(1.0); K.limb([(0, 44, -12), (0, 54, -12), (0, 62, -12)], [17, 13, 14], flat(FLESH(0.8)), k=0); o, p = K.build(240, 'stalk'); BODY.add(o, p)
cap, cp = shroom_cap(M, 44, 21, droop=-0.1, lip=4.4, seg=84, gills=30, tris=1500, wob=0.1, seed=7); BODY.add(cap, cp); pc = projector(cap); cap_spots(BODY, cap, M, [(0.5, 0.45, 7), (1.7, 0.62, 6), (2.7, 0.35, 6.4), (3.7, 0.66, 7), (4.6, 0.4, 5.6), (5.6, 0.68, 6), (0.2, 0.12, 5)], rim=44, glow=True)
for i in range(16):
    a = rg.uniform(0, 6.28); r = rg.uniform(4, 34); h = pc.ray_cast(Vector((math.cos(a) * r, 120, -11 + math.sin(a) * r)), Vector((0, -1, 0)), 90)
    if h[0] is None: continue
    o = (h[1] + Vector((math.cos(a) * 0.4, 0, math.sin(a) * 0.4))).normalized(); BODY.add(skin([tuple(h[0] - h[1] * 1.5), tuple(h[0] + o * 3.2), tuple(h[0] + o * 5 + Vector((math.cos(a) * 3, -3, math.sin(a) * 3)))], [(5, 3.2), (3.6, 2.2), 0.3], sub=1, name='moss'), MOSS[i % 3], 22)
grow_mushrooms(BODY, pc, [((-20, 74, -22), (-0.3, 1, -0.2), 13, 7.6), ((-27, 70, -14), (-0.5, 1, 0.1), 9, 5.6), ((22, 76, -28), (0.4, 1, -0.4), 10, 6)], glow_spots=False)
for i in range(13):                                                                    # ooze hanging in ropes from the brim
    a = i / 13 * 6.283 + rg.uniform(-0.15, 0.15); q = M @ Vector((math.cos(a) * 41, -3.4, math.sin(a) * 41)); L = rg.uniform(4, 13)
    if q.z > 22 and abs(q.x) < 20: L *= 0.35
    BODY.add(skin([tuple(q + Vector((0, 1.6, 0))), tuple(q - Vector((0, L * 0.6, 0))), tuple(q - Vector((0, L, 0))), tuple(q - Vector((0, L + 1.6, 0)))], [1.2, 0.7, 1.5, 0.2], sub=1, name='drip'), flat(GLOW(0.95)), 34)
rot_patch(BODY.add, pj, (-31, 30, -8), (-1, 0.1, 0), 6, 4); parts.append(BODY)
def web(P, base, tips, paint):
    bm = bmesh.new(); b0 = bm.verts.new(base); T = [bm.verts.new(t) for t in tips]
    for a, c in zip(T, T[1:]): m = bm.verts.new(b0.co.lerp((a.co + c.co) / 2, 0.74)); bm.faces.new((b0, a, m)); bm.faces.new((b0, m, c))
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bmesh.ops.solidify(bm, geom=bm.faces[:], thickness=0.7); P.add(_obj('web', bm), paint)
def limb(role, s, pts, rad, pv, joint, foot, L, tris):
    K = Clay(0.72); K.limb([(p[0] * s, p[1], p[2]) for p in pts], rad, hide, k=0); f = Vector((foot[0] * s, 2.4, foot[1])); T = []
    for q in range(4): a = (q - 1.5) * 0.42 + s * 0.34; d = Vector((math.sin(a), 0, math.cos(a))); e = f + d * L * (1 - 0.1 * abs(q - 1.5)); K.limb([tuple(f), tuple(f + d * L * 0.55 + Vector((0, 1.2, 0))), tuple(e + Vector((0, -0.6, 0)))], [2.6, 1.9, 1.6], hide, k=1); K.egg(tuple(e), (2.1, 1.7, 2.1), hide, k=0.8); T.append((e, d))
    o, p = K.build(tris, floor=0.4); P = Part(role, [s * pv[0], pv[1], pv[2]]); P.add(o, p); P.joint = joint; web(P, f + Vector((0, 0.2, 0)), [e - d * 2 + Vector((0, -0.6, 0)) for e, d in T], lambda m, n: mix(G2, C(0xa89a50), 0.3))
    for e, d in T: P.add(skin([tuple(e + Vector((0, 0.3, 0))), tuple(e + d * 2.6 + Vector((0, 0.4, 0))), tuple(e + d * 5.4 - Vector((0, 1.8, 0)))], [1.3, 1, 0.12], sub=1, name='claw'), CLAW, 20)
    pl = projector(o); warts(P, pl, ((pts[1][0]) * s, pts[1][1], pts[1][2]), 12, 30, lambda d: d.y < -0.1 or d.x * s < -0.2, 9 + int(s), (1.2, 2.4), 9); parts.append(P)
for s in (-1, 1): limb('LegFront' if s > 0 else 'LegBack', s, [(22, 28, -26), (36, 32, -10), (40, 27, -4), (36, 16, -20), (33, 7, -30), (34, 3.6, -24)], [13, 10.5, 7.6, 6.4, 4.2, 3.6], (24, 28, -22), [[s * 40, 27, -4], [s * 33, 7, -30]], (35, -20), 13, 900)
for s in (-1, 1): limb('ArmFront' if s > 0 else 'ArmBack', s, [(21, 34, 15), (31, 25, 14), (33.5, 19, 17), (30, 10, 24), (28, 4, 27)], [9, 7, 5.4, 4.4, 3.4], (20, 30, 18), [[s * 33.5, 19, 17], [s * 28, 4, 27]], (28, 28), 11, 760)
HEAD = Part('Head', [0, 38, 18]); K = Clay(0.8); K.egg((0, 40, 26), (25, 14, 19), hide, k=0, e=2.15); K.egg((0, 38, 40), (21, 9.6, 12), hide, k=6); K.egg((0, 28, 31), (22, 8, 18), hide, k=4); K.egg((0, 21, 26), (17, 8, 13), BL, k=5)
for s in (-1, 1):
    K.egg((s * 14.5, 52, 30), (8.4, 8.4, 8.4), HD, k=3); K.egg((s * 15.6, 53, 35), (6.4, 5.8, 5.6), flat(C(0x15180c)), k=1, cut=True); K.limb([(s * 7, 57, 32), (s * 14, 60.6, 34.4), (s * 22, 56.4, 32)], [2.2, 2.6, 1.8], HD, k=1.4)       # knuckle, socket, heavy lid
    K.egg((s * 4, 44.6, 50.6), (1.4, 1.1, 2), flat(BLACK), k=0.6, cut=True); K.limb([(s * 23, 34, 28), (s * 24, 28, 30), (s * 19, 23, 34)], [4, 5, 3.4], hide, k=3)
def maw(Q): x = np.abs(Q[:, 0]) / 21.5; return np.maximum(np.abs(Q[:, 1] - (34.6 - 2.8 * x * x + 0.9 * np.cos(Q[:, 0] * 0.5))) - 4.0 * np.sqrt(np.maximum(0.02, 1 - x ** 2)), 30 - Q[:, 2]) * 0.8
K.field(maw, (-22, 24, 24), (22, 44, 60), flat(MOUTH), k=0.8, cut=True); o, p = K.build(2000); HEAD.add(o, p); ph = projector(o); HEAD.eyes = [{'at': [s * 15.2, 53, 34.4], 'r': 5.6, 's': s, 'out': [s * 0.5, 0.28, 0.82]} for s in (-1, 1)]
HEAD.add(blob((0, 34, 33), (12, 3.2, 4), seg=12, name='throat'), flat(GLOW(0.8)), 40); warts(HEAD, ph, (0, 40, 26), 44, 50, lambda d: d.y < 0.05 or (d.z > 0.86 and d.y < 0.4) or (abs(d.x) > 0.3 and d.y > 0.35 and d.z > 0.0), 15, (1.2, 2.6), 7)
for i in range(15): x = -17.5 + i * 2.5; z = 51.2 - (abs(x) / 21) ** 2 * 12; L = 2.8 + (i * 7 % 3) * 0.9; y = 38.4 - (x / 21.5) ** 2 * 5; HEAD.add(skin([(x, y + 1, z - 1), (x, y - L, z - 0.4)], [1.2, 0.2], sub=1, name='t'), BN, 14)
for i in range(12): x = -15 + i * 2.7; z = 49 - (abs(x) / 21) ** 2 * 11; y = 31.2 - (x / 21.5) ** 2 * 0.6; HEAD.add(skin([(x, y - 1, z - 1), (x, y + 2.4 + (i % 3) * 0.7, z - 0.4)], [1.1, 0.2], sub=1, name='t'), BN, 14)
HEAD.add(skin([(-2, 32, 40), (-3, 32.4, 50), (-5, 27, 56), (-6.4, 18, 56.4), (-6, 11, 58.6)], [(6, 1.8), (5.6, 1.7), (5, 1.6), (4.6, 1.7), (2.2, 1)], sub=2, name='tongue'), lambda m, n: mix(C(0xb04a52), C(0x7a2a36), 0.5 - n.z * 0.4), 200)
rot_patch(HEAD.add, ph, (18, 34, 44), (0.7, 0.1, 0.6), 4, 8); parts.append(HEAD); export('BogToadstool', parts, out_path('BogToadstool'), height=82, beast=True)
