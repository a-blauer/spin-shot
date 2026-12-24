# The Keepbreaker (NOTES 455): what was under Thistlekeep. A giant of root that got up with the castle on it. This is the root of it,
# one sculpted, painted, boned skin; the castle it wears (the gatehouse that is its head, the tower on its back, the walls on its
# shoulders, the turrets round its arms) is built of the castle's own pieces in the game (keepbreaker.js), so it matches the maps.
# Bind pose: upright, arms hanging, x right, y up, z ahead, world units, the ground at 0. Joints: JOINT below; keepbreaker.js has the same.
import bpy, math, sys, os, random
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from mathutils import Vector
import bkit, rig
from rig import hexc, lerp, sstep, fbm, ridged, tube, ball, cone, helix, oball

M = rig.Model('keep'); TAU = math.tau; R = random.Random(5)
ROOT, ROOTB, ROOTL, MOSS, MOSSL, CAPC, CAPD, GILL, GILL2, CLAW, AMB, STONE, STONEB, STONED, DARK, WART = [hexc(h) for h in (0x6a4a3a, 0x4c3428, 0x94704e, 0x5f7638, 0x7c9146, 0xc4442e, 0x8c2c20, 0xe8d8b8, 0xc8b48e, 0xd8c096, 0xffb84a, 0xc6b998, 0xa89a7c, 0x7c7058, 0x241812, 0xf4ead0)]
BONES = ['pelvis', 'chest', 'head', 'upL', 'loL', 'handL', 'upR', 'loR', 'handR', 'thL', 'shL', 'ftL', 'thR', 'shR', 'ftR']
SH, EL, WR, TIP = (1180, 3060, 40), (1960, 2230, -100), (2560, 1130, 320), (2790, 560, 440)   # held well out, so that nothing of a hand runs into a foot when it is all made one
HP, KN, AN = (470, 1760, 0), (650, 1000, 200), (670, 250, -40)
waist = lambda p: (lambda t: {'chest': t, 'pelvis': 1 - t})(sstep(1850, 2350, p.y))
neck = lambda p: (lambda t: {'head': t, 'chest': 1 - t})(sstep(380, 900, p.z + (p.y - 2900) * 0.2))
def two(a, b, A, B, lo=0.86, hi=1.14):
    """follows a up to the joint at B, and b past it"""
    A, B = Vector(A), Vector(B); d = B - A; L2 = d.length_squared
    return lambda p: (lambda t: {a: 1 - t, b: t})(sstep(lo, hi, (p - A).dot(d) / L2))
def rope(pts, r, region, bone, prio=0): return M.add(tube(pts, r), region, bone, prio=prio)

# ---- the trunk
M.add(ball((0, 1800, 0), (700, 400, 540), e=0.9), 'root', 'pelvis')
M.add(ball((0, 2180, 10), (700, 500, 560)), 'dark', waist)
M.add(ball((0, 2740, -60), (1120, 640, 720), e=0.85), 'root', 'chest')
for e in (-1, 1):
    M.add(ball((e * 450, 2700, 430), (470, 380, 330), rot=(0.1, e * 0.3, 0)), 'root', 'chest')            # the breast of it
    M.add(ball((e * 820, 2420, -120), (360, 600, 430)), 'root', 'chest'); M.add(ball((e * 470, 1740, 0), (430, 420, 440)), 'root', 'pelvis')
M.add(ball((0, 3060, -560), (930, 460, 640), e=0.95), 'root', 'chest')                                     # the hump the tower stands on
# great cords wound across the front and back, hip to far shoulder
for e in (-1, 1):
    for k in range(3):
        o = k * 150
        rope([(e * (640 - o * 0.3), 1720 + o * 0.5, 260 + o * 0.3), (e * (420 - o), 2060 + o * 0.6, 520 + o * 0.1), (e * (-40 - o), 2420 + o * 0.6, 660 - o * 0.2), (e * (-560 - o * 0.8), 2820 + o * 0.5, 610 - o * 0.5), (e * (-980 - o * 0.3), 3060 + o * 0.4, 300 - o * 0.4)], [122 - k * 8, 116, 108, 112, 128], ('cordL', 'cord', 'cordD')[(k + (e > 0)) % 3], waist)
    for k in range(3):
        o = k * 170; rope([(e * (560 - o * 0.6), 1700, -380), (e * (640 - o), 2200, -560), (e * (600 - o), 2700, -760), (e * (520 - o * 0.6), 3080, -900)], [118, 120, 128, 136], ('cord', 'cordL', 'cordD')[k], waist)
