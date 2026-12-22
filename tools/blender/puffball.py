# Puffball (Bloater; resculpted, NOTES 365): a stooped brute bent double under what is growing on it: a vast swollen puffball
# sac rooted in its back and shoulders, its skin stretched and crazed into plates, lit from inside along the splits, a pore
# on top venting spores and smaller buds crowding its rim. Under the front edge a low bull's head juts on a corded neck,
# jaw hanging, drooling. Long arms knuckle the ground on heavy fists; short bowed legs. It bursts when it dies.
import sys, os, math, random
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from hum import *
reset(); parts = []; rg = random.Random(9)
R = bark(ROOT, ROOT_D, ROOT_L, f=(0.1, 0.03, 0.1), seed=131); LB = bark(ROOT, ROOT_D, ROOT_L, seed=132, foot=(0, 40, mix(ROOT_D, BLACK, 0.4))); CLAW = flat(C(0x2a1a12))
BODY = Part('Body', [0, 58, 0]); K = Clay(1.35)
K.limb([(0, 62, -10), (0, 80, -8), (0, 100, 2), (0, 112, 16)], [23, 27, 30, 20], R, k=0, wide=(1.14, 1, 0.95)); K.egg((0, 64, -8), (26, 12, 20), R, k=7); K.egg((0, 114, 6), (45, 16, 21), R, k=9); K.egg((0, 90, 16), (22, 18, 13), R, k=7)
for s in (-1, 1): K.limb([(s * 30, 118, 8), (s * 20, 116, 24), (s * 8, 112, 34)], [8, 7.5, 6], R, k=5); K.limb([(s * 26, 104, -14), (s * 34, 126, -20), (s * 26, 148, -26)], [9, 7, 4], R, k=5)
b, bp = K.build(2000, 'body'); BODY.add(b, bp); pj = projector(b)
SC = np.array([0, 156, -16], dtype=np.float32); N = 24; cells = np.array([[math.cos(i * 2.39996) * math.sqrt(1 - (1 - 2 * (i + 0.5) / N) ** 2), 1 - 2 * (i + 0.5) / N, math.sin(i * 2.39996) * math.sqrt(1 - (1 - 2 * (i + 0.5) / N) ** 2)] for i in range(N)]) + np.array([[rg.uniform(-0.2, 0.2) for _ in range(3)] for _ in range(N)]); cells /= np.linalg.norm(cells, axis=1)[:, None]
S0, S1, S2 = mix(FLESH(0.9), C(0x8a7458), 0.18), mix(FLESH(0.55), C(0x5a4230), 0.5), FLESH(1.0)
def sacp(m, n):
    t = n1(m, 0.06, 2); p = mix(S0, S2, max(0, min(1, n.y * 0.8 + (t - 0.4)))) if n.y > -0.2 else mix(S0, S1, min(1, -n.y * 1.1)); return p
K = Clay(1.7); K.egg(tuple(SC), (56, 49, 48), sacp, k=0, e=2.1); K.egg((-32, 128, -10), (30, 26, 29), sacp, k=12); K.egg((33, 131, -14), (31, 28, 30), sacp, k=12); K.egg((4, 130, -42), (36, 30, 25), sacp, k=12); K.limb([(0, 200, -18), (0, 212, -18)], [16, 9], sacp, k=9); K.egg((0, 216, -18), (5.2, 9, 5.2), flat(C(0x3a2418)), k=1.5, cut=True)
s, sp = K.build(2200, 'sac'); BODY.add(s, sp); ps = projector(s)
from scipy.spatial import SphericalVoronoi
sv = SphericalVoronoi(cells); sv.sort_vertices_of_regions(); seen = set(); O = Vector(map(float, SC))         # the skin crazed into plates: a dark split along every edge, lit where it is thinnest
for reg in sv.regions:
    for u, v in zip(reg, reg[1:] + reg[:1]):
        if (min(u, v), max(u, v)) in seen: continue
        seen.add((min(u, v), max(u, v))); a, b2 = Vector(map(float, sv.vertices[u])), Vector(map(float, sv.vertices[v]))
        if max(a.y, b2.y) < -0.45 or (a - b2).length < 0.08: continue
        side = a.cross(b2).normalized(); pts = []
        for q in range(5): d = (a.lerp(b2, q / 4) + side * (0.035 * math.sin(q * 2.4 + u) if 0 < q < 4 else 0)).normalized(); h = ps.ray_cast(O + d * 130, -d, 130); pts.append(h[0] if h[0] is not None else O + d * 50)
        BODY.add(ribbon(ps, pts, 4.4, lambda p: p - O, lift=0.3, taper=False), flat(C(0x33211a)))
        if min(a.y, b2.y) > 0.1: BODY.add(ribbon(ps, pts, 2.1, lambda p: p - O, lift=0.75, taper=False), flat(GLOW(1)))
