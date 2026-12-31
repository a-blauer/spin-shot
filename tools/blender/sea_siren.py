# The Siren (level 34): a diva. A broad chest to sing with, long gloves, a gown of three tiers of fins like the sea slug they call the Spanish dancer, a collar of fins behind her head and on it a tower of hair like an anemone's arms
# wound into a snail shell. She has no feet: under the gown there is nothing. What goes up from the bow on her back is not a rope (props_siren.js; what is at the other end of it: sea_maw.py).
#   bones: Hip and Chest, Rag, Cape, LegF1, LegB1 the gown before, behind, to her left and right (LegF2, LegB2 its lowest tier there), EarF and EarB her lids, Tail and Prop the hair, its middle and its top
from sea_kit import *
SKIN_ = hexc(0xa9d8cb); M = Folk('siren', 316, grain=1.25, seed=431, skin=SKIN_); M.nodye = True; M.nohem = True; M.spread = {'Arm': 0.0, 'Leg': 0.0}
ROSE, ROSED, ROSEL, CREAM = hexc(0xc83e50), hexc(0x8a2238), hexc(0xe88078), hexc(0xf4e6d2); GOLD, TEALD, TEAL_, INK = hexc(0xe2ab40), hexc(0x17565c), hexc(0x2f8f8c), hexc(0x2a1626); HAIR, HAIRD, HAIRL = hexc(0x8e2f72), hexc(0x55184c), hexc(0xf0905e); PRL = hexc(0xf6ecdf); PALE = hexc(0xdff2e6)
M.pale = PALE; M.dark = hexc(0x5aa79c)
M.part('Body', (0, 124, 0)); M.part('Head', (0, 194, 3), [[0, 212, 5], [0, 200, 24]]); M.part('Ears', (0, 228, 26)); M.part('Tail', (0, 246, -4)); M.part('Prop', (0, 280, -14)); M.part('LegFront', (30, 114, -4), [[56, 74, -4], [78, 36, -4]]); M.part('LegBack', (-30, 114, -4), [[-56, 74, -4], [-78, 36, -4]])
# ---- how the gown goes with what
def swing_(p):
    u = sstep(120, 74, p[1]); r = math.hypot(p[0], p[2]) + 1e-6; s, c = p[0] / r, p[2] / r; w = {'Hip': 1 - u}; lo = sstep(66, 34, p[1])
    for k, v in (('Rag', max(0, c) ** 2), ('Cape', max(0, -c) ** 2)): w[k] = u * v
    for k, v in (('LegF', max(0, s) ** 2), ('LegB', max(0, -s) ** 2)): w[k + '1'] = u * v * (1 - 0.75 * lo); w[k + '2'] = u * v * 0.75 * lo
    return w
GT = ('gown', 'under'); M.along = (('sbraid',), (), swing_)
M.boneof = {'Body': lambda p, t: swing_(p) if t in GT else 'Hip' if p[1] < 128 else 'Chest', 'Tail': lambda p, t: (lambda k: {'Tail': 1 - k, 'Prop': k})(sstep(268, 290, p[1])), 'Ears': lambda p, t: 'EarF' if p[0] > 0 else 'EarB'}
# ---- the gown: three tiers, each a bell with more folds the lower it gets, and its hem in waves
CT = dict(mat=CLOTH, lit=0.24, rigid=True)
def tier(y0, y1, r0, r1, n, amp, wav, ph, c0, c1, N=66, T=3.8, dz=0.92):
    TS = (0.0, 0.14, 0.32, 0.52, 0.72, 0.88, 1.0); J = []; H = []
    for j in range(N):
        a = j / N * TAU; fo = math.cos(a * n + ph); f2 = math.sin(a * n * 0.5 + ph * 2); out, inn = [], []
        for t in TS:
            r = r0 + (r1 - r0) * t ** 0.80; k = amp * t ** 1.7; rr = r * (1 + k * fo + 0.35 * k * f2); y = y0 + (y1 - y0) * t + wav * t ** 2.2 * (math.sin(a * n + ph) + 0.5 * f2); q = V(math.sin(a) * rr, y, math.cos(a) * rr * dz - 1); out.append(q); inn.append(q - V(math.sin(a), 0, math.cos(a)) * T + V(0, 1.0 if t < 1 else 0.6, 0))
        J.append(out + inn[::-1]); H.append(out[-1])
    def paint(q, n_, t=None, y0=y0, y1=y1): q = V(q); u = (y0 - q[1]) / (y0 - y1); a = math.atan2(q[0], q[2] + 1); inside = float(n_[0] * q[0] + n_[2] * (q[2] + 1)) < -0.1; c = mixc(c0, c1, sstep(0.05, 0.95, u)); c = sh(c, 1.0 + 0.10 * math.cos(a * n + ph)); c = mixc(c, CREAM, 0.80 * sstep(0.80, 0.90, u)); return mixc(c, ROSED, 0.65) if inside else c
    M.loft(J, 'Body', paint, close=True, hard=[1] * (2 * len(TS)), C=[sum(r, V(0, 0, 0)) / len(r) for r in J], tag='gown', bev=0.03, **CT); return H
