# The Mourner: she came to one funeral too many and never went home. No feet, a veil that has grown onto her, a wreath of roses gone black; where her eyes were it is light and cold.
from cult_kit import *
M = Folk('mourner', 190, grain=1.1, seed=385); M.skinkind = 6; M.dye = {'skin': [0xb8ccd8, 0xa8c4cc, 0xc4d0e0], 'cloth': [0x8a4a5a, 0x7a4a6a]}; CY, CYL = hexc(0x6af0e0), hexc(0xd8fff4)
M.part('Body', (0, 92, -4)); M.part('Head', (0, 146, 2), [[0, 152, 6], [0, 136, 16]])
pale, deepc = sh(M.st(1), 1.10), mixc(M.st(0), hexc(0x24485c), 0.50)
def vp(q, n, t=None): u = sstep(8, 120, float(q[1])); return mixc(deepc, pale, u)
fw.SOFT.update({'veil': 0.45, 'wisp': 0.22, 'fold_': 0.28})
K = 20; RG = [(34, -10, 13, 11), (48, -9, 19, 16), (66, -7, 20.5, 17), (84, -5, 18.0, 14.5), (98, -4, 16.5, 13.0), (114, -2, 18.5, 14), (128, 0, 20.5, 13.5), (138, 1, 17.0, 12.5), (146, 2, 12.5, 11.0)]
M.loft([[(math.sin(a) * w * (1 + (0.07 if j % 2 else -0.05) * (1 if y < 100 else 0.3)), y, z + math.cos(a) * d * (1 + (0.07 if j % 2 else -0.05) * (1 if y < 100 else 0.3))) for j, a in enumerate([i / K * TAU for i in range(K)])] for y, z, w, d in RG], 'Body', vp, hard=[1] * K, mat=GSKIN, bev=0.1, ends=('round', 'round'), rigid=True, tag='veil')
R = random.Random(7)
for i in range(13):      # what trails below her: points of cloth, long and short, all blown back
    a = i / 13 * TAU + 0.1; d = V(math.sin(a), 0, math.cos(a)); b = V(0, 52, -9) + d * V(16, 0, 13.5); L = R.uniform(30, 52) * (1.15 if d[2] < 0 else 0.85); back = V(0, 0, -1) * L * 0.42; M.strand([b + V(0, 30, 2) - d * 3.5, b + V(0, 12, 0) - d * 0.6, b + d * 1.5 - V(0, L * 0.30, 0), b - d * 1.0 - V(0, L * 0.68, 0) + back * 0.45, b - d * 4 - V(0, L, 0) + back], [(2.0, 1.4), (5.6, 2.6), (5.8, 2.8), (4.2, 2.1), (0.6, 0.5)], 'Body', vp, sec=ngon(7, 90), n=13, mat=GSKIN, up=tuple(d), ends=('round', 'point'), rigid=True, tag='wisp', bev=0.08)
for i in range(14):      # folds that fall from under her arms and from the waist
    a = (i + R.uniform(-.25, .25)) / 14 * TAU; d = V(math.sin(a), 0, math.cos(a)); M.strand([V(0, 104, -3) + d * V(16.0, 0, 12.5), V(0, 80, -5) + d * V(19.2, 0, 15.6), V(0, 52, -9) + d * V(19.8, 0, 16.6)], [(0.8, 0.8), (2.2, 2.2), (2.6, 2.4)], 'Body', lambda q, n, t: sh(vp(q, n), 1.05), sec=ngon(6, 90), n=9, mat=GSKIN, up=tuple(d), ends=('round', 'round'), rigid=True, tag='fold_', bev=0.08)
