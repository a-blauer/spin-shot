# (NOTES 410) the two hands on the Jeweler's page and the carved gnome that wears the earrings: hands.py -> parts/jhands.png, parts/jstand.png, jhands.json (where each finger is)
import sys; sys.path.insert(0, '/home/claude/dmh-web/tools/menu_art'); from kit import *; import json
def fuse(objs, m, vox=.035, it=14):   # one smooth clay body out of many
    bpy.ops.object.select_all(action='DESELECT')
    for o in objs:
        if o.type == 'CURVE': o.select_set(True); bpy.context.view_layer.objects.active = o; bpy.ops.object.convert(target='MESH'); o.select_set(False)
    for o in objs: o.select_set(True)
    bpy.context.view_layer.objects.active = objs[0]; bpy.ops.object.join(); o = bpy.context.object; o.data.materials.clear(); o.data.materials.append(m)
    r = o.modifiers.new('r', 'REMESH'); r.mode = 'VOXEL'; r.voxel_size = vox; r.use_smooth_shade = True; s = o.modifiers.new('s', 'SMOOTH'); s.factor = .5; s.iterations = it; return o
def shot(out, w, h, cen, width, pts, name, tilt=.34):
    world('#f4e6d0', .72); c = Vector(cen); area((-3.4, -4, 6), cen, 4.5, 300, '#fff0d8'); area((4.6, -1.5, 3.4), cen, 3.5, 90, '#ffd2a0'); area((0, 4, 3.6), cen, 3, 120, '#eef4ff')
    camera((c.x, c.y - 9 * math.sin(tilt), c.z + 9 * math.cos(tilt)), cen, ortho=width); bpy.context.view_layer.update(); sc = bpy.context.scene; sc.render.resolution_x, sc.render.resolution_y = w, h
    from bpy_extras.object_utils import world_to_camera_view as W2; P = {k: [round(W2(sc, sc.camera, Vector(v)).x * 100, 2), round((1 - W2(sc, sc.camera, Vector(v)).y) * 100, 2)] for k, v in pts.items()}; render(out, w, h, 56, alpha=True); return P
OUT = {}
if 'stand' not in sys.argv:
    reset(); PTS = {}; SK = cmat('#e8a47c', .62)
    for s in (-1, 1):   # -1 the left hand (on the left), 1 the right; palms down, seen from above, fingers up the page
        X = lambda x: s * (1.95 + x); parts = [ball(X(.05), -.75, 0, .82, SK, (1.06, .98, .5)), ball(X(-.1), -.35, .02, .7, SK, (1.1, .8, .46)), cyl(X(.1), -1.7, 0, .52, 1.1, SK, (90, 0, 0), 32)]
        F = [(-.6, .0, 1.12, .245, .42), (-.19, .16, 1.34, .255, .13), (.26, .1, 1.24, .25, -.17), (.68, -.12, 1.0, .22, -.5)]   # index to little: root, length, thickness, lean
        for k, (x, y, L, r, le) in enumerate(F):
            dx = -math.sin(le) * 1; root = Vector((X(x), y - .35, .06)); tip = Vector((X(x + dx * L * -1 if False else x - le * L * 1.0), y + L, .02)); mid = root.lerp(tip, .55) + Vector((0, 0, .1)); parts.append(tube([tuple(root), tuple(root.lerp(tip, .3) + Vector((0, 0, .07))), tuple(mid), tuple(tip)], r, SK, 8)); parts.append(ball(*tip, r * .99, SK)); parts.append(ball(*root.lerp(tip, .12), r * 1.12, SK)); at = root.lerp(tip, .5); PTS[f"{'L' if s < 0 else 'R'}{k}"] = (at.x, at.y, .3)
        T = [(X(-.55), -.85, .02), (X(-1.08), -.62, .06), (X(-1.42), -.3, .04)]; parts += [tube(T, .27, SK, 8), ball(*T[-1], .27, SK)]
        fuse(parts, SK); cu = '#a8281c'
        cyl(X(.12), -2.05, 0, .74, .5, cmat('#f4ead2', .8), (90, 0, 0), 48, .1); cyl(X(.12), -2.62, 0, .86, .8, cmat(cu, .8), (90, 0, 0), 48, .1); ball(X(.12), -2.05, .78, .12, cmat('#e39c20', .45), (1, 1, .5), 20)
    OUT.update(shot(HERE + '/parts/jhands.png', 1100, 700, (0, -.5, 0), 7.2, PTS, 'hands'))
