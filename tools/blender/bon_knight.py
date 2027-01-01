# The Headless Knight (level 37): plate that was the best money could buy three hundred years ago, a cloak the moths have been at, a collar with nobody in it but green fire. His head he carries: a skull with a great
# moustache in an open helmet, and it has opinions. In his right hand a sword as long as he is. 23 bones: Hip, Chest; the head (3, 4) is a piece by itself and goes where it is told (src/knight.js); 20 his colours before him
# ('Prop'), 21 the cloth round his hips ('Rag'), 19 and 22 his cloak ('Tail', 'Cape'); 5, 6 the two wings on the helmet.
from bone_kit import *
import folk_face as ff
import gob_kit as gk
gk.IRON = IRON = BRASS      # his plate is kept clean (by whom?): beaten metal without the rust that iron has
GRN = (hexc(0x30cc6a), hexc(0xb0ffcc)); STL, STLD, STLL = hexc(0x8590a0), hexc(0x566070), hexc(0xaab4c0); CRM, CRMD = hexc(0x8a2430), hexc(0x5c161d); BRS, BRSD = hexc(0xc8923e), hexc(0x96682a); IRK = hexc(0x30343e)
M = Folk('knight', 196, grain=1.15, seed=373); M.spread = {}; M.dye = {'skin': BONES_DYE}
M.boneof = {'Body': lambda p, t: ('Rag' if t in ('tasset', 'skirt', 'loin') else 'Prop' if t == 'tabard' else 'Chest' if p[1] > 84 else 'Hip'), 'Tail': lambda p, t: 'Tail' if p[1] > 84 else 'Cape'}
M.part('Body', (0, 84, -2)); M.part('Head', (0, 172, 4), [[0, 170, 6], [0, 150, 14]]); M.part('Ears', (0, 184, 2)); M.part('Tail', (0, 138, -17), [[0, 138, -17], [0, 20, -40]])
steel = lambda c=STL, dark=0.45: (lambda q, n, t=None: mixc(V(c), STLD, dark * max(0.0, 0.5 - 0.9 * float(n[1])) + 0.10 * math.sin(float(q[0]) * 0.3 + float(q[1]) * 0.23)))
K = 18
def ring(y, w, d, z=0.0, sq=0.90, front=0.0, crest=0.0): return [(math.copysign(abs(math.sin(a)) ** sq, math.sin(a)) * w, y, z + math.copysign(abs(math.cos(a)) ** sq, math.cos(a)) * (d + (front if math.cos(a) > 0 else 0)) + (crest if j == 0 else 0)) for j, a in enumerate([j / K * TAU for j in range(K)])]
# ---- the breastplate: a barrel with a ridge down the front, over a waist of hoops
M.loft([ring(93, 21, 15, 0, front=2), ring(99, 25, 18, 0, front=3, crest=1.5), ring(108, 29, 20.5, 0, front=5, crest=3), ring(118, 31, 21, -0.5, front=5.5, crest=3.5), ring(127, 30.5, 19.5, -1, front=3.5, crest=2), ring(134, 26, 16.5, -1.5, front=1), ring(139, 19, 13.5, -2)], 'Body', steel(), hard=[1] + [0] * 17, mat=IRON, bev=0.08, ends=('round', 'round'), rigid=True, tag='plate', lit=0.25)
for i, (y, w) in enumerate(((89.5, 20.5), (84.0, 21.0), (78.5, 22.2))): M.loft([ring(y - 4.4, w + 0.6, 14.6 + i * 0.5), ring(y - 1, w + 1.2, 15.4 + i * 0.5), ring(y + 2.8, w - 0.4, 14.2 + i * 0.5)], 'Body', steel(STLD if i % 2 else STL), hard=[1] * K, mat=IRON, bev=0.1, ends=('round', 'round'), rigid=True, tag='plate', lit=0.25)
for y, w, d, z, f in ((98.5, 26.2, 19.3, 0, 3), (135.5, 25.6, 16.6, -1.6, 1)): M.strand([V(q) * V(1.02, 1, 1.03) for q in ring(y, w, d, z, front=f)], (1.5, 2.1), 'Body', BRS, sec=ngon(6), n=36, close=True, up=(0, 1, 0), mat=BRASS, rigid=True, tag='trim', bev=0.05)
# on his chest: a dial with one hand, at thirteen
c, n_ = V(0, 117, 25.8), unit(V(0, 0.10, 1)); M.lathe([(0.01, 1.8), (9.6, 1.8), (10.2, 0.6), (11.8, 2.6), (13.6, 1.4), (13.6, -2.4), (0.01, -2.4)], c, 'Body', lambda q, n, t: BRS if math.hypot(float(q[0]), float(q[1]) - 117) > 9.9 else hexc(0xe8dec2), axis=tuple(n_), ahead=(0, 1, 0), seg=18, mat=BRASS, tag='dial', lit=0.3)
for i in range(13): a = i / 13 * TAU; d = V(-math.sin(a), math.cos(a), 0); M.strand([c + d * 7.2 + n_ * 2.0, c + d * 8.9 + n_ * 2.0], (0.5, 0.7 if i else 1.1), 'Body', IRK if i else CRM, sec=BLOCK, n=2, mat=PLAIN, up=tuple(n_), rigid=True, tag='dial', bev=0)
M.strand([c + V(0, -2, 0) + n_ * 2.4, c + V(0, 4, 0) + n_ * 2.4, c + V(0, 7.4, 0) + n_ * 2.4], [(0.9, 0.6), (1.4, 0.6), (0.1, 0.4)], 'Body', IRK, sec=BLOCK, n=3, mat=IRON, up=tuple(n_), rigid=True, tag='dial', bev=0)
# ---- the collar: a cup of steel, open at the top; black in there, and the fire
M.lathe([(13.0, -6), (15.6, -3), (15.4, 2), (14.0, 7.5), (15.4, 11.5), (17.0, 13.4), (16.4, 14.6), (14.4, 13.4), (12.6, 10), (12.0, 3), (0.01, 1.6)], (0, 138, -1.5), 'Body', lambda q, n, t: (STL if float(q[1]) > 148 or math.hypot(float(q[0]), float(q[2]) + 1.5) > 13.0 else hexc(0x12201a)), axis=(0, 1, 0.06), seg=18, sx=1.10, mat=IRON, tag='plate', crease=24, lit=0.3)
M.strand([(math.sin(a) * 18.2, 152.0 + math.cos(a) * 1.0, -1.5 + math.cos(a) * 16.6) for a in [j / 16 * TAU for j in range(16)]], (1.4, 1.5), 'Body', BRS, sec=ngon(6), n=32, close=True, up=(0, 1, 0), mat=BRASS, rigid=True, tag='trim', bev=0.05)
fire(M, (0, 143, -1), 9.0, 'Body', GRN, tongues=6)
# ---- shoulders: three plates each, the upper one with a rim like a wave
CP = (STL, STLD, STLL)
for s in (-1, 1): pauldron(M, (s * 33.5, 132, -1.5), (s, 0.26, 0), 18.0, cols=CP, k=3, spikes=0, fall=0.48); M.strand([V(s * 24, 139.5, -1.5) + V(s * math.sin(b) * 3.5, 11.5 - 4 * abs(a) ** 2, a * 15.0) for a, b in [(x, x * 1.2) for x in np.linspace(-1.1, 1.1, 9)]], (1.6, 2.6), 'Body', BRS, sec=ngon(7), n=17, mat=BRASS, up=(s, 0.4, 0), rigid=True, tag='trim', ends=('round', 'round'), bev=0.06); M.shield_(V(s * 34, 144, 13.5), (s * 0.45, 0.35, 0.82), 6.2, 'Body', BRS, k=12, dome=0.5, mat=IRON)
# ---- belt, the skirt of plates, his colours before and behind
M.belt(75, 0, 23, 17, 6.5, col=LEAD, b=0.05, buckle=BRS); loin(M, 73, 0, 22.5, 17.5, 26, n=11, cols=(CRM, CRMD), mat=CLOTH, b=0.06, wd=1.0)
for s in (-1, 1):
    for i, (ang, w_, L_) in enumerate(((0.52, 9.4, 21), (1.20, 9.8, 22), (1.90, 9.0, 19))):
        rr = []
        for v in np.linspace(0, 1, 5): o = V(s * math.sin(ang) * (23.4 + 7.5 * v), 74 - L_ * v, math.cos(ang) * (18.0 + 6.5 * v)); tx = unit(V(s * math.cos(ang), 0, -math.sin(ang))); rr.append([o + tx * w_ * u * (1.0 if v < 0.9 else 0.72) + unit(V(o[0], 0, o[2])) * 2.0 * (1 - u * u) for u in np.linspace(-1, 1, 5)])
        M.sheet(rr, tuple(unit(V(s * math.sin(ang), 0.2, math.cos(ang)))), 1.3, 'Body', steel(STL if i % 2 == 0 else STLD), hard=[1, 0, 1, 0, 1], mat=IRON, rigid=True, tag='tasset', bev=0.05, lit=0.3, back=STLD); M.strand([q for q in rr[-1]], (1.2, 1.3), 'Body', BRS, sec=ngon(5), n=9, mat=BRASS, up=(0, 1, 0), rigid=True, tag='tasset', ends=('round', 'round'), bev=0)
