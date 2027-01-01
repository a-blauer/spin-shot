# The Grave Guard: he was buried with everything he had, and has it on. A kettle helm, a breastplate with a hole where somebody was lucky once, a lid for a shield.
from bone_kit import *
M = Folk('guard', 190, grain=1.1, seed=367)
M.dye = {'skin': BONES_DYE, 'cloth': [0x4a3a6a, 0x6a2e3a, 0x3a4a5e]}; IR, IRD, IRL = hexc(0x6e6a68), hexc(0x4a4644), hexc(0x94908c)
rust = lambda c, k=1.0: (lambda q, n, t=None: sh(mixc(V(c), hexc(0x8a4a28), 0.62 * sstep(0.30, 0.75, math.sin(q[0] * 0.21 + 1.3 * math.sin(q[1] * 0.17)) * math.sin(q[1] * 0.19 + q[2] * 0.23))), k))
M.part('Body', (0, 70, -4)); M.part('Head', (0, 130, 4), [[0, 134, 6], [0, 120, 14]]); FL = (0, 90, 4); bc = lit_(bpaint(M, 0), FL, 20)
A = spine(M, [(0, 68, -5), (0, 82, -8), (0, 98, -12), (0, 114, -11), (0, 124, -4), (0, 136, 4)], 5.0, n=9, col=lit_(bpaint(M, 2), FL, 20))
hips(M, (0, 69, -1), 17, 13, 13, col=bc); ribs(M, A, 0.44, 0.76, 22, 20, n=4, r=3.1, drop=6.5, prof=(0.84, 1.0, 1.0, 0.86), col=bc); girdle_(M, (27, 120, -3), (0, 120, 10), (0, 116, -12), 3.4); fire(M, (0, 83, 7), 7.4, 'Body'); M.lathe([(0.01, 2.6), (7, 1.6), (9.6, -0.6), (7.6, -4), (0.01, -5)], (0, 82, 5), 'Body', WAX, seg=11, mat=PLAIN, tag='wax', lit=0.4, wav=0.05); M.strand([(0, 79, 4), (0, 73, 0)], [(5, 4.6), (7, 6)], 'Body', WAX, sec=ngon(8), n=4, mat=PLAIN, tag='wax', lit=0.4, rigid=True, bev=0.08)
p = skull(M, (0, 149, 8), (17.5, 18, 19), gape=0.20, slant=0.26, brow=1.15, jaw=(1.06, 1.15), gaps=(4, 21), crack=None)
# ---- the kettle helm: a bowl with a wide brim, a ridge over it, rivets, a dent
top = p(0, 0.42, -0.04); m = M.hr
M.lathe([(0.01, 21.5), (6.5, 20.4), (13.5, 16.4), (18.2, 10.0), (20.2, 3.0), (20.6, 0.6), (23.0, -0.8), (28.5, -3.8), (29.4, -4.8), (28.0, -5.2), (22.0, -2.6), (19.4, -1.4)], top, 'Head', rust(IR), seg=18, sx=1.0, sz=1.06, mat=IRON, tag='helm', crease=24, wav=0.03)
M.strand([top + V(0, 2.0, -21.8), top + V(0, 13.0, -17.0), top + V(0, 21.4, -6.0), top + V(0, 21.4, 6.0), top + V(0, 13.0, 17.4), top + V(0, 1.2, 22.6)], [(1.5, 1.6), (2.0, 2.2), (2.2, 2.6), (2.2, 2.6), (2.0, 2.2), (1.5, 1.6)], 'Head', rust(IRL), sec=BLOCK, n=15, mat=IRON, up=lambda q, t: unit(V(0, q[1] - top[1] + 2, q[2] - top[2])), rigid=True, tag='helm', bev=0.1, ends=('round', 'round'))
for i in range(10): a = (i + 0.5) / 10 * TAU; M.hull(top + V(math.sin(a) * 20.9, 1.6, math.cos(a) * 22.2), 1.35, 'Head', IRL, k=8, mat=IRON, bev=0, tag='stud')
for s in (-1, 1): M.strand([p(s * 1.10, 0.36, 0.10), p(s * 1.02, -0.5, 0.06), p(s * 0.60, -1.12, 0.22), p(0, -1.24, 0.34)], [(0.9, 2.2), (0.9, 2.2), (0.9, 2.2), (0.9, 2.4)], 'Head', LEAD, sec=BLOCK, n=9, mat=LEATHER, up=(s, 0, 0.3), rigid=True, tag='strap', bev=0.05)
# ---- a breastplate: two halves of iron over the ribs, a hole low on the left through which one sees the fire
PL = []; kk = 17
for y, w, d, z, in ((98.5, 22.5, 22.0, -3.3), (102, 24.3, 24.0, -3.7), (107, 25.2, 24.5, -4), (113, 24.8, 22.0, -3.5), (119, 21.5, 16.5, -2)): PL.append([(math.sin(a) * w, y - (3.0 * math.cos(a) ** 2 if y < 100 else 0) + (3.5 * math.cos(a) ** 4 * -1 if y > 117 else 0), z + math.cos(a) * d * (1.06 if abs(a) < 0.5 else 1.0)) for a in np.linspace(-1.75, 1.75, kk)])
rows = [[V(q) for q in r] for r in PL]
hole = lambda u, v: False
M.sheet(rows, (0, 0, 1), 1.5, "Body", rust(IR), hard=[1] + [0] * (kk - 2) + [1], mat=IRON, rigid=True, tag='plate', bev=0.05, lit=0.3, back=rust(IRD, 0.6)); M.strand([r for r in rows[0]], (1.4, 1.5), 'Body', rust(IRL), sec=ngon(6), n=29, mat=IRON, up=(0, 1, 0), rigid=True, tag='plate', ends=('round', 'round'), bev=0.05); M.strand([r for r in rows[-1]], (1.4, 1.5), 'Body', rust(IRL), sec=ngon(6), n=29, mat=IRON, up=(0, 1, 0), rigid=True, tag='plate', ends=('round', 'round'), bev=0.05)
M.strand([lerp(V(rows[j][8]), V(rows[j][8]), 0) + V(0, 0, 0.8) for j in range(5)], [(1.2, 1.4)] * 5, 'Body', rust(IRL), sec=ngon(5), n=9, mat=IRON, up=(0, 0, 1), rigid=True, tag='plate', bev=0.05, ends=('round', 'round'))
for s in (-1, 1): M.strand([(s * 15, 119, 13), (s * 17, 126, 2), (s * 15, 120, -13), (s * 19, 104, -16), (s * 23.5, 96, -8)], (1.0, 2.8), 'Body', LEAD, sec=BLOCK, n=13, mat=LEATHER, up=lambda q, t: unit(V(q[0] * 0.5, q[1] - 108, q[2])), rigid=True, tag='strap', bev=0.05)
CP = (hexc(0x6e6a68), hexc(0x62605e), hexc(0x7a7674)); pauldron(M, (27.5, 117.5, -3), (1, 0.12, 0), 9.2, cols=CP, k=3, spikes=0, fall=0.46); pauldron(M, (-27.5, 117.5, -3), (-1, 0.12, 0), 9.2, cols=CP, k=3, spikes=0, fall=0.46)
# ---- what is left of his colours, and a belt over them
M.belt(75, -2, 20, 18, 5.5, col=LEAD, b=0.05, buckle=GOLD); loin(M, 73, -2, 18.5, 16.5, 30, n=8, cols=(CL0, sh(CL0, 0.86)), mat=CLOTH, b=0.06, wd=0.98)
for s in (-1, 1):
    bleg(M, s, (11, 67, -1), (16, 38, 9), (14, 9, -4), 4.4, foot=(28, 16, 8), turn=0.26, shoe=True); L_ = 'LegFront' if s > 0 else 'LegBack'; b = V(s * 14, 9, -4); f = unit(V(s * 0.26, 0, 1)); x = cross((0, 1, 0), f)
    M.loft([[V(b[0], 0.4, b[2]) + f * 30 * u + x * sx * 9.0 * wd + V(0, hy * 11 * ht, 0) for sx, hy in ((1, 0), (0.96, 0.55), (0.45, 1), (-0.45, 1), (-0.96, 0.55), (-1, 0))] for u, wd, ht in ((-0.36, 0.55, 0.9), (-0.18, 0.82, 1.35), (0.08, 0.86, 1.30), (0.34, 0.98, 0.85), (0.58, 0.96, 0.62), (0.76, 0.66, 0.42))], L_, rust(IRD), hard=[1] * 6, mat=IRON, bev=0.1, ends=('round', 'round'), rad=[2] * 6, rigid=True, tag='foot')
    M.strand([b + V(0, 2, 0), b + V(0, 9, 0), b + V(s * 0.6, 17, 3)], [(8.0, 8.0), (7.4, 7.4), (8.6, 8.6)], L_, rust(IRD), sec=ngon(9), n=6, mat=IRON, rigid=True, tag='boot', ends=('open', 'open'), bev=0.08); ring_(M, b + V(s * 0.6, 17, 3), (0, 1, 0), 8.7, (1.1, 1.5), L_, rust(IRL), k=10)
    M.shield_(V(s * 16.4, 39, 15.2), (s * 0.15, 0.1, 1), 7.5, L_, rust(IR), k=8, dome=0.34)
