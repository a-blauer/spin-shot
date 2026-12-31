# The Sharkman: a hammerhead that walks. Tall, lean, faster than he looks; in his fist the saw of a sawfish as long as he is wide. Torn sailor's trousers, a belt he took off somebody.
from sea_kit import *
M = Folk('shark', 208, grain=1.05, seed=59)
M.dye = {'skin': [0x6a8aa2, 0x7c8e9c, 0x567a8c], 'cloth': [0xa04a2e, 0x7a5a2e, 0x4a5a7a]}
M.part('Body', (0, 92, -6)); M.part('Head', (0, 154, 8), [[0, 164, 14], [0, 148, 12]]); M.part('Ears', (0, 168, 8)); M.part('Tail', (0, 94, -22), None)
G0 = lambda q, n: sstep(0.18, 0.62, float(n[2]) - 0.35 * abs(float(n[0])) - 0.5 * float(n[1]))      # white below and in front, a clean line between
def skin(q, n, t): return mixc(M.st(0), sh(M.pale, 1.12), 0.92 * G0(q, n))
M.trunk([(84, -6, 17, 14, 0.0), (94, -6, 18.5, 15, 0.02), (106, -5, 20, 15.5, 0.02), (120, -3, 25, 17.5, 0.04), (133, -1, 30, 19, 0.06), (144, 1, 30, 18, 0.0), (152, 4, 22, 14.5, 0.0), (158, 6, 15, 12, 0.0)], k=16, paint=skin)
for s in (-1, 1):
    M.hull((s * 11.5, 134, 13.5), (11.5, 8.0, 6.0), 'Body', skin, k=22, jit=0.04, mat=GSKIN, tag='chest', bev=0.08)
    for i in range(2): M.hull((s * 6.2, 117 - 10 * i, 10.8), (6.2, 4.8, 3.4), 'Body', skin, k=16, jit=0.04, mat=GSKIN, tag='belly', bev=0.08)
    for i in range(5): M.strand([(s * (13.5 + 0.8 * i), 152 - 4.4 * i, 13.5 - 1.6 * i), (s * (17.5 + 0.9 * i), 150.5 - 4.4 * i, 7.5 - 1.6 * i), (s * (18.0 + 0.9 * i), 148 - 4.4 * i, 0 - 1.6 * i)], [(0.6, 1.0), (0.9, 1.5), (0.6, 1.0)], 'Body', mixc(sh(M.st(0), 0.5), hexc(0x4a2028), 0.6), sec=H5, n=6, up=(s, 0, 0.3), mat=PLAIN, ends=('point', 'point'), rigid=True, tag='gill', bev=0, lit=0.1)
M.strand([(0, 146, 3), (0, 158, 8), (0, 167, 10)], [15.5, 14.5, 14.0], 'Body', skin, sec=ngon(9), n=5, mat=GSKIN, ends=('open', 'open'), rigid=True, tag='neck', lit=0.3)
# ---- the head: a hammer. A bar from eye to eye, a muzzle under the middle of it, the jaw behind that
def face(q, n, t): return mixc(M.st(0), sh(M.pale, 1.12), 0.92 * sstep(0.10, -0.40, float(n[1]) + 0.012 * (q[1] - 168)))
H = [(-1.0, 6.2, 5.6, 0), (-0.93, 9.6, 8.2, 0.6), (-0.72, 11.5, 7.8, 2.4), (-0.42, 14.0, 8.6, 5.0), (0, 17.0, 10.8, 7.0), (0.42, 14.0, 8.6, 5.0), (0.72, 11.5, 7.8, 2.4), (0.93, 9.6, 8.2, 0.6), (1.0, 6.2, 5.6, 0)]; rows = []
for u, dz, hy, fw_ in H:
    c = V(u * 43, 172 - 1.5 * u * u, 11 + fw_ * 0.6); rows.append([c + V(0, math.sin(a) * hy * (1.0 if math.sin(a) > 0 else 0.72), math.cos(a) * dz + (2.5 * math.sin(abs(u) * 9) if math.cos(a) > 0.7 else 0)) for a in [j / 12 * TAU for j in range(12)]])