# ---- legs: thigh plates, a knee like a shell, greaves, pointed shoes
def leg(s):
    X = lambda *q: V(q[0] * s, q[1], q[2]); L_ = 'LegFront' if s > 0 else 'LegBack'; h, k, a = X(14, 68, 0), X(17, 40, 7), X(17, 13, -4); M.part(L_, h, [[float(x) for x in k], [float(x) for x in a]])
    M.strand([h + V(0, 4, 0), lerp(h, k, 0.35), lerp(h, k, 0.85)], [(12.0, 13.0), (11.4, 12.4), (9.0, 9.8)], L_, steel(), sec=ngon(12), n=7, mat=IRON, up=(0, 0, 1), ends=('round', 'round'), rigid=True, tag='thigh', bev=0.08)
    M.strand([lerp(k, a, 0.10), lerp(k, a, 0.42), lerp(k, a, 1.02)], [(9.6, 10.4), (10.4, 12.0), (8.0, 8.8)], L_, steel(), sec=ngon(12), n=7, mat=IRON, up=(0, 0, 1), ends=('round', 'round'), rigid=True, tag='shin', bev=0.08); M.strand([lerp(k, a, 0.08) + V(0, 0, 10.0), lerp(k, a, 0.45) + V(0, 0, 12.0), lerp(k, a, 0.95) + V(0, 0, 8.6)], [(1.0, 1.5), (1.6, 1.9), (1.0, 1.3)], L_, STLL, sec=ngon(6), n=7, mat=IRON, up=(0, 0, 1), ends=('round', 'round'), rigid=True, tag='shin', bev=0.05)
    M.hull(k + V(0, 0, 2.0), (10.6, 10.8, 10.2), L_, STLL, k=22, jit=0.02, mat=IRON, bev=0.08, tag='knee'); M.shield_(k + V(s * 9.6, 0, 0.5), (s, 0.05, 0.1), 7.4, L_, steel(), k=10, dome=0.34, mat=IRON); ring_(M, k + V(0, 8.8, 1.0), (0, 1, 0.15), 10.0, (1.3, 1.6), L_, BRS, mat=BRASS, k=14)
    f = unit(V(s * 0.20, 0, 1)); x = cross((0, 1, 0), f); g = V(a[0], 0.4, a[2])
    for i, (u0, u1, w0, w1, h0, h1) in enumerate(((-0.34, 0.06, 0.66, 0.92, 15.0, 13.0), (0.02, 0.34, 0.96, 1.00, 12.4, 9.6), (0.30, 0.62, 1.02, 0.84, 9.4, 7.0), (0.58, 1.02, 0.86, 0.14, 6.9, 3.4))): M.loft([[g + f * 31 * uu + x * sx * 10.0 * w_ + V(0, hy * hh, 0) for sx, hy in ((1, 0), (0.96, 0.55), (0.42, 1), (-0.42, 1), (-0.96, 0.55), (-1, 0))] for uu, w_, hh in ((u0, w0, h0), ((u0 + u1) / 2, (w0 + w1) / 2 * 1.03, (h0 + h1) / 2 * 1.03), (u1, w1, h1))], L_, steel(STL if i % 2 else STLD), hard=[1] * 6, mat=IRON, bev=0.08, ends=('round', 'round'), rad=[1] * 3, rigid=True, tag='foot')
    ring_(M, a + V(0, 3, 0), (0, 1, 0.1), 9.6, (1.4, 2.0), L_, BRS, mat=BRASS, k=12)
