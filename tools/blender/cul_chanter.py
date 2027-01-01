# The Chanter: he has the book, so he stands at the back and reads from it. What falls gets up again as long as he goes on. On his head a whole ring of lights, and the wax of years down his back.
from cult_kit import *
M = Folk('chanter', 196, grain=1.05, seed=373); M.dye = {'skin': WAX_DYE, 'cloth': [0x5c2050, 0x6a1e3c, 0x4a2460]}
M.part('Body', (0, 70, -6)); M.part('Head', (0, 128, 5), [[0, 140, 8], [0, 126, 16]])
RB = [(3, -8, 33, 28, 0), (24, -8, 27, 23, 0.02), (48, -7, 21.5, 18, 0.05), (70, -6, 17.0, 14.2, 0.08), (80, -5, 17.8, 14.6, 0.08), (96, -3, 18.2, 13.8, 0.05), (112, 0, 18.8, 13, 0), (122, 3, 15.5, 11, 0), (129, 5, 9.6, 8.4, 0)]
robe(M, RB, belt=70, seed=21, n=13, tris=(4600, 1350), ragged=9); cowl(M, 126, 3.5, 14.2, 13, h=8, back=36)
GD, GDD = hexc(0xd8a038), hexc(0xa87424)
for i, (y, k) in enumerate(((72, 19.0), (67, 19.4))): M.belt(y, -6, k, k - 2.6, 3.4, b=0.08, col=(GDD, LEAD)[i], mat=(CLOTH, LEATHER)[i])
# a stole with a flame on each end
for s in (-1, 1):
    q = M.lay([(s * 9, 121, 12), (s * 10, 106, 14), (s * 10, 90, 15), (s * 10.5, 74, 16), (s * 12, 56, 20), (s * 13, 40, 24)], 1.4); M.strand(q, [(5.2, 0.7), (5.4, 0.7), (5.4, 0.7), (5.4, 0.7), (6.0, 0.7), (6.4, 0.7)], 'Body', hexc(0xd8b878), sec=BLOCK, n=17, mat=CLOTH, up=(0, 0, 1), rigid=True, tag='plain', bev=0.05, ends=('round', 'round')); e = q[-1]
    for a_, z_ in ((0.0, 9.5), (0.42, 6.5), (-0.42, 6.5)): M.shard([e + V(math.sin(a_) * u * z_ + w_ * math.cos(a_), math.cos(a_) * u * z_ + 1 - w_ * math.sin(a_), 1.5) for u, w_ in ((0, 1.4), (0.45, 2.0), (1, 0), (0.45, -2.0), (0, -1.4))], (0, 0, 1), 0.4, 'Body', hexc(0x9a2a24), bev=0, mat=CLOTH, tag='plain')
    for i in range(4): M.strand([e + V((i - 1.5) * 3, -0.5, 0), e + V((i - 1.5) * 3.3, -6.5, 0.5)], [(0.9, 0.9), (1.1, 1.1)], 'Body', GD, sec=ngon(5), n=2, mat=ROPE, bev=0, rigid=True, tag='fringe', ends=('round', 'round'))
neck(M, (0, 120, 3), (0, 136, 8), 8.6)
p = waxhead(M, (0, 149, 11), (14.8, 17.0, 15.5), tall=1.05, slant=-0.30, eye=(0.40, 0.18, 0.21, 0.15), mouth=(0.27, -0.50, 0.25, 0.0), strings=0, round_=True, nose=(0.34, 0.20), seed=9, wick=False, drips=13)
# ---- the crown: a brass hoop with six lights, wax hanging off it like icicles
m = M.hr; cc = p(0, 0.98, 0); Rr = 19.5; ring_(M, cc, (0, 1, 0.06), Rr, (1.3, 2.6), 'Head', GD, mat=BRASS, k=20, tag='crown')
for i in range(3): a = i / 3 * math.pi + 0.35; d = V(math.cos(a), 0, math.sin(a)); M.strand([cc - d * Rr, cc + V(0, 2.4, 0), cc + d * Rr], (1.0, 1.3), 'Head', GDD, sec=BLOCK, n=7, mat=BRASS, rigid=True, tag='crown', bev=0.05)
for i in range(6):
    a = i / 6 * TAU + 0.26; d = V(math.sin(a), 0, math.cos(a)); b = cc + d * Rr + V(0, 2.0, 0); M.lathe([(0.01, 1.6), (4.0, 1.4), (4.8, 2.2), (4.4, 0.4), (2.0, -1.0), (0.01, -1.2)], b - V(0, 1, 0), 'Head', GD, seg=9, mat=BRASS, tag='crown', crease=30); candle(M, b + V(0, 0.4, 0), 2.7, 9.5 + 3.5 * ((i * 7) % 3) / 2, 'Head', drips=3, fs=1.2, drool=0.8)
    for j in range(3): a2 = a + (j - 1) * 0.16; d2 = V(math.sin(a2), 0, math.cos(a2)); o = cc + d2 * (Rr + 0.4); l = 5 + 7 * M.rr.random(); M.strand([o, o - V(0, l * 0.5, 0), o - V(0, l, 0)], [(1.2, 1.1), (0.8, 0.8), (1.1, 1.1)], 'Head', WAX, sec=ngon(6), n=5, mat=PLAIN, rigid=True, ends=('round', 'round'), tag='wax', bev=0.06, lit=0.4)
