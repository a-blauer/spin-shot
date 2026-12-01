# Weeping Widow (NOTES 152), the Rot: a tall gaunt mourner under a drooping black cap that hangs in long weeping
# strands like a willow, each strand ending in a glowing drop. A long ragged robe of dark gill to the ground, thin grey
# arms with long clawed fingers held out, a narrow ash-grey face with hollow glowing eyes and a downturned mouth. It
# calls the spores up round it.
# Run: python3 tools/blender/weeping_widow.py   (writes tools/blender/out/WeepingWidow.json)
import sys, os, math
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from common import *

ASH, ASH_D, ROBE, ROBE_D = C(0x8e8682), C(0x5e5652), C(0x2e2426), C(0x1c1416)
reset(); parts = []

for s in (-1, 1):
    P, _ = root_leg(s, [s * 12, 60, 0], (s * 12, 64, 0), (s * 13, 36, 4), (s * 12, 11, 2), [9, 7.5, 6], toes=3, toe_len=15, paint=lambda m, n: ASH_D)
    parts.append(P)

# ---------------------------------------------------------------- body: a long robe, ragged at the hem, gill-ribbed
BODY = Part('Body', [0, 60, 0])
prof = [(0, 178), (14, 176), (18, 160), (22, 130), (28, 100), (34, 70), (40, 40), (44, 18), (42, 14), (0, 14)]
robe = lathe([(r, y) for r, y in prof], seg=36, name='robe')
def _hem(v):
    if v.y > 26: return v
    a = math.atan2(v.z, v.x); cut = (8 if int((a + math.pi) / (2 * math.pi) * 18) % 2 == 0 else 1) + 5 * max(0, math.sin(a * 3 + 1))
    return Vector((v.x, v.y + cut * (26 - v.y) / 12, v.z))
deform(robe, _hem)
def robe_paint(m, n):
    a = math.atan2(m.z, m.x)
    return ROBE_D if (a * 9 / math.pi) % 1 < 0.18 else ROBE      # gill folds down the robe
BODY.add(robe, robe_paint, 2400)
pj = projector(robe)
for k, (c, d, r) in enumerate((((-24, 110, 16), (-0.8, 0, 0.6), 6), ((20, 70, -26), (0.6, 0, -0.8), 8))):
    sore(BODY.add, pj, c, d, r, 3 + k * 5)
rot_patch(BODY.add, pj, (24, 120, 14), (0.8, 0, 0.6), 7, 11, mold=True)
# a sash of glowing spore-sacs across the chest
for k in range(5):
    t = k / 4; c = Vector((-16 + 32 * t, 150 - 26 * t, 18))
    h = pj.ray_cast(c + Vector((0, 0, 30)), Vector((0, 0, -1)), 60)
    if h[0] is not None: BODY.add(blob(tuple(h[0]), (3.6, 3.6, 3.6), name='sac'), lambda m, n: GLOW(0.9), 40)
BODY.add(blob((0, 62, 0), (20, 12, 14), name='pelvis'), lambda m, n: ASH_D, 200)   # hidden in the robe: the legs hang from it
parts.append(BODY)

# ---------------------------------------------------------------- arms: thin, grey, long clawed fingers held out
PB, _ = root_arm(-1, [-18, 164, 2], (-20, 164, 2), (-30, 140, 12), (-34, 118, 22), [6, 5, 4.4], fingers=4, f_len=18, paint=lambda m, n: ASH)
PF, _ = root_arm(1, [18, 164, 2], (20, 164, 2), (30, 140, 12), (34, 118, 22), [6, 5, 4.4], fingers=4, f_len=18, paint=lambda m, n: ASH)
parts += [PB, PF]

# ---------------------------------------------------------------- head: a narrow face under a drooping weeping cap
EYES = [{'at': [s * 6.5, 196, 16], 'r': 3.8, 's': s, 'out': [s * 0.3, -0.05, 0.95]} for s in (-1, 1)]
HEAD = Part('Head', [0, 178, 3], eyes=EYES)
fo, fp = fuse([(skin([(0, 174, 3), (0, 190, 6), (0, 204, 6)], [10, 12, 11], sub=2, name='face'), lambda m, n: ASH if n.z > 0.2 else ASH_D)]
              + [(blob((s * 6, 201, 14), (6, 2.6, 4), rot=(0, 0, -s * 0.3), name='brow'), lambda m, n: ASH_D) for s in (-1, 1)], voxel=0.5, smooth=3, tris=1100, name='face')
HEAD.add(fo, fp); pf = projector(fo)
seat_eyes(EYES, pf)
HEAD.add(decal(pf, (0, 184, 15), (0, -0.2, 1), 5.4, seg=20, rings=2, lift=0.4, squash=(1, 0.32)), lambda m, n: MOUTH)
for s in (-1, 1):   # tear tracks of glow down the cheeks
    HEAD.add(ribbon(pf, [(s * 6.5, 192, 16), (s * 7.5, 186, 15), (s * 7, 180, 13)], 1.0, lambda p: (0, 0, 1), lift=0.4), lambda m, n: GLOW(0.8))
M = Matrix.Translation((0, 206, 2))
cap, cpaint, brim = rotten_cap([(0, 22), (12, 21), (24, 15), (32, 6), (34, -4), (30, -6), (14, -2), (0, 0)], M, [(1.0, 0.3, 4), (4.0, 0.3, 4)], rim_from=26, rim_to=34)
HEAD.add(cap, cpaint, 1200)
# the weeping strands: long thin hanging cords from the brim, each ending in a glowing drop
for k in range(16):
    a = k * 2 * math.pi / 16 + 0.1
    if -0.6 < math.sin(a) < 0.6 and math.cos(a) > 0.2 and k % 2: continue   # keep the face clear
    top = Vector((math.cos(a) * 31, 200, math.sin(a) * 31 + 2)); L = 44 + 18 * ((k * 7) % 5) / 4
    if math.sin(a) > 0.5: L *= 0.55                                          # shorter in front of the face
    pts = [tuple(top), tuple(top + Vector((math.cos(a) * 3, -L * 0.5, math.sin(a) * 3))), tuple(top + Vector((math.cos(a) * 4, -L, math.sin(a) * 4)))]
    HEAD.add(skin(pts, [1.6, 1.3, 0.9], sub=1, name='strand'), lambda m, n: mix(CAP(1), ROBE, 0.3), 60)
    HEAD.add(blob(pts[-1], (1.8, 2.6, 1.8), name='drop'), lambda m, n: GLOW(1), 16)
parts.append(HEAD)

export('WeepingWidow', parts, out_path('WeepingWidow'), height=240)
