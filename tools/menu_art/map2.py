# (NOTES 569) the second board: the realms beyond the valley. The red hills of the goblins in front, the sea behind them. Writes the picture and where each level's pin goes (map2.json).   map2.py OUT.png [RW SPP in the environment]
import sys, os; HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE); from kit import *; import json
OUT = sys.argv[1]; reset(); world('#a08c78', 0.8); R = random.Random(11)
T = math.radians(50); K = 1 / math.sin(T); W, H = 16.0, 9.0   # picture units across and up; world y = up * K
L = {26: (2.75, 1.55), 27: (8.1, 1.45), 28: (13.25, 2.0), 29: (10.9, 3.95), 30: (5.2, 4.1), 31: (2.35, 5.58), 32: (6.75, 7.0), 33: (11.05, 6.78), 34: (14.0, 7.25), 35: (13.35, 5.46)}
P = {n: np.array([x, y * K]) for n, (x, y) in L.items()}
def cr(p0, p1, p2, p3, t): return 0.5 * ((2 * p1) + (-p0 + p2) * t + (2 * p0 - 5 * p1 + 4 * p2 - p3) * t * t + (-p0 + 3 * p1 - 3 * p2 + p3) * t ** 3)
def curve(A, n=20): A = [np.array([a, b * K]) for a, b in A]; A = [2 * A[0] - A[1]] + A + [2 * A[-1] - A[-2]]; return np.array([cr(*A[i:i + 4], t) for i in range(len(A) - 3) for t in np.linspace(0, 1, n, endpoint=False)] + [A[-2]])
road = curve([(-.4, .75), (2.75, .72), (5.4, .62), (8.1, .72), (10.8, .62), (13.3, .95), (14.7, 2.2), (13.4, 3.05), (10.9, 3.1), (8.1, 2.95), (5.2, 3.2), (2.2, 3.4), (1.3, 4.6), (1.5, 5.3)])
river = curve([(5.7, -.5), (5.55, .5), (5.75, 1.4), (5.45, 2.3), (6.4, 2.75), (7.6, 3.5), (7.95, 4.4), (7.8, 5.4)])
coast = lambda x: 5.18 + .20 * np.sin(x * 1.1 + 1) + .12 * np.sin(x * 2.7) + .07 * np.sin(x * 6.1 + 2)
nx, ny = 480, 370; X, Y = np.meshgrid(np.linspace(0, W, nx), np.linspace(0, H * K, ny)); G = np.stack([X.ravel(), Y.ravel()], 1); U = Y / K
def dist(A): d = np.full(len(G), 1e9); [np.minimum(d, np.hypot(G[:, 0] - a[0], G[:, 1] - a[1]), out=d) for a in A]; return d.reshape(ny, nx)
def noise(f, s): r = np.random.RandomState(s); return sum(np.sin(X * f * a + p) * np.sin(Y * f * b + q) for a, b, p, q in r.uniform(0.6, 1.5, (5, 4)) * np.array([1, 1, 4, 4])) / 5
sst = lambda a, b, v: (lambda t: t * t * (3 - 2 * t))(np.clip((v - a) / (b - a), 0, 1))
dr, dw = dist(road), dist(river); off = U - coast(X); lvl = np.array([P[n] for n in P]); near = np.min([np.hypot((X - p[0]) / 1.25, Y - p[1]) for p in lvl], 0)
hill = np.clip((near - 1.0) / 0.8, 0, 1) * np.clip((dr - 0.35) / 0.5, 0, 1) * sst(-.25, -.8, off) * sst(.15, .9, U)
Z = .34 + .05 * noise(1.1, 3) + .025 * noise(2.6, 5) + hill * .30 * (.6 + .7 * noise(1.9, 9))
Z = (Z - .26 * (1 - sst(0, .7, U))) * (1 - sst(-.32, -.06, off)) - .20 * sst(-.10, .5, off); gorge = np.clip(1 - dw / .27, 0, 1); Z = np.where(off < .1, Z * (1 - sst(.0, .55, gorge)) - .16 * sst(.0, .55, gorge), Z)
C = np.array(srgb('#c98a5c'))[None, None] * (1 + 0.14 * noise(1.7, 11) + 0.08 * noise(5, 13))[..., None]
def over(col, w): global C; w = np.clip(w, 0, 1)[..., None]; C = C * (1 - w) + np.array(srgb(col)) * w
over('#b0603f', hill * 1.1 + .25 * noise(2.4, 21)); over('#d8a878', sst(.35, -.2, noise(1.3, 31)) * .35 * (1 - np.clip(hill, 0, 1))); over('#e0b98c', (0.21 - dr) / 0.05); over('#9c5236', sst(.05, .5, gorge) * 1.0)
over('#ecd0a0', sst(-.42, -.2, off)); over('#b4efdc', sst(-.02, .10, off)); over('#62d3d2', sst(.10, .75, off + .05 * noise(3, 4))); over('#3cb0cc', sst(.7, 2.0, off + .1 * noise(2, 6))); over('#2f90c0', sst(1.9, 3.4, off + .2 * noise(1.5, 8)))
def zat(x, y): j = min(nx - 1, max(0, int(round(x / W * (nx - 1))))); i = min(ny - 1, max(0, int(round(y / (H * K) * (ny - 1))))); return float(Z[i, j])
def grid(Zg, Cg, mat, name):
    me = bpy.data.meshes.new(name); V = np.stack([X.ravel(), Y.ravel(), Zg.ravel()], 1); i = np.arange((ny - 1) * nx).reshape(ny - 1, nx)[:, :-1].ravel(); F = np.stack([i, i + 1, i + nx + 1, i + nx], 1); me.vertices.add(len(V)); me.vertices.foreach_set('co', V.ravel().astype('f4')); me.loops.add(F.size); me.loops.foreach_set('vertex_index', F.ravel().astype('i4')); me.polygons.add(len(F)); me.polygons.foreach_set('loop_start', np.arange(0, F.size, 4, dtype='i4')); me.polygons.foreach_set('use_smooth', np.ones(len(F), bool))
    ca = me.color_attributes.new('Col', 'FLOAT_COLOR', 'POINT'); ca.data.foreach_set('color', np.concatenate([np.clip(Cg, 0, 1).reshape(-1, 3), np.ones((len(V), 1))], 1).astype('f4').ravel()); me.update(calc_edges=True); me.materials.append(mat); return link(bpy.data.objects.new(name, me))
