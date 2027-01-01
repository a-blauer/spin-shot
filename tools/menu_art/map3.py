# (NOTES 605) the third board: Gravemoor, where the sun has not come up for weeks (chapter 8, levels 36 to 40). A moor under the moon, a tarn, dead trees, fences; the lights of the last village in front. Writes the picture and where each level's pin goes (map3.json).   map3.py OUT.png [RW SPP in the environment]
import sys, os; HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE); from kit import *; import json
OUT = sys.argv[1]; reset(); world('#5a6c88', 0.74); R = random.Random(8)
T = math.radians(50); K = 1 / math.sin(T); W, H = 16.0, 9.0
L = {36: (2.75, 1.75), 37: (8.55, 1.75), 38: (13.45, 3.15), 39: (8.35, 4.85), 40: (13.0, 6.75)}; HAVE = [int(q) for q in os.environ.get('HAVE', '36').split(',')]
P = {n: np.array([x, y * K]) for n, (x, y) in L.items()}
def cr(p0, p1, p2, p3, t): return 0.5 * ((2 * p1) + (-p0 + p2) * t + (2 * p0 - 5 * p1 + 4 * p2 - p3) * t * t + (-p0 + 3 * p1 - 3 * p2 + p3) * t ** 3)
def curve(A, n=20): A = [np.array([a, b * K]) for a, b in A]; A = [2 * A[0] - A[1]] + A + [2 * A[-1] - A[-2]]; return np.array([cr(*A[i:i + 4], t) for i in range(len(A) - 3) for t in np.linspace(0, 1, n, endpoint=False)] + [A[-2]])
ROAD = [(-.4, .62), (1.4, .60), (3.0, .70), (5.3, 1.05), (7.0, .62), (9.0, .66), (11.3, .80), (13.1, 1.55), (14.9, 2.05), (15.2, 3.2), (14.7, 4.45), (12.3, 4.35), (10.3, 3.55), (8.2, 3.65), (6.6, 4.2), (6.35, 5.6), (7.6, 6.75), (10.2, 6.35), (12.9, 5.25)]
road = curve(ROAD); TARN = (3.1, 5.55, 1.75, .92)
nx, ny = 480, 370; X, Y = np.meshgrid(np.linspace(0, W, nx), np.linspace(0, H * K, ny)); G = np.stack([X.ravel(), Y.ravel()], 1); U = Y / K
def dist(A): d = np.full(len(G), 1e9); [np.minimum(d, np.hypot(G[:, 0] - a[0], G[:, 1] - a[1]), out=d) for a in A]; return d.reshape(ny, nx)
def noise(f, s): r = np.random.RandomState(s); return sum(np.sin(X * f * a + p) * np.sin(Y * f * b + q) for a, b, p, q in r.uniform(0.6, 1.5, (5, 4)) * np.array([1, 1, 4, 4])) / 5
sst = lambda a, b, v: (lambda t: t * t * (3 - 2 * t))(np.clip((v - a) / (b - a), 0, 1))
dr = dist(road); lvl = np.array([P[n] for n in P]); near = np.min([np.hypot((X - p[0]) / 1.35, Y - p[1]) for p in lvl], 0)
# the tarn: how far out of it, along its bent shore
ang = np.arctan2(U - TARN[1], X - TARN[0]); off = np.hypot((X - TARN[0]) / TARN[2], (U - TARN[1]) / TARN[3]) - (1 + .10 * np.sin(ang * 3 + .6) + .06 * np.sin(ang * 5 + 2)); off = off * 1.05
hill = np.clip((near - 1.05) / 0.9, 0, 1) * np.clip((dr - 0.35) / 0.6, 0, 1) * sst(.15, .8, off)
Z = .34 + .05 * noise(1.1, 3) + .025 * noise(2.6, 5) + hill * .42 * (.55 + .75 * noise(1.7, 29)); Z = Z * sst(-.08, .30, off) - .10 * (1 - sst(-.10, .18, off)); Z -= .05 * sst(.34, .18, dr); rim = np.minimum(np.minimum(X, W - X), np.minimum(U, H - U)); Z = Z - (Z - .07) * (1 - sst(.0, .55, rim))
C = np.array(srgb('#56685a'))[None, None] * (1 + 0.16 * noise(1.7, 11) + 0.09 * noise(5, 13))[..., None]
def over(col, w): global C; w = np.clip(w, 0, 1)[..., None]; C = C * (1 - w) + np.array(srgb(col)) * w
over('#3f5258', hill * .9 + .25 * noise(2.4, 21)); over('#6f6a4e', sst(.30, -.25, noise(1.3, 31)) * .45 * (1 - np.clip(hill, 0, 1))); over('#9a8a78', (0.20 - dr) / 0.05); over('#7c6f63', (0.10 - dr) / 0.10 * .5)
over('#4a4438', sst(.30, .08, off)); over('#2f5866', sst(.04, -.10, off)); over('#1f4356', sst(-.15, -.6, off))
def zat(x, y): j = min(nx - 1, max(0, int(round(x / W * (nx - 1))))); i = min(ny - 1, max(0, int(round(y / (H * K) * (ny - 1))))); return float(Z[i, j])
def grid(Zg, Cg, mat, name):
    me = bpy.data.meshes.new(name); V = np.stack([X.ravel(), Y.ravel(), Zg.ravel()], 1); i = np.arange((ny - 1) * nx).reshape(ny - 1, nx)[:, :-1].ravel(); F = np.stack([i, i + 1, i + nx + 1, i + nx], 1); me.vertices.add(len(V)); me.vertices.foreach_set('co', V.ravel().astype('f4')); me.loops.add(F.size); me.loops.foreach_set('vertex_index', F.ravel().astype('i4')); me.polygons.add(len(F)); me.polygons.foreach_set('loop_start', np.arange(0, F.size, 4, dtype='i4')); me.polygons.foreach_set('loop_total', np.full(len(F), 4, dtype='i4')); me.polygons.foreach_set('use_smooth', np.ones(len(F), dtype=bool))
    ca = me.color_attributes.new('Col', 'FLOAT_COLOR', 'POINT'); ca.data.foreach_set('color', np.concatenate([np.clip(Cg, 0, 1).reshape(-1, 3), np.ones((len(V), 1))], 1).astype('f4').ravel()); me.update(calc_edges=True); me.materials.append(mat); return link(bpy.data.objects.new(name, me))
