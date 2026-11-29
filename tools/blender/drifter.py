# Drifter (Flyer), remade (NOTES 102): not a scowling face on an onion dome. A floating fungal jellyfish: a soft ribbed
# bell in the strain's cap colour, paling toward a scalloped rim, a lit vent on top and a ring of small lit pores round
# the rim with two small embers at the front; under the bell a ribbed neck to the hanging lamprey mouth ringed with hooked
# teeth; five long round tentacles trail from under the rim, curling at the ends, barbed. Rotting in places.
import sys, os, math
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from common import *

reset(); parts = []
NR = 10
BELL, BELL_L = CAP(1), mix(CAP(1), FLESH(1), 0.45)
STRIPE = mix(CAP(1), ROOT_D, 0.45)
def ribs(v, d=0.045):
    a = math.atan2(v.z, v.x); k = 1 + d * (abs(math.cos(a * NR / 2)) * 2 - 1); return Vector((v.x * k, v.y, v.z * k))

# ---------------------------------------------------------------- tail: five long round tentacles
TAIL = Part('Tail', [0, 46, 0])
for i in range(5):
    a = i * 2 * math.pi / 5 + 0.3; d = Vector((math.cos(a), 0, math.sin(a)))
    base = d * 24 + Vector((0, 56, 0))
    pts = [tuple(base), tuple(d * 30 + Vector((0, 36, 0))), tuple(d * 27 + Vector((0, 14, 0))), tuple(d * 32 + Vector((0, -2, 0)) + d.cross(Vector((0, 1, 0))) * 5), tuple(d * 39 + Vector((0, 2, 0)) + d.cross(Vector((0, 1, 0))) * 9)]
    t, _ = fuse([(skin(pts, [4.6, 3.8, 3.0, 2.0, 0.9], sub=2, name='tentacle'), None)], voxel=0.6, smooth=2, tris=0, name='tentacle')
    sharpen(t, Vector(pts[3]), Vector(pts[4]) + (Vector(pts[4]) - Vector(pts[3])).normalized() * 3, 2.4)
    decimate(t, 380)
    TAIL.add(t, lambda m, n: mix(FLESH(0.85), ROOT_D, 0.25) if m.y > 20 else (FLESH(0.7) if m.y > 6 else ROOT_D))
    for k, u in enumerate((0.35, 0.65)):                                   # barbs
        p = Vector(pts[1]).lerp(Vector(pts[2]), u); o = (d + Vector((0, -0.7, 0)) + d.cross(Vector((0, 1, 0))) * (0.5 if k else -0.5)).normalized()
        TAIL.add(skin([tuple(p), tuple(p + o * 5)], [1.4, 0.1], sub=1, name='barb'), lambda m, n: ROOT_D, 12)
    for k in range(3):                                                     # little lit beads along each one
        p = Vector(pts[1]).lerp(Vector(pts[2]), 0.2 + k * 0.3) + d * 3.2
        TAIL.add(blob(tuple(p), (1.3, 1.3, 1.3), seg=8, name='bead'), lambda m, n: GLOW(0.8), 20)
parts.append(TAIL)

# ---------------------------------------------------------------- body: the bell
EYES = [{'at': [s * 9, 72, 38.5], 'r': 3.2, 's': s, 'out': [s * 0.3, 0.05, 0.95]} for s in (-1, 1)]
BODY = Part('Body', [0, 62, 0], eyes=EYES)
# the bell runs on down into a thick scalloped skirt, one piece with it (flat flaps round the rim looked like paper
# petals stuck on, NOTES 104)
bell = lathe([(0, 112), (9, 111), (20, 106), (30, 97), (37, 85), (40, 72), (40.6, 62), (41.6, 53), (42, 47), (38.6, 46.6), (36.6, 52), (33, 57), (24, 57.5), (0, 57)], seg=40, name='bell')
deform(bell, ribs)
def skirt(v):
    if v.y > 60: return v
    a = math.atan2(v.z, v.x); t = min(1.0, (60 - v.y) / 13)
    lobe = abs(math.sin(a * NR))                                         # two scallops a rib
    k = 1 + 0.07 * t * t
    return Vector((v.x * k, v.y + t * t * 7 * (1 - lobe) ** 1.5, v.z * k))
