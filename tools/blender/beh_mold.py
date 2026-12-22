# The Mother Mold (NOTES 236): a fungus the size of a hill, as one sculpted, painted, boned model.
# Bind pose and joints are the fight's own (raid.js bindPose): she stands upright at the origin, both hands reaching
# down and forward. Bones: base (the foot of the stalk), torso, head, and upper arm / forearm / hand each side.
import math, sys, os
sys.path.insert(0, os.path.dirname(__file__))
import bpy
from mathutils import Vector
import bkit, rig
from rig import hexc, lerp, sstep, fbm, ridged, tube, ball, cone, strand, helix, oball

M = rig.Model('mold'); TAU = math.tau
MOLD, MOLD2, STALK, STALK2, CAPC, CAPD, GILL, GILL2, WART, CLAW, GLOWC, CAV, MOSS, ROOT, ROOT2, ROOTL, LIP = [hexc(h) for h in (0x2b3320, 0x3d4a2a, 0xd9cfa9, 0xb9ad86, 0xa4432a, 0x74281a, 0xe6dcc0, 0xc4b48e, 0xeee6cf, 0xe8dcc0, 0x9ae048, 0x0e0a06, 0x58782a, 0x4a3320, 0x6e4e2c, 0xa08458, 0x6a6a44)]
BONES = ['base', 'torso', 'head', 'upL', 'loL', 'handL', 'upR', 'loR', 'handR']
EYES = [(-290, 4330, 840), (290, 4330, 840)]; HEART = (0, 2210, 561); HEADP = (0, 3604, 102)
stalk_w = lambda p: (lambda t: {'torso': t, 'base': 1 - t})(sstep(-3600, 400, p.y))
neck_w = lambda p: (lambda t: {'head': t, 'torso': 1 - t})(sstep(3250, 3700, p.y))

# ---- the stalk, its buttress roots and skirt
M.add(bkit.lathe([(0, 900), (1000, 800), (1020, 200), (1190, -2200), (1530, -3900), (2130, -5440), (0, -5440)], c=(0, 0, -70), seg=48), 'stalk', stalk_w)
for k in range(14):
    a = k / 14 * TAU + 0.1; c, s = math.cos(a), math.sin(a) * 0.9
    M.add(tube([(c * 980, 150, s * 980 - 70), (c * 1230, -2300, s * 1230 - 70), (c * 1800, -4500, s * 1800 - 70), (c * 2550, -5400, s * 2550 - 70)], [150, 170, 230, 300]), 'stalk', stalk_w)
M.add(bkit.lathe([(900, 800), (1500, 700), (1720, 420), (1640, 330), (1300, 470), (900, 520)], c=(0, 0, -70), seg=48), 'skirt', 'torso')
# ---- the trunk: belly, chest, hips, hump
M.add(ball((0, 1290, -70), (1120, 850, 800), e=0.9), 'bark', 'torso')
M.add(ball((0, 2380, -100), (1840, 1100, 1000), e=0.85), 'bark', 'torso')
for e in (-1, 1): M.add(ball((e * 1330, 880, -140), (520, 560, 520)), 'bark2', 'torso')
M.add(ball((0, 2550, -700), (1300, 950, 640)), 'bark2', 'torso')
for k in range(9): M.add(ball((-1350 + k * 340, 2890 - abs(k - 4) * 150, -1100 - (k % 3) * 70), (240, 110, 210)), 'cap', 'torso')
for k in range(11):
    x = -1500 + k * 300; L = 700 + (k * 211) % 900
    M.add(tube([(x, 1900 - (k % 3) * 150, -1180), (x + 30, 1900 - L * 0.5, -1260), (x - 20, 1900 - L, -1230)], [120, 95, 55]), 'bark2', 'torso')
for k in range(8): M.add(ball((0, 3000 - k * 270, -1180 + k * 28 + (k > 4) * (k - 4) * 60), (190 - k * 8, 150, 170)), 'lip', 'torso')
# ---- the broken lip round the hole in the chest, and the gills that grow across it
RL = __import__('random').Random(11)
for k in range(20):
    a = k / 20 * TAU; rr = RL.uniform(0.96, 1.1); M.add(ball((math.cos(a) * 800 * rr, 2240 + math.sin(a) * 790 * rr, 800 - abs(math.cos(a)) * 190 + RL.uniform(-30, 40)), (RL.uniform(120, 190), RL.uniform(120, 200), RL.uniform(90, 130))), 'lip', 'torso')
