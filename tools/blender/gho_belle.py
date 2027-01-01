# The Belle: she has danced with everybody twice and is looking for somebody new. A gown like a bell, a moth for a mask, and a fan whose ribs are as sharp as knives.
from ghost_kit import *
M = Folk('belle', 190, grain=1.08, seed=611); M.dye = {'skin': PORC, 'cloth': [0xc8607e, 0x4f9c86, 0x5a86c8, 0xcf8a4a, 0x9a5aa8, 0xc9a63e]}; M.ghost = 50; M.nohem = True
M.part('Body', (0, 84, -2)); M.part('Head', (0, 130, 2), [[0, 138, 5], [0, 126, 16]]); skirted(M, 84, 4, 20, 40, z=-3)
C, CD, CL_ = CL0, sh(CL0, 0.62), sh(mixc(CL0, hexc(0xffffff), 0.30), 1.15)
# ---- the skirt: one of lace and light silk underneath, and over it the gown itself, drawn back before and behind in three great puffs
H2 = tier(M, 80, 3, 13.5, 52.5, 11, 0.045, 3.0, 0.6, sh(LACE, 0.86), LACE, N=40, hem=LACED, tag='under', inside=sh(CL0, 0.35))
H1 = tier(M, 87, 20, 13.0, 57, 9, 0.070, 4.0, 1.4, CD, C, N=48, open_=44, T=4.2, dy=-7, hem=CL_, tag='gown')
M.strand([V(q) + unit(V(q[0], 0, q[2] + 3)) * 0.4 + V(0, 0.8, 0) for q in H1[::2]], (1.7, 1.5), 'Body', GILD, sec=ngon(5), n=40, close=False, up=(0, 1, 0), mat=GILT, rigid=True, tag='hemb', bev=0, ends=('round', 'round'))
for s in (-1, 1):
    for (a0, y0, r0_), (a1, y1, r1_), (a2, y2, r2_), w in (((38, 84, 15), (66, 66, 30), (104, 79, 19), 8.0), ((108, 83, 16), (142, 62, 33), (178, 78, 19), 9.0)): at = lambda a, y, r: V(s * math.sin(math.radians(a)) * r, y, math.cos(math.radians(a)) * r * 0.88 - 3); M.strand([at(a0, y0, r0_), at((a0 * 0.6 + a1 * 0.4), (y0 + y1 * 1.2) / 2.2, (r0_ + r1_ * 1.2) / 2.1), at(a1, y1, r1_), at((a2 * 0.6 + a1 * 0.4), (y2 + y1 * 1.2) / 2.2, (r2_ + r1_ * 1.2) / 2.1), at(a2, y2, r2_)], [(w * 0.5, w * 0.45), (w * 1.0, w * 0.86), (w * 1.25, w * 1.0), (w * 1.0, w * 0.86), (w * 0.5, w * 0.45)], 'Body', lambda q, n, t: sh(mixc(C, CL_, 0.5 * max(0.0, float(n[1]))), 1.02), sec=ngon(9, 80), n=12, mat=CLOTH, up=(0, 1, 0.001), ends=('round', 'round'), rigid=True, tag='puff', bev=0.08, lit=0.26)
