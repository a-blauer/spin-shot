# The Old Ones (NOTES 456): the trees of the Wildwood that walk. One sculpted, painted, boned skin for all three of them; the crown,
# the eyes, the moss of the brows and the gnome house each one carries are the game's own pieces (src/oldone.js, props_wild.js), and
# the birch and the willow are the same bark in other colours (oldone.js COATS).
# Bind pose: upright, arms held well out, x right, y up, z ahead, world units, the ground at 0. Joints: oldone.js J has the same.
import bpy, math, sys, os, random
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from mathutils import Vector
import bkit, rig
from rig import hexc, lerp, sstep, fbm, ridged, tube, ball, cone, helix, oball

M = rig.Model('old'); TAU = math.tau; R = random.Random(11)
BARK, BARKL, BARKD, WOOD, WOODL, MOSS, MOSSL, LICH, DARK, BEARD, BEARDL, GILL, SHELF, SHELFL, CLAW = [hexc(h) for h in (0x6e5842, 0x957c5e, 0x453628, 0xb08a5c, 0xd0ac78, 0x5f7a34, 0x86a048, 0xa8b088, 0x1e1610, 0x7e8a5a, 0xa4ae78, 0xe8d8b8, 0xd0a060, 0xe8c48a, 0x5a4634)]
BONES = ['pel', 'trunk', 'upL', 'loL', 'handL', 'upR', 'loR', 'handR', 'thL', 'shL', 'ftL', 'thR', 'shR', 'ftR']
SH, EL, WR, TIP = (440, 1990, -10), (1090, 1600, -60), (1560, 1000, 170), (1720, 660, 260)
HP, KN, AN = (265, 930, 0), (350, 540, 90), (385, 170, 0)
waist = lambda p: (lambda t: {'trunk': t, 'pel': 1 - t})(sstep(980, 1320, p.y))
def two(a, b, A, B, lo=0.84, hi=1.16):
    A, B = Vector(A), Vector(B); d = B - A; L2 = d.length_squared
    return lambda p: (lambda t: {a: 1 - t, b: t})(sstep(lo, hi, (p - A).dot(d) / L2))
def rope(pts, r, region, bone, prio=0): return M.add(tube(pts, r), region, bone, prio=prio)

# ---- the trunk: hips, belly, breast and brow all one bole, wrung a little as old trees are
def bole(y): return 470 - 40 * sstep(1500, 2400, y) + 46 * math.exp(-((y - 1240) / 260) ** 2)
M.add(tube([(0, 760, 0), (0, 1050, 10), (0, 1300, 24), (0, 1650, 8), (0, 2000, -8), (0, 2300, -20), (0, 2480, -30)], [360, 440, 480, 440, 420, 390, 300]), 'bark', waist)
M.add(ball((0, 900, 0), (430, 270, 380)), 'bark', 'pel'); M.add(ball((0, 1250, 120), (420, 330, 380)), 'bark', waist)
# buttresses that run up it: they wind
for k in range(11):
    a = k / 11 * TAU + 0.15; tw = 0.5
    if abs(math.sin(a) - 1) < 0.10: continue
    pts = []; rs = []
    for i in range(9):
        y = 800 + i * 205; q = a + tw * (i / 8 - 0.4); rr = bole(y) * 0.93; pts.append((math.cos(q) * rr * 1.02, y, math.sin(q) * rr * 0.94)); rs.append((94 + 22 * math.sin(k * 2.7)) * (1 - 0.35 * i / 8) * (0.3 if i == 0 else 0.8 if i == 1 else 0.34 if i == 8 else 1))
    front = math.sin(a + 0.1) > 0.72
    if front: rs = rs[:4] + [rs[4] * 0.35]
    rope(pts[:5] if front else pts, rs, ('barkL', 'bark', 'barkD')[k % 3], waist)
# ---- the face
for e in (-1, 1):
    rope([(e * 60, 2110, 400), (e * 190, 2150, 420), (e * 330, 2110, 330), (e * 400, 2010, 200)], [64, 92, 84, 44], 'barkL', 'trunk')          # the brow
    M.add(ball((e * 235, 1790, 330), (150, 125, 140)), 'barkL', 'trunk')                                                                       # the cheek
    rope([(e * 70, 2060, 415), (e * 70, 1960, 440), (e * 88, 1870, 430)], [38, 44, 52], 'bark', 'trunk')
    M.add(ball((e * 180, 1965, 395), (96, 88, 70)), 'sock', 'trunk')                                                                          # where the eye is
    rope([(e * 95, 1905, 420), (e * 185, 1880, 432), (e * 285, 1905, 372)], [26, 34, 22], 'barkL', 'trunk')                                   # the bag under it
