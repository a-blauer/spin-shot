# The Graft Sisters (NOTES 240): Sister Bloom and Sister Wither, each one sculpted, painted, boned model.
# Bind pose: standing at the origin facing +z, arms hanging straight down from the shoulders at (+-235, 1170, 0).
# Bones (each Sister): base (the hem and roots stay planted), body, and upper arm / forearm each side.
import math, sys, os, random
sys.path.insert(0, os.path.dirname(__file__))
import bpy
from mathutils import Vector, Matrix
import bkit, rig
from rig import hexc, lerp, sstep, fbm, ridged, tube, ball, cone, strand, oball, membrane, helix

TAU = math.tau; BONES = ['base', 'body', 'armLa', 'armLb', 'armRa', 'armRb']; SH = 235; SHY = 1170; ELB = (10, -520, 40)
base_w = lambda p: (lambda t: {'body': t, 'base': 1 - t})(sstep(60, 620, p.y))
REST = (-0.5, 0.75, -0.5)                                     # the arms are sculpted held out and forward, elbows bent: x tilt, z spread, elbow bend
def arm_frames(e):
    A = Matrix.Translation((e * SH, SHY, 0)) @ Matrix.Rotation(REST[0], 4, 'X') @ Matrix.Rotation(e * REST[1], 4, 'Z')
    return A, A @ Matrix.Translation((e * ELB[0], ELB[1], ELB[2])) @ Matrix.Rotation(REST[2], 4, 'X')
def arm_w(e):
    a, b = ('armLa', 'armLb') if e < 0 else ('armRa', 'armRb'); Ai = arm_frames(e)[0].inverted()
    def w(p):
        d = -(Ai @ p).y
        if d < 50: return {'body': 0.5, a: 0.5}
        t = sstep(430, 610, d); return {a: 1 - t, b: t}
    return w
def place(ob, Mx): bkit.bake_world(ob); ob.data.transform(Mx); return ob
band = lambda c, c2, p, s, at=0.1, soft=0.06: lerp(c, c2, 0.34 * sstep(at - 0.3, at + 0.3, fbm(p, s * 1.6)))
def ridge(c, cav, dark=0.4, light=0.18): return tuple(min(1, x * (1 - dark * sstep(0.03, 0.3, cav)) * (1 + light * sstep(0.03, 0.3, -cav))) for x in c)
log = lambda m: print(m, flush=True)

def rosette(M, c, r, n, region, bone, cols=None, up=(0, 1, 0)):
    """a rose: petals spiralling out from a bud"""
    c = Vector(c); up = Vector(up).normalized(); u = up.cross(Vector((0, 0, 1)));
    if u.length < 0.1: u = up.cross(Vector((1, 0, 0)))
    u.normalize(); v = up.cross(u)
    M.add(ball(c + up * r * 0.25, (r * 0.3, r * 0.34, r * 0.3)), region, bone)
    for k in range(n):
        a = k * 2.399; q = (0.25 + 0.75 * k / n) * r; d = u * math.cos(a) + v * math.sin(a); t = up.cross(d)
        M.add(oball(c + d * q * 0.8 + up * (r * 0.3 - k / n * r * 0.22), t, (up + d * (0.3 + k / n * 0.9)).normalized(), d, (r * 0.42, r * 0.5, r * 0.11), e=0.9), region, bone)

