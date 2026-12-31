# The Slicer: thin, quick and proud of it. A cloth over his nose, another round his brow with its ends flying, a curved knife in each hand and more in the straps.
from gob_kit import *
M = Folk('slicer', 142, grain=0.95, seed=81); M.part('Body', (0, 56, -3)); M.part('Head', (0, 94, 5), [[0, 102, 8], [0, 88, 8]]); M.part('Ears', (0, 112, 4))
TR = [(47, -3, 11.4, 9.4, 0), (57, -3, 11.6, 9.4, 0.04), (68, -2, 13.6, 10.4, 0.04), (80, 0, 17, 11.6, 0.02), (89, 2, 15, 10, 0), (95, 4, 8, 7, 0)]; flesh(M, TR, 81, 64, ribs=3, pec=0.8); M.trunk(TR, k=12, paint=lambda q, n, t: mixc(M.st(0), M.pale, 0.40 * max(0.0, n[2])))
for s in (-1, 1): M.strand(M.lay([(s * 13, 91, 5), (s * 6, 82, 5), (-s * 3, 71, 5), (-s * 10, 60, 5)], d=0.7), (3.0, 0.9), 'Body', LEAD, sec=[(10, 1, 1), (90, 0.8, 0), (170, 1, 1), (270, 0.6, 0)], n=8, mat=LEATHER, ends=('round', 'round'), rigid=True, tag='strap', bev=0.08, lit=0.3); M.strand(M.lay([(s * 13, 91, -6), (s * 5, 80, -6), (-s * 4, 70, -6), (-s * 10, 60, -6)], d=0.7, frm=(0, 0, -1)), (3.0, 0.9), 'Body', LEAD, sec=[(10, 1, 1), (90, 0.8, 0), (170, 1, 1), (270, 0.6, 0)], n=8, up=(0, 0, -1), mat=LEATHER, ends=('round', 'round'), rigid=True, tag='strap', bev=0.08, lit=0.3)
for i, (x, y) in enumerate(((7.4, 84), (3.4, 78), (-0.8, 72))): c = M.lay([(x, y, 5)], d=1.8)[0]; pole(M, c + V(0.6, 1, 0.4), c + V(3.4, 6.4, 1.2), 0.9, 'Body', LEAL, mat=LEATHER, k=5, n=2); blade(M, c + V(0.6, 1, 0.4), c + V(-4, -7.6, 0.2), 2.8, 0.5, 'Body', prof=(0.8, 1, 0.8, 0.05))
M.belt(55, -3, 13.6, 11.4, 5.6, b=0.08, col=LEAD, buckle=IRONL); loin(M, 55, -3, 12.8, 10.8, 25, cols=(CL0, sh(CL0, 0.82)), n=7, mat=CLOTH, wd=0.95); pouch(M, (-13, 49, 3), 5.0, 'Body', LEA, out=(-0.8, 0, 0.5)); neck(M, (0, 87, 2), (0, 99, 6), 6)
p = M.head((0, 109, 9), (16.5, 16.5, 17.5), nose=(0.62, 0.30, 0.19), ears=(1.95, 0.30, 0.55, 0.36), eye=(0.42, 0.20, 0.20), brow=(0.22, 0.52, 0.9), jaw=(0.86, 0.10, 0.85), tusks=(), teeth=4, grin=0.0, lid=0.50, wart=0, notch=1.6, earskin=(0.30, 0.13)); band_on(M, p, 0.60, 0.17, col=CL0, tilt=-0.02)
# the cloth over his face: from the bridge of his nose down over the jaw to a point, tied behind
R_ = []
for i, (y, k, zz) in enumerate(((-0.20, 1.04, 0.02), (-0.36, 1.09, 0.03), (-0.58, 1.10, 0.05), (-0.88, 1.02, 0.06), (-1.20, 0.66, 0.02))):
    r = []
    for j in range(9): a = (j / 8 - 0.5) * 2 * (1.62 if i < 3 else 1.5 if i == 3 else 1.1); nose_ = 0.0; r.append(p(math.sin(a) * k * 1.0, y + (0.27 * abs(math.sin(a)) ** 0.8 if i == 0 else 0.12 * abs(math.sin(a)) if i == 1 else -0.03 * abs(math.sin(a))), math.cos(a) * k * 0.98 + nose_ + zz - 0.02))
    R_.append(r)
M.loft(R_, 'Head', sh(CL0, 0.84), hard=[1] * 9, C=[p(0, y, 0) for y in (-0.20, -0.36, -0.58, -0.88, -1.20)], closed=False, mat=CLOTH, rigid=True, tag='bandana', bev=0.06, lit=0.3); M.boneof = {'Head': lambda q, tg: 'Jaw' if tg in M.JAWS else ({'Jaw': 0.8 * sstep(103.5, 99, q[1]), 'Head': 1 - 0.8 * sstep(103.5, 99, q[1])} if tg == 'bandana' and q[1] < 104 else 'Head')}
G_ = girdle(M, p, -0.42, n=20, out=0.7); M.strand([G_[k] for k in range(5, 16)], (0.9, 4.2), 'Head', sh(CL0, 0.80), sec=ngon(6, 90), n=15, up=(0, 1, 0), mat=CLOTH, ends=('round', 'round'), rigid=True, tag='bandana', bev=0.06); M.hull(G_[10] + V(0, 0, -1), (3, 2.8, 2.2), 'Head', sh(CL0, 0.8), k=10, mat=CLOTH, tag='bandana', bev=0.1)      # tied behind his neck
for s in (-1, 1): M.leg(s, (7.5, 52, -3), (11, 32, 7), (10, 9, -4), 5.2, foot=(25, 11, 7.6), toes=3, wrap=(hexc(0x4a4038), 0.8, 5), pants=hexc(0x4a4244))
for s in (-1, 1):
    a, e, w = M.arm(s, (19, 87, 1), (29, 67, -6), (30, 48, 10), 4.7, hand='fist', haft=(0.10, 0.30 if s > 0 else -0.25, 0.95), hs=1.3, aim=(0, -0.70, 0.72), wrap=(hexc(0x4a4038), 0.75, 5)); c, hx, sd, rh = M.grip; M.hold(); knife(M, c, hx, 31 if s > 0 else 27, 'ArmFront' if s > 0 else 'ArmBack', w=6.2, up=(0, 1, 0), curve=0.20 if s > 0 else 0.16); M.let()
M.write('Slicer', 142)
