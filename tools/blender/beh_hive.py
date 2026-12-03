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
# ---- (NOTES 241) the brain itself: two full lobes; its folds are sculpted into it afterwards (a labyrinth of deep
# grooves), instead of worms laid over a core with gaps between them
for side in (-1, 1): M.add(ball((side * RX * 0.2, 0, 0), (RX * 0.8, RY, RZ)), 'fold', 'body')
# ---- three eye pits across the front, each in a puckered rim of flesh
for x, y, z, s in EYES:
    for k in range(11):
        a = k / 11 * TAU; M.add(ball((x + math.cos(a) * 200 * s, y + math.sin(a) * 160 * s, z - 20 - abs(math.cos(a)) * 30), (74, 70, 70)), 'rim', 'body')
    M.add(ball((x, y, z + 20), (150 * s, 115 * s, 60)), 'rim', 'body')            # filled, then cut in by the sculpt
# ---- underneath: a gilled dome, a ragged frill of lobes round the rim, a stem, drips
M.add(bkit.lathe([(0, -RY * 0.75), (RX * 0.5, -RY * 0.68), (RX * 0.86, -RY * 0.45), (RX * 0.93, -RY * 0.2), (0, -RY * 0.2)], seg=56), 'under', 'body')
for row, n, rr, y0f, wlo, whi, Llo, Lhi in ((0, 64, 0.97, 0.2, 42, 82, 150, 520), (1, 44, 0.82, 0.36, 36, 66, 120, 330)):   # a frill in two ragged rows of thin lobes
    for k in range(n):
        a = k / n * TAU + R.uniform(-0.04, 0.04) + row * 0.07; L = R.uniform(Llo, Lhi); w = R.uniform(wlo, whi); c, sn = math.cos(a), math.sin(a)
        M.add(tube([(c * RX * rr, -RY * y0f, sn * RZ * rr), (c * RX * (rr + 0.04), -RY * y0f - L * 0.55, sn * RZ * (rr + 0.04)), (c * RX * (rr - 0.03), -RY * y0f - L, sn * RZ * (rr - 0.03))], [w, w * 0.72, w * 0.3]), 'frill', 'body')
for k in range(46):                                              # clusters of polyps along the edge and up the back
    a = R.uniform(0, TAU); up = R.uniform(-0.28, 0.25) if k % 3 else R.uniform(0.2, 0.7); kk = math.sqrt(max(0.05, 1 - up * up)); r0 = R.uniform(30, 62)
    if abs(math.sin(a)) > 0.5 and math.sin(a) > 0 and up > -0.1 and abs(math.cos(a)) < 0.75: continue        # not over the eyes
    M.add(ball((math.cos(a) * RX * kk * 1.0, up * RY, math.sin(a) * RZ * kk * 1.0), (r0, r0, r0)), 'polyp', 'body')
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
M.fuse(voxel=15, smooth=3); log(f'fused {len(M.body.data.vertices)}'); bkit.decimate(M.body, 330000)
from mathutils import noise as _n
def groove(p):
    """0 on the crown of a fold .. 1 in the bottom of a groove: meandering stripes, like a brain"""
    w = _n.noise_vector(Vector(p) / 430) * 250; q = Vector(p) + w
    s1 = math.sin(q.x / 58 + 2.4 * math.sin(q.z / 170 + q.y / 240)); s2 = math.sin(q.z / 66 + 2.2 * math.sin(q.x / 150 - q.y / 200))
    a = abs(s1) if _n.noise(Vector(p) / 520) < 0 else abs(s2)
    return sstep(0.46, 0.14, a)
def sculpt(p, n):
    for x, y, z, s in EYES:                                      # the eye pits
        q = ((p.x - x) / (150 * s)) ** 2 + ((p.y - y) / (112 * s)) ** 2
        if q < 1 and p.z > 600: return (p.x, p.y, p.z - 210 * s * (1 - q) ** 0.55)
    if abs(p.x) < 70 and p.y > 0 and n.y > 0.2: return (p.x, p.y - 120 * (1 - abs(p.x) / 70) ** 0.7, p.z)      # the cleft between the halves
    r = M.region(p)
    if r == 'fold':
        k = sstep(-RY * 0.3, -RY * 0.05, p.y)
        for x, y, z, sc in EYES: k *= sstep(190 * sc, 300 * sc, math.hypot(p.x - x, p.y - y)) if p.z > 500 else 1.0
        cl = sstep(95, 20, abs(p.x)) * (p.y > -150)                 # the cleft between the halves
        return -88 * max(groove(p) * k, cl * 1.4) + 5 * fbm(p, 38)
    if r == 'rim':
        for x, y, z, sc in EYES:
            d = math.hypot(p.x - x, p.y - y)
            if d < 330 * sc and p.z > 500: return 9 * math.sin(math.atan2(p.y - y, p.x - x) * 16) * sstep(120 * sc, 200 * sc, d)   # puckered: wrinkles running in to each eye
        return None
    if r == 'polyp': return 3 * fbm(p, 20)
    if r == 'under': return 22 * math.sin(math.atan2(p.z, p.x) * 46) * sstep(150, 500, math.hypot(p.x, p.z))     # gills
    if r in ('tendril', 'knot'): return 8 * math.sin(p.y / 16) + 7 * fbm(p, 60)                                   # ringed like a worm
    if r == 'frill': return 12 * fbm(p, 80)
    if r == 'root': return 14 * fbm((p.x, p.y * 0.3, p.z), 70)
    return 6 * fbm(p, 90)
