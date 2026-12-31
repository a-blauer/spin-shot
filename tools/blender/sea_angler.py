# The Angler: the big one. Mostly mouth. A lamp hangs before it on a stalk that grows out of its brow; old hooks in its lip, a ship's chain round its belly. It opens up and what stands before it is drawn in.
from sea_kit import *
M = Folk('angler', 226, grain=1.15, seed=53); also(M, 'stalk', 'hold')
M.dye = {'skin': [0x3c5a64, 0x46466a, 0x3e5c4c], 'cloth': [0x7a3a4a, 0x8a4a2e]}
M.part('Body', (0, 66, -8)); M.part('Head', (0, 108, -14), [[0, 128, 6], [0, 108, 0]]); M.part('Ears', (0, 128, -10)); M.part('Prop', (0, 176, 14), None); M.part('Tail', (0, 70, -52), None)
def skin(q, n, t):
    front = sstep(0.0, -0.7, float(n[1])) * 0.6 + sstep(0.3, 0.95, float(n[2])) * 0.35; c = mixc(M.st(0), M.pale, min(1, front)); w = math.sin(q[0] * 0.10 + 1) * math.sin(q[1] * 0.11 + 2) + 0.5 * math.sin(q[2] * 0.13 + q[1] * 0.07); return sh(c, 0.74) if w > 0.62 else mixc(c, M.pale, 0.18) if w < -0.75 else c
M.trunk([(34, -8, 30, 27, 0.05), (46, -10, 44, 40, 0.10), (62, -12, 53, 47, 0.12), (80, -14, 56, 48, 0.10), (98, -16, 53, 45, 0.04), (116, -18, 46, 40, 0.0), (130, -18, 36, 32, 0.0)], k=18, paint=skin, fold=0.015)
M.strand([(0, 74, -46), (0, 66, -66), (0, 62, -84)], [(24, 26), (15, 18), (8, 11)], 'Tail', skin, sec=ngon(9), n=7, mat=GSKIN, up=(0, 1, 0), ends=('open', 'round'), tag='tail', lit=0.3)
fin(M, [(0, 74, -76), (0, 68, -83), (0, 62, -86), (0, 56, -84), (0, 51, -77)], [(0, 104, -98), (0, 88, -112), (0, 62, -116), (0, 38, -110), (0, 22, -94)], 'Tail', CL0, sr=1.7, T=2.4, spots=0.25)
# ---- the head: the whole front of it
p = fishhead(M, (0, 131, 8), (57, 50, 56), gape=0.62, under=0.20, eye=(0.60, 0.66, 0.44, 0.135), teeth=13, needle=1.25, bars=0, ear=(0.62, 5), crest=None, pup=0.40, lid=0.52, slant=0.50, gills=3, barb=2, eyecol=hexc(0xf6e27a), lipc=mixc(M.st(0), hexc(0x6a3432), 0.35))
# ---- the lamp on its stalk
S_ = [p(0, 0.92, 0.10), p(0, 1.30, 0.36), p(0, 1.52, 0.86), p(0, 1.40, 1.36), p(0, 1.10, 1.58)]; M.strand(S_, [7.0, 4.6, 3.6, 2.8, 2.2], 'Prop', lambda q, n, t: mixc(M.st(0), sh(M.st(0), 0.7), 0.5), sec=ngon(7), n=15, mat=GSKIN, up=(1, 0, 0), ends=('open', 'round'), rigid=True, tag='stalk', bev=0.06, lit=0.2)
lc = S_[-1] + V(0, -10, 1.5); i0 = len(M.P); M.hull(lc, (8.6, 10.2, 8.6), 'Prop', hexc(0xfff2a0), k=26, jit=0.03, mat=EYE, tag='lamp', bev=0.06, lit=1.0); M.glow.update(range(i0, len(M.P)))
for i in range(5): a = i / 5 * TAU + 0.3; d = V(math.sin(a), 0, math.cos(a)); M.strand([lc + V(0, 9.5, 0) + d * 2, lc + V(0, 4, 0) + d * 9.0, lc + V(0, -5, 0) + d * 10.4, lc + V(0, -12, 0) + d * 6.0 + d * (3 if i % 2 else 0)], [(1.9, 1.3), (2.0, 1.2), (1.5, 1.0), (0.2, 0.2)], 'Prop', sh(M.st(0), 0.72), sec=ngon(5), n=8, mat=GSKIN, up=tuple(d), ends=('round', 'point'), bev=0, rigid=True, tag='hold')
# ---- three hooks in his lip, the line still on them
for x, s_ in ((-0.42, 1), (0.30, 0.8), (0.55, 1.1)):
    b = p(x, -0.52 - 0.10 * abs(x), 0.98 - 0.35 * abs(x)); M.strand([b + V(0, 5, 1), b + V(0, -5 * s_, 5), b + V(3 * s_, -12 * s_, 5), b + V(8 * s_, -9 * s_, 4), b + V(8 * s_, -3 * s_, 3)], (0.95, 0.95), 'Head', IRONL, sec=ngon(5), n=11, mat=IRON, ends=('round', 'point'), bev=0, rigid=True, tag='lip2'); M.strand([b + V(0, 5, 1), b + V(-3, 0, 6), b + V(-5, -14 * s_, 7), b + V(-4, -26 * s_, 5)], (0.35, 0.35), 'Head', ROPE_, sec=ngon(4), n=7, mat=ROPE, ends=('open', 'open'), bev=0, rigid=True, tag='lip2')