if 'hands' not in sys.argv:   # (NOTES 412) a carved gnome's head on a turned foot: two big ears and a nose to hang things from
    reset(); W = cmat('#9a6a3c', .7, bump=.3, scale=9); WD = cmat('#6a4020', .7, bump=.3, scale=9); G_ = cmat('#e39c20', .45); RD = cmat('#a8281c', .75); BE = cmat('#f2ead8', .75)
    ball(0, .1, 2.05, 1.0, W, (1.08, .85, .95)); NOSE = (0, -.98, 1.84); ball(*NOSE, .4, cmat('#b87a46', .6), (1.12, .95, .95), 32)
    for s in (-1, 1):   # broad leaf ears, hollow in front
        fuse([tube([(s * .9, .1, 1.95), (s * 1.3, .1, 2.02), (s * 1.75, .12, 2.24)], .3, W, 8), ball(s * 1.2, .1, 1.98, .4, W, (1.1, .5, 1.0)), ball(s * 1.82, .12, 2.28, .16, W)], W, .04, 12); ball(s * 1.3, -.1, 2.03, .26, cmat('#7a4c28', .8), (1.35, .25, .75)).rotation_euler = Euler((0, -s * .35, 0))
    tube([(1.18 * math.cos(a), .1 + 1.02 * math.sin(a), 2.5) for a in np.linspace(0, 6.2832, 48)], .16, RD); P_ = [(0, .1, 2.48, 1.1), (.04, .1, 2.82, .9), (.16, .1, 3.1, .62), (.42, .1, 3.28, .37), (.74, .08, 3.28, .18), (.95, .06, 3.14, .07)]
    V, F, n = [], [], 40
    for x, y, z, r in P_: V += [(x + r * math.cos(6.2832 * k / n), y + r * .9 * math.sin(6.2832 * k / n), z + (.0 if r > .5 else -.18 * math.cos(6.2832 * k / n))) for k in range(n)]
    for q in range(len(P_) - 1): F += [(q * n + k, q * n + (k + 1) % n, (q + 1) * n + (k + 1) % n, (q + 1) * n + k) for k in range(n)]
    me = bpy.data.meshes.new('hat'); me.from_pydata(V, [], F); me.materials.append(RD); [setattr(p, 'use_smooth', True) for p in me.polygons]; o = link(bpy.data.objects.new('hat', me)); sb = o.modifiers.new('s', 'SUBSURF'); sb.levels = sb.render_levels = 2; ball(1.0, .05, 3.06, .15, G_, n=24)
    # a short broad beard, in locks
    V, F, n, m = [], [], 220, 90
    for i in range(m + 1):
        z = 1.95 - 2.5 * i / m; w = float(np.interp(z, [-.55, -.1, .5, 1.1, 1.6, 1.95], [.05, .5, .92, 1.16, 1.16, 1.0]))
        for k in range(n): a = 6.2832 * k / n; g = abs(math.sin(a * 5 + .5 * math.sin(z * 2.2))) ** .6; r = w * (.82 + .18 * g + .014 * math.sin(a * 34)); V.append((r * math.cos(a), -.18 + r * .72 * math.sin(a), z))
    for i in range(m): F += [(i * n + k, i * n + (k + 1) % n, (i + 1) * n + (k + 1) % n, (i + 1) * n + k) for k in range(n)]
    me = bpy.data.meshes.new('beard'); me.from_pydata(V, [], F); me.materials.append(BE); [setattr(p, 'use_smooth', True) for p in me.polygons]; link(bpy.data.objects.new('beard', me))
    for s in (-1, 1): tube([(s * .1, -1.06, 1.56), (s * .5, -1.1, 1.46), (s * .86, -.94, 1.2), (s * 1.0, -.76, .96)], .19, BE); ball(s * 1.0, -.76, .96, .14, BE)
    cyl(0, .25, .0, .2, 1.4, WD, n=32, bev=.02); cyl(0, .2, -.82, 1.15, .2, WD, n=56, bev=.07); cyl(0, .2, -.66, .8, .16, G_, n=56, bev=.05)
    world('#f4e6d0', .72); cen = (0, 0, 1.26); area((-3.4, -5, 5.5), cen, 4.5, 330, '#fff0d8'); area((5, -2, 2.6), cen, 3.5, 100, '#ffd2a0'); area((0, 4, 4), cen, 3, 140, '#eef4ff'); camera((0, -9 * math.cos(.12), 1.26 + 9 * math.sin(.12)), cen, ortho=4.6); render(HERE + '/parts/jstand.png', 640, 720, 56, alpha=True)
    from bpy_extras.object_utils import world_to_camera_view as W2; sc = bpy.context.scene; bpy.context.view_layer.update(); print('HANG', [[round(W2(sc, sc.camera, Vector(p)).x * 640, 1), round((1 - W2(sc, sc.camera, Vector(p)).y) * 720, 1)] for p in ((-1.42, -.1, 1.8), (1.42, -.1, 1.8), (0, -1.3, 1.58))])
if OUT: json.dump(OUT, open(HERE + '/jhands.json', 'w')); print(OUT)