# ---- her head under the veil, the face pressed through it
p = lambda x, y, z: V(x * 15.5, 161 + y * 17.5, 9 + z * 16.5); M.hp = p; M.hr = 16.5; hc = lambda q, n, t=None: mixc(pale, sh(M.st(1), 1.16), sstep(0.0, 0.8, float(n[2])))
M.loft([[p(math.sin(a) * w, y, (math.cos(a) * (f if math.cos(a) > 0 else b))) for a in [j / 16 * TAU for j in range(16)]] for y, w, f, b in ((-1.10, 0.42, 0.66, 0.60), (-0.80, 0.66, 0.90, 0.86), (-0.40, 0.90, 0.97, 1.02), (0.05, 1.0, 1.0, 1.10), (0.45, 0.98, 0.95, 1.08), (0.78, 0.76, 0.72, 0.86), (0.98, 0.36, 0.32, 0.46))], 'Head', hc, hard=[1] * 16, mat=GSKIN, bev=0.1, ends=('round', 'round'), rigid=True, tag='veil')
for s in (-1, 1):
    M.strand([p(s * 0.10, 0.34, 0.96), p(s * 0.42, 0.34, 0.97), p(s * 0.82, 0.06, 0.66)], [2.0, 2.7, 1.6], 'Head', hc, sec=ngon(7), n=7, mat=GSKIN, ends=('round', 'round'), up=(0, 0, 1), tag='wbrow', bev=0.08); M.strand([p(s * 0.20, -0.20, 0.98), p(s * 0.52, -0.30, 0.90), p(s * 0.78, -0.52, 0.58)], [1.6, 2.8, 1.8], 'Head', hc, sec=ngon(7), n=7, mat=GSKIN, ends=('round', 'round'), up=(0, 0, 1), tag='wbrow', bev=0.08)
    M.strand([p(s * 0.55, 0.92, 0.30), p(s * 1.05, 0.42, 0.24), p(s * 1.14, -0.30, 0.16), p(s * 1.06, -1.00, 0.02), p(s * 1.22, -1.75, -0.18)], [(2.6, 2.2), (4.2, 2.8), (5.0, 3.0), (5.6, 3.0), (2.0, 1.4)], 'Head', hc, sec=ngon(8), n=13, mat=GSKIN, up=(s, 0, 0.3), ends=('round', 'point'), rigid=True, tag='fold_', bev=0.08)      # the veil beside her face
for i in range(5): x = (i - 2) * 0.42; M.strand([p(x * 0.6, 0.90, -0.30), p(x * 1.1, 0.35, -1.02 + 0.10 * abs(i - 2)), p(x * 1.3, -0.80, -1.10 + 0.12 * abs(i - 2)), p(x * 1.6, -2.0, -1.20), p(x * 2.0, -2.9 - 0.3 * (i % 2), -1.62)], [(3.0, 2.0), (5.0, 2.6), (6.0, 2.8), (6.2, 2.6), (1.2, 0.9)], 'Head', hc, sec=ngon(8), n=15, mat=GSKIN, up=(0.2 * x, 0.2, -1), ends=('round', 'point'), rigid=True, tag='fold_', bev=0.08)
M.strand([p(0, 0.24, 0.94), p(0, -0.04, 1.08), p(0, -0.20, 1.14)], [1.4, 1.7, 1.5], 'Head', hc, sec=ngon(7), n=5, mat=GSKIN, ends=('round', 'round'), up=(0, 0, 1), tag='nose', bev=0.08)
dk = lambda q, n, t=None: mixc(hexc(0x0e2a34), hexc(0x2a7c80), 0.5 * sstep(0.95, 0.5, (float(q[2]) - 9) / 16.5))
for s in (-1, 1):
    out = unit(V(s * 0.28, 0, 1)); ax = unit(cross((0, 1, 0), out)); a_ = -s * 0.42; X = ax * math.cos(a_) + V(0, 1, 0) * math.sin(a_); M.cut_(*ff.egg(p(s * 0.40, 0.06, 0.94), (4.3, 3.9, 6.5), (X, cross(out, X), out)), 'Head', dk, 'hole'); e = p(s * 0.40, 0.04, 0.66); i0 = len(M.P); M.hull(e, (1.9, 1.9, 1.4), 'Head', CYL, k=14, jit=0.02, mat=EYE, bev=0.02, tag='ember', lit=1.0); M.hull(e - V(0, 0, 0.5), (2.9, 2.7, 1.4), 'Head', CY, k=14, jit=0.02, mat=EYE, bev=0.02, tag='ember', lit=1.0); M.glow.update(range(i0, len(M.P)))
