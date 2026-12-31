# Captain Eightfinger (level 32): an octopus who took an admiral's coat off a wreck and has been admiral since. A bag of a head that leans back and hangs over behind, gold eyes under heavy lids, a beak;
# the coat has four sleeves. His arms are not part of him: sea_capearm.py, eight of them, bent anew in every picture (src/captain.js, which has the same joints).
#   bones: Hip and Chest the coat, Rag and Cape its skirts in front and behind, Head the face, Tail the bag, Jaw the lower half of the beak, EarF and EarB the lids, Prop the hat, ArmF, ArmB, LegF, LegB the sleeves
from sea_kit import *
SKIN_ = hexc(0x9c3448); M = Folk('captain', 262, grain=1.25, seed=827, skin=SKIN_); M.nodye = True; M.nohem = True; M.spread = {'Arm': 0.0, 'Leg': 0.0}
NAVY, NAVYD, CREAM, INK = hexc(0x24406e), hexc(0x182c50), hexc(0xe9dfc4), hexc(0x201a22); DARK, PALE, HORN = hexc(0x561a34), hexc(0xd89c8c), hexc(0x33261f); BRAID = hexc(0xe0aa3a)
M.pale = PALE
SL = {'ArmFront': ((38, 111, 2), (57, 103, 9), (72, 92, 19)), 'ArmBack': ((-38, 111, 2), (-57, 103, 9), (-72, 92, 19)), 'LegFront': ((35, 87, 5), (52, 76, 13), (65, 63, 23)), 'LegBack': ((-35, 87, 5), (-52, 76, 13), (-65, 63, 23))}
M.part('Body', (0, 74, 0)); M.part('Head', (0, 126, 4), [[0, 139, 33], [0, 122, 33]]); M.part('Ears', (0, 168, 31)); M.part('Tail', (0, 196, -10)); M.part('Prop', (0, 236, 10))
for r_, (a, b, c) in SL.items(): M.part(r_, a, [list(b), list(c)])
M.boneof = {'Body': lambda p, t: 'Hip' if p[1] < 78 else 'Chest', 'Head': lambda p, t: 'Jaw' if t in ('beakl', 'tongue') else 'Tail' if (p[1] - 196) * 0.55 - (p[2] + 8) * 0.83 > 4 else 'Head', 'Ears': lambda p, t: 'EarF' if p[0] > 0 else 'EarB'}
M.jawtags = ('beakl', 'tongue'); M.NOMERGE = M.NOMERGE + ('lidc',)
# ---- the skin: red, darker on top, pale underneath; blots with a lighter middle, as they have
RR = np.random.RandomState(5); BLOT = []
for i in range(46):
    a, h = RR.uniform(-3.14, 3.14), RR.uniform(0, 1); BLOT.append((V(math.sin(a) * 46, 150 + 100 * h, math.cos(a) * 44 - 60 * max(0, h - 0.4)), RR.uniform(5, 11)))
def skin(q, n, t=None):
    q = V(q); up = sstep(150, 236, q[1]); c = mixc(sh(SKIN_, 1.04), DARK, 0.62 * up); c = mixc(c, PALE, 0.78 * sstep(0.25, 0.95, -float(n[1])) * sstep(170, 140, q[1])); c = mixc(c, PALE, 0.30 * sstep(0.35, 0.95, float(n[2])) * sstep(158, 136, q[1]))
    w = 0.0
    for b, r in BLOT:
        d = float(np.linalg.norm(q - b)) / r
        if d < 1.25: w = max(w, sstep(1.25, 0.95, d) * (0.35 + 0.65 * sstep(0.25, 0.75, d)))
    c = mixc(c, sh(DARK, 0.80), 0.50 * w); return sh(c, 1.0 + 0.05 * math.sin(q[0] * 0.21 + q[1] * 0.17) * math.sin(q[2] * 0.19 - q[1] * 0.11))
KW = dict(mat=GSKIN, rigid=True, tag='skull', lit=0.3)
# ---- the head: from the neck up over the eyes, back, and down behind to a point
HP = [(0, 108, 0), (0, 122, 3), (0, 138, 7), (0, 154, 8), (0, 170, 5), (0, 188, -1), (0, 206, -11), (0, 220, -27), (0, 225, -48), (0, 219, -69), (0, 207, -86), (0, 194, -98), (0, 183, -104)]
HR = [(20, 18), (24, 22), (32, 29), (37.5, 34), (39, 37), (43, 41), (47.5, 45), (49, 46), (45, 42), (36, 34), (24, 23), (12, 12), (3.5, 3.5)]
M.strand(HP, HR, 'Head', skin, sec=ngon(18), n=30, up=(1, 0, 0), ends=('round', 'round'), **KW)
# the cheeks, and the snout in which the beak sits
for s in (-1, 1): M.hull((s * 25, 143, 23), (15.5, 14.5, 15), 'Head', skin, k=26, jit=0.03, mat=GSKIN, tag='cheek', bev=0.05)
MO = V(0, 139, 39); mz = unit(V(0, -0.16, 1.0)); mx = V(1, 0, 0); my = cross(mz, mx)
turned(M, [(0, 10.5), (11.0, 10.2), (17.6, 7.4), (21.0, 1.5), (22.5, -7), (24, -16)], MO, 'Head', skin, axis=mz, k=20, sx=1.12, sz=0.98)
M.strand([MO + mz * 9.6 + (mx * math.cos(a) * 1.10 + my * math.sin(a) * 0.98) * 16.0 for a in [i / 14 * TAU for i in range(14)]], (4.4, 4.8), 'Head', lambda q, n, t: mixc(skin(q, n), hexc(0x8e2c28), 0.45), sec=ngon(7), n=29, close=True, up=tuple(mz), mat=GSKIN, tag='lip', rigid=True)
# wrinkles that run out from it
for s in (-1, 1):
    for y0, y1, z1 in ((146, 154, 33), (140, 142, 35), (133, 130, 34)): M.strand([(s * 19, y0, 43), (s * 27, (y0 + y1) / 2, 40), (s * 34, y1, z1 - 3)], [(2.4, 2.2), (2.6, 2.4), (0.8, 0.8)], 'Head', skin, sec=ngon(6), n=7, up=(0, 1, 0), mat=GSKIN, ends=('round', 'point'), rigid=True, tag='skull')
