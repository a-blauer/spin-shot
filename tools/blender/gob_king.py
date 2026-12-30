# King Pipsqueak, the smallest goblin there ever was, who has drunk the whole pot (level 30). All head, ears and belly on two short legs, in boots with soles as thick as bricks; a tunic that was made for somebody who does
# not grow; striped breeches like two pumpkins; a red cloak with white fur, as kings have. His crown and his mace are not part of him: they were made when he was big, and stay big (src/props_throne.js).
# src/king.js has the same joints.
from gob_kit import *
SKIN_ = hexc(0x8cb244); M = Folk('king', 200, grain=1.2, seed=311, skin=SKIN_); M.dye = {'skin': [0x8cb244], 'cloth': [0xa8242c]}
CRIM, NAVY, CREAM, ERM, INK = hexc(0xb0222e), hexc(0x2f4a86), hexc(0xeadfc0), [hexc(0xf4eee2), hexc(0xe6dccb), hexc(0xfbf6ec)], hexc(0x241c20)
M.part('Body', (0, 62, -2)); M.part('Head', (0, 124, 12), [[0, 134, 22], [0, 116, 22]]); M.part('Ears', (0, 152, 14)); M.part('Tail', (0, 60, -40)); M.nohem = True
M.boneof = {'Body': lambda p, t: 'Hip' if p[1] < 77 else 'Chest'}
def swing(p):      # the cloak: held at the neck, its upper half on one bone and its lower half on the next
    u, v = sstep(114, 84, p[1]), sstep(66, 34, p[1]); return {'Chest': 1 - u, 'Cape': u * (1 - v), 'Tail': u * v}
M.along = (('cloak', 'cfur', 'cspot'), (), swing)
# ---- his belly, which has grown faster than his clothes
bel = lambda q, n, t: mixc(M.st(0), M.pale, 0.62 * max(0.0, float(n[2])) * sstep(108, 74, float(q[1])))
M.trunk([(48, -3, 20, 18, 0.10), (58, -2, 29, 26, 0.20), (68, 0, 34.5, 31, 0.30), (78, 1.5, 35.5, 31.5, 0.33), (88, 2.5, 33, 28, 0.26), (99, 4, 27.5, 21.5, 0.12), (109, 6, 21, 16, 0.02), (118, 9, 13.5, 12, 0)], k=18, paint=bel); neck(M, (0, 112, 6), (0, 134, 17), 11.5)
M.hull(M.lay([(0, 76, 0)], d=-0.4, far=90)[0], (3.0, 2.5, 2.2), 'Body', sh(M.dark, 0.62), k=10, bev=0, tag='navel', mat=PLAIN)
# ---- the tunic: navy, gold along its edge, four gold bars that only just hold it
M.trunk([(84, 2, 36.4, 31.2, 0.33), (91, 2.6, 34.6, 29.2, 0.26), (100, 4, 29.6, 23.6, 0.13), (109, 6, 23.4, 18.2, 0.03), (118, 9, 15.6, 14, 0)], k=18, col=NAVY, mat=CLOTH, ends=('open', 'round'), tag='blouse', lit=0.24, bev=0.07, fold=0.02); M.sew('plain_tunic', ('blouse', 'sleeve'), tris=(3000, 1000))
HB = [M.lay([(0, 85.4, 0)], d=0.8, frm=(math.sin(a), 0, math.cos(a)), far=90)[0] for a in [i / 44 * TAU for i in range(44)]]; M.strand(HB, (1.1, 2.6), 'Body', GOLD, sec=BLOCK, n=66, close=True, up=(0, 1, 0), mat=BRASS, rigid=True, tag='hem_', bev=0.05)
for i, y in enumerate((90.5, 96.5, 102)):
    w_ = 13 - 1.6 * i; c = M.lay([(x, y, 0) for x in np.linspace(-w_, w_, 7)], d=0.8, far=90); M.strand(c, (1.0, 1.7), 'Body', GOLD, sec=BLOCK, n=9, up=(0, 1, 0), mat=BRASS, bev=0.05, rigid=True, ends=('round', 'round'), tag='bar'); M.hull(c[3] + V(0, 0, 1.5), (3.0, 3.0, 2.1), 'Body', GOLD, k=14, mat=BRASS, bev=0.10, tag='button'); [M.hull(q + V(0, 0, 0.5), (1.9, 1.9, 1.5), 'Body', GOLD, k=9, mat=BRASS, bev=0.08, tag='button') for q in (c[0], c[-1])]
