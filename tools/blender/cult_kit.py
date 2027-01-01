# What the Candleheads are made of (NOTES 605): they have poured wax over themselves until nothing else was left, and put a wick in. A head is the stump of a candle with a face melted into it, and the light
# is inside: it shows through the eyes and the mouth. Robes, cowls, sleeves like bells; wax has run down over all of it. Shared by cul_*.py; bones come from bone_kit.py.
from bone_kit import *
import folk_face as ff
WAX_DYE = [0xe8d8a8, 0xdcc890, 0xf0e4c0, 0xd2b884]; ROBE_DYE = [0x8a2430, 0x76202e, 0x94342c, 0x6a2240]
LIT, LITC = hexc(0xff9a30), hexc(0xffe07a)
fw.SOFT.update({'wax': 0.7, 'waxh': 0.55, 'drip': 0.50, 'wbrow': 0.70, 'hole': 0.0, 'pool': 0.0, 'wstr': 0.25, 'cowl': 0.8})

SOFT9 = [(i * 40, 1, 0) for i in range(9)]
def wax_whole(M, tris=(1700, 520)):
    """all the wax on him is one surface: what ran down beside each other runs together"""
    M.sew('plainwax', ('wax',), tris=tris, soft=0.9, n=90)

def wpaint(M, top=None, y0=0.0, y1=1.0):
    """wax: paler toward the flame, where the light goes through it, dirtier below"""
    a, b, d = sh(M.st(2), 0.94), sh(M.st(1), 1.10), mixc(M.st(0), hexc(0x6a3c18), 0.55)
    def f(q, n, t=None): u = sstep(y0, y1, float(q[1])); s = math.sin(float(q[0]) * 0.5 + 2.0 * math.sin(float(q[1]) * 0.21)) * math.sin(float(q[2]) * 0.43); return mixc(mixc(a, b, u), d, 0.20 * max(0.0, s - 0.35) + 0.14 * (1 - u))
    return f