for s in (-1, 1): bow(M, V(s * 17.5, 82, 6.5), V(s * 0.8, 0.1, 0.7), 8.0, 'Body', CL_, tails=1.9)
# ---- the bodice: laced small, lace round the top of it, three bows down the front
BD = [(82, -2.5, 15.6, 13.6, 0.0), (88, -2, 12.4, 10.8, 0.02), (95, -1, 13.6, 11.6, 0.08), (102, 0, 16.2, 12.4, 0.20), (108, 0.5, 17.8, 12.6, 0.24), (112.5, 0.5, 17.6, 11.9, 0.16)]
M.trunk(BD, k=18, col=C, tag='bodice', ends=('round', 'round'), paint=lambda q, n, t=None: mixc(sh(C, 1.0 + 0.05 * float(n[2])), LACE, 0.75 * sstep(0.62, 0.70, float(n[2])) * sstep(6.5 + 0.10 * (q[1] - 84), 5.0 + 0.10 * (q[1] - 84), abs(q[0])) * sstep(118, 112, q[1])), mat=CLOTH, lit=0.24, bev=0.08)
M.trunk([(104, 0.5, 15.5, 10.4, 0.05), (111, 0.5, 17.0, 11.2, 0.12), (116, 0.4, 16.4, 10.2, 0.05), (120.5, 0.2, 11.8, 8.2, 0.0), (124.5, 0.8, 6.4, 5.9, 0)], k=16, col=M.st(1), tag='trunk', mat=GSKIN); neck(M, (0, 120, 0.5), (0, 136, 4.5), 5.2)
frill(M, [V(math.sin(a) * 18.0, 113.4 - 1.4 * math.cos(a), 0.6 + math.cos(a) * (13.0 if math.cos(a) > 0 else 12.0)) for a in [k / 20 * TAU for k in range(20)]], 5.0, 2.8, 14, close=True, tag='frill', amp=0.8, N=56)
M.strand([V(math.sin(a) * 6.3, 127.2, 1.4 + math.cos(a) * 6.3) for a in [k / 12 * TAU for k in range(12)]], (0.7, 1.7), 'Body', INKY, sec=BLOCK, n=18, close=True, up=(0, 1, 0), mat=CLOTH, rigid=True, tag='plain', bev=0); M.hull((0, 125.0, 8.4), (1.7, 2.1, 1.1), 'Body', hexc(0x6ae0e8), k=14, mat=JEWEL, bev=0.05, tag='gem')
for y, r in ((109, 5.2), (101, 4.4), (93.5, 3.6)): z = M.lay([(0, y, 20)], 0.5)[0]; bow(M, z, (0, 0.05, 1), r, 'Body', CL_, tails=0.9)
# ---- her face, and the moth on it
p = face(M, (0, 145.5, 7.5), (11.6, 14.6, 12.6), jaw=0.92, nose=0.0, lips=1.05, smile=0.14, thin=0.94); m = M.hr
zf = lambda x, y: (math.cos(min(1.25, abs(x) * 1.08)) * (1.0 - 0.06 * y) + 0.075) if abs(x) < 0.98 else (math.cos(0.98 * 1.08) + 0.075 - 0.20 * (abs(x) - 0.98))
OUT = [(0.0, 0.34, -0.06), (0.18, 0.44, -0.20), (0.42, 0.56, -0.24), (0.72, 0.66, -0.20), (1.02, 0.80, -0.12), (1.30, 0.98, 0.02), (1.52, 1.06, 0.26), (1.60, 0.98, 0.50)]      # (how far out, its upper edge, its lower edge)
mc = lambda q, n, t=None: (lambda x, y: mixc(mixc(hexc(0xf6f0e4), hexc(0xd9b98a), 0.55 * sstep(0.95, 1.5, x)), hexc(0x8a5a3a), 0.75 * math.exp(-((x - 1.18) / 0.10) ** 2) + 0.55 * sstep(1.46, 1.58, x)))(abs(float(q[0])) / 11.6, 0)
for s in (-1, 1): M.sheet([[p(s * x, lerp(a, b, v), zf(x, lerp(a, b, v)) + 0.06 * math.sin(v * math.pi)) for x, a, b in OUT] for v in (0.0, 0.25, 0.5, 0.75, 1.0)], (s * 0.25, 0, 1), 1.0, 'Head', mc, hard=[1] * len(OUT), mat=PLAIN, rigid=True, tag='maskp', bev=0.04, lit=0.3); M.strand([p(s * x, a, zf(x, a) + 0.02) for x, a, b in OUT] + [p(s * x, b, zf(x, b) + 0.02) for x, a, b in OUT[::-1]], (0.62, 0.62), 'Head', GILD, sec=ngon(5), n=30, close=True, up=(0, 0, 1), mat=GILT, bev=0, rigid=True, tag='crown')
eyes(M, p, ex=0.42, ey=0.17, ew=0.245, eh=0.165, slant=0.26, zf=lambda x, y: zf(x, y) + 0.05)
M.strand([p(0, 0.38, 1.06), p(0, 0.10, 1.13), p(0, -0.14, 1.17)], [(0.9, 0.9), (1.5, 1.5), (0.8, 0.8)], 'Head', hexc(0x9a6a48), sec=ngon(8), n=7, mat=PLAIN, up=(0, 0, 1), ends=('round', 'round'), bev=0, rigid=True, tag='maskp')
for s in (-1, 1): M.strand([p(s * 0.08, 0.38, 1.08), p(s * 0.30, 0.86, 1.22), p(s * 0.62, 1.18, 1.16), p(s * 0.80, 1.22, 1.06)], [(0.55, 0.55), (0.5, 0.5), (0.5, 0.5), (1.0, 1.0)], 'Head', GILDD, sec=ngon(5), n=10, mat=GILT, up=(0, 0, 1), ends=('round', 'round'), bev=0, rigid=True, tag='crown')
# ---- hair: a tower of powder, rolled back from her brow, curls at her neck, feathers and a bow in it
wc = wigc(M)
M.loft([[p(math.sin(a) * w, y + 0.10 * math.cos(a) * sl, zc + math.cos(a) * d) for a in [j / 16 * TAU for j in range(16)]] for y, w, d, zc, sl in ((0.05, 0.98, 0.72, -0.42, 0.0), (0.50, 1.10, 0.96, -0.22, 0.4), (0.84, 1.12, 1.04, -0.10, 0.8), (1.20, 1.16, 1.04, -0.12, 0.5), (1.62, 1.22, 1.02, -0.18, 0.2), (2.02, 1.20, 0.98, -0.26, 0.0), (2.36, 1.02, 0.86, -0.34, 0), (2.60, 0.66, 0.58, -0.40, 0))], 'Head', wc, hard=[0] * 16, mat=PLAIN, bev=0.05, ends=('round', 'round'), rigid=True, tag='wig', lit=0.3)
for i in range(9):      # locks side by side, combed up from her brow and over the top
    a = (i - 4) * 0.34; d = V(math.sin(a), 0, math.cos(a)); g = 1.0 + 0.10 * math.cos(a * 2); b = lambda y, o: p(d[0] * (1.0 + o) * 1.02, y, -0.12 + d[2] * (0.98 + o)); M.strand([b(0.56, 0.02), b(0.80, 0.15), b(1.22, 0.17), b(1.68, 0.18), b(2.10 * g, 0.12), b(2.50 * g, -0.16), b(2.66 * g, -0.56)], [(2.0, 1.5), (2.8, 2.2), (2.9, 2.3), (3.0, 2.4), (2.9, 2.3), (2.4, 2.0), (1.4, 1.2)], 'Head', wc, sec=ngon(7, 90), n=12, mat=PLAIN, up=tuple(d), ends=('round', 'round'), rigid=True, tag='wig', bev=0.06, lit=0.3)