grid(Z, C, vmat(0.9), 'land')
# the water, black and still, with the moon in it
wm = cmat('#8fc4d8', 0.06, alpha=.22); box(TARN[0], TARN[1] * K, .035, TARN[2] * 2.5, TARN[3] * K * 2.5, 0.006, wm, 0)
def emat(col, k): m = bpy.data.materials.new('glow'); m.use_nodes = True; b = m.node_tree.nodes['Principled BSDF']; b.inputs['Base Color'].default_value = (*srgb(col), 1); b.inputs['Emission Color'].default_value = (*srgb(col), 1); b.inputs['Emission Strength'].default_value = k; return m
mo = emat('#fdf3cf', 1.15); mx, mu = TARN[0] + .42, TARN[1] + .12; ball(mx, mu * K, .05, .34, mo, (1, 1 / math.sin(T) * .98, .02), 48)
for i, (dx, du, l) in enumerate([(-.10, -.46, .42), (.14, -.55, .30), (-.02, -.64, .22), (.08, -.72, .12)]): box(mx + dx, (mu + du) * K, .05, l / 1.6, .014, .004, mo, .002)
# the board's sides, its frame, and the table it stands on (as map.py)
E = cmat('#4a3422', 0.95, bump=0.5, scale=6); box(W / 2, H * K / 2, -0.62, W, H * K, 0.6, E, 0.02); FW = wood(0x7a4a26, 0x4a2a14, 0x9a6536); FY = wood(0x7a4a26, 0x4a2a14, 0x9a6536, along='Y')
box(W / 2, -0.17, -0.3, W + 0.7, 0.34, 0.95, FW, 0.06); box(W / 2, H * K + 0.17, -0.2, W + 0.7, 0.34, 1.15, FW, 0.06)
for x in (-0.17, W + 0.17): box(x, H * K / 2, -0.2, 0.34, H * K + 0.1, 1.13, FY, 0.06)
have = lambda n: os.path.exists(f'{HERE}/ply/{n}.ply')
def at(nm, x, u, rot=0, s=.1, h=None, dz=0, sat=1.05, val=1.0, em=0):
    if not have(nm): print('missing', nm); return
    y = u * K; put(nm, (x, y, zat(min(W, max(0, x)), y) - .02 + dz), rot, s=s, h=h, mat=vmat(.6, em, True, sat, val))