for k in range(7):
    y = 1700 + k * 172 + RL.uniform(-40, 40); w = 800 - abs(k - 3) * 75; sag = RL.uniform(30, 110); snap = k in (2, 3, 4)
    for e in (-1, 1):
        x1 = e * (300 + RL.uniform(-60, 90)) if snap else 0
        pts = [(e * (w + 150), y + 90, 470), (e * w * 0.72, y + 20, 760), (e * max(abs(x1), w * 0.36), y - sag * 0.7, 890), (x1 if snap else 0, y - sag, 930 if not snap else 900 + RL.uniform(-40, 60))]
        M.add(tube(pts, [105, 88, 72, 58 if not snap else 40]), 'gill', 'torso')
# ---- shoulders: shelves of bracket fungus
for e in (-1, 1):
    for k in range(4): M.add(ball((e * (1740 + k * 135), 2650 + k * 220, -120 + k * 44), (1050 - k * 180, 140 - k * 10, 920 - k * 160), e=0.9), 'cap', 'torso')
    for k in range(5): M.add(ball((e * (1090 + (k * 137) % 500), 950 + k * 160, 560 + (k * 61) % 140), (170 + (k % 3) * 50, 60, 130)), 'cap', 'torso')
# ---- neck and ruff
M.add(tube([(0, 3050, -60), (0, 3400, 20), (0, 3800, 110)], [470, 330, 300]), 'root', neck_w)
for k in range(4): M.add(tube(rig.helix((0, 3100, -40), (0, 3850, 120), 250, 0.8, k * TAU / 4, n=8), [150] * 9), 'root', neck_w)
for k in range(11):
    a = k / 11 * TAU; M.add(ball((math.cos(a) * 600, 3330 + (k % 2) * 50, math.sin(a) * 540 - 30), (230, 80, 210)), 'cap', 'torso')
# ---- the head: a long skull of a face under a great cap
FS = 1.22; FC = Vector((0, 4500, 250))
def face(ob, region='face'):
    bkit.bake_world(ob)
    for v in ob.data.vertices: v.co = FC + (v.co - FC) * FS
    M.add(ob, region, 'head')
face(ball((0, 4400, 330), (540, 600, 560)))
face(ball((0, 4010, 500), (400, 330, 400), e=0.9))
face(ball((0, 3420, 560), (330, 190, 320), e=0.85))                                          # the hung jaw, dropped clear of the skull
for e in (-1, 1):
    face(tube([(e * 40, 4610, 900), (e * 290, 4640, 880), (e * 540, 4500, 620)], [150, 165, 120]))         # heavy brow
    face(tube([(e * 560, 4270, 520), (e * 470, 4130, 760), (e * 250, 4050, 880)], [135, 135, 100]))        # cheekbone
    face(tube([(e * 430, 4000, 300), (e * 400, 3650, 420), (e * 300, 3440, 540)], [120, 105, 110]))        # the jaw's hinge
    face(tube([(e * 300, 3440, 560), (e * 180, 3400, 800), (0, 3390, 870)], [110, 110, 120]))              # the jaw's rim
face(tube([(0, 4560, 930), (0, 4330, 1000), (0, 4190, 960)], [90, 95, 70]))                               # the bridge of the nose
M.add(bkit.lathe([(0, 6250), (700, 6200), (1500, 5950), (2100, 5450), (2400, 4900), (2380, 4700), (2100, 4640), (1300, 4800), (700, 4900), (0, 4900)], c=(0, 0, -150), seg=64), 'cap', 'head')
import random; R = random.Random(3)
for k in range(11):
    a = k / 11 * TAU + 0.2; r = 1560; y = 6250 - (r / 2400) ** 2.2 * 1450; M.add(ball((math.cos(a) * r, y + 60, math.sin(a) * r - 150), (250, 130, 250), e=0.9), 'wart', 'head')
for k in range(7):
    a = k / 7 * TAU + 0.5; r = 820; y = 6250 - (r / 2400) ** 2.2 * 1450; M.add(ball((math.cos(a) * r, y + 60, math.sin(a) * r - 150), (290, 150, 290), e=0.9), 'wart', 'head')
