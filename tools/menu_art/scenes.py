# (NOTES 401) a room for every page of the menu. scenes.py name out.png
import sys; sys.path.insert(0, '/home/claude/dmh-web/tools/menu_art'); from kit import *
N, OUT = sys.argv[1], sys.argv[2]; reset(); R = random.Random(4)
WL, WD, WP = wood(0x8a5c34, 0x5a381e, 0xa87844), wood(0x5c3a20, 0x38220f, 0x744c2a), wood(0xb98a54, 0x8a6236, 0xd0a56c)
WLv, WDv, FL = wood(0x8a5c34, 0x5a381e, 0xa87844, along='Z'), wood(0x5c3a20, 0x38220f, 0x744c2a, along='Z'), wood(0x7a5030, 0x4a2e18, 0x946640, along='Y')
G = lambda n, *a, **k: put(n, *a, mat=vmat(k.pop('rough', .65), k.pop('glow', 0.0), True, k.pop('sat', 1.08), k.pop('val', 1.0)), **k)
def lantern(x, y, z, s=1.0, e=40, drop=1.0):   # a hanging lantern with a flame in it
    m, gl = cmat('#3a2616', .5), cmat('#ffb040', .4, glow=14); cyl(x, y, z, .11 * s, .2 * s, gl, n=12); [cyl(x + .12 * s * math.cos(a), y + .12 * s * math.sin(a), z, .012 * s, .26 * s, m, n=8) for a in (0, 1.57, 3.14, 4.71)]; cyl(x, y, z + .17 * s, .16 * s, .1 * s, m, n=12, r2=.05 * s); cyl(x, y, z - .14 * s, .15 * s, .04 * s, m, n=12); tube([(x, y, z + .2 * s), (x, y, z + .2 * s + drop)], .012, m); lamp((x, y - .25, z), e, '#ffb050', .12)
def candle(x, y, z, h=.2, e=8): cyl(x, y, z + h / 2, .035, h, cmat('#f2e2c0', .5), n=16); ball(x, y, z + h + .05, .022, cmat('#ffc050', .4, glow=30), (1, 1, 2.2), 10); lamp((x, y - .05, z + h + .1), e, '#ffb050', .04)
def beam(x0, x1, y, z, t=.24): box((x0 + x1) / 2, y, z, x1 - x0, t, t, WD, .04)
def rug(x, y, rx, ry, cols, z=.012): [cyl(x, y, z + i * .004, 1, .012, cmat(c, .95, bump=.4, scale=60), n=64).__setattr__('scale', (rx * (1 - i * .16), ry * (1 - i * .16), 1)) for i, c in enumerate(cols)]
def books(x, y, z, n=8, s=1.0, cols=('#a8402c', '#5a7a34', '#3f6a78', '#c98a2e', '#6a4428', '#8a5a34')):
    for i in range(n): w, h = R.uniform(.05, .09) * s, R.uniform(.24, .36) * s; box(x + w / 2, y, z + h / 2, w - .006, .22 * s, h, cmat(R.choice(cols), .7), .012, (0, R.choice([0, 0, 0, 6]), 0)); x += w
    return x
def sky(y, z0, z1, cols, w=90, e=1.0):   # a painted sky a long way off
    bpy.ops.mesh.primitive_plane_add(size=1, location=(0, y, (z0 + z1) / 2), rotation=(math.radians(90), 0, 0)); o = bpy.context.object; o.scale = (w, z1 - z0, 1); m = bpy.data.materials.new('sk'); m.use_nodes = True; Nn, L = nt(m); em = Nn.new('ShaderNodeEmission'); tc = Nn.new('ShaderNodeTexCoord'); sp = Nn.new('ShaderNodeSeparateXYZ'); rp = Nn.new('ShaderNodeValToRGB'); el = rp.color_ramp.elements; el[0].color = (*srgb(cols[0]), 1); el[1].color = (*srgb(cols[-1]), 1)
    for i, c in enumerate(cols[1:-1]): q = el.new((i + 1) / (len(cols) - 1)); q.color = (*srgb(c), 1)
    L.new(tc.outputs['Generated'], sp.inputs[0]); L.new(sp.outputs['Y'], rp.inputs[0]); L.new(rp.outputs[0], em.inputs[0]); em.inputs[1].default_value = e; L.new(em.outputs[0], Nn['Material Output'].inputs[0]); o.data.materials.append(m)
