# The Puffer: a ball of spines on two short legs, always cross. When he is near enough he blows himself up. Two teeth like a beak, eyes that look past each other, a sailor's cap that has long been too small.
from sea_kit import *
M = Folk('puffer', 118, grain=1.0, seed=37)
M.dye = {'skin': [0xd4a83e, 0xc88a44, 0x9aa046], 'cloth': [0xb8462e, 0xc8742e]}
M.part('Body', (0, 40, 0)); M.part('Head', (0, 70, 0), [[0, 80, 4], [0, 64, 6]]); M.part('Ears', (0, 62, 2)); M.part('Tail', (0, 56, -38), None)
C, RX, RY, RZ = V(0, 62, 0), 41, 38, 43
def skin(q, n, t):
    d = V(n); front = sstep(-0.05, -0.75, float(d[1]) - 0.35 * max(0, float(d[2]))); c = mixc(M.st(0), sh(M.pale, 1.10), 0.90 * front); return sh(c, 0.70) if front < 0.2 and math.sin(q[0] * 0.16 + 1) * math.sin(q[2] * 0.17 + q[1] * 0.10) > 0.42 else c
RG = []
for i in range(11): a = -math.pi / 2 + (i + 0.5) / 11 * math.pi; RG.append((C[1] + math.sin(a) * RY, 0, math.cos(a) * RX, math.cos(a) * RZ, 0.05))
M.trunk(RG, k=18, paint=skin)
# ---- the face: a muzzle that sticks out, thick lips, two teeth above and two below, grown together
p = lambda x, y, z: V(x * RX, C[1] + y * RY, z * RZ); M.hr = 24; M.hp = p; col = M.st(0)
M.strand([p(0, -0.10, 0.72), p(0, -0.14, 0.98), p(0, -0.15, 1.13)], [(19, 15), (17, 13), (13, 9)], 'Head', skin, sec=ngon(12), n=6, mat=GSKIN, up=(0, 1, 0), ends=('open', 'round'), rigid=True, tag='skull', bev=0.08)
L_ = mixc(col, hexc(0xb06a58), 0.55)
for s_, t_, y in ((1, 'lip', 0.09), (-1, 'lip2', -0.41)): M.strand([p(-0.34, -0.15, 1.10), p(-0.22, y, 1.16), p(0, y + 0.03 * s_, 1.20), p(0.22, y, 1.16), p(0.34, -0.15, 1.10)], [(2.6, 2.6), (4.2, 4.4), (4.6, 4.8), (4.2, 4.4), (2.6, 2.6)], 'Head', L_, sec=ngon(7), n=11, mat=GSKIN, up=(0, 0, 1), ends=('round', 'round'), rigid=True, tag=t_)
M.hull(p(0, -0.16, 1.12), (11.5, 7.6, 4.6), 'Head', MAW, k=14, mat=PLAIN, tag='maw', lit=0.4, bev=0.02)
for s in (-1, 1):
    M.shard([p(s * 0.015, 0.05, 1.22), p(s * 0.18, 0.04, 1.19), p(s * 0.16, -0.16, 1.21), p(s * 0.02, -0.19, 1.23)], (s * 0.12, 0, 1), 2.4, 'Head', NEEDLE[0], mat=BONE, tag='tooth', dome=0.6, back=True); M.shard([p(s * 0.015, -0.37, 1.20), p(s * 0.15, -0.36, 1.17), p(s * 0.13, -0.21, 1.19), p(s * 0.02, -0.19, 1.21)], (s * 0.12, 0, 1), 2.2, 'Head', NEEDLE[1], mat=BONE, tag='tusk', dome=0.5, back=True)
    fisheye(M, p(s * 0.60, 0.34, 0.72), 9.4, (s * 0.66, 0.16, 0.74), 'Head', col, yc=hexc(0xf4c23a), pup=0.42, lid=0.46, slant=0.55, s=s)
    # his fins: too small for anything, always going
    B = [p(s * 0.95, 0.12 - 0.13 * i, 0.10 - 0.03 * i) for i in range(4)]; fin(M, B, [B[i] + unit(V(s * 1.0, 0.7 - 0.42 * i, -0.45)) * (17 - 1.4 * abs(i - 1)) for i in range(4)], 'Ears', CL0, out=(0.2 * s, 0, 1), sr=0.9, T=1.4, sag=(0, -1, -3), spots=0.5)
M.earr = (RX * 0.95, 18); M.jnt['Ears'] = [[RX * 0.95, 60, 2], [RX * 0.95 + 18, 60, 2]]
# ---- the spines: all over him but not in his face
S = M.outside(0)
for i in range(74):
    c = 1 - 2 * (i + 0.5) / 74; s_ = math.sqrt(1 - c * c); a = i * 2.39996; d = V(math.sin(a) * s_, c, math.cos(a) * s_)
    if d[2] > 0.55 and abs(d[0]) < 0.75 and -0.55 < d[1] < 0.62 or d[1] < -0.80 or (d[1] > 0.80 and d[2] > -0.2): continue
    b = C + V(d[0] * RX, d[1] * RY, d[2] * RZ); L = 10.5 * M.rr.uniform(0.8, 1.25); M.strand([b - d * 2.0, b + d * L * 0.45, b + d * L + V(0, 0, -1.2)], [(2.3, 2.3), (1.3, 1.3), (0.15, 0.15)], 'Body', lambda q, n, t, b=b, L=L: mixc(sh(M.st(0), 0.85), NEEDLE[0], sstep(0.1, 0.7, float(np.linalg.norm(V(q) - b)) / L)), sec=ngon(5), n=4, mat=BONE, up=(0, 1, 0.1), ends=('open', 'point'), bev=0, rigid=True, tag='nail_')
# ---- tail, legs
M.strand([(0, 58, -36), (0, 57, -46), (0, 57, -54)], [(6.5, 9.5), (4.4, 6.5), (3.0, 4.6)], 'Tail', skin, sec=ngon(8), n=5, mat=GSKIN, up=(0, 1, 0), ends=('round', 'round'), tag='tail', lit=0.3)
fin(M, [(0, 62, -51), (0, 59, -54), (0, 57, -55), (0, 55, -54), (0, 52, -51)], [(0, 74, -64), (0, 67, -70), (0, 57, -71), (0, 47, -70), (0, 40, -63)], 'Tail', CL0, sr=0.9, T=1.4, spots=0.5)
B = [(0, 99, -8), (0, 97.5, -16), (0, 93, -24), (0, 86, -31)]; fin(M, B, [V(*B[i]) + V(0, 13 - 2.5 * i, -7 - 3 * i) for i in range(4)], 'Body', CL0, sr=0.9, T=1.3, spots=0.5)
for s in (-1, 1): M.leg(s, (14, 32, 0), (18.5, 21, 5), (16.5, 8.5, -1), 7.0, foot=(27, 20, 8), toes=3, turn=0.34)
# ---- the cap: a sailor's, white once, a band, on one side; held by a string
i0 = len(M.P); M.lathe([(0, 13.5), (9.5, 12.8), (15.6, 9.2), (16.2, 5.6), (12.4, 3.4), (12.2, -1.2), (11.2, -1.4)], (7, 101, 7), 'Head', hexc(0xe4dcc6), axis=(0.28, 1, 0.16), ahead=(0, 0, 1), seg=14, mat=CLOTH, tag='cap', crease=24, wav=0.03)
ring_(M, V(7, 101.4, 7), (0.28, 1, 0.16), 12.3, (0.9, 2.2), 'Head', hexc(0x2c4a72), k=14, mat=LEATHER, tag='band')
M.write('Puffer', 118)