for s in (-1, 1): leg(s)
# ---- arms: plates, an elbow like the knee, a cuff that opens like a bell, a fist in iron
def arm(s, sho, elb, wri, haft, aim, hs=1.34):
    X = lambda q: V(q[0] * s, q[1], q[2]); A = 'ArmFront' if s > 0 else 'ArmBack'; a, e, w = X(sho), X(elb), X(wri); M.part(A, a, [[float(x) for x in e], [float(x) for x in w]])
    M.strand([a, lerp(a, e, 0.4), lerp(a, e, 0.92)], [(9.4, 9.8), (9.0, 9.4), (7.8, 8.2)], A, steel(), sec=ngon(11), n=6, mat=IRON, up=(0, 0, 1), ends=('round', 'round'), rigid=True, tag='uarm', bev=0.08); M.strand([lerp(e, w, 0.06), lerp(e, w, 0.45), lerp(e, w, 0.95)], [(8.4, 8.8), (8.8, 9.2), (7.0, 7.4)], A, steel(STLD), sec=ngon(11), n=6, mat=IRON, up=(0, 0, 1), ends=('round', 'round'), rigid=True, tag='farm', bev=0.08)
    M.hull(e, (9.4, 9.6, 9.4), A, STLL, k=20, jit=0.02, mat=IRON, bev=0.08, tag='elbow'); M.shield_(e + V(s * 7.0, 0, -4.5), (s * 0.8, 0, -0.6), 6.6, A, steel(), k=10, dome=0.34, mat=IRON); d = unit(w - e); M.loft([[w + d * u * 1.0 + (unit(cross(d, V(0, 1, 0.1))) * math.sin(t) + cross(d, unit(cross(d, V(0, 1, 0.1)))) * math.cos(t)) * r for t in [j / 14 * TAU for j in range(14)]] for u, r in ((-13, 8.0), (-7, 9.4), (-1, 11.0), (0.6, 10.6), (0.2, 8.4), (-1, 6.0))], A, steel(), hard=[0] * 14, mat=IRON, bev=0.06, ends=('open', 'open'), rigid=True, tag='cuff', lit=0.25); ring_(M, w - d * 1.0, d, 11.2, (1.3, 1.5), A, BRS, mat=BRASS, k=16)
    # the fist: a back of the hand in two plates, four fingers of three plates each, a thumb over them
    aim = unit(X(aim)); pr = 6.4 * hs; hx = unit(X(haft)); hx = unit(hx - aim * float(hx @ aim) * 0.6); c = w + aim * pr * 1.25; sd = unit(cross(hx, aim)); sd = sd if sd[0] * s > 0 else -sd; rh = pr * 0.40; M.grip = (c, hx, sd, rh)
    M.hull(c + sd * pr * 0.50 - aim * pr * 0.42, (pr * 0.36, pr * 0.62, pr * 0.80), A, steel(STLD), axes=(sd, aim, hx), k=18, jit=0.02, mat=IRON, tag='palm', bev=0.10, sq=0.80); M.hull(c + sd * pr * 0.74 - aim * pr * 0.30, (pr * 0.24, pr * 0.52, pr * 0.72), A, STLL, axes=(sd, aim, hx), k=16, jit=0.02, mat=IRON, tag='palm', bev=0.12, sq=0.74)
    fr = pr * 0.215
    def fing(P_, q, tag='finger'):
        for i in range(len(P_) - 1): a_, b_ = P_[i], P_[i + 1]; d_ = unit(b_ - a_); M.strand([a_ - d_ * q * 0.30, lerp(a_, b_, 0.5), b_ + d_ * q * 0.25], [(q * 0.96, q * 0.92), (q * 1.06, q * 1.0), (q * 0.94, q * 0.90)], A, STLL if i % 2 == 0 else STL, sec=ngon(7), n=4, mat=IRON, up=tuple(sd), ends=('round', 'round'), rigid=True, tag=tag, bev=0.10)
    for i in range(4): z = ((i + 0.5) / 4 * 2 - 1) * pr * 0.80; o2 = c + hx * z; fing([o2 - hx * z * 0.15 + sd * rh * 1.9 - aim * rh * 1.0, o2 + sd * rh * 2.05 + aim * rh * 1.2, o2 + sd * rh * 0.1 + aim * rh * 2.3, o2 - sd * rh * 1.6 + aim * rh * 1.0, o2 - sd * rh * 1.5 - aim * rh * 0.6], fr)
    z0 = c + hx * pr * 0.66; fing([c + sd * pr * 0.34 - aim * pr * 0.62 + hx * pr * 0.42, z0 - sd * rh * 0.5 - aim * rh * 2.0, z0 - sd * rh * 2.05 - aim * rh * 0.2, z0 - sd * rh * 1.7 + aim * rh * 1.5], fr * 1.16, 'thumb')
    return a, e, w
