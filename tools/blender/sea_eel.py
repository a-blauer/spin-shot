# The Eel: a moray as tall as a door that stands up like a snake. Thin arms, copper rings round the neck that came off some ship, lamps down the sides that brighten before lightning comes.
from sea_kit import *
M = Folk('eel', 188, grain=1.05, seed=43); M.spread = {'Arm': 40.0, 'Leg': 0.0}
M.dye = {'skin': [0x2e4a7c, 0x38386c, 0x265a66], 'cloth': [0x8a3a5a, 0xa8482e, 0x5a3a80]}
M.part('Body', (0, 62, -6)); M.part('Head', (0, 142, 8), [[0, 154, 10], [0, 138, 10]]); M.part('Ears', (0, 156, 6)); M.part('LegFront', (0, 40, -16), [[5.0, 12.0, -56.0], [-3.0, 9.4, -102.0]])
def skin(q, n, t):
    front = sstep(0.10, 0.80, float(n[2]) - 0.3 * abs(float(n[0]))) if q[1] > 34 else sstep(-0.35, -0.8, float(n[1])); c = mixc(M.st(0), sh(M.pale, 1.05), 0.85 * front); s_ = q[1] * 0.17 - q[2] * 0.13; b = math.sin(s_ + 0.7 * math.sin(q[0] * 0.25)); return sh(c, 0.70) if front < 0.3 and b > 0.45 else c
BP = [(0, 34, -18), (0, 50, -8), (0, 72, -4), (0, 98, -5), (0, 122, 0), (0, 140, 7), (0, 152, 9)]; BR = [16.5, 18.0, 18.6, 18.0, 16.4, 14.2, 13.0]
M.strand(BP, BR, 'Body', skin, sec=ngon(12), n=17, mat=GSKIN, up=(0, 0, 1), ends=('round', 'round'), rigid=True, tag='trunk', lit=0.3)
TP = [(0, 44, -13), (1.5, 26, -26), (4.5, 15, -46), (5.0, 10.8, -66), (1.0, 9.8, -86), (-4.0, 9, -106), (-4.0, 8, -128), (0.5, 6.4, -150), (3, 5, -168)]; TR = [16.0, 15.6, 13.6, 11.6, 10.2, 8.8, 6.8, 4.4, 1.6]
M.strand(TP, TR, 'LegFront', skin, sec=ngon(11), n=26, mat=GSKIN, up=(0, 1, 0), ends=('round', 'round'), rigid=True, tag='leg', lit=0.3)
def on(P_, R_, u): k = u * (len(P_) - 1); i = min(len(P_) - 2, int(k)); return lerp(V(*P_[i]), V(*P_[i + 1]), k - i), R_[i] + (R_[i + 1] - R_[i]) * (k - i), unit(V(*P_[i + 1]) - V(*P_[i]))
# ---- one fin from his neck to the end of the tail
nb = 9; B, E = [], []
for i in range(nb): c, r, d = on(BP, BR, lerp(0.90, 0.06, i / (nb - 1))); o = unit(V(0, 0, -1) - d * float(V(0, 0, -1) @ d)); B.append(c + o * (r - 1.0)); E.append(c + o * (r + 11 + 3.5 * math.sin(i * 0.9)) + V(0, -4, 0))
fin(M, B, E, 'Body', CL0, sr=0.75, T=1.3, spots=0.4)
nt = 12; B, E = [], []
for i in range(nt): c, r, d = on(TP, TR, lerp(0.05, 0.93, i / (nt - 1))); o = unit(V(0, 1, 0) - d * float(d[1])); o = unit(o + V(0, 0, -0.9 * max(0, 1 - i / 2.5))); o = unit(o - d * float(o @ d)); B.append(c + o * (r - 0.8)); E.append(c + o * (r + (11 if i < nt - 2 else 7)) + d * 4)
fin(M, B, E, 'LegFront', CL0, sr=0.7, T=1.2, spots=0.4)
# ---- the lamps
def lamp(c, n, r, role): i0 = len(M.P); n = unit(V(n)); x = flat(V(0, 1, 0), n); y = cross(n, x); M.shard([V(c) + (x * math.cos(a) * 1.35 + y * math.sin(a)) * r for a in [i / 8 * TAU for i in range(8)]], n, 1.6, role, hexc(0xfff08a), mat=EYE, tag='lamp', dome=r * 0.45, bev=0.3, lit=0.9); M.glow.update(range(i0, len(M.P)))
for s in (-1, 1):
    for i in range(7): c, r, d = on(BP, BR, 0.16 + 0.115 * i); o = unit(V(s * 0.93, 0, 0.36)); lamp(c + o * (r - 0.3), o, 2.7 - 0.12 * abs(i - 3), 'Body')
    for i in range(6): c, r, d = on(TP, TR, 0.22 + 0.115 * i); o = cross(d, V(0, 1, 0)); o = unit(o * s + V(0, 0.25, 0)); lamp(c + o * (r - 0.2), o, 2.5 - 0.22 * i, 'LegFront')
# ---- the head: long and narrow, the mouth never quite shut
p = fishhead(M, (0, 158, 17), (14.2, 14.6, 25), gape=0.42, under=0.0, snout=1.06, eye=(0.72, 0.46, 0.34, 0.215), teeth=12, needle=1.15, bars=0, ear=None, crest=(0.62, 5), pup=0.36, lid=0.46, slant=0.5, gills=1, eyecol=hexc(0xf0f4a0)); M.earr = (14, 6); M.jnt['Ears'] = [[14, 158, 6], [18, 158, 6]]
for i, y in enumerate((133, 137.8, 142.4)): c, r, d = on(BP, BR, 0.745 + 0.035 * i); ring_(M, c, d, r + 0.9, (1.5, 1.7), 'Body', hexc((0xc87a3a, 0xb86a30, 0xd88a48)[i]), mat=BRASS, k=16, tag='ring', sec=ngon(7))
# ---- arms: thin, quick, all claw
for s in (-1, 1): M.arm(s, (15.5, 118, 1), (31, 98, -8), (35, 80, 13), 4.4, hand='paw', hs=1.75, aim=(0.05, -0.30, 0.95), curl=(-0.10, -0.60, 0.20), fl=1.15); ring_(M, lerp(V(s * 31, 98, -8), V(s * 35, 80, 13), 0.86), unit(V(s * 4, -18, 21)), 4.5, (1.1, 1.5), 'ArmFront' if s > 0 else 'ArmBack', hexc(0xc87a3a), mat=BRASS, k=11, tag='ring', sec=ngon(6))
M.write('Eel', 188, floor=0.30)
