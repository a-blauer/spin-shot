# King Puffcap (boss, split): a bloated tyrant king the puffball has swallowed. Remade head (NOTES 103): not a ridged red
# bulb with a cartoon face (heavy angry lids, jowls, an underbite with tusks), but a huge lumpy puffball grown up out of
# his robe's collar, its skin cracked into plates, dusty on top, a few cracks lit from inside, buds swelling out of it;
# his face is sunk low in its front, small and gaunt: two embers under one heavy level brow, a thin wide gash of a mouth
# with uneven yellowed teeth, a beard of hanging spore-tendrils; the crown sits askew on top, sinking into the swelling,
# tarnished and grown with mould, the puffball bulging up through it to a lit pore. Below: a pleated ruff of grubby gill,
# a deep robe in broad faceted folds to a soiled ermine hem, stubby root hands, a scepter topped with a caged lit pod.
import sys, os, math, random
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from common import *
from bkit import _obj
import bmesh

GOLD, GOLD_D = C(0xd8b040), C(0x8a6a20)
ROBE, ROBE_D = C(0x4e2c5e), C(0x341c40)
ERMINE, RUFF, RUFF_D = mix(FLESH(0.95), ROOT_D, 0.18), mix(C(0xe2d8c0), ROOT_D, 0.15), mix(C(0xb0a488), ROOT_D, 0.2)
SAC, SAC_D, SAC_U = CAP(1), mix(CAP(1), ROOT_D, 0.32), mix(CAP(1), ROOT_D, 0.5)
DUST = mix(CAP(1), C(0xd8d0b0), 0.5)
CRACK, CRACK_D = C(0x3c2c1e), C(0x2a1e14)
def sac_paint(m, n):
    if n.y > 0.55: return DUST if n.y > 0.8 else mix(SAC, DUST, 0.5)
    return SAC if n.y > -0.3 else SAC_U
reset(); parts = []
NR = 9
def ridged(v, d=0.1):
    a = math.atan2(v.z, v.x); k = 1 + d * (abs(math.cos(a * NR / 2)) * 2 - 1); return Vector((v.x * k, v.y, v.z * k))

for s in (-1, 1):
    P, _ = root_leg(s, [s * 30, 52, 0], (s * 30, 60, 0), (s * 33, 34, 8), (s * 33, 13, 10), [17, 15, 13], toes=4, toe_len=22, spread=1.1)
    parts.append(P)

# ---------------------------------------------------------------- body: the robe, the ruff, the puffball with the face
EYES = [{'at': [s * 12, 176, 50], 'r': 5.6, 's': s, 'out': [s * 0.3, 0.05, 0.95]} for s in (-1, 1)]
BODY = Part('Body', [0, 56, 0], eyes=EYES)
NF = 10
def robe_r(y, a):
    t = max(0.0, min(1.0, (136 - y) / 104)); return 44 + t * 30 + (abs(math.cos(a * NF / 2)) * 2 - 1) * 5 * t
bm = bmesh.new(); rings = []; SEG = 40
for j, y in enumerate((138, 116, 92, 68, 46, 32)):
    rings.append([bm.verts.new((math.cos(i * 2 * math.pi / SEG) * robe_r(y, i * 2 * math.pi / SEG), y, math.sin(i * 2 * math.pi / SEG) * robe_r(y, i * 2 * math.pi / SEG))) for i in range(SEG)])
inner = [bm.verts.new((math.cos(i * 2 * math.pi / SEG) * (robe_r(32, i * 2 * math.pi / SEG) - 4), 42, math.sin(i * 2 * math.pi / SEG) * (robe_r(32, i * 2 * math.pi / SEG) - 4))) for i in range(SEG)]
top = bm.verts.new((0, 140, 0)); roof = bm.verts.new((0, 64, 0))
for j in range(len(rings) - 1):
    for i in range(SEG):
        k = (i + 1) % SEG; bm.faces.new((rings[j][i], rings[j][k], rings[j + 1][k], rings[j + 1][i]))
for i in range(SEG):
    k = (i + 1) % SEG
    bm.faces.new((top, rings[0][k], rings[0][i])); bm.faces.new((rings[-1][i], rings[-1][k], inner[k], inner[i])); bm.faces.new((inner[i], inner[k], roof))