# a belt of it, plaited
for k in range(3): rope([(math.cos(a) * (720 + 40 * math.sin(a * 6 + k * 2.1)), 1960 + 70 * math.cos(a * 6 + k * 2.1) + k * 8, math.sin(a) * (570 + 40 * math.sin(a * 6 + k * 2.1))) for a in [i / 24 * TAU for i in range(25)]], [92] * 25, 'cordL', 'pelvis')
# the nest: roots up round the foot of the tower, their ends curling off it
TW = Vector((0, 3330, -600)); TA = Vector((0, 0.978, -0.208))
for k in range(11):
    a = k / 11 * TAU + 0.2; c, s = math.cos(a), math.sin(a); H = 520 + 330 * R.random(); cu = R.uniform(-0.5, 0.5); r = 660
    f = lambda q, h, da=0: tuple(TW + TA * h + Vector((math.cos(a + da) * q, 0, math.sin(a + da) * q)))
    rope([f(r * 0.72, -420), f(r * 1.05, -120), f(r * 1.12, H * 0.45, cu * 0.4), f(r * 1.1, H * 0.85, cu), f(r * 1.32, H * 1.1, cu * 1.5), f(r * 1.5, H * 0.98, cu * 1.8)], [180, 150, 122, 92, 58, 20], ('cord', 'cordL', 'cordD')[k % 3], 'chest')
# ---- the neck, and the roots that have hold of the gatehouse
rope([(0, 2940, 200), (0, 3000, 560), (0, 3010, 900)], [430, 380, 330], 'root', neck)
for k in range(5): rope(helix((0, 2930, 250), (0, 3010, 960), 330, 0.6, k * TAU / 5, n=8), [124] * 9, ('cord', 'cordL', 'cordD')[k % 3], neck)
for e in (-1, 1):
    rope([(e * 300, 2860, 860), (e * 620, 2700, 1040), (e * 660, 2620, 1340), (e * 470, 2560, 1560)], [140, 120, 95, 34], 'cordL', 'head')
    rope([(e * 260, 3180, 820), (e * 640, 3380, 960), (e * 700, 3560, 1220), (e * 610, 3500, 1460)], [140, 118, 84, 26], 'cordL', 'head')
    rope([(e * 330, 3010, 860), (e * 720, 3040, 960), (e * 790, 3020, 1230), (e * 700, 2920, 1420)], [150, 120, 84, 26], 'cordL', 'head')

# ---- the arms
def limb(a, b, r0, r1, n, off, tw, bone, reg='cord', ph=0.0, bulge=0.0, core='root', prio=1, over=0.1, rk=0.40):
    A, B = Vector(a), Vector(b); D = B - A
    rope([A, A.lerp(B, 0.5), B], [r0 * 0.74, (r0 + r1) / 2 * (0.74 + bulge * 0.8), r1 * 0.74], 'dark', bone, prio)
    for k in range(n): q = 1 + 0.16 * math.sin(k * 2.4 + ph); rope(helix(A - D * over, B + D * over, off * (1 + 0.05 * math.cos(k * 1.9)), tw, ph + k * TAU / n, n=14, bulge=bulge), [(r0 + (r1 - r0) * i / 14) * rk * q * (1 + bulge * 0.8 * math.sin(i / 14 * math.pi)) for i in range(15)], ('cord', 'cordL', 'cordD')[k % 3], bone, prio)
