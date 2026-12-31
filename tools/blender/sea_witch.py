# The Brinewitch: older than the harbor. Hair of weed, a crown of red coral, a dress of old nets and sailcloth; on her staff a pearl in a shell that is never dark. She sings the small ones up out of puddles.
from sea_kit import *
M = Folk('brinewitch', 178, grain=1.05, seed=67); M.part('Body', (0, 66, -6)); M.part('Head', (0, 116, 8), [[0, 124, 14], [0, 110, 14]]); M.part('Ears', (0, 133, 10))
M.dye = {'skin': [0x4a988a, 0x5a8aa2, 0x6a9a6a], 'cloth': [0x6a2e4a, 0x2e4a6a, 0x7a3a2e]}
M.trunk([(2, -9, 33, 28, 0), (20, -9, 27, 23, 0.02), (42, -7, 21, 18, 0.05), (62, -6, 17.4, 14.4, 0.08), (82, -4, 16.8, 13, 0.06), (98, 0, 18.8, 13, 0), (108, 4, 15.6, 11, 0), (114, 7, 9.6, 8, 0)], k=16, col=CL0, mat=CLOTH, ragged=8, fold=0.20, ends=('open', 'round'), tag='robe', lit=0.2); M.sew('robe', ('robe', 'sleeve'), tris=(3800, 1200))
weedskirt(M, 64, -6, 18.4, 15.6, 40, n=12, cols=(KELPD, KELP, KELPL), wd=0.8); M.belt(65, -6, 19.4, 16.4, 4.4, b=0.10, col=ROPE_, mat=ROPE)
for i, (x, y, r) in enumerate(((0, 63.5, 6.4), (-9.5, 64, 4.6), (9.5, 64, 4.6))): scallop(M, (x, y, 14.5 - 0.02 * x * x), (x * 0.05, 0.05, 1), r, 'Body', k=6)
net(M, M.lay([(-15, 104, 9), (-9, 95, 9), (-2, 86, 9), (6, 77, 9), (13, 68, 9)], 0.7), 9.0)
# a mantle of long blades of weed, a string of pearls
for r_, (n, y0, w, d, L) in enumerate(((15, 107, 15.5, 11.5, 30), (13, 111.5, 12.5, 9.5, 20))):
    for i in range(n): a = (i + 0.5 * r_) / n * TAU; o = V(math.sin(a), 0, math.cos(a)); x = V(o[2], 0, -o[0]); b = V(0, y0, 3) + V(o[0] * w, 0, o[2] * d); l = L * M.rr.uniform(0.8, 1.2); ww = 4.4; M.sheet([[b + o * (l * 0.42 * u ** 0.7) + V(0, -l * u ** 1.4, 0) - x * ww * k + o * 0.8 * math.sin(u * 9 + i), b + o * (l * 0.42 * u ** 0.7 + 0.8) + V(0, -l * u ** 1.4, 0), b + o * (l * 0.42 * u ** 0.7) + V(0, -l * u ** 1.4, 0) + x * ww * k] for u, k in ((0, 0.6), (0.25, 1.1), (0.5, 1.2), (0.75, 0.9), (1.0, 0.15))], tuple(unit(o + V(0, 0.6, 0))), 0.9, 'Body', sh((KELP, KELPD, KELPL)[(i + r_) % 3], M.rr.uniform(0.9, 1.1)), hard=[1, 1, 1], mat=LEATHER, rigid=True, tag='strip', bev=0.03, lit=0.3)
