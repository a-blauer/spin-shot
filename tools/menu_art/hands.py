# (NOTES 410) the two hands on the Jeweler's page and the stand the necklaces hang on: hands.py -> parts/jhands.png, parts/jstand.png, jhands.json (where each finger is)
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
    reset(); PTS = {}; SK, NAIL = cmat('#e8a47c', .62), cmat('#f6cdb0', .45)
    for s in (-1, 1):   # -1 the left hand (on the left), 1 the right; palms down, seen from above, fingers up the page
        X = lambda x: s * (1.95 + x); parts = [ball(X(.05), -.75, 0, .82, SK, (1.06, .98, .5)), ball(X(-.1), -.35, .02, .7, SK, (1.1, .8, .46)), cyl(X(.1), -1.7, 0, .52, 1.1, SK, (90, 0, 0), 32)]
        F = [(-.6, .0, 1.12, .245, .42), (-.19, .16, 1.34, .255, .13), (.26, .1, 1.24, .25, -.17), (.68, -.12, 1.0, .22, -.5)]   # index to little: root, length, thickness, lean
        for k, (x, y, L, r, le) in enumerate(F):
            dx = -math.sin(le) * 1; root = Vector((X(x), y - .35, .06)); tip = Vector((X(x + dx * L * -1 if False else x - le * L * 1.0), y + L, .02)); mid = root.lerp(tip, .55) + Vector((0, 0, .1)); parts.append(tube([tuple(root), tuple(root.lerp(tip, .3) + Vector((0, 0, .07))), tuple(mid), tuple(tip)], r, SK, 8)); parts.append(ball(*tip, r * .99, SK)); parts.append(ball(*root.lerp(tip, .12), r * 1.12, SK)); n_ = ball(tip.x, tip.y + .03, tip.z + r * .82, r * .62, NAIL, (.82, 1.05, .34)); at = root.lerp(tip, .5); PTS[f"{'L' if s < 0 else 'R'}{k}"] = (at.x, at.y, .3)
        T = [(X(-.55), -.85, .02), (X(-1.08), -.62, .06), (X(-1.42), -.3, .04)]; parts += [tube(T, .27, SK, 8), ball(*T[-1], .27, SK)]; ball(X(-1.45), -.26, .26, .16, NAIL, (.8, 1.1, .34), 20).rotation_euler = Euler((0, 0, s * .8))
        fuse(parts, SK); cu = '#a8281c'
        cyl(X(.12), -2.05, 0, .74, .5, cmat('#f4ead2', .8), (90, 0, 0), 48, .1); cyl(X(.12), -2.62, 0, .86, .8, cmat(cu, .8), (90, 0, 0), 48, .1); ball(X(.12), -2.05, .78, .12, cmat('#e39c20', .45), (1, 1, .5), 20)
    OUT.update(shot(HERE + '/parts/jhands.png', 1100, 700, (0, -.5, 0), 7.2, PTS, 'hands'))
