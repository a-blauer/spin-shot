# (NOTES 401) the level map: the whole valley as a model on Old Brannock's table. Writes the picture and where each level's pin goes (map.json).
import sys; sys.path.insert(0, '/home/claude/dmh-web/tools/menu_art'); from kit import *; import json
OUT = sys.argv[1]; reset(); world('#a08c78', 0.8); R = random.Random(7)
T = math.radians(50); K = 1 / math.sin(T); W, H = 16.0, 9.0   # picture units across and up; world y = up * K
# (NOTES 455) a row to a chapter, from the front of the board to the back, and the Behemoth at the end of each
XS = [1.6, 4.7, 7.8, 10.9, 14.15]; YS = [1.3, 2.98, 4.62, 6.22, 7.78]; JX = [0, .1, -.05, .1, 0, .15, .2, .25, .3, .25, 0, -.62, .1, 0, 0, .1, .25, .3, .35, .25, 0, 0, 0, .05, 0]; JY = [-.12, .08, -.06, .1, 0, 0, -.1, .1, -.04, .06, -.08, .16, -.02, .08, 0, .02, -.1, .06, -.08, .04, -.06, .08, -.06, .06, 0]
L = {r * 5 + k + 1: ((XS[k] if r % 2 == 0 else XS[4 - k]) + JX[r * 5 + k], YS[r] + JY[r * 5 + k]) for r in range(5) for k in range(5)}
REG = [(1, 5, '#7fae3e', 0), (6, 10, '#4d7f38', 1), (11, 15, '#b08a50', 2), (16, 20, '#8a8478', 3), (21, 25, '#7d8248', 4)]
P = {n: np.array([x, y * K]) for n, (x, y) in L.items()}
# ---- the road through every level, in order, as a smooth line
def cr(p0, p1, p2, p3, t): return 0.5 * ((2 * p1) + (-p0 + p2) * t + (2 * p0 - 5 * p1 + 4 * p2 - p3) * t * t + (-p0 + 3 * p1 - 3 * p2 + p3) * t ** 3)
pts = [P[n] + np.array([0, -0.55]) for n in range(1, 26)]; ex = [pts[0] - np.array([1.8, 0.2])] + pts + [pts[-1] + np.array([1.8, 0.4])]; road = np.array([cr(ex[i], ex[i + 1], ex[i + 2], ex[i + 3], t) for i in range(len(ex) - 3) for t in np.linspace(0, 1, 14, endpoint=False)])
RV = [(6.6, 7.0), (6.55, 6.1), (6.15, 5.2), (6.5, 4.0), (6.3, 3.0), (6.65, 2.1), (6.25, 1.1), (6.5, .2), (6.4, -1)]
river = np.array([cr(*[np.array([a, b * K]) for a, b in RV[i:i + 4]], t) for i in range(len(RV) - 3) for t in np.linspace(0, 1, 24)])
nx, ny = 420, 330; X, Y = np.meshgrid(np.linspace(0, W, nx), np.linspace(0, H * K, ny)); G = np.stack([X.ravel(), Y.ravel()], 1)
def dist(A): d = np.full(len(G), 1e9); [np.minimum(d, np.hypot(G[:, 0] - a[0], G[:, 1] - a[1]), out=d) for a in A]; return d.reshape(ny, nx)
def noise(f, s): r = np.random.RandomState(s); return sum(np.sin(X * f * a + p) * np.sin(Y * f * b + q) for a, b, p, q in r.uniform(0.6, 1.5, (5, 4)) * np.array([1, 1, 4, 4])) / 5
dr, dw = dist(road), dist(river); lvl = np.array([P[n] for n in range(1, 26)]); reg = np.array([next(r[3] for r in REG if r[0] <= n <= r[1]) for n in range(1, 26)])
wt = np.zeros((5, ny, nx)); 
for i, p in enumerate(lvl): d2 = (X - p[0]) ** 2 + (Y - p[1]) ** 2; wt[reg[i]] = np.maximum(wt[reg[i]], np.exp(-d2 / 3.2))
wt = wt ** 2.2 + 1e-9; wt /= wt.sum(0); hgt = np.array([0.0, 0.05, 0.12, 0.6, 0.35]); Z = np.tensordot(hgt, wt, 1) + 0.06 * noise(1.1, 3) + 0.03 * noise(2.6, 5)
near = np.min([np.hypot(X - p[0], Y - p[1]) for p in lvl], 0); hill = np.clip((near - 0.85) / 0.8, 0, 1) * np.clip((dr - 0.35) / 0.5, 0, 1); Z += hill * (wt[3] * 0.9 + wt[4] * 0.25 + wt[1] * 0.18) * (0.7 + 0.5 * noise(2.2, 9)); lake = np.hypot((X - P[7][0]) / 1.32, (Y - P[7][1] - 0.18) / 0.92); fen = np.hypot((X - P[7][0]) / 0.85, (Y - P[7][1] + 0.2) / 0.7); pool = np.hypot((X - P[20][0]) / 1.12, (Y - P[20][1] - 0.02) / 0.74); lo = np.clip((2.3 - pool) / 1.1, 0, 1); lo = lo * lo * (3 - 2 * lo); Z = Z * (1 - lo) + .10 * lo
wet = np.minimum(np.minimum(dw / 0.17, pool), np.minimum(lake, fen * 1.05)); Z = np.where(wet < 1.25, Z * np.clip((wet - 0.8) / 0.45, 0, 1) - 0.12 * np.clip((1.2 - wet) / 0.4, 0, 1), Z); edge = np.minimum(np.minimum(X, W - X), np.minimum(Y, H * K - Y)); 
C = np.tensordot(np.array([srgb(r[2]) for r in REG]).T, wt, 1).transpose(1, 2, 0); C *= (1 + 0.16 * noise(1.7, 11) + 0.1 * noise(5, 13))[..., None]; rk = np.clip(hill * wt[3] * 1.4, 0, 1)[..., None]; C = C * (1 - rk) + np.array(srgb('#8f887c')) * rk
rd = np.clip((0.2 - dr) / 0.05, 0, 1)[..., None]; rc = np.tensordot(np.array([srgb(c) for c in ('#e0bf80', '#c9a56a', '#caa878', '#b7a88e', '#9a9078')]).T, wt, 1).transpose(1, 2, 0); C = C * (1 - rd) + rc * rd; bk = np.clip((1.45 - wet) / 0.2, 0, 1)[..., None] * (1 - rd); bk2 = np.clip((1.9 - pool) / .5, 0, 1)[..., None]; C = C * (1 - bk) + (np.array(srgb('#c8b070')) * (1 - bk2) + np.array(srgb('#7f8a82')) * bk2) * bk
back = np.clip((Y / K - 7.42) / .22, 0, 1); Z = Z * (1 - back) + (.34 + .02 * noise(2.6, 5)) * back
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
S = {1: [('c_ram', .05, .02, 0, .5), ('c_pav', .85, .38, 200, .5), ('c_pavt', -.8, .42, 160, .46), ('c_stakes', .95, -.12, 0, .16), ('c_pav', .1, .6, 180, .42), ('haystack', -.95, -.05, 0, .2)],
     2: [('c_gate', 0, .36, 0, 1.2), ('c_treb', -.95, -.16, 60, .5), ('c_treb', .95, -.18, 118, .5)],
     3: [('c_house1', -1.05, .2, 12, .72), ('c_house2', -.55, .46, -8, .86), ('c_house3', .02, .3, 6, .74), ('c_house4', .5, .5, -14, .84), ('c_house1', 1.0, .22, -18, .7), ('c_house3', -.5, -.02, 24, .5), ('c_house2', .55, -.02, -20, .54), ('c_towert', 1.4, .55, 0, .9)],
     4: [('c_keep', 0, .4, 0, 2.1), ('c_wall', -1.35, .1, 14, .34), ('c_wall', 1.35, .1, -14, .34)],
     5: [('c_tower', -1.15, .62, 0, 1.05), ('c_towert', 1.15, .62, 0, 1.0), ('c_wall', -.55, .8, 6, .4), ('c_wall', .55, .8, -6, .4), ('beh_keep', 0, .02, 0, 1.6)],
     6: [('w_old', .02, .16, 180, 1.55), ('oak1', -.95, .2, 0, .95), ('oak2', 1.0, .3, 0, 1.0), ('mosslog', -.45, -.28, 30, .15), ('fern', .7, -.2, 0, .22)],
     7: [('r_shell1', -1.0, .32, 250, .62), ('r_shell2', .02, .62, 290, .6), ('r_shell3', 1.02, .3, 300, .56), ('r_boath', .55, .72, 200, .42), ('r_stilt', -.52, .78, 280, .62), ('r_lily', -.35, -.12, 0, .05), ('r_boat', .42, -.02, 130, .1), ('r_lily', .62, -.22, 60, .045), ('reeds', -1.05, -.16, 0, .28), ('reeds', 1.12, -.1, 40, .26)],
     8: [('b_tree1', -.72, .42, 300, 1.75), ('b_tree2', .78, .45, 250, 1.6), ('oak2', 1.5, .5, 0, .8), ('fern', -.1, -.24, 0, .22)],
     9: [('o_oak', 0, .62, 0, 1.85), ('o_skep', -.98, .06, 300, .44), ('o_skep2', .8, -.04, 0, .16), ('o_skep', 1.05, .3, 240, .36)],
     10: [('k_floor', .05, .2, 0, 1.6), ('beh_sis', .05, .16, 0, 1.45)],
     11: [('m_loco', .52, .12, 90, .4), ('m_wag1', -.58, .12, 90, .21), ('m_wag2', -1.12, .12, 90, .235)],
     12: [('m_hat', .0, .2, 0, .98)],
     13: [('m_brew', -.15, .1, 0, 1.05), ('m_cask', -1.02, .52, 20, .56)],
     14: [('m_cup', -.42, .42, 0, 1.4), ('m_iron', .5, .12, 38, .54), ('m_ladle', -.6, -.14, 0, .33)],
     15: [('m_round', 0, .36, 180, .78), ('beh_hive', .0, .2, 166, .84)],
     16: [('mp_mine', -.42, .16, 0, None), ('ore', -1.2, -.18, 0, .2), ('barrel', .62, -.16, 0, .13), ('barrel', .78, -.12, 0, .13)],
     17: [('mp_glade', .1, .2, 0, None), ('n_worm', -.12, .16, 0, 1.25)],
     18: [('n_kings', 0, .26, 0, 1.12)],
     19: [('mp_tomb', 0, .16, 0, None), ('n_first', 0, .08, 0, 1.42)],
     20: [('mp_cist', 0, .12, 0, None), ('beh_levi', 0, -.02, 0, .84)],
     21: [('mp_mills', .05, -.10, 0, None)], 22: [('mp_hoard', -.12, .10, 0, None)], 23: [('mp_nest', .1, .0, 0, None), ('n_drake', .1, .04, 0, .96)], 24: [('mp_gown', 0, -.06, 0, None)], 25: [('mp_skull', .30, .02, 0, None)]}
