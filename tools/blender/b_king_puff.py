# King Puffcap (boss, split), remade (NOTES 104): no robe, gold crown or scepter (a storybook king, goofy beside the rest
# of the Blight). The oldest and biggest of the Bloaters: a towering hunched brute of bark carrying a whole colony of
# puffball sacs grown up out of its back and shoulders, young pale ones and old browned ones, cracked into plates, lit
# from inside where they are ready to burst, two at the top already torn open and glowing; a fringe of wet roots hangs
# from the colony's lower edge down its back like a mantle. Its head juts low under the colony's front: two embers sunk
# under a heavy brow, a long jaw hanging open on uneven yellowed teeth, spore drool; round its skull a circlet of small
# puffballs has grown, its crown. Long heavy arms hang to the knees on thick fingers; short bowed root legs.
import sys, os, math, random
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from common import *

reset(); parts = []
rng = random.Random(5)
SKIN_A, SKIN_B = mix(FLESH(1), C(0xb49c74), 0.3), mix(FLESH(1), C(0x8c7454), 0.5)        # young sacs, pale and dusty
OLD_A, OLD_B = mix(FLESH(0.6), C(0x6a5038), 0.62), mix(FLESH(0.5), C(0x4a3626), 0.72)    # old ones, browned
CRACK, CRACK_D = C(0x3c2c1e), C(0x2a1e14)
BARK, BARK_D = ROOT, ROOT_D
def young(m, n): return SKIN_A if n.y > -0.15 else SKIN_B
def old(m, n): return OLD_A if n.y > -0.15 else OLD_B

# ---------------------------------------------------------------- body: the bark trunk and the colony on its back
BODY = Part('Body', [0, 66, 0])
trunk = skin([(0, 66, -4), (0, 94, 4), (0, 122, 14), (0, 146, 22)], [(40, 34), (46, 38), (46, 36), (36, 30)], sub=2, name='trunk')
pieces = [(trunk, lambda m, n: BARK), (blob((0, 92, 26), (33, 27, 21), name='belly'), lambda m, n: BARK_D)]
pieces += [(blob((s * 30, 68, -4), (21, 18, 21), name='hip'), lambda m, n: BARK) for s in (-1, 1)]
pieces += [(blob((s * 52, 140, 18), (21, 21, 21), name='sho'), lambda m, n: BARK) for s in (-1, 1)]
LOBES = [((0, 166, -30), (64, 52, 54), young), ((-46, 150, -14), (36, 34, 34), old), ((44, 156, -20), (34, 32, 32), young),
         ((-18, 198, -40), (36, 30, 32), old), ((24, 204, -34), (28, 26, 26), young), ((-6, 222, -30), (16, 15, 16), old),
         ((40, 218, -50), (15, 13, 15), young), ((-50, 182, -40), (26, 24, 24), young), ((52, 186, -46), (24, 22, 22), old),
         ((0, 140, -58), (42, 36, 28), old)]
def colony(m, n):
    if m.y < 120 and n.y < -0.2: return CRACK_D                           # where it sits on the back, in shadow
    return None
pieces += [(blob(c, r, name='lobe'), (lambda m, n, f=f: colony(m, n) or f(m, n))) for c, r, f in LOBES]
body, bp = fuse(pieces, voxel=1.1, smooth=2, tris=6000, name='body')
BODY.add(body, bp); pj = projector(body)
def crack(c, a0, lit, steps=6):
    th, ph = a0; pts = []
    for k in range(steps):
        th += rng.uniform(-0.28, 0.28); ph += rng.uniform(0.14, 0.28)
        o = Vector((math.cos(th) * math.cos(ph), math.sin(ph), math.sin(th) * math.cos(ph)))
        h = pj.ray_cast(Vector(c) + o * 220, -o, 300)
        if h[0] is None or (h[0].y < 150 and h[0].z > 0): break             # keep off the trunk
        pts.append(tuple(h[0]))
    if len(pts) >= 3:
        cc = Vector(c)
        BODY.add(ribbon(pj, pts, 5.0 if lit else 3.2, lambda p: (p - cc), lift=0.5, taper=True), lambda m, n: GLOW(1) if lit else CRACK)
