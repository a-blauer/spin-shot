# Rustcap Golem (NOTES 152), a Works shield: something the Blight built out of the foundry. A squat barrel of riveted
# iron plates over a fungus body, a boiler-door chest with the strain's glow behind the grate, a cog turning in its
# back, short piston legs on wide iron feet. Its right arm is a great riveted iron plate (the shield), its left a pipe
# arm ending in three iron fingers. A small helmet head with a glowing slit, a rusted cap of a mushroom bolted on top.
# Run: python3 tools/blender/rustcap_golem.py   (writes tools/blender/out/RustcapGolem.json)
import sys, os, math
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from common import *

IRON, IRON_D, IRON_L = C(0x55504c), C(0x34302e), C(0x7a726a)
RUST, RUST_D = C(0x8a4a26), C(0x5e3018)
reset(); parts = []
def ironp(m, n):
    return IRON_D if n.y < -0.4 else IRON
def rust(P, pj, c, d, r, seed):   # a rust stain: a dark rim, an orange middle, run down
    P.add(decal(pj, c, d, r * 1.3, seg=22, rings=2, lift=0.6, wobble=0.45, seed=seed), lambda m, n: RUST_D)
    P.add(decal(pj, c, d, r, seg=22, rings=2, lift=0.9, wobble=0.4, seed=seed + 1), lambda m, n: RUST)
def rivets(P, pj, pts, out_of, r=1.8):
    for p in pts:
        d = (Vector(p) - Vector(out_of)).normalized(); h = pj.ray_cast(Vector(p) + d * 30, -d, 80)
        if h[0] is not None: P.add(blob(tuple(h[0]), (r, r, r), name='rivet'), lambda m, n: IRON_L, 20)

# ---------------------------------------------------------------- legs: short pistons on wide iron feet
for s in (-1, 1):
    X = lambda x: s * x
    P = Part('LegFront' if s > 0 else 'LegBack', [X(22), 64, 0])
    leg = [(skin([(X(22), 64, 0), (X(24), 40, 4), (X(24), 16, 2)], [14, 11, 10], sub=2, name='leg'), ironp),
           (blob((X(22), 64, 0), (15, 15, 15), name='hip'), ironp), (blob((X(24), 40, 4), (12, 12, 12), name='knee'), lambda m, n: IRON_D),
           (blob((X(24), 9, 10), (13, 9, 19), name='foot'), lambda m, n: IRON_D if n.y < 0.5 else IRON)]
    ob, pf = fuse(leg, voxel=0.8, smooth=2, tris=1100, name='leg')
    P.add(ob, pf); parts.append(P)

# ---------------------------------------------------------------- body: a riveted barrel, a boiler door, a cog in the back
BODY = Part('Body', [0, 66, 0])
tr = skin([(0, 62, 0), (0, 84, 2), (0, 110, 2), (0, 130, 0)], [(34, 28), (38, 31), (38, 31), (30, 26)], sub=2, name='trunk')
socks = [blob((s * 22, 64, 0), (16, 14, 16), name='hip') for s in (-1, 1)] + [blob((s * 34, 124, 2), (15, 15, 15), name='sho') for s in (-1, 1)]
body, bp = fuse([(tr, ironp)] + [(o, ironp) for o in socks], voxel=1.0, smooth=3, tris=2200, name='body')
BODY.add(body, bp); pj = projector(body)
# plate seams: rings round the barrel and rivets along them
for y in (78, 100, 120):
    BODY.add(ribbon(pj, [(math.sin(a) * 40, y, math.cos(a) * 33) for a in [k * 0.4 - 2.8 for k in range(15)]], 1.6, lambda p: (p.x, 0, p.z), lift=0.5), lambda m, n: IRON_D)
    rivets(BODY, pj, [(math.sin(a) * 40, y + 3, math.cos(a) * 33) for a in [k * 0.55 - 2.6 for k in range(10)]], (0, y, 0))
# the boiler door: a round iron hatch on the chest with a lit grate
BODY.add(blob((0, 104, 30), (16, 16, 4), name='door'), lambda m, n: IRON_D, 200)
BODY.add(blob((0, 104, 33), (11, 11, 2.4), name='grate'), lambda m, n: GLOW(0.95), 160)
for x in (-6, -2, 2, 6): BODY.add(skin([(x, 114, 35), (x, 94, 35)], [1.3, 1.3], sub=1, name='bar'), lambda m, n: BLACK, 30)
BODY.add(blob((0, 104, 36), (3, 3, 2), name='latch'), lambda m, n: IRON_L, 20)
# the cog in its back
cog = lathe([(0, 4), (16, 4), (16, -4), (0, -4)], seg=12, name='cog')
def _teeth(v):
    r = math.hypot(v.x, v.z); a = math.atan2(v.z, v.x)
    if r < 12: return v
    k = 1.0 if (a * 12 / (2 * math.pi)) % 1 < 0.5 else 0.78
    return Vector((v.x * k, v.y, v.z * k))
deform(cog, _teeth); bake_world(transform(cog, Matrix.Translation((0, 112, -27)) @ Matrix.Rotation(math.pi / 2, 4, 'X')))
BODY.add(cog, lambda m, n: RUST, 300); BODY.add(blob((0, 112, -31.5), (5, 5, 4), name='hub'), lambda m, n: IRON_L, 40)
# the fungus showing through where plates have fallen away
for c, d, r in (((-34, 90, 14), (-1, 0, 0.4), 8), ((30, 74, -16), (1, 0, -0.3), 7)):
    BODY.add(decal(pj, c, d, r, seg=20, rings=2, lift=0.9, wobble=0.4, seed=int(r)), lambda m, n: FLESH(0.9))
    grow_mushrooms(BODY, pj, [(c, d, 7, 5)])