# what he has been awarded, all of it by himself: a medal, a gnome's pocket watch, the lid of a jam jar
for i, (x, y, col, r_, rib) in enumerate(((19, 97, GOLD, 4.0, CRIM), (25.5, 95.5, hexc(0xb8c0c8), 3.7, hexc(0x3a8a5a)), (15, 90.5, hexc(0xc8502e), 4.3, hexc(0xe8c040)))):
    f = M.lay([(x, y, 0)], d=0.7, far=90)[0]; o = unit(V(x * 0.028, 0.10, 1)); M.shard([f + V(-2.4, 5.5, 0), f + V(2.4, 5.5, 0), f + V(1.6, -1, 0.4), f + V(-1.6, -1, 0.4)], tuple(o), 0.8, 'Body', rib, mat=CLOTH, bev=0, tag='patch'); M.lathe([(0, 1.5), (r_ * 0.62, 1.3), (r_ * 0.70, 0.8), (r_ * 0.92, 1.2), (r_, 0.5), (r_ * 0.9, -0.5)], f + V(0, -4.4, 0.9), 'Body', col, axis=tuple(o), seg=12, mat=BRASS, tag='medal', crease=26)
# ---- breeches like two pumpkins, a belt with his own face on the buckle
def gores(c, prof, n, bone, sx=1.0, sz=1.0, bulge=0.07, a_=0.0, tag='puff', lean=(0, 0), belly=0.0):      # a pumpkin of strips, one red, one cream, each with an edge of its own
    for g in range(n):
        a0, a1 = (g + a_) / n * TAU, (g + 1 + a_) / n * TAU; rw = []
        for r, y in prof:
            o = [(a0 + (a1 - a0) * k / 4, 1 + bulge * math.sin(math.pi * k / 4) ** 0.7) for k in range(5)] + [(a1 - 0.06, 0.72), (a0 + 0.06, 0.72)]; rw.append([V(c) + V(math.sin(a) * r * f * sx + lean[0] * y, y, math.cos(a) * r * f * sz * (1 + (belly if math.cos(a) > 0 else 0)) + lean[1] * y) for a, f in o])
        M.loft(rw, bone, CRIM if g % 2 else CREAM, hard=[1, 0, 0, 0, 1, 1, 1], mat=CLOTH, bev=0.05, ends=('round', 'round'), rad=[0.3] * len(prof), rigid=True, tag=tag, lit=0.24)
