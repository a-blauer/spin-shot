# The Leviathan of the Drowned Bell (NOTES 238): one sculpted, painted, boned sea-wyrm.
# Bind pose: lying straight along z, snout at +z, the back of the skull at the origin, a joint every 400 back to the tail.
# Bones: head, s1..s9, tail, jaw. The jaw is sculpted open (0.6 rad) so the mouth is a real mouth; the game closes it.
import math, sys, os, random
sys.path.insert(0, os.path.dirname(__file__))
import bpy
from mathutils import Vector, Matrix
import bkit, rig
from rig import hexc, lerp, sstep, fbm, ridged, tube, ball, cone, strand, oball, membrane, fan

M = rig.Model('bell'); TAU = math.tau; GAP = 400; N = 11; JAW0 = 0.6
FLESH, BELLY, PLATE, PLATE2, PLATEL, FIN, FIN2, MAW, TOOTH, PIT, SIDE = [hexc(h) for h in (0xcfc6a8, 0xe8dfc4, 0x3f6a5c, 0x2c4a42, 0x6a9a86, 0x7ab8a6, 0x4f8a7a, 0x3a1420, 0xf0e8d0, 0x0c0a0c, 0x5a8a78)]
BONES = ['head'] + [f's{i}' for i in range(1, 10)] + ['tail', 'jaw']
def spine_w(p):
    """a point follows the two joints it lies between"""
    f = -p.z / GAP
    if f <= 0.25: return {'head': 1.0}
    i = min(N - 2, int(f)); t = sstep(0.0, 1.0, f - i); nm = lambda k: BONES[k] if k < N else 'tail'
    return {nm(i): 1 - t, nm(i + 1): t} if i + 1 < N else {'tail': 1.0}
rad = lambda z: 275 if z > -200 else max(40, 262 - (-z / GAP) * 15.5)

# ---- the body: one long tapering trunk, armour plates over the back, a keel under it
zs = [200, 0, -200] + [-i * GAP for i in range(1, N)] + [-4350, -4700, -4950]
M.add(tube([(0, 0, z) for z in zs], [rad(z) if z >= -4000 else {-4350: 80, -4700: 48, -4950: 20}[z] for z in zs]), 'body', spine_w)
for i in range(1, N - 1):
    r = rad(-i * GAP)
    for k in range(2):                                          # two proud, overlapping plates over each joint, a gap between joints
        z = -i * GAP + 120 - k * 170; rk = rad(z)
        M.add(oball((0, rk * 0.74, z), (1, 0, 0), (0, 1, -0.22), (0, 0.22, 1), (rk * 0.9, rk * 0.34, 140), e=0.6), 'plate', spine_w)
        for e in (-1, 1): M.add(oball((e * rk * 0.8, rk * 0.3, z - 20), (1, e * 0.5, 0), (-e * 0.5, 1, 0), (0, 0, 1), (rk * 0.26, rk * 0.34, 115), e=0.6), 'plate', spine_w)
    M.add(ball((0, -r * 0.7, -i * GAP), (r * 0.6, r * 0.34, 210)), 'belly', spine_w)
# ---- the head: a long wedge skull, hooked snout, brows, cheeks, horns, crest, the stalk of the lure
M.add(ball((0, 40, 330), (300, 235, 430), e=0.92), 'skull', 'head')
M.add(ball((0, 30, 660), (215, 165, 300), e=0.9), 'skull', 'head')
M.add(ball((0, -20, 900), (110, 95, 90)), 'skull', 'head')                                    # the hook of the snout
M.add(tube([(0, 150, 880), (0, 215, 600), (0, 262, 300), (0, 250, 60)], [70, 95, 120, 110]), 'plate', 'head')      # the ridge down the skull
for e in (-1, 1):
    M.add(tube([(e * 110, 215, 690), (e * 215, 238, 585), (e * 285, 218, 440), (e * 285, 165, 320)], [50, 62, 58, 46]), 'plate', 'head')   # brow
    M.add(tube([(e * 285, 165, 320), (e * 300, 70, 400), (e * 262, 30, 570), (e * 200, 45, 700)], [42, 40, 36, 30]), 'skull', 'head')     # the bone under the eye
    for k in range(3): M.add(oball((e * (286 - k * 8), 30 + k * 16, 250 - k * 95), (1, 0, 0), (0, 1, 0), (0, 0, 1), (46, 105 - k * 12, 85)), 'plate', 'head')   # cheek plates
    M.add(tube([(e * 190, 236, 400), (e * 290, 380, 240), (e * 350, 520, 60), (e * 380, 640, -110)], [58, 50, 34, 16]), 'horn', 'head')
    M.add(cone((e * 379, 632, -100), (e * 388, 705, -190), 15), 'horn', 'head', hard=True)
    M.add(ball((e * 252, 124, 500), (60, 80, 100)), 'skull', 'head')                          # the swell the eye sits in
