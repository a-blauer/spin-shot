# (NOTES 401) the menus' small parts, straight on: signs, buttons, frames, tokens, jars, tags. parts.py [names,comma]
import sys; sys.path.insert(0, '/home/claude/dmh-web/tools/menu_art'); from kit import *
ONLY = sys.argv[1].split(',') if len(sys.argv) > 1 else None; OUT = HERE + '/parts/'; os.makedirs(OUT, exist_ok=True)
def stage(w, h, fn, name, spp=48, amb=0.5):   # a picture w by h, 100 pixels to the unit, looking straight at the xz plane
    if ONLY and name not in ONLY: return
    reset(); world('#ffffff', amb); fn(w / 100, h / 100); area((-3.2, -5, 6), (0, 0, 0), 3.2, 640, '#fff0d8'); area((4, -5, -2), (0, 0, 0), 3, 60, '#ffd0a0'); camera((0, -12, 0), (0, 0, 0), ortho=w / 100); render(OUT + name + '.png', w, h, spp, alpha=True)
def nail(x, z, y=-.1, r=.045): ball(x, y, z, r, cmat('#d8a840', .3, metal=.8), (1, .5, 1), 16)
def rboard(W, H, mat, y=0, th=.16, bev=.05, chip=0.0, seed=1, r=.14):   # a board with soft, hand-cut corners
    import bmesh; R = random.Random(seed); P = []; n = 7
    for cx, cz, a0 in [(W / 2 - r, H / 2 - r, 0), (-W / 2 + r, H / 2 - r, 90), (-W / 2 + r, -H / 2 + r, 180), (W / 2 - r, -H / 2 + r, 270)]: P += [(cx + r * math.cos(math.radians(a0 + 90 * i / n)), cz + r * math.sin(math.radians(a0 + 90 * i / n))) for i in range(n + 1)]
    Q = []
    for i, (x, z) in enumerate(P): x2, z2 = P[(i + 1) % len(P)]; m = max(1, int(math.hypot(x2 - x, z2 - z) / .16)); Q += [(x + (x2 - x) * k / m + (R.random() - .5) * chip, z + (z2 - z) * k / m + (R.random() - .5) * chip) for k in range(m)]
    bm = bmesh.new(); f = bm.faces.new([bm.verts.new((x, -th / 2, z)) for x, z in Q]); e = bmesh.ops.extrude_face_region(bm, geom=[f]); [setattr(v, 'co', v.co + Vector((0, th, 0))) for v in e['geom'] if isinstance(v, bmesh.types.BMVert)]; bmesh.ops.recalc_face_normals(bm, faces=bm.faces); me = bpy.data.meshes.new('b'); bm.to_mesh(me); bm.free(); o = link(bpy.data.objects.new('b', me)); me.materials.append(mat); o.location = (0, y, 0)
    b = o.modifiers.new('b', 'BEVEL'); b.width = bev; b.segments = 4; b.limit_method = 'ANGLE'; b.angle_limit = math.radians(40); [setattr(p, 'use_smooth', True) for p in me.polygons]; o.modifiers.new('w', 'WEIGHTED_NORMAL'); return o
PAL = {'red': (0xc23a26, 0x8a2214, 0xd9553a), 'wood': (0x8a5a34, 0x5c3820, 0xa97746), 'green': (0x6f9a34, 0x4a6c20, 0x8ab84a), 'gold': (0xd99a2a, 0xa86c14, 0xf0bc4c), 'ink': (0x3e2a1a, 0x281a0f, 0x523a26), 'pale': (0xd9b884, 0xb08c58, 0xecd2a2)}
def btn(k):
    def f(w, h): rboard(w - .16, h - .16, wood(*PAL[k], scale=1.1), 0, .2, .07, .012, 3, .2); [nail(s * (w / 2 - .27), 0, -.12) for s in (-1, 1)]
    return f
for k in PAL: stage(480, 128, btn(k), 'btn_' + k)
def sign(k):   # a tab: a board on two ropes
    def f(w, h):
        o = rboard(w - .2, h - .62, wood(*PAL[k], scale=1.0), 0, .2, .07, .02, 5, .16); o.location.z = -.2; rp = cmat('#c9a468', .9, bump=.4, scale=40)
        for s in (-1, 1): x = s * (w / 2 - .42); tube([(x, -.02, h / 2 + .1), (x, -.02, .1)], .032, rp); ball(x, -.12, h / 2 - .52, .06, cmat('#3a2616'), (1, .4, 1), 14)
    return f