def waxhead(M, c, r, tall=1.20, eye=(0.40, 0.14, 0.24, 0.20), slant=0.35, mouth=(0.50, -0.42, 0.13, 0.10), strings=3, nose=(0.34, 0.30), drips=11, flame=1.15, seed=1, lean=0.0, wide=1.0, sag=0.0, round_=False, wick=True, bone='Head', jawk=1.0):
    """c: the middle of the face; r: half its width, height, depth. eye: how far apart, how high, how wide, how high the holes. mouth: half its width, where, half its height, how far the corners go up.
    round_: a mouth like an o (he sings). strings: threads of wax across the mouth. drips: how much has run down. -> p, and M.wickp: where the flame stands"""
    w, h, d = r; cx, cy, cz = c; p = lambda x, y, z: V(cx + x * w + lean * max(0.0, y) ** 2 * w, cy + y * h, cz + z * d); m = (w + h + d) / 3; R = random.Random(seed * 7 + 3); col = wpaint(M, None, cy - h, cy + tall * h); K = 18; M.hp = p; M.hr = m; M.skinkind = 6
    prof = [(-1.02, 0.70), (-0.86, 0.90), (-0.62, 1.00 + sag), (-0.30, 1.02 + sag * 0.7), (0.05, 0.97), (0.40, 0.94), (0.72, 0.93), (tall - 0.18, 0.95), (tall - 0.05, 0.99), (tall, 0.90)]; wob = [R.uniform(-0.03, 0.03) for _ in range(K)]
    rad = lambda y: float(np.interp(y, [q[0] for q in prof], [q[1] for q in prof])); top_ = lambda a: 0.07 * math.sin(a * 2 + seed) + 0.05 * math.sin(a * 3 + 1.7 * seed)
    M.loft([[p(math.sin(a) * k * wide * (1 + wob[j]), y + (top_(a) * sstep(tall - 0.5, tall, y)), math.cos(a) * k * (1 + wob[(j + 5) % K])) for j, a in enumerate([i / K * TAU for i in range(K)])] for y, k in prof], bone, col, hard=[1] * K, mat=GSKIN, bev=0.1, ends=('round', 'round'), rigid=True, tag='waxh')
    V_, F_ = ff.egg(p(0.0, tall + 0.10, 0.0), (0.74 * w, 0.34 * h, 0.74 * d)); M.cut_(V_, F_, bone, lambda q, n, t=None: mixc(sh(M.st(1), 1.1), hexc(0xffc060), 0.45), 'pool')      # the pool the wick stands in
    sf = lambda a, y, o=0.0: p(math.sin(a) * (rad(y) * wide + o), y, math.cos(a) * (rad(y) + o)); ex, ey, ew, eh = eye
    for i in range(drips):      # what has run down: thick at its end; none over an eye
        a = (i + 0.5 * R.uniform(-0.7, 0.7)) / drips * TAU + 0.12; fa = abs((a + math.pi) % TAU - math.pi); y0 = tall - 0.02 + top_(a); low = ey + eh * 1.9 if 0.18 < fa < 0.85 else -1.05 if fa > 1.2 else -0.10; y1 = max(low, tall - (tall + 1.0) * R.uniform(0.40, 1.0)); q = 0.115 * R.uniform(0.8, 1.25); n = 6
        M.strand([sf(a + 0.05 * math.sin(k * 1.7 + i), lerp(y0, y1, k / (n - 1)), 0.01) for k in range(n)], [(q * w * 1.1, q * d * 0.8)] + [(q * w * (0.95 + 0.08 * k), q * d * (0.72 + 0.08 * k)) for k in range(n - 2)] + [(q * w * 1.45, q * d * 1.30)], bone, col, sec=ngon(7, 90), n=11, mat=GSKIN, up=lambda q_, t: unit(V(q_[0] - cx, 1e-3, q_[2] - cz)), ends=('round', 'round'), rigid=True, tag='drip', bev=0.08)
    for s in (-1, 1):      # brows: a roll of wax that sags toward the nose
        b = [p(s * (ex - ew * 1.15), ey + eh * 0.72 - slant * 0.14, 0.97), p(s * ex, ey + eh * 1.28 + slant * 0.06, 0.98), p(s * (ex + ew * 1.25), ey + eh * 1.15 + slant * 0.36, 0.72)]; M.strand(b, [(0.09 * m, 0.09 * m), (0.14 * m, 0.15 * m), (0.07 * m, 0.08 * m)], bone, col, sec=ngon(7), n=7, mat=GSKIN, up=(0, 0, 1), ends=('round', 'round'), tag='wbrow', bev=0.08)
        M.strand([p(s * (ex - ew * 0.9), ey - eh * 1.15, 0.97), p(s * (ex + ew * 0.3), ey - eh * 1.45, 0.96), p(s * (ex + ew * 1.25), ey - eh * 0.9, 0.76)], [(0.05 * m, 0.06 * m), (0.09 * m, 0.11 * m), (0.05 * m, 0.06 * m)], bone, col, sec=ngon(7), n=7, mat=GSKIN, up=(0, 0, 1), ends=('round', 'round'), tag='wbrow', bev=0.08)      # bags under them
    L, dr = nose; M.strand([p(0, ey + 0.34, 0.88), p(0, ey + 0.02, 1.02), p(0, ey - dr * 0.6, 1.02 + L * 0.85), p(0, ey - dr * 1.25, 0.98 + L)], [(0.10 * m, 0.09 * m), (0.14 * m, 0.13 * m), (0.17 * m, 0.16 * m), (0.19 * m, 0.20 * m)], bone, col, sec=ngon(8), n=9, mat=GSKIN, up=(0, 0, 1), ends=('round', 'round'), tag='wbrow', bev=0.08)
    mw, my, mh, up_ = mouth; low = lambda q: (q[1] - cy) / h < my + up_ * ((q[0] - cx) / (w * mw)) ** 2; lc = lambda x: my + up_ * (x / mw) ** 2
    for s_, o, tg in ((1, 1.0, 'wbrow'), (-1, 1.15, 'jaw')): M.strand([p(x * mw * 1.08, lc(x * mw) + s_ * (mh * math.sqrt(max(0.02, 1 - x * x)) * (1.0 if not round_ else 1.25) + 0.06) * (1 if s_ > 0 else jawk), math.cos(x * mw * 1.1) * (rad(my) + 0.0) - 0.02) for x in (-1, -0.6, -0.2, 0.2, 0.6, 1)], [(0.05 * m, 0.05 * m), (0.08 * m * o, 0.10 * m * o), (0.095 * m * o, 0.12 * m * o), (0.095 * m * o, 0.12 * m * o), (0.08 * m * o, 0.10 * m * o), (0.05 * m, 0.05 * m)], bone, col, sec=ngon(7), n=13, mat=GSKIN, up=(0, 0, 1), ends=('round', 'round'), tag=tg, bev=0.08)
    M.hull(p(0, my - 0.44, 0.74), (0.46 * w * wide, 0.22 * h, 0.30 * d), bone, col, k=18, jit=0.05, mat=GSKIN, tag='jaw', bev=0.1)      # a chin
    for i in range(5): x = (i - 2) * 0.17 + R.uniform(-.04, .04); z = math.cos(x * 1.2) * 0.92; l = R.uniform(0.18, 0.46) * (1.2 - 0.25 * abs(i - 2)); q = 0.085 * m * R.uniform(0.85, 1.2); M.strand([p(x, my - 0.42, z), p(x * 1.05, my - 0.62, z + 0.02), p(x * 1.05, my - 0.62 - l, z - 0.06)], [(q, q), (q * 0.9, q * 0.9), (q * 1.35, q * 1.4)], bone, col, sec=ngon(7), n=6, mat=GSKIN, up=(0, 0, 1), ends=('round', 'round'), tag='jaw', bev=0.08)
    # ---- the holes, and the light behind them
    glowc = lambda q, n, t=None: mixc(LIT, LITC, 0.45); inn = lambda q, n, t=None: mixc(hexc(0xd86a1c), LITC, 0.35 * sstep(0.95, 0.55, (float(q[2]) - cz) / d)); dz = 0.62
    for s in (-1, 1):
        out = unit(V(s * 0.30, 0.02, 1)); ax = unit(cross((0, 1, 0), out)); a_ = s * slant * 0.85; X = ax * math.cos(a_) + V(0, 1, 0) * math.sin(a_); Y = cross(out, X); e = p(s * ex, ey, 0.90); M.cut_(*ff.egg(e, (ew * w, eh * h, 0.40 * d), (X, Y, out)), bone, inn, 'hole')
        i0 = len(M.P); q = p(s * ex * 0.96, ey, dz); M.shard([q + X * math.cos(b) * ew * w * 1.02 + Y * math.sin(b) * eh * h * 1.02 for b in [k / 10 * TAU for k in range(10)]], tuple(out), 0.4, bone, LIT, bev=0, dome=eh * h * 0.35, mat=EYE, tag='ember', lit=1.0); q2 = q + out * eh * h * 0.40; M.shard([q2 + X * math.cos(b) * ew * w * 0.50 + Y * math.sin(b) * eh * h * 0.50 for b in [k / 8 * TAU for k in range(8)]], tuple(out), 0.3, bone, LITC, bev=0, mat=EYE, tag='ember', lit=1.0); M.glow.update(range(i0, len(M.P)))
    hv = lambda x: mh * math.sqrt(max(0.0, 1 - x * x)) * ((1.25 if round_ else 1.0) + (0.0 if round_ else 0.22 * math.sin(x * 9 + seed))); share = lambda q: (lambda k: {'Jaw': k, 'Head': 1 - k})(sstep(my + 0.5 * mh + up_ * ((q[0] - cx) / (w * mw)) ** 2, my - 0.5 * mh + up_ * ((q[0] - cx) / (w * mw)) ** 2, (q[1] - cy) / h))
    G = [];
    for x in np.linspace(-0.985, 0.985, 11): X_ = x * mw; zo = math.cos(X_ * 1.15) * 1.02 + 0.30; zi = math.cos(X_ * 1.15) * 0.56; k = max(0.012, hv(x)); G.append([p(X_, lc(X_) + k, zo), p(X_, lc(X_) + k, zi), p(X_ * 0.98, lc(X_) - k, zi), p(X_, lc(X_) - k, zo)])
    M.cut_(*ff._c_loft(np.array(G)), bone, inn, 'hole', share)
    i0 = len(M.P); M.sheet([[p(x * mw * 1.0, lc(x * mw) + s_ * (hv(x) * 1.5 + 0.03), math.cos(x * mw * 1.15) * 0.60) for x in np.linspace(-1, 1, 7)] for s_ in (1, 0, -1)], (0, 0, 1), 0.3, bone, lambda q, n, t: mixc(LITC, LIT, min(1.0, abs((float(q[1]) - cy) / h - lc((float(q[0]) - cx) / w)) / mh * 0.7)), hard=[1] * 7, mat=EYE, rigid=True, tag='ember', bev=0, lit=1.0); M.glow.update(range(i0, len(M.P)))
    for i in range(strings): x = ((i + 0.5) / strings * 2 - 1) * 0.72 + R.uniform(-0.06, 0.06); X_ = x * mw; z = math.cos(X_ * 1.15) * 0.94; k = hv(x) + 0.05; q = 0.045 * m * R.uniform(0.9, 1.4); M.strand([p(X_, lc(X_) + k, z), p(X_ + 0.01, lc(X_), z), p(X_ + R.uniform(-.03, .03), lc(X_) - k, z)], [(q * 1.7, q * 1.6), (q * 0.75, q * 0.75), (q * 1.6, q * 1.6)], bone, lambda q_, n, t: mixc(col(q_, n), hexc(0xffb050), 0.35), sec=ngon(6), n=6, mat=PLAIN, up=(0, 0, 1), rigid=True, ends=('round', 'round'), tag='wstr_', bev=0.05, lit=0.5)
    M.jnt['Head'] = [[cx, float(p(0, my + 0.10, 0)[1]), float(p(0, 0, 0.05)[2])], [cx, float(p(0, -1, 0)[1]), float(p(0, 0, 0.6)[2])]]; M.wickp = p(0, tall - 0.20, 0)
    if wick: W0 = M.wickp; M.strand([W0 - V(0, 1, 0), W0 + V(0.4, m * 0.16, 0), W0 + V(-0.3, m * 0.30, 0.3)], [m * 0.045, m * 0.045, m * 0.06], bone, DEEP, sec=ngon(5), n=4, mat=PLAIN, bev=0, rigid=True, tag='line'); M.part('Ears', tuple(float(x) for x in W0 + V(0, m * 0.18, 0))); M.jnt['Ears'] = [[0.0, float(W0[1]), 0], [1.0, float(W0[1]), 0]]; fire(M, W0 + V(0, m * 0.20, 0), m * 0.36 * flame, 'Ears', up=(0.02, 1, 0), tongues=5)      # the flame has a joint of its own: it leans back when he runs (src/bone_moves.js)
    return p
