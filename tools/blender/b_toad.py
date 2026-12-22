# Grandfather Toad (boss, tide; resculpted, NOTES 365): a toad the size of a hut, old as the bog. A sagging mountain of
# warted hide, chins and belly spilling to the ground, its back a whole island: moss, reeds, bracket and a stand of caps.
# The head is all mouth, wide enough to walk into, tongue lolling between stub teeth; two great hooded eyes sit up on their
# knuckles. Folded haunches behind, bowed arms in front, webbed on hooked toes.
import sys, os, math, random
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from crack import *
from shelfkit import fan
from bkit import _obj
reset(); parts = []; rg = random.Random(25)
G0, G1, G2 = C(0x5a7a2e), C(0x2f4a1c), C(0x86a044); PB = (C(0xb8b078), C(0x7a7248), C(0xd8d09a)); HD = bark(G0, G1, G2, f=(0.03, 0.03, 0.03), seed=341); BL = bark(*PB, f=(0.04, 0.04, 0.04), seed=342); MOSS = [flat(C(0x55702c)), flat(C(0x3f5824)), flat(C(0x7a9440))]; CLAW = flat(C(0x2a2414))
def hide(m, n):
    t = max(0, min(1, (54 - m.y + 18 * n1(m, 0.04, 3) - (6 if n.y > 0 else -10)) / 22)); return mix(HD(m, n), BL(m, n), t)
def warts(K, c, rr, n, seed, front=None):
    g = random.Random(seed)
    for i in range(n):
        d = Vector((g.uniform(-1, 1), g.uniform(-0.15, 1), g.uniform(-1, 1))).normalized()
        if front and front(d): continue
        K.bumps.append(None) if False else W.append((Vector(c), d, g.uniform(*rr)))
W = []
BODY = Part('Body', [0, 50, 0]); K = Clay(2.3); K.egg((0, 92, -16), (98, 66, 84), hide, k=0, e=2.15); K.egg((0, 58, 18), (90, 44, 70), hide, k=16); K.egg((0, 128, -34), (70, 48, 58), hide, k=18)
for s in (-1, 1):
    K.egg((s * 74, 74, -52), (40, 48, 50), hide, k=12); K.limb([(s * 44, 156, 20), (s * 58, 138, -20), (s * 52, 116, -66)], [11, 15, 11], hide, k=10)                                    # haunch, the glands behind the eyes
for i in range(4): K.limb([(-78 + i * 6, 56 - i * 11, 46 + i * 4), (0, 44 - i * 11, 80 - i * 3), (78 - i * 6, 56 - i * 11, 46 + i * 4)], [7, 10, 7], hide, k=5)                                          # the rolls under its chin
b, bp = K.build(4600, 'body', floor=0.4); BODY.add(b, bp); pj = projector(b); warts(K, (0, 90, -16), (5, 12), 60, 5, lambda d: d.z > 0.55)
for i, (c, d, r) in enumerate(W):
    h = pj.ray_cast(c + d * 170, -d, 170)
    if h[0] is None or h[0].y < 24: continue
    lit = i % 6 == 0; k = lathe([(0, r * 0.62), (r * 0.45, r * 0.52), (r * 0.8, r * 0.2), (r * 1.05, -r * 0.2)], seg=9, name='wart'); k.matrix_world = Matrix.Translation(h[0]) @ Vector((0, 1, 0)).rotation_difference(h[1]).to_matrix().to_4x4(); bake_world(k); BODY.add(k, lambda m, n, c2=h[0], d2=h[1], r=r, lit=lit: GLOW(1) if lit and (m - c2).dot(d2) > r * 0.42 else mix(G2, C(0xa89a50), 0.4) if (m - c2).dot(d2) > r * 0.3 else G0)
for i in range(74):
    x, z = rg.uniform(-62, 62), rg.uniform(-84, 16); h = pj.ray_cast(Vector((x, 260, z)), Vector((0, -1, 0)), 180)
    if h[0] is None or h[1].y < 0.3: continue
    L = rg.uniform(10, 20); o = (h[1] + Vector((x * 0.01, 0, (z + 30) * 0.008))).normalized(); BODY.add(skin([tuple(h[0] - h[1] * 3), tuple(h[0] + o * L * 0.45), tuple(h[0] + o * L * 0.8 + Vector((x * 0.12, -L * 0.5, (z + 30) * 0.08)))], [(9, 5.4), (6.6, 4), 0.4], sub=1, name='moss'), MOSS[i % 3], 26)
