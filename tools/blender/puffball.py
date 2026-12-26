# Puffball (Bloater; resculpted, NOTES 365; hewn, NOTES 489): a stooped brute bent double under what is growing on it: a vast swollen puffball
# sac rooted in its back and shoulders, its skin stretched and crazed into plates, lit from inside along the splits, a pore
# on top venting spores and smaller buds crowding its rim. Under the front edge a low bull's head juts on a corded neck,
# jaw hanging, drooling. Long arms knuckle the ground on heavy fists; short bowed legs. It bursts when it dies.
import sys, os, math, random
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from hum import *; from hew import *
reset(); parts = []; rg = random.Random(9)
R = bark(ROOT, ROOT_D, ROOT_L, f=(0.1, 0.03, 0.1), seed=131); LB = bark(ROOT, ROOT_D, ROOT_L, seed=132, foot=(0, 40, mix(ROOT_D, BLACK, 0.4))); CLAW = flat(C(0x2a1a12))
T = (ROOT, ROOT_L, ROOT_D); BODY = Part('Body', [0, 58, 0]); TK = [(0, 60, -10), (0, 80, -8), (0, 100, 2), (0, 114, 14)]; TR = [24, 27, 31, 24]
bundle(BODY, TK, TR, T, rg, k=12, turn=0.14, ts=(0, 0.33, 0.66, 1), core=0.82, fat=0.36, wide=(1.14, 0.96), n=5, name='trunk'); lump(BODY, (0, 65, -8), (27, 11, 20), tone(T, rg), k=16, name='hips', far=10)
for s in (-1, 1):                                                                                      # what holds the sac: roots up over its shoulders and round behind
    rod(BODY, [(s * 7, 112, 32), (s * 22, 116, 24), (s * 46, 114, 8)], [(8, 6), (9.5, 7.5), (8, 7)], tone(T, rg), sec=FLAT5, n=5, up=(0, 1, 0.5), ends=('round', 'round'), name='yoke'); rod(BODY, [(s * 8, 104, -20), (s * 26, 110, -16), (s * 45, 113, 0)], [(8, 6), (11, 8), (9, 7)], tone(T, rg), sec=FLAT5, n=5, up=(0, 1, -0.5), ends=('round', 'round'), name='yoke')
    for x0, z0, x1, z1, y1 in ((30, 14, 47, 18, 142), (38, 2, 60, -4, 158), (28, -18, 44, -44, 150)): rod(BODY, [(s * x0, 106, z0), (s * (x0 + x1) / 2 + s * 5, 122, (z0 + z1) / 2), (s * x1, y1, z1)], [6.5, 5.4, 2.2], tone(T, rg), n=5, up=(s, 0, 0), name='hold')
pj = projector(_obj_of(BODY))
SC = np.array([0, 156, -16], dtype=np.float32); N = 24; cells = np.array([[math.cos(i * 2.39996) * math.sqrt(1 - (1 - 2 * (i + 0.5) / N) ** 2), 1 - 2 * (i + 0.5) / N, math.sin(i * 2.39996) * math.sqrt(1 - (1 - 2 * (i + 0.5) / N) ** 2)] for i in range(N)]) + np.array([[rg.uniform(-0.2, 0.2) for _ in range(3)] for _ in range(N)]); cells /= np.linalg.norm(cells, axis=1)[:, None]
S0, S1, S2 = mix(FLESH(0.9), C(0x8a7458), 0.18), mix(FLESH(0.55), C(0x5a4230), 0.5), FLESH(1.0)
def sacp(m, n):
    t = n1(m, 0.06, 2); p = mix(S0, S2, max(0, min(1, n.y * 0.8 + (t - 0.4)))) if n.y > -0.2 else mix(S0, S1, min(1, -n.y * 1.1)); return p
