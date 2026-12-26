# The Keepbreaker (NOTES 455, 487): what was under Thistlekeep. A giant of root that got up with the castle on it. This is the root of it:
# carved, not kneaded (carve.py). Great roots that can be followed from the breast over the shoulder and down to the wrist, four fingers and a
# thumb of the same, over a dark body that bends; thinner ones wound the other way; soil, stones, brackets and moss on it. The castle it wears
# (the gatehouse that is its head, the tower on its back, the walls on its shoulders, the turrets round its arms) is built of the castle's own
# pieces in the game (keepbreaker.js), so it matches the maps.
# Bind pose: upright, arms hanging, x right, y up, z ahead, world units, the ground at 0. Joints below; keepbreaker.js has the same.
import sys, os, math, time
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import numpy as np
from carve import *

T0 = time.time(); BONES = ['pelvis', 'chest', 'head', 'upL', 'loL', 'handL', 'upR', 'loR', 'handR', 'thL', 'shL', 'ftL', 'thR', 'shR', 'ftR']
SH, EL, WR, TIP = (1180, 3060, 40), (1960, 2230, -100), (2560, 1130, 320), (2790, 560, 440)
HP, KN, AN = (470, 1760, 0), (650, 1000, 200), (670, 250, -40)
M = Carve('keep', BONES, grain=22.0, seed=5); R = M.R; F = math.pi / 2
H = lambda *a: [hexc(h) for h in a]
ROOTS = H(0x866049, 0xa8825e, 0x6a4d3d, 0x986349, 0x806b5e, 0x775241, 0xb28e66); DARKB, SOIL, PALE, MOSSC, MOSSL, MOSSD, CLAW, CLAWD = H(0x24160f, 0x4a3a30, 0xb08a64, 0x6d8c38, 0x98b04c, 0x4c6428, 0xe6d3a8, 0x9a7c54); UNDER = hexc(0x553b2b); CAPC, CAPD, GILL, STONE, STONEB, STEM = H(0xc8462e, 0x96301f, 0xf0dfbe, 0xc9bc9b, 0xb0a284, 0xe6d6b4)

def blend(p, A, B, lo, hi):                              # how far p is past the joint between two bones, along A to B
    A, B = V(A), V(B); d = B - A; return sstep(lo, hi, float((V(p) - A) @ d) / float(d @ d))
def mixw(a, b, t): return {b: 1.0} if t >= 1 else {a: 1.0} if t <= 0 else {a: 1 - t, b: t}
waist = lambda p: mixw('pelvis', 'chest', sstep(1850, 2350, p[1]))
neck = lambda p: mixw('chest', 'head', sstep(380, 900, p[2] + (p[1] - 2900) * 0.2))
def stiff(w):
    def fn(p): q = w(p); k = max(q, key=q.get); return {k: 1.0} if q[k] > 0.8 else {b: 0.5 for b in sorted(q, key=q.get)[-2:]}
    return fn
def col(base=None, soil=1.0):                            # one root's colour: its own brown, earth on it toward the foot, a paler belly where the light gets at it
    b = V(base) if base is not None else ROOTS[R.randrange(len(ROOTS))]; b = b * R.uniform(0.9, 1.1)
    def fn(p, n, t): c = mixc(b, SOIL, soil * 0.75 * sstep(760, 60, p[1])); c = mixc(c, MOSSC * 0.7, 0.30 * sstep(0.7, 0.98, n[1]) * sstep(1500, 2600, p[1])); return c * (0.92 + 0.14 * sstep(600, 3000, p[1]))
    return fn
def moss(p, n, t): return mixc(mixc(MOSSC, MOSSL, 0.5 * sstep(0.1, 0.9, n[1])), MOSSD, 0.55 * sstep(-0.1, -0.7, n[1]))
# sections: a root is flat below and has two or three planes and a crest above, never the same twice
def sec(): c = R.uniform(66, 114); return [(2, 1.0, 1), (c - 30, 1.0, 1), (c + 28, 1.02, 1), (178, 1.0, 1), (236, 0.78, 0), (304, 0.78, 0)]
FIVE = ngon(5, 90, (1, 1, 0, 0, 1)); FOUR = [(0, 1, 0), (62, 1, 1), (118, 1, 1), (180, 1, 0), (270, 0.7, 0)]

