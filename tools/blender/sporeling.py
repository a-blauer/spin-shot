# Sporeling (NOTES 365, resculpted): a wiry hunched sprinter of root. Its ribs stand open round the blight burning inside it,
# spines run down its bent back, its legs are a runner's (thigh, hock, long foot), its arms end in long hooked fingers, and
# its head is a pointed hood of a cap with the face sunk under it: lit eyes and a jaw hung with teeth.
import sys, os, math
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from hum import *; from hew import *
reset(); parts = []
R = bark(ROOT, ROOT_D, ROOT_L, seed=1); LIMB = bark(ROOT, ROOT_D, ROOT_L, seed=2, foot=(2, 60, mix(ROOT_D, BLACK, 0.35))); CLAW = flat(C(0x2a1a12))

BODY = Part('Body', [0, 88, -4]); K = Clay(0.85)
K.limb([(0, 88, -2), (0, 100, -7), (0, 114, -11), (0, 130, -9), (0, 143, 2), (0, 151, 14)], [13, 9.6, 8.6, 9.4, 11.5, 8.5], R, k=0, wide=(1.18, 1, 0.9))      # back and neck
K.egg((0, 89, -2), (13, 9, 9.5), R, k=6)                                                                                       # hips
K.egg((0, 143, 4), (19.5, 8.5, 10), R, k=6)                                                                                      # the yoke of the shoulders
K.limb([(0, 143, 13), (0, 130, 16.5), (0, 118, 13.5)], [4.6, 3.8, 2.2], R, k=3)                                                  # breastbone
for s in (-1, 1):
    for i, (y, w) in enumerate(((139, 15.5), (131.5, 16.5), (124, 15.5), (116.5, 13))):
        K.limb([(s * 4, y + 2, -13 + i * 0.6), (s * w * 0.86, y + 1, -9), (s * w, y - 2.5, 3), (s * w * 0.62, y - 5.5, 12.5), (s * 2, y - 5 + i * 1.2, 15 - i * 0.9)], [2.6, 2.7, 2.5, 2.2, 1.9], R, k=1.4)
    K.limb([(s * 9, 97, 6), (s * 6, 108, 5), (s * 2, 117, 8)], [3.4, 2.4, 1.6], R, k=3)                                             # cords from hip to breastbone
b, bp = K.build(3000, 'body'); BODY.add(b, bp)
H = Clay(0.9); H.egg((0, 128, 2), (9.5, 11.5, 8), flat(GLOW(1)), k=0); H.egg((3, 119, 3), (6, 6, 5.5), flat(GLOW(0.8)), k=3); h, hp = H.build(260); BODY.add(h, hp)
pj = projector(b)
for i, (y, z, L) in enumerate(((150, 6, 13), (144.5, -3, 17), (137, -10, 19), (128, -14, 18), (118.5, -16, 15), (109, -14, 12), (99.5, -11, 9))):
    spikes(BODY, pj, [(0, y, z)], lambda p, i=i: (0, 0.75 - i * 0.11, -1), L, 3.6 - i * 0.2, flat(ROOT_D))
sore(BODY.add, pj, (12, 92, 7), (0.6, 0, 1), 3.2, 11); rot_patch(BODY.add, pj, (-13, 90, -8), (-1, 0, -0.5), 5, 14); shag(BODY, (0, 90, -2), 13.5, 10, 27, [flat(C(0x4c4a26)), flat(ROOT_D), flat(C(0x5c5a30))], n=15, r=3.2)
parts.append(BODY)

for s in (-1, 1):
    L = leg(s, (9.5, 90, -3), (14, 60, 14), (13.5, 26, -13), 8.6, LIMB, digi=True, toes=3, foot=24, toe=13, toe_r=3.0, spread=7, claw=CLAW, tris=950, thick=(1.0, 1.12, 0.86, 0.66, 0.76, 0.5, 0.46), pivot=(13, 88, -4)); pl = projector(L.main)
    L.add(ribbon(pl, [(s * 19, 78, 5), (s * 21, 70, 9), (s * 18, 60, 14)], 1.7, lambda p: (s, 0, 0.3)), flat(OOZE)); parts.append(L)
for s in (-1, 1):
    A = arm(s, (17, 142, 6), (28, 111, 6), (30, 80, 27), 8.2, LIMB, fingers=3, flen=23, fr=2.3, claw=CLAW, tris=1100, aim=(0.05, -0.8, 0.6), curl=(-0.1, -0.35, -0.1), thick=(1.0, 0.98, 0.8, 0.6, 0.86, 0.6, 0.46), pivot=(14, 141, 10), fan=0.3)
    pa = projector(A.main); spikes(A, pa, [(s * 29, 110, 0)], lambda p: (s * 0.3, 0.15, -1), 11, 2.8, flat(ROOT_D)); sore(A.add, pa, (s * 33, 96, 14), (s, 0, 0.2), 2.6, 30 + s); parts.append(A)

