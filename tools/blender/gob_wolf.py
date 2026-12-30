# Grimtooth, the wolf a goblin chief rides (level 27): tall at the shoulder, narrow in the waist, a ruff like a thunder cloud, one ear torn. An iron collar with spikes, a saddle of hides, bones in his mane,
# a red hand on his flank. Whole (folk_whole.py): trunk, neck, legs, head and tail are one surface. His fore legs are his arms (a beast, body3d.js). 23 bones: the neck is 'Prop', the tail is Tail, Rag, Cape.
# src/wolf.js has the same joints.
from gob_kit import *
FU = [hexc(0x65707e), hexc(0x7c8894), hexc(0x3c4450), hexc(0x8f9aa2)]; PALE = hexc(0xc9c6bc); DKB = hexc(0x252a34); NOSE = hexc(0x1e2028); PINK = hexc(0xa8605e); M = Folk('wolf', 150, grain=1.35, seed=61)
M.hide = {'trunk', 'mane', 'fur', 'skull', 'jaw', 'brow', 'ear', 'leg', 'knee', 'tail_', 'toe_', 'cheek'}; M.hair = ('mane', 'fur', 'tail_', 'cheek'); M.spread = {}
NECK = lambda p: p[2] > 50 and p[1] > 100 + (66 - p[2]) * 0.5
M.boneof = {'Body': lambda p, t: 'Prop' if NECK(p) else 'Chest' if p[2] > -10 else 'Hip', 'Tail': lambda p, t: 'Tail' if p[2] > -100 else 'Rag' if p[2] > -130 else 'Cape'}
M.part('Body', (0, 101, 0)); M.part('Head', (0, 140, 86), [[0, 127, 98], [0, 106, 98]]); M.part('Ears', (0, 158, 90)); M.part('Tail', (0, 107, -74), [[0, 107, -74], [0, 70, -150]])
K = 16
def ring(z, y, w, h, sq=0.94, dz=0.0, ridge=0.0): return [(math.copysign(abs(math.sin(a)) ** sq, math.sin(a)) * w, y + math.copysign(abs(math.cos(a)) ** sq, math.cos(a)) * h + (ridge if j == 0 else 0), z + dz * math.cos(a)) for j, a in enumerate([j / K * TAU for j in range(K)])]
def fur(q, n, t):
    c = mixc(FU[0], FU[2], 0.85 * sstep(0.35, 0.95, float(n[1]))); return mixc(c, PALE, 0.80 * sstep(0.25, 0.9, -float(n[1])))
# ---- the trunk: hips, a waist drawn in, a chest like a barrel
M.loft([ring(-80, 105, 7, 9), ring(-72, 103, 16, 19), ring(-58, 102, 21.5, 25, ridge=1), ring(-40, 102, 20.5, 23.5, ridge=1), ring(-20, 103, 18, 21, ridge=1.5), ring(2, 101, 21, 27, ridge=2), ring(22, 100, 25.5, 34, ridge=3), ring(40, 103, 26, 36, ridge=4), ring(56, 109, 21, 30, ridge=3), ring(66, 114, 14, 20)], 'Body', fur, hard=[1] * K, mat=HIDE, bev=0.10, ends=('round', 'round'), rigid=True, tag='trunk', lit=0.2)
M.strand([(0, 108, 42), (0, 121, 60), (0, 133, 76), (0, 140, 90)], [(22, 30), (19, 25), (16.5, 20), (15, 17)], 'Body', fur, sec=ngon(14), n=8, mat=HIDE, up=(0, 1, 0), ends=('round', 'round'), rigid=True, tag='trunk', lit=0.2)
for s in (-1, 1):      # shoulder blades, and the ridge of the hips
    M.hull((s * 15, 122, 30), (8.5, 17, 15), 'Body', fur, axes=(unit(V(1, 0.35 * s, 0)), unit(V(0, 0.92, -0.38)), unit(V(0, 0.38, 0.92))), k=18, mat=HIDE, tag='trunk', bev=0.1); M.hull((s * 13, 114, -54), (9, 11, 14), 'Body', fur, k=16, mat=HIDE, tag='trunk', bev=0.1)
