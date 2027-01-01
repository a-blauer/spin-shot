# What the guests of the winter ball are made of (NOTES 609): the ghosts of everybody you kill in the ruins, as they were two hundred years ago. It was a masked ball, and they have never taken the masks off. Shared by gho_*.py.
#   face    a powdered face, rouge on its cheeks, a small painted mouth; over it a mask (the mask says who it is: a moth, a raven, a blank white one, the sun)
#   wig     powdered hair: rolls and curls, all of it one shape
#   tier    a skirt: a bell with folds in it and a hem in waves. It follows six bones (swing), so that it flares out when she turns and comes after her when she goes
# Below the knee there is nothing of them: the game lets them come apart into wisps there (folk.js, M.ghost: how far up that goes).
from cult_kit import *
PORC = [0xe4dfe8, 0xdbe4ec, 0xefe4de, 0xd6e0e6]      # powder on everybody's skin
LACE, LACED = hexc(0xf4f0f4), hexc(0xcfc6d6); PWD, PWDD, PWDL = hexc(0xe9e6ee), hexc(0xb9b2c8), hexc(0xffffff); GILD, GILDD, GILDL = hexc(0xd9a63c), hexc(0x9a6a26), hexc(0xf4d68a)
INKY, ROUGE, LIPS = hexc(0x1d1a2c), hexc(0xe46a78), hexc(0xb5283f); GEY, GEYL = hexc(0x66e6f2), hexc(0xe2fffc); SILV, SILVD = hexc(0xc6cedb), hexc(0x828ca0)
fw.SOFT.update({'wig': 0.10, 'curl': 0.05, 'gown': 0.0, 'under': 0.0, 'bodice': 0.45, 'puff': 0.30, 'mask': 0.25, 'lipg': 0.35, 'chin_': 0.9, 'nose': 0.55, 'coat_': 0.35, 'coatt': 0.12, 'cuffb': 0.10})
GC = dict(mat=CLOTH, lit=0.26, rigid=True)

def swing(y0, y1, yl=None, k=1.0):
    """the bones a skirt follows: none at y0, all at y1; before, behind, to her left, to her right"""
    yl = yl if yl is not None else (y0 + y1) / 2
    def f(p):
        u = sstep(y0, y1, p[1]) * k; r = math.hypot(p[0], p[2]) + 1e-6; s, c = p[0] / r, p[2] / r; w = {'Hip': 1 - u}; lo = sstep(yl + 8, yl - 14, p[1]); w['Rag'] = u * max(0, c) ** 2; w['Cape'] = u * max(0, -c) ** 2
        for b, v in (('LegF', max(0, s) ** 2), ('LegB', max(0, -s) ** 2)): w[b + '1'] = u * v * (1 - 0.7 * lo); w[b + '2'] = u * v * 0.7 * lo
        return w
    return f
def skirted(M, y0, y1, x, yl, tags=('gown', 'under', 'puff'), z=-3, waist=None):
    """gives her those bones. x: how far out the joints at her sides are"""
    sw = swing(y0, y1, yl); w_ = waist if waist is not None else y0 + 3; M.part('LegFront', (x * 0.45, y0, z), [[x * 0.9, yl, z], [x * 1.2, y1, z]]); M.part('LegBack', (-x * 0.45, y0, z), [[-x * 0.9, yl, z], [-x * 1.2, y1, z]])
    M.boneof = {'Body': lambda p, t: sw(p) if t in tags else 'Hip' if p[1] < w_ else 'Chest'}; M.along = (('hemb', 'frill_', 'gown', 'under'), ('bow_',), sw); M.rag = [0.0, float(y0), float(z)]; M.cape = [0.0, float(y0), float(z)]; return sw