for i, (c, r, f) in enumerate(LOBES[:6]):
    for k in range(4 if i == 0 else 2):
        crack(c, (rng.uniform(0, 2 * math.pi), rng.uniform(-0.5, 0.3)), lit=(k == 0 and i in (0, 1, 3, 4)))
for k in range(12):                                                       # finer splits over the big one
    crack(LOBES[0][0], (rng.uniform(0, 2 * math.pi), rng.uniform(-0.4, 0.5)), lit=False, steps=4)
for (c, r, f) in LOBES:                                                   # darker plates where the dust has worn off
    for k in range(4 if r[0] > 40 else 1):
        o = Vector((rng.uniform(-1, 1), rng.uniform(-0.1, 1), rng.uniform(-1, 0.5))).normalized(); h = pj.ray_cast(Vector(c) + o * 220, -o, 300)
        if h[0] is not None and h[0].y > 130:
            BODY.add(decal(pj, tuple(h[0]), tuple(o), r[0] * rng.uniform(0.2, 0.3), seg=7, rings=1, lift=0.35, spin=rng.uniform(0, 3), wobble=0.25, seed=k),
                     lambda m, n, f=f: OLD_B if f is old else SKIN_B)
for (c, r) in (((-64, 168, 0), 8), ((58, 176, -6), 7), ((-30, 226, -16), 7.5), ((10, 190, -86), 9), ((-60, 140, -40), 7)):   # buds, plain (a pore made them eyeballs)
    o = (Vector(c) - Vector(LOBES[0][0])).normalized(); h = pj.ray_cast(Vector(c) + o * 80, -o, 160)
    if h[0] is None: continue
    BODY.add(blob(tuple(h[0] + o * r * 0.45), (r, r * 0.9, r), name='bud'), young, 160)
# the two at the top torn open: a ring of thick torn flaps round a dark hole, glowing inside
for (c, r, f) in (LOBES[5], LOBES[6]):
    top = Vector(c) + Vector((0, r[1] * 0.75, 0))
    h = pj.ray_cast(top + Vector((0, 40, 0)), Vector((0, -1, 0)), 80)
    if h[0] is None: continue
    hc = h[0]; R = r[0] * 0.5
    BODY.add(decal(pj, tuple(hc), (0, 1, 0), R, seg=20, rings=2, lift=0.6, wobble=0.3, seed=2), lambda m, n: CRACK_D)
    BODY.add(decal(pj, tuple(hc), (0, 1, 0), R * 0.55, seg=14, rings=1, lift=0.9, wobble=0.3, seed=5), lambda m, n: GLOW(1))
    for i in range(6):
        a = i * math.pi / 3 + rng.uniform(-0.2, 0.2); d = Vector((math.cos(a), 0, math.sin(a)))
        pts = [hc + d * R * 0.9 - Vector((0, 3, 0)), hc + d * R * 1.15 + Vector((0, 3.5, 0)), hc + d * R * 1.6 + Vector((0, 6, 0))]
        BODY.add(skin([tuple(p) for p in pts], [(3.6, 2.4), (2.6, 1.7), (0.5, 0.5)], sub=1, name='flap'), lambda m, n, f=f: OLD_B if n.y < 0 else f(m, n), 40)
# the mantle: a fringe of wet roots hanging from the colony's lower edge down its back and sides
for k in range(14):
    a = math.pi * (1.05 + k / 13 * 0.9) + rng.uniform(-0.05, 0.05); d = Vector((math.cos(a), 0, math.sin(a)))   # round the back, side to side
    h = pj.ray_cast(Vector((0, 118, -30)) + d * 120 + Vector((0, -30, 0)), (-d * 120 + Vector((0, 50, 0))).normalized(), 200)
    if h[0] is None or h[0].y < 100: continue
    b = h[0] - h[1] * 3; L = 26 + (k * 11) % 22; j = d * rng.uniform(1, 4)
    pts = [tuple(b), tuple(b + Vector((0, -L * 0.4, 0)) + j * 0.5), tuple(b + Vector((0, -L * 0.75, 0)) + j), tuple(b + Vector((0, -L, 0)) + j * 1.3)]
    BODY.add(skin(pts, [3.2, 2.4, 1.6, 0.5], sub=1, name='root'), lambda m, n: BARK_D, 60)
    if k % 4 == 1: BODY.add(blob(pts[-1], (1.6, 2.0, 1.6), seg=8, name='bead'), lambda m, n: GLOW(1), 12)