from folk_face import _c_loft
def ov(k, r, dz): return [MO + mz * dz + (mx * math.cos(a) * 1.10 + my * math.sin(a) * 0.98) * r for a in [i / 16 * TAU for i in range(16)]]
M.cut_(*_c_loft(np.array([ov(0, 13.0, 18), ov(0, 12.6, 11), ov(0, 13.2, 4), ov(0, 13.6, -6), ov(0, 9.6, -16), ov(0, 3.0, -20)])), 'Head', lambda q, n, t=None: mixc(hexc(0x9a3a34), hexc(0x240a0e), sstep(8, -10, float((V(q) - MO) @ mz))), 'cavity', lambda p: {'Head': 1.0})
# ---- the beak: two dark hooks, the upper one over the lower one
def horn_(q, n, t): e = float((V(q) - MO) @ mz); return mixc(hexc(0xb08a54), HORN, sstep(5, 21, e))
def beak(rows, tag): M.loft(rows, 'Head', horn_, hard=[1] * len(rows[0]), mat=BONE, bev=0.08, ends=('round', 'round'), rigid=True, tag=tag, lit=0.35)
def brow_(z, w, y0, y1, ridge): return [MO + mx * x * w + my * y + mz * z for x, y in ((-1, y0), (-0.92, y0 + (y1 - y0) * 0.45), (-0.52, y0 + (y1 - y0) * 0.88), (0, y1 + ridge), (0.52, y0 + (y1 - y0) * 0.88), (0.92, y0 + (y1 - y0) * 0.45), (1, y0), (0.5, y0 + 1.0), (0, y0 + 1.6), (-0.5, y0 + 1.0))]
beak([brow_(-8, 11.6, 0.6, 10.4, 0.7), brow_(3, 11.4, 0.6, 11.4, 1.2), brow_(13, 10.4, -0.4, 11.4, 1.5), brow_(21.5, 8.0, -2.8, 9.4, 1.4), brow_(28, 5.2, -7.4, 4.8, 1.0), brow_(32, 2.6, -13.0, -2.8, 0.5), brow_(32.4, 0.8, -18.0, -12.6, 0.1)], 'beaku')
beak([[MO + mx * x * w - my * y + mz * z for x, y in ((-1, y0), (-0.9, y0 + (y1 - y0) * 0.5), (-0.45, y0 + (y1 - y0) * 0.92), (0, y1), (0.45, y0 + (y1 - y0) * 0.92), (0.9, y0 + (y1 - y0) * 0.5), (1, y0), (0.4, y0 + 1.4), (-0.4, y0 + 1.4))] for z, w, y0, y1 in ((-8, 10.4, 1.4, 10.6), (5, 9.8, 1.4, 11.2), (14, 8.2, 1.0, 10.4), (20.5, 5.6, 0.2, 8.2), (25, 2.0, -1.4, 4.0))], 'beakl')
M.strand([MO - my * 2.0 - mz * 10, MO - my * 1.2 + mz * 2, MO - my * 0.6 + mz * 9], [(5.2, 2.6), (5.0, 2.4), (2.6, 1.4)], 'Head', hexc(0xd8706a), sec=ngon(8), n=7, up=(0, 1, 0), mat=EYE, ends=('round', 'round'), rigid=True, tag='tongue', lit=0.4)
# ---- the eyes: gold, a black bar across, under a lid that he can shut
M.eyes = {}
for s in (-1, 1):
    e, out, r = V(s * 27.5, 168, 32.5), unit(V(s * 0.40, 0.05, 0.92)), 13.2; ax = unit(cross((0, 1, 0), out)); ay = cross(out, ax); M.eyes[s] = [e, out, ax, r]
    M.hull(e - out * r * 0.62, (r * 1.52, r * 1.50, r * 1.02), 'Head', skin, axes=(ax, ay, out), k=34, jit=0.02, mat=GSKIN, tag='mound', bev=0.03)
    M.strand([e - out * 0.5 + (ax * math.cos(a) + ay * math.sin(a)) * r * 1.09 for a in [i / 14 * TAU for i in range(14)]], (r * 0.24, r * 0.26), 'Head', lambda q, n, t: mixc(skin(q, n), DARK, 0.55), sec=ngon(6), n=27, close=True, up=tuple(out), mat=GSKIN, rigid=True, tag='mound')
    i0 = len(M.P); M.lathe([(0, r * 1.02), (r * 0.36, r * 0.955), (r * 0.68, r * 0.75), (r * 0.92, r * 0.40), (r, 0), (r * 0.87, -r * 0.5)], e, 'Head', lambda q, n, t, e=e, out=out, r=r: mixc(hexc(0xffd04a), hexc(0xb8541c), 0.80 * sstep(0.50, 1.0, float(np.linalg.norm((V(q) - e) - out * float((V(q) - e) @ out))) / r)), axis=out, ahead=(0, 1, 0), seg=18, mat=EYE, tag='eye', crease=80, lit=0.75); M.glow.update(range(i0, len(M.P)))
    lk = unit(out + V(-s * 0.16, -0.02, 0.05)); bx = unit(cross((0, 1, 0), lk)); by = cross(lk, bx); pu = []
    for a in [i / 14 * TAU for i in range(14)]: x, y = math.copysign(abs(math.cos(a)) ** 0.55, math.cos(a)) * 0.70, math.sin(a) * 0.255; pu.append(e + lk * r * (1.05 - 0.22 * x * x) + bx * x * r + by * (y - 0.13 * x * x + 0.03) * r)      # a bar whose ends hang
    M.shard(pu, lk, r * 0.08, 'Head', hexc(0x0e0a10), bev=0, dome=r * 0.085, mat=EYE, tag='pupil', lit=1.0)
    g = e + unit(lk + bx * 0.30 + by * 0.46) * r * 1.07; i0 = len(M.P); M.shard([g + (bx * math.cos(a) + by * math.sin(a)) * r * 0.15 for a in [i / 7 * TAU for i in range(7)]], unit(g - e), r * 0.03, 'Head', hexc(0xffffff), bev=0, mat=EYE, tag='glint', lit=1.0); M.glow.update(range(i0, len(M.P)))
    # the lid: half a shell over the eye, that turns about the eye's own axis
    rows = []
    for a in np.linspace(150, 20, 9):
        k = math.radians(a); rw = []
        for b in np.linspace(-1.12, 1.12, 9): u = ay * math.sin(k) + out * math.cos(k); d = unit(u * math.cos(b) + ax * math.sin(b)); rw.append(e + d * r * (1.115 + 0.05 * sstep(40, 20, a)))
        rows.append(rw)
    inn = [[e + (q - e) * 0.935 for q in rw] for rw in rows]; M.loft([rw + iw[::-1] for rw, iw in zip(rows, inn)], 'Ears', lambda q, n, t: mixc(skin(q, n), DARK, 0.42), hard=[1] * 18, C=[lerp(rw[4], iw[4], 0.5) for rw, iw in zip(rows, inn)], mat=GSKIN, bev=0.03, ends=('open', 'round'), rigid=True, tag='lidc', lit=0.3)
    # brows: ridges that end in two horns of skin
    M.strand([e + ax * s * -1.35 * r + ay * r * 0.62 + out * r * 0.35, e + ax * s * -0.7 * r + ay * r * 1.02 + out * r * 0.62, e + ay * r * 1.26 + out * r * 0.55, e + ax * s * 0.9 * r + ay * r * 1.26 + out * r * 0.15], [(4.6, 4.4), (6.4, 5.8), (6.8, 6.2), (4.6, 4.4)], 'Head', skin, sec=ngon(9), n=13, up=tuple(out), mat=GSKIN, ends=('round', 'round'), rigid=True, tag='skull')
    M.strand([e + ax * s * 0.45 * r + ay * r * 1.20, e + ax * s * 0.72 * r + ay * r * 1.85 - out * 1, e + ax * s * 0.86 * r + ay * r * 2.30 - out * 5], [5.8, 3.6, 0.8], 'Head', lambda q, n, t: mixc(skin(q, n), DARK, 0.4), sec=ngon(8), n=9, up=tuple(out), mat=GSKIN, ends=('round', 'point'), rigid=True, tag='skull')
    M.strand([e + ax * s * 1.05 * r + ay * r * 1.02 - out * 3, e + ax * s * 1.50 * r + ay * r * 1.42 - out * 6, e + ax * s * 1.74 * r + ay * r * 1.62 - out * 10], [4.6, 2.7, 0.7], 'Head', lambda q, n, t: mixc(skin(q, n), DARK, 0.4), sec=ngon(8), n=8, up=tuple(out), mat=GSKIN, ends=('round', 'point'), rigid=True, tag='skull')
    # bags under them
    M.strand([e + ax * a * r * 1.10 - ay * r * (1.02 - 0.34 * a * a) + out * r * (0.20 - 0.28 * a * a) for a in np.linspace(-1, 1, 6)], [(1.4, 1.4), (3.4, 3.4), (4.2, 4.2), (4.2, 4.2), (3.4, 3.4), (1.4, 1.4)], 'Head', skin, sec=ngon(7), n=12, up=tuple(out), mat=GSKIN, ends=('round', 'round'), rigid=True, tag='skull')