rope([(0, 2010, 380), (0, 1920, 480), (4, 1830, 590), (6, 1770, 640)], [66, 84, 112, 118], 'nose', 'trunk'); M.add(ball((6, 1756, 640), (138, 122, 128)), 'nose', 'trunk')
for e in (-1, 1): M.add(ball((e * 92, 1758, 560), (74, 62, 72)), 'nose', 'trunk')
M.add(ball((0, 1600, 380), (200, 56, 70)), 'sock', 'trunk')                                                                                   # the mouth
rope([(-190, 1555, 372), (0, 1535, 432), (190, 1555, 372)], [44, 58, 44], 'barkL', 'trunk')
# the moustache and the beard: moss that has hung there a long time
for e in (-1, 1):
    for k in range(4): x = 40 + k * 56; rope([(e * x * 0.7, 1680, 470 - k * 14), (e * (x + 70), 1625 - k * 8, 478 - k * 34), (e * (x + 170), 1560 - k * 26, 410 - k * 44), (e * (x + 230), 1450 - k * 46, 370 - k * 40)], [44, 50, 38, 12], ('beard', 'beardL')[k % 2], 'trunk')
for k in range(13):
    u = (k - 6) / 6; x = u * 300; L = 560 * (1 - 0.34 * u * u) * (0.9 + 0.2 * R.random()); z0 = 430 - 130 * u * u; w = 0.10 * math.sin(k * 2.2)
    rope([(x * 0.86, 1545 + 20 * u * u, z0 - 30), (x, 1430, z0 + 30), (x * 0.92 + 40 * w, 1430 - L * 0.5, z0 + 70 - 40 * abs(u)), (x * 0.74 + 160 * w, 1430 - L, z0 + 74)], [52, 60, 48, 12], ('beard', 'beardL', 'beard')[k % 3], lambda p: (lambda t: {'trunk': t, 'pel': 1 - t})(sstep(820, 1180, p.y)))
# ---- the head of it: the boughs that hold the crown
for k in range(8):
    a = k / 8 * TAU + 0.3; c, s = math.cos(a), math.sin(a); H = 520 + 170 * R.random(); o = 420 + 160 * R.random()
    rope([(c * 200, 2230, s * 190), (c * 330, 2450, s * 310), (c * (o * 0.9), 2450 + H * 0.55, s * o * 0.86), (c * (o * 1.25 + 60), 2450 + H, s * (o * 1.2 + 50))], [150, 128, 92, 40], ('bark', 'barkL', 'barkD')[k % 3], 'trunk')
    b = a + 0.45; rope([(c * o * 0.85, 2450 + H * 0.5, s * o * 0.82), (math.cos(b) * o * 1.2, 2450 + H * 0.72, math.sin(b) * o * 1.16), (math.cos(b) * o * 1.5, 2450 + H * 0.95, math.sin(b) * o * 1.45)], [58, 42, 18], 'bark', 'trunk')
rope([(0, 2380, -20), (20, 2700, -30), (-30, 3040, -20)], [220, 150, 50], 'bark', 'trunk')

# ---- the limbs
def limb(a, b, r0, r1, bone, n=5, ph=0.0, tw=0.5, prio=1, reg=('barkL', 'bark', 'barkD')):
    A, B = Vector(a), Vector(b); D = B - A
    rope([A - D * 0.06, A.lerp(B, 0.5), B + D * 0.04], [r0 * 0.86, (r0 + r1) / 2 * 0.86, r1 * 0.86], 'bark', bone, prio)
    for k in range(n): rope(helix(A - D * 0.04, B + D * 0.04, (r0 + r1) / 2 * 0.62, tw, ph + k * TAU / n, n=8), [(r0 + (r1 - r0) * i / 8) * 0.4 for i in range(9)], reg[k % 3], bone, prio)
