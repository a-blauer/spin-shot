# The Basher: the goblins' foot soldier. A cooking pot for a helmet, a sack for a shirt, one plate of somebody else's armour, a club full of nails.
from gob_kit import *
M = Folk('basher', 150, grain=1.05, seed=11)
M.part('Body', (0, 52, -3)); M.part('Head', (0, 92, 2), [[0, 102.6, 4], [0, 88, 4]]); M.part('Ears', (0, 111, 1))
# ---- the trunk: a sack with holes for the arms, a paunch in it
M.trunk([(44, -3, 14, 12, 0.10), (52, -3, 18, 15, 0.20), (62, -2, 19.5, 16, 0.34), (72, -2, 19, 15, 0.26), (82, -1, 19.5, 13.5, 0.10), (90, 1, 17, 11, 0.0), (96, 4, 9, 8, 0.0)], k=12, col=M.st(0))
SACK = CL0; M.trunk([(41, -3, 20, 17, 0.12), (50, -3, 20, 17, 0.22), (61, -2, 21, 17.5, 0.36), (72, -2, 20.6, 16.6, 0.28), (83, -1, 21, 15, 0.12), (91, 1, 18, 12.4, 0.02), (95, 3, 12.5, 10, 0.0)], k=14, col=SACK, mat=CLOTH, ragged=3.6, fold=0.10, ends=('open', 'round'), tag='sack', lit=0.25)
ring_(M, (0, 94.5, 2.2), (0, 1, 0.12), 12.4, (2.0, 2.4), 'Body', sh(SACK, 0.9), mat=CLOTH, k=14, tag='collar', sec=ngon(6)); M.sew('sack', ('sack', 'sleeve', 'collar'))
M.strand(M.lay([(-14, 93, 9), (-9, 87, 9), (-3, 80, 9), (3, 73, 9), (9, 66, 9), (14.5, 58, 9)]), (2.7, 0.9), 'Body', hexc(0x4c3020), sec=[(10, 1, 1), (90, 0.8, 0), (170, 1, 1), (270, 0.6, 0)], n=9, mat=LEATHER, up=(0, 0.2, 1), ends=('round', 'round'), rigid=True, tag='strap', bev=0.08, lit=0.3)
M.belt(55, -3, 21.6, 18.6, 7.5, b=0.26, buckle=hexc(0x8a8478))
patch_(M, (9.5, 76, 9), 8.5, 8.5, hexc(0x7a6a3a), 0.12, (0.25, 0, 1), d=0.35)
for (x, y, z), a in (((-11, 47, 14), -0.2), ((0, 46, 17), 0.05), ((11, 47, 14), 0.25)): M.strip((x, y + 3, z), (a * 0.3, -1, 0.10), 19 if x else 24, 10, 'Body', sh(hexc(0x6e4a30), 1.0 if x else 1.15), (x * 0.03, 0.05, 1), mat=LEATHER, wave=0.4)
for (x, y, z), a in (((-10, 47, -18), -0.2), ((4, 46, -20), 0.05), ((14, 47, -16), 0.2)): M.strip((x, y + 3, z), (a * 0.3, -1, -0.12), 20, 11, 'Body', hexc(0x5e3e28), (x * 0.03, 0.05, -1), mat=LEATHER, wave=0.4)
M.strand([(0, 84, -2), (0, 94, 1), (0, 103, 3)], [12.5, 11.0, 10.0], 'Body', M.st(2), sec=SOFT7, n=5, mat=GSKIN, ends=('open', 'open'), rigid=True, tag='neck', lit=0.3)
# a plate of a dwarf's armour on one shoulder, tied on with rope
for i, (y, x, r) in enumerate(((97, 22, 11.5), (91, 27, 10.5))): M.lathe([(0.5, 4.6), (r * 0.5, 4.0), (r * 0.86, 1.6), (r, -1.6), (r * 0.93, -2.4)], (x, y, 1), 'Body', hexc((0x8c8a86, 0x7c7a78)[i]), axis=(0.72, 0.68, 0.06), ahead=(0, 0, 1), seg=9, mat=IRON, tag='plate', crease=20)
M.strand([(23, 101, 1), (27.6, 109, 1.6)], [(2.6, 2.6), (0.3, 0.3)], 'Body', hexc(0xa8a49c), sec=ngon(5), n=3, mat=IRON, ends=('open', 'point'), bev=0, rigid=True, tag='spike')
# ---- the head
p = M.head((0, 110, 6), (20.5, 18.5, 19.5), nose=(0.62, 0.36, 0.215), ears=(1.62, 0.34, 0.30, 0.46), eye=(0.43, 0.15, 0.215), brow=(0.28, 0.50, 1.12), jaw=(1.02, 0.30, 1.05), tusks=((-0.46, 0.42), (0.44, 0.30)), teeth=6, grin=0.10, lid=0.30, earskin=(0.40, 0.17))
# the pot, a size too large, its handle for a crest, a dent in it
def pot(q): return q
i0 = len(M.P); M.lathe([(0, 17.5), (10.5, 17.0), (17.6, 14.2), (20.8, 7.5), (21.4, 0.8), (22.6, -0.2), (22.8, -2.2), (21.3, -2.6), (20.4, 0.4)], (0, 119.5, 3), 'Head', hexc(0x6c6a68), axis=(0.10, 1, -0.20), ahead=(0, 0, 1), seg=14, mat=IRON, tag='pot', crease=24, wav=0.012)
M.strand([(-13.5, 133, -2), (-10, 141, -3), (4, 144.5, -4), (16, 139.5, -3), (17.6, 131.5, -1.5)], (1.5, 1.3), 'Head', hexc(0x4a4644), sec=ngon(5), n=9, mat=IRON, up=(0, 0, 1), ends=('round', 'round'), bev=0, rigid=True, tag='handle')
M.studs([(-20.6, 121.4, 7), (19.6, 125, 5)], (0, 0, 1), 1.7, 'Head', hexc(0x9a948a))
# ---- legs
R_ = hexc(0xa89468)
for s in (-1, 1): M.leg(s, (9.5, 48, -3), (14, 29, 6), (13, 9.5, -3.5), 6.9, foot=(25, 14.5, 9.5), wrap=(R_, 0.55, 3) if s > 0 else None, pad=(hexc(0x84807a), 1.15) if s < 0 else None, pants=hexc(0x5c4a3a))
# ---- arms: the club in the one, the other open, ready to grab
a, e, w = M.arm(1, (24, 90, 0), (34, 66, -7), (34, 44, 10), 5.7, hand='fist', haft=(0.10, 0.62, 0.78), hs=1.32, wrap=(R_, 0.42, 3), aim=(0, -0.62, 0.78), sleeve=(SACK, 0.42)); c, hx, sd, rh = M.grip; M.hold()
W0, W1 = hexc(0x7a5230), hexc(0x966a40); M.strand([c - hx * 13, c - hx * 2, c + hx * 14, c + hx * 34, c + hx * 47], [(2.3, 2.3), (2.4, 2.4), (3.3, 3.1), (6.4, 5.8), (5.6, 5.0)], 'ArmFront', W0, sec=ngon(7, 90, r=(1.0, 0.94, 1.04, 0.97)), n=10, mat=WOOD, up=(1, 0, 0), ends=('round', 'round'), jag=0.05, rigid=True, tag='club')
for i, (t, a_) in enumerate(((24, 0.3), (27, 2.2), (29, 4.1), (33, 1.2), (36, 3.2), (38, 5.2), (41, 0.6), (43, 2.5), (44, 4.6))):
    x = unit(cross(hx, V(0, 1, 0))); y = cross(hx, x); d = x * math.cos(a_) + y * math.sin(a_); o = c + hx * t; M.strand([o + d * 4.4, o + d * 10.6 + hx * 1.0], [(0.75, 0.75), (0.12, 0.12)], 'ArmFront', hexc(0xb4b0a8), sec=ngon(4), n=2, mat=IRON, up=tuple(hx), ends=('open', 'point'), bev=0, rigid=True, tag='nail_')
M.wrap(c - hx * 11.5, c - hx * 6.5, 0, 1, 2.3, 'ArmFront', hexc(0x5a3a24), turns=2, w=2.6, mat=LEATHER)
for t in (17, 20.5): x = unit(cross(hx, V(0, 1, 0))); y = cross(hx, x); M.strand([c + hx * t + (x * math.cos(z) + y * math.sin(z)) * (3.9 + (t - 17) * 0.18) for z in [i / 8 * TAU for i in range(8)]], (0.7, 1.4), 'ArmFront', hexc(0x5c5854), sec=BLOCK, n=9, close=True, up=lambda q, t_, o=c + hx * t: unit(q - o), mat=IRON, bev=0, rigid=True, tag='band')
M.let()
M.arm(-1, (24, 90, 0), (35, 67, -6), (37, 46, 9), 5.6, hand='paw', hs=1.30, aim=(0.05, -0.80, 0.60), curl=(-0.30, -0.25, 0.55), wrap=(sh(R_, 0.9), 0.34, 2), sleeve=(SACK, 0.36))
M.write('Basher', 150)