# ================================================================== the body under it
TR = Axis([(0, 1440, -20), (0, 1620, -40), (0, 1840, -60), (0, 2100, -40), (0, 2420, -20), (0, 2740, -60), (0, 3000, -170), (0, 3240, -330), (0, 3420, -450), (0, 3540, -520)], [(330, 270), (590, 430), (670, 470), (640, 490), (800, 590), (1000, 660), (1000, 730), (860, 700), (600, 540), (240, 240)], n=60)
trunk = TR.surf(sides=22, rings=15); M.core(trunk, waist, UNDER, mat=ROOT, lit=0.16)
yt = lambda y: min(range(60), key=lambda i: abs(TR.C[i][1] - y)) / 59       # how far up the axis a height is
def root(pts, rad, bone, up, base=None, n=None, ends=('open', 'point'), s=None, tag='root', jag=0.07, **k): return M.strand(pts, rad, bone, col(base), sec=s or sec(), n=n, up=up, mat=ROOT, jag=jag, ends=ends, tag=tag, **k)
MOSSY = []                                               # roots that carry moss: (the strand, its points), where along it, how long
def taper(r, n, a=0.8, b=0.35, fl=0.72): return [((r * (a + (1 - a) * min(1, 4 * i / (n - 1))) * (1 - (1 - b) * max(0, i / (n - 1) - 0.72) / 0.28)), r * fl * (1 - (1 - b) * max(0, i / (n - 1) - 0.72) / 0.28)) for i in range(n)]

# ---- the trunk of it: roots wrung round from the hips to the shoulders, fat ones and lean ones, over and under each other
NT = 11
for k in range(NT):
    a = (k + 0.5) / NT * TAU; r = (196, 150, 178, 128, 206, 158, 186, 140, 200, 150, 172)[k]; w = 0.19 + 0.05 * math.sin(k * 2.2); y1 = 3180 + 160 * math.sin(k * 1.7)
    P = TR.wind(a, w, yt(1500), yt(y1), n=9, lift=lambda u, k=k: 40 + 34 * math.sin(k * 2.4 + u * 6.5), wave=0.06, ph=k * 1.3); root(P, taper(r, 9, fl=0.62), waist, TR.out, n=13)
for k in range(10):                                      # and where it widens to the breast more come in between
    a = (k + 0.5) / 10 * TAU + 0.30; r = (132, 158, 120, 146)[k % 4]; P = TR.wind(a, 0.13, yt(1960 + 70 * math.sin(k * 2.3)), yt(3060 + 90 * math.sin(k * 1.9)), n=8, lift=lambda u, k=k: 26 + 26 * math.sin(k * 1.7 + u * 6), wave=0.05, ph=k * 1.1); root(P, [(r * q, r * q * 0.62) for q in (0.35, 0.7, 0.95, 1.1, 1.15, 1.1, 0.95, 0.5)], waist, TR.out, n=12, ends=('point', 'point'))
for e in (-1, 1):
    for P, r in ((((e * -60, 2110, 440), (e * 170, 2330, 590), (e * 470, 2560, 690), (e * 820, 2790, 640), (e * 1130, 2950, 470)), 158), (((e * 60, 2420, 610), (e * 330, 2640, 700), (e * 640, 2870, 700), (e * 960, 3040, 600), (e * 1180, 3120, 470)), 176), (((e * 280, 2060, 470), (e * 520, 2280, 590), (e * 760, 2500, 610), (e * 980, 2700, 510), (e * 1140, 2820, 360)), 140)):
        root(P, [(r * 0.5, r * 0.4), (r, r * 0.7), (r * 1.1, r * 0.74), (r, r * 0.7), (r * 0.4, r * 0.3)], lambda p, e=e: mixw('chest', 'upL' if e < 0 else 'upR', 0.5 * sstep(850, 1200, abs(p[0]))) if p[1] > 2350 else waist(p), lambda p, t: V(p) - V(p[0] * 0.6, 2500, -300), n=11, ends=('point', 'point'), tag='breast')
for k in range(6):                                       # and leaner ones the other way, over them
    a = k / 6 * TAU + 0.4; P = TR.wind(a, -0.26, yt(1640 + 120 * math.sin(k * 2)), yt(2900 + 150 * math.sin(k * 3)), n=8, lift=lambda u: 10 + 132 * min(1.0, 4.5 * u, 4.5 * (1 - u)), wave=0.08, ph=k); root(P, taper(R.uniform(66, 92), 8, b=0.2, fl=0.8), waist, TR.out, ROOTS[1] if k % 2 else PALE * 0.86, n=13, s=FIVE, ends=('point', 'point'))