grooves(BODY, pj, (0, 8), 64, 118, 10, BARK_D, width=2.8, skip=lambda p: p.y > 124 or (abs(p.x) < 26 and p.z > 30), seed=3)
grow_mushrooms(BODY, pj, [((-58, 150, 14), (-0.8, 0.6, 0.3), 15, 6.5), ((56, 156, 6), (0.8, 0.6, 0.1), 12, 5.5), ((-52, 142, 22), (-0.7, 0.4, 0.7), 9, 4)])
sore(BODY.add, pj, (26, 100, 38), (0.6, 0, 1), 5.5, 13)
rot_patch(BODY.add, pj, (-30, 104, 30), (-0.6, 0.1, 1), 9, 21)
rot_patch(BODY.add, pj, (44, 150, -60), (0.6, 0.2, -0.8), 10, 25)
for o in tuft((-40, 130, 26), (-0.7, 0.4, 0.6), 4.5, n=7, seed=5): BODY.add(o, lambda m, n: MOLD, 40)
for o in tuft((30, 222, -10), (0.4, 1, 0.3), 4, n=6, seed=9): BODY.add(o, lambda m, n: MOLD, 40)
parts.append(BODY)

# ---------------------------------------------------------------- arms and legs: bark, grooved
def limb_grooves(P, ob, path, n=4, seed=0):
    pl = projector(ob); rr = random.Random(seed)
    for k in range(n):
        a0 = k * 2 * math.pi / n + rr.uniform(-0.3, 0.3); pts = []
        for j in range(len(path) - 1):
            A, B = Vector(path[j]), Vector(path[j + 1]); ax = (B - A).normalized(); u = ax.orthogonal().normalized(); w = ax.cross(u)
            for t in (0.15, 0.55, 0.9):
                aa = a0 + rr.uniform(-0.12, 0.12); o = u * math.cos(aa) + w * math.sin(aa); c = A.lerp(B, t)
                h = pl.ray_cast(c + o * 60, -o, 80)
                if h[0] is not None: pts.append(tuple(h[0]))
        if len(pts) >= 3: P.add(ribbon(pl, pts, 2.6, lambda p, c=Vector(path[1]): (p - c), lift=0.45, taper=False), lambda m, n: BARK_D)
for s in (-1, 1):
    P, ob = root_arm(s, [s * 50, 140, 18], (s * 54, 140, 18), (s * 70, 96, 32), (s * 68, 50, 46), [17, 14, 13], fingers=3, f_len=28, curl=(0, -1, 0.5), spread=0.55, paint=lambda m, n: BARK, tris=1500)
    limb_grooves(P, ob, [(s * 54, 140, 18), (s * 70, 96, 32), (s * 68, 54, 46)], n=4, seed=5 + s)
    parts.append(P)
for s in (-1, 1):
    P, ob = root_leg(s, [s * 30, 64, -4], (s * 32, 70, -4), (s * 42, 42, 10), (s * 40, 14, 6), [23, 19, 15.5], toes=3, toe_len=26, paint=lambda m, n: BARK_D if m.y < 9 else BARK)
    limb_grooves(P, ob, [(s * 32, 70, -4), (s * 42, 42, 10), (s * 40, 18, 6)], n=4, seed=9 + s)
    parts.append(P)