for k in range(5):
    z = 560 - k * 125; M.add(ball((0, 262 - (k == 0) * 30, z), (150 - k * 8, 44, 90), e=0.9), 'plate', 'head')
    M.add(cone((0, 280, z - 50), (0, 500 + k * 16, z - 150), 26), 'horn', 'head', hard=True)
M.add(tube([(0, 250, 560), (0, 500, 640), (0, 690, 860), (0, 640, 1040)], [40, 34, 28, 22]), 'stalk', 'head')
# ---- the jaw, sculpted open about its hinge
J = Matrix.Translation((0, -50, 90)) @ Matrix.Rotation(JAW0, 4, 'X')
def jadd(ob, region, hard=False): bkit.bake_world(ob); ob.data.transform(J); M.add(ob, region, 'jaw', hard=hard)
jadd(ball((0, -75, 420), (262, 105, 480), e=0.92), 'jaw')
jadd(ball((0, -40, 330), (95, 46, 300)), 'tongue')
for k in range(3): jadd(ball((0, -168 + k * 6, 740 - k * 150), (125 - k * 8, 40, 95), e=0.9), 'plate')
M.add(ball((0, -40, 60), (270, 150, 170)), 'skull', lambda p: {'head': 0.6, 'jaw': 0.4})      # the hinge and throat, shared
# ---- fuse, sculpt
import time; T0 = time.time(); log = lambda m: print(f'[{time.time() - T0:.0f}s] {m}', flush=True)
M.fuse(voxel=15, smooth=4); log(f'fused {len(M.body.data.vertices)}'); bkit.decimate(M.body, 150000)
EYE = [(-266, 124, 500), (266, 124, 500)]
def sculpt(p, n):
    for ex, ey, ez in EYE:                                       # eye sockets, cut into the side of the skull
        q = ((p.z - ez) / 105) ** 2 + ((p.y - ey) / 82) ** 2
        if q < 1 and p.x * ex > 0 and abs(p.x) > 150: return (p.x - math.copysign(62 * (1 - q) ** 0.6, ex), p.y, p.z)
    for e in (-1, 1):                                            # nostrils
        q = ((p.x - e * 62) / 26) ** 2 + ((p.z - 890) / 34) ** 2
        if q < 1 and p.y > 20: return (p.x, p.y - 34 * (1 - q), p.z)
    r = M.region(p)
    if r == 'body':
        if n.y < -0.35: return 9 * math.sin(p.z / 34)                                        # belly scutes
        return 13 * abs(math.sin(p.z / 52 + p.y / 70)) * abs(math.sin(p.z / 52 - p.y / 70)) - 4                 # diamond scales along the flank
    if r == 'plate': return 3 * fbm(p, 90)
    if r == 'belly': return 9 * math.sin(p.z / 34)
    if r == 'skull': return 2.5 * fbm(p, 110)
    return 4 * fbm(p, 90)
M.sculpt(sculpt); log('sculpted'); M.relax(1, 0.3); M.retopo(30000)

# ---- hard details: teeth, sail, fins, barbels, tail fan, spines
def hadd(ob, region, bone): M.add(ob, region, bone, hard=True)
# (NOTES 241) teeth follow the rim of the mouth, all the way round: the upper row round the outline of the snout at lip
# height, the lower row round the rim of the jaw, set a little inside the uppers
def lip_w(z):
    e = lambda c, r, w: w * math.sqrt(max(0.0, 1 - ((z - c) / r) ** 2))
    return max(e(330, 364, 254), e(660, 215, 154), e(900, 66, 80))
UP = [260, 330, 400, 470, 540, 610, 680, 745, 805, 855, 900, 938]
for i, z in enumerate(UP):
    L = 84 + i * 7 + (i % 2) * 14
    for sx in (-1, 1):
        x = sx * lip_w(z) * 0.9; hadd(cone((x, -70 - (z > 820) * (z - 820) * 0.25, z), (x * 1.04, -78 - L, z + 10), 20), 'tooth', 'head')