def cloud(x, y, z, s, c='#fff0dc'): [ball(x + dx * s, y, z + dz * s, r * s, cmat(c, .9, glow=.55), (1, .5, .8), 20) for dx, dz, r in ((0, 0, 1), (1.1, -.2, .75), (-1.1, -.25, .7), (.5, .45, .7), (1.9, -.4, .45), (-1.8, -.45, .4))]
def ward():   # the dressing room, in autumn: warm boards, orange leaves, pumpkins, a round stand in front of a round window
    world('#7a5a3c', .5); floor(-6, 6, -4, 2.3, 0, FL, 16); planks(-6, 6, 0, 4.6, 2.3, WLv, 26, vert=True); box(0, 2.2, .14, 12, .1, .28, WD, .03); beam(-6, 6, 2.1, 4.35, .3); [box(x, 2.12, 2.2, .3, .3, 4.4, WDv, .05) for x in (-4.6, 1.15)]
    x0 = -1.75; ring = cmat('#6a4224', .5, bump=.15, scale=6); bpy.ops.mesh.primitive_torus_add(major_radius=1.42, minor_radius=.16, major_segments=80, minor_segments=16, location=(x0, 2.18, 2.35), rotation=(math.radians(90), 0, 0)); bpy.context.object.data.materials.append(ring); bpy.ops.object.shade_smooth()   # the window: an orange evening through it
    bpy.ops.mesh.primitive_circle_add(vertices=80, radius=1.4, fill_type='NGON', location=(x0, 2.24, 2.35), rotation=(math.radians(90), 0, 0)); o = bpy.context.object; m = bpy.data.materials.new('sky'); m.use_nodes = True; Nn, L = nt(m); em = Nn.new('ShaderNodeEmission'); tc = Nn.new('ShaderNodeTexCoord'); sp = Nn.new('ShaderNodeSeparateXYZ'); rp = Nn.new('ShaderNodeValToRGB'); mr = Nn.new('ShaderNodeMapRange'); mr.inputs[1].default_value = -1.4; mr.inputs[2].default_value = 1.4; e = rp.color_ramp.elements; e[0].color = (*srgb('#ffd890'), 1); e[1].color = (*srgb('#c8562a'), 1); q = e.new(.45); q.color = (*srgb('#f5a04a'), 1); L.new(tc.outputs['Object'], sp.inputs[0]); L.new(sp.outputs['Y'], mr.inputs[0]); L.new(mr.outputs[0], rp.inputs[0]); L.new(rp.outputs[0], em.inputs[0]); em.inputs[1].default_value = 1.5; L.new(em.outputs[0], Nn['Material Output'].inputs[0]); o.data.materials.append(m)
    ball(x0 + .5, 2.2, 2.05, .27, cmat('#fff0b0', .5, glow=5), (1, .05, 1))
    for hx, hw, hh, c in [(-.7, 1.3, .62, '#c86a30'), (.75, 1.2, .5, '#b85a28'), (0, 1.6, .3, '#7a4a24')]:   # hills and firs against it
        n = 24; V = [(max(-1.36, min(1.36, hx + hw * (i / n * 2 - 1))), 0, 0) for i in range(n + 1)]; V = [(x, 0, -math.sqrt(max(0, 1.38 ** 2 - x * x)) + max(0, hh * (1 - ((x - hx) / hw) ** 2)) + .35) for x, _, _ in V] + [(x, 0, -math.sqrt(max(0, 1.38 ** 2 - x * x))) for x, _, _ in V[::-1]]; me = bpy.data.meshes.new('h'); me.from_pydata(V, [], [tuple(range(len(V)))]); me.materials.append(cmat(c, .9, glow=.35)); o = link(bpy.data.objects.new('h', me)); o.location = (x0, 2.215 - .004 * hw, 2.35)
    for fx, fh in [(-.95, .6), (-.7, .8), (-.45, .5), (.85, .6), (1.02, .45)]: z0 = 2.35 - math.sqrt(1.38 ** 2 - fx * fx) + .3; [cyl(x0 + fx, 2.2, z0 + fh * (.3 + .25 * k), .17 * fh * (1.5 - .4 * k), fh * .42, cmat('#4a3a1e', .9, glow=.1), n=14, r2=0).__setattr__('scale', (1, .05, 1)) for k in range(3)]
    for a in (0, 90): box(x0, 2.16, 2.35, 2.8 if a == 0 else .07, .06, .07 if a == 0 else 2.8, ring, .02)
    for t in range(90): a = t / 90 * 6.283 + R.random() * .1; rr = 1.52 + R.uniform(-.09, .16); leaf((x0 + rr * math.cos(a), 2.0 - R.random() * .12, 2.35 + rr * math.sin(a)), R.uniform(.16, .3), R.choice(AUT), Euler((math.radians(90 + R.uniform(-35, 35)), R.uniform(-.5, .5), R.uniform(0, 6.28))), R.choice(['maple', 'oak']), R)   # a wreath round it
    cyl(x0, .25, .06, 1.0, .12, WP, n=64, bev=.03); cyl(x0, .25, .16, .84, .1, cmat('#c96a2a', .8, bump=.2, scale=20), n=64, bev=.03); bpy.ops.mesh.primitive_torus_add(major_radius=.92, minor_radius=.03, major_segments=64, location=(x0, .25, .13)); bpy.context.object.data.materials.append(cmat('#d9a440', .3, metal=.8)); rug(x0, .1, 1.9, 1.25, ['#8a3a1e', '#d98a34', '#a84a22', '#e8b860'])
    garland((-4.7, 1.9, 4.1), (-1.75, 1.9, 4.2), .42, 90, .2, seed=2); garland((-1.75, 1.9, 4.2), (1.2, 1.9, 4.1), .42, 90, .2, seed=3); garland((1.2, 1.9, 4.1), (5.6, 1.9, 4.1), .5, 110, .2, seed=5)
    G('pumpkin', (-3.35, .9, 0), 20, h=.62, sat=1.2); G('pumpkin', (-3.95, .45, 0), 80, h=.42, sat=1.2); G('pumpkin', (-.15, .95, 0), 140, h=.5, sat=1.2); G('pumpkin', (.3, .5, 0), 50, h=.32, sat=1.2); G('toads_or', (-3.0, .35, 0), 40, h=.34); G('toads_or', (.0, .3, 0), 200, h=.26)
    G('hatstand', (-3.95, 1.6, 0), 30, h=2.0); G('dressform', (.45, 1.6, 0), -20, h=1.75); lantern(-3.2, 1.0, 2.95, 1.1, 45, 1.3); lantern(-.3, 1.0, 2.95, 1.1, 45, 1.3)
    G('wardrobe', (3.1, 1.6, 0), 90, h=3.3); G('mirror', (4.7, 1.6, 0), -15, h=2.2); G('crate', (2.0, .8, 0), 20, h=.5); G('basket', (2.0, .75, .5), 0, h=.35)
    for i in range(46): leaf((R.uniform(-5, 1.4), R.uniform(-1.6, 1.5), .03), R.uniform(.1, .2), R.choice(AUT), Euler((R.uniform(-.25, .25), R.uniform(-.25, .25), R.uniform(0, 6.28))), 'maple', R)
    area((-3, -4, 5), (x0, .5, 1.2), 3, 420, '#ffe8cc'); area((x0 + .4, 1.9, 2.6), (x0, -2, .5), 1.6, 160, '#ff9a4c'); area((4, -4, 4.5), (3, 1, 1), 3, 200, '#ffcf98'); camera((0, -7.2, 1.85), (0, 1, 1.78), 50); render(OUT, 1920, 1080, int(os.environ.get('SPP', 48)), expo=-.25, look='Base Contrast')