H3 = tier(66, 17, 58, 104, 13, 0.085, 5.5, 0.4, ROSED, ROSE); H2 = tier(100, 50, 40, 84, 11, 0.080, 4.6, 1.3, ROSE, ROSEL); H1 = tier(129, 86, 27.5, 61, 9, 0.070, 3.8, 2.6, ROSED, ROSE)
for H_, w in ((H3, 2.0), (H2, 1.8), (H1, 1.6)): M.strand([q + unit(V(q[0], 0, q[2])) * -0.9 + V(0, 0.4, 0) for q in H_[::2]], (w, w * 0.9), 'Body', GOLD, sec=ngon(6), n=66, close=True, up=(0, 1, 0), mat=BRASS, rigid=True, tag='sbraid', bev=0)
M.lathe([(0, 9), (18, 7), (30, 0), (34, -7), (28, -10), (14, -9), (0, -8)], (0, 82, -1), 'Body', lambda q, n, t: INK, seg=26, mat=CLOTH, tag='under', crease=60)      # (nobody is to see up to her waist: dark there)
# ---- the bodice, laced; a chest for singing
RG = [(116, 0, 30.5, 26.5, 0.04), (126, 0, 27.6, 23.6, 0.05), (137, 0, 30.5, 25.5, 0.14), (149, 0, 36.5, 28.5, 0.26), (160, 0, 40, 29, 0.30), (170, 0, 39.5, 27, 0.20), (178, -1, 34, 23, 0.08), (184, -1, 24, 18, 0.02)]
M.trunk(RG, k=24, col=ROSE, tag='bodice', ends=('round', 'round'), paint=lambda q, n, t=None: sh(mixc(ROSE, ROSED, 0.55 * sstep(170, 122, q[1])), 1.0 + 0.05 * float(n[2])), mat=CLOTH, lit=0.24, bev=0.07); M.trunk([(176, -1, 34.6, 23.4, 0.10), (183, -1, 28.5, 20, 0.05), (190, 0, 18.5, 15, 0), (197, 1, 13.4, 12.4, 0)], k=20, col=SKIN_, tag='trunk', paint=lambda q, n, t=None: mixc(SKIN_, PALE, 0.5 * max(0.0, float(n[2]))), mat=GSKIN)
M.sew('gown_', ('gown', 'bodice', 'sleeve'), tris=(8600, 2900)); neck(M, (0, 186, 1), (0, 212, 8), 10.5, col=SKIN_)
# lacing down her back, a front of gilt ribs like the inside of a shell, a big scallop with a pearl at the breast
for i in range(-3, 4): x = i * 5.4; M.strand(M.lay([(x * 0.55, 122, 40), (x * 0.86, 138, 40), (x * 1.22, 152, 40), (x * 1.5, 164 + 3 * math.cos(i), 40)], 0.7, far=90), [(1.5, 1.2), (1.9, 1.5), (2.1, 1.6), (0.9, 0.8)], 'Body', sh(GOLD, 1.0 + 0.05 * (i % 2)), sec=ngon(6), n=9, up=(0, 0, 1), mat=BRASS, rigid=True, ends=('round', 'round'), tag='rib', bev=0)
q = M.lay([(0, 171, 40)], 0.6, far=90)[0]; scallop(M, q + V(0, 3.5, 1.0), (0, 0.22, 1), 12.5, 'Body', col=CREAM, rim=ROSEL, up=(0, -1, 0.2), k=9); M.hull(q + V(0, -4.2, 4.6), (4.2, 4.2, 4.2), 'Body', PRL, k=22, jit=0.01, mat=BONE, tag='pearl', bev=0.05, lit=0.5)
# pearls round her neck, three rows of them
for r_, (y, w, d, sag, n) in enumerate(((193, 14.4, 13.2, 2, 15), (188, 18.6, 16.4, 5, 17), (183, 24.6, 20.6, 8, 19))):
    for i in range(n): a = (i / (n - 1) * 2 - 1) * 2.0; q = V(math.sin(a) * w, y - sag * max(0, math.cos(a)) , math.cos(a) * d + 1.5); M.hull(q, (2.35 - 0.10 * r_,) * 3, 'Body', PRL if (i + r_) % 5 else GOLD, k=11, jit=0.02, mat=BONE, tag='pearl', bev=0.03, lit=0.45)