grid(Z, C, vmat(0.9), 'land')
# the water: a clear skin over the painted ground
wm = cmat('#9fe6e6', 0.10, alpha=.16); box(W / 2, H * K / 2, -0.06, W - 0.05, H * K - 0.05, 0.03, wm, 0)
# waves: short white strokes that follow the shore, and a few out at sea
fm = cmat('#f4fbf6', .6); 
def stroke(x, u, l, a, w=.018): box(x, u * K, -.035, l, w, .012, fm, .004, (0, 0, a))
for i in range(150):
    x = R.uniform(.2, W - .2); k = R.random(); u = float(coast(np.array(x))) + (R.uniform(.02, .10) if k < .45 else R.uniform(.25, .42) if k < .7 else R.uniform(.7, 3.5)); s = float(coast(np.array(x + .05)) - coast(np.array(x - .05))) / .1; 
    if u < H - .15: stroke(x, u, R.uniform(.12, .34), math.degrees(math.atan(s * K)) * (1 if k < .7 else .3) + R.uniform(-4, 4))
# the board's sides, its frame, and the table it stands on (as map.py)
E = cmat('#5a3c22', 0.95, bump=0.5, scale=6); box(W / 2, H * K / 2, -0.62, W, H * K, 0.6, E, 0.02); FW = wood(0x7a4a26, 0x4a2a14, 0x9a6536); FY = wood(0x7a4a26, 0x4a2a14, 0x9a6536, along='Y')
box(W / 2, -0.17, -0.3, W + 0.7, 0.34, 0.95, FW, 0.06); box(W / 2, H * K + 0.17, -0.2, W + 0.7, 0.34, 1.15, FW, 0.06)
for x in (-0.17, W + 0.17): box(x, H * K / 2, -0.2, 0.34, H * K + 0.1, 1.13, FY, 0.06)
have = lambda n: os.path.exists(f'{HERE}/ply/{n}.ply')
def at(nm, x, u, rot=0, s=.1, h=None, dz=0, sat=1.1, val=1.02):
    if not have(nm): print('missing', nm); return
    y = u * K; put(nm, (x, y, zat(min(W, max(0, x)), y) - .02 + dz), rot, s=s, h=h, mat=vmat(.6, 0, True, sat, val))