for x, z, y0, h, w in ((-1500, -1050, 2700, 1500, 560), (-820, -1250, 3000, 900, 400), (1420, -1100, 2750, 1150, 460), (860, -1280, 3000, 1650, 600), (-2050, -700, 2700, 700, 340), (2080, -760, 2700, 820, 380)):
    M.add(tube([(x, y0 - 300, z), (x * 1.04, y0 + h * 0.5, z - 60), (x * 1.1, y0 + h, z - 40)], [w * 0.3, w * 0.24, w * 0.22]), 'stalk', 'torso')
    M.add(bkit.lathe([(0, h * 0 + w * 0.62), (w * 0.5, w * 0.5), (w * 0.88, w * 0.16), (w, -w * 0.12), (w * 0.86, -w * 0.18), (w * 0.3, 0), (0, 0)], c=(x * 1.1, y0 + h, z - 40), seg=32), 'cap', 'torso')
    for q in range(6): a = q * 1.05 + x; M.add(ball((x * 1.1 + math.cos(a) * w * 0.55, y0 + h + w * 0.4, z - 40 + math.sin(a) * w * 0.55), (w * 0.14, w * 0.09, w * 0.14)), 'wart', 'torso')
for k in range(30):
    a = R.uniform(0, TAU); r = R.uniform(300, 2150); y = 6250 - (r / 2400) ** 2.2 * 1450; s = R.uniform(110, 230)
    M.add(ball((math.cos(a) * r, y + 10, math.sin(a) * r - 150), (s, s * 0.45, s)), 'wart', 'head')

# ---- the arms: three roots wound together, a knot at each joint, a hand of four fingers and a thumb
def arm(e, sh, el, wr, tip, handZ, up, lo, hand):
    sh, el, wr, tip = Vector(sh), Vector(el), Vector(wr), Vector(tip)
    M.add(ball(sh, (660, 640, 640)), 'bark2', lambda p: {'torso': 0.5, up: 0.5})
    M.add(tube([sh, sh.lerp(el, 0.5), el], [190, 170, 160]), 'root', up)
    for k in range(3): M.add(tube(helix(sh, el.lerp(wr, 0.12), 245, 1.5, k * TAU / 3, bulge=0.2), [215 - i * 3 for i in range(15)]), 'root', lambda p, a=sh, b=el: (lambda t: {up: 1 - t, lo: t})(sstep(0.9, 1.1, (p - a).dot(b - a) / (b - a).length_squared)))
    for k in range(3): M.add(ball(el + Vector((math.cos(k * 2.1) * 150, math.sin(k * 2.1) * 150, math.cos(k * 1.3) * 120)), (250, 230, 240)), 'knot', lambda p: {up: 0.5, lo: 0.5})
    M.add(tube([el, el.lerp(wr, 0.5), wr], [150, 140, 130]), 'root', lo)
    for k in range(3): M.add(tube(helix(el, wr.lerp(wr + (wr - el).normalized() * 300, 1), 190, 1.5, k * TAU / 3 + 1, bulge=0.2), [175 - i * 4 for i in range(15)]), 'root', lambda p, a=el, b=wr: (lambda t: {lo: 1 - t, hand: t})(sstep(0.9, 1.1, (p - a).dot(b - a) / (b - a).length_squared)))
    M.add(ball(wr, (270, 250, 270)), 'knot', lambda p: {lo: 0.5, hand: 0.5})
    ax = (el - sh).normalized(); upv = (Vector((0, 1, 0)) - ax * ax.y).normalized(); side = ax.cross(upv)
    for k in range(5):                                                   # shelf fungus along the top of the upper arm
        c = sh.lerp(el, 0.2 + k * 0.15) + upv * (330 - k * 12)
        M.add(oball(c, side, upv, ax, (430 - k * 40, 75, 400 - k * 40)), 'cap', up)
    for k in range(3):
        c = el.lerp(wr, 0.18 + k * 0.2) + Vector((0, 1, 0)) * 250
        M.add(oball(c, (1, 0, 0), (0, 1, 0), (0, 0, 1), (260 - k * 30, 60, 240 - k * 30)), 'cap', lo)
    Y = (tip - wr).normalized(); Z = (Vector(handZ) - Y * Y.dot(Vector(handZ))).normalized(); X = Y.cross(Z)
    P = lambda x, y, z: wr + X * x + Y * y + Z * z
    M.add(oball(P(0, 380, -20), X, Y, Z, (470, 400, 180), e=0.9), 'root', hand)
    for o in (-330, -110, 110, 330):
        f = 1 - abs(o) / 1500
        M.add(tube([P(o, 520, -20), P(o * 1.22, 800 * f + 40, -210), P(o * 1.42, 1040 * f + 60, -190), P(o * 1.56, 1230 * f + 50, -40)], [140, 125, 105, 90]), 'root', hand)
        for q in (P(o * 1.22, 800 * f + 40, -210), P(o * 1.42, 1040 * f + 60, -190)): M.add(ball(q, (150, 150, 150)), 'knot', hand)
        M.add(tube([P(o * 1.56, 1230 * f + 50, -40), P(o * 1.62, 1380 * f + 50, 70)], [86, 62]), 'claw', hand)
        M.add(cone(P(o * 1.6, 1330 * f + 40, 30), P(o * 1.72, 1560 * f + 40, 330), 88, seg=10), 'claw', hand, hard=True)
        M.add(oball(P(o * 1.22, 800 * f + 40, -345), X, Y, Z, (165, 165, 62), e=0.9), 'cap', hand); M.add(oball(P(o * 1.42, 1040 * f + 60, -318), X, Y, Z, (112, 112, 46), e=0.9), 'cap', hand)
    s = -e if X.x > 0 else e                                              # the thumb, on the side toward her body
    M.add(tube([P(s * 360, 230, 0), P(s * 700, 480, -70), P(s * 900, 760, 20)], [140, 115, 88]), 'root', hand)
    M.add(ball(P(s * 700, 480, -70), (135, 135, 135)), 'knot', hand)
    M.add(tube([P(s * 900, 760, 20), P(s * 950, 880, 120)], [84, 60]), 'claw', hand)
    M.add(cone(P(s * 940, 850, 90), P(s * 990, 1000, 360), 62), 'claw', hand, hard=True)

