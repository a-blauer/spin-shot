# Grasping Mycel (Totem; resculpted, NOTES 365): a great arm of mycelium clawing up out of a boil of roots: five cords wound
# round each other like a hawser, knotted at the wrist, opening into a long crooked hand with an extra joint to each finger
# and a lit mouth in its palm. Caps and lit pores up its length. Rotting.
import sys, os, math, random
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from hum import *
reset(); parts = []
F0, F1, F2 = mix(FLESH(0.75), C(0x6a5442), 0.3), mix(FLESH(0.35), C(0x3e2c20), 0.6), FLESH(0.95); FL = bark(F0, F1, F2, f=(0.16, 0.05, 0.16), seed=71, foot=(0, 40, ROOT_D)); RT = bark(ROOT, ROOT_D, ROOT_L, seed=72); CLAW = flat(C(0x22160f))
cx = lambda y: 7 * math.sin(y * 0.045); cz = lambda y: 5 * math.sin(y * 0.038 + 1) - 4
BODY = Part('Body', [0, 0, 0]); K = Clay(1.05)
K.limb([(cx(y), y, cz(y)) for y in (2, 18, 36, 54, 72)], [13, 8.5, 7, 6.5, 7], FL, k=0)
for i in range(5):
    a0 = i * 1.2566; pts = []
    for q in range(8): t = q / 7; y = 76 * t; a = a0 + t * 4.6; r = 20 * (1 - t) ** 2.4 + 8.4; pts.append((cx(y) + math.cos(a) * r, y + 1, cz(y) + math.sin(a) * r))
    K.limb(pts, [6.4, 6.0, 5.6, 5.0, 4.8, 4.6, 4.5, 4.4], FL, k=1.6)
rg = random.Random(5)
for i in range(9):
    a = i * 0.7 + rg.uniform(-0.2, 0.2); L = rg.uniform(30, 48); d = (math.cos(a), math.sin(a)); w = rg.uniform(-0.5, 0.5); K.limb([(d[0] * 10, 7, d[1] * 10), (d[0] * L * 0.45, 10, d[1] * L * 0.45), (d[0] * L * 0.75 - d[1] * w * 14, 4, d[1] * L * 0.75 + d[0] * w * 14), (d[0] * L - d[1] * w * 26, 0.8, d[1] * L + d[0] * w * 26)], [6, 5, 3.2, 0.8], RT, k=3)
b, bp = K.build(3000, 'body', floor=0.3); BODY.add(b, bp); pj = projector(b)
for y, a in ((22, 1.2), (34, 2.0), (45, 0.9), (57, 1.7), (30, 4.2), (50, 5.0)): d = Vector((math.cos(a), 0.1, math.sin(a))); c = Vector((cx(y), y, cz(y))); h = pj.ray_cast(c + d * 50, -d, 60); (h[0] is not None) and (BODY.add(decal(pj, h[0], d, 4.2, seg=14, rings=1, lift=0.5, wobble=0.2, seed=y), flat(F1)), BODY.add(decal(pj, h[0], d, 2.4, seg=12, rings=1, lift=0.8, wobble=0.2, seed=y), flat(GLOW(1))))
grow_mushrooms(BODY, pj, [((17, 14, 10), (0.6, 1, 0.4), 11, 8), ((-18, 12, 8), (-0.5, 1, 0.3), 8, 6), ((10, 44, -9), (0.9, 0.5, -0.5), 8, 6), ((-10, 56, 4), (-1, 0.5, 0.2), 7, 5)]); rot_patch(BODY.add, pj, (-6, 28, 16), (-0.3, 0.1, 1), 7, 6); parts.append(BODY)
HEAD = Part('Head', [0, 70, 0]); K = Clay(0.95); W = Vector((cx(70), 70, cz(70))); PC = Vector((-1, 92, 4))
K.limb([tuple(W - Vector((0, 6, 0))), tuple(W + Vector((0, 6, 1))), tuple(PC)], [10, 9, 13], FL, k=0); K.egg(tuple(PC), (16, 15, 9.5), FL, k=5); K.egg((-1, 94, 14), (9, 8, 6.5), flat(MOUTH), k=1.5, cut=True)
tips = []
for x, sp, L, y0 in ((-13, -0.55, 50, 96), (-5, -0.18, 58, 103), (4.5, 0.16, 56, 103), (12.5, 0.52, 48, 97), (17, 1.25, 38, 86)):
    p0 = Vector((x, y0, 3)); d = Vector((sp, 1, 0.12)).normalized(); p1 = p0 + d * L * 0.36; p2 = p1 + (d + Vector((0, -0.15, 0.55))).normalized() * L * 0.3; p3 = p2 + (d * 0.35 + Vector((0, -0.3, 1))).normalized() * L * 0.26; p4 = p3 + Vector((-sp * 0.2, -0.95, 0.5)).normalized() * L * 0.16
    K.limb([tuple(PC.lerp(p0, 0.4)), tuple(p0), tuple(p1), tuple(p2), tuple(p3), tuple(p4)], [5.5, 4.8, 3.6, 3.1, 2.6, 1.9], FL, k=1.6)
    for q, r in ((p1, 4.5), (p2, 3.9), (p3, 3.1)): K.egg(tuple(q), (r,) * 3, FL, k=1.6)
    tips.append((p3, p4))
o, p = K.build(2300); HEAD.add(o, p); HEAD.add(blob((-1, 94, 9.5), (7, 6, 2.5), seg=14, name='maw'), flat(GLOW(0.9)), 40)
for i in range(9): a = i * 0.698; c = Vector((-1 + math.cos(a) * 8.6, 94 + math.sin(a) * 7.6, 13)); HEAD.add(skin([tuple(c - Vector((0, 0, 2))), tuple(c + Vector((-math.cos(a) * 2, -math.sin(a) * 2, 1.4))), tuple(c + Vector((-math.cos(a) * 5, -math.sin(a) * 4.6, 1.5)))], [1.4, 1.0, 0.15], sub=1, name='t'), flat(TOOTH), 20)
for a, b2 in tips: d = (b2 - a).normalized(); HEAD.add(skin([tuple(b2 - d * 2), tuple(b2 + d * 4 + Vector((0, -1, -0.5))), tuple(b2 + d * 9 + Vector((0, -3, -3)))], [2.0, 1.4, 0.15], sub=1, name='claw'), CLAW, 40)
parts.append(HEAD); export('GraspingMycel', parts, out_path('GraspingMycel'), height=140, lean=0.0)