sore(BODY.add, pj, (24, 92, 22), (0.7, 0, 0.7), 4.5, 3)
for k, (c, d, r) in enumerate((((-26, 108, 16), (-0.8, 0, 0.5), 7), ((30, 100, -8), (1, 0, -0.2), 7), ((-8, 92, -26), (-0.2, 0, -1), 7), ((0, 128, 22), (0, 0.4, 1), 7))): rust(BODY, pj, c, d, r, 80 + k * 3)
# smokestack off one shoulder
BODY.add(skin([(-22, 128, -18), (-24, 150, -22)], [5, 5], sub=1, name='stack'), lambda m, n: IRON_D, 120)
BODY.add(blob((-24, 151, -22), (6.4, 2, 6.4), name='lip'), lambda m, n: RUST_D, 40)
parts.append(BODY)

# ---------------------------------------------------------------- the pipe arm, three iron fingers
P, _ = root_arm(-1, [-34, 124, 2], (-36, 123, 2), (-46, 96, 8), (-48, 70, 14), [12, 10, 9.5], fingers=3, f_len=15, paint=lambda m, n: ironp(m, n))
parts.append(P)
# ---------------------------------------------------------------- the shield arm: a great riveted iron plate
SA = Part('ArmFront', [34, 124, 2])
arm = skin([(36, 123, 2), (44, 100, 18), (30, 96, 38)], [12, 10, 10], sub=2, name='sarm')
ao, apaint = fuse([(arm, ironp), (blob((36, 123, 2), (13, 13, 13), name='ball'), ironp)], voxel=0.9, smooth=3, tris=900, name='sarm')
SA.add(ao, apaint)
SC = Vector((14, 98, 52))
sh = lathe([(0, 7), (20, 6.6), (36, 5.4), (44, 3), (46, -1), (40, -4), (0, -4.5)], seg=8, name='shield')   # an octagon of plate
SM = Matrix.Translation(SC) @ Matrix.Rotation(math.pi / 2, 4, 'X') @ Matrix.Rotation(math.pi / 8, 4, 'Y') @ Matrix.Diagonal((1, 1, 1.25, 1))
bake_world(transform(sh, SM))
def shield_paint(m, n):
    q = m - SC
    if n.z < 0.3: return IRON_D
    return IRON_L if math.hypot(q.x, q.y / 1.25) < 22 else IRON
SA.add(sh, shield_paint, 1400)
ps = projector(sh)
rivets(SA, ps, [tuple(SC + Vector((math.cos(a) * 38, math.sin(a) * 47, 12))) for a in [k * math.pi / 6 for k in range(12)]], tuple(SC), r=2.4)
rivets(SA, ps, [tuple(SC + Vector((x, y, 12))) for x, y in ((0, 22), (0, -22), (20, 0), (-20, 0))], tuple(SC), r=2.2)
SA.add(ribbon(ps, [tuple(SC + Vector((x, y, 8))) for x, y in ((-24, 26), (-14, 10), (-20, -6), (-10, -24))], 2.2, lambda p: (0, 0, 1), lift=0.8), lambda m, n: RUST_D)
sore(SA.add, ps, tuple(SC + Vector((18, -22, 8))), (0, 0, 1), 4.5, 30)
for k, (x, y, r) in enumerate(((-16, 20, 9), (18, 14, 8), (-4, -26, 8), (16, -30, 6))): rust(SA, ps, tuple(SC + Vector((x, y, 10))), (0, 0, 1), r, 60 + k * 3)
parts.append(SA)

# ---------------------------------------------------------------- head: a small helmet, a glowing slit, a rusted cap bolted on
HEAD = Part('Head', [0, 132, 4])
hm, hp = fuse([(blob((0, 146, 6), (20, 18, 20), name='helm'), ironp), (skin([(0, 128, 4), (0, 140, 4)], [18, 18], sub=1, name='neck'), lambda m, n: IRON_D)], voxel=0.7, smooth=2, tris=1200, name='helm')
HEAD.add(hm, hp); ph = projector(hm)
rust(HEAD, ph, (14, 150, 14), (0.7, 0.2, 0.6), 6, 90)
HEAD.add(decal(ph, (0, 146, 26), (0, 0, 1), 12, seg=24, rings=2, lift=0.5, squash=(1, 0.2)), lambda m, n: GLOW(1))
HEAD.add(blob((0, 158, 22), (16, 3, 4), name='visor'), lambda m, n: IRON_D, 80)
rivets(HEAD, ph, [(math.sin(a) * 21, 140, math.cos(a) * 21) for a in [k * 0.7 - 2.1 for k in range(7)]], (0, 140, 0))
M = Matrix.Translation((0, 164, 4)) @ Matrix.Rotation(0.1, 4, 'Z')
cap, cpaint, brim = rotten_cap([(0, 20), (16, 19), (28, 14), (36, 6), (38, 0), (32, -2), (14, 2), (0, 3)], M, [(0.8, 0.3, 5), (3.6, 0.3, 6)], rim_from=24, rim_to=38)
HEAD.add(cap, lambda m, n: mix(cpaint(m, n), RUST, 0.45), 1200)
cap_spots(HEAD, cap, M, [(0, 0, 5), (1.2, 0.48, 4.5), (3.0, 0.53, 4.5), (4.8, 0.45, 4)], rim=38, glow=True)
for a in (0.4, 2.5, 4.6):
    HEAD.add(blob((math.cos(a) * 30, 166, math.sin(a) * 30 + 4), (3, 3, 3), name='bolt'), lambda m, n: IRON_L, 30)
parts.append(HEAD)

export('RustcapGolem', parts, out_path('RustcapGolem'), height=200)