bm.normal_update(); robe = _obj('robe', bm)
BODY.add(robe, lambda m, n: ROBE_D if n.y < -0.4 else ROBE)
hem = lathe([(78, 46), (82, 40), (82, 30), (76, 26), (70, 32), (70, 44)], seg=40, name='hem')
deform(hem, lambda v: Vector((v.x * robe_r(40, math.atan2(v.z, v.x)) / 74, v.y, v.z * robe_r(40, math.atan2(v.z, v.x)) / 74)))
BODY.add(hem, lambda m, n: ERMINE, 600); ph_ = projector(hem)
for k in range(14):                                                   # the ermine's black tails
    a = k * 2 * math.pi / 14 + 0.1; r = robe_r(36, a) + 9
    BODY.add(decal(ph_, (math.cos(a) * r, 36, math.sin(a) * r), (math.cos(a), 0, math.sin(a)), 2.6, seg=8, rings=1, lift=0.5, squash=(0.6, 1.6)), lambda m, n: BLACK)
pr = projector(robe)
for i, (a, y) in enumerate(((2.4, 70), (4.0, 96), (5.4, 60))):
    rr = robe_r(y, a); rot_patch(BODY.add, pr, (math.cos(a) * rr, y, math.sin(a) * rr), (math.cos(a), 0, math.sin(a)), 10, 3 + i * 3)
for s in (-1, 1): BODY.add(blob((s * 30, 60, 0), (14, 12, 14), name='hipsock'), lambda m, n: ROBE_D, 80)
# the ruff: a pleated ring of pale gill round the neck
ruff = lathe([(38, 5), (60, 4), (72, 1), (72, -1), (60, -4), (38, -5)], seg=64, name='ruff')
deform(ruff, lambda v: Vector((v.x, v.y + 4.5 * math.sin(math.atan2(v.z, v.x) * 24) * min(1, (math.hypot(v.x, v.z) - 38) / 30), v.z)))
bake_world(transform(ruff, Matrix.Translation((0, 133, 2)) @ Matrix.Rotation(-0.06, 4, 'X')))
BODY.add(ruff, lambda m, n: RUFF if math.sin(math.atan2(m.z - 2, m.x) * 24) > 0 else RUFF_D, 900)
# the puffball that has swallowed his head: lumpy lobes grown up out of the collar, cracked into plates
LOBES = [((0, 166, 0), (58, 42, 50)), ((-36, 184, -8), (30, 28, 28)), ((40, 160, -6), (28, 30, 28)), ((10, 180, -30), (34, 30, 30)),
         ((24, 196, 6), (22, 20, 22)), ((0, 162, 28), (30, 24, 25))]
pieces = [(blob(c, r, name='lobe'), sac_paint) for c, r in LOBES]
pieces.append((skin([(-22, 181.5, 42), (-11, 183.5, 49), (0, 183, 51), (11, 183.5, 49), (22, 181.5, 42)], [3, 4, 3.6, 4, 3], sub=2, name='brow'),
               sac_paint))                                                # a heavy level ridge over the eyes, the same skin
fo, fp = fuse(pieces, voxel=1.0, smooth=3, tris=4200, name='puff')
BODY.add(fo, fp); pj = projector(fo); seat_eyes(EYES, pj, 0.45)
rng = random.Random(7)
def crack(c, a0, lit, steps=6):
    th, ph = a0; pts = []
    for k in range(steps):
        th += rng.uniform(-0.28, 0.28); ph += rng.uniform(0.16, 0.3)
        o = Vector((math.cos(th) * math.cos(ph), math.sin(ph), math.sin(th) * math.cos(ph)))
        if o.z > 0.55 and abs(o.x) < 0.55 and o.y < 0.6: break             # keep the face clear
        h = pj.ray_cast(Vector(c) + o * 200, -o, 260)
        if h[0] is not None: pts.append(tuple(h[0]))
    if len(pts) >= 3:
        cc = Vector(c)
        BODY.add(ribbon(pj, pts, 4.6 if lit else 3.0, lambda p: (p - cc), lift=0.5, taper=True), lambda m, n: GLOW(0.95) if lit else CRACK)
for i, (c, r) in enumerate(LOBES[:5]):
    for k in range(3 if i == 0 else 2):
        a = rng.uniform(0, 2 * math.pi)
        if math.sin(a) > 0.7 and i == 0: a += math.pi                     # start them off the face
        crack(c, (a, rng.uniform(-0.5, 0.3)), lit=(k == 0 and i in (1, 3)))
for (c, r) in LOBES[:5]:                                                  # darker plates where the dust has worn off
    for k in range(4 if r[0] > 40 else 2):
        o = Vector((rng.uniform(-1, 1), rng.uniform(-0.1, 1), rng.uniform(-1, 0.4))).normalized(); h = pj.ray_cast(Vector(c) + o * 200, -o, 260)
        if h[0] is not None: BODY.add(decal(pj, tuple(h[0]), tuple(o), r[0] * rng.uniform(0.2, 0.3), seg=7, rings=1, lift=0.35, spin=rng.uniform(0, 3), wobble=0.25, seed=k), lambda m, n: SAC_D)
