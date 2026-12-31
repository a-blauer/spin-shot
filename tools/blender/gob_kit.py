# What goblins wear, carry and have stolen: pieces shared by gob_*.py (folk.py)
from folk import *
import folk_face as FF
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
    if band: G_ = girdle(M, p, y + up + 0.02, n=18, out=m * 0.02); M.strand([G_[i] for i in range(2, 17)], (m * 0.045, m * 0.13), bone, LEAD, sec=BLOCK, n=19, up=(0, 1, 0), mat=LEATHER, bev=0, rigid=True, ends=('round', 'round'), tag='goggle')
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

# ---- (NOTES 588) a body under the skin, and cloth that hangs
def on_(rings, a, y, out=0.0):
    """the place on a trunk (its rings) at angle a (degrees: 0 in front, + to his left) and height y, and which way is out there"""
    R = sorted(rings, key=lambda r: r[0]); ys = [r[0] for r in R]; z, w, d, b = [float(np.interp(y, ys, [r[i] for r in R])) for i in (1, 2, 3, 4)]; a = math.radians(a); sx, cz = math.sin(a), math.cos(a); k = d * ((1 + b) if cz > 0 else 1.0); p = V(sx * w, y, z + cz * k); n = unit(V(sx / max(1, w), 0.0, cz / max(1, k))); return p + n * out, n
def flesh(M, rings, yc, yb, fat=0.0, ribs=3, pec=1.0, back=True, bones=1.0, bone='Body'):
    """what shows of a bare body: collar bones, a chest, ribs, a belly, shoulder blades, a backbone. yc: how high the chest is, yb: the navel. fat: how much of a belly"""
    f = lambda a, y, o=0.0: on_(rings, a, y, o)[0]; w = abs(f(90, yc)[0]); u = w * 0.1; h = yc - yb; H = M.H
    tone = lambda q, n, t=None: sh(mixc(M.st(0), M.pale, 0.50 * max(0.0, n[2])), 1.0)
    def lump(a, y, o, r, tag, t=(0, 0)): c, n = on_(rings, a, y, o); x = unit(cross((0, 1, 0), n)); M.hull(c, r, bone, tone, axes=(x, cross(n, x), n), k=26, jit=0.03, mat=GSKIN, tag=tag, bev=0.08)
    def line(q, r, tag): M.strand([f(*p) for p in q], [(r * k, r * k) for k in ([0.5, 1.0, 0.6] if len(q) == 3 else [0.5, 1.0, 1.0, 0.5])], bone, tone, sec=ngon(6, 90), n=8, up=(0, 1, 0), mat=GSKIN, ends=('point', 'point'), rigid=True, tag=tag)
    for s in (-1, 1):
        if pec: lump(s * 31, yc, -u * 1.6 * pec, (w * 0.50, h * 0.40, u * 3.4 * pec), 'chest')
        if bones: line([(s * 9, yc + h * 0.62, u * 0.1), (s * 34, yc + h * 0.66, u * 0.3), (s * 64, yc + h * 0.74, u * 0.1)], u * 1.0 * bones, 'rib')
        for i in range(ribs): y = yc - h * (0.36 + 0.24 * i); line([(s * 22, y - h * 0.10, u * 0.0), (s * 48, y, u * 0.35), (s * 78, y + h * 0.10, u * 0.30), (s * 104, y + h * 0.16, 0.0)], u * 0.95, 'rib')
        if back: lump(s * 145, yc + h * 0.10, -u * 0.5, (w * 0.34, h * 0.42, u * 1.7), 'chest')
    if back:
        for i in range(6): y = yb + h * (0.0 + 0.28 * i); lump(180, y, -u * 0.35, (u * 1.05, h * 0.10, u * 0.95), 'rib')
    if fat: lump(0, yb + h * 0.06, -u * 3.0, (w * 0.86, h * 0.62, u * (3.0 + 5.0 * fat)), 'chest'); lump(0, yb - h * 0.30, -u * 3.6, (w * 0.90, h * 0.30, u * (3.4 + 4.6 * fat)), 'chest')
    c, n = on_(rings, 0, yb, 0); q = c + n * (u * 5.0 * fat if fat else u * 0.2); M.cut_(*FF.egg(q + n * u * 0.2, (u * 0.85, u * 0.95, u * 1.1), n=(6, 9)), bone, sh(M.dark, 0.7), 'nostril_', None)