def tier(M, y0, y1, r0, r1, n, amp, wav, ph, c0, c1, N=60, T=3.4, dz=0.88, dx=1.0, dy=0.0, z=-3, hem=None, tag='gown', open_=None, pow_=0.72, inside=None):
    """a skirt from y0 down to y1, r0 to r1 wide. n folds, amp deep, the hem wav up and down. open_: half the angle (degrees) it is open in front: its edges are drawn back. c0, c1: its colour above and at the hem. hem: and a border"""
    TS = (0.0, 0.14, 0.32, 0.52, 0.72, 0.88, 1.0); J = []; H = []; og = math.radians(open_) if open_ else 0.0; hem = c1 if hem is None else hem; ins = inside if inside is not None else sh(c0, 0.45)
    for j in range(N + 1):      # (a closed loft wants its first ring again at the end)
        a = j / N * TAU if not og else og + j / N * (TAU - 2 * og); fo = math.cos(a * n + ph); f2 = math.sin(a * n * 0.5 + ph * 2); out, inn = [], []; eg = min(1.0, min(j, N - j) / 3.0) if og else 1.0
        for t in TS:
            r = r0 + (r1 - r0) * t ** pow_; k = amp * t ** 1.5; rr = r * (1 + k * fo + 0.35 * k * f2); a_ = a if not og else (og * (0.62 + 0.38 * t) + (a - og) / (TAU - 2 * og) * (TAU - 2 * og * (0.62 + 0.38 * t))); y = y0 + (y1 - y0) * t + wav * t ** 2.2 * (math.sin(a * n + ph) + 0.5 * f2) + dy * t * t * (0.5 - 0.5 * math.cos(a_)); d = V(math.sin(a_), 0, math.cos(a_)); q = V(d[0] * rr * dx, y, d[2] * rr * dz + z); out.append(q); inn.append(q - d * T * (0.25 + 0.75 * eg) + V(0, 1.0 if t < 1 else 0.6, 0))
        J.append(out + inn[::-1]); H.append(out[-1])
    def paint(q, n_, t=None): q = V(q); u = (y0 - q[1]) / (y0 - y1); a = math.atan2(q[0] / dx, (q[2] - z) / dz); c = mixc(c0, c1, sstep(0.05, 0.95, u)); c = sh(c, 1.0 + 0.09 * math.cos(a * n + ph)); c = mixc(c, hem, 0.85 * sstep(0.86, 0.91, u)); return mixc(c, ins, 0.8) if float(n_[0] * q[0] + n_[2] * (q[2] - z)) < -0.1 else c
    M.loft(J, 'Body', paint, close=not og, closed=True, hard=[1 if i in (0, len(TS) - 1, len(TS), 2 * len(TS) - 1) else 0 for i in range(2 * len(TS))], C=[sum(r, V(0, 0, 0)) / len(r) for r in J], tag=tag, bev=0.03, **({'ends': ('round', 'round')} if og else {}), **GC); return H
def frill(M, pts, h, w, n, col=LACE, bone='Body', tag='frill', out=None, amp=1.0, close=False, up=(0, 1, 0), N=None, c=None):
    """a strip of lace gathered into waves along pts; it hangs h down and stands w out. out(p): which way is out"""
    A = Axis([V(q) for q in pts] + ([V(pts[0])] if close else []), [1] * (len(pts) + (1 if close else 0))); N = N or n * 4; J = []; U = unit(V(up)); cen = sum((V(q) for q in pts), V(0, 0, 0)) / len(pts)
    for j in range(N + 1): u = j / N; q = A.C[int(u * (A.n - 1))] if not (close and j == N) else A.C[0]; o = unit(V(out(q)) if out else flat(q - cen, U)); wv_ = math.sin(u * n * TAU) * amp; J.append([q + U * 0.9 - o * 0.5, q + U * 0.5 + o * 0.9, q - U * h * 0.55 + o * (w * 0.62 + 0.5 * wv_), q - U * h * (1 + 0.08 * wv_) + o * (w + wv_ * 1.3), q - U * h * (0.97 + 0.08 * wv_) + o * (w - 1.1 + wv_ * 1.3), q - U * h * 0.5 + o * (w * 0.5 - 0.9 + 0.5 * wv_)])
    M.loft(J, bone, c or (lambda q_, n_, t: mixc(LACED, col, 0.35 + 0.65 * max(0.0, 0.5 + 0.5 * float(n_ @ U) + 0.25))), close=close, closed=True, hard=[0, 0, 1, 1, 1, 1], C=[sum(r, V(0, 0, 0)) / len(r) for r in J], mat=PLAIN, tag=tag, bev=0, lit=0.3, rigid=True, **({} if close else {'ends': ('round', 'round')}))
