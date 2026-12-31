# The Finling: the seafolk's many. A small fish that has got up on two legs: jaws full of needles, eyes that never shut, a spear made of a swordfish's bill, a skirt of weed, a shell on one shoulder.
from sea_kit import *
M = Folk('finling', 132, grain=1.0, seed=31)
M.dye = {'skin': [0x3c8c84, 0x4a9464, 0x3c74a0, 0x5488a8], 'cloth': [0xc8502e, 0xd8862c, 0xa83a4a]}
M.part('Body', (0, 48, -5)); M.part('Head', (0, 84, 3), [[0, 96, 4], [0, 82, 4]]); M.part('Ears', (0, 99, 0)); M.part('Tail', (0, 45, -15), None)
def skin(q, n, t):
    front = sstep(-0.05, 0.75, float(n[2]) - 0.25 * abs(float(n[0]))); c = mixc(M.st(0), sh(M.pale, 1.06), 0.85 * front); return sh(c, 0.74) if front < 0.25 and math.sin(q[1] * 0.42 + 0.5 * math.sin(q[0] * 0.3)) > 0.5 else c
M.trunk([(37, -5, 10.5, 10, 0.05), (45, -6, 14, 13, 0.10), (55, -6, 15.5, 14.5, 0.14), (66, -4, 16, 14, 0.12), (76, -1, 15.5, 12.5, 0.06), (84, 2, 13.5, 11, 0.0), (90, 4, 11, 9.5, 0.0)], k=14, paint=skin)
M.strand([(0, 78, 0), (0, 88, 3), (0, 97, 3)], [13.4, 13.0, 12.6], 'Body', skin, sec=ngon(9), n=5, mat=GSKIN, ends=('open', 'open'), rigid=True, tag='neck', lit=0.3)
# ---- the tail, and the fin down its back
M.strand([(0, 50, -13), (0, 42, -24), (0, 37, -36), (0, 40, -48)], [8.6, 6.6, 4.4, 2.6], 'Tail', lambda q, n, t: mixc(M.st(0), M.pale, 0.6 * sstep(0.1, -0.7, n[1])), sec=SOFT7, n=9, mat=GSKIN, ends=('round', 'round'), tag='tail', lit=0.3)
fin(M, [(0, 41.5, -44), (0, 40.5, -46.5), (0, 40, -48), (0, 39, -47), (0, 38, -44)], [(0, 57, -56), (0, 51, -62), (0, 41, -60), (0, 31, -62), (0, 24, -55)], 'Tail', CL0, sr=0.8, T=1.2, spots=0.5)
B = M.lay([(0, 84, -10), (0, 75, -14), (0, 66, -18), (0, 57, -20)], -0.6, (0, 0, -1)); fin(M, B, [B[i] + V(0, 4 - 3 * i, -13 + abs(i - 1.2) * 3) for i in range(4)], 'Body', CL0, sr=0.8, T=1.2, spots=0.5, sag=(0, -1.5, 0))
# ---- the head
p = fishhead(M, (0, 101, 9), (17.5, 17.5, 21), gape=0.34, under=0.16, eye=(0.72, 0.38, 0.42, 0.285), teeth=10, needle=1.05, bars=7.0, ear=(0.92, 4), crest=(0.80, 5), slant=0.42, lid=0.40)
# ---- what it wears: a cord with weed on it, a net over one shoulder, a shell
M.belt(49, -5.5, 16.2, 15.4, 3.4, b=0.10, col=ROPE_, mat=ROPE); weedskirt(M, 48, -5.5, 15.2, 15.0, 19, n=12, a0=0.0, a1=TAU)
net(M, M.lay([(-13, 84, 8), (-8.5, 77, 9), (-3, 70, 9), (3, 63, 9), (9, 56, 8), (13.5, 50, 6)], 0.5), 7.0)
for (x, y, z), r in (((0, 47.5, 12.5), 4.4), ((-8.5, 48, 10.5), 3.2)): scallop(M, (x, y, z), (x * 0.05, 0.05, 1), r, 'Body', k=6)
# ---- legs like a frog's, feet that are half fins
for s in (-1, 1):
    a, k, b = M.leg(s, (9, 45, -5), (14.5, 27, 7), (12, 9, -5), 6.0, foot=(25, 18, 7), toes=3, turn=0.30); L = 'LegFront' if s > 0 else 'LegBack'
    fin(M, [(s * 13.5, 20, -3), (s * 13, 15, -5.5), (s * 12.5, 11, -7)], [(s * 17, 23, -11), (s * 17, 15.5, -14.5), (s * 15.5, 8.5, -14)], L, CL0, sr=0.6, T=0.9, out=(1, 0, 0.2))
# ---- arms: the spear in the one, the other open
a, e, w = M.arm(1, (17.5, 80, 2), (28, 60, -8), (29, 41, 9), 4.9, hand='fist', haft=(0.04, 0.42, 0.90), hs=1.30, aim=(0, -0.62, 0.78)); c, hx, sd, rh = M.grip; M.hold(); M.part('Prop', tuple(float(q) for q in c), None); bonespear(M, c, hx, 'Prop', 38, 40); M.let()
fin(M, [(30, 63, -10), (30, 57, -8), (30, 51, -5)], [(36, 68, -19), (37, 58, -19), (35, 49, -14)], 'ArmFront', CL0, sr=0.6, T=0.9, out=(1, 0, 0.3))
M.arm(-1, (17.5, 80, 2), (28.5, 61, -8), (31, 42, 8), 4.8, hand='paw', hs=1.30, aim=(0.10, -0.72, 0.70), curl=(-0.30, -0.25, 0.55))
fin(M, [(-30.5, 64, -10), (-30.5, 58, -8), (-31, 52, -5)], [(-36.5, 69, -19), (-37.5, 59, -19), (-36, 50, -14)], 'ArmBack', CL0, sr=0.6, T=0.9, out=(-1, 0, 0.3))
scallop(M, (-22, 89, 1), (-0.66, 0.74, 0.12), 10.0, 'Body', up=(0.75, 0.66, 0), k=8, dome=0.50)
M.write('Finling', 132, kids={'Prop': 'ArmFront'})