def bench():   # Fernwick's workshop: a boarded wall to hang shelves on, the bench along the bottom
    world('#6a5038', .5); planks(-6, 6, .6, 5.2, 2.2, wood(0x6e4c30, 0x46301c, 0x876042), 13); [box(x, 2.1, 2.9, .26, .2, 4.8, WDv, .05) for x in (-4.95, -2.92, 1.72, 4.95)]; beam(-6, 6, 2.0, 4.72, .3)
    box(0, 1.1, .78, 12, 2.4, .16, WP, .04); box(0, -.12, .6, 12, .1, .22, WL, .03); [box(x, .3, .1, .22, .22, 1.2, WDv, .03) for x in (-4.6, 0, 4.6)]
    for x in (-3.6, -1.1, 1.0, 3.4): G('mush', (x, 1.75, 3.85), 0, h=.62, rough=.7)
    lantern(-2.92, 1.2, 3.95, 1.2, 60, .8); lantern(1.72, 1.2, 3.95, 1.2, 60, .8); lantern(4.95, 1.2, 3.95, 1.2, 40, .8)
    garland((-5.6, 1.7, 4.55), (-2.92, 1.7, 4.6), .25, 60, .15, ['#5c7a2e', '#7f9a3e', '#44602a', '#93ad4c'], 'ivy', 8, berries=False); garland((1.72, 1.7, 4.6), (4.95, 1.7, 4.6), .25, 60, .15, ['#5c7a2e', '#7f9a3e', '#44602a', '#93ad4c'], 'ivy', 9, berries=False)
    for x, n, h in [(-4.7, 'toads', .5), (-4.1, 'puffs', .26), (4.7, 'toads', .42)]: G(n, (x, .75, .86), 0, h=h)
    area((-2, -4, 5.5), (0, 1.5, 2), 4, 560, '#ffeed8'); area((4, -3, 3), (2, 1.5, 2), 2, 160, '#ffc88c'); camera((0, -7.0, 2.6), (0, 1.5, 2.42), 48); render(OUT, 1920, 1080, int(os.environ.get('SPP', 48)), expo=.1, look='Base Contrast')