gores((0, 0, -1), [(25, 47), (29.4, 51), (32.4, 56), (34.2, 61), (34.8, 66), (33.8, 69)], 20, 'Body', sz=0.89, belly=0.27, bulge=0.05)
for s in (-1, 1): gores((s * 17.5, 45, 0), [(8, 13), (15.4, 10.6), (19.4, 5), (20.4, -1.5), (18.4, -8), (13.4, -12.6), (9, -14.4)], 12, 'LegFront' if s > 0 else 'LegBack', a_=0.5, lean=(s * 0.08, 0.03)); ring_(M, V(s * 16.6, 30.8, -0.6), (s * 0.1, 1, 0), 10.0, (1.6, 3.2), 'LegFront' if s > 0 else 'LegBack', GOLD, mat=BRASS, k=14, tag='cuff')
M.belt(65.5, -0.4, 36.2, 32.6, 9.0, b=0.29, col=INK, k=20); bk = M.lay([(0, 65.5, 0)], d=2.2, far=90)[0]
M.lathe([(0, 2.6), (6.6, 2.4), (7.8, 1.4), (8.8, 2.6), (10.4, 2.0), (10.6, 0.2), (9.4, -1.0)], bk, 'Body', GOLD, axis=(0, -0.06, 1), seg=18, mat=BRASS, tag='buckle', crease=24); q = bk + V(0, 0, 2.6)
M.hull(q + V(0, -0.8, 0), (4.0, 3.6, 1.5), 'Body', sh(GOLD, 0.92), k=14, mat=BRASS, tag='buckle', bev=0.08); [M.strand([q + V(s * 3.4, 0.2, 0.2), q + V(s * 6.4, 1.6, 0.4)], [(1.5, 0.9), (0.2, 0.2)], 'Body', sh(GOLD, 0.92), sec=ngon(4), n=2, mat=BRASS, bev=0, rigid=True, ends=('round', 'point'), tag='buckle') for s in (-1, 1)]
for x in (-3, 0, 3): M.strand([q + V(x, 2.4, 0.4), q + V(x * 1.2, 6.6, 0.4)], [(1.3, 0.9), (0.2, 0.2)], 'Body', GOLD, sec=ngon(4), n=2, mat=BRASS, bev=0, rigid=True, ends=('open', 'point'), tag='buckle')
for s in (-1, 1): M.hull(q + V(s * 1.5, 0.0, 1.3), (0.8, 0.9, 0.5), 'Body', INK, k=7, mat=EYE, bev=0, tag='stud')
# granny's bottle on his belt
c = V(-33, 55, 15); i0 = len(M.P); M.lathe([(0.2, 9), (5.2, 7.2), (8.4, 2.4), (8.8, -2), (6.6, -6.6), (2.4, -8.8), (0, -9)], c, 'Body', lambda q, n, t: mixc(hexc(0x58c82a), V(1, 1, 1), 0.30 * sstep(0.4, 1.0, float(n @ unit(V(-0.4, 0.7, 0.7))))), axis=(-0.12, 1, 0.05), seg=13, mat=EYE, tag='flask', crease=36); M.glow.update(range(i0, len(M.P)))
M.lathe([(3.2, 16), (4.4, 15.6), (4.4, 13.4), (2.9, 12.6), (2.9, 7.4), (4.4, 5.6)], c, 'Body', hexc(0xa8d8a0), axis=(-0.12, 1, 0.05), seg=10, mat=EYE, tag='flask', crease=30); M.lathe([(0, 20), (3.1, 19.4), (2.6, 15)], c, 'Body', hexc(0xb08a5a), axis=(-0.12, 1, 0.05), seg=9, mat=WOOD, tag='flask', crease=30); ring_(M, c + V(-1.2, 10.4, 0.4), (-0.12, 1, 0.05), 3.4, (0.9, 1.4), 'Body', ROPE_, mat=ROPE, k=8); M.strand([c + V(-1.2, 11, 0.4) + V(2.0, 0, -1), V(-33, 66, 10)], (0.9, 0.9), 'Body', ROPE_, sec=ngon(4), n=3, mat=ROPE, bev=0, rigid=True, tag='lace')
# ---- the cloak: one cloth with folds that open downward, red outside and gold inside; fur along its edge, black tails in the fur
def crow(t):      # a row of it at t (0 at the neck, 1 at the hem): from his left side round behind him to his right side
    y = 116 - 107 * t; w_, d = 25 + 30 * t ** 0.62, 19 + 28 * t ** 0.52; am = 1.62 - 0.14 * t; out = []
    for j in range(25):
        a = (j / 24 * 2 - 1) * am; fo = math.cos(math.pi * j / 2); f = 1 + 0.07 * t * fo; out.append(V(math.sin(a) * w_ * f, y + 2.0 * t * fo, 2 - 3 * t - math.cos(a) * d * f))
    return out
TS = (0.0, 0.10, 0.24, 0.40, 0.56, 0.72, 0.87, 1.0); CR = [crow(t) for t in TS]; rows, C = [], []
for r, t in zip(CR, TS):
    ctr = V(0, r[0][1], 0); inn = [q + unit(V(-q[0], 0, -q[2])) * (2.4 + 0.4 * t) for q in r]; rows.append(r + inn[::-1]); C.append(lerp(r[12], inn[12], 0.5))
def cside(q, n, t_):      # outside red, inside gold
    t = min(1.0, max(0.0, (116 - q[1]) / 107)); z = q[2] - 2 + 3 * t; w_, d = 25 + 30 * t ** 0.62, 19 + 28 * t ** 0.52; a = math.atan2(q[0] / w_, -z / d); f = 1 + 0.07 * t * math.cos(math.pi * (a / (1.62 - 0.14 * t) + 1) * 6); return CRIM if math.hypot(q[0], z) > math.hypot(math.sin(a) * w_ * f, math.cos(a) * d * f) - 1.4 else hexc(0xc8922e)
