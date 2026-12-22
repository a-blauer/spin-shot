# Ash and Ember (boss, twin hounds; resculpted, NOTES 365): a great lean hound the Blight took. Deep keel of a chest, belly
# tucked to nothing, every rib showing where the hide has gone; a mane of matted fur along the neck and shoulders and a
# ridge of glowing caps down the spine; long sprung legs with high hocks and hooked nails; a wolf's skull half out of its
# skin, ears in rags, eyes lit, jaws hung open on a lit throat. A bone tail whipping behind.
import sys, os, math, random
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from hum import *
reset(); parts = []; rg = random.Random(5)
F0, F1, F2 = C(0x4a4246), C(0x272226), C(0x6e6468); FUR = bark(F0, F1, F2, f=(0.1, 0.1, 0.035), seed=231); LG = bark(F0, F1, F2, f=(0.14, 0.03, 0.14), seed=232, foot=(2, 34, C(0x1c181b))); BN = bark(mix(FLESH(0.88), C(0x9a8a72), 0.18), mix(FLESH(0.4), C(0x3e3228), 0.6), FLESH(1.0), f=(0.14, 0.1, 0.1), seed=233); CLAW = flat(C(0x141113)); SH = [flat(F1), flat(F0), flat(C(0x37303a))]
def tuft(P, c, d, L, r, i): d = Vector(d).normalized(); c = Vector(c); P.add(skin([tuple(c - d * 2), tuple(c + d * L * 0.5 + Vector((0, 0.6, 0))), tuple(c + d * L - Vector((0, L * 0.18, 0)))], [(r, r * 0.6), (r * 0.7, r * 0.42), 0.2], sub=1, name='fur'), SH[i % 3], 26)
BODY = Part('Body', [0, 74, 0]); K = Clay(1.05)
K.limb([(0, 82, -52), (0, 88, -40), (0, 88, -18), (0, 84, 6), (0, 84, 30), (0, 92, 44)], [11, 13, 11.5, 15.5, 19, 14], FUR, k=0, wide=(0.86, 1.05, 1)); K.egg((0, 72, 26), (12.5, 17, 18), FUR, k=6); K.egg((0, 97, 28), (11, 9, 17), FUR, k=6)
for s in (-1, 1):
    K.egg((s * 9.5, 78, -44), (8, 16, 12.5), FUR, k=5); K.egg((s * 12, 80, 32), (7, 16.5, 11), FUR, k=5)
    for i in range(6): z = 18 - i * 6.4; K.limb([(s * 4, 97 - i * 0.7, z - 3), (s * 13.6, 88 - i * 0.3, z - 1), (s * (13.4 - i * 0.8), 76 + i * 1.4, z + 2.4), (s * 4, 66 + i * 3, z + 5)], [1.4, 2.0, 1.9, 1.1], BN if i in (2, 3, 4) else FUR, k=1.3)
    K.egg((s * 13, 80, -3), (4.4, 10, 13), flat(C(0x4a1a18)), k=1.5, cut=True) if s > 0 else None
for i in range(8): K.egg((0, 101 - i * 0.5, 20 - i * 9.4), (2.6, 3.6, 3), BN, k=1.4)                                                                        # the spine standing out
b, bp = K.build(2600, 'body'); BODY.add(b, bp); pj = projector(b)
for i in range(46):
    t = rg.random(); z = 46 - 62 * t; a = rg.uniform(-1.15, 1.15); o = Vector((math.sin(a), math.cos(a), 0)); h = pj.ray_cast(Vector((0, 86, z)) + o * 60, -o, 60); (h[0] is not None) and tuft(BODY, h[0], h[1] * 0.55 + Vector((0, 0.1, -0.85)), rg.uniform(9, 16) * (1 - t * 0.4), rg.uniform(2.6, 4), i)
