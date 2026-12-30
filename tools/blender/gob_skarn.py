# Skarn, the chief of Flingtown, who rides the wolf: broad, short in the leg, a jaw like a drawer. An iron helmet with a boar's tusks and a crest of red hair, a bear's pelt over his shoulders, a cart wheel's rim for a
# shoulder plate, a cleaver as long as his arm, hatchets on his back. And from his belt hang the pointed hats of three gnomes.
from gob_kit import *
M = Folk('skarn', 164, grain=1.05, seed=77); M.dye = {'skin': [0x5c8238], 'cloth': [0x8e2c24]}
M.part('Body', (0, 56, -3)); M.part('Head', (0, 108, 6), [[0, 113, 10], [0, 96, 12]]); M.part('Ears', (0, 128, 4))
M.trunk([(42, -3, 17, 15, 0), (52, -2, 22, 20.5, 0.10), (64, 0, 23.5, 21.5, 0.10), (78, 0, 25, 19.5, 0.04), (92, 0, 27, 17.5, 0), (103, 2, 21, 14, 0), (110, 4, 12, 10, 0)], k=14, col=M.st(1)); neck(M, (0, 100, 2), (0, 114, 6), 10.5)
# a jerkin of hide, laced over his belly, and what holds it together
VS = lambda q, n, t: hexc(0x5e3c26) if (q[0] > 0) ^ (n[2] < -0.2) else hexc(0x523420); M.trunk([(50, -2, 24.4, 22.8, 0.12), (62, 0, 25.6, 23.6, 0.12), (76, 0, 27, 21.4, 0.06), (90, 0, 29, 19.4, 0), (101, 2, 23.4, 15.8, 0), (106, 3, 17, 13, 0)], k=15, paint=VS, mat=LEATHER, ends=('open', 'open'), tag='sack', lit=0.25); M.sew('vest', ('sack', 'sleeve'))
for y in (58, 67, 76, 85): c = M.lay([(-7.5, y, 16), (7.5, y, 16)], d=0.6); M.strand([c[0], lerp(c[0], c[1], 0.5) + V(0, 0, 1.0), c[1]], (1.2, 0.9), 'Body', ROPE_, sec=ngon(4), n=4, mat=ROPE, bev=0, rigid=True, tag='lace'); [M.hull(q, 2.0, 'Body', BONE_, k=8, mat=BONE, bev=0, tag='stud') for q in c]
M.belt(51, -2, 25.5, 23.8, 8.4, b=0.12, buckle=None); skull_(M, V(0, 51, 23.5), 6.6, 'Body', look=(0, -0.05, 1)); loin(M, 50, -2, 23, 21.4, 24, cols=(CL0, sh(CL0, 0.8)), n=11, mat=CLOTH); loin(M, 51, -2, 24, 22.4, 13, cols=(hexc(0x6a4a2c), hexc(0x4e3420)), n=9)
# the hats of three gnomes
for i, (a, col, L) in enumerate(((1.05, hexc(0xc4342a), 30), (1.55, hexc(0x2f6f9a), 25), (2.1, hexc(0xd8a634), 27))):
    p = V(math.sin(a) * 27, 47, math.cos(a) * 24 - 2); o = unit(V(math.sin(a), 0, math.cos(a))); M.strand([p + V(0, 4, 0), p - V(0, 3, 0)], (0.9, 0.9), 'Body', ROPE_, sec=ngon(4), n=3, mat=ROPE, bev=0, rigid=True, tag='lace')
    M.lathe([(0.3, L), (2.2, L * 0.86), (4.6, L * 0.50), (6.8, L * 0.14), (7.8, 0), (8.6, -2.2), (6.8, -1.6)], p - V(0, 5, 0) + o * 3, 'Body', col, axis=tuple(unit(V(o[0] * 0.20, -1, o[2] * 0.20))), seg=11, mat=CLOTH, tag='bag_', crease=30)
# the pelt: rows of heavy points round his neck and over both shoulders, with the bear's claws hanging in front
BR = [hexc(0x4a3424), hexc(0x5c4230), hexc(0x382618), hexc(0x6a4c36)]
for r_, (y, w, d, L, wd, n) in enumerate(((94, 33, 21, 25, 15, 17), (103, 27, 17.5, 23, 14, 15), (110, 18, 13.5, 19, 12, 12))):
    for j in range(n):
        a = (j + 0.5 * (r_ % 2)) / n * TAU + M.rr.uniform(-0.05, 0.05); o = V(math.sin(a), 0, math.cos(a)); b = V(o[0] * w, y + 3.5 * abs(o[0]), o[2] * d + 1); k = M.rr.uniform(0.88, 1.12) * (0.82 if o[2] > 0.5 and abs(o[0]) < 0.45 else 1)
        M.clump([b - o * 3 + V(0, 5, 0), b + o * 4.5 - V(0, L * 0.40 * k, 0), b + o * 2.5 - V(0, L * k, 0)], wd, 4.6, 'Body', BR[(j * 3 + r_) % 4], up=tuple(unit(o + V(0, 0.35, 0))), st=4, under=True, tag='mane')