# ---- the ruff: great flat points in rows, each row over the next, longest under the throat and over the shoulders
axis = lambda t: (V(0, 104, 38) * (1 - t) + V(0, 138, 82) * t)
for r_, (t, R, L, w, n) in enumerate(((0.02, 33, 34, 21, 13), (0.28, 29, 33, 19, 13), (0.54, 24, 30, 17, 12), (0.80, 19.5, 25, 15, 11))):
    c = axis(t); d = unit(V(0, 0.62, 0.78)); u = V(1, 0, 0); v = unit(cross(d, u))
    for j in range(n):
        a = (j + 0.5 * (r_ % 2)) / n * TAU + M.rr.uniform(-0.06, 0.06); o = u * math.sin(a) + v * math.cos(a); ov = V(o[0], o[1] * 1.22, o[2]); top = o[1]; k = 0.86 + 0.24 * (1 - top) * 0.5 + 0.20 * max(0, top); b = c + ov * R * 0.86
        q0, q1, q2 = b, b + ov * L * 0.30 * k - d * L * 0.52 * k, b + ov * (L * 0.24 * k) - d * L * 1.08 * k + V(0, -L * 0.14, 0)
        col = mixc(mixc(FU[2], DKB, 0.4) if top > 0.45 else FU[(j + r_) % 2], PALE, 0.62 if top < -0.55 else 0.0); M.clump([q0, q1, q2], w * M.rr.uniform(0.9, 1.12), 5.0, 'Body', col, up=ov, st=4, under=True, tag='mane')
for i in range(9):     # and down his back
    z = 14 - i * 10.5; y = 134 - 1.0 * i - max(0, 3 - i) * 0; y = 131 - i * 1.6; L = (24, 22, 20, 18, 16, 15, 14, 14, 13)[i]
    for s in (-1, 0, 1): M.clump([(s * 6, y - 5 - abs(s) * 2.5, z), (s * 9, y + L * 0.36 - abs(s) * 2, z - L * 0.55), (s * 7 + M.rr.uniform(-1.5, 1.5), y + L * 0.42 - abs(s) * 4, z - L * 1.25)], 11, 4.2, 'Body', DKB if s == 0 else FU[2], up=(s * 0.7, 1, 0), st=4, under=True, tag='mane')
for s in (-1, 1):      # the fringe of his belly and elbows
    for i, (z, y, L) in enumerate(((-28, 86, 12), (-8, 80, 14), (12, 73, 17), (30, 70, 19))): M.clump([(s * 11, y + 6, z), (s * 13, y - L * 0.3, z - 5), (s * 9, y - L, z - 13)], 15, 4, 'Body', PALE if i % 2 else FU[1], up=(s, -0.5, 0.1), st=4, under=True, tag='fur')
# ---- the head: broad between the ears, a long straight muzzle
Kh = 14
def rh(z, y, w, h, top=0.0, sq=0.84): return [(math.copysign(abs(math.sin(a)) ** sq, math.sin(a)) * w * (1 - 0.12 * (math.cos(a) > 0.3)), y + math.copysign(abs(math.cos(a)) ** sq, math.cos(a)) * h + (top if j == 0 else 0), z) for j, a in enumerate([j / Kh * TAU for j in range(Kh)])]
hf = lambda q, n, t: mixc(mixc(FU[0], FU[2], 0.8 * sstep(0.3, 0.9, float(n[1]))), PALE, max(0.75 * sstep(0.1, 0.8, -float(n[1])), 0.55 * sstep(118, 140, float(q[2])) * (1 - sstep(0.2, 0.8, float(n[1])))))
M.loft([rh(76, 141, 14, 15), rh(86, 144, 20, 18.5), rh(98, 145, 21, 18.5, top=1), rh(108, 142, 18, 16), rh(116, 138, 12.6, 11.6), rh(130, 135, 10.4, 9.4), rh(144, 133.4, 9.4, 8.0), rh(153, 133.2, 8.4, 6.8), rh(158, 133.4, 6.0, 5.0)], 'Head', hf, hard=[1] * Kh, mat=HIDE, bev=0.10, ends=('open', 'round'), rad=[1, 1, 1, 1, 1, 1, 1, 1, 2], rigid=True, tag='skull')
M.hull((0, 138.6, 158), (5.6, 4.2, 4.0), 'Head', NOSE, k=14, mat=PLAIN, bev=0.12, tag='plain', lit=0.3)
M.loft([rh(92, 126, 13.5, 6.6), rh(104, 121.5, 12.0, 6.0), rh(118, 116.6, 9.6, 5.2), rh(132, 112.8, 8.0, 4.6), rh(143, 110.8, 6.6, 3.9), rh(149, 110.6, 4.4, 2.9)], 'Head', lambda q, n, t: mixc(FU[1], PALE, 0.75), hard=[1] * Kh, mat=FUR, bev=0.10, ends=('round', 'round'), rad=[1, 1, 1, 1, 1, 2], rigid=True, tag='jaw')
M.hull((0, 125.4, 118), (8.4, 1.6, 26), 'Head', hexc(0x3a1218), k=14, mat=PLAIN, tag='maw', bev=0, lit=0.3); M.strand([(0, 120.4, 102), (0, 119.4, 116), (0, 117.4, 130), (0, 114.6, 143)], [(7, 1.8), (7.4, 1.8), (6.4, 1.6), (3.2, 1.2)], 'Head', hexc(0xc8505c), sec=ngon(8), n=8, mat=PLAIN, up=(0, 1, 0), rigid=True, ends=('round', 'round'), tag='tongue', bev=0)
for s in (-1, 1):
    fang = lambda p, q, r, tag: M.strand([p, lerp(V(p), V(q), 0.55) + V(s * 0.5, 0, 1.0), q], [(r, r * 1.1), (r * 0.72, r * 0.8), (0.15, 0.15)], 'Head', BONE_, sec=ngon(6), n=5, mat=BONE, up=(0, 0, 1), rigid=True, ends=('open', 'point'), tag=tag, bev=0.05)
    fang((s * 7.2, 128, 148), (s * 7.6, 113.5, 150), 2.7, 'fang'); fang((s * 5.6, 113.5, 144), (s * 6.8, 126.5, 147), 2.3, 'tusk')      # long ones above, long ones below
    for i, z in enumerate((140, 133, 126, 119, 112)): fang((s * (8.4 + i * 0.75), 127.6, z), (s * (8.4 + i * 0.75), 121.8 - (0.6 if i % 2 else 0), z), 1.7, 'fang'); 
    for i, z in enumerate((138, 131, 124, 117, 110)): y = 112.6 + (143 - z) * 0.30; fang((s * (6.4 + i * 0.8), y + 1.2, z), (s * (6.6 + i * 0.8), y + 7.4, z), 1.6, 'tusk')
