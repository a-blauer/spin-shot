# Creeper (Crawler; resculpted, NOTES 365): a six-legged thing of root under a spotted cap, low and quick. Each leg is three
# real joints: up from the hip, over a high knee spined with thorns, down to a sharp split foot. Slung out in front is a flat
# bone mask of a face with four eyes and two great curved tusks working beside its mouth. Little caps ride its back.
import sys, os, math
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from hum import *
reset(); parts = []; PIV, HPIV, BEAST = [0, 50, 0], [0, 48, 30], True
LEGS = [('LegFront', 1, (24, 50, 22), (68, 40)), ('LegBack', 1, (24, 50, 0), (76, 0)), ('LegFront', 1, (24, 50, -20), (68, -40)), ('LegBack', -1, (-24, 50, 22), (-68, 40)), ('LegFront', -1, (-24, 50, 0), (-76, 0)), ('LegBack', -1, (-24, 50, -20), (-68, -40))]
R = bark(ROOT, ROOT_D, ROOT_L, f=(0.12, 0.05, 0.12), seed=161); BN = bark(mix(FLESH(0.85), C(0xa08a5c), 0.3), mix(FLESH(0.4), C(0x5a4426), 0.6), mix(FLESH(0.95), C(0xd8c88c), 0.2), f=(0.12, 0.08, 0.12), seed=162); CLAW = flat(C(0x22160f))
BODY = Part('Body', PIV); K = Clay(1.1); K.egg((0, 44, -4), (27, 15, 30), R, k=0); K.egg((0, 38, -20), (20, 15, 19), R, k=8); K.egg((0, 44, 22), (17, 12, 14), R, k=7)
for i in range(4): K.limb([(-19, 38 - i, -24 + i * 9), (0, 29 - i * 0.6, -22 + i * 9), (19, 38 - i, -24 + i * 9)], [3, 4.4, 3], R, k=3)
b, bp = K.build(1300, 'body'); BODY.add(b, bp); pj = projector(b); M = Matrix.Translation(Vector((0, 50, -4))) @ Matrix.Rotation(0.05, 4, 'X')
cap, cp = shroom_cap(M, 44, 31, droop=0.05, lip=4, seg=72, gills=22, tris=1400, wob=0.07, seed=3); BODY.add(cap, cp); pc = projector(cap); BODY_SPOTS = ((1.2, 0.35, 7), (0.2, 0.6, 6), (2.4, 0.62, 6.4), (3.5, 0.4, 7), (4.4, 0.68, 5.6), (5.4, 0.45, 6.4), (1.75, 0.76, 4.6))
for a, t, r in BODY_SPOTS:
    h = pc.ray_cast(M @ Vector((math.cos(a) * t * 44, 90, math.sin(a) * t * 44)), Vector((0, -1, 0)), 150)
    if h[0] is not None: k = lathe([(0, r * 0.3), (r * 0.6, r * 0.24), (r * 0.95, 0.2), (r, -1.2)], seg=9, name='wart'); k.matrix_world = Matrix.Translation(h[0]) @ Vector((0, 1, 0)).rotation_difference(h[1]).to_matrix().to_4x4(); bake_world(k); BODY.add(k, lambda m, n: SPOT)