M.sculpt(sculpt); log('sculpted'); M.relax(1, 0.2); M.retopo(58000)
# veins: fine dark cords that wander over the folds, laid on the sculpted surface
from mathutils.bvhtree import BVHTree
_me = M.body.data; _bv = BVHTree.FromPolygons([v.co.copy() for v in _me.vertices], [tuple(q.vertices) for q in _me.polygons])
for k in range(18):
    a = R.uniform(0, TAU); up = R.uniform(0.15, 0.8); pts = []
    for i in range(9):
        a += R.uniform(-0.16, 0.16); up = max(0.05, min(0.93, up + R.uniform(-0.1, 0.06))); kk = math.sqrt(1 - up * up); d = Vector((math.cos(a) * RX * kk, up * RY, math.sin(a) * RZ * kk)); h = _bv.ray_cast(d * 1.5, -d.normalized(), 3000)
        if h[0] is not None: pts.append(h[0] + h[1] * 5)
    if len(pts) > 3: M.add(strand(pts, 12, 5), 'vein', 'body', hard=True)
band = lambda c, c2, p, s, at=0.1, soft=0.06: lerp(c, c2, sstep(at - soft, at + soft, fbm(p, s)))
def p_fold(p, n):
    c = lerp(band(FOLD, FOLD2, p, 300), FOLDL, sstep(0.5, 0.85, n.y) * 0.5); c = lerp(c, (0.5, 0.2, 0.36), sstep(0.25, 0.6, fbm(p, 150)) * 0.5)   # mottled
    return lerp(c, (0.4, 0.14, 0.28), sstep(-RY * 0.05, -RY * 0.35, p.y) * 0.6)
def p_rim(p, n):
    c = lerp(FOLD2, FOLD, sstep(0.2, 0.8, n.z))
    for x, y, z, s in EYES: c = lerp(c, PIT, sstep(1.0, 0.72, math.sqrt(((p.x - x) / (150 * s)) ** 2 + ((p.y - y) / (112 * s)) ** 2)) * (p.z > 560))
    return c
PAL = {'deep': lambda p, n: DEEP, 'fold': p_fold, 'rim': p_rim, 'under': lambda p, n: lerp(FRILL2, FOLD2, sstep(-0.2, 0.2, math.sin(math.atan2(p.z, p.x) * 46))),
       'frill': lambda p, n: lerp(lerp(FOLD2, FRILL, sstep(-RY * 0.25, -RY * 0.75, p.y)), (0.5, 0.16, 0.34), sstep(0.3, 0.5, fbm(p, 36)) * 0.6), 'stem': lambda p, n: lerp(FOLD2, FRILL2, sstep(-RY * 0.6, -RY * 1.3, p.y)),
       'root': lambda p, n: lerp(FOLD2, (0.42, 0.2, 0.3), sstep(RY * 0.6, RY + 250, p.y)), 'tendril': lambda p, n: lerp(FOLD2, (0.42, 0.2, 0.32), sstep(-0.3, 0.3, math.sin(p.y / 16))), 'knot': lambda p, n: FOLD,
       'polyp': lambda p, n: lerp(FOLD2, FRILL, sstep(-0.2, 0.7, n.y)), 'vein': lambda p, n: (0.36, 0.08, 0.24),
       'club': lambda p, n: lerp(FRILL, GLOW, sstep(0.3, -0.6, n.y) * 0.5), 'drip': lambda p, n: FRILL}
def detail(p, n, r, c, ao, cav):
    if r == 'fold':                                              # the grooves between the folds go dark, and are lit from inside at the very bottom
        g = max(sstep(0.04, 0.2, cav), sstep(0.8, 0.5, ao)); c = lerp(c, DEEP, g * 0.85); c = lerp(c, GLOW, sstep(0.16, 0.34, cav) * sstep(0.62, 0.4, ao) * 0.9)
        c = lerp(c, FOLDL, sstep(0.05, 0.25, -cav) * 0.45)       # and their crowns catch the light
    if r in ('rim', 'polyp'): c = tuple(x * (1 - 0.4 * sstep(0.03, 0.3, cav)) * (1 + 0.2 * sstep(0.03, 0.3, -cav)) for x in c)
    if r in ('tendril', 'knot', 'frill', 'root'): c = tuple(x * (1 - 0.4 * sstep(0.03, 0.3, cav)) * (1 + 0.18 * sstep(0.03, 0.3, -cav)) for x in c)
    return c
M.finish(PAL, BONES, blend=12, joint=70, ao_reach=300, detail=detail); log('painted')
M.export(sys.argv[1] if len(sys.argv) > 1 else '/home/claude/dmh-web/public/beh_hive.json', {'eyes': [e[:3] for e in EYES], 'tendrils': TEN})
