# The Beau: a raven for the evening, and the best dancer in the county. His sword is for show. It is also sharp.
from ghost_kit import *
M = Folk('beau', 186, grain=1.08, seed=617); M.dye = {'skin': PORC, 'cloth': [0x3f6fb0, 0x9a3648, 0x3f8a6a, 0x6a4a9a, 0x2f8a96, 0xa8703a]}; M.ghost = 46; M.nohem = True
M.part('Body', (0, 84, -3)); M.part('Head', (0, 131, 3), [[0, 139, 6], [0, 127, 16]])
C, CD, CL_ = CL0, sh(CL0, 0.58), sh(mixc(CL0, hexc(0xffffff), 0.30), 1.15); W_, WD = hexc(0xf0e8dc), hexc(0xcbbfae)
# ---- breeches, stockings, shoes with a buckle: he stands with one foot before the other
for s in (-1, 1):
    a, k, b = M.leg(s, (8.5, 82, -3), (10.5, 46, 2 if s > 0 else -4), (10, 9, 2 if s > 0 else -12), 6.4, col=W_, foot=(23, 9.5, 7.5), shoe=(LEATHER, hexc(0x1c1826)), pants=None, turn=0.34); B_ = 'LegFront' if s > 0 else 'LegBack'
    M.strand([a + V(0, 4, 0), lerp(a, k, 0.35) + V(s * 1.0, 0, 0.4), lerp(a, k, 0.78), k - V(0, 1.5, 0)], [(7.8, 8.6), (8.4, 9.0), (7.7, 7.9), (6.7, 6.9)], B_, CD, sec=ngon(9, 80), n=10, mat=CLOTH, up=(0, 0, 1), ends=('round', 'round'), rigid=False, tag='pants', bev=0.08, lit=0.26); ring_(M, k - V(0, 2.5, 0), unit(a - k), 7.0, (0.8, 1.7), B_, GILD, mat=GILT, k=10, tag='plain'); M.hull(k + V(s * 6.8, -2.5, 1), (1.5, 2.0, 1.6), B_, GILDL, k=8, mat=GILT, bev=0, tag='gem')
    f = unit(V(s * 0.34, 0, 1)); q = V(b[0], 7.4, b[2]) + f * 6.5; M.strand([q + cross(V(0, 1, 0), f) * x * 3.2 + (V(0, 1, 0) * 0.8 - f * 0.6) * y * 2.4 for x, y in ((-1, -1), (1, -1), (1, 1), (-1, 1))], (0.6, 0.6), B_, GILD, sec=ngon(4), n=9, close=True, up=tuple(unit(V(0, 0.7, 0.7))), mat=GILT, bev=0, rigid=True, tag='plain')
# ---- the coat: close on him down to the waist, its skirts cut away and standing out behind in pleats
TR_ = [(74, -4, 15.5, 13.5, 0.0), (84, -3, 14.2, 12.4, 0.02), (93, -2, 15.0, 12.2, 0.06), (103, -0.5, 17.4, 12.8, 0.10), (112, 0.5, 18.8, 12.6, 0.08), (119, 0.5, 16.8, 11, 0), (124, 0.8, 9.6, 8.4, 0)]
M.trunk(TR_, k=16, col=C, tag='coat_', ends=('round', 'round'), mat=CLOTH, lit=0.26, bev=0.08)
for s in (-1, 1):
    for i, (a0, w0, L, out, z1) in enumerate(((52, 7.0, 34, 5, 4), (86, 8.0, 41, 10, -3), (120, 8.5, 45, 12, -12), (152, 8.0, 47, 10, -19))):
        d = V(s * math.sin(math.radians(a0)), 0, math.cos(math.radians(a0))); p0 = V(0, 86, -3) + d * V(13.2, 0, 11.6); x = unit(cross(V(0, 1, 0), d)); M.strand([p0 + V(0, 5, 0), p0 - V(0, L * 0.35, 0) + d * (out * 0.55 + 1.5), p0 - V(0, L * 0.72, 0) + d * (out + 1.5), p0 - V(0, L, 0) + d * (out * 1.25 + 1.5)], [(w0 * 0.70, 2.4), (w0 * 0.92, 2.4), (w0 * 1.06, 2.3), (w0 * 1.16, 2.0)], 'Body', lambda q, n, t, c=(C if i % 2 else sh(C, 0.93)): c, sec=[(15, 1, 1), (90, 1.15, 0), (165, 1, 1), (200, 0.9, 1), (270, 0.7, 0), (340, 0.9, 1)], n=9, mat=CLOTH, up=tuple(d), ends=('round', 'round'), rigid=True, tag='coatt', bev=0.05, lit=0.26)
