# (NOTES 507) The Gilded King of the dragon's hoard: python3 beh_gilt.py OUTDIR
# He came to rob her and turned to gold, from his crown to his boots, and he has cracked at every joint since: what holds him together is mould. Stiff parts, one bone to
# each; the pieces of gold that come off him as he is hurt are bones of their own (pl0 to pl13), and under each of them there is nothing of him left but the Blight.
# x right, y up, z ahead; his feet at 0, the ball on his crown at 212.
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import stone; from stone import *
import hold_men; from hold_men import only

OUT = sys.argv[1] if len(sys.argv) > 1 else '.'
H = hexc
ROBE = [H(0xcf8a2c), H(0xbd7a24), H(0xdc9a3a)]; ERM = [H(0xffe8ae), H(0xf6da94), H(0xfff2ca), H(0xefcf84)]; FLESH = [H(0xf0b84a), H(0xe6a93c), H(0xfac864)]; ROSE = [H(0xe58c44), H(0xd87c3a)]; BEARD = [H(0xffd67c), H(0xf6c562), H(0xffe298), H(0xedb852)]; CROWN = [H(0xffc93e), H(0xf0b22e), H(0xffda62)]
BRZ = [H(0x8c5422), H(0x764419), H(0x9e6432)]; INK = H(0x3a2010); BOLE = [H(0x7c3020), H(0x6a271a), H(0x8c3c28)]; BLUEM = [H(0x7fa2b2), H(0x9cb9c2), H(0x5c8294)]; CREAM = [H(0xe8e4cc), H(0xd8d4b8)]; RUBY = [H(0xd42a38), H(0xb01c2c), H(0xee4a52)]; EMER = [H(0x22a468), H(0x187e50)]; SAPH = [H(0x2e66dc), H(0x2450b8)]
stone.GOLD[:] = [H(0xf0b43a), H(0xd89a2c), H(0xffce5c)]; stone.DEEP[:] = H(0x4a2814); stone.EYE[:] = H(0x1c1008)
PL = 14; BONES = ['hips', 'chest', 'head', 'hat', 'upa', 'loa', 'upb', 'lob', 'tha', 'sha', 'fta', 'thb', 'shb', 'ftb', 'mal', 'stool', 'sprout'] + ['pl%d' % i for i in range(PL)]

