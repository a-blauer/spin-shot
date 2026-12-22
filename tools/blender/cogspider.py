# Cogspider (Leaper; resculpted, NOTES 371): a spider the size of a dog that the Works' iron grew into. A plated thorax slung low
# under a cap gone hard as cast iron, its rim cut into the teeth of a cog, rivets and a boss on top; behind it a swollen pale
# sac banded with iron straps and lit from inside. Eight long legs of black rod with brass knuckles, a piston along each
# thigh, ending in spikes. A small wicked head: eight lit eyes in two rows, brass hooks for jaws, a pair of feelers.
import sys, os, math, random
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from hum import *
reset(); parts = []; rg = random.Random(8)
I0, I1, I2 = C(0x4a4650), C(0x25232a), C(0x77727e); IR = bark(I0, I1, I2, f=(0.12, 0.12, 0.12), seed=411); B0, B1, B2 = C(0xb8842c), C(0x6e4a18), C(0xe2b45a); BR = bark(B0, B1, B2, f=(0.2, 0.2, 0.2), seed=412); HD = bark(C(0x3a2a22), C(0x1c1310), C(0x5a4234), f=(0.12, 0.12, 0.12), seed=413)
BODY = Part('Body', [0, 44, 0]); K = Clay(0.8); K.egg((0, 44, 4), (17, 11, 19), HD, k=0); K.egg((0, 40, -4), (13, 9, 16), HD, k=5); K.limb([(0, 44, -14), (0, 45, -22)], [7, 6], IR, k=2)
for i in range(4): z = 16 - i * 8.5; K.limb([(-15, 40, z), (-9, 33.4, z), (0, 31, z), (9, 33.4, z), (15, 40, z)], [2.2, 2.8, 3, 2.8, 2.2], IR, k=1)            # iron ribs under it
for s in (-1, 1):
    for q in range(4): a = 0.62 + q * 0.56; K.egg((s * math.sin(a) * 15.5, 45, 4 + math.cos(a) * 16), (4.6, 4.6, 4.6), BR, k=1.2)                       # a brass socket for every leg
b, bp = K.build(1500, 'body'); BODY.add(b, bp); pj = projector(b)
# the cap: a cog. A dished plate with a raised boss, a ring of teeth, rivets between
NT = 12
def cog(m, n): r = math.hypot(m.x, m.z - 2); t = n1(m, 0.12, 6); c = mix(CAP(0.95), C(0x5a2a1c), 0.25 + 0.3 * t); return IR(m, n) if n.y < -0.3 else mix(c, I1, 0.55) if 24 < r < 26.4 else mix(c, I0, 0.75) if r > 31.5 else mix(BR(m, n), I0, 0.2) if r < 8 else c
def cogf(Q):
    r = np.hypot(Q[:, 0], Q[:, 2] - 2); a = np.arctan2(Q[:, 2] - 2, Q[:, 0]); top = 63 - (r / 34) ** 2 * 8 + np.where(r < 9, 3.2, 0) - np.where((r > 23.6) & (r < 26.6), 1.3, 0); f = (a * NT / (2 * math.pi)) % 1.0; tooth = np.abs(f - 0.5) < 0.27; R = np.where(tooth, 39.5, 33.0); h = 7.2 + np.where(r > 30, 1.5, 0) - np.where(r > 34, 1, 0)
    return np.maximum(np.maximum(r - R, Q[:, 1] - top), top - h - Q[:, 1]) * 0.8
K = Clay(0.95); K.field(cogf, (-42, 42, -40), (42, 70, 44), cog, k=0); c, cp = K.build(1500, 'cap'); BODY.add(c, cp); pc = projector(c)
def rivet(P, at, d, r, paint):
    k = lathe([(0, r * 0.7), (r * 0.7, r * 0.5), (r, 0), (r, -r * 0.4)], seg=7, name='rivet'); k.matrix_world = Matrix.Translation(at) @ Vector((0, 1, 0)).rotation_difference(Vector(d)).to_matrix().to_4x4(); bake_world(k); P.add(k, paint)