def side(e, s):
    up, lo, hand, th, shn, ft = [b + s for b in ('up', 'lo', 'hand', 'th', 'sh', 'ft')]; X = lambda p: (p[0] * e, p[1], p[2])
    sh, el, wr, tip = [Vector(X(p)) for p in (SH, EL, WR, TIP)]
    M.add(ball(sh + Vector((e * -40, 0, 0)), (230, 240, 230)), 'bark', lambda p: {'trunk': 0.5, up: 0.5}, prio=1)
    rope([tuple(sh + Vector((e * -260, 200, 120))), tuple(sh + Vector((e * 40, 190, 80))), tuple(sh + Vector((e * 260, -20, 40)))], [84, 104, 84], 'barkL', lambda p: {'trunk': 0.4, up: 0.6}, 1)
    limb(sh, el, 178, 140, two(up, lo, sh, el), ph=e)
    M.add(ball(el, (168, 160, 164)), 'barkL', lambda p: {up: 0.5, lo: 0.5}, prio=1)
    limb(el, wr, 146, 120, two(lo, hand, el, wr), ph=e * 2)
    # a broken bough or two, and what is left of them
    d = Vector((e * 0.5, 0.75, -0.42)).normalized(); q = sh.lerp(el, 0.55); rope([q, q + d * 240, q + d * 430 + Vector((e * 60, 60, 0))], [80, 58, 26], 'barkD', up, 1)
    d = Vector((e * 0.7, 0.5, 0.4)).normalized(); q = el.lerp(wr, 0.4); rope([q, q + d * 180, q + d * 310], [62, 44, 18], 'bark', lo, 1)
    # the hand: four long fingers and a thumb, all knuckles
    Y = (tip - wr).normalized(); Z = Vector((-e * 0.55, 0, 0.83)); Z = (Z - Y * Y.dot(Z)).normalized(); XX = Y.cross(Z); Q = lambda x, y, z: wr + XX * x + Y * y + Z * z
    M.add(oball(Q(0, 90, 0), XX, Y, Z, (150, 170, 110)), 'bark', hand, prio=2)
    for k in range(4):
        x = -114 + 76 * k; w = (0.9, 1.05, 1.0, 0.84)[k]
        rope([Q(x * 0.8, 130, 0), Q(x * 1.25, 300 * w, 30), Q(x * 1.45, 440 * w, 6), Q(x * 1.5, 590 * w, 70)], [56, 46, 40, 15], ('barkL', 'bark')[k % 2], hand, 2); M.add(ball(Q(x * 1.25, 300 * w, 30), (54, 54, 54)), 'barkL', hand, prio=2); M.add(ball(Q(x * 1.45, 440 * w, 8), (45, 45, 45)), 'barkL', hand, prio=2)
    t = 1 if XX.z > 0 else -1; rope([Q(t * 90, 40, 20), Q(t * 210, 130, 90), Q(t * 240, 260, 150), Q(t * 215, 360, 200)], [60, 50, 42, 16], 'barkL', hand, 2)
    # the legs, and the roots they stand on
    hp, kn, an = [Vector(X(p)) for p in (HP, KN, AN)]
    M.add(ball(hp, (250, 260, 262)), 'bark', lambda p: {'pel': 0.5, th: 0.5})
    limb(hp, kn, 228, 190, two(th, shn, hp, kn), ph=e * 0.7, tw=0.35)
    M.add(ball(kn + Vector((0, 0, 30)), (200, 180, 190)), 'barkL', lambda p: {th: 0.5, shn: 0.5}, prio=1)
    limb(kn, an, 190, 206, two(shn, ft, kn, an), ph=e * 1.9, tw=0.35)
    M.add(ball((an.x, 130, 10), (235, 140, 240)), 'bark', ft, prio=2)
    for k in range(8):
        a = k / 8 * TAU + 0.25; L = (330, 420, 460, 400, 330, 300, 320, 300)[k]; d = Vector((math.cos(a), 0, math.sin(a)))
        if d.x * e < -0.55: L *= 0.72
        o = Vector((an.x, 0, 10)); rope([o + d * 90 + Vector((0, 210, 0)), o + d * 210 + Vector((0, 128, 0)), o + d * L * 0.8 + Vector((0, 44, 0)), o + d * L * 1.12 + Vector((d.z * 40, 10, 0))], [98, 84, 56, 18], ('barkL', 'bark', 'barkD')[k % 3], ft, 2)
side(-1, 'L'); side(1, 'R')
# ---- shelves of bracket on it, and burrs
def shelf(c, out, r, bone, t=0.3):
    out = Vector(out).normalized(); up = (Vector((0, 1, 0)) - out * out.y).normalized(); s = out.cross(up); M.add(oball(Vector(c) + out * r * 0.25, s, up, out, (r, r * t, r * 0.8), e=0.95), 'shelf', bone)
