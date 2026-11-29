# Inkcap (Spitter): a tall shaggy bell of a cap, faceted and scaled, its lower half gone ink-black and dripping, over a
# slim root stalk; under the rim a face gone dark with the ink running down from the cap, only the lit eyes and the teeth
# of a ragged gash showing (NOTES 102).
import sys, os, math
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from common import *

INK, INK2 = C(0x16121a), C(0x2a2230)
SCALE = mix(CAP(0.7), C(0xf0e6d0), 0.45)
reset(); parts = []

# legs and body: a slim stalk on thin root legs
for s in (-1, 1):
    P, _ = root_leg(s, [s * 12, 70, 0], (s * 13, 74, 0), (s * 16, 42, 6), (s * 15, 12, 2), [11.5, 9.5, 8], toes=3, toe_len=18)
    parts.append(P)
BODY = Part('Body', [0, 70, 0])
st = skin([(0, 70, 0), (0, 94, 2), (0, 116, 3), (0, 128, 3)], [(19, 17), (16.5, 15), (17, 15.5), (15, 14)], sub=2, name='stalk')
socks = [blob((s * 13, 72, 0), (12, 11, 12), name='hip') for s in (-1, 1)] + [blob((s * 17, 118, 3), (10, 10, 10), name='sho') for s in (-1, 1)]
body, bp = fuse([(st, lambda m, n: mix(FLESH(0.9), ROOT_D, 0.3) if m.y > 84 else ROOT)] + [(o, lambda m, n: ROOT) for o in socks], voxel=0.8, smooth=3, tris=1600, name='body')
BODY.add(body, bp); pj = projector(body)
gill_chest(BODY.add, pj, (0, 94, 15), 11, squash=(0.95, 1.6), n=5)
BODY.add(ribbon(pj, [(-9, 116, 6), (-8, 104, 8), (-7, 92, 9), (-8, 82, 8)], 2.2, lambda p: (-0.6, 0, 1), lift=0.6), lambda m, n: OOZE)
sore(BODY.add, pj, (9, 98, 8), (0.6, 0, 1), 3.4, 3)
rot_patch(BODY.add, pj, (-9, 78, -8), (-0.6, 0, -1), 6, 6)
parts.append(BODY)
for s in (-1, 1):
    P, _ = root_arm(s, [s * 14, 120, 3], (s * 18, 118, 3), (s * 27, 92, 10), (s * 29, 64, 16), [8, 6.8, 6], fingers=3, f_len=19)
    parts.append(P)

# head: the face on the stalk's top, the bell over it
EYES = [{'at': [s * 6.5, 141, 14.2], 'r': 3.4, 'out': [s * 0.3, 0.05, 0.95], 's': s} for s in (-1, 1)]
HEAD = Part('Head', [0, 128, 3], eyes=EYES)
CHIN = mix(FLESH(0.85), INK2, 0.3)
def face_paint(m, n):
    e = 128 + 3.5 * math.sin(m.x * 0.9 + 1) - 7 * max(0, math.cos(m.x * 1.3)) ** 6        # the ink's ragged lower edge, runs dribbling down
    t = max(0.0, min(1.0, (m.y - e) / 3))
    return mix(CHIN, INK2, t)
face = [(skin([(0, 122, 3), (0, 140, 4), (0, 158, 4), (0, 174, 3)], [(12.5, 12), 14, 14.5, 15], sub=2, name='neck'), face_paint),     # runs on up into the cap: no bald head under a hat
        (skin([(-12, 144.6, 11), (-6, 145.4, 14.6), (0, 145, 15.6), (6, 145.4, 14.6), (12, 144.6, 11)], [2, 2.5, 2.2, 2.5, 2], sub=2, name='brow'), face_paint)]   # one heavy ridge
fo, fp = fuse(face, voxel=0.5, smooth=2, tris=1600, name='face')
pf = projector(fo); HEAD.add(fo, fp); seat_eyes(EYES, pf, 0.42)
HEAD.add(decal(pf, (0, 132, 15.5), (0, -0.1, 1), 5.4, seg=24, rings=2, lift=0.5, squash=(1.1, 0.5), wobble=0.3, seed=6), lambda m, n: MOUTH)
for x, y, L in ((-4, 134, -1.8), (-1.2, 134.5, -3), (2.4, 134.3, -2.2), (-2.6, 129.9, 1.6), (3, 130.1, 2.1)):   # teeth: top row down, bottom row up
    h = pf.ray_cast(Vector((x, y, 40)), Vector((0, 0, -1)), 50)
    if h[0] is not None: HEAD.add(skin([tuple(h[0] - h[1] * 0.4), tuple(h[0] + h[1] * 0.8 + Vector((0, L, 0)))], [0.85, 0.1], sub=1, name='t'), lambda m, n: TOOTH, 10)