def lamp(x, u, z, col='#ffb45a', e=22, r=.08):      # a small warm light in the picture
    li = bpy.data.lights.new('l', 'POINT'); li.energy = e; li.color = srgb(col); li.shadow_soft_size = r; o = bpy.data.objects.new('l', li); o.location = (x, u * K, zat(x, u * K) + z); link(o)
# ---- Lantern Hollow: its fire, its houses, the churchyard beside it, and who has got up there
x, u = L[36]; s = .098; ox, ou = x - .72, u + .02
if 36 in HAVE:
    at('mg_hollow', ox, ou, 180, s, sat=.98, val=1.10); q = lambda a, b: (ox - a * s / 100, ou + b * s / 100 / K)
    fx, fu = q(0, -330); lamp(fx, fu, .32, '#ff9c40', 34, .12); [lamp(*q(a, b), z, c, e) for a, b, z, c, e in ((760, -200, .36, '#ffb45a', 12), (-600, 200, .36, '#ffb45a', 12), (560, -760, .34, '#ffb45a', 9), (-330, -760, .34, '#ffb45a', 9), (-2520, -40, .50, '#ffc070', 13), (-1790, -480, .30, '#58f0a0', 11), (-3350, 360, .30, '#58f0a0', 11), (-2860, 760, .42, '#ffd090', 10))]
    for nm, a, b, r_, h in (('f_RatGrave', -2030, -500, 10, .20), ('f_RatWalk', -2250, -610, 40, .20), ('f_RatHit', -2700, -600, -20, .20), ('f_RatWalk', -3060, -420, 30, .20), ('f_Guard', -2950, 120, 20, .26), ('f_Hound', -2120, -980, 70, .15), ('f_Pall', -3260, -140, -30, .38), ('f_Mourner', -2040, 250, 20, .27), ('f_RatWalk', -1900, -760, 60, .20)): at(nm, *q(a, b), r_, h=h, dz=.02 if nm != 'f_Mourner' else .10)
# ---- Thirteen O'Clock: the tower, its square, and who rides there; its dial shines green
x, u = L[37]; s = .076; cx7, cu7 = x, u + .06
if 37 in HAVE:
    at('mg_clock', cx7, cu7, 180, s, sat=1.0, val=1.16); q = lambda a, b: (cx7 - a * s / 100, cu7 + b * s / 100 / K); zz = lambda a, b: zat(*(lambda p: (p[0], p[1] * K))(q(a, b)))
    gx, gu = q(0, 1180 - 414 * .74); lamp(gx, gu - .17, 1.02, '#7affc0', 12, .10)
    for a, b, z, c, e in ((0, -700, .60, '#9fd8d0', 5), (820, -1120, .22, '#ffb45a', 9), (-760, -1150, .22, '#ffb45a', 9), (-1500, -640, .36, '#ffc060', 10), (1560, -930, .26, '#ffc46a', 9), (1150, -330, .36, '#58f0a0', 4), (-1140, -330, .36, '#58f0a0', 4), (0, 560, .16, '#58f0a0', 5)): lamp(*q(a, b), z, c, e)
    at('f_Ride13', *q(60, -330), 222, h=.66, sat=1.1, val=1.35)
    for nm, a, b, r_, h in (('f_RatWalk', -420, -900, 20, .17), ('f_RatHit', 330, -930, -20, .17), ('f_RatWalk', -1080, -1180, 40, .17), ('f_Guard', 1180, -1260, -14, .22), ('f_RatWalk', 560, -560, 200, .17), ('f_Hound', -560, -560, 130, .12)): at(nm, *q(a, b), r_, h=h)