for k, (a, y, r) in enumerate(((-0.35, 1500, 130), (-0.5, 1360, 104), (-0.28, 1250, 84), (3.6, 1980, 120), (3.75, 1850, 92), (2.4, 1130, 110))): shelf((math.cos(a) * bole(y) * 1.04, y, math.sin(a) * bole(y)), (math.cos(a), 0, math.sin(a)), r, waist)
for a, y, r in ((0.35, 1650, 120), (2.9, 1500, 140), (4.4, 1700, 130), (5.2, 1300, 120)): M.add(ball((math.cos(a) * bole(y), y, math.sin(a) * bole(y) * 0.95), (r, r, r)), 'barkL', waist)

import time; T0 = time.time(); log = lambda m: print(f'[{time.time() - T0:.0f}s] {m}', flush=True)
VOX = float(os.environ.get('VOX', '15')); TRI = int(os.environ.get('TRI', '19000'))
log(f'{len(M.pieces)} pieces'); M.fuse(voxel=VOX, smooth=2, factor=0.4); log(f'fused {len(M.body.data.vertices)}'); bkit.decimate(M.body, 260000)
def sculpt(p, n):
    r = M.region(p, 160.0)
    if r == 'sock': return -30
    if r in ('beard', 'beardL'): return -9 * sstep(0.9, 1.5, ridged((p.x, p.y * 0.16, p.z), 70, 2)) + 4 * fbm(p, 80)
    if r == 'nose': return 6 * fbm(p, 90)
    if r == 'shelf': return 5 * fbm(p, 90)
    g = ridged((p.x, p.y * 0.26, p.z), 120, 3); return -15 * sstep(1.0, 1.6, g) + 6 * fbm(p, 110)
M.sculpt(sculpt); M.relax(1, 0.16); log('sculpted'); M.retopo(TRI); log('retopo')
def band(c, c2, p, scale, at=0.1): return lerp(c, c2, 0.5 * sstep(at - 0.3, at + 0.3, fbm(p, scale * 1.6)))
def grain(c, c2, p, scale): return lerp(c, c2, 0.62 * sstep(-0.18, 0.3, fbm((p[0], p[1] * 0.16, p[2]), scale)))       # colour runs with the bark, not across it
def bark(a, b):
    def fn(p, n):
        c = grain(a, b, p, 95); c = lerp(c, BARKD, 0.6 * sstep(1.05, 1.6, ridged((p.x, p.y * 0.26, p.z), 200, 3)))
        mo = sstep(0.32, 0.7, n.y) * sstep(-0.2, 0.1, fbm(p, 260)); mo = max(mo, sstep(0.0, -0.6, n.z) * sstep(-0.02, 0.24, fbm(p, 330)) * 0.9, sstep(520, 120, p.y) * sstep(-0.05, 0.2, fbm(p, 200)) * 0.7)
        c = lerp(c, lerp(MOSS, MOSSL, sstep(-0.1, 0.2, fbm(p, 90))), mo * 0.88)
        return lerp(c, LICH, 0.5 * sstep(0.3, 0.4, fbm((p.x + 900, p.y, p.z), 110)) * (1 - mo))
    return fn
PAL = {'bark': bark(BARK, BARKL), 'barkL': bark(BARKL, BARK), 'barkD': bark(hexc(0x5a4634), BARK), 'nose': lambda p, n: lerp(band(hexc(0x8a6c50), hexc(0xa8866440 >> 8), p, 120), hexc(0x9a5a48), 0.35 * sstep(560, 700, p.z)), 'sock': lambda p, n: DARK,
       'beard': lambda p, n: lerp(BEARD, BEARDL, sstep(-0.2, 0.25, fbm((p.x, p.y * 0.3, p.z), 90))), 'beardL': lambda p, n: lerp(BEARDL, BEARD, 0.5 * sstep(-0.1, 0.3, fbm((p.x, p.y * 0.3, p.z), 90))), 'shelf': lambda p, n: GILL if n.y < -0.3 else band(SHELF, SHELFL, p, 60)}
def detail(p, n, r, c, ao, cav): return tuple(x * (1 - 0.42 * sstep(0.02, 0.3, cav)) * (1 + 0.22 * sstep(0.03, 0.3, -cav)) for x in c) if r in ('bark', 'barkL', 'barkD', 'nose', 'beard', 'beardL') else c
M.finish(PAL, BONES, blend=26, joint=130, ao_reach=420, detail=detail); log('painted and skinned')
M.export(os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../public/beh_old.json'), {'sh': SH, 'el': EL, 'wr': WR, 'tip': TIP, 'hp': HP, 'kn': KN, 'an': AN})
