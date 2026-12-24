# The old pike of Bogwater Fen (NOTES 443): one sculpted, painted, boned fish, as long as a cottage.
# Bind pose: lying straight along z, snout at +z, the back of the skull at the origin, a joint every GAP back to the tail.
# Bones: head, s1..s6, tail, jaw. The jaw is sculpted open (JAW0) so the mouth is a real mouth; the game closes it.
import math, sys, os
sys.path.insert(0, os.path.dirname(__file__))
import bpy
from mathutils import Vector, Matrix
import bkit, rig
from rig import hexc, lerp, sstep, fbm, tube, ball, cone, strand, oball, membrane, fan

M = rig.Model('pike'); TAU = math.tau; GAP = 130; N = 8; JAW0 = 0.55
BACK, SIDE, SPOT, BELLY, FIN, FIND, MAW, MAWD, TOOTH, EYEC, WEED, WEED2 = [hexc(h) for h in (0x4f6428, 0x93a03a, 0xf3e9a4, 0xf4ead0, 0xe0602c, 0x8e2c1a, 0xd4646a, 0x5a1a24, 0xfff6de, 0xffc93c, 0x5f8a34, 0x3f6426)]
BONES = ['head'] + [f's{i}' for i in range(1, 7)] + ['tail', 'jaw']
def spine_w(p):
    f = -p.z / GAP
    if f <= 0.2: return {'head': 1.0}
    i = min(N - 2, int(f)); t = sstep(0.0, 1.0, f - i); return {BONES[i]: 1 - t, BONES[i + 1]: t}
RZ = [(60, 104), (-60, 122), (-190, 134), (-320, 136), (-450, 126), (-580, 104), (-700, 76), (-800, 52), (-890, 42), (-960, 40)]
def rad(z):
    if z >= RZ[0][0]: return RZ[0][1]
    for (a, ra), (b, rb) in zip(RZ, RZ[1:]):
        if a >= z >= b: return ra + (rb - ra) * (a - z) / (a - b)
    return RZ[-1][1]
FL = 0.8                                                          # flatter than it is tall

# ---- the body: a deep torpedo, a little taller than wide
body = tube([(0, 0, z) for z, _ in RZ], [r for _, r in RZ]); bkit.bake_world(body); body.data.transform(Matrix.Diagonal((FL, 1.12, 1, 1)))
M.add(body, 'body', spine_w)
M.add(ball((0, -46, -260), (86, 92, 300)), 'body', spine_w)
# ---- the head: a broad flat bill like a shovel, high brows over the eyes, fat cheeks
M.add(ball((0, 28, 60), (104, 104, 170), e=0.95), 'head', 'head')
M.add(ball((0, 30, 200), (92, 66, 190), e=0.9), 'head', 'head')
M.add(ball((0, 20, 350), (84, 44, 130), e=0.85), 'head', 'head')
M.add(ball((0, 22, 445), (66, 36, 50), e=0.9), 'head', 'head')
for e in (-1, 1):
    M.add(tube([(e * 48, 96, 215), (e * 78, 116, 150), (e * 84, 104, 70)], [24, 30, 22]), 'head', 'head')        # brow
    M.add(ball((e * 82, 6, 40), (36, 78, 104)), 'gill', 'head')                                                 # gill cover
J = Matrix.Translation((0, -34, 40)) @ Matrix.Rotation(JAW0, 4, 'X')
def jadd(ob, region, hard=False): bkit.bake_world(ob); ob.data.transform(J); M.add(ob, region, 'jaw', hard=hard)
jadd(ball((0, -34, 190), (96, 42, 250), e=0.88), 'jaw')
jadd(ball((0, -26, 400), (78, 34, 92), e=0.88), 'jaw')              # the under-jaw sticks out past the bill
jadd(ball((0, -8, 210), (40, 20, 150)), 'tongue')
M.add(ball((0, -30, 30), (92, 74, 84)), 'head', lambda p: {'head': 0.6, 'jaw': 0.4})
M.fuse(voxel=7.5, smooth=3); print('fused', len(M.body.data.vertices))
EYE = [(-88, 76, 142), (88, 76, 142)]
def sculpt(p, n):
    r = M.region(p)
    if r == 'gill' and abs(p.x) > 60: return 5 * math.sin((p.z + 70) / 13) * sstep(70, 0, p.z)
    if r == 'body':
        s = abs(math.sin(p.z / 24 + p.y / 30)) * abs(math.sin(p.z / 24 - p.y / 30)); return 4.5 * s - 1.5       # big soft scales
    return None