def side(e, s):
    up, lo, hand, th, shn, ft = [b + s for b in ('up', 'lo', 'hand', 'th', 'sh', 'ft')]; X = lambda p: (p[0] * e, p[1], p[2])
    sh, el, wr, tip = [Vector(X(p)) for p in (SH, EL, WR, TIP)]
    M.add(ball(sh, (560, 500, 540)), 'root', lambda p: {'chest': 0.45, up: 0.55}, prio=1)
    for k in range(3): rope([tuple(sh + Vector(v)) for v in ((e * -520, 330 - k * 260, 330 - k * 330), (e * 60, 470 - k * 120, 250 - k * 260), (e * 470, 200 - k * 60, 130 - k * 160), (e * 560, -260, 40 - k * 90))], [124, 136, 126, 100], ('cordL', 'cord', 'cordD')[k], lambda p: {'chest': 0.35, up: 0.65}, 1)
    limb(sh, el, 350, 290, 5, 235, 0.95, two(up, lo, sh, el), ph=e)
    for k in range(4): M.add(ball(el + Vector((math.cos(k * 1.7) * 130, math.sin(k * 1.7) * 130, math.cos(k * 1.3) * 120)), (235, 220, 230)), 'knot', lambda p: {up: 0.5, lo: 0.5}, prio=1)
    limb(el, wr, 290, 320, 6, 244, 0.95, two(lo, hand, el, wr), ph=e * 2, bulge=0.18, over=0.05, rk=0.41)
    # the fist: knuckles down, the fingers shut to the inside
    Y = (tip - wr).normalized(); Z = Vector((-e, 0, 0.12)); Z = (Z - Y * Y.dot(Z)).normalized(); XX = Y.cross(Z); Q = lambda x, y, z: wr + XX * x + Y * y + Z * z
    M.add(ball(wr, (330, 270, 330)), 'knot', lambda p: {lo: 0.5, hand: 0.5}, prio=1)
    M.add(oball(Q(0, 400, 40), XX, Y, Z, (455, 360, 300), e=0.7), 'root', hand, prio=2); M.add(oball(Q(0, 540, 190), XX, Y, Z, (400, 200, 190), e=0.75), 'root', hand, prio=2)
    for k in range(4):                                                          # the fingers lie shut against the palm, half sunk in it: no gaps
        x = -345 + 230 * k; w = 1.0 if k in (1, 2) else 0.94
        rope([Q(x * 0.86, 120, -190), Q(x * 0.95, 420, -262), Q(x, 660 * w, -215)], [96, 118, 126], 'cord' if k % 2 else 'cordL', hand, 2)
        rope([Q(x, 660 * w, -215), Q(x, 790 * w, -10), Q(x, 720 * w, 250)], [128, 126, 118], 'cordL' if k % 2 else 'cord', hand, 2)
        rope([Q(x, 720 * w, 250), Q(x, 540 * w, 345), Q(x * 0.98, 360, 318), Q(x * 0.96, 240, 250)], [118, 110, 98, 74], 'cord' if k % 2 else 'cordL', hand, 2)
        M.add(ball(Q(x, 665 * w, -225), (140, 140, 140)), 'knot', hand, prio=2); M.add(ball(Q(x, 735 * w, 245), (128, 128, 128)), 'knot', hand, prio=2)
    t = 1 if XX.z > 0 else -1                                                   # the thumb, on the side that faces ahead, across the fingers
    rope([Q(t * 330, 40, 0), Q(t * 505, 230, 130), Q(t * 455, 430, 340)], [150, 142, 126], 'cordL', hand, 2); rope([Q(t * 455, 430, 340), Q(t * 250, 540, 425), Q(t * 20, 560, 420)], [124, 110, 78], 'cord', hand, 2); M.add(ball(Q(t * 455, 430, 340), (138, 138, 138)), 'knot', hand, prio=2)
    # ---- the legs
    hp, kn, an = [Vector(X(p)) for p in (HP, KN, AN)]
    M.add(ball(hp, (430, 440, 450)), 'root', lambda p: {'pelvis': 0.5, th: 0.5}, prio=0)
    limb(hp, kn, 370, 300, 5, 260, 0.7, two(th, shn, hp, kn), ph=e * 0.7, rk=0.43)
    for k in range(4): M.add(ball(kn + Vector((math.cos(k * 1.6) * 110, math.sin(k * 1.6) * 110, 60 + 50 * math.cos(k * 2.3))), (235, 220, 225)), 'knot', lambda p: {th: 0.5, shn: 0.5}, prio=1)
    limb(kn, an, 280, 320, 5, 218, 0.65, two(shn, ft, kn, an), ph=e * 1.9, rk=0.43)
    M.add(ball(an + Vector((0, -20, 20)), (340, 260, 360)), 'root', ft, prio=2); M.add(ball((an.x, 130, 130), (400, 170, 470), e=0.9), 'root', ft, prio=2)
    for k, (dx, dz, L, r) in enumerate(((-330, 560, 1, 120), (-110, 760, 1.05, 135), (130, 740, 1.05, 135), (360, 520, 1, 120), (520, 60, 0.95, 105), (-460, 40, 0.9, 100), (240, -560, 1, 115), (-200, -560, 1, 110))):
        d = Vector((dx, 0, dz)); a0 = Vector((an.x, 0, 60)); rope([a0 + d * 0.25 + Vector((0, 260, 0)), a0 + d * 0.62 + Vector((0, 190, 0)), a0 + d * 0.95 + Vector((0, 84, 0)), a0 + d * 1.22 * L + Vector((dz * 0.06, 34, 0))], [r * 1.12, r * 1.05, r * 0.78, r * 0.34], ('cordL', 'cord', 'cordD')[k % 3], ft, 2)
        M.add(cone(a0 + d * 1.18 * L + Vector((dz * 0.05, 44, 0)), a0 + d * 1.42 * L + Vector((dz * 0.09, 4, 0)), r * 0.5, seg=8), 'claw', ft, hard=True)
