# The Drift Queen (boss, swarm; resculpted, NOTES 365): a vast floating bell, ribbed and scalloped like a jellyfish turned to
# mushroom, a crown of tall caps on top; through the front of the bell a face has pushed, broad and heavy-browed, its mouth
# a wide torn grin. Lit buds crowd the underside round a second, hidden maw on a thick stalk; frilled oral arms and a
# curtain of long beaded stingers trail below.
import sys, os, math, random
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from crack import *
from bkit import _obj
reset(); parts = []; rg = random.Random(15)
CP = bark(CAP(0.98), mix(CAP(0.5), C(0x2a0e0c), 0.5), mix(CAP(1), FLESH(0.8), 0.28), f=(0.04, 0.03, 0.04), seed=291); PAL = bark(mix(FLESH(0.88), C(0xa87a68), 0.22), mix(FLESH(0.45), C(0x4a2c28), 0.55), FLESH(1.03), f=(0.06, 0.03, 0.06), seed=292); STG = mix(FLESH(0.95), GLOW(0.25), 0.4)
TAIL = Part('Tail', [0, 70, 0]); K = Clay(1.2)
for i in range(6):                                                        # the frilled arms
    a = 0.52 + i * 1.0472; c, s = math.cos(a), math.sin(a); L = 82 + (i * 31) % 24; w = 8 * math.sin(i * 1.9)
    for q in range(7): t = q / 6; r = 15 + 9 * t; K.egg((c * r + w * t * t, 88 - L * t, s * r - w * t * t), (9.5 - 6 * t + (2.4 if q % 2 else 0), 9, 9.5 - 6 * t + (0 if q % 2 else 2.4)), PAL, k=4)
o, p = K.build(1500, 'arms'); TAIL.add(o, p)
for i in range(22):                                                       # the stingers: long threads strung with lit beads
    a = i * 0.2856; r = 58 + 7 * (i % 2); L = 60 + (i * 23) % 58; w = 7 * math.sin(i * 2.3); c, s = math.cos(a), math.sin(a); pts = [(c * r, 104, s * r), (c * (r + 4), 104 - L * 0.4, s * (r + 4)), (c * (r - 1) + w, 104 - L * 0.75, s * (r - 1) - w), (c * (r + 6) + w, 104 - L, s * (r + 6))]
    TAIL.add(skin(pts, [2.3, 1.6, 1.2, 0.4], sub=1, name='sting'), flat(STG), 34); SP = spline(pts, 4)
    for q in (4, 7, 10): b0 = SP[q]; TAIL.add(blob(tuple(b0), (2.9 - q * 0.14,) * 3, seg=6, name='bead'), flat(GLOW(1)), 14)
parts.append(TAIL)
BODY = Part('Body', [0, 110, 0]); NL = 16
def bell_r(y): t = max(0.0, min(1.0, (212 - y) / 102)); return 88 * math.sin(min(1.0, t * 1.02) * math.pi / 2) ** 0.72
prof = [(0, 214)] + [(bell_r(y), y) for y in (209, 201, 190, 177, 163, 149, 136, 124, 114)] + [(86, 106), (81, 103), (74, 108), (58, 114), (30, 118), (0, 119)]; bell = lathe(prof, seg=96, name='bell')
def scal(v):
    if v.z > 50 and abs(v.x) < 46 and 116 < v.y < 186: v = Vector((v.x, v.y, 50))                                                  # flat behind the face, or it would show in the mouth
    a = math.atan2(v.z, v.x); r = math.hypot(v.x, v.z); k = max(0, min(1, (r - 20) / 60)); low = max(0, min(1, (150 - v.y) / 46)); rib = abs(math.sin(a * NL / 2)); return Vector((v.x * (1 + 0.07 * (rib - 0.5) * k), v.y - 12 * (rib ** 0.7) * low * (1 if v.y < 122 and r > 70 else 0.35), v.z * (1 + 0.07 * (rib - 0.5) * k)))
deform(bell, scal)
def bellp(m, n):
    r = math.hypot(m.x, m.z); a = math.atan2(m.z, m.x)
    if n.y < -0.25 and m.y < 124: return PAL(m, n)
    seam = 1 - min(1, abs(math.sin(a * NL / 2)) * 3.4); p = mix(CP(m, n), C(0x2a0e0c), 0.55 * seam * min(1, r / 40)); return mix(p, mix(FLESH(0.95), CAP(0.4), 0.3), 0.75) if m.y < 116 and r > 70 else p
