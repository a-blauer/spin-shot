# Bracketback (Brute; resculpted, NOTES 365): a rotten stump got up and walking. A mountain of a back, gorilla-shouldered, in
# split bark plates over darker heartwood; great bracket shelves stepping over its hump like tiles, moss between them; arms
# like felled logs, ringed at the elbow, ending in knotted fists with hooked nails; bowed stump legs on splayed roots; and
# sunk low between the shoulders a small mean face under a shelf of brow. Lit sap shows in the splits.
import sys, os, math, random
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from hum import *
from shelfkit import fan
reset(); parts = []; rg = random.Random(6)
B0, B1, B2 = C(0x5e4030), C(0x38251a), C(0x7c5a42); BK = bark(B0, B1, B2, f=(0.075, 0.018, 0.075), seed=121); LB = bark(B0, B1, B2, f=(0.09, 0.02, 0.09), seed=122, foot=(0, 60, C(0x2c1d15))); CLAW = flat(C(0x221711)); MOSS = [flat(C(0x55702c)), flat(C(0x3f5824)), flat(C(0x6e8636))]
def plates(c, n=11, amp=3.4, f=0.05, seed=0):                         # bark: long upright plates with deep splits between
    def fn(P):
        a = np.arctan2(P[:, 2] - c[2], P[:, 0] - c[0]); w = a * n / 2 + (noise3(P, f, seed) - 0.5) * 3.2; return amp * (np.minimum(1, np.abs(np.sin(w)) * 2.6) - 1)
    return fn
BODY = Part('Body', [0, 92, 0]); K = Clay(1.7)
K.limb([(0, 88, -4), (0, 106, -8), (0, 134, -10), (0, 164, -4), (0, 180, 6)], [31, 34, 45, 46, 26], BK, k=0, wide=(1.1, 1, 0.94)); K.egg((0, 176, -12), (58, 24, 32), BK, k=12); K.egg((0, 150, 22), (40, 30, 22), BK, k=10); K.egg((0, 92, -4), (33, 13, 27), BK, k=8); K.bump(plates((0, 0, -4)))
b, bp = K.build(3400, 'body'); BODY.add(b, bp); pj = projector(b)
for pts in ([(-24, 166, 60), (-21, 150, 60), (-25, 134, 60), (-20, 118, 60), (-23, 104, 50)], [(27, 160, 60), (24, 144, 60), (28, 128, 60), (23, 114, 60)], [(-4, 128, 60), (-1, 116, 60), (-5, 104, 60)]): BODY.add(ribbon(pj, pts, 6.0, lambda p: (p.x * 0.012, 0, 1), lift=0.5), flat(C(0x1c110c))); BODY.add(ribbon(pj, pts, 3.0, lambda p: (p.x * 0.012, 0, 1), lift=1.0), flat(GLOW(1)))
i = 0
for y, z, xs, r in ((192, -30, (-26, 2, 29), 25), (172, -44, (-40, -13, 16, 42), 23), (150, -50, (-29, 0, 28), 24), (128, -46, (-20, 13, 36), 19), (108, -36, (-8, 20), 15)):
    for x in xs:
        d = Vector((x * 0.02, 0.12, -1)).normalized(); h = pj.ray_cast(Vector((x, y, -8)) + d * 90, -d, 95); i += 1
        if h[0] is not None: fan(BODY, tuple(h[0] - d * 5), r * rg.uniform(0.85, 1.12), 7.5, d, i, tris=150, tilt=0.16)
for q in range(34):
    x = rg.uniform(-52, 52); z = rg.uniform(-34, 12); h = pj.ray_cast(Vector((x, 240, z)), Vector((0, -1, 0)), 120)
    if h[0] is None: continue
    L = rg.uniform(9, 17); out = (h[1] + Vector((x * 0.012, 0, 0.35))).normalized(); BODY.add(skin([tuple(h[0] - h[1] * 2.5), tuple(h[0] + out * L * 0.45), tuple(h[0] + out * L * 0.8 + Vector((x * 0.1, -L * 0.5, 3)))], [(7, 4.4), (5, 3), 0.4], sub=1, name='moss'), MOSS[q % 3], 28)
grow_mushrooms(BODY, pj, [((-14, 204, -6), (-0.2, 1, 0.1), 20, 12), ((-1, 206, -10), (0.1, 1, -0.1), 28, 14), ((16, 204, -4), (0.4, 1, 0.1), 16, 10), ((44, 192, 2), (0.6, 1, 0.2), 15, 9)])
rot_patch(BODY.add, pj, (-32, 116, 34), (-0.5, 0, 0.9), 11, 5); sore(BODY.add, pj, (34, 104, 26), (0.7, 0, 0.7), 6, 9); shag(BODY, (0, 92, -4), 33, 27, 30, [flat(B1), MOSS[1], flat(B0), MOSS[0]], n=24, r=5.4, seed=6); parts.append(BODY)
for s in (-1, 1): parts.append(leg(s, (24, 92, -4), (31, 54, 8), (31, 20, -4), 20, LB, toes=4, foot=22, toe=17, toe_r=6.2, spread=20, claw=CLAW, tris=1100, voxel=1.5, thick=(1.0, 1.1, 1.0, 0.86, 1.0, 0.92, 0.86), pivot=(24, 88, -4), extra=lambda K, s: K.bump(plates((s * 29, 0, 0), 8, 2.2, 0.06, 3))))
for s in (-1, 1):
    A = arm(s, (56, 172, -6), (77, 122, -8), (80, 72, 20), 21, LB, fingers=4, flen=25, fr=6.2, claw=CLAW, tris=1700, voxel=1.5, aim=(-0.05, -0.86, 0.5), curl=(-0.15, -0.35, 0.35), fan=0.26, thick=(1.05, 1.06, 0.86, 0.82, 1.12, 1.02, 0.82), palm=1.4, delt=1.15, pivot=(52, 170, -4), extra=lambda K, s: K.bump(plates((s * 74, 0, 4), 9, 2.4, 0.05, 5)))
    pa = projector(A.main)
    for j, (y, z, r) in enumerate(((186, -10, 19), (170, -20, 17), (112, -16, 13))): d = Vector((s * 0.8, 0.15, -0.6)).normalized(); h = pa.ray_cast(Vector((s * 66, y, z)) + d * 70, -d, 80); (h[0] is not None) and fan(A, tuple(h[0] - d * 4), r, 6.5, d, j, tris=140, tilt=0.14)
    (s < 0) and rot_patch(A.add, pa, (s * 92, 94, 14), (s, 0, 0.4), 8, 17); parts.append(A)
HEAD = Part('Head', [0, 176, 30])
face(HEAD, (0, 182, 41), 19, 19, 18, BK, eye=(8.2, 4.4, 5.0), mouth=(10.5, 4.6, -9), teeth=(6, 7), brow=1.7, nose=1.0, jaw=1.5, cheek=1.1, sq=2.4, neck=[([(0, 170, 14), (0, 178, 30)], [21, 19])], tris=1500, voxel=1.0)
ph = projector(HEAD.pieces[0][0]); 
for x, y, z, r, dx in ((-9, 199, 44, 14, -0.3), (9, 201, 42, 15, 0.35), (0, 205, 34, 16, 0)): fan(HEAD, (x, y - 2, z - 6), r, 6, (dx, 0.12, 1), int(r), tris=120, tilt=0.1)
parts.append(HEAD); export('Bracketback', parts, out_path('Bracketback'), height=240, scale=1.5)