# a gold ring through the bigger horn, and a scar that somebody gave him
e, out, ax, r = M.eyes[1]; ay = cross(out, ax); ring_(M, e + ax * 0.70 * r + ay * r * 1.72 + out * 0.5, unit(V(0.25, 0.35, 1)), 6.6, (1.15, 1.3), 'Head', BRAID, mat=BRASS, k=18, tag='ringh', sec=ngon(7))
# warts, most of them on top
for i in range(38):
    a, h = RR.uniform(-3.14, 3.14), RR.uniform(0, 1) ** 0.7; y = 182 + 62 * h; w = float(np.interp(y, [182, 200, 218, 232, 244], [43, 47, 46, 38, 22])); c = float(np.interp(y, [182, 200, 218, 232, 244], [1, -8, -24, -36, -44])); q = V(math.sin(a) * w, y, c + math.cos(a) * w * 0.94); k = RR.uniform(1.7, 4.2)
    if math.cos(a) > 0.72 and y < 206: continue
    M.hull(q, (k, k * 0.9, k), 'Head', lambda q, n, t: mixc(skin(q, n), PALE, 0.20), k=10, jit=0.05, mat=GSKIN, tag='bump', bev=0)
# the siphon: a short pipe out of his right cheek, for ink
sa, sb = V(-31, 131, 14), V(-47, 128.5, 33); sd = unit(sb - sa); M.strand([sa - sd * 4, lerp(sa, sb, 0.5) + V(-2, 0, 0), sb - sd * 3, sb], [9.6, 7.6, 7.2, 8.8], 'Head', skin, sec=ngon(12), n=10, up=(0, 1, 0), mat=GSKIN, ends=('round', 'round'), rigid=True, tag='skull')
sx = unit(cross((0, 1, 0), sd)); sy = cross(sd, sx); M.cut_(*_c_loft(np.array([[sb + sd * z + (sx * math.cos(a) + sy * math.sin(a)) * q for a in [i / 12 * TAU for i in range(12)]] for z, q in ((6, 6.4), (0, 6.0), (-4, 4.6), (-13, 4.0), (-15, 1.5))])), 'Head', lambda q, n, t=None: hexc(0x2a0c12), 'cavity', lambda p: {'Head': 1.0})
# ---- under the coat: where the arms grow together
turned(M, [(0, 34), (24, 32), (35, 24), (38, 14), (33, 4), (20, -4), (0, -7)], (0, 40, 0), 'Body', skin, k=20, tag='crown')
# ---- the coat
def navy(q, n, t): return sh(NAVY, 1.0 + 0.06 * float(n[2]))
CT = dict(mat=CLOTH, rigid=True, lit=0.24, bev=0.07); M.trunk([(66, -1, 34, 28, 0.10), (74, -1, 33.5, 27.5, 0.12), (84, -1, 36, 29, 0.14), (96, -1, 40, 30, 0.12), (107, -1, 43.5, 29, 0.05), (115, -1, 40, 26, 0.02), (122, -1, 30, 23, 0), (128, -1, 25, 21, 0)], k=20, col=NAVY, tag='blouse', ends=('round', 'round'), paint=navy, mat=CLOTH, lit=0.24, bev=0.07)
for r_, (a, b, c) in SL.items():
    a, b, c = V(a), V(b), V(c); lo = r_.startswith('Leg'); k = 0.92 if lo else 1.0; M.strand([lerp(a, b, -0.35), a, b, lerp(b, c, 0.86)], [(13 * k, 13 * k), (14.6 * k, 14.6 * k), (14.0 * k, 14.0 * k), (14.6 * k, 14.6 * k)], r_, navy, sec=ngon(12), n=9, up=(0, 1, 0), ends=('round', 'round'), tag='sleeve', **CT)