def yard():   # the training yard, late in the day, Old Hobnail in it
    world('#f2c898', .8); sky(40, -4, 30, ['#ffe0a0', '#ffc27a', '#f0a868', '#8fb0b8', '#6f9db0']); [cloud(x, 34, z, q) for x, z, q in ((-13, 12, 1.6), (3, 14.5, 1.3), (14, 11.5, 1.8))]; bpy.ops.mesh.primitive_plane_add(size=60, location=(0, 10, 0)); bpy.context.object.data.materials.append(cmat('#8fa04a', .95, bump=.4, scale=3)); cyl(0, 1.5, .0, 6.4, .03, cmat('#c9a26a', .95, bump=.5, scale=6), n=64)
    for i in range(46): x = R.uniform(-13, 13); G(R.choice(['oak1', 'oak2', 'tree0', 'tree1']), (x, R.uniform(9.5, 15), 0), R.uniform(0, 360), h=R.uniform(2.6, 5.2), sat=1.15)
    for x in np.arange(-9, 9.1, 3.0): G('fenrail', (x + 1.5, 7.2, 0), 0, h=1.05).__setattr__('scale', (.0034, .01, .01) if False else (.35, 1.0, 1.0))
    G('shroom_red', (6.4, 9.0, 0), 200, h=3.6); G('windmill', (-8.6, 15, 0), 0, h=6.5); G('dummy', (2.4, 3.8, 0), -110, h=1.7); G('dummy', (3.9, 4.4, 0), -75, h=1.7); G('archery', (.7, 5.6, 0), -80, h=1.7); G('archery', (-1.1, 6.0, 0), -100, h=1.7)
    G('hay', (4.0, 2.0, 0), 20, h=.6); G('hay', (4.7, 2.5, 0), 80, h=.6); G('hay', (4.4, 2.2, .6), 45, h=.6); G('barrel', (-3.9, 2.4, 0), 0, h=.95); G('barrel', (-4.5, 2.0, 0), 40, h=.95)
    for x in (-6.8, 6.8): box(x, 2.2, 2.6, .16, .16, 5.2, WDv, .03); G('lampost', (x * .82, 6.6, 0), 0 if x > 0 else 180, h=2.6)
    cols = ['#c23a26', '#e8a838', '#6f9a34', '#f2dfb4', '#4a7f96']
    a, b = Vector((-6.8, 2.2, 5.0)), Vector((6.8, 2.2, 5.0)); at = lambda t: a.lerp(b, t) - Vector((0, 0, .9 * 4 * t * (1 - t))); tube([at(i / 20) for i in range(21)], .02, cmat('#e8d8b0'))
    for i in range(26): t = (i + .5) / 26; q = at(t); me = bpy.data.meshes.new('fl'); me.from_pydata([(-.17, 0, 0), (.17, 0, 0), (0, .02, -.42)], [], [(0, 1, 2)]); me.materials.append(cmat(cols[i % 5], .8)); o = link(bpy.data.objects.new('fl', me)); o.location = q; o.rotation_euler = (R.uniform(-.2, .2), 0, R.uniform(-.15, .15))
    G('g_hobnail', (-2.72, .6, 0), 16, h=1.75)
    for i in range(60): x, y = R.uniform(-8, 8), R.uniform(-1.5, 7); (abs(x) > 5.4 or y > 6.3) and G('grass', (x, y, 0), R.uniform(0, 360), h=R.uniform(.12, .26), sat=1.2)
    sun((58, 0, -38), 4.2, '#ffc888', 3); area((-6, -6, 5), (-3, 1, 1), 4, 500, '#ffe0b8'); camera((0, -7.0, 1.9), (0, 3, 1.95), 46); render(OUT, 1920, 1080, int(os.environ.get('SPP', 48)), expo=.0, look='Base Contrast')