for i in range(11): u = i / 10 * 2 - 1; q = M.lay([(u * 13.5, 108 - 12 * (1 - u * u), 12)], 1.5)[0]; M.hull(q, (2.1 - 0.7 * abs(u),) * 3, 'Body', PEARL, k=12, jit=0.02, mat=BONE, tag='pearl', bev=0.05, lit=0.4)
neck(M, (0, 106, 4), (0, 121, 12), 6)
p = M.head((0, 130, 17), (16.5, 17, 17.5), nose=(1.15, 0.70, 0.16), ears=(0.5, 0.2, 0.35, 0.3), eye=(0.42, 0.18, 0.225), brow=(0.30, 0.46, 1.15), jaw=(0.86, 0.24, 0.92), tusks=(), teeth=8, lid=0.30, wart=5, chin=0.8, eyecol=hexc(0xaef4e0), slit=False)
for s in (-1, 1):
    B = [p(s * 0.94, 0.42 - 0.20 * i, -0.18 - 0.03 * i) for i in range(4)]; fin(M, B, [B[i] + unit(V(s, 0.80 - 0.50 * i, -0.55)) * 19 * (0.86 + 0.2 * math.sin((i + 0.6) / 4 * math.pi)) for i in range(4)], 'Ears', CORAL, out=(0.35 * s, 0, 1), sr=0.8, T=1.2, sag=(0, -1.5, -2), mat=PLAIN)
    for i in range(2): M.strand([p(s * 0.80, -0.62 - 0.16 * i, -0.10), p(s * 0.92, -0.72 - 0.16 * i, -0.30), p(s * 0.80, -0.84 - 0.16 * i, -0.48)], [(0.5, 0.8), (0.8, 1.2), (0.5, 0.8)], 'Head', hexc(0x4a2028), sec=H5, n=5, up=(s, 0, 0), mat=PLAIN, ends=('point', 'point'), rigid=True, tag='gill', bev=0)
# ---- the hair: long blades of weed from the crown, over the back, two before the shoulders
for i in range(17):
    a = lerp(0.95, TAU - 0.95, i / 16); o = V(math.sin(a), 0, math.cos(a)); b = p(o[0] * 0.62, 0.86, o[2] * 0.62 - 0.1); L = (46 if o[2] < 0 else 34) * M.rr.uniform(0.85, 1.15); side = p(o[0] * 1.10, 0.10, o[2] * 1.06 - 0.12); dn = V(side[0] * 1.10, side[1] - L * 0.55, side[2] - 3 + 2 * o[2]); M.lock([b, lerp(b, side, 0.55) + o * 3 + V(0, 3, 0), side, dn, dn + V(M.rr.uniform(-3, 3), -L * 0.45, M.rr.uniform(-3, 2))], [6.0, 8.4, 9.0, 7.4, 2.0], 3.0, 'Head', sh((KELPD, KELP, KELPL, KELPD)[i % 4], M.rr.uniform(0.9, 1.12)), up=(o[0], 0.3, o[2]), ridges=2, st=7, tag='hair')
M.hull(p(0, 0.62, -0.16), (15.8, 9.0, 15.0), 'Head', KELPD, k=30, jit=0.05, mat=FUR, tag='cap_', bev=0.05)
# ---- the crown: coral that has grown there, two great branches and small ones between
def coral(b, d, L, r, k, up):
    d = unit(V(d)); M.strand([b - d * r, b + d * L * 0.5 + V(up) * L * 0.08, b + d * L + V(up) * L * 0.22], [(r, r), (r * 0.82, r * 0.82), (r * 0.56, r * 0.56)], 'Head', lambda q, n, t: mixc(CORAL, hexc(0xf0a080), 0.55 * sstep(0.4, 1.0, float((V(q) - b) @ d) / L)), sec=ngon(6), n=5, mat=BONE, up=(0, 0, 1), ends=('open', 'round'), rigid=True, tag='coral', bev=0.05, jag=0.05)
    if k: e = b + d * L * 0.55 + V(up) * L * 0.10; x = unit(cross(d, V(0, 0.2, 1))); [coral(e + d * L * 0.12 * j, d * 0.62 + x * sg * 0.85 + V(0, 0.25, 0), L * (0.62 - 0.10 * j), r * 0.72, k - 1, up) for j, sg in enumerate((1, -1))]; coral(b + d * L + V(up) * L * 0.22, d + V(up) * 0.3, L * 0.55, r * 0.60, k - 1 if k > 1 else 0, up)