for k in range(10):
    crack(LOBES[0][0], (rng.uniform(math.pi * 0.8, math.pi * 2.2), rng.uniform(-0.4, 0.4)), lit=False, steps=4)
for (c, r) in (((-40, 196, -22), 8), ((50, 186, -30), 7), ((-20, 200, -40), 8.5), ((46, 140, -30), 6.5), ((-44, 150, -34), 7)):   # buds, none where ears would be
    o = (Vector(c) - Vector(LOBES[0][0])).normalized(); h = pj.ray_cast(Vector(c) + o * 60, -o, 140)
    if h[0] is None: continue
    at = h[0] + o * r * 0.45
    BODY.add(blob(tuple(at), (r, r * 0.9, r), name='bud'), lambda m, n: sac_paint(m, n), 160)
    BODY.add(decal(pj, tuple(at + o * r * 0.9), tuple(o), r * 0.32, seg=10, rings=1, lift=r + 0.2), lambda m, n: CRACK_D)
# the face sunk in its front: a thin wide gash of a mouth, uneven yellowed teeth, the lower corners longer
BODY.add(decal(pj, (0, 159, 56), (0, -0.05, 1), 13, seg=30, rings=2, lift=0.6, squash=(1.2, 0.3), wobble=0.3, seed=9), lambda m, n: MOUTH)
for x, y, L in ((-10, 156.6, 6), (-5.2, 156, 3.2), (-1, 155.8, 4), (3.6, 156, 2.6), (9.4, 156.8, 5.2), (-7.4, 161.8, -3), (-2.5, 162.2, -2.2), (2.7, 162.1, -3.4), (7, 161.6, -2)):
    h = pj.ray_cast(Vector((x, y, 120)), Vector((0, 0, -1)), 100)
    if h[0] is None: continue
    BODY.add(skin([tuple(h[0] - h[1] * 0.6), tuple(h[0] + h[1] * 1.2 + Vector((0, L, 0)))], [2.2 if abs(L) > 4.5 else 1.5, 0.12], sub=1, name='t'), lambda m, n: TOOTH, 14)
for k in range(7):                                                    # the beard of spore-tendrils, a few lit at the tips
    x = -18 + k * 6; L = 22 + ((k * 7) % 5) * 6 - abs(x) * 0.3
    h = pj.ray_cast(Vector((x, 148, 120)), Vector((0, 0, -1)), 100)
    if h[0] is None: continue
    b = h[0] - Vector((0, 0, 2))
    BODY.add(skin([tuple(b), tuple(b + Vector((x * 0.05, -L * 0.5, 9))), tuple(b + Vector((x * 0.1, -L, 10)))], [4.4, 3, 1.4], sub=1, name='beard'), lambda m, n: mix(FLESH(0.6), ROOT_D, 0.7), 30)
    if k in (1, 4, 6): BODY.add(blob(tuple(b + Vector((x * 0.1, -L - 1, 10))), (2.4, 3, 2.4), seg=8, name='bead'), lambda m, n: GLOW(1), 12)
sore(BODY.add, pj, (-48, 162, 26), (-0.8, 0.1, 0.5), 5, 21)
rot_patch(BODY.add, pj, (40, 180, -26), (0.6, 0.4, -0.6), 9, 24)
for o in tuft((-40, 196, 10), (-0.6, 0.7, 0.4), 4.5, n=7, seed=8): BODY.add(o, lambda m, n: MOLD, 40)
parts.append(BODY)

# ---------------------------------------------------------------- arms: robe sleeves, stubby root hands, the scepter
for s in (-1, 1):
    P, _ = root_arm(s, [s * 66, 120, 18], (s * 60, 124, 14), (s * 74, 98, 28), (s * 74, 76, 44), [12, 10, 9], fingers=3, f_len=14, curl=(-s * 0.6, -0.4, 1))
    sl = lathe([(0, 2), (14, 0), (19, -20), (24, -34), (21, -37), (12, -6), (0, -4)], seg=12, name='sleeve')
    d = Vector((s * 14, -26, 14)).normalized()
    sl.matrix_world = Matrix.Translation((s * 60, 126, 14)) @ Vector((0, -1, 0)).rotation_difference(d).to_matrix().to_4x4(); bake_world(sl)
    P.add(sl, lambda m, n: ERMINE if n.y < -0.6 else ROBE, 400)
    if s > 0:                                                         # the scepter
        X, Z = 76, 52
        P.add(skin([(X, 34, Z), (X, 90, Z), (X, 150, Z)], [3.2, 3, 2.8], sub=1, name='rod'), lambda m, n: ROOT_D, 120)
        P.add(lathe([(0, 6), (7, 3), (8, 0), (0, -3)], seg=10, name='cup'), lambda m, n: GOLD, 60); bake_world(transform(P.pieces[-1][0], Matrix.Translation((X, 152, Z))))
        P.add(blob((X, 162, Z), (8, 9, 8), seg=12, name='orb'), lambda m, n: GLOW(1), 80)
        for k in range(4):
            a = k * math.pi / 2 + 0.4
            P.add(skin([(X + math.cos(a) * 6, 154, Z + math.sin(a) * 6), (X + math.cos(a) * 10, 162, Z + math.sin(a) * 10), (X + math.cos(a) * 3, 172, Z + math.sin(a) * 3)], [1.3, 1.3, 1], sub=1, name='cage'), lambda m, n: GOLD, 30)
    parts.append(P)