for k in ('wood', 'red', 'ink'): stage(360, 170, sign(k), 'sign_' + k)
def frame(w, h):   # a log frame round an empty middle
    F, V = wood(0x7a4c28, 0x4c2c14, 0x99683a, scale=.8), wood(0x7a4c28, 0x4c2c14, 0x99683a, scale=.8, along='Z'); t = .34
    for s in (-1, 1): box(0, 0, s * (h / 2 - t / 2 - .08), w - .16, .3, t, F, .11, seg=5)
    for s in (-1, 1): box(s * (w / 2 - t / 2 - .08), .02, 0, t, .3, h - .3, V, .11, seg=5)
    cr = cmat('#b98a4c', .85, bump=.5, scale=30)
    for sx in (-1, 1):
        for sz in (-1, 1):
            x, z = sx * (w / 2 - t / 2 - .08), sz * (h / 2 - t / 2 - .08)
            for i in range(4): a = (i - 1.5) * .085; tube([(x - .21 + a * .3, -.19, z + a + .16 * sx * sz), (x, -.24, z + a), (x + .21 + a * .3, -.19, z + a - .16 * sx * sz)], .034, cr)
stage(640, 640, frame, 'frame')
def token(col, rim='#8a5a34', num=False, dark=1.0):   # a painted disc in a turned wooden rim
    def f(w, h):
        r = w / 2 - .1; bpy.ops.mesh.primitive_torus_add(major_radius=r - .13, minor_radius=.13, major_segments=64, minor_segments=16, rotation=(math.radians(90), 0, 0)); o = bpy.context.object; o.data.materials.append(cmat(rim, .5, bump=.12, scale=5)); bpy.ops.object.shade_smooth(); cyl(0, .02, 0, r - .12, .12, cmat(col, .55, bump=.1, scale=4), (90, 0, 0), 64, .03)
        for i in range(8): a = i * math.pi / 4 + .39; nail(math.cos(a) * (r - .13), math.sin(a) * (r - .13), -.13, .026)
    return f
for n, c, rm in [('done', '#6f9a34', '#7a4c28'), ('open', '#e0a02e', '#c23a26'), ('shut', '#6a6258', '#4c4238'), ('boss', '#c23a26', '#3a2616'), ('beh', '#5a1c1c', '#d99a2a'), ('blank', '#f2dfb4', '#7a4c28'), ('dark', '#2c1d11', '#8a5a34')]: stage(200, 200, token(c, rm), 'tok_' + n)
def glass(col=0xffffff, rough=.04):
    m = bpy.data.materials.new('g'); m.use_nodes = True; N, L = nt(m); b = N['Principled BSDF']; b.inputs['Base Color'].default_value = (*srgb(col), 1); b.inputs['Roughness'].default_value = rough; b.inputs['Alpha'].default_value = .16; b.inputs['Specular IOR Level'].default_value = .9; return m
def jar(cap):   # a preserving jar, its lid tied down with cloth; the mod's picture goes inside
    def f(w, h):
        g = glass(0xd8f0e0); pr = [(0, -1.12), (.62, -1.12), (.74, -1.02), (.76, -.8), (.76, .42), (.7, .62), (.54, .74), (.52, .86)]; vs, fs, n = [], [], 48
        for r, z in pr: vs += [(r * math.cos(2 * math.pi * i / n), r * math.sin(2 * math.pi * i / n), z) for i in range(n)]
        for k in range(len(pr) - 1): fs += [(k * n + i, k * n + (i + 1) % n, (k + 1) * n + (i + 1) % n, (k + 1) * n + i) for i in range(n)]
        me = bpy.data.meshes.new('j'); me.from_pydata(vs, [], fs); [setattr(p, 'use_smooth', True) for p in me.polygons]; me.materials.append(g); o = link(bpy.data.objects.new('j', me)); s = o.modifiers.new('s', 'SOLIDIFY'); s.thickness = .03
        cyl(0, 0, .98, .6, .2, cmat(cap, .8, bump=.3, scale=10), n=40, bev=.05); cyl(0, 0, .84, .66, .1, cmat(cap, .8, bump=.3, scale=10), n=20, r2=.56); tube([(.59 * math.cos(a / 8 * math.pi), .59 * math.sin(a / 8 * math.pi), .9) for a in range(17)], .028, cmat('#e8d0a0', .9)); cyl(0, 0, -1.02, .7, .06, cmat('#c9e0c0', .3, alpha=.4), n=40)
    return f
