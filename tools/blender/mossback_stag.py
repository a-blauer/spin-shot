# Mossback Stag (NOTES 152, resculpted 365), a Wildwood heavy: a great gaunt stag gone to the Blight. Deep chest and tucked
# flank with the ribs showing, a hump of moss and bracket fungus down its back, a shaggy ruff, long hocked legs on split black
# hooves; its head is half skull, eyes lit deep in the sockets, lips drawn off its teeth, and its antlers have grown on into
# branching roots hung with moss and little glowing mushrooms. It charges.
# Run: python3 tools/blender/mossback_stag.py   (writes tools/blender/out/MossbackStag.json)
import sys, os, math, random
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from hum import *
from shelfkit import fan
reset(); parts = []
H0, H1, H2 = C(0x6a5743), C(0x3e3126), C(0x8a745a); HIDE = bark(H0, H1, H2, f=(0.09, 0.05, 0.05), seed=111); LEG = bark(H0, H1, H2, f=(0.16, 0.03, 0.16), seed=112, foot=(12, 62, C(0x241b15))); BONE = bark(C(0xc8b894), C(0x7e6e54), C(0xe0d4b4), f=(0.12, 0.12, 0.08), seed=113)
MOSS = [flat(C(0x55702c)), flat(C(0x3f5824)), flat(C(0x6e8636))]; HOOF = flat(C(0x1a1410)); WOOD = bark(C(0x6e543a), C(0x3e2c1e), C(0x8a6e4e), f=(0.2, 0.05, 0.2), seed=114)
BODY = Part('Body', [0, 92, 0]); K = Clay(1.25)
K.limb([(0, 98, -46), (0, 104, -34), (0, 102, -12), (0, 101, 10), (0, 105, 30)], [16, 19, 18.5, 22, 20], HIDE, k=0, wide=(0.92, 1.06, 1)); K.egg((0, 90, 20), (19, 23, 21), HIDE, k=7); K.egg((0, 118, 18), (13, 12, 20), HIDE, k=8)      # deep chest, withers
for s in (-1, 1):
    K.egg((s * 12, 97, -38), (11, 20, 15), HIDE, k=6); K.egg((s * 14, 98, 25), (9, 20, 12), HIDE, k=6)                                                    # haunch and shoulder
    for i in range(5): z = 12 - i * 8; K.limb([(s * 6, 119 - i, z - 3), (s * 19.5, 108, z - 1), (s * 19 + s * (i < 3), 94, z + 3), (s * 8, 82 + i * 2.4, z + 7)], [1.8, 2.6, 2.4, 1.4], HIDE, k=2)
K.limb([(0, 108, 28), (0, 118, 42), (0, 131, 52)], [17, 13, 10.5], HIDE, k=7, wide=(0.86, 1.1, 1))                                                          # the root of the neck
b, bp = K.build(2300, 'body'); BODY.add(b, bp); pj = projector(b); rg = random.Random(4)
for i in range(44):                                                 # the moss: shag down the spine and over the withers
    t = rg.random(); z = -46 + 88 * t; x = rg.uniform(-11, 11) * (1 - abs(t - 0.6) * 0.5); o = Vector((x * 0.05, 1, 0)).normalized(); h = pj.ray_cast(Vector((x, 160, z)), Vector((0, -1, 0)), 90)
    if h[0] is None: continue
    q = h[0]; out = (h[1] + Vector((x * 0.05, 0.2, -0.5))).normalized(); L = rg.uniform(8, 15); BODY.add(skin([tuple(q - h[1] * 2), tuple(q + out * L * 0.5), tuple(q + out * L * 0.85 + Vector((x * 0.25, -L * 0.45, -2)))], [(5.4, 3.4), (3.9, 2.4), 0.3], sub=1, name='moss'), MOSS[i % 3], 30)
for s in (-1, 1):
    for i, (y, z, r) in enumerate(((112, 4, 10), (105, -9, 11.5), (99, -22, 9.5), (110, -32, 8.5))): h = pj.ray_cast(Vector((s * 60, y, z)), Vector((-s, 0, 0)), 60); (h[0] is not None) and fan(BODY, tuple(h[0] - Vector((s * 2.5, 0, 0))), r, 3.8, (s, 0.15, -0.35), i + s, tris=130)