# ---- a landmark for every level that there is
x, u = L[26]; at('mr_gate', x - .1, u + .55, 0, .1); at('mr_wagon', x + .62, u - .10, 24, .1); at('mr_pen', x + 1.55, u + .28, -6, .1); at('mr_stakes', x - 1.55, u - .05, 6, .1); at('mr_bridge', 5.6, .66, 0, .1, dz=.0 - zat(5.6, .66 * K) + .32)
for i, (dx, du, a) in enumerate([(1.22, .34, 60), (1.72, .20, -120), (1.92, .46, 20)]): at('f_Boar', x + dx, u + du, a, .22)
at('f_Basher', x - .62, u + .0, -20, .25); at('f_Nipper', x - .30, u - .10, 14, .24); at('f_Slinger', x + .06, u + .06, -30, .25); at('f_Basher', x - .92, u - .16, 30, .25); at('f_Lump', x - .15, u + .36, 8, .20)
x, u = L[27]; at('mr_flA', x - 1.42, u - .02, 0, .1); at('mr_flB', x + .02, u + .22, 0, .1); at('mr_flC', x + 1.48, u - .04, 0, .1); at('mr_flBr', x + 1.0, u + .06, 0, .1, dz=.27)
def fly(nm, x, u, z, rot, tip, s): y = u * K; put(nm, (x, y, zat(x, y) + z), rot, s=s, tilt=(tip, 0), mat=vmat(.6, 0, True, 1.1, 1.02))
fly('f_Basher', x - .60, u + .10, 1.02, -30, 40, .20); at('f_Nipper', x - 1.62, u - .30, 20, .24); at('f_Slinger', x - .12, u - .30, -14, .24); at('f_Grimtooth', x + 1.42, u - .40, 24, .26); at('f_Skarn', x + 1.86, u - .32, -20, .26)
# the pit: Tiny on his chain, those who came to watch on the steps, and those who are still on their way in through the king's mouth
x, u = L[28]; bz = .28 * .1 / 100; at('mr_bowl', x, u, 180, .1); at('f_TinyRoar', x - .26, u - .02, 20, h=.66, dz=.15, sat=.7, val=.66)
rows = [(2640 + 90 + 300 * k + 150, 90 + 165 * k) for k in range(6)]; pals = ['f_NipCheer', 'f_BasCheer', 'f_SliWave', 'f_SliSit', 'f_SlcCheer']
for k in (0, 2, 4):
    r, z = rows[k]
    for i in range(10 + 2 * k):
        for lo, hi in ((108, 214), (326, 432)):
            a = math.radians(lo + (hi - lo) * (i + .5 + .3 * (k % 4 == 2) + R.uniform(-.2, .2)) / (10 + 2 * k)); q = r * bz * 1000 / 10; gx, gy = x + math.cos(a) * r * .28 / 1000, u * K + math.sin(a) * r * .28 / 1000; nm = R.choice(pals)
            put(nm, (gx, gy, zat(x, u * K) - .02 + .15 + z * .28 / 1000), math.degrees(a) - 90 + R.uniform(-20, 20), h=(.17 if 'Sit' not in nm else .15), mat=vmat(.6, 0, True, 1.1, 1.02))