c = [V(math.sin(a) * 15, 104 - 9 * (0.5 + 0.5 * math.cos(a)), 3 + math.cos(a) * 17) for a in [i / 9 * TAU for i in range(9)]]; M.strand(c, (1.1, 1.1), 'Body', ROPE_, sec=ngon(5), n=16, close=True, up=(0, 1, 0), mat=ROPE, rigid=True, tag='lace', bev=0)
for a in (-0.75, -0.38, 0, 0.38, 0.75): q = V(math.sin(a) * 15.6, 103 - 9 * (0.5 + 0.5 * math.cos(a)), 4.5 + math.cos(a) * 17.6); M.strand([q, q + V(math.sin(a) * 1.5, -5, 2.0), q + V(math.sin(a) * 1.0, -11, 0.5)], [(2.2, 2.0), (1.8, 1.6), (0.2, 0.2)], 'Body', BONE_, sec=ngon(6), n=6, mat=BONE, up=(0, 0, 1), rigid=True, ends=('round', 'point'), tag='plain', bev=0)
# ---- the head
p = M.head((0, 124, 11), (21.5, 19, 21), nose=(0.62, 0.30, 0.28), ears=(1.45, 0.24, 0.40, 0.44), eye=(0.40, 0.17, 0.19), brow=(0.36, 0.60, 1.25), jaw=(1.22, 0.52, 1.16), tusks=((-0.46, 0.52), (0.46, 0.52)), teeth=7, grin=0.10, lid=0.32, wart=2, look=(0.0, 0.0))
rows = [[p(math.sin(b) * r * 1.03, y, math.cos(b) * r * 1.05 - 0.04) for b in [j / 14 * TAU for j in range(14)]] for y, r in ((0.40, 1.08), (0.62, 1.01), (0.86, 0.79), (1.06, 0.46), (1.14, 0.14))]; rows[0] = [q + V(0, (-8 if 3 < j < 11 else 0), 0) for j, q in enumerate(rows[0])]
M.loft(rows, 'Head', lambda q, n, t: sh(IRON_, 1.0 if n[1] > 0.2 else 0.86), hard=[1] * 14, mat=IRON, bev=0.10, ends=('open', 'round'), rad=[1] * 5, rigid=True, tag='cap')
M.strand([p(math.sin(b) * 1.10, 0.42, math.cos(b) * 1.12 - 0.04) for b in [(-0.5 + j / 10) * math.pi * 1.02 for j in range(11)]], (1.6, 3.6), 'Head', GOLD, sec=BLOCK, n=17, up=(0, 1, 0), mat=BRASS, rigid=True, tag='plate_', bev=0.1, ends=('round', 'round')); M.strand([p(0, 0.44, 1.10), p(0, 0.10, 1.16), p(0, -0.06, 1.18)], [(1.5, 3.6), (1.4, 3.0), (1.2, 1.4)], 'Head', GOLD, sec=BLOCK, n=5, up=(1, 0, 0), mat=BRASS, rigid=True, tag='plate_', bev=0.1, ends=('round', 'round'))
for s in (-1, 1):      # a boar's tusks on the sides of it
    b0 = p(s * 1.02, 0.62, 0.10); M.strand([b0, b0 + V(s * 10, 1, 5), b0 + V(s * 16, 10, 8), b0 + V(s * 14, 21, 6)], [(4.4, 4.4), (4.2, 4.0), (3.0, 2.8), (0.3, 0.3)], 'Head', BONE_, sec=ngon(8), n=10, mat=BONE, up=(0, 1, 0), rigid=True, ends=('open', 'point'), tag='horn', bev=0.06); ring_(M, b0 + V(s * 3, 0.2, 1.4), (s, 0.1, 0.45), 4.7, (1.0, 2.0), 'Head', GOLD, mat=BRASS, k=9, sec=BLOCK)
for i in range(8):     # the crest
    t = i / 7; a = mix_ = -0.55 + 2.35 * t; q = p(0, 0.10 + 1.06 * math.cos(a) * 1.0, -0.05 + 1.10 * -math.sin(a) + 0.0); o = unit(q - p(0, 0.05, -0.02)); L = (13, 19, 24, 26, 26, 23, 19, 14)[i]
    for s in (-1, 1): M.clump([q + V(s * 1.6, 0, 0), q + o * L * 0.6 + V(s * 3.4, 0, -3), q + o * L * 0.86 + V(s * 2.0, 0, -11)], 10, 3.6, 'Head', hexc(0xb82c22) if (i + (s > 0)) % 2 else hexc(0x8e1e1a), up=(s, 0, 0), st=4, under=True, mat=FUR, tag='plain')