# its skirts: folds that open downward, open in front where two of the arms come out
def srow(t):
    y = 76 - 46 * t; w_, d = 34.5 + 23 * t ** 0.8, 29 + 25 * t ** 0.8; a0 = 0.30 + 0.62 * t ** 0.9; o = []
    for j in range(45): u = j / 44; a = a0 + (TAU - 2 * a0) * u; fo = math.cos(TAU * j / 5.5); f = 1 + 0.055 * t * fo; o.append(V(math.sin(a) * w_ * f, y + 1.6 * t * fo - 5.0 * t * (0.5 - 0.5 * math.cos(a)) , math.cos(a) * d * f - 1))
    return o
TS = (0.0, 0.16, 0.34, 0.54, 0.74, 0.90, 1.0); SR = [srow(t) for t in TS]; rows, C = [], []
for r, t in zip(SR, TS): inn = [q + unit(V(-q[0], 0, -q[2] - 1)) * 2.6 for q in r]; rows.append(r + inn[::-1]); C.append(lerp(r[22], inn[22], 0.5))
def sside(q, n, t_):      # inside cream, outside navy: by which side of the cloth's middle it lies on
    q = V(q); a = math.atan2(q[0] / 40, (q[2] + 1) / 36) % TAU; best = (1e9, 0.0)
    for t in np.linspace(0, 1, 15):
        w_, d = 34.5 + 23 * t ** 0.8, 29 + 25 * t ** 0.8; a0 = 0.30 + 0.62 * t ** 0.9; aa = math.atan2(q[0] / w_, (q[2] + 1) / d) % TAU; u = min(1.0, max(0.0, (aa - a0) / (TAU - 2 * a0))); fo = math.cos(TAU * u * 44 / 5.5); f = 1 + 0.055 * t * fo; y = 76 - 46 * t + 1.6 * t * fo - 5.0 * t * (0.5 - 0.5 * math.cos(aa)); e = abs(y - q[1])
        if e < best[0]: best = (e, math.hypot(math.sin(aa) * w_ * f, math.cos(aa) * d * f) - math.hypot(q[0], q[2] + 1))
    return CREAM if best[1] > 1.3 else navy(q, n, t_)