near_ = M.n; KW = dict(mat=CLOTH, ends=('open', 'round'), rigid=True, tag='cloak', bev=0.03, lit=0.22); super(Folk, M).loft(rows, 'Body', cside, hard=[1] * 50, C=C, rad=[0.5] * 8, **KW); M.solid(*fw.solid_loft(np.array([[V(q) for q in r] for r in rows]), ('open', 'round')), 'Body', CRIM, 'cloak', CLOTH)
JJ = list(range(0, 25, 2)); JJ = JJ + [49 - j for j in JJ[::-1]]; RI = (0, 2, 4, 7); M.low(near_, lambda L: L.loft([[rows[i][j] for j in JJ] for i in RI], 'Body', cside, hard=[1] * len(JJ), C=[C[i] for i in RI], rad=[0.5] * 4, **{**KW, 'bev': 0}))      # (the coarser one takes the same tops and bottoms of the folds, inside and out: they would go through one another)
hemp = [q + V(0, -1.0, 0) for q in CR[-1]]; sideL = [r[0] for r in CR[1:]]; sideR = [r[-1] for r in CR[1:]]
def furline(P, w_, T, out, n):      # a roll of fur: short thick points, one over the next
    P = [V(p) for p in P]; L = np.concatenate([[0], np.cumsum([np.linalg.norm(b - a) for a, b in zip(P[:-1], P[1:])])])
    for i in range(n):
        u = (i + 0.5) / n * L[-1]; k = min(len(P) - 2, int(np.searchsorted(L, u, 'right') - 1)); c = lerp(P[k], P[k + 1], (u - L[k]) / max(1e-6, L[k + 1] - L[k])); d = unit(P[k + 1] - P[k]); o = unit(V(out(c))); o = unit(o - d * float(o @ d)); g = M.rr.uniform(0.9, 1.12)
        M.clump([c - d * w_ * 0.55 + o * T * 0.10, c + o * T * 0.75, c + d * w_ * 0.62 + o * T * 0.35], w_ * 1.15 * g, T, 'Body', ERM[i % 3], up=tuple(o), st=4, under=True, mat=FUR, tag='cfur')
        if i % 4 == 2: M.hull(c + o * T * 0.95, (1.5, 3.0, 1.3), 'Body', INK, axes=(cross(o, d), d, o), k=9, mat=FUR, tag='cspot', bev=0.10)
furline(hemp, 9.5, 5.0, lambda c: (c[0], 0.2, c[2] - 2), 30)
for P, s in ((sideL, -1), (sideR, 1)): furline(P, 8.6, 4.4, lambda c, s=s: (s * 0.9, 0.1, 0.8), 15)
# ---- the fur round his shoulders, in three rows
for r_, (y, w, d, L, wd, n) in enumerate(((103, 33, 24, 17, 13.5, 20), (111, 28, 21, 16, 13, 18), (118.5, 21, 17.5, 14, 11.5, 15))):
    for j in range(n):
        a = (j + 0.5 * (r_ % 2)) / n * TAU + M.rr.uniform(-0.04, 0.04); o = V(math.sin(a), 0, math.cos(a)); b = V(o[0] * w, y + 2.5 * abs(o[0]), o[2] * d * (1.1 if o[2] > 0 else 1) + 5); k = M.rr.uniform(0.92, 1.08)
        M.clump([b - o * 3 + V(0, 5, 0), b + o * 4.0 - V(0, L * 0.38 * k, 0), b + o * 2.8 - V(0, L * k, 0)], wd, 5.0, 'Body', ERM[(j * 2 + r_) % 3], up=tuple(unit(o + V(0, 0.4, 0))), st=4, under=True, tag='mane')
        if (j * 3 + r_ * 2) % 7 == 0: M.hull(b + o * 5.4 - V(0, L * 0.45, 0), (1.9, 3.8, 1.5), 'Body', INK, axes=(cross(V(0, 1, 0), o), V(0, 1, 0), o), k=9, mat=FUR, tag='plain', bev=0.10)