for i in range(NT): a = (i + 0.5) / NT * 2 * math.pi; h = pc.ray_cast(Vector((math.cos(a) * 29, 90, 2 + math.sin(a) * 29)), Vector((0, -1, 0)), 60); (h[0] is not None) and rivet(BODY, h[0], h[1], 1.7, BR)
for i in range(6): a = i / 6 * 2 * math.pi; rivet(BODY, Vector((math.cos(a) * 5.6, 65.7, 2 + math.sin(a) * 5.6)), (0, 1, 0), 1.2, IR)
for i, (x, z, r) in enumerate(((14, 12, 3.4), (-16, 6, 4), (-8, -14, 3), (17, -8, 3.6), (3, 20, 2.8))): BODY.add(decal(pc, (x, 66, z), (0, 1, 0), r, lift=0.4, wobble=0.25, seed=i), flat(GLOW(1)), 40)
grow_mushrooms(BODY, pc, [((-20, 60, -12), (-0.3, 1, -0.2), 9, 6), ((-25, 58, -4), (-0.5, 1, 0), 6, 4.2), ((22, 60, 14), (0.4, 1, 0.3), 7, 4.8)], glow_spots=False)
# the sac behind: pale, veined, lit in its middle, strapped with iron
def sacp(m, n): t = n1(m, 0.1, 9); d = abs(m.y - 44) / 18; return mix(mix(FLESH(1), C(0xe8d8b8), 0.3), mix(FLESH(0.6), C(0x6a5040), 0.4), min(1, d * 0.6 + t * 0.4))
K = Clay(0.95); K.limb([(0, 45, -22), (0, 47, -36), (0, 46, -52), (0, 43, -62)], [8, 16.5, 16, 7], sacp, k=0); K.egg((0, 41, -67), (2.6, 2.6, 4), IR, k=2); o, p = K.build(900, 'sac'); BODY.add(o, p); ps = projector(o); O = Vector((0, 46, -42))
for z, w in ((-31, 2.6), (-43, 2.8), (-54, 2.6)):
    pts = []
    for q in range(17): a = q / 16 * 2 * math.pi; d = Vector((math.sin(a), math.cos(a), 0)); h = ps.ray_cast(Vector((0, 46, z)) + d * 40, -d, 40); (h[0] is not None) and pts.append(h[0])
    BODY.add(ribbon(ps, pts, w, lambda p, z=z: p - Vector((0, 46, z)), lift=0.8, taper=False), IR); [rivet(BODY, pts[q], pts[q] - Vector((0, 46, z)), 1.3, BR) for q in (2, 6, 10, 14) if q < len(pts)]
for i in range(9): a = i / 9 * 2 * math.pi + 0.3; z = (-37, -48.5)[i % 2]; d = Vector((math.sin(a), math.cos(a), 0)); BODY.add(decal(ps, tuple(Vector((0, 46, z)) + d * 17), tuple(d), 2.7 + (i % 3) * 0.8, lift=0.5, squash=(1.5, 0.8), wobble=0.3, seed=i), flat(GLOW(1)), 34)
rot_patch(BODY.add, pc, (20, 60, -18), (0.2, 1, -0.2), 6, 4); parts.append(BODY)
def legs(role, s, az, pv):
    K = Clay(0.72); P = Part(role, [s * pv[0], pv[1], pv[2]]); L = []
    for a, r1, y1, r2 in az:
        d = Vector((s * math.sin(a), 0, math.cos(a))); o = Vector((0, 0, 4)); p0 = o + d * 15 + Vector((0, 45, 0)); p1 = o + d * r1 * 0.72 + Vector((0, y1, 0)); p2 = o + d * r2 * 0.86 + Vector((0, y1 * 0.42, 0)); p3 = o + d * r2 + Vector((0, 4, 0)); L.append((p0, p1, p2, p3, d))
        K.limb([tuple(p0), tuple(p0.lerp(p1, 0.5) + Vector((0, 2, 0))), tuple(p1)], [3.4, 3.8, 2.6], IR, k=0 if not K.L else 0.6); K.limb([tuple(p1), tuple(p1.lerp(p2, 0.5) + d * 1.5), tuple(p2)], [2.4, 2.7, 1.8], IR, k=0.6); K.limb([tuple(p2), tuple(p3)], [1.9, 1.3], IR, k=0.6)
        for q, r in ((p1, 4.1), (p2, 2.9)): K.egg(tuple(q), (r, r, r), BR, k=0.5); t = Vector((-d.z, 0, d.x)); K.limb([tuple(q - t * r * 1.2), tuple(q + t * r * 1.2)], [r * 0.5, r * 0.5], BR, k=0.3)
        lo = Vector((0, -3.6, 0)); K.limb([tuple(p0.lerp(p1, 0.22) + lo), tuple(p0.lerp(p1, 0.62) + lo)], [1.9, 1.9], BR, k=0.3); K.limb([tuple(p0.lerp(p1, 0.6) + lo), tuple(p0.lerp(p1, 0.9) + lo * 0.6)], [0.95, 0.95], IR, k=0.3)
    o, p = K.build(920); P.add(o, p)
    for p0, p1, p2, p3, d in L:
        P.add(skin([tuple(p3 + Vector((0, 2, 0))), tuple(p3 + d * 0.6 - Vector((0, 1.4, 0))), tuple(p3 + d * 1.6 - Vector((0, 8, 0)))], [1.9, 1.5, 0.12], sub=1, name='spike'), flat(I1), 30)
        for q in (0.25, 0.5, 0.75): c = p1.lerp(p2, q) + d * 2; P.add(skin([tuple(c), tuple(c + d * 4 - Vector((0, 2.4, 0)))], [0.9, 0.1], sub=1, name='barb'), flat(I1), 10)
    parts.append(P)