K = Clay(1.5); K.egg((0, 156, 56), (50, 36, 27), CP, k=0, e=2.2); FM = bark(mix(CAP(0.85), FLESH(0.5), 0.2), mix(CAP(0.4), C(0x240c0c), 0.6), mix(CAP(0.9), FLESH(0.8), 0.45), f=(0.07, 0.05, 0.07), seed=293)
K = Clay(1.35); K.egg((0, 158, 52), (52, 37, 32), FM, k=0, e=2.2)
K.limb([(-49, 184, 60), (-27, 181, 80), (0, 170, 86), (27, 181, 80), (49, 184, 60)], [6, 11, 9, 11, 6], FM, k=5); K.egg((0, 157, 84), (7, 8, 7), FM, k=5)
for s in (-1, 1): K.egg((s * 22, 166, 87), (11.5, 8.6, 11), flat(C(0x1a0a0a)), k=2.5, cut=True); K.egg((s * 34, 146, 70), (14, 11, 12), FM, k=6)
K.limb([(-40, 146, 72), (-24, 134, 82), (0, 130, 87), (24, 134, 82), (40, 146, 72)], [5, 9.4, 10.4, 9.4, 5], flat(MOUTH), k=1.5, cut=True); K.limb([(-45, 142, 62), (-26, 124, 76), (0, 118, 80), (26, 124, 76), (45, 142, 62)], [6, 8.4, 8.6, 8.4, 6], FM, k=4)
BODY.add(bell, bellp, 2700); pj = projector(bell); f, fp = K.build(2300, 'face'); BODY.add(f, fp); pf = projector(f)
BODY.eyes = [{'at': [s * 21, 166, 80.5], 'r': 9.4, 's': s, 'out': [s * 0.22, -0.04, 0.97]} for s in (-1, 1)]
for i in range(15): t = i / 14 * 2 - 1; x = 37 * t; yb = 131.5 + 13 * abs(t) ** 1.6; z = 90 - 20 * abs(t) ** 1.7; L = 13 - 5 * abs(t) + (i % 2) * 3; BODY.add(skin([(x, yb + 8.4, z - 5), (x, yb + 8 - L * 0.45, z - 1), (x * 0.98, yb + 8.6 - L, z - 2)], [2.6, 1.9, 0.15], sub=1, name='t'), flat(C(0xe0d0ac)), 24); (i % 2 == 0) and BODY.add(skin([(x * 0.95, yb - 8.4, z - 6), (x * 0.95, yb - 8 + L * 0.5, z - 2), (x * 0.95, yb - 8 + L * 0.8, z - 2)], [2.4, 1.6, 0.15], sub=1, name='t'), flat(C(0xd2c096)), 22)
for x, z, h, r in ((0, -2, 52, 17), (-20, 4, 38, 13), (21, 2, 41, 14), (-9, -20, 36, 12), (13, -21, 32, 11), (-33, -10, 24, 9.4), (35, -12, 26, 10), (2, 18, 24, 9)):
    q = pj.ray_cast(Vector((x, 260, z)), Vector((0, -1, 0)), 120)[0]; u = (x * 0.018, 1, z * 0.016 - 0.02); st, cp = mushroom(tuple(q - Vector((0, 3, 0))), u, h, r); BODY.add(st, flat(FLESH(0.95)), 90); BODY.add(cp, lambda m, n: CAP(1) if n.y > -0.1 else GILL_B, 190); pc = projector(cp); uu = Vector(u).normalized(); tp = q + uu * (h + r * 0.6)
    for a in (0.4, 2.5, 4.4): hh = pc.ray_cast(tp + Vector((math.cos(a) * r * 0.55, 20, math.sin(a) * r * 0.55)), Vector((0, -1, 0)), 60); (hh[0] is not None) and BODY.add(decal(pc, hh[0], hh[1], r * 0.2, seg=9, rings=1, lift=0.4), flat(GLOW(1)))
for i in range(26): a = i * 2.39996; r = 34 + 36 * ((i * 7) % 13) / 13; h = pj.ray_cast(Vector((math.cos(a) * r, 40, math.sin(a) * r)), Vector((0, 1, 0)), 120); q = 4.4 + (i % 4) * 1.6; (h[0] is not None) and BODY.add(blob(tuple(h[0] - Vector((0, q * 0.6, 0))), (q, q * 1.3, q), seg=8, name='bud'), flat(GLOW(1)) if i % 2 else PAL, 34)
rot_patch(BODY.add, pj, (-40, 190, -40), (-0.5, 0.8, -0.5), 14, 4); rot_patch(BODY.add, pj, (70, 150, -20), (0.9, 0.3, -0.3), 11, 8); sore(BODY.add, pj, (-76, 146, 6), (-1, 0.3, 0), 7, 5); parts.append(BODY)
HEAD = Part('Head', [0, 86, 12]); K = Clay(1.1); K.limb([(0, 118, 2), (0, 100, 6), (0, 84, 12)], [21, 15, 17], PAL, k=0); o, p = K.build(420, 'stalk'); HEAD.add(o, p)
maw(HEAD, (0, 68, 26), (0, -0.3, 1), 23, 3, (C(0x9a4a44), C(0x2a0c0e)), PAL, PAL, seed=0.3, tris=1300, voxel=1.05, n0=14, thick=0.26); parts.append(HEAD)
export('B_DriftQueen', parts, out_path('B_DriftQueen'), height=190)
