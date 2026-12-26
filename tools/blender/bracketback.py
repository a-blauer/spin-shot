# Bracketback (Brute; resculpted, NOTES 365; hewn, NOTES 489): a rotten stump got up and walking. A mountain of a back, gorilla-shouldered, in
# split bark plates over darker heartwood; great bracket shelves stepping over its hump like tiles, moss between them; arms
# like felled logs, ringed at the elbow, ending in knotted fists with hooked nails; bowed stump legs on splayed roots; and
# sunk low between the shoulders a small mean face under a shelf of brow. Lit sap shows in the splits.
import sys, os, math, random
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from hum import *; from hew import *
from shelfkit import fan
reset(); parts = []; rg = random.Random(6)
B0, B1, B2 = C(0x5e4030), C(0x38251a), C(0x7c5a42); BK = bark(B0, B1, B2, f=(0.075, 0.018, 0.075), seed=121); LB = bark(B0, B1, B2, f=(0.09, 0.02, 0.09), seed=122, foot=(0, 60, C(0x2c1d15))); CLAW = flat(C(0x221711)); MOSS = [flat(C(0x55702c)), flat(C(0x3f5824)), flat(C(0x6e8636))]
T = (B0, B2, B1); BODY = Part('Body', [0, 92, 0]); TK = [(0, 82, -4), (0, 106, -8), (0, 134, -10), (0, 162, -6), (0, 188, -4)]; TR = [30, 34, 45, 48, 37]; WD = (1.10, 0.94)
def on(a, t, e=1.0): m = [float(np.interp(t, (0, 0.22, 0.48, 0.74, 1), [q[k] for q in TK])) for k in range(3)]; r = float(np.interp(t, (0, 0.22, 0.48, 0.74, 1), TR)) * e; return (m[0] + math.sin(a) * r * WD[0], m[1], m[2] + math.cos(a) * r * WD[1])
rod(BODY, TK, [(q * 0.80 * WD[0], q * 0.80 * WD[1]) for q in TR], flat(C(0x1c110c)), sec=ngon(8), n=6, up=(0, 0, 1), ends=('round', 'round'), name='heart', far=3)
BK_ = [(0.0, 0.40, 0.94), (0.52, 0.45, 0.88), (1.02, 0.42, 1.0), (1.52, 0.44, 0.95), (2.02, 0.42, 1.0), (2.50, 0.44, 0.97), (2.98, 0.42, 1.03), (3.44, 0.42, 0.98), (3.92, 0.44, 1.02), (4.42, 0.46, 0.94), (4.92, 0.42, 1.0), (5.36, 0.40, 0.90), (5.80, 0.38, 0.96)]
for g, w, top in BK_:                                                                                   # it is a stump: long planks of split bark standing round a dark heart, broken off uneven at the top
    rows = []; j = rg.uniform(-0.05, 0.05); tw = rg.uniform(-0.06, 0.06)
    for q, t in enumerate((0.0, 0.3, 0.62, top)): e = 1.02 + 0.05 * math.sin(g * 5 + q) + (0.07 if q == 3 else 0); hw = w * 0.5 * (0.84, 1.0, 1.04, 0.62)[q]; a = g + j + tw * q; rows.append((on(a - hw, t + (rg.uniform(-0.07, 0.02) if q == 3 else 0), e), on(a, t + (0.05 if q == 3 else 0), e + 0.07), on(a + hw, t + (rg.uniform(-0.07, 0.02) if q == 3 else 0), e)))
    slab(BODY, rows, 6.5, tone(T, rg, under=0), (math.sin(g), 0, math.cos(g)), name='plank', tuck=1.0, edge=tone((B1, B0, C(0x1c110c)), rg))
for g, t0, t1 in ((0.26, 0.10, 0.80), (0.78, 0.16, 0.62), (5.58, 0.12, 0.84), (6.03, 0.06, 0.52), (5.12, 0.3, 0.7), (1.27, 0.34, 0.66)): rod(BODY, [on(g, t0, 0.90), on(g + 0.02, (t0 + t1) / 2, 0.93), on(g, t1, 0.90)], [(1.2, 2), (2.2, 3), (1.0, 2)], flat(GLOW(1)), sec=ngon(4, 90), n=4, up=(math.sin(g), 0, math.cos(g)), ends=('point', 'point'), name='sap')      # the sap shows in the splits
lump(BODY, (0, 185, -13), (40, 20, 26), tone(T, rg), k=18, name='hump', far=9)
for s in (-1, 1):
    rod(BODY, [(s * 6, 184, 14), (s * 30, 182, 15), (s * 58, 172, 2)], [(9, 7), (13, 9.5), (10, 8)], tone(T, rg), sec=FLAT5, n=5, up=(0, 1, 0.5), ends=('round', 'round'), name='yoke'); rod(BODY, [(s * 4, 184, -16), (s * 30, 184, -24), (s * 58, 172, -14)], [(10, 8), (15, 11), (11, 9)], tone(T, rg), sec=FLAT5, n=5, up=(0, 1, -0.5), ends=('round', 'round'), name='yoke')
