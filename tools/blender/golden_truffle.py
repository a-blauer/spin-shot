# Golden Truffle (Gilded), reworked (NOTES 101): a knobbly truffle gone gold, but no longer a round pumpkin with a
# jack-o'-lantern grin. A lumpy tuber of five fused knots and a crust of warts, tarnished dark in every crease, gold where
# it catches the light; low on its front a small grim face: two sunk embers under a level brow and a thin crooked slit of
# a mouth. Short fast legs on sharp toes, stubby arms with little sharp fingers, a sprig of gold caps on top. Gold
# whatever the strain (only its eyes take the strain's light). It is a treasure: no rot.
import sys, os, math, random
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from common import *

GOLD, GOLD_D, GOLD_L, GOLD_DD = C(0xd8a830), C(0x9a7018), C(0xf6dc78), C(0x6a4a10)
# gold with grime worked into it: bright where it catches the light, tarnished going under, near-black in the creases
gp = lambda m, n: GOLD_L if n.y > 0.7 else (GOLD_DD if n.y < -0.55 else (GOLD_D if n.y < -0.1 else GOLD))
wart = lambda m, n: GOLD_L if n.y > 0.6 else (GOLD_DD if n.y < -0.3 else GOLD_D)
reset(); parts = []
for s in (-1, 1):
    P, _ = root_leg(s, [s * 18, 46, 0], (s * 19, 50, 0), (s * 22, 28, 6), (s * 21, 10, 3), [11, 9, 7.5], toes=3, toe_len=15, paint=gp, tip=GOLD_DD)
    parts.append(P)

EYES = [{'at': [s * 10.5, 104, 45], 'r': 4.2, 's': s, 'out': [s * 0.3, 0.05, 0.95]} for s in (-1, 1)]
BODY = Part('Body', [0, 48, 0], eyes=EYES)
rng = random.Random(7)
KNOTS = [((0, 92, 2), (44, 42, 42), 0.72), ((-30, 106, -10), (29, 29, 28), 0.6), ((28, 112, -8), (27, 27, 27), 0.6), ((6, 130, -14), (25, 21, 23), 0.62), ((-8, 70, 8), (32, 24, 30), 0.7)]
pieces = [(blob(c, r, e=e, rot=(rng.uniform(-0.3, 0.3), rng.uniform(0, 3), rng.uniform(-0.3, 0.3)), name='knot'), gp) for c, r, e in KNOTS]
for k in range(26):                                                  # a crust of warts, the face left clear
    c, r, _ = KNOTS[rng.randrange(len(KNOTS))]; u, v = rng.uniform(-0.8, 1), rng.uniform(0, 2 * math.pi); w = math.sqrt(1 - u * u)
    p = (c[0] + r[0] * w * math.cos(v) * 0.92, c[1] + r[1] * u * 0.92, c[2] + r[2] * w * math.sin(v) * 0.92)
    if p[2] > 20 and abs(p[0]) < 26 and 80 < p[1] < 120: continue
    rr = rng.uniform(6, 11); pieces.append((blob(p, (rr, rr * 0.85, rr), e=0.6, rot=(v, u, 0), name='wart'), wart))
pieces.append((skin([(-16, 110.5, 43), (0, 111.5, 46.5), (16, 110.5, 43)], [3.6, 4.1, 3.6], sub=1, name='brow'), lambda m, n: GOLD_DD))   # level, not a scowl
for s in (-1, 1):
    pieces.append((blob((s * 19, 48, 0), (13, 12, 13), name='hip'), gp)); pieces.append((blob((s * 42, 98, 10), (11, 11, 11), name='sho'), gp))
body, bp = fuse(pieces, voxel=1.1, smooth=1, tris=1500, name='nugget')       # coarse: faceted like a nugget
BODY.add(body, bp); pj = projector(body); seat_eyes(EYES, pj, sink=0.45)
# the mouth: a thin crooked slit, a little open at one corner
BODY.add(decal(pj, (2, 89, 46), (0, -0.08, 1), 10, seg=30, rings=2, lift=0.6, squash=(1, 0.2), spin=0.07, wobble=0.1, seed=3), lambda m, n: MOUTH)
BODY.add(decal(pj, (8, 89.5, 45), (0.15, -0.08, 1), 3.2, seg=14, rings=1, lift=0.7, squash=(1, 0.8)), lambda m, n: MOUTH)
for x, L in ((7.5, 2.2), (10, 1.6)):
    h = pj.ray_cast(Vector((x, 91, 100)), Vector((0, 0, -1)), 80)
    if h[0] is not None: BODY.add(skin([tuple(h[0] - h[1] * 0.4), tuple(h[0] + h[1] * 0.8 + Vector((0, -L, 0)))], [1.0, 0.1], sub=1, name='t'), lambda m, n: C(0xb8a47a), 10)
# deep tarnished creases wandering over it, the way a truffle's skin folds
def crease(c, r, th, ph, steps=5):
    pts = []
    for k in range(steps):
        th += rng.uniform(-0.35, 0.35); ph += rng.uniform(0.12, 0.3)
        o = Vector((math.cos(th) * math.cos(ph), math.sin(ph), math.sin(th) * math.cos(ph)))
        h = pj.ray_cast(Vector(c) + o * 200, -o, 260)
        if h[0] is not None and not (h[0].z > 30 and abs(h[0].x) < 22 and 80 < h[0].y < 118): pts.append(tuple(h[0]))
    if len(pts) >= 3: BODY.add(ribbon(pj, pts, 2.6, lambda p, cc=Vector(c): (p - cc), lift=0.5, taper=True), lambda m, n: GOLD_DD)
for k in range(14):
    c, r, _ = KNOTS[k % len(KNOTS)]; crease(c, r, rng.uniform(0, 2 * math.pi), rng.uniform(-0.8, 0.3))
# glints of untarnished gold on the knots
for c, r, _ in KNOTS[:4]:
    o = Vector((rng.uniform(-0.6, 0.6), 1, rng.uniform(-0.6, 0.4))).normalized(); h = pj.ray_cast(Vector(c) + o * 200, -o, 260)
    if h[0] is not None: BODY.add(decal(pj, tuple(h[0]), tuple(o), r[0] * 0.18, seg=8, rings=1, lift=0.5, wobble=0.2, seed=2), lambda m, n: C(0xfff0b0))
parts.append(BODY)
for s in (-1, 1):
    P, _ = root_arm(s, [s * 42, 98, 10], (s * 43, 98, 10), (s * 54, 82, 20), (s * 56, 66, 28), [9, 7.5, 6.5], fingers=3, f_len=11, paint=gp, tip=GOLD_DD)
    parts.append(P)

HEAD = Part('Head', [0, 144, -12])
for base, up, h, r in (((4, 146, -14), (0.05, 1, 0), 30, 11), ((-5, 144, -10), (-0.5, 1, 0.2), 22, 8), ((13, 143, -20), (0.45, 1, -0.3), 19, 7)):
    stl, cap = mushroom(base, up, h, r)
    HEAD.add(stl, lambda m, n: GOLD_L, 60); HEAD.add(cap, gp, 120)
parts.append(HEAD)

export('GoldenTruffle', parts, out_path('GoldenTruffle'), height=160)