sore(BODY.add, pj, (18, 84, 14), (1, -0.2, 0.3), 4.4, 5); rot_patch(BODY.add, pj, (-17, 88, -28), (-1, -0.1, 0), 8, 7)
for i in range(20):                                                  # the ruff
    a = -0.5 + 4.1 * i / 19; o = Vector((math.cos(a), math.sin(a) * -1, 0.0)); c = Vector((0, 112, 37)) + Vector((o.x * 13, o.y * 15, -o.y * 5)); L = rg.uniform(13, 22); BODY.add(skin([tuple(c - o * 2 + Vector((0, 1, -3))), tuple(c + o * 3 + Vector((0, -L * 0.45, 1))), tuple(c + o * 2 + Vector((0, -L, 3)))], [(4.2, 3), (3.2, 2.2), 0.3], sub=1, name='ruff'), flat([H1, C(0x4e3e2e), C(0x2e241c)][i % 3]), 30)
parts.append(BODY)
def fore(s):
    K = Clay(1.0); K.limb([(s * 14, 98, 29), (s * 14.5, 82, 30), (s * 14.5, 66, 34), (s * 14.5, 52, 34), (s * 14.5, 34, 32), (s * 14.5, 18, 31), (s * 15, 9, 35)], [10.5, 9.8, 7, 5.8, 4.2, 4.0, 4.8], LEG, k=0); K.egg((s * 14.5, 52, 35.5), (6, 7, 6), LEG, k=3); K.egg((s * 14.5, 17, 29), (4.4, 4.4, 4.8), LEG, k=2); return K, (s * 15, 0, 38), [s * 15, 92, 30], 'ArmFront' if s > 0 else 'ArmBack'
def hind(s):
    K = Clay(1.0); K.limb([(s * 13, 100, -36), (s * 15, 84, -30), (s * 15, 70, -26), (s * 14.5, 56, -36), (s * 14.5, 45, -49), (s * 14.5, 28, -46), (s * 14.5, 14, -42), (s * 15, 8, -38)], [14, 14, 9.6, 7, 5.0, 4.2, 4.0, 4.8], LEG, k=0); K.egg((s * 14.5, 47, -51), (4.6, 7.4, 5.4), LEG, k=3); K.egg((s * 14.5, 16, -45), (4.4, 4.4, 4.8), LEG, k=2); return K, (s * 15, 0, -35), [s * 15, 92, -36], 'LegFront' if s > 0 else 'LegBack'
for mk in (fore, hind):
    for s in (-1, 1):
        K, ft, pv, role = mk(s); o, p = K.build(640); P = Part(role, pv); P.add(o, p); pl = projector(o); P.joint = [[0, 52, 34], [0, 18, 31]] if mk is fore else [[0, 70, -27], [0, 47, -48]]
        for d in (-1, 1): h = blob((ft[0] + d * 2.7, 4.6, ft[2]), (2.9, 6.0, 6.6), e=0.8, rot=(0.3, 0, 0), seg=12, name='hoof'); P.add(deform(h, lambda v: Vector((v.x, max(v.y, 0.2), v.z + (5 - v.y) * 0.35))), HOOF, 60)
        for i in range(6): a = i * 1.047; q = Vector((ft[0] + math.cos(a) * 3.6, 14, ft[2] - 5 + math.sin(a) * 3.6)); P.add(skin([tuple(q + Vector((0, 3, 0))), tuple(q + Vector((math.cos(a) * 2, -5, math.sin(a) * 2)))], [2.4, 0.3], sub=1, name='feather'), flat(H1), 14)
        parts.append(P)