def robe(M, RB, col=CL0, belt=None, seed=12, r=1.7, ragged=7, fold=0.15, y1=None, n=12, tris=(4200, 1250), k=16, tags=(), arms=True):
    """a robe from the hem to the collar with folds in it; what else belongs to it (sleeves, a cowl) is sewn on by its tag"""
    y1 = RB[-1][0] if y1 is None else y1; crumple(M, RB, col, 2, y1, seed=seed, r=r, belt=belt, n=n, arms=arms); M.trunk(RB, k=k, col=col, mat=CLOTH, ragged=ragged, fold=fold, ends=('open', 'round'), tag='robe', lit=0.2); M.sew('robe', ('robe', 'sleeve', 'crumple', 'cowl') + tuple(tags), tris=tris)
def bell(M, s, a, e, w, r, col=CL0, open_=2.5, end=0.74, bone=None, hang=0.0):
    """a sleeve that is wide at the hand"""
    bone = bone or ('ArmFront' if s > 0 else 'ArmBack'); a, e, w = V(a), V(e), V(w); q = lerp(e, w, end); M.strand([a + V(0, r * 0.3, 0), lerp(a, e, 0.5), e, lerp(e, w, end * 0.5) - V(0, hang * 0.4, 0), q - V(0, hang, 0)], [r * 1.55, r * 1.55, r * 1.72, (r * (1.72 + open_) / 2, r * (1.85 + open_) / 2), (r * open_ * 0.92, r * open_ * 1.10)], bone, col, sec=ngon(10, 80), n=12, mat=CLOTH, up=(0, 1, 0.001), ends=('round', 'open'), jag=0.05, bev=0.08, tag='sleeve', lit=0.25); M.strand([q - V(0, hang, 0) + (w - e) * 0.012, q - V(0, hang, 0)], [(r * open_ * 0.80, r * open_ * 0.96), (r * open_ * 0.78, r * open_ * 0.94)], bone, hexc(0x1e0c10), sec=ngon(10, 80), n=2, mat=CLOTH, up=(0, 1, 0.001), ends=('round', 'open'), tag='plain', rigid=True, bev=0)
    yk = V(a[0] * 0.25, a[1] - r * 0.5, a[2] + r * 0.1); M.strand([yk, lerp(yk, a, 0.6) + V(0, r * 0.25, 0), a], [r * 2.1, r * 1.9, r * 1.5], 'Body', col, sec=ngon(9, 80), n=5, mat=CLOTH, up=(0, 0, 1), ends=('round', 'round'), bev=0.1, tag='sleeve', lit=0.3)