class Gilded(Mason):
    pal = ERM; mt = GILT
    skin = {'skull': FLESH, 'cheek': ROSE, 'nose': FLESH, 'ear': FLESH, 'lid': FLESH, 'hand': FLESH, 'finger': FLESH}
    def piece(self, P, N, T, F, col, mat, bone, *a, **k):
        t = k.get('tag', '')
        if t in getattr(self, 'skip', ()): return len(self.P)
        if getattr(self, 'loose', None) and t in ('eye', 'lid') and sum(float(p[0]) for p in P) > 0: bone = self.loose
        if t in self.skin and not getattr(self, 'raw', False): self.q = getattr(self, 'q', 0) + 1; L = self.skin[t]; col = L[self.q % len(L)]
        return super().piece(P, N, T, F, col, mat, bone, *a, **k)
    # a piece of glaze lying on S round p, r across: it follows what it lies on, has an edge, and bare clay on its back
    def glaze(self, S, p, r, bone, col, off=0.5, T=1.9, k=11, long=None):
        c, n = S.near(V(p)); r = (r, r) if isinstance(r, (int, float)) else r; x = flat(V(long) if long is not None else V(0.31, 0.2, 0.93), n); z = cross(n, x); g = self.grain; a0 = self.R.uniform(0, TAU); w = [self.R.uniform(0.76, 1.16) for _ in range(k)]; M_ = 3
        at = lambda j, f: S.near(c + (x * math.cos(a0 + j / k * TAU) * r[0] + z * math.sin(a0 + j / k * TAU) * r[1]) * w[j % k] * f); UV = lambda j, f, e=0: (math.cos(a0 + j / k * TAU) * r[0] * w[j % k] * f / g, math.sin(a0 + j / k * TAU) * r[1] * w[j % k] * f / g, e)
        P, N, U, F = [c + n * (off + T)], [n], [(0, 0, 0)], []
        for m in range(1, M_ + 1):
            f = (0.45, 0.8, 0.97)[m - 1]
            for j in range(k): q, u = at(j, f); P.append(q + u * (off + T)); N.append(u); U.append(UV(j, f, 1 if m == M_ else 0))
        for j in range(k): F.append((0, 1 + j, 1 + (j + 1) % k))
        for m in range(M_ - 1):
            o = 1 + m * k
            for j in range(k): j2 = (j + 1) % k; F += [(o + j, o + k + j, o + k + j2), (o + j, o + k + j2, o + j2)]
        i0 = self.piece(P, N, U, self._out(P, N, F), col, GILT, bone, tag='glaze', at=c)
        # the edge of it, clay in section, and the back
        P2, N2, U2, F2 = [], [], [], []
        for j in range(k):
            q, u = at(j, 0.97); q1, u1 = at(j, 1.03); d = unit(q1 - q) if np.linalg.norm(q1 - q) > 1e-6 else u; P2 += [q + u * (off + T), q1 + u1 * (off + T * 0.5), q1 + u1 * off]; N2 += [unit(d + u * 0.5), d, unit(d - u * 0.3)]; U2 += [UV(j, 0.97, 1), UV(j, 1.0, 1), UV(j, 1.03, 0)]
        for j in range(k):
            a, b = j * 3, (j + 1) % k * 3; F2 += [(a, a + 1, b + 1), (a, b + 1, b), (a + 1, a + 2, b + 2), (a + 1, b + 2, b + 1)]
        self.piece(P2, N2, U2, self._out(P2, N2, F2), BOLE[0], STONE, bone, tag='edge', at=c); P3, N3, U3 = [c + n * off], [-n], [(0, 0, 0)]
        for j in range(k): q, u = at(j, 1.03); P3.append(q + u * off); N3.append(-u); U3.append(UV(j, 1.0))
        self.piece(P3, N3, U3, self._out(P3, N3, [(0, 1 + j, 1 + (j + 1) % k) for j in range(k)]), BOLE[1], STONE, bone, tag='back', at=c); return c, n
    # a broken rim: teeth of glazed clay round an open end. y: where, up: which way they point
    def jags(self, f, y, rx, rz, n, h, up, bone, col, cz=0.0, T=2.6):
        for j in range(n):
            a = (j + 0.5) / n * TAU; w = math.pi * (rx + rz) / 2 / n * 1.08; hh = h * (0.45 + 0.75 * self.R.random()); g = f.at(math.sin(a) * rx, y, cz + math.cos(a) * rz, 1.0, math.atan2(math.sin(a) / rx, math.cos(a) / rz)); s = 1 if up > 0 else -1
            self.shard(g.L([(-w, -s * 2, 0), (w, -s * 2, 0), (w * 0.75, s * hh * 0.5, 0), (w * (self.R.random() - 0.5), s * hh, -0.4), (-w * 0.8, s * hh * 0.42, 0)][::1 if s > 0 else -1]), g.d(0, 0, 1), T, bone, col[j % len(col)], mat=GILT, tag='jag', bev=0.5, back=True)
    # what holds him together: a ball of blue mould with cream stalks out of it
    def mould(self, c, r, bone, n=9, stalk=8.0, out=None):
        self.raw = True; r = (r, r, r) if isinstance(r, (int, float)) else r; self.hull(c, r, bone, BLUEM[0], k=22, mat=MOSS, tag='mould', jit=0.14, bev=0.10)
        for i in range(n):
            y = 1 - 2 * (i + 0.5) / n; a = i * 2.4; q = math.sqrt(1 - y * y); d = V(math.cos(a) * q, y * 0.9 + 0.15, math.sin(a) * q)
            if out is not None: d = unit(d + V(out) * 0.9)
            p = V(c) + d * V(r) * 0.9; l = stalk * (0.6 + 0.8 * self.R.random()); e = p + unit(d + V(0, 0.35, 0)) * l; self.strand([tuple(p), tuple((p + e) / 2 + V(0, 0.4, 0)), tuple(e)], [(0.75, 0.75), (0.6, 0.6), (0.5, 0.5)], bone, CREAM[i % 2], sec=ngon(5), n=3, mat=PLAIN, tag='stalk'); self.hull(e, 1.7 * (0.8 + 0.5 * self.R.random()), bone, BLUEM[2], k=8, mat=PLAIN, tag='cap', jit=0.05)
        self.raw = False