M.loft(rows, 'Head', face, hard=[1] * 12, mat=GSKIN, bev=0.10, ends=('round', 'round'), rigid=True, tag='skull')
M.hull((0, 170, 3), (17.5, 15.0, 17.5), 'Head', face, k=30, jit=0.04, mat=GSKIN, tag='skull', bev=0.08); M.hr = 16; M.hp = lambda x, y, z: V(x * 18, 168 + y * 14, 10 + z * 18)
M.hull((0, 160.5, 15), (13, 5.2, 13), 'Head', MAW, k=18, mat=PLAIN, tag='maw', lit=0.4, bev=0.02)
JW = [(-14.5, 160, 2), (-14.2, 156.5, 12), (-10.0, 153.5, 22), (0, 152.4, 27.5), (10.0, 153.5, 22), (14.2, 156.5, 12), (14.5, 160, 2)]; M.strand(JW, [(4.0, 4.4), (4.8, 5.0), (5.0, 5.2), (5.4, 5.6), (5.0, 5.2), (4.8, 5.0), (4.0, 4.4)], 'Head', lambda q, n, t: sh(M.pale, 1.10), sec=[(20, 1.0, 1), (90, 0.96, 0), (160, 1.0, 1), (215, 1.02, 1), (270, 0.96, 0), (325, 1.02, 1)], n=15, up=(0, 1, 0), mat=GSKIN, ends=('round', 'round'), rigid=True, tag='jaw'); M.hull((0, 152.5, 9), (12.5, 5.0, 15), 'Head', lambda q, n, t: sh(M.pale, 1.02), k=18, mat=GSKIN, tag='throat', sq=0.9)
for k, (y, z0, r_, sg, t_, n) in enumerate(((163.0, 27.0, 11.6, -1, 'tooth', 11), (163.6, 23.6, 9.4, -1, 'tooth', 9), (156.6, 25.8, 11.0, 1, 'tusk', 10))):
    for i in range(n): u = (i + 0.5) / n * 2 - 1; b = V(u * r_, y - (0.6 if sg < 0 else -1.2) * u * u, z0 - 15.5 * u * u * (1 if k != 1 else 0.8)); d = unit(V(u * 0.25, sg, 0.12)); L_ = (5.4 if k != 1 else 3.6) * M.rr.uniform(0.85, 1.15); x = unit(cross(V(0, 1, 0), V(u * 0.9, 0, 1))); M.shard([b + x * 1.75, b - x * 1.75, b + d * L_], unit(V(u * 0.8, 0, 1)), 1.0, 'Head', NEEDLE[i % 3], mat=BONE, tag=t_, dome=0.4, back=True, bev=0.1)
for s in (-1, 1):
    fisheye(M, (s * 43.0, 172.5, 13.0), 5.4, (s * 0.80, 0.12, 0.58), 'Head', M.st(0), yc=hexc(0xffe08a), pup=0.40, lid=0.50, slant=0.55, s=s); M.hull((s * 9, 166.8, 28.2), (2.0, 1.2, 1.4), 'Head', hexc(0x20161a), k=8, mat=PLAIN, tag='nostril', bev=0)
M.earr = (20, 6); M.jnt['Ears'] = [[20, 168, 8], [24, 168, 8]]
# ---- the fin on his back, thick as a board; the tail with its two blades
def slab(pts, T, role, tag='blade_'):      # a fin of flesh: an outline [(z, y, thickness)] swept from one edge to the other
    M.loft([[V(-T * k, y0, z0), V(0, y0 + 0.2, z0 + 1.5), V(T * k, y0, z0), V(T * k * 0.4, y1, z1), V(0, y1, z1 - 1.0), V(-T * k * 0.4, y1, z1)] for (z0, y0, z1, y1, k) in pts], role, skin, hard=[1] * 6, mat=GSKIN, ends=('round', 'round'), bev=0.06, rigid=True, tag=tag)
