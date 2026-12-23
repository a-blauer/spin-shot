# (NOTES 401) the level map: the whole valley as a model on Old Brannock's table. Writes the picture and where each level's pin goes (map.json).
import sys; sys.path.insert(0, '/home/claude/dmh-web/tools/menu_art'); from kit import *; import json
OUT = sys.argv[1]; reset(); world('#a08c78', 0.8); R = random.Random(7)
T = math.radians(50); K = 1 / math.sin(T); W, H = 16.0, 9.0   # picture units across and up; world y = up * K
L = {1: (1.55, 1.35), 2: (3.75, 1.75), 3: (5.95, 1.2), 4: (8.2, 1.75), 5: (10.5, 1.3), 6: (12.75, 1.6), 7: (14.55, 2.85), 8: (12.55, 3.55), 9: (10.35, 3.25), 10: (8.05, 3.65), 11: (5.8, 3.2), 12: (3.55, 3.65), 13: (1.4, 3.2), 14: (1.45, 5.15), 15: (3.5, 5.5), 16: (5.6, 5.05), 17: (7.75, 5.5), 18: (9.9, 5.05), 19: (12.0, 5.4), 20: (14.35, 4.85), 21: (14.6, 6.75), 22: (12.4, 7.25), 23: (10.15, 6.9), 24: (7.9, 7.3)}
REG = [(1, 4, '#7fae3e', 0), (5, 9, '#4d7f38', 1), (10, 14, '#b08a50', 2), (15, 19, '#8a8478', 3), (20, 24, '#5f6a4c', 4)]
P = {n: np.array([x, y * K]) for n, (x, y) in L.items()}
# ---- the road through every level, in order, as a smooth line
def cr(p0, p1, p2, p3, t): return 0.5 * ((2 * p1) + (-p0 + p2) * t + (2 * p0 - 5 * p1 + 4 * p2 - p3) * t * t + (-p0 + 3 * p1 - 3 * p2 + p3) * t ** 3)
pts = [P[n] + np.array([0, -0.55]) for n in range(1, 25)]; ex = [pts[0] - np.array([1.8, 0.2])] + pts + [pts[-1] + np.array([-1.8, 0.4])]; road = np.array([cr(ex[i], ex[i + 1], ex[i + 2], ex[i + 3], t) for i in range(len(ex) - 3) for t in np.linspace(0, 1, 14, endpoint=False)])
river = np.array([cr(np.array(a), np.array(b), np.array(c), np.array(d), t) for a, b, c, d in [((6.2, 9 * K), (5.0, 4.3 * K), (4.75, 2.4 * K), (5.1, 1.35 * K)), ((5.0, 4.3 * K), (4.75, 2.4 * K), (5.1, 1.35 * K), (6.9, .5 * K)), ((4.75, 2.4 * K), (5.1, 1.35 * K), (6.9, .5 * K), (7.3, -1))] for t in np.linspace(0, 1, 24)])
nx, ny = 420, 330; X, Y = np.meshgrid(np.linspace(0, W, nx), np.linspace(0, H * K, ny)); G = np.stack([X.ravel(), Y.ravel()], 1)
def dist(A): d = np.full(len(G), 1e9); [np.minimum(d, np.hypot(G[:, 0] - a[0], G[:, 1] - a[1]), out=d) for a in A]; return d.reshape(ny, nx)
def noise(f, s): r = np.random.RandomState(s); return sum(np.sin(X * f * a + p) * np.sin(Y * f * b + q) for a, b, p, q in r.uniform(0.6, 1.5, (5, 4)) * np.array([1, 1, 4, 4])) / 5
dr, dw = dist(road), dist(river); lvl = np.array([P[n] for n in range(1, 25)]); reg = np.array([next(r[3] for r in REG if r[0] <= n <= r[1]) for n in range(1, 25)])
wt = np.zeros((5, ny, nx)); 
for i, p in enumerate(lvl): d2 = (X - p[0]) ** 2 + (Y - p[1]) ** 2; wt[reg[i]] = np.maximum(wt[reg[i]], np.exp(-d2 / 3.2))
wt = wt ** 2.2 + 1e-9; wt /= wt.sum(0); hgt = np.array([0.0, 0.05, 0.12, 0.6, 0.35]); Z = np.tensordot(hgt, wt, 1) + 0.06 * noise(1.1, 3) + 0.03 * noise(2.6, 5)
near = np.min([np.hypot(X - p[0], Y - p[1]) for p in lvl], 0); hill = np.clip((near - 0.85) / 0.8, 0, 1) * np.clip((dr - 0.35) / 0.5, 0, 1); Z += hill * (wt[3] * 0.9 + wt[4] * 0.25 + wt[1] * 0.18) * (0.7 + 0.5 * noise(2.2, 9)); lake = np.hypot((X - P[8][0] - 0.1) / 0.95, (Y - P[8][1] + 0.35) / 0.62); fen = np.hypot((X - P[7][0]) / 0.8, (Y - P[7][1] + 0.2) / 0.7)
wet = np.minimum(dw / 0.17, np.minimum(lake, fen * 1.05)); Z = np.where(wet < 1.25, Z * np.clip((wet - 0.8) / 0.45, 0, 1) - 0.12 * np.clip((1.2 - wet) / 0.4, 0, 1), Z); edge = np.minimum(np.minimum(X, W - X), np.minimum(Y, H * K - Y)); 
C = np.tensordot(np.array([srgb(r[2]) for r in REG]).T, wt, 1).transpose(1, 2, 0); C *= (1 + 0.16 * noise(1.7, 11) + 0.1 * noise(5, 13))[..., None]; rk = np.clip(hill * wt[3] * 1.4, 0, 1)[..., None]; C = C * (1 - rk) + np.array(srgb('#8f887c')) * rk
rd = np.clip((0.2 - dr) / 0.05, 0, 1)[..., None]; rc = np.tensordot(np.array([srgb(c) for c in ('#e0bf80', '#c9a56a', '#caa878', '#b7a88e', '#9a9078')]).T, wt, 1).transpose(1, 2, 0); C = C * (1 - rd) + rc * rd; bk = np.clip((1.45 - wet) / 0.2, 0, 1)[..., None] * (1 - rd); C = C * (1 - bk) + np.array(srgb('#c8b070')) * bk
def zat(x, y): j = min(nx - 1, max(0, int(round(x / W * (nx - 1))))); i = min(ny - 1, max(0, int(round(y / (H * K) * (ny - 1))))); return float(Z[i, j])
def grid(Zg, Cg, mat, name):
    me = bpy.data.meshes.new(name); V = np.stack([X.ravel(), Y.ravel(), Zg.ravel()], 1); i = np.arange((ny - 1) * nx).reshape(ny - 1, nx)[:, :-1].ravel(); F = np.stack([i, i + 1, i + nx + 1, i + nx], 1); me.vertices.add(len(V)); me.vertices.foreach_set('co', V.astype('f4').ravel()); me.loops.add(len(F) * 4); me.loops.foreach_set('vertex_index', F.astype('i4').ravel()); me.polygons.add(len(F)); me.polygons.foreach_set('loop_start', np.arange(0, len(F) * 4, 4, dtype='i4')); me.polygons.foreach_set('loop_total', np.full(len(F), 4, dtype='i4')); me.polygons.foreach_set('use_smooth', np.ones(len(F), bool))
    ca = me.color_attributes.new('Col', 'FLOAT_COLOR', 'POINT'); ca.data.foreach_set('color', np.concatenate([np.clip(Cg, 0, 1).reshape(-1, 3), np.ones((len(V), 1))], 1).astype('f4').ravel()); me.update(calc_edges=True); me.materials.append(mat); return link(bpy.data.objects.new(name, me))