def cowl(M, y, z, w, d, col=CL0, h=7.0, back=22.0, tag='cowl', lean=0.0):
    """a hood that is down: a thick roll round the neck, higher behind, and the hood itself hanging on the back"""
    for i, (k, dy, t_) in enumerate(((1.0, 0.0, 1.0), (1.18, -h * 0.72, 0.95))): M.strand([(math.sin(a) * w * k, y + dy - math.cos(a) * h * 0.55 + 0.5 * math.sin(a * 3 + i), z + math.cos(a) * d * k) for a in [j / 14 * TAU for j in range(14)]], (h * 0.52 * t_, h * 0.50 * t_), 'Body', sh(col, 1.0 - 0.08 * i), sec=ngon(8), n=22, close=True, up=(0, 1, 0), mat=CLOTH, tag=tag, bev=0.08, lit=0.25)
    b = V(0, y + h * 0.35, z - d * 1.02); M.strand([b, b + V(0, -back * 0.28, -h * 0.9), b + V(0, -back * 0.66, -h * 0.9), b + V(0, -back, -h * 0.1)], [(w * 0.78, h * 0.62), (w * 0.84, h * 0.86), (w * 0.52, h * 0.66), (w * 0.12, h * 0.16)], 'Body', sh(col, 0.95), sec=ngon(9), n=9, mat=CLOTH, up=(0, 0, 1), ends=('round', 'round'), rigid=True, tag=tag, bev=0.08, lit=0.25)