# ============================================================== Sister Bloom
def bloom(out):
    M = rig.Model('bloom'); R = random.Random(2)
    ROSE, ROSE2, ROSEL, FLESH, LEAF, LEAF2, VINE, THORN, VEIL, LIP = [hexc(h) for h in (0xb02a3c, 0x7c1a2c, 0xe06a7c, 0xecc9bc, 0x2f5a34, 0x1f3f26, 0x3a4a26, 0xe8dcc0, 0xf4dfe2, 0x9a2034)]
    # the gown: a bell, and four tiers of heavy petals laid over it, flaring at the hem
    M.add(bkit.lathe([(0, 900), (150, 880), (250, 640), (380, 330), (520, 60), (500, 20), (0, 20)], seg=40), 'gown', base_w)
    # five tiers of petals, each a thin curled sheet of its own (not melted into the bell), the lowest sweeping out over the floor
    BELL = [(20, 520), (60, 520), (330, 380), (640, 250), (880, 150), (1000, 130)]
    def bell_r(y):
        for (y0, r0), (y1, r1) in zip(BELL, BELL[1:]):
            if y <= y1: return r0 + (r1 - r0) * max(0.0, (y - y0) / (y1 - y0))
        return 130
    def petal(a, y0, r0, L, w, flare, reg):
        d = Vector((math.cos(a), 0, math.sin(a))); tg = Vector((-d.z, 0, d.x)); rows = []; NV, NU = 9, 9
        for i in range(NV):
            v = i / (NV - 1); y = y0 - L * (0.94 * math.sin(min(1.0, v * 1.06) * math.pi / 2) - (0.1 * max(0.0, v - 0.82) / 0.18)); hw = w * (0.34 + 0.66 * math.sin(min(1.0, v * 0.8 + 0.14) * math.pi)) * (1 - 0.42 * max(0.0, v - 0.8) / 0.2)
            out_ = bell_r(y) - 14 + 46 * min(1.0, v * 3) + L * flare * v ** 2.6
            row = []
            for q in range(NU):
                u = q / (NU - 1) * 2 - 1; cup = (1 - u * u) * 34 * math.sin(v * math.pi) - abs(u) ** 3 * 22 * v; row.append(d * (out_ + cup) + tg * (u * hw) + Vector((0, y + 16 * u * u * v + (12 * math.cos(u * 7) * v ** 4), 0)))
            rows.append(row)
        M.add(bkit.smooth(membrane(rows, t=9)) if hasattr(bkit, 'smooth') else membrane(rows, t=9), reg, base_w, hard=True)
    for t in range(5):
        n = (13, 12, 10, 9, 7)[t]; y0 = (370, 520, 670, 800, 910)[t]; r0 = (330, 262, 200, 158, 128)[t]; L = (350, 345, 320, 280, 220)[t]
        for k in range(n):
            a = (k + 0.5 * (t % 2)) / n * TAU + t * 0.21 + R.uniform(-0.05, 0.05); petal(a, y0 + R.uniform(-14, 14), r0, L * R.uniform(0.94, 1.06), r0 * 3.3 / n * 1.55 + 40, 0.26 if t else 0.55, 'pt%d' % t)
    for k in range(9):
        a = k / 9 * TAU; M.add(tube([(math.cos(a) * 300, 40, math.sin(a) * 300), (math.cos(a) * 470, 22, math.sin(a) * 470), (math.cos(a + 0.4) * 660, 14, math.sin(a + 0.4) * 660)], [38, 30, 16]), 'vine', 'base')
    # bodice, laced with vine; a bud of light at the breast
    M.add(ball((0, 1010, 0), (176, 236, 132), e=0.92), 'flesh', 'body'); M.add(ball((0, 945, 4), (184, 150, 140), e=0.8), 'bodice', 'body')
    for s2 in (-1, 1): M.add(tube([(s2 * 40, 1205, 96), (s2 * 120, 1196, 70), (s2 * 190, 1180, 20)], [13, 14, 13]), 'flesh', 'body')   # collarbones
    for s in (-1, 1): M.add(tube([(s * 150, 900, 40), (-s * 40, 990, 150), (-s * 150, 1090, 60), (s * 30, 1150, -120), (s * 150, 900, 40)], [20] * 5), 'lace', 'body')
    M.add(ball((0, 1010, 132), (74, 84, 46)), 'bud', 'body')
    for s in (-1, 1):
        M.add(ball((s * SH, SHY, 0), (62, 62, 62)), 'leaf', 'body'); rosette(M, (s * SH, SHY + 30, 0), 135, 9, 'petal0', 'body', up=(s * 0.5, 1, 0.15))
    rosette(M, (190, 870, 115), 95, 7, 'petal1', 'body', up=(0.5, 0.3, 1))
    # neck, head, face
    M.add(tube([(0, 1215, 0), (0, 1330, 16), (0, 1410, 26)], [58, 46, 44]), 'flesh', 'body')
    H = Vector((0, 1500, 40))
    M.add(ball(H, (118, 150, 128)), 'flesh', 'body'); M.add(ball(H + Vector((0, -70, 40)), (92, 88, 92)), 'flesh', 'body')        # skull and the lower face
    M.add(ball(H + Vector((0, -128, 78)), (40, 34, 36)), 'flesh', 'body')                                                        # chin
    M.add(tube([H + Vector((0, 34, 120)), H + Vector((0, 4, 128)), H + Vector((0, -22, 133))], [6, 7.5, 9]), 'flesh', 'body')    # nose: a slim bridge and a small tip
    # the great rose she wears, a crown of thorns under it
    rosette(M, H + Vector((0, 120, -20)), 190, 15, 'petal0', 'body')
    ring = [H + Vector((math.cos(k / 16 * TAU) * 122, 86 + math.sin(k * 3 / 16 * TAU) * 6, math.sin(k / 16 * TAU) * 132)) for k in range(17)]
    M.add(tube(ring, [15] * 17, sub=1), 'vine', 'body')
    # arms: thick vine wound with leaf, an elbow knot, a hand of three long tendril fingers; held out and forward, clear of the gown
    for s in (-1, 1):
        A, B = arm_frames(s); w = arm_w(s); E = Vector((s * ELB[0], ELB[1], ELB[2])); Wr = Vector((-s * 10, -250, 50)); O = Vector((0, 0, 0)); add = lambda ob, reg, Mx, hard=False: M.add(place(ob, Mx), reg, w, hard=hard, prio=1)
        add(tube([O, Vector((s * 20, -260, 10)), E], [70, 64, 58]), 'vine', A)
        for k in range(2): add(tube(helix(O, E, 58, 1.2, k * math.pi, n=8), [22] * 9), 'leafv', A)
        add(ball(E, (78, 70, 78)), 'leaf', A)
        add(tube([O, Wr * 0.5, Wr], [58, 52, 46]), 'vine', B)
        for k in range(2): add(tube(helix(O, Wr, 48, 1.0, k * math.pi + 1, n=6), [19] * 7), 'leafv', B)
        add(ball(Wr + Vector((0, -50, 26)), (64, 76, 44)), 'vine', B)
        for f in (-1, 0, 1):
            add(tube([Wr + Vector((f * 26, -90, 36)), Wr + Vector((f * 66, -190, 96)), Wr + Vector((f * 104, -280, 176))], [34, 27, 19]), 'vine', B)
            add(cone(Wr + Vector((f * 100, -270, 168)), Wr + Vector((f * 124, -330, 240)), 17), 'thorn', B, hard=True)
        for k in range(2): rosette(M, A @ Vector((s * 44, -170 - k * 200, 40)), 62, 5, 'petal1', w, up=(s, 0.2, 0.4))
        for k in range(5): b = O.lerp(E, 0.2 + k * 0.17) + Vector((s * 52, 0, 0)); add(cone(b, b + Vector((s * 70, 18, (k % 2 - 0.5) * 60)), 14), 'thorn', A, hard=True)
        for k in range(3): b = O.lerp(Wr, 0.2 + k * 0.3) + Vector((s * 40, 0, 0)); add(cone(b, b + Vector((s * 60, 10, (k % 2 - 0.5) * 50)), 12), 'thorn', B, hard=True)
    M.fuse(voxel=8, smooth=3); log(f'bloom fused {len(M.body.data.vertices)}'); bkit.decimate(M.body, 220000)
    def sculpt(p, n):
        r = M.region(p)
        if r.startswith('petal'): return 5 * math.sin(p.y / 13 + p.x / 40) * sstep(0.2, 0.8, abs(n.y) + 0.3) + 4 * fbm(p, 50)   # veins
        if r in ('vine', 'leafv'): return 3.5 * fbm(p, 26)
        if r == 'gown': return 4 * fbm(p, 60)
        return None
    M.sculpt(sculpt); M.relax(1, 0.25); M.retopo(30000)
    # (NOTES 241) a proper mouth: a bowed upper lip, a fuller lower lip and the dark line between them, each laid on the
    # sculpted face at its real depth (found by casting a ray at it)
    from mathutils.bvhtree import BVHTree
    bme = M.body.data; bv = BVHTree.FromPolygons([v.co.copy() for v in bme.vertices], [tuple(p.vertices) for p in bme.polygons])
    def onface(x, y, lift=0.0):
        h = bv.ray_cast(Vector((x, H.y + y, H.z + 400)), Vector((0, 0, -1)), 600); return Vector((x, H.y + y, (h[0].z if h[0] is not None else H.z + 120) + lift))
    def lipmesh(pts, radii): ob = bkit.skin(pts, radii, sub=2); return bkit.decimate(ob, 260)
    M.add(lipmesh([onface(x, y, 1.5) for x, y in ((-34, -73), (-22, -69.5), (-9, -66.5), (0, -69), (9, -66.5), (22, -69.5), (34, -73))], [2.4, 5.2, 6.4, 5.4, 6.4, 5.2, 2.4]), 'lipline', 'body', hard=True)
    M.add(lipmesh([onface(x, y, 1.5) for x, y in ((-33, -75), (-20, -81), (-8, -84.5), (0, -85.5), (8, -84.5), (20, -81), (33, -75))], [2.4, 6.2, 8.2, 8.8, 8.2, 6.2, 2.4]), 'liplow', 'body', hard=True)
    M.add(strand([onface(x, y, 4.5) for x, y in ((-35, -74), (-18, -75.5), (0, -76.5), (18, -75.5), (35, -74))], 1.9, 1.9), 'lash', 'body', hard=True)
    # hard details: her closed eyes (a dark lash line each) and brows, drawn as fine strands so they stay crisp; thorns; the veil
    for s in (-1, 1):
        M.add(strand([H + Vector((s * 22, 14, 121)), H + Vector((s * 34, 6, 122)), H + Vector((s * 50, 3, 118)), H + Vector((s * 66, 7, 109)), H + Vector((s * 78, 16, 98))], 3.6, 2.4), 'lash', 'body', hard=True)
        for k in range(4): b = H + Vector((s * (36 + k * 12), 4 + abs(k - 1) * 1.5, 121 - k * 4.5)); M.add(cone(b, b + Vector((s * 3, -11, 6)), 1.8, seg=4), 'lash', 'body', hard=True)
        M.add(strand([H + Vector((s * 18, 44, 122)), H + Vector((s * 44, 52, 118)), H + Vector((s * 72, 46, 104)), H + Vector((s * 88, 36, 90))], 4.6, 2.2), 'brow', 'body', hard=True)
    for k in range(14):
        a = k / 14 * TAU + 0.2; c, sn = math.cos(a), math.sin(a); b = H + Vector((c * 122, 86, sn * 132)); M.add(cone(b, b + Vector((c * (50 + (k % 2) * 30), 34 + (k % 3) * 20, sn * (54 + (k % 2) * 30))), 11), 'thorn', 'body', hard=True)
    rows = []
    for v in range(7):
        row = []
        for u in range(15):
            a = math.pi + (u / 14 - 0.5) * 3.5; rr = 150 + v * 26 + 10 * math.sin(u * 2.1 + v); row.append((math.cos(a + math.pi / 2 * 0) * rr * 1.0 * math.sin(a) * 0 + math.sin(a) * rr, H.y + 110 - v * (95 + 12 * math.sin(u * 1.7)), H.z - 10 + math.cos(a) * rr * 0.92))
        rows.append(row)
    M.add(membrane(rows, t=10), 'veil', 'body', hard=True)
    def p_petal(k):
        def f(p, n): c = lerp(ROSE if k == 0 else ROSE2, ROSE2 if k == 0 else (0.3, 0.05, 0.1), sstep(0.3, -0.5, n.y)); return lerp(c, ROSEL, 0.42 * sstep(0.1, 0.9, (p.y % 1.0) * 0 + n.y))
        return f
    def p_flesh(p, n):
        c = lerp(FLESH, (0.86, 0.66, 0.6), sstep(1400, 1000, p.y) * 0.4)
        for s in (-1, 1): c = lerp(c, (0.95, 0.6, 0.62), sstep(46, 14, math.hypot(p.x - s * 66, p.y - (H.y - 34))) * (p.z > H.z + 30) * 0.7)     # a blush on each cheek
        return c
    def p_tier(t):
        y0 = (370, 520, 670, 800, 910)[t]; L = (350, 345, 320, 280, 220)[t]
        return lambda p, n: lerp(lerp((0.34, 0.04, 0.12), ROSE, sstep(0.1, 0.6, (y0 - p.y) / L)), ROSEL, 0.85 * sstep(0.72, 0.98, (y0 - p.y) / L))
    PAL = {**{'pt%d' % t: p_tier(t) for t in range(5)}, 'gown': lambda p, n: (0.3, 0.04, 0.1), 'petal0': p_petal(0), 'petal1': p_petal(1), 'vine': lambda p, n: band(VINE, LEAF2, p, 60), 'leafv': lambda p, n: LEAF, 'leaf': lambda p, n: LEAF,
           'flesh': p_flesh, 'bodice': lambda p, n: lerp(LEAF2, (0.07, 0.16, 0.1), sstep(0.3, -0.4, n.y)), 'lace': lambda p, n: (0.62, 0.74, 0.4), 'lipline': lambda p, n: LIP, 'liplow': lambda p, n: lerp(LIP, (0.82, 0.3, 0.36), sstep(0.2, 0.8, n.y) * 0.6), 'bud': lambda p, n: (1.0, 0.62, 0.7), 'lid': lambda p, n: (0.8, 0.6, 0.58), 'cheek': lambda p, n: (0.93, 0.62, 0.62), 'lip': lambda p, n: LIP,
           'lash': lambda p, n: (0.16, 0.05, 0.08), 'brow': lambda p, n: (0.36, 0.1, 0.14), 'thorn': lambda p, n: THORN, 'veil': lambda p, n: lerp(lerp((0.95, 0.95, 1.0), (0.78, 0.8, 0.92), sstep(0.3, 0.8, math.sin(p.x / 11))), ROSE2, sstep(1130, 1040, p.y) * 0.85)}
    def detail(p, n, r, c, ao, cav):
        if r.startswith('petal') or r in ('vine', 'leafv', 'gown'): c = ridge(c, cav, 0.45, 0.22)
        if r.startswith('petal'): c = lerp(c, ROSEL, sstep(0.12, 0.4, -cav) * 0.5)        # pale petal edges
        if r == 'flesh': c = lerp(c, p_flesh(p, n), 0.72)                                  # skin stays clean: only a breath of shadow
        return c
    M.finish(PAL, BONES, blend=6, joint=40, ao_reach=260, detail=detail); M.export(out, {'elbow': ELB, 'rest': REST, 'shoulder': [SH, SHY, 0], 'seed': [0, 1010, 150]})