def hall():   # the trophy hall: panelled wall, long shelves, a hearth glow, Penwick with the book
    world('#5a4630', .45); floor(-7, 7, -4, 2.3, 0, FL, 18); planks(-7, 7, .9, 5.2, 2.3, cmat('#4a5a32', .9, bump=.2, scale=8), 1); planks(-7, 7, 0, 1.0, 2.24, WDv, 22, vert=True); box(0, 2.12, 1.04, 14, .2, .12, WL, .03); beam(-7, 7, 2.05, 4.75, .34); [box(x, 2.1, 2.4, .34, .3, 4.8, WDv, .05) for x in (-5.4, 5.4)]
    G('banner', (-3.75, 1.95, 1.9), 0, h=2.5); G('banner', (3.75, 1.95, 1.9), 0, h=2.5); lantern(-2.6, 1.0, 3.7, 1.2, 60, .9); lantern(2.6, 1.0, 3.7, 1.2, 60, .9)
    garland((-5.4, 1.8, 4.5), (0, 1.8, 4.6), .4, 120, .18, ['#5c7a2e', '#7f9a3e', '#c98a2e', '#44602a'], 'oak', 4); garland((0, 1.8, 4.6), (5.4, 1.8, 4.5), .4, 120, .18, ['#5c7a2e', '#7f9a3e', '#c98a2e', '#44602a'], 'oak', 6)
    G('g_penwick', (3.05, .3, 0), -20, h=1.9); G('chest', (-3.5, 1.3, 0), 25, h=.6); G('gold', (-2.7, 1.3, 0), 0, h=.25); rug(0, .2, 3.4, 1.3, ['#7a2a1c', '#d9a040', '#93331f'])
    area((-2, -4, 5.5), (0, 1.5, 2), 4, 520, '#ffeed8'); area((5, -3.5, 3.5), (4.8, .5, 1), 2, 200, '#ffeed8'); camera((0, -7.2, 1.9), (0, 1.5, 2.3), 50); render(OUT, 1920, 1080, int(os.environ.get('SPP', 48)), expo=.15, look='Base Contrast')
