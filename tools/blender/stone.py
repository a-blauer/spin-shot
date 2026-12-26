# (NOTES 501) What the old gnomes carved: a stone gnome out of parts, for the men of the King's Table, the kings along the walls and the two who play.
# Everything is laid with carve.py; x right, y up, z ahead. A frame (Fr) says where a head, a hand or a whole man stands, how big, and how it is turned.
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from carve import *

IVORY = [hexc(0xe2d6b8), hexc(0xd6c9a8), hexc(0xece2c8), hexc(0xcbbd9a)]; DEEP = hexc(0x7a6c54); GOLD = [hexc(0xd9a441), hexc(0xc48f35), hexc(0xe8bb5c)]; EYE = hexc(0x3a3128)
class Fr:
    def __init__(self, o=(0, 0, 0), k=1.0, yaw=0.0, pitch=0.0, roll=0.0):
        self.o, self.k = V(o), k; cy, sy, cp, sp, cr, sr = math.cos(yaw), math.sin(yaw), math.cos(pitch), math.sin(pitch), math.cos(roll), math.sin(roll)
        Y = np.array([[cy, 0, sy], [0, 1, 0], [-sy, 0, cy]]); X = np.array([[1, 0, 0], [0, cp, -sp], [0, sp, cp]]); Z = np.array([[cr, -sr, 0], [sr, cr, 0], [0, 0, 1]]); self.m = Y @ X @ Z
    def __call__(self, x, y, z): return self.o + self.m @ V(x, y, z) * self.k
    def d(self, x, y, z): return unit(self.m @ V(x, y, z))
    def L(self, pts): return [self(*p) for p in pts]
    def at(self, x, y, z, k=1.0, yaw=0.0, pitch=0.0, roll=0.0): f = Fr((0, 0, 0), 1, yaw, pitch, roll); g = Fr(); g.o = self(x, y, z); g.k = self.k * k; g.m = self.m @ f.m; return g