# the straps: ruffles over the shoulders
for s in (-1, 1): M.strand([(s * 30, 176, 12), (s * 38, 183, 2), (s * 33, 178, -10)], [(4, 7), (6, 11), (4, 7)], 'Body', ROSEL, sec=ngon(8), n=12, up=(s, 0.6, 0), mat=CLOTH, rigid=True, ends=('round', 'round'), tag='sleeve', jag=0.10)
# ---- the arms: gloves to above the elbow, a gold band round the top of each
for s in (1, -1):
    a, e, w = M.arm(s, (37, 171, 0), (60, 141, 1), (72, 134, 29), 8.8, hand='fist', haft=(0.05, 0.98, 0.18), hs=1.22, col=TEAL_, aim=(-0.05, 0.05, 1.0), fingers=4)
    print('GRIP', s, [np.round(x, 2).tolist() if hasattr(x, 'tolist') else round(float(x), 2) for x in M.grip]); up_ = unit(V(*e) - V(*a)); M.strand([V(*a) + V(0, 1.6, 0), lerp(V(*a), V(*e), 0.20), lerp(V(*a), V(*e), 0.40)], [9.9, 9.4, 8.9], 'ArmFront' if s > 0 else 'ArmBack', lambda q, n, t=None: mixc(SKIN_, PALE, 0.35 * max(0.0, float(n[2]))), sec=ngon(12), n=6, mat=CLOTH, up=(0, 0, 1), ends=('round', 'round'), rigid=True, tag='uarm', lit=0.3)
    c = lerp(V(*a), V(*e), 0.42); ring_(M, c, up_, 9.3, (2.3, 1.7), 'ArmFront' if s > 0 else 'ArmBack', GOLD, mat=BRASS, k=16, tag='bangle', sec=ngon(7)); ring_(M, lerp(V(*e), V(*w), 0.80), unit(V(*w) - V(*e)), 7.0, (1.9, 1.4), 'ArmFront' if s > 0 else 'ArmBack', GOLD, mat=BRASS, k=14, tag='bangle', sec=ngon(7))
