# The Devourer (boss, devour; resculpted, NOTES 365): a mouth that learned to walk. A great humped barrel of root-flesh,
# banded with bark plates and spined down the back, whose whole front is one round maw: a swollen lip, ring behind ring of
# hooked teeth, a lit gullet, and four short grasping arms of root set round it to push things in. Small mean eyes squint
# above. Six powerful jointed legs, high-kneed, thorned, on splayed claws.
import sys, os, math, random
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from crack import *
from bkit import _obj
from shelfkit import fan
reset(); parts = []; rg = random.Random(7); LEGS6 = [('LegFront', 1, 30, 142, 72), ('LegBack', 1, -6, 158, -6), ('LegFront', 1, -40, 140, -84), ('LegBack', -1, 30, 142, 72), ('LegFront', -1, -6, 158, -6), ('LegBack', -1, -40, 140, -84)]
R = bark(ROOT, ROOT_D, ROOT_L, f=(0.06, 0.06, 0.03), seed=261); LG = bark(ROOT, ROOT_D, ROOT_L, f=(0.1, 0.04, 0.1), seed=262); PL = bark(C(0x553522), C(0x311e14), C(0x74513a), f=(0.05, 0.05, 0.09), seed=263); CLAW = flat(C(0x22160f)); LIP = bark(mix(FLESH(0.8), C(0x8a5a48), 0.4), mix(FLESH(0.4), C(0x4a2a22), 0.6), FLESH(0.95), f=(0.08, 0.08, 0.08), seed=264)
BODY = Part('Body', [0, 70, 0]); K = Clay(1.9)
K.limb([(0, 88, -92), (0, 100, -66), (0, 110, -34), (0, 110, 0), (0, 104, 34)], [22, 44, 60, 68, 64], R, k=0, wide=(1.1, 0.94, 1)); K.egg((0, 78, -10), (54, 30, 62), R, k=12)
for i, (y, z, w, r) in enumerate(((176, 30, 58, 12), (180, 8, 64, 13), (176, -15, 62, 13), (166, -38, 54, 12), (150, -60, 44, 11), (130, -80, 32, 9))):                     # plates lapping down the back
    K.limb([(-w * 1.12, y - 62, z + 6), (-w * 0.94, y - 30, z), (-w * 0.5, y - 8, z - 4), (0, y, z - 6), (w * 0.5, y - 8, z - 4), (w * 0.94, y - 30, z), (w * 1.12, y - 62, z + 6)], [3, r * 0.8, r, r * 1.06, r, r * 0.8, 3], PL, k=2.2)
K.limb([(0, 104, 12), (0, 104, 140)], [54, 58], flat(C(0x2a0c0e)), k=2, cut=True)                                                  # the hollow the maw is set in
b, bp = K.build(3600, 'body'); BODY.add(b, bp); pj = projector(b)
for i, (y, z, L) in enumerate(((186, 26, 26), (191, 3, 34), (187, -20, 32), (177, -43, 28), (161, -65, 24), (139, -85, 18))):
    for x, k in ((0, 1), (-26, 0.7), (26, 0.7)): h = pj.ray_cast(Vector((x, y + 40, z)), Vector((0, -1, 0)), 100); (h[0] is not None) and BODY.add(skin([tuple(h[0] - h[1] * 4), tuple(h[0] + h[1] * L * 0.42 * k), tuple(h[0] + h[1] * L * 0.85 * k + Vector((0, 0, -L * 0.42 * k)))], [7 * k + 1, 4.2 * k, 0.3], sub=1, name='spine'), flat(mix(ROOT_D, BLACK, 0.3)), 40)
