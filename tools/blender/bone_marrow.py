# Lord Marrow (level 40, the Behemoth of chapter 8): a giant who lies asleep under a hill. What is seen of him: a skull, and two arms with their hands. python3 bone_marrow.py head|armR|armL
#   MarHead: Head the skull, Jaw the jaw with its teeth (gravestones, every one of them: as long as he sleeps they are all there is to be seen of him), Rag and Cape his brows (left, right), Tail the turf that
#            stays on his head when he gets up. 250 high here, K times that in the game (marrow.js)
#   MarArmR, MarArmL: ArmF1 the upper arm, ArmF2 the forearm (two bones, one piece), Hip the hand, Tail Prop Rag the thumb (root, middle, end), ArmB1-3, LegF1-3, LegB1-3, EarF EarB Cape the four fingers.
#            Every bone is a whole shape of its own and turns in its own joint; the numbers of the joints are printed (JOINTS) and stand in marrow.js
import sys
from bone_kit import *
from sea_kit import also
W0 = fw.weights; fw.weights = lambda H, b, n=70, slow=None: W0(H, b, n=14, slow=None)
BONE_, BONED_, BONEL_ = hexc(0xddd0b0), hexc(0xb6a27c), hexc(0xefe5cb); MOSS_, MOSSD_ = hexc(0x6f7e3c), hexc(0x4c5a2c); EARTH_, EARTHD_ = hexc(0x5a4230), hexc(0x3c2b20); GRASS = [hexc(0x6f9a3c), hexc(0x83ad48), hexc(0x5a8434), hexc(0x94b850)]; DRYG = hexc(0xb0a658)
def noise(q, s, k=0.0): x, y, z = float(q[0]) / s, float(q[1]) / s, float(q[2]) / s; return (math.sin(x * 2.1 + 1.7 * math.sin(y * 1.3 + k)) * math.sin(y * 1.9 + 1.3 * math.sin(z * 1.7 + k * 2)) + math.sin(z * 2.3 + 1.1 * math.sin(x * 1.1 + k * 3)) * 0.6) / 1.4
class Mar(Folk):
    def __init__(self, *a, **k): super().__init__(*a, **k); self.boneof = {'Body': lambda p, t: t[2:] if t.startswith('b:') else 'Hip', 'Head': lambda p, t: 'Jaw' if t in ('tooth_l', 'jaw') else t[2:] if t.startswith('b:') else 'Head'}; self.spread = {'Arm': 0.0, 'Leg': 0.0}; self.nodye = True; self.nohem = True

def old(M, moss=0.5, low=None, k=1.0, s=30.0):
    """bone that has lain in the ground for a thousand years: pale, brown where the earth was, moss in patches"""
    def f(q, n, t=None):
        a, b = noise(q, s, 0.3), noise(q, s * 0.55, 1.9); c = mixc(BONE_, BONEL_, 0.6 * max(0.0, a)); c = mixc(c, BONED_, 0.55 * max(0.0, -a - 0.15)); up = float(n[1]) if n is not None else 0.0; c = mixc(c, MOSS_ if b > 0.5 else MOSSD_, moss * sstep(0.34, 0.62, b + 0.25 * up))
        if low is not None: u_ = float(q[1]) + 13 * a + 9 * b; c = mixc(c, mixc(EARTH_, hexc(0x7d6a50), 0.35 + 0.35 * b), 0.70 * sstep(low[1], low[0], u_)); c = mixc(c, MOSS_, 0.55 * sstep(0.25, 0.6, a) * sstep(low[1] + 16, low[0] + 10, u_))
        return sh(c, k * (1 + 0.05 * b))
    return f