grid(Z, C, vmat(0.9), 'land')
wm = cmat('#4aa3b8', 0.12); box(W / 2, H * K / 2, -0.09, W - 0.05, H * K - 0.05, 0.03, wm, 0)
# the board's sides, its frame, and the table it stands on
E = cmat('#5a3c22', 0.95, bump=0.5, scale=6); box(W / 2, H * K / 2, -0.42, W, H * K, 0.6, E, 0.02); FW = wood(0x7a4a26, 0x4a2a14, 0x9a6536); 
for x, y, w, d in [(W / 2, -0.17, W + 0.7, 0.34), (W / 2, H * K + 0.17, W + 0.7, 0.34)]: box(x, y, -0.3, w, d, 0.95, FW, 0.06)
FY = wood(0x7a4a26, 0x4a2a14, 0x9a6536, along='Y')
for x in (-0.17, W + 0.17): box(x, H * K / 2, -0.3, 0.34, H * K + 0.1, 0.93, FY, 0.06)
# ---- a landmark for every level
S = {1: [('barn', 0, .15, 20, 1.15), ('silo', .62, .25, 0, 1.25), ('haystack', -.7, -.1, 0, .32), ('scarecrow', .55, -.35, 200, .5)], 2: [('orchard', -.55, .1, 0, .8), ('orchard', 0, .35, 60, .85), ('orchard', .55, .15, 130, .8), ('applecrate', .1, -.12, 20, .2), ('orchard', .95, .45, 200, .7), ('orchard', -.95, .5, 20, .7)], 3: [('shroom_red', -.45, .2, 200, 1.0), ('shroom_yel', .4, .4, 170, .85), ('waterwheel', -.85, -.15, 90, .55)], 4: [('innfull', 0, .2, 0, 1.35), ('stagecoach', .75, -.3, 60, .36)],
     5: [('gianttree', 0, .25, 0, 1.75), ('oak1', -.75, .1, 0, 1.1), ('oak2', .75, .2, 0, 1.1), ('mosslog', .3, -.3, 30, .16)], 6: [('rootarch', 0, .1, 0, 1.0), ('toads', -.6, -.05, 0, .5), ('toads', .65, 0, 90, .45), ('giantcap', .1, .55, 0, 1.2)], 7: [('stilt', .1, .15, 200, .85), ('pollard', -.6, .25, 0, .7), ('reeds', .55, -.2, 0, .3), ('reeds', -.35, -.35, 40, .28), ('windpump', .7, .6, 0, 1.0)], 8: [('pavilion', .05, .55, 0, .8), ('willow', -.8, .4, 0, .95), ('rowboat', .15, -.3, 60, .14), ('lkpost', .75, .15, 0, .6), ('lkpost', -.45, -.0, 0, .55)], 9: [('watchtower', .1, .2, 20, 1.35), ('tor', -.7, .3, 0, .6), ('cabin2', .7, .05, 200, .45)],
     10: [('signalbox', -.55, .3, 0, .8), ('loco', .2, -.05, 90, .5), ('wagon', .95, -.05, 90, .36)], 11: [('townhouse1', -.62, .2, 200, .95), ('townhall', 0, .4, 0, 1.3), ('townhouse2', .62, .15, 170, 1.05), ('market', 0, -.25, 0, .36)], 12: [('rootarch', 0, .15, 10, 1.05), ('giantcap', -.55, .3, 0, .9), ('puffs', .5, -.05, 0, .3), ('toads', -.35, -.2, 0, .3)], 13: [('brewhouse', -.1, .25, 0, 1.15), ('oast', .7, .3, 0, 1.0), ('barrel', .45, -.25, 0, .22), ('barrel', .65, -.18, 0, .22), ('cask', .3, -.35, 30, .18)], 14: [('furnace', 0, .2, 0, 1.3), ('stack', -.6, .35, 0, 1.6), ('stack', .65, .45, 0, 1.45), ('wagon', .75, -.25, 90, .3)],
     15: [('adit', 0, .2, 180, .95), ('lifthead', .75, .3, 0, 1.2), ('ore', -.6, -.1, 0, .25)], 16: [('crystal', -.4, .2, 0, 1.0), ('crystal2', .2, .3, 0, 1.2), ('crystal', .65, .05, 90, .6), ('ore', -.05, -.2, 0, .3), ('crystal2', -.75, -.05, 50, .45)], 17: [('deepgate', 0, .35, 90, 1.15), ('statue', -.8, .05, 90, .95), ('statue', .8, .05, 90, .95)], 18: [('column', -.5, .3, 0, .95), ('column', .5, .3, 0, .95), ('bell', 0, .15, 0, .75), ('column', 0, .6, 0, 1.05)], 19: [('pier', -.55, .3, 0, .9), ('sarco', 0, .1, 90, .3), ('altar', 0, .5, 0, .5), ('skulls', .45, -.15, 0, .28), ('pier', .55, .3, 0, .9), ('candles', -.35, -.2, 0, .2)],
     20: [('deadpine', -.55, .2, 0, 1.4), ('deadpine2', .1, .4, 0, 1.5), ('giantcap', .5, .1, 0, .8), ('puffs', -.1, -.2, 0, .3), ('deadpine', .85, .4, 50, 1.2)], 21: [('tracery', 0, .35, 0, 1.25), ('pier', -.65, .2, 0, .9), ('pier', .65, .2, 0, .7), ('deadtree', .95, .1, 0, .8)], 22: [('cherry', -.55, .25, 0, .95), ('fountain', .1, .05, 0, .5), ('ironGates', .1, .55, 0, .55), ('cherry', .8, .3, 90, .8)], 23: [('glasshouse', 0, .3, 90, .75), ('rosearch', -.75, -.05, 0, .55), ('deadtree', .85, .15, 0, .8)], 24: [('drumtower', -.62, .3, 0, 1.35), ('gateblock', 0, .35, 0, 1.25), ('drumtower', .62, .3, 90, 1.35), ('brazier', -.3, -.2, 0, .25), ('brazier', .3, -.2, 0, .25)]}