# the floor of the crown, which in the game is ground
{ (cyl(P[10][0] + .05, P[10][1] + .2 * K, zat(P[10][0], P[10][1]) + .2, .8, .56, cmat('#8a6a50', .9, bump=.4, scale=5))) }
SC = {'mp_mills': .96, 'mp_tomb': .92, 'mp_cist': 1.02, 'mp_hoard': 1, 'mp_nest': .62, 'mp_gown': .66, 'mp_skull': .94, 'mp_mine': .84, 'mp_glade': .9}
have = lambda n: os.path.exists(f'{HERE}/ply/{n}.ply')
GL = {'crystal', 'crystal2', 'ore', 'brazier', 'candles', 'lkpost', 'mp_glade'}
for n, L0 in S.items():
    for nm, dx, dy, rot, h in L0:
        if not have(nm): print('missing', nm); continue
        x, y = P[n][0] + dx, P[n][1] + dy * K; put(nm, (x, y, zat(x, y) - 0.02 + {'beh_sis': .49, 'beh_levi': .10, 'mp_cist': .12}.get(nm, 0)), rot, tilt=(-24, 0) if nm == 'beh_keep' else (0, 0), s=.1 * SC.get(nm, 1), h=h, mat=vmat(0.6, 0.5 if nm in GL else 0.0, True, 1.1, 1.05))