for n, c in [('red', '#b8402c'), ('green', '#6a8a34'), ('gold', '#d99a2a'), ('blue', '#4a7f96'), ('grey', '#6a6258')]: stage(170, 240, jar(c), 'jar_' + n, 40)
def shelf(w, h): box(0, 0, .08, w + 1, .5, .2, wood(*PAL['wood'], scale=.7), .05); [box(x, .05, -.14, .16, .36, .34, wood(*PAL['ink'], along='Z'), .04) for x in (-w / 2 + 1, w / 2 - 1)]
stage(900, 60, shelf, 'shelf')
def tag(k):
    def f(w, h):
        o = rboard(w - .5, h - .16, wood(*PAL[k], scale=1.3), 0, .12, .04, .012, 8, .16); o.location.x = .12; cyl(-w / 2 + .56, -.07, 0, .09, .05, cmat('#2a1a0e'), (90, 0, 0), 20); tube([(-w / 2 + .56, -.12, 0), (-w / 2 + .3, -.14, .12), (-w / 2 - .1, -.1, .1)], .03, cmat('#c9a468', .9))
    return f
for k in ('pale', 'wood', 'red'): stage(300, 96, tag(k), 'tag_' + k)
print('done')
def cloudp(w, h):
    m = cmat('#fff6e8', .95); R2 = random.Random(3)
    for x, z, r in [(-1.0, -.12, .5), (-.45, .16, .68), (.25, .26, .74), (.85, .0, .56), (1.35, -.2, .38), (-1.45, -.24, .34), (0, -.2, .6)]: ball(x, R2.uniform(-.2, .2), z, r, m, (1, .8, .86), 40)
stage(400, 220, cloudp, 'cloud')
def icon(fn): return lambda w, h: fn()
def i_gate():
    P_ = cmat('#ecd29c', .85); [setattr(box(x, 0, 0, .62, .06, 1.2, P_, .02), 'rotation_euler', (0, 0, r)) for x, r in ((-.58, .35), (0, -.35), (.58, .35))]; tube([(-.75, -.2, -.35), (-.4, -.2, .0), (0, -.2, -.1), (.35, -.2, .3)], .045, cmat('#b8402c', .7)); [ball(.6 + d, -.24, .36 + e, .04, cmat('#b8402c')) for d, e in ((0, 0),)]; [tube([(.6 - .14, -.22, .36 + .14 * s), (.6 + .14, -.22, .36 - .14 * s)], .045, cmat('#b8402c', .7)) for s in (-1, 1)]
def i_mods(): put('toads', (0, 0, -.72), 20, h=1.45, mat=vmat(.5, 0, True, 1.15))
def i_train():
    for r, c, y in ((.78, '#f2dfb4', 0), (.62, '#3f7a94', -.03), (.44, '#f2dfb4', -.06), (.27, '#c8351f', -.09)): cyl(0, y, 0, r, .1, cmat(c, .7), (90, 0, 0), 48, .02)
    tube([(.62, -1.0, .62), (.02, -.14, .02)], .035, cmat('#7a4c28'), bez=False); [setattr(box(.56 + d, -.92, .56 + d, .03, .2, .22, cmat('#f2bb3c'), .01), 'rotation_euler', (0, a, 0)) for d, a in ((0, .78), (0, -.78))]
def i_jewel():
    bpy.ops.mesh.primitive_torus_add(major_radius=.52, minor_radius=.11, major_segments=64, minor_segments=20, location=(0, 0, -.22), rotation=(math.radians(80), 0, 0)); o = bpy.context.object; o.data.materials.append(cmat('#e8a82e', .25, metal=.9)); bpy.ops.object.shade_smooth(); cyl(0, 0, .5, .3, .24, cmat('#38b088', .12), n=8, r2=.2); cyl(0, 0, .3, .08, .2, cmat('#38b088', .12), n=8, r2=.3)
def i_lect():
    c = cmat('#4a7a3a', .7); [setattr(box(s * .5, .04, -.02, .98, .1, 1.24, c, .04), 'rotation_euler', (0, 0, s * -.24)) for s in (-1, 1)]; [setattr(box(s * .48, -.08, .0, .9, .12, 1.1, cmat('#f4e4bc', .9), .04), 'rotation_euler', (0, 0, s * -.24)) for s in (-1, 1)]; [box(s * .48, -.24, .3 - k * .2, .6, .03, .04, cmat('#a88a5c'), 0, (0, 0, s * -13)) for s in (-1, 1) for k in range(4)]
