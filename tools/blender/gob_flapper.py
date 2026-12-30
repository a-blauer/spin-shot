# The Flapper: a goblin who has tied himself into a pair of wings made of poles, hides and washing. He lies in the air on his belly; his arms are the wings; between his feet a bomb.
from gob_kit import *
M = Folk('flapper', 118, grain=0.95, seed=71); M.part('Body', (0, 62, 0)); M.part('Head', (0, 70, 22), [[0, 68.6, 29], [0, 54, 29]]); M.part('Ears', (0, 82, 28))
K = 12
def rg(z, y, w, h): return [(math.sin(a) * w, y + math.cos(a) * h, z) for a in [j / K * TAU for j in range(K)]]
M.loft([rg(-30, 58, 8, 7), rg(-24, 58.5, 11.5, 10), rg(-12, 59, 13, 12), rg(2, 61, 13.5, 12), rg(14, 64, 14, 11), rg(22, 67, 10, 8.6), rg(27, 69, 6, 6)], 'Body', lambda q, n, t: mixc(M.st(0), M.pale, 0.45 * max(0.0, -n[1])), hard=[1] * K, mat=GSKIN, ends=('round', 'round'), rigid=True, tag='trunk', lit=0.2)
M.loft([rg(-22, 58.5, 13, 11.6), rg(-12, 59, 14.4, 13.4), rg(2, 61, 15, 13.4), rg(14, 64, 15.4, 12.4), rg(20, 66.4, 12, 10)], 'Body', CL0, hard=[1] * K, mat=CLOTH, ends=('round', 'round'), rigid=True, tag='sack', lit=0.25); M.sew('sack', ('sack',)); M.spread = {}; M.spine = (0, 60, -4); M.waist_ = None; M.boneof = {'Body': lambda p, t: 'Hip' if p[2] < -5 else 'Chest'}
for z, r in ((-14, 14.8), (8, 15.6)): M.strand([(math.sin(a) * r, (59 if z < 0 else 62.4) + math.cos(a) * (r - 1.2), z) for a in [j / 12 * TAU for j in range(12)]], (0.9, 2.4), 'Body', LEAD, sec=BLOCK, n=15, close=True, up=(0, 0, 1), mat=LEATHER, bev=0, rigid=True, tag='belt')
pole(M, (0, 78, -34), (0, 82, 22), 1.8, 'Body', WOOD_, k=6, n=5); M.hull((0, 80, 12), (5, 4, 6), 'Body', IROND, k=12, mat=IRON, bev=0.09, tag='joint_')
for i, d in enumerate(((-0.6, 0.35), (-0.2, 0.5), (0.25, 0.5), (0.62, 0.3))): M.strip((d[0] * 14, 58, -26), (d[0], 0.1 + 0.1 * i % 0.2, -1), 20 + 5 * (i % 2), 10, 'Body', sh(CL0, 0.8 + 0.1 * (i % 2)), (d[0], 0.9, 0.1), mat=CLOTH, wave=1.0)
M.strand([(0, 64, 18), (0, 68, 24), (0, 72, 29)], [8, 7, 6.6], 'Body', M.st(2), sec=SOFT7, n=5, mat=GSKIN, ends=('open', 'open'), rigid=True, tag='neck', lit=0.3)
p = M.head((0, 76, 34), (17, 15.5, 17), nose=(0.66, 0.10, 0.19), ears=(1.45, 0.15, 0.95, 0.42), eye=(0.42, 0.18, 0.22), brow=(0.34, 0.52, 0.8), jaw=(1.0, 0.55, 1.0), tusks=((-0.42, 0.32), (0.34, 0.24)), teeth=7, grin=0.18, lid=0.12, wart=1)
rows = [[p(math.sin(b) * r * 1.02, y, math.cos(b) * r * 1.04 - 0.04) for b in [j / 12 * TAU for j in range(12)]] for y, r in ((0.40, 1.08), (0.62, 1.00), (0.84, 0.76), (1.01, 0.46), (1.10, 0.14))]; rows[0] = [q + V(0, (-8 if 2 < j < 10 else 0), 0) for j, q in enumerate(rows[0])]; M.loft(rows, 'Head', hexc(0x5a4030), hard=[1] * 12, mat=LEATHER, bev=0.08, ends=('open', 'round'), rad=[1] * 5, rigid=True, tag='cap'); goggles(M, p, y=0.20, ex=0.40, r=0.31, z=0.80, glass=hexc(0xe0a83a))
# the wings: a pole out to a hinge and on to a tip, ribs that run back, and between them whatever was on the line
SK = [hexc(0xb89a6a), CL0, hexc(0xa88a5e), hexc(0x8a7a62), hexc(0xc0a878)]
for s in (-1, 1):
    b = 'ArmFront' if s > 0 else 'ArmBack'; X = lambda x, y, z: V(s * x, y, z); S0, S1, S2 = X(13, 68, 12), X(58, 78, 20), X(112, 70, 6); M.part(b, S0, [[float(x) for x in S1], [float(x) for x in S2]])
    M.strand([S0 - X(4, 0, 0) * 0, lerp(S0, S1, 0.5) + V(0, 2, 0), S1], [2.4, 2.3, 2.2], b, WOOD_, sec=H6, n=5, mat=WOOD, rigid=True, ends=('round', 'round'), tag='pole', jag=0.05); M.strand([S1, lerp(S1, S2, 0.5) + V(0, 1.5, 1.5), S2], [2.2, 1.9, 1.2], b, WOODL, sec=H6, n=5, mat=WOOD, rigid=True, ends=('round', 'round'), tag='pole', jag=0.05); M.wrap(S1 - unit(S1 - S0) * 4, S1 + unit(S2 - S1) * 4, 0, 1, 2.8, b, ROPE_, turns=3, w=3, mat=ROPE)
    R0 = [(X(14, 66, 10), X(15, 60, -26)), (X(36, 73, 16), X(38, 62, -36)), (S1, X(66, 64, -42)), (lerp(S1, S2, 0.36), X(92, 60, -34)), (lerp(S1, S2, 0.72), X(110, 60, -20)), (S2, X(119, 66, -4))]
    for k, (u, v) in enumerate(R0[1:5]): M.strand([u, lerp(u, v, 0.5) + V(0, 2.4, 0), v], [1.3, 1.2, 0.8], b, WOODD, sec=H5, n=4, mat=WOOD, rigid=True, bev=0, ends=('round', 'round'), tag='rib')
    for k in range(5):
        (u0, v0), (u1, v1) = R0[k], R0[k + 1]; rows = []
        for i in range(5): t = i / 4; r0, r1 = lerp(u0, v0, t), lerp(u1, v1, t); sag = 3.2 * math.sin(t * math.pi) + 1.0; tr = (M.rr.uniform(0.5, 6) if i == 4 else 0); rows.append([r0 + V(0, 2.4 * math.sin(t * math.pi), 0), lerp(r0, r1, 0.34) - V(0, sag, -tr), lerp(r0, r1, 0.67) - V(0, sag * 0.9, -tr * 1.5), r1 + V(0, 2.4 * math.sin(t * math.pi), 0)])
        M.sheet(rows, (0, 1, 0), 0.8, b, SK[(k + (0 if s > 0 else 2)) % 5], hard=[1] * 4, mat=CLOTH if (k + (s > 0)) % 2 else LEATHER, rigid=True, tag='wing', bev=0.03, lit=0.45)
    M.strand([R0[0][1], R0[1][1], R0[2][1], R0[3][1], R0[4][1], R0[5][1]], (0.6, 0.6), b, ROPE_, sec=ngon(4), n=14, mat=ROPE, bev=0, rigid=True, tag='line')
    # his real arm lies along the first pole, his hand round it
    M.strand([X(12, 67, 11), X(26, 66, 10), X(41, 74, 15.5)], [4.6, 4.0, 3.2], b, M.st(1 if s > 0 else 2), sec=SOFT7, n=7, mat=GSKIN, rigid=True, ends=('round', 'round'), tag='arm'); h = X(45, 75.6, 16.6)
    for i in range(3): c = h + unit(S1 - S0) * (i - 1) * 3.4; ring_(M, c, unit(S1 - S0), 3.9, (1.5, 1.6), b, M.st(i), mat=GSKIN, k=7, tag='finger', sec=H6)