put('n_fly', (13.25, 7.42 * K, .8), 40, s=.032, base=False, mat=vmat(.6, 0, True, 1.1, 1.05))
# ---- (NOTES 520) the dead dragon, at full length along the back of the board: tail and wing over the mills, the gold by her hips, the nest between her ribs, her heart, her neck, her skull (pieces.js)
ZD = .34
for nm, g in [('mp_body', 0), ('mp_bones', 0), ('mp_ribs', 0), ('mp_wing', 0), ('mp_curt', 0)]: put(nm, (0, 0, ZD), 0, s=.1, base=False, mat=vmat(0.6, g, True, 1.1, 1.05))
{ (put('mp_heart', (P[24][0] - .62, (L[24][1] + .16) * K, ZD), 0, s=.1, base=False, mat=vmat(.6, 0, True, 1.1, 1.05)), put('mp_seams', (P[24][0] - .62, (L[24][1] + .16) * K, ZD), 0, s=.1, base=False, mat=vmat(.6, 2.2, False, 1.1, 1.05))) }
put('n_mothhead', (P[24][0], (L[24][1] - .06) * K - .02, zat(P[24][0], P[24][1]) + 1.05 * .66), 0, s=.066, base=True, mat=vmat(.6, 0, True, 1.1, 1.05))
# the line: from the edge of the board to the Halt, and from the Cinderworks to the roundhouse
def rails(A, g=.082):
    sl, rl = cmat('#6c4e34', .9), cmat('#9a9ca0', .5)
    for a, b in zip(A[:-1], A[1:]):
        d = b - a; n = max(1, int(round(np.hypot(*d) / .11))); t = math.atan2(d[1], d[0]); q = np.array([-math.sin(t), math.cos(t)])
        for i in range(n): x, y = a + d * (i + .5) / n; box(x, y, zat(x, y) + .012, .05, g * 2.7, .024, sl, 0, (0, 0, math.degrees(t)))
        for e in (-1, 1): m = (a + b) / 2 + q * e * g; box(m[0], m[1], (zat(*a) + zat(*b)) / 2 + .034, np.hypot(*d) + .01, .02, .022, rl, 0, (0, 0, math.degrees(t)))
