# The Gargoyle: three hundred years on the same ledge with rain coming out of his mouth, and now he has been let off. Stone from the horns to the tail: a bulldog's chest on two fists, a bat's wings, a face that was made to frighten what the candles frighten.
from cult_kit import *
ST0, ST1, ST2, MOSS, MOSS2 = hexc(0x8c8a86), hexc(0x5e5c60), hexc(0xaaa69c), hexc(0x6c7a44), hexc(0x53643a)
M = Folk('gargoyle', 236, grain=1.0, seed=397); M.dye = {'skin': [0xffffff], 'cloth': [0x8a2430]}
def stn(q, n, t=None):
    """stone: pale where rain and hands have been, dark underneath and in the cracks, moss on what looks up"""
    x, y, z = float(q[0]), float(q[1]), float(q[2]); w = math.sin(x * 0.19 + 1.7 * math.sin(y * 0.13)) * math.sin(z * 0.17 + y * 0.07); up = float(n[1]); c = mixc(ST0, ST1, 0.55 * sstep(0.1, -0.8, up) + 0.22 * sstep(0.1, 0.9, w)); c = mixc(c, ST2, 0.45 * sstep(0.2, 0.9, up)); m = sstep(0.45, 0.95, up) * sstep(-0.1, 0.55, math.sin(x * 0.11 + 2.0) * math.cos(z * 0.09 - 1.0) + 0.35 * w); return mixc(c, MOSS if w > 0 else MOSS2, 0.75 * m)