arm(-1, (-1955, 2890, 0), (-4711, 1075, 54), (-2733, -896, 1400), (-3400, -1500, 2600), (0.20, -0.92, -0.35), 'upL', 'loL', 'handL')
arm(1, (1955, 2890, 0), (4711, 1075, 54), (2733, -896, 1400), (3400, -1500, 2600), (-0.20, -0.92, -0.35), 'upR', 'loR', 'handR')

# ---- hard details: the gill-blades across the open chest, teeth, the veil of threads under the cap
for k in range(34):
    a = (k + 0.3 * math.sin(k * 5)) / 34 * TAU; L = 260 + (k * 337) % 620; x, z = math.cos(a) * 2120, math.sin(a) * 2120 - 150; sw = 60 * math.sin(k * 2.3)
    M.add(strand([(x, 4700, z), (x * 1.01 + sw * 0.3, 4700 - L * 0.5, z + sw * 0.4), (x * 0.99 + sw, 4700 - L, z + sw)], 44, 8), 'thread', 'head', hard=True)

# ---- fuse and sculpt
import time; T0 = time.time(); log = lambda m: print(f'[{time.time() - T0:.0f}s] {m}', flush=True)
log(f'{len(M.pieces)} pieces'); M.fuse(voxel=34, smooth=3); log(f'fused {len(M.body.data.vertices)} verts'); bkit.decimate(M.body, 260000); log(f'pre-decimated {len(M.body.data.vertices)}')
crack = lambda p: ridged((p.x * 1.0, p.y * 0.32, p.z * 1.0), 620, 3)
def sculpt(p, n):
    # the chest broken open on the heart
    d = (p.x / 780) ** 2 + ((p.y - 2240) / 760) ** 2
    if p.z > 250 and d < 1.0 and 1400 < p.y < 3050 and M.region(p) in ('bark', 'bark2'): return (p.x, p.y, p.z - 600 * (1 - d) ** 0.45 * sstep(250, 600, p.z))
    for ex, ey, ez in EYES:                                              # eye pits
        q = ((p.x - ex) / 235) ** 2 + ((p.y - ey) / 185) ** 2
        if q < 1 and p.z > 560: return (p.x, p.y, p.z - 290 * (1 - q) ** 0.55)
    wn = 40 + (4290 - p.y) * 0.42                                        # the hole of the nose, a tall triangle
    if 4040 < p.y < 4290 and abs(p.x) < wn and p.z > 900: return (p.x, p.y, p.z - 190 * (1 - abs(p.x) / wn) ** 0.5 * sstep(4290, 4230, p.y) * sstep(4040, 4080, p.y))
    r = M.region(p)
    if r in ('bark', 'bark2'): c = crack(p); return -85 * sstep(1.25, 1.75, c) + 16 * fbm(p, 420)
    if r == 'stalk':
        a = math.atan2(p.z + 70, p.x); return 34 * math.sin(a * 22 + fbm(p, 900) * 3) * sstep(-5400, -4800, p.y) + 22 * fbm(p, 200)
    if r == 'cap' and p.y > 4500:
        a = math.atan2(p.z + 150, p.x)
        if n.y < -0.2: return 26 * math.sin(a * 64)                      # gills under the cap
        return 12 * fbm(p, 620)
    if r in ('root', 'knot'): return 12 * fbm((p.x, p.y, p.z), 190, 3)
    if r == 'skirt': a = math.atan2(p.z + 70, p.x); k = sstep(1000, 1700, math.hypot(p.x, p.z + 70)); return (p.x, p.y - k * (130 + 150 * math.sin(a * 7 + 1) + 90 * math.sin(a * 13)), p.z)
    if r == 'cap': return 30 * fbm(p, 420) * sstep(0.2, -0.1, abs(n.y) - 0.75)      # ruffled bracket edges
    if r == 'lip': return 30 * fbm(p, 140)
    if r == 'face': return 5 * fbm(p, 260)
    return 14 * fbm(p, 200)
