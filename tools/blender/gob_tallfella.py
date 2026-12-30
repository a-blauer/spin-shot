# The Tall Fella: three goblins and one coat. The top one wears the hat and a moustache that is not his; the arms belong to the middle one, whose eyes look out between two buttons; the feet are the lowest one's.
from gob_kit import *
M = Folk('tallfella', 272, grain=1.15, seed=151); M.part('Body', (0, 60, -4)); M.part('Head', (0, 212, 6), [[0, 220.4, 9], [0, 204, 9]]); M.part('Ears', (0, 231, 5))
CO = CL0; Kq = 16
RI = [(18, -4, 33, 29, 0.05), (40, -4, 32, 28, 0.14), (64, -4, 29.5, 26, 0.10), (92, -4, 27.5, 24, 0.04), (120, -3, 29, 25, 0.10), (142, -3, 30, 25, 0.12), (162, -2, 28, 22, 0.03), (184, 0, 27, 19.6, 0), (200, 2, 23, 16.6, 0), (209, 4, 13.6, 12.6, 0)]
M.trunk(RI, k=Kq, col=CO, mat=CLOTH, ragged=3.4, fold=0.08, ends=('open', 'round'), tag='coat_', lit=0.2); M.sew('coat', ('coat_', 'sleeve'), tris=(4200, 1300))
M.spine = (0, 122, -3)      # he gives in the middle, where the second one's shoulders are
front = lambda y: M.lay([(0, y, 0)], far=90, d=0.0)[0]
M.strand([front(y) + V(1.4, 0, 0.5) for y in (24, 60, 100)], (0.8, 0.8), 'Body', sh(CO, 0.5), sec=ngon(4), n=8, mat=PLAIN, bev=0, rigid=True, tag='coat'); M.strand([front(y) + V(1.4, 0, 0.5) for y in (128, 160, 196)], (0.8, 0.8), 'Body', sh(CO, 0.5), sec=ngon(4), n=8, mat=PLAIN, bev=0, rigid=True, tag='coat')
for y in (44, 68, 90, 146, 168): q = front(y) + V(-4.5, 0, 1.4); M.lathe([(0, 1.0), (2.2, 1.2), (3.8, 1.6), (4.2, 0.6), (3.4, -0.6)], q, 'Body', GOLD, axis=(-0.1, 0, 1), ahead=(0, 1, 0), seg=10, mat=BRASS, tag='coat', crease=30)
for s in (-1, 1): M.shard(M.lay([(s * 14, 58, 10), (s * 26, 60, 8), (s * 26, 52, 8), (s * 14, 49, 10)], d=1.2, far=90), (s * 0.5, 0, 0.85), 1.2, 'Body', sh(CO, 0.86), mat=CLOTH, tag='coat', bev=0.4)
# the gap between two buttons, and who is in it
g = front(114); M.hull(g - V(0, 0, 4.4), (15, 10.5, 6), 'Body', hexc(0x140e0a), k=18, mat=PLAIN, bev=0, tag='coat', lit=0.2)
for s in (-1, 1): M.strand([g + V(-15 * 1.0, 0, -2), g + V(-7, s * 8.4, 1.6), g + V(4, s * 9.6, 2.0), g + V(15, 0.5, -1.6)], [(1.6, 1.6), (2.6, 2.0), (2.6, 2.0), (1.6, 1.6)], 'Body', sh(CO, 1.12), sec=H6, n=9, mat=CLOTH, up=(0, 0, 1), rigid=True, tag='coat_', ends=('round', 'round'))
M.hull(g - V(0, 0.6, 3.6), (12.6, 8.0, 5.4), 'Body', sh(M.st(1), 0.8), k=26, jit=0.04, mat=GSKIN, tag='face', bev=0.08)
for s in (-1, 1):
    e = g + V(s * 6.4, 1.6, 0.4); i0 = len(M.P); M.hull(e, (3.9, 3.7, 3.0), 'Body', hexc(0xffd24a), k=20, jit=0.03, mat=EYE, bev=0.05, tag='coat', lit=1.0); M.glow.update(range(i0, len(M.P))); M.hull(e + V(0.6, 0.2, 2.7), (1.3, 1.5, 0.6), 'Body', hexc(0x120806), k=9, mat=EYE, bev=0, tag='coat', lit=1.0); M.strand([e + V(-4.6, 2.0, 1.2), e + V(0, 3.8, 2.6), e + V(4.6, 2.6, 1.2)], [(1, 1), (1.9, 1.8), (1, 1)], 'Body', M.st(1), sec=H5, n=5, mat=GSKIN, up=(0, 1, 0.3), rigid=True, tag='face', ends=('round', 'round'), bev=0)