have = lambda n: os.path.exists(f'{HERE}/ply/{n}.ply')
GL = {'crystal', 'crystal2', 'ore', 'brazier', 'candles', 'lkpost'}
for n, L0 in S.items():
    for nm, dx, dy, rot, h in L0:
        if not have(nm): print('missing', nm); continue
        x, y = P[n][0] + dx, P[n][1] + dy * K; put(nm, (x, y, zat(x, y) - 0.02), rot, h=h, mat=vmat(0.6, 0.5 if nm in GL else 0.0, True, 1.1, 1.05))
# ---- woods, rocks and dead trees between them
KIND = [(['tree0', 'tree1', 'apple2', 'bush'], (.34, .6), 260), (['oak1', 'oak2', 'tree0', 'tree1', 'fern'], (.5, 1.0), 520), (['tree1', 'bush', 'rock', 'woodpile'], (.22, .5), 120), (['rock', 'rock2', 'tor', 'deadpine2'], (.3, .85), 200), (['deadpine', 'deadpine2', 'deadtree', 'giantcap', 'puffs'], (.3, 1.05), 260)]
placed = []
for k, (names, (a, b), n) in enumerate(KIND):
    c = 0
    for _ in range(n * 9):
        if c >= n: break
        x, y = R.uniform(.12, W - .12), R.uniform(.12, H * K - .12); i, j = int(y / (H * K) * (ny - 1)), int(x / W * (nx - 1))
        if wt[k][i, j] < 0.55 or dr[i, j] < 0.27 or wet[i, j] < 1.5: continue
        ln = min(math.hypot((x - p[0]) / 1.05, (y - p[1] - .15) / 0.8) for p in lvl)
        if ln < (1.0 if k != 1 else 1.22) or any((x - q[0]) ** 2 + (y - q[1]) ** 2 < (.2 if k != 1 else .15) ** 2 for q in placed): continue
        placed.append((x, y)); c += 1; nm = R.choice(names); h = R.uniform(a, b) * (.42 if nm in ('fern', 'bush', 'puffs', 'rock', 'rock2', 'woodpile') else 1); put(nm, (x, y, zat(x, y) - 0.03), R.uniform(0, 360), h=h, mat=vmat(0.75, 0, True, 1.12, 1.0))
    print('scatter', k, c)
