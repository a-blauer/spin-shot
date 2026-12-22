# The Kraken (boss, ward; resculpted, NOTES 365): what lives under everything, one head pushed up into the room. A vast
# mantle swept up and back into a crest, folded and pored like coral, a row of five scowling eyes under a heavy ridge; under
# them a round maw full of hooked teeth; and round it all eight great suckered arms of root rising out of the broken floor,
# curling at the tips. Rotting: sores and olive rot over the mantle.
import sys, os, math, random
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from crack import *
from bkit import _obj
reset(); parts = []; rg = random.Random(11)
A0, A1, A2 = mix(CAP(0.82), C(0x3a1a20), 0.25), mix(CAP(0.4), C(0x1c0c12), 0.6), mix(CAP(0.9), FLESH(0.7), 0.42); SKN = bark(A0, A1, A2, f=(0.045, 0.02, 0.045), seed=271); TN = bark(A0, A1, A2, f=(0.07, 0.07, 0.07), seed=272); PAL = bark(mix(FLESH(0.86), C(0x9a6a5a), 0.25), mix(FLESH(0.45), C(0x4a2a28), 0.55), FLESH(1.0), f=(0.07, 0.07, 0.07), seed=273); EARTH = [C(0x4c4850), C(0x5c5862), C(0x3a363e)]
BODY = Part('Body', [0, 120, 0]); K = Clay(2.2)
K.limb([(0, 6, -8), (0, 60, -8), (0, 124, -10), (0, 176, -26), (0, 212, -56), (0, 232, -92)], [76, 80, 84, 70, 48, 20], SKN, k=0, wide=(1.1, 1, 0.95))
for s in (-1, 1):
    for i in range(4): K.limb([(s * (16 + i * 17), 150 + i * 4, 60 - i * 14), (s * (20 + i * 17), 186 - i * 4, 30 - i * 16), (s * (15 + i * 12), 212 - i * 8, -22 - i * 12), (s * (8 + i * 6), 226 - i * 6, -66 - i * 4)], [5, 8.6, 8, 3], SKN, k=4)                                                 # folds sweeping up the mantle
    K.limb([(s * 74, 172, -30), (s * 108, 184, -52), (s * 118, 172, -84), (s * 90, 152, -80)], [16, 11, 7, 5], TN, k=8, wide=(1, 1.5, 1))
K.limb([(-62, 160, 52), (-38, 176, 74), (0, 183, 82), (38, 176, 74), (62, 160, 52)], [8, 12, 13, 12, 8], SKN, k=6)                                                     # the ridge over its eyes
EY = [(0, 162, 80, 10.5), (-24, 160, 75, 8.6), (24, 160, 75, 8.6), (-46, 152, 62, 7), (46, 152, 62, 7)]
for x, y, z, r in EY: K.egg((x, y, z + 5), (r * 1.2, r * 0.95, r * 1.1), flat(BLACK), k=2, cut=True)
K.bump(lambda P: np.maximum(0, noise3(P, 0.09, 4) - 0.62) * 13)
K.limb([(0, 98, 26), (0, 98, 140)], [38, 42], flat(C(0x240a10)), k=2, cut=True)
b, bp = K.build(5200, 'body', floor=0.4); BODY.add(b, bp); pj = projector(b); BODY.eyes = [{'at': [x, y, (pj.ray_cast(Vector((x, y, 200)), Vector((0, 0, -1)), 200)[0] or Vector((0, 0, z))).z + r * 0.35], 'r': r, 's': -1 if x < 0 else 1, 'out': [x / 70, 0.0, 1]} for x, y, z, r in EY]
for i in range(26):
    a = rg.uniform(0, 6.28); y = rg.uniform(120, 215); d = Vector((math.cos(a), 0.35, math.sin(a))).normalized()
    if d.z > 0.35: continue
    h = pj.ray_cast(Vector((0, y, -30)) + d * 160, -d, 170); (h[0] is not None) and (BODY.add(decal(pj, h[0], h[1], 6 + i % 4, seg=12, rings=1, lift=0.5, wobble=0.2, seed=i), flat(A1)), BODY.add(decal(pj, h[0], h[1], 3.4 + i % 3, seg=10, rings=1, lift=0.9, wobble=0.2, seed=i), flat(GLOW(1))))