# ---- the sword: broad, short, notched like a saw
a, e, w = barm(M, 1, (28, 119, -3), (39, 93, -10), (40, 70, 8), 4.1, hand='fist', haft=(0.04, 0.44, 0.90), hs=1.20, aim=(0, -0.60, 0.80)); c, hx, sd, rh = M.grip; M.hold()
pole(M, c - hx * 9, c + hx * 8, 2.1, 'ArmFront', LEAD, mat=LEATHER, k=7, n=4); M.hull(c - hx * 11.5, 3.6, 'ArmFront', rust(IRD), k=12, mat=IRON, bev=0.08, tag='pommel'); aa, bb, x, y, z = frame(M, c, c + hx, (0, 0.6, -0.8)); M.strand([c + hx * 9 - y * 11, c + hx * 10, c + hx * 9 + y * 11], [(1.6, 2.2), (2.0, 2.8), (1.6, 2.2)], 'ArmFront', rust(IRL), sec=BLOCK, n=7, mat=IRON, up=tuple(hx), rigid=True, tag='guard', bev=0.1, ends=('round', 'round'))
SW = []; n_ = 15
for i in range(n_): u = i / (n_ - 1); wd = (6.6 + 1.6 * u) if u < 0.82 else 8.2 * (1 - (u - 0.82) / 0.18) ** 0.7 + 0.2; no = 2.2 * (i in (4, 7, 11)); q = c + hx * (11 + 56 * u); SW.append([q + x * 1.5 * (1 - 0.5 * u), q - y * (wd - no), q - x * 1.5 * (1 - 0.5 * u), q + y * (wd - 1.6 * (i in (5, 9)))])
M.loft(SW, 'ArmFront', rust(hexc(0x8a8884)), hard=[1] * 4, mat=IRON, bev=0.05, ends=('open', 'point'), rad=[0.3] * n_, rigid=True, tag='blade'); M.let()
# ---- the lid of his coffin: planks, two iron straps, a skull carved in the middle, a grip of rope behind
a, e, w = barm(M, -1, (28, 119, -3), (36, 96, 6), (24, 86, 28), 4.1, hand='fist', haft=(0.0, 1.0, 0.0), hs=1.15, aim=(0.5, -0.1, 0.86)); c2 = V(-22, 92, 41); nn = unit(V(-0.20, 0.06, 1)); xx = unit(cross((0, 1, 0), nn)); yy = cross(nn, xx); W_ = lambda v: float(np.interp(v, (-62, 30, 58, 62), (15, 29, 18.5, 17))); WD = [hexc(0x6a4428), hexc(0x7a5230), hexc(0x5c3a22), hexc(0x744c2c), hexc(0x664026)]; M.hold(); M.part('Prop', tuple(float(q) for q in M.grip[0]), None)
for i in range(5):
    u0, u1 = -1 + 0.4 * i + 0.012, -1 + 0.4 * (i + 1) - 0.012; rr = []
    for v in (-62, -30, 0, 30, 46, 62): k = W_(v); j = M.rr.uniform(-1.2, 1.2) * (abs(v) > 60); rr.append([c2 + xx * u * k + yy * (v + j) + nn * zz for u, zz in ((u1, 2.0), (u0, 2.0), (u0, -2.0), (u1, -2.0))])
    M.loft(rr, 'Prop', WD[i], hard=[1] * 4, mat=WOOD, bev=0.06, ends=('round', 'round'), rad=[0.4] * 6, rigid=True, tag='shield')