class Mason(Carve):
    def tone(self, L, i=None): return L[self.R.randrange(len(L)) if i is None else i % len(L)]
    def st(self, i=None): return self.tone(self.pal, i)
    pal = IVORY; bone = 'all'; mt = STONE
    # a nail's head
    def stud(self, p, n, r, col=None): self.lathe([(r, -r * 0.2), (r * 0.92, r * 0.3), (r * 0.5, r * 0.72), (0, r * 0.84)][::-1], p, self.bone, col if col is not None else self.tone(GOLD, 2), axis=n, ahead=(0.13, 1, 0.2), seg=6, mat=BRASS, tag='rivet')
    # ---- a ring of corners about the up axis of f: rad(a) -> (across, ahead) at each angle a (0 is ahead, to the right)
    def ringy(self, f, y, k, rx, rz, fold=0.0, ph=0.0, cx=0.0, cz=0.0):
        return [f(cx + math.sin(a) * rx * (1 + fold * (1 if j % 2 else -1)), y, cz + math.cos(a) * rz * (1 + fold * (1 if j % 2 else -1))) for j, a in ((j, ph + j / k * TAU) for j in range(k))]
    # the plinth a man stands on: two steps and a ring of brass let into it
    def plinth(self, f, r, h, seg=18, col=None):
        c = col if col is not None else self.st(1); k = f.k; self.lathe([(0, h * k), (r * 0.86 * k, h * k), (r * 0.9 * k, (h - 5) * k), (r * 0.9 * k, h * 0.74 * k), (r * 0.97 * k, h * 0.7 * k), (r * k, h * 0.62 * k), (r * k, 6 * k), (r * 0.975 * k, 0)], f(0, 0, 0), self.bone, c, axis=f.d(0, 1, 0), ahead=f.d(0, 0, 1), seg=seg, mat=self.mt, tag='plinth')
        self.lathe([(r * 1.0 * k, h * 0.47 * k), (r * 1.034 * k, h * 0.43 * k), (r * 1.034 * k, h * 0.23 * k), (r * 1.0 * k, h * 0.19 * k)], f(0, 0, 0), self.bone, self.tone(GOLD, 0), axis=f.d(0, 1, 0), ahead=f.d(0, 0, 1), seg=seg, mat=BRASS, tag='brass')
    # a robe: rings of corners that fall in folds. rows: (height, across, ahead, how deep the folds are[, how far ahead its middle stands])
    def robe(self, f, rows, k=20, ph=None, col=None, tag='robe', ends=('open', 'open')):
        ph = math.pi / k if ph is None else ph; R = self.R; j = [R.uniform(-0.25, 0.25) for _ in range(k)]
        cn = [[f(math.sin(ph + (i + j[i]) / k * TAU) * q[1] * (1 + q[3] * (1 if i % 2 else -1.0)), q[0], (q[4] if len(q) > 4 else 0) + math.cos(ph + (i + j[i]) / k * TAU) * q[2] * (1 + q[3] * (1 if i % 2 else -1.0))) for i in range(k)] for q in rows]
        return self.loft(cn, self.bone, col if col is not None else self.st(0), hard=[1] * k, C=[f(0, q[0], q[4] if len(q) > 4 else 0) for q in rows], mat=self.mt, bev=0.1, ends=ends, rigid=True, tag=tag, tone=lambda p, t: 0.9 + 0.14 * t)
    def bar(self, f, pts, r, col=None, mat=None, sec=None, n=None, ends=('open', 'open'), up=(0, 0, 1), close=False, tag='bar', bev=0.0, light=1.08): return self.strand(f.L(pts), [tuple(q * f.k for q in (x if isinstance(x, tuple) else (x, x))) for x in (r if isinstance(r, list) else [r] * len(pts))], self.bone, col if col is not None else self.st(), sec=sec or BLOCK, n=n or max(2, len(pts)), mat=mat or self.mt, up=f.d(*up), ends=ends, close=close, rigid=True, tag=tag, bev=bev, light=light)

    # ---------------------------------------------------------------- the head. f: its middle, 100 from there to the brow's edge; +z is where it looks
    # beard: how far down it falls; look: 0 stern, 1 surprised, 2 one brow up, 3 asleep; wide: how wide the beard is; braid: brass on its ends
    def head(self, f, beard=230, look=0, wide=1.0, braid=0, stache=1.0, over=0.0, locks=5, ears=True, layers=2):
        k = f.k; b = self.bone; S, D = self.st, DEEP
        sk = [[(-66, 58, 6), (-40, 66, 50), (0, 68, 62), (40, 66, 50), (66, 58, 6), (58, 58, -58), (0, 58, -80), (-58, 58, -58)], [(-74, 22, 10), (-50, 24, 60), (0, 26, 72), (50, 24, 60), (74, 22, 10), (64, 22, -62), (0, 22, -86), (-64, 22, -62)], [(-78, -14, 14), (-56, -14, 66), (0, -12, 76), (56, -14, 66), (78, -14, 14), (66, -14, -60), (0, -14, -84), (-66, -14, -60)], [(-66, -56, 12), (-46, -58, 58), (0, -60, 70), (46, -58, 58), (66, -56, 12), (56, -56, -50), (0, -56, -70), (-56, -56, -50)]]
        self.loft([f.L(r) for r in sk], b, S(0), hard=[1, 1, 0, 1, 1, 0, 0, 0], C=[f(0, y, 0) for y in (58, 22, -14, -58)], mat=self.mt, bev=0.14, rigid=True, tag='skull')
        # cheeks: high, round and flat-topped, pushed up by the moustache
        for e in (-1, 1): self.hull(f(e * 47, -22, 60), (30 * k, 22 * k, 24 * k), b, S(2), axes=(f.d(1, 0, -0.55 * e), f.d(0.2 * e, 1, 0.2), f.d(0.55 * e, 0, 1)), k=14, mat=self.mt, tag='cheek', jit=0.06, bev=0.13)
        # the eyes: a dark hollow, an almond of stone standing in it with a drilled pupil, two lids
        for e in (-1, 1):
            o = {0: 0.86, 1: 1.2, 2: 1.15 if e > 0 else 0.8, 3: 0.18}[look]; g = f.at(e * 33, 13, 68, 1.0, e * 0.34)
            self.shard(g.L([(-27, 0, -3), (-14, 15 * o + 3, 1), (4, 17 * o + 3, 2), (20, 11 * o + 2, 0), (28, -2, -5), (16, -13 * o - 2, -1), (-4, -15 * o - 2, 1), (-18, -11 * o - 2, -1)]), g.d(0, 0, 1), 9 * k, b, D, mat=self.mt, tag='eye', bev=1.0 * k)
            if look != 3:
                self.shard(g.L([(-21, 0, 1), (-11, 11 * o, 5), (3, 13 * o, 7), (15, 8 * o, 5), (21, -1, 0), (12, -9 * o, 4), (-3, -11 * o, 6), (-14, -8 * o, 4)]), g.d(0, 0, 1), 8 * k, b, S(2), dome=5 * k, mat=self.mt, tag='eye', bev=1.4 * k)
                self.shard(g.L([(math.cos(a) * 6.4 - e * 1.5, math.sin(a) * 6.8, 11) for a in (j / 8 * TAU for j in range(8))]), g.d(0, 0, 1), 3 * k, b, EYE, mat=PLAIN, tag='eye', bev=0.4 * k)
            self.bar(g, [(-29, -2, 1), (-15, 15 * o + 1, 7), (4, 18 * o + 1, 9), (20, 12 * o + 1, 6), (30, -3, -2)], [(4, 4), (7, 7), (8, 8), (7, 7), (4, 4)], S(0), sec=KEEL, n=6, up=(0, 0.3, 1), tag='lid')
            self.bar(g, [(-26, -4, 1), (-13, -13 * o - 2, 6), (4, -15 * o - 2, 7), (18, -10 * o - 2, 4), (28, -4, -2)], [(3, 3), (6, 5), (7, 6), (6, 5), (3, 3)], S(1), sec=KEEL, n=6, up=(0, -0.3, 1), tag='lid')
            # the brow: a ledge over it, drawn down to the nose
            up = {0: (0, 9), 1: (17, 22), 2: ((19, 24) if e > 0 else (-2, 6)), 3: (6, 8)}[look]; q = [(e * 7, 29 + up[0] * 0.6, 80), (e * 26, 37 + up[0], 84), (e * 48, 42 + up[1], 72), (e * 70, 32 + up[1] * 0.7, 42)]
            self.lock(f.L(q), [26 * k, 33 * k, 31 * k, 18 * k], 17 * k, b, S(2), up=f.d(0, 0.25, 1), ridges=3, st=6, mat=self.mt, prof=lambda t: 1.0 - 0.45 * max(0, t - 0.6) / 0.4, tag='brow', bow=0.3)
        # the nose: long, broad and round at the end, cut in planes
        nr = [(34, 9, 78, 13, 9), (16, 12, 86, 15, 15), (-4, 18, 96, 22, 24), (-22, 27, 103, 30, 33), (-37, 28, 101, 28, 30), (-48, 17, 90, 17, 15)]
        self.loft([[f(-w, y - h * 0.2, z - h * 0.8), f(-w * 0.86, y + h * 0.36, z), f(-w * 0.34, y + h * 0.62, z + h * 0.52), f(w * 0.34, y + h * 0.62, z + h * 0.52), f(w * 0.86, y + h * 0.36, z), f(w, y - h * 0.2, z - h * 0.8)] for y, _, z, w, h in nr], b, S(2), hard=[0, 1, 1, 1, 1, 0], C=[f(0, y - h * 0.4, z - h) for y, _, z, w, h in nr], closed=False, ends=('open', 'point'), mat=self.mt, bev=0.16, rigid=True, tag='nose')
        for e in (-1, 1): self.hull(f(e * 25, -32, 86), (13 * k, 13 * k, 17 * k), b, S(2), axes=(f.d(1, 0, -0.4 * e), f.d(0, 1, 0), f.d(0.4 * e, 0, 1)), k=11, mat=self.mt, tag='nose', jit=0.07, bev=0.14)
        if ears:
            for e in (-1, 1):
                g = f.at(e * 74, 4, -6, 1.0, e * 0.5); self.shard(g.L([(0, -30, 0), (e * 26, -20, -4), (e * 52, 6, -14), (e * 74, 40, -26), (e * 40, 32, -10), (e * 12, 26, 0), (-e * 4, 0, 2)]), g.d(e * 0.18, 0.1, 1), 13 * k, b, S(0), ridge=g.L([(e * 20, -4, 5), (e * 42, 16, -4)]), mat=self.mt, tag='ear', back=True, bev=3 * k)
                self.shard(g.L([(e * 8, -16, 4), (e * 26, -10, 1), (e * 46, 12, -7), (e * 30, 14, -1), (e * 12, 10, 4)]), g.d(e * 0.18, 0.1, 1), 4 * k, b, mixc(self.st(1), DEEP, 0.5), mat=self.mt, tag='ear', bev=1.2 * k)
        # the beard: locks from the cheeks and the chin, an under row and an upper, each to a point of its own (or into a ring of brass)
        if beard:
            for ly in range(layers):
                n = locks + (1 if ly == 0 else 0)
                for i in range(n):
                    u = (i - (n - 1) / 2) / max(1, (n - 1) / 2); L = beard * (1.0 - 0.36 * abs(u) ** 1.5 - (0.0 if ly == 0 else 0.13) + 0.05 * (self.R.random() - 0.5)); x0 = u * 58; x1 = u * 74 * wide; y0 = -44 + 26 * abs(u) ** 1.4; z0 = 66 - 40 * abs(u) ** 1.8 + 8 * ly
                    z1 = 84 + over * 0.55 - 24 * abs(u) ** 1.6 + 13 * ly; z2 = 72 + over - 20 * abs(u) + 12 * ly; q = f.L([(x0, y0, z0), (lerp(x0, x1, 0.55), y0 - L * 0.3, z1), (x1 + 6 * math.sin(i * 2.1), y0 - L * 0.66, lerp(z1, z2, 0.7)), (x1 * 0.8 + 9 * math.sin(i * 1.7 + ly), y0 - L, z2)])
                    w = 58 * (0.86 + 0.24 * wide) * (0.86 + 0.2 * self.R.random()) * 5 / locks
                    self.lock(q, [w * 0.8 * k, w * 1.12 * k, w * k, w * 0.55 * k], 27 * k, b, S(i + ly), up=f.d(u * 0.55, 0.12, 1), ridges=4 if ly else 3, st=8, mat=self.mt, groove=0.5, tag='beard', dark=0.6, prof=(lambda t: 0.86 + 0.2 * math.sin(min(1, t / 0.5) * math.pi / 2) - 0.5 * max(0, (t - 0.8) / 0.2)) if braid else None)
                    if braid and (ly or i in (0, n - 1)): c = q[3]; self.lathe([(6 * k, 13 * k), (17 * k, 12 * k), (20 * k, 7 * k), (20 * k, -7 * k), (17 * k, -12 * k), (6 * k, -13 * k)], c + f.d(0, 1, 0) * 4 * k, b, self.tone(GOLD, 0), axis=f.d(0.0, 1, 0.1), ahead=f.d(0, 0, 1), seg=9, sz=0.86, mat=BRASS, tag='brass')
        # the moustache: two thick horns of it from under the nose, out over the cheeks, curled up at the ends
        if stache:
            for e in (-1, 1): self.lock(f.L([(e * 5, -45, 96), (e * 34, -58, 98), (e * 72 * stache, -66, 76), (e * 104 * stache, -44, 54), (e * 112 * stache, -20, 48)]), [24 * k, 42 * k, 38 * k, 22 * k, 10 * k], 23 * k, b, S(2), up=f.d(e * 0.25, 0.35, 1), ridges=3, st=9, mat=self.mt, groove=0.5, tag='stache', dark=0.62)

    # ---------------------------------------------------------------- what is on it
    # a helmet the shape of a gnome's hat: a band of brass, panels with a ridge between each two, the top bent over
    def hat(self, f, h=170, lean=0.3, k=10, crown=0, band=True, side=0.0, up=24):
        f = f.at(0, up, 0); s = f.k; b = self.bone; rows = [(26, 91, 0), (50, 84, 0), (50 + h * 0.28, 66, 0.10), (50 + h * 0.56, 45, 0.36), (50 + h * 0.8, 26, 0.74), (50 + h, 9, 1.25)]
        cn = []; C = []
        for y, r, q in rows: z = -lean * h * 0.42 * q; x = side * h * 0.3 * q; C.append(f(x, y, z - 6)); cn.append([f(x + math.sin(a) * r * (1.045 if j % 2 else 0.955), y - 0.35 * lean * q * math.cos(a) * r, z - 6 + math.cos(a) * r * (1.045 if j % 2 else 0.955)) for j, a in ((j, (j + 0.5) / (2 * k) * TAU) for j in range(2 * k))])
        self.loft(cn, b, self.st(1), hard=[1, 1] * k, C=C, mat=self.mt, bev=0.1, ends=('open', 'point'), rigid=True, tag='hat', tone=lambda p, t: 0.93 + 0.12 * t)
        if band:
            self.lathe([(80 * s, 34 * s), (97 * s, 31 * s), (101 * s, 24 * s), (101 * s, 5 * s), (97 * s, -2 * s), (78 * s, -4 * s)], f(0, 17, -4), b, self.tone(GOLD, 0), axis=f.d(0, 1, 0), ahead=f.d(0, 0, 1), seg=20, mat=BRASS, tag='brass')
            for j in range(8): a = (j + 0.5) / 8 * TAU; self.stud(f(math.sin(a) * 101, 31, math.cos(a) * 101 - 4), f.d(math.sin(a), 0, math.cos(a)), 9 * s)
        if crown:
            n = 9
            for j in range(n): a = j / n * TAU; g = f.at(math.sin(a) * 99, 44, math.cos(a) * 99 - 4, 1.0, a); t = 1.25 if j % 3 == 0 else 1.0; self.shard(g.L([(-26, -8, 0), (26, -8, 0), (25, 14, 1), (13, 26 * t, 4), (0, 58 * t, 9), (-13, 26 * t, 4), (-25, 14, 1)]), g.d(0, 0.1, 1), 11 * s, b, self.tone(GOLD, j % 3), ridge=g.L([(0, 4, 8), (0, 30 * t, 11)]), mat=BRASS, tag='crown', back=True, bev=3 * s); self.hull(g(0, 62 * t, 9), 9.5 * s, b, self.tone(GOLD, 2), k=10, mat=BRASS, tag='crown', jit=0.04)
        c = C[-1]; self.hull(c + f.d(side * 0.4, 0.5, -lean) * 6 * s, 13 * s, b, self.tone(GOLD, 2), k=12, mat=BRASS, tag='brass', jit=0.05)
    # a hand closed on something upright at the frame's middle (r thick): the palm is at -z of it when e is the side it comes from
    def fist(self, f, r=12, col=None):
        k = f.k; b = self.bone; c = col if col is not None else self.st(0)
        self.hull(f(0, 0, -r - 15), (31 * k, 36 * k, 21 * k), b, c, axes=(f.d(1, 0, 0), f.d(0, 1, 0), f.d(0, 0, 1)), k=16, mat=self.mt, tag='hand', jit=0.05, bev=0.12, sq=0.75)
        for i in range(4): y = 25 - i * 17; self.bar(f, [(24, y, -r - 10), (r + 16, y - 1, 2), (r * 0.5, y - 2, r + 13), (-r - 8, y - 3, r + 6)], [(9.5, 10), (10, 11), (10, 11), (8, 8)], self.st(i), sec=ngon(6), n=5, ends=('open', 'round'), up=(0, 1, 0), tag='finger')
        self.bar(f, [(-24, 18, -r - 8), (-r - 15, 30, 2), (-r * 0.2, 36, r + 12)], [(11, 11), (12, 12), (9, 9)], self.st(2), sec=ngon(6), n=4, ends=('open', 'round'), up=(0, 1, 0), tag='finger')
    # a sleeve: from the shoulder by the elbow to the wrist, wide at its mouth
    def sleeve(self, f, pts, r=(50, 46, 40, 47), col=None):
        i = self.bar(f, pts, [(q, q) for q in r], col if col is not None else self.st(0), sec=ngon(9, hard=[1, 1, 0]), n=len(pts) + 3, ends=('round', 'open'), tag='sleeve', bev=0.12); a, z = f(*pts[-2]), f(*pts[-1]); d = unit(z - a)
        self.lathe([((r[-1] - 14) * f.k, 14 * f.k), ((r[-1] + 5) * f.k, 12 * f.k), ((r[-1] + 7) * f.k, 4 * f.k), ((r[-1] + 7) * f.k, -10 * f.k), ((r[-1] - 2) * f.k, -14 * f.k)], z - d * 4 * f.k, self.bone, self.tone(GOLD, 1), axis=d, ahead=f.d(0, 0, 1), seg=12, mat=BRASS, tag='brass'); return i
    def belt(self, f, y, rx, rz, h=26, cz=0.0):
        k = f.k; self.lathe([((rz - 6) * k, h / 2 * k), ((rz + 7) * k, h / 2 * k), ((rz + 10) * k, (h / 2 - 4) * k), ((rz + 10) * k, (4 - h / 2) * k), ((rz + 7) * k, -h / 2 * k), ((rz - 6) * k, -h / 2 * k)], f(0, y, cz), self.bone, mixc(self.st(3), DEEP, 0.35), axis=f.d(0, 1, 0), ahead=f.d(0, 0, 1), sx=rx / rz, seg=20, mat=self.mt, tag='belt')
    def buckle(self, f, s=1.0):
        g = f.at(0, 0, 0, s); k = g.k; self.shard(g.L([(-34, -25, 0), (34, -25, 0), (38, 0, 0), (34, 25, 0), (-34, 25, 0), (-38, 0, 0)]), g.d(0, 0, 1), 12 * k, self.bone, self.tone(GOLD, 0), dome=4 * k, mat=BRASS, tag='brass', bev=5 * k); self.shard(g.L([(-18, -12, 5), (18, -12, 5), (18, 12, 5), (-18, 12, 5)]), g.d(0, 0, 1), 6 * k, self.bone, mixc(GOLD[1], DEEP, 0.45), mat=BRASS, tag='brass', bev=2 * k)