# ============================================================== Sister Wither
def wither(out):
    M = rig.Model('wither'); R = random.Random(4)
    ASH, ASH2, ASHD, BONE, BONE2, TWIG, TWIG2, LACE, PIT = [hexc(h) for h in (0xb9b6b0, 0x8a8882, 0x4a4844, 0xe9e5da, 0xc4bfb0, 0x3a322c, 0x574a40, 0xdedcd6, 0x0c0a0c)]
    # the gown: six tiers of bracket fungus, each a shelf with a scalloped lip
    M.add(bkit.lathe([(0, 960), (130, 940), (210, 700), (330, 380), (470, 90), (450, 30), (0, 30)], seg=40), 'under', base_w)
    for t in range(6):
        r = 540 - t * 78; y = 95 + t * 150
        M.add(bkit.lathe([(r * 0.55, y + 115), (r * 0.98, y + 40), (r * 1.03, y + 4), (r * 0.9, y - 26), (r * 0.5, y - 6)], seg=40), 'shelf', base_w)
        n = 10 - t
        for k in range(n):
            a = k / n * TAU + t; M.add(oball((math.cos(a) * r * 0.98, y + 8, math.sin(a) * r * 0.98), (-math.sin(a), 0, math.cos(a)), (0, 1, 0), (math.cos(a), 0, math.sin(a)), (r * 0.36, 30, 78), e=0.9), 'shelf', base_w)
    for k in range(16):
        a = k / 16 * TAU; L = 80 + (k * 61) % 130; M.add(tube([(math.cos(a) * 535, 80, math.sin(a) * 535), (math.cos(a) * 545, 80 - L * 0.5, math.sin(a) * 545), (math.cos(a) * 530, 80 - L, math.sin(a) * 530)], [34, 26, 14]), 'rag', 'base')
    for k in range(9):
        a = k / 9 * TAU; M.add(tube([(math.cos(a) * 320, 30, math.sin(a) * 320), (math.cos(a) * 480, 18, math.sin(a) * 480), (math.cos(a - 0.4) * 650, 10, math.sin(a - 0.4) * 650)], [28, 22, 12]), 'twig', 'base')
    # the body: dry wood, ribs showing, a hollow where the ember sits
    M.add(ball((0, 1040, 0), (150, 240, 110), e=0.92), 'wood', 'body')
    for k in range(6):
        y = 930 + k * 48; w = 138 - abs(k - 2.5) * 10; M.add(tube([(-w, y + 16, 30), (-w * 0.6, y, 104), (0, y - 10, 122), (w * 0.6, y, 104), (w, y + 16, 30)], [13] * 5), 'rib', 'body')
    for k in range(7): M.add(ball((0, 900 + k * 46, -108), (28, 22, 24)), 'rib', 'body')
    for t in range(3):
        for k in range(10):
            a = k / 10 * TAU + t * 0.3; M.add(oball((math.cos(a) * (205 - t * 40), 1200 + t * 36, math.sin(a) * (165 - t * 34)), (-math.sin(a), 0, math.cos(a)), (0, 1, 0), (math.cos(a), 0, math.sin(a)), (62 - t * 9, 16, 74 - t * 10), e=0.9), 'lace', 'body')
    for s in (-1, 1): M.add(ball((s * SH, SHY, 0), (60, 56, 60)), 'wood', 'body')
    # neck and skull
    M.add(tube([(0, 1235, 0), (0, 1350, 14), (0, 1430, 22)], [40, 30, 30]), 'bone', 'body')
    for k in range(4): M.add(ball((0, 1270 + k * 44, 2 + k * 5), (40, 15, 40)), 'bone', 'body')
    H = Vector((0, 1516, 40))
    M.add(ball(H + Vector((0, 8, 0)), (114, 130, 132)), 'bone', 'body'); M.add(ball(H + Vector((0, -66, 36)), (78, 72, 80)), 'bone', 'body')
    M.add(ball(H + Vector((0, -150, 62)), (62, 30, 60), e=0.9), 'bone', 'body')                                                # the jaw, hanging a little open
    for s in (-1, 1):
        M.add(tube([H + Vector((s * 4, 44, 126)), H + Vector((s * 50, 60, 120)), H + Vector((s * 100, 30, 80))], [15, 17, 13]), 'bone', 'body')    # brow ridge
        M.add(tube([H + Vector((s * 108, -22, 50)), H + Vector((s * 90, -34, 96)), H + Vector((s * 52, -44, 114))], [14, 14, 11]), 'bone', 'body')  # cheekbone
        M.add(tube([H + Vector((s * 100, -30, 10)), H + Vector((s * 84, -100, 30)), H + Vector((s * 56, -150, 60))], [15, 14, 14]), 'bone', 'body') # the jaw's branch
    # crown of dead branches
    for k in range(9):
        a = -0.5 + k / 8 * (math.pi + 1); c, sn = math.cos(a), math.sin(a); L = 240 + (k * 97) % 220; b0 = H + Vector((c * 92, 96, -40 + sn * 20)); b1 = b0 + Vector((c * 130, L * 0.5, -30 + sn * 40)); b2 = b1 + Vector((c * 150, L * 0.42, sn * 70))
        M.add(tube([b0, b1, b2], [22, 15, 9]), 'twig', 'body'); b3 = b1 + Vector((c * 40, L * 0.5, -70)); M.add(tube([b1, b3], [12, 8]), 'twig', 'body')
        M.add(cone(b2, b2 + Vector((c * 26, 70, sn * 20)), 9), 'twigtip', 'body', hard=True); M.add(cone(b3, b3 + Vector((c * 40, 40, -20)), 8), 'twigtip', 'body', hard=True)
    # arms: pale dry branches, a knot at the elbow, five long twig fingers; held out and forward, clear of the gown
    for s in (-1, 1):
        A, B = arm_frames(s); w = arm_w(s); E = Vector((s * ELB[0], ELB[1], ELB[2])); Wr = Vector((-s * 10, -250, 50)); O = Vector((0, 0, 0)); add = lambda ob, reg, Mx, hard=False: M.add(place(ob, Mx), reg, w, hard=hard, prio=1)
        add(tube([O, Vector((s * 20, -260, 10)), E], [54, 46, 42]), 'limb', A); add(ball(E, (64, 58, 64)), 'knuckle', A); add(ball(Vector((s * 16, -250, 10)), (52, 40, 52)), 'limb', A)
        add(tube([O, Wr * 0.5, Wr], [42, 38, 34]), 'limb', B); add(ball(Wr + Vector((0, -30, 16)), (48, 52, 40)), 'knuckle', B)
        for f in range(5):
            o = (f - 2) * 0.4
            add(tube([Wr + Vector((math.sin(o) * 20, -50, 24)), Wr + Vector((math.sin(o) * 110, -190, 90)), Wr + Vector((math.sin(o) * 190, -320, 190))], [24, 19, 14]), 'limb', B)
            add(ball(Wr + Vector((math.sin(o) * 110, -190, 90)), (24, 24, 24)), 'knuckle', B)
            add(cone(Wr + Vector((math.sin(o) * 186, -312, 184)), Wr + Vector((math.sin(o) * 226, -380, 260)), 12), 'twigtip', B, hard=True)
    M.fuse(voxel=8, smooth=3); log(f'wither fused {len(M.body.data.vertices)}'); bkit.decimate(M.body, 220000)
    SOCK = [(-46, 16, 98), (46, 16, 98)]
    def sculpt(p, n):
        q = p - H
        for sx, sy, sz in SOCK:                                  # eye sockets
            d = ((q.x - sx) / 37) ** 2 + ((q.y - sy) / 31) ** 2
            if d < 1 and q.z > 60: return (p.x, p.y, p.z - 64 * (1 - d) ** 0.55)
        wn = 5 + (q.y + 62) * 0.55                                # the hole of the nose
        if -62 < q.y < -20 and abs(q.x) < wn and q.z > 100: return (p.x, p.y, p.z - 34 * (1 - abs(q.x) / wn) ** 0.5)
        if abs(q.y + 116) < 15 and abs(q.x) < 52 and q.z > 70: return (p.x, p.y, p.z - 30 * (1 - abs(q.y + 116) / 15))       # the mouth
        d = (p.x / 62) ** 2 + ((p.y - 1010) / 66) ** 2             # the hollow in the chest
        if d < 1 and p.z > 60: return (p.x, p.y, p.z - 52 * (1 - d) ** 0.5)
        r = M.region(p)
        if r == 'shelf': return 5 * math.sin(math.atan2(p.z, p.x) * 34) * (n.y < -0.2) + 5 * fbm(p, 50)                       # pores under, lumps on top
        if r in ('wood', 'twig'): return 5 * fbm((p.x, p.y * 0.25, p.z), 22)                                                  # grain
        return None
    M.sculpt(sculpt); M.relax(1, 0.25); M.retopo(30000)
    # (NOTES 241) teeth rooted in the bone: each one starts inside the edge of the jaw it belongs to, at the depth the
    # sculpted surface really is there (found by casting a ray at the face), so none hangs in the dark of the mouth
    from mathutils.bvhtree import BVHTree
    bme = M.body.data; bv = BVHTree.FromPolygons([v.co.copy() for v in bme.vertices], [tuple(p.vertices) for p in bme.polygons])
    def face_z(x, y):
        h = bv.ray_cast(Vector((x, y, H.z + 400)), Vector((0, 0, -1)), 600); return h[0].z if h[0] is not None else H.z + 110
    for k in range(-4, 5):
        x = k * 11.5
        zu = face_z(x, H.y - 97); M.add(cone(Vector((x, H.y - 92, zu - 7)), Vector((x, H.y - 121, zu - 3)), 7.5, seg=6), 'tooth', 'body', hard=True)        # upper: down from the upper edge
        zl = face_z(x * 0.94, H.y - 136); M.add(cone(Vector((x * 0.94, H.y - 141, zl - 7)), Vector((x * 0.94, H.y - 114, zl - 5)), 7, seg=6), 'tooth', 'body', hard=True)   # lower: up from the jaw
    web = []
    for v in range(8):
        row = []
        for u in range(15):
            a = math.pi + (u / 14 - 0.5) * 3.7; rr = 140 + v * 30 + 12 * math.sin(u * 2.3 + v); row.append((math.sin(a) * rr, H.y + 120 - v * (92 + 20 * math.sin(u * 1.3) + (v == 7) * 40 * math.sin(u * 3.1)), H.z - 14 + math.cos(a) * rr * 0.92))
        web.append(row)
    for u in range(0, 15, 2): M.add(strand([web[v][u] for v in range(8)], 5.5, 3.0), 'veil', 'body', hard=True)                       # a real cobweb: threads down and across, holes between
    for v in range(1, 8):
        M.add(strand([(web[v][u][0], web[v][u][1] - (14 if u % 2 else 0), web[v][u][2]) for u in range(15)], 4.0, 4.0), 'veil', 'body', hard=True)
    def p_shelf(p, n): return lerp(lerp(ASH2, ASHD, sstep(-0.2, 0.2, math.sin(math.atan2(p.z, p.x) * 34))), (0.85, 0.4, 0.12), 0.3) if n.y < -0.25 else lerp(band(ASH, ASH2, p, 70), LACE, sstep(0.6, 0.9, n.y) * 0.7)
    def p_bone(p, n):
        q = p - H; c = band(BONE, BONE2, p, 60, 0.2)
        for sx, sy, sz in SOCK: c = lerp(c, PIT, sstep(1.1, 0.85, math.sqrt(((q.x - sx) / 37) ** 2 + ((q.y - sy) / 31) ** 2)) * (q.z > 50))
        wn = 5 + (q.y + 62) * 0.55
        if -64 < q.y < -18 and q.z > 90: c = lerp(c, PIT, sstep(1.15, 0.8, abs(q.x) / max(1, wn)))
        if abs(q.y + 116) < 14 and abs(q.x) < 54 and q.z > 60: c = lerp(c, PIT, 0.92)
        if abs(q.x - 6 - 10 * math.sin(q.y / 14)) < 2.6 and 48 < q.y < 118 and q.z > 40: c = PIT       # a crack down the forehead
        return c
    def p_wood(p, n):
        c = lerp(TWIG, TWIG2, sstep(-0.2, 0.3, fbm((p.x, p.y * 0.2, p.z), 18)))
        d = (p.x / 62) ** 2 + ((p.y - 1010) / 66) ** 2
        return lerp(c, (0.9, 0.45, 0.12), sstep(1.0, 0.3, d) * (p.z > 30) * 0.8)                       # the hollow, lit by the ember
    PAL = {'under': lambda p, n: ASHD, 'shelf': p_shelf, 'rag': lambda p, n: lerp(ASH2, ASHD, sstep(80, -40, p.y)), 'twig': lambda p, n: lerp(TWIG, TWIG2, sstep(-0.2, 0.3, fbm((p.x, p.y * 0.2, p.z), 18))), 'twigtip': lambda p, n: BONE2, 'limb': lambda p, n: lerp(BONE2, TWIG2, sstep(0.0, 0.5, fbm((p.x, p.y * 0.3, p.z), 22))), 'knuckle': lambda p, n: BONE,
           'wood': p_wood, 'rib': lambda p, n: BONE2, 'lace': lambda p, n: lerp(LACE, ASH2, sstep(0.2, -0.4, n.y)), 'bone': p_bone, 'tooth': lambda p, n: (0.96, 0.94, 0.88),
           'veil': lambda p, n: lerp(lerp(LACE, ASH2, sstep(0.5, 0.75, math.sin(p.x / 8))), ASHD, sstep(0.38, 0.5, fbm(p, 55)) * 0.8)}
    def detail(p, n, r, c, ao, cav): return ridge(c, cav, 0.45, 0.2) if r in ('shelf', 'twig', 'wood', 'bone', 'lace', 'rib', 'limb') else c
    M.finish(PAL, BONES, blend=6, joint=40, ao_reach=260, detail=detail); M.export(out, {'elbow': ELB, 'rest': REST, 'shoulder': [SH, SHY, 0], 'seed': [0, 1010, 150], 'eyes': [[-46, 1532, 150], [46, 1532, 150]]})

which = sys.argv[1] if len(sys.argv) > 1 else 'both'
if which in ('bloom', 'both'): bloom('/home/claude/dmh-web/public/beh_bloom.json')
if which in ('wither', 'both'): wither('/home/claude/dmh-web/public/beh_wither.json')