swing_ = lambda p: (lambda u, k: {'Hip': 1 - u, 'Rag': u * k, 'Cape': u * (1 - k)})(sstep(74, 40, p[1]), sstep(-6, 10, p[2])); M.along = (('sbraid',), (), swing_)
M.boneof['Body'] = lambda p, t: swing_(p) if t == 'skirt' else 'Hip' if p[1] < 78 else 'Chest'
M.solid(*fw.solid_loft(np.array([[V(q) for q in r] for r in rows]), ('open', 'open')), 'Body', sside, 'skirt', CLOTH)      # one garment with what it hangs from: made of fine cells and faceted like the rest
M.sew('plain_coat', ('blouse', 'sleeve', 'skirt'), tris=(6800, 2200))
def braid(P, w, T, tag='sbraid', role='Body', up=(0, 0, 1), n=None, close=False, col=BRAID): M.strand(P, (T, w), role, col, sec=BLOCK, n=n or max(4, len(P)), close=close, up=up, mat=BRASS, rigid=True, tag=tag, bev=0, ends=('round', 'round'))
hemq = [q + unit(V(q[0], 0, q[2] + 1)) * 0.7 + V(0, 2.2, 0) for q in SR[-1]]; braid(hemq[::2], 1.7, 1.0, up=(0, 1, 0), n=34)
for sd_ in (0, -1): braid([r[sd_] + unit(V(r[sd_][0], 0, r[sd_][2] + 1)) * 0.8 + (V(-1.6, 0, 0) if sd_ else V(1.6, 0, 0)) for r in SR[1:]], 1.5, 1.0, up=(1 if sd_ == 0 else -1, 0.3, 0.2), n=9)
# the facings: cream, folded back from the middle and buttoned down with gold
for s in (-1, 1):
    prof = [(5.0, 120, 14.0), (7.5, 113, 20.0), (8.5, 104, 24.0), (8.5, 95, 23.0), (7.5, 86, 18.5), (6.0, 78, 13.0)]; L_ = [M.lay([(s * x0, y, 0), (s * (x0 + (x1 - x0) * 0.5), y, 0), (s * x1, y + 1.5, 0)], d=0.5, far=90) for x0, y, x1 in prof]
    R1 = [[q + V(0, 0, 1.9) for q in r] for r in L_]; R2 = [[q + V(0, 0, -1.2) for q in r] for r in L_]; M.loft([a + b[::-1] for a, b in zip(R1, R2)], 'Body', CREAM, hard=[1] * 6, mat=CLOTH, bev=0.05, ends=('round', 'round'), rad=[0.4] * 6, rigid=True, tag='facing', lit=0.26)
    braid([r[2] + V(s * 0.2, 0, 0.5) for r in R1] , 1.25, 0.9, up=(s, 0, 0.4), n=12); braid([r[0] + V(-s * 0.2, 0, 0.5) for r in R1], 1.25, 0.9, up=(-s, 0, 0.4), n=12)
    for y, x in ((111, 16.0), (102, 18.8), (93, 17.6), (84, 13.4)): q = M.lay([(s * x, y, 0)], d=2.4, far=90)[0]; M.hull(q, (2.9, 2.9, 1.9), 'Body', BRAID, k=11, mat=BRASS, bev=0, tag='button')
# a frill at the throat
for i, (y, w, d) in enumerate(((121, 10, 6.6), (114, 9, 6.0), (107.5, 7.4, 5.2))): q = M.lay([(0, y, 0)], d=0.0, far=90)[0]; M.strand([q + V(x * w, -abs(x) * 1.6 + 1.4 * math.cos(x * 9.5), d * (1 - 0.6 * x * x)) for x in np.linspace(-1, 1, 9)], [(1.2, 3.0)] + [(1.6, 4.4)] * 7 + [(1.2, 3.0)], 'Body', sh(CREAM, 1.06 - 0.05 * i), sec=ngon(6), n=15, up=(0, 1, 0), mat=CLOTH, ends=('round', 'round'), rigid=True, tag='frill', bev=0)
# the collar: high, open in front
CO = []
for y, r_x, r_z, a0 in ((117, 30, 26, 0.62), (124, 34, 31, 0.72), (132, 38.5, 35.5, 0.84), (139, 41.5, 38.5, 0.98)): CO.append([V(math.sin(a) * r_x, y + 3.5 * (0.5 - 0.5 * math.cos(a)) * (1 if y > 120 else 0), math.cos(a) * r_z + 1) for a in np.linspace(a0, TAU - a0, 23)])
ci = [[q + unit(V(-q[0], 0, -q[2] + 1)) * 2.8 for q in r] for r in CO]; M.loft([a + b[::-1] for a, b in zip(CO, ci)], 'Body', lambda q, n, t: CREAM if float(n[0] * q[0] + n[2] * (q[2] - 1)) < -0.15 else navy(q, n, t), hard=[1 if j in (0, 22, 23, 45) else 0 for j in range(46)], C=[lerp(a[11], b[11], 0.5) for a, b in zip(CO, ci)], mat=CLOTH, bev=0.03, ends=('open', 'round'), rigid=True, tag='collar', lit=0.3)
braid([q + V(0, 0.2, 0) + unit(V(q[0], 0, q[2] - 1)) * -1.2 for q in CO[-1]], 1.5, 2.2, up=(0, 1, 0), n=33); [braid([r[j] + unit(V(r[j][0], 0, r[j][2] - 1)) * 0.6 for r in CO], 1.3, 1.0, up=(1 if j == 0 else -1, 0, 0.3), n=7) for j in (0, 22)]
# cuffs: turned back, as wide as buckets
for r_, (a, b, c) in SL.items():
    b, c = V(b), V(c); d = unit(c - b); lo = r_.startswith('Leg'); k = 0.92 if lo else 1.0; q = lerp(b, c, 0.86); s = 1 if a[0] > 0 else -1
    M.lathe([(13.2 * k, 6.4), (15.4 * k, 7.4), (19.6 * k, 5.6), (20.4 * k, 3.0), (18.4 * k, -9), (17.0 * k, -11), (14.4 * k, -10)], q, r_, CREAM, axis=d, seg=18, mat=CLOTH, tag='cuff', crease=36, lit=0.24); ring_(M, q + d * 3.6, d, 20.4 * k, (1.1, 1.7), r_, BRAID, mat=BRASS, k=18, tag='cuff'); ring_(M, q - d * 9.6, d, 18.2 * k, (0.9, 1.3), r_, BRAID, mat=BRASS, k=16, tag='cuff')
    M.lathe([(13.4 * k, 6.2), (12.4 * k, -2), (11.0 * k, -8), (0, -9)], q, r_, hexc(0x120c12), axis=d, seg=14, mat=PLAIN, tag='cuff', crease=30)      # dark inside
    u = flat(V(s * 0.5, 0.35, 0.8), d); v = cross(d, u); [M.hull(q - d * 3 + (u * math.cos(g) + v * math.sin(g)) * 19.6 * k, (2.5, 2.5, 1.7), r_, BRAID, axes=(cross(u * math.cos(g) + v * math.sin(g), d), d, u * math.cos(g) + v * math.sin(g)), k=9, mat=BRASS, bev=0, tag='cuff') for g in (-0.62, 0, 0.62)]