def crumple(M, rings, col, y0, y1, seed=1, r=1.0, belt=None, n=9, bone='Body', mat=CLOTH, tag='crumple', arms=True):
    """folds in a shirt, sculpted into it: pulled up from a belt, down from the armpits, across the belly. y0..y1: from the hem to the collar. (its tag goes into M.sew)"""
    R = random.Random(seed); f = lambda a, y, o=0.0: on_(rings, a, y, o)[0]; h = y1 - (belt if belt is not None else y0); b = belt if belt is not None else y0
    def fold(q, k=1.0): M.strand([f(a, y, -r * 0.25) for a, y in q], [(r * k * 0.25, r * k * 0.3), (r * k * 1.1, r * k * 1.0), (r * k * 0.9, r * k * 0.8), (r * k * 0.2, r * k * 0.2)][:len(q)] if len(q) == 4 else [(r * k * 0.25, r * k * 0.3), (r * k * 1.1, r * k), (r * k * 0.2, r * k * 0.2)], bone, col, sec=ngon(6, 90), n=9, up=lambda p, t: unit(V(p[0], 0, p[2]) + V(0, 1e-3, 0)), mat=mat, ends=('point', 'point'), rigid=True, tag=tag, bev=0.08, lit=0.25)
    for i in range(n):      # up from the belt
        a = 360 * (i + R.uniform(-0.28, 0.28)) / n; L = h * R.uniform(0.20, 0.42); k = R.uniform(-16, 16); fold([(a, b + 0.5), (a + k * 0.4, b + L * 0.5), (a + k, b + L)], R.uniform(0.8, 1.25))
        if belt is not None and belt - y0 > 4: a += R.uniform(-9, 9); fold([(a, b - 1), (a + k * 0.2, (b + y0) / 2), (a + k * 0.4, y0 + 0.6)], R.uniform(0.9, 1.35))
    if arms:
        for s in (-1, 1):
            for z in (0, 180):
                for j in range(2): a0 = z + s * (72 if z == 0 else -72); y = y1 - h * (0.16 + 0.07 * j); fold([(a0, y), (z + s * (48 if z == 0 else -48), y - h * (0.13 + 0.08 * j)), (z + s * (22 if z == 0 else -22), y - h * (0.20 + 0.15 * j))], R.uniform(0.8, 1.15))
    for j in range(2): y = b + h * (0.16 + 0.17 * j); s = R.choice((-1, 1)); fold([(-40 + 6 * s, y + h * 0.07), (-10, y), (16, y - h * 0.01), (46 + 6 * s, y + h * 0.08)], R.uniform(0.8, 1.1))
