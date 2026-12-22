# King Puffcap (boss, split; resculpted, NOTES 365): the oldest and biggest of the Bloaters. A towering hunched brute of
# bark carrying a whole colony of puffballs grown up out of its back and shoulders, young pale ones and old browned ones,
# skins crazed into plates and lit from inside, two on top already torn open and glowing; wet roots hang from the colony's
# lower edge like a mantle. Its head juts low under the front, bull-browed and tusked, jaw slack and drooling, and round its
# skull a ring of small puffballs has grown: its crown. Arms like felled trunks hang to the ground.
import sys, os, math, random
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from crack import *
from bkit import _obj
reset(); parts = []; rg = random.Random(9)
R = bark(ROOT, ROOT_D, ROOT_L, f=(0.085, 0.025, 0.085), seed=251); LB = bark(ROOT, ROOT_D, ROOT_L, f=(0.1, 0.025, 0.1), seed=252, foot=(0, 46, mix(ROOT_D, BLACK, 0.4))); CLAW = flat(C(0x2a1a12))
S0, S1, S2 = mix(FLESH(0.9), C(0x8a7458), 0.18), mix(FLESH(0.55), C(0x5a4230), 0.5), FLESH(1.0); O0, O1, O2 = mix(FLESH(0.55), C(0x6a4c30), 0.5), mix(FLESH(0.3), C(0x3a2618), 0.7), mix(FLESH(0.75), C(0x8a6a48), 0.4)
def skinp(a, b, c): return lambda m, n: mix(a, c, max(0, min(1, n.y * 0.8 + n1(m, 0.05, 2) - 0.4))) if n.y > -0.2 else mix(a, b, min(1, -n.y * 1.1))
PALE, OLD = skinp(S0, S1, S2), skinp(O0, O1, O2)
BODY = Part('Body', [0, 66, 0]); K = Clay(1.6)
K.limb([(0, 70, -12), (0, 92, -10), (0, 116, 2), (0, 132, 20)], [28, 33, 37, 25], R, k=0, wide=(1.14, 1, 0.95)); K.egg((0, 72, -10), (32, 15, 25), R, k=8); K.egg((0, 132, 8), (56, 19, 25), R, k=11); K.egg((0, 104, 20), (27, 23, 16), R, k=9)
for s in (-1, 1): K.limb([(s * 36, 138, 10), (s * 24, 136, 30), (s * 10, 130, 42)], [10, 9.5, 8], R, k=6)
b, bp = K.build(2100, 'body'); BODY.add(b, bp); pj = projector(b)
big = (0, 188, -20); K = Clay(2.1); K.egg(big, (62, 54, 52), PALE, k=0); K.egg((-44, 156, -8), (37, 33, 34), OLD, k=9); K.egg((46, 160, -14), (38, 35, 36), PALE, k=9); K.egg((6, 152, -52), (42, 36, 30), OLD, k=10); K.egg((-36, 214, -24), (30, 28, 28), PALE, k=6); K.egg((32, 220, -28), (33, 31, 30), OLD, k=6); s_, sp = K.build(3000, 'colony'); BODY.add(s_, sp); ps = projector(s_)
craze(BODY, ps, big, lambda d: d.y > 0.0, n=30, seed=4, w=5.2, reach=170, low=-0.35)
for c, r, tilt in (((-38, 240, -24), 14, (-0.3, 1, 0.1)), ((34, 249, -28), 16, (0.25, 1, 0))):                 # the two torn open on top
    u = Vector(tilt).normalized(); q = Vector((0, 1, 0)).rotation_difference(u).to_matrix().to_4x4(); M = Matrix.Translation(Vector(c)) @ q; o = lathe([(0, -6), (r * 0.6, -5), (r * 0.82, 1), (r * 0.98, 4), (r * 1.1, 0), (r * 1.2, -7)], seg=18, name='hole'); o.matrix_world = M; bake_world(o); MI = M.inverted(); BODY.add(o, lambda m, n, MI=MI, r=r: GLOW(1) if math.hypot((MI @ m).x, (MI @ m).z) < r * 0.6 else mix(C(0x4a2a1c), GLOW(0.6), 0.3) if math.hypot((MI @ m).x, (MI @ m).z) < r * 0.88 else S1)
    for i in range(7): a = i * 0.8976; p = lambda k, y: tuple(M @ Vector((math.cos(a) * r * k, y, math.sin(a) * r * k))); BODY.add(skin([p(0.95, 0), p(1.15, 9 + i % 3 * 2), p(1.6, 14 + i % 2 * 5), p(1.95, 11)], [(6, 2.2), (5, 1.8), (3.2, 1.2), 0.3], sub=1, name='flap'), PALE, 44)
for i in range(17):
    a = i * 2.39996; e = -0.35 + 1.2 * ((i * 7) % 17) / 17; d = Vector((math.cos(a) * math.cos(e), math.sin(e), math.sin(a) * math.cos(e))); h = ps.ray_cast(Vector(big) + d * 170, -d, 170); r = 7 + (i * 5) % 9
    if h[0] is None or (d.z > 0.75 and d.y < 0.1): continue
    c = h[0] + d * r * 0.42; BODY.add(blob(tuple(c), (r, r * 0.94, r), seg=14, name='bud'), OLD if i % 3 == 0 else PALE, 130); BODY.add(decal(projector(BODY.pieces[-1][0]), tuple(c + d * r * 0.97), tuple(d), r * 0.3, seg=10, rings=1, lift=0.4), flat(GLOW(1) if i % 4 == 0 else C(0x3a2418)))