grow_mushrooms(BODY, pj, [((0, 112, 22), (0, 1, 0.1), 11, 7), ((2, 112, 9), (0.2, 1, 0), 14, 8.4), ((-2, 110, -5), (-0.2, 1, 0), 10, 6.6), ((1, 108, -18), (0.1, 1, -0.1), 12, 7.4), ((-1, 106, -31), (0, 1, -0.2), 8, 5.6), ((0, 104, -42), (0, 1, -0.4), 6, 4.6)], glow_spots=True); sore(BODY.add, pj, (-14, 74, 16), (-1, -0.2, 0.2), 4, 5); rot_patch(BODY.add, pj, (13, 86, -40), (1, 0.3, 0), 6, 7); parts.append(BODY)
def limb(role, s, pts, rad, joint, ft, pv):
    K = Clay(0.85); K.limb([(p[0] * s, p[1], p[2]) for p in pts], rad, LG, k=0); fx, fz = ft
    for q in (-1.5, -0.5, 0.5, 1.5): K.limb([(s * fx + q * 1.6, 5, fz), (s * fx + q * 2.6, 5.6, fz + 7), (s * fx + q * 3.0, 2.2, fz + 11.5)], [3.2, 2.6, 1.9], LG, k=1.2)
    K.egg((s * fx, 4, fz - 1), (4.6, 3.6, 5), LG, k=2); o, p = K.build(660, floor=0.4); P = Part(role, [s * pv[0], pv[1], pv[2]]); P.add(o, p); P.joint = joint
    for q in (-1.5, -0.5, 0.5, 1.5): P.add(skin([(s * fx + q * 3.0, 3.0, fz + 10.6), (s * fx + q * 3.3, 3.0, fz + 14), (s * fx + q * 3.5, 0.3, fz + 17.4)], [1.6, 1.2, 0.12], sub=1, name='claw'), CLAW, 26)
    pl = projector(o); top = Vector((s * pts[1][0], pts[1][1], pts[1][2]))
    for i in range(5): h = pl.ray_cast(top + Vector((s * 4, -i * 5, -40)), Vector((-s * 0.05, 0, 1)), 60); (h[0] is not None) and tuft(P, h[0], (s * 0.2, -0.55, -0.8), 9 - i, 2.6, i)
    parts.append(P)
for s in (-1, 1): limb('LegFront' if s > 0 else 'LegBack', s, [(11, 84, -44), (13, 66, -36), (14, 50, -34), (14, 39, -46), (14, 28, -56), (14, 14, -52), (14, 6, -49)], [11, 9.6, 6, 4.6, 4.0, 3.2, 3.6], [[0, 50, -34], [0, 28, -56]], (14, -46), (16, 70, -44))
for s in (-1, 1): limb('ArmFront' if s > 0 else 'ArmBack', s, [(13, 84, 32), (15, 66, 26), (15.5, 50, 25), (15, 34, 30), (15, 18, 31), (15, 7, 34)], [9.4, 8, 5.4, 4.6, 3.6, 3.8], [[0, 50, 25], [0, 18, 31]], (15, 36), (15, 72, 34))
TAIL = Part('Tail', [0, 82, -62]); K = Clay(0.85); TP = [(0, 84, -56), (0, 86, -70), (0, 80, -86), (0, 70, -100), (0, 62, -116), (0, 60, -132)]; K.limb(TP, [6, 4.4, 3.4, 2.8, 2.2, 0.8], FUR, k=0)
SP = spline(TP, 3)
for i in range(2, len(SP) - 1): K.egg(tuple(SP[i]), (3.6 - i * 0.12, 4.4 - i * 0.16, 2.4), BN if i > 5 else FUR, k=1)
o, p = K.build(480); TAIL.add(o, p); [tuft(TAIL, tuple(SP[i] + np.array([0, 2.4, 0])), (0, 0.45, -0.9), 9, 2.2, i) for i in range(1, 9)]; parts.append(TAIL)
HEAD = Part('Head', [0, 96, 46]); K = Clay(0.8)
K.limb([(0, 88, 36), (0, 99, 52), (0, 107, 64)], [14.5, 11.4, 9.6], FUR, k=0, wide=(0.9, 1.1, 1)); K.limb([(0, 111, 68), (0, 111, 80), (0, 105.5, 97), (0, 101.5, 110)], [10.8, 10, 6.2, 5], BN, k=3, wide=(0.98, 0.95, 1)); K.limb([(0, 116.5, 78), (0, 111.5, 94), (0, 107, 108)], [4, 3, 2.6], BN, k=3); K.egg((0, 105, 113), (3.4, 2.8, 3), flat(C(0x1a1416)), k=1.2)
for s in (-1, 1):
    K.limb([(s * 9, 119, 74), (s * 9.4, 117.4, 84), (s * 5, 113, 91)], [2.8, 3, 1.4], BN, k=1.6); K.egg((s * 9.2, 111.6, 83.5), (4.2, 3.4, 5), flat(C(0x1a1012)), k=1.2, cut=True); K.limb([(s * 9.6, 105, 78), (s * 8.4, 103.6, 90)], [3, 2], BN, k=2); K.egg((s * 9.6, 103, 70), (5, 6, 7.6), FUR, k=3)
    K.limb([(s * 7.4, 95, 70), (s * 6.4, 85.5, 84), (s * 4.0, 81, 98), (0, 80.6, 104)], [4, 3, 2.5, 2.3], BN, k=2)
    K.limb([(s * 7.4, 118, 66), (s * 11.5, 128, 58), (s * 14, 133, 48)], [4.4, 3.4, 0.6], FUR, k=1.8, wide=(0.7, 1.2, 1))