for x in (-4.4, -1.6, 1.6, 4.4): M.strand([(x, 127, 155.6), (x, 122.4, 156)], [(1.2, 1.1), (0.2, 0.2)], 'Head', BONE_, sec=ngon(5), n=3, mat=BONE, up=(0, 0, 1), rigid=True, ends=('open', 'point'), tag='fang', bev=0); M.strand([(x * 0.8, 112.6, 147.6), (x * 0.8, 117.4, 148.4)], [(1.1, 1.0), (0.2, 0.2)], 'Head', BONE_, sec=ngon(5), n=3, mat=BONE, up=(0, 0, 1), rigid=True, ends=('open', 'point'), tag='tusk', bev=0)
for s in (-1, 1):
    e = V(s * 13.2, 146.6, 109.5); out = unit(V(s * 0.72, 0.16, 0.68)); X_ = unit(cross((0, 1, 0), out)); M.hull(e - out * 2.2, (6.4, 4.8, 4), 'Head', sh(DKB, 0.7), axes=(X_, (0, 1, 0), out), k=14, mat=PLAIN, bev=0, tag='socket'); i0 = len(M.P); M.hull(e + out * 0.5, (4.2, 3.3, 2.8), 'Head', hexc(0xffc23a), axes=(X_, (0, 1, 0), out), k=16, mat=EYE, bev=0.05, tag='eye', lit=1.0); M.glow.update(range(i0, len(M.P))); M.hull(e + out * 2.7, (1.0, 2.7, 0.8), 'Head', hexc(0x1a0e08), axes=(X_, (0, 1, 0), out), k=10, mat=EYE, bev=0, tag='eye')
    M.strand([(s * 4.5, 148.5, 119.5), (s * 11.5, 153.4, 113.5), (s * 19, 154, 104)], [(2.6, 2.8), (4.6, 3.6), (1.8, 1.8)], 'Head', FU[2], sec=H5, n=7, mat=FUR, up=(0, 1, 0.3), rigid=True, tag='brow', ends=('round', 'round'))
    for i, (p0, p1, p2, w) in enumerate((((s * 17, 140, 98), (s * 25, 133, 90), (s * 27, 122, 80), 15), ((s * 15, 132, 100), (s * 22, 123, 94), (s * 22, 111, 87), 13), ((s * 14, 146, 88), (s * 23, 144, 78), (s * 27, 138, 66), 14), ((s * 10, 124, 100), (s * 14, 115, 96), (s * 12, 103, 91), 11))): M.clump([p0, p1, p2], w, 4.2, 'Head', FU[(i + 1) % 2] if i % 2 == 0 else mixc(FU[1], PALE, 0.7), up=(s, 0.1, 0.35), st=4, under=True, tag='cheek')
    # his ears: tall, turned a little out; the left one has been in a fight
    b = V(s * 12.5, 158, 90); a = unit(V(s * 0.34, 0.92, -0.16)); u = flat(V(s * 0.25, 0, 1), a); f = cross(a, u) * s; rows = []; LE = 31
    for i, k_ in enumerate((0.66, 1.0, 0.94, 0.66, 0.34, 0.06)):
        t = i / 5; c_ = b + a * LE * t + u * 2.0 * math.sin(t * 3); w_ = 9.8 * k_; tear = 0.45 if s > 0 and i in (3,) else 1.0; rows.append([c_ + u * w_ * tear + f * 0.4, c_ + u * w_ * 0.5 * tear + f * 2.8 * (1 - t), c_ - f * 1.2 * (1 - t), c_ - u * w_ * 0.5 + f * 2.8 * (1 - t), c_ - u * w_, c_ - f * 4.6 * (1 - t) - f * 0.5])
    M.loft(rows, 'Ears', lambda q, n, t, f=f: mixc(FU[1], PINK, 0.55) if n @ f > 0.3 else FU[2], hard=[1] * 6, mat=FUR, bev=0.1, ends=('round', 'point'), rigid=True, tag='ear', lit=0.25)