for s in (-1, 1):
    legs('ArmFront' if s > 0 else 'ArmBack', s, [(0.42, 56, 70, 70), (1.12, 62, 76, 80)], (14, 42, 10)); legs('LegFront' if s > 0 else 'LegBack', s, [(1.86, 62, 76, 80), (2.56, 58, 72, 74)], (14, 42, -4))
HEAD = Part('Head', [0, 42, 20]); K = Clay(0.55); K.egg((0, 42, 27), (10.5, 9, 9.5), HD, k=0); K.limb([(-8, 48.6, 30), (0, 50, 33.4), (8, 48.6, 30)], [2.2, 2.6, 2.2], IR, k=1.2)
for s in (-1, 1):
    for x, y, z, r in ((3.6, 44.4, 36.2, 2.7), (8.4, 45, 32.4, 2.2), (6, 40, 35.2, 1.7), (9.9, 41, 30, 1.5)): K.egg((s * x, y, z), (r, r, r), flat(C(0x140c0a)), k=0.6, cut=True)
    K.limb([(s * 4.6, 36, 32), (s * 6.4, 32, 37)], [3.4, 2.8], IR, k=1)
K.egg((0, 36.6, 35), (3, 2.2, 3), flat(MOUTH), k=0.6, cut=True); o, p = K.build(900); HEAD.add(o, p); HEAD.eyes = [{'at': [s * 3.6, 44.4, 35.4], 'r': 2.7, 's': s, 'out': [s * 0.3, 0.12, 0.95]} for s in (-1, 1)]
for s in (-1, 1):
    for x, y, z, r in ((8.4, 45, 31.8, 2.1), (6, 40, 34.6, 1.6), (9.9, 41, 29.6, 1.4)): HEAD.add(blob((s * x, y, z), (r, r, r), seg=8, name='eye'), flat(GLOW(1)), 30)
    HEAD.add(skin([(s * 6, 33, 36), (s * 10, 29, 43), (s * 7, 23.6, 48), (s * 1.6, 22.4, 47)], [2.7, 2.5, 1.7, 0.15], sub=2, name='jaw'), BR, 110); HEAD.add(skin([(s * 5, 49, 33), (s * 9, 57, 42), (s * 11, 54, 52), (s * 12, 46, 57)], [1.0, 0.9, 0.7, 0.2], sub=1, name='feeler'), IR, 44); HEAD.add(blob((s * 9, 57, 42), (1.5,) * 3, seg=7, name='knuckle'), BR, 22)
parts.append(HEAD); export('Cogspider', parts, out_path('Cogspider'), height=70, beast=True)