arm(1, (32, 131, -1.5), (47, 104, -7), (47, 78, 14), (0.02, 1, 0.16), (0.05, -0.5, 0.86)); print('left fist', [round(float(x), 2) for x in M.grip[0]])
arm(-1, (32, 131, -1.5), (47, 104, -7), (47, 78, 14), (0.02, 1, 0.16), (0.05, -0.5, 0.86)); c, hx, sd, rh = M.grip; print('right fist', [round(float(x), 2) for x in c], [round(float(x), 3) for x in hx])
# ---- the sword: a grip for two hands, a guard whose ends turn up, a blade as broad as a hand with a groove in it, notched
M.hold(); A = 'ArmBack'; y = unit(cross(hx, V(1, 0, 0))); x = unit(cross(y, hx)); SB, SD_ = hexc(0xb6c0ca), hexc(0x77828e)
M.strand([c - hx * 24, c - hx * 6, c + hx * 13], [(2.7, 2.9), (3.1, 3.3), (2.7, 2.9)], A, lambda q, n, t: LEAD if math.sin(float((V(q) - c) @ hx) * 1.1) > -0.2 else hexc(0x2a1c18), sec=ngon(8), n=15, mat=LEATHER, up=tuple(x), rigid=True, tag='grip', ends=('open', 'open'), bev=0.05); M.lathe([(0.01, 5.6), (4.6, 4.4), (6.4, 0), (4.6, -4.4), (0.01, -5.6)], c - hx * 28, A, BRS, axis=tuple(x), ahead=tuple(y), seg=12, mat=BRASS, tag='pommel', crease=30, lit=0.3); M.hull(c - hx * 28 + x * 5.4, 2.4, A, GRN[1], k=10, mat=EYE, bev=0.05, tag='pommel', lit=1.0)
M.strand([c + hx * 21 - y * 29, c + hx * 15.5 - y * 17, c + hx * 14.5, c + hx * 15.5 + y * 17, c + hx * 21 + y * 29], [(2.4, 2.6), (2.6, 3.0), (3.6, 4.6), (2.6, 3.0), (2.4, 2.6)], A, steel(STLL), sec=ngon(7), n=17, mat=IRON, up=tuple(hx), rigid=True, tag='guard', bev=0.08, ends=('round', 'round')); [M.hull(c + hx * 22 + y * 30.5 * k, 3.8, A, BRS, k=12, mat=BRASS, bev=0.08, tag='guard') for k in (-1, 1)]
SW = []; n_ = 25; LB = 158
for i in range(n_):
    u_ = i / (n_ - 1); wd = (10.4 - 1.8 * u_) if u_ < 0.86 else 8.85 * (1 - (u_ - 0.86) / 0.14) ** 0.75 + 0.15; no = 2.6 * (i in (7, 12, 18)); nb = 2.2 * (i in (10, 15)); q = c + hx * (16 + LB * u_); k = 1 - 0.45 * u_; SW.append([q + x * 0.5 * k - y * (wd - no), q + x * 2.3 * k - y * wd * 0.42, q + x * 1.3 * k, q + x * 2.3 * k + y * wd * 0.42, q + x * 0.5 * k + y * (wd - nb), q - x * 0.5 * k + y * (wd - nb), q - x * 2.3 * k + y * wd * 0.42, q - x * 1.3 * k, q - x * 2.3 * k - y * wd * 0.42, q - x * 0.5 * k - y * (wd - no)])