for x in (-230, 0, 230): root([(x * 1.2, 1960, -600), (x, 1560, -420), (x * 0.8, 1370, -60), (x, 1500, 280), (x * 1.2, 1820, 420)], [(70, 60), (140, 96), (150, 100), (140, 96), (60, 50)], 'pelvis', lambda p, t: V(p) - V(p[0], 1850, -40), n=9, ends=('point', 'point'))      # and under it
# a belt of it, plaited
for k in range(3):
    P = [(math.cos(a) * (770 + 46 * math.sin(a * 7 + k * 2.1)), 1985 + 62 * math.cos(a * 7 + k * 2.1) + k * 6, -50 + math.sin(a) * ((560 if math.sin(a) > 0 else 610) + 40 * math.sin(a * 7 + k * 2.1))) for a in [i / 28 * TAU for i in range(28)]]; M.strand(P, [(74, 60)] * 28, 'pelvis', col(ROOTS[(1, 3, 1)[k]]), sec=FOUR, n=31, up=TR.out, mat=ROOT, close=True, tag='belt')
# ---- the yoke of it: great roots from the hump out over each shoulder
for e in (-1, 1):
    for P, r in ((((e * 60, 3440, 60), (e * 420, 3480, 120), (e * 900, 3510, 170), (e * 1390, 3330, 200), (e * 1660, 2900, 170)), 214), (((e * 120, 3560, -260), (e * 520, 3560, -200), (e * 980, 3580, -140), (e * 1470, 3380, -120), (e * 1760, 2920, -120)), 230), (((e * 200, 3500, -640), (e * 600, 3500, -560), (e * 1020, 3500, -430), (e * 1470, 3270, -400), (e * 1690, 2840, -340)), 204), (((e * 120, 3140, 540), (e * 520, 3240, 520), (e * 960, 3270, 480), (e * 1380, 3070, 440), (e * 1590, 2700, 340)), 190), (((e * 220, 3080, -1040), (e * 640, 3140, -900), (e * 1040, 3150, -720), (e * 1400, 2960, -600), (e * 1610, 2640, -460)), 190)):
        P = P[:4] + (tuple(lerp(V(P[3]), V(P[4]), 0.45)),); i0 = root(P, [(r * 0.6, r * 0.5), (r, r * 0.74), (r * 1.1, r * 0.8), (r * 0.98, r * 0.72), (r * 0.42, r * 0.3)], lambda p, e=e: mixw('chest', 'upL' if e < 0 else 'upR', blend(p, (SH[0] * e, SH[1], SH[2]), (EL[0] * e, EL[1], EL[2]), -0.16, 0.20)), lambda p, t, e=e: V(p) - V(e * min(1100, abs(p[0])), 2860, -100), n=11, ends=('point', 'point'), tag='yoke'); (r > 200 or R.random() < 0.4) and MOSSY.append(((i0, P), R.uniform(0.6, 1.5), R.uniform(260, 360)))
# and down the back, from the foot of the tower to the belt
for k, (x, r) in enumerate(((-760, 168), (-430, 190), (-90, 176), (260, 196), (600, 172))):
    P = [(x * 0.62, 3500, -1130), (x * 0.86, 3180, -1080)] + [tuple(trunk.near(V(x * (1.0 - 0.08 * i) + 60 * math.sin(k + i * 1.4), 2900 - 270 * i, -1300))[0] + V(0, 0, -44)) for i in range(4)]; i0 = root(P, [(r * 0.8, r * 0.6), (r * 1.06, r * 0.74), (r * 1.06, r * 0.72), (r, r * 0.7), (r * 0.84, r * 0.6), (r * 0.36, r * 0.26)], waist, (0, 0.1, -1), n=13, ends=('point', 'point'), tag='back'); k in (1, 3, 4) and MOSSY.append(((i0, P), (0.9, 0, 1.4, 0.5)[k - 1], 300))