def bow(M, c, n, r, bone, col, tails=1.5, up=(0, 1, 0), tag='bow_', mat=CLOTH, tilt=0.0):
    """a bow: two loops, a knot, two tails"""
    c, n = V(c), unit(V(n)); x = unit(cross(V(up), n)); y = cross(n, x); x, y = x * math.cos(tilt) + y * math.sin(tilt), y * math.cos(tilt) - x * math.sin(tilt)
    for s in (-1, 1):
        M.strand([c + x * s * r * 0.10, c + x * s * r * 0.55 + y * r * 0.36 + n * r * 0.30, c + x * s * r * 1.02 + y * r * 0.16 + n * r * 0.22, c + x * s * r * 0.92 - y * r * 0.22 + n * r * 0.16, c + x * s * r * 0.45 - y * r * 0.10 + n * r * 0.10, c + x * s * r * 0.08], [(r * 0.16, r * 0.10), (r * 0.34, r * 0.12), (r * 0.36, r * 0.13), (r * 0.34, r * 0.12), (r * 0.26, r * 0.10), (r * 0.14, r * 0.10)], bone, col, sec=ngon(5, 90), n=8, mat=mat, up=tuple(n), ends=('round', 'round'), rigid=True, tag=tag, bev=0)
        if tails: M.strand([c, c + x * s * r * 0.30 - y * r * tails * 0.5 + n * r * 0.16, c + x * s * r * 0.55 - y * r * tails + n * r * 0.05], [(r * 0.13, r * 0.07), (r * 0.20, r * 0.07), (r * 0.27, r * 0.06)], bone, sh(col, 0.92), sec=ngon(4, 45), n=4, mat=mat, up=tuple(n), ends=('round', 'round'), rigid=True, tag=tag, bev=0)
    M.hull(c + n * r * 0.18, (r * 0.20, r * 0.18, r * 0.16), bone, sh(col, 1.08), axes=(x, y, n), k=10, mat=mat, tag=tag, bev=0)