# ================================================================================================ the head
def head():
    M = Mar('marhead', 250, grain=1.5, seed=40, skin=BONE_); also(M, 'grave'); M.pale = BONEL_; M.dark = BONED_; c, r = (0, 150, 0), (100, 106, 112); M.part('Body', (0, 60, -40)); M.part('Head', (0, 120, -4)); col = old(M, 0.50, (26, 66), s=34)
    EX, EY, EW, EH = 0.43, 0.06, 0.315, 0.335; i0 = len(M.src); p = skull(M, c, r, gape=0.20, eye=(EX, EY, EW, EH), slant=0.10, brow=1.25, cheek=1.06, jaw=(1.16, 1.30), teeth=(0, 0), lights=False, col=col, dome=1.0, chin=0.10, crack=((0.10, 0.99, 0.10), (0.30, 0.90, 0.36), (0.20, 0.74, 0.64), (0.40, 0.60, 0.78), (0.33, 0.46, 0.90)))
    w, h, d = r; m = (w + h + d) / 3; G = lambda x, y, z: V(M.jawf(p(x * 1.10, y, z)))
    # ---- a second crack at the temple, and a hole where somebody has hit him with something, long ago
    M.hull(p(-0.62, 0.66, 0.60), (9, 9, 9), 'Head', col, k=10, mat=GSKIN, tag='skull', bev=0)
    # ---- teeth like gravestones: a slab with a round head, letters nobody can read any more. They stand in the jaw as graves stand in a churchyard
    R = M.rr; ty, lip = -0.565, -0.64
    def grave(top, dr, xx, nn, wd, L, T, tone, tag, letters=True, mat=BONE):
        prof = [(-0.30, 0.90), (0.0, 1.0), (0.40, 1.02), (0.66, 1.0), (0.80, 0.90), (0.91, 0.68), (0.975, 0.40), (1.0, 0.16)]; rows = [[top + dr * L * t + xx * sx * wd * ws + nn * sz * T * (1 if t < 0.85 else 0.86) for sx, sz in ((1, 1), (-1, 1), (-1, -1), (1, -1))] for t, ws in prof]
        M.loft(rows, 'Head', tone, hard=[1] * 4, mat=mat, bev=0.07, ends=('open', 'round'), rad=[T * 0.35] * len(prof), rigid=True, tag=tag, lit=0.35)
        if letters:
            dk = lambda q, n, t: mixc(tone(q, n) if callable(tone) else tone, EARTHD_, 0.62); n_rows = 3
            for j in range(n_rows):
                u = 0.34 + 0.15 * j; lw = wd * (0.62 if j == 0 else 0.50 if j == 1 else 0.30); a = top + dr * L * u + nn * (T * 1.02); M.hull(a + xx * wd * (0.0 if j != 1 else 0.05), 1.0, 'Head', dk, pts=[a + xx * sx * lw + dr * sy * L * 0.022 + nn * sz * 0.5 for sx in (-1, 1) for sy in (-1, 1) for sz in (-1, 1)], k=8, mat=mat, bev=0, tag=tag if tag == 'tooth_l' else 'grave')
    def tone(k):
        b = [hexc(0xd6c89e), hexc(0xc8b588), hexc(0xded2ae), hexc(0xbfae86)][k % 4]; return lambda q, n, t=None: mixc(mixc(b, BONED_, 0.4 * max(0.0, noise(q, 12, k))), MOSS_, 0.55 * sstep(0.35, 0.7, noise(q, 9, k + 2.5)))
    GOLDT = hexc(0xe0a838)
    for k_, n_ in ((0, 7), (1, 7)):
        for i in range(n_):
            if k_ == 0 and i == 4: continue      # (one of them is missing)
            u = ((i + 0.5) / n_) * 2 - 1; x = 0.52 * math.sin(u * 1.25) / math.sin(1.25) * (1.0 if k_ == 0 else 0.96); z = (0.94 if k_ == 0 else 0.93) - 0.44 * u * u; wd = (1.02 / n_) * 0.60 * w * (1.0 - 0.12 * abs(u)) * R.uniform(0.92, 1.05); L_ = h * (0.245 if k_ == 0 else 0.30) * R.uniform(0.90, 1.08) * (1.08 if abs(u) < 0.3 else 1.0); nn = unit(V(math.sin(u * 0.95), 0, math.cos(u * 0.95))); xx = unit(cross((0, 1, 0), nn)); sg_ = -1 if k_ == 0 else 1
            top = p(x, ty + 0.03, z) if k_ == 0 else G(x, lip - 0.08, z); dr = V(0, -1, 0) if k_ == 0 else unit(G(0, 1, 0) - G(0, 0, 0)); dr = unit(dr + xx * R.uniform(-0.11, 0.11) + nn * (0.06 if k_ == 0 else 0.10)); g_ = k_ == 1 and i == 2
            grave(top, dr, xx, nn, wd, L_, 6.2 if k_ == 0 else 6.8, (lambda q, n, t=None: GOLDT) if g_ else tone(i + 3 * k_), 'tooth_l' if k_ else 'grave', letters=not g_, mat=BRASS if g_ else BONE)
    # ---- the turf he has slept under: a sod that still sits on him like a wig, earth and roots under its edge, grass that wants a comb, daisies
    U = [(0.60, 1.00, 0.93, -1.10), (0.66, 1.03, 0.93, -1.10), (0.80, 0.91, 0.79, -0.98), (0.93, 0.66, 0.54, -0.74), (1.03, 0.34, 0.24, -0.42), (1.07, 0.08, 0.02, -0.14)]; N = 30
    def ring(y, W, f, b, edge=0.0, grow=0.0):
        o = []
        for j in range(N):
            a = j / N * TAU; sx, ca = math.sin(a), math.cos(a); zc, hd = (f + b) / 2, (f - b) / 2 + grow; W2 = W + grow; wob = 0.5 * math.sin(a * 5 + 1) + 0.35 * math.sin(a * 9 + 2.2) + 0.25 * math.sin(a * 14 + 0.5); y2 = y + edge * wob - edge * 0.9 * max(0.0, -ca) - edge * 0.8 * abs(sx) ** 3; o.append(p(math.copysign(abs(sx) ** 0.86, sx) * W2, y2, zc + math.copysign(abs(ca) ** 0.84, ca) * hd))
        return o
    earth = lambda q, n, t=None: mixc(EARTH_, EARTHD_, 0.5 + 0.5 * noise(q, 10, 0.4)); green = lambda q, n, t=None: sh(mixc(GRASS[0], GRASS[2], 0.5 + 0.5 * noise(q, 16, 1.1)), 0.92)
    M.loft([ring(U[0][0], *U[0][1:], edge=0.13, grow=0.00), ring(U[0][0] + 0.02, *U[0][1:], edge=0.12, grow=0.075), ring(U[1][0] + 0.06, *U[1][1:], edge=0.07, grow=0.095), ring(U[2][0], *U[2][1:], edge=0.02, grow=0.05)], 'Head', earth, hard=[1] * N, mat=ROOT, bev=0.05, ends=('open', 'open'), rigid=True, tag='b:Tail')
    M.loft([ring(U[0][0] + 0.055, *U[0][1:], edge=0.115, grow=0.085), ring(U[1][0] + 0.06, *U[1][1:], edge=0.085, grow=0.125), ring(U[1][0] + 0.12, 0.99, 0.89, -1.06, edge=0.05, grow=0.105)] + [ring(*q, edge=0.02, grow=0.085) for q in U[2:5]] + [ring(*U[5], grow=0.02)], 'Head', green, hard=[1] * N, mat=LEAF, bev=0.05, ends=('open', 'round'), rigid=True, tag='b:Tail')
    cen = V(p(0, 0.25, -0.1)); RR = random.Random(404)
    def on(a, t):      # a place on the sod: round it, and from its edge (0) to its top (1)
        i = min(4, int(t * 5)); f_ = t * 5 - i; A_, B_ = U[i], U[i + 1]; y, W, f, b = [lerp(A_[j], B_[j], f_) for j in range(4)]; sx, ca = math.sin(a), math.cos(a); zc, hd = (f + b) / 2, (f - b) / 2 + 0.10; q = V(p(math.copysign(abs(sx) ** 0.86, sx) * (W + 0.10), y + 0.03, zc + math.copysign(abs(ca) ** 0.84, ca) * hd)); return q, unit(q - cen + V(0, 20, 0))
    for i in range(330):     # (NOTES 612) thin and shaggy, every which way: thick leaves read as a wreath of laurel
        t = RR.random() ** 0.8 * 0.95; a = RR.random() * TAU; q, n = on(a, t); L = RR.uniform(13, 25) * (1.35 if t < 0.15 else 1.0) * (1.45 if RR.random() < 0.10 else 1.0); out = unit(V(n[0], 0, n[2])); fall = (0.9 - t) * 0.9; d1 = unit(n + V(0, 0.5, 0) + V(RR.uniform(-0.55, 0.55), 0, RR.uniform(-0.55, 0.55))); d2 = unit(d1 * (1 - fall * 0.55) + out * fall * 0.9 - V(0, fall * 0.8, 0) + V(RR.uniform(-0.3, 0.3), 0, RR.uniform(-0.3, 0.3))); M.clump([q - n * 3, q + d1 * L * 0.5, q + d1 * L * 0.5 + d2 * L * 0.62], RR.uniform(4.2, 7.4), 3, 'Head', GRASS[RR.randrange(4)] if RR.random() > 0.12 else DRYG, up=tuple(out), mat=LEAF, tag='b:Tail', st=3, lit=0.45)
    for i in range(54):      # a fringe over the brow and down the sides, and roots that hang out of the earth
        a = -2.3 + 4.6 * (i + RR.uniform(-0.45, 0.45)) / 53; q, n = on(a, RR.uniform(0.0, 0.07)); out = unit(V(n[0], 0, n[2])); L = RR.uniform(16, 36) * (0.95 if abs(a) < 0.9 else 1.45); s_ = RR.uniform(-0.55, 0.55); tn = unit(cross(V(0, 1, 0), out)); M.clump([q + V(0, 4, 0) - out * 2, q + out * 5 + V(0, -L * 0.40, 0) + tn * s_ * L * 0.4, q + out * 3 + V(0, -L, 0) + tn * s_ * L], RR.uniform(4.6, 8.0), 3, 'Head', GRASS[RR.randrange(4)] if RR.random() > 0.15 else DRYG, up=tuple(out), mat=LEAF, tag='b:Tail', st=4, lit=0.45)
    for i in range(18):
        a = 0.9 + 4.5 * (i + RR.uniform(-0.3, 0.3)) / 17; q, n = on(a, 0.0); out = unit(V(n[0], 0, n[2])); L = RR.uniform(22, 50); tn = unit(cross(V(0, 1, 0), out)); k = RR.uniform(-0.5, 0.5); q = q - V(0, 11, 0); M.strand([q - out * 4, q + V(0, -L * 0.35, 0) + tn * k * 9, q + V(0, -L * 0.7, 0) - tn * k * 7 - out * 3, q + V(0, -L, 0) + tn * k * 10 - out * 4], [(2.0, 1.8), (1.6, 1.4), (1.1, 1.0), (0.4, 0.4)], 'Head', lambda q, n, t: mixc(EARTH_, hexc(0x8a6a48), 0.5), sec=ngon(5), n=7, mat=ROOT, bev=0, tag='b:Tail', rigid=True, ends=('open', 'point'), lit=0.3)
    for i in range(13):
        a = RR.uniform(-1.6, 1.6) + (0 if i < 9 else math.pi); t = RR.uniform(0.12, 0.85); q, n = on(a, t); q = q + n * RR.uniform(8, 13); x = flat(V(1, 0.1, 0), n); y = cross(n, x); rr_ = RR.uniform(4.6, 6.4); nb = 7
        for j in range(nb): b = j / nb * TAU; e = x * math.cos(b) + y * math.sin(b); s_ = cross(n, e); M.shard([q + e * rr_ * 0.25 - s_ * rr_ * 0.10, q + e * rr_ * 0.80 - s_ * rr_ * 0.30, q + e * rr_ * 1.12, q + e * rr_ * 0.80 + s_ * rr_ * 0.30, q + e * rr_ * 0.25 + s_ * rr_ * 0.10], tuple(n), 0.8, 'Head', hexc(0xf6f2ea), mat=PETAL, tag='b:Tail', lit=0.6, bev=0)
        M.hull(q + n * 0.6, (rr_ * 0.34, rr_ * 0.34, rr_ * 0.22), 'Head', hexc(0xf0b830), axes=(x, y, n), k=10, bev=0, mat=PETAL, tag='b:Tail', lit=0.5)
    for (a, t, r_) in ((2.05, 0.30, 9.0), (2.30, 0.42, 6.4), (-1.55, 0.36, 7.6), (-2.6, 0.5, 8.4), (0.62, 0.30, 5.6)):
        q, n = on(a, t); up_ = unit(n * 0.5 + V(0, 1, 0)); H_ = r_ * 1.9; x = flat(V(1, 0.1, 0), up_); y = cross(up_, x); M.strand([q - n * 4, q + up_ * H_ * 0.5, q + up_ * H_], [(r_ * 0.34, r_ * 0.34), (r_ * 0.27, r_ * 0.27), (r_ * 0.25, r_ * 0.25)], 'Head', lambda q, n, t: hexc(0xe8dcc0), sec=ngon(7), n=4, mat=PETAL, bev=0, tag='b:Tail', rigid=True, lit=0.4)
        M.loft([[q + up_ * (H_ + r_ * h_) + (x * math.cos(j / 11 * TAU) + y * math.sin(j / 11 * TAU)) * r_ * w_ for j in range(11)] for w_, h_ in ((0.42, -0.10), (1.0, -0.16), (1.06, 0.06), (0.86, 0.42), (0.46, 0.66), (0.10, 0.73))], 'Head', lambda q, n, t=None: hexc(0xb8482e), hard=[0] * 11, mat=PETAL, bev=0.03, ends=('round', 'round'), rigid=True, tag='b:Tail')
    # ---- his brows go up and down: how much of a place goes with them
    by = EY + EH * 0.98
    def brow(q):
        x, y, z = (float(q[0]) - c[0]) / w, (float(q[1]) - c[1]) / h, (float(q[2]) - c[2]) / d; k = sstep(EY + 0.10, by - 0.06, y) * sstep(by + 0.44, by + 0.16, y) * sstep(0.30, 0.56, z); s_ = sstep(-0.07, 0.07, x); return {'Rag': k * s_, 'Cape': k * (1 - s_)}
    B0 = M.bone_of
    def bone_of(q, p_):
        if q.get('share'): return q['share'](V(p_))
        t = q['tag']
        if t in ('jaw', 'tooth_l'): return 'Jaw'
        if t.startswith('b:'): return t[2:]
        b = brow(p_); k = b['Rag'] + b['Cape']; return 'Head' if k < 0.004 else {'Head': 1 - k, **{a: v for a, v in b.items() if v > 0.003}}
    M.bone_of = bone_of; bf = M.boneof['Head']; M.boneof['Head'] = lambda p_, t: bf(p_, t)
    o = p(0, -0.22, -0.02); print('JOINTS', json.dumps({'hinge': [round(float(x), 1) for x in o], 'eyes': [[round(float(x), 1) for x in p(s * EX, EY, 0.56)] for s in (1, -1)], 'eyer': [round(EW * w, 1), round(EH * h, 1)], 'brows': [[round(float(x), 1) for x in p(s * EX, by, 0.80)] for s in (1, -1)], 'top': [round(float(x), 1) for x in p(0, 1.07, -0.12)], 'mouth': [round(float(x), 1) for x in p(0, -0.56, 0.96)], 'nape': [round(float(x), 1) for x in p(0, -0.34, -0.70)], 'chin': [round(float(x), 1) for x in G(0, -1.0, 0.86)]}))
    M.write('MarHead', 250, tris=(15000, 5200, 3000, 1000), vox=1.5, waist=10, reach=70, ground=4)

