# The Censer Monk: fat, warm and nearly melted. He swings a smoking pot on a chain, and where the smoke lies one had better not stand.
from cult_kit import *
M = Folk('censer', 182, grain=1.1, seed=375); M.dye = {'skin': WAX_DYE, 'cloth': [0x7a3a24, 0x6a3020, 0x8a4a2c]}
M.part('Body', (0, 62, -4)); M.part('Head', (0, 116, 4), [[0, 126, 8], [0, 112, 18]])
RB = [(3, -6, 37, 33, 0), (20, -5, 36, 32, 0.08), (40, -4, 36, 31, 0.20), (58, -3, 35, 29, 0.30), (74, -3, 32.5, 26, 0.28), (90, -3, 28.5, 21, 0.18), (104, -1, 24, 16.5, 0.06), (113, 1, 17, 12.5, 0), (120, 2, 10.5, 9.4, 0)]
robe(M, RB, belt=46, seed=31, n=14, r=2.0, tris=(4600, 1350), ragged=8, fold=0.10, k=18); cowl(M, 117, 1.5, 17, 15.5, h=9, back=32)
M.belt(47, -4, 38.5, 33.5, 5, b=0.23, col=ROPE_, mat=ROPE); q = M.lay([(-9, 46, 37), (-10, 34, 38), (-9, 22, 38)], 1.4); M.strand(q, [2.1, 1.9, 2.8], 'Body', ROPE_, sec=ngon(6), n=7, mat=ROPE, rigid=True, tag='rope', ends=('round', 'round'), bev=0.05)
for i, a in enumerate((0.55, 0.82, 1.08, -0.95)): c = V(math.sin(a) * 38, 38, -4 + math.cos(a) * 33 * 1.20); d = unit(V(c[0], 0, c[2] + 4)); M.strand([c + V(0, 9, 0), c + V(0, 2, 0) + d * 1.5], (0.5, 0.5), 'Body', ROPE_, sec=ngon(4), n=2, mat=ROPE, bev=0, rigid=True, tag='strip'); candle(M, c + d * 1.6 - V(0, 14, 0), 2.6, 15, 'Body', lit=False, drips=1)      # spare candles hang from his belt
neck(M, (0, 110, 1), (0, 124, 6), 11)
p = waxhead(M, (0, 138, 9), (19, 16.5, 17.5), tall=0.98, slant=0.10, eye=(0.38, 0.16, 0.17, 0.13), mouth=(0.46, -0.36, 0.09, -0.06), strings=4, nose=(0.30, 0.20), seed=14, sag=0.14, flame=1.15, drips=14)
m = M.hr
for s in (-1, 1): M.hull(p(s * 0.66, -0.42, 0.62), (0.34 * m, 0.34 * m, 0.34 * m), 'Head', wpaint(M, None, 120, 150), k=18, jit=0.05, mat=GSKIN, tag='waxh', bev=0.1)      # jowls
spill(M, [(-20, 114, 8), (-10, 111, 16), (0, 110, 18), (10, 111, 16), (19, 114, 9)], n=9, r=3.2, seed=28, L=(10, 40)); spill(M, [(15, 114, -9), (4, 116, -16), (-8, 116, -16)], n=5, r=3.2, frm=(0, 0, -1), seed=29, L=(12, 34))
for s in (-1, 1): M.leg(s, (14, 34, -4), (16, 20, 2), (15, 8, -4), 6.5, foot=(30, 15, 9), shoe=(LEATHER, hexc(0x4a2c20)))
a, e, w = M.arm(1, (27, 108, 0), (43, 91, -4), (48, 86, 20), 5.4, hand='fist', haft=(0.0, -1.0, 0.10), hs=1.25, aim=(0.05, 0.05, 1.0), fingers=4); bell(M, 1, a, e, w, 5.4, open_=2.3, hang=3.0); c, hx, sd, rh = M.grip
a, e, w = M.arm(-1, (27, 108, 0), (44, 93, -2), (44, 84, 22), 5.4, hand='paw', hs=1.3, aim=(0.15, -0.35, 0.92), curl=(-0.3, -0.5, 0.3), fingers=4, claws=False); bell(M, -1, a, e, w, 5.4, open_=2.3, hang=3.0)
# ---- chain and pot: they hang from his fist, and swing about it (src/bone_moves.js)
M.hold(); M.part('Prop', tuple(float(q) for q in c), None); GD, GDD = hexc(0xc89038), hexc(0x8a5a24); P0 = c - V(0, 52, 0)
for i in range(10): o = c - V(0, 3.5 + 3.2 * i, 0); ring_(M, o, (1, 0, 0) if i % 2 else (0, 0, 1), 1.9, (0.55, 0.55), 'Prop', GDD, mat=BRASS, k=7, tag='chain', sec=ngon(5))
T = c - V(0, 35, 0); M.hull(T, 2.6, 'Prop', GD, k=12, mat=BRASS, bev=0.08, tag='pot')
for i in range(3): a_ = i / 3 * TAU + 0.4; d = V(math.sin(a_), 0, math.cos(a_)); M.strand([T - V(0, 1, 0), T + d * 6 - V(0, 6, 0), P0 + d * 11.8 + V(0, 2, 0)], (0.6, 0.6), 'Prop', GDD, sec=ngon(5), n=6, mat=BRASS, bev=0, rigid=True, tag='chain')
i0 = len(M.P); M.hull(P0, (9.4, 8.6, 9.4), 'Prop', hexc(0x8ad83a), k=22, jit=0.02, mat=PLAIN, bev=0, tag='coal', lit=1.0); M.glow.update(range(i0, len(M.P)))
M.lathe([(0.01, -12.6), (4.2, -12.2), (5.0, -10.6), (8.6, -8.4), (11.4, -3.4), (11.9, 1.2), (12.6, 1.6), (12.4, 2.8), (10.9, 2.8), (10.6, -2.4), (0.01, -7.0)], P0, 'Prop', GD, seg=16, mat=BRASS, tag='pot', crease=28)
for i in range(6): a_ = i / 6 * TAU; d = V(math.sin(a_), 0, math.cos(a_)); M.strand([P0 + d * 11.6 + V(0, 2.5, 0), P0 + d * 10.6 + V(0, 8.0, 0), P0 + d * 5.0 + V(0, 12.6, 0), P0 + V(0, 14.6, 0)], [(1.7, 0.9), (1.7, 0.9), (1.5, 0.9), (1.2, 0.9)], 'Prop', GD, sec=BLOCK, n=9, mat=BRASS, up=tuple(d + V(0, 0.4, 0)), rigid=True, tag='pot', bev=0.06)
M.hull(P0 + V(0, 16, 0), 2.6, 'Prop', GD, k=12, mat=BRASS, bev=0.08, tag='pot'); ring_(M, P0 + V(0, -5.5, 0), (0, 1, 0), 10.8, (0.9, 1.4), 'Prop', GDD, mat=BRASS, k=16, tag='pot'); M.let()
wax_whole(M, (1800, 560)); M.write('CenserMonk', 182, kids={'Prop': 'ArmFront'}, tris=(7800, 2200, 1900, 740), vox=0.60)