def face(M, c, r, jaw=1.0, nose=0.20, lips=1.0, smile=0.10, open_=0.0, beauty=1, blush=1.0, thin=1.0, chin=0.0, col=None):
    """c: the middle of the face; r: half its width, height, depth. The mouth is small and painted. -> p(x, y, z)"""
    w, h, d = r; cx, cy, cz = c; p = lambda x, y, z: V(cx + x * w, cy + y * h, cz + z * d); M.hp = p; m = M.hr = (w + h + d) / 3; M.skinkind = 6; base = M.st(1) if col is None else col; my = -0.52
    def paint(q, n, t=None):
        x, y, z = (float(q[0]) - cx) / w, (float(q[1]) - cy) / h, (float(q[2]) - cz) / d; k = sh(base, 0.97 + 0.05 * float(n[1])); k = mixc(k, ROUGE, blush * 0.62 * math.exp(-(((abs(x) - 0.56) / 0.25) ** 2 + ((y + 0.26) / 0.20) ** 2)) * (1 if z > 0 else 0)); k = mixc(k, sh(base, 0.72), 0.5 * sstep(-0.80, -1.05, y)); return k
    M.loft([[p(math.sin(a) * q, y, math.cos(a) * (f if math.cos(a) > 0 else b)) for a in [j / 18 * TAU for j in range(18)]] for y, q, f, b in ((-1.02, 0.30 * jaw, 0.52, 0.34), (-0.86, 0.52 * jaw, 0.80, 0.56), (-0.58, 0.76 * thin, 0.94, 0.78), (-0.22, 0.95, 1.0, 0.98), (0.14, 1.0, 1.0, 1.06), (0.48, 0.97, 0.96, 1.04), (0.78, 0.78, 0.74, 0.84), (0.99, 0.36, 0.32, 0.42))], 'Head', paint, hard=[1] * 18, mat=GSKIN, bev=0.1, ends=('round', 'round'), rigid=True, tag='wbrow')
    M.JAWS = set(M.JAWS) | {'chin_', 'lipl'}; M.hull(p(0, -0.86 - chin * 0.1, 0.66 + chin * 0.16), (0.26 * w * jaw, 0.20 * h, 0.24 * d), 'Head', paint, k=18, jit=0.03, mat=GSKIN, tag='chin_', bev=0.1)
    if nose: M.strand([p(0, 0.20, 0.92), p(0, -0.08, 1.02 + nose * 0.5), p(0, -0.22, 1.00 + nose), p(0, -0.30, 0.94)], [(0.10 * m, 0.10 * m), (0.11 * m, 0.11 * m), (0.14 * m, 0.13 * m), (0.11 * m, 0.08 * m)], 'Head', paint, sec=ngon(8), n=8, mat=GSKIN, up=(0, 0, 1), ends=('round', 'round'), tag='nose', bev=0.08)
    mw = 0.27 * lips; fz = lambda x: 0.955 * math.cos(x * 1.05)
    M.strand([p(x * mw, my + 0.055 + open_ + smile * abs(x) ** 2 * 0.9 - 0.035 * math.exp(-(x / 0.22) ** 2), fz(x * mw) + 0.03 - 0.03 * abs(x)) for x in (-1, -0.5, -0.16, 0, 0.16, 0.5, 1)], [(0.02 * m, 0.03 * m), (0.055 * m, 0.06 * m), (0.065 * m, 0.07 * m), (0.055 * m, 0.065 * m), (0.065 * m, 0.07 * m), (0.055 * m, 0.06 * m), (0.02 * m, 0.03 * m)], 'Head', LIPS, sec=ngon(6), n=11, mat=PLAIN, up=(0, 0, 1), ends=('round', 'round'), rigid=True, tag='lipg', bev=0.05)
    M.strand([p(x * mw * 0.78, my - 0.045 - open_ + smile * abs(x) ** 2 * 0.7, fz(x * mw) + 0.03 - 0.03 * abs(x)) for x in (-1, -0.5, 0, 0.5, 1)], [(0.02 * m, 0.03 * m), (0.065 * m, 0.065 * m), (0.080 * m, 0.08 * m), (0.065 * m, 0.065 * m), (0.02 * m, 0.03 * m)], 'Head', sh(LIPS, 1.12), sec=ngon(6), n=9, mat=PLAIN, up=(0, 0, 1), ends=('round', 'round'), rigid=True, tag='lipl', bev=0.05)
    if open_ > 0.02: M.shard([p(math.sin(a) * mw * 0.9, my + open_ * 1.1 * math.cos(a), fz(math.sin(a) * mw) + 0.012) for a in [k / 12 * TAU for k in range(12)]], (0, 0, 1), 0.5, 'Head', INKY, bev=0, mat=PLAIN, tag='line')
    if beauty: M.hull(p(0.50 * beauty, -0.46, 0.86), (0.045 * m, 0.045 * m, 0.03 * m), 'Head', INKY, k=10, mat=PLAIN, bev=0, tag='wart')
    M.jnt['Head'] = [[cx, float(p(0, -0.30, 0)[1]), float(p(0, 0, 0.05)[2])], [cx, float(p(0, -1, 0)[1]), float(p(0, 0, 0.6)[2])]]; return p