HEAD.add(ribbon(pf, [(4.6, 131, 16), (5.2, 127, 15), (5.4, 123, 13.5)], 1.3, lambda p: (0.2, 0, 1), lift=0.55, taper=True), lambda m, n: INK)      # ink running from the mouth
# the bell: tall, faceted, its brim bitten; black ink on the lower half
bell = lathe([(0, 228), (6, 226), (14, 218), (21, 204), (26, 186), (29, 170), (29, 158), (26, 151), (20, 150), (0, 158)], seg=20, name='bell')
def _ridge(v):
    a = math.atan2(v.z, v.x); k = 1 + 0.07 * (abs(math.cos(a * 5)) * 2 - 1); return Vector((v.x * k, v.y, v.z * k))
deform(bell, _ridge)
def _bite(v):
    if v.y > 156: return v
    a = math.atan2(v.z, v.x); f = 0.35 + 0.65 * min(1, abs(math.atan2(math.sin(a - math.pi / 2), math.cos(a - math.pi / 2))) / 1.2)   # calmer over the face
    k = 1 - 0.12 * f * max(0, math.sin(a * 5 + 1)); return Vector((v.x * k, v.y - f * (8 * max(0, math.sin(a * 7 + 2)) ** 2 + 3 * max(0, math.sin(a * 3))), v.z * k))
deform(bell, _bite)
bake_world(transform(bell, Matrix.Translation((0, 12, 3))))
def bell_paint(m, n):
    if n.y < -0.4: return GILL_A
    a = math.atan2(m.z - 3, m.x); e = 182 + 3 * math.sin(a * 5) + 2 * math.sin(a * 3 + 1)      # the ink's ragged upper edge
    return INK if m.y < e else (mix(INK, CAP(1), 0.5) if m.y < e + 6 else CAP(1))
HEAD.add(bell, bell_paint, 900)
pb = projector(bell)
# shaggy scales: pale flakes curling down off the upper bell
for k in range(34):
    a = k * 2.4; y = 192 + (k % 4) * 11; r = 29 - (y - 192) * 0.3
    p = Vector((math.cos(a) * r, y, math.sin(a) * r + 3)); o = Vector((math.cos(a), 0.25, math.sin(a)))
    hit = pb.ray_cast(p + o * 20, -o, 50)
    if hit[0] is None: continue
    b = hit[0] - o * 0.8
    HEAD.add(skin([tuple(b), tuple(b + o * 1.6 + Vector((0, -6, 0))), tuple(b + o * 2.6 + Vector((0, -11, 0)))], [(4.6, 1.4), (3, 1), (0.2, 0.2)], sub=1, name='scale'), lambda m, n: mix(CAP(0.8), C(0xf0e6d0), 0.3) if y > 188 else INK2, 30)
# ink drops hanging off the rim
for i, a in enumerate((0.15, 3.0, 3.9, 4.8, 5.6)):                    # none at the front: they framed the face like hair
    d = Vector((math.cos(a), 0, math.sin(a))); L = 8 + (i % 3) * 5
    h = pb.ray_cast(Vector((0, 166, 3)) + d * 70, -d, 90)                  # hung from the rim's wall itself, so none float
    if h[0] is None: continue
    t = h[0] - d * 2.2
    HEAD.add(skin([tuple(t + Vector((0, 3, 0))), tuple(t + d * 0.8 + Vector((0, -L * 0.6, 0))), tuple(t + d * 0.8 + Vector((0, -L, 0)))], [3.2, 2.5, 0.6], sub=1, name='drop'), lambda m, n: INK2, 60)
rot_patch(HEAD.add, pb, (-20, 208, -12), (-0.7, 0.3, -0.6), 6, 40)
parts.append(HEAD)

export('Inkcap', parts, out_path('Inkcap'), height=214)