K.egg((0, 93, 78), (6.4, 6, 12), flat(MOUTH), k=1, cut=True); o, p = K.build(2100); HEAD.add(o, p); HEAD.eyes = [{'at': [s * 8.6, 111.6, 84.6], 'r': 4.4, 's': s, 'out': [s * 0.62, 0.1, 0.78]} for s in (-1, 1)]; ph = projector(o)
HEAD.add(blob((0, 92, 73), (4.6, 4.4, 4), seg=10, name='throat'), flat(GLOW(1)), 30); HEAD.add(skin([(0, 86, 80), (0.6, 85.4, 92), (2.4, 81, 104), (5, 73, 108)], [(4, 1.6), (4.2, 1.4), (3.4, 1.2), (1.4, 0.6)], sub=1, name='tongue'), flat(C(0x8a3a40)), 70)
for s in (-1, 1):
    for i in range(7): z = 82 + i * 4.4; x = s * (6.8 - i * 0.62); L = 8.6 if i == 5 else 4.6 - (i % 2); HEAD.add(skin([(x, 101.4 - i * 0.45, z), (x * 1.02, 99 - i * 0.4 - L * 0.4, z + 0.6), (x, 101 - i * 0.45 - L, z + 0.2)], [1.4, 1.0, 0.12], sub=1, name='t'), flat(C(0xe2d6ba)), 20)
    for i in range(6): z = 84 + i * 3.8; x = s * (6.0 - i * 0.66); L = 7 if i == 4 else 4; HEAD.add(skin([(x, 85.6 - i * 0.6, z), (x, 87 - i * 0.6 + L * 0.5, z + 0.5), (x, 85.8 - i * 0.6 + L, z + 0.3)], [1.3, 0.9, 0.12], sub=1, name='t'), flat(C(0xd6caaa)), 18)
for i in range(26):
    a = rg.uniform(-2.3, 2.3); t = rg.random(); c = Vector((0, 90 + 18 * t, 40 + 24 * t)); o = Vector((math.sin(a), math.cos(a), 0)); h = ph.ray_cast(c + o * 40, -o, 42); (h[0] is not None) and tuft(HEAD, h[0], h[1] * 0.6 + Vector((0, -0.15 if abs(a) > 1.4 else 0.15, -0.9)), rg.uniform(10, 17), rg.uniform(2.8, 4), i)
parts.append(HEAD); export('B_Hound', parts, out_path('B_Hound'), height=140, beast=True)
