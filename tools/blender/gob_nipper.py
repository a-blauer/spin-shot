# The Nipper: the smallest and the most of them. All mouth and ears, a rag round his middle, a stolen table fork as long as he is.
from gob_kit import *
M = Folk('nipper', 96, grain=0.8, seed=21)
M.part('Body', (0, 31, -2)); M.part('Head', (0, 54, 2), [[0, 61.4, 2], [0, 48, 2]]); M.part('Ears', (0, 70, 0))
TR = [(25, -2, 8, 7, 0.1), (31, -2, 10.6, 9, 0.30), (38, -1.5, 11, 9.2, 0.42), (45, -1, 10.6, 8, 0.18), (51, 0, 8.6, 6.4, 0), (55, 1, 5, 4.5, 0)]; M.trunk(TR, k=11, col=M.st(3), paint=lambda q, n, t: mixc(M.st(0), M.pale, 0.55 * max(0.0, n[2])))
M.strand([(-4.4, 44, 8.6), (-2, 40, 11.2), (1.2, 41, 11.4)], (0.5, 0.5), 'Body', M.pink, sec=ngon(4), n=4, bev=0, rigid=True, tag='scar'); flesh(M, TR, 45.5, 36, fat=0.30, ribs=2, pec=0.6)
M.belt(29, -2, 11.6, 10.4, 3.4, b=0.26, col=ROPE_, mat=ROPE, k=11); M.hull((5, 29, 11.6), (2.4, 2.2, 1.8), 'Body', ROPE_, k=9, mat=ROPE, bev=0.08, tag='knot'); loin(M, 29.5, -2, 11.0, 9.8, 13, cols=(CL0, sh(CL0, 0.8)), n=6, mat=CLOTH); neck(M, (0, 50, 0), (0, 58, 2), 5)
p = M.head((0, 69, 4), (19.5, 16.5, 17.0), nose=(0.40, 0.18, 0.17), ears=(1.95, 0.22, 0.32, 0.50), eye=(0.44, 0.26, 0.25), brow=(0.42, 0.60, 0.9), jaw=(1.10, 0.75, 0.95), tusks=((-0.60, 0.26), (-0.22, 0.20), (0.24, 0.22), (0.58, 0.28)), teeth=9, grin=0.16, lid=0.12, wart=2, notch=1.4, slit=False, earskin=(0.62, 0.15))
M.tuft(p(0, 0.96, -0.1), [(-0.5, 1, 0.1), (0.1, 1, 0.2), (0.6, 1, -0.1), (0, 0.9, -0.7)], 11, 4.2, 'Head', hexc(0x3a2620), bend=(0.3, -0.2, -0.3))
for s in (-1, 1): M.leg(s, (6, 29, -2), (9.4, 18, 5), (8.4, 6, -2), 4.2, foot=(21, 11.5, 6.4), toes=3, turn=0.34, wrap=(RAG, 0.5, 2) if s < 0 else None)
a, e, w = M.arm(1, (12, 49, 0), (19, 36, -3), (20, 25, 8), 3.3, hand='fist', haft=(0.04, 0.55, 0.83), hs=1.55, aim=(0, -0.55, 0.83)); c, hx, sd, rh = M.grip; M.hold()
i0 = pole(M, c - hx * 22, c + hx * 21, 1.5, 'ArmFront', IRONL, mat=IRON, r1=1.2, k=6); M.hull(c - hx * 23, (3.2, 2.6, 1.2), 'ArmFront', IRONL, k=9, mat=IRON, bev=0.1, tag='end'); x = V(1, 0, 0); f0 = c + hx * 21; M.hull(f0 + hx * 2.5, (5.4, 3.4, 1.4), 'ArmFront', IRONL, axes=(x, hx, cross(x, hx)), k=12, mat=IRON, bev=0.08, tag='fork', sq=0.8)
for i in range(4): u = (i - 1.5) / 1.5; M.strand([f0 + x * u * 4.4 + hx * 3, f0 + x * u * 5.0 + hx * 11, f0 + x * u * 4.4 + hx * 21 + cross(hx, x) * -1.6], [(0.95, 0.7), (0.85, 0.65), (0.12, 0.12)], 'ArmFront', sh(IRONL, 1.08), sec=ngon(4, 45), n=4, mat=IRON, up=(0, 0, 1), bev=0, rigid=True, ends=('open', 'point'), tag='tine')
M.let(); M.arm(-1, (12, 49, 0), (20, 38, -2), (22, 27, 7), 3.2, hand='paw', hs=1.5, aim=(0.1, -0.6, 0.8), curl=(-0.3, -0.3, 0.5)); M.write('Nipper', 96)