M.strand([g + V(0, 2.4, 1), g + V(0, -0.6, 8), g + V(0.4, -3.6, 13)], [(1.8, 1.8), (2.9, 2.7), (2.0, 1.8)], 'Body', mixc(M.st(1), M.pink, 0.3), sec=H7, n=6, mat=GSKIN, up=(0, 1, 0.4), rigid=True, tag='face', ends=('open', 'round'))
nb = front(36); M.strand([nb - V(0, 0, 3), nb + V(0.6, -1.0, 7), nb + V(1.4, -4.0, 13)], [(2.4, 2.4), (3.2, 3.0), (2.4, 2.0)], 'Body', mixc(M.st(2), M.pink, 0.35), sec=H7, n=6, mat=GSKIN, up=(0, 1, 0.4), rigid=True, tag='nose_', ends=('open', 'round'))      # the lowest one has no hole for his eyes, only for his nose
M.trunk([(196, 2, 26, 20, 0), (206, 4, 22, 17, 0), (216, 5, 17.6, 15.6, 0)], k=12, col=sh(CO, 0.86), mat=CLOTH, ends=('round', 'round'), tag='coat_', lit=0.25); [M.shard([(s * 3, 213, 20), (s * 17, 211, 14), (s * 22, 198, 16), (s * 11, 186, 23), (s * 2.4, 196, 23)], (s * 0.35, 0.2, 1), 1.4, 'Body', sh(CO, 0.80), mat=CLOTH, tag='coat', bev=0.4) for s in (-1, 1)]
M.strand([(math.sin(a) * 13.5, 213, 5 + math.cos(a) * 12.4) for a in [i / 9 * TAU for i in range(9)]], (2.8, 3.6), 'Body', hexc(0xe0d2a8), sec=H6, n=13, close=True, up=(0, 1, 0), mat=CLOTH, rigid=True, tag='coat', bev=0.08, jag=0.05); neck(M, (0, 206, 3), (0, 220, 8), 6.4)
for q in M.tag_: 
    pass
p = M.head((0, 228, 11), (18, 16.5, 17.5), nose=(0.52, 0.14, 0.24), ears=(1.50, -0.02, 0.30, 0.44), eye=(0.43, 0.18, 0.215), brow=(0.48, 0.48, 0.9), jaw=(1.0, 0.16, 1.0), tusks=((-0.44, 0.26), (0.40, 0.26)), teeth=5, grin=0.12, lid=0.24, wart=1, slit=False, look=(-0.15, 0.05))
for s in (-1, 1): M.lock([p(s * 0.02, -0.12, 1.28), p(s * 0.55, -0.24, 1.26), p(s * 1.05, 0.02, 1.02), p(s * 1.22, 0.34, 0.86)], [7.4, 7.4, 4.6, 1.6], 3.6, 'Head', hexc(0x4a3020), up=(0, 0.3, 1), ridges=2, st=7, tag='tache')
M.strand([p(1.02, -0.02, 0.92), p(1.08, 0.10, 0.2), p(0.98, 0.14, -0.4)], (0.35, 0.35), 'Head', ROPE_, sec=ngon(4), n=4, mat=ROPE, bev=0, rigid=True, tag='string'); M.strand([p(-1.02, -0.02, 0.92), p(-1.08, 0.10, 0.2), p(-0.98, 0.14, -0.4)], (0.35, 0.35), 'Head', ROPE_, sec=ngon(4), n=4, mat=ROPE, bev=0, rigid=True, tag='string')
HA = hexc(0x3a3436); h0 = p(0, 0.62, -0.10); M.lathe([(0, 25), (13, 25.4), (14.6, 24), (13.6, 12), (14.6, 0.8), (24, 1.8), (25.4, 0.6), (24, -1.0), (13.4, -1.6)], h0, 'Head', HA, axis=(0.10, 1, -0.10), seg=15, mat=CLOTH, tag='plain', crease=28); ring_(M, h0 + V(0.5, 5, -0.5), (0.10, 1, -0.10), 14.6, (1.0, 4.4), 'Head', hexc(0x8a3a30), mat=CLOTH, k=14, tag='plain'); M.clump([h0 + V(13, 4, 4), h0 + V(20, 18, 2), h0 + V(23, 34, -6)], 6.4, 1.4, 'Head', hexc(0x3e7a6a), up=(0.8, 0, 0.6), st=5, mat=FUR, under=True, tag='feather')
for s in (-1, 1): b = 'LegFront' if s > 0 else 'LegBack'; M.leg(s, (11, 52, -4), (14, 28, 3), (13, 10, -4), 7.4, foot=(30, 16, 10), toes=3, wrap=(RAG, 0.4, 2) if s < 0 else None)
for s in (-1, 1):
    b = 'ArmFront' if s > 0 else 'ArmBack'; a, e, w = M.arm(s, (27, 172, 0), (44, 134, -8), (43, 98, 14), 6.2, hand='paw' if s < 0 else 'fist', haft=(0.0, 1, 0.12), hs=1.42, aim=(0.05, -0.75, 0.66), curl=(-0.3, -0.3, 0.5))
    M.strand([a + V(0, 5, 0), lerp(a, e, 0.5) + V(s * 1.5, 0, 0), e, lerp(e, w, 0.5), lerp(e, w, 0.86)], [11.5, 11.8, 11.0, 11.4, 13.4], b, CO, sec=ngon(9), n=13, mat=CLOTH, rigid=False, ends=('round', 'open'), tag='sleeve', jag=0.05, lit=0.3); ring_(M, lerp(e, w, 0.84), unit(w - e), 13.0, (1.5, 4.6), b, sh(CO, 0.82), mat=CLOTH, k=10, tag='sleeve')
    if s > 0: c, hx, sd, rh = M.grip; M.hold(); pole(M, c - hx * 92, c + hx * 10, 2.1, b, WOODD, k=7, n=6); M.hull(c + hx * 13, (5.4, 4.8, 5.4), b, GOLD, k=15, mat=BRASS, bev=0.1, tag='knob'); M.let()
M.write('TallFella', 272, waist=122)