M.sew('coatw', ('coat_', 'sleeve', 'coatt'), tris=(4200, 1250), soft=0.5)
# its fronts turned back in gold, a waistcoat of cream with flowers of gold down it, lace at his throat
vz = lambda x, y: M.lay([(x, y, 30)], 0.45)[0]
for s in (-1, 1): M.strand([vz(s * 4.2, 120), vz(s * 7.6, 112), vz(s * 8.0, 101), vz(s * 7.2, 90), vz(s * 9.0, 80)], [(2.2, 0.8), (3.0, 0.9), (2.6, 0.9), (2.2, 0.8), (2.6, 0.8)], 'Body', GILD, sec=ngon(5, 90), n=11, mat=CLOTH, up=(s * 0.35, 0, 1), ends=('round', 'round'), rigid=True, tag='plain', bev=0)
M.sheet([[vz(x * w, y) + V(0, 0, 0.5) for x in (-1, -0.5, 0, 0.5, 1)] for y, w in ((119, 3.4), (110, 6.4), (100, 6.9), (90, 6.0), (80, 7.4), (74, 6.6))], (0, 0, 1), 1.2, 'Body', lambda q, n, t: mixc(W_, WD, 0.5 * sstep(0.0, 0.9, abs(float(q[0])) / 7)), hard=[1, 0, 0, 0, 1], mat=PLAIN, rigid=True, tag='plain', bev=0)
for i in range(6): y = 113 - i * 7.0; M.hull(vz(0, y) + V(0, 0, 1.3), (1.15, 1.15, 0.8), 'Body', GILDL, k=8, mat=GILT, bev=0, tag='gem')
for i, (y, w, h_) in enumerate(((123.5, 5.0, 7.5), (118.5, 5.6, 8.0), (113, 5.0, 7.5))): z = vz(0, y)[2] + 1.0; frill(M, [V(x * w, y - 0.6 * x * x, z + 1.2 - 1.6 * x * x) for x in np.linspace(-1, 1, 7)], h_, 1.8, 3, out=lambda q: V(0, 0, 1), amp=0.9, N=12)
M.strand([V(math.sin(a) * 6.9, 127.0, 2.6 + math.cos(a) * 6.6) for a in [k / 12 * TAU for k in range(12)]], (1.5, 2.9), 'Body', LACE, sec=ngon(6), n=16, close=True, up=(0, 1, 0), mat=PLAIN, rigid=True, tag='plain', bev=0)
neck(M, (0, 121, 1), (0, 136, 5), 5.6)
# ---- his face, and the raven on it: a long beak, black feathers swept back from it, gold round the eyes
p = face(M, (0, 146.5, 8), (11.8, 15.0, 13.0), jaw=1.08, nose=0.0, lips=0.95, smile=0.06, beauty=0, thin=0.98, chin=0.6); m = M.hr; BLK, BLKL = hexc(0x2a2838), hexc(0x565a78)
zf = lambda x, y: math.cos(min(1.25, abs(x) * 1.06)) * 1.0 + 0.09
bk = lambda q, n, t=None: mixc(BLK, BLKL, 0.55 * max(0.0, float(n[1])) + 0.20 * max(0.0, float(n[2])))
for s in (-1, 1): M.sheet([[p(s * x, lerp(a, b, v), zf(x, lerp(a, b, v))) for x, a, b in ((0.0, 0.42, -0.10), (0.24, 0.50, -0.18), (0.50, 0.58, -0.20), (0.78, 0.66, -0.14), (1.0, 0.80, -0.02))] for v in (0, 0.33, 0.66, 1)], (s * 0.25, 0, 1), 1.0, 'Head', bk, hard=[1] * 5, mat=PLAIN, rigid=True, tag='maskp', bev=0.04, lit=0.3)
M.strand([p(0, 0.30, 0.94), p(0, 0.08, 1.26), p(0, -0.16, 1.62), p(0, -0.44, 1.98), p(0, -0.74, 2.20)], [(3.6, 3.6), (3.5, 3.6), (2.7, 2.9), (1.7, 1.9), (0.4, 0.4)], 'Head', lambda q, n, t: mixc(mixc(hexc(0xc89a44), hexc(0x6a4a24), 0.7 * sstep(0.2, -0.5, float(n[1]))), hexc(0xf0cf80), 0.5 * max(0.0, float(n[1]))), sec=[(90, 1.1, 1), (30, 0.95, 0), (-30, 0.95, 1), (-90, 0.9, 0), (210, 0.95, 1), (150, 0.95, 0)], n=11, mat=GILT, up=(0, 1, 0.3), ends=('round', 'point'), rigid=True, tag='crown', bev=0.05)
eyes(M, p, ex=0.45, ey=0.17, ew=0.215, eh=0.155, slant=0.34, zf=lambda x, y: zf(x, y) + 0.05)
for s in (-1, 1):
    for i, (x, y, dx, dy, L) in enumerate(((0.62, 0.56, 0.60, 0.95, 11), (0.86, 0.50, 0.85, 0.70, 13), (1.02, 0.30, 1.0, 0.40, 14), (1.04, 0.08, 1.0, 0.05, 12))): q = p(s * x, y, zf(x, y) - 0.06); d = unit(V(s * dx, dy, -0.75)); M.clump([q - d * 1.5, q + d * L * 0.5 + V(s * 0.8, 0.5, 0.4), q + d * L], 4.4, 1.0, 'Head', bk, up=(s * 0.5, 0.2, 1), st=3, mat=PLAIN, tag='plume')