sore(BODY.add, pj, (70, 120, 30), (0.9, 0, 0.4), 8, 5); rot_patch(BODY.add, pj, (-70, 110, 20), (-0.9, 0, 0.4), 16, 7); rot_patch(BODY.add, pj, (40, 200, -40), (0.6, 0.7, 0), 13, 3)
for i in range(8):                                                       # the arms
    a = math.pi / 2 + (i + 0.5) * math.pi / 4; c, s = math.cos(a), math.sin(a); f = abs(math.cos(a)); up = (62, 34, 78, 46)[i % 4] if s < 0.8 else 26; t = 1 if i % 2 else -1; u = (-s * t, c * t)
    P = [(c * 62, 26, -8 + s * 58), (c * 104, 13, -8 + s * 94), (c * 142 + u[0] * 14, 12, -8 + s * 128 + u[1] * 14), (c * 172 + u[0] * 40, up * 0.55, -8 + s * 154 + u[1] * 40), (c * 176 + u[0] * 62, up, -8 + s * 158 + u[1] * 62), (c * 156 + u[0] * 66, up * 1.02, -8 + s * 140 + u[1] * 66), (c * 150 + u[0] * 50, up * 0.78, -8 + s * 134 + u[1] * 50)]; Rr = [25, 20, 16, 12, 9, 6, 2.6]; K = Clay(1.7); K.limb(P, Rr, TN, k=0, n=5); o, p = K.build(620, floor=0.4); BODY.add(o, p); po = projector(o); SP, SR = spline(P, 4), spline(Rr, 4)
    for q in range(4, len(SP) - 2, 2):
        T = Vector(map(float, SP[q + 1] - SP[q - 1])).normalized(); side = Vector((0, 1, 0)).cross(T).normalized()
        for k in (-1, 1): d = (side * k * 0.75 + Vector((0, -0.25 if q < 12 else 0.4, 0)) + Vector((-c, 0, -s)) * 0.4).normalized(); h = po.ray_cast(Vector(map(float, SP[q])) + d * 40, -d, 44); r = float(SR[q]) * 0.36; (h[0] is not None) and h[0].y > 1.5 and BODY.add(decal(po, h[0], d, max(1.8, r), seg=10, rings=1, lift=0.6), flat(FLESH(0.95)))
for i in range(20): a = i * 0.314 + rg.uniform(-0.1, 0.1); r = rg.uniform(86, 112); s2 = rg.uniform(10, 20); o = blob((math.cos(a) * r, rg.uniform(2, 7), -8 + math.sin(a) * r * 0.92), (s2, s2 * 0.42, s2 * 0.8), e=0.5, rot=(rg.uniform(-0.6, 0.6), a, rg.uniform(-0.6, 0.6)), seg=8, name='slab'); BODY.add(deform(o, lambda v: Vector((v.x, max(v.y, 0.2), v.z))), flat(EARTH[i % 3]), 26)
parts.append(BODY); HEAD = Part('Head', [0, 100, 40])
def ex(K, pos):
    for i in range(10): a = 2 * math.pi * (i + 0.5) / 10; K.limb([tuple(pos(a, 44, -4)), tuple(pos(a, 56, 12)), tuple(pos(a, 57, 26)), tuple(pos(a, 48, 36))], [8, 6, 4, 0.8], TN, k=4)
maw(HEAD, (0, 98, 72), (0, 0.02, 1), 44, 4, (C(0x8a3a3a), C(0x240a10)), PAL, TN, seed=0.2, tris=2900, voxel=1.7, n0=18, L0=18, extra=ex, thick=0.2)
parts.append(HEAD); export('B_Leviathan', parts, out_path('B_Leviathan'), height=200, lean=0.0)