M.loft(SW, A, lambda q, n, t: mixc(SD_, SB, sstep(0.28, 0.62, abs(float((V(q) - c) @ y)) / 9.0)), hard=[1] * 10, mat=IRON, bev=0.03, ends=('open', 'point'), rad=[0.3] * n_, rigid=True, tag='blade', lit=0.3); tip = c + hx * (16 + LB); print('sword tip', [round(float(q), 1) for q in tip]); M.let()
# ---- the cloak: from both shoulders, in folds, torn below; and his colours hanging before him
rows = []; NC = 17
for j, v in enumerate(np.linspace(0, 1, 15)):
    r = []
    for i in range(NC): u_ = i / (NC - 1) * 2 - 1; W = lerp(30, 52, v ** 0.8); fold = math.sin(u_ * 8.5 + 0.6 * math.sin(v * 5)) * lerp(1.2, 6.0, v); y_ = 139 - 2.5 * u_ * u_ * (1 - v) - 122 * v; z_ = -19.5 - 8.5 * sstep(0, 0.16, v) - 11 * v ** 0.9 + 8 * u_ * u_ * (1 - 0.6 * v) + fold; r.append(V(u_ * W, y_ + (9.0 * M.rr.random() - 11 * (i % 3 == 0) if j == 14 else 0), z_))
    rows.append(r)