for i, (dx, du, nm, a) in enumerate([(-.12, -.80, 'f_Nipper', 172), (.10, -.86, 'f_Slinger', 188), (.02, -.96, 'f_Nipper', 200), (-.46, -.94, 'f_Basher', 150), (.44, -.98, 'f_Slicer', 214), (.30, -1.10, 'f_Nipper', 160)]): at(nm, x + dx, u + du, a, .17, dz=.15 if du > -.97 else 0)
# her garden, green in all that red: the house on its legs, and Granny out in front of it with those who came to steal her pumpkins
x, u = L[29]; at('mr_garden', x, u, 0, .1); at('f_Granny', x - .74, u - .84, 14, h=.66); at('f_Nipper', x + .58, u - .80, -50, .27); at('f_Slinger', x + .94, u - .74, -28, .28); at('f_Nipper', x + 1.30, u - .86, 60, .27); at('f_Basher', x - 1.32, u - .78, 40, .28)
# the hall over the sea, with its king in it, who has gone through the roof; and gnomes in the door who thought he was smaller
x, u = L[30]; ta = 9; at('mr_throne', x, u + .06, ta, .1)
def hall(nm, dx, dy, rot, h, z, **k): a = math.radians(ta); X0, Y0 = x, (u + .06) * K; put(nm, (X0 + dx * math.cos(a) - dy * math.sin(a), Y0 + dx * math.sin(a) + dy * math.cos(a), zat(X0, Y0) - .02 + z), rot + ta, h=h, mat=vmat(.6, 0, True, 1.1, 1.02), **k)
hall('f_King', 0, -.10, 8, 1.18, .715); [hall('f_KingGold', e * .632, .545, e * -62, .62, .77) for e in (-1, 1)]; [hall(nm, dx, dy, r_, .21, .712) for nm, dx, dy, r_ in (('f_Nipper', -.46, -.52, -24), ('f_Slinger', -.62, -.26, -60), ('f_Basher', .44, -.56, 24), ('f_Nipper', .60, -.28, 60))]
# Gull Harbor (NOTES 584): the quay, the ship on its hook, the lighthouse out on the breakwater; and three boats full of seafolk coming in
x, u = L[31]; put('mh_harbor', (x, u * K, -.03), 0, s=.125, mat=vmat(.6, 0, True, 1.12, 1.04))
def rowboat(bx, bu, rot, s=.10, crew=5):
    put('mh_boat', (bx, bu * K, -.03), rot, s=s, mat=vmat(.6, 0, True, 1.1, 1.02)); a = math.radians(rot)
    for i, (sx, sy) in enumerate([(-46, 106), (46, 106), (-46, 0), (46, 0), (0, -150)][:crew]):
        q = s / 100; px, py = sx * q, -sy * q; put('f_FinJeer' if i == 4 else 'f_FinRow' if i < 2 else 'f_FinRow2', (bx + px * math.cos(a) - py * math.sin(a), bu * K + px * math.sin(a) + py * math.cos(a), .0), rot, h=.17 if i < 4 else .22, mat=vmat(.6, 0, True, 1.1, 1.02))