# ---- the head
M.lipk, M.lipw, M.bagk = 0.96, 1.42, 0.34; p = M.head((0, 224, 9), (24.5, 26, 23.5), nose=(0.17, -0.30, 0.125), ears=(0.05, 0.10, 0.2, 0.05), eye=(0.42, 0.14, 0.285), brow=(0.50, 0.62, 0.30), jaw=(0.80, 0.10, 0.66), tusks=(), teeth=9, under=0, lid=0.0, wart=0, chin=0.10, eyecol=hexc(0x46d8d0), slit=False, crease=0, fold=0.22, cheek=1.05, grin=0.13, lipcol=hexc(0xc8203a), tongue=1.1)
# more lipstick than anybody needs; the lower half of it goes with her jaw
M.jawtags = ('lipl_',); mw_ = 0.63 * 0.88; ml_ = lambda x: -0.36 + 0.13 * min(1.3, abs(x) / mw_) ** 2; zf_ = lambda x: float(np.interp(abs(x) / mw_ * 0.63, (0, 0.18, 0.34, 0.50, 0.63, 0.75), (0.985, 0.955, 0.875, 0.755, 0.60, 0.42))); RED_ = hexc(0xd01832); LX = [-0.98, -0.72, -0.44, -0.20, 0, 0.20, 0.44, 0.72, 0.98]
M.strand([p(x * mw_, ml_(x * mw_) + 0.070 + (0.035 if abs(abs(x) - 0.20) < 0.01 else 0.018 if abs(abs(x) - 0.44) < 0.01 else 0), zf_(x * mw_) + 0.002) for x in LX], [(0.9, 0.9), (1.9, 1.7), (2.5, 2.3), (2.8, 2.6), (2.4, 2.2), (2.8, 2.6), (2.5, 2.3), (1.9, 1.7), (0.9, 0.9)], 'Head', lambda q, n, t: mixc(RED_, hexc(0xf47a80), 0.55 * sstep(0.35, 0.95, float(n[1]) * 0.6 + float(n[2]) * 0.6)), sec=ngon(8), n=21, up=(0, 1, 0.2), mat=EYE, rigid=True, ends=('round', 'round'), tag='lipu_', lit=0.25, bev=0)
M.strand([p(x * mw_, ml_(x * mw_) - 0.098, zf_(x * mw_) + 0.020) for x in LX], [(0.9, 0.9), (2.1, 1.9), (3.0, 2.7), (3.5, 3.1), (3.6, 3.2), (3.5, 3.1), (3.0, 2.7), (2.1, 1.9), (0.9, 0.9)], 'Head', lambda q, n, t: mixc(RED_, hexc(0xf47a80), 0.55 * sstep(0.35, 0.95, float(n[1]) * 0.6 + float(n[2]) * 0.6)), sec=ngon(8), n=21, up=(0, 1, 0.2), mat=EYE, rigid=True, ends=('round', 'round'), tag='lipl_', lit=0.25, bev=0)
# powder on her cheeks, a beauty spot
for s in (-1, 1):
    q = p(s * 0.66, -0.10, 0.655); M.hull(q, (4.6, 3.2, 2.0), 'Head', mixc(SKIN_, hexc(0xf08a8a), 0.55), axes=(unit(V(1, 0, -0.5 * s)), V(0, 1, 0), unit(V(0.5 * s, 0, 1))), k=18, jit=0.03, mat=PLAIN, tag='blush', bev=0.05)
