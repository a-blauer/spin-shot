# Tiny, the beast in the goblins' fighting pit (level 28): a hill troll as big as a barn, on a chain. He goes on his knuckles like an ape: great shoulders, arms like tree trunks, short bandy legs, a small sad face
# with an underjaw like a drawer in the middle of all that. Grey as rock, a dirty white mane over his shoulders, down his back and round his jaw. An iron collar with a ring for the chain, irons round his wrists with a few
# links left on them, forks and arrows in his back that nobody has ever taken out, the goblins' bunting round his hips. src/tiny.js has the same joints.
from gob_kit import *
ROCK_ = hexc(0x7b8590); M = Folk('tiny', 300, grain=2.1, seed=93, skin=ROCK_); M.dye = {'skin': [0x7a9a48], 'cloth': [0x9a4a32]}
M.tones = [ROCK_, sh(ROCK_, 1.09), sh(ROCK_, 0.90), mixc(ROCK_, hexc(0x8a8a70), 0.22), mixc(ROCK_, hexc(0x5a6a78), 0.25)]; M.dark = hexc(0x4a5560); M.pale = hexc(0xb4b0a2); M.pink = mixc(ROCK_, hexc(0xb87468), 0.5)
WH = [hexc(0xd8d2c0), hexc(0xc2bba8), hexc(0xe6e0d0), hexc(0xa89f8c)]; M.soften = {'mane': (0.66, 40)}; M.sew('mane', ('mane', 'goatee'), tris=(9000, 3200), soft=0.7)
KN_, AN_, HP_ = V(58, 52, -26), V(52, 20, -58), V(36, 78, -62); MID_ = unit(unit(AN_ - KN_) - unit(HP_ - KN_)); LEG_ = lambda p, t: ('LegF' if p[0] > 0 else 'LegB') + ('3' if t in ('foot', 'toe', 'nail') or p[1] < 20 else '2' if float((V(abs(p[0]), p[1], p[2]) - KN_) @ MID_) > 0 else '1'); M.boneof = {'LegFront': LEG_, 'LegBack': LEG_}
M.part('Body', (0, 110, -40)); M.part('Head', (0, 214, 82), [[0, 218, 104], [0, 192, 104]]); M.part('Ears', (0, 226, 98))
bel = lambda q, n, t: mixc(sh(M.st(0), 1.0 - 0.10 * max(0.0, float(n[1]))), M.pale, 0.55 * max(0.0, 0.6 * float(n[2]) - float(n[1]) * 0.5) * sstep(210, 120, float(q[1])))
M.trunk([(56, -66, 30, 30, 0.02), (70, -62, 48, 44, 0.12), (92, -54, 61, 55, 0.24), (118, -40, 69, 61, 0.30), (146, -20, 79, 63, 0.24), (174, 4, 92, 65, 0.12), (200, 27, 99, 62, 0.02), (222, 46, 88, 52, 0), (238, 58, 64, 40, 0), (246, 64, 36, 24, 0)], k=18, paint=bel, sq=0.96)
# chest, shoulder blades, the roll of his neck
for s in (-1, 1):
    M.hull((s * 38, 176, 62), (38, 27, 22), 'Body', bel, axes=(unit(V(1, 0.18 * s, -0.25 * s)), unit(V(0, 0.92, 0.38)), unit(V(0.25 * s, -0.38, 0.9))), k=24, mat=GSKIN, tag='trunk', bev=0.1); M.hull((s * 60, 232, 20), (40, 24, 36), 'Body', M.st(2), k=22, mat=GSKIN, tag='trunk', bev=0.1)