for s in (-1, 1):
    for y, r, z0 in ((1.16, 3.3, -0.30), (0.58, 3.7, -0.36)): sausage(M, p(s * 1.20, y + 0.05, z0 + 0.36), p(s * 1.12, y - 0.05, z0 - 0.46), r)
for x, z, L, r in ((-0.62, -0.92, 27, 4.0), (0.02, -1.10, 32, 4.4), (0.66, -0.90, 26, 4.0)): ringlet(M, p(x, 0.22, z), L, r, out=(x * 0.5, 0, -1), turns=2.6)
ringlet(M, p(0.98, 0.10, 0.02), 30, 3.2, out=(0.9, 0, 0.5), turns=3)
M.sew('wig', ('wig',), tris=(1300, 380), soft=0.12, n=40)
bow(M, p(-0.55, 1.72, 0.86), (-0.35, 0.25, 1), 6.6, 'Head', CL_, tails=1.2, tilt=0.35); M.hull(p(-0.56, 1.72, 0.98), (1.7, 1.7, 1.2), 'Head', hexc(0x6ae0e8), k=14, mat=JEWEL, bev=0.05, tag='gem')
plume(M, p(-0.62, 1.86, 0.66), [p(-0.86, 2.80, 0.66), p(-0.62, 3.58, 0.20), p(0.10, 3.86, -0.60), p(0.60, 3.56, -1.10)], 7.0, col=hexc(0xf8f2fa)); plume(M, p(-0.72, 1.78, 0.60), [p(-1.36, 2.48, 0.62), p(-1.78, 3.12, 0.25), p(-1.86, 3.50, -0.45), p(-1.62, 3.40, -1.0)], 5.8, col=mixc(hexc(0xf6f0f8), hexc(0x58c8d4), 0.50))
# ---- arms: puffed to the elbow, lace falling from it
for s in (-1, 1):
    fan = s > 0; a, e, w = M.arm(s, (17.5, 113.5, 0), (26, 96, -2) if fan else (29, 97, -5), (25, 101, 18) if fan else (36, 84, 9), 3.5, hand='fist' if fan else 'paw', haft=(0.10, 0.94, 0.32) if fan else None, hs=1.34, aim=(-0.10, 0.05, 1) if fan else (0.62, -0.12, 0.75), curl=None if fan else (-0.05, -0.8, 0.18), fingers=4, claws=False, fl=1.5); B_ = 'ArmFront' if s > 0 else 'ArmBack'
    M.strand([a + V(0, 2.2, 0), lerp(a, e, 0.28) + V(s * 1.0, 1.0, 0), lerp(a, e, 0.66), e + V(0, 0.5, 0)], [(4.6, 4.6), (7.2, 7.0), (6.2, 6.0), (4.6, 4.5)], B_, C, sec=ngon(10, 80), n=10, mat=CLOTH, up=(0, 0, 1), ends=('round', 'round'), bev=0.1, tag='sleeve', lit=0.26); yk = V(s * 9, 113, 0); M.strand([yk, lerp(yk, a, 0.6), a], [(5.0, 5.0), (5.4, 5.0), (4.8, 4.8)], 'Body', C, sec=ngon(9, 80), n=5, mat=CLOTH, up=(0, 0, 1), ends=('round', 'round'), bev=0.1, tag='sleeve', lit=0.26)
    d = unit(w - e); q0 = lerp(e, w, 0.10); x = flat(V(0, 1, 0), d); yy = cross(d, x); frill(M, [q0 + (x * math.cos(b) + yy * math.sin(b)) * 4.6 for b in [k / 12 * TAU for k in range(12)]], 7.6, 3.6, 7, bone=B_, close=True, up=tuple(-d), tag='frill', amp=0.8, N=28)
    q1 = lerp(a, e, 0.96); M.strand([q1 + (x * math.cos(b) + yy * math.sin(b)) * 5.2 for b in [k / 10 * TAU for k in range(10)]], (1.0, 1.0), B_, CL_, sec=ngon(6), n=16, close=True, up=tuple(d), mat=CLOTH, bev=0, rigid=True, tag='plain')
    if fan:      # the fan: thirteen blades, silk between them
        g, hx, sd, rh = M.grip; M.hold(); R_ = 35.0; nb = 13; fx = unit(hx * 0.82 + V(0.05, 0.10, 0.56)); side = unit(cross(fx, V(0.35, 0.1, 0.93))); nf = unit(cross(side, fx)); o = g - fx * 3.0
        ray = lambda i, r, dz=0.0: o + (fx * math.cos((i / (nb - 1) * 2 - 1) * 1.28) + side * math.sin((i / (nb - 1) * 2 - 1) * 1.28)) * r + nf * dz
        for i in range(nb): M.strand([ray(i, 1.0), ray(i, 14), ray(i, R_ - 2), ray(i, R_ + 5)], [(0.75, 0.55), (0.95, 0.5), (1.25, 0.5), (0.1, 0.1)], B_, GILD if i % 2 else GILDL, sec=BLOCK, n=6, mat=GILT, up=tuple(nf), ends=('round', 'point'), rigid=True, tag='crown', bev=0)
        pc = lambda q, n, t=None: (lambda r: mixc(mixc(hexc(0xf4ead8), hexc(0x6fc6cf), sstep(15, 26, r)), hexc(0x2a5f86), 0.85 * sstep(28, 33, r)))(float(np.linalg.norm(V(q) - o)))
        M.sheet([[ray(i / 2, r, 0.9 * (1 if i % 2 else -0.6)) for i in range(2 * nb - 1)] for r in (11, 20, 29, R_)], tuple(nf), 0.7, B_, pc, hard=[1] * (2 * nb - 1), mat=PLAIN, rigid=True, tag='maskp', bev=0, lit=0.3); M.hull(o, (1.9, 1.9, 1.5), B_, GILDD, axes=(side, fx, nf), k=14, mat=GILT, bev=0.05, tag='gem'); M.let()
M.sew('gown_', ('puff', 'bodice', 'sleeve'), tris=(3000, 900), soft=0.5)
M.write('Belle', 190, tris=(3600, 1000, 1700, 640), vox=0.60, ground=-20)