# ---- The Other Side: the manor by two lights, in ruins under the moon and lit for the ball in the snow, and who dances in front of it
x, u = L[38]; s = .068; cx8, cu8 = x, u + .02
if 38 in HAVE:
    at('mg_manor', cx8, cu8, 180, s, sat=1.02, val=1.12, dz=.035); q = lambda a, b: (cx8 - a * s / 100, cu8 + b * s / 100 / K)
    for a, b, z, c, e in ((-950, 60, .62, '#ffb45a', 15), (-1500, 80, .62, '#ffb45a', 12), (0, -40, .46, '#ffb45a', 12), (-640, -380, .30, '#ffc46a', 6), (-640, -1180, .30, '#ffc46a', 6), (0, -1060, .42, '#a8e4ff', 5), (1100, 60, .9, '#7ea0e0', 6)): lamp(*q(a, b), z, c, e)
    for nm, a, b, r_, h, em in (('f_Belle', -830, -760, 70, .27, .10), ('f_Beau', -965, -800, -110, .27, .10), ('f_Belle2', -1500, -900, 150, .27, .10), ('f_Beau', -1455, -1030, -30, .27, .10), ('f_Duchess', -1110, -1190, 24, .38, .10), ('f_Footman', -800, -1330, 14, .28, .10), ('f_RatWalk', 560, -1040, 10, .24, 0), ('f_RatHit', 1010, -820, -24, .24, 0), ('f_RatWalk', 1290, -1180, 34, .24, 0), ('f_Guard', 700, -540, -12, .30, 0), ('f_RatGrave', 1560, -700, 20, .24, 0)): at(nm, *q(a, b), r_, h=h, em=em, dz=.035)
# ---- The Candle Cathedral: the church on its hill, the stair of organ keys up to it, and he who keeps it at his door
x, u = L[39]; s = .078; cx9, cu9 = x, u + .06
if 39 in HAVE:
    at('mg_cath', cx9, cu9, 180, s, sat=1.02, val=1.14); q = lambda a, b: (cx9 - a * s / 100, cu9 + b * s / 100 / K); up = lambda b: (.195 if b > -50 else .195 * max(0, (b + 1200) / 1150))
    for a, b, z, c, e in ((0, -60, .50, '#ffb060', 8), (-900, 60, .50, '#ffa850', 5), (900, 60, .50, '#ffa850', 5), (-740, -420, .36, '#ffa850', 5), (740, -420, .36, '#ffa850', 5), (-780, -1020, .22, '#ffa850', 5), (780, -1020, .22, '#ffa850', 5), (1300, 1500, .6, '#ff9a4a', 7), (-1300, 1500, .6, '#ff9a4a', 7)): lamp(*q(a, b), z, c, e)
    at('f_Tallow', *q(0, -30), 0, h=.52, dz=.20, sat=1.1, val=1.1, em=.08)
    for nm, a, b, r_, h in (('f_Choir', -560, -60, 24, .27), ('f_Choir', -400, -130, 12, .27), ('f_Choir', 400, -130, -12, .27), ('f_Choir', 560, -60, -24, .27), ('f_Garg', -1120, -420, 30, .30), ('f_Garg', 1130, -380, -30, .30), ('f_WaxRun', -260, -640, 6, .15), ('f_WaxHit', 160, -780, -12, .15), ('f_WaxRun', 380, -520, 16, .15), ('f_WaxRun', -60, -1000, 0, .15)): at(nm, *q(a, b), r_, h=h, dz=up(b) + .01, em=.05)