# ---- the nest: roots up round the foot of the tower, their ends curling off it
TW, TA = V(0, 3330, -600), V(0, 0.978, -0.208)
for k in range(11):
    a = k / 11 * TAU + 0.2; H_ = 520 + 330 * R.random(); cu = R.uniform(-0.5, 0.5); r = 660; f = lambda q, h, da=0: TW + TA * h + V(math.cos(a + da) * q, 0, math.sin(a + da) * q); th = R.uniform(0.8, 1.15)
    root([f(r * 0.72, -420), f(r * 1.05, -120), f(r * 1.12, H_ * 0.45, cu * 0.4), f(r * 1.1, H_ * 0.85, cu), f(r * 1.32, H_ * 1.1, cu * 1.5), f(r * 1.52, H_ * 0.98, cu * 1.8)], [180 * th, 150 * th, 118 * th, 88 * th, 54 * th, 18], 'chest', lambda p, t: V(p[0], 0, p[2] - TW[2]), n=9, tag='nest')
# ---- the neck, and the roots that have hold of the gatehouse
NK = Axis([(0, 2920, 160), (0, 2990, 540), (0, 3010, 960)], [400, 350, 320], n=20, ref=(0, 1, 0)); M.core(NK.surf(sides=12, rings=5), neck, DARKB)
for k in range(6): root(NK.wind(k / 6 * TAU, 0.3, 0, 1, n=6, lift=30), [(170, 110)] * 6, neck, NK.out, n=7, ends=('open', 'open'), tag='neck')
for e in (-1, 1):
    for P, r in (([(e * 300, 2860, 860), (e * 620, 2700, 1040), (e * 660, 2620, 1340), (e * 470, 2560, 1560)], (140, 120, 95, 30)), ([(e * 260, 3180, 820), (e * 640, 3380, 960), (e * 700, 3560, 1220), (e * 610, 3500, 1460)], (140, 118, 84, 24)), ([(e * 330, 3010, 860), (e * 720, 3040, 960), (e * 790, 3020, 1230), (e * 700, 2920, 1420)], (150, 120, 84, 24))): root(P, r, 'head', (e, 0.1, 0.1), n=9, tag='neck')

# ================================================================== the limbs
def shelf(c, out, r, bone, t=0.28):
    out = unit(V(out)); up = V(0, 1, 0) - out * out[1]; up = unit(up); c = V(c); M.lathe([(0, r * t), (r * 0.6, r * t * 0.94), (r * 0.93, r * t * 0.5), (r, 0), (r * 0.9, -r * t * 0.3), (0, -r * t * 0.6)], c, bone, lambda p, n, T: GILL if n @ up < -0.35 else mixc(CAPC, CAPD, 0.5 + 0.5 * math.sin(float(np.linalg.norm(p - c)) / r * 11)), axis=tuple(up), ahead=tuple(out), arc=(-1.7, 1.7), seg=9, tag='shelf', wav=0.05)