hadd(cone((0, -100, 958), (0, -250, 972), 21), 'tooth', 'head')
for k in range(15):                                              # lower teeth, up from the jaw's rim
    f = (k / 14 - 0.5) * 3.5; x = 190 * math.sin(f); z = 420 + 352 * math.cos(f); L = 66 + 34 * math.cos(f / 2) ** 2 + (k % 2) * 14
    ob = cone((x, -14, z), (x * 1.02, -14 + L, z + 6), 19); bkit.bake_world(ob); ob.data.transform(J); hadd(ob, 'tooth', 'jaw')
for x, z, L in ((-120, 640, 210), (120, 640, 210), (-70, 780, 150), (70, 780, 150)):
    ob = strand([(x, -190, z), (x * 1.2, -190 - L * 0.5, z - 60), (x * 1.1, -190 - L, z - 160)], 15, 5); bkit.bake_world(ob); ob.data.transform(J); hadd(ob, 'barbel', 'jaw')
for e in (-1, 1):                                                # the fan behind each cheek: rays and skin
    tips = []
    for k in range(7):
        a = -0.5 + k * 0.33; L = 440 - abs(k - 3) * 45; tips.append((e * (250 + math.cos(a) * L * 0.85), 40 + math.sin(a) * L, 100 - abs(math.cos(a)) * L * 0.42 + 26 * math.sin(k * 1.6)))
    hadd(fan((e * 250, 40, 110), tips, t=16), 'fin', 'head')
    for q in tips: hadd(strand([(e * 250, 40, 110), q], 18, 6), 'ray', 'head')
    tips = [(e * (rad(-800) + 420 - abs(k - 2) * 60), -120 + (k - 2) * 60, -700 - k * 130 - 200) for k in range(5)]                # pectoral fins
    hadd(fan((e * rad(-700) * 0.9, -90, -640), tips, t=16), 'fin', 's2')
    for q in tips: hadd(strand([(e * rad(-700) * 0.9, -90, -640), q], 16, 5), 'ray', 's2')
sail = []; zz = [150 - k * 50 for k in range(85)]              # the sail down the back: a spine every 100, skin between
hgt0 = lambda z: (150 + 150 * abs(math.sin(z / 400 * math.pi))) * sstep(-4300, -3300, z) * sstep(260, -150, z)
hgt = lambda z: hgt0(z) * (0.84 + 0.2 * math.sin(z * 0.61)) * (1 - 0.3 * abs(math.sin(z / 100 * math.pi)) ** 0.7 * 0 - 0.28 * (1 - abs(math.cos((z - 50) / 100 * math.pi)) ** 0.6))
for v in range(4): sail.append([(0, rad(z) * 0.86 + hgt(z) * v / 3 - 20, z - 40 * v / 3) for z in zz])
hadd(membrane(sail, t=14), 'fin', spine_w)
for z in zz[1:-1:2]: hadd(cone((0, rad(z) * 0.8, z), (0, rad(z) * 0.86 + hgt(z) + 26, z - 46), 15), 'ray', spine_w)
tips = [((k - 3) * 105, 10 + abs(k - 3) * 6, -4500 - 330 + abs(k - 3) * 70 - (k % 2) * 40) for k in range(7)]      # a flat fluke, so it lies on the floor
hadd(fan((0, 0, -4080), tips, t=16), 'fin', 'tail')
for q in tips: hadd(strand([(0, 0, -4080), q], 18, 5), 'ray', 'tail')

# ---- paint
mott = lambda c, c2, p, s, lo=-0.2, hi=0.5: lerp(c, c2, 0.35 * sstep(lo, hi, fbm(p, s)))
def skin(p, n):
    h = p.y / max(60.0, rad(p.z))                                # -1 keel .. +1 spine
    bar = sstep(0.15, 0.3, math.sin(p.z / 190 + 0.6 * math.sin(p.y / 90)))                       # dark bars down the flank, like a pike
    back = lerp(PLATE2, (0.1, 0.18, 0.17), bar); side = lerp((0.62, 0.74, 0.6), PLATE, bar * sstep(-0.35, 0.3, h))
    c = lerp(side, back, sstep(0.3, 0.5, h)); c = lerp(c, BELLY, sstep(-0.3, -0.42, h)); c = lerp(c, (0.95, 0.93, 0.8), sstep(0.07, 0.0, abs(h + 0.34)))   # a crisp pale line where the belly starts
    sc = abs(math.sin(p.z / 52 + p.y / 70)) * abs(math.sin(p.z / 52 - p.y / 70)); c = lerp(c, tuple(x * 0.84 for x in c), sstep(0.12, 0.04, sc) * (h > -0.3))   # dark between the scales
    return c