for i in range(70):   # flowers and tufts in the Vale
    x, y = R.uniform(.2, 9), R.uniform(.1, 2.6 * K); i0, j = int(y / (H * K) * (ny - 1)), int(x / W * (nx - 1))
    if wt[0][i0, j] > .6 and dr[i0, j] > .24 and wet[i0, j] > 1.4: put(R.choice(['flower', 'grass', 'pumpkin']), (x, y, zat(x, y)), R.uniform(0, 360), h=R.uniform(.07, .13))
for i in range(0, len(river) - 1): pass
sun((38, 18, 30), 3.4, '#ffe6bc', 5); area((-6, -6, 14), (8, 6, 0), 10, 900, '#bcd6ff'); area((22, 14, 9), (9, 7, 0), 6, 900, '#ffc070'); lamp((P[14][0], P[14][1] - .3, .9), 14, '#ff8030', .2); lamp((P[24][0], P[24][1] - .5, .9), 10, '#ff8030', .2); lamp((P[16][0], P[16][1] - .3, .9), 9, '#60d0ff', .2); lamp((P[8][0], P[8][1], .9), 6, '#ffc060', .2)
# straight at the board from above, so a pin's place is a plain fraction of the picture
cx, cy = W / 2, H * K / 2; D = 30; cy += 0.16; cam = camera((cx, cy - math.cos(T) * D, math.sin(T) * D), (cx, cy, 0), ortho=W + 1.2)
bpy.context.scene.render.resolution_x, bpy.context.scene.render.resolution_y = 1920, 1080; bpy.context.view_layer.update()
json.dump({n: [round(q * 100, 2) for q in project((P[n][0], P[n][1] - 0.55, zat(P[n][0], P[n][1] - .55)))] for n in P}, open(HERE + '/map.json', 'w'))
render(OUT, 1920, 1080, int(os.environ.get('SPP', 40)), expo=0.35, look='Base Contrast')