# ---- the Giant's Grave: the hill with the ring on it, and who has sat up in it (marply.py); those who woke him run for it
if 40 in HAVE:
    s = .046; cx0, cu0 = L[40][0] + .05, L[40][1] - .16; z0 = .62; q = lambda a, b: (cx0 - a * s / 100, cu0 + b * s / 100 / K); M0 = vmat(.6, 0, True, .92, .78); BIG, PI_ = 1.45, math.radians(36)
    put('mg_barrow', (cx0, cu0 * K, z0), 180, s=s, mat=M0, base=False); put('f_Marrow', (cx0, cu0 * K, z0), 180, s=s, mat=vmat(.6, .05, True, 1.0, 1.15), base=False); hy, hz = 3010 + 905 * BIG * math.sin(PI_), 460 + 905 * BIG * math.cos(PI_); X_, U_ = q(0, hy); put('mg_crown', (X_, U_ * K, z0 + hz * s / 100), 186, s=s * 2.45 * BIG, tilt=(math.degrees(PI_), 0), mat=vmat(.4, .05, True, 1.1, 1.15), base=False)
    for ex, ey, ez in json.load(open(HERE + '/ply/f_Marrow_eyes.json')): X_, U_ = q(ex, ez); ball(X_, U_ * K, z0 + ey * s / 100, .050, emat('#58ff90', 7)); o_ = (X_, U_ * K - .10, z0 + ey * s / 100); li = bpy.data.lights.new('l', 'POINT'); li.energy = .9; li.color = srgb('#58ff90'); li.shadow_soft_size = .05; lo = bpy.data.objects.new('l', li); lo.location = o_; link(lo)
    for a, b, r_ in ((500, 900, -24), (150, 300, 8), (-420, 650, 26), (-900, 100, 40), (820, 150, -38)): X_, U_ = q(a, b); put('f_CanWalk', (X_, U_ * K, z0), r_, h=.15, mat=vmat(.6, .04, True, 1.05, 1.1)); li = bpy.data.lights.new('l', 'POINT'); li.energy = 1.5; li.color = srgb('#ffb050'); li.shadow_soft_size = .03; lo = bpy.data.objects.new('l', li); lo.location = (X_, U_ * K, z0 + .19); link(lo)
    for d_ in range(84, 284, 20): a_ = math.radians(d_); X_, U_ = q(2150 * math.sin(a_), -110 + 2300 * math.cos(a_)); li = bpy.data.lights.new('l', 'POINT'); li.energy = .55; li.color = srgb('#ffb050'); li.shadow_soft_size = .04; lo = bpy.data.objects.new('l', li); lo.location = (X_, U_ * K, z0 + .10); link(lo)
# ---- the procession on the road, with the crown: two by two, a light on every head
def walk(t0, step, names):
    d = np.cumsum([0] + [float(np.hypot(*(road[i + 1] - road[i]))) for i in range(len(road) - 1)])
    for i, (nm, side, h) in enumerate(names):
        t = t0 - step * i; j = int(np.searchsorted(d, t)); j = min(len(road) - 2, max(1, j)); a = road[j + 1] - road[j - 1]; a = a / np.hypot(*a); p = road[j] + np.array([-a[1], a[0]]) * side; rot = math.degrees(math.atan2(a[1], a[0])) + 90
        at(nm, p[0], p[1] / K, rot, h=h); lamp(p[0], p[1] / K, h * 1.05, '#ffb050', 1.3, .02)