# epaulettes: a gold shell each, with a fringe
for s in (-1, 1):
    c = V(s * 41, 120.5, 1); o = unit(V(s * 0.90, -0.36, 0)); z = V(0, 0, 1); u = unit(cross(z, o)) * (1 if s > 0 else -1); rows = []
    for i, (t, h) in enumerate(((0.0, 0.0), (0.30, 2.6), (0.62, 3.6), (0.90, 2.4), (1.04, 0.4))):
        rows.append([c - o * 13 + o * 25 * t * (0.80 + 0.20 * math.cos(a)) + z * math.sin(a) * 17 * t ** 0.8 + u * (h + (0.9 if j % 2 else -0.5) * t) for j, a in enumerate(np.linspace(-1.25, 1.25, 13))])
    bot = [[q - u * 2.6 for q in r] for r in rows]; M.loft([a + b[::-1] for a, b in zip(rows, bot)], 'Body', lambda q, n, t: sh(BRAID, 0.96 + 0.10 * float(n[1])), hard=[1] * 26, C=[lerp(a[6], b[6], 0.5) for a, b in zip(rows, bot)], mat=BRASS, bev=0.04, ends=('round', 'round'), rigid=True, tag='epaul', lit=0.3)
    for j in range(12): q = lerp(rows[-1][j], rows[-1][j + 1], 0.5) - u * 1.6; f = unit(o * 0.7 + V(0, -1, 0) + z * (j - 5.5) * 0.05); M.strand([q, q + f * 5 + o * 1.4, q + f * 11.5 + o * 1.0], [(1.5, 1.5), (1.7, 1.7), (1.3, 1.3)], 'Body', sh(BRAID, (0.90, 1.04)[j % 2]), sec=ngon(4), n=3, up=tuple(o), mat=BRASS, ends=('open', 'round'), rigid=True, tag='epaul', bev=0)
# belt, buckle, and a strap over the shoulder with what he likes to have at hand
M.belt(75, -1, 36.4, 30.2, 8.5, b=0.13, col=hexc(0x5e3a22), k=20); bk = M.lay([(0, 75, 0)], d=1.6, far=90)[0]
M.lathe([(4.6, 1.2), (5.4, 2.4), (8.6, 2.2), (9.0, 0.2), (8.0, -0.8)], bk, 'Body', BRAID, axis=(0, 0, 1), seg=18, mat=BRASS, tag='buckle', crease=24); M.strand([bk + V(-5, 0, 1.6), bk + V(6.4, 0, 1.6)], (0.9, 0.9), 'Body', sh(BRAID, 0.9), sec=ngon(5), n=2, up=(0, 1, 0), mat=BRASS, bev=0, rigid=True, tag='buckle')
BA = [(26, 121), (20, 113), (11, 103), (1, 93), (-10, 84), (-21, 77)]; bp = M.lay([(x, y, 0) for x, y in BA], d=1.9, far=90); M.strand([bp[0] + V(2, 3, -8)] + bp, (1.5, 5.4), 'Body', hexc(0x6a4226), sec=[(0, 1, 1), (60, 1, 1), (120, 1, 1), (180, 1, 1), (240, 1, 1), (300, 1, 1)], n=16, up=unit(V(0.72, 0.70, 0.0)), mat=LEATHER, rigid=True, tag='strap', bev=0.08, ends=('round', 'round'))
def pistol(c, d, o, L=22):      # butt upward: a wooden grip with a brass cap, the lock, the start of a barrel
    c, d, o = V(c), unit(V(d)), unit(V(o)); o = unit(o - d * float(o @ d)); w = cross(d, o)
    M.strand([c - d * L * 0.42, c - d * L * 0.10, c + d * L * 0.16 + w * 1.4, c + d * L * 0.40 + w * 5.0], [(2.5, 2.7), (2.9, 3.2), (2.7, 3.0), (3.1, 3.3)], 'Body', hexc(0x8a4a26), sec=ngon(8), n=8, up=tuple(o), mat=WOOD, rigid=True, ends=('round', 'round'), tag='gun', bev=0.06); M.hull(c + d * L * 0.43 + w * 5.8, (3.8, 3.8, 3.2), 'Body', BRAID, axes=(w, o, d), k=12, mat=BRASS, tag='gun', bev=0.08)
    M.strand([c - d * L * 0.06 + o * 2.4 - w * 1.0, c + d * L * 0.14 + o * 2.9 - w * 0.6], [(1.4, 2.2), (1.0, 1.8)], 'Body', hexc(0xb8b4ac), sec=BLOCK, n=2, up=tuple(w), mat=IRON, rigid=True, ends=('round', 'round'), tag='gun', bev=0.05); M.strand([c + d * L * 0.10 + o * 3.0, c + d * L * 0.17 + o * 5.4 + w * 0.8], [(0.9, 1.2), (0.6, 0.9)], 'Body', hexc(0xb8b4ac), sec=ngon(5), n=3, up=tuple(w), mat=IRON, rigid=True, ends=('round', 'round'), tag='gun', bev=0)