def eyes(M, p, ex=0.40, ey=0.10, ew=0.22, eh=0.15, slant=0.20, zf=None, z=0.10, n=None, rim=GILD, col=(GEY, GEYL), rw=0.045, lash=False):
    """the holes of a mask and the light in them: dark, almond, a rim round them. zf(x, y): how far out the mask is there (in head depths)"""
    m = M.hr; zf = zf or (lambda x, y: math.cos(x * 1.05) * 0.99 + 0.06)
    for s in (-1, 1):
        al = [(math.cos(b) * ew * (1.0 + 0.16 * max(0, math.cos(b))), math.sin(b) * eh * (1.0 - 0.45 * max(0.0, math.cos(b)) ** 3) + slant * ew * math.cos(b)) for b in [k / 14 * TAU for k in range(14)]]; at = lambda k, o: [p(s * (ex + x * k), ey + y * k, zf(s * (ex + x * k), ey + y * k) + o) for x, y in al]
        nn = unit(V(s * 0.34, 0.03, 1)); M.shard(at(1.0, 0.03), tuple(nn), 0.5, 'Head', INKY, bev=0, mat=PLAIN, tag='line'); M.strand(at(1.06, 0.035), (rw * m, rw * m), 'Head', rim, sec=ngon(5), n=15, close=True, up=tuple(nn), mat=GILT, bev=0, rigid=True, tag='crown')
        i0 = len(M.P); M.shard(at(0.60, 0.055), tuple(nn), 0.5, 'Head', col[0], bev=0, dome=0.05 * m, mat=EYE, tag='ember', lit=1.0); M.shard([p(s * (ex + 0.02 + math.cos(b) * ew * 0.28), ey + math.sin(b) * eh * 0.42 + 0.01, zf(s * ex, ey) + 0.085) for b in [k / 10 * TAU for k in range(10)]], tuple(nn), 0.4, 'Head', col[1], bev=0, mat=EYE, tag='ember', lit=1.0); M.glow.update(range(i0, len(M.P)))
        if lash: [M.strand([at(1.1, 0.04)[k], at(1.1, 0.04)[k] + unit(V(s * (0.5 + 0.35 * (2 - k)), 0.9, 0.7)) * 0.20 * m], [(0.030 * m, 0.03 * m), (0.006 * m, 0.006 * m)], 'Head', INKY, sec=ngon(4), n=3, mat=PLAIN, bev=0, rigid=True, tag='line', ends=('round', 'point')) for k in (0, 1, 2, 3)]
def sausage(M, a, b, r, bone='Head', col=None, tag='curl', turns=2.0, ends=True):
    """one roll of a wig, from a to b, with its curl showing at each end"""
    a, b = V(a), V(b); col = col or wigc(M); d = unit(b - a); x = flat(V(0, 1, 0) if abs(d[1]) < 0.8 else V(1, 0, 0), d); y = cross(d, x)
    M.strand([a - d * r * 0.25, lerp(a, b, 0.12), lerp(a, b, 0.5), lerp(a, b, 0.88), b + d * r * 0.25], [r * 0.80, r * 1.0, r * 0.94, r * 1.0, r * 0.80], bone, col, sec=ngon(9, 80), n=6, mat=PLAIN, up=tuple(x), ends=('round', 'round'), rigid=True, tag=tag, bev=0, lit=0.3)
    if ends:
        for e, s in ((a, -1), (b, 1)): q = e + d * s * r * 0.62; M.strand([q + (x * math.cos(t * s) + y * math.sin(t * s)) * r * (0.72 - 0.60 * t / (turns * TAU)) for t in np.linspace(0, turns * TAU * 0.8, 13)], (r * 0.14, r * 0.14), bone, PWDD, sec=ngon(4), n=12, mat=PLAIN, up=tuple(d), ends=('round', 'round'), bev=0, rigid=True, tag='line')
def ringlet(M, a, L, r, bone='Head', turns=3.5, out=(0, 0, 1), sway=0.0, col=None, tag='curl', taper=0.55):
    """a curl that hangs: a fat spiral"""
    a = V(a); col = col or wigc(M); o = unit(V(out)); x = unit(cross(V(0, 1, 0), o)); n = int(8 * turns); P_, R_ = [], []
    for i in range(n + 1): t = i / n; b = t * turns * TAU; k = r * (1 - taper * t) * (0.55 + 0.45 * sstep(0, 0.12, t)); P_.append(a - V(0, L * t, 0) + o * (sway * math.sin(t * 2.6) * r) + (x * math.cos(b) + o * math.sin(b)) * k * 0.52); R_.append((k * 0.52, k * 0.60))
    M.strand(P_, R_, bone, col, sec=ngon(6, 90), n=n + 1, mat=PLAIN, up=(0, 1, 0.01), ends=('round', 'round'), rigid=True, tag=tag, bev=0, lit=0.3)