for i in range(22): a = math.pi * (0.92 + 1.16 * i / 21); q = Vector((math.cos(a) * 62, 142 + 5 * math.sin(i * 2), -18 + math.sin(a) * 50)); L = 44 + (i * 13) % 34; BODY.add(skin([tuple(q + Vector((-math.cos(a) * 10, 8, -math.sin(a) * 10))), tuple(q + Vector((0, -L * 0.4, 0))), tuple(q + Vector((-math.cos(a) * 5, -L, -math.sin(a) * 5)))], [(6.4, 4.4), (4.6, 3.2), 0.4], sub=1, name='mantle'), flat([ROOT_D, ROOT, C(0x4c4a26)][i % 3]), 30)
grow_mushrooms(BODY, pj, [((-50, 150, 18), (-0.6, 1, 0.5), 16, 11), ((-58, 142, 10), (-0.9, 0.7, 0.3), 11, 8), ((52, 149, 18), (0.6, 1, 0.5), 13, 9)]); sore(BODY.add, pj, (28, 98, 26), (0.6, 0, 0.8), 6, 5); rot_patch(BODY.add, pj, (-28, 84, 10), (-0.8, 0, 0.6), 10, 8); shag(BODY, (0, 74, -10), 32, 25, 30, [flat(ROOT_D), flat(C(0x4c4a26)), flat(ROOT)], n=24, r=5.4, seed=2); parts.append(BODY)
for s in (-1, 1):
    A = arm(s, (54, 132, 10), (76, 88, 0), (70, 40, 32), 18, LB, fingers=4, flen=21, fr=5.6, claw=CLAW, tris=1500, voxel=1.45, aim=(-0.05, -0.8, 0.6), curl=(-0.05, -0.1, -0.7), fan=0.2, thick=(1.08, 1.06, 0.88, 0.82, 1.08, 0.94, 0.76), palm=1.4, pivot=(50, 140, 18)); pa = projector(A.main); (sore if s > 0 else rot_patch)(A.add, pa, (s * 80, 74, 14), (s, 0, 0.3), 6, 3); grow_mushrooms(A, pa, [((s * 64, 152, 8), (s * 0.5, 1, 0.1), 12, 8), ((s * 72, 140, 16), (s * 0.9, 0.8, 0.4), 8, 6)]); parts.append(A)
for s in (-1, 1): parts.append(leg(s, (24, 70, -10), (33, 42, 6), (32, 16, -10), 17.5, LB, toes=3, foot=21, toe=15, toe_r=6, spread=17, claw=CLAW, tris=1000, voxel=1.4, thick=(1.05, 1.12, 0.96, 0.84, 1.0, 0.84, 0.76), pivot=(30, 64, -4)))
HEAD = Part('Head', [0, 134, 30])
def ex(K, zf):
    for s in (-1, 1): K.limb([(s * 12, 136, 34), (s * 11, 122, 54)], [8, 5], R, k=5)
face(HEAD, (0, 122, 66), 22, 20, 21, R, eye=(9.4, 5.2, 5.4), mouth=(12.5, 8, -12), teeth=(6, 9), brow=1.55, nose=1.15, jaw=1.25, cheek=1.0, sq=2.3, neck=[([(0, 134, 26), (0, 128, 50)], [23, 20])], extra=ex, tris=2000, voxel=1.1)
for s in (-1, 1): HEAD.add(skin([(s * 11, 101, 84), (s * 15, 104, 92), (s * 16, 114, 97), (s * 13, 123, 97)], [3.8, 3.2, 2.2, 0.25], sub=2, name='tusk'), lambda m, n: mix(C(0xd2bd82), C(0x5a4020), max(0, min(1, (108 - m.y) / 8))), 110)
for x, L in ((-7, 18), (4, 26), (9, 13)): HEAD.add(skin([(x, 103, 85), (x, 103 - L * 0.6, 85.5), (x, 103 - L, 85)], [1.9, 1.2, 1.7], sub=1, name='drool'), flat(OOZE), 24)
for i in range(9): a = math.pi * (-0.12 + 1.24 * i / 8); r = 8.6 if i % 2 == 0 else 6.2; c = (math.cos(a) * 21, 139 + 4 * math.sin(a) + r * 0.3, 60 + math.sin(a) * 15); HEAD.add(blob(c, (r, r, r), seg=12, name='crown'), PALE if i % 2 == 0 else OLD, 90); HEAD.add(decal(projector(HEAD.pieces[-1][0]), (c[0], c[1] + r, c[2]), (0, 1, 0.1), r * 0.36, seg=9, rings=1, lift=0.4), flat(GLOW(1) if i % 2 == 0 else C(0x3a2418)))
parts.append(HEAD); export('B_KingPuff', parts, out_path('B_KingPuff'), height=240, reach=0.2)