M.sculpt(sculpt); log('sculpted'); M.relax(1, 0.35)
M.retopo(56000); log('retopo')
# (NOTES 242) teeth rooted in the jaws: for each place round the front of the mouth a ray is cast up to find the upper jaw
# and down to find the lower, and a tooth is set into each at that spot (they used to sit at fixed points in the gap)
from mathutils.bvhtree import BVHTree
_me = M.body.data; _bv = BVHTree.FromPolygons([v.co.copy() for v in _me.vertices], [tuple(q.vertices) for q in _me.polygons])
MY, MZ = 3455, 600                                               # the middle of the mouth's gap (after the face was scaled)
def rim(a, sign):
    """the front edge of a jaw at angle a: step away from the gap (up for the upper jaw, down for the lower) casting rays in
    from the front until one lands on the outside of the jaw; that is its lip"""
    d = Vector((math.sin(a), 0, math.cos(a)))
    for i in range(1, 16):
        o = Vector((0, MY + sign * i * 14, MZ)) + d * 900; h = _bv.ray_cast(o, -d, 620)
        if h[0] is not None: return h[0], d
    return None, d
nu = nl = 0
for k in range(11):                                              # upper teeth: on the outer lip of the upper jaw, pointing down, in plain sight
    a = (k / 10 - 0.5) * 2.5; p, d = rim(a, 1)
    if p is None: continue
    L = 150 - abs(k - 5) * 9 + (k % 2) * 46; M.add(cone(p - d * 34 + Vector((0, 46, 0)), p - d * 20 + Vector((0, -L, 0)), 74, seg=10), 'claw', 'head', hard=True); nu += 1
for k in range(10):                                              # lower teeth: on the lip of the jaw, pointing up, between the uppers and just inside them
    a = ((k + 0.5) / 10 - 0.5) * 2.3; p, d = rim(a, -1)
    if p is None: continue
    L = 100 - abs(k - 4.5) * 5 + (1 - k % 2) * 26 + (k in (1, 8)) * 150; M.add(cone(p - d * 62 + Vector((0, -40, 0)), p - d * 52 + Vector((0, L, 0)), 56), 'claw', 'head', hard=True); nl += 1
log(f'teeth: {nu} upper, {nl} lower')

# ---- paint
def band(c, c2, p, scale, at=0.1, soft=0.06): return lerp(c, c2, 0.34 * sstep(at - 0.3, at + 0.3, fbm(p, scale * 1.6)))     # two flat tones with a crisp edge
def p_bark(p, n):
    c = band(MOLD, MOLD2, p, 420); c = lerp(c, MOSS, sstep(0.45, 0.7, n.y) * sstep(-0.1, 0.1, fbm(p, 300)))             # moss on what faces up
    c = lerp(c, (0.08, 0.10, 0.05), sstep(1500, 300, p.y) * 0.5)
    return lerp(c, GLOWC, sstep(1.5, 1.7, crack(p)) * 0.9)