M.sculpt(sculpt); M.relax(1, 0.3); M.retopo(9500)

def hadd(ob, region, bone): M.add(ob, region, bone, hard=True)
# ---- teeth: a few big ones, uneven, like a toy's
lip = lambda z: 84 * math.sqrt(max(0.0, 1 - max(0.0, (z - 330) / 168) ** 2))
for i, z in enumerate([150, 200, 250, 300, 345, 390, 430, 462]):
    L = [40, 30, 46, 32, 50, 36, 52, 34][i]
    for sx in (-1, 1): hadd(cone((sx * lip(z) * 0.88, 4, z), (sx * lip(z) * 0.86, 2 - L, z + 6), 11, seg=7), 'tooth', 'head')
for k in range(13):
    f = (k / 12 - 0.5) * 3.3; x = 74 * math.sin(f); z = 262 + 205 * math.cos(f); L = 38 + (k % 2) * 20
    ob = cone((x, 0, z), (x * 1.02, L, z + 4), 12, seg=7); bkit.bake_world(ob); ob.data.transform(J); hadd(ob, 'tooth', 'jaw')
# ---- eyes: big, gold, cross
for ex, ey, ez in EYE:
    s = math.copysign(1, ex); hadd(ball((ex * 0.96, ey, ez), (22, 34, 36), seg=16), 'eye', 'head')
    hadd(oball((ex * 0.98, ey + 27, ez + 2), (1, 0, 0), (0, 0.94, 0.34), (0, -0.34, 0.94), (27, 13, 44), seg=14), 'lid', 'head')
# ---- fins, thick as a toy's, with proud rays
def finny(root, tips, bone, t=12, ray=9):
    hadd(fan(root, tips, t=t, steps=4), 'fin', bone)
    for q in tips: hadd(strand([root, Vector(root).lerp(Vector(q), 0.55), q], ray, ray * 0.55), 'ray', bone)
# the great fin on its back, the thing you see coming: a sail from the shoulders to past the middle
zz = [-60 - k * 34 for k in range(15)]; hgt = lambda z: 214 * math.sin(math.pi * min(1, max(0.0, (-40 - z) / 520)) ** 0.62) ** 0.75 * (0.9 + 0.1 * math.cos((z + 60) / 34 * math.pi))
rows = [[(0, rad(z) * 1.02 + hgt(z) * v / 4, z - 62 * (v / 4) ** 1.4) for z in zz] for v in range(5)]
hadd(membrane(rows, t=13), 'fin', spine_w)
for k in range(0, 15, 2): z = zz[k]; hadd(strand([(0, rad(z) * 0.98, z), (0, rad(z) + hgt(z) * 0.55, z - 27), (0, rad(z) + hgt(z) * 1.1 + 10, z - 66)], 11, 5), 'ray', spine_w)
finny((0, 60, -690), [(0, 150 + 26 * math.sin(k * 0.9), -735 - k * 34) for k in range(5)], 's6')
finny((0, -66, -690), [(0, -140 - 20 * math.sin(k * 0.9), -735 - k * 34) for k in range(5)], 's6')
finny((0, 0, -915), [(0, 178 * math.sin(a), -915 - 196 * math.cos(a) * (0.72 + 0.28 * abs(math.sin(a)) ** 0.8)) for a in [-1.15, -0.78, -0.4, 0, 0.4, 0.78, 1.15]], 'tail', t=14, ray=11)
for e in (-1, 1):
    finny((e * 84, -52, -60), [(e * (180 + 14 * k), -100 - k * 20, -110 - k * 40) for k in range(5)], 's1')
    finny((e * 70, -84, -420), [(e * (134 + 6 * k), -130 - k * 8, -470 - k * 32) for k in range(4)], 's3')
# ---- what age has hung on it: a beard of waterweed under the chin, moss on the brow, a float and its line in the lip
for i in range(9):
    f = (i / 8 - 0.5) * 2.6; x = 58 * math.sin(f); z = 330 + 120 * math.cos(f) - (i % 2) * 40; L = 118 + 44 * math.cos(f * 1.4) - (i % 3) * 14
    ob = tube([(x, -48, z), (x * 1.15 + 6 * math.sin(i), -48 - L * 0.55, z - 26), (x * 0.95, -48 - L, z - 70)], [17, 13, 5], sub=1); bkit.bake_world(ob); ob.data.transform(J); hadd(bkit.decimate(ob, 90), 'weed', 'jaw')
