# Golden Truffle (Gilded; resculpted, NOTES 365): a fat knobbly truffle gone gold and running for its life. Lumps of tuber
# melted together, warted and tarnished dark in every crease; short bandy legs, stub arms flung up, and one worried face: wide
# lit eyes under raised brows, puffed cheeks and an open gasping mouth. A sprig of gold caps on its crown. Gold whatever the
# strain; no rot: it is a treasure.
import sys, os, math
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from hum import *; from hew import *
reset(); parts = []
AU, AU2, AU3 = C(0xd79a1e), C(0x7a4a0c), C(0xffd25a)
def gold(m, n):
    v = n1(m, 0.075, 5) * 0.6 + n1(m, 0.17, 8) * 0.4; p = mix(AU, AU3, max(0, min(1, (n.y - 0.1) * 1.1))) if n.y > 0.1 else mix(AU, AU2, max(0, min(1, -n.y * 0.9)))
    return mix(p, AU2, max(0, min(0.8, (0.42 - v) * 6)))
BODY = Part('Body', [0, 48, 0]); K = Clay(1.15)
K.egg((0, 80, 0), (37, 40, 31), gold, k=0, e=2.2); K.egg((-20, 104, -5), (20, 18, 19), gold, k=7); K.egg((19, 101, -8), (22, 21, 20), gold, k=6); K.egg((3, 116, -6), (18, 15, 17), gold, k=6); K.egg((-24, 68, 3), (18, 20, 18), gold, k=6); K.egg((25, 66, 2), (17, 18, 19), gold, k=6); K.egg((2, 66, -20), (24, 24, 17), gold, k=6)
K.bump(lambda P: np.maximum(0, noise3(P, 0.16, 3) - 0.6) * 9 - np.maximum(0, 0.3 - noise3(P, 0.06, 9)) * 12)
Z = 31; 
for s in (-1, 1):
    K.egg((s * 11.5, 88, Z - 1), (8.4, 9, 7), flat(C(0x4a2a08)), k=1.5, cut=True); K.limb([(s * 20.5, 98, Z - 7), (s * 13, 103.5, Z - 0.5), (s * 5, 101.5, Z + 1)], [2.6, 3.8, 2.6], gold, k=1.6); K.egg((s * 18, 73.5, Z - 5), (8.5, 7, 7), gold, k=4)
K.egg((0, 82, Z + 2), (5, 5.5, 5), gold, k=3); K.limb([(-9, 63, Z - 2.5), (-5, 59, Z), (5, 59, Z), (9, 63, Z - 2.5)], [3, 3.2, 3.2, 3], gold, k=2.5); K.egg((0, 67.5, Z), (8, 6.4, 9), flat(C(0x3a1806)), k=1.2, cut=True)
b, bp = K.build(3000, 'body'); BODY.add(b, bp); BODY.eyes = [{'at': [s * 11.5, 88, Z - 3.4], 'r': 7.2, 's': s, 'out': [s * 0.15, 0.03, 0.98]} for s in (-1, 1)]
for x in (-3.4, 0.8, 4): BODY.add(skin([(x, 74, Z + 0.4), (x, 70.4, Z + 1)], [1.5, 0.6], sub=1, name='t'), flat(AU3), 16)
parts.append(BODY)
for s in (-1, 1): parts.append(leg(s, (13, 50, 0), (18, 30, 8), (16, 11, -3), 9, gold, toes=3, foot=13, toe=9, toe_r=3.4, spread=9, claw=flat(AU2), tris=700, pivot=(13, 48, 0), k=4, plates=0))
for s in (-1, 1): parts.append(arm(s, (34, 92, 0), (50, 84, 2), (56, 104, 10), 7, gold, fingers=3, flen=12, fr=2.5, claw=flat(AU2), tris=720, aim=(0.25, 1, 0.25), curl=(0.2, 0.1, 0.4), fan=0.6, delt=0.9, k=4, plates=1, pads=1))
HEAD = Part('Head', [0, 144, -12])
for (x, z, h, r, dx) in ((0, -7, 26, 12, 0.03), (-10, -5, 17, 8.5, -0.45), (11, -8, 19, 9, 0.42), (3, 2, 12, 6.5, 0.12), (-3, -14, 13, 7, -0.15)):
    st, cp = mushroom((x, 124, z), (dx, 1, -0.05), h, r); HEAD.add(st, lambda m, n: mix(AU3, AU, 0.3), 70); HEAD.add(cp, lambda m, n: gold(m, n) if n.y > -0.1 else AU2, 170)
parts.append(HEAD); export('GoldenTruffle', parts, out_path('GoldenTruffle'), height=160)
