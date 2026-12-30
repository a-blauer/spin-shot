# What goblins wear, carry and have stolen: pieces shared by gob_*.py (folk.py)
from folk import *
WOOD_, WOODD, WOODL = hexc(0x7a5230), hexc(0x5a3a22), hexc(0x9a7044); IRON_, IROND, IRONL = hexc(0x7c7a78), hexc(0x54514e), hexc(0xa8a49c); LEA, LEAD, LEAL = hexc(0x6e4a30), hexc(0x4c3020), hexc(0x8e6644); RAG = hexc(0xa89468); BONE_ = hexc(0xddd0a8); GOLD = hexc(0xe0a838); ROPE_ = hexc(0xb09a68); BLACK = hexc(0x201c1a); COAL = hexc(0x36322f); FIREG = hexc(0x8aff5a)
def frame(M, a, b, up=(0, 1, 0)):
    """an axis a -> b with two directions across it: (point at t, x, y, z)"""
    a, b = V(a), V(b); z = unit(b - a); x = cross(V(up), z); x = unit(x) if x @ x > 1e-3 else V(1, 0, 0); return a, b, x, cross(z, x), z
def ring_(M, c, n, r, w, bone, col, mat=IRON, k=8, tag='band', sec=BLOCK, **q):
    n = unit(V(n)); x = flat(V(0.1, 1, 0.2) if abs(n[1]) < 0.9 else V(1, 0, 0.1), n); y = cross(n, x); c = V(c); return M.strand([c + (x * math.cos(a) + y * math.sin(a)) * r for a in [i / k * TAU for i in range(k)]], w, bone, col, sec=sec, n=k + 1, close=True, up=lambda p, t: unit(p - c), mat=mat, bev=0, rigid=True, tag=tag, **q)
def pole(M, a, b, r, bone, col=WOOD_, mat=WOOD, k=6, tag='pole', jag=0.05, bend=0.0, r1=None, n=5, **q):
    a, b, x, y, z = frame(M, a, b); L = float(np.linalg.norm(b - a)); return M.strand([a, lerp(a, b, 0.33) + x * bend * L, lerp(a, b, 0.67) + x * bend * L * 0.8, b], [r, r * 1.03, r, r1 or r], bone, col, sec=ngon(k, 90), n=n, mat=mat, up=tuple(x), ends=q.pop('ends', ('round', 'round')), jag=jag, rigid=True, bev=q.pop('bev', 0.08), tag=tag, **q)
def board(M, c, x, y, w, h, t, bone, col, mat=WOOD, tag='board', rag=0.0):
    """a plank: middle, the way it is wide, the way it is long, and its three sizes"""
    c, x, y = V(c), unit(V(x)), unit(V(y)); n = unit(cross(x, y)); R = M.rr; j = lambda: R.uniform(-1, 1) * rag; return M.loft([[c + x * sx * w / 2 * (1 + 0.04 * j()) + y * (sy * h / 2 + j()) + n * sz * t / 2 for sx, sz in ((1, 1), (-1, 1), (-1, -1), (1, -1))] for sy in (-1, -0.33, 0.33, 1)], bone, col, hard=[1] * 4, mat=mat, bev=0.07, ends=('round', 'round'), rad=[0.02] * 4, rigid=True, tag=tag)
def blade(M, a, b, w, t, bone, col=IRONL, edge=None, curve=0.0, up=(0, 0, 1), tag='blade', prof=(0.8, 1.0, 1.05, 0.9, 0.05)):
    """a knife's blade from a (the grip) to b (the point): a back, an edge, a flat between them"""
    a, b, x, y, z = frame(M, a, b, up); L = float(np.linalg.norm(b - a)); rows = []; m = len(prof)
    for i, k in enumerate(prof): u = i / (m - 1); c = lerp(a, b, u) + y * curve * L * math.sin(u * math.pi * 0.5) ** 2; rows.append([c + y * w * 0.42 * k + x * t * 0.5, c + y * w * 0.42 * k - x * t * 0.5, c - y * w * 0.10 * k - x * t * 0.42, c - y * w * 0.58 * k, c - y * w * 0.10 * k + x * t * 0.42])
    return M.loft(rows, bone, col, hard=[1] * 5, mat=IRON, bev=0.05, ends=('round', 'point'), rad=[0.1] * m, rigid=True, tag=tag)
