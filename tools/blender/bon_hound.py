# The Bone Hound: somebody's good dog, still faithful, to the wrong people. All jaw and ribs, a fire where his supper was, a collar with his name on it.
from bone_kit import *
M = Folk('hound', 104, grain=1.0, seed=363); M.spread = {}
M.dye = {'skin': BONES_DYE, 'cloth': [0x8a2e34, 0x3e6a5a, 0x7a5a2a]}; M.boneof = {'Body': lambda p, t: 'Chest' if p[2] > -4 else 'Hip'}
FL = (0, 53, 10); bc = lit_(bpaint(M, 0), FL, 18); M.part('Body', (0, 62, 0)); M.part('Head', (0, 84, 44), None); M.part('Tail', (0, 64, -43), [[0, 64, -43], [0, 92, -70]])
A = spine(M, [(0, 62, -42), (0, 67, -26), (0, 68, -6), (0, 70, 14), (0, 74, 30), (0, 83, 44), (0, 88, 50)], 3.9, n=10, back=(0, 1, 0), col=lit_(bpaint(M, 2), FL, 18))
hribs(M, A, 0.34, 0.68, 13.0, 30, n=4, r=2.35, col=bc, prof=(0.78, 1.0, 1.0, 0.80), broken=((1, 1),)); fire(M, (0, 47, 8), 6.0, 'Body')
M.lathe([(0.01, 2.2), (4.6, 1.4), (6.0, -0.4), (4.0, -2.4), (0.01, -3.0)], (0, 46, 8), 'Body', WAX, seg=10, mat=PLAIN, tag='wax', lit=0.4, wav=0.06)
for s in (-1, 1):      # the wings of the hips, the shoulder blades
    m0 = len(M.src); M.strand([(s * 2, 64, -44), (s * 7, 69, -36), (s * 9, 62, -38)], [(3.4, 3.0), (4.6, 3.0), (3.6, 3.2)], 'Body', bpaint(M, 0), sec=ngon(7), n=7, mat=GSKIN, ends=('round', 'round'), tag='pelvis', up=(s, 0.4, 0)); M.strand([(s * 3.5, 79, 22), (s * 8.5, 72, 24), (s * 10, 62, 27)], [(5.4, 1.9), (4.8, 2.0), (3.2, 2.6)], 'Body', bpaint(M, 0), sec=ngon(7), n=7, mat=GSKIN, ends=('round', 'round'), tag='yoke', up=(s, 0.5, 0)); soft_(M, m0, 0.4)
    bleg(M, s, (9.0, 61, -38), (11.0, 39, -27), (9.5, 17, -44), 3.1, foot=(19, 11, 7), toes=3, turn=0.10, twin=False); L_ = 'LegFront' if s > 0 else 'LegBack'; M.strand([(s * 9.5, 17, -44), (s * 9.6, 6, -38)], [2.6, 2.8], L_, bpaint(M, 0, 0.5, 0, 26), sec=ngon(7), n=4, mat=GSKIN, ends=('round', 'round'), tag='foot')
    bleg(M, s, (10.0, 61, 27), (11.5, 38, 20), (10, 9, 25), 3.0, foot=(18, 11, 7), toes=3, turn=0.08, twin=False, bone='ArmFront' if s > 0 else 'ArmBack')
m0 = len(M.src); TP = [(0, 64, -43), (0, 69, -53), (0, 79, -61), (0, 91, -64), (0, 101, -60)]; A2 = Axis([V(q) for q in TP], [3] * 5); k = 13; M.strand([A2.C[int(i / (k - 1) * (A2.n - 1))] for i in range(k)], [(3.2 * (1.12 if i % 2 else 0.74) * (1 - 0.5 * i / k),) * 2 for i in range(k)], 'Tail', bpaint(M, 2), sec=ngon(6), n=k, mat=GSKIN, ends=('round', 'round'), tag='vert'); soft_(M, m0, 0.2)
p = dogskull(M, (0, 88, 48), 42, 13.5, 13.5, gape=0.34, pitch=-0.10)
M.part('Ears', tuple(float(x) for x in p(0, 0.72, 0.04))); HD = hexc(0x5a4232); ek = []
for s in (-1, 1):      # its ears are the one thing the worms have left: hide, one up, one that has always hung
    b = p(s * 0.66, 0.74, 0.06); up_ = s < 0; pts = [b, b + V(s * 3.4, 5.0, -1.5), b + V(s * 8.2, 5.2, -1.0), b + V(s * 12.5, -1.5, 1.5), b + V(s * 13.0, -8.5, 3.0)] if not up_ else [b, b + V(s * 2.4, 6.5, -1.0), b + V(s * 5.2, 11.5, -1.2), b + V(s * 9.5, 13.0, 1.0), b + V(s * 13.0, 10.0, 4.0)]
    M.strand(pts, [(2.2, 1.5), (4.2, 1.3), (5.0, 1.2), (4.2, 1.1), (0.8, 0.7)], 'Ears', lambda q, n, t, s=s: sh(HD, 1.15 if n[2] < 0.1 else 0.78), sec=[(0, 1, 1), (60, 0.8, 0), (120, 0.8, 0), (180, 1, 1), (240, 0.8, 0), (300, 0.8, 0)], n=10, mat=LEATHER, up=(0, 0.35, -1) if up_ else (0, 1, -0.4), ends=('round', 'point'), rigid=True, tag='earx', bev=0.05, jag=0.05)
M.jnt['Ears'] = [[float(p(0.66, 0, 0)[0]), float(p(0, 0.72, 0)[1]), 0], [30, float(p(0, 0.72, 0)[1]), 0]]
q = V(0, 82, 42); n_ = unit(V(0, 0.62, 0.78)); ring_(M, q, n_, 8.6, (1.9, 4.2), 'Body', CL0, mat=LEATHER, k=14, tag='plain', sec=BLOCK)
for i in range(7): a = (i / 7 + 0.07) * TAU; x = V(1, 0, 0); y = cross(n_, x); d = x * math.cos(a) + y * math.sin(a); M.strand([q + d * 9.8, q + d * 15.0], [(1.9, 1.9), (0.1, 0.1)], 'Body', IRONL, sec=ngon(5), n=3, mat=IRON, rigid=True, ends=('open', 'point'), tag='spike', bev=0)
M.lathe([(0.01, 0.6), (4.4, 0.5), (4.6, 0), (4.4, -0.5), (0.01, -0.6)], (0, 69.5, 46.5), 'Body', GOLD, axis=(0, 0.1, 1), ahead=(0, 1, 0), seg=10, mat=BRASS, tag='tagg', crease=30)
M.write('BoneHound', 104, beast=True, lean=0.6, tris=(8200, 2500, 1700, 640), vox=0.50, waist=40, ground=0.4)