M.earr = (22, 30); M.jnt['Ears'] = [[14, 158, 0], [22, 170, 0]]
M.strand([(-16.4, 152.5, 112), (-15.6, 145, 117), (-13.6, 136.5, 121)], [(0.9, 1.0), (1.3, 1.2), (0.7, 0.8)], 'Head', sh(PINK, 1.1), sec=ngon(5), n=5, mat=PLAIN, up=(-0.7, 0.2, 0.7), rigid=True, ends=('round', 'round'), tag='plain', bev=0)      # a scar over the right eye
# ---- legs. Fore: shoulder, elbow, wrist, paw; hind: hip, knee, hock, paw
def paw(bone, c, s, w, fore):
    M.hull(c + V(0, 1.4, 0), (w, 6.4, w * 1.18), bone, FU[1], k=18, mat=HIDE, tag='toe_', bev=0.1)
    for i, (x, z) in enumerate(((-0.72, 0.62), (-0.25, 1.02), (0.25, 1.02), (0.72, 0.62))): q = c + V(x * w, -1.2, z * w * 1.05); M.hull(q, (w * 0.36, 4.6, w * 0.52), bone, mixc(FU[1], PALE, 0.35), k=14, mat=HIDE, tag='toe_', bev=0.1); M.strand([q + V(0, 0.6, w * 0.40), q + V(0, 0.2, w * 0.66), q + V(0, -2.6, w * 0.86)], [(1.7, 1.9), (1.3, 1.5), (0.2, 0.2)], bone, hexc(0x2a2620), sec=ngon(5), n=4, mat=HORN, up=(0, 1, 0), rigid=True, ends=('open', 'point'), tag='nail', bev=0)
def limb(bone, s, pts, seg):
    X = lambda q: V(q[0] * s, q[1], q[2]); P = [X(q) for q in pts]; M.part(bone, P[0], [[float(x) for x in P[1]], [float(x) for x in P[2]]])
    for ps, rs, col in seg: M.strand([X(q) for q in ps], [(a * 1.20, b * 1.12) for a, b in rs], bone, col, sec=ngon(9), n=7, mat=HIDE, up=(0, 0, 1), ends=('round', 'round'), rigid=True, tag='leg', lit=0.2)