def spill(M, at, n=7, r=2.6, frm=(0, 0, 1), bone='Body', seed=5, L=(8, 26), out=0.5):
    """wax that has run down over cloth: tongues side by side, each from under the collar, no two as long or as wide; they run into each other at the top. at: points along the collar"""
    R = random.Random(seed); wc = lambda q, nn, t: mixc(WAX, WAXL, 0.5 * sstep(-0.2, 0.9, float(nn[1]))); A_ = Axis([V(q) for q in at], [1] * len(at))
    for i in range(n):
        q = A_.C[int((i + 0.5 + R.uniform(-0.25, 0.25)) / n * (A_.n - 1))]; f = unit(V(frm(q) if callable(frm) else frm)); u = 1 - abs((i + 0.5) / n * 2 - 1); l = lerp(L[0], L[1], R.random() * (0.55 + 0.45 * u)); k = r * R.uniform(0.75, 1.35); sx = R.uniform(-1.2, 1.2); Q = M.lay([q + V(sx * t, -l * t, 0) for t in (0.0, 0.33, 0.66, 1.0)], out, frm)
        M.strand(Q, [(k * 1.5, k * 0.55), (k * 1.05, k * 0.60), (k * 0.80, k * 0.60), (k * 1.15, k * 0.85)], bone, wc, sec=SOFT9, n=10, mat=PLAIN, up=tuple(f), ends=('round', 'round'), rigid=True, tag='wax', bev=0, lit=0.35)
def wrists(M, s, w, r, e):
    """wax round a wrist, run down from the candle"""
    ring_(M, V(w) * 0.9 + V(e) * 0.1, unit(V(w) - V(e)), r * 1.15, (r * 0.34, r * 0.5), 'ArmFront' if s > 0 else 'ArmBack', WAX, mat=PLAIN, k=9, sec=ngon(6))