P_ = dict(mat=STONE, rigid=True)
def lim(pts, r, bone, tag='body', n=12, sec=None, ends=('round', 'round'), **k): return M.strand(pts, r, bone, stn, sec=sec or ngon(9), n=n, ends=ends, tag=tag, bev=0.12, mat=STONE, **k)
M.part('Body', (0, 96, -20)); M.part('Ears', (0, 162, 52)); M.rag = [20.0, 142.0, -14.0]; M.cape = [-20.0, 142.0, -14.0]; M.boneof = {'Body': lambda p, t: 'Rag' if t in ('wingL', 'webL') else 'Cape' if t in ('wingR', 'webR') else 'Chest' if p[2] > -26 else 'Hip'}; M.part('Head', (0, 142, 30), [[0, 150, 40], [0, 128, 78]])
# ---- the trunk: a barrel of a chest high in front, a small behind
lim([(0, 74, -58), (0, 88, -38), (0, 106, -10), (0, 120, 14), (0, 130, 32)], [(21, 20), (27, 26), (37, 33), (42, 36), (31, 28)], 'Body', n=13, sec=ngon(12), up=(0, 1, 0))
for s in (-1, 1): M.hull((s * 17, 112, 32), (21, 18, 16), 'Body', stn, k=26, jit=0.06, tag='body', bev=0.12, **P_); lim([(s * 12, 138, 14), (s * 34, 136, 10), (s * 46, 126, 8)], [(15, 13), (18, 17), (14, 14)], 'Body', n=7)
lim([(0, 126, 24), (0, 140, 36), (0, 150, 46)], [(27, 24), (23, 21), (19, 18)], 'Body', n=8)
# ---- the head: a wide mouth, a short nose, horns that go back and round, ears like a bat's, a beard of chipped stone
H = V(0, 154, 54)
M.hull(H, (25, 22, 24), 'Head', stn, k=42, jit=0.05, tag='head', bev=0.12, **P_)
M.hull(H + V(0, -6, 20), (19, 11.5, 15), 'Head', stn, k=28, jit=0.05, tag='head', bev=0.12, **P_)      # the upper lip
M.hull(H + V(0, 1.5, 34), (7.5, 5.5, 5.5), 'Head', stn, k=16, jit=0.05, tag='head', bev=0.12, **P_)
for s in (-1, 1): M.hull(H + V(s * 3.4, 0.2, 38.2), (1.9, 1.7, 1.5), 'Head', hexc(0x2c2a2e), k=8, mat=PLAIN, tag='hole', bev=0)
sj = lambda q: (lambda k: {'Jaw': k, 'Head': 1 - k})(sstep(138, 133, float(q[1])))
i0 = len(M.P); M.loft([[H + V(x * w_, y_ + (2.2 * x * x), z_ - 9 * x * x) for x in np.linspace(-1, 1, 7)] + [H + V(x * w_ * 0.94, y_ - t_ + (2.2 * x * x), z_ - 1.5 - 9 * x * x) for x in np.linspace(1, -1, 7)] for w_, y_, z_, t_ in ((20, -16, -8, 9), (20.5, -18, 8, 9), (19, -19, 22, 9), (14, -18.5, 33, 8), (7, -18, 37, 6))], 'Head', stn, hard=[1] * 14, mat=STONE, bev=0.12, ends=('round', 'round'), rigid=True, tag='jaw')
M.hull(H + V(0, -17, 10), (15, 2.2, 15), 'Head', hexc(0x3a2c30), k=18, mat=PLAIN, tag='gum_l', bev=0); M.hull(H + V(0, -12, 8), (15, 3.0, 14), 'Head', hexc(0x3a2c30), k=18, mat=PLAIN, tag='mouth', bev=0)
TC = hexc(0xb8b2a0)
for s in (-1, 1):
    for i, (x, z, l, r) in enumerate(((15.5, 25, 15, 3.6), (9.5, 31.5, 8, 2.6), (4.0, 33.5, 6.5, 2.3))): b = H + V(s * x, -10, z); M.strand([b, b + V(s * 0.4, -l * 0.6, 1.0), b + V(0, -l, 0.4)], [r, r * 0.72, 0.15], 'Head', TC, sec=ngon(6), n=4, mat=STONE, ends=('round', 'point'), rigid=True, tag='tooth', bev=0.06)
    for i, (x, z, l, r) in enumerate(((17.5, 15, 11, 3.0), (12.0, 27.5, 14, 3.4), (5.0, 33.5, 7, 2.4))): b = H + V(s * x, -18, z); M.strand([b, b + V(s * 0.8, l * 0.6, 0.6), b + V(s * 0.4, l, 0)], [r, r * 0.72, 0.15], 'Head', TC, sec=ngon(6), n=4, mat=STONE, ends=('round', 'point'), rigid=True, tag='tooth_l', bev=0.06)
    # brow, and the eye under it: a coal
    lim([H + V(s * 3, 7, 22), H + V(s * 12, 10.5, 21), H + V(s * 22, 15, 11)], [(4.6, 4.4), (5.8, 5.4), (3.4, 3.4)], 'Head', 'head', n=6, sec=ngon(7))
    e = H + V(s * 11, 3.6, 21.5); o = unit(V(s * 0.35, 0.05, 1)); ax = unit(cross((0, 1, 0), o)); ay = cross(o, ax); M.hull(e - o * 1.0, (6.2, 4.6, 2.4), 'Head', hexc(0x2a2024), axes=(ax, ay, o), k=14, mat=PLAIN, tag='hole', bev=0)
    j0 = len(M.P); M.shard([e + o * 1.2 + ax * math.cos(t) * 4.4 + ay * math.sin(t) * 2.9 for t in [k / 9 * TAU for k in range(9)]], tuple(o), 0.4, 'Head', LIT, bev=0, dome=1.6, mat=EYE, tag='ember', lit=1.0); M.glow.update(range(j0, len(M.P)))
    # ear
    a = H + V(s * 22, 8, -2); M.loft([[a + V(s * 2, -6, 5), a + V(s * 1, 7, 3), a + V(0, 2, -6), a + V(0, -5, -4)], [a + V(s * 15, 3, 2), a + V(s * 13, 16, -2), a + V(s * 12, 9, -9), a + V(s * 12, 1, -6)], [a + V(s * 27, 17, -7), a + V(s * 27, 18.5, -8), a + V(s * 26.6, 17.6, -9), a + V(s * 26.6, 16.6, -8)]], 'Ears', stn, hard=[1] * 4, mat=STONE, bev=0.1, ends=('round', 'point'), rigid=True, tag='ear')
    # horn
    h = H + V(s * 13, 18, -4); M.strand([h, h + V(s * 6, 13, -6), h + V(s * 15, 20, -20), h + V(s * 20, 14, -36), h + V(s * 17, 3, -43)], [8.5, 7.4, 5.8, 3.8, 0.3], 'Head', lambda q, n, t=None: mixc(sh(stn(q, n), 0.82), hexc(0x4a464a), 0.4 if math.sin(float(q[1]) * 0.9 - float(q[2]) * 0.7) > 0.2 else 0.0), sec=ngon(8), n=13, mat=STONE, ends=('round', 'point'), rigid=True, tag='horn', bev=0.08)