for s in (-1, 1): coral(p(s * 0.52, 0.98, 0.30), (s * 0.72, 1.0, 0.05), 21, 3.3, 2, (s * 0.2, 0.6, 0)); coral(p(s * 0.18, 1.06, 0.50), (s * 0.22, 1.0, 0.16), 13, 2.5, 1, (0, 0.4, 0))
scallop(M, p(0, 0.98, 0.82), (0, 0.35, 1), 6.2, 'Head', up=(0, -1, 0.3), k=7)
for s in (-1, 1): M.leg(s, (8, 42, -8), (10, 24, -2), (9, 8, -8), 5, foot=(26, 13, 7), toes=3)
# ---- the staff: driftwood, and at its end a nautilus shell with the pearl in its mouth
a, e, w = M.arm(1, (20, 102, 4), (33, 84, -2), (36, 74, 20), 4.6, hand='fist', haft=(0.0, 1.0, 0.06), hs=1.35, aim=(0.05, -0.2, 0.98), sleeve=(sh(CL0, 0.86), 0.80), wrap=(ROPE_, 0.4, 3)); c, hx, sd, rh = M.grip; M.hold()
M.strand([c - hx * 78, c - hx * 40 + V(2, 0, 1), c, c + hx * 30 + V(-2.4, 0, 1.6), c + hx * 58 + V(1.8, 0, -1), c + hx * 72 + V(3, 0, 1)], [(2.4, 2.4), (2.8, 2.6), (2.7, 2.6), (3.1, 3.0), (3.6, 3.4), (3.8, 3.6)], 'ArmFront', DRIFT, sec=ngon(7), n=16, mat=WOOD, rigid=True, tag='staff', jag=0.08, ends=('round', 'round')); T0 = c + hx * 72 + V(3, 0, 1)
SP = [T0 + V(0, 13, 0) + V(0, math.cos(a), math.sin(a)) * 17.5 * math.exp(-0.20 * a) for a in np.linspace(-0.6, 9.2, 26)]; M.strand(SP, [(9.6 * math.exp(-0.21 * a), 9.0 * math.exp(-0.21 * a)) for a in np.linspace(-0.6, 9.2, 26)], 'ArmFront', lambda q, n, t: mixc(SHELL_, hexc(0xb0603c), 0.75 if math.sin(math.atan2(q[2] - T0[2], q[1] - T0[1] - 13) * 7) > 0.35 else 0.0), sec=ngon(10), n=40, mat=BONE, up=(1, 0, 0), ends=('open', 'round'), rigid=True, tag='shell', bev=0.03, lit=0.25)
o = SP[0]; i0 = len(M.P); M.hull(o + V(0, 0, -1), (7.4, 7.4, 7.4), 'ArmFront', hexc(0xd8fff4), k=26, jit=0.01, mat=EYE, tag='pearl', bev=0.05, lit=1.0); M.glow.update(range(i0, len(M.P)))
M.wrap(c + hx * 62, c + hx * 72, 0, 1, 4.4, 'ArmFront', ROPE_, turns=4, w=2.4, mat=ROPE)
for i, z in enumerate((0.7, 2.9)): d = V(math.cos(z), 0, math.sin(z)); q = c + hx * 66 + d * 4; M.strand([q, q + d * 3 - V(0, 14, 0)], (0.4, 0.4), 'ArmFront', ROPE_, sec=ngon(4), n=2, mat=ROPE, bev=0, rigid=True, tag='string'); scallop(M, q + d * 3 - V(0, 19, 0), tuple(d), 4.8, 'ArmFront', k=6)
M.let(); M.arm(-1, (20, 102, 4), (34, 86, 0), (38, 82, 22), 4.5, hand='paw', hs=1.4, aim=(0.1, 0.15, 0.98), curl=(-0.2, 0.7, 0.3), sleeve=(sh(CL0, 0.86), 0.80), fl=1.2); M.write('Brinewitch', 178)