def face(M, g):
    k = g.k; b = 'head'; M.bone = b; M.skip = ('brow', 'nose'); M.loose = 'pl5'; M.head(g, beard=0, look=1, stache=0, ears=True); M.skip = (); M.loose = None
    # brows like two caterpillars; a nose like a new potato
    for e in (-1, 1): M.lock(g.L([(e * 9, 27, 82), (e * 26, 39, 88), (e * 48, 40, 77), (e * 70, 26, 48)]), [16 * k, 22 * k, 21 * k, 10 * k], 13 * k, b, BEARD[1 if e > 0 else 2], up=g.d(0, 0.25, 1), ridges=3, st=6, mat=GILT, tag='beard', bow=0.3)
    M.raw = True; M.loft([[g(-w, y, z - w), g(-w * 0.55, y + 2, z), g(w * 0.55, y + 2, z), g(w, y, z - w)] for y, z, w in ((26, 78, 9), (10, 84, 11), (-6, 92, 14))], b, FLESH[1], hard=[0, 1, 1, 0], C=[g(0, y, 60) for y in (26, 10, -6)], closed=False, mat=GILT, bev=0.15, rigid=True, tag='nose')
    M.hull(g(0, -21, 100), (25 * k, 22 * k, 24 * k), b, mixc(FLESH[0], ROSE[0], 0.45), k=34, mat=GILT, tag='nose', jit=0.03, bev=0.13); [M.hull(g(e * 21, -27, 88), (13 * k, 12 * k, 15 * k), b, FLESH[1], k=16, mat=GILT, tag='nose', jit=0.03, bev=0.13) for e in (-1, 1)]
    # behind the eye that comes off: a hole, and what lives in there
    q = g.at(33, 13, 58, 1.0, 0.34); M.shard(q.L([(math.sin(a) * 25, math.cos(a) * 21, 2) for a in (j / 10 * TAU for j in range(10))]), q.d(0, 0, 1), 3 * k, b, H(0x2a1510), mat=PLAIN, tag='hole', bev=0.5 * k); M.raw = False; M.mould(q(0, 0, -7), (15 * k, 13 * k, 6 * k), b, n=6, stalk=3.0, out=tuple(q.d(0, 0.2, 1)))
    # he grins. He got what he came for
    lip = lambda u, d: (u * 50, -57 - d * (1 - 0.75 * u * u) + 15 * u * u, 90 - 25 * u * u); U = [-1 + i / 6 for i in range(13)]; M.raw = True
    M.shard(g.L([lip(u, 2) for u in U] + [lip(u, 31) for u in U[::-1][1:-1]]), g.d(0, -0.12, 1), 6 * k, b, H(0x34160c), dome=-3 * k, mat=PLAIN, tag='mouth', bev=0.6 * k)
    for i in range(8): u = (i - 3.5) / 4.4; u1, u2 = u - 0.105, u + 0.105; M.shard([tuple(V(*g(*lip(u1, 3))) + g.d(0, 0, 1) * 2.2 * k), tuple(V(*g(*lip(u2, 3))) + g.d(0, 0, 1) * 2.2 * k), tuple(V(*g(*lip(u2, 13))) + g.d(0, 0, 1) * 2.6 * k), tuple(V(*g(*lip(u1, 13))) + g.d(0, 0, 1) * 2.6 * k)], g.d(0.2 * u, 0, 1), 4 * k, b, ERM[2], mat=GILT, tag='tooth', bev=0.7 * k)
    M.bar(g, [lip(u, 33) for u in (-1.06, -0.7, -0.3, 0, 0.3, 0.7, 1.06)], [(4 * 1, 4), (6, 6), (8, 8), (8, 8), (8, 8), (6, 6), (4, 4)], ROSE[1], sec=ngon(7), n=12, up=(0, 0, 1), tag='lip', ends=('round', 'round')); M.raw = False
    for e in (-1, 1): M.hull(g(e * 53, -38, 72), (10 * k, 8 * k, 6 * k), b, ROSE[0], k=9, mat=GILT, tag='dimple', jit=0.04)
    # a moustache that has been waxed up, out of the way of it
    for e in (-1, 1): M.lock(g.L([(e * 4, -39, 100), (e * 30, -47, 103), (e * 62, -40, 86), (e * 88, -14, 66), (e * 84, 6, 62)]), [17 * k, 25 * k, 22 * k, 13 * k, 6 * k], 15 * k, b, BEARD[2 if e > 0 else 0], up=g.d(e * 0.2, 0.3, 1), ridges=3, st=9, mat=GILT, tag='beard', groove=0.35)
    # the beard, in two rows, from ear to ear under the mouth
    for ly in range(2):
        n = 8 if ly == 0 else 7
        for i in range(n):
            u = (i - (n - 1) / 2) / ((n - 1) / 2); a = u * 1.42; L = (122 if ly == 0 else 100) * (1 - 0.40 * abs(u) ** 1.5) * (0.94 + 0.12 * M.R.random()); x0, y0, z0 = math.sin(a) * 66, -98 + 90 * abs(u) ** 1.7 + 6 * ly, 6 + math.cos(a) * 66 + 8 * ly; x1 = x0 * 1.04
            q = g.L([(x0, y0 + 10, z0 - 6), (x1, y0 - L * 0.28, z0 + 10), (x1 * 0.92, y0 - L * 0.64, z0 + 8), (x1 * 0.66 + 5 * math.sin(i * 2.1), y0 - L, z0 - 2)]); w = 40 if ly else 44
            M.lock(q, [w * 0.7 * k, w * k, w * 0.86 * k, w * 0.4 * k], 20 * k, b, BEARD[(i + ly) % 4], up=g.d(math.sin(a) * 0.7, 0.1, math.cos(a)), ridges=4, st=8, mat=GILT, groove=0.45, tag='beard', dark=0.62)
    # and behind, from under the hat
    for i in range(9): a = math.pi + (i - 4) * 0.36; x, z = math.sin(a), math.cos(a); M.lock(g.L([(x * 66, 16, z * 74 - 6), (x * 76, -14, z * 84 - 8), (x * 78, -48, z * 84 - 8), (x * 70, -78, z * 74 - 6)]), [22 * k, 33 * k, 31 * k, 14 * k], 13 * k, b, BEARD[i % 4], up=g.d(x, 0.1, z), ridges=3, st=6, mat=GILT, tag='beard', groove=0.42)