for s in (-1, 1): M.leg(s, (6.5, 57, -24), (8.5, 50, -40), (6, 40, -52), 4.8, foot=(19, 9.5, 7), toes=3, pants=hexc(0x5a5044)) if False else None
for s in (-1, 1):      # his legs trail, the feet hold on to the bomb
    b = 'LegFront' if s > 0 else 'LegBack'; h, k, a = V(s * 6.5, 57, -24), V(s * 10, 47, -36), V(s * 7.5, 37, -28); M.part(b, h, [[float(x) for x in k], [float(x) for x in a]]); M.strand([h + V(0, 2, 4), lerp(h, k, 0.5), k], [6.6, 6.2, 5.2], b, hexc(0x5a5044), sec=ngon(7), n=6, mat=CLOTH, rigid=True, tag='pants', ends=('round', 'round')); M.strand([k, lerp(k, a, 0.5) + V(0, 0, -1.4), a], [4.2, 4.2, 3.0], b, M.st(1), sec=SOFT7, n=6, mat=GSKIN, rigid=True, tag='leg', ends=('round', 'round'))
    f = unit(V(-s * 0.25, -0.72, 0.62)); u = V(-s, 0, 0); M.strand([a - f * 3, a + f * 4, a + f * 11], [(3.0, 2.6), (3.6, 2.4), (3.4, 1.8)], b, M.st(1), sec=H6, n=5, mat=GSKIN, up=tuple(u), rigid=True, tag='foot', ends=('round', 'round'))
    for i in range(3): t = i - 1; o = a + f * 10.5 + cross(u, f) * t * 2.5; M.strand([o, o + f * 3.4 + u * 1.2, o + f * 5.4 + u * 3.4], [1.5, 1.4, 0.7], b, M.st(0), sec=H5, n=4, mat=GSKIN, up=tuple(-u), rigid=True, tag='toe', ends=('round', 'round')); M.strand([o + f * 5.2 + u * 3.0, o + f * 6.2 + u * 5.4], [0.8, 0.1], b, hexc(0x4a3a26), sec=ngon(4), n=2, mat=HORN, bev=0, rigid=True, tag='nail', ends=('open', 'point'))
M.part('Prop', (0, 26, -21)); bomb(M, (0, 22, -20), 10.5, 'Prop', fuse=(0.15, 0.5, -0.9)); M.flap = ('ArmFront', 'ArmBack'); M.write('Flapper', 118, kids={'Prop': 'Body'})
