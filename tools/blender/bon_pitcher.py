# The Headpitcher: tall, loose, and always a little absent: he takes his own head off and bowls it at you. A bag of others hangs at his hip, for when it does not come back.
from bone_kit import *
M = Folk('pitcher', 172, grain=1.05, seed=365)
M.dye = {'skin': BONES_DYE, 'cloth': [0x5a6a8a, 0x8a7a4a, 0x6a5a7a]}
M.part('Body', (0, 66, -4)); M.part('Head', (0, 126, 4), [[0, 130, 4], [0, 118, 12]]); FL = (0, 81, 3); bc = lit_(bpaint(M, 0), FL, 18)
A = spine(M, [(0, 64, -5), (0, 77, -8), (0, 92, -12), (0, 107, -10), (0, 118, -3), (0, 127.0, 2.5)], 4.2, n=10, col=lit_(bpaint(M, 2), FL, 18))
hips(M, (0, 65, -1), 13.0, 11, 10.5, col=bc); ribs(M, A, 0.42, 0.76, 15.8, 17.5, n=4, r=2.55, drop=6.0, prof=(0.82, 1.0, 1.0, 0.84), broken=((1, 1), (0, -1)), col=bc); girdle_(M, (20, 113, -3), (0, 113, 8), (0, 109, -11), 2.8)
candle(M, (0, 65.5, 1.5), 4.1, 8.5, 'Body', drips=5, fs=1.25, drool=0.9); M.lathe([(0.01, 1.6), (5.8, 1.0), (7.8, -0.6), (8.6, -2.6), (6.0, -5), (0.01, -5.6)], (0, 65.8, 1.2), 'Body', WAX, seg=11, mat=PLAIN, tag='wax', lit=0.4, wav=0.05)
p = skull(M, (0, 145, 8), (16.0, 17.5, 18.0), gape=0.16, slant=-0.10, eye=(0.41, 0.04, 0.30, 0.33), gaps=(4,), brow=0.85, crack=((-0.10, 1.0, 0.0), (-0.24, 0.86, 0.42), (-0.10, 0.66, 0.70), (-0.24, 0.50, 0.84)), grin=-0.03)
# a bandage that holds his jaw up, tied in a bow on top
L = [(1.06, 0.30, 0.02), (0.84, -0.50, 0.06), (0.52, -1.02, 0.10), (0, -1.16, 0.14), (-0.52, -1.02, 0.10), (-0.84, -0.50, 0.06), (-1.06, 0.30, 0.02), (-0.84, 0.84, -0.02), (-0.44, 1.06, -0.04), (0, 1.11, -0.05), (0.44, 1.06, -0.04), (0.84, 0.84, -0.02)]; M.strand([p(*q) for q in L], (0.9, 4.0), 'Head', RAG, sec=[(0, 1, 1), (60, 1, 1), (120, 1, 1), (180, 1, 1), (270, 0.8, 0)], n=25, close=True, up=(0, 0, 1), mat=CLOTH, tag='plain', bev=0.06, rigid=True)
for s in (-1, 1): M.strand([p(0, 1.14, -0.05), p(s * 0.46, 1.48, -0.02), p(s * 0.58, 1.18, -0.06), p(0, 1.12, -0.05)], [(0.8, 2.6), (0.9, 3.4), (0.8, 2.8), (0.8, 2.0)], 'Head', sh(RAG, 1.05), sec=BLOCK, n=9, mat=CLOTH, up=(0, 0, 1), rigid=True, tag='plain', bev=0, ends=('round', 'round')); M.strip(p(s * 0.08, 1.12, -0.08), (s * 0.8, 0.1, -0.8), 13, 5, 'Head', RAG, (0, 1, 0.2), rag=0.1)
M.hull(p(0, 1.14, -0.05), (2.4, 2.2, 2.4), 'Head', sh(RAG, 0.95), k=10, mat=CLOTH, tag='plain', bev=0.1)
for s in (-1, 1): bleg(M, s, (8.5, 63, -1), (13, 36, 8), (11, 8, -5), 3.6, foot=(26, 14, 7), turn=0.26)
barm(M, 1, (20, 112, -3), (30, 86, -10), (31, 63, 6), 3.2, hand='open', hs=1.35, aim=(0.02, -0.72, 0.69), curl=(-0.35, -0.10, 0.60)); barm(M, -1, (20, 112, -3), (31, 87, -9), (33, 65, 5), 3.2, hand='open', hs=1.30, aim=(0.05, -0.80, 0.60), curl=(-0.45, -0.10, 0.45))
# the bag: a net, three skulls in it, a strap over the other shoulder
c = V(-20, 60, -14); [skull_(M, c + V(*o), s_, 'Body', look=l, jaw=True) for o, s_, l in (((-2, -2, 5), 8.6, (-0.75, 0.1, 0.65)), ((1, 11, -4), 8.0, (-0.5, 0.5, -0.5)), ((-3, -4, -10), 7.8, (-0.9, -0.1, -0.4)))]
for i in range(5): a0 = i / 5 * TAU; M.strand([c + V(0, 25, -2)] + [c + V(math.cos(a0 + 0.5 * t) * 14.5 * k, y, -3 + math.sin(a0 + 0.5 * t) * 15.5 * k) for t, k, y in ((1, 0.72, 17), (2, 1.0, 6), (3, 1.0, -5), (4, 0.62, -13))] + [c + V(0, -15, -3)], (0.75, 0.75), 'Body', ROPE_, sec=ngon(5), n=15, mat=ROPE, rigid=True, tag='net', bev=0); M.strand([c + V(0, 25, -2)] + [c + V(math.cos(a0 - 0.5 * t) * 14.5 * k, y, -3 + math.sin(a0 - 0.5 * t) * 15.5 * k) for t, k, y in ((1, 0.72, 17), (2, 1.0, 6), (3, 1.0, -5), (4, 0.62, -13))] + [c + V(0, -15, -3)], (0.75, 0.75), 'Body', ROPE_, sec=ngon(5), n=15, mat=ROPE, rigid=True, tag='net', bev=0)
M.strand([c + V(0, 24, -2), (-16, 98, 10), (-4, 112, 11), (9, 120, 6), (15, 118, -6), (4, 106, -17), (-12, 92, -18), c + V(0, 25, -4)], (1.1, 3.0), 'Body', CL0, sec=BLOCK, n=27, mat=CLOTH, up=lambda q, t: unit(V(q[0] * 0.6, 0.15, q[2] + 3)), rigid=True, tag='strap', bev=0.06)
# what is left of an apron
M.belt(63.5, -1.2, 13.8, 12.8, 3.2, col=LEAD, b=0.05); M.strip((0, 63, 12.5), (0, -1, 0.05), 27, 17, 'Body', CL0, (0, 0.05, 1), n=5, wave=0.3, rag=0.14); M.strip((6, 63, -13), (0.1, -1, -0.1), 22, 15, 'Body', sh(CL0, 0.9), (0, 0.05, -1), n=5, wave=0.4, rag=0.2)
M.write('Headpitcher', 172, tris=(9200, 2800, 1900, 720), vox=0.55, ground=0.4)
