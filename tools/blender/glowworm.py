# Glowworm Lurker (NOTES 152), Under the Hill: a fat pale cave grub as long as a cart, ringed in soft segments with
# rows of glowing spots, little hooked legs along its belly, pale fungus fans on its back. It rears its front up: a
# round lamprey maw ringed with hooked teeth, and over it, on a long stalk, a glowing lure. It burrows and comes up
# under you.
# Run: python3 tools/blender/glowworm.py   (writes tools/blender/out/GlowwormLurker.json)
import sys, os, math
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from common import *

GRUB, GRUB_D, GRUB_L = C(0xc8bca8), C(0x8a7e6c), C(0xe2d8c6)
LEG = C(0x4a3a30)
reset(); parts = []
def seg_paint(z0):
    return lambda m, n: GRUB_L if n.y < -0.4 else GRUB
def rings(P, pts, rads, every=10, bvh=None):
    """Soft ridges between the segments: thin flattened rings along a path, each a little proud of the body."""
    from mathutils import Vector as V
    pts = [V(p) for p in pts]
    L = sum((pts[i + 1] - pts[i]).length for i in range(len(pts) - 1)); d = every
    while d < L - 2:
        acc = 0
        for i in range(len(pts) - 1):
            seg = (pts[i + 1] - pts[i]).length
            if acc + seg >= d:
                t = (d - acc) / seg; c = pts[i].lerp(pts[i + 1], t); r = [rads[i][k] + (rads[i + 1][k] - rads[i][k]) * t for k in (0, 1)]
                dirv = (pts[i + 1] - pts[i]).normalized(); q = V((0, 0, 1)).rotation_difference(dirv)
                ring = blob((0, 0, 0), (r[0] + 1.2, r[1] + 1.2, 1.6), seg=28, name='ridge')
                ring.matrix_world = Matrix.Translation(c) @ q.to_matrix().to_4x4(); bake_world(ring)
                if bvh is not None:   # hug the real surface: each ring vertex sits just proud of the body
                    for v in ring.data.vertices:
                        o = v.co - c; ax = dirv * o.dot(dirv); rd = o - ax
                        if rd.length < 1e-6: continue
                        rd.normalize(); h = bvh.ray_cast(c + ax + rd * 80, -rd, 160)
                        if h[0] is not None: v.co = h[0] + rd * (1.1 if (o - ax).length > (h[0] - c - ax).length - 0.01 else 1.1)
                P.add(ring, lambda m, n: GRUB_D, 140); break
            acc += seg
        d += every

# ---------------------------------------------------------------- body: the rear of the grub lies flat; the front rears up
BODY = Part('Body', [0, 26, 0])
bpts = [(0, 26, -40), (0, 28, -18), (0, 32, 4), (0, 46, 22), (0, 66, 32)]
bd, bp = fuse([(skin(bpts, [(26, 22), (30, 26), (29, 25), (25, 22), (21, 19)], sub=2, name='body'), seg_paint(0))], voxel=1.0, smooth=5, tris=2400, name='body')
BODY.add(bd, bp); pj = projector(bd)
rings(BODY, bpts[:3], [(26, 22), (30, 26), (29, 25)], every=11, bvh=pj)   # the flat rear, then the rearing front: no ring across the bend
rings(BODY, [(0, 40, 15), (0, 52, 26), (0, 66, 32)], [(27, 24), (24, 21), (21, 19)], every=10, bvh=pj)
# rows of glowing spots along each side
for s in (-1, 1):
    for k, (y, z) in enumerate(((30, -34), (32, -20), (34, -6), (38, 8), (48, 20), (60, 28))):
        h = pj.ray_cast(Vector((s * 60, y, z)), Vector((-s, 0, 0)), 90)
        if h[0] is not None: BODY.add(decal(pj, tuple(h[0]), tuple(h[1]), 3.4 - k * 0.15, seg=14, rings=1, lift=0.5), lambda m, n: GLOW(1))