legf = lambda q, n, t: mixc(FU[0], PALE, 0.55 * sstep(56, 20, float(q[1])))
for s in (-1, 1):
    A, Lg = ('ArmFront', 'LegFront') if s > 0 else ('ArmBack', 'LegBack')
    limb(A, s, [(20, 100, 36), (22, 66, 26), (22, 28, 36)], [([(18, 114, 34), (22, 94, 34), (22.4, 78, 30), (22, 64, 26)], [(10, 17), (12, 16.5), (9.6, 12.5), (7.2, 8.8)], fur), ([(22, 70, 25.5), (22, 54, 29), (22, 40, 33), (22, 26, 36)], [(7.8, 9.6), (6.8, 7.8), (5.6, 6.0), (5.2, 5.4)], legf), ([(22, 30, 36), (22, 17, 38.5), (22, 8, 42)], [(5.4, 5.6), (5.6, 5.6), (7.4, 6.4)], legf)])
    paw(A, V(s * 22, 5.6, 46), s, 11.2, True); M.clump([(s * 23, 70, 20), (s * 25, 62, 13), (s * 23, 50, 11)], 12, 3.6, A, FU[1], up=(s * 0.7, 0, -1), st=4, under=True, tag='fur')
    limb(Lg, s, [(16, 104, -50), (21, 67, -30), (21, 35, -65)], [([(13, 112, -52), (18, 96, -48), (20.6, 80, -39), (21, 66, -30)], [(10, 21), (12.4, 21), (10.6, 15), (7.4, 9.4)], fur), ([(21, 72, -30), (21, 57, -42), (21, 45, -55), (21, 34, -65)], [(8, 10), (6.4, 8.4), (5, 6.2), (4.8, 5.6)], legf), ([(21, 38, -66), (21, 22, -62), (21, 9, -57)], [(5, 6), (4.8, 5.2), (6.8, 6)], legf)])
    paw(Lg, V(s * 21, 5.6, -52), s, 10.4, False); M.clump([(s * 20, 78, -52), (s * 24, 66, -58), (s * 21, 52, -58)], 15, 4, Lg, FU[1], up=(s, 0, -0.5), st=4, under=True, tag='fur'); M.clump([(s * 19, 94, -66), (s * 23, 80, -74), (s * 20, 64, -72)], 16, 4, Lg, mixc(FU[1], PALE, 0.4), up=(s * 0.7, 0, -1), st=4, under=True, tag='fur')
# ---- the tail: a brush, black at the end
TLP = [V(0, 106, -72), V(0, 103, -92), V(0, 95, -112), V(0, 84, -132), V(0, 74, -152), V(0, 70, -168)]; tcol = lambda q, n, t: mixc(mixc(FU[0], PALE, 0.4 * (float(n[1]) < -0.3)), DKB, sstep(-138, -154, float(q[2])))
M.strand(TLP, [(6.5, 6.5), (9, 9), (11.5, 11.5), (11.5, 11), (8, 7.6), (1.4, 1.4)], 'Tail', tcol, sec=ngon(10), n=12, mat=HIDE, up=(0, 1, 0), rigid=True, ends=('round', 'round'), bev=0.08, tag='tail_')
for i in range(5):
    p = TLP[i + 1] if i < 4 else V(0, 77, -146); d = unit(TLP[min(5, i + 2)] - TLP[i]); 
    for j in range(6): a = (j + 0.5 * (i % 2)) / 6 * TAU; o = V(math.sin(a), math.cos(a), 0); r0 = (8, 10, 10, 7, 9)[i]; b = p + o * r0 * 0.7; M.clump([b, b + o * 8 + d * 12, b + o * 5 + d * 27], 14, 4.0, 'Tail', DKB if i >= 3 else FU[(i + j) % 2], up=o, st=4, under=True, tag='tail_')