M.sheet(rows, (0, 0, -1), 1.3, 'Tail', lambda q, n, t=None: mixc(CRM, CRMD, 0.7 * sstep(120, 30, float(q[1]))), hard=[1] + [0] * (NC - 2) + [1], mat=CLOTH, rigid=True, tag='cloak', bev=0.03, lit=0.2, back=hexc(0x3a2a40)); M.strand([r_ + V(0, 1.2, -1.0) for r_ in rows[0]], (2.4, 3.0), 'Tail', BRS, sec=ngon(6), n=21, mat=BRASS, up=(0, 1, 0), rigid=True, tag='cloak', ends=('round', 'round'), bev=0.05)
for s in (-1, 1): M.lathe([(0.01, 2.4), (4.6, 1.8), (6.2, 0), (4.6, -1.4), (0.01, -1.8)], V(s * 27, 137, -12), 'Body', BRS, axis=(s * 0.5, 0.3, -0.5), seg=12, mat=BRASS, tag='stud', crease=30)
tb = []
for j, v in enumerate(np.linspace(0, 1, 7)): tb.append([V(u_ * lerp(8.5, 10.5, v), 73 - 42 * v + (4.5 * ((i % 2) * 2 - 1) if j == 6 else 0), 19.5 + 4.0 * v + 0.8 * math.sin(u_ * 4 + v * 3)) for i, u_ in enumerate(np.linspace(-1, 1, 7))])
M.sheet(tb, (0, 0, 1), 1.2, 'Body', lambda q, n, t=None: mixc(CRM, CRMD, 0.6 * sstep(70, 34, float(q[1]))), hard=[1] + [0] * 5 + [1], mat=CLOTH, rigid=True, tag='tabard', bev=0.03, lit=0.2, back=CRMD)
# ---- his head: a skull with a great moustache, in an open helmet with a handle over it, as on a lantern
p = skull(M, (0, 172, 4), (18.5, 19, 20.5), gape=0.16, slant=0.30, brow=1.35, cheek=1.1, jaw=(1.10, 1.16), gaps=(3,), light=GRN[0], core=GRN[1], crack=None); m = M.hr; HR_ = hexc(0xd8d2c0); HRD = hexc(0xa8a08c)
for s in (-1, 1):      # the moustache, its ends turned up; brows like two brushes
    M.strand([p(s * 0.03, -0.30, 1.06), p(s * 0.34, -0.40, 1.16), p(s * 0.78, -0.58, 1.02), p(s * 1.16, -0.44, 0.80), p(s * 1.36, -0.04, 0.72), p(s * 1.22, 0.18, 0.84)], [(3.6, 2.6), (5.0, 3.6), (4.8, 3.6), (3.6, 2.8), (2.2, 1.8), (0.4, 0.4)], 'Head', lambda q, n, t: mixc(HRD, HR_, sstep(-0.2, 0.7, float(n[1]))), sec=ngon(8), n=15, mat=FUR, up=(0, 1, 0.2), rigid=True, tag='stache', ends=('round', 'point'), bev=0.1, lit=0.25); M.strand([p(s * 0.10, -0.36, 1.10), p(s * 0.50, -0.66, 1.06), p(s * 0.92, -0.72, 0.86)], [(2.6, 2.0), (3.2, 2.4), (0.5, 0.5)], 'Head', HRD, sec=ngon(7), n=8, mat=FUR, up=(0, 1, 0.2), rigid=True, tag='stache', ends=('round', 'point'), bev=0.1)
    M.strand([p(s * 0.14, 0.24, 1.00), p(s * 0.46, 0.46, 1.00), p(s * 0.86, 0.42, 0.78), p(s * 1.04, 0.24, 0.62)], [(1.8, 2.2), (2.6, 3.0), (2.4, 2.6), (0.4, 0.5)], 'Head', HR_, sec=ngon(7), n=9, mat=FUR, up=(0, 1, 0.3), rigid=True, tag='brow_', ends=('round', 'point'), bev=0.1)