# ---------------------------------------------------------------- head: low under the colony, a circlet of puffballs round its skull
EYES = [{'at': [s * 7.5, 128, 74], 'r': 3.6, 's': s, 'out': [s * 0.4, 0.05, 0.92]} for s in (-1, 1)]
HEAD = Part('Head', [0, 134, 30], eyes=EYES)
hp = [(skin([(0, 142, 8), (0, 136, 26), (0, 130, 44)], [20, 19, 18], sub=2, name='neck'), lambda m, n: BARK),   # runs well back into the trunk: it pulled clear in the wind-up
      (blob((0, 126, 58), (17, 20, 19), name='skull'), lambda m, n: BARK if n.y > -0.3 else BARK_D),
      (blob((0, 104, 64), (12, 12, 13), rot=(0.55, 0, 0), name='jaw'), lambda m, n: BARK_D),
      (skin([(-14, 134, 70), (0, 135, 75), (14, 134, 70)], [4.8, 5.4, 4.8], sub=1, name='brow'), lambda m, n: BARK_D)]
CIRCLET = []
for i in range(7):                                                        # the circlet: small puffballs grown in a ring round the skull
    a = -0.35 + i * 2 * math.pi / 7; d = Vector((math.cos(a), 0, math.sin(a)))
    r = 5.2 + rng.uniform(-0.8, 1.4) + 1.2 * max(0.0, -math.sin(a))        # bigger at the back
    c = Vector((0, 140, 56)) + d * 15 + Vector((0, r * 0.7 + 2, 0)) + d * r * 0.3
    hp.append((skin([tuple(Vector((0, 138, 56)) + d * 10), tuple(c)], [r * 0.6, r * 0.55], sub=1, name='neck'), young))
    hp.append((blob(tuple(c), (r, r * 1.15, r), name='ball'), young)); CIRCLET.append((c, r))
ho, hpp = fuse(hp, voxel=0.6, smooth=2, tris=2400, name='head')
HEAD.add(ho, hpp); ph = projector(ho); seat_eyes(EYES, ph, sink=0.45)
for k, (c, r) in enumerate(CIRCLET):
    if k in (1, 4):                                                       # two of them venting, lit
        h = ph.ray_cast(c + Vector((0, 30, 0)), Vector((0, -1, 0)), 60)
        if h[0] is not None: HEAD.add(decal(ph, tuple(h[0]), (0, 1, 0), r * 0.38, seg=12, rings=1, lift=0.5), lambda m, n: GLOW(1))
# the long jaw hanging open: a dark gape, uneven yellowed teeth, spore drool
HEAD.add(decal(ph, (0, 108, 74), (0, -0.35, 1), 8.5, seg=24, rings=3, lift=0.5, squash=(0.85, 1.35), wobble=0.18, seed=9), lambda m, n: MOUTH)
for x, L in ((-6.5, 4.2), (-3, 6.4), (0.8, 3.2), (4.4, 5.8), (7, 3)):
    h = ph.ray_cast(Vector((x * 0.75, 116, 100)), Vector((0, 0, -1)), 60)
    if h[0] is not None: HEAD.add(skin([tuple(h[0] - h[1] * 0.5), tuple(h[0] + h[1] * 1.0 + Vector((0, -L, 0.4)))], [1.5, 0.12], sub=1, name='t'), lambda m, n: TOOTH, 14)
for x, L in ((-3.5, 3.4), (3, 2.6)):
    h = ph.ray_cast(Vector((x * 0.75, 99, 100)), Vector((0, 0, -1)), 60)
    if h[0] is not None: HEAD.add(skin([tuple(h[0] - h[1] * 0.5), tuple(h[0] + h[1] * 1.0 + Vector((0, L, 0.4)))], [1.3, 0.12], sub=1, name='t'), lambda m, n: TOOTH, 14)
HEAD.add(skin([(2.6, 96, 72), (3.3, 88, 71.4), (3.5, 79, 70)], [1.5, 1.0, 0.4], sub=1, name='drool'), lambda m, n: GLOW(0.6), 40)
HEAD.add(skin([(-3.4, 96.5, 72), (-4, 90, 71.5)], [1.1, 0.35], sub=1, name='drool'), lambda m, n: GLOW(0.6), 24)
rot_patch(HEAD.add, ph, (-16, 124, 54), (-0.8, 0.3, 0.4), 6, 31)
parts.append(HEAD)

export('B_KingPuff', parts, out_path('B_KingPuff'), height=240, reach=0.2)   # the arms hang and swing, like a Bloater's