for v in (-40, 40): k = W_(v) + 0.6; M.strand([c2 + xx * -k + yy * v + nn * -1.5, c2 + xx * -k + yy * v + nn * 2.9, c2 + yy * v + nn * 3.3, c2 + xx * k + yy * v + nn * 2.9, c2 + xx * k + yy * v + nn * -1.5], (1.0, 4.0), 'Prop', rust(IRD), sec=BLOCK, n=13, mat=IRON, up=tuple(yy), rigid=True, tag='shield', bev=0.08, ends=('round', 'round')); [M.hull(c2 + xx * u * k * 0.8 + yy * v + nn * 4.2, 1.7, 'Prop', IRL, k=8, mat=IRON, bev=0, tag='stud') for u in (-1, -0.33, 0.33, 1)]
rim = [(-15, -62), (-29, 30), (-17, 62), (17, 62), (29, 30), (15, -62)]; M.strand([c2 + xx * a_ + yy * b_ for a_, b_ in rim], (1.7, 2.6), 'Prop', rust(IR), sec=BLOCK, n=31, close=True, up=lambda q, t: tuple(nn), mat=IRON, rigid=True, tag='shield', bev=0.06)
skull_(M, c2 + yy * 8 + nn * 5.0, 11.5, 'Prop', look=tuple(nn), col=hexc(0xa88a5a), jaw=True)
for s in (-1, 1): M.strand([c2 + yy * (-12 + 0 * s) + xx * s * 15 + nn * 3.4 + yy * 6, c2 + yy * -14 + nn * 4.2, c2 + xx * -s * 15 + yy * -32 + nn * 3.4], [(1.3, 2.6), (1.5, 3.0), (1.3, 2.6)], 'Prop', hexc(0xa88a5a), sec=ngon(6), n=7, mat=WOOD, up=tuple(nn), rigid=True, tag='shield', ends=('round', 'round'), bev=0.1)
M.let(); M.write('GraveGuard', 190, kids={'Prop': 'ArmBack'}, tris=(9200, 2800, 1900, 740), vox=0.60, ground=0.4)