pj = projector(_obj_of(BODY))
i = 0
for y, z, xs, r in ((192, -30, (-26, 2, 29), 25), (172, -44, (-40, -13, 16, 42), 23), (150, -50, (-29, 0, 28), 24), (128, -46, (-20, 13, 36), 19), (108, -36, (-8, 20), 15)):
    for x in xs:
        d = Vector((x * 0.02, 0.12, -1)).normalized(); h = pj.ray_cast(Vector((x, y, -8)) + d * 90, -d, 95); i += 1
        if h[0] is not None: fan(BODY, tuple(h[0] - d * 5), r * rg.uniform(0.85, 1.12), 7.5, d, i, tris=150, tilt=0.16)
for q in range(24):
    x = rg.uniform(-52, 52); z = rg.uniform(-34, 12); h = pj.ray_cast(Vector((x, 240, z)), Vector((0, -1, 0)), 120)
    if h[0] is None: continue
    L = rg.uniform(9, 17); out = (h[1] + Vector((x * 0.012, 0, 0.35))).normalized(); BODY.add(skin([tuple(h[0] - h[1] * 2.5), tuple(h[0] + out * L * 0.45), tuple(h[0] + out * L * 0.8 + Vector((x * 0.1, -L * 0.5, 3)))], [(7, 4.4), (5, 3), 0.4], sub=1, name='moss'), MOSS[q % 3], 28)
grow_mushrooms(BODY, pj, [((-14, 204, -6), (-0.2, 1, 0.1), 20, 12), ((-1, 206, -10), (0.1, 1, -0.1), 36, 14), ((16, 204, -4), (0.4, 1, 0.1), 16, 10), ((44, 192, 2), (0.6, 1, 0.2), 15, 9)])
rot_patch(BODY.add, pj, (-32, 116, 34), (-0.5, 0, 0.9), 11, 5); sore(BODY.add, pj, (34, 104, 26), (0.7, 0, 0.7), 6, 9); shag(BODY, (0, 92, -4), 33, 27, 30, [flat(B1), MOSS[1], flat(B0), MOSS[0]], n=24, r=5.4, seed=6); parts.append(BODY)
for s in (-1, 1): parts.append(leg(s, (24, 92, -4), (31, 54, 8), (31, 20, -4), 20, LB, toes=4, foot=22, toe=17, toe_r=6.2, spread=20, claw=CLAW, thick=(1.0, 1.1, 1.0, 0.86, 1.0, 0.92, 0.86), pivot=(24, 88, -4), tones=T, k=6, plates=3, seed=2))
for s in (-1, 1):
    A = arm(s, (56, 172, -6), (77, 122, -8), (80, 72, 20), 21, LB, fingers=4, flen=25, fr=6.2, claw=CLAW, aim=(-0.05, -0.86, 0.5), curl=(-0.15, -0.35, 0.35), fan=0.26, thick=(1.05, 1.06, 0.86, 0.82, 1.12, 1.02, 0.82), palm=1.4, delt=1.1, pivot=(52, 170, -4), tones=T, k=6, plates=5, pads=3, seed=2)
    pa = projector(A.main)
    for j, (y, z, r) in enumerate(((186, -10, 19), (170, -20, 17), (112, -16, 13))): d = Vector((s * 0.8, 0.15, -0.6)).normalized(); h = pa.ray_cast(Vector((s * 66, y, z)) + d * 70, -d, 80); (h[0] is not None) and fan(A, tuple(h[0] - d * 4), r, 6.5, d, j, tris=140, tilt=0.14)
    (s < 0) and rot_patch(A.add, pa, (s * 92, 94, 14), (s, 0, 0.4), 8, 17); parts.append(A)
HEAD = Part('Head', [0, 176, 30])
mug(HEAD, (0, 182, 41), 19, 19, 18, T, eye=(8.2, 4.4, 5.0), mouth=(10.5, 4.6, -9), teeth=(6, 7), brow=1.5, nose=1.0, jaw=1.5, cheek=1.1, sq=2.4, neck=[([(0, 170, 14), (0, 178, 30)], [21, 19])], seed=6)
ph = projector(HEAD.face)
for x, y, z, r, dx in ((-9, 199, 44, 14, -0.3), (9, 201, 42, 15, 0.35), (0, 205, 34, 16, 0)): fan(HEAD, (x, y - 2, z - 6), r, 6, (dx, 0.12, 1), int(r), tris=120, tilt=0.1)
parts.append(HEAD); export('Bracketback', parts, out_path('Bracketback'), height=240, scale=1.5)
