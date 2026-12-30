# The war boar: a wedge with tusks. Bristles down its back, a goblin saddle on a dyed blanket, an iron plate on its brow. Its fore legs are its arms (a beast, body3d.js).
from gob_kit import *
FU = [hexc(0x54463c), hexc(0x605046), hexc(0x40342c), hexc(0x6e5e52)]; DKB = hexc(0x241c18); SN = hexc(0xb07a6a); M = Folk('boar', 150, grain=1.5, seed=51); M.hide = {'trunk', 'mane', 'fur', 'skull', 'jaw', 'brow', 'ear', 'leg', 'knee', 'tail_'}; M.hair = ('mane', 'fur', 'tail_', 'jaw'); M.spread = {}; M.boneof = {'Body': lambda p, t: 'Hip'}
M.part('Body', (0, 88, 0)); M.part('Head', (0, 98, 58), [[0, 84, 74], [0, 60, 74]]); M.part('Ears', (0, 118, 74)); M.part('Tail', (0, 104, -80), [[0, 104, -80], [0, 70, -96]])
K = 14
def ring(z, y, w, h, sq=0.92, dz=0.0, ridge=0.0):
    r = []
    for j in range(K): a = j / K * TAU; s, c = math.sin(a), math.cos(a); r.append((math.copysign(abs(s) ** sq, s) * w, y + math.copysign(abs(c) ** sq, c) * h + (ridge if j == 0 else 0), z + dz * c))
    return r
fur = lambda q, n, t: mixc(FU[1] if n[1] > -0.2 else FU[3], FU[2], 0.55 * max(0.0, n[1]))
M.loft([ring(-84, 98, 9, 12), ring(-76, 94, 24, 28), ring(-58, 91, 33, 38, dz=3), ring(-34, 89, 36, 41), ring(-8, 88, 37, 42), ring(18, 90, 39, 46, ridge=2), ring(40, 95, 39, 50, ridge=4), ring(56, 98, 33, 44, ridge=4), ring(68, 99, 25, 33, ridge=2)], 'Body', fur, hard=[1] * K, mat=HIDE, bev=0.10, ends=('round', 'round'), rigid=True, tag='trunk', lit=0.2)
for i in range(9):      # the mane, from between the ears to the middle of the back
    z = 66 - i * 13; y = 136 - 0.9 * i - (6 if i == 0 else 0) - max(0, i - 4) * 2.6; L = (20, 27, 30, 29, 26, 22, 18, 14, 10)[i]
    for s in (-1, 0, 1): M.clump([(s * 5.5, y - 4 - abs(s) * 3, z), (s * 8, y + L * 0.55, z - L * 0.34), (s * 6 + M.rr.uniform(-2, 2), y + L * (0.98 - 0.14 * abs(s)), z - L * 0.95)], 9.5, 4.5, 'Body', DKB if s == 0 else FU[2], up=(s * 0.6, 0.3, 0.8), st=4, under=True, tag='mane')
for s in (-1, 1):
    for i, (z, y, L) in enumerate(((-50, 78, 16), (-22, 66, 15), (10, 62, 17), (38, 66, 20))): M.clump([(s * 30, y + 8, z), (s * 33, y - L * 0.3, z - 6), (s * 27, y - L, z - 14)], 17, 4, 'Body', FU[i % 4], up=(s, -0.2, 0.2), st=4, under=True, tag='fur')