for i, k in ((2, 0.55), (3, 0.45), (4, 0.40)): q = lerp(bp[i], bp[min(5, i + 1)], k) + V(0, 0, 3.4); pistol(q, (0.42, 0.90, 0.16), (0, 0, 1))
# ---- the hat: a captain's, its brim turned up in front and behind, an 8 of gold rope, a white plume
HT = V(0, 233, 4); hz = unit(V(0, 0.965, 0.26)); hy = unit(cross(hz, (1, 0, 0))); hx = V(1, 0, 0); hy = hy if hy[2] > 0 else -hy; H_ = lambda x, y, z: HT + hx * x + hy * y + hz * z      # x across, y to the front, z up
FELT, FELTL = hexc(0x1c2438), hexc(0x2c3854)
M.lathe([(0, 33), (14, 32), (27, 27), (35, 17), (38.5, 5), (39.5, -4), (36, -5)], HT, 'Prop', FELTL, axis=hz, ahead=tuple(hy), seg=22, mat=CLOTH, tag='hatc', crease=36, sx=1.0, sz=0.94, lit=0.3)
def brim(t, inner=0.0):      # t 0 at the head, 1 at the edge
    o = []
    for j in range(48):
        a = j / 48 * TAU; f = math.cos(a); u = abs(f) ** 0.62; fr = f > 0; w = 36.5 + 1.0 * t; top = (40 if fr else 34) * (1 - 0.16 * (1 - abs(f)) ** 1.0); ro = lerp(68, 45.5 if fr else 43, u); r = lerp(37.5, ro, t ** (1.0 - 0.45 * u)); z = lerp(-1.5 + 1.5 * t, -4 + (top + 4) * t ** 1.35, u); wob = 1.4 * math.sin(a * 5 + 0.6) * t
        k = 1.0 - inner / max(r, 1); o.append(H_(math.sin(a) * r * k, math.cos(a) * r * 0.97 * k, z + wob + (inner * 0.9 if u < 0.5 else 0)))
    return o
TB = (0.0, 0.22, 0.46, 0.72, 1.0); BO, BI_ = [brim(t) for t in TB], [brim(t, 2.8) for t in TB]
prof_ = [BO[i] for i in range(5)] + [BI_[i] for i in range(4, -1, -1)]; J_ = [[prof_[i][j] for i in range(10)] for j in range(48)]
M.loft(J_ + [J_[0]], 'Prop', lambda q, n, t: FELT, hard=[1, 0, 0, 0, 1, 1, 0, 0, 0, 1], C=[sum(r, V(0, 0, 0)) / 10 for r in J_ + [J_[0]]], mat=CLOTH, bev=0.03, close=False, ends=('open', 'open'), rigid=True, tag='hatb', lit=0.30)
edge = [lerp(a, b, 0.5) + hz * 0.7 for a, b in zip(BO[-1], BI_[-1])]; M.strand(edge, (2.5, 2.1), 'Prop', BRAID, sec=ngon(6), n=65, close=True, up=tuple(hz), mat=BRASS, rigid=True, tag='hatr', bev=0)
ring_(M, HT + hz * 1.0, hz, 39.6, (1.4, 3.2), 'Prop', BRAID, mat=BRASS, k=24, tag='hatr')
fq = lerp(BO[2][0], BO[4][0], 0.42); fn_ = unit(cross(unit(BO[4][0] - BO[2][0]), V(-1, 0, 0))); fn_ = fn_ if fn_[2] > 0 else -fn_; fu = unit(BO[4][0] - BO[2][0])
for dy, r in ((-6.6, 7.8), (6.4, 6.6)): M.strand([fq + fn_ * 1.5 + fu * (dy + math.sin(a) * r) + hx * math.cos(a) * r * 0.98 for a in [i / 12 * TAU for i in range(12)]], (2.0, 2.0), 'Prop', BRAID, sec=ngon(6), n=21, close=True, up=tuple(fn_), mat=BRASS, rigid=True, tag='badge', bev=0, lit=0.35)
for s in (-1, 1):      # two bones crossed behind it
    a_, b_ = fq + hx * s * -17 + fu * -13 + fn_ * 0.4, fq + hx * s * 17 + fu * 13 + fn_ * 0.4; M.strand([a_, lerp(a_, b_, 0.5) + fn_ * 0.2, b_], [(1.9, 1.7), (1.4, 1.3), (1.9, 1.7)], 'Prop', CREAM, sec=ngon(6), n=4, up=tuple(fn_), mat=BONE, rigid=True, ends=('round', 'round'), tag='badge', bev=0)
    for e_, g in ((a_, a_ - b_), (b_, b_ - a_)): g = unit(g); w = cross(g, fn_); [M.hull(e_ + g * 1.0 + w * z * 2.0, (2.3, 2.3, 1.9), 'Prop', CREAM, axes=(w, g, fn_), k=9, mat=BONE, tag='badge', bev=0) for z in (-1, 1)]