for i in range(5): x = (i - 2) * 6.0; b = H + V(x, -26, 20 - abs(i - 2) * 3.5); l = 17 - abs(i - 2) * 4; M.strand([b, b + V(0, -l * 0.55, 3), b + V(0, -l, 1)], [(4.0, 3.2), (3.0, 2.6), (0.3, 0.3)], 'Head', stn, sec=ngon(6), n=4, mat=STONE, ends=('round', 'point'), rigid=True, tag='goatee', bev=0.1)
# ---- arms: he goes on his knuckles
for s in (-1, 1):
    b = 'ArmFront' if s > 0 else 'ArmBack'; a, e, w = V(s * 45, 124, 10), V(s * 62, 78, -2), V(s * 57, 30, 16); M.part(b, tuple(a), [list(map(float, e)), list(map(float, w))])
    lim([a, lerp(a, e, 0.45) + V(s * 5, 0, -3), e], [(21, 20), (20, 19), (15, 15)], b, 'arm', n=8); M.hull(e + V(s * 2, 0, -5), (14, 13, 13), b, stn, k=18, jit=0.05, tag='arm', bev=0.12, **P_); lim([e, lerp(e, w, 0.42) + V(s * 5, 0, 2), w], [(15, 15), (19, 18), (13, 13)], b, 'arm', n=8)
    f = V(s * 57, 15, 21); M.hull(f, (17, 13.5, 14), b, stn, k=26, jit=0.05, tag='arm', bev=0.12, **P_)
    for i in range(4): x = (i - 1.5) * 8.2; k0 = f + V(x, 7, 8); M.strand([k0, k0 + V(0, 0, 9), k0 + V(0, -9, 12), k0 + V(0, -16, 5)], [(4.6, 4.6), (5.0, 5.0), (4.8, 4.8), (4.0, 4.0)], b, stn, sec=ngon(7), n=8, mat=STONE, ends=('round', 'round'), rigid=True, tag='arm', bev=0.1)
    k0 = f + V(-s * 15, 3, 3); M.strand([k0, k0 + V(-s * 3, -3, 9), k0 + V(s * 2, -9, 14)], [5.0, 4.6, 3.4], b, stn, sec=ngon(7), n=5, mat=STONE, ends=('round', 'round'), rigid=True, tag='arm', bev=0.1)
    b = 'LegFront' if s > 0 else 'LegBack'; h, k, f = V(s * 20, 76, -52), V(s * 34, 46, -32), V(s * 28, 15, -56); M.part(b, tuple(h), [list(map(float, k)), list(map(float, f))]); lim([h, lerp(h, k, 0.5) + V(s * 6, 4, 0), k], [(19, 21), (18, 20), (12, 12)], b, 'leg', n=8); lim([k, lerp(k, f, 0.5), f], [(12, 12), (10.5, 11), (8.5, 9)], b, 'leg', n=7)
    M.hull(f + V(s * 1, -7, 10), (13, 8, 17), b, stn, k=22, jit=0.05, tag='leg', bev=0.12, **P_)
    for i in range(3): q = f + V(s * 1 + (i - 1) * 8, -8, 22); M.strand([q, q + V(0, 1, 9), q + V(0, -6, 17)], [(4.6, 4.2), (3.6, 3.4), 0.3], b, lambda q_, n, t=None: mixc(ST1, hexc(0x3c3a40), 0.5), sec=ngon(6), n=5, mat=STONE, ends=('round', 'point'), rigid=True, tag='claw', bev=0.08)
