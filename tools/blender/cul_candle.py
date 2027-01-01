# The Candlehead: the cult's own foot. He has poured the wax himself, and is proud of it. A robe too long for him, a cowl, a crooked knife.
from cult_kit import *
M = Folk('candle', 158, grain=1.0, seed=371); M.dye = {'skin': WAX_DYE, 'cloth': ROBE_DYE}
M.part('Body', (0, 52, -5)); M.part('Head', (0, 100, 1), [[0, 112, 4], [0, 98, 12]])
RB = [(3, -6, 27, 23, 0), (18, -6, 23.5, 20, 0.03), (36, -6, 19.5, 17, 0.08), (52, -5, 16.6, 14.2, 0.14), (60, -5, 17.6, 14.6, 0.14), (74, -4, 17.6, 14, 0.10), (88, -2, 18.0, 13, 0.02), (96, 0, 15, 11, 0), (102, 1, 9.5, 8.5, 0)]
robe(M, RB, belt=52, seed=3, n=11, tris=(4200, 1250)); cowl(M, 100, 0.5, 13.5, 12.5, h=7.5, back=27)
M.belt(53.5, -5, 18.4, 16.0, 4.0, b=0.14, col=ROPE_, mat=ROPE); M.strand(M.lay([(7, 53, 16), (8, 44, 18), (7, 34, 20), (9, 25, 22)], 1.2), [1.7, 1.5, 1.5, 2.2], 'Body', ROPE_, sec=ngon(6), n=9, mat=ROPE, rigid=True, tag='rope', ends=('round', 'round'), bev=0.05); M.strand(M.lay([(4, 53, 16), (3, 46, 18), (4.5, 39, 20)], 1.2), [1.7, 1.5, 2.2], 'Body', ROPE_, sec=ngon(6), n=7, mat=ROPE, rigid=True, tag='rope', ends=('round', 'round'), bev=0.05)
neck(M, (0, 94, 0), (0, 108, 3), 8.6)
p = waxhead(M, (0, 120, 5), (15.5, 15.5, 15.5), tall=1.18, slant=0.42, mouth=(0.56, -0.44, 0.13, 0.16), seed=4, flame=1.25)
spill(M, [(-15, 99, 6), (-8, 97, 12), (0, 96, 13), (8, 97, 12), (14, 99, 7)], n=8, r=2.5, seed=8, L=(7, 27)); spill(M, [(13, 98, -8), (5, 99, -13), (-6, 99, -13)], n=4, r=2.5, frm=(0, 0, -1), seed=9, L=(10, 24)); spill(M, [(18, 98, 4), (19, 98, -3)], n=2, r=2.4, frm=(1, 0.2, 0), seed=3, L=(8, 14))
for s in (-1, 1): M.leg(s, (7.5, 38, -6), (9.5, 22, 0), (9, 7, -6), 4.8, foot=(25, 12, 8), shoe=(LEATHER, hexc(0x4a2c24)))
a, e, w = M.arm(1, (18, 92, -1), (27, 73, -7), (30, 60, 11), 4.1, hand='fist', haft=(0.10, 0.42, 0.90), hs=1.30, aim=(0.05, -0.35, 0.93), fingers=4); bell(M, 1, a, e, w, 4.1, open_=2.5, hang=2.0); c, hx, sd, rh = M.grip; M.hold(); M.part('Prop', tuple(float(q) for q in c), None)
pole(M, c - hx * 6.5, c + hx * 5.5, 1.7, 'Prop', LEAD, mat=LEATHER, k=6, n=4); M.hull(c - hx * 8.2, 2.6, 'Prop', GOLD, k=10, mat=BRASS, bev=0.08, tag='pommel'); aa, bb, x, y, z = frame(M, c, c + hx, (0, 0.5, -0.8)); M.strand([c + hx * 6.2 - y * 6, c + hx * 6.6, c + hx * 8.5 + y * 6.5], [(1.0, 1.5), (1.3, 1.9), (0.9, 1.3)], 'Prop', GOLD, sec=BLOCK, n=7, mat=BRASS, up=tuple(hx), rigid=True, tag='guard', bev=0.1, ends=('round', 'round'))
KN = []; n_ = 15      # a blade that goes in waves, like a flame
for i in range(n_): u = i / (n_ - 1); q = c + hx * (7.5 + 33 * u) + y * 2.4 * math.sin(u * 9.5) * (1 - 0.3 * u); wd = 3.2 * (1 - u ** 3) + 0.15; KN.append([q + x * 0.9 * (1 - 0.6 * u), q - y * wd, q - x * 0.9 * (1 - 0.6 * u), q + y * wd])
M.loft(KN, 'Prop', lambda q, n, t: mixc(hexc(0xb8b4b0), hexc(0x8a8480), 0.5 * (math.sin(q[1] * 0.8) > 0.4)), hard=[1] * 4, mat=IRON, bev=0.05, ends=('open', 'point'), rad=[0.2] * n_, rigid=True, tag='blade'); M.let()
a, e, w = M.arm(-1, (18, 92, -1), (28, 74, -6), (32, 62, 11), 4.0, hand='paw', hs=1.35, aim=(0.10, -0.45, 0.88), curl=(-0.25, -0.5, 0.35), fingers=4, claws=False, fl=1.05); bell(M, -1, a, e, w, 4.0, open_=2.5, hang=2.0)
wax_whole(M, (1300, 420)); M.write('Candlehead', 158, kids={'Prop': 'ArmFront'}, tris=(7600, 2200, 2000, 760), vox=0.55)