def wigc(M, k=1.0):
    def f(q, n, t=None): g = math.sin(float(q[0]) * 0.9 + float(q[2]) * 0.7) * math.sin(float(q[1]) * 0.55 + float(q[0]) * 0.4); return sh(mixc(mixc(PWDD, PWD, 0.55 + 0.45 * float(n[1]) + 0.12 * g), PWDL, 0.35 * max(0.0, float(n[1]))), k)
    return f
def plume(M, a, pts, w, bone='Head', col=None, tag='plume', T=1.5, n=9, face=(0, 0, 1), m=5):
    """an ostrich feather: one broad curled tongue, its edges in scallops, a quill down the middle; it bends over at its end"""
    a = V(a); P_ = [a] + [V(q) for q in pts]; A = Axis(P_, [1] * len(P_)); col = V(PWD if col is None else col); rows = []; k2 = 2 * n + 1
    for i in range(k2):
        t = i / (k2 - 1); j = int(t * (A.n - 1)); q = A.C[j]; d = unit(A.C[min(A.n - 1, j + 2)] - A.C[max(0, j - 2)]); f = flat(V(face), d); x = unit(cross(d, f)); ww = w * (0.30 + 0.86 * math.sin(math.pi * min(1.0, 0.10 + 0.82 * t)) ** 0.8) * (1.0 if i % 2 else 0.78) * (0.55 if i == k2 - 1 else 1.0)
        rows.append([q + x * u * ww - f * (abs(u) ** 1.6) * ww * 0.34 - d * abs(u) * ww * 0.30 + f * (0.9 if abs(u) < 0.01 else 0.0) for u in np.linspace(-1, 1, m)])
    def paint(q, n_, t=None): g = 0.5 + 0.5 * math.sin(float(q[1]) * 1.9 + float(q[0]) * 1.1); return sh(col, 0.88 + 0.14 * g + 0.06 * float(n_[2]))
    lo = [[r[c] - flat(V(face), unit(A.C[1] - A.C[0])) * T * (1 - abs(c / (m - 1) * 2 - 1)) for c in range(m)] for r in rows]; M.loft([r + b[::-1] for r, b in zip(rows, lo)], bone, paint, hard=[1] * (2 * m), C=[sum(r, V(0, 0, 0)) / m for r in rows], mat=PLAIN, tag=tag, bev=0, ends=('round', 'round'), rigid=True, lit=0.3)

def coattails(M, rows, y=86, z=-3, rx=13.2, rz=11.6, col=CL0, tag='coatt'):
    """the skirts of a coat: panels side by side from the waist down. rows: (angle from the front in degrees, half width, length, how far it stands out)"""
    for s in (-1, 1):
        for i, (a0, w0, L, out) in enumerate(rows):
            d = V(s * math.sin(math.radians(a0)), 0, math.cos(math.radians(a0))); p0 = V(0, y, z) + d * V(rx, 0, rz); c = col if i % 2 else sh(col, 0.93)
            M.strand([p0 + V(0, 5, 0), p0 - V(0, L * 0.35, 0) + d * (out * 0.55 + 1.5), p0 - V(0, L * 0.72, 0) + d * (out + 1.5), p0 - V(0, L, 0) + d * (out * 1.25 + 1.5)], [(w0 * 0.70, 2.4), (w0 * 0.92, 2.4), (w0 * 1.06, 2.3), (w0 * 1.16, 2.0)], 'Body', lambda q, n, t, c=c: c, sec=[(15, 1, 1), (90, 1.15, 0), (165, 1, 1), (200, 0.9, 1), (270, 0.7, 0), (340, 0.9, 1)], n=9, mat=CLOTH, up=tuple(d), ends=('round', 'round'), rigid=True, tag=tag, bev=0.05, lit=0.26)