walk(7.9, .17, [(('f_CanWalk'), .065 * (1 if i % 2 else -1), .20) for i in range(6)] ); d_ = np.cumsum([0] + [float(np.hypot(*(road[i + 1] - road[i]))) for i in range(len(road) - 1)]); j = int(np.searchsorted(d_, 6.62)); a = road[j + 1] - road[j - 1]; a = a / np.hypot(*a); rb = math.degrees(math.atan2(a[1], a[0])) - 90
put('mg_bier', (road[j][0], road[j][1], zat(*road[j]) + .19), rb, s=.062, mat=vmat(.5, 0, True, 1.15, 1.1)); [at('f_CanWalk', *(lambda p: (p[0], p[1] / K))(road[j] + a * e * .17 + np.array([-a[1], a[0]]) * f * .068), rb + 180, h=.19) for e in (-1, 1) for f in (-1, 1)]; walk(6.3, .17, [(('f_CanWalk'), .065 * (1 if i % 2 else -1), .20) for i in range(8)])
# ---- the moor
KEEP = [(L[36][0] + .05, L[36][1] + .15, 2.75, 1.45)] + [(L[n][0], L[n][1] + (.1 if n != 39 else -.45), 1.6 if n != 39 else 1.45, 1.2 if n != 39 else 1.7) for n in L if n in HAVE and n not in (36, 40)] + ([(L[40][0] + .05, L[40][1] + .25, 2.2, 1.8), (L[40][0] + .05, L[40][1] - .75, 1.9, 1.0)] if 40 in HAVE else []); placed = []
def sow(names, h0, n, far=.24, lev=.95, shore=.16, umax=8.8, el=0, **kw):
    c = 0
    for _ in range(n * 40):
        if c >= n: break
        x, y = R.uniform(.15, W - .15), R.uniform(.1, umax * K); i, j = int(y / (H * K) * (ny - 1)), int(x / W * (nx - 1))
        if any(abs(x - q[0]) < q[2] and -.75 < y / K - q[1] < q[3] for q in KEEP) or dr[i, j] < .28 or off[i, j] < shore or any(math.hypot((x - L[m][0]) / 1.4, y - L[m][1] * K - .25) < lev for m in L) or any((x - q[0]) ** 2 + (y - q[1]) ** 2 < far ** 2 for q in placed): continue
        placed.append((x, y)); c += 1; at(R.choice(names), x, y / K, R.uniform(0, 360), h=R.uniform(*h0), em=el, **kw)
for x, u, r_, k in [(.55, 3.35, 0, 0), (1.55, 3.75, 40, 1), (5.35, 3.0, 80, 1), (5.2, 6.6, 10, 0), (.7, 7.1, 200, 1), (10.9, 2.6, 30, 0), (11.0, 5.3, 300, 1), (15.2, 5.35, 90, 0), (9.9, 7.6, 30, 1), (4.3, 7.75, 120, 0), (15.35, .75, 60, 1)]: at('mg_tree%d' % k, x, u, r_, h=R.uniform(.95, 1.25)); placed.append((x, u * K))
for nm, x, u, r_, s_ in [('mg_rail', 6.2, 2.35, 12, .08), ('mg_rail', 7.35, 7.55, -8, .08), ('mg_pale', 4.85, .42, 20, .085), ('mg_pale', 11.9, .42, 8, .085), ('mg_graves', 10.55 if 40 in HAVE else 11.3, 8.15 if 40 in HAVE else 7.9, 6, .085), ('mg_graves', 6.0, 7.75, -10, .08), ('mg_graves', .95, 4.45, 14, .07), ('mg_scare', 11.15, 1.75, 20, .09), ('mg_scare', 5.05, 4.55, -20, .085)]: at(nm, x, u, r_, s_); placed.append((x, u * K))
for x, u in [(4.3, 1.0), (12.5, 2.05), (9.6, 3.2), (6.0, 5.05), (10.7 if 40 in HAVE else 11.4, 6.0 if 40 in HAVE else 6.55)]: at('mg_soul', x, u, 20 if x < 8 else 200, .085, em=.0); lamp(x + .07 * (1 if x < 8 else -1), u, .27, '#58f0a0', 5, .03); placed.append((x, u * K))
sow(['mg_tree0', 'mg_tree1', 'mg_tree2'], (.42, .80), 62, .40, 1.05); sow(['mr_boul', 'mr_boul2'], (.10, .24), 40, .24, sat=.16, val=.46); sow(['mg_pump', 'mg_pump2'], (.11, .15), 22, .30); sow(['mg_tuft', 'mg_tuft', 'mg_shr'], (.07, .13), 260, .13, .8, .05)
def veil(x, u, r, a, h=.10):
    m = bpy.data.materials.new('veil'); m.use_nodes = True; t = m.node_tree; N = t.nodes; N.clear(); o = N.new('ShaderNodeOutputMaterial'); mx = N.new('ShaderNodeMixShader'); tr = N.new('ShaderNodeBsdfTransparent'); em = N.new('ShaderNodeEmission'); em.inputs[0].default_value = (*srgb('#9fbccb'), 1); em.inputs[1].default_value = .55; tc = N.new('ShaderNodeTexCoord'); gr = N.new('ShaderNodeTexGradient'); gr.gradient_type = 'SPHERICAL'; no = N.new('ShaderNodeTexNoise'); no.inputs['Scale'].default_value = 2.6; no.inputs['Detail'].default_value = 3; mp = N.new('ShaderNodeMapping'); mp.inputs['Location'].default_value = (x, u, 0); ma = N.new('ShaderNodeMath'); ma.operation = 'MULTIPLY'; rm = N.new('ShaderNodeMapRange'); rm.inputs[1].default_value = .40; rm.inputs[2].default_value = .72; mb = N.new('ShaderNodeMath'); mb.operation = 'MULTIPLY'; mb.inputs[1].default_value = a
    t.links.new(tc.outputs['Object'], gr.inputs[0]); t.links.new(tc.outputs['Object'], mp.inputs[0]); t.links.new(mp.outputs[0], no.inputs['Vector']); t.links.new(no.outputs[0], rm.inputs[0]); t.links.new(gr.outputs[1], ma.inputs[0]); t.links.new(rm.outputs[0], ma.inputs[1]); t.links.new(ma.outputs[0], mb.inputs[0]); t.links.new(mb.outputs[0], mx.inputs[0]); t.links.new(tr.outputs[0], mx.inputs[1]); t.links.new(em.outputs[0], mx.inputs[2]); t.links.new(mx.outputs[0], o.inputs[0])
    me = bpy.data.meshes.new('veil'); me.from_pydata([(-1, -1, 0), (1, -1, 0), (1, 1, 0), (-1, 1, 0)], [], [(0, 1, 2, 3)]); me.materials.append(m); ob = link(bpy.data.objects.new('veil', me)); ob.scale = (r, r * .62, 1); ob.location = (x, u * K, zat(x, u * K) + h); ob.visible_shadow = False