M.hull(p(-0.42, -0.30, 0.865), (1.5, 1.5, 1.1), 'Head', INK, k=10, mat=PLAIN, tag='spot', bev=0.05)
# her lids: half a shell over each eye, painted, with lashes like the rays of a fin
for s in (-1, 1):
    ex, ey, ez, er = M.eyes[0 if s < 0 else 1]; e, r = V(ex, ey, ez), er; out = unit(V(s * 0.30, -0.02, 1)); ax = unit(cross((0, 1, 0), out)); ay = cross(out, ax); rows = []
    for a in np.linspace(152, 26, 9):
        k = math.radians(a); rw = []
        for b in np.linspace(-1.20, 1.20, 9): u = ay * math.sin(k) + out * math.cos(k); d = unit(u * math.cos(b) + ax * math.sin(b)); rw.append(e + d * r * (1.13 + 0.05 * sstep(44, 26, a)))
        rows.append(rw)
    inn = [[e + (q - e) * 0.93 for q in rw] for rw in rows]; M.loft([rw + iw[::-1] for rw, iw in zip(rows, inn)], 'Ears', lambda q, n, t, e=e, out=out, r=r: mixc(hexc(0x3a7fc0), hexc(0x9a4aa0), sstep(-0.1, 0.9, float((V(q) - e) @ out) / r)), hard=[1] * 18, C=[lerp(rw[4], iw[4], 0.5) for rw, iw in zip(rows, inn)], mat=PLAIN, bev=0.03, ends=('open', 'round'), rigid=True, tag='lidc', lit=0.35)
    M.strand([q + (q - e) * 0.02 for q in rows[-1]], [(0.9, 1.3)] + [(1.3, 1.9)] * 7 + [(0.9, 1.3)], 'Ears', INK, sec=ngon(6), n=13, up=tuple(out), mat=PLAIN, rigid=True, ends=('round', 'round'), tag='lidc', bev=0)
    for i, b in enumerate((-0.95, -0.55, -0.12, 0.32, 0.72, 1.06)):
        j = min(8, max(0, int(round((b + 1.2) / 0.3)))); q = rows[-1][j]; d = unit(unit(q - e) + ay * 0.55 + ax * s * 0.45); L = r * (0.52 + 0.10 * i if s > 0 else 0.52 + 0.10 * (5 - i)); M.strand([q, q + d * L * 0.55, q + d * L + ay * L * 0.30], [(1.2, 0.8), (0.9, 0.6), (0.2, 0.2)], 'Ears', INK, sec=ngon(5), n=5, up=tuple(out), mat=PLAIN, rigid=True, ends=('open', 'point'), tag='lash', bev=0)
# thin brows, drawn on, very high
for s in (-1, 1): M.strand([p(s * 0.14, 0.50, 0.905), p(s * 0.36, 0.665, 0.805), p(s * 0.60, 0.655, 0.655), p(s * 0.80, 0.50, 0.47)], [(1.0, 0.9), (1.7, 1.3), (1.5, 1.2), (0.4, 0.4)], 'Head', INK, sec=ngon(6), n=11, up=(0, 1, 0.3), mat=PLAIN, rigid=True, ends=('round', 'point'), tag='browl', bev=0)
# the gills under her jaw, and drops of pearl for the ears she has not got
for s in (-1, 1):
    for i in range(3): M.strand([p(s * 0.86, -0.28 - 0.15 * i, 0.02), p(s * 0.95, -0.36 - 0.15 * i, -0.18), p(s * 0.84, -0.48 - 0.15 * i, -0.36)], [(0.5, 0.8), (1.0, 1.4), (0.5, 0.8)], 'Head', hexc(0x8a3a4c), sec=H5, n=5, up=(s, 0, 0), mat=PLAIN, ends=('point', 'point'), rigid=True, tag='gill', bev=0)
    q = p(s * 1.00, -0.16, 0.10); ring_(M, q, unit(V(0.3 * s, 0, 1)), 3.0, (0.8, 0.8), 'Head', GOLD, mat=BRASS, k=12, tag='ringh', sec=ngon(6)); M.hull(q + V(0, -7.6, 0), (3.4, 4.6, 3.4), 'Head', PRL, k=16, jit=0.02, mat=BONE, tag='pearl', bev=0.04, lit=0.5)
# ---- the collar: a fan of fins behind her head, from shoulder to shoulder
CB, CTi = [], []
for i in range(17):
    u = i / 16 * 2 - 1; a = u * 1.92; b = V(math.sin(a) * 27, 181 + 6 * abs(u) ** 2 * 0.2, -math.cos(a) * 17 - 4); k = 1.0 + 0.16 * math.cos(i * math.pi); L = 56 * k * (0.80 + 0.20 * math.cos(u * 1.4)); d = unit(V(math.sin(a) * 0.95, 0.92 - 0.10 * abs(u), -math.cos(a) * 0.62 - 0.10)); CB.append(b); CTi.append(b + d * L)