M.loft([[V(0, y, z + d), V(w, y, z), V(0, y, z - d * 1.1), V(-w, y, z)] for y, z, d, w in ((132, -14, 15, 5.0), (142, -22, 13.5, 4.2), (152, -29.5, 11, 3.4), (162, -36.5, 7.6, 2.4), (170, -42, 3.4, 1.2))], 'Body', skin, hard=[1, 1, 1, 1], mat=GSKIN, ends=('round', 'round'), bev=0.06, rigid=True, tag='fin_')
M.strand([(0, 94, -14), (0, 88, -30), (0, 80, -48), (0, 76, -66)], [(13, 13), (10, 11), (6.6, 8), (4.2, 6)], 'Tail', skin, sec=ngon(9), n=9, mat=GSKIN, up=(0, 1, 0), ends=('round', 'round'), tag='tail', lit=0.3)
for yy in (1, -1): M.loft([[V(0, 76 + yy * y, z + d), V(w, 76 + yy * y, z), V(0, 76 + yy * y, z - d), V(-w, 76 + yy * y, z)] for y, z, d, w in ((-2, -66, 8, 4.4), (8, -73, 8.4, 3.4), (18 if yy > 0 else 14, -81, 6.6, 2.4), (28 if yy > 0 else 20, -90, 3.4, 1.2))], 'Tail', skin, hard=[1, 1, 1, 1], mat=GSKIN, ends=('round', 'round'), bev=0.06, rigid=True, tag='fin_')
# ---- trousers torn off at the knee, a belt with a brass anchor on it, a rope over the shoulder
TR = hexc(0x8a3a30)
for s in (-1, 1):
    a, k, b = M.leg(s, (10.5, 88, -4), (17, 50, 8), (14.5, 12.5, -6), 9.6, foot=(38, 19, 11), toes=3, turn=0.24); L = 'LegFront' if s > 0 else 'LegBack'; q = lerp(a, k, 0.92); M.strand([a + V(0, 5, 0), lerp(a, k, 0.45), q], [13.2, 13.0, 12.4], L, CL0, sec=ngon(11, 80), n=7, mat=CLOTH, up=(0, 0, 1), ends=('round', 'open'), jag=0.10, bev=0.08, tag='trou', lit=0.3)
M.trunk([(80, -6, 19.5, 16.5, 0.0), (90, -6, 20.5, 17, 0.02), (98, -6, 20.8, 17, 0.02)], k=14, col=CL0, mat=CLOTH, ends=('round', 'open'), tag='trou', lit=0.25); M.sew('trou', ('trou',)); M.belt(98, -5.8, 21.6, 17.8, 7.5, b=0.02, buckle=hexc(0xd8a040))
M.strand(M.lay([(-24, 146, 9), (-14, 137, 9), (-4, 127, 9), (6, 117, 9), (15, 106, 9)], 0.8), (2.0, 1.5), 'Body', ROPE_, sec=ngon(6), n=12, mat=ROPE, ends=('round', 'round'), rigid=True, tag='strap', bev=0)
# ---- arms; the saw
M.arm(-1, (30, 142, 1), (47, 112, -6), (52, 84, 10), 9.0, hand='paw', hs=1.12, aim=(0.05, -0.85, 0.50), curl=(-0.30, -0.25, 0.55))
a, e, w = M.arm(1, (30, 142, 1), (48, 112, -8), (50, 82, 12), 9.2, hand='fist', haft=(0.05, 0.30, 0.95), hs=1.16, aim=(0, -0.70, 0.72)); c, hx, sd, rh = M.grip; M.hold()
pole(M, c - hx * 15, c + hx * 14, 3.0, 'ArmFront', DRIFTD, k=7); M.wrap(c - hx * 12, c + hx * 9, 0, 1, 3.3, 'ArmFront', ROPE_, turns=6, w=2.6, mat=ROPE); y = flat(V(0, 1, 0), hx); x = cross(y, hx); Lb = 82
M.strand([c + hx * 11, c + hx * 20, c + hx * (14 + Lb * 0.5), c + hx * (14 + Lb * 0.9), c + hx * (14 + Lb)], [(5.2, 2.0), (6.6, 2.0), (5.4, 1.7), (4.0, 1.3), (1.4, 0.6)], 'ArmFront', lambda q, n, t: mixc(BONE_, hexc(0x9a8a78), 0.35 + 0.35 * math.sin(float((V(q) - c) @ hx) * 0.22)), sec=[(0, 1, 1), (62, 0.94, 1), (118, 0.94, 1), (180, 1, 1), (242, 0.94, 1), (298, 0.94, 1)], n=13, mat=BONE, up=tuple(x), ends=('round', 'round'), bev=0.05, rigid=True, tag='saw')
for i in range(11):
    for sg in (-1, 1): t = 22 + (Lb - 14) * i / 10; k = 1 - 0.035 * i; o = c + hx * t + y * sg * (6.0 - 0.18 * i); M.strand([o, o + y * sg * 7.4 * k + hx * 2.4], [(2.0 * k, 1.1), (0.25, 0.2)], 'ArmFront', NEEDLE[i % 3], sec=ngon(4), n=2, mat=BONE, up=tuple(x), ends=('open', 'point'), bev=0, rigid=True, tag='nail_')
M.let()
M.write('Sharkman', 208)