rowboat(x + 1.02, u + 1.22, 204); rowboat(x - .02, u + 1.42, 174); rowboat(x + 2.0, u + .86, 238)
# the Drowned Fleet (NOTES 594): the three ships of the level, plank for plank, tied one behind the other, and their captain on the last of them, a good deal bigger than he is
x, u = L[32]; fs, fr = .0205, 99; fz = 1000 * fs / 100 - .035; put('mh_fleet', (x, u * K, fz), fr, s=fs, mat=vmat(.6, 0, True, 1.12, 1.04))
def aboard(nm, lx, ly, rot, h, lz=0, mt=None, **k): a = math.radians(fr); q = fs / 100; put(nm, (x + (lx * math.cos(a) + ly * math.sin(a)) * q, u * K + (lx * math.sin(a) - ly * math.cos(a)) * q, fz + lz * q), rot, h=h, mat=mt or vmat(.6, 0, True, 1.1, 1.02), **k)
aboard('f_Captain', -100, 7450, -10, .93, 12, mt=vmat(.6, 0, True, 1.24, .84)); [aboard(n_, x_, y_, r_, h_) for n_, x_, y_, r_, h_ in (('f_FinJeer', -1300, -8200, 20, .24), ('f_FinRow2', -700, -7200, -30, .2), ('f_FinJeer', -1700, -6300, -60, .24), ('f_FinJeer', -2600, 700, 30, .24), ('f_FinRow2', -3300, -800, -20, .2), ('f_FinJeer', -2900, -1900, -40, .24))]
# the Sunken City (NOTES 596): under a dome of water, that stands out of the sea like the glass over a clock; the tavern of Gull Harbor goes up out of it in its bubble, on the chain that still holds it
x, u = L[33]; rs = .0515; vm33 = vmat(.6, 0, True, 1.24, 1.04); put('mh_reef', (x, u * K, .10), 180, s=rs, mat=vm33); DR = 1.30
def dome(cx, cy, z0, r, mat, n=64, m=24, sq=.92):
    me = bpy.data.meshes.new('dome'); V, F = [], []
    for j in range(m + 1):
        e = j / m * math.pi / 2; rr = r * math.cos(e) * (1 + .010 * math.sin(e * 9)); z = z0 + r * sq * math.sin(e)
        for i in range(n): a = i / n * math.tau; V.append((cx + rr * math.cos(a) * (1 + .006 * math.sin(a * 5 + e * 7)), cy + rr * math.sin(a), z + .008 * math.sin(a * 7 + e * 5)))
    for j in range(m):
        for i in range(n): F.append((j * n + i, j * n + (i + 1) % n, (j + 1) * n + (i + 1) % n, (j + 1) * n + i))
    me.from_pydata(V, [], F); me.update(); me.materials.append(mat); [setattr(q, 'use_smooth', True) for q in me.polygons]; return link(bpy.data.objects.new('dome', me))
def film(col, edge, a0, a1, rough=.04, bl=.16, em=.10):      # clear in the middle, bright where it is seen from the side
    m = bpy.data.materials.new('film'); m.use_nodes = True; t = m.node_tree; N = t.nodes; N.clear(); o = N.new('ShaderNodeOutputMaterial'); mx = N.new('ShaderNodeMixShader'); tr = N.new('ShaderNodeBsdfTransparent'); tr.inputs[0].default_value = (*srgb(col), 1); lw = N.new('ShaderNodeLayerWeight'); lw.inputs[0].default_value = bl; rp = N.new('ShaderNodeMapRange'); rp.inputs[3].default_value = a0; rp.inputs[4].default_value = a1; pb = N.new('ShaderNodeBsdfPrincipled'); pb.inputs['Base Color'].default_value = (*srgb(edge), 1); pb.inputs['Roughness'].default_value = rough
    if 'Emission Color' in pb.inputs: pb.inputs['Emission Color'].default_value = (*srgb(edge), 1); pb.inputs['Emission Strength'].default_value = em
    t.links.new(lw.outputs['Facing'], rp.inputs[0]); t.links.new(rp.outputs[0], mx.inputs[0]); t.links.new(tr.outputs[0], mx.inputs[1]); t.links.new(pb.outputs[0], mx.inputs[2]); t.links.new(mx.outputs[0], o.inputs[0]); return m