side(-1, 'L'); side(1, 'R')

# ---- what grows on it: shelves of bracket on the shoulders, the hips and the outsides of the limbs; toadstools; and bits of the castle it came up through
def shelf(c, out, r, bone, t=0.3):
    out = Vector(out).normalized(); up = (Vector((0, 1, 0)) - out * out.y); up = up.normalized() if up.length > 0.1 else Vector((0, 0, 1)); s = out.cross(up)
    M.add(oball(Vector(c) + out * r * 0.25, s, up, out, (r, r * t, r * 0.8), e=0.95), 'cap', bone)
for e, s in ((-1, 'L'), (1, 'R')):
    for k, (x, y, z, r) in enumerate(((1240, 2500, -240, 260), (1180, 2290, -200, 210), (1090, 2110, -140, 160))): shelf((e * x * 0.86, y, z), (e, 0.05, -0.35), r, 'chest')
    for k, (y, r) in enumerate(((1660, 230), (1500, 180))): shelf((e * 840, y, 40), (e, 0, 0.2), r, 'th' + s)
    shelf((e * 860, 560, 40), (e, 0, 0.1), 190, 'sh' + s); shelf((e * 850, 700, -40), (e, 0, -0.3), 140, 'sh' + s)
    shelf((e * 1830, 2790, -160), (e * 0.7, 0.75, -0.5), 220, 'up' + s); shelf((e * 2010, 2590, -170), (e * 0.7, 0.75, -0.4), 160, 'up' + s)
for x, y, z, h, w in ((-760, 3340, -330, 420, 270), (-560, 3420, -120, 260, 170), (820, 3330, -420, 330, 210), (640, 3360, -80, 200, 130), (-980, 3280, -640, 250, 170)):
    M.add(tube([(x * 0.9, y - 260, z), (x, y + h * 0.5, z), (x * 1.06, y + h, z + 20)], [w * 0.34, w * 0.26, w * 0.24]), 'stem', 'chest')
    M.add(bkit.lathe([(0, w * 0.64), (w * 0.5, w * 0.52), (w * 0.88, w * 0.18), (w, -w * 0.1), (w * 0.84, -w * 0.18), (w * 0.3, 0), (0, 0)], c=(x * 1.06, y + h, z + 20), seg=28), 'cap', 'chest')
    for q in range(6): a = q * 1.05 + x; M.add(ball((x * 1.06 + math.cos(a) * w * 0.56, y + h + w * 0.42, z + 20 + math.sin(a) * w * 0.56), (w * 0.15, w * 0.08, w * 0.15)), 'wart', 'chest')
def block(c, h, rot, bone):
    import bmesh
    from mathutils import Matrix, Euler
    bm = bmesh.new(); bmesh.ops.create_cube(bm, size=2.0); 
    for v in bm.verts: v.co = Vector((v.co.x * h[0], v.co.y * h[1], v.co.z * h[2]))
    bmesh.ops.bevel(bm, geom=bm.edges[:], offset=min(h) * 0.16, segments=1, affect='EDGES'); q = Matrix.Translation(Vector(c)) @ Euler(rot).to_matrix().to_4x4()
    for v in bm.verts: v.co = q @ v.co
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces); M.add(bkit._obj('block', bm), 'stone', bone, hard=True)
for c, h, r, b in (((-760, 2330, 420), (170, 110, 120), (0.3, 0.5, 0.2), 'chest'), ((700, 2120, 440), (130, 90, 110), (-0.2, -0.4, 0.4), 'chest'), ((-300, 2080, 620), (120, 80, 90), (0.2, 0.1, -0.3), 'chest'), ((910, 2760, 360), (170, 120, 130), (0.4, 0.8, 0.1), 'chest'), ((-1010, 2820, 330), (150, 110, 120), (-0.3, -0.7, 0.3), 'chest'),
                   ((820, 1560, 260), (140, 100, 110), (0.2, 0.6, 0.5), 'thR'), ((-840, 1330, 330), (150, 110, 110), (0.1, -0.5, -0.3), 'thL'), ((-420, 2440, -760), (160, 120, 120), (0.4, 0.3, 0.1), 'chest'), ((500, 2100, -600), (170, 110, 120), (-0.3, 0.2, 0.5), 'chest'), ((100, 1780, -520), (150, 100, 110), (0.3, 0.1, 0.2), 'pelvis')): block(c, h, r, b)