for x, y, z, r in ((-30, 122, 60, 26), (22, 128, 20, 30), (-6, 126, -20, 22), (44, 118, 74, 18)): hadd(ball((x, y, z), (r, r * 0.55, r), seg=9), 'weed', 'head')
hadd(strand([(82, 2, 372), (112, -20, 380), (120, -62, 372), (116, -96, 366)], 3.4, 3.0), 'line', 'head')
hadd(ball((116, -122, 366), (27, 27, 27), seg=14), 'float', 'head'); hadd(tube([(116, -96, 366), (116, -84, 366)], [6, 6], sub=1), 'line', 'head')

# ---- paint: green-gold, darker along the back, rows of pale bars and beans down the side, cream belly, red fins
def skin(p, n):
    h = p.y / max(40.0, rad(p.z) * 1.12); w = 0.06 * fbm(p, 60)
    c = lerp(SIDE, BACK, sstep(0.25 + w, 0.5 + w, h)); c = lerp(c, BELLY, sstep(-0.32 + w, -0.46 + w, h))
    if -0.4 < h < 0.62:                                           # beans: offset rows, longer than they are tall
        row = math.floor((h + 0.45) / 0.27); hh = ((h + 0.45) / 0.27) % 1 - 0.5; zz2 = ((p.z / 74) + row * 0.5) % 1 - 0.5
        c = lerp(c, SPOT, sstep(0.36, 0.26, math.sqrt((zz2 * 1.05) ** 2 + (hh * 0.92) ** 2)))
    s = abs(math.sin(p.z / 24 + p.y / 30)) * abs(math.sin(p.z / 24 - p.y / 30)); return lerp(c, tuple(x * 0.88 for x in c), sstep(0.12, 0.04, s) * (h > -0.35))
def p_head(p, n):
    if n.y < -0.45 and p.z > 60 and p.y < 26 and abs(p.x) < 84: return lerp(MAW, MAWD, sstep(220, 90, p.z))
    c = lerp(SIDE, BACK, sstep(40, 78, p.y + 10 * fbm(p, 50))); c = lerp(c, BELLY, sstep(6, -14, p.y) * (p.z < 120))
    if p.y < 22 and p.z > 120: c = lerp(c, SPOT, 0.55)            # a pale lip
    for e in (-1, 1): c = lerp(c, MAWD, sstep(1.1, 0.6, math.hypot((p.x - e * 30) / 9, (p.z - 420) / 13)) * (p.y > 20))
    return c
Ji = J.inverted()
def p_jaw(p, n):
    q = Ji @ p; nl = Ji.to_3x3() @ n
    if nl.y > 0.35 and q.y > -34: return lerp(MAW, MAWD, sstep(200, 70, q.z))
    return lerp(SIDE, BELLY, sstep(-14, -40, q.y))
def p_eye(p, n):
    ex = math.copysign(88, p.x); d = math.hypot(p.y - 76, p.z - 148); return hexc(0x14100c) if d < 15 and abs(p.x) > 90 else lerp((1, 0.8, 0.12), (1, 0.93, 0.45), sstep(16, 30, d))
def p_fin(p, n):
    k = 0.5
    if abs(p.x) < 20 and -760 < p.z < 0 and p.y > 60: k = sstep(0, 190, p.y - rad(p.z))
    c = lerp(FIND, FIN, 0.35 + 0.65 * k); return lerp(c, FIND, 0.55 * (math.sin((p.y + p.z * 0.35) / 15) > 0.45))
PAL = {'body': skin, 'head': p_head, 'gill': lambda p, n: lerp(p_head(p, n), SPOT, 0.35 * sstep(-10, -60, p.z)), 'jaw': p_jaw, 'tongue': lambda p, n: hexc(0xf08a86), 'tooth': lambda p, n: TOOTH, 'eye': p_eye, 'lid': lambda p, n: BACK,
       'fin': p_fin, 'ray': lambda p, n: hexc(0xf08a3a), 'weed': lambda p, n: lerp(WEED2, WEED, sstep(-0.3, 0.6, n.y) * 0.7 + 0.3), 'line': lambda p, n: hexc(0xe8e0cc), 'float': lambda p, n: hexc(0xe23a2a) if p.y > -122 else hexc(0xfff6e6)}
M.finish(PAL, BONES, blend=10, joint=55, ao_reach=170)
out = sys.argv[1] if len(sys.argv) > 1 else '/home/claude/dmh-web/public/beh_pike.json'
M.export(out, {'jaw0': JAW0, 'gap': GAP, 'n': N})