wd = dome(x, u * K, -.06, DR, film('#d6f6f6', '#9fe9f2', .015, .62)); wd.visible_shadow = False
fm = cmat('#eefcf6', .6)
for i in range(150): a = i / 150 * math.tau; q = .5 + .5 * math.sin(i * 1.7) * math.sin(i * .61); ball(x + math.cos(a) * (DR + .015 + .035 * q), u * K + math.sin(a) * (DR + .015 + .035 * q), -.045, .018 + .026 * q, fm, (1.5, 1.5, .5), 8)
ss = .062; sz = 1.86; put('mh_sunk', (x + .05, u * K - .10, sz), 172, s=ss, mat=vmat(.6, 0, True, 1.2, 1.04)); bb = ball(x + .05, u * K - .10, sz, .46, film('#f4ffff', '#c4f4fa', .01, .85, .03, .22), (1, 1, 1), 48); bb.visible_shadow = False; put('mh_chain', (x + .05, u * K - .10, sz - .44), 0, s=ss * 1.9, mat=vmat(.5, 0, True, 1.0, 1.0))
for q, (a, r_, z_) in enumerate([(.4, .9, .55), (1.9, .95, .75), (3.6, .85, .5), (5.0, .9, .85), (2.7, .5, 1.05), (.9, .4, .95)]): ball(x + math.cos(a) * r_, u * K + math.sin(a) * r_, z_, .035 + .012 * (q % 3), film('#ffffff', '#ffffff', .1, 1), (1, 1, 1), 16)
sw = lambda nm, a, b, z, rot, s_: put(nm, (x + a, u * K + b, z), rot, s=s_, mat=vmat(.6, 0, True, 1.2, 1.06)); sw('f_FinSwim', -.66, -.52, .62, 74, .20); sw('f_FinSwim', .70, -.40, .74, -66, .19); sw('f_ShaSwim', .12, -.78, .46, 84, .19)
# the Shell Theatre (NOTES 599): the big shell open, its lower half the stage; and she is singing, on the cord one takes for a rope
x, u = L[34]; ts = .0292; put('mh_stage', (x, u * K, .06), 180, s=ts, mat=vmat(.6, 0, True, 1.16, 1.04)); tz = .06 + 6.296 * ts + .004; put('f_Siren', (x, u * K - .07, tz), 5, s=.165, mat=vmat(.6, 0, True, 1.24, 1.06))
for i, (dx, dy, r_) in enumerate([(-.62, -.86, 172), (-.30, -.96, 184), (.34, -.92, 190), (.66, -.84, 166), (-.98, -.62, 140), (1.0, -.60, 216)]): put('f_FinJeer' if i % 2 else 'f_FinRow2', (x + dx, u * K + dy, tz), r_, h=.25, mat=vmat(.6, 0, True, 1.1, 1.02))
# the Beach of Wrecks (NOTES 602): a tongue of sand under the red hills, with the bones of a ship on it, a lighthouse and a crown; and the one who lives in the other ship, a good deal bigger than he is
x, u = L[35]; bs = .0445; put('mh_wrecks', (x, u * K, .05), 180, s=bs, mat=vmat(.6, 0, True, 1.14, 1.04)); put('f_Clatter', (x - .02, u * K - .22, .05 + .70 * bs), 6, s=.114, mat=vmat(.6, 0, True, 1.22, 1.06))
# ---- the goblins' hills
for nm, x, u, s in [('mr_mesa1', 7.1, 3.05, .085), ('mr_mesa0', 10.72, 2.36, .07), ('mr_mesa2', 9.3, 2.95, .075), ('mr_mesa3', 15.1, 3.2, .08), ('mr_butte0', .55, 2.35, .08), ('mr_butte1', 15.4, 3.9, .08), ('mr_butte3', .5, 4.35, .07), ('mr_butte1', 2.6, 2.75, .06), ('mr_butte0', 11.3, 1.5, .05), ('mr_arch', 3.05, 4.40, .08), ('mr_table', 8.75, 3.85, .08), ('mr_needle', 6.6, 4.05, .07), ('mr_needle', 15.2, 1.2, .07), ('mr_table', 7.0, .5, .05)]: at(nm, x, u, 0, s)
KEEP = [(x26, y26, 2.75, .95) for x26, y26 in [L[26]]] + [(L[35][0], L[35][1] - .35, 1.7, .95)] + [(5.6, .66, .75, .5)] + [(L[27][0], L[27][1], 2.4, .8)] + [(L[28][0], L[28][1] - .7, 1.5, 1.9)] + [(L[29][0], L[29][1] + .1, 1.75, 1.0), (L[29][0], 3.35, 1.7, .4)] + [(L[30][0], L[30][1] + .1, 1.35, 1.2)]   # nothing of the land's own on top of what is told there
placed = []
for names, h0, n in [(('mr_boul', 'mr_boul2'), (.12, .3), 46), (('mr_juni', 'mr_juni2'), (.24, .42), 34), (('mr_pear', 'mr_barrel', 'mr_agave', 'mr_sage', 'mr_sage'), (.10, .2), 120)]:
    c = 0
    for _ in range(n * 30):
        if c >= n: break
        x, y = R.uniform(.15, W - .15), R.uniform(.1, 5.0 * K); i, j = int(y / (H * K) * (ny - 1)), int(x / W * (nx - 1))
        if any(abs(x - q[0]) < q[2] and -.45 < y / K - q[1] < q[3] for q in KEEP) or dr[i, j] < .30 or dw[i, j] < .34 or off[i, j] > -.36 or min(math.hypot((x - p[0]) / 1.5, y - p[1] - .3) for p in lvl) < 1.0 or any((x - q[0]) ** 2 + (y - q[1]) ** 2 < .06 for q in placed): continue
        placed.append((x, y)); c += 1; at(R.choice(names), x, y / K, R.uniform(0, 360), h=R.uniform(*h0))