def crownof(M, g):
    g = g.at(0, 13, 0); k = g.k; b = 'hat'; M.bone = b; M.raw = True; ring = lambda a, r, y: g(math.sin(a) * r, y, -4 + math.cos(a) * r)
    M.lathe([(84 * k, 8 * k), (97 * k, 9 * k), (103 * k, 15 * k), (103 * k, 23 * k), (97 * k, 28 * k), (95 * k, 30 * k), (95 * k, 54 * k), (99 * k, 57 * k), (103 * k, 63 * k), (99 * k, 69 * k), (86 * k, 70 * k)][::-1], g(0, 0, -4), b, CROWN[0], axis=g.d(0, 1, 0), ahead=g.d(0, 0, 1), seg=32, mat=GILT, tag='band')
    # the cap in it, puffed; and the band set with stones
    M.lathe([(0, 150 * k), (34 * k, 144 * k), (68 * k, 122 * k), (86 * k, 92 * k), (88 * k, 62 * k)], g(0, 0, -4), b, ROBE[1], axis=g.d(0, 1, 0), ahead=g.d(0, 0, 1), seg=20, mat=GILT, tag='cap', wav=0.05)
    for i in range(12):
        a = i / 12 * TAU; q = g.at(math.sin(a) * 97, 42, -4 + math.cos(a) * 97, 1.0, a); big = i % 2 == 0; col = [RUBY, EMER, SAPH][(i // 2) % 3][0] if big else ERM[2]; M.hull(q(0, 0, 2), ((12 if big else 7.5) * k, (11 if big else 7.5) * k, (6 if big else 6) * k), b, col, k=14 if big else 12, mat=JEWEL if big else GILT, tag='gem', jit=0.03, bev=0.2)
    # eight leaves of it, four tall and four small, a ball on each
    for i in range(8):
        a = i / 8 * TAU; tall = i % 2 == 0; q = g.at(math.sin(a) * 98, 66, -4 + math.cos(a) * 98, 1.0, a, -0.10); h = 64 if tall else 40; w = 24 if tall else 17
        M.shard(q.L([(-w, -4, 0), (w, -4, 0), (w * 1.02, h * 0.16, 0), (w * 0.52, h * 0.36, 0), (w * 1.10, h * 0.60, 1), (w * 0.50, h * 0.86, 2), (0, h, 3), (-w * 0.50, h * 0.86, 2), (-w * 1.10, h * 0.60, 1), (-w * 0.52, h * 0.36, 0), (-w * 1.02, h * 0.16, 0)]), q.d(0, 0, 1), 9 * k, b, CROWN[i % 3], mat=GILT, tag='leaf', bev=2.6 * k, back=True, dome=3 * k); M.hull(q(0, h + 7, 2), 8.5 * k, b, CROWN[2], k=14, mat=GILT, tag='ball', jit=0.03)
        if tall: M.hull(q(0, h * 0.52, 7), (7 * k, 8 * k, 4 * k), b, [RUBY, SAPH][i // 2 % 2][0], k=12, mat=JEWEL, tag='gem', jit=0.03, bev=0.2)
    # two hoops over the top, with pearls along them; the ball and the cross
    for i in range(2):
        a = i / 2 * math.pi; S = [(math.sin(a) * r, y, -4 + math.cos(a) * r) for r, y in ((-97, 66), (-101, 108), (-74, 148), (-34, 163), (0, 158), (34, 163), (74, 148), (101, 108), (97, 66))]; M.bar(g, S, (6.4 * k, 4.4 * k) if False else (6.4, 4.4), CROWN[1], sec=ngon(7), n=24, mat=GILT, up=tuple(g.d(math.cos(a), 0, -math.sin(a))), tag='hoop')
        for t in (0.12, 0.2, 0.28, 0.36, 0.64, 0.72, 0.8, 0.88): u = t * 8; m = int(u); f = u - m; p = [S[m][c] * (1 - f) + S[m + 1][c] * f for c in range(3)]; d = unit(V(p[0], p[1] - 70, p[2] + 4)); M.hull(V(g(*p)) + g.d(*d) * 6 * k, 5.4 * k, b, ERM[2], k=10, mat=GILT, tag='pearl', jit=0.03)
    M.hull(g(0, 176, -4), 18 * k, b, CROWN[2], k=24, mat=GILT, tag='orb', jit=0.02); M.bar(g, [(math.sin(a) * 18.6, 176, -4 + math.cos(a) * 18.6) for a in (i / 18 * TAU for i in range(18))], (1.6, 2.6), BRZ[0], sec=BLOCK, n=26, close=True, up=(0, 1, 0), mat=GILT, tag='hoop'); q = g.at(0, 194, -4); M.shard(q.L([(-4, 0, 0), (4, 0, 0), (3, 9, 0), (12, 8, 0), (12, 17, 0), (3, 16, 0), (4, 27, 0), (-4, 27, 0), (-3, 16, 0), (-12, 17, 0), (-12, 8, 0), (-3, 9, 0)]), q.d(0, 0, 1), 6 * k, b, CROWN[0], mat=GILT, tag='cross', bev=1.2 * k, back=True)
    M.raw = False; M.jags(g, 10, 88, 88, 13, 16, -1, b, [CROWN[1], ROBE[1]], cz=-5, T=4 * k)

def build():
    M = Gilded('gilt', BONES, grain=0.95, unit=100, seed=31); f = Fr(); R = M.R; first = []
    # ---- hips: the skirts of his coat, split behind
    M.bone = 'hips'; M.robe(f, [(39, 46, 41, 0.075), (43, 46, 41, 0.07), (52, 43.5, 38, 0.05), (62, 39.5, 34.5, 0.028), (71, 37, 32, 0.01)], k=17, col=ROBE[0], tag='coat'); M.shard(f.L([(math.sin(a) * 38, 46, math.cos(a) * 33) for a in (j / 16 * TAU for j in range(16))]), (0, -1, 0), 1, 'hips', stone.DEEP * 0.6, mat=PLAIN, tag='inside', bev=0.3)
    M.bar(f, [(math.sin(a) * 47.2, 41, math.cos(a) * 42.2) for a in (i / 34 * TAU for i in range(34))], (3.4, 5.2), ERM[0], mat=FUR, sec=ngon(8), n=68, close=True, up=(0, 1, 0), tag='hem'); [M.shard(f.at(math.sin(a) * 50.4, 42.5 - 1.6 * (i % 2), math.cos(a) * 45.4, 1, a).L([(-1.1, 2.4, 0), (1.1, 2.4, 0), (1.3, -0.4, 0.3), (0, -3.2, 0.1), (-1.3, -0.4, 0.3)]), f.d(math.sin(a), 0, math.cos(a)), 0.7, 'hips', INK, mat=PLAIN, tag='tail', bev=0.3) for i, a in ((i, (i + 0.5) / 15 * TAU) for i in range(15))]; M.jags(f, 71, 36.5, 31.5, 15, 5, 1, 'hips', ROBE); M.mould((0, 71, 0), (33.5, 7, 28.5), 'hips', n=13, stalk=6)
    # ---- the chest
    M.bone = 'chest'; M.robe(f, [(75, 38.5, 34, 0.0, 1.5), (82, 41.5, 38, 0.0, 3), (92, 41.5, 37.5, 0.0, 3), (101, 38.5, 32.5, 0.0, 2), (108, 31, 26, 0.0, 1), (113, 22, 19, 0.0, 1)], k=18, ph=0, col=ROBE[0], tag='coat', ends=('open', 'open')); M.jags(f, 75, 38, 33.5, 15, 5, -1, 'chest', ROBE, cz=1.5)
    M.lathe([(35.4, 4.4), (40.6, 4.4), (41.8, 3.2), (41.8, -3.2), (40.6, -4.4), (35.4, -4.4)], f(0, 82, 3), 'chest', BRZ[1], sx=1.04, seg=30, mat=GILT, tag='belt'); g = f.at(0, 82, 42, 0.27); M.buckle(g)
    M.raw = True; M.bar(f, [(0, 86, 41.6), (0, 92, 41.2), (0, 99, 38.4)], (6.4, 1.4), ERM[1], mat=FUR, sec=BLOCK, n=6, up=(0, 0, 1), tag='placket')
    # the collar, white fur over both his shoulders; the chain on it, and the stone that hangs from that
    M.robe(f, [(95, 53, 41.5, 0.035, 1), (99, 54, 42, 0.03, 1), (105, 48, 37.5, 0.02, 1), (111, 35, 29.5, 0.01, 1), (115, 24, 21, 0.0, 1)], k=22, ph=0, col=ERM[0], tag='collar', ends=('open', 'open')); M.shard(f.L([(math.sin(a) * 52, 96, 1 + math.cos(a) * 40.5) for a in (j / 16 * TAU for j in range(16))]), (0, -1, 0), 1, 'chest', stone.DEEP * 0.7, mat=PLAIN, tag='inside', bev=0.3)
    for i in range(20): a = (i + 0.5) / 20 * TAU; r = 1 if i % 2 else 0; y = 106 if r else 99.5; rx, rz = ((47.6, 37.4) if r else (54.6, 42.8)); M.shard(f.at(math.sin(a) * rx, y, 1 + math.cos(a) * rz, 1, a, -0.5 if r else -0.1).L([(-1.2, 2.6, 0), (1.2, 2.6, 0), (1.5, -0.4, 0.4), (0, -3.6, 0.1), (-1.5, -0.4, 0.4)]), f.d(math.sin(a), 0.3, math.cos(a)), 0.7, 'chest', INK, mat=PLAIN, tag='tail', bev=0.3)
    n = 26
    for i in range(n): a = (i + 0.5) / n * TAU; q = lambda a: f(math.sin(a) * 45, 107.4 - 5.4 * max(0.0, math.cos(a)) ** 3, 1.5 + math.cos(a) * (36.5 + 4 * max(0.0, math.cos(a)) ** 2)); d = unit(q(a + 0.05) - q(a - 0.05)); M.bar(Fr(), [tuple(q(a) - d * 2.9), tuple(q(a) + d * 2.9)], (2.1, 1.2), CROWN[i % 3], mat=GILT, sec=ngon(6), n=2, ends=('round', 'round'), up=(0, 1, 0), tag='chain')
    q = f.at(0, 95.5, 43.4, 1, 0, 0.12); M.lathe([(0, 2.2), (6.6, 2.0), (8.8, 0.8), (8.8, -1.2), (0, -1.4)], q(0, 0, 0), 'chest', CROWN[0], axis=q.d(0, 0, 1), ahead=q.d(0, 1, 0), seg=16, mat=GILT, tag='medal'); M.hull(q(0, 0, 2.2), (5.6, 5.6, 2.8), 'chest', RUBY[0], k=18, mat=JEWEL, tag='gem', jit=0.03, bev=0.2); [M.hull(q(math.sin(a) * 7.4, math.cos(a) * 7.4, 1.6), 1.3, 'chest', ERM[2], k=8, mat=GILT, tag='pearl', jit=0.03) for a in (i / 10 * TAU for i in range(10))]; M.raw = False
    M.mould((0, 113, 1), (17, 5, 15), 'chest', n=8, stalk=5)
    # ---- the head, and the hat for itself
    G = f.at(0, 134, 4, 0.42); face(M, G); M.lathe([(25, 5), (29, 2), (28, -4), (17, -9), (0, -10)], f(0, 113, 1), 'head', FLESH[1], seg=16, mat=GILT, tag='neck') if False else None; M.jags(f, 113, 17, 15, 9, 4, -1, 'head', FLESH, cz=2); crownof(M, G)
    # what comes up out of him when the hat goes
    M.bone = 'sprout'; M.mould((0, 141, 0), (30, 9, 28), 'sprout', n=12, stalk=8, out=(0, 0.6, 0)); M.raw = True
    for i in range(11):
        a = i * 2.4; r = 5 + 2.1 * i; l = 52 - 2.6 * i + 9 * R.random(); x, z = math.sin(a) * r, math.cos(a) * r; q = [(x, 143, z), (x * 1.25, 143 + l * 0.5, z * 1.25), (x * 1.7 + 3 * R.random(), 143 + l, z * 1.7)]; M.strand(q, [(1.9, 1.9), (1.5, 1.5), (1.3, 1.3)], 'sprout', CREAM[i % 2], sec=ngon(6), n=6, mat=PLAIN, tag='stem', ends=('open', 'round')); M.hull(q[2], (4.8 - 0.16 * i, 4.2 - 0.14 * i, 4.8 - 0.16 * i), 'sprout', BLUEM[i % 3], k=13, mat=MOSS, tag='head', jit=0.08)
    M.raw = False
    # ---- arms: from the shoulder down, hanging; the hand is round something
    for s, e in (('a', -1), ('b', 1)):
        up, lo = 'up' + s, 'lo' + s; o = f.at(e * 39, 100, 1); M.bone = up; M.bar(o, [(e * 1, 1, 0), (e * 2, -7, 0), (e * 2, -16, 0), (e * 1.5, -23, 0)], [(12, 12), (12.5, 12.5), (11, 11), (10.5, 10.5)], ROBE[2], mat=GILT, sec=ngon(12, hard=[1, 0]), n=7, ends=('round', 'open'), tag='arm', bev=0.12); M.jags(o, -23, 10, 10, 9, 4, -1, up, ROBE); M.mould(o(e * 1, -27, 0), 8.4, up, n=6, stalk=5)
        o = f.at(e * 40, 73, 1); M.bone = lo; M.bar(o, [(0, -3, 0), (0, -10, 0), (0, -17, 0)], [(10, 10), (11.5, 11.5), (12.6, 12.6)], ROBE[0], mat=GILT, sec=ngon(12, hard=[1, 0]), n=5, ends=('open', 'open'), tag='arm', bev=0.12); M.jags(o, -3, 9.6, 9.6, 9, 4, 1, lo, ROBE); M.lathe([(9.5, 4.4), (14.6, 4.0), (16.2, 1.6), (16.2, -1.6), (14.6, -4.0), (8.6, -4.4)], o(0, -17, 0), lo, ERM[0], seg=20, mat=FUR, tag='cuff')
        h = o.at(0, -27, 0, 0.34, 0); h.m = h.m @ np.array([[1.0, 0, 0], [0, 0, 1.0], [0, -1.0, 0]]); M.fist(h, 13)      # closed on something that lies ahead and behind (z); the palm is toward the wrist
    # ---- legs: trousers, and boots with a white top
    for s, e in (('a', -1), ('b', 1)):
        th, ft, sh = 'th' + s, 'ft' + s, 'sh' + s; o = f.at(e * 17, 56, 0); M.bone = th; M.bar(o, [(0, 2, 0), (0, -8, 0), (0, -19, 0)], [(15, 15), (14.5, 15), (12.6, 13)], ERM[3], mat=GILT, sec=ngon(12, hard=[1, 0]), n=5, ends=('round', 'open'), tag='leg', bev=0.12); M.jags(o, -19, 12, 12.4, 9, 3.5, -1, th, ERM); M.mould(o(0, -22, 0), 9.4, th, n=6, stalk=5)
        o = f.at(e * 17, 34, 0); M.bone = sh; M.bar(o, [(0, -3, 0), (0, -12, 0), (0, -23, 0)], [(12, 12.4), (12, 12.4), (12, 12.4)], BRZ[0], mat=GILT, sec=ngon(12, hard=[1, 0]), n=5, ends=('open', 'open'), tag='boot', bev=0.12); M.jags(o, -3, 11.4, 11.8, 9, 3.5, 1, sh, BRZ); M.lathe([(9, 2.4), (13.8, 2.2), (14.6, 1), (14.6, -1.4), (13.6, -2.4), (9, -2.6)], o(0, -8, 0), sh, CROWN[0], seg=16, mat=GILT, tag='cuff')
        M.bone = ft; M.bar(o, [(0, -25, -13), (0, -25.5, 0), (0, -25, 16), (0, -24.5, 30)], [(12.5, 9), (14, 11.5), (14, 9.8), (9.5, 8.6)], BRZ[0], mat=GILT, sec=ngon(12, hard=[1, 0]), n=9, ends=('round', 'round'), up=(0, 1, 0), tag='boot', bev=0.14); sole = [(-9, -14), (-12, -4), (-12.5, 8), (-13.5, 20), (-9, 33), (0, 38), (9, 33), (13.5, 20), (12.5, 8), (12, -4), (9, -14), (0, -18)]; M.shard(o.L([(x, -34, z) for x, z in sole]), (0, -1, 0), 3.4, ft, BRZ[1], mat=GILT, tag='sole', bev=0.7, back=True)
        M.bar(o, [(0, -20, 14), (0, -21, 20)], (6.4, 1.6), CROWN[2], mat=GILT, sec=BLOCK, n=2, up=(0, 1, 0.5), tag='brass')
    # ---- the royal hammer: its grip at 0, up the shaft is +y, the head at -150 lies ahead and behind, a ruby in each face of it
    M.bone = 'mal'; M.raw = True; o = Fr((0, 600, 0)); M.bar(o, [(0, -138, 0), (0, -80, 0), (0, -20, 0), (0, 20, 0), (0, 44, 0)], [(4.6, 4.6), (4.4, 4.4), (4.8, 4.8), (5.0, 5.0), (4.8, 4.8)], ROBE[1], mat=GILT, sec=ngon(8), n=12, ends=('open', 'open'), tag='shaft'); M.hull(o(0, 51, 0), (10, 9, 10), 'mal', CROWN[2], k=20, mat=GILT, tag='knob', jit=0.03); M.hull(o(0, 58, 0), (5, 5, 5), 'mal', RUBY[0], k=14, mat=JEWEL, tag='gem', jit=0.03)
    for i in range(13): M.lathe([(4.2, 2.1), (6.1, 1.6), (6.3, 0), (6.1, -1.6), (4.2, -2.1)], o(0, -20 + i * 4.1, 0), 'mal', [BOLE[0], BOLE[2]][i % 2], seg=9, mat=HIDE, tag='grip')
    for y in (-52, -90, -124): M.lathe([(4.4, 3), (8, 2.2), (8.6, 0), (8, -2.2), (4.4, -3)], o(0, y, 0), 'mal', CROWN[0], seg=12, mat=GILT, tag='ring')
    M.lathe([(0, 60), (12, 60), (17, 60), (20, 57), (21.4, 52), (21.4, 46), (18, 43), (17, 36), (17, 15), (20.5, 11), (20.5, -11), (17, -15), (17, -36), (18, -43), (21.4, -46), (21.4, -52), (20, -57), (17, -60), (12, -60), (0, -60)], o(0, -150, 0), 'mal', CROWN[1], axis=(0, 0, 1), ahead=(0, 1, 0), seg=24, mat=GILT, tag='head')
    for e in (-1, 1):
        q = o.at(0, -150, e * 60, 1, 0 if e > 0 else math.pi); M.hull(q(0, 0, 0.5), (11, 11, 5), 'mal', RUBY[0], k=26, mat=JEWEL, tag='gem', jit=0.02, bev=0.2); [M.hull(q(math.sin(a) * 14.6, math.cos(a) * 14.6, 0.6), 1.8, 'mal', ERM[2], k=8, mat=GILT, tag='pearl', jit=0.03) for a in (i / 12 * TAU for i in range(12))]
        for i in range(8): a = (i + 0.5) / 8 * TAU; q2 = o.at(math.sin(a) * 17, -150 + math.cos(a) * 17, e * 25.5); M.bar(q2, [(0, 0, -9), (0, 0, 9)], (2.2, 2.2), CROWN[i % 3], mat=GILT, sec=ngon(6), n=2, ends=('round', 'round'), up=(math.sin(a), math.cos(a), 0), tag='flute')
    for i in range(6): a = i / 6 * TAU; M.hull(o(math.sin(a) * 20.4, -150 + math.cos(a) * 20.4, 0), (3.6, 3.6, 5), 'mal', [EMER, SAPH][i % 2][0], k=12, mat=JEWEL, tag='gem', jit=0.03) if abs(math.cos(a) - 1) > 0.1 else None
    M.lathe([(4.6, 9), (9.4, 5), (10.6, -3)], o(0, -132, 0), 'mal', CROWN[0], seg=12, mat=GILT, tag='brass'); M.raw = False
    # ---- what he sits on: four coins, each as big as a cartwheel
    M.bone = 'stool'; M.raw = True; o = Fr((-400, 600, 0))
    for i in range(4):
        x, z, r = (R.random() - 0.5) * 7, (R.random() - 0.5) * 7, 44 + 3 * R.random(); y = i * 12.4; c = CROWN[i % 3]; M.lathe([(0, y + 11.0), (r * 0.80, y + 11.0), (r * 0.83, y + 12.4), (r * 0.97, y + 12.4), (r, y + 11), (r, y + 1.4), (r * 0.97, y)], o(x, 0, z), 'stool', c, seg=30, mat=GILT, tag='coin')
        for j in range(30): a = (j + 0.5) / 30 * TAU; M.bar(o, [(x + math.sin(a) * r, y + 2, z + math.cos(a) * r), (x + math.sin(a) * r, y + 10.4, z + math.cos(a) * r)], (1.1, 0.9), c, mat=GILT, sec=BLOCK, n=2, up=(math.sin(a), 0, math.cos(a)), tag='mill')
    M.raw = False
    # ---- the gold that comes off, and what is under it
    SP = {b: only_surf(M, b) for b in ('hips', 'chest', 'head', 'hat', 'upa', 'loa', 'upb', 'lob', 'fta', 'ftb')}
    L = [('chest', (-22, 88, 38), (12, 10), ROBE[2]), ('chest', (30, 88, 32), (11, 12), ROBE[0]), ('chest', (0, 90, -40), (17, 13), ROBE[2]), ('hips', (24, 56, 32), (13, 10), ROBE[2]), ('hips', (-28, 56, -26), (14, 10), ROBE[0]), ('head', (20, 138, 34), (10, 13), FLESH[2]), ('chest', (22, 106, 32), (9, 8), ERM[0]), ('chest', (-24, 105, -28), (10, 8), ERM[2]), ('upa', (-52, 90, 4), (9, 11), ROBE[2]), ('upb', (52, 90, 4), (9, 11), ROBE[2]), ('lob', (52, 62, 6), (8, 7), ROBE[0]), ('loa', (-52, 62, 6), (8, 7), ROBE[0]), ('chest', (-38, 88, -18), (10, 11), ROBE[1]), ('chest', (-20, 107, 33), (9, 8), ERM[1])]
    pts = {}
    for i, (b, p, r, c) in enumerate(L):
        S = SP[b]
        if i == 5: pts['pl5'] = [float(v) for v in G(33, 13, 70)]; pts['pn5'] = [float(v) for v in G.d(0.34, 0, 1)]; continue
        q, n = M.glaze(S, p, r, 'pl%d' % i, c); pts['pl%d' % i] = [float(v) for v in q]; pts['pn%d' % i] = [float(v) for v in n]; M.dab(S, tuple(q), (r[0] * 0.9, r[1] * 0.9), b, [BLUEM[2] * 0.62, BLUEM[0] * 0.6, BOLE[1]][i % 3], off=0.16, k=11, rings=3, mat=MOSS, tag='clay')
        for j in range(3): a = j * 2.4 + i; x = flat(V(0.31, 0.2, 0.93), n); z = cross(n, x); M.dab(S, tuple(q + (x * math.cos(a) * r[0] + z * math.sin(a) * r[1]) * 0.42), 2.6 + 1.6 * R.random(), b, BLUEM[j], off=0.3, k=8, mat=MOSS, tag='spot')
    if '--eyes' in sys.argv: return M
    # each of the loose things was made off by itself, so that it has no shade from him
    M.finish(reach=26, ground=0, floor=0.40, tint=(0.58, 0.58, 0.70), power=1.0); off = {'mal': V(0, 600, 0), 'stool': V(-400, 600, 0)}; M.P = [p - off[next(iter(w))] if next(iter(w)) in off else p for p, w in zip(M.P, M.W)]
    pts.update({'hips': [0, 58, 0], 'waist': [0, 72, 0], 'neck': [0, 112, 1], 'hat': [0, 142, 2], 'mouth': [0, 112, 44], 'eye': [0, 139, 34]}); M.report(); M.export(os.path.join(OUT, 'beh_gilt.json'), pts); return M

def only_surf(M, bone):   # the outside of one of his parts, to lay things on
    I = [i for i, w in enumerate(M.W) if bone in w]; at = {v: k for k, v in enumerate(I)}; F = [tuple(at[i] for i in f) for f in M.F if all(i in at for i in f)]; return Surf([M.P[i] for i in I], F)

if __name__ == '__main__': build()