def bend(*A, n=9): A = [np.array([x, y * K]) for x, y in A]; A = [2 * A[0] - A[1]] + A + [2 * A[-1] - A[-2]]; return [cr(*A[i:i + 4], t) for i in range(len(A) - 3) for t in np.linspace(0, 1, n, endpoint=False)] + [A[-2]]
{ rails(bend((.02, YS[2] + .04), (1.2, YS[2] + .04), (2.4, YS[2] + .04), (3.5, YS[2] + .1))), rails(bend((L[14][0] + .75, L[14][1] - .02), (12.3, YS[2] - .16), (13.3, YS[2] - .1), (L[15][0] - .04, L[15][1] + .1))) }
# ---- woods, rocks and dead trees between them
KIND = [(['tree0', 'tree1', 'apple2', 'bush'], (.34, .6), 260), (['oak1', 'oak2', 'tree0', 'tree1', 'fern'], (.42, .82), 330), (['tree1', 'bush', 'rock', 'woodpile'], (.22, .5), 120), (['rock', 'rock2', 'tor', 'deadpine2'], (.3, .85), 200), (['bush', 'tree1', 'rock', 'tree0'], (.14, .36), 150)]
KEEP = [(P[16][0] - .5, L[16][1] + .2, 1.35, .62), (P[17][0], L[17][1] + .15, 1.45, .75), (P[18][0] + .1, L[18][1] + .25, 1.85, .70), (P[19][0], L[19][1] + .2, 1.45, .75), (P[20][0], L[20][1] + .15, 1.4, .8), (P[25][0] + .3, L[25][1] - .5, .9, .45), (P[21][0], L[21][1], 1.5, .6)]
placed = []
for k, (names, (a, b), n) in enumerate(KIND):
    c = 0
    for _ in range(n * 9):
        if c >= n: break
        x, y = R.uniform(.12, W - .12), R.uniform(.12, H * K - .12); i, j = int(y / (H * K) * (ny - 1)), int(x / W * (nx - 1))
        if k == 4 and y / K > 7.5: continue
        if wt[k][i, j] < 0.55 or dr[i, j] < (0.27 if k != 1 else 0.36) or wet[i, j] < 1.5: continue
        ln = min(math.hypot((x - p[0]) / (1.05 if q != 14 else 1.5), (y - p[1] - (.15 if q != 14 else .5)) / (.8 if q != 14 else 1.22)) for q, p in enumerate(lvl))
        if any(abs(x - q[0]) < q[2] and abs(y / K - q[1]) < q[3] for q in KEEP): continue
        if ln < (1.0 if k != 1 else 1.22) or any((x - q[0]) ** 2 + (y - q[1]) ** 2 < (.2 if k != 1 else .15) ** 2 for q in placed): continue
        placed.append((x, y)); c += 1; nm = R.choice(names); h = R.uniform(a, b) * (.42 if nm in ('fern', 'bush', 'puffs', 'rock', 'rock2', 'woodpile') else 1); put(nm, (x, y, zat(x, y) - 0.03), R.uniform(0, 360), h=h, mat=vmat(0.75, 0, True, 1.12, 1.0))
    print('scatter', k, c)