# ---- what the goblins have put on him: a collar with spikes, a saddle of hides with a skull before it, straps, reins, a red hand
c, d = V(0, 119, 57), unit(V(0, 0.62, 0.78)); col_ = []
for j in range(22): a = j / 22 * TAU; o = V(math.sin(a) * 31, 0, 0) + unit(cross(d, V(1, 0, 0))) * math.cos(a) * 36; col_.append(c + o)
M.strand([tuple(p) for p in col_], (2.6, 6.4), 'Body', IROND, sec=BLOCK, n=44, close=True, up=tuple(d), mat=IRON, bev=0.1, rigid=True, tag='plate_')
for j in range(11): a = (j + 0.5) / 11 * TAU; o = V(math.sin(a) * 31, 0, 0) + unit(cross(d, V(1, 0, 0))) * math.cos(a) * 36; u_ = unit(o); M.strand([tuple(c + o - u_ * 1), tuple(c + o + u_ * 17)], [(4.2, 4.2), (0.3, 0.3)], 'Body', IRONL, sec=ngon(6), n=4, mat=IRON, up=tuple(d), rigid=True, ends=('open', 'point'), tag='plate_', bev=0)
bc = []
for i, z in enumerate((-40, -22, -4, 12)):
    r, e_ = [], [M.rr.uniform(-4, 4), M.rr.uniform(-4, 4)]
    for k_ in (0, 1):
        for j in (range(9) if k_ == 0 else range(8, -1, -1)): a = (j / 8 - 0.5) * 2 * 1.85; q_ = (25.5 + z * 0.05 + (2 if j in (0, 8) else 0)) - k_ * 3.4; r.append((math.sin(a) * q_, 102 + math.cos(a) * (31 + max(0, z) * 0.45 - k_ * 3.4) + (e_[j // 8] if j in (0, 8) else 0), z))
    bc.append(r)
M.loft(bc, 'Body', CL0, hard=[1] * 18, C=[(0, 112, z) for z in (-40, -22, -4, 12)], mat=CLOTH, rigid=True, tag='blanket', bev=0.04, lit=0.2, ends=('open', 'open')); M.sew('blanket', ('blanket',), tris=(1300, 500))
M.loft([[(x * w, y0 + (h if abs(x) < 0.1 else 0) - 8 * x * x * (w / 16), z) for x in (-1, -0.6, -0.2, 0.2, 0.6, 1)] + [(x * w * 0.92, y0 - 8 - 8 * x * x * (w / 16), z) for x in (1, 0.4, -0.4, -1)] for z, w, y0, h in ((-34, 14, 149, 0), (-28, 17, 142, 0), (-16, 16, 134.5, 0), (0, 14, 134, 0), (8, 12, 141, 0), (13, 7, 150, 0))], 'Body', LEA, hard=[1] * 10, mat=LEATHER, bev=0.10, ends=('round', 'round'), rad=[1] * 6, rigid=True, tag='saddle_')
skull_(M, V(0, 150, 15), 7.5, 'Body', look=(0, 0.1, 1))
for z, r in ((-26, 27.6), (4, 30.4)): M.strand([(math.sin(a) * (r - 1.5), 101.5 + math.cos(a) * (r + 3.2), z + 1.5 * math.sin(a * 2)) for a in [j / 14 * TAU for j in range(14)]], (1.0, 3.2), 'Body', LEAD, sec=BLOCK, n=17, close=True, up=(0, 0, 1), mat=LEATHER, bev=0, rigid=True, tag='girth')
for s in (-1, 1): M.strand([(s * 22, 137.5, -4), (s * 28.5, 134.5, -4), (s * 32.5, 128.5, -4)], (1.0, 2.2), 'Body', LEAD, sec=BLOCK, n=5, up=(s, 0, 0), mat=LEATHER, rigid=True, tag='girth', bev=0); ring_(M, (s * 33.5, 122, -4), (0.05, 0, 1), 7.0, (1.2, 2.2), 'Body', IRON_, k=9)
M.strand([(-10.6, 127.6, 136), (-11.2, 134, 135.6), (-7.4, 142.6, 135), (0, 145.2, 134.8), (7.4, 142.6, 135), (11.2, 134, 135.6), (10.6, 127.6, 136)], (1.0, 2.4), 'Head', LEAD, sec=BLOCK, n=13, mat=LEATHER, up=(0, 0.2, 1), rigid=True, ends=('round', 'round'), tag='bridle', bev=0)
for s in (-1, 1): M.strand([(s * 11.2, 131, 135), (s * 14.6, 131.5, 118), (s * 20.6, 132, 104), (s * 21.4, 142, 90), (s * 14, 159, 82), (0, 164, 80)], (1.0, 2.2), 'Head', LEAD, sec=BLOCK, n=15, mat=LEATHER, up=lambda q, t: unit(q - V(0, 138, q[2])), rigid=True, ends=('round', 'round'), tag='bridle', bev=0); ring_(M, (s * 12.2, 131, 134), (0.1, 0, 1), 3.4, (0.8, 1.4), 'Head', GOLD, mat=BRASS, k=8)
RED = hexc(0xb8302a); h0 = V(-22.5, 104, -52)      # the red hand on his flank
for p, r in (((0, 0, 0), 5.4), ((0, 7.5, -4.5), 2.2), ((0, 9.5, -1.4), 2.3), ((0, 9.5, 2.0), 2.3), ((0, 7.6, 5.0), 2.1), ((0, 0.5, 7.4), 2.1)): M.hull(h0 + V(-0.4 + 0.02 * abs(p[1]), p[1] * 1.35, p[2] * 1.35), (2.4, 1.35 * r * (1.45 if r < 3 else 1), 1.35 * r), 'Body', RED, k=12, mat=PLAIN, bev=0, tag='plain')
M.write('Grimtooth', 150, beast=True, tris=(16000, 5400, 2400, 900), waist=60, vox=0.60)