K = Clay(1.7); K.egg(tuple(SC), (56, 49, 48), sacp, k=0, e=2.1); K.egg((-32, 128, -10), (30, 26, 29), sacp, k=12); K.egg((33, 131, -14), (31, 28, 30), sacp, k=12); K.egg((4, 130, -42), (36, 30, 25), sacp, k=12); K.limb([(0, 200, -18), (0, 212, -18)], [16, 9], sacp, k=9); K.egg((0, 216, -18), (5.2, 9, 5.2), flat(C(0x3a2418)), k=1.5, cut=True)
s, sp = K.build(2200, 'sac'); ps = projector(s); O = Vector(map(float, SC)); inn = _obj('inner', (lambda b_: (b_.from_mesh(s.data), b_)[1])(bmesh.new())); deform(inn, lambda v: O + (v - O) * 0.915); decimate(inn, 420)      # what is inside: dark low down, alight above
BODY.add(inn, lambda m, n: GLOW(1) if m.y > 158 else mix(GLOW(0.5), C(0x33211a), 0.6) if m.y > 146 else C(0x2a1a14))
from scipy.spatial import SphericalVoronoi
sv = SphericalVoronoi(cells); sv.sort_vertices_of_regions()                                             # its skin has dried and split into plates, each with a thickness, and they are coming apart
for ci, reg in enumerate(sv.regions):
    cc = Vector(map(float, cells[ci])).normalized(); V_ = [Vector(map(float, sv.vertices[u])) for u in reg]; gap = 0.90 if cc.y > -0.2 else 0.95; ring = []
    for a, b2 in zip(V_, V_[1:] + V_[:1]): ring += [cc.lerp(a, gap).normalized()] + ([cc.lerp((a + b2) / 2, gap * (1 + rg.uniform(-0.03, 0.03))).normalized()] if (a - b2).length > 0.22 else [])
    def hit(d): h = ps.ray_cast(O + d * 130, -d, 130); return h[0] if h[0] is not None else O + d * 50
    lift = rg.uniform(0.0, 2.2) + (1.5 if cc.y > 0.3 else 0); out = [hit(d) + d * lift for d in ring]; mid = hit(cc) + cc * (lift + 1.2); k = len(out); half = [mid.lerp(q, 0.56) + ((hit((q - O).lerp(mid - O, 0.44).normalized()) + cc * lift) - mid.lerp(q, 0.56)) * 0.9 for q in out]; F_ = []; W_ = []; t_ = 5.5
    for i in range(k): j = (i + 1) % k; F_ += [(mid, half[i], half[j]), (half[i], out[i], out[j]), (half[i], out[j], half[j])]; i0, j0 = out[i] - (out[i] - O).normalized() * t_, out[j] - (out[j] - O).normalized() * t_; W_ += [(out[i], i0, j0), (out[i], j0, out[j])]
    def wind(F): return [tuple(tuple(p) for p in (t if (t[1] - t[0]).cross(t[2] - t[0]).dot((t[0] + t[1] + t[2]) / 3 - (O if F is F_ else mid - cc * 3)) > 0 else (t[0], t[2], t[1]))) for t in F]
    sh = rg.uniform(-0.12, 0.12); put(BODY, wind(F_), lambda m, n, sh=sh: mix(sacp(m, n), S1 if sh < 0 else S2, abs(sh) * 2.4), 'plate', [t for t in wind([(mid, out[i], out[(i + 1) % k]) for i in range(k)])] if False else wind(F_)[::3] and [tuple(tuple(p) for p in t) for t in [((mid), out[i], out[(i + 2) % k]) for i in range(0, k - k % 2, 2)]]); put(BODY, wind(W_), lambda m, n: mix(S1, C(0x3a2418), 0.55), 'edge', [])
