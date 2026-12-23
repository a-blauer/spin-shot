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
if 'hands' not in sys.argv:
    reset(); W = cmat('#7a4c28', .7, bump=.3, scale=9); V_ = cmat('#2f5a3a', .95, bump=.25, scale=30); G_ = cmat('#e39c20', .45)   # a padded bust on a turned foot
    fuse([ball(0, 0, 1.35, 1.05, V_, (1.2, .5, .72)), ball(0, 0, .7, .9, V_, (1.05, .46, .95)), cyl(0, 0, 2.15, .4, 1.0, V_, n=40, r2=.32)], V_, .04, 16)
    cyl(0, 0, 2.66, .42, .14, W, n=48, bev=.05); ball(0, 0, 2.84, .16, G_, n=28); cyl(0, 0, -.3, .16, .7, W, n=32, bev=.02); ball(0, 0, -.32, .24, W, (1, 1, .7), 28); cyl(0, 0, -.72, .72, .16, W, n=56, bev=.06); cyl(0, 0, -.6, .5, .14, G_, n=56, bev=.05)
    P = {f'N{k}': (0, -.56, z) for k, z in enumerate((1.5, .95, .4))}; world('#f4e6d0', .72); cen = (0, 0, 1.02); area((-3.4, -5, 5.5), cen, 4.5, 300, '#fff0d8'); area((5, -2, 2.6), cen, 3.5, 90, '#ffd2a0'); area((0, 4, 4), cen, 3, 140, '#eef4ff'); camera((0, -9, 1.7), cen, ortho=4.3); render(HERE + '/parts/jstand.png', 520, 640, 56, alpha=True)
if OUT: json.dump(OUT, open(HERE + '/jhands.json', 'w')); print(OUT)