def side(e, s):
    up, lo, hand, th, shn, ft = [b + s for b in ('up', 'lo', 'hand', 'th', 'sh', 'ft')]; X = lambda p: V(p[0] * e, p[1], p[2]); sh, el, wr, tip = [X(p) for p in (SH, EL, WR, TIP)]
    def armw(p):
        a = blend(p, sh, el, -0.16, 0.20)
        if a < 1: return mixw('chest', up, a)
        a = blend(p, sh, el, 0.85, 1.15); return mixw(up, lo, a) if a < 1 else mixw(lo, hand, blend(p, el, wr, 0.95, 1.10))
    A = Axis([sh + V(-e * 460, -40, -10), sh, lerp(sh, el, 0.5), el, lerp(el, wr, 0.45), wr, wr + unit(tip - wr) * 120], [400, 500, 330, 262, 280, 238, 226], n=64); M.core(A.surf(sides=11, rings=14), armw, UNDER, mat=ROOT, lit=0.42)
    # what is under the shoulder, and three great roots over the round of it: they go half with the breast and half with the arm
    M.core(Carve.tube([sh + V(-e * 420, 60, 0), sh + V(-e * 230, 60, 0), sh + V(e * 120, 0, 0), sh + V(e * 330, -120, 0), sh + V(e * 420, -190, 0)], [120, 430, 470, 300, 80], sides=12, rings=8), {'chest': 0.5, up: 0.5}, UNDER, mat=ROOT, lit=0.42)
    for k in range(3): i0 = root([tuple(sh + V(e * x, y, z)) for x, y, z in ((-560, 360 - k * 200, 380 - k * 350), (-120, 560 - k * 110, 300 - k * 290), (330, 400 - k * 70, 210 - k * 200), (540, 60 - k * 20, 130 - k * 130), (600, -220, 80 - k * 100))], [(60, 50), (158, 112), (170, 120), (150, 104), (40, 30)], lambda p, sh=sh, up=up, e=e: mixw('chest', up, sstep(-420, 300, float((V(p) - sh)[0]) * e)), lambda p, t, sh=sh: V(p) - sh, ROOTS[(1, 0, 3)[k]], n=11, ends=('point', 'point'), tag='yoke')      # (NOTES 489: the inner end goes with the breast, the outer with the arm, so that none stands off when the fist is over his head); k < 2 and M.saddle(i0, sh + V(e * (110, 240)[k], 900, (330, -40)[k]), ((250, 190)[k], 128), 56, {'chest': 0.4, up: 0.6}, moss, (e, -0.35, 0), m=13, hang=0.6, tufts=6)
    # six roots down the arm. Each starts somewhere on the body: two on the breast, one over the shoulder, two on the back, one from the side
    st = [((e * 260, 2560, 700), (e * 700, 2860, 640)), ((e * 560, 2300, 640), (e * 940, 2600, 520)), ((e * 330, 3420, 60), (e * 780, 3440, 60)), ((e * 260, 3180, -1050), (e * 820, 3260, -640)), ((e * 460, 2500, -720), (e * 900, 2760, -560)), ((e * 760, 2240, 120), (e * 1000, 2560, 40))]
    for k, (p0, p1) in enumerate(st):
        d = V(p1) - V(0, 0, 0); q = A.on(0.20, 0.0); a0 = min((i / 24 * TAU for i in range(24)), key=lambda a: float(np.linalg.norm(A.on(0.17, a, 60) - V(p1)))); r = (186, 160, 196, 190, 168, 156)[k]; P = A.wind(a0 + e * 0.35, e * 0.62, 0.24, 1.0, n=9, lift=lambda u, k=k: 40 + 24 * math.sin(k * 2.4 + u * 7), wave=0.07, ph=k * 1.9)
        root([p0, p1] + P, [(r * 0.55, r * 0.5), (r * 1.08, r * 0.8)] + [(r * (1.02 - 0.012 * i), r * 0.7) for i in range(9)], armw, lambda p, t, c=V(0, 2750, -100): A.out(p) if abs(p[0]) > 1000 else unit(V(p) - c), n=18, ends=('point', 'open'), tag='arm')
    for k in range(3): P = A.wind(k * 2.1 + 0.7, -e * 0.5, 0.26 + 0.2 * k, 0.62 + 0.14 * k, n=8, lift=lambda u: 6 + 134 * min(1.0, 4.5 * u, 4.5 * (1 - u)), wave=0.1, ph=k * 2); root(P, taper(R.uniform(52, 72), 8, b=0.15, fl=0.85), armw, A.out, (PALE * 0.86, ROOTS[2], ROOTS[1])[k], n=9, s=FIVE, ends=('point', 'point'), tag='arm')
    M.hull(el + V(e * 40, 0, -40), (292, 300, 288), {up: 0.5, lo: 0.5}, col(ROOTS[0]), axes=(cross(unit(wr - sh), V(0, 0, 1)), unit(wr - sh), V(0, 0, 1)), k=20, bev=0.08, mat=ROOT, tag='burl')
    ax = unit(wr - sh); ox = unit(flat(V(e * 0.6, 0.45, -0.7), ax)); oz = cross(ax, ox)
    for k, (a, r) in enumerate(((-0.75, 128), (0.0, 150), (0.72, 120))): d = ox * math.cos(a) + oz * math.sin(a); root([el - ax * 470 + d * 250, el - ax * 200 + d * 372, el + ax * 60 + d * 384, el + ax * 330 + d * 330, el + ax * 560 + d * 262], [(r * 0.35, r * 0.3), (r, r * 0.72), (r * 1.1, r * 0.78), (r * 0.95, r * 0.7), (r * 0.3, r * 0.25)], armw, tuple(d), n=11, ends=('point', 'point'), tag='burl')
    # ---- the fist: four fingers shut to the inside, a thumb across them
    Y = unit(tip - wr); Z = V(-e, 0, 0.12); Z = unit(Z - Y * float(Y @ Z)); XX = cross(Y, Z); Q = lambda x, y, z: wr + XX * x + Y * y + Z * z; FB = [(20, 1.08, 1), (58, 1.06, 1), (122, 1.06, 1), (160, 1.08, 1), (215, 1.0, 0), (325, 1.0, 0)]
    M.core(Carve.tube([Q(0, 60, 20), Q(0, 260, 20), Q(0, 480, 40), Q(0, 660, 40)], [(330, 190), (430, 250), (430, 260), (330, 190)], sides=12, rings=6, up=tuple(Z)), hand, DARKB)
    for k in range(4):
        x = -345 + 230 * k; w = 1.0 if k in (1, 2) else 0.94; cy, cz = 470 * w, 60; g = (1.0, 1.06, 1.04, 0.94)[k]
        M.strand([Q(x * 0.80, 40, -170), Q(x * 0.92, 330, -236), Q(x, 610 * w, -232), Q(x, 780 * w, -96), Q(x, 800 * w, 130), Q(x, 660 * w, 316), Q(x * 0.99, 460, 360), Q(x * 0.98, 262, 282)] + ([Q(x, 200, 90), Q(x, 330, -52), Q(x, 520, -20), Q(x, 560, 130)] if k in (0, 3) else []), [(100, 96), (116, 104), (130, 116), (124, 112), (128, 114), (122, 110), (114, 102), (102, 92)] + ([(98, 88), (96, 84), (90, 78), (70, 60)] if k in (0, 3) else []), hand, col(ROOTS[(1, 3, 0, 1)[k]], 0), sec=FB, n=26 if k in (0, 3) else 17, up=lambda p, t, x=x, cy=cy: (V(p) - Q(x, cy, cz)) if k in (1, 2) or t < 0.62 else (V(p) - Q(x, 400, 130)), mat=ROOT, jag=0.045, rigid=True, ends=('open', 'point'), tag='hand')
    for k in range(3): x = (-230, 0, 230)[k]; root([Q(x * 0.8, 10, -200), Q(x * 1.04, 300, -300), Q(x * 1.08, 560, -300)], [(44, 40), (52, 46), (20, 18)], hand, tuple(-Z), ROOTS[2], n=6, s=FIVE, rigid=True, tag='hand')      # sinews between them
    t = 1 if XX[2] > 0 else -1; M.strand([Q(t * 300, 20, -30), Q(t * 500, 210, 110), Q(t * 480, 430, 320), Q(t * 260, 560, 452), Q(t * 10, 575, 470)], [(150, 130), (156, 138), (142, 126), (126, 112), (84, 74)], hand, col(ROOTS[1], 0), sec=FB, n=13, up=lambda p, _: V(p) - Q(t * 120, 360, 40), mat=ROOT, jag=0.05, rigid=True, ends=('open', 'point'), tag='hand')
    # ---- the legs, wrung as well, into the foundations it wears for boots
    hp, kn, an = [X(p) for p in (HP, KN, AN)]
    def legw(p):
        a = blend(p, hp, kn, -0.14, 0.22)
        if a < 1: return mixw('pelvis', th, a)
        a = blend(p, hp, kn, 0.84, 1.16); return mixw(th, shn, a) if a < 1 else mixw(shn, ft, blend(p, kn, an, 0.90, 1.12))
    B = Axis([hp + V(-e * 60, 190, 0), hp, lerp(hp, kn, 0.5), kn, lerp(kn, an, 0.5), an], [320, 330, 276, 230, 206, 236], n=56); M.core(B.surf(sides=11, rings=12), legw, UNDER, mat=ROOT, lit=0.24)
    for k in range(6):
        a = (k + 0.3) / 6 * TAU; r = (176, 142, 168, 150, 182, 138)[k]; d = V(math.cos(a) * e, 0, math.sin(a)); p0 = trunk.near(V(hp[0] * 0.9, 2080, 0) + d * 700)[0] + d * 60; a1 = a if e > 0 else math.pi - a
        P = B.wind(a1, e * 0.42, 0.20, 1.0, n=8, lift=lambda u, k=k: 46 + 26 * math.sin(k * 2.1 + u * 6), wave=0.10, ph=k * 2.3); root([p0] + P, [(r * 0.6, r * 0.5)] + [(r, r * 0.72)] * 8, legw, lambda p, t: B.out(p), n=15, ends=('point', 'open'), tag='leg')
    for k in range(2): root(B.wind(k * 3 + 1, -e * 0.45, 0.22 + 0.16 * k, 0.72 + 0.1 * k, n=8, lift=lambda u: 6 + 132 * min(1.0, 4.5 * u, 4.5 * (1 - u)), wave=0.1), taper(64, 8, b=0.15, fl=0.85), legw, B.out, (ROOTS[1], ROOTS[2])[k], n=9, s=FIVE, ends=('point', 'point'), tag='leg')
    # ---- the foot: great toes of root over the ground, a claw to each
    M.hull((an[0], 150, 60), (300, 150, 360), ft, col(ROOTS[2]), k=16, mat=ROOT, tag='foot', hide=lambda n, p: n[1] > 0.8)
    for k, (dx, dz, L, r) in enumerate(((-330, 560, 1, 122), (-110, 760, 1.05, 140), (130, 740, 1.05, 138), (360, 520, 1, 124), (520, 60, 0.95, 108), (-460, 40, 0.9, 102), (240, -560, 1, 116), (-200, -560, 1, 112))):
        d = V(dx, 0, dz); o = V(an[0], 0, 60); u = unit(d); bw = V(u[2], 0, -u[0]) * R.uniform(-40, 40); i0 = M.strand([o + d * 0.14 + V(0, 350, 0), o + d * 0.44 + V(0, 250, 0), o + d * 0.78 + V(0, 128, 0) + bw, o + d * 1.06 * L + V(0, 74, 0) + bw, o + d * 1.27 * L + V(0, 44, 0)], [(r * 1.0, r * 0.95), (r * 1.14, r * 1.08), (r * 0.98, r * 0.94), (r * 0.94, r * 0.86), (r * 0.62, r * 0.6)], ft, col(), sec=KEEL, n=8, up=(0, 1, 0), mat=ROOT, jag=0.07, rigid=True, ends=('open', 'round'), tag='foot')
        M.strand([o + d * 1.18 * L + V(0, 62, 0), o + d * 1.33 * L + V(0, 62, 0), o + d * 1.47 * L + V(0, 10, 0)], [(r * 0.5, r * 0.46), (r * 0.40, r * 0.36), r * 0.05], ft, lambda p, n, T, a=o + d * 1.18 * L, b=o + d * 1.47 * L: mixc(CLAWD, CLAW, sstep(0.1, 0.6, float((p - a) @ (b - a)) / float((b - a) @ (b - a)))), sec=ngon(5, 90, (1, 1, 1, 0, 1)), n=4, up=(0, 1, 0), mat=HORN, rigid=True, ends=('open', 'point'), tag='claw')
    # ---- what grows on it
    for (x, y, z), o, r, b in (((1100, 2520, -330), (1, 0.1, -0.5), 250, 'chest'), ((1040, 2310, -300), (1, 0.05, -0.5), 200, 'chest'), ((960, 2130, -260), (1, 0.05, -0.5), 156, 'chest'), ((900, 1660, 60), (1, 0, 0.25), 220, th), ((900, 1490, 70), (1, 0, 0.25), 172, th), ((900, 640, 60), (1, 0, 0.1), 176, shn), ((1760, 2860, -240), (0.7, 0.6, -0.6), 214, up), ((1960, 2660, -260), (0.7, 0.6, -0.5), 158, up)): shelf((e * x, y, z), (e * o[0], o[1], o[2]), r, b)
