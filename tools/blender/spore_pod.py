# Spore Pod (Totem), remade (NOTES 102): not red bulbs with a cyclops seam. A clutch of fungal eggs about to hatch, in a
# nest of mycelium: pale leathery egg sacs of different sizes leaning out from the middle, veined with the strain's glow,
# blotched dark at the base; the big one in the middle (the Head, which trembles before it hatches) is tearing open at
# the top, its skin peeled back in ragged flaps round a dark hole with something lit moving inside. Rotting at the base.
import sys, os, math, random
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from common import *

reset(); parts = []
SAC, SAC_D = mix(FLESH(1), C(0xb8a07a), 0.28), mix(FLESH(1), C(0x7c6648), 0.55)
MAT, MAT_D = mix(FLESH(0.8), C(0x9a8a6a), 0.3), mix(FLESH(0.6), ROOT_D, 0.5)
rng = random.Random(5)

def egg(c, r, h, lean=(0, 0), seg=14, name='egg'):
    """an egg sac standing on its narrow end: widest a little above the middle, round on top"""
    ob = lathe([(0, h), (r * 0.42, h * 0.97), (r * 0.78, h * 0.86), (r, h * 0.64), (r * 0.96, h * 0.4), (r * 0.78, h * 0.18), (r * 0.42, h * 0.04), (0, 0)], seg=seg, name=name)
    ob.matrix_world = Matrix.Translation(c) @ Matrix.Rotation(lean[0], 4, 'X') @ Matrix.Rotation(lean[1], 4, 'Z'); bake_world(ob)
    return ob
def sac_paint(base):
    return lambda m, n: SAC_D if (m.y - base) < 6 or n.y < -0.45 else SAC
def veins(add, pj, c, r, h, lean, n=4, seed=0, top=0.9):
    """glowing veins climbing an egg from its foot"""
    rr = random.Random(seed); M = Matrix.Translation(c) @ Matrix.Rotation(lean[0], 4, 'X') @ Matrix.Rotation(lean[1], 4, 'Z')
    for k in range(n):
        a = k * 2 * math.pi / n + rr.uniform(-0.3, 0.3); pts = []
        for j in range(6):
            t = 0.08 + top * j / 5; aa = a + math.sin(j * 1.3 + k) * 0.25
            p = M @ Vector((math.cos(aa) * r * 2, h * t, math.sin(aa) * r * 2)); q = M @ Vector((0, h * t, 0))
            hit = pj.ray_cast(p, (q - p).normalized(), r * 3)
            if hit[0] is not None: pts.append(tuple(hit[0]))
        if len(pts) >= 3: add(ribbon(pj, pts, 1.7, lambda p, cc=Vector(c): (p - cc), lift=0.4, taper=True), lambda m, n2: GLOW(0.8))

# ---------------------------------------------------------------- body: the nest and the small eggs round the big one
BODY = Part('Body', [0, 0, 0])
mat = blob((0, 1, 0), (52, 7, 50), e=0.75, name='mat')
deform(mat, lambda v: Vector((v.x, max(v.y, 0), v.z)))
BODY.add(mat, lambda m, n: MAT if n.y > 0.3 else MAT_D, 400)
pm = projector(mat)
for k in range(14):                                          # threads of mycelium creeping out over the floor
    a = k * 0.45 + rng.uniform(-0.1, 0.1); L = 56 + (k % 4) * 10
    BODY.add(skin([(math.cos(a) * 34, 4, math.sin(a) * 34), (math.cos(a + 0.14) * L * 0.75, 2, math.sin(a + 0.14) * L * 0.75), (math.cos(a + 0.06) * L, 0.6, math.sin(a + 0.06) * L)], [2.4, 1.5, 0.2], sub=1, name='thread'), lambda m, n: MAT, 30)
for k in range(9):                                           # a rim of matted threads round the clutch
    a = k * 2 * math.pi / 9 + 0.2
    BODY.add(skin([(math.cos(a) * 30, 3, math.sin(a) * 30), (math.cos(a + 0.5) * 33, 9, math.sin(a + 0.5) * 33), (math.cos(a + 0.9) * 28, 4, math.sin(a + 0.9) * 28)], [3, 3.6, 2.6], sub=1, name='rim'), lambda m, n: MAT_D, 40)
for i, (x, z, r, h) in enumerate(((-26, 12, 12, 30), (22, 18, 10, 26), (28, -16, 13, 32), (-20, -24, 11, 27), (4, -32, 8, 20), (-34, -6, 7, 17))):
    lean = (0.22 * (z / 30), -0.22 * (x / 30))
    o = egg((x, 1, z), r, h, lean=lean)
    BODY.add(o, sac_paint(1), 260)
    po = projector(o); veins(BODY.add, po, (x, 1, z), r, h, lean, n=3, seed=i)
rot_patch(BODY.add, pm, (-36, 6, 10), (0, 1, 0), 10, 3)
rot_patch(BODY.add, pm, (30, 6, 30), (0, 1, 0), 8, 6)
sore(BODY.add, pm, (12, 6, 36), (0, 1, 0.2), 4, 8)
parts.append(BODY)

# ---------------------------------------------------------------- head: the big egg, tearing open at the top
HEAD = Part('Head', [0, 30, 0])
big = egg((0, 0.5, 0), 21, 64, seg=18, name='big')
HEAD.add(big, sac_paint(0.5), 1000)
pb = projector(big)
veins(HEAD.add, pb, (0, 0.5, 0), 21, 64, (0, 0), n=6, seed=11, top=0.72)
# the tear: a dark hole on top with a lit thing moving in it, ragged flaps of skin peeled back round it
HEAD.add(decal(pb, (0, 64, 0), (0, 1, 0), 10.5, seg=22, rings=3, lift=0.6, wobble=0.3, seed=4), lambda m, n: MOUTH)
HEAD.add(blob((1.5, 60.5, -1), (5.5, 4, 5), name='inside'), lambda m, n: GLOW(0.85), 80)
for k in range(5):
    a = k * 2 * math.pi / 5 + rng.uniform(-0.25, 0.25); d = Vector((math.cos(a), 0, math.sin(a)))
    b = Vector((0, 63.2, 0)) + d * 9.5
    pts = [tuple(b), tuple(b + d * 6 + Vector((0, 4.5, 0))), tuple(b + d * 10 + Vector((0, 3.5, 0)))]
    HEAD.add(skin(pts, [(4.2, 0.8), (3.2, 0.6), (0.6, 0.3)], sub=1, name='flap'), lambda m, n: SAC if n.y > 0 else SAC_D, 40)
rot_patch(HEAD.add, pb, (-16, 12, -10), (-1, 0, -0.5), 6, 12)
rot_patch(HEAD.add, pb, (14, 8, 14), (1, 0, 1), 5, 15)
parts.append(HEAD)

export('SporePod', parts, out_path('SporePod'), height=64, lean=0.0)