BODY.add(blob((0, 208, -18), (4.5, 2.6, 4.5), seg=10, name='vent'), flat(GLOW(1)), 30)
for i, (a, e, r) in enumerate(((0.4, -0.15, 13), (1.2, 0.1, 9), (2.3, 0.0, 12), (3.3, -0.1, 15), (4.1, 0.2, 9), (5.0, -0.2, 13), (5.7, 0.35, 8), (2.8, 0.6, 7), (0.9, 0.62, 7.5))):
    d = Vector((math.cos(a) * math.cos(e), math.sin(e), math.sin(a) * math.cos(e))); h = ps.ray_cast(Vector(map(float, SC)) + d * 120, -d, 120)
    if h[0] is None: continue
    c = h[0] + d * r * 0.45; bo = lump(BODY, c, (r, r * 0.94, r), lambda m, n: mix(S0, S2, max(0, n.y)) if n.y > -0.3 else S1, k=20, jit=0.05, sq=1.0, name='bud', far=8); q = c + d * r * 0.97; BODY.add(decal(projector(bo), tuple(q), tuple(d), r * 0.3, seg=8, rings=1, lift=0.4), flat(C(0x3a2418)))
grow_mushrooms(BODY, pj, [((-40, 128, 14), (-0.6, 1, 0.5), 11, 8), ((-46, 122, 6), (-0.9, 0.7, 0.3), 8, 6), ((41, 127, 14), (0.6, 1, 0.5), 9, 7)])
sore(BODY.add, pj, (22, 84, 20), (0.6, 0, 0.8), 5, 5); rot_patch(BODY.add, pj, (-22, 74, 8), (-0.8, 0, 0.6), 8, 8); shag(BODY, (0, 66, -8), 26, 20, 24, [flat(ROOT_D), flat(C(0x4c4a26)), flat(ROOT)], n=20, r=4.4, seed=2); parts.append(BODY)
for s in (-1, 1): parts.append(leg(s, (18, 62, -8), (26, 37, 6), (25, 14, -8), 14, LB, toes=3, foot=18, toe=13, toe_r=5, spread=14, claw=CLAW, tris=900, voxel=1.2, thick=(1.05, 1.12, 0.96, 0.8, 0.98, 0.8, 0.7), pivot=(18, 58, -2), tones=T, seed=3))
for s in (-1, 1):
    A = arm(s, (44, 114, 8), (61, 76, 0), (56, 36, 26), 14, LB, fingers=4, flen=17, fr=4.4, claw=CLAW, tris=1250, voxel=1.2, aim=(-0.05, -0.8, 0.6), curl=(-0.05, -0.1, -0.7), fan=0.2, thick=(1.08, 1.06, 0.88, 0.8, 1.06, 0.92, 0.74), palm=1.4, pivot=(44, 114, 10), tones=T, seed=3, plates=4); pa = projector(A.main); (s > 0) and sore(A.add, pa, (62, 64, 12), (1, 0, 0.3), 4, 3); (s < 0) and rot_patch(A.add, pa, (-60, 96, 2), (-1, 0.2, 0.2), 7, 4); parts.append(A)
HEAD = Part('Head', [0, 112, 30])
mug(HEAD, (0, 105, 52), 17, 15, 17, T, eye=(7.2, 4.2, 4.3), mouth=(9, 6, -9), teeth=(6, 7), brow=1.5, nose=1.15, jaw=1.3, cheek=1.0, sq=2.3, neck=[([(0, 114, 18), (0, 110, 40)], [19, 16])], seed=8)
for s in (-1, 1): rod(HEAD, [(s * 13, 112, 48), (s * 20, 117.5, 46), (s * 23.8, 123, 42), (s * 22.5, 128.5, 41)], [5.4, 4.4, 2.6, 0.4], tone((mix(ROOT_D, BLACK, 0.2), ROOT, BLACK), rg), n=5, sec=FLAT5, up=(0, 0, 1), name='horn')
for x, L in ((-5, 13), (3, 18), (7, 9)): HEAD.add(skin([(x, 90, 67), (x, 90 - L * 0.6, 67.5), (x, 90 - L, 67)], [1.4, 0.9, 1.2], sub=1, name='drool'), flat(OOZE), 24)
parts.append(HEAD); export('Puffball', parts, out_path('Puffball'), height=215, reach=0.2)