def i_ward():
    pr = [(.98, -.66), (.7, -.62), (.6, -.5), (.5, -.1), (.36, .3), (.22, .62), (.1, .86), (.0, .98)]; n = 48; vs, fs = [], []
    for k, (r, z) in enumerate(pr): sx = max(0, z + .1) ** 2 * .35; vs += [(sx + r * math.cos(6.2832 * i / n), r * math.sin(6.2832 * i / n) * .8, z) for i in range(n)]
    for k in range(len(pr) - 1): fs += [(k * n + i, k * n + (i + 1) % n, (k + 1) * n + (i + 1) % n, (k + 1) * n + i) for i in range(n)]
    me = bpy.data.meshes.new('h'); me.from_pydata(vs, [], fs); [setattr(p, 'use_smooth', True) for p in me.polygons]; me.materials.append(cmat('#cc3322', .8, bump=.2, scale=14)); o = link(bpy.data.objects.new('h', me)); s = o.modifiers.new('s', 'SOLIDIFY'); s.thickness = .05; cyl(0, 0, -.44, .62, .16, cmat('#5a3a20', .7), n=48, bev=.02).__setattr__('scale', (1, .82, 1)); box(0, -.52, -.44, .22, .08, .2, cmat('#f0b83c', .3, metal=.8), .03)
def i_rec():
    g = cmat('#eeb038', .22, metal=.85); pr = [(.0, -.12), (.2, -.1), (.42, .12), (.52, .5), (.54, .78), (.5, .78), (.4, .3), (.0, .05)]; n = 48; vs = [(r * math.cos(6.2832 * i / n), r * math.sin(6.2832 * i / n), z) for r, z in pr for i in range(n)]; fs = [(k * n + i, k * n + (i + 1) % n, (k + 1) * n + (i + 1) % n, (k + 1) * n + i) for k in range(len(pr) - 1) for i in range(n)]; me = bpy.data.meshes.new('c'); me.from_pydata(vs, [], fs); [setattr(p, 'use_smooth', True) for p in me.polygons]; me.materials.append(g); link(bpy.data.objects.new('c', me))
    [tube([(s * .5, 0, .66), (s * .82, 0, .68), (s * .84, 0, .34), (s * .4, 0, .16)], .055, g) for s in (-1, 1)]; cyl(0, 0, -.28, .08, .4, g, n=24); cyl(0, 0, -.5, .3, .1, g, n=40, bev=.02); box(0, 0, -.72, .84, .6, .34, cmat('#5a3a20', .6), .05); ball(0, -.5, .42, .13, cmat('#c8351f', .4), (1, .4, 1), 20)
def i_set():
    m = cmat('#b98a4c', .5, bump=.1); cyl(0, 0, 0, .56, .3, m, (90, 0, 0), 48, .04); [setattr(box(.66 * math.sin(a), 0, .66 * math.cos(a), .26, .3, .32, m, .05), 'rotation_euler', (0, a, 0)) for a in [i * math.pi / 4 for i in range(8)]]; cyl(0, -.12, 0, .24, .2, cmat('#4a2e18', .8), (90, 0, 0), 32, .02)
def i_shop(): put('dressform', (0, 0, -.8), 0, h=1.6, mat=vmat(.6))
for n, f in (('gate', i_gate), ('mods', i_mods), ('trainer', i_train), ('gunshop', i_jewel), ('lectern', i_lect), ('wardrobe', i_ward), ('records', i_rec), ('settings', i_set), ('shop', i_shop)): stage(200, 200, icon(f), 'ic_' + n)
def ring(col, metal=0.0):
    def f(w, h):
        r = w / 2 - .06; bpy.ops.mesh.primitive_torus_add(major_radius=r - .16, minor_radius=.15, major_segments=80, minor_segments=18, rotation=(math.radians(90), 0, 0)); o = bpy.context.object; o.data.materials.append(cmat(col, .35 if metal else .5, metal=metal, bump=.1, scale=5)); bpy.ops.object.shade_smooth(); [nail(math.cos(a) * (r - .16), math.sin(a) * (r - .16), -.15, .04) for a in [i * math.pi / 4 + .39 for i in range(8)]]; [leaf((-.02 + .13 * d, -.3 - .02 * abs(d), -r + .2 + .05 * abs(d)), .42, c, Euler((math.radians(80), 0, math.radians(180 + d * 48))), 'oak') for d, c in ((-2, '#5c7a2e'), (2, '#5c7a2e'), (-1, '#7f9a3e'), (1, '#7f9a3e'))]; ball(0, -.38, -r + .2, .075, cmat('#c8281c', .3), n=14)
    return f
stage(300, 300, ring('#8a5a34'), 'ring'); stage(300, 300, ring('#e0a030', .85), 'ring_gold')
