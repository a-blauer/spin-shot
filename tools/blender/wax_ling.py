# The Waxling: a candle off the steps of the Candle Cathedral that has got up. All of him is wax, legs and all; he has no clothes, no bones and no plan. He runs at you with his arms wide and his wick burning, and fire is the end of him.
from cult_kit import *
M = Folk('waxling', 134, grain=0.9, seed=391); M.dye = {'skin': [0xe9d9ac, 0xe2c27c, 0xa83830, 0xdfc796], 'cloth': [0x8a2430]}; M.skinkind = 6
M.part('Body', (0, 40, -2)); M.part('Head', (0, 76, 0), [[0, 90, 4], [0, 76, 12]])
col = wpaint(M, None, 10, 150); R = random.Random(8)
RB = [(13, -3, 22.5, 20.5, 0), (20, -3, 19.0, 17.5, 0), (32, -2.5, 16.4, 15.2, 0), (48, -2, 15.6, 14.4, 0), (62, -1, 16.6, 14.6, 0), (73, 0, 16.2, 14.2, 0), (80, 1, 14.6, 13.6, 0), (88, 2, 14.2, 13.6, 0)]
M.trunk(RB, k=18, col=M.st(0), paint=col, mat=GSKIN, ends=('round', 'round'), tag='wax', lit=0.35)
rz = lambda y: (float(np.interp(y, [q[0] for q in RB], [q[2] for q in RB])), float(np.interp(y, [q[0] for q in RB], [q[3] for q in RB])), float(np.interp(y, [q[0] for q in RB], [q[1] for q in RB])))
def on(a, y, o=0.0): x, z, c = rz(y); return V(math.sin(a) * (x + o), y, c + math.cos(a) * (z + o))
# what has run down him: thick at the end, no two alike; the longest hang off his hem like the fringe of a carpet
for i in range(15):
    a = (i + 0.4 * R.uniform(-1, 1)) / 15 * TAU; y0 = R.uniform(70, 82); y1 = R.choice((R.uniform(36, 58), R.uniform(8, 22), R.uniform(3, 12))); n = 9; q = R.uniform(2.1, 3.3); P_ = [on(a + 0.05 * math.sin(k * 1.9 + i), max(13, lerp(y0, y1, k / (n - 1))), 0.3) - V(0, max(0, 13 - lerp(y0, y1, k / (n - 1))), 0) for k in range(n)]
    M.strand(P_, [(q * 1.2, q * 0.8)] + [(q * (0.95 + 0.05 * k), q * (0.75 + 0.05 * k)) for k in range(n - 2)] + [(q * 1.5, q * 1.35)], 'Body', col, sec=SOFT9, n=14, mat=GSKIN, up=(math.sin(a), 0, math.cos(a)), ends=('round', 'round'), tag='wax', bev=0, lit=0.35)
# a seam where he was cast, and two that have come off and grown back
for s in (-1, 1): M.leg(s, (7.5, 26, -2), (9.5, 15, 4), (8.5, 6, -3), 6.4, foot=(21, 14, 9), shoe=None) if False else None
for s in (-1, 1):
    b = 'LegFront' if s > 0 else 'LegBack'; h, k, f = V(s * 7.5, 27, -2), V(s * 9.0, 15, 2.5), V(s * 8.6, 5, -2); M.strand([h, k, f], [7.4, 6.6, 6.2], b, col, sec=SOFT9, n=9, mat=GSKIN, up=(0, 0, 1), ends=('round', 'round'), tag='leg', bev=0.06)
    M.hull((s * 9.6, 4.4, 3.5), (8.2, 5.0, 12.5), b, col, k=24, jit=0.05, mat=GSKIN, tag='leg', bev=0.1); M.part(b, tuple(float(x) for x in h), [[float(x) for x in k], [float(x) for x in f]])
p = waxhead(M, (0, 100, 4), (16.2, 16.0, 16.0), tall=1.32, slant=-0.22, eye=(0.42, 0.16, 0.23, 0.25), mouth=(0.58, -0.40, 0.21, 0.10), strings=4, nose=(0.22, 0.20), drips=14, flame=1.9, seed=6, sag=0.10)
# arms: two long runs of wax that have learned to hold on to things. More of it hangs off them
for s in (-1, 1):
    a, e, w = M.arm(s, (16, 76, 1), (30, 64, -3), (38, 66, 15), 4.6, hand='paw', hs=1.45, aim=(0.25, 0.10, 0.95), curl=(-0.35, -0.25, 0.35), fingers=4, claws=False, fl=1.15); b = 'ArmFront' if s > 0 else 'ArmBack'
    for j, (u, l) in enumerate(((0.25, 9), (0.55, 14), (0.80, 8), (1.25, 12), (1.55, 7), (1.80, 10))): q = lerp(a, e, u) if u < 1 else lerp(e, w, u - 1); M.strand([q - V(0, 2.5, 0), q - V(0, 4.5 + l * 0.4, 0), q - V(0, 4.5 + l, 0)], [(2.4, 2.6), (1.3, 1.4), (1.9, 2.0)], b, col, sec=SOFT9, n=6, mat=GSKIN, ends=('round', 'round'), tag='wax', bev=0, lit=0.35)
M.sew('plainwax', ('wax', 'waxh', 'sleeve'), tris=(3400, 1000), soft=0.9, n=110) if False else None
M.write('Waxling', 134, tris=(7600, 2200, 1900, 720), vox=0.55, ground=0.4)
