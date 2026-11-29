# Puffball (Bloater), redesigned again (NOTES 101): no longer a bulb on legs. A hunched, heavy brute carrying a huge
# swollen puffball sac grown out of its back and shoulders, lumpy with buds, its pale skin cracked into plates with a few
# cracks lit from inside where it is ready to burst (it does, on death). Under the sac's front edge a small head juts out
# low on a thick neck: two sunk embers under a level brow, a slack jaw hanging open with a few yellowed teeth and spore
# drool. Long heavy arms hang to the knees on thick knuckled fingers; short bowed root legs. Rotting in places.
import sys, os, math, random
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from common import *

reset(); parts = []
SKIN_A, SKIN_B = mix(FLESH(1), C(0xb49c74), 0.3), mix(FLESH(1), C(0x8c7454), 0.5)        # the sac's plates, pale and dusty
CRACK, CRACK_D = C(0x3c2c1e), C(0x2a1e14)
BARK, BARK_D, BARK_L = ROOT, ROOT_D, mix(ROOT, ROOT_L, 0.5)
DUST = mix(FLESH(1), C(0xd8d0b0), 0.5)

# ---------------------------------------------------------------- the sac: lumpy lobes, painted as cracked plates
LOBES = [((0, 148, -26), (64, 58, 56)), ((-40, 132, -10), (36, 34, 34)), ((36, 176, -38), (32, 30, 30)), ((-12, 184, -44), (28, 26, 26)),
         ((46, 134, -18), (27, 27, 27)), ((-30, 168, -46), (24, 22, 22))]
def sac_paint(m, n):
    if m.y < 104 and n.y < -0.2: return CRACK_D                        # where it sits on the shoulders, in shadow
    return SKIN_A if n.y > -0.15 else SKIN_B

BODY = Part('Body', [0, 58, 0])
trunk = skin([(0, 56, -2), (0, 80, 4), (0, 104, 12), (0, 122, 18)], [(34, 30), (40, 34), (38, 32), (30, 26)], sub=2, name='trunk')
pieces = [(trunk, lambda m, n: BARK), (blob((0, 78, 20), (29, 24, 19), name='belly'), lambda m, n: ROOT_D)]
pieces += [(blob((s * 24, 60, -2), (18, 16, 18), name='hip'), lambda m, n: BARK) for s in (-1, 1)]
pieces += [(blob((s * 44, 118, 14), (17, 17, 17), name='sho'), lambda m, n: BARK) for s in (-1, 1)]
pieces += [(blob(c, r, name='lobe'), sac_paint) for c, r in LOBES]
body, bp = fuse(pieces, voxel=1.0, smooth=2, tris=4200, name='body')
BODY.add(body, bp); pj = projector(body)
# the cracks: the dried skin split into plates; a few cracks lit from inside where it is ready to burst
rng = random.Random(11)
def crack(c, r, a0, lit, steps=6):
    """a jagged crack wandering over a lobe (centre c, radii r) from direction a0, laid on the surface"""
    th, ph = a0; pts = []
    for k in range(steps):
        th += rng.uniform(-0.28, 0.28); ph += rng.uniform(0.16, 0.3)
        o = Vector((math.cos(th) * math.cos(ph), math.sin(ph), math.sin(th) * math.cos(ph)))
        h = pj.ray_cast(Vector(c) + o * 200, -o, 260)
        if h[0] is not None: pts.append(tuple(h[0]))
    if len(pts) >= 3:
        cc = Vector(c)
        BODY.add(ribbon(pj, pts, 4.4 if lit else 3.0, lambda p: (p - cc), lift=0.5, taper=True), lambda m, n: GLOW(0.95) if lit else CRACK)
for i, (c, r) in enumerate(LOBES):
    for k in range(3 if i == 0 else 2 if r[0] > 26 else 1):
        crack(c, r, (rng.uniform(0, 2 * math.pi), rng.uniform(-0.6, 0.2)), lit=(k == 0 and i in (0, 2, 3)))