grow_mushrooms(BODY, pj, [((0, 186, -34), (0, 1, 0), 58, 27), ((-28, 180, -22), (-0.25, 1, 0.1), 40, 20), ((26, 182, -46), (0.25, 1, -0.1), 44, 21), ((16, 184, -8), (0.15, 1, 0.2), 28, 14), ((-18, 178, -60), (-0.2, 1, -0.3), 32, 16), ((44, 170, -24), (0.5, 1, 0), 24, 13), ((-48, 168, -44), (-0.5, 1, -0.1), 22, 12)], glow_spots=True)
for i in range(16): x, z = rg.uniform(-52, 52), rg.uniform(-80, 6); h = pj.ray_cast(Vector((x, 260, z)), Vector((0, -1, 0)), 180); L = rg.uniform(34, 62); w = rg.uniform(-7, 7); (h[0] is not None) and (BODY.add(skin([tuple(h[0] - Vector((0, 3, 0))), tuple(h[0] + Vector((w * 0.3, L * 0.5, 0))), tuple(h[0] + Vector((w, L, 0)))], [2.4, 1.7, 0.3], sub=1, name='reed'), MOSS[(i * 2) % 3], 20), i % 3 == 0 and BODY.add(blob(tuple(h[0] + Vector((w * 0.7, L * 0.8, 0))), (3, 8, 3), seg=8, name='cattail'), flat(C(0x5a3a22)), 24))
for i, (x, y, z, r) in enumerate(((84, 112, -40, 22), (92, 92, -20, 18), (-86, 108, -30, 21), (-92, 90, -52, 17), (60, 128, -84, 20), (-40, 132, -92, 18))): d = Vector((x, 0, z + 16)).normalized(); h = pj.ray_cast(Vector((0, y, -16)) + d * 150, -d, 150); (h[0] is not None) and fan(BODY, tuple(h[0] - d * 4), r, 7, d, i, tris=130)
rot_patch(BODY.add, pj, (-90, 80, 10), (-0.9, 0.2, 0.2), 14, 4); parts.append(BODY)
def web(P, base, tips):
    bm = bmesh.new(); b0 = bm.verts.new(base); T = [bm.verts.new(t) for t in tips]; M_ = []
    for a, c in zip(T, T[1:]): m = bm.verts.new(b0.co.lerp((a.co + c.co) / 2, 0.72)); bm.faces.new((b0, a, m)); bm.faces.new((b0, m, c))
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bmesh.ops.solidify(bm, geom=bm.faces[:], thickness=1.6); P.add(_obj('web', bm), flat(mix(G2, C(0xa89a50), 0.35)))
def toe_foot(P, K, f, d, L, n, r, spread):
    ends = []
    for i in range(n): t = i / (n - 1) * 2 - 1; a = math.atan2(d[1], d[0]) + t * spread; e = (f[0] + math.cos(a) * L * (1 - 0.14 * abs(t)), 3.0, f[2] + math.sin(a) * L * (1 - 0.14 * abs(t))); K.limb([f, ((f[0] + e[0]) / 2, 8, (f[2] + e[2]) / 2), e], [r * 1.5, r, r * 0.86], hide, k=2); K.egg(e, (r * 1.15, r * 0.9, r * 1.15), hide, k=1.5); ends.append((e, a))
    return ends
for role, s, front in (('LegBack', -1, 0), ('LegFront', 1, 0), ('ArmBack', -1, 1), ('ArmFront', 1, 1)):
    K = Clay(1.7); X = lambda x: x * s
    if front: pts, rad, f, d, pv, n, L = [(X(58), 70, 48), (X(86), 52, 56), (X(98), 30, 66), (X(84), 12, 92)], [27, 21, 16, 11], (X(84), 9, 94), (X(0.45), 1), (50, 50, 50), 4, 30
    else: pts, rad, f, d, pv, n, L = [(X(74), 60, -60), (X(112), 78, -26), (X(126), 56, -10), (X(100), 26, -44), (X(112), 9, -8)], [36, 27, 20, 14, 11], (X(112), 9, -6), (X(0.55), 1), (60, 40, -40), 5, 42
    K.limb(pts, rad, hide, k=0); en = toe_foot(None, K, f, d, L, n, 5.2, 0.62); o, p = K.build(1000, floor=0.4); P = Part(role, [X(pv[0]), pv[1], pv[2]]); P.add(o, p); web(P, (f[0], 5, f[2]), [(e[0][0], 3.6, e[0][2]) for e in en]); pl = projector(o)
    for e, a in en: P.add(skin([(e[0], 4, e[2]), (e[0] + math.cos(a) * 7, 5, e[2] + math.sin(a) * 7), (e[0] + math.cos(a) * 13, 0.6, e[2] + math.sin(a) * 13)], [3.4, 2.5, 0.2], sub=1, name='claw'), CLAW, 26)
    for i in range(7): q = Vector(pts[1]).lerp(Vector(pts[2]), rg.random()); u = Vector((s * 0.8, rg.uniform(0, 1), rg.uniform(-0.6, 0.6))).normalized(); h = pl.ray_cast(q + u * 60, -u, 70); r = rg.uniform(3, 6); (h[0] is not None) and P.add(blob(tuple(h[0]), (r, r * 0.8, r), seg=8, name='wart'), flat(G2), 26)
    parts.append(P)