top = p(0, 0.30, -0.06)
def hr(y, w, d0, d1): return [V(math.sin(a) * w, top[1] + y + (1.5 * math.cos(a) if y < 4 else 0), top[2] + math.cos(a) * (d0 if math.cos(a) > 0 else d1)) for a in [j / 20 * TAU for j in range(20)]]
M.loft([hr(-1.0, 22.6, 21.4, 23.6), hr(4, 22.8, 21.6, 24.0), hr(11, 21.0, 19.4, 22.4), hr(17.5, 16.0, 14.4, 17.4), hr(22, 8.5, 7.4, 9.4), hr(23.6, 2.0, 2.0, 2.0)], 'Head', steel(), hard=[0] * 20, mat=IRON, bev=0.06, ends=('open', 'round'), rigid=True, tag='helm', lit=0.3); M.strand([q + V(0, -0.6, 0) for q in hr(-1.0, 23.0, 22.0, 24.0)], (1.7, 2.4), 'Head', BRS, sec=ngon(7), n=40, close=True, up=(0, 1, 0), mat=BRASS, rigid=True, tag='helm', bev=0.05)
nk = []      # what falls over his neck and cheeks, open before his face
for v in np.linspace(0, 1, 6): nk.append([V(math.sin(a) * lerp(22.8, 25.5, v), top[1] - 1 - 27 * v * (1 - 0.30 * max(0.0, abs(a - math.pi) - 1.1)), top[2] + math.cos(a) * lerp(23.8, 27.0, v) - 1.5 * v) for a in np.linspace(math.pi - 1.95, math.pi + 1.95, 17)])
M.sheet(nk, (0, 0, -1), 1.4, 'Head', steel(), hard=[1] + [0] * 15 + [1], mat=IRON, rigid=True, tag='helm', bev=0.05, lit=0.3, back=STLD)
for e in (0, -1): M.strand([r_[e] for r_ in nk], (1.4, 1.5), 'Head', BRS, sec=ngon(6), n=11, mat=BRASS, up=(1, 0, 0), rigid=True, tag='helm', ends=('round', 'round'), bev=0.05)
M.strand([q for q in nk[-1]], (1.5, 1.6), 'Head', BRS, sec=ngon(6), n=33, mat=BRASS, up=(0, 1, 0), rigid=True, tag='helm', ends=('round', 'round'), bev=0.05); M.strand([top + V(0, 2, 22.2), top + V(0, 15.5, 16.5), top + V(0, 24.5, 1), top + V(0, 18, -15), top + V(0, 2, -24.6)], [(1.6, 2.4), (1.9, 3.0), (2.0, 3.2), (1.9, 3.0), (1.6, 2.4)], 'Head', STLL, sec=ngon(7), n=21, mat=IRON, up=lambda q, t: unit(V(0, float(q[1]) - top[1] + 1, float(q[2]) - top[2])), rigid=True, tag='helm', ends=('round', 'round'), bev=0.06)
M.strand([top + V(-21.5, 6, -2), top + V(-20.5, 22, -2), top + V(-11, 34, -2), top + V(0, 37.5, -2), top + V(11, 34, -2), top + V(20.5, 22, -2), top + V(21.5, 6, -2)], [(1.9, 1.9)] * 7, 'Head', IRK, sec=ngon(7), n=27, mat=IRON, up=(0, 0, 1), rigid=True, tag='helm', ends=('round', 'round'), bev=0.06); print('handle', [round(float(q), 1) for q in top + V(0, 37.5, -2)])
for s in (-1, 1):
    M.lathe([(0.01, 3.0), (4.4, 2.4), (5.8, 0), (5.0, -2), (0.01, -2.4)], top + V(s * 22.4, 5, -2), 'Head', BRS, axis=(s, 0.05, 0), seg=12, mat=BRASS, tag='helm', crease=30)
    for i, (L_, an, w_) in enumerate(((31, 0.95, 5.4), (27, 0.58, 5.0), (21, 0.22, 4.4))):      # a wing on each side
        b = top + V(s * 23.4, 6 - i * 1.5, -5 - i * 1.0); d = unit(V(s * 0.34, math.sin(an), -math.cos(an))); M.strand([b, b + d * L_ * 0.35 + V(s * 1.5, 0, 0), b + d * L_ * 0.75 + V(s * 2.0, 1.5, 0), b + d * L_ + V(s * 1.0, 3.5, 0)], [(w_ * 0.62, 1.2), (w_, 1.4), (w_ * 0.82, 1.1), (0.4, 0.3)], 'Ears', BRS if i % 2 == 0 else hexc(0xdcae5a), sec=ngon(6), n=9, mat=BRASS, up=tuple(unit(cross(d, V(s, 0, 0)))), rigid=True, tag='wing_', ends=('round', 'point'), bev=0.08, lit=0.3)
M.jnt['Ears'] = [[22, float(top[1] + 5), 0], [30, float(top[1] + 20), 0]]
fire(M, p(0, -1.05, -0.35), 7.5, 'Head', GRN, up=(0, -0.5, -0.86), tongues=5)
M.write('Knight', 196, tris=(19000, 6000, 2600, 940), vox=0.60, ground=0.4)