for x, u, r, a in [(2.2, 5.1, 1.7, .55), (4.3, 5.9, 1.4, .45), (6.1, 2.9, 1.5, .42), (9.0, 2.7, 1.9, .40), (12.9, 2.5, 1.7, .42), (8.6, 5.5, 1.9, .45), (13.6, 6.2, 1.9, .42), (11.0, 4.9, 1.3, .36), (1.1, 7.6, 1.7, .40), (10.6, 7.7, 1.9, .40), (14.9, 4.3, 1.2, .36)]: veil(x, u, r, a)
# ---- the moon from behind on the left, a little warmth from the front; what is left of the light in the sky
sun((-34, -30, 40), 2.9, '#b4cdf6', 4); area((-4, 20, 13), (7, 6, 0), 11, 1000, '#7fa4e0'); area((20, -6, 12), (9, 3, 0), 9, 420, '#ffb478'); area((8, -8, 14), (8, 5, 0), 12, 520, '#9fb8dc')
cx, cy = W / 2, H * K / 2; D = 30; cy += 0.16; cam = camera((cx, cy - math.cos(T) * D, math.sin(T) * D), (cx, cy, 0), ortho=W + 1.2)
bpy.context.scene.render.resolution_x, bpy.context.scene.render.resolution_y = 1920, 1080; bpy.context.view_layer.update()
json.dump({n: [round(q * 100, 2) for q in project((P[n][0], P[n][1] - 0.72, zat(P[n][0], P[n][1] - .72)))] for n in P}, open(HERE + '/map3.json', 'w'))
if os.environ.get('CROP'):      # only a part of it, to look at: CROP=x0,x1,y0,y1 (0..1, y from below)
    r_ = bpy.context.scene.render; r_.border_min_x, r_.border_max_x, r_.border_min_y, r_.border_max_y = map(float, os.environ['CROP'].split(',')); r_.use_border = r_.use_crop_to_border = True
RW = int(os.environ.get('RW', 1920)); render(OUT, RW, RW * 9 // 16, int(os.environ.get('SPP', 40)), expo=0.55, look='Base Contrast'); print('wrote', OUT)