# blanket, saddle, straps, a roll and a pan behind
bl, bc = [], []
for i, z in enumerate((-40, -22, 0, 18)):
    r = []; e_ = [M.rr.uniform(-3, 3), M.rr.uniform(-3, 3)]
    for k_ in (0, 1):
        for j in (range(9) if k_ == 0 else range(8, -1, -1)): a = (j / 8 - 0.5) * 2 * 1.92; q_ = (41.5 + (2 if j in (0, 8) else 0)) - k_ * 3.6; r.append((math.sin(a) * q_, 90 + math.cos(a) * (46.4 - k_ * 3.6) + (e_[j // 8] if j in (0, 8) else 0), z))
    bl.append(r[:9]); bc.append(r)
M.loft(bc, 'Body', CL0, hard=[1] * 18, C=[(0, 120, z) for z in (-40, -22, 0, 18)], mat=CLOTH, rigid=True, tag='blanket', bev=0.04, lit=0.2, ends=('open', 'open')); M.sew('blanket', ('blanket',), tris=(1100, 500))
for e in (0, 3): M.strand(bl[e], (1.6, 2.2), 'Body', hexc(0xd8b04a), sec=BLOCK, n=17, mat=CLOTH, up=lambda q, t: unit(q - V(0, 90, q[2])), rigid=True, tag='plain', bev=0, ends=('round', 'round'))
M.loft([[(x * w, y0 + (h if abs(x) < 0.1 else 0) - 9 * x * x * (w / 17), z) for x in (-1, -0.6, -0.2, 0.2, 0.6, 1)] + [(x * w * 0.92, y0 - 9 - 9 * x * x * (w / 17), z) for x in (1, 0.4, -0.4, -1)] for z, w, y0, h in ((-36, 15, 154, 0), (-30, 18, 148, 0), (-18, 17, 140, 0), (0, 15, 139, 0), (8, 13, 146, 0), (13, 8, 156, 0))], 'Body', LEA, hard=[1] * 10, mat=LEATHER, bev=0.10, ends=('round', 'round'), rad=[1] * 6, rigid=True, tag='saddle'); M.hull((0, 158, 13), (5, 4.4, 4.4), 'Body', LEAL, k=11, mat=LEATHER, bev=0.1, tag='horn')
for z, r in ((-28, 43.4), (6, 45.6)): M.strand([(math.sin(a) * (r - 1.5), 89.5 + math.cos(a) * (r + 2.4), z + 1.5 * math.sin(a * 2)) for a in [j / 14 * TAU for j in range(14)]], (1.0, 3.2), 'Body', LEAD, sec=BLOCK, n=17, close=True, up=(0, 0, 1), mat=LEATHER, bev=0, rigid=True, tag='girth')
for s in (-1, 1): M.strip((s * 40, 118, -4), (s * 0.08, -1, 0), 34, 4, 'Body', LEAD, (s, 0, 0), mat=LEATHER, rag=0, wave=0); ring_(M, (s * 43.4, 78, -4), (0.05, 0, 1), 7.5, (1.3, 2.4), 'Body', IRON_, k=8)
M.strand([(-24, 142, -48), (0, 145, -50), (24, 142, -48)], (9.5, 9.5), 'Body', hexc(0x8a7a52), sec=ngon(9), n=6, mat=CLOTH, rigid=True, ends=('round', 'round'), tag='bag_', bev=0.08); [ring_(M, (x, 143.5, -49), (1, 0.05, 0), 10.2, (1.0, 1.6), 'Body', LEAD, mat=LEATHER, k=9) for x in (-13, 13)]; M.lathe([(0, 2.2), (9.5, 2.0), (12, -3), (12.6, -3.4), (10.6, -4)], (-39, 116, -52), 'Body', IROND, axis=(-1, 0.25, -0.1), ahead=(0, 1, 0), seg=11, mat=IRON, tag='pan', crease=24); pole(M, (-40, 126, -52), (-42, 144, -55), 1.6, 'Body', IROND, mat=IRON, k=5, n=3)
# ---- the head: a wedge that ends in a snout
Kh = 12
def rh(z, y, w, h, top=0.0, sq=0.86): return [(math.copysign(abs(math.sin(a)) ** sq, math.sin(a)) * w * (1 - 0.10 * (math.cos(a) > 0.3)), y + math.copysign(abs(math.cos(a)) ** sq, math.cos(a)) * h + (top if j == 0 else 0), z) for j, a in enumerate([j / Kh * TAU for j in range(Kh)])]
hf = lambda q, n, t: mixc(mixc(FU[1], FU[2], 0.5 * max(0.0, n[1])), SN, 0.75 * sstep(116, 132, q[2]))
M.loft([rh(56, 102, 27, 33), rh(70, 103, 28.5, 31), rh(84, 100, 25.5, 25), rh(98, 95, 19.5, 18.5), rh(112, 90.5, 14.5, 13.4), rh(124, 87.5, 12.4, 11.2), rh(131, 87, 14.2, 13.0), rh(135, 87.4, 13.6, 12.6)], 'Head', hf, hard=[1] * Kh, mat=HIDE, bev=0.10, ends=('open', 'round'), rad=[1, 1, 1, 1, 1, 1, 1, 3], rigid=True, tag='skull')
for s in (-1, 1): M.hull((s * 5.4, 89, 136.4), (3.4, 3.8, 1.8), 'Head', hexc(0x3a1a16), k=9, mat=PLAIN, bev=0, tag='nostril')
M.loft([rh(66, 78, 19, 12), rh(84, 75, 17.5, 9.4), rh(102, 75, 13, 7.6), rh(118, 76.4, 9.6, 5.8), rh(127, 78, 7.2, 4.4)], 'Head', lambda q, n, t: mixc(FU[3], SN, 0.5 * sstep(108, 126, q[2])), hard=[1] * Kh, mat=FUR, bev=0.10, ends=('round', 'round'), rad=[1, 1, 1, 1, 2], rigid=True, tag='jaw'); M.hull((0, 82, 104), (10, 3.4, 17), 'Head', hexc(0x5a1c18), k=12, mat=PLAIN, tag='maw', bev=0, lit=0.3)
for s in (-1, 1):
    M.strand([(s * 10, 79, 113), (s * 18, 78, 119), (s * 24, 87, 124), (s * 23, 101, 124), (s * 17, 111, 119)], [(3.9, 3.9), (4.2, 4.0), (3.7, 3.5), (2.6, 2.4), (0.3, 0.3)], 'Head', BONE_, sec=H7, n=9, mat=BONE, up=(0, 1, 0), rigid=True, ends=('open', 'point'), tag='tusk', bev=0.08); ring_(M, (s * 24, 90, 124.3), (0.05 * s, 1, 0.02), 4.0, (0.9, 2.0), 'Head', GOLD, mat=BRASS, k=8, sec=BLOCK)
    M.strand([(s * 9, 93, 121), (s * 14, 92, 125), (s * 16, 98, 128), (s * 14, 104, 127)], [(2.4, 2.4), (2.4, 2.2), (1.7, 1.6), (0.2, 0.2)], 'Head', sh(BONE_, 0.94), sec=H5, n=6, mat=BONE, up=(0, 1, 0), rigid=True, ends=('open', 'point'), tag='fang', bev=0)
    e = V(s * 17.6, 105.5, 97); out = unit(V(s * 0.86, 0.12, 0.62)); M.hull(e - out * 2.4, (6.2, 5.4, 4), 'Head', sh(DKB, 0.7), axes=(unit(cross((0, 1, 0), out)), (0, 1, 0), out), k=12, mat=PLAIN, bev=0, tag='socket'); i0 = len(M.P); M.hull(e + out * 0.4, (3.7, 3.4, 2.8), 'Head', hexc(0xff9a2a), axes=(unit(cross((0, 1, 0), out)), (0, 1, 0), out), k=14, mat=EYE, bev=0.05, tag='eye', lit=1.0); M.glow.update(range(i0, len(M.P))); M.hull(e + out * 2.9, (1.0, 2.0, 0.6), 'Head', hexc(0x1a0c08), axes=(unit(cross((0, 1, 0), out)), (0, 1, 0), out), k=8, mat=EYE, bev=0, tag='pupil', lit=1.0)
    M.strand([(s * 9, 110, 109), (s * 17, 112, 102), (s * 24, 115, 91)], [(3, 3), (5.6, 4), (2, 2)], 'Head', FU[2], sec=H5, n=6, mat=FUR, up=(0, 1, 0.3), rigid=True, tag='brow', ends=('round', 'round')); M.clump([(s * 24, 92, 78), (s * 33, 80, 74), (s * 31, 62, 66)], 15, 4, 'Head', FU[3], up=(s, 0, 0.2), st=4, under=True, tag='fur'); M.clump([(s * 20, 80, 86), (s * 25, 70, 82), (s * 20, 56, 76)], 11, 3.4, 'Head', FU[0], up=(s, 0, 0.2), st=4, under=True, tag='jaw')
    # its ears
    b = V(s * 15, 126, 74); a = unit(V(s * 0.62, 0.62, -0.18)); u = flat(V(0, 0, 1), a); f = cross(a, u) * s; rows = []
    for i, k in enumerate((0.62, 1.0, 0.92, 0.55, 0.08)): t = i / 4; c_ = b + a * 25 * t + u * 2.5 * math.sin(t * 3); w_ = 8.6 * k; rows.append([c_ + u * w_ + f * 0.4, c_ + u * w_ * 0.5 + f * 2.4 * (1 - t), c_ - f * 1.6 * (1 - t), c_ - u * w_ * 0.5 + f * 2.4 * (1 - t), c_ - u * w_, c_ - f * 4.0 * (1 - t) - f * 0.5])
    M.loft(rows, 'Ears', lambda q, n, t, f=f: mixc(FU[0], SN, 0.6) if n @ f > 0.3 else FU[2], hard=[1] * 6, mat=FUR, bev=0.1, ends=('round', 'point'), rigid=True, tag='ear', lit=0.25)
M.earr = (20, 22); M.jnt['Ears'] = [[18, 124, 0], [30, 124, 0]]
q = [(0, 128.5, 76), (0, 124, 88), (0, 114.5, 100), (0, 106, 111)]; M.strand(q, [(9, 1.6), (12, 2.0), (9.5, 1.8), (4.4, 1.4)], 'Head', IRON_, sec=[(8, 1, 1), (50, 1.0, 1), (90, 1.5, 1), (130, 1.0, 1), (172, 1, 1), (270, 0.8, 0)], n=7, mat=IRON, up=(0, 0.6, 0.5), rigid=True, ends=('round', 'round'), tag='plate_', bev=0.1); M.strand([(0, 118, 95), (0, 134, 108)], [(3.2, 3.2), (0.3, 0.3)], 'Head', IRONL, sec=ngon(5), n=3, mat=IRON, rigid=True, ends=('open', 'point'), tag='spike', bev=0)
M.strand([(-17, 84, 112), (-19.6, 98, 104), (-16, 111, 99), (0, 118.8, 95.5), (16, 111, 99), (19.6, 98, 104), (17, 84, 112), (0, 69, 116)], (1.0, 2.6), 'Head', LEAD, sec=BLOCK, n=19, close=True, mat=LEATHER, up=(0, 0.3, 1), rigid=True, tag='bridle', bev=0)
# ---- legs: short and strong, two toes to a hoof
def bleg(bone, s, hip, kn, an, r, fore):
    X = lambda q: V(q[0] * s, q[1], q[2]); a, k, b = X(hip), X(kn), X(an); M.part(bone, a, [[float(x) for x in k], [float(x) for x in b]]); up_ = lerp(a, k, 0.45) + V(s * r * 0.1, 0, 0)
    M.strand([a + V(0, r * 0.7, 0), up_, k], [(r * 1.05, r * 1.35), (r * 0.98, r * 1.15), (r * 0.62, r * 0.70)], bone, FU[1], sec=H7, n=7, mat=HIDE, up=(0, 0, 1), ends=('round', 'open'), rigid=True, tag='leg', lit=0.2); M.strand([k + V(0, r * 0.2, 0), lerp(k, b, 0.45), b, V(b[0], 7, b[2] + (3 if fore else 5))], [(r * 0.60, r * 0.66), (r * 0.50, r * 0.52), (r * 0.44, r * 0.46), (r * 0.46, r * 0.46)], bone, FU[2], sec=H6, n=9, mat=HIDE, up=(0, 0, 1), ends=('round', 'open'), rigid=True, tag='leg', lit=0.2); M.hull(k + V(0, 0, r * 0.3 * (1 if fore else 1)), (r * 0.52, r * 0.6, r * 0.42), bone, FU[3], k=10, mat=FUR, bev=0.1, tag='knee')
    z0 = b[2] + (4 if fore else 6)
    for e in (-1, 1): c = V(b[0] + e * r * 0.24, 4.2, z0 + r * 0.24); M.loft([[c + V(x * r * 0.25 * k_, y - 4.2, z * r * 0.46 * k_ + (0 if y < 1 else -1.2)) for x, z in ((1, 0.5), (0.3, 1.1), (-0.6, 1.0), (-1, 0.2), (-0.8, -0.8), (0.8, -0.8))] for y, k_ in ((0, 1.12), (5, 0.98), (9.5, 0.78))], bone, hexc(0x2e2622), hard=[1] * 6, mat=HORN, bev=0.1, ends=('round', 'round'), rad=[0.2] * 3, rigid=True, tag='hoof')
for s in (-1, 1): bleg('ArmFront' if s > 0 else 'ArmBack', s, (25, 80, 42), (27, 46, 46), (26, 17, 42), 15.5, True); bleg('LegFront' if s > 0 else 'LegBack', s, (24, 84, -52), (27, 50, -40), (25, 27, -62), 17, False)
M.strand([(0, 104, -80), (0, 102, -92), (3, 90, -98), (0, 78, -96)], [(3.2, 3.2), (2.6, 2.6), (2.0, 2.0), (1.4, 1.4)], 'Tail', FU[2], sec=H5, n=8, mat=FUR, rigid=True, ends=('open', 'round'), bev=0, tag='tail_'); M.clump([(0, 82, -97), (1, 72, -98), (-1, 60, -95)], 8, 4, 'Tail', DKB, up=(0, 0, -1), st=4, under=True, tag='tail_'); M.write('Boar', 150, beast=True, tris=(8600, 2500, 2100, 800), waist=60)