grow_mushrooms(BODY, pc, [((0, 82, -5), (0, 1, 0), 16, 9), ((-16, 78, 8), (-0.4, 1, 0.3), 9, 6), ((19, 76, -14), (0.5, 1, -0.3), 10, 6.4), ((-10, 78, -22), (-0.2, 1, -0.6), 8, 5.6)]); rot_patch(BODY.add, pc, (22, 74, 16), (0.6, 1, 0.5), 9, 5); parts.append(BODY)
import random; rg = random.Random(5)
for role, s, pv, foot in LEGS:
    hx, hy, hz = pv; fx, fz = foot; K = Clay(0.95); kn = (hx + (fx - hx) * 0.5, 66, hz + (fz - hz) * 0.5); an = (hx + (fx - hx) * 0.9, 26, hz + (fz - hz) * 0.9)
    K.limb([(hx * 0.6, hy - 2, hz * 0.8), (hx + (fx - hx) * 0.22, 53, hz + (fz - hz) * 0.22), kn], [8.5, 8.2, 6.4], R, k=0); K.egg(kn, (7.6, 7.6, 7.6), R, k=4); K.limb([kn, lerp(kn, an, 0.4), an], [6.2, 6.6, 4.4], R, k=1); K.egg(an, (5.2, 5.2, 5.2), R, k=2.5); K.limb([an, (fx, 8, fz)], [4.4, 3.4], R, k=1)
    o, p = K.build(620); P = Part(role, list(pv)); P.add(o, p); pl = projector(o); d = Vector((fx - hx, 0, fz - hz)).normalized(); sd = Vector((-d.z, 0, d.x))
    for q in (-1, 0, 1): P.add(skin([(fx, 11, fz), tuple(Vector((fx, 5, fz)) + d * 4 + sd * q * 4), tuple(Vector((fx, 0.4, fz)) + d * (9 - abs(q)) + sd * q * 9)], [3.2, 2.5, 0.2], sub=1, name='toe'), CLAW, 30)
    for t, L in ((0.0, 13), (0.16, 9), (-0.14, 8)): c = Vector(kn) + d * t * 40; u = (Vector((0, 1, 0)) + d * (0.35 + t)).normalized(); h = pl.ray_cast(c + u * 30, -u, 40); (h[0] is not None) and P.add(skin([tuple(h[0] - u * 2), tuple(h[0] + u * L * 0.5), tuple(h[0] + u * L - d * 3)], [2.8, 1.7, 0.2], sub=1, name='thorn'), flat(ROOT_D), 26)
    if hz < 5 < abs(hx): grow_mushrooms(P, pl, [((kn[0] * 0.8, 72, kn[2]), (s * 0.3, 1, 0), 7, 5)])
    parts.append(P)
HEAD = Part('Head', HPIV); H = (0, 40, 40)
def ex(K, zf):
    for s in (-1, 1): K.limb([(s * 12, 34, 44), (s * 13.5, 27, 52), (s * 9, 24, 58)], [5, 5, 4], BN, k=3)
face(HEAD, H, 19, 16, 14, BN, eye=(9.6, 4.6, 4.8), mouth=(6.6, 5.4, -8), teeth=(0, 1), brow=1.35, nose=0.0, jaw=0.7, cheek=1.0, sq=2.4, neck=[([(0, 42, 18), (0, 41, 32)], [12, 13])], extra=ex, tris=1400); ph = projector(HEAD.pieces[0][0])
for s in (-1, 1):
    h = ph.ray_cast(Vector((s * 4.6, 37.4, 90)), Vector((0, 0, -1)), 70); (h[0] is not None) and HEAD.eyes.append({'at': [*(h[0] - Vector((0, 0, 0.6)))], 'r': 2.7, 'out': [s * 0.15, 0.05, 1], 's': s})
    HEAD.add(skin([(s * 9.5, 27, 54), (s * 12, 20, 63), (s * 9, 11, 69), (s * 2.6, 6, 68)], [4.6, 3.9, 2.6, 0.25], sub=2, name='tusk'), lambda m, n: mix(C(0xd2bd82), C(0x4a3018), max(0, min(1, (14 - m.y) / 9))), 130)
for i in range(6): a = math.pi * (i + 0.5) / 6; HEAD.add(skin([(math.cos(a) * 6.4, 33 + math.sin(a) * 4.6, 52), (math.cos(a) * 4.6, 32 + math.sin(a) * 2, 53.4)], [1.3, 0.12], sub=1, name='t'), flat(TOOTH), 16)
HEAD.add(ribbon(ph, [(0, 53, 60), (1.4, 49, 60), (-0.6, 45, 60), (0.8, 41, 60)], 1.8, lambda p: (0, 0, 1), lift=0.4), flat(C(0x3a2614))); parts.append(HEAD)
export('Creeper', parts, out_path('Creeper'), height=90, beast=BEAST)