side(-1, 'L'); side(1, 'R')

# ================================================================== toadstools on its shoulders; bits of the castle it came up through; moss; thin roots
for x, y, z, h, w in ((-760, 3340, -330, 420, 270), (-560, 3420, -120, 260, 170), (820, 3330, -420, 330, 210), (640, 3360, -80, 200, 130), (-980, 3280, -640, 250, 170)):
    c = V(x * 1.06, y + h, z + 20); M.strand([(x * 0.9, y - 260, z), (x, y + h * 0.5, z), tuple(c)], [w * 0.34, w * 0.26, w * 0.24], 'chest', STEM, sec=ngon(7), n=5, mat=WOOD, rigid=True, ends=('open', 'open'), tag='toadstool')
    M.lathe([(0, w * 0.66), (w * 0.5, w * 0.54), (w * 0.88, w * 0.2), (w, -w * 0.1), (w * 0.84, -w * 0.2), (0, w * 0.02)], c, 'chest', lambda p, n, T, c=c, w=w: GILL * 0.94 if n[1] < -0.1 else mixc(CAPC, CAPD, 0.8 * sstep(0.55, 1.0, float(np.linalg.norm((p - c)[[0, 2]])) / w)), seg=12, tag='toadstool')
    for q in range(6): a = q * 1.05 + x; d = V(math.cos(a), 0, math.sin(a)); M.hull(c + d * w * (0.5 if q % 2 else 0.68) + V(0, w * (0.50 if q % 2 else 0.35), 0), (w * 0.15, w * 0.07, w * 0.15), 'chest', hexc(0xf6eed6), k=8, axes=(d, unit(V(0, 1, 0) + d * 0.6), cross(d, V(0, 1, 0))), mat=PLAIN, tag='toadstool', mid=False, hide=lambda n, p: n[1] < -0.3)