def hood_(M, p, col, mat=CLOTH, tag='hood', peak=(0.55, -0.9), seed=3):
    """a hood of soft cloth: a whole shape round the head, the opening for the face cut out of it, its hem rolled, folds from the peak down over the temples. p: what head() gives back"""
    m = M.hr; n = 18; A = [i / n * TAU for i in range(n)]
    def loop(z, w, up, lo, pinch=0.30, sag=0.0): return [p(math.sin(a) * w * (1 - pinch * max(0.0, -math.cos(a)) ** 1.5), math.cos(a) * (up if math.cos(a) > 0 else lo), z - sag * max(0.0, -math.cos(a) - 0.1)) for a in A]
    M.loft([loop(*q) for q in ((0.80, 1.09, 1.06, 1.08, 0.24, 0.34), (0.60, 1.17, 1.16, 1.14, 0.26, 0.26), (0.36, 1.21, 1.21, 1.16, 0.28, 0.16), (0.06, 1.22, 1.22, 1.16, 0.30, 0.06), (-0.26, 1.20, 1.20, 1.16), (-0.58, 1.15, 1.13, 1.14), (-0.86, 1.02, 1.00, 1.10), (-1.08, 0.80, 0.80, 1.02), (-1.22, 0.50, 0.52, 0.88))], 'Head', col, hard=[1] * n, mat=mat, rigid=True, tag=tag, bev=0.04, lit=0.2, ends=('round', 'round'))
    C_ = np.array([loop(*q) for q in ((1.70, 0.92, 0.88, 1.50, 0.16, 0.30), (0.95, 0.94, 0.90, 1.46, 0.16, 0.30), (0.62, 1.00, 0.97, 1.42, 0.18, 0.24), (0.34, 1.05, 1.03, 1.30, 0.20, 0.14), (0.04, 1.04, 1.02, 1.05, 0.24, 0.04), (-0.18, 0.86, 0.84, 0.80))]); V_, F_ = FF._c_loft(C_); M.src.append({'V': np.array(V_, float), 'F': F_, 'role': 'Head', 'col': sh(col, 0.62), 'tag': tag, 'mat': mat, 'pid': -1, 'cut': True, 'share': None, 'thin': None, 'soft': 0.02})
    hem = [q for q, a in zip(loop(0.82, 1.02, 0.985, 1.12, 0.20, 0.36), A) if math.cos(a) > -0.90]; k = [i for i, a in enumerate(A) if math.cos(a) > -0.90]; order = sorted(k, key=lambda i: ((A[i] + math.pi) % TAU)); L = loop(0.82, 1.015, 0.98, 1.12, 0.20, 0.36); M.strand([L[i] for i in order], (m * 0.095, m * 0.085), 'Head', sh(col, 1.08), sec=ngon(7, 90), n=25, mat=mat, up=lambda q, t: unit(q - p(0, 0, 0.5)), ends=('round', 'round'), rigid=True, tag=tag, bev=0.05, jag=0.04); void = hem
    a, b = peak; M.strand([p(0, 0.86, -0.20), p(0.04, 1.06 + a * 0.35, -0.66), p(0.10, 0.96 + a * 0.30, -1.06 + b * 0.18), p(0.16, 0.52, -1.28 + b * 0.35), p(0.12, 0.02, -1.24 + b * 0.30)], [(m * 0.72, m * 0.62), (m * 0.54, m * 0.46), (m * 0.36, m * 0.32), (m * 0.22, m * 0.20), (m * 0.08, m * 0.08)], 'Head', sh(col, 0.98), sec=ngon(8, 90), n=11, mat=mat, ends=('round', 'round'), rigid=True, tag=tag, jag=0.04, bev=0.08)
    for s in (-1, 1):
        for q, r in (([(0.30, 1.13, 0.30), (0.88, 0.88, -0.05), (1.18, 0.30, -0.30), (1.17, -0.40, -0.35)], 0.080), ([(0.66, 1.00, 0.45), (1.12, 0.46, 0.30), (1.19, -0.20, 0.20), (1.02, -0.86, 0.05)], 0.075), ([(0.22, 1.12, -0.35), (0.78, 0.86, -0.66), (0.98, 0.30, -0.82), (0.86, -0.50, -0.80)], 0.080)): M.strand([p(s * c[0], c[1], c[2]) for c in q], [(m * r * 0.4, m * r * 0.4), (m * r, m * r), (m * r, m * r), (m * r * 0.4, m * r * 0.4)], 'Head', col, sec=ngon(6, 90), n=10, up=(0, 0, 1), mat=mat, ends=('point', 'point'), rigid=True, tag=tag, bev=0.06)
