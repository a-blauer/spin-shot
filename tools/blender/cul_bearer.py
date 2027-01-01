# The Pallbearer: the dead man who carries the dead. Nobody told him to stop. Black tails gone green, a hat with a band of crape, a coffin over his shoulder, and two more in it who would like to get out.
from bone_kit import *
M = Folk('bearer', 300, grain=1.5, seed=381); M.dye = {'skin': [0x8a9a84, 0x7a8c92, 0x98987c], 'cloth': [0x3a3440, 0x343a44, 0x403630]}
M.part('Body', (0, 112, -6)); M.part('Head', (0, 196, 16), [[0, 214, 22], [0, 190, 34]]); M.part('Ears', (0, 226, 14)); CT = CL0; CTD, CTL = sh(CL0, 0.72), sh(CL0, 1.35); SH = hexc(0xc8c0a8)
RB = [(84, -4, 35, 30, 0.10), (100, -5, 37, 32, 0.16), (118, -5, 38, 33, 0.18), (138, -6, 42, 34, 0.14), (160, -7, 48, 35, 0.06), (178, -5, 50, 33, 0), (192, 0, 42, 27, 0), (202, 6, 27, 20, 0)]
crumple(M, RB, CT, 84, 200, seed=41, r=2.8, belt=110, n=12); M.trunk(RB, k=18, col=CT, mat=CLOTH, tag='coat', lit=0.2, ends=('round', 'round')); M.sew('coat', ('coat', 'sleeve', 'crumple', 'tail__', 'lapel'), tris=(5600, 1600), soft=0.8)
# the front of it stands open over a shirt and a waistcoat
q = M.lay([(0, 196, 30), (0, 178, 34), (0, 158, 34), (0, 138, 34)], 0.6); M.strand(q, [(9, 1.6), (13, 1.8), (10, 1.8), (3, 1.4)], 'Body', SH, sec=BLOCK, n=11, mat=CLOTH, up=(0, 0, 1), rigid=True, tag='plain', bev=0.06, ends=('round', 'round'))
for s in (-1, 1):
    q = M.lay([(s * 12, 201, 20), (s * 17, 184, 34), (s * 13, 162, 36), (s * 3, 136, 36)], 1.2); M.strand(q, [(4.5, 2.2), (9.5, 2.4), (8.5, 2.4), (2.5, 1.8)], 'Body', CTL, sec=BLOCK, n=13, mat=CLOTH, up=(s * 0.2, 0, 1), rigid=True, tag='lapel_', bev=0.08, ends=('round', 'round'))
