# The Bomb Goblin: he carries the biggest bomb he could lift over his head, and it is already lit. Soot all over, his eyebrows gone, very happy.
from gob_kit import *
M = Folk('boomer', 140, grain=0.95, seed=111); M.part('Body', (0, 46, -3)); M.part('Head', (0, 80, 2), [[0, 88.4, 4], [0, 72, 4]]); M.part('Ears', (0, 97, 1)); M.part('Prop', (0, 148, 0))
SOOT = hexc(0x2a2622); TR = [(38, -3, 13, 11, 0), (48, -3, 16.4, 13.4, 0.16), (59, -2, 17, 13.6, 0.18), (70, -1, 18.4, 12.4, 0.04), (78, 1, 15.4, 10, 0), (83, 3, 9, 8, 0)]; flesh(M, TR, 69, 54, ribs=2, pec=0.6); M.trunk(TR, k=12, paint=lambda q, n, t: mixc(M.st(1), SOOT, 0.25 + 0.3 * sstep(66, 84, q[1])))
AP = []      # the apron: one hide from his chest to his shins, round him as far as his sides
for y, z, w, d, a in ((25, -1, 17.5, 19, 0.95), (36, -2, 18.4, 20, 1.15), (47, -3, 18.6, 19.6, 1.35), (59, -2, 18.8, 19.2, 1.25), (70, -1, 18.6, 16.0, 0.95), (79, 0.5, 17.0, 13.2, 0.80)):
    L_ = [(-a + 2 * a * i / 8) for i in range(9)]; AP.append([(math.sin(b) * (w + 1.0), y - 1.5 * abs(b), z + math.cos(b) * (d + 1.0)) for b in L_] + [(math.sin(b) * (w - 1.4), y - 1.5 * abs(b), z + math.cos(b) * (d - 1.4)) for b in L_[::-1]])
M.loft(AP, 'Body', hexc(0x6a4a32), hard=[1] * 18, C=[(0, q[4][1], q[4][2] - 9) for q in AP], mat=LEATHER, ends=('open', 'open'), rigid=True, tag='apron_', bev=0.02, lit=0.25); M.sew('plain_apron', ('apron_',), tris=(900, 380), soft=0.5)
M.strand([(-13, 78, 13.6), (-14, 85.5, 2), (-7, 82.5, -9.2), (7, 82.5, -9.2), (14, 85.5, 2), (13, 78, 13.6)], (0.7, 1.6), 'Body', LEAD, sec=BLOCK, n=13, mat=LEATHER, up=lambda q, t: unit(q - V(0, 78, 0)), bev=0, rigid=True, tag='strap', ends=('round', 'round')); M.belt(47, -3, 18.6, 15.8, 6, b=0.30, buckle=IRONL)
for i, (x, y, c) in enumerate(((-10, 62, 0.5), (4, 40, 0.7), (9, 66, 0.35))): M.dab(M.outside(), (x, y, 30), (3.6 + i, 2.8), 'Body', mixc(hexc(0x6a4a32), SOOT, c + 0.2), k=7, mat=PLAIN, tag='burn')
for i, x in enumerate((-15.5, 15.5)): bomb(M, (x, 41, 9), 5.6, 'Body', fuse=(0.2 * (1 if x > 0 else -1), 1, 0.2), band=False); 
loin(M, 47, -3, 17, 14.6, 17, n=6, gap=((0, 0.6), (5.6, 6.3)), cols=(CL0, sh(CL0, 0.8)), mat=CLOTH); neck(M, (0, 74, 0), (0, 87, 3), 7.6, col=mixc(M.st(1), SOOT, 0.4))
p = M.head((0, 95, 5), (18.5, 16.5, 17.5), nose=(0.50, 0.12, 0.20), ears=(1.60, 0.20, 0.30, 0.44), eye=(0.43, 0.20, 0.255), brow=(0.50, 0.58, 0.55), jaw=(1.06, 0.62, 1.0), tusks=((0.44, 0.34),), teeth=8, grin=0.24, lid=0.06, slit=False, wart=0, look=(0.0, 0.10), notch=1.6)
def soot(col):      # on everything of his face but where the goggles were
    def f(q, n, t): c = V(col(q, n, t) if callable(col) else col); d = min(math.dist(q[:2], p(s * 0.42, 0.20, 0)[:2]) for s in (-1, 1)) / M.hr; return mixc(c, SOOT, 0.62 * sstep(0.34, 0.44, d) * (0.65 + 0.35 * math.sin(q[0] * 0.9 + q[1] * 0.7)) * sstep(-8, 6, q[2]))
    return f
for q_ in M.src:
    if q_['role'] == 'Head' and q_['mat'] == GSKIN: q_['col'] = soot(q_['col'])
goggles(M, p, y=0.80, ex=0.40, r=0.28, z=0.66); M.tuft(p(0, 0.98, -0.2), [(-0.6, 1, 0.3), (0, 1, -0.2), (0.6, 0.9, 0.1), (0.2, 1, -0.6), (-0.4, 0.9, -0.5)], 13, 4.2, 'Head', SOOT, bend=(0.1, 0.4, -0.2))
for s in (-1, 1): M.leg(s, (8.5, 42, -3), (13.5, 26, 6), (12, 9, -3), 6, foot=(25, 13.5, 9), toes=3, pants=hexc(0x4e463e), wrap=(RAG, 0.4, 2) if s < 0 else None)
for s in (-1, 1): M.arm(s, (20, 76, 1), (34, 92, -1), (25, 116, 1), 5.2, hand='paw', hs=1.4, aim=(-0.10, 0.90, 0.1), curl=(-0.95, 0.2, 0), wrap=(hexc(0x5a4030), 0.42, 3), col=mixc(M.st(1), SOOT, 0.25))
bomb(M, (0, 150, 0), 27, 'Prop', fuse=(0.30, 1, 0.25)); [M.hull(V(0, 150, 0) + unit(V(math.cos(a), 0.05, math.sin(a))) * 27.4, 1.7, 'Prop', IRONL, k=8, mat=IRON, bev=0, tag='stud') for a in [i / 10 * TAU for i in range(10)]]
c = V(0, 150, 0); fp = lambda x, y: c + unit(V(x, y, 1.0)) * 27.6       # somebody has painted a skull on it
M.shard([fp(x, y) for x, y in ((-0.30, 0.10), (-0.20, 0.34), (0.20, 0.34), (0.30, 0.10), (0.16, -0.08), (0.15, -0.24), (-0.15, -0.24), (-0.16, -0.08))], (0, 0, 1), 0.4, 'Prop', hexc(0xe8e0c8), dome=2.4, mat=PLAIN, bev=0, tag='paint'); [M.shard([fp(s * 0.13 + 0.07 * math.cos(a), 0.10 + 0.07 * math.sin(a)) + V(0, 0, 1.6) for a in [i / 6 * TAU for i in range(6)]], (0, 0, 1), 0.4, 'Prop', BLACK, mat=PLAIN, bev=0, tag='paint') for s in (-1, 1)]
M.spread = {'Arm': -18.0, 'Leg': 7.0}; M.write('Boomer', 140, kids={'Prop': 'Body'})