M.hull((0, 126, 28), (5, 4.4, 4), 'Body', sh(M.dark, 0.6), k=9, bev=0, tag='navel', mat=PLAIN)
M.strand([(0, 212, 44), (0, 215, 68), (0, 214, 92)], [44, 38, 33], 'Body', M.st(2), sec=SOFT7, n=6, mat=GSKIN, ends=('open', 'open'), rigid=True, tag='neck', lit=0.3)
# old cuts, sewn up by somebody with big hands
for pts in (((-58, 196, 80), (-34, 168, 90), (-14, 150, 80)), ((40, 128, 40), (58, 112, 20)), ((70, 206, 78), (52, 186, 86))):
    q = M.lay([V(p) for p in pts], d=0.5, far=150); q = [q[0]] + [lerp(q[i], q[i + 1], 0.5) if False else q[i + 1] for i in range(len(q) - 1)]; M.strand(q, [(2.2, 1.6)] + [(3.2, 2.2)] * (len(q) - 2) + [(1.6, 1.1)], 'Body', M.pink, sec=H5, n=7, mat=GSKIN, bev=0, rigid=True, tag='scar')
    for a, b in zip(q[:-1], q[1:]):
        for t in (0.25, 0.75): c = lerp(a, b, t); d = unit(cross(b - a, (0, 0, 1))); c = M.lay([c], d=2.0, far=150)[0]; M.strand([c - d * 7.5, c, c + d * 7.5], (1.2, 1.0), 'Body', BLACK, sec=ngon(4), n=3, mat=ROPE, bev=0, rigid=True, tag='stitch')
# ---- his head
p = M.head((0, 222, 112), (35, 29, 33), nose=(0.10, 0.06, 0.34), ears=(0.72, 0.10, 0.42, 0.40), eye=(0.41, 0.17, 0.165), brow=(0.60, 0.42, 1.30), jaw=(1.34, 0.24, 1.75), tusks=((-0.62, 0.92), (0.64, 0.62), (-0.26, 0.24), (0.24, 0.28)), teeth=5, grin=-0.12, lid=0.30, wart=5, chin=0.42, earskin=(0.45, 0.2), notch=2.0, cheek=1.35, eyecol=hexc(0xf0a83a), slit=False)
M.jawtags = (); ring_(M, M.tuskp(0.64, 0.62, 0.42), (0.05, 1, 0.1), 4.0, (1.3, 2.6), 'Head', GOLD, mat=BRASS, k=9, sec=ngon(6))
# ---- the mane: over his shoulders in rows, down his back, round his jaw. Great flat points, each over the next
def tuftrow(c, u, v, R, L, w, n, a0, a1, drop, tag='mane', bone='Body', T=6.5):
    for j in range(n):
        a = a0 + (a1 - a0) * (j + 0.5) / n + M.rr.uniform(-0.05, 0.05); o = u * math.sin(a) + v * math.cos(a); b = c + o * R; k = M.rr.uniform(0.80, 1.22); d = unit(o * 0.48 + V(0, -0.42, 0) + drop); q = [b - o * 3, b + d * L * 0.45 * k + o * L * 0.12, b + d * L * k + V(0, -L * 0.10, 0)]; M.clump(q, w * M.rr.uniform(0.9, 1.12), T, bone, sh(mixc(WH[0], WH[1], M.rr.uniform(0.0, 0.8)), 1.0), up=tuple(o), st=4, under=True, tag=tag)
X_ = V(1, 0, 0); ax_ = unit(V(0, 0.52, 0.85)); UPB = unit(cross(ax_, X_)); UPB = UPB if UPB[1] > 0 else -UPB
for r_, (z, y, R, L, w, n) in enumerate(((-52, 184, 70, 92, 21, 16), (-34, 194, 75, 88, 21, 17), (-16, 204, 79, 84, 21, 18), (3, 213, 82, 78, 20, 18), (22, 221, 78, 70, 20, 17), (40, 226, 67, 60, 18, 15), (54, 228, 54, 50, 17, 12), (67, 229, 45, 42, 16, 10))): tuftrow(V(0, y - R * 0.62, z), X_, unit(V(0, 0.95, -0.30)), R, L, w, n, -1.62 + 0.07 * (r_ % 2), 1.62 + 0.07 * (r_ % 2), V(0, -0.10, -0.80), T=8.5)
for i in range(5): z = -52 - i * 7; y = 186 - i * 21; L = 66 - i * 5; [M.clump([(k * 15, y + 6, z + 10), (k * 19 + M.rr.uniform(-3, 3), y - L * 0.42, z - 13), (k * 14 + M.rr.uniform(-5, 5), y - L, z - 12)], 27 - i * 2, 7, 'Body', WH[int(i * 2 + k + 4) % 4], up=(k * 0.4, 0.35, -0.9), st=4, under=True, tag='mane') for k in ((-1, 0, 1) if i % 2 == 0 else (-0.5, 0.5))]
for i, a in enumerate(np.linspace(-1.75, 1.75, 11)):      # his beard, hung along the edge of his jaw
    c = p(math.sin(a) * 1.10, -0.74 - 0.10 * math.cos(a), 0.18 + 0.86 * math.cos(a)); L = 30 + 16 * math.cos(a); M.clump([c + V(0, 5, 0), c + V(math.sin(a) * 6, -L * 0.45, math.cos(a) * 7), c + V(math.sin(a) * 4, -L, math.cos(a) * 1 - 4)], 15, 5.2, 'Head', WH[(i * 2) % 4], up=(math.sin(a), -0.2, max(0.15, math.cos(a))), st=4, under=True, tag='goatee')