# ---- the sea: stacks of rock out of the water
for nm, x, u, s in [('mr_butte2', 15.55, 6.0, .045), ('mr_needle', 12.35, 5.75, .05), ('mr_boul', 9.4, 5.9, None), ('mr_boul', 6.1, 6.6, None)]: at(nm, x, u, 30, s or .1, h=None if s else .26, sat=.7, val=.95)
for nm, x, u, s in [('mh_stack0', .75, 7.55, .055), ('mh_stack2', 3.35, 8.15, .05), ('mh_stack1', 1.65, 8.35, .042)]: put(nm, (x, u * K, -.08), 30 * x, s=s, mat=vmat(.6, 0, True, 1.0, 1.0))
put('mh_buoy', (3.05, 7.15 * K, -.03), 20, s=.12, mat=vmat(.6, 0, True, 1.1, 1.02))
sun((38, 18, 30), 3.4, '#ffe6bc', 5); area((-6, -6, 14), (8, 6, 0), 10, 900, '#bcd6ff'); area((22, 14, 9), (9, 7, 0), 6, 900, '#ffc070')
cx, cy = W / 2, H * K / 2; D = 30; cy += 0.16; cam = camera((cx, cy - math.cos(T) * D, math.sin(T) * D), (cx, cy, 0), ortho=W + 1.2)
bpy.context.scene.render.resolution_x, bpy.context.scene.render.resolution_y = 1920, 1080; bpy.context.view_layer.update()
json.dump({n: [round(q * 100, 2) for q in project((P[n][0], P[n][1] - 0.72, zat(P[n][0], P[n][1] - .72)))] for n in P}, open(HERE + '/map2.json', 'w'))
RW = int(os.environ.get('RW', 1920)); render(OUT, RW, RW * 9 // 16, int(os.environ.get('SPP', 40)), expo=0.35, look='Base Contrast'); print('wrote', OUT)
