# The Hive Mind (NOTES 239): a brain of folded fungus the size of a barn, as one sculpted, painted, boned model.
# Bind pose: the Brain's own frame (x across, y up, z toward its three eyes), its middle at the origin, every tendril
# hanging straight down. Bones: body, and three down the length of each of the eight tendrils (t0a, t0b, t0c ... t7c).
import math, sys, os, random
sys.path.insert(0, os.path.dirname(__file__))
import bpy
from mathutils import Vector
import bkit, rig
from rig import hexc, lerp, sstep, fbm, ridged, tube, ball, cone, strand, oball

M = rig.Model('hive'); TAU = math.tau; RX, RY, RZ = 1250, 760, 1050          # across, up, front to back
FOLD, FOLD2, DEEP, FRILL, FRILL2, ROOT, ROOT2, GLOW, PIT, FOLDL = [hexc(h) for h in (0xb86a8c, 0x8a4a68, 0x2e1626, 0xe2cfc4, 0xbfa49a, 0x3a2c22, 0x55402e, 0x9ae048, 0x0e0810, 0xdc9ab4)]
BONES = ['body'] + [f't{k}{s}' for k in range(8) for s in 'abc']
EYES = [(-470, 60, 965, 1.0), (0, 190, 1017, 1.25), (470, 60, 965, 1.0)]
R = random.Random(5)
# ---- the core, and the folds laid over it front to back, side by side
M.add(ball((0, 0, 0), (RX * 0.93, RY * 0.93, RZ * 0.93)), 'deep', 'body')
for side in (-1, 1):
    for i in range(8):
        x0 = 110 + (i + 0.5) / 8 * (RX - 140); ph = i * 2.3 + (1.1 if side > 0 else 0); amp = 135 - i * 9; pts = []; rs = []
        for k in range(23):
            u = k / 22; th = -1.9 + u * 3.8; x = x0 + math.sin(u * 9 + ph) * amp + math.sin(u * 23 + ph * 2) * 34; kk = math.sqrt(max(0.03, 1 - (x / RX) ** 2))
            pts.append((side * x, math.cos(th) * RY * kk, math.sin(th) * RZ * kk)); rs.append((152 - i * 5) * (0.85 + 0.15 * math.sin(u * 21 + ph)) * (0.62 + 0.38 * math.sin(min(1, u * 1.1) * math.pi)))
        M.add(tube(pts, rs, sub=1), 'fold', 'body')
# ---- three eye pits across the front, each in a puckered rim of flesh
for x, y, z, s in EYES:
    for k in range(11):
        a = k / 11 * TAU; M.add(ball((x + math.cos(a) * 200 * s, y + math.sin(a) * 160 * s, z - 20 - abs(math.cos(a)) * 30), (74, 70, 70)), 'rim', 'body')
    M.add(ball((x, y, z + 20), (150 * s, 115 * s, 60)), 'rim', 'body')            # filled, then cut in by the sculpt
# ---- underneath: a gilled dome, a ragged frill of lobes round the rim, a stem, drips
M.add(bkit.lathe([(0, -RY * 0.75), (RX * 0.5, -RY * 0.68), (RX * 0.86, -RY * 0.45), (RX * 0.93, -RY * 0.2), (0, -RY * 0.2)], seg=56), 'under', 'body')
bpy.context.view_layer.update()
for k in range(44):
    a = k / 44 * TAU + R.uniform(-0.05, 0.05); L = R.uniform(150, 520); w = R.uniform(70, 130); c, s = math.cos(a), math.sin(a)
    M.add(tube([(c * RX * 0.94, -RY * 0.22, s * RZ * 0.94), (c * RX * 0.99, -RY * 0.22 - L * 0.55, s * RZ * 0.99), (c * RX * 0.93, -RY * 0.22 - L, s * RZ * 0.93)], [w, w * 0.8, w * 0.42]), 'frill', 'body')
M.add(tube([(0, -RY * 0.6, 0), (30, -RY * 0.6 - 300, 20), (-20, -RY * 0.6 - 560, -10)], [330, 240, 150]), 'stem', 'body')
for k in range(12):
    a = k * 2.399; r = 80 + (k * 53) % 200; M.add(ball((math.cos(a) * r, -RY * 0.6 - 120 - (k * 41) % 400, math.sin(a) * r), (95, 85, 95)), 'frill', 'body')
for k in range(22):
    a = k * 2.399; r = 240 + (k * 131) % 600; L = 170 + (k % 5) * 80
    M.add(tube([(math.cos(a) * r, -RY * 0.6, math.sin(a) * r * 0.85), (math.cos(a) * r * 1.04, -RY * 0.6 - L, math.sin(a) * r * 0.9)], [58, 26]), 'frill', 'body')
# ---- where the tendons take hold on top
for x, z in ((-520, -300), (520, -300), (-330, 420), (330, 420)):
    M.add(tube([(x * 0.95, RY * 0.5, z * 0.95), (x, RY * 0.8, z), (x * 1.05, RY + 270, z * 1.05)], [200, 165, 120]), 'root', 'body')
    for k in range(4): a = k * 1.57 + x; M.add(tube([(x + math.cos(a) * 230, RY * 0.45, z + math.sin(a) * 230), (x + math.cos(a) * 110, RY * 0.72, z + math.sin(a) * 110), (x, RY * 0.95, z)], [70, 62, 50]), 'root', 'body')