import time; T0 = time.time(); log = lambda m: print(f'[{time.time() - T0:.0f}s] {m}', flush=True)
VOX = float(os.environ.get('VOX', '23')); TRI = int(os.environ.get('TRI', '38000'))
log(f'{len(M.pieces)} pieces'); M.fuse(voxel=VOX, smooth=2, factor=0.4); log(f'fused {len(M.body.data.vertices)}'); bkit.decimate(M.body, 300000)
def sculpt(p, n):
    r = M.region(p)
    if r == 'dark': return -26
    if r in ('cord', 'cordL', 'cordD', 'root', 'knot'):
        g = ridged((p.x * 1.0, p.y * 0.3, p.z * 1.0), 210, 3); return -20 * sstep(1.05, 1.6, g) + 9 * fbm(p, 160)
    if r == 'cap': return 14 * fbm(p, 260) * sstep(0.2, -0.1, abs(n.y) - 0.75)
    return 6 * fbm(p, 200)
M.sculpt(sculpt); M.relax(1, 0.18); log('sculpted'); M.retopo(TRI); log('retopo')

def band(c, c2, p, scale, at=0.1): return lerp(c, c2, 0.5 * sstep(at - 0.3, at + 0.3, fbm(p, scale * 1.6)))
def bark(a, b):
    def fn(p, n):
        c = band(a, b, p, 260); c = lerp(c, ROOTB, 0.55 * sstep(1.1, 1.6, ridged((p.x, p.y * 0.34, p.z), 330, 3)))
        mo = sstep(0.42, 0.72, n.y) * sstep(-0.12, 0.12, fbm(p, 380)) * sstep(900, 1500, p.y); c = lerp(c, lerp(MOSS, MOSSL, sstep(-0.1, 0.2, fbm(p, 120))), mo * 0.85)
        return lerp(c, (0.30, 0.24, 0.19), sstep(520, 40, p.y) * 0.55)                               # earth on its feet
    return fn
def p_cap(p, n):
    if n.y < -0.25: return lerp(GILL, GILL2, sstep(-0.2, 0.2, math.sin(math.atan2(p.z, p.x) * 60 + p.y * 0.02)))
    return band(CAPC, CAPD, p, 260, 0.1)
PAL = {'root': bark(ROOT, ROOTL), 'cord': bark(ROOT, ROOTL), 'cordL': bark(ROOTL, hexc(0x7d5b42)), 'cordD': bark(hexc(0x5c3f32), ROOT), 'knot': bark(hexc(0x7d5b42), ROOT), 'dark': lambda p, n: lerp(ROOTB, (0.14, 0.09, 0.07), 0.6), 'cap': p_cap, 'stem': lambda p, n: band(GILL, GILL2, p, 120), 'wart': lambda p, n: WART, 'claw': lambda p, n: CLAW, 'stone': lambda p, n: lerp(STONE, STONEB, sstep(-0.2, 0.3, fbm(p, 90)))}
def detail(p, n, r, c, ao, cav): return tuple(x * (1 - 0.42 * sstep(0.02, 0.3, cav)) * (1 + 0.24 * sstep(0.03, 0.3, -cav)) for x in c) if r in ('root', 'cord', 'cordL', 'cordD', 'knot') else c
M.finish(PAL, BONES, blend=34, joint=190, ao_reach=760, detail=detail); log('painted and skinned')
M.export(os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../public/beh_keep.json'), {'sh': SH, 'el': EL, 'wr': WR, 'tip': TIP, 'hp': HP, 'kn': KN, 'an': AN, 'tower': [list(TW), list(TA)]})
