# The Chorister: dead two hundred years and still in the front row. A red gown, a white shirt over it with a lace hem, a ruff that somebody starched; his hair has been combed. He holds his book in both hands and sings at you.
from cult_kit import *
M = Folk('chorister', 130, grain=1.0, seed=393); M.dye = {'skin': BONES_DYE, 'cloth': [0x9a2630, 0x86202c, 0xa4342c]}
M.part('Body', (0, 48, -3)); M.part('Head', (0, 89, 0), [[0, 94, 3], [0, 82, 11]])
RB = [(3, -4, 23.5, 20.5, 0), (18, -4, 19.5, 17.0, 0.02), (34, -4, 16.0, 13.8, 0.04), (50, -3, 13.6, 11.8, 0.06), (62, -2, 13.6, 11.4, 0.05), (74, -1, 14.0, 11.0, 0.02), (83, 0, 12.4, 9.8, 0), (89, 1, 8.2, 7.6, 0)]
robe(M, RB, seed=6, n=8, tris=(2200, 700), ragged=3)
WHT, WHT2 = hexc(0xd9d2c0), hexc(0xb4ab9a)
SP = [(41, -3, 21.6, 19.2, 0), (48, -3, 18.9, 16.6, 0.02), (58, -2, 17.0, 14.4, 0.04), (70, -1, 16.6, 13.2, 0.03), (80, 0, 15.2, 11.8, 0), (86, 0.5, 10.5, 9.2, 0)]; wc = lambda q, n, t=None: mixc(WHT, WHT2, 0.55 * sstep(56, 40, float(q[1])) + 0.25 * max(0.0, math.sin(math.atan2(float(q[0]), float(q[2])) * 11)))
M.trunk(SP, k=26, col=WHT, mat=PLAIN, fold=0.13, ends=('open', 'round'), tag='surp', lit=0.25, paint=wc)
for i in range(20):      # the lace: a small tongue under every fold
    a = (i + 0.5) / 20 * TAU; q = V(math.sin(a) * 21.0, 41.6, -3 + math.cos(a) * 18.7); d = V(math.sin(a), 0, math.cos(a)); sd = V(d[2], 0, -d[0]); M.shard([q - sd * 3.2 + V(0, 1, 0), q - sd * 2.5 - V(0, 2.2, 0), q - V(0, 4.0, 0) + d * 0.4, q + sd * 2.5 - V(0, 2.2, 0), q + sd * 3.2 + V(0, 1, 0)], tuple(d), 0.8, 'Body', WHT if i % 2 else sh(WHT, 0.93), bev=0, mat=PLAIN, tag='lace')
neck(M, (0, 82, 0), (0, 94, 2), 6.6)
# the ruff: one pleated ring
NP, K = 14, 56; G = []
for j in range(K + 1):
    a = j / K * TAU; w = math.sin(a * NP); d = V(math.sin(a), 0, math.cos(a)); c = V(0, 87.5, 1.0); o = lambda r, y, t=0.0: c + V(d[0] * r * 1.06, y - 0.10 * (r - 8) * d[2] * 0.8, d[2] * r) + V(d[2], 0, -d[0]) * t; G.append([o(7.6, -1.0), o(12.5, -1.3 + 2.0 * w), o(18.6, -1.5 + 3.6 * w), o(19.4, 0.0 + 3.6 * w), o(18.4, 1.4 + 3.6 * w), o(12.5, 1.6 + 2.0 * w), o(7.6, 1.8)])