for (c, r) in LOBES:                                                     # darker plates, the skin's dust worn off
    for k in range(4 if r[0] > 40 else 2):
        o = Vector((rng.uniform(-1, 1), rng.uniform(-0.2, 1), rng.uniform(-1, 1))).normalized(); h = pj.ray_cast(Vector(c) + o * 200, -o, 260)
        if h[0] is not None: BODY.add(decal(pj, tuple(h[0]), tuple(o), r[0] * rng.uniform(0.22, 0.34), seg=7, rings=1, lift=0.35, spin=rng.uniform(0, 3), wobble=0.25, seed=k), lambda m, n: SKIN_B)
for k in range(12):                                                      # finer splits between them on the big lobe
    crack(LOBES[0][0], LOBES[0][1], (rng.uniform(0, 2 * math.pi), rng.uniform(-0.5, 0.5)), lit=False, steps=4)
grooves(BODY, pj, (0, 8), 58, 112, 9, ROOT_D, width=2.6, skip=lambda p: p.y > 118 or (abs(p.x) < 24 and p.z > 26), seed=3)
# buds: small puffballs swelling out of the sac
for (c, r) in ((( 22, 196, -10), 9), ((-46, 160, 4), 8), ((52, 150, -40), 7), ((-6, 140, 30), 7.5), ((-50, 120, -36), 6), ((14, 120, -78), 9)):
    o = (Vector(c) - Vector(LOBES[0][0])).normalized(); h = pj.ray_cast(Vector(c) + o * 60, -o, 140)
    if h[0] is None: continue
    at = h[0] + o * r * 0.45
    BODY.add(blob(tuple(at), (r, r * 0.9, r), name='bud'), lambda m, n: SKIN_A if n.y > -0.3 else SKIN_B, 160)
    BODY.add(decal(pj, tuple(at + o * r * 0.9), tuple(o), r * 0.32, seg=10, rings=1, lift=r + 0.2), lambda m, n: CRACK_D)
# the pore on top it vents from, lit inside, dusted round
for c, d, r in (((0, 206, -26), (0, 1, 0.1), 7), ((36, 206, -40), (0.3, 1, -0.2), 4.5)):
    BODY.add(decal(pj, c, d, r * 1.9, seg=18, rings=2, lift=0.7, wobble=0.3, seed=4), lambda m, n: DUST)
    BODY.add(decal(pj, c, d, r, seg=16, rings=1, lift=1.0), lambda m, n: CRACK_D)
    BODY.add(decal(pj, c, d, r * 0.55, seg=12, rings=1, lift=1.3), lambda m, n: GLOW(1))
sore(BODY.add, pj, (24, 92, 26), (0.6, 0, 1), 5, 13)
sore(BODY.add, pj, (-30, 70, -20), (-0.8, 0, -0.5), 4.5, 17)
rot_patch(BODY.add, pj, (-28, 100, 22), (-0.6, 0.2, 1), 9, 21)
rot_patch(BODY.add, pj, (30, 70, -26), (0.7, 0, -0.7), 8, 25)
for o in tuft((-36, 112, 10), (-0.7, 0.4, 0.5), 4, n=6, seed=5): BODY.add(o, lambda m, n: MOLD, 40)
for o in tuft((40, 108, 20), (0.7, 0.3, 0.6), 3.5, n=5, seed=8): BODY.add(o, lambda m, n: MOLD, 40)
grow_mushrooms(BODY, pj, [((-52, 116, 2), (-0.8, 0.6, 0.2), 14, 6), ((50, 112, -6), (0.8, 0.6, 0), 11, 5), ((-46, 108, 12), (-0.7, 0.5, 0.6), 9, 4)])
parts.append(BODY)

# ---------------------------------------------------------------- arms: long and heavy, hanging to the knees
def limb_grooves(P, ob, path, n=4, colour=None, seed=0):
    """bark grooves running down a limb along path (a few points down its middle)"""
    pl = projector(ob); rr = random.Random(seed); colour = colour or BARK_D
    for k in range(n):
        a0 = k * 2 * math.pi / n + rr.uniform(-0.3, 0.3); pts = []
        for j in range(len(path) - 1):
            A, B = Vector(path[j]), Vector(path[j + 1]); ax = (B - A).normalized(); u = ax.orthogonal().normalized(); w = ax.cross(u)
            for t in (0.15, 0.55, 0.9):
                aa = a0 + rr.uniform(-0.12, 0.12); o = u * math.cos(aa) + w * math.sin(aa); c = A.lerp(B, t)
                h = pl.ray_cast(c + o * 60, -o, 80)
                if h[0] is not None: pts.append(tuple(h[0]))
        if len(pts) >= 3: P.add(ribbon(pl, pts, 2.4, lambda p, c=Vector(path[1]): (p - c), lift=0.45, taper=False), lambda m, n: colour)