c = V(0, 104.5, 34.5); M.lathe([(0, 3.4), (3.4, 3.0), (5.4, 1.6), (6.6, 2.4), (7.8, 1.4), (7.6, -0.8)], c, 'Body', GOLD, axis=(0, 0.10, 1), seg=14, mat=BRASS, tag='clasp', crease=24); M.hull(c + V(0, 0.4, 3.2), (3.5, 3.5, 2.6), 'Body', hexc(0xd0263a), k=16, mat=EYE, tag='gem', bev=0.12)
# ---- the head: a third of him
p = M.head((0, 153, 25), (36, 32, 33), nose=(0.52, 0.26, 0.34), ears=(1.86, 0.10, 0.28, 0.52), eye=(0.435, 0.20, 0.27), brow=(0.54, 0.74, 0.90), jaw=(1.03, 0.36, 0.98), tusks=((0.46, 0.46), (-0.50, 0.34)), teeth=8, grin=0.10, lid=0.16, wart=3, chin=0.35, slit=False, cheek=1.35, eyecol=hexc(0xffd84a), earskin=(0.52, 0.24), notch=1.6)
M.loft([[p(x, -0.56, z) for x, z in ((-0.36, 0.20), (0.36, 0.20), (0.27, 0.82), (-0.27, 0.82))], [p(x, -0.48, z) for x, z in ((-0.32, 0.20), (0.32, 0.20), (0.21, 0.90), (-0.21, 0.90))]], 'Head', hexc(0xb84a46), mat=GSKIN, ends=('open', 'round'), rad=[0.1, 0.1], rigid=True, bev=0.1, tag='tongue', lit=0.4)
for s in (-1, 1):
    # eyebrows like two black brushes, set for shouting
    for i, (x, y, z, L, up) in enumerate(((0.10, 0.45, 1.02, 0.26, -0.10), (0.24, 0.50, 1.05, 0.26, 0.00), (0.38, 0.56, 1.02, 0.26, 0.06), (0.52, 0.62, 0.95, 0.24, 0.06), (0.64, 0.66, 0.84, 0.20, 0.02))): M.clump([p(s * x, y, z), p(s * (x + L * 0.5), y + 0.08 + up * 0.5, z + 0.01), p(s * (x + L), y + up, z - 0.16)], 11.5, 5.0, 'Head', INK if i % 2 else sh(INK, 1.35), up=(s * 0.3, 0.25, 1), st=4, under=True, mat=FUR, tag='plain')
    # a moustache that curls up at the ends, waxed
    q = [p(s * 0.05, -0.23, 1.19), p(s * 0.27, -0.32, 1.24), p(s * 0.56, -0.30, 1.12), p(s * 0.82, -0.17, 0.95), p(s * 0.94, 0.02, 0.88), p(s * 0.85, 0.13, 0.94), p(s * 0.76, 0.04, 0.98)]; M.strand(q, [(3.0, 2.6), (4.4, 3.4), (4.0, 3.2), (2.8, 2.4), (1.9, 1.7), (1.3, 1.2), (0.7, 0.7)], 'Head', INK, sec=ngon(7), n=22, mat=FUR, up=(0, 0.3, 1), rigid=True, ends=('round', 'round'), tag='tache', bev=0.06)