# ---- along his back: what is left of a row of spikes
for i, (y, z, l) in enumerate(((150, 22, 15), (150, 4, 19), (141, -14, 20), (128, -31, 17), (110, -46, 13))): d = unit(V(0, 0.85, -0.5)); c = V(0, y - 6, z); M.strand([c, c + d * l * 0.6, c + d * l - V(0, 0, 2)], [(3.4, 8.0), (2.6, 5.4), (0.3, 0.5)], 'Body', stn, sec=ngon(6), n=4, mat=STONE, up=(1, 0, 0), ends=('round', 'point'), rigid=True, tag='spike', bev=0.1)
T = [V(0, 76, -70), V(0, 62, -96), V(5, 58, -124), V(16, 68, -146), V(24, 84, -152)]; M.part('Tail', tuple(float(x) for x in T[0])); lim(T, [(12, 11), (9, 8.5), (7, 6.6), (5.4, 5), (3.6, 3.4)], 'Tail', 'tail', n=13, sec=ngon(7)); q = T[-1]; u = unit(T[-1] - T[-2]); x = unit(cross(u, (0, 0, 1))); M.loft([[q - u * 3 + x * 0.5, q - u * 3 + V(0, 0, 3), q - u * 3 - x * 0.5, q - u * 3 - V(0, 0, 3)], [q + u * 3 + x * 13, q + u * 3 + V(0, 0, 3), q + u * 3 - x * 13, q + u * 3 - V(0, 0, 3)], [q + u * 24 + x * 0.3, q + u * 24 + V(0, 0, 0.3), q + u * 24 - x * 0.3, q + u * 24 - V(0, 0, 0.3)]], 'Tail', stn, hard=[1] * 4, mat=STONE, bev=0.1, ends=('round', 'point'), rigid=True, tag='tail')
# ---- the wings: one piece of stone each, thick at the bones, thin between them, a bite out of the left one. Half open, as they were hewn
for s in (-1, 1):
    b = 'Body'; WT, WB = ('wingL', 'webL') if s > 0 else ('wingR', 'webR'); o = V(s * 20, 142, -14); X = lambda x, y, z: V(s * x, y, z)
    el, wr = X(44, 196, -46), X(78, 234, -40); tips = [X(150, 214, -62), X(140, 158, -78), X(112, 112, -80), X(64, 92, -66)]
    lim([o, lerp(o, el, 0.5) + V(0, 4, -4), el], [(11, 11), (9, 9), (8, 8)], b, WT, n=7, sec=ngon(7)); lim([el, lerp(el, wr, 0.5) + V(0, 4, 0), wr], [(8.4, 8.4), (7.4, 7.4), (7.6, 7.6)], b, WT, n=7, sec=ngon(7))
    M.strand([wr, wr + X(0, 10, 4), wr + X(-5, 20, 14)], [5.0, 3.8, 0.3], b, stn, sec=ngon(6), n=5, mat=STONE, ends=('round', 'point'), rigid=True, tag=WT, bev=0.08)
    for i, t_ in enumerate(tips): m = lerp(wr, t_, 0.5) + V(s * 5, 10 - 4 * i, -6); M.strand([wr, m, t_], [(5.4, 5.4), (4.0, 4.0), (0.6, 0.6)], b, stn, sec=ngon(6), n=9, mat=STONE, ends=('round', 'point'), rigid=True, tag=WT, bev=0.08)
    # the skin between: a sheet with a front and a back, its edge hanging in bows
    bone_ = lambda i, u: (lambda m, t_: V(wr) * (1 - u) ** 2 + m * 2 * u * (1 - u) + V(t_) * u * u)(lerp(wr, tips[i], 0.5) + V(s * 5, 10 - 4 * i, -6) * 1.0, tips[i])
    edge_ = [(lambda u, i=i: bone_(i, u)) for i in range(4)] + [lambda u: lerp(wr, el, min(1, u * 2)) if u < 0.5 else lerp(el, o + V(0, -18, -4), (u - 0.5) * 2)]
    for i in range(4):
        A_, B_ = edge_[i], edge_[i + 1]; G = []; nu, nv = 7, 5
        for v in range(nv): f = v / (nv - 1); G.append([lerp(A_(u), B_(u), f) + V(0, 0, 0) + (lerp(V(wr), lerp(A_(1), B_(1), f), 0.0) * 0) - (lerp(A_(1), B_(1), f) - V(wr)) * (0.20 * math.sin(f * math.pi)) * u ** 2 + V(0, 0, -7 * math.sin(f * math.pi) * math.sin(u * math.pi * 0.9)) for u in [0.04 + 0.95 * k / (nu - 1) for k in range(nu)]])
        rows = [[G[v][k] for v in range(nv)] for k in range(nu)]; nrm = unit(cross(G[0][-1] - G[0][0], G[-1][-1] - G[0][0])); nrm = nrm if nrm[2] > 0 else -nrm
        M.sheet(rows, tuple(nrm), 3.0, b, lambda q, n, t=None: mixc(sh(stn(q, n), 0.92), ST1, 0.25), hard=[1] + [0] * (nv - 2) + [1], mat=STONE, rigid=True, tag=WB, bev=0.0, lit=0.5)
M.sew('stone', ('body', 'arm', 'leg', 'head'), tris=(4200, 1300), soft=0.35, n=120)
M.write('Gargoyle', 236, tris=(7600, 2300, 2100, 820), vox=0.85, ground=0.4)