def knife(M, c, hx, L, bone, w=5.0, grip=9, up=(0, 0, 1), curve=0.12, col=IRONL):
    """held at c along hx: a grip wound with leather, a guard, a blade"""
    c, hx = V(c), unit(V(hx)); pole(M, c - hx * grip * 0.62, c + hx * grip * 0.55, 1.5, bone, LEAD, mat=LEATHER, k=6, n=3); M.hull(c - hx * grip * 0.72, 2.1, bone, IROND, k=8, mat=IRON, bev=0.06, tag='pommel'); a, b, x, y, z = frame(M, c, c + hx, up); M.hull(c + hx * grip * 0.62, (1.2, 4.4, 1.4), bone, IROND, axes=(x, y, z), k=10, mat=IRON, bev=0.06, tag='guard', sq=0.8); return blade(M, c + hx * grip * 0.7, c + hx * (grip * 0.7 + L), w, 1.1, bone, col, curve=curve, up=up)
def hood(M, p, col, front=0.60, back=-1.18, thick=0.13, drop=2.25, r=1.16, point=None, tag='hood', mat=CLOTH, n=9, m=11):
    """a hood of one piece of cloth: an arch over the brow that comes down past the cheeks and closes behind the head. p: what head() gives back"""
    rows, C = [], []
    for t in range(n):
        u = t / (n - 1); z = front + (back - front) * u; k = 1.0 if u < 0.62 else math.sqrt(max(0.02, 1 - ((u - 0.62) / 0.40) ** 2)); bm = drop + (math.pi - 0.02 - drop) * sstep(0.25, 0.75, u); ring = []; cy = 0.02 - 0.10 * u
        for o in (0, 1):
            q = r * k - o * thick * (0.6 + 0.4 * k); L = [(j / (m - 1) - 0.5) * 2 * bm for j in range(m)]; ring += [p(math.sin(b) * q * 1.02, cy + math.cos(b) * q * (1.03 if math.cos(b) > 0 else 0.94), z + (0.16 * max(0, abs(b) - 0.9) / 1.4 if u < 0.2 else 0) - (0.05 if o else 0)) for b in (L if o == 0 else L[::-1])]
        rows.append(ring); C.append(p(0, cy, z))
    M.loft(rows, 'Head', col, hard=[1] * (2 * m), C=C, mat=mat, rigid=True, tag=tag, bev=0.02, lit=0.2, ends=('open', 'round')); w = M.hr; M.hull(p(0, -0.06, back + 0.36), (1.02 * w, 1.04 * w, 0.42 * w), 'Head', col, k=34, jit=0.03, mat=mat, tag=tag, bev=0.02)      # what closes it behind
    M.strand([rows[0][j] for j in range(0, m)], (w * 0.075, w * 0.095), 'Head', sh(col, 1.14), sec=H6, n=19, mat=mat, up=lambda q, t: unit(q - p(0, 0, front - 0.1)), ends=('round', 'round'), rigid=True, tag=tag, bev=0)
    if point: M.strand([p(*q) for q in point[0]], [(w * a, w * b) for a, b in point[1]], 'Head', sh(col, 0.94), sec=ngon(7), n=9, mat=mat, ends=('round', 'point'), rigid=True, tag=tag, jag=0.05)
def patch_(M, c, w, h, col, a=0.1, frm=(0, 0, 1), bone='Body', d=0.55, mat=CLOTH):
    """a piece of another cloth sewn over a hole: it lies on what is under it"""
    f = unit(V(frm)); x = flat(V(1, 0, 0) if abs(f[0]) < 0.8 else V(0, 0, 1), f); y = cross(f, x); x, y = x * math.cos(a) + y * math.sin(a), y * math.cos(a) - x * math.sin(a); R = M.rr; j = lambda: R.uniform(-1, 1) * 0.05; g = [[V(c) + x * (u + j()) * w / 2 + y * (v + j()) * h / 2 for u in (-1, -0.33, 0.33, 1)] for v in (-1, -0.33, 0.33, 1)]; L = M.lay([p for r in g for p in r], d=d, frm=f)
    return M.sheet([L[i * 4:i * 4 + 4] for i in range(4)], tuple(f), 0.5, bone, col, hard=[1] * 4, mat=mat, rigid=True, tag='patch', bev=0.06, lit=0.3)