# ---- a chain round the belly, its ends hanging; weed; what grows on his shoulders
L = 26
for i in range(L):
    a = i / L * TAU; c = V(math.sin(a) * 51.5, 55 + 2.5 * math.sin(a * 2), -11 + math.cos(a) * 46 * (1.12 if math.cos(a) > 0 else 1)); o = unit(V(math.sin(a) / 51, 0, math.cos(a) / 46)); x = cross(V(0, 1, 0), o); y = V(0, 1, 0) if i % 2 else o; M.strand([c + x * math.cos(z) * 7.6 + y * math.sin(z) * 4.0 for z in [j / 8 * TAU for j in range(8)]], 1.5, 'Body', IRON_ if i % 3 else IROND, sec=ngon(5), n=11, close=True, up=tuple(cross(x, y)), mat=IRON, bev=0, rigid=True, tag='chain')
weedskirt(M, 53, -10, 47, 42, 30, n=15, cols=(KELPD, KELP, KELPL))
barnacles(M, [(-34, 220, -22), (-26, 220, -30), (-38, 220, -12), (-20, 220, -20), (-30, 220, -4), (33, 220, -26), (24, 220, -34), (38, 220, -14)], 'Head', 4.4, (0, 1, 0))
B = M.lay([(0, 150, -40), (0, 134, -52), (0, 116, -60), (0, 98, -62), (0, 82, -60)], -1.0, (0, 0, -1)); fin(M, B, [B[i] + V(0, 9 - 5 * i, -24 + 2.5 * abs(i - 2)) for i in range(5)], 'Body', CL0, sr=1.6, T=2.2, spots=0.25, sag=(0, -2, 0))
# ---- short legs like posts, long arms that nearly reach the ground
for s in (-1, 1): M.leg(s, (25, 44, -8), (33, 27, 6), (30, 13, -6), 14.5, foot=(46, 36, 14), toes=3, turn=0.28)
for s in (-1, 1): M.arm(s, (49, 100, -8), (76, 70, -12), (72, 38, 16), 12.0, hand='paw', hs=1.32, aim=(-0.05, -0.90, 0.42), curl=(-0.35, -0.10, 0.60), fl=0.95); fin(M, [(s * 80, 78, -16), (s * 81, 66, -15), (s * 80, 54, -8)], [(s * 92, 92, -34), (s * 96, 70, -36), (s * 92, 48, -26)], 'ArmFront' if s > 0 else 'ArmBack', CL0, sr=1.3, T=1.8, out=(1, 0, 0.3), spots=0.25)
M.write('Angler', 226, kids={'Prop': 'Head'}, tris=(10500, 2900, 2000, 760))
