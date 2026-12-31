# The Slinger: long and thin, a hood with holes for his ears, a bag of stones, a sling that never stops going round.
from gob_kit import *
M = Folk('slinger', 146, grain=0.95, seed=31)
M.part('Body', (0, 60, -3)); M.part('Head', (0, 98, 4), [[0, 106.4, 5], [0, 92, 5]]); M.part('Ears', (0, 116, 3))
M.trunk([(52, -3, 11.5, 9.5, 0), (62, -3, 13.4, 10.5, 0.08), (74, -2, 13.6, 10.4, 0.05), (86, -1, 15.6, 11, 0), (94, 1, 14.4, 9.6, 0), (100, 3, 8, 7, 0)], k=12, col=M.st(1))
SR = [(40, -3, 19, 16, 0.05), (50, -3, 16.4, 14, 0.08), (59, -3, 14.4, 11.9, 0.10), (66, -2.5, 15.8, 12.8, 0.10), (76, -2, 15.6, 12.4, 0.08), (86, -1, 17, 12.4, 0), (94, 1, 16, 11.2, 0), (99, 3, 11, 9.4, 0)]; crumple(M, SR, CL0, 40, 99, seed=7, r=1.35, belt=59, n=10); M.trunk(SR, k=18, col=CL0, mat=CLOTH, ragged=4.5, fold=0.12, ends=('open', 'round'), tag='sack', lit=0.25); M.sew('sack', ('sack', 'sleeve', 'crumple'), tris=(3400, 1000))
M.belt(60, -3, 15.8, 13.2, 5.6, b=0.12, buckle=IRONL, col=LEAD); M.belt(55, -3, 16.4, 13.8, 2.6, b=0.12, col=ROPE_, mat=ROPE)
M.strand(M.lay([(13, 99, 4), (9, 90, 4), (3, 80, 4), (-4, 70, 4), (-10, 62, 4)], d=1.6), (2.8, 1.4), 'Body', LEA, sec=[(10, 1, 1), (90, 0.8, 0), (170, 1, 1), (270, 0.6, 0)], n=9, mat=LEATHER, ends=('round', 'round'), rigid=True, tag='strap', bev=0.08, lit=0.3)
M.hull((-17, 52, 3), (8.6, 10, 8), 'Body', LEA, k=18, mat=LEATHER, bev=0.08, tag='pouch'); ring_(M, (-17, 60, 3), (0, 1, 0), 7.4, (1.0, 1.5), 'Body', ROPE_, mat=ROPE, k=10)
for i, (x, y, z) in enumerate(((-20, 62.5, 5), (-14, 62.8, 6), (-17, 63.4, -1), (-16, 65.6, 3))): M.hull((x, y, z), (3.7, 3.1, 3.5), 'Body', hexc((0x8a7e70, 0x766c60, 0x9a8e7c)[i % 3]), k=11, mat=STONE, bev=0.10, tag='rock')
# the hood: a cape on his shoulders, a cowl over his head with a point that falls behind
CR = [(80, 1, 25.5, 18.5, 0.05), (86, 1, 24.6, 17.8, 0.05), (92, 1, 21.0, 16.0, 0.04), (98, 1, 15.8, 13.6, 0), (104, 2, 12.6, 12, 0)]; crumple(M, CR, sh(CL0, 0.80), 80, 104, seed=9, r=1.5, belt=None, n=13, arms=False, tag='cape'); M.trunk(CR, k=22, col=sh(CL0, 0.80), mat=CLOTH, ragged=2.6, fold=0.10, ends=('open', 'round'), tag='cape', lit=0.25); neck(M, (0, 92, 1), (0, 104, 4), 7)
p = M.head((0, 113, 7), (16.5, 17.0, 17.5), nose=(0.78, 0.30, 0.18), ears=(1.85, 0.42, 0.34, 0.40), eye=(0.42, 0.16, 0.20), brow=(0.26, 0.44, 0.95), jaw=(0.92, 0.18, 0.9), tusks=((-0.36, 0.26),), teeth=5, grin=-0.04, lid=0.42, wart=2)
hood_(M, p, sh(CL0, 0.86)); M.sew('cowl', ('cape', 'hood'), tris=(4200, 1200))
for s in (-1, 1): M.leg(s, (7.5, 55, -3), (11, 33, 6), (10, 9, -3.5), 5.2, foot=(27, 11.5, 8), toes=3, wrap=(RAG, 0.7, 4) if s < 0 else (sh(RAG, 0.85), 0.4, 2))
a, e, w = M.arm(1, (18, 93, 1), (28, 72, -5), (29, 50, 8), 4.4, hand='fist', haft=(0.05, -0.5, 0.86), hs=1.4, aim=(0, -0.7, 0.7), wrap=(RAG, 0.45, 3), sleeve=(CL0, 0.55)); c, hx, sd, rh = M.grip; M.hold()
s0 = c - hx * 1; s1 = c + V(3, -31, 15); M.strand([s0, lerp(s0, s1, 0.5) + V(2.6, 0, 1.2), s1 + V(3.4, 2, 0)], (0.75, 0.75), 'ArmFront', LEAD, sec=ngon(4), n=5, mat=LEATHER, bev=0, rigid=True, ends=('open', 'open'), tag='cord'); M.strand([s0, lerp(s0, s1, 0.5) - V(2.6, 0, 1.2), s1 - V(3.4, -2, 0)], (0.75, 0.75), 'ArmFront', LEAD, sec=ngon(4), n=5, mat=LEATHER, bev=0, rigid=True, ends=('open', 'open'), tag='cord')
M.hull(s1 - V(0, 1.6, 0), (5.2, 2.6, 4.0), 'ArmFront', LEA, k=13, mat=LEATHER, bev=0.09, tag='cup'); M.hull(s1 + V(0, 0.8, 0), (4.0, 3.6, 3.8), 'ArmFront', hexc(0x8a7e70), k=12, mat=STONE, bev=0.10, tag='rock'); M.let()
M.arm(-1, (18, 93, 1), (27, 74, -6), (30, 54, 7), 4.3, hand='paw', hs=1.35, aim=(0.05, -0.8, 0.6), curl=(-0.3, -0.25, 0.55), sleeve=(CL0, 0.50)); M.write('Slinger', 146)