for i in range(3): c = M.lay([(0, 186 - 13 * i, 40)], 1.0)[0]; M.hull(c, (2.2, 2.2, 1.3), 'Body', hexc(0x2a241e), k=9, mat=HORN, bev=0.05, tag='stud')
for i in range(3): c = M.lay([(6, 128 - 14 * i, 40)], 1.0)[0]; M.hull(c, (3.0, 3.0, 1.6), 'Body', hexc(0xb89a50), k=10, mat=BRASS, bev=0.05, tag='stud')
# a dead flower in his buttonhole, a black bow at his neck
c = M.lay([(25, 178, 40)], 1.0)[0]; M.strand([c, c - V(1, 9, 0)], (0.7, 0.7), 'Body', hexc(0x5a6a3a), sec=ngon(5), n=3, mat=LEAF, bev=0, rigid=True, tag='flower'); [M.clump([c, c + V(math.cos(a) * 4, math.sin(a) * 4 + 1, 2.0), c + V(math.cos(a) * 7.5, math.sin(a) * 7 - 1, 1.2)], 5.5, 1.0, 'Body', hexc(0xa8505a), up=(0, 0, 1), st=3, mat=PETAL, tag='flower') for a in [i / 6 * TAU + 0.3 for i in range(6)]]; M.hull(c + V(0, 0, 2.4), 2.2, 'Body', hexc(0xd8b050), k=8, mat=PLAIN, bev=0.05, tag='flower')
for s in (-1, 1): M.strand([(0, 199, 30), (s * 9, 203, 29), (s * 15, 199, 27), (s * 9, 194, 29), (0, 198, 30)], [(2, 2.4), (2.4, 4.6), (2.2, 5.0), (2.4, 4.4), (2, 2.4)], 'Body', hexc(0x1e1a20), sec=BLOCK, n=11, mat=CLOTH, up=(0, 0, 1), rigid=True, tag='plain', bev=0.08, ends=('round', 'round'))
M.hull((0, 198.5, 31), (3.4, 3.2, 2.4), 'Body', hexc(0x2a242c), k=10, mat=CLOTH, tag='plain', bev=0.1)
# tails
for s in (-1, 1): M.strip((s * 17, 96, -36), (s * 0.06, -1, -0.10), 66, 32, 'Body', CT, (s * 0.2, 0.05, -1), n=6, wave=0.35, rag=0.16, T=2.2); M.strip((s * 34, 96, -10), (s * 0.10, -1, -0.02), 40, 30, 'Body', CTD, (s, 0.05, -0.3), n=5, wave=0.3, rag=0.20, T=2.0)
neck(M, (0, 192, 6), (0, 212, 18), 15)
p = M.head((0, 226, 26), (21, 27, 23), nose=(0.42, 0.52, 0.16), ears=(0.62, 0.10, 0.45, 0.50), eye=(0.42, 0.20, 0.155), brow=(0.40, 0.44, 1.35), jaw=(1.06, 0.14, 1.45), tusks=((0.30, 0.18), (-0.44, 0.16)), teeth=5, under=7, lid=0.52, wart=0, chin=0.18, eyecol=hexc(0xffb040), slit=False, grin=-0.10, cheek=0.8, crease=3, fold=1.4, lipcol=hexc(0x5a4a5a))
# stitches down one cheek
q = M.lay([p(-0.66, 0.30, 0.6), p(-0.72, 0.0, 0.6), p(-0.66, -0.34, 0.6)], 0.5, (-0.7, 0, 0.7)); M.strand(q, (0.6, 0.6), 'Head', hexc(0x3a2a30), sec=ngon(4), n=7, mat=PLAIN, bev=0, rigid=True, tag='line'); A_ = Axis(q, [1] * 3)
for i in range(5): o = A_.C[int((0.08 + 0.21 * i) * (A_.n - 1))]; M.strand([o + V(-2.2, 1.0, -2.0), o + V(-0.6, 0.2, 0.8), o + V(2.6, -0.8, 2.0)], (0.7, 0.7), 'Head', hexc(0x2a2024), sec=ngon(4), n=4, mat=PLAIN, bev=0, rigid=True, tag='line')
# ---- the hat: tall, dented, the crape hanging from it behind
ht = p(0, 0.72, -0.10); HT = hexc(0x2e2a30); HB = hexc(0x5a2a3a)
M.lathe([(0.01, 47), (19.5, 46.6), (22.4, 45.4), (21.4, 30), (20.2, 12), (20.6, 3.0), (30, 2.0), (36, 4.2), (36.6, 3.0), (30, -0.6), (19.0, -1.2)], ht, 'Head', lambda q, n, t: mixc(HT, hexc(0x5a5a4a), 0.35 * (math.sin(q[0] * 0.17 + q[1] * 0.11) * math.sin(q[2] * 0.15) > 0.4)), axis=(0.06, 1, -0.10), ahead=(0, 0, 1), seg=18, mat=CLOTH, tag='plain', crease=26, wav=0.03)
ring_(M, ht + V(0.5, 7.5, -0.8), (0.06, 1, -0.10), 21.0, (0.9, 5.2), 'Head', HB, mat=CLOTH, k=16, tag='plain'); M.strip(ht + V(-4, 9, -21), (-0.25, -0.75, -0.6), 44, 13, 'Head', HB, (0, 0.5, -1), n=6, wave=0.6, rag=0.12); M.strip(ht + V(5, 9, -21), (0.25, -0.8, -0.55), 34, 11, 'Head', sh(HB, 0.85), (0, 0.5, -1), n=5, wave=0.7, rag=0.14)
ffire = ht + V(13, 47, 2); candle(M, ht + V(9, 45, 4), 3.4, 9, 'Head', drips=4, fs=1.3); candle(M, ht + V(-3, 45.5, 7), 2.8, 6, 'Head', drips=4, fs=1.2); candle(M, ht + V(1, 45.5, -6), 3.0, 12, 'Head', drips=4, fs=1.3)
# ---- legs in striped trousers, boots with one sole coming off
for s in (-1, 1): M.leg(s, (19, 92, -6), (24, 50, 6), (21, 13, -8), 13.5, foot=(54, 26, 17), shoe=(LEATHER, hexc(0x2e2624)), pants=CTD); L_ = 'LegFront' if s > 0 else 'LegBack'; M.strand([(s * 24, 52, 5), (s * 22.5, 30, -2), (s * 21, 15, -8)], [(17.5, 17.0), (16.5, 16.5), (17.5, 17.5)], L_, CTD, sec=ngon(10, 80), n=9, mat=CLOTH, up=(0, 0, 1), ends=('round', 'open'), jag=0.06, bev=0.08, tag='pants', lit=0.3)
M.sew('pants', ('pants',), tris=(1600, 560))
# ---- arms: huge, out of his sleeves by half; white gloves that have seen better days
GL = hexc(0xd8d0bc)
a, e, w = M.arm(1, (50, 178, -4), (76, 138, -14), (66, 128, 40), 12.5, hand='fist', haft=(0.05, 0.50, -0.86), hs=1.35, aim=(-0.15, 0.55, 0.82), fingers=4, claws=False); M.strand([a + V(0, 4, 0), lerp(a, e, 0.5), e, lerp(e, w, 0.42)], [18.5, 18.0, 18.5, 17.5], 'ArmFront', CT, sec=ngon(10, 80), n=10, mat=CLOTH, up=(0, 0, 1), ends=('round', 'open'), jag=0.06, bev=0.08, tag='sleeve', lit=0.3); c, hx, sd, rh = M.grip
yk = V(14, 176, -2); M.strand([yk, (34, 181, -3), a], [25, 23, 18.5], 'Body', CT, sec=ngon(9, 80), n=5, mat=CLOTH, ends=('round', 'round'), tag='sleeve', lit=0.3, bev=0.1); M.strand([yk * V(-1, 1, 1), (-34, 181, -3), a * V(-1, 1, 1)], [25, 23, 18.5], 'Body', CT, sec=ngon(9, 80), n=5, mat=CLOTH, ends=('round', 'round'), tag='sleeve', lit=0.3, bev=0.1)
a2, e2, w2 = M.arm(-1, (50, 178, -4), (74, 136, -12), (72, 104, 16), 12.5, hand='paw', hs=1.35, aim=(0.05, -0.85, 0.5), curl=(-0.5, -0.1, 0.4), fingers=4, claws=False); M.strand([a2 + V(0, 4, 0), lerp(a2, e2, 0.5), e2, lerp(e2, w2, 0.46)], [18.5, 18.0, 18.5, 17.5], 'ArmBack', CT, sec=ngon(10, 80), n=10, mat=CLOTH, up=(0, 0, 1), ends=('round', 'open'), jag=0.06, bev=0.08, tag='sleeve', lit=0.3)
# ---- the coffin over his shoulder, held by one of its handles; its lid stands a little open and somebody looks out
M.hold(); M.part('Prop', tuple(float(x) for x in c), None); ax_ = unit(V(0.02, 0.42, -0.91)); nn = unit(V(0.0, 0.91, 0.42)); xx = unit(cross(nn, ax_)); C0 = c + ax_ * 62 + nn * 2 + V(6, 8, 0); W_ = lambda v: float(np.interp(v, (-92, 38, 92), (22, 36, 25))); WD = [hexc(0x6a4630), hexc(0x5a3a28), hexc(0x744e34)]; BR = hexc(0xb89040)
def box(u, v, n): return C0 + xx * u + ax_ * v + nn * n
sec_ = (-92, -30, 38, 92); D_ = 21      # the box: two long sides, a floor, two ends
for s in (-1, 1): M.loft([[box(s * W_(v), v, -D_), box(s * W_(v), v, D_), box(s * (W_(v) - 4), v, D_), box(s * (W_(v) - 4), v, -D_)] for v in sec_], 'Prop', WD[0 if s > 0 else 1], hard=[1] * 4, mat=WOOD, bev=0.06, ends=('round', 'round'), rad=[0.5] * 4, rigid=True, tag='coffin')
M.loft([[box(s_ * (W_(v) - 1), v, n_) for s_, n_ in ((1, -D_ + 3), (1, -D_ - 1.5), (-1, -D_ - 1.5), (-1, -D_ + 3))] for v in sec_], 'Prop', WD[1], hard=[1] * 4, mat=WOOD, bev=0.06, ends=('round', 'round'), rad=[0.5] * 4, rigid=True, tag='coffin')
for v in (-90, 90): board(M, box(0, v, 0), xx, nn, W_(v) * 2 - 6, D_ * 2, 4, 'Prop', WD[2], tag='coffin')
M.loft([[box(s_ * (W_(v) - 5), v, n_) for s_, n_ in ((1, -D_ + 4), (-1, -D_ + 4), (-1, -D_ + 3), (1, -D_ + 3))] for v in sec_], 'Prop', hexc(0x8a2a3a), hard=[1] * 4, mat=CLOTH, bev=0.03, ends=('round', 'round'), rad=[0.3] * 4, rigid=True, tag='plain')
lo_ = lambda u, v, n: box(u + 3.5, v, n + 5.5 + 0.10 * (v + 92) + 0.10 * (u + 30))      # the lid: three boards, askew
for i in range(3): u0, u1 = -1 + 2 * i / 3 + 0.01, -1 + 2 * (i + 1) / 3 - 0.01; M.loft([[lo_(u * (W_(v) + 2), v, D_ + n_ + (3.0 if i == 1 else 0)) for u, n_ in ((u1, 2.4), (u0, 2.4), (u0, -2.2), (u1, -2.2))] for v in sec_], 'Prop', WD[(i + 1) % 3], hard=[1] * 4, mat=WOOD, bev=0.06, ends=('round', 'round'), rad=[0.5] * 4, rigid=True, tag='coffin')
for v in (-58, 62): k = W_(v) + 2; M.strand([lo_(-k - 0.5, v, D_ - 2), lo_(-k, v, D_ + 3.4), lo_(-k * 0.35, v, D_ + 6.4), lo_(k * 0.35, v, D_ + 6.4), lo_(k, v, D_ + 3.4), lo_(k + 0.5, v, D_ - 2)], (1.4, 5.0), 'Prop', hexc(0x4a4440), sec=BLOCK, n=13, mat=IRON, up=tuple(ax_), rigid=True, tag='strap_', bev=0.06, ends=('round', 'round'))
for s in (-1, 1):
    for v in (-62, 0, 62): u = s * (W_(v) + 1); M.strand([box(u, v - 11, 2), box(u + s * 6, v - 9, 0), box(u + s * 6, v + 9, 0), box(u, v + 11, 2)], (1.7, 1.7), 'Prop', BR, sec=ngon(7), n=11, mat=BRASS, rigid=True, tag='handle', bev=0.05, ends=('round', 'round')); [M.hull(box(u, v + d, 2), (3.0, 3.0, 3.0), 'Prop', BR, k=10, mat=BRASS, bev=0.06, tag='handle') for d in (-11, 11)]
skull_(M, lo_(0, 30, D_ + 8), 11, 'Prop', look=tuple(nn), col=BR, jaw=True)
# who looks out: the top of a skull, two lights, and eight finger bones over the edge
sk_ = box(-2, 72, D_ - 3); skull_(M, sk_, 13, 'Prop', look=tuple(unit(-ax_ * 0.2 + nn * 0.35 + xx * 0.9)), col=BNT, jaw=False, eye=EMB[1])
for i in range(4): o = box(W_(30) - 2, 24 + i * 6.5, D_ + 1); M.strand([o - xx * 7 + nn * 1, o + nn * 2.8, o + xx * 5.0 + nn * 1.0, o + xx * 5.6 - nn * 6], [(1.7, 1.7), (2.1, 2.1), (1.7, 1.7), (1.3, 1.3)], 'Prop', BNT, sec=ngon(6), n=9, mat=BONE, rigid=True, tag='fingers_', ends=('round', 'round'), bev=0.06)
M.let(); M.write('Pallbearer', 300, kids={'Prop': 'ArmFront'}, tris=(8600, 2500, 2600, 1000), vox=1.05)