M.strand([p(-0.72, 0.36, 0.80), p(-0.60, 0.02, 0.92), p(-0.62, -0.30, 0.86)], [(0.8, 0.8), (1.3, 1.1), (0.6, 0.6)], 'Head', hexc(0x9ab06a), sec=ngon(5), n=5, mat=PLAIN, up=(-0.6, 0, 0.8), rigid=True, ends=('round', 'round'), tag='plain', bev=0)
# ---- legs: thick, in boots with fur at the top and iron on the toes
for s in (-1, 1):
    r_ = 'LegFront' if s > 0 else 'LegBack'; M.leg(s, (11, 47, -3), (18, 28, 8), (16, 10, -3), 8.0, foot=(29, 16, 12), shoe=(LEATHER, hexc(0x432e20)), pants=hexc(0x4e4438)); X = V(s * 16, 17, -3)
    for i in range(9): a = i / 9 * TAU; o = V(math.sin(a), 0, math.cos(a)); M.clump([X + o * 8 + V(0, 5, 0), X + o * 11 + V(0, -1, 0), X + o * 10 + V(0, -8, 0)], 9, 3.4, r_, BR[i % 4], up=tuple(unit(o + V(0, 0.3, 0))), st=4, under=True, tag='fur')
    M.hull(V(s * 17.5, 5.5, 14), (7.6, 6.2, 7), r_, IRON_, k=14, mat=IRON, tag='plate_', bev=0.12)
# ---- the cleaver, in his left hand
a, e, w = M.arm(1, (28, 95, 0), (42, 72, -6), (42, 50, 12), 7.6, hand='fist', haft=(0.02, 0.22, 0.97), hs=1.45, aim=(0, -0.95, 0.20), wrap=(hexc(0x4a3424), 0.52, 4)); c, hx, sd, rh = M.grip; M.hold()
pole(M, c - hx * 20, c + hx * 26, 3.0, 'ArmFront', WOOD_, r1=2.8, k=7, n=5, jag=0.04); ring_(M, c - hx * 20, hx, 4.0, (1.6, 2.2), 'ArmFront', IRON_, k=8); ring_(M, c + hx * 25, hx, 4.0, (1.6, 2.6), 'ArmFront', GOLD, mat=BRASS, k=8); blade(M, c + hx * 26, c + hx * 88, 27, 2.6, 'ArmFront', curve=0.05, up=(0, 1, 0), prof=(0.62, 0.92, 1.08, 1.12, 0.62))
M.wrap(c - hx * 14, c + hx * 10, 0, 1, 3.4, 'ArmFront', hexc(0x7a2a22), turns=6, w=3.4, mat=CLOTH); M.strip(c - hx * 20, (0.1, -1, 0.1), 18, 7, 'ArmFront', CL0, (1, 0, 0), mat=CLOTH, wave=0.6); M.let()
# ---- the other hand is free: for the reins, the horn, a hatchet
M.arm(-1, (28, 95, 0), (42, 73, -4), (41, 53, 13), 7.4, hand='fist', haft=(1, 0.05, 0.2), hs=1.4, aim=(0, -0.45, 0.9), wrap=(hexc(0x4a3424), 0.52, 4))
# the shoulder plate: iron, three spikes, on straps
c0 = V(30, 101, 0); M.lathe([(0.2, 11), (7, 9.8), (13, 5.4), (15.6, -0.6), (15.9, -2.4), (14, -2.0)], c0, 'Body', lambda q, n, t: sh(IRON_, 1.0 if n[1] > 0.3 else 0.88), axis=(0.62, 0.78, 0.0), seg=12, mat=IRON, tag='plate_', crease=24)
for a in (-0.9, 0.0, 0.9): q = c0 + V(6.4 + 1.0 * math.cos(a), 6.4 - 2.4 * abs(a), math.sin(a) * 9.5); M.strand([q, q + unit(V(0.66, 0.70, 0.35 * a)) * 15], [(3.4, 3.4), (0.3, 0.3)], 'Body', IRONL, sec=ngon(6), n=4, mat=IRON, up=(0, 0, 1), rigid=True, ends=('open', 'point'), tag='plate_', bev=0)
# hatchets on his back, crossed in a loop of leather
for s in (-1, 1):
    a_, b_ = V(s * 17, 66, -25), V(-s * 13, 122, -29); h = unit(b_ - a_); pole(M, a_, b_, 1.9, 'Body', WOOD_, r1=1.8, k=6, n=5, jag=0.04); q = b_ - h * 7; o = unit(cross(h, V(0, 0, 1))) * s; M.loft([[q + h * x + V(0, 0, z) + o * y for x, z in ((-w_, -t_), (w_, -t_), (w_, t_), (-w_, t_))] for y, w_, t_ in ((-3.4, 3.4, 2.4), (2, 3.6, 2.4), (8, 5.6, 1.6), (13.5, 8.4, 0.3))], 'Body', IRONL, hard=[1] * 4, mat=IRON, bev=0.08, ends=('round', 'round'), rad=[1] * 4, rigid=True, tag='plate_')
M.strand([(-27, 92, -8), (-10, 84, -22.5), (10, 78, -23.5), (26, 66, -12)], (1.4, 4.4), 'Body', LEAD, sec=BLOCK, n=9, up=(0, 0.2, -1), mat=LEATHER, rigid=True, tag='girth', bev=0)
M.write('Skarn', 164, tris=(15000, 4800, 2200, 850), vox=0.62)