M.clump([p(0, -0.92, 1.04), p(0, -1.20, 1.14), p(0, -1.52, 1.10)], 11, 5.6, 'Head', INK, up=(0, 0.1, 1), st=4, under=True, tag='goatee', mat=FUR); [M.clump([p(s * 0.10, -0.90, 1.0), p(s * 0.16, -1.12, 1.06), p(s * 0.10, -1.34, 1.04)], 8, 4.4, 'Head', sh(INK, 1.35), up=(s * 0.4, 0.1, 1), st=4, under=True, tag='goatee', mat=FUR) for s in (-1, 1)]
M.tuft(p(0, 0.96, 0.0), [(-0.30, 1, 0.15), (0.10, 1, 0.25), (0.35, 1, 0.0), (0, 1, -0.35)], 21, 7.0, 'Head', INK, bend=(0.5, -0.1, 0.4))
M.strand([p(0.24, -0.33, 0.99), p(0.245, -0.52, 1.0)], [(3.0, 2.2), (2.4, 1.8)], 'Head', GOLD, sec=ngon(4), n=2, up=(0, 0, 1), mat=BRASS, ends=('open', 'round'), bev=0.1, rigid=True, tag='tooth_')
# ---- the legs, in boots with soles as thick as bricks
for s in (-1, 1):
    r_ = 'LegFront' if s > 0 else 'LegBack'; M.leg(s, (15, 56, -2), (19.5, 39, 6), (19, 24, -4), 8.2, foot=(37, 21, 25), shoe=(LEATHER, INK), col=CREAM); f = unit(V(s * 0.22, 0, 1)); x = cross((0, 1, 0), f)
    M.lathe([(11.2, 9), (12.4, 8.2), (12.0, 3), (10.6, -4), (10.0, -9)], (s * 19, 27, -4), r_, INK, axis=(0, 1, 0), seg=14, mat=LEATHER, tag='boot', crease=30); ring_(M, V(s * 19, 34.6, -4), (0, 1, 0), 12.0, (1.4, 2.8), r_, GOLD, mat=BRASS, k=16, tag='boot')
    for k, (y0, y1, g, col) in enumerate(((0.0, 4.6, 1.20, hexc(0x3a2a22)), (4.6, 8.8, 1.13, hexc(0xb07a3e)), (8.8, 12.4, 1.19, hexc(0x7a4a28)))):
        rg = []
        for y in (y0 + 0.15, y1 - 0.15):
            row = []
            for u, w_ in ((-0.36, 0.52), (-0.22, 0.86), (0.05, 0.86), (0.36, 1.02), (0.58, 1.00), (0.74, 0.62)): row.append((u, w_))
            c0 = V(s * 19, y, -4); rg.append([c0 + f * 37 * (u * g ** 0.4) + x * 21 * w_ / 2 * g for u, w_ in row] + [c0 + f * 37 * (u * g ** 0.4) - x * 21 * w_ / 2 * g for u, w_ in row[::-1]])
        M.loft(rg, r_, col, hard=[1] * 12, mat=WOOD if k else LEATHER, bev=0.06, ends=('round', 'round'), rad=[0.06, 0.06], rigid=True, tag='foot')
    c = V(s * 19, 19, -4) + f * 15.5; M.strand([c + x * a * 6.0 + V(0, b * 4.6, 0) for a, b in ((-1, -1), (1, -1), (1, 1), (-1, 1))], (1.0, 1.5), r_, GOLD, sec=BLOCK, n=13, close=True, up=tuple(f + V(0, 0.8, 0)), mat=BRASS, bev=0, rigid=True, tag='foot')
# ---- his fists, too big for his arms, with rings on them
for s in (-1, 1):
    a, e, w = M.arm(s, (27, 107, 7), (48, 86, -1), (51, 62, 21), 7.4, hand='fist', haft=(0.02, 1, 0.18), hs=1.95, aim=(0.05, -0.5, 0.86), sleeve=(NAVY, 0.74, CLOTH)); c, hx, sd, rh = M.grip; r_ = 'ArmFront' if s > 0 else 'ArmBack'; am = unit(V(s * 0.05, -0.5, 0.86)); d = unit(w - e)
    for i in range(11):      # a cuff of fur
        g = i / 11 * TAU; x = unit(cross(d, (0, 0, 1))); y = cross(d, x); o = x * math.cos(g) + y * math.sin(g); q = lerp(e, w, 0.60) + o * 7.4; M.clump([q - d * 5, q + o * 2.6, q + d * 7 + o * 1.2], 7.6, 4.4, r_, ERM[i % 3], up=tuple(o), st=4, under=True, mat=FUR, tag='fur')
    M.hold(); pr = 7.4 * 0.92 * 1.95; fr = pr * 0.80 / 3 * 0.86
    for i, gem in ((0, hexc(0xd0263a)), (2, hexc(0x2a9ad0))) if s > 0 else ((1, hexc(0x36b85a)),):
        z = ((i + 0.5) / 3 * 2 - 1) * pr * 0.86; o2 = c + hx * z; p1, p2 = o2 + sd * rh * 2.1 + am * rh * 0.75, o2 + sd * rh * 0.75 + am * rh * 2.25; m_ = lerp(p1, p2, 0.30); ax = unit(p2 - p1); ring_(M, m_, ax, fr * 1.34, (fr * 0.30, fr * 0.52), r_, GOLD, mat=BRASS, k=11, tag='ringf'); o = unit(cross(hx, ax)); o = o if float(o @ (sd + am)) > 0 else -o; M.hull(m_ + o * fr * 1.66, (fr * 0.62, fr * 0.62, fr * 0.5), r_, gem, axes=(ax, cross(o, ax), o), k=12, mat=EYE, tag='gem', bev=0.14)
    M.let()
M.write('King', 200, tris=(26000, 8600, 3200, 1100), vox=0.66, waist=77)