for s in (-1, 1):
    for i, (x, y, z) in enumerate(((0.86, 0.10, 0.05), (0.80, 0.52, -0.10), (0.52, 0.86, -0.10))): c = p(s * x, y, z); M.clump([c, c + V(s * 14, 5 - i * 1, -13), c + V(s * 20, -5 - 7 * (2 - i), -32)], 17, 5, 'Head', WH[(i + 1) % 4], up=(s, 0.5, 0.2), st=4, under=True, tag='mane')
M.tuft(p(0, 0.98, -0.05), [(-0.35, 1, -0.5), (0.3, 1, -0.6), (0, 1, -0.9), (0.1, 0.8, 0.1)], 30, 15, 'Head', WH[0], bend=(0.1, -0.5, -0.8))
# ---- the collar: an iron band as wide as a hand, spikes that point inwards at him and outwards at everyone else, a ring at the back for the chain
CO, CN = V(0, 216, 70), unit(V(0, 0.24, 1.0)); ring_(M, CO, CN, 49, (5.0, 13), 'Body', IROND, k=18); ring_(M, CO + CN * 5.6, CN, 51, (3.4, 2.4), 'Body', IRON_, k=18); ring_(M, CO - CN * 5.6, CN, 51, (3.4, 2.4), 'Body', IRON_, k=18)
CX = V(1, 0, 0); CY = cross(CN, CX)
for i in range(9): a = (i + 0.5) / 9 * TAU + 0.2; o = CX * math.sin(a) + CY * math.cos(a); (abs(a - math.pi) > 0.3) and M.strand([CO + o * 51, CO + o * 63, CO + o * 76], [(6.5, 6.5), (4.2, 4.2), (0.3, 0.3)], 'Body', IRONL, sec=ngon(5), n=4, mat=IRON, up=tuple(CN), bev=0, rigid=True, ends=('open', 'point'), tag='spike')
up_ = CY if CY[1] > 0 else -CY; ring_(M, CO + up_ * 63, CX, 13, (4.2, 4.2), 'Body', IRON_, k=10, sec=ngon(6)); M.hull(CO + up_ * 52, (9, 7, 8), 'Body', IROND, k=12, mat=IRON, bev=0.08, tag='boss')
# ---- what they have stuck into him and what he has never noticed
for c, d, L, kind in (((-46, 214, -14), (-0.35, 0.80, -0.55), 74, 0), ((30, 200, -44), (0.25, 0.62, -0.80), 62, 1), ((66, 220, 2), (0.62, 0.75, -0.25), 58, 1), ((-18, 176, -70), (-0.15, 0.35, -0.95), 54, 1)):
    a = V(c); d = unit(V(d)); b = a + d * L; M.strand([a - d * 16, lerp(a, b, 0.5), b], (2.0, 2.0), 'Body', WOOD_, sec=ngon(5), n=4, mat=WOOD, up=(0, 0, 1), rigid=True, bev=0, ends=('open', 'cut'), tag='shaft')
    if kind:
        x = unit(cross(d, (0.3, 0.1, 1))); y = cross(d, x)
        for j in range(3): o = x * math.cos(j * 2.094) + y * math.sin(j * 2.094); M.shard([b - d * 22 + o * 1.5, b - d * 17 + o * 8.5, b - d * 3 + o * 9.5, b - d * 1 + o * 1.5], cross(d, o), 1.0, 'Body', hexc(0xc8402c) if j else hexc(0xe8dcc0), bev=0, mat=CLOTH, tag='flight')
    else: ring_(M, b - d * 2, d, 3.0, (1.6, 5), 'Body', LEAD, k=7, mat=LEATHER)