fin(M, CB, CTi, 'Body', lambda *a: CREAM, tip=ROSE, out=(0, 0.3, -1), sr=1.5, T=1.8, rows=5, sag=(0, 0, -4), mat=CLOTH, scal=0.20, tag='collar_') if False else fin(M, CB, CTi, 'Body', CREAM, tip=ROSE, out=(0, 0.3, -1), sr=1.5, T=1.8, rows=5, sag=(0, 0, -4), mat=CLOTH, scal=0.20, tag='collar_')
for i in range(17): M.hull(CTi[i] + unit(CTi[i] - CB[i]) * 1.2, (2.0, 2.0, 2.0), 'Body', GOLD, k=9, mat=BRASS, tag='stud', bev=0.03)
# the bow on her back, and the ring in it
for s in (-1, 1): M.strand([(0, 164, -28), (s * 11, 171, -35), (s * 25, 175, -34), (s * 28, 162, -33), (s * 13, 158, -34), (0, 162, -29)], [(3.0, 4.4), (4.0, 7.4), (3.4, 9.0), (3.0, 8.4), (3.4, 6.0), (2.6, 4.0)], 'Body', ROSEL, sec=ngon(8), n=15, up=(0, 0, 1), mat=CLOTH, rigid=True, ends=('round', 'round'), tag='bow_'); M.strand([(s * 2, 161, -30), (s * 9, 140, -36), (s * 15, 112, -44)], [(2.2, 4.0), (2.4, 6.4), (1.6, 7.6)], 'Body', ROSEL, sec=ngon(6), n=9, up=(0, 0, 1), mat=CLOTH, rigid=True, ends=('round', 'open'), tag='bow_')
M.hull((0, 164, -31), (6.4, 6.4, 5.2), 'Body', GOLD, k=20, mat=BRASS, tag='bow_', bev=0.08)
# ---- the hair: a cap of it, and over that one thick coil on top of another, wound up like a shell; the last of it curls over her brow
M.hull(p(0, 0.50, -0.16), (25.8, 16.5, 24.5), 'Head', HAIRD, k=44, jit=0.03, mat=FUR, tag='cap_', bev=0.05)
def hairc(q, n, t=None): y = float(q[1]); a = math.atan2(q[0], q[2] + 6); return mixc(mixc(HAIRD, HAIR, 0.35 + 0.65 * sstep(238, 262, y)), HAIRL, 0.85 * sstep(272, 316, y + 4 * math.sin(a * 3)))
P, R_ = [], []
for i in range(64):
    t = i / 63; a = 0.5 + t * TAU * 3.35; y = 240 + 66 * t ** 0.92; r = 19.5 * (1 - t) ** 0.72 + 0.5; c = V(3.0 * math.sin(t * 5), y, -5 - 13 * t ** 1.3); P.append(c + V(math.sin(a) * r, 0, math.cos(a) * r * 0.94)); R_.append((10.8 * (1 - 0.62 * t), 10.2 * (1 - 0.60 * t)))