def skull_(M, c, s, bone, look=(0, 0, 1), col=BONE_, jaw=True, eye=None):
    """somebody's skull"""
    c, z = V(c), unit(V(look)); x = unit(cross(V(0, 1, 0), z)); y = cross(z, x); M.hull(c + y * s * 0.12 - z * s * 0.1, (s * 0.80, s * 0.76, s * 0.90), bone, col, axes=(x, y, z), k=20, mat=BONE, tag='skull_', bev=0.10); M.hull(c - y * s * 0.46 + z * s * 0.42, (s * 0.50, s * 0.42, s * 0.42), bone, sh(col, 0.97), axes=(x, y, z), k=12, mat=BONE, tag='skull_', bev=0.10, sq=0.85)
    for e in (-1, 1): M.hull(c + x * e * s * 0.36 + y * s * 0.0 + z * s * 0.68, (s * 0.24, s * 0.25, s * 0.20), bone, eye if eye is not None else hexc(0x1c100c), axes=(x, y, z), k=9, mat=PLAIN, tag='hole', bev=0, lit=1.0 if eye is not None else 0.0)
    M.hull(c - y * s * 0.22 + z * s * 0.80, (s * 0.12, s * 0.16, s * 0.10), bone, hexc(0x1c100c), axes=(x, y, z), k=7, mat=PLAIN, tag='hole', bev=0)
    if jaw:
        for i in range(5): u = (i - 2) / 2; M.hull(c - y * s * 0.80 + z * s * (0.74 - 0.12 * abs(u)) + x * u * s * 0.34, (s * 0.085, s * 0.13, s * 0.08), bone, col, axes=(x, y, z), k=7, mat=BONE, tag='tooth_', bev=0, sq=0.8)
def pouch(M, c, s, bone, col=LEA, out=(0, 0, 1), flap=True):
    c, z = V(c), unit(V(out)); x = unit(cross(V(0, 1, 0), z)); M.hull(c, (s * 0.92, s, s * 0.62), bone, col, axes=(x, (0, 1, 0), z), k=15, mat=LEATHER, tag='pouch', bev=0.09, sq=0.82)
    if flap: M.shard([c + x * sx * s * 0.80 + V(0, 1, 0) * sy * s + z * s * (0.62 if sy < 0.4 else 0.30) for sx, sy in ((-1, 0.86), (1, 0.86), (0.82, 0.02), (0, -0.22), (-0.82, 0.02))], unit(z + V(0, 0.35, 0)), s * 0.16, bone, sh(col, 1.14), mat=LEATHER, tag='flap', dome=s * 0.06); M.hull(c + z * s * 0.74 - V(0, s * 0.12, 0), s * 0.13, bone, IRONL, k=7, mat=IRON, bev=0, tag='stud')
def goggles(M, p, y=0.19, ex=0.42, r=0.30, col=hexc(0xc88a34), glass=hexc(0x5aa8a0), up=0.0, z=0.86, band=True, bone='Head'):
    """on the head p (what head() gives back)"""
    m = M.hr
    for s in (-1, 1): c = p(s * ex, y + up, z); n = unit(V(s * 0.28, 0.05, 1)); ring_(M, c, n, r * m, (r * m * 0.24, r * m * 0.34), bone, col, mat=BRASS, k=9, tag='goggle', sec=ngon(6)); x = flat(V(1, 0, 0), n); y_ = cross(n, x); M.shard([c + (x * math.cos(a) + y_ * math.sin(a)) * r * m * 0.92 for a in [i / 8 * TAU for i in range(8)]], n, 0.6, bone, glass, dome=r * m * 0.22, mat=EYE, tag='glass', bev=0)
    if band: M.strand([p(s * a, y + up + 0.02, b) for s, a, b in ((1, 0.80, 0.72), (1, 1.05, 0.20), (1, 0.95, -0.50), (1, 0.50, -0.94), (-1, 0.50, -0.94), (-1, 0.95, -0.50), (-1, 1.05, 0.20), (-1, 0.80, 0.72))], (m * 0.035, m * 0.12), bone, LEAD, sec=BLOCK, n=13, up=(0, 1, 0), mat=LEATHER, bev=0, rigid=True, ends=('round', 'round'), tag='goggle')
def bomb(M, c, r, bone, fuse=(0.2, 1, 0.1), band=True):
    """round, black, iron, with a neck, a fuse and a spark"""
    c, f = V(c), unit(V(fuse)); pr = [(math.sin(a) * r, math.cos(a) * r) for a in [i / 8 * math.pi for i in range(9)]]; pr[0] = (0, r); pr[-1] = (0, -r); M.lathe(pr, c, bone, hexc(0x3a3836), axis=f, ahead=flat(V(0, 0, 1), f), seg=14, mat=IRON, tag='bomb', crease=18)
    if band: ring_(M, c, f, r * 1.01, (r * 0.05, r * 0.16), bone, hexc(0x8a5a34), k=14, mat=IRON); M.lathe([(0, r * 1.20), (r * 0.26, r * 1.20), (r * 0.28, r * 0.90)], c, bone, hexc(0x54504c), axis=f, seg=9, mat=IRON, tag='neck_', crease=20)
    a = c + f * r * 1.16; M.strand([a, a + f * r * 0.34 + V(r * 0.10, 0, 0), a + f * r * 0.52 + V(r * 0.34, r * 0.06, 0)], (r * 0.07, r * 0.07), bone, ROPE_, sec=H5, n=6, mat=ROPE, bev=0, rigid=True, ends=('open', 'round'), tag='fuse'); e = a + f * r * 0.54 + V(r * 0.38, r * 0.08, 0)
    i0 = len(M.P)
    for i in range(6): d = unit(V(M.rr.uniform(-1, 1), M.rr.uniform(-0.6, 1), M.rr.uniform(-1, 1))); M.strand([e - d * r * 0.05, e + d * r * 0.24], [(r * 0.07, r * 0.07), (0.05, 0.05)], bone, hexc(0xffd86a) if i % 2 else hexc(0xff9a3a), sec=ngon(4), n=2, mat=PLAIN, bev=0, rigid=True, ends=('open', 'point'), tag='spark', lit=1.0)
    M.glow.update(range(i0, len(M.P))); return e