deform(bell, skirt)
def bell_paint(m, n):
    a = math.atan2(m.z, m.x); stripe = abs(math.cos(a * NR / 2)) < 0.22
    if m.y < 61: return GILL_B if (n.y < -0.3 or math.hypot(m.x, m.z) < 37) else (mix(BELL_L, STRIPE, 0.35) if stripe else BELL_L)   # the skirt
    if n.y < -0.5: return GILL_A
    if m.y < 70: return STRIPE if stripe else BELL_L
    return STRIPE if (stripe and m.y < 100) else BELL
pieces = [(bell, bell_paint), (blob((0, 112, 0), (6, 5, 6), name='vent'), lambda m, n: STRIPE)]
bo, bpp = fuse(pieces, voxel=0.7, smooth=1, tris=2400, name='bell')
BODY.add(bo, bpp); pj = projector(bo); seat_eyes(EYES, pj, sink=0.45)
BODY.add(decal(pj, (0, 116, 0), (0, 1, 0), 3.2, seg=12, rings=1, lift=0.6), lambda m, n: GLOW(1))       # the vent, lit
for i in range(NR):                                                       # a ring of small lit pores round the rim
    a = i * 2 * math.pi / NR + 0.31
    if abs(math.atan2(math.sin(a), math.cos(a)) - math.pi / 2) < 0.5: continue    # the front: the eyes are there
    c = Vector((math.cos(a) * 40, 70, math.sin(a) * 40)); dv = (math.cos(a), 0.15, math.sin(a))
    BODY.add(decal(pj, tuple(c), dv, 2.6, seg=10, rings=1, lift=0.5), lambda m, n: mix(CAP(1), BLACK, 0.6))
    BODY.add(decal(pj, tuple(c), dv, 1.5, seg=8, rings=1, lift=0.8), lambda m, n: GLOW(1))
rot_patch(BODY.add, pj, (-24, 100, -16), (-0.5, 0.8, -0.4), 8, 5)
sore(BODY.add, pj, (26, 92, -14), (0.6, 0.6, -0.3), 4, 9)
neck = skin([(0, 58, 0), (0, 50, 0.5), (0, 44, 1.5)], [(14, 13), (11, 10), (10, 9)], sub=2, name='neck')
BODY.add(neck, lambda m, n: FLESH(0.85) if int((m.y - 40) / 3) % 2 else mix(FLESH(0.85), ROOT_D, 0.35), 300)
parts.append(BODY)

# ---------------------------------------------------------------- head: the lamprey mouth hanging below, tipped forward so
# its ring of teeth and lit gullet face the player rather than the floor (straight down it read as a pale sack, NOTES 102)
HEAD = Part('Head', [0, 46, 0])
_piv = Vector((0, 46, 0)); _R = Matrix.Rotation(-0.75, 4, 'X')
_M = Matrix.Translation(_piv) @ _R @ Matrix.Translation(-_piv); _Mi = _M.inverted(); _R3i = _R.to_3x3().inverted()
def tilt(ob): return bake_world(transform(ob, _M))
def untilt(paint): return lambda m, n: paint(_Mi @ m, _R3i @ n)
OUT_A, OUT_B = mix(FLESH(0.7), ROOT_D, 0.62), mix(FLESH(0.7), ROOT_D, 0.42)
mb = lathe([(9, 46), (11.5, 42), (14.5, 36.5), (16.5, 31.5), (16, 28.5), (12, 29), (8.5, 33), (0, 37)], seg=14, name='mouthbell')     # short: a toothed disc, not a trunk
bake_world(transform(mb, Matrix.Translation((0, 0, 3)))); tilt(mb)
HEAD.add(mb, untilt(lambda m, n: MOUTH if (n.y < -0.2 and math.hypot(m.x, m.z - 3) < 13.5) else (OUT_B if int((m.y - 26) / 4) % 2 else OUT_A)), 700)
for ring, (R, y, L) in enumerate(((12.8, 29.5, 5.5), (9.2, 33, 4.2))):
    for i in range(10):
        a = i * math.pi / 5 + ring * 0.31; c = Vector((math.cos(a) * R, y, math.sin(a) * R + 3)); inw = Vector((-math.cos(a), 0.5, -math.sin(a))).normalized()
        HEAD.add(tilt(skin([tuple(c), tuple(c + inw * L)], [1.5 - ring * 0.3, 0.1], sub=1, name='t')), lambda m, n: TOOTH, 14)
HEAD.add(tilt(lathe([(0, 34.5), (5.5, 34), (3, 37), (0, 38)], seg=10, name='gullet')), lambda m, n: GLOW(0.8), 40)
parts.append(HEAD)

export('Drifter', parts, out_path('Drifter'), height=110)