# ---- eight tendrils, knotted, with a pale club at the end
TEN = []
for k in range(8):
    a = k / 8 * TAU + 0.2; x, z = math.cos(a) * 780, math.sin(a) * 660; y0 = -330; L = 860 + (k % 3) * 110; TEN.append((x, y0, z, L)); n = 9
    def w(p, k=k, y0=y0, L=L):
        t = max(0.0, min(2.999, (y0 - p.y) / L * 3)); i = int(t); f = sstep(0.25, 0.75, t - i); a_, b_ = f't{k}{"abc"[i]}', f't{k}{"abc"[min(2, i + 1)]}'
        if t < 0.25: return {'body': 1 - t / 0.25, f't{k}a': t / 0.25}
        return {a_: 1.0} if a_ == b_ else {a_: 1 - f, b_: f}
    pts = [(x + math.sin(i * 1.9 + k) * 26, y0 + 130 - (L + 130) * i / (n - 1), z + math.cos(i * 2.3 + k) * 26) for i in range(n)]
    M.add(tube(pts, [150 - i * 12.5 + (16 if i % 2 else 0) for i in range(n)]), 'tendril', w, prio=1)
    for i in (2, 4, 6): M.add(ball(pts[i], (122 - i * 11, 70, 122 - i * 11)), 'knot', w, prio=1)
    M.add(ball((pts[-1][0], y0 - L - 40, pts[-1][2]), (105, 140, 105)), 'club', w, prio=1)

import time; T0 = time.time(); log = lambda m: print(f'[{time.time() - T0:.0f}s] {m}', flush=True)
M.fuse(voxel=20, smooth=3); log(f'fused {len(M.body.data.vertices)}'); bkit.decimate(M.body, 240000)
def sculpt(p, n):
    for x, y, z, s in EYES:                                      # the eye pits
        q = ((p.x - x) / (150 * s)) ** 2 + ((p.y - y) / (112 * s)) ** 2
        if q < 1 and p.z > 600: return (p.x, p.y, p.z - 210 * s * (1 - q) ** 0.55)
    if abs(p.x) < 70 and p.y > 0 and n.y > 0.2: return (p.x, p.y - 120 * (1 - abs(p.x) / 70) ** 0.7, p.z)      # the cleft between the halves
    r = M.region(p)
    if r == 'fold': return 9 * fbm(p, 70) + 6 * math.sin(p.z / 23 + p.x / 31)                                    # wrinkled
    if r == 'under': return 22 * math.sin(math.atan2(p.z, p.x) * 46) * sstep(150, 500, math.hypot(p.x, p.z))     # gills
    if r in ('tendril', 'knot'): return 8 * math.sin(p.y / 16) + 7 * fbm(p, 60)                                   # ringed like a worm
    if r == 'frill': return 12 * fbm(p, 80)
    if r == 'root': return 14 * fbm((p.x, p.y * 0.3, p.z), 70)
    return 6 * fbm(p, 90)
M.sculpt(sculpt); log('sculpted'); M.relax(1, 0.25); M.retopo(36000)
band = lambda c, c2, p, s, at=0.1, soft=0.06: lerp(c, c2, sstep(at - soft, at + soft, fbm(p, s)))
def p_fold(p, n): return lerp(band(FOLD, FOLD2, p, 260), FOLDL, sstep(0.55, 0.85, n.y) * 0.55)
def p_rim(p, n):
    c = lerp(FOLD2, FOLD, sstep(0.2, 0.8, n.z))
    for x, y, z, s in EYES: c = lerp(c, PIT, sstep(1.0, 0.72, math.sqrt(((p.x - x) / (150 * s)) ** 2 + ((p.y - y) / (112 * s)) ** 2)) * (p.z > 560))
    return c
PAL = {'deep': lambda p, n: DEEP, 'fold': p_fold, 'rim': p_rim, 'under': lambda p, n: lerp(FRILL2, FOLD2, sstep(-0.2, 0.2, math.sin(math.atan2(p.z, p.x) * 46))),
       'frill': lambda p, n: lerp(FOLD2, FRILL, sstep(-RY * 0.3, -RY * 0.8, p.y)), 'stem': lambda p, n: lerp(FOLD2, FRILL2, sstep(-RY * 0.6, -RY * 1.3, p.y)),
       'root': lambda p, n: lerp(FOLD2, (0.42, 0.2, 0.3), sstep(RY * 0.6, RY + 250, p.y)), 'tendril': lambda p, n: lerp(FOLD2, (0.42, 0.2, 0.32), sstep(-0.3, 0.3, math.sin(p.y / 16))), 'knot': lambda p, n: FOLD,
       'club': lambda p, n: lerp(FRILL, GLOW, sstep(0.3, -0.6, n.y) * 0.5), 'drip': lambda p, n: FRILL}
def detail(p, n, r, c, ao, cav):
    if r in ('fold', 'deep') and p.y > -RY * 0.25:               # the fissures between the folds are lit from inside
        k = sstep(0.14, 0.36, cav) * sstep(0.7, 0.45, ao); c = lerp(c, DEEP, sstep(0.05, 0.16, cav) * 0.75); c = lerp(c, GLOW, k * 0.95)
    if r == 'deep': c = lerp(DEEP, GLOW, 0.75 * sstep(0.6, 0.3, ao))
    if r in ('tendril', 'knot', 'frill', 'root'): c = tuple(x * (1 - 0.4 * sstep(0.03, 0.3, cav)) * (1 + 0.18 * sstep(0.03, 0.3, -cav)) for x in c)
    return c
M.finish(PAL, BONES, blend=16, joint=70, ao_reach=420, detail=detail); log('painted')
M.export(sys.argv[1] if len(sys.argv) > 1 else '/home/claude/dmh-web/public/beh_hive.json', {'eyes': [e[:3] for e in EYES], 'tendrils': TEN})