def p_stalk(p, n):
    c = band(STALK, STALK2, p, 300); return lerp(c, (0.33, 0.31, 0.2), sstep(-2400, -5400, p.y) * 0.8)
def p_cap(p, n):
    if n.y < -0.25: return lerp(GILL, GILL2, sstep(-0.2, 0.2, math.sin(math.atan2(p.z + 150, p.x) * 64))) if p.y > 4500 else lerp(GILL, GILL2, sstep(-0.1, 0.1, fbm(p, 120)))
    c = band(CAPC, CAPD, p, 520, 0.05)
    if p.y > 4500: c = lerp(c, (0.9, 0.42, 0.2), sstep(1900, 2400, math.hypot(p.x, p.z + 150)) * 0.6); c = lerp(c, CAPD, sstep(5950, 6250, p.y) * 0.6)
    return c
BONEC = hexc(0xefe6cc); BONE2 = hexc(0xcbbd98)
def p_face(p, n):
    c = band(BONEC, BONE2, p, 240, 0.15); c = lerp(c, (0.62, 0.55, 0.38), sstep(3700, 3250, p.y) * 0.5)
    for ex, ey, ez in EYES:
        d = math.sqrt(((p.x - ex) / 230) ** 2 + ((p.y - ey) / 180) ** 2); c = lerp(c, CAV, sstep(1.05, 0.8, d) * (p.z > 520))
    wn = 40 + (4290 - p.y) * 0.42
    if 4030 < p.y < 4300 and p.z > 760: c = lerp(c, CAV, sstep(1.1, 0.8, abs(p.x) / wn))
    if 3360 < p.y < 3640 and abs(p.x) < 400 and p.z > 300 and (n.y < -0.55 or (n.y > 0.55 and p.y < 3440)) and math.hypot(p.x, p.z - 600) < 300: c = lerp(c, (0.14, 0.04, 0.04), 0.9)   # inside the mouth only: the roof and the floor, not the face above it
    return c
def p_root(p, n): return lerp(band(ROOT, ROOT2, p, 230), ROOTL, sstep(0.55, 0.9, n.y) * 0.5)
PAL = {'bark': p_bark, 'bark2': lambda p, n: lerp(p_bark(p, n), MOLD2, 0.3), 'lip': lambda p, n: band(LIP, MOLD2, p, 200), 'stalk': p_stalk,
       'skirt': lambda p, n: lerp(GILL, GILL2, sstep(-0.2, 0.2, math.sin(math.atan2(p.z + 70, p.x) * 40))) if n.y < 0 else band(STALK, STALK2, p, 200),
       'cap': p_cap, 'wart': lambda p, n: WART, 'face': p_face, 'root': p_root, 'knot': lambda p, n: lerp(p_root(p, n), ROOT, 0.5),
       'gill': lambda p, n: lerp(GILL, GILL2, sstep(900, 500, p.z)), 'claw': lambda p, n: CLAW, 'thread': lambda p, n: lerp(GILL2, (0.5, 0.45, 0.3), sstep(4700, 4000, p.y))}
def detail(p, n, r, c, ao, cav):
    d = (p.x / 800) ** 2 + ((p.y - 2240) / 780) ** 2
    if r in ('bark', 'bark2') and d < 1 and p.z > 150 and 1400 < p.y < 3050: c = lerp(c, (0.05, 0.07, 0.03), sstep(1.0, 0.75, d)); c = lerp(c, (0.25, 0.42, 0.12), sstep(0.5, 0.0, d) * 0.6)   # the hole, lit green by the heart
    if r in ('root', 'knot', 'gill', 'lip'): c = tuple(x * (1 - 0.45 * sstep(0.02, 0.3, cav)) * (1 + 0.2 * sstep(0.03, 0.3, -cav)) for x in c)   # grooves dark, ridges light
    if r == 'gill': c = lerp(c, (0.55, 0.85, 0.3), sstep(900, 450, p.z) * 0.45)                        # lit from the heart behind
    return c
M.finish(PAL, BONES, blend=50, joint=300, ao_reach=1100, detail=detail); log('painted and skinned')
out = sys.argv[1] if len(sys.argv) > 1 else '/home/claude/dmh-web/public/beh_mold.json'
M.export(out, {'eyes': EYES, 'heart': HEART, 'head': HEADP, 'bindT': [[-3400, -1500, 2600], [3400, -1500, 2600]], 'flat': 0.75})