for s in (-1, 1):
    P, ob = root_arm(s, [s * 44, 118, 14], (s * 46, 118, 14), (s * 60, 78, 28), (s * 58, 40, 42), [15, 12.5, 11.5], fingers=3, f_len=24, curl=(0, -1, 0.5), spread=0.55, paint=lambda m, n: BARK)
    limb_grooves(P, ob, [(s * 46, 118, 14), (s * 60, 78, 28), (s * 58, 44, 42)], n=4, seed=5 + s)
    parts.append(P)

# ---------------------------------------------------------------- legs: short, bowed, thick
for s in (-1, 1):
    P, ob = root_leg(s, [s * 24, 56, -2], (s * 25, 62, -2), (s * 34, 36, 8), (s * 32, 12, 4), [19, 16, 13.5], toes=3, toe_len=22, paint=lambda m, n: BARK_D if m.y < 9 else BARK)
    limb_grooves(P, ob, [(s * 25, 62, -2), (s * 34, 36, 8), (s * 32, 16, 4)], n=4, seed=9 + s)
    parts.append(P)

# ---------------------------------------------------------------- head: small, low, jutting out under the sac
EYES = [{'at': [s * 6.5, 106, 64], 'r': 3.2, 's': s, 'out': [s * 0.4, 0.05, 0.92]} for s in (-1, 1)]
HEAD = Part('Head', [0, 112, 30], eyes=EYES)
hp = [(skin([(0, 114, 24), (0, 108, 38)], [17, 16], sub=2, name='neck'), lambda m, n: BARK),
      (blob((0, 104, 50), (14, 17, 16), name='skull'), lambda m, n: BARK if n.y > -0.3 else BARK_D),
      (blob((0, 85, 54), (10, 10, 11), rot=(0.55, 0, 0), name='jaw'), lambda m, n: BARK_D),
      (skin([(-12, 111, 60), (0, 112, 64), (12, 111, 60)], [4.2, 4.8, 4.2], sub=1, name='brow'), lambda m, n: BARK_D)]
ho, hpp = fuse(hp, voxel=0.6, smooth=2, tris=1700, name='head')
HEAD.add(ho, hpp); ph = projector(ho); seat_eyes(EYES, ph, sink=0.45)
# the slack jaw: a dark gape, a few uneven yellowed teeth hanging from the top, spore drool
HEAD.add(decal(ph, (0, 88, 62), (0, -0.35, 1), 7, seg=24, rings=3, lift=0.5, squash=(0.8, 1.35), wobble=0.18, seed=9), lambda m, n: MOUTH)
for x, L in ((-5.5, 3.6), (-2.2, 5.2), (1.4, 2.6), (4.6, 4.8)):
    h = ph.ray_cast(Vector((x * 0.75, 94, 90)), Vector((0, 0, -1)), 60)
    if h[0] is not None: HEAD.add(skin([tuple(h[0] - h[1] * 0.4), tuple(h[0] + h[1] * 1.0 + Vector((0, -L, 0.4)))], [1.3, 0.12], sub=1, name='t'), lambda m, n: TOOTH, 14)
HEAD.add(skin([(2.2, 80, 62), (2.9, 73, 61.5), (3.1, 65, 60)], [1.3, 0.9, 0.35], sub=1, name='drool'), lambda m, n: GLOW(0.6), 40)
HEAD.add(skin([(-3, 80.5, 62), (-3.5, 75, 61.6)], [1.0, 0.3], sub=1, name='drool'), lambda m, n: GLOW(0.6), 24)
rot_patch(HEAD.add, ph, (-14, 108, 52), (-0.8, 0.4, 0.4), 6, 31)
parts.append(HEAD)

export('Puffball', parts, out_path('Puffball'), height=215, reach=0.2)   # its arms hang and swing; they don't reach out in front