for i in range(70):   # flowers and tufts in the Vale
    x, y = R.uniform(.2, 9), R.uniform(.1, 2.6 * K); i0, j = int(y / (H * K) * (ny - 1)), int(x / W * (nx - 1))
    if wt[0][i0, j] > .6 and dr[i0, j] > .24 and wet[i0, j] > 1.4: put(R.choice(['flower', 'grass', 'pumpkin']), (x, y, zat(x, y)), R.uniform(0, 360), h=R.uniform(.07, .13))
for nm, dx, dy, rot, h in [('tor', -.36, .06, 0, .5), ('tor', .3, .06, 70, .46), ('tor', -.02, .24, 30, .58), ('rock2', .15, .0, 20, .22), ('rock', -.16, -.02, 60, .2)]:   # the river comes out from under the hill
    x, y = river[0][0] + dx, river[0][1] + dy * K; put(nm, (x, y, zat(x, y) - 0.06), rot, h=h, mat=vmat(0.75, 0, True, 1.12, 1.0))
sun((38, 18, 30), 3.4, '#ffe6bc', 5); area((-6, -6, 14), (8, 6, 0), 10, 900, '#bcd6ff'); area((22, 14, 9), (9, 7, 0), 6, 900, '#ffc070'); lamp((P[14][0], P[14][1] - .3, .9), 14, '#ff8030', .2); lamp((P[25][0] + .3, P[25][1] - .3, .8), 6, '#ffb050', .2); lamp((P[24][0], P[24][1] + .1, .9), 9, '#ff7a30', .2); lamp((P[23][0], P[23][1] - .2, .8), 5, '#ffa040', .2); lamp((P[17][0], P[17][1] - .3, .9), 9, '#60d0ff', .2); lamp((P[8][0], P[8][1], .9), 6, '#ffc060', .2); lamp((P[9][0], P[9][1] - .1, .8), 7, '#ffb040', .2); lamp((P[10][0], P[10][1] + .1, .95), 5, '#ff9a30', .15)
# straight at the board from above, so a pin's place is a plain fraction of the picture
cx, cy = W / 2, H * K / 2; D = 30; cy += 0.16; cam = camera((cx, cy - math.cos(T) * D, math.sin(T) * D), (cx, cy, 0), ortho=W + 1.2)
bpy.context.scene.render.resolution_x, bpy.context.scene.render.resolution_y = 1920, 1080; bpy.context.view_layer.update()
json.dump({n: [round(q * 100, 2) for q in project((P[n][0], P[n][1] - 0.55, zat(P[n][0], P[n][1] - .55)))] for n in P}, open(HERE + '/map.json', 'w'))
RW = int(os.environ.get('RW', 1920)); render(OUT, RW, RW * 9 // 16, int(os.environ.get('SPP', 40)), expo=0.35, look='Base Contrast')