from mathutils import Euler
SKIN = M.outside()
for c, h, r, b in (((-760, 2330, 470), (170, 110, 120), (0.3, 0.5, 0.2), 'chest'), ((960, 2760, 420), (170, 120, 130), (0.4, 0.8, 0.1), 'chest'), ((-1060, 2820, 380), (150, 110, 120), (-0.3, -0.7, 0.3), 'chest'),
                   ((840, 1560, 300), (140, 100, 110), (0.2, 0.6, 0.5), 'thR'), ((-860, 1330, 380), (150, 110, 110), (0.1, -0.5, -0.3), 'thL'), ((-420, 2440, -780), (160, 120, 120), (0.4, 0.3, 0.1), 'chest'), ((500, 2100, -680), (170, 110, 120), (-0.3, 0.2, 0.5), 'chest'), ((100, 1780, -640), (150, 100, 110), (0.3, 0.1, 0.2), 'pelvis')):
    q = Euler(r).to_matrix(); k = R.uniform(0, 1); sp, sn = SKIN.near(V(c)); c = sp - sn * min(h) * 0.10; M.hull(c, 1.0, b, lambda p, n, t, k=k: mixc(STONE, STONEB, k), pts=[V(c) + V(*(q @ Vector((sx * h[0] * R.uniform(0.9, 1.05), sy * h[1] * R.uniform(0.9, 1.05), sz * h[2] * R.uniform(0.9, 1.05))))) for sx in (-1, 1) for sy in (-1, 1) for sz in (-1, 1)], bev=0.09, mat=BONE, tag='stone')