# ---- the wig: two rolls over each ear, a queue down his back with a black bow; a three-cornered hat with a feather round its brim
wc = wigc(M)
M.loft([[p(math.sin(a) * w, y, zc + math.cos(a) * d) for a in [j / 16 * TAU for j in range(16)]] for y, w, d, zc in ((-0.30, 0.90, 0.56, -0.56), (0.10, 1.06, 0.80, -0.34), (0.52, 1.12, 0.98, -0.18), (0.84, 1.06, 1.00, -0.12), (1.08, 0.84, 0.82, -0.14), (1.22, 0.45, 0.46, -0.16))], 'Head', wc, hard=[0] * 16, mat=PLAIN, bev=0.05, ends=('round', 'round'), rigid=True, tag='wig', lit=0.3)
for s in (-1, 1):
    for y, r in ((0.46, 3.1), (0.02, 3.3)): sausage(M, p(s * 1.15, y + 0.04, 0.02), p(s * 1.08, y - 0.05, -0.88), r)
M.strand([p(0, 0.30, -1.10), p(0, -0.22, -1.34), p(0, -1.0, -1.42), p(0, -1.9, -1.34), p(0, -2.5, -1.28)], [(3.6, 3.2), (3.2, 3.0), (3.0, 2.8), (2.6, 2.4), (0.6, 0.6)], 'Head', wc, sec=ngon(8, 90), n=11, mat=PLAIN, up=(0, 0, -1), ends=('round', 'point'), rigid=True, tag='curl', bev=0, lit=0.3); bow(M, p(0, -0.42, -1.56), (0, 0.1, -1), 8.0, 'Head', INKY, tails=1.1)
hc = p(0, 1.10, -0.12); HT, HTL = hexc(0x26243a), hexc(0x45446a); tc = lambda q, n, t=None: mixc(HT, HTL, 0.5 * max(0.0, float(n[1])) + 0.15 * max(0.0, float(n[2])))
M.lathe([(0.01, 12.5), (7.5, 11.6), (10.6, 8.0), (11.6, 2.0), (12.4, -1.6), (11.2, -3.2)], hc, 'Head', tc, seg=16, mat=CLOTH, tag='plain', crease=50, sz=1.08)
rim_ = lambda a: (1.0, 0) if False else None
BR = [(math.radians(a), r, y) for a, r, y in ((0, 20.5, 1.5), (28, 17.5, 7.5), (60, 14.6, 12.5), (92, 15.6, 9.5), (118, 19.5, 3.0), (128, 20.5, 1.8), (150, 16.5, 8.0), (180, 14.2, 12.5), (210, 16.5, 8.0), (232, 20.5, 1.8), (242, 19.5, 3.0), (268, 15.6, 9.5), (300, 14.6, 12.5), (332, 17.5, 7.5))]
inn = lambda a: hc + V(math.sin(a) * 11.9, -1.8, math.cos(a) * 12.8); ot = [hc + V(math.sin(a) * r, y - 1.0, math.cos(a) * r * 1.05) for a, r, y in BR]; md = [lerp(inn(a), o, 0.52) + V(0, -1.9, 0) + V(math.sin(a), 0, math.cos(a)) * 2.0 for (a, r, y), o in zip(BR, ot)]; rows = [[inn(a) for a, r, y in BR] + [inn(BR[0][0])], md + [md[0]], ot + [ot[0]]]
M.sheet(rows, (0, 1, 0), 1.6, 'Head', tc, hard=[0] * (len(BR) + 1), mat=CLOTH, rigid=True, tag='plain', bev=0); M.strand(ot, (0.9, 0.9), 'Head', GILD, sec=ngon(5), n=42, close=True, up=(0, 1, 0), mat=GILT, rigid=True, tag='hemb_', bev=0)
plume(M, hc + V(-9, 4, 9), [hc + V(-13, 11, 4), hc + V(-14, 15.5, -7), hc + V(-9, 16, -17), hc + V(-4, 12, -24)], 5.6, col=hexc(0xf4eef8), face=(-1, 0.6, 0.2)); M.hull(hc + V(-9.5, 3.6, 10.5), (2.2, 2.2, 1.4), 'Head', hexc(0x6ae0e8), axes=(V(0.7, 0, 0.7), V(0, 1, 0), unit(V(-0.7, 0.2, 0.7))), k=12, mat=JEWEL, bev=0.05, tag='gem')
M.sew('wig', ('wig',), tris=(900, 280), soft=0.15, n=40)
# ---- arms: the sword in one hand, low; the other open
for s in (-1, 1):
    sw = s > 0; a, e, w = M.arm(s, (18, 115, 0), (28, 97, -4), (28, 92, 17) if sw else (36, 84, 8), 4.1, hand='fist' if sw else 'paw', haft=(-0.02, 0.42, 1.0) if sw else None, hs=1.28, aim=(0.02, -0.15, 1) if sw else (0.45, -0.45, 0.75), curl=None if sw else (-0.2, -0.6, 0.2), fingers=4, claws=False, fl=1.35); B_ = 'ArmFront' if s > 0 else 'ArmBack'
    M.strand([a + V(0, 1.6, 0), lerp(a, e, 0.45), e, lerp(e, w, 0.52)], [(6.3, 6.2), (6.2, 6.0), (5.8, 5.6), (6.0, 5.8)], B_, C, sec=ngon(9, 80), n=11, mat=CLOTH, up=(0, 0, 1), ends=('round', 'round'), bev=0.1, tag='sleeve', lit=0.26); yk = V(s * 8, 115, 0); M.strand([yk, lerp(yk, a, 0.6), a], [(6.6, 6.6), (6.8, 6.4), (6.0, 6.0)], 'Body', C, sec=ngon(9, 80), n=5, mat=CLOTH, up=(0, 0, 1), ends=('round', 'round'), bev=0.1, tag='sleeve', lit=0.26)
    d = unit(w - e); x = flat(V(0, 1, 0), d); yy = cross(d, x); q0 = lerp(e, w, 0.46); M.strand([q0 - d * 4.2, q0, q0 + d * 3.2], [(7.6, 7.4), (8.1, 7.9), (8.5, 8.3)], B_, GILD, sec=ngon(10, 80), n=4, mat=CLOTH, up=tuple(x), ends=('round', 'round'), rigid=True, tag='plain', bev=0.05); frill(M, [q0 + d * 3.0 + (x * math.cos(b) + yy * math.sin(b)) * 5.0 for b in [k / 10 * TAU for k in range(10)]], 6.4, 2.6, 6, bone=B_, close=True, up=tuple(-d), tag='frill', amp=0.8, N=24)
    for j in (-1, 0, 1): M.hull(q0 - d * 0.5 + (x * math.cos(j * 0.6) + yy * math.sin(j * 0.6) * s) * 8.4, (1.1, 1.1, 1.1), B_, GILDL, k=7, mat=GILT, bev=0, tag='gem')
    if sw:      # a small sword: a shell, a bow over the knuckles, a blade like a needle
        g, hx, sd, rh = M.grip; M.hold(); hx = unit(hx); M.strand([g - hx * 7, g + hx * 6.5], (1.15, 1.15), B_, SILVD, sec=ngon(7), n=3, mat=BRASS, bev=0, rigid=True, tag='plain'); M.hull(g - hx * 8.6, (2.0, 2.0, 2.3), B_, GILD, k=12, mat=GILT, bev=0.05, tag='gem'); M.lathe([(0.9, 1.6), (4.6, 0.9), (5.6, 0.0), (4.4, -0.7), (0.9, -0.4)], g + hx * 7.2, B_, GILD, axis=tuple(hx), ahead=tuple(sd), seg=12, mat=GILT, tag='plain', crease=40)
        M.strand([g + hx * 6.4, g + hx * 3.0 + sd * 6.2, g - hx * 3.5 + sd * 6.0, g - hx * 8.2], (0.7, 0.7), B_, GILD, sec=ngon(5), n=10, mat=GILT, bev=0, rigid=True, tag='plain', ends=('round', 'round')); M.strand([g + hx * 7.5, g + hx * 30, g + hx * 56, g + hx * 66], [(1.35, 1.0), (1.15, 0.85), (0.85, 0.65), (0.08, 0.08)], B_, mixc(SILV, hexc(0xffffff), 0.3), sec=[(0, 1, 1), (60, 0.55, 1), (120, 0.55, 1), (180, 1, 1), (240, 0.55, 1), (300, 0.55, 1)], n=6, mat=BRASS, up=tuple(sd), bev=0, rigid=True, tag='plain', ends=('round', 'point')); M.let()
M.write('Beau', 186, tris=(3400, 950, 1700, 640), vox=0.60, ground=-20)