# ---- round his hips: their bunting, a rope, a hide
RUG = (hexc(0x6e5238), hexc(0x5a4230), hexc(0x7e6044)); loin(M, 88, -56, 57, 50, 50, cols=RUG, n=9, mat=CLOTH, wd=1.08, b=0.24); M.belt(88, -56, 60, 53, 9, b=0.24, col=ROPE_, k=18, mat=ROPE)
for i in range(11):
    a = (i + 0.5) / 11 * TAU; o = V(math.sin(a), 0, math.cos(a)); c = V(o[0] * 63, 84, -56 + o[2] * 55 * (1.24 if o[2] > 0 else 1)); t = V(o[2], 0, -o[0]); M.shard([c + t * 10 + V(0, 4, 0), c - t * 10 + V(0, 4, 0), c - V(0, 23, 0) + o * 4], tuple(o + V(0, 0.15, 0)), 1.2, 'Body', (hexc(0xb03428), hexc(0xd8b04a), hexc(0x2f7f86), hexc(0xe0d4b4))[i % 4], mat=CLOTH, bev=0, tag='patch')
# ---- legs, short and bowed; arms that reach the ground
for s in (-1, 1): M.leg(s, (36, 78, -62), (58, 52, -26), (52, 20, -58), 27, foot=(66, 44, 26), toes=3, turn=0.34)
SH, EL, WR = (90, 206, 40), (124, 122, 14), (110, 40, 62)
for s in (-1, 1):
    M.arm(s, SH, EL, WR, 29, hand='knuckle', haft=(0.10, 0.25, 1), hs=1.42, fingers=4, aim=(0.02, -0.97, 0.22)); B_ = 'ArmFront' if s > 0 else 'ArmBack'
    a, b = V(EL) * V(s, 1, 1), V(WR) * V(s, 1, 1); d = unit(b - a)
    for j, (t, w, L) in enumerate(((0.02, 17, 50), (0.20, 16, 46), (0.38, 15, 40))):      # the hair of his forearms
        c = lerp(a, b, t); x = unit(cross(d, (0, 0, 1))); y = cross(d, x)
        for k in range(7): g = k / 7 * TAU + j * 0.45; o = x * math.cos(g) + y * math.sin(g); (o[2] < 0.60) and M.clump([c + o * 21, c + o * 30 + d * L * 0.40, c + o * 25 + d * L * M.rr.uniform(0.9, 1.1)], w, 5, B_, WH[(k * 2 + j) % 4], up=tuple(o), st=4, under=True, tag='mane')
    c = lerp(a, b, 0.86); ring_(M, c, d, 27.5, (5.0, 13), B_, IROND, k=13); ring_(M, c + d * 5.4, d, 29, (2.8, 2.4), B_, IRON_, k=13); ring_(M, c - d * 5.4, d, 29, (2.8, 2.4), B_, IRON_, k=13); o = unit(V(s, 0, -0.35)); o = flat(o, d); q = c + o * 34
    for k in range(3 if s > 0 else 2): ring_(M, q + V(0, -k * 13, 0) + o * k * 2, (0, 0, 1) if k % 2 else (1, 0, 0), 7.5, (2.6, 2.6), B_, IRON_, k=8, sec=ngon(5), tag='chain')
M.write('Tiny', 300, reachk=1.0, tris=(22000, 7200, 3000, 1100), vox=1.15, floor=0.3)