for i in range(1, 10): t = i / 9; a = 0.5 + TAU * 3.35 + t * 3.9; r = 7.5 * math.sin(t * 2.6) ; P.append(P[63] + V(math.sin(a) * r, 11 * t, math.cos(a) * r + 5 * t)); R_.append((4.1 * (1 - 0.72 * t), 4.0 * (1 - 0.72 * t)))
M.strand(P, R_, 'Tail', hairc, sec=ngon(12), n=92, up=(0, 1, 0), mat=FUR, rigid=True, ends=('round', 'round'), tag='coil', lit=0.30, bev=0.05)
M.trunk([(238, -5, 20, 19, 0), (256, -7, 17, 16, 0), (276, -10, 12.5, 12, 0), (296, -15, 7, 6.6, 0)], bone='Tail', k=14, col=HAIRD, tag='core_', ends=('round', 'round'), mat=FUR)
# the arms of the anemone: fat locks that hang and curl up at the end, beside her face and behind
for i, (a, L, w) in enumerate(((1.02, 44, 6.6), (-1.02, 44, 6.6), (1.42, 52, 7.4), (-1.42, 52, 7.4), (1.86, 50, 7.4), (-1.86, 50, 7.4), (2.35, 46, 7.2), (-2.35, 46, 7.2), (2.86, 44, 7.0), (-2.86, 44, 7.0))):
    o = V(math.sin(a), 0, math.cos(a)); b = p(0, 0.36, -0.14) + V(o[0] * 22, 0, o[2] * 21); c1 = b + o * 9 + V(0, -L * 0.30, 0); c2 = b + o * 9.5 + V(0, -L * 0.68, 0); c3 = b + o * 13 + V(0, -L * 0.98, 0); c4 = b + o * 20 + V(0, -L * 1.02, 0); c5 = b + o * 24.5 + V(0, -L * 0.86, 0)
    M.strand([b, c1, c2, c3, c4, c5], [w * 0.8, w, w * 0.92, w * 0.76, w * 0.60, w * 0.44], 'Head', lambda q, n, t=None, b=b, L=L: mixc(HAIR if i % 4 < 2 else sh(HAIR, 0.90), HAIRL, 0.85 * sstep(0.62, 1.02, (b[1] - q[1]) / L + 0.12 * (float((V(q) - b) @ o) > 17))), sec=ngon(9), n=15, up=(-o[2], 0, o[0]), mat=FUR, rigid=True, ends=('round', 'round'), tag='lock_', lit=0.30, bev=0.05)
# pearls wound into it, a comb of gold coral in front, a starfish at the side
for i in range(4, 64, 5): t = i / 63; q = P[i]; c = V(3.0 * math.sin(t * 5), q[1], -5 - 13 * t ** 1.3); o = unit(q - c); M.hull(q + o * R_[i][0] * 0.98 + V(0, -R_[i][0] * 0.25, 0), (2.7 - 1.1 * t,) * 3, 'Tail', PRL, k=11, jit=0.02, mat=BONE, tag='pearl', bev=0.03, lit=0.45)
for i in range(-3, 4):
    a = i * 0.30; b = p(0, 0.86, 0) + V(math.sin(a) * 25, -2.4 * abs(i) * 0.5, math.cos(a) * 21.5); d = unit(V(math.sin(a) * 0.55, 1.0, 0.30 + 0.1 * math.cos(a))); L = 24 - 4.6 * abs(i); M.strand([b - d * 3, b + d * L * 0.5, b + d * L], [(2.3, 2.0), (2.7, 2.2), (0.8, 0.8)], 'Head', GOLD, sec=ngon(6), n=6, up=(math.cos(a), 0, -math.sin(a)), mat=BRASS, rigid=True, ends=('round', 'round'), tag='comb', bev=0); M.hull(b + d * (L + 2.0), (2.5,) * 3, 'Head', PRL if i else hexc(0x54e0d8), k=12, jit=0.02, mat=BONE, tag='pearl', bev=0.03, lit=0.5)
M.strand([p(0, 0.86, 0) + V(math.sin(a) * 25.4, -1.2 * abs(a / 0.3), math.cos(a) * 22) for a in np.linspace(-1.15, 1.15, 9)], (2.6, 2.2), 'Head', GOLD, sec=ngon(7), n=17, up=(0, 1, 0), mat=BRASS, rigid=True, ends=('round', 'round'), tag='comb', bev=0)
c = V(19.5, 258, 6); n_ = unit(V(0.85, 0.15, 0.55)); x_ = unit(cross((0, 1, 0), n_)); y_ = cross(n_, x_)
for i in range(5): a = i / 5 * TAU + 0.4; d = x_ * math.cos(a) + y_ * math.sin(a); M.strand([c - d * 1.0, c + d * 5.5 + n_ * 0.4, c + d * 11.0 - n_ * 1.2], [(3.4, 2.4), (2.8, 2.0), (0.8, 0.8)], 'Tail', hexc(0xf4a24a), sec=ngon(7), n=6, up=tuple(n_), mat=PLAIN, rigid=True, ends=('round', 'round'), tag='star', bev=0)
print('EYES', M.eyes); M.write('Siren', 316, tris=(16500, 5600, 3000, 1000), vox=0.86, waist=128, reach=44)