spill(M, [(-15, 124, 8), (-8, 122, 15), (0, 121, 16), (8, 122, 15), (14, 124, 9)], n=6, r=2.6, seed=18, L=(6, 20)); spill(M, [(13, 124, -8), (5, 126, -14), (-6, 126, -14), (-13, 124, -8)], n=7, r=3.0, frm=(0, 0, -1), seed=19, L=(16, 52))
for s in (-1, 1): M.leg(s, (8, 44, -8), (10, 25, -2), (9, 8, -8), 5, foot=(27, 12, 8), shoe=(LEATHER, hexc(0x3a2430)))
# ---- the book: open on his left arm, as big as a door to a hen house, its pages thick with wax; a light stands on it
a, e, w = M.arm(-1, (20, 117, 2), (31, 98, 1), (20, 90, 24), 4.3, hand='paw', hs=1.35, aim=(-0.55, 0.05, 0.84), curl=(0, 1, 0.1), fingers=4, claws=False, fl=1.1); bell(M, -1, a, e, w, 4.3, open_=2.7, hang=3.0); M.hold()
B0 = V(-9, 97.5, 35); up_ = unit(V(0.0, 0.80, -0.60)); rt = V(1, 0, 0); fw_ = unit(cross(rt, up_)); fw_ = fw_ if fw_[1] > 0 else -fw_      # fw_: up the page
for s in (-1, 1):
    X = unit(rt * s + up_ * 0.16); board(M, B0 + X * 11.5 - up_ * 1.6, X, fw_, 23, 31, 1.6, 'ArmBack', hexc(0x4a2030), mat=LEATHER, tag='book')
    M.loft([[B0 + X * (x * 21.0) + fw_ * (v * 14.3) + up_ * (hh + 2.6 * math.sin(min(1, x * 2.2) * math.pi / 2) * (1 - 0.5 * x)) for x, hh in ((0.02, -0.6), (0.25, 0.3), (0.6, 0.2), (1.0, -0.9), (1.0, -3.0), (0.02, -3.0))] for v in (-1, -0.33, 0.33, 1)], 'ArmBack', hexc(0xe8dcb4), hard=[0, 0, 0, 1, 1, 1], mat=PLAIN, bev=0.05, ends=('round', 'round'), rad=[0.1] * 4, rigid=True, tag='book', lit=0.4)
    for j in range(7): v = 0.72 - 0.24 * j; M.strand([B0 + X * (4 + 0.5 * (j % 2)) + fw_ * v * 14 + up_ * 2.5, B0 + X * (16.5 - 3 * ((j * 3) % 2)) + fw_ * v * 14 + up_ * 1.9], (0.15, 0.5), 'ArmBack', hexc(0x7a2a24) if j == 0 else hexc(0x5a4634), sec=ngon(4), n=3, mat=PLAIN, up=tuple(up_), bev=0, rigid=True, tag='line')
M.hull(B0 - up_ * 2.2, (1.6, 15.5, 1.6), 'ArmBack', hexc(0x3a1826), axes=(rt, fw_, up_), k=14, mat=LEATHER, tag='book', bev=0.06); candle(M, B0 + rt * 16 + fw_ * 13 + up_ * 0.2, 2.5, 7, 'ArmBack', drips=3, fs=1.15); M.let()
a, e, w = M.arm(1, (20, 117, 2), (34, 103, -3), (37, 112, 18), 4.3, hand='paw', hs=1.40, aim=(0.05, 0.80, 0.60), curl=(-0.25, 0.1, 0.5), fingers=4, claws=False, fl=1.25); bell(M, 1, a, e, w, 4.3, open_=2.8, hang=3.5)
wax_whole(M, (2600, 800)); M.write('Chanter', 196, tris=(7800, 2200, 1900, 740), vox=0.60)