BODY.add(blob((0, 208, -18), (4.5, 2.6, 4.5), seg=10, name='vent'), flat(GLOW(1)), 30)
for i, (a, e, r) in enumerate(((0.4, -0.15, 13), (1.2, 0.1, 9), (2.3, 0.0, 12), (3.3, -0.1, 15), (4.1, 0.2, 9), (5.0, -0.2, 13), (5.7, 0.35, 8), (2.8, 0.6, 7), (0.9, 0.62, 7.5))):
    d = Vector((math.cos(a) * math.cos(e), math.sin(e), math.sin(a) * math.cos(e))); h = ps.ray_cast(Vector(map(float, SC)) + d * 120, -d, 120)
    if h[0] is None: continue
    c = h[0] + d * r * 0.45; BODY.add(blob(tuple(c), (r, r * 0.94, r), seg=14, name='bud'), lambda m, n: mix(S0, S2, max(0, n.y)) if n.y > -0.3 else S1, 150); q = c + d * r * 0.97; BODY.add(decal(projector(BODY.pieces[-1][0]), tuple(q), tuple(d), r * 0.3, seg=10, rings=1, lift=0.4), flat(C(0x3a2418)))
grow_mushrooms(BODY, pj, [((-40, 128, 14), (-0.6, 1, 0.5), 11, 8), ((-46, 122, 6), (-0.9, 0.7, 0.3), 8, 6), ((41, 127, 14), (0.6, 1, 0.5), 9, 7)])
sore(BODY.add, pj, (22, 84, 20), (0.6, 0, 0.8), 5, 5); rot_patch(BODY.add, pj, (-22, 74, 8), (-0.8, 0, 0.6), 8, 8); shag(BODY, (0, 66, -8), 26, 20, 24, [flat(ROOT_D), flat(C(0x4c4a26)), flat(ROOT)], n=20, r=4.4, seed=2); parts.append(BODY)
for s in (-1, 1): parts.append(leg(s, (18, 62, -8), (26, 37, 6), (25, 14, -8), 14, LB, toes=3, foot=18, toe=13, toe_r=5, spread=14, claw=CLAW, tris=900, voxel=1.2, thick=(1.05, 1.12, 0.96, 0.8, 0.98, 0.8, 0.7), pivot=(18, 58, -2)))
for s in (-1, 1):
    A = arm(s, (44, 114, 8), (61, 76, 0), (56, 36, 26), 14, LB, fingers=4, flen=17, fr=4.4, claw=CLAW, tris=1250, voxel=1.2, aim=(-0.05, -0.8, 0.6), curl=(-0.05, -0.1, -0.7), fan=0.2, thick=(1.08, 1.06, 0.88, 0.8, 1.06, 0.92, 0.74), palm=1.4, pivot=(44, 114, 10)); pa = projector(A.main); (s > 0) and sore(A.add, pa, (62, 64, 12), (1, 0, 0.3), 4, 3); (s < 0) and rot_patch(A.add, pa, (-60, 96, 2), (-1, 0.2, 0.2), 7, 4); parts.append(A)
HEAD = Part('Head', [0, 112, 30])
def ex(K, zf):
    for s in (-1, 1): K.limb([(s * 10, 116, 28), (s * 9, 104, 44)], [6, 4], R, k=4); K.limb([(s * 15, 112, 48), (s * 23, 119, 45), (s * 25, 127, 41)], [4.6, 3.2, 0.6], flat(mix(ROOT_D, BLACK, 0.2)), k=2)
face(HEAD, (0, 105, 52), 17, 15, 17, R, eye=(7.2, 4.2, 4.3), mouth=(9, 6, -9), teeth=(5, 6.6), brow=1.5, nose=1.15, jaw=1.3, cheek=1.0, sq=2.3, neck=[([(0, 114, 20), (0, 110, 40)], [19, 16])], extra=ex, tris=1500, voxel=0.95)
for x, L in ((-5, 13), (3, 18), (7, 9)): HEAD.add(skin([(x, 90, 67), (x, 90 - L * 0.6, 67.5), (x, 90 - L, 67)], [1.4, 0.9, 1.2], sub=1, name='drool'), flat(OOZE), 24)
parts.append(HEAD); export('Puffball', parts, out_path('Puffball'), height=215, reach=0.2)