pr_ = H_(-34, -4, 22)      # the plume: out of the fold on his right, up, and back over
for i, (dx, up_, L, w, c) in enumerate(((-0.10, 0.62, 74, 19, CREAM), (-0.42, 0.42, 60, 16, sh(CREAM, 0.92)), (0.16, 0.44, 58, 15, sh(CREAM, 1.05)))):
    d0 = unit(hx * dx + hz * up_ - hy * 0.55); P = [pr_, pr_ + d0 * L * 0.30 + hz * 7, pr_ + d0 * L * 0.62 + hz * 7 - hy * 6, pr_ + d0 * L * 0.88 - hz * 3 - hy * 12, pr_ + d0 * L * 0.98 - hz * 15 - hy * 15]; M.lock(P, w, 5.5, 'Prop', lambda q, n, t, c=c, e=P[-1]: mixc(hexc(0xd8483c), sh(c, 1.12), sstep(8, 26, float(np.linalg.norm(V(q) - e)))), up=tuple(unit(hz * 0.3 + hx * (-1 if dx < 0 else 1) * 0.7 + hy * 0.4)), ridges=4, st=9, mat=FUR, tag='plume', lit=0.35)
M.hull(pr_ + hz * -1, (4.6, 4.6, 4.0), 'Prop', BRAID, k=14, mat=BRASS, tag='hatr', bev=0.08)
# a small crab lives in the fold of it, on his left
eb = min((q for q in BO[-1] if float((q - HT) @ hy) > 5), key=lambda q: abs(float((q - HT) @ hx) - 35)); cc = eb + hz * 4.2 - hy * 5.0; CR_ = hexc(0xf0a232); CK = 1.45; M.hull(cc, (7.4 * CK, 4.6 * CK, 6.0 * CK), 'Prop', lambda q, n, t: mixc(CR_, hexc(0xc85a1e), 0.6 * sstep(0.2, 1, float(n[1]))), k=22, jit=0.03, mat=GSKIN, tag='crab', bev=0.05)
for s in (-1, 1):
    M.strand([cc + V(s * 2.6, 3, 4) * CK, cc + V(s * 3.2, 7.2, 5) * CK], [1.68, 1.26], 'Prop', CR_, sec=ngon(5), n=3, up=(0, 0, 1), mat=GSKIN, rigid=True, ends=('round', 'round'), tag='crab', bev=0); M.hull(cc + V(s * 3.4, 8.4, 5.3) * CK, (2.66, 2.66, 2.66), 'Prop', INK, k=9, mat=EYE, tag='crabeye', bev=0)
    M.strand([cc + V(s * 6, 0, 3) * CK, cc + V(s * 11, 0.5, 6) * CK, cc + V(s * 12, 5, 9) * CK], [2.66, 2.38, 2.80], 'Prop', CR_, sec=ngon(6), n=6, up=(0, 0, 1), mat=GSKIN, rigid=True, ends=('round', 'round'), tag='crab', bev=0); q = cc + V(s * 12, 7.5, 9.6) * CK; M.strand([q + V(0, -2, 0) * CK, q + V(s * 1.6, 2.5, 0.8) * CK, q + V(s * 0.2, 6.2, 1) * CK], [(3.64, 3.08), (3.36, 2.80), (0.56, 0.56)], 'Prop', CR_, sec=ngon(6), n=5, up=(0, 0, 1), mat=GSKIN, rigid=True, ends=('round', 'point'), tag='crab', bev=0); M.strand([q + V(-s * 1, -1, 0.6) * CK, q + V(-s * 3.0, 2.2, 1) * CK, q + V(-s * 2.0, 4.8, 1) * CK], [1.96, 1.54, 0.42], 'Prop', CR_, sec=ngon(5), n=4, up=(0, 0, 1), mat=GSKIN, rigid=True, ends=('round', 'point'), tag='crab', bev=0)
    for z in (-3.5, 0, 3): M.strand([cc + V(s * 5.5, -1, z) * CK, cc + V(s * 11, 1.2, z * 1.4) * CK, cc + V(s * 12.5, -6.5, z * 1.7) * CK], [1.82, 1.54, 0.70], 'Prop', sh(CR_, 0.9), sec=ngon(5), n=5, up=(0, 0, 1), mat=GSKIN, rigid=True, ends=('round', 'point'), tag='crab', bev=0)
M.write('Captain', 262, tris=(15000, 5200, 3000, 1000), vox=0.80, waist=78, reach=46)