EYES = [{'at': [s * 5.6, 154.5, 37.6], 'r': 3.6, 'out': [s * 0.32, 0.02, 0.95], 's': s} for s in (-1, 1)]
HEAD = Part('Head', [0, 150, 18], eyes=EYES)
hood = blob((0, 168, 16), (28, 21, 42), seg=40, name='hood')
def _hood(v):
    u = max(0.0, min(1.0, (v.z + 18) / 74)); x = v.x * (1 - 0.6 * u ** 1.3); dy = v.y - 167
    if dy < 0: dy = dy * 0.22 - 2.2 * (abs(v.x) / 28) ** 2
    return Vector((x, 167 + dy * (1 - 0.42 * u) - 17 * u * u + (3.5 * math.exp(-(v.x / 5) ** 2) if dy > 0 else 0), v.z))      # a crest down the middle
deform(hood, _hood); sharpen(hood, Vector((0, 156, 48)), Vector((0, 144, 78)), 12)
def hood_paint(m, n):
    if n.y < -0.3: return GILL_B if math.sin(m.x * 1.5) > 0.2 else GILL_A
    e = max(0, min(1, (171 - m.y - 14 * max(0, (m.z + 18) / 74) ** 2) / 10)); p = mix(CAP(1), C(0x2a1410), 0.4 * e); return mix(p, ROT, 0.45 * max(0, min(1, (-m.z) / 14)))
HEAD.add(hood, hood_paint, 1500); ph = projector(hood)
for a, t, r in ((0.5, 0.35, 5), (2.3, 0.5, 4), (4.0, 0.4, 4.4), (5.4, 0.7, 3)):
    h = ph.ray_cast(Vector((math.cos(a) * 26 * t, 200, 14 + math.sin(a) * 36 * t)), Vector((0, -1, 0)), 90)
    if h[0] is not None: HEAD.add(decal(ph, h[0], h[1], r, seg=16, rings=2, lift=0.5, wobble=0.15, seed=a), flat(GLOW(1)))
rot_patch(HEAD.add, ph, (-11, 172, -2), (-0.6, 1, -0.4), 7, 50)
spikes(HEAD, ph, [(s * w, 160, z) for s in (-1, 1) for w, z in ((22, -4), (20, 8), (16, 20), (12, 31), (7, 43))], lambda p: (p.x * 0.012, -1, 0.05), 7.5, 2.3, flat(mix(CAP(0.6), C(0x2a120c), 0.5)))
DK = bark(C(0x35241a), C(0x20140e), C(0x4a3426), seed=5); F = Clay(0.7)
F.egg((0, 154, 24), (11.5, 11, 14), DK, k=0); F.limb([(0, 149, 6), (0, 151, 16)], [8, 9], DK, k=4)
F.egg((0, 158.5, 35.5), (10, 2.8, 4), DK, k=2.5)                                                                                # brow
F.egg((0, 151, 38), (3, 3.4, 3.6), DK, k=2)                                                                                      # snub of a nose
for s in (-1, 1): F.egg((s * 7, 149, 32), (4, 3.4, 5), DK, k=2.5); F.egg((s * 5.4, 154.6, 38), (3.8, 2.9, 3), DK, k=1.2, cut=True); F.limb([(s * 8.5, 150, 20), (s * 8, 142, 27), (s * 4.5, 139.4, 36), (0, 139, 38.5)], [3.4, 2.8, 2.4, 2.4], DK, k=2.4)
F.egg((0, 145.4, 34), (6.6, 3.4, 8), flat(MOUTH), k=0.8, cut=True)
f, fp = F.build(1300, 'face'); HEAD.add(f, fp)
for i, x in enumerate((-6, -3.7, -1.3, 1.3, 3.7, 6)):
    z = 39.6 - abs(x) * 0.75; L = 5.4 if i in (0, 5) else 3.6
    HEAD.add(skin([(x, 149.6, z - 1.4), (x, 149 - L * 0.5, z), (x * 0.97, 149.4 - L, z - 0.3)], [1.15, 0.8, 0.1], sub=1, name='t'), flat(TOOTH), 24)
    HEAD.add(skin([(x * 0.9, 139.6, z - 2.4), (x * 0.92, 141 + L * 0.7, z - 1.6)], [1.1, 0.1], sub=1, name='t'), flat(TOOTH), 20)
parts.append(HEAD)
export('Sporeling', parts, out_path('Sporeling'), height=185)