# pale fungus fans on the back
for (x, y, z, r) in ((-6, 52, -30, 9), (8, 56, -14, 11), (-4, 58, 2, 8)):
    BODY.add(blob((x, y, z), (r, 2.2, r * 0.8), rot=(0.2, 0.4 * x / 6, 0.3), name='fan'), lambda m, n: CAP(0.9) if n.y > 0 else GILL_A, 120)
# little hooked legs along the belly (part of the body: they ripple with it)
for s in (-1, 1):
    for z in (-34, -20, -6, 8):
        a = Vector((s * 20, 14, z)); b = Vector((s * 28, 8, z + 3)); c = Vector((s * 26, 2, z + 7))
        lg, _ = fuse([(skin([tuple(a), tuple(b), tuple(c)], [3, 2.4, 1.6], sub=1, name='leg'), lambda m, n: LEG)], voxel=0.5, smooth=1, tris=0, name='leg')
        sharpen(lg, b.lerp(c, 0.5), c, 2); decimate(lg, 120)
        BODY.add(lg, lambda m, n: LEG)
sore(BODY.add, pj, (24, 34, -10), (1, 0.1, 0), 4.5, 5)
parts.append(BODY)

# ---------------------------------------------------------------- tail: the last segments, tapering
TAIL = Part('Tail', [0, 26, -36])
tl, tlp = fuse([(skin([(0, 26, -26), (0, 24, -44), (0, 20, -64), (0, 15, -82), (0, 12, -94)], [24, 23, 18, 12, 6], sub=2, name='tail'), seg_paint(-40))], voxel=0.9, smooth=4, tris=1100, name='tail')
TAIL.add(tl, tlp)
rings(TAIL, [(0, 24, -44), (0, 20, -64), (0, 15, -82)], [(23, 23), (18, 18), (12, 12)], every=10, bvh=projector(tl))
parts.append(TAIL)

# ---------------------------------------------------------------- head: the maw, a ring of hooked teeth, the lure over it
HEAD = Part('Head', [0, 62, 30])
hd, hp = fuse([(skin([(0, 56, 26), (0, 66, 32), (0, 76, 42), (0, 82, 50)], [22, 21, 20, 18], sub=2, name='neck'), seg_paint(30)),
               (lathe([(15, 0), (19, 2), (18, 6), (12, 6)], seg=28, name='lip'), lambda m, n: GRUB_D)], voxel=0.7, smooth=3, tris=1600, name='head')
# the lip ring has to sit at the mouth: built at the origin, move it
HEAD.add(hd, hp)
lip = lathe([(13, 0), (18, 2), (17, 6), (11, 6)], seg=28, name='lip')
bake_world(transform(lip, Matrix.Translation((0, 82, 52)) @ Matrix.Rotation(-math.pi / 2 + 0.6, 4, 'X')))
HEAD.add(lip, lambda m, n: GRUB_D, 600)
mo = blob((0, 82, 54), (12, 12, 3), rot=(0.6, 0, 0), name='throat'); HEAD.add(mo, lambda m, n: MOUTH, 200)
TEETH = []
fw = Vector((0, math.sin(0.6), math.cos(0.6)))   # the way the maw faces
up = Vector((0, math.cos(0.6), -math.sin(0.6)))
for k in range(10):
    a = k * math.pi / 5
    rim = Vector((0, 82, 52)) + (Vector((1, 0, 0)) * math.cos(a) + up * math.sin(a)) * 13 + fw * 3
    tip = rim - (Vector((1, 0, 0)) * math.cos(a) + up * math.sin(a)) * 6 + fw * 4
    TEETH.append({'a': list(rim), 'b': list(tip), 'r': 1.6})
HEAD.teeth = TEETH
# the lure: a long stalk curving up and over, a glowing bulb
st = [(0, 84, 38), (0, 104, 40), (0, 116, 50), (0, 114, 62), (0, 106, 68)]
HEAD.add(skin(st, [3, 2.4, 2, 1.6, 1.3], sub=2, name='stalk'), lambda m, n: GRUB_D, 300)
HEAD.add(blob((0, 101, 69), (5.4, 6.4, 5.4), name='lure'), lambda m, n: GLOW(1), 120)
parts.append(HEAD)

export('GlowwormLurker', parts, out_path('GlowwormLurker'), height=120, beast=True, lean=0.0)