sore(BODY.add, pj, (66, 96, 4), (1, 0, 0), 7, 5); sore(BODY.add, pj, (-60, 120, -30), (-1, 0.3, 0), 6, 9); rot_patch(BODY.add, pj, (-50, 140, 10), (-0.8, 0.7, 0), 14, 3); rot_patch(BODY.add, pj, (40, 130, -50), (0.7, 0.6, -0.3), 12, 6); grow_mushrooms(BODY, pj, [((44, 160, 14), (0.6, 1, 0), 18, 12), ((52, 150, 2), (0.9, 0.8, 0), 12, 9), ((-40, 166, -26), (-0.5, 1, 0), 20, 13), ((-20, 160, -58), (-0.2, 1, -0.3), 13, 9)])
E = []
for x, y, r in ((-30, 172, 8.5), (30, 172, 8.5), (-50, 156, 6), (50, 156, 6)):
    s = 1 if x > 0 else -1; d = Vector((s * 0.4, 0.45, 0.8)).normalized(); h = pj.ray_cast(Vector((x, y, 34)) + d * 60, -d, 90); c = (h[0] if h[0] is not None else Vector((x, y, 60))) + d * 1; k = Clay(0.95); k.egg(tuple(c - d * r * 0.3), (r * 1.7, r * 1.5, r * 1.5), PL, k=0); k.limb([(c.x - r * 1.5, c.y + r * 0.9 + (-s) * r * 0.3, c.z + r * 0.4), (c.x, c.y + r * 1.15, c.z + r * 0.9), (c.x + r * 1.5, c.y + r * 0.9 + s * r * 0.3, c.z + r * 0.4)], [r * 0.4, r * 0.62, r * 0.4], PL, k=r * 0.4); f = Vector((s * 0.22, 0.12, 0.97)).normalized(); k.egg(tuple(c + f * r * 1.25), (r * 1.15, r * 0.9, r), flat(BLACK), k=0.8, cut=True); o, p = k.build(230); BODY.add(o, p); E.append({'at': [*(c + f * r * 0.62)], 'r': r, 's': s, 'out': [*f]})
BODY.eyes = E; parts.append(BODY)
for role, s, hz, fx, fz in LEGS6:
    K = Clay(1.35); hp = (s * 50, 74, hz); kn = (s * (54 + (fx - 54) * 0.46), 122, hz + (fz - hz) * 0.5); an = (s * (fx - 9), 40, hz + (fz - hz) * 0.92); ft = (s * fx, 10, fz)
    K.limb([hp, lerp(add3(hp, (0, 18, 0)), kn, 0.5), kn], [17, 14.5, 11.5], LG, k=0); K.egg(kn, (13.5, 13.5, 13.5), LG, k=6); K.limb([kn, lerp(kn, an, 0.36), an], [11, 12, 7.6], LG, k=2); K.egg(an, (8.8, 8.8, 8.8), LG, k=4); K.limb([an, ft], [7.6, 6], LG, k=2)
    o, p = K.build(900); P = Part(role, [s * 56, 64, hz]); P.add(o, p); pl = projector(o); d = Vector((ft[0] - hp[0], 0, ft[2] - hp[2])).normalized(); sd = Vector((-d.z, 0, d.x))
    for q in (-1, 0, 1): P.add(skin([tuple(Vector(ft) + Vector((0, 4, 0))), tuple(Vector((ft[0], 8, ft[2])) + d * 7 + sd * q * 7), tuple(Vector((ft[0], 0.6, ft[2])) + d * (17 - abs(q) * 2) + sd * q * 16)], [5.8, 4.4, 0.3], sub=1, name='toe'), CLAW, 36)
    for t, L in ((0.0, 24), (0.18, 17), (-0.16, 15)): c = Vector(kn) + d * t * 50; u = (Vector((0, 1, 0)) + d * (0.35 + t)).normalized(); h = pl.ray_cast(c + u * 40, -u, 50); (h[0] is not None) and P.add(skin([tuple(h[0] - u * 3), tuple(h[0] + u * L * 0.5), tuple(h[0] + u * L - d * 5)], [4.8, 2.9, 0.25], sub=1, name='thorn'), flat(ROOT_D), 32)
    parts.append(P)
HEAD = Part('Head', [0, 100, 50]); D = Vector((0, 0.05, 1)).normalized()
def ex(K, pos):
    for i in range(4):                                                    # the arms round it that push things in
        a = math.pi * (0.25 + 0.5 * i); K.limb([tuple(pos(a, 60, -4)), tuple(pos(a, 80, 14)), tuple(pos(a, 82, 40)), tuple(pos(a, 62, 58))], [13, 10, 7.6, 4.6], R, k=5)
        for q in (-0.16, 0, 0.16): K.limb([tuple(pos(a, 64, 56)), tuple(pos(a + q, 50, 68)), tuple(pos(a + q * 1.2, 36, 68))], [4, 3, 1], R, k=1.4)
maw(HEAD, (0, 104, 64), D, 58, 4, (C(0x8a3a34), C(0x2a0c0e)), LIP, R, seed=0.1, tris=3600, voxel=1.9, n0=21, L0=22, extra=ex, thick=0.2)
parts.append(HEAD); export('B_Devourer', parts, out_path('B_Devourer'), height=170)