def table():   # Old Brannock's table from above, for the map to lie on
    world('#6a5038', .5); [box(0, y, 0, 18, .98, .2, WD, .03) for y in np.arange(-5, 5.1, 1.0)]
    for x, y, h in [(-7.5, 4.0, .5), (7.6, -4.0, .34)]: candle(x, y, .1, h, 30); cyl(x, y, .13, .2, .06, cmat('#b98a3c', .3, metal=.8), n=24)
    for x, y, n, s in [(-7.7, -4.1, 'toads', .5), (7.7, 4.1, 'pumpkin', .7), (7.4, 1.0, 'lantern_f', .1)]: n != 'lantern_f' and G(n, (x, y, .1), 0, h=s)
    for i in range(26): leaf((R.uniform(-8.4, 8.4), R.choice([-1, 1]) * R.uniform(3.9, 4.6), .13), R.uniform(.2, .34), R.choice(AUT), Euler((R.uniform(-.2, .2), R.uniform(-.2, .2), R.uniform(0, 6.28))), 'maple', R)
    area((-5, 4, 8), (0, 0, 0), 4, 900, '#ffeed8'); camera((0, 0, 14), (0, 0, 0), ortho=16.4); render(OUT, 1920, 1080, int(os.environ.get('SPP', 40)), expo=-.1, look='Base Contrast')
def jewel():   # Pennywhistle's stall
    world('#5a4a40', .45); floor(-7, 7, -4, 2.3, 0, FL, 18); planks(-7, 7, 0, 5.2, 2.3, WL, 13); beam(-7, 7, 2.05, 4.75, .34); [box(x, 2.1, 2.4, .3, .3, 4.8, WDv, .05) for x in (-5.6, 5.6, 0)]
    G('g_pennywhistle', (-2.95, .3, 0), 18, h=1.95); G('gems', (-1.9, .6, 0), 0, h=.8); G('crystal2', (3.5, 1.2, 0), 0, h=1.5, glow=.3); G('crystal2', (4.1, .9, 0), 40, h=1.0, glow=.3); G('ore', (3.0, .9, 0), 0, h=.4, glow=.3); G('gold', (-3.9, 1.0, 0), 0, h=.4); G('shelves0', (3.0, 2.0, 2.6), 90, h=1.3)
    for x in (-2.8, 2.8): lantern(x, 1.0, 3.8, 1.2, 60, .8)
    garland((-5.6, 1.8, 4.5), (0, 1.8, 4.6), .4, 110, .18, ['#5c7a2e', '#7f9a3e', '#44602a'], 'ivy', 4, berries=False); garland((0, 1.8, 4.6), (5.6, 1.8, 4.5), .4, 110, .18, ['#5c7a2e', '#7f9a3e', '#44602a'], 'ivy', 6, berries=False)
    area((-2, -4, 5.5), (0, 1.5, 2), 4, 520, '#ffeed8'); area((-5, -3.5, 3.5), (-4.8, .5, 1), 2, 200, '#ffeed8'); camera((0, -7.2, 1.9), (0, 1.5, 2.3), 50); render(OUT, 1920, 1080, int(os.environ.get('SPP', 48)), expo=.15, look='Base Contrast')
def lect():   # Mother Inkcap's library
    world('#4a4030', .45); floor(-7, 7, -4, 2.3, 0, FL, 18); planks(-7, 7, 0, 5.2, 2.3, WD, 13); beam(-7, 7, 2.05, 4.75, .34)
    for z in (1.1, 2.0, 2.9, 3.8): box(0, 2.0, z, 13, .4, .08, WL, .02); x = -6.4; exec('while x < 6.3:\n x = books(x, 1.98, z + .04, R.randint(5, 11), 1.5) + R.choice([0, .1, .5])')
    G('g_inkcap', (-2.95, .2, 0), 18, h=2.15); [candle(x, .4, 0, h, 16) for x, h in ((-3.7, .6), (-3.55, .4), (3.3, .7), (3.55, .45), (3.1, .35))]; G('toads', (3.8, 1.2, 0), 0, h=.7, glow=.15)
    for x in (-2.6, 2.6): lantern(x, 1.0, 3.7, 1.2, 55, .9)
    area((-2, -4, 5.5), (0, 1.5, 2), 4, 420, '#ffeed8'); area((-5, -3.5, 3.5), (-4.8, .5, 1), 2, 200, '#ffeed8'); camera((0, -7.2, 1.9), (0, 1.5, 2.3), 50); render(OUT, 1920, 1080, int(os.environ.get('SPP', 48)), expo=.15, look='Base Contrast')
globals()[N]()