for (i0, pts), t, r in MOSSY: p = V(pts[1]) * (1 - t) + V(pts[2]) * t if t < 1 else V(pts[2]) * (2 - t) + V(pts[3]) * (t - 1); b = V(pts[3 if t >= 1 else 2]) - V(pts[2 if t >= 1 else 1]); M.saddle(i0, p + V(0, 420, 0) if abs(b[1]) < 260 else p + V(0, 60, -420), (r, r * 0.52), 52, stiff(waist) if abs(p[0]) < 900 else {'chest': 0.5, 'upL' if p[0] < 0 else 'upR': 0.5}, moss, tuple(b), m=14, hang=0.5, tufts=6)
for k in range(7):                                       # hair roots that hang and curl, soil still on them
    a = R.uniform(0, TAU); y = R.uniform(1700, 2900); p, n = trunk.near(TR.on(yt(y), a, 0)); b = stiff(waist)(p); l = R.uniform(200, 420); q = V(R.uniform(-1, 1), 0, R.uniform(-1, 1)) * 90
    root([p + n * 60, p + n * 210, p + n * 260 + V(0, -l * 0.5, 0) + q, p + n * 180 + V(0, -l, 0) + q * 2], [30, 26, 20, 7], b, tuple(n), (ROOTS[2], PALE * 0.8)[k % 2], n=6, s=ngon(4), rigid=True, tag='hair')
for i, w in enumerate(M.W):                              # (NOTES 489) the shade is worked out with his arms hanging; what is dark then stands in the open when a fist goes up. So nothing on them is ever black
    if any(b[:2] in ('up', 'lo') or b[:4] == 'hand' for b, q in w.items() if q > 0.3): M.lit[i] = max(M.lit[i], 0.52)
print(f'[{time.time() - T0:.0f}s] built'); d = M.finish(reach=640, ground=0.0); print(f'[{time.time() - T0:.0f}s] shaded, {d} hidden triangles left out'); M.report()
M.export(os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../public/beh_keep.json'), {'sh': SH, 'el': EL, 'wr': WR, 'tip': TIP, 'hp': HP, 'kn': KN, 'an': AN, 'tower': [list(TW), list(TA)]})