if 'hands' not in sys.argv:   # (NOTES 412) a carved gnome's head on a turned foot, its beard gathered in three places for the clasps
    reset(); W = cmat('#8a5a30', .7, bump=.3, scale=9); WD = cmat('#6a4020', .7, bump=.3, scale=9); G_ = cmat('#e39c20', .45); RD = cmat('#a8281c', .75); BE = cmat('#f2ead8', .75); GAT = (.92, .14, -.62)
    ball(0, .1, 2.05, .95, W, (1.05, .85, .95)); ball(0, -.86, 1.98, .3, cmat('#a86a3a', .6), (1.1, .95, .95), 32); [ball(s * 1.02, .1, 2.0, .3, W, (.9, .45, .8), 24) for s in (-1, 1)]
    # a felt hat, bent at the tip
    tor_ = tube([(1.12 * math.cos(a), .1 + .98 * math.sin(a), 2.42) for a in np.linspace(0, 6.2832, 48)], .15, RD); P_ = [(0, .1, 2.4, 1.05), (.04, .1, 2.74, .86), (.16, .1, 3.02, .6), (.42, .1, 3.2, .36), (.74, .08, 3.2, .18), (.95, .06, 3.06, .07)]
    V, F, n = [], [], 40
    for x, y, z, r in P_: V += [(x + r * math.cos(6.2832 * k / n), y + r * .9 * math.sin(6.2832 * k / n), z + (.0 if r > .5 else -.18 * math.cos(6.2832 * k / n))) for k in range(n)]
    for q in range(len(P_) - 1): F += [(q * n + k, q * n + (k + 1) % n, (q + 1) * n + (k + 1) % n, (q + 1) * n + k) for k in range(n)]
    me = bpy.data.meshes.new('hat'); me.from_pydata(V, [], F); me.materials.append(RD); [setattr(p, 'use_smooth', True) for p in me.polygons]; o = link(bpy.data.objects.new('hat', me)); sb = o.modifiers.new('s', 'SUBSURF'); sb.levels = sb.render_levels = 2; ball(1.0, .05, 2.98, .15, G_, n=24)
    # the beard: locks round one body, drawn in where a clasp goes
    def wide(z): w = np.interp(z, [-1.5, -1.12, -.62, -.24, .14, .54, .92, 1.45, 1.95], [.05, .56, .36, .8, .56, 1.0, .78, 1.26, 1.0]); return float(w)
    V, F, n, m = [], [], 220, 120
    for i in range(m + 1):
        z = 1.95 - 3.45 * i / m; w = sum(wide(z + d) for d in (-.08, -.04, 0, .04, .08)) / 5
        for k in range(n): a = 6.2832 * k / n; g = abs(math.sin(a * 5 + .4 * math.sin(z * 2.2))) ** .6; r = w * (.8 + .2 * g + .014 * math.sin(a * 34)); V.append((r * math.cos(a), -.18 + r * .72 * math.sin(a), z))
    for i in range(m): F += [(i * n + k, i * n + (k + 1) % n, (i + 1) * n + (k + 1) % n, (i + 1) * n + k) for k in range(n)]
    me = bpy.data.meshes.new('beard'); me.from_pydata(V, [], F); me.materials.append(BE); [setattr(p, 'use_smooth', True) for p in me.polygons]; link(bpy.data.objects.new('beard', me))
    for s in (-1, 1): tube([(s * .06, -.98, 1.76), (s * .42, -1.06, 1.68), (s * .78, -.92, 1.42), (s * .92, -.74, 1.16)], .17, BE); ball(s * .92, -.74, 1.16, .12, BE)
    cyl(0, .25, .0, .2, 3.0, WD, n=32, bev=.02); cyl(0, .2, -1.72, 1.05, .2, WD, n=56, bev=.07); cyl(0, .2, -1.56, .74, .16, G_, n=56, bev=.05)
    world('#f4e6d0', .72); cen = (0, 0, .74); area((-3.4, -5, 5.5), cen, 4.5, 330, '#fff0d8'); area((5, -2, 2.6), cen, 3.5, 100, '#ffd2a0'); area((0, 4, 4), cen, 3, 140, '#eef4ff'); camera((0, -9 * math.cos(.2), .74 + 9 * math.sin(.2)), cen, ortho=5.25); render(HERE + '/parts/jstand.png', 520, 640, 56, alpha=True)
    from bpy_extras.object_utils import world_to_camera_view as W2; sc = bpy.context.scene; bpy.context.view_layer.update(); print('GAT', [[round((1 - W2(sc, sc.camera, Vector((0, -.4, z))).y) * 100, 1), round(wide(z) * 2.0 / 5.25 / (520 / 640) * 100, 1)] for z in GAT])
if OUT: json.dump(OUT, open(HERE + '/jhands.json', 'w')); print(OUT)