def pauldron(M, c, n, r, bone='Body', cols=(hexc(0x8c8a86), hexc(0x7c7a78), hexc(0x94918c)), k=3, spikes=1, strap=True, fall=0.52):
    """a shoulder piece of somebody else's armour: plates that lie one over the other like roof tiles, each with a turned edge, bolts in it. c: the top of the shoulder, n: which way is out"""
    n = unit(V(n)); up = unit(V(0, 1, 0) - n * 0.0); f = unit(cross(up, n)); f = f if f[2] > 0 else -f; c = V(c)
    for i in range(k):
        t = i / max(1, k - 1); q = r * (1.0 - 0.10 * t); a0 = 0.10 + fall * i; rows = []; m_ = 9
        for j, (g, lift) in enumerate(((a0 - 0.42, 0.90), (a0 - 0.10, 1.00), (a0 + 0.24, 1.04), (a0 + 0.50, 1.07))):
            row = []
            for e in np.linspace(-1, 1, m_): b = e * (1.06 + 0.10 * t); g2 = g - 0.16 * e * e; d = up * math.cos(g2) + n * math.sin(g2); row.append(c + d * q * lift * math.cos(b * 0.90) ** 0.6 + f * q * 0.98 * math.sin(b) + n * 0.4 * i)
            rows.append(row)
        nrm = unit(up * math.cos(a0) + n * math.sin(a0)); M.sheet(rows, tuple(nrm), r * 0.085, bone, cols[i % len(cols)], hard=[1] * m_, mat=IRON, rigid=True, tag='plate', bev=0.05, lit=0.3); M.strand(rows[-1], (r * 0.075, r * 0.075), bone, sh(cols[i % len(cols)], 0.86), sec=ngon(6, 90), n=13, up=tuple(nrm), mat=IRON, ends=('round', 'round'), rigid=True, tag='plate', bev=0.05)
        for e in (1, m_ - 2): M.hull(lerp(V(rows[1][e]), V(rows[2][e]), 0.4) + unit(V(rows[1][e]) - c) * r * 0.05, r * 0.085, bone, sh(cols[2], 1.12), k=9, mat=IRON, bev=0, tag='stud')
    if spikes: a = c + unit(up * 0.80 + n * 0.62) * r * 0.98; M.strand([a, a + unit(up * 0.66 + n * 0.75) * r * 0.62], [(r * 0.20, r * 0.20), (0.15, 0.15)], bone, hexc(0xb4b0a8), sec=ngon(6), n=3, mat=IRON, ends=('open', 'point'), bev=0, rigid=True, tag='spike')
def girdle(M, p, y, n=18, out=0.5, tilt=0.0, lean=0.0, skip=('ear', 'tuft', 'nose')):
    """points round a head at height y, on whatever is there (a brow, a cap), out from it: for bands and straps that lie on it instead of floating round it"""
    S = M.outside(0); m = M.hr; Q = []
    for i in range(n):
        a = i / n * TAU; d = V(math.sin(a), 0, math.cos(a)); c = p(0, y + tilt * math.cos(a) + lean * math.sin(a), 0); h = S.ray(c + d * m * 2.6, -d, m * 2.6); r = float(np.linalg.norm(h[0] - c)) if h else m * 0.9; Q.append((c, d, min(r, m * 1.35)))
    R = [q[2] for q in Q]; R = [max(R[i], 0.5 * (R[i - 1] + R[(i + 1) % n])) for i in range(n)]      # (cloth is stretched over a hollow)
    return [c + d * (r + out) for (c, d, _), r in zip(Q, R)]
def band_on(M, p, y, h, col=CL0, bone='Head', mat=CLOTH, tails=True, tilt=0.0, out=None, tag='bandana', knot=True, t=0.05):
    m = M.hr; Q = girdle(M, p, y, out=m * 0.03 if out is None else out, tilt=tilt); M.strand(Q, (m * t, m * h), bone, col, sec=[(0, 1, 1), (50, 1.1, 1), (130, 1.1, 1), (180, 1, 1), (270, 0.8, 0)], n=len(Q) + 5, close=True, up=(0, 1, 0), mat=mat, bev=0.06, rigid=True, tag=tag); b = Q[len(Q) // 2]
    if tails:
        for s in (-1, 1): M.strip(b + V(s * m * 0.10, 0, 0), (s * 0.35, -0.8, -0.6), m * 0.95, m * 0.34, bone, sh(col, 0.92 + 0.1 * (s > 0)), (0, 0.4, -1), mat=mat, wave=0.8)
    if knot: M.hull(b + V(0, 0, -m * 0.05), (m * 0.17, m * 0.16, m * 0.13), bone, col, k=10, mat=mat, tag=tag, bev=0.1)
    return Q