# ---------------------------------------------------------------- head: the crown, askew, sinking into the swelling
HEAD = Part('Head', [0, 176, 0])
GOLD_T = mix(GOLD, ROOT_D, 0.22)
_K = Matrix.Translation((0, 199, 0)) @ Matrix.Rotation(0.17, 4, 'Z') @ Matrix.Rotation(-0.08, 4, 'X') @ Matrix.Translation((0, -201, 0))
def askew(ob): return bake_world(transform(ob, _K))
band = lathe([(40, 16), (44, 12), (45, 0), (41, -4), (34, -4), (34, 16)], seg=12, name='band')
bake_world(transform(band, Matrix.Translation((0, 196, 0)))); askew(band)
HEAD.add(band, lambda m, n: GOLD_T if abs(n.y) < 0.6 else GOLD_D, 300)
for i in range(12):
    a = i * math.pi / 6; L = (26 if i % 2 == 0 else 13) * (0.55 if i in (4, 7) else 1)       # two points snapped short
    b = Vector((math.cos(a) * 42, 210, math.sin(a) * 42)); o = Vector((math.cos(a) * 0.2, 1, math.sin(a) * 0.2)).normalized()
    HEAD.add(askew(skin([tuple(b), tuple(b + o * L)], [(5.5, 2.4), (0.3 if i not in (4, 7) else 1.6, 0.3 if i not in (4, 7) else 1.2)], sub=1, name='pt')), lambda m, n: GOLD_T, 20)
    if i % 2 == 0 and i != 4: HEAD.add(askew(blob(tuple(b + o * (L + 2)), (3, 3, 3), seg=8, name='gem')), lambda m, n: GLOW(1), 16)
    elif i % 2: HEAD.add(askew(blob(tuple(b - o * 4 + Vector((math.cos(a), 0, math.sin(a))) * 3.5), (3, 3, 2), seg=8, name='stud')), lambda m, n: CAP(1), 12)
top = [(blob((0, 208, 0), (33, 18, 31), name='top'), sac_paint), (blob((-10, 220, 6), (17, 12, 16), name='top2'), sac_paint)]
to, tp = fuse(top, voxel=1.0, smooth=2, tris=900, name='top')
HEAD.add(to, tp); pt = projector(to)
for a0 in (0.4, 2.3, 4.2):
    th, ph, pts = a0, 0.05, []
    for k in range(5):
        th += 0.18; ph += 0.2
        o = Vector((math.cos(th) * math.cos(ph), math.sin(ph), math.sin(th) * math.cos(ph))); h = pt.ray_cast(Vector((0, 208, 0)) + o * 120, -o, 160)
        if h[0] is not None: pts.append(tuple(h[0]))
    if len(pts) >= 3: HEAD.add(ribbon(pt, pts, 3.2 if a0 > 1 else 4.2, lambda p: p - Vector((0, 208, 0)), lift=0.5, taper=True), lambda m, n, a0=a0: GLOW(0.95) if a0 < 1 else CRACK)
for c, d, r in (((-10, 232, 6), (0, 1, 0.1), 6),):                   # the pore it vents from, lit inside
    HEAD.add(decal(pt, c, d, r * 1.9, seg=18, rings=2, lift=0.7, wobble=0.3, seed=4), lambda m, n: DUST)
    HEAD.add(decal(pt, c, d, r, seg=16, rings=1, lift=1.0), lambda m, n: CRACK_D)
    HEAD.add(decal(pt, c, d, r * 0.55, seg=12, rings=1, lift=1.3), lambda m, n: GLOW(1))
pb_ = projector(band)
for o in tuft((36, 206, 16), (0.8, 0.3, 0.5), 3.4, n=6, seed=12): HEAD.add(o, lambda m, n: MOLD, 40)
for o in tuft((-30, 212, -26), (-0.6, 0.4, -0.7), 3, n=5, seed=13): HEAD.add(o, lambda m, n: MOLD, 40)
parts.append(HEAD)

export('B_KingPuff', parts, out_path('B_KingPuff'), height=230)