def flame(M, c, s, bone, cols=(hexc(0xffa23a), hexc(0xffdc6a)), n=6, up=(0, 1, 0)):
    """a flame carved of tongues; it glows of itself"""
    c, u = V(c), unit(V(up)); x = flat(V(1, 0, 0.1), u); z = cross(x, u); i0 = len(M.P)
    for i in range(n): a = i / n * TAU + 0.3; d = x * math.cos(a) + z * math.sin(a); L = s * (1.5 if i % 2 else 1.1); M.strand([c + d * s * 0.22, c + d * s * 0.42 + u * L * 0.45, c + d * s * 0.12 + u * L], [(s * 0.22, s * 0.12), (s * 0.26, s * 0.12), (0.1, 0.1)], bone, cols[i % 2], sec=ngon(4), n=4, mat=PLAIN, up=tuple(d), bev=0, rigid=True, ends=('open', 'point'), tag='flame', lit=1.0)
    M.strand([c, c + u * s * 0.6, c + u * s * 1.25], [(s * 0.26, s * 0.26), (s * 0.24, s * 0.24), (0.1, 0.1)], bone, cols[1], sec=ngon(5), n=4, mat=PLAIN, bev=0, rigid=True, ends=('open', 'point'), tag='flame', lit=1.0); M.glow.update(range(i0, len(M.P)))
def loin(M, y, z, w, d, L, bone='Body', cols=(LEA, LEAD), n=7, wd=0.9, mat=LEATHER, b=0.25, gap=()):
    """strips hanging all round from a belt"""
    for i in range(n):
        a = (i + 0.5) / n * TAU
        if any(g0 < a < g1 for g0, g1 in gap): continue
        sx, cz = math.sin(a), math.cos(a); M.strip((sx * w, y, z + cz * d * ((1 + b) if cz > 0 else 1)), (sx * 0.12, -1, cz * 0.12), L * M.rr.uniform(0.82, 1.15), TAU * (w + d) / 2 / n * wd, bone, sh(cols[i % len(cols)], M.rr.uniform(0.92, 1.08)), (sx, 0.05, cz), mat=mat, wave=0.35)
def neck(M, a, b, r, bone='Body', col=None): M.strand([a, lerp(V(a), V(b), 0.5) + V(0, 0, 1.0), b], [r * 1.2, r * 1.05, r], bone, M.st(2) if col is None else col, sec=SOFT7, n=5, mat=GSKIN, ends=('open', 'open'), rigid=True, tag='neck', lit=0.3)
def band_cloth(M, p, y, h, bone='Head', col=CL0, out=1.06, tails=True, mat=CLOTH):
    """a cloth tied round the head at height y; its ends hang behind"""
    m = M.hr; M.strand([p(s * a * out, y, b * out) for s, a, b in ((1, 0.0, 1.0), (1, 0.55, 0.88), (1, 0.96, 0.30), (1, 0.90, -0.45), (1, 0.42, -0.95), (-1, 0.42, -0.95), (-1, 0.90, -0.45), (-1, 0.96, 0.30), (-1, 0.55, 0.88))], (m * 0.05, m * h), bone, col, sec=[(0, 1, 1), (50, 1.1, 1), (130, 1.1, 1), (180, 1, 1), (270, 0.8, 0)], n=17, close=True, up=(0, 1, 0), mat=mat, bev=0.06, rigid=True, tag='bandana')
    if tails:
        for s in (-1, 1): M.strip(p(s * 0.10, y, -1.0), (s * 0.35, -0.8, -0.6), m * 0.95, m * 0.34, bone, sh(col, 0.92 + 0.1 * (s > 0)), (0, 0.4, -1), mat=mat, wave=0.8)
    M.hull(p(0, y, -1.06), (m * 0.16, m * 0.15, m * 0.12), bone, col, k=10, mat=mat, tag='bandana', bev=0.1)