# ================================================================================================ an arm
# how long each bone is, as in marrow_hand.js, a tenth of it: thumb (root, middle, end), four fingers; how thick; where its root sits [to the thumb, up, ahead]; how it leans aside
FL = [(40, 31, 24), (44, 27.5, 19), (48.5, 30.5, 20.5), (45, 28.5, 19.5), (36, 21.5, 16.5)]; FR = (7.4, 6.5, 6.7, 6.3, 5.4); FA = [(17, -4, 12), (21.5, 0.6, 83), (7.2, 2.6, 86), (-7.2, 1.8, 80), (-20, -0.8, 71)]; FD = [(0.60, -0.16, 0.78), (0.13, 0, 1), (0.02, 0, 1), (-0.09, 0, 1), (-0.22, 0, 1)]
NMF = [('Tail', 'Prop', 'Rag'), ('ArmB1', 'ArmB2', 'ArmB3'), ('LegF1', 'LegF2', 'LegF3'), ('LegB1', 'LegB2', 'LegB3'), ('EarF', 'EarB', 'Cape')]; FORE, UPPER, OY = 262.0, 250.0, 70.0
PHX = [(0.00, 0.80, 0.74), (0.05, 1.28, 1.14), (0.13, 1.20, 1.02), (0.27, 0.82, 0.74), (0.50, 0.68, 0.62), (0.72, 0.74, 0.66), (0.86, 0.98, 0.88), (0.95, 1.10, 1.06), (1.0, 0.92, 0.92)]; TIPX = [(0.00, 0.80, 0.72), (0.06, 1.24, 1.06), (0.16, 1.06, 0.90), (0.38, 0.72, 0.62), (0.62, 0.64, 0.50), (0.82, 0.90, 0.48), (0.93, 0.96, 0.40), (1.0, 0.62, 0.28)]
def arm(S):
    M = Mar('mararm' + ('r' if S > 0 else 'l'), 150, grain=1.0, seed=41, skin=BONE_); M.pale = BONEL_; M.dark = BONED_; M.part('Body', (0, OY, 0)); M.part('Head', (0, OY, 20)); X = lambda x, y, z: V(S * x, y + OY, z); D_ = lambda x, y, z: unit(V(S * x, y, z)); col = old(M, 0.42, None, s=22); J = {}
    def bone(a, d, L, r, prof, tag, up=(0, 1, 0), twin=True, c=None, sec=None):
        a, d = V(a), unit(V(d)); up = flat(V(up), d); sd = unit(cross(up, d)); bow = lambda t: up * L * 0.03 * math.sin(math.pi * t); M.strand([a + d * L * t + bow(t) for t, _, _ in prof], [(r * x, r * y) for _, x, y in prof], 'Body', c or col, sec=sec or ngon(10, 90), n=len(prof) * 2 - 1, mat=BONE, up=tuple(up), ends=('round', 'round'), bev=0.05, tag=tag, lit=0.3)
        if twin: [M.hull(a + d * L * 0.955 + sd * s * r * 0.60 - up * r * 0.16, (r * 0.66, r * 0.98, r * 0.80), 'Body', c or col, axes=(sd, up, d), k=18, jit=0.03, mat=BONE, tag=tag, bev=0.04) for s in (-1, 1)]
        return a + d * L
    names = []
    # ---- thumb and fingers: three bones each, every one a shape of its own
    for i in range(5):
        a, d = X(*FA[i]), D_(*FD[i]); pj = []
        for j in range(3): tag = 'b:' + NMF[i][j]; names.append((tag, j)); pj.append([round(float(x), 2) for x in a]); e = bone(a, d, FL[i][j], FR[i] * (1.0, 0.87, 0.75)[j], TIPX if j == 2 else PHX, tag, twin=j < 2); a = e
        J[i] = {'at': pj, 'd': [round(float(x), 4) for x in d], 'L': FL[i], 'end': [round(float(x), 2) for x in a]}
    # ---- the hand: four long bones out of a handful of stones, one piece
    T = 'b:Hip'
    for i in range(1, 5):
        k = X(*FA[i]); b0 = X((11.5, 4.2, -3.4, -10.4)[i - 1], 1.5, 12); d = k - b0; L = float(np.linalg.norm(d)); bone(b0, d, L * 0.985, FR[i] * 1.06, PHX, T)
    for x, y, z, a, b, c_ in ((13, -1.0, 11, 7.0, 6.2, 7.2), (4.2, 1.4, 12, 6.6, 6.6, 8.0), (-4.6, 1.0, 11, 6.6, 6.4, 7.4), (-11.6, -1.2, 9, 6.4, 5.8, 6.6), (8.4, -0.4, 2, 8.0, 6.6, 6.4), (-1.0, 0.8, 1.2, 7.4, 7.0, 7.0), (-9.4, -0.6, 0.6, 6.4, 6.0, 6.2), (-6.0, -6.4, 5, 4.6, 4.4, 5.0), (7.0, -5.0, 7, 4.8, 4.2, 5.2)): M.hull(X(x, y, z), (a, b, c_), 'Body', col, k=18, jit=0.06, mat=BONE, tag=T, bev=0.05)
    M.sew('hand', (T,), tris=(2100, 760), soft=0.55, n=60)
    # ---- the forearm: two bones side by side, joined at the wrist and at the elbow
    LONG = [(0.0, 0.84, 0.80), (0.02, 1.30, 1.18), (0.06, 1.36, 1.16), (0.12, 1.0, 0.92), (0.24, 0.76, 0.74), (0.5, 0.70, 0.70), (0.76, 0.76, 0.74), (0.88, 0.98, 0.92), (0.95, 1.36, 1.20), (0.985, 1.30, 1.14), (1.0, 0.84, 0.80)]; T = 'b:ArmF2'; z0 = -7.0; zc = lambda q, n, t=None: col(V(q) + V(0, 0, 40), n)
    for x, r, bx, y in ((8.6, 11.4, 3.2, 0.0), (-9.6, 9.6, -3.4, 1.8)):
        a = X(x, y, z0); M.strand([a + V(S * bx * math.sin(math.pi * t), (2.0 if x > 0 else -2.0) * math.sin(math.pi * t), -FORE * t) for t, _, _ in LONG], [(r * u, r * v) for _, u, v in LONG], 'Body', zc, sec=ngon(11, 90), n=25, mat=BONE, up=(0, 1, 0), ends=('round', 'round'), bev=0.05, tag=T, lit=0.3)
    for z, rx, ry, rz in ((z0 - 3, 15, 8.0, 7), (z0 - FORE + 5, 15, 11, 10), (z0 - FORE - 7, 10, 9, 9)): M.hull(X(-0.6, 0.6, z), (rx, ry, rz), 'Body', zc, k=20, jit=0.05, mat=BONE, tag=T, bev=0.05)
    M.strand([X(-9, 1.5, z0 - FORE * 0.93), X(-9.4, 4.5, z0 - FORE - 4), X(-7, 6, z0 - FORE - 16)], [(9.5, 8.5), (9, 8.5), (5, 5)], 'Body', zc, sec=ngon(9), n=6, mat=BONE, up=(0, 1, 0), ends=('round', 'round'), bev=0.05, tag=T)
    M.sew('fore', (T,), tris=(1900, 640), soft=0.5, n=60)
    # ---- the upper arm, over it here
    T = 'b:ArmF1'; r = 14.5; o = X(0, 62, z0); HU = [(0.0, 0.90, 0.84), (0.02, 1.34, 1.04), (0.07, 1.42, 1.02), (0.14, 1.06, 0.86), (0.26, 0.78, 0.76), (0.5, 0.72, 0.72), (0.74, 0.80, 0.78), (0.87, 1.02, 0.96), (0.95, 1.30, 1.22), (1.0, 1.02, 0.98)]; M.strand([o + V(S * 3.4 * math.sin(math.pi * t), 2.4 * math.sin(math.pi * t), -UPPER * t) for t, _, _ in HU], [(r * u, r * v) for _, u, v in HU], 'Body', zc, sec=ngon(11, 90), n=23, mat=BONE, up=(0, 1, 0), ends=('round', 'round'), bev=0.05, tag=T, lit=0.3)
    for x, y, z, a, b, c_ in ((12, -1, -5, 8.5, 10, 9), (-12, -1, -5, 8.5, 9, 8.5), (S * 0 + 5, 6, -UPPER + 4, 15, 14, 13), (-13, 1, -UPPER + 15, 8, 8, 9)): M.hull(o + V(S * x, y, z), (a, b, c_), 'Body', zc, k=20, jit=0.05, mat=BONE, tag=T, bev=0.05)
    M.sew('upper', (T,), tris=(1500, 520), soft=0.5, n=60)
    for tag, j in names: M.sew(tag[2:], (tag,), tris=((420, 170) if j < 2 else (330, 140)), soft=0.45, n=40)
    print('JOINTS', json.dumps({'S': S, 'fingers': J, 'wrist': [round(float(x), 2) for x in X(0, 0, 0)], 'fore': [z0, FORE], 'upper': [[round(float(x), 2) for x in o], UPPER]})); M.write('MarArm' + ('R' if S > 0 else 'L'), 150, tris=(100, 50, 2600, 900), vox=0.72, waist=-500, reach=60, ground=-400)
if __name__ == '__main__':
    import json; w_ = sys.argv[1] if len(sys.argv) > 1 else ''
    if w_ in ('', 'head'): head()
    if w_ in ('', 'armR'): arm(1)
    if w_ in ('', 'armL'): arm(-1)
