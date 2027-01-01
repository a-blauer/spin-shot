# The Rattler: the many of the Long Night. Somebody's great-uncle, dug up and given a candle: all skull, a ribcage with a light in it, a sickle out of the shed, a scarf because it is cold.
from bone_kit import *
M = Folk('rattler', 144, grain=1.0, seed=361)
M.dye = {'skin': BONES_DYE, 'cloth': [0x7a3038, 0x4a5a3a, 0x6a4a7a, 0x8a5a2a]}
M.part('Body', (0, 52, -4)); M.part('Head', (0, 101, 0), [[0, 104, 2], [0, 92, 10]]); FL = (0, 66, 2); bc = lit_(bpaint(M, 0), FL, 17)
A = spine(M, [(0, 50, -5), (0, 62, -6.5), (0, 76, -9), (0, 89, -8), (0, 98, -4), (0, 107, 0)], 4.0, n=8, col=lit_(bpaint(M, 2), FL, 17))
hips(M, (0, 51, -1), 13.0, 10.5, 10.5, col=bc); ribs(M, A, 0.50, 0.77, 15.8, 16.5, n=3, r=2.65, drop=5.5, prof=(0.84, 1.0, 0.86), broken=((0, 1),), col=bc); girdle_(M, (18, 94, -2), (0, 94.5, 8), (0, 91, -9), 2.6)
p = skull(M, (0, 123, 4), (16.5, 17.5, 18.5), gape=0.22, slant=0.20, gaps=(1, 23))
# ---- the light in it: a stump of a candle in the bowl of its hips, the flame where a stomach would be
candle(M, (0, 51.5, 1.5), 4.0, 7.5, 'Body', drips=5, fs=1.25, drool=0.9); M.lathe([(0.01, 1.6), (5.6, 1.0), (7.6, -0.6), (8.4, -2.4), (6.0, -4.6), (0.01, -5.2)], (0, 51.8, 1.2), 'Body', WAX, seg=11, mat=PLAIN, tag='wax', lit=0.4, wav=0.05)
for s in (-1, 1): bleg(M, s, (8.0, 49, -1), (11.5, 28.5, 6), (10, 8, -4), 3.5, foot=(23, 13, 6.5), turn=0.26)
a, e, w = barm(M, 1, (18, 93, -2), (26, 73, -9), (27, 55, 5), 3.1, hand='fist', haft=(0.05, 0.50, 0.86), hs=1.18, aim=(0, -0.55, 0.83)); c, hx, sd, rh = M.grip
M.hold(); M.part('Prop', tuple(float(q) for q in c), None); sickle(M, c, hx, 'Prop'); M.let()
barm(M, -1, (18, 93, -2), (27, 73, -8), (30, 56, 7), 3.1, hand='open', hs=1.15, aim=(0.12, -0.62, 0.78), curl=(-0.30, -0.35, 0.50))
# ---- a strip of an old curtain, twice round the neck, one end over the shoulder
scarf(M, 103, 9.6, 9.0, 0.5, CL0, ends=(((7.5, 97.5, 9.5), (0.16, -1, 0.10), 27, 9.5, (0.1, 0.1, 1)), ((-5, 100.5, -9), (-0.25, -0.8, -0.45), 24, 9.0, (-0.1, 0.3, -1))))
# ---- a rope for a belt, and what is left of a pair of trousers
M.belt(49.5, -1.2, 13.6, 12.6, 3.0, col=ROPE_, mat=ROPE, b=0.05); loin(M, 48.5, -1.2, 12.6, 11.6, 16, n=6, cols=(sh(CL0, 0.62), sh(CL0, 0.52)), mat=CLOTH, b=0.05, wd=0.95)
M.write('Rattler', 144, kids={'Prop': 'ArmFront'}, tris=(9000, 2700, 1900, 720), vox=0.50, ground=0.4)