M.loft(G, 'Body', lambda q, n, t=None: mixc(hexc(0xe8e2d2), WHT2, 0.5 * max(0.0, -float(n[1])) + 0.12), hard=[1, 0, 1, 0, 1, 0, 1], close=True, mat=PLAIN, bev=0, rigid=True, tag='ruff', lit=0.3)
p = skull(M, (0, 110, 4), (15.0, 15.5, 16.5), gape=0.44, slant=-0.16, gaps=(2,), jaw=(0.92, 1.0))
# what is left of his hair, wetted and combed over from a straight parting; cut round with a bowl
HR = [0x9a5c2c, 0x85491f, 0xae6c36]; HC = [hexc(x) for x in HR]; px = -0.22
def hp(a, y, k=1.0): r = math.sqrt(max(0.0, 1 - (max(0.0, y - 0.10) / 1.06) ** 2)) * 1.09 * k; return p(math.sin(a) * r, y, math.cos(a) * r - 0.05)
KH = 30; cut = lambda a: 0.50 + 0.02 * math.sin(a * 13) if abs((a + math.pi) % TAU - math.pi) < 0.75 else 0.50 - 0.66 * sstep(0.75, 1.15, abs((a + math.pi) % TAU - math.pi)) + 0.03 * math.sin(a * 17)
rings = [[hp(j / KH * TAU, lerp(cut(j / KH * TAU), 1.15, u) if u > 0 else cut(j / KH * TAU), (1.03 if j % 2 else 1.0)) for j in range(KH)] for u in (0.0, 0.25, 0.5, 0.70, 0.82, 0.90)]
M.loft(rings, 'Head', lambda q, n, t=None: HC[int(abs(math.sin(math.atan2(float(q[0]) - 3.3, float(q[2]) - 4) * 14)) * 2.99)], hard=[1] * KH, mat=PLAIN, bev=0.05, ends=('open', 'round'), rigid=True, tag='hair', lit=0.2)
for i in range(3): a = math.pi + (i - 1) * 0.55; q = hp(a, 0.98, 0.97); M.strand([q, q + V((i - 1) * 2.0, 4.4, -2.6), q + V((i - 1) * 4.6, 7.0 + i, -7.0)], [(1.2, 0.5), (0.9, 0.4), (0.15, 0.15)], 'Head', HC[i], sec=ngon(5), n=4, mat=PLAIN, bev=0, rigid=True, ends=('round', 'point'), tag='hair')      # and the three that will not lie down
# ---- the book, open, in both hands
B0 = V(0, 68.5, 27); up_ = unit(V(0.0, 0.74, -0.67)); rt = V(1, 0, 0); fw_ = unit(cross(rt, up_)); fw_ = fw_ if fw_[1] > 0 else -fw_
for s in (-1, 1):
    a, e, w = barm(M, s, (14.5, 78, 0), (23.5, 64, -2), (15.5, 62, 21), 2.6, hand='open', hs=1.05, aim=(-0.35, 0.10, 0.93), curl=(-0.35, 0.85, 0.35)); b = 'ArmFront' if s > 0 else 'ArmBack'; bell(M, s, V(a) + V(0, 0.8, 0), e, w, 3.4, col=WHT, open_=2.3, hang=3.0) if False else None
    q = lerp(V(s * 23.5, 64, -2), V(s * 15.5, 62, 21), 0.70); M.strand([V(s * 13.5, 79.5, 0), V(s * 20.5, 71.5, -1), V(s * 23.5, 64, -2), lerp(V(s * 23.5, 64, -2), V(s * 15.5, 62, 21), 0.36) - V(0, 1.2, 0), q - V(0, 2.6, 0)], [4.6, 5.0, 5.6, (6.6, 7.6), (7.4, 9.8)], b, wc, sec=ngon(10), n=8, mat=PLAIN, up=(0, 1, 0), ends=('round', 'open'), rigid=True, tag='slv', bev=0.06, lit=0.3)
M.hold()
for s in (-1, 1):
    X = unit(rt * s + up_ * 0.16); board(M, B0 + X * 8.8 - up_ * 1.3, X, fw_, 17.6, 24, 1.3, 'ArmFront', hexc(0x234a3c), mat=LEATHER, tag='book')
    M.loft([[B0 + X * (x * 16.0) + fw_ * (v * 11.0) + up_ * (hh + 2.0 * math.sin(min(1, x * 2.2) * math.pi / 2) * (1 - 0.5 * x)) for x, hh in ((0.02, -0.5), (0.25, 0.2), (0.6, 0.15), (1.0, -0.7), (1.0, -2.4), (0.02, -2.4))] for v in (-1, -0.33, 0.33, 1)], 'ArmFront', hexc(0xe8dcb4), hard=[0, 0, 0, 1, 1, 1], mat=PLAIN, bev=0.05, ends=('round', 'round'), rad=[0.1] * 4, rigid=True, tag='book', lit=0.4)
    for j in range(4):      # staves, and a few fat notes on them
        v = 0.66 - 0.42 * j; M.strand([B0 + X * 3 + fw_ * v * 11 + up_ * 2.0, B0 + X * 14 + fw_ * v * 11 + up_ * 1.4], (0.12, 0.35), 'ArmFront', hexc(0x8a3028), sec=ngon(4), n=3, mat=PLAIN, up=tuple(up_), bev=0, rigid=True, tag='line')
        for i in range(3): c_ = B0 + X * (4.5 + 4 * i) + fw_ * (v * 11 + 1.1 * math.sin(i * 2.3 + j)) + up_ * (2.3 - 0.16 * i); M.shard([c_ + X * 1.1 * math.cos(t) + fw_ * 0.9 * math.sin(t) for t in (0.3, 1.9, 3.4, 5.0)], tuple(up_), 0.2, 'ArmFront', hexc(0x2a2018), bev=0, mat=PLAIN, tag='line')
M.let()
for s in (-1, 1): bleg(M, s, (6.5, 40, -3), (8.5, 23, 1), (8, 7, -4), 3.0, foot=(19, 11, 6), turn=0.2)
M.write('Chorister', 130, tris=(6400, 2000, 1900, 740), vox=0.50, ground=0.4)