def p_skull(p, n):
    c = skin(p, n)
    for ex, ey, ez in EYE: c = lerp(c, PIT, sstep(1.2, 0.75, math.sqrt(((p.z - ez) / 105) ** 2 + ((p.y - ey) / 82) ** 2)) * (p.x * ex > 0 and abs(p.x) > 120))
    if n.y < -0.6 and abs(p.x) < 215 * (1 - 0.5 * sstep(300, 950, p.z)) and p.z > 60 and p.y < -20: c = lerp(lerp(MAW, (0.05, 0.02, 0.03), sstep(380, 120, p.z)), (0.5, 0.14, 0.18), 0.25 + 0.25 * math.sin(p.z / 26))   # the roof of the mouth, ridged, black toward the throat
    if p.y < -55 and p.y > -110 and p.z > 240 and n.y < 0.3: c = lerp(c, (0.82, 0.78, 0.64), 0.6)   # the lip
    for e in (-1, 1): c = lerp(c, PIT, sstep(1.1, 0.5, math.sqrt(((p.x - e * 62) / 26) ** 2 + ((p.z - 890) / 34) ** 2)) * (p.y > 0))
    for k in range(3): c = lerp(c, (0.45, 0.1, 0.12), sstep(16, 6, abs(p.z - (-40 - k * 60))) * (abs(p.x) > 200) * (abs(p.y) < 90) * 0.8)   # gill slits behind the jaw
    return c
Ji = J.inverted()
def p_jaw(p, n):
    q = Ji @ p; nl = Ji.to_3x3() @ n
    if nl.y > 0.35 and q.y > -70: return lerp(MAW, (0.05, 0.02, 0.03), sstep(360, 100, q.z))
    return lerp(lerp(FLESH, BELLY, sstep(0.0, -0.7, nl.y)), (0.75, 0.72, 0.58), 0.5 + 0.5 * math.sin(q.z / 30)) if nl.y < -0.2 else FLESH
PAL = {'body': skin, 'belly': lambda p, n: lerp(BELLY, (0.78, 0.74, 0.6), 0.5 + 0.5 * math.sin(p.z / 34)), 'plate': lambda p, n: lerp(PLATE2, PLATE, sstep(0.3, 0.7, n.y)),
       'skull': p_skull, 'horn': lambda p, n: lerp(PLATE2, TOOTH, sstep(200, -300, p.z) if p.y > 300 else sstep(300, 520, p.y)), 'stalk': lambda p, n: lerp(FLESH, (0.72, 0.68, 0.55), 0.5 + 0.5 * math.sin(p.y / 22 + p.z / 22)),
       'jaw': p_jaw, 'tongue': lambda p, n: (0.78, 0.3, 0.36), 'tooth': lambda p, n: TOOTH, 'barbel': lambda p, n: FLESH, 'fin': lambda p, n: lerp(lerp(PLATE2, FIN2, sstep(0.0, 1.0, (p.y - rad(p.z) * 0.8) / 260 if abs(p.x) < 30 else 0.6)), FIN, sstep(0.55, 0.9, abs(math.sin((p.z if abs(p.x) < 30 else p.y + p.x * 0.5) / 100 * math.pi))) * 0.6), 'ray': lambda p, n: FIN2}
def detail(p, n, r, c, ao, cav):
    if r == 'plate': c = tuple(min(1, x * (1 - 0.5 * sstep(0.02, 0.22, cav)) * (1 + 0.55 * sstep(0.05, 0.3, -cav))) for x in c)   # a light rim on each plate, dark under its edge
    return c
M.finish(PAL, BONES, blend=14, joint=90, ao_reach=420, detail=detail); log('painted')
out = sys.argv[1] if len(sys.argv) > 1 else '/home/claude/dmh-web/public/beh_bell.json'
M.export(out, {'eyes': EYE, 'jaw0': JAW0, 'gap': GAP})