sh_ = lambda q: (lambda k: {'Jaw': k, 'Head': 1 - k})(sstep(-0.50, -0.68, (q[1] - 161) / 17.5)); M.cut_(*ff.egg(p(0, -0.62, 0.92), (3.5, 5.0, 7.0)), 'Head', dk, 'hole', sh_); M.JAWS = set(M.JAWS) | {'chin_'}; M.hull(p(0, -1.02, 0.72), (6.5, 3.4, 4.0), 'Head', hc, k=16, jit=0.04, mat=GSKIN, tag='chin_', bev=0.1); M.JAWS = set(M.JAWS) | {'chin_'}
# ---- the wreath: roses gone black and red, leaves, a ribbon down her back
for i in range(11):
    a = i / 11 * TAU + 0.15; c = p(math.sin(a) * 0.98, 0.62 + 0.06 * math.sin(a * 3), math.cos(a) * (0.90 if math.cos(a) > 0 else 1.02)); d = unit(V(math.sin(a), 0.55, math.cos(a)))
    if i % 2 == 0:
        x = flat(V(0, 1, 0), d); y = cross(d, x); rc = (hexc(0x6a2434), hexc(0x4a1c2c), hexc(0x7a3444))[i // 2 % 3]
        for r_, n_, h_ in ((4.6, 5, 0.0), (2.8, 4, 1.4)): [M.clump([c + d * h_ * 0.5, c + (x * math.cos(b) + y * math.sin(b)) * r_ * 0.6 + d * (h_ + 1.4), c + (x * math.cos(b) + y * math.sin(b)) * r_ + d * (h_ + 2.2)], r_ * 1.15, 0.9, 'Head', sh(rc, 1.0 + 0.16 * (h_ > 0)), up=tuple(d), st=3, mat=PETAL, tag='flower') for b in [k / n_ * TAU + h_ for k in range(n_)]]
        M.hull(c + d * 2.4, 1.7, 'Head', sh(rc, 0.7), k=8, mat=PETAL, bev=0, tag='flower')
    for s in (-1, 1): t_ = unit(cross(d, V(0, 1, 0))) * s; M.clump([c, c + t_ * 4 + d * 1.2, c + t_ * 8.5 - V(0, 1.5, 0)], 3.6, 0.7, 'Head', (hexc(0x2e3a30), hexc(0x3e4a34))[i % 2], up=tuple(d), st=3, mat=LEAF, tag='flower')
# ---- arms: too long, with sleeves that hang to her knees
for s in (-1, 1):
    a, e, w = M.arm(s, (19, 130, 1), (28, 106, -5), (30, 92, 18), 3.6, hand='paw', hs=1.35, aim=(0.06, -0.55, 0.83), curl=(-0.15, -0.55, 0.20), fingers=4, claws=False, fl=1.55, col=vp(V(0, 130, 0), V(0, 0, 1))); B_ = 'ArmFront' if s > 0 else 'ArmBack'
    M.strand([a + V(0, 1, 0), lerp(a, e, 0.5), e, lerp(e, w, 0.62)], [5.6, 5.8, 6.8, (6.6, 7.4)], B_, vp, sec=ngon(9, 80), n=11, mat=GSKIN, up=(0, 1, 0.001), ends=('round', 'round'), tag='veil', bev=0.08)
    for i in range(4): t = 0.05 + 0.18 * i; o = lerp(e, w, t) - V(0, 4, 0); L = (30, 38, 32, 22)[i]; M.strand([o + V(0, 3, 0), o + V(s * 1.5, -L * 0.45, -3), o + V(0, -L, -9 - 3 * (i % 2))], [(3.0, 4.4), (2.2, 4.0), (0.5, 0.6)], B_, vp, sec=ngon(7, 90), n=8, mat=GSKIN, up=(s, 0, 0), ends=('round', 'point'), rigid=True, tag='wisp', bev=0.08)
M.write('Mourner', 190, tris=(9200, 2700, 2000, 780), vox=0.62, ground=-20)