HEAD = Part('Head', [0, 80, 60]); K = Clay(1.9); K.egg((0, 108, 56), (84, 34, 54), hide, k=0, e=2.3); K.egg((0, 84, 54), (80, 26, 52), hide, k=6, e=2.3)
K.limb([(-82, 98, 40), (-56, 96, 92), (0, 95, 110), (56, 96, 92), (82, 98, 40)], [6, 7.4, 8, 7.4, 6], hide, k=4); K.limb([(-82, 88, 40), (-56, 76, 92), (0, 72, 110), (56, 76, 92), (82, 88, 40)], [7, 9, 10, 9, 7], hide, k=4)
def mth(m, n): return mix(C(0x9a4a4a), C(0x3a1218), max(0, min(1, (96 - m.z) / 46)))
K.egg((0, 86, 82), (72, 11.5, 60), mth, k=2.5, cut=True, e=2.6)
for s in (-1, 1):
    K.egg((s * 42, 142, 62), (24, 22, 23), hide, k=9); K.limb([(s * 20, 158, 74), (s * 42, 166, 80), (s * 64, 154, 72)], [7, 10, 7], hide, k=5); K.egg((s * 44, 143, 82), (15, 13, 14), flat(BLACK), k=2.5, cut=True); K.limb([(s * 26, 132, 84), (s * 44, 127, 88), (s * 60, 134, 80)], [4.4, 5.4, 4.4], hide, k=3); K.egg((s * 12, 122, 107), (4, 5, 5), flat(C(0x22301a)), k=1.5, cut=True)
o, p = K.build(3800, 'head'); HEAD.add(o, p); HEAD.eyes = [{'at': [s * 44, 143, 77], 'r': 14, 's': s, 'out': [s * 0.35, 0.12, 0.92]} for s in (-1, 1)]; ph = projector(o)
for i in range(19): t = i / 18 * 2 - 1; a = t * 1.25; x = 70 * math.sin(a); z = 46 + 57 * math.cos(a); L = 8 + (i * 7) % 5; HEAD.add(skin([(x, 97, z - 1), (x, 97 - L * 0.6, z + 1), (x, 96 - L, z)], [3.4, 2.8, 0.6], sub=1, name='t'), flat(C(0xd2c48c)), 22); (i % 2) and HEAD.add(skin([(x * 0.97, 74, z - 1), (x * 0.97, 76 + L * 0.5, z + 1), (x * 0.97, 76 + L * 0.8, z)], [3.4, 2.6, 0.5], sub=1, name='t'), flat(C(0xc4b47a)), 20)
HEAD.add(skin([(-6, 80, 70), (-10, 81, 96), (-16, 74, 118), (-22, 52, 126), (-24, 34, 124)], [(15, 5), (15, 5), (14, 4.6), (13, 4.4), (8, 3.6)], sub=2, name='tongue'), lambda m, n: C(0xb85a62) if n.z > -0.3 else C(0x7a3038), 240)
for i in range(26): x, z = rg.uniform(-70, 70), rg.uniform(30, 104); h = ph.ray_cast(Vector((x, 220, z)), Vector((0, -1, 0)), 140); r = rg.uniform(3, 6.4); (h[0] is not None) and h[0].y > 116 and h[1].y > 0.1 and HEAD.add(blob(tuple(h[0]), (r, r * 0.7, r), seg=8, name='wart'), flat(GLOW(1) if i % 7 == 0 else G2), 24)
parts.append(HEAD); export('B_Toad', parts, out_path('B_Toad'), height=170, beast=True)