TAIL = Part('Tail', [0, 104, -46]); TAIL.add(skin([(0, 108, -48), (0, 111, -60), (0, 104, -71), (0, 92, -76)], [5.6, 6, 5, 0.6], sub=2, name='tail'), HIDE, 120)
for i in range(7): x = (i - 3) * 1.6; TAIL.add(skin([(x, 106, -66), (x * 1.6, 95, -74), (x * 1.9, 82 - (i % 3) * 5, -76)], [2.8, 2.2, 0.2], sub=1, name='hair'), MOSS[i % 3] if i % 2 else flat(H1), 22)
parts.append(TAIL)
HEAD = Part('Head', [0, 112, 40]); K = Clay(1.0)
K.limb([(0, 112, 32), (0, 124, 47), (0, 138, 57), (0, 146, 64)], [15, 12, 9.6, 9], HIDE, k=0, wide=(0.86, 1.1, 1))
K.limb([(0, 151, 64), (0, 151, 76), (0, 144, 92), (0, 138, 104)], [10.5, 10.5, 7.4, 6.2], BONE, k=3, wide=(0.95, 1.05, 1)); K.limb([(0, 141, 68), (0, 134.5, 82), (0, 130, 100)], [6.4, 4.6, 3.5], BONE, k=2, wide=(0.95, 1, 1))
K.limb([(0, 157, 74), (0, 151, 92), (0, 146, 104)], [3.6, 2.6, 2.2], BONE, k=3)
for s in (-1, 1):
    K.egg((s * 7.6, 156, 77), (4.4, 2.6, 7), BONE, k=2); K.egg((s * 9.4, 150.5, 80), (4.6, 4.2, 5.6), flat(C(0x1e1610)), k=1.6, cut=True); K.limb([(s * 8.6, 145, 72), (s * 7.4, 143, 84), (s * 4.6, 141, 96)], [2.4, 2.3, 1.5], BONE, k=1.6); K.egg((s * 2.6, 142.5, 109), (1.7, 2.6, 3.4), flat(C(0x1e1610)), k=0.8, cut=True); K.egg((s * 8, 138.5, 90), (5, 1.5, 15), flat(C(0x2a1210)), k=0.8, cut=True)
    K.limb([(s * 8, 158, 64), (s * 17, 160, 58), (s * 24, 156, 52)], [3.2, 4.4, 0.6], HIDE, k=1.6, wide=(1, 1.2, 0.6))
o, p = K.build(1900); HEAD.add(o, p); ph = projector(o); HEAD.eyes = [{'at': [s * 7.8, 150.5, 80], 'r': 4.0, 'out': [s * 0.85, 0.08, 0.5], 's': s} for s in (-1, 1)]
for s in (-1, 1):
    for i in range(6): z = 82 + i * 4; x = s * (6.2 - i * 0.55); HEAD.add(skin([(x, 141.6, z), (x, 136.4 - (2.6 if i == 5 else 0), z + 0.4)], [1.4, 0.35], sub=1, name='t'), flat(C(0xe6dcc0)), 16); (i % 2 == 0) and HEAD.add(skin([(x * 0.94, 134.4, z), (x * 0.94, 138.6, z)], [1.2, 0.3], sub=1, name='t'), flat(C(0xd8cca8)), 14)
    k = Clay(1.0); A = [(s * 6, 158, 64), (s * 13, 172, 58), (s * 25, 188, 50), (s * 31, 206, 50), (s * 26, 226, 58)]; k.limb(A, [4.8, 4.2, 3.6, 2.8, 0.5], WOOD, k=0, n=6)
    for pts, r in (([(s * 10, 166, 61), (s * 12, 178, 74), (s * 9, 192, 84)], 3.0), ([(s * 20, 182, 53), (s * 22, 196, 66), (s * 17, 211, 74)], 2.8), ([(s * 27, 192, 50), (s * 41, 202, 46), (s * 47, 216, 48)], 2.7), ([(s * 31, 206, 50), (s * 42, 218, 54), (s * 43, 230, 60)], 2.2), ([(s * 18, 179, 54), (s * 28, 180, 44), (s * 34, 188, 34)], 2.3)): k.limb(pts, [r, r * 0.7, 0.4], WOOD, k=1.6)
    o2, p2 = k.build(760); HEAD.add(o2, p2); pa = projector(o2)
    for q, L in (((s * 28, 194, 50), 17), ((s * 21, 184, 53), 12), ((s * 38, 200, 47), 13), ((s * 30, 182, 41), 11)): HEAD.add(skin([(q[0], q[1], q[2]), (q[0] + s, q[1] - L * 0.5, q[2] + 1), (q[0], q[1] - L, q[2])], [2.6, 2.0, 0.25], sub=1, name='moss'), MOSS[int(L) % 3], 26)
    for q, u, h2, r in (((s * 26, 224, 57), (s * 0.2, 1, 0), 8, 6), ((s * 46, 214, 48), (s * 0.5, 1, 0), 7, 5.4), ((s * 11, 190, 82), (0, 1, 0.4), 6, 5)): st, cp = mushroom(q, u, h2, r); HEAD.add(st, flat(FLESH(0.9)), 40); HEAD.add(cp, flat(mix(CAP(1), GLOW(0.5), 0.25)), 90)
parts.append(HEAD); export('MossbackStag', parts, out_path('MossbackStag'), height=215, beast=True)
