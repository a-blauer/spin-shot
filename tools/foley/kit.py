"""The gnome workshop: every sound of the game is made here out of things (NOTES 573). No oscillators swept up and down, no bursts of filtered hiss, no little rising tunes.
   A sound is a contact between things: a mallet and a clay pot, a nail and a plank, a hand and a leather bag. What a thing sounds like follows from what it is:
     body      its modes, from its shape (bar, tine, board, disc, cup, skin, tube, lump) and what it is made of (how fast each mode dies)
     contact   how long the two touch (soft and heavy: long; small and hard: short), where, how often (things bounce, rattle and settle)
     rubbing   a tip read over a rough surface at the speed it moves; creaks let go and catch again
     crowds    many small contacts, each its own size: gravel, seeds, a pouch of coins, splinters
     air       wind past a stick, breath over a bottle, a bellows, powder going off as a crowd of small blasts
     water     bubbles, each as big as it is
     throats   a tube of flesh with a wide and a narrow part, and folds that slap shut unevenly
   Times in seconds, Hz, world sounds mono."""
import numpy as np, os, json, subprocess, re, math
import numba as nb
from scipy import signal
from scipy.signal import fftconvolve
SR = 44100
HERE = os.path.dirname(os.path.abspath(__file__)); OUT = HERE + '/out'
R = np.random.default_rng(1)
def seed(*s):
    global R
    R = np.random.default_rng([zlib_(q) if isinstance(q, str) else int(q) for q in s]); return R
def zlib_(s):
    import zlib; return zlib.crc32(s.encode())
def u(a, b): return float(R.uniform(a, b))
def n_(d): return max(1, int(round(d * SR)))
def t_(d): return np.arange(n_(d)) / SR
def db(x): return 10 ** (x / 20)
def nrm(x, p=1.0): x = np.asarray(x, float); return x * (p / (np.abs(x).max() + 1e-12))
def env(pts, d, exp=False):
    t = t_(d); xs = [p[0] for p in pts]; ys = [p[1] for p in pts]; return np.exp(np.interp(t, xs, np.log(np.maximum(ys, 1e-6)))) if exp else np.interp(t, xs, ys)
def soft(pts, d):
    """a curve through the points with no corners"""
    from scipy.interpolate import PchipInterpolator
    xs = [p[0] for p in pts]; ys = [p[1] for p in pts]; t = np.clip(t_(d), xs[0], xs[-1]); return PchipInterpolator(xs, ys)(t)
def fade(x, a=0.0004, r=0.012):
    x = np.array(x, float); na, nr = min(len(x) // 2, n_(a)), min(len(x) // 2, n_(r)); w = np.ones(len(x)); w[:na] = np.linspace(0, 1, na); w[-nr:] *= 0.5 * (1 + np.cos(np.linspace(0, np.pi, nr))); return (x.T * w).T
def lay(*parts, d=None):
    """things put together: x, or (x, when), or (x, when, how much)"""
    it = [(p, 0.0, 1.0) if not isinstance(p, tuple) else (p[0], p[1], p[2] if len(p) > 2 else 1.0) for p in parts]; st = any(np.ndim(p[0]) == 2 for p in it); n = n_(d) if d else max(int(round(max(s, 0) * SR)) + len(x) for x, s, g in it)
    o = np.zeros((n, 2)) if st else np.zeros(n)
    for x, s, g in it:
        x = np.asarray(x, float); i = int(round(max(0, s) * SR)); j = min(n, i + len(x))
        if j <= i: continue
        if st and x.ndim == 1: x = np.stack([x, x], 1) * 0.7071
        o[i:j] += g * x[:j - i]
    return o
def _sos(k, f, o): f = np.clip(np.asarray(f, float), 12, SR / 2 - 300); return signal.butter(o, f if np.ndim(f) == 0 else list(f), btype=k, fs=SR, output='sos')
def lp(x, f, o=2): return signal.sosfilt(_sos('low', f, o), x, axis=0)
def hp(x, f, o=2): return signal.sosfilt(_sos('high', f, o), x, axis=0)
def bp(x, a, b, o=1): return signal.sosfilt(_sos('band', (a, b), o), x, axis=0)
def shelf(x, f, g, high=True):
    A = db(g / 2); w = 2 * np.pi * f / SR; c, s = np.cos(w), np.sin(w); al = s / 2 * np.sqrt(2); q = 2 * np.sqrt(A) * al; e = 1 if high else -1
    b = [A * ((A + 1) + e * (A - 1) * c + q), -2 * e * A * ((A - 1) + e * (A + 1) * c), A * ((A + 1) + e * (A - 1) * c - q)]; a = [(A + 1) - e * (A - 1) * c + q, 2 * e * ((A - 1) - e * (A + 1) * c), (A + 1) - e * (A - 1) * c - q]; return signal.lfilter(np.array(b) / a[0], np.array(a) / a[0], x, axis=0)
def peak(x, f, g, q=1.0):
    A = db(g / 2); w = 2 * np.pi * f / SR; al = np.sin(w) / (2 * q); b = [1 + al * A, -2 * np.cos(w), 1 - al * A]; a = [1 + al / A, -2 * np.cos(w), 1 - al / A]; return signal.lfilter(np.array(b) / a[0], np.array(a) / a[0], x, axis=0)
def drive(x, k=2.0, even=0.0): x = np.asarray(x, float); y = np.tanh(k * (x + even * x * x)); return y / (np.abs(y).max() + 1e-12) * np.abs(x).max()
def warp(x, ratio):
    """played faster (ratio a number or a curve): a smaller thing"""
    if np.ndim(ratio) == 0: m = int(len(x) / ratio); return np.interp(np.arange(m) * ratio, np.arange(len(x)), x)
    p = np.cumsum(ratio); p = p[p < len(x) - 1]; return np.interp(p, np.arange(len(x)), x)

# ================================================================== bodies
# what things are made of: (how much a mode loses in a turn, how much it loses whatever its pitch [1/s], more for the high ones [1/s per kHz^2])
MAT = dict(steel=(0.0011, 3, 1.2), iron=(0.003, 7, 3), brass=(0.0016, 4, 1.6), copper=(0.0028, 6, 2.2), tin=(0.0055, 12, 5), glass=(0.0022, 6, 1.5), clay=(0.010, 14, 9), pot=(0.018, 25, 14), stone=(0.020, 45, 12), bone=(0.026, 40, 14), horn=(0.03, 40, 18),
           oak=(0.020, 26, 26), pine=(0.030, 30, 34), box=(0.013, 16, 14), bark=(0.07, 60, 60), leather=(0.16, 60, 120), skin=(0.05, 14, 40), cork=(0.17, 90, 90), cap=(0.22, 60, 160), stalk=(0.12, 60, 70), shell=(0.016, 40, 8), rope=(0.2, 50, 100), ice=(0.007, 25, 5), gold=(0.004, 9, 3), lead=(0.02, 30, 14), flesh=(0.30, 80, 200), paper=(0.12, 90, 60))
def tau(f, m, k=1.0):
    e, c, h = MAT[m] if isinstance(m, str) else m; f = np.asarray(f, float); return k / (np.pi * f * e + c + h * (f / 1000) ** 2)
def body(fs, gs, m, k=1.0, wob=0.0, top=17000):
    fs = np.asarray(fs, float); gs = np.asarray(gs, float)
    if wob: fs = fs * (1 + wob * R.standard_normal(len(fs)))
    q = (fs > 25) & (fs < top) & (np.abs(gs) > 1e-5); fs, gs = fs[q], gs[q]; return np.stack([fs, tau(fs, m, k), gs])
def join(*b): return np.concatenate(b, 1)
def gain(b, g): b = b.copy(); b[2] *= g; return b
def tune(b, k): b = b.copy(); b[0] *= k; b[1] /= k; return b
_FF = [4.7300, 7.8532, 10.9956, 14.1372, 17.2788, 20.4204, 23.5619, 26.7035, 29.8451]; _CF = [1.8751, 4.6941, 7.8548, 10.9955, 14.1372, 17.2788, 20.4204]
def _shape(b, x, cf=False):
    s = (np.cosh(b) - np.cos(b)) / (np.sinh(b) - np.sin(b)) if not cf else (np.cosh(b) + np.cos(b)) / (np.sinh(b) + np.sin(b)); sg = 1 if not cf else -1
    return np.cosh(b * x) + sg * np.cos(b * x) - s * (np.sinh(b * x) + sg * np.sin(b * x))
def bar(f, m, at=0.22, ear=0.97, k=1.0, n=9, twist=0.25):
    """a rod or stave lying loose: f its lowest note"""
    fs = [f * (b / _FF[0]) ** 2 for b in _FF[:n]]; gs = [_shape(b, at) * _shape(b, ear) / 4 for b in _FF[:n]]; tw = [f * u(2.1, 2.6) * (i + 1) for i in range(5)]; return join(body(fs, gs, m, k, 0.006), body(tw, [twist * 0.7 ** i * u(0.5, 1) for i in range(5)], m, k * 0.8))
def tine(f, m='steel', at=0.93, k=1.0, n=6, bright=1.0):
    """a tongue held at one end: a thumb piano, a ruler over the edge of a table, a latch spring"""
    fs = [f * (b / _CF[0]) ** 2 * (0.93 if i else 1) for i, b in enumerate(_CF[:n])]; gs = [_shape(b, at, True) / 2 * bright ** i for i, b in enumerate(_CF[:n])]; return body(fs, gs, m, k, 0.004)
def board(f, m='oak', a=1.6, grain=3.4, at=(0.31, 0.38), ear=(0.62, 0.55), k=1.0, top=9000, held=0.0):
    """a plank or a door: f the lowest, a how long it is to its width, grain how much stiffer along the wood"""
    L = []
    for i in range(1, 15):
        for j in range(1, 15):
            q = math.sqrt((grain * (i / a) ** 2) ** 2 + 2 * grain * 0.55 * (i / a) ** 2 * j ** 2 + j ** 4); L.append((q, math.sin(i * math.pi * at[0]) * math.sin(j * math.pi * at[1]) * math.sin(i * math.pi * ear[0]) * math.sin(j * math.pi * ear[1]) * 2 / (1 + 0.04 * i * j)))
    q0 = min(l[0] for l in L); fs = np.array([f * l[0] / q0 for l in L]); gs = np.array([l[1] for l in L]); return body(fs, gs * (fs / f) ** 0.55, m, k * (1 - held), 0.01, top)
_DISC = [(5.25, 1), (9.08, .8), (12.23, .9), (20.52, .7), (21.6, .8), (33.1, .65), (35.25, .55), (38.55, .4), (46.2, .5), (52.9, .4), (59.9, .3), (61.0, .35), (73.4, .28), (77.8, .28), (90, .2), (96, .22), (110, .16), (117, .16)]
def disc(f, m='brass', k=1.0, edge=1.0, split=0.004):
    """a coin, a lid, a cog, a saw blade"""
    fs, gs = [], []
    for i, (l, g) in enumerate(_DISC): s = split * u(0.4, 1.6); g = g * u(0.5, 1) * (edge if i % 3 == 0 else 1); fs += [f * l / 5.25 * (1 - s), f * l / 5.25 * (1 + s)]; gs += [g * 0.6, g * u(0.2, 0.6)]
    return body(fs, gs, m, k)
def cup(f, m='clay', k=1.0, n=8, split=0.008, air=None, tall=1.0):
    """a pot, mug, bell or helmet: rings in 2, 3, 4 … waves round its rim, each in two that are not quite the same. air: the note of the air in it, how loud"""
    fs, gs = [], []; r0 = 6 / math.sqrt(5)
    for q in range(2, 2 + n):
        r = q * (q * q - 1) / math.sqrt(q * q + 1) / r0; s = split * u(0.3, 1.7); g = 1 / (q - 1) ** 0.55 * u(0.6, 1); fs += [f * r * (1 - s), f * r * (1 + s)]; gs += [g, g * u(0.3, 0.9)]
        for z in (1, 2): fs.append(f * math.sqrt(r * r + (z * 2.3 * tall) ** 2) * u(0.98, 1.02)); gs.append(g * 0.4 / z * u(0.4, 1))
    b = body(fs, gs, m, k); return b if not air else join(b, np.array([[air[0]], [air[2] if len(air) > 2 else 6 / air[0]], [air[1]]]))
_SKIN = [(1, 1), (1.594, .9), (2.136, .75), (2.296, .5), (2.653, .6), (2.918, .45), (3.156, .45), (3.501, .35), (3.6, .3), (3.652, .3), (4.06, .25), (4.15, .22), (4.6, .2), (4.83, .15), (5.13, .15)]
def skin(f, m='skin', k=1.0, edge=0.5, air=0.35):
    """a drum. edge 0: hit in the middle … 1 at the rim"""
    return body([f * r * (1 + air * 0.12 * (i == 0)) for i, (r, g) in enumerate(_SKIN)], [r ** 0.7 * g * ((1 - edge * 0.7) if i in (0, 3, 8) else (0.15 + edge)) * u(0.7, 1) for i, (r, g) in enumerate(_SKIN)], m, k, 0.004)
def lump(f, m='stone', n=26, k=1.0, slope=0.55, spread=1.0, top=12000):
    """a block with no fine shape: many modes close together, more of them the higher"""
    q = 1 + np.sort(R.uniform(0, 1, n) ** 0.75) * 11 * spread; q[0] = 1; g = q ** -slope * R.uniform(0.35, 1, n) * R.choice([-1, 1], n); g[0] = 1; return body(f * q, g, m, k, 0, top)
def tube(f, q=14, n=6, shut=False, g=0.7):
    """the air in a pipe or a barrel"""
    fs = [f * (2 * i + 1 if shut else i + 1) for i in range(n)]; return np.array([fs, [q / (np.pi * x) * (1 + 0.3 * i) for i, x in enumerate(fs)], [g ** i for i in range(n)]])

@nb.njit(cache=True, fastmath=True)
def _ring(f, tau, g, x, n, sr):
    y = np.zeros(n); m = len(x)
    for k in range(len(f)):
        w = 2 * math.pi * f[k] / sr; r = math.exp(-1 / (tau[k] * sr)); a1 = 2 * r * math.cos(w); a2 = -r * r; b = g[k] * math.sin(w); y1 = 0.0; y2 = 0.0; x1 = 0.0
        last = m + int(min(n, tau[k] * sr * 9))
        for i in range(min(n, last)):
            v = b * x1 + a1 * y1 + a2 * y2; x1 = x[i] if i < m else 0.0; y2 = y1; y1 = v; y[i] += v
    return y
def ring(b, x, d=None):
    """what the body answers to a push x"""
    n = n_(d) if d else len(x) + n_(min(6.0, float(b[1].max()) * 7)); return _ring(b[0], b[1], b[2], np.asarray(x, float), n, SR)
def push(ms, rough=0.0, p=1.5):
    """how two things press together: ms long. Hard and small 0.05 … a fist in a sack 15"""
    n = max(2, int(round(ms / 1000 * SR))); x = np.sin(np.pi * (np.arange(n) + 0.5) / n) ** p
    if rough: x = x * (1 + rough * lp(R.standard_normal(n), min(18000, 6000 / max(ms, 0.3)), 1) * 2.5)
    return x / x.sum() * 12
def hit(b, ms=0.5, d=None, rough=0.2, touch=0.10):
    """one blow. touch: the dull tick of the contact itself"""
    p = push(ms, rough); y = ring(b, p, d); q = np.zeros(len(y)); k = np.diff(np.concatenate([[0], p, [0]])); q[:min(len(k), len(q))] = k[:len(q)]; return y + touch * np.abs(y).max() / (np.abs(q).max() + 1e-9) * q
def bounces(h=0.10, e=0.55, n=9, t0=0.0, jit=0.05):
    """when a dropped thing touches down again: (when, how hard)"""
    t, v, o = t0, 1.0, []
    for i in range(n): o.append((t, v)); v *= e * u(1 - jit, 1 + jit); t += h * 2 * v ** 1.0
    return [q for q in o if q[1] > 0.02]
def rattle(make, when, d=None):
    """the same thing hit again and again, a little different each time: when = [(time, force), …]; make(force, i)"""
    return lay(*[(make(v, i), t, v) for i, (t, v) in enumerate(when)], d=d)
def crowd(grains, times, amps, d):
    """a great many small contacts. grains: a list of sounds; which one, when, how loud"""
    o = np.zeros(n_(d)); k = R.integers(0, len(grains), len(times))
    for t, a, g in zip(times, amps, k): i = int(t * SR); x = grains[g]; j = min(len(o), i + len(x)); o[i:j] += a * x[:j - i] if j > i else 0
    return o
def when(d, rate, rate2=None, shape=None):
    """moments strewn over d seconds: so many a second, thinning out to rate2"""
    r2 = rate if rate2 is None else rate2; top = max(rate, r2) if shape is None else rate; n = R.poisson(top * d); t = np.sort(R.uniform(0, d, n)); p = (rate * (r2 / rate) ** (t / d)) / top if shape is None else np.interp(t / d, np.linspace(0, 1, len(shape)), shape); return t[R.random(n) < p]
def heavy(n, a=1.6, lo=0.05): return np.minimum(1, lo * (1 - R.random(n)) ** (-1 / a))      # few big, many small
def grains(kind, n=10, size=1.0):
    """small things, n different ones of a kind"""
    o = []
    for i in range(n):
        s = size * u(0.7, 1.5)
        if kind == 'grit': b = lump(u(2600, 5200) / s, 'stone', 9, 0.6); x = hit(b, u(0.04, 0.10) * s, 0.02)
        elif kind == 'pebble': b = lump(u(1300, 2600) / s, 'stone', 12, 0.8); x = hit(b, u(0.09, 0.2) * s, 0.04)
        elif kind == 'rock': b = lump(u(320, 800) / s, 'stone', 20, 1.0); x = hit(b, u(0.3, 0.9) * s, 0.10, 0.5)
        elif kind == 'seed': b = lump(u(2400, 4200) / s, 'shell', 6, 0.5); x = hit(b, u(0.05, 0.1), 0.02)
        elif kind == 'nut': b = cup(u(1500, 2600) / s, 'shell', 0.7, 4, 0.02, (u(700, 1100) / s, 0.5)); x = hit(b, u(0.1, 0.22), 0.05)
        elif kind == 'chip': b = bar(u(900, 2600) / s, 'pine', u(0.1, 0.4), k=0.8, n=5); x = hit(b, u(0.08, 0.25), 0.05)
        elif kind == 'stick': b = bar(u(420, 1100) / s, 'oak', u(0.1, 0.4), n=6); x = hit(b, u(0.2, 0.5), 0.09)
        elif kind == 'coin': b = disc(u(3300, 5600) / s, 'gold', u(0.3, 0.9)); x = hit(b, u(0.04, 0.09), 0.22, 0.1)
        elif kind == 'nail': b = bar(u(2600, 5200) / s, 'iron', u(0.1, 0.4), k=u(0.2, 0.7), n=5); x = hit(b, u(0.04, 0.08), 0.10, 0.1)
        elif kind == 'link': b = join(cup(u(1500, 3000) / s, 'iron', u(0.10, 0.35), 5, 0.02), lump(u(1200, 2200) / s, 'iron', 8, 0.05)); x = hit(b, u(0.06, 0.14), 0.09, 0.1)
        elif kind == 'glass': b = cup(u(2400, 6000) / s, 'glass', u(0.15, 0.5), 5, 0.03); x = hit(b, u(0.03, 0.07), 0.16, 0.1)
        elif kind == 'leaf': b = lump(u(1500, 4800) / s, 'paper', 10, 0.8, 0.2); x = hit(b, u(0.05, 0.2), 0.02, 0.6)
        elif kind == 'fibre': b = lump(u(700, 2600) / s, 'stalk', 9, 0.7, 0.35); x = hit(b, u(0.08, 0.3), 0.03, 0.6)
        elif kind == 'spark': b = lump(u(3200, 7600) / s, 'pine', 6, 0.35, 0.2); x = hit(b, u(0.03, 0.08), 0.012, 0.4)
        elif kind == 'bone': b = bar(u(700, 1700) / s, 'bone', u(0.1, 0.4), n=6); x = hit(b, u(0.12, 0.3), 0.07)
        elif kind == 'ice': b = lump(u(1700, 5200) / s, 'ice', 12, u(0.2, 0.6)); x = hit(b, u(0.03, 0.08), 0.12, 0.1)
        elif kind == 'scale': b = disc(u(1500, 2800) / s, 'horn', 0.8); x = hit(b, u(0.08, 0.2), 0.05)
        elif kind == 'blob': b = lump(u(240, 760) / s, 'flesh', 12, 1.0, 0.3); x = hit(b, u(0.6, 2.2) * s, 0.05, 0.6)
        elif kind == 'spore': b = lump(u(500, 1500) / s, 'cap', 8, 1.0, 0.3); x = hit(b, u(0.3, 1.0), 0.02, 0.5)
        elif kind == 'clay': b = join(cup(u(900, 2200) / s, 'clay', u(0.2, 0.5), 5, 0.03), lump(u(1500, 3000) / s, 'clay', 8, 0.3)); x = hit(b, u(0.05, 0.14), 0.09, 0.2)
        elif kind == 'wood': b = lump(u(500, 1300) / s, 'oak', 10, 0.7); x = hit(b, u(0.15, 0.4), 0.05, 0.3)
        elif kind == 'bead': b = lump(u(1900, 3400) / s, 'box', 7, 0.6); x = hit(b, u(0.07, 0.13), 0.03)
        o.append(fade(nrm(x), 0.00005, 0.003))
    return o
def strew(kind, d, rate, rate2=None, size=1.0, fall=None, n=12, a=1.4, shape=None):
    """a handful of small things coming down, rolling, settling"""
    t = when(d, rate, rate2, shape); am = heavy(len(t), a) * (np.ones(len(t)) if fall is None else np.exp(-t / fall)); return crowd(grains(kind, n, size), t, am, d + 0.25)

# ================================================================== rubbing, tearing, creaking
def ground(n, rough=1.1, ridges=None, seed_=None):
    """a rough surface as a line of heights. ridges: (how far apart in cm, how much)"""
    x = R.standard_normal(n); X = np.fft.rfft(x); f = np.arange(len(X)) + 1.0; X *= f ** -rough * (f < n * 0.42); h = np.fft.irfft(X, n); h /= h.std() + 1e-12
    if ridges:
        p = np.arange(n) * 0.002; h = h * (1 - ridges[1]) + ridges[1] * 2 * np.abs(((p / ridges[0] + 0.15 * np.interp(p, np.linspace(0, p[-1], 60), R.standard_normal(60))) % 1) - 0.5) * 3
    return h
def rub(speed, press, b=None, rough=0.9, ridges=None, top=9000, own=0.5):
    """a tip drawn over a surface: speed in cm/s, press 0..1 (curves of the same length). What is heard follows the speed. b: the body that rings with it"""
    s = np.abs(np.asarray(speed, float)); p = np.cumsum(s) / SR; n = int(p[-1] / 0.002) + 40; h = ground(n, rough, ridges); y = np.interp(p / 0.002, np.arange(n), h); y = np.diff(y, prepend=y[0]) * np.asarray(press, float); y = lp(y, top, 2); y = np.sign(y) * np.abs(y) ** 0.85
    if b is None: return nrm(y)
    return nrm(own * nrm(y) + (1 - own) * nrm(ring(b, y, len(y) / SR)))
def creak(rate, b, d=None, jit=0.16, catch=0.35, own=0.12, wander=6):
    """wood or rope or a hinge under strain: it holds, lets go, holds. rate: how often it lets go, a curve; b what it is"""
    rate = np.asarray(rate, float); n = len(rate); o = np.zeros(n); i = 0.0; w = lp(R.standard_normal(n), wander, 1); w = w / (np.abs(w).max() + 1e-9)
    while i < n - 4:
        r = max(4.0, rate[int(i)] * (1 + 0.35 * w[int(i)])); a = (0.45 + 0.55 * R.random()) * (1 if R.random() > catch else 0.35); k = n_(min(0.0016, 0.18 / r)); j = min(n, int(i) + k); o[int(i):j] += a * np.sin(np.pi * np.arange(j - int(i)) / k) ** 1.2 * np.linspace(1.4, 0.2, j - int(i)); i += SR / r * (1 + jit * R.standard_normal())
    o = np.diff(o, prepend=0); y = ring(b, o, n / SR if not d else d); return nrm(y + own * np.abs(y).max() * nrm(np.pad(o, (0, max(0, len(y) - n)))[:len(y)]))
def snap(b, n=14, before=0.05, ms=0.12, kind='fibre', after=0.06, size=1.0):
    """something breaks: small cracks that come quicker and quicker, then it goes"""
    t = before * (1 - np.sort(R.random(n) ** 2.2)[::-1]); g = grains(kind, 8, size); a = np.linspace(0.06, 0.45, n) * R.uniform(0.5, 1, n); pre = crowd(g, t, a, before + 0.05); main = hit(b, ms, None, 0.6, 0.25); post = crowd(g, before + R.exponential(after * 0.4, n), 0.4 * R.uniform(0.2, 1, n), before + after * 4); return lay(pre, (nrm(main), before, 1), post)
def tear(d, rate=700, b=None, lo=600, press=None, size=1.0, kind='fibre'):
    """cloth, bark, skin: thread after thread"""
    t = when(d, rate, None, None if press is None else press); return crowd(grains(kind, 14, size), t, heavy(len(t), 1.5, 0.12) * R.uniform(0.5, 1, len(t)), d + 0.04)

# ================================================================== air
def hiss(d, dark=0.0, rough=1.0):
    """air torn into eddies: big slow ones carrying small quick ones, so it never lies as flat as made-up noise does"""
    n = n_(d); x = R.standard_normal(n); a = lp(R.standard_normal(n), 28, 1); b = lp(R.standard_normal(n), 190, 1); x *= np.exp(0.55 * rough * a / (a.std() + 1e-9)) * np.exp(0.35 * rough * b / (b.std() + 1e-9)); return lp(x, 9000 * (1 - dark) + 300, 1) / 3
@nb.njit(cache=True, fastmath=True)
def _aeol(v, dia, amp, noise, sr, q):
    n = v.shape[1]; y = np.zeros(n)
    for e in range(v.shape[0]):
        y1 = 0.0; y2 = 0.0
        for i in range(n):
            f = 0.2 * v[e, i] / dia[e]; f = min(max(f, 20.0), sr * 0.42); w = 2 * math.pi * f / sr; r = 1 - w / (2 * q);
            if r < 0.05: r = 0.05
            s = (1 - r * r) * math.sqrt(1.0) ; z = s * noise[e, i] + 2 * r * math.cos(w) * y1 - r * r * y2; y2 = y1; y1 = z; y[i] += z * amp[e] * (v[e, i]) ** 2.6
    return y
def swish(d, speed, dia=0.012, reach=(0.25, 1.0), n=9, q=2.6, near=0.5, wide=0.25, by=True):
    """a stick or blade through the air (Aeolian: each bit of it sings at the speed it goes, by how thick it is). speed: m/s at the tip, a curve; near: when it passes you"""
    s = np.asarray(speed, float); r = np.linspace(reach[0], reach[1], n); v = s[None, :] * r[:, None]; ds = dia * (1 + wide * R.standard_normal(n)); no = np.stack([hiss(len(s) / SR) for _ in range(n)]); y = _aeol(v, np.abs(ds), 1 / np.arange(1, n + 1)[::-1] ** 0.3, no, float(SR), q); t = np.linspace(0, 1, len(s)); g = 1 / (0.25 + ((t - near) / 0.35) ** 2) if by else 1; return nrm(y * g)
def arc(d, v, at=0.55, sharp=2.4):
    """the speed of a swing: up to v at `at`, and out"""
    t = t_(d) / d; return v * np.where(t < at, np.clip(np.sin(np.pi / 2 * np.minimum(t, at) / at), 0, 1) ** sharp, np.clip(np.cos(np.pi / 2 * np.clip((t - at) / (1 - at), 0, 1)), 0, 1) ** (sharp * 0.8)) + 0.4
def blow(d, press, cav=((700, 3), (1900, 4), (3800, 3)), dark=0.1, dry=0.25, rough=1.0):
    """breath or bellows through a gap into a hollow: cav = [(Hz, how sharp), …]"""
    x = hiss(d, dark, rough) * np.asarray(press, float); o = dry * x
    for i, (f, q) in enumerate(cav): w = 2 * np.pi * f / SR; r = np.exp(-w / (2 * q)); o = o + signal.lfilter([1 - r * r], [1, -2 * r * np.cos(w), r * r], x) * (0.8 ** i)
    return nrm(o)
def puff(d=0.25, size=1.0, wet=0.0, a=0.004):
    """a puffball stepped on: soft air let go all at once, and what was in it"""
    e = (1 - np.exp(-t_(d) / a)) * np.exp(-t_(d) / (d * 0.22)); x = blow(d, e, ((210 / size, 1.1), (620 / size, 1.3), (1500 / size, 1.4)), 0.45, 0.1); return nrm(x + 0.5 * lp(x, 260 / size, 1) + 0.12 * nrm(strew('seed', d, 900, 60, 0.8, d * 0.4))[:len(x)])
@nb.njit(cache=True, fastmath=True)
def _blasts(times, T, A, n, sr):
    y = np.zeros(n)
    for k in range(len(times)):
        i0 = int(times[k] * sr); L = int(T[k] * sr * 5) + 3; a = A[k]; tk = T[k]; fr = times[k] * sr - i0
        for i in range(L):
            j = i0 + i
            if j >= n: break
            t = max(0.0, (i - fr) / sr); y[j] += a * (1 - t / tk) * math.exp(-1.1 * t / tk)
    return y
def powder(d=0.35, size=1.0, sharp=1.0, dens=14000, fall=0.012, tail=0.06, hold=0.016, grow=1.0, skew=0.35, late=0.10):
    """black powder going off: one hard front, then a crowd of small blasts, each a jump of pressure and a sag after it. For `hold` seconds they come as thick as they can, then they get longer and fewer"""
    m = int(dens * hold); t = np.concatenate([R.uniform(0, hold, m), hold * 0.8 + R.exponential(fall, int(dens * fall * 1.1)), hold * 0.6 + R.exponential(tail, int(dens * tail * 0.35))]); t = t[t < d * 0.92]; T0 = 0.000055 * size ** 0.75 / sharp; T = T0 * np.exp(R.normal(0, 0.85, len(t))) * (1 + t / (hold + fall)) ** (grow * 0.9); T = np.minimum(T, 0.0035 * size)
    a = np.where(t < hold, 1, (1 - late) * np.exp(-(t - hold) / fall) + late * np.exp(-(t - hold) / tail)); A = a * (T / T0) ** 0.12 * np.where(R.random(len(t)) < 0.5 + skew / 2, 1, -1) * R.uniform(0.25, 1, len(t))
    y = _blasts(t, T, A, n_(d), float(SR)); y /= np.sqrt(np.mean(y[:n_(hold)] ** 2)) * 3.2 + 1e-9; f = _blasts(np.array([0.0, 0.0002 * size, 0.0011 * size, 0.0032 * size]), np.array([0.0003, 0.0007, 0.0014, 0.003]) * size, np.array([1.0, 0.8, -0.35, 0.3]), n_(d), float(SR)); return y + 0.9 * f
def boom(x, f=85, q=1.6, k=1.0):
    """the chest of it: the room of air in front answering the same blast, heavily damped (not a note that falls)"""
    o = np.zeros(len(x))
    for i, (r, g) in enumerate(((1, 1), (1.72, 0.55), (2.6, 0.32))): w = 2 * np.pi * f * r / SR; s = np.exp(-w / (2 * q)); o += g * signal.lfilter([1 - s], [1, -2 * s * np.cos(w), s * s], x)
    return nrm(o) * k

# ================================================================== water and slime
def bubble(r, rise=0.03, k=1.0):
    """one bubble, r in mm: it rings at 3 m/s through its radius"""
    f = 3000 / r; dl = 0.13 / (r / 1000) + 0.0072 * (r / 1000) ** -1.5; d = min(0.35, 7 / dl) * k; t = t_(d); return np.sin(2 * np.pi * f * (t + rise * dl * t * t / 2)) * np.exp(-dl * t / k) * np.minimum(1, t * f * 1.2)
def bubbles(d, rate, r=(0.6, 6), rate2=None, rise=0.035, k=1.0, shape=None, a=1.0):
    t = when(d, rate, rate2, shape); o = np.zeros(n_(d) + n_(0.3)); L = np.exp(R.uniform(np.log(r[0]), np.log(r[1]), len(t)))
    for q, s in zip(t, L): b = bubble(s, rise * u(0.2, 1.8), k) * (s / r[1]) ** (0.5 * a) * u(0.2, 1); i = int(q * SR); j = min(len(o), i + len(b)); o[i:j] += b[:j - i]
    return o
def splash(d=0.8, size=1.0, hard=1.0):
    """something goes into water: the slap, the hole that closes, drops coming back"""
    s = lp(hiss(0.09), 5200) * np.exp(-t_(0.09) / (0.012 * size)); body_ = bubbles(d * 0.7, 420, (1.2, 9 * size), 30, 0.05); mist = bubbles(d, 900, (0.35, 1.6), 40, 0.02); cr = blow(d, env([(0, 0), (0.02, 1), (d * 0.3, 0.35), (d, 0)], d), ((900 / size, 1.2), (2400, 1.4)), 0.1, 0.2); return lay((nrm(s), 0, 0.8 * hard), (nrm(body_), 0.012, 0.9), (nrm(mist), 0.03, 0.35), (cr, 0.004, 0.45))
def slime(d=0.3, size=1.0, thick=1.0, pull=0.0):
    """wet flesh: it gives, sucks, and lets go in strings"""
    b = bubbles(d, 300 / size, (3 * size, 13 * size), 50, 0.07, 0.24 / thick); s = tear(d, 420, size=1.6 * size, press=[1, 0.7, 0.3, 0.1]); e = np.exp(-t_(d) / (d * 0.3)) * (1 - np.exp(-t_(d) / 0.004)); w = blow(d, e * (0.4 + 0.6 * np.abs(nrm(lp(R.standard_normal(n_(d)), 40, 1)))), ((330 / size, 2.2), (820 / size, 2.6), (1900 / size, 2)), 0.3, 0.1); return lay((nrm(b), 0, 0.7), (lp(nrm(s), 4200), 0.003, 0.4), (w, 0, 0.75))

# ================================================================== pipes, reeds, strings (waves that run up and down)
@nb.njit(cache=True, fastmath=True)
def _reed(L, press, stiff, lossb, noise, n, sr, bell):
    N = 8192; dl = np.zeros(N); w = 0; y = np.zeros(n); lpz = 0.0; dcx = 0.0; dcy = 0.0
    for i in range(n):
        p = press[i] * (1 + 0.12 * noise[i]); D = L[i]; k = int(D); fr = D - k; a = dl[(w - k) % N]; b = dl[(w - k - 1) % N]; back = a + (b - a) * fr; lpz = lossb * lpz + (1 - lossb) * back; r = -0.95 * lpz; df = r - p; g = 0.7 + stiff * df
        if g > 1.0: g = 1.0
        if g < -1.0: g = -1.0
        v = p + df * g; dl[w] = v; w = (w + 1) % N; o = v + bell * back; dcy = o - dcx + 0.995 * dcy; dcx = o; y[i] = dcy
    return y
def reed(f, press, stiff=-0.3, dark=0.35, d=None, bell=0.6, breath=1.0):
    """a tongue of cane or brass over a pipe: a drone, a bagpipe, a squeeze-box that leaks. f and press are curves"""
    f = np.asarray(f, float); n = len(f); return _reed(np.clip(SR / f / 2 - 0.5 - dark / (1 - dark + 1e-6), 2, 8000), np.asarray(press, float), stiff, dark, R.standard_normal(n) * breath, n, float(SR), bell)
@nb.njit(cache=True, fastmath=True)
def _lip(f, press, lip, noise, n, sr, dark, q, open_):
    N = 16384; dl = np.zeros(N); w = 0; y = np.zeros(n); lz = 0.0; hx = 0.0; hy = 0.0; x = open_; v = 0.0; pb = 0.0; dt = 1 / sr
    for i in range(n):
        D = sr / f[i] - dark / (1 - dark) - 1; k = int(D); fr = D - k; b = dl[(w - k) % N] * (1 - fr) + dl[(w - k - 1) % N] * fr; lz = dark * lz + (1 - dark) * b; hy = lz - hx + 0.992 * hy; hx = lz; back = 0.88 * hy
        pm = press[i] * (1 + 0.03 * noise[i]); om = 2 * math.pi * f[i] * lip; a = -om / q * v - om * om * (x - open_) + om * om * 0.9 * (pm - pb); v += a * dt; x += v * dt
        if x < 0: x = 0.0; v *= -0.2 if v < 0 else 1.0
        A = 1.7 * x; E = pm - 2 * back; s = 0.5 * (-A + math.sqrt(A * A + 4 * abs(E))); U = A * s * (1 if E > 0 else -1); pb = 2 * back + U; dl[w] = back + U; w = (w + 1) % N; y[i] = b * 1.0 + U * 0.15
    return y
def horn(f, press, lip=0.98, dark=0.35, breath=1.0, q=5.0, open_=0.12, bell=1.0):
    """lips against a cow's horn or a brass pipe. f and press are curves"""
    f = np.asarray(f, float) * 0.949; n = len(f); y = _lip(f, np.asarray(press, float), lip, R.standard_normal(n) * breath, n, float(SR), dark, q, open_); y = drive(nrm(hp(y, 45, 2)), 1.2 + bell); return nrm(0.45 * y + bell * 1.6 * hp(y, 950, 1))
@nb.njit(cache=True, fastmath=True)
def _jet(f, press, q, noise, n, sr, gain_):
    y = np.zeros(n); y1 = 0.0; y2 = 0.0; N = 4096; dl = np.zeros(N); w = 0
    for i in range(n):
        th = 2 * math.pi * f[i] / sr; r = math.exp(-th / (2 * q)); lag = sr / f[i] * 0.25; k = int(lag); fr = lag - k; j = dl[(w - k) % N] * (1 - fr) + dl[(w - k - 1) % N] * fr; p = press[i]; e = p * (-math.tanh(gain_ * j) + 0.5 * noise[i]); z = (1 - r) * 2 * math.sin(th) / max(1e-6, math.sin(th)) * e + 2 * r * math.cos(th) * y1 - r * r * y2; y2 = y1; y1 = z; dl[w] = z * th; w = (w + 1) % N; y[i] = z * th
    return y
def bottle(f, press, q=22, breath=1.0, gain_=6.0):
    """breath over the mouth of a bottle"""
    n = len(press); f = np.asarray(f, float) * np.ones(n); s = nrm(_jet(f, np.asarray(press, float), q, bp(R.standard_normal(n), 120, 5200) * breath, n, float(SR), gain_)); return s + 0.13 * breath * nrm(hp(hiss(n / SR), 700) * np.asarray(press))
@nb.njit(cache=True, fastmath=True)
def _pluck(L, ex, n, damp, loss, stiff, pos):
    N = 8192; dl = np.zeros(N); w = 0; y = np.zeros(n); z1 = 0.0; a1 = 0.0; b1 = 0.0; a2 = 0.0; b2 = 0.0
    for i in range(n):
        D = L[i]; k = int(D); fr = D - k; a = dl[(w - k) % N]; b = dl[(w - k - 1) % N]; s = a + (b - a) * fr; z1 = damp * z1 + (1 - damp) * s; v = z1 * loss; o = -stiff * v + a1 + stiff * b1; a1 = v; b1 = o; o2 = -stiff * o + a2 + stiff * b2; a2 = o; b2 = o2; x = (ex[i] if i < len(ex) else 0.0); dl[w] = o2 + x; w = (w + 1) % N; kp = int(D * pos); y[i] = o2 + x - dl[(w - kp) % N]
    return y
def gut(f, d=1.0, pick=0.18, damp=0.35, t60=0.9, stiff=0.12, ms=0.6):
    """a gut or wire string, plucked"""
    n = n_(d); f = np.asarray(f, float) * np.ones(n); ex = push(ms, 0.3) * np.linspace(1, 0.7, len(push(ms))); ld = 2 * (1 - stiff) / (1 + stiff) + damp / (1 - damp); return _pluck(SR / f - ld, ex, n, damp, 10 ** (-3 / (f[0] * t60)), stiff, pick)
@nb.njit(cache=True, fastmath=True)
def _bow(L, vb, fb, n, sr, noise, beta, damp):
    N = 8192; nk = np.zeros(N); br = np.zeros(N); w = 0; y = np.zeros(n); z = 0.0
    for i in range(n):
        D = L[i]; dn = D * (1 - beta); db_ = D * beta; k = int(dn); f1 = dn - k; a = nk[(w - k) % N] * (1 - f1) + nk[(w - k - 1) % N] * f1; k2 = int(db_); f2 = db_ - k2; b = br[(w - k2) % N] * (1 - f2) + br[(w - k2 - 1) % N] * f2; z = damp * z + (1 - damp) * b; rb = -0.955 * z; rn = -a; vs = rb + rn; dv = vb[i] * (1 + 0.10 * noise[i]) - vs; s = abs(dv * fb[i] + 0.0) + 0.75; g = s ** -4
        if g > 1: g = 1.0
        nv = dv * g; nk[w] = rb + nv; br[w] = rn + nv; w = (w + 1) % N; y[i] = b
    return y
def wheel(f, speed, press=3.0, beta=0.12, damp=0.45, rosin=1.0):
    """a hurdy-gurdy: a string on a turning wheel"""
    f = np.asarray(f, float); n = len(f); return _bow(SR / f - 1 - damp / (1 - damp), np.asarray(speed, float), np.ones(n) * press, n, float(SR), lp(R.standard_normal(n), 3000, 1) * 2 * rosin, beta, damp)
def twang(f, d, mouth, t60=1.6, bite=1.0, amp=None):
    """a jaw harp: a tongue of steel in a mouth that changes shape. mouth: [(0..1, Hz, Hz), …] the two hollows of the mouth"""
    n = n_(d); t = t_(d); f = np.asarray(f, float) * np.ones(n); ph = np.cumsum(f) / SR; k = np.floor(ph); fr = ph - k; w = np.clip(1 - (fr * SR / f) / (SR * 0.0011), 0, 1) ** 2 - 0.55 * np.clip(1 - np.abs(fr - 0.47) * SR / f / (SR * 0.0016), 0, 1); e = np.exp(-6.9 * t / t60) * (1 - np.exp(-t / 0.0015)); x = np.diff(lp(w, 9000, 1), prepend=0) * (1 + 0.05 * R.standard_normal(n)); x = shelf(x, 1800, 6 * bite) * e; tt = np.linspace(0, 1, n); xs = [m[0] for m in mouth]
    y = 0.10 * x
    for j, q in ((1, 7), (2, 9)): y = y + sweep(x, np.interp(tt, xs, [m[j] for m in mouth]), q) * (1 if j == 1 else 0.7)
    low = np.sin(2 * np.pi * ph) * e; y = nrm(y) + 0.05 * low; return nrm(y if amp is None else y * amp)
def sweep(x, f, q=5.0, block=32):
    """a hollow whose size changes"""
    n = len(x); f = np.asarray(f, float) * np.ones(n); q = np.asarray(q, float) * np.ones(n); return _sweep(np.asarray(x, float), f, q, float(SR))
@nb.njit(cache=True, fastmath=True)
def _sweep(x, f, q, sr):
    y = np.zeros(len(x)); l = 0.0; b = 0.0
    for i in range(len(x)):
        g = math.tan(math.pi * min(f[i], sr * 0.45) / sr); k = 1 / q[i]; a1 = 1 / (1 + g * (g + k)); a2 = g * a1; v3 = x[i] - l; v1 = a1 * b + a2 * v3; v2 = l + g * v1; b = 2 * v1 - b; l = 2 * v2 - l; y[i] = v1 * k
    return y

# ================================================================== throats
@nb.njit(cache=True, fastmath=True)
def _tract(src, ar, S, n, glot, lipr, loss, nsub):
    Rr = np.zeros(S + 1); Ll = np.zeros(S + 1); jr = np.zeros(S + 1); jl = np.zeros(S + 1); y = np.zeros(n)
    for i in range(n):
        for z in range(nsub):
            jr[0] = Ll[0] * glot + src[i]; jl[S] = Rr[S - 1] * lipr
            for s in range(1, S):
                a = ar[i, s - 1]; b = ar[i, s]; w = (a - b) / (a + b) * (Rr[s - 1] + Ll[s]); jr[s] = Rr[s - 1] - w; jl[s] = Ll[s] + w
            for s in range(S): Rr[s] = jr[s] * loss; Ll[s] = jl[s + 1] * loss
            y[i] += Rr[S - 1] / nsub
    return y
SHAPES = dict(a=(0.32, 0.42, 1.25, 1.0), o=(0.36, 0.5, 0.45, 1.06), u=(0.62, 0.45, 0.22, 1.12), e=(0.66, 0.9, 1.0, 0.97), i=(0.74, 0.28, 0.8, 0.95), uh=(0.45, 0.95, 0.9, 1.0), ae=(0.42, 0.75, 1.5, 0.97), er=(0.6, 0.55, 0.6, 1.02), m=(0.5, 1.0, 0.05, 1.05), rr=(0.52, 0.3, 0.7, 1.0))      # where the tongue is, how much it leaves open, how open the lips, how long it all is
def throat(d, f0, path, size=1.0, breath=0.15, rough=0.3, chaos=0.2, wet=0.0, tense=0.5, amp=None, seg=None, nose=0.0, fry=0.0):
    """a creature's voice. f0: Hz, a curve. path: [(0..1, shape), …] of SHAPES. size: how long its throat is (1 = a man's 17 cm). rough: folds that miss a beat; chaos: they fall into a different step now and then; wet: spit in it; tense: how hard they slap shut"""
    n = n_(d); f0 = np.asarray(f0, float) * np.ones(n); ns = 2 if size < 2.2 else 1; S = seg or max(10, int(round(0.172 * size / 343 * SR * ns))); S = min(S, 200); x = (np.arange(S) + 0.5) / S; tt = np.linspace(0, 1, n); xs = [p[0] for p in path]; q = [SHAPES[p[1]] if isinstance(p[1], str) else p[1] for p in path]; P = [np.interp(tt, xs, [k[j] for k in q]) for j in range(4)]
    m = 64; A = np.zeros((m, S)); idx = np.linspace(0, n - 1, m).astype(int)
    for j, i in enumerate(idx): pl, op, li = P[0][i], P[1][i], P[2][i]; w = 0.26; a = 3.2 - (3.2 - 3.2 * op) * np.exp(-((x - pl) / w) ** 2); a = a * np.clip(0.18 + x / 0.16, 0.18, 1); a = np.where(x > 0.9, a * (1 - (x - 0.9) / 0.1) + li * 3 * (x - 0.9) / 0.1 + 0.02, a); A[j] = np.maximum(a, 0.05)
    AR = np.zeros((n, S)); pos = np.linspace(0, m - 1, n); lo = np.minimum(pos.astype(int), m - 2); fr = (pos - lo)[:, None]; AR = A[lo] * (1 - fr) + A[lo + 1] * fr
    # the folds: one slap after another, none quite like the last
    g = np.zeros(n); op_ = np.zeros(n); i = 0.0; alt = 1.0; mode = 0; w = lp(R.standard_normal(n), 14, 1); w /= np.abs(w).max() + 1e-9; amp_ = np.ones(n) if amp is None else np.asarray(amp, float)
    while i < n - 2:
        f = f0[int(i)] * (1 + 0.05 * w[int(i)]);
        if R.random() < chaos * 0.12: mode = int(R.integers(0, 4))
        per = SR / f * (1 + 0.012 * R.standard_normal()); a = 1 - rough * R.random()
        if mode == 1: alt = -alt; per *= 1 + 0.10 * alt; a *= 1 if alt > 0 else 1 - 0.7 * min(1, rough + chaos)
        elif mode == 2: per *= 1 + 0.35 * chaos * R.standard_normal(); a *= u(0.3, 1)
        elif mode == 3: per *= 2 if R.random() < 0.5 else 1; a *= 1.15
        per = float(np.clip(per, SR / f * 0.5, SR / f * 2.6)); L = int(per);
        if L < 3: L = 3
        oq = 0.72 - 0.3 * tense; e = int(L * oq); j0 = int(i); k = np.arange(min(L, n - j0)); ph = k / max(1, e); pulse = np.where(ph < 1, ph ** 1.7 * (1 - ph ** (3 + 9 * tense)), 0); z = a * amp_[j0]; g[j0:j0 + len(k)] += z * pulse * (1 + 0.25 * fry * R.standard_normal()); op_[j0:j0 + len(k)] = np.where(ph < 1, np.sin(np.pi * np.clip(ph, 0, 1)), 0.12) * z; i += per
    dg = np.diff(g, prepend=0); dg = dg / (np.abs(dg).max() + 1e-9); air = hiss(d) * (0.35 * amp_ + 0.9 * op_); air = air / (np.abs(air).max() + 1e-9); src = lp(lp(dg, 1300 + 2600 * tense, 1), 6500, 1); src = nrm(src) + breath * hp(lp(air, 5200, 1), 500, 1) * 0.55
    if wet: v = bubbles(d, 60, (4, 14), None, 0.3, 1.4)[:n]; v = nrm(v); src = src * (1 - wet * 0.65 * np.clip(np.abs(lp(R.standard_normal(n), 30, 1)) * 26, 0, 1)) + 0.10 * wet * v
    y = _tract(src, AR, S, n, 0.72, -0.84, 0.9982, ns); y = shelf(y, 3600, -5)
    if nose: y = y + nose * sweep(sweep(y, 1050 / size, 3), 2600 / size, 2)
    return nrm(y)

# ================================================================== a few things made of several
def flap(f=95, n=1, gap=0.14, soft_=7, air=0.5, m='leather', loud=(1, .85, .7, .6)):
    """a wing, a coat-tail, a sail: the skin of it fills with a thud and lets the air go"""
    o = []
    for i in range(n): o += [(nrm(hit(skin(f * u(.94, 1.06), m, 1.0, 0.3), soft_ * u(.9, 1.1), None, 0.5)), i * gap * u(.95, 1.05), loud[i % len(loud)]), (blow(0.13, soft([(0, 0), (0.03, 1), (0.13, 0)], 0.13), ((f * 4, 1.2), (f * 11, 1.3)), 0.2, 0.2), i * gap + 0.012, air * loud[i % len(loud)])]
    return nrm(lay(*o))
def cloth(d, v=60, loud=1.0, m='leaf', size=1.4):
    """a sleeve, a coat"""
    e = np.sin(np.pi * np.clip(t_(d) / d, 0, 1)) ** 1.3; return nrm(lay((lp(rub(v * e + 1, e * (0.35 + 0.65 * np.clip(np.abs(lp(R.standard_normal(n_(d)), 45, 1)) * 22, 0, 1.3)), None, 1.0), 3400, 1), 0, 0.8), (nrm(tear(d, 620, size=size, kind=m, press=[0, 1, .6, 0])), 0, 0.6)))[:n_(d)]
def thud(f=100, m='leather', ms=6, n=14, k=1.0, grit=0.0):
    x = nrm(hit(lump(f, m, n, k, 0.5), ms, None, 0.5, 0.05)); return x if not grit else lay(x, (nrm(strew('grit', 0.07, 1100, 120, 1.0, 0.03)), 0.002, grit))
def mbira(f, v=1.0, buzz=0.12, k=0.5, box_=True, d=None):
    """a thumb piano's tongue over a gourd, with the bottle tops that rattle along"""
    f = f * u(0.998, 1.002); y = hit(tine(f, 'steel', u(.9, .96), k), 0.9 - 0.4 * v, d, 0.15, 0.06); y = nrm(y); n = len(y)
    if box_: b = nrm(hit(join(cup(f * 0.52, 'pot', 0.5, 4), board(f * 0.9, 'box', 1.3, k=0.6)), 1.2, None, 0.2))[:n]; y[:len(b)] += 0.30 * b
    if buzz: z = np.diff(np.clip(np.abs(nrm(y)) - (0.62 - 0.3 * v), 0, 1), prepend=0); z = ring(lump(3100 * u(.95, 1.05), 'tin', 9, 0.12, 0.2), z, n / SR)[:n]; y = y + buzz * nrm(z) * np.exp(-t_(n / SR)[:n] / 0.16)
    return nrm(y) * v
JI = [1, 8 / 7, 4 / 3, 3 / 2, 7 / 4]
def deg(i, root=139.0): return root * 2 ** (i // 5) * JI[i % 5]      # the gnomes' own five notes: neither major nor minor
def drum(f=88, v=1.0, edge=0.25, m='skin', ms=None): return nrm(lay((nrm(hit(skin(f, m, 0.9, edge), ms or 3.2 - 1.6 * v, None, 0.4)), 0, 1), (nrm(hit(board(f * 2.6, 'box', 1.2, k=0.7), 1.0)), 0, 0.16 + 0.2 * edge))) * v
def spoons(v=1.0): return nrm(rattle(lambda q, i: nrm(hit(cup(1650 * u(.94, 1.06), 'box', 0.6, 5), 0.14, None, 0.3, 0.2)), [(0, 1), (0.011 * u(.8, 1.3), .7)])) * v
def jingle(n=5, d=0.12, f=3600, v=1.0): return nrm(crowd([nrm(hit(cup(f * u(.8, 1.25), 'brass', 0.35, 5, 0.01), 0.05, 0.4, 0.2, 0.05)) for _ in range(5)], np.sort(R.uniform(0, d, n)), R.uniform(.3, 1, n), d + 0.45)) * v
def cork(f=560, v=1.0):
    """a cork out of a bottle"""
    return nrm(lay((nrm(hit(tube(f, 4.5, 5, True, 0.75), 0.35, None, 0.3)), 0.004, 1), (nrm(rub(np.linspace(30, 90, n_(0.03)), np.linspace(.2, 1, n_(0.03)), lump(1300, 'cork', 10), 0.6)), 0, 0.3), (blow(0.05, np.exp(-t_(0.05) / 0.012), ((f * 2.2, 1.5), (3000, 1.5)), 0, 0.3), 0.005, 0.25))) * v
def E_(d, a=0.1, hold=0.6, top_=0.85, p=1.0): a = min(a, d * .8); return soft([(0, 0), (a, 1), (min(d * .97, max(d * hold, a + d * .05)), top_), (d, 0)], d) ** p
def quake(d, e=None, f=58, rate=46, m='cork', n=14):
    """the ground: many dull heavy knocks under one another"""
    e = E_(d) if e is None else e; g = [thud(f * u(.7, 1.7), m, u(9, 17), 12) for _ in range(n)]; t = when(d, rate); return nrm(crowd(g, t, R.uniform(.3, 1, len(t)) * np.interp(t, np.linspace(0, d, len(e)), e), d + .3))
def grind(d, v=30, f=240, m='stone', e=None, grit=.25, rough=.95, top_=None):
    """stone over stone, iron over stone: v a speed or a curve (cm/s)"""
    v = np.asarray(v, float) * np.ones(n_(d)); e = E_(d) if e is None else e; top_ = top_ or min(4200, max(1000, f * 10)); w = .3 + .7 * np.clip(np.abs(lp(R.standard_normal(n_(d)), 11, 1)) * 32, 0, 1.6); return nrm(lay((rub(v * w, e * w, lump(f, m, 24, 1.2), rough, None, top_, .3), 0, 1), (creak(np.clip(v * .8, 4, 60) * np.ones(n_(d)), lump(f * 1.3, m, 24, 1.4, .35), jit=.45, own=.05)[:n_(d)] * e, 0, .5), (nrm(strew('grit', d, 1500, 1500, 1.3)[:n_(d)]) * e, 0, grit), (nrm(strew('pebble', d, 70, 70, 1.2)[:n_(d)]) * e, 0, grit)))
def rolling(d, turns, f=120, m='oak', e=None, bump=.6, m2='stone'):
    """something round on a floor: turns a second, a curve; it is never quite round"""
    r = np.asarray(turns, float) * np.ones(n_(d)); e = E_(d) if e is None else e; ph = np.cumsum(r) / SR; w = (1 - bump) + bump * np.clip(.5 + .5 * np.sin(2 * np.pi * ph) + .25 * np.sin(4 * np.pi * ph + 1), 0, 1.4) ** 1.5; return nrm(lay((rub(r * 55 + 2, e * w, lump(f, m, 20, 1.3, .5), 1.05, None, 2600), 0, 1), (creak(np.maximum(r * 7, 3), lump(f * 2.1, m2, 16, .8), jit=.4, own=.05)[:n_(d)] * e * w, 0, .35)))
def steam(d, e=None, c=((1700, 1.6), (4300, 1.6)), chat=0.15, low=0.3):
    """out of a valve: it hisses, and the valve cannot keep still"""
    e = E_(d, .02, .5, .7) if e is None else e; t = t_(d); v = 1 - chat * (.5 + .5 * np.sin(2 * np.pi * np.cumsum(38 + 9 * lp(R.standard_normal(len(t)), 3, 1) * 40) / SR)); return nrm(lay((hp(blow(d, e * v, c, 0, .5, .35), 700, 1), 0, 1), (blow(d, e, ((320, 1.2), (760, 1.3)), .3, .1, .6), 0, low * .6)))
def plate_(f, m='iron', k=.6, ms=.4, d=None): return nrm(hit(join(board(f, m, 1.7, 1.0, (.27, .33), k=k, top=11000), gain(lump(f * 3.2, m, 14, k * .5, .3), .5)), ms, d, .4, .15))
def chain_(d, r0=60, r1=None, size=1.3, e=None, drag_=.25): x = strew('link', d, r0, r1, size, None, 14, 1.8)[:n_(d)]; e = np.ones(n_(d)) if e is None else e; return nrm(lay((nrm(x) * e, 0, 1), (rub(120 * e + 2, e, lump(1300, 'iron', 14, .3), .85, None, 6500), 0, drag_)))
def through(x, b, wet=.6): y = ring(b, np.asarray(x) * .02, len(x) / SR)[:len(x)]; return nrm((1 - wet) * nrm(x) + wet * nrm(y))
def sag_(a, b, d, bend=.5): return a * (b / a) ** (np.linspace(0, 1, n_(d)) ** bend)
# ================================================================== places
def place(x, size=(5, 4, 2.7), hard=0.75, dark=0.5, wet=0.3, src=(0.35, 0.3, 0.45), ear=(0.62, 0.7, 0.55), tail=0.4, stereo=True, width=0.18, order=5):
    """in a room: the walls it really has give the sound back one after the other, each time duller; then a tail"""
    x = np.asarray(x, float); L = np.array(size, float); s = np.array(src) * L; e = np.array(ear) * L; ch = 2 if stereo else 1; n = len(x) + n_(tail * 1.6 + 0.05); o = np.zeros((n, ch)); mono = x if x.ndim == 1 else x.mean(1)
    if x.ndim == 2: o[:len(x)] = x[:, :ch] if stereo else x.mean(1)[:, None]
    else: o[:len(x)] = x[:, None]
    d0 = np.linalg.norm(s - e); irs = [np.zeros(n_(tail * 1.6 + 0.05)) for _ in range(ch)]; by = {}
    for i in range(-order, order + 1):
        for j in range(-order, order + 1):
            for k in range(-2, 3):
                m = abs(i) + abs(j) + abs(k)
                if m == 0 or m > order: continue
                p = np.array([(i * L[0] + (s[0] if i % 2 == 0 else L[0] - s[0])), (j * L[1] + (s[1] if j % 2 == 0 else L[1] - s[1])), (k * L[2] + (s[2] if k % 2 == 0 else L[2] - s[2]))])
                for c in range(ch): ee = e + np.array([width * (c - 0.5) * 2 if ch == 2 else 0, 0, 0]); r = np.linalg.norm(p - ee); z = by.setdefault((m, c), np.zeros(len(irs[0]))); q = int((r - d0) / 343 * SR);
                for c in range(ch):
                    ee = e + np.array([width * (c - 0.5) * 2 if ch == 2 else 0, 0, 0]); r = np.linalg.norm(p - ee); q = max(1, int((r - d0) / 343 * SR))
                    if q < len(irs[0]): by[(m, c)][q] += hard ** m * d0 / r * R.choice([1, -1], p=[0.7, 0.3])
    for (m, c), z in by.items(): irs[c] += lp(z, max(900, 14000 * (1 - dark) ** (m * 0.6)), 1)
    for c in range(ch):
        N = len(irs[c]); t = np.arange(N) / SR; w = R.standard_normal(N); hi = hp(w, 1800, 1) * np.exp(-6.9 * t / (tail * (1 - 0.6 * dark))); lo = lp(w, 1800, 1) * np.exp(-6.9 * t / tail) * 1.4; on = np.clip((t - 0.012) / 0.03, 0, 1); irs[c] += (hi + lo) * on * 0.045 * hard
    for c in range(ch): w = fftconvolve(mono, irs[c])[:n]; o[:len(w), c] += wet * w
    return o if stereo else o[:, 0]
def pan(x, p=0.0): a = (p + 1) * np.pi / 4; return np.stack([np.cos(a) * x, np.sin(a) * x], 1)
def wide(x, ms=9.0, amt=0.35): x = np.asarray(x, float); k = n_(ms / 1000); y = np.zeros(len(x)); y[k:] = x[:-k] if k < len(x) else 0; s = hp(y, 350, 1) * amt; return np.stack([x + s, x - s], 1)
def loop(L, make, xf=1.2):
    """a bed that joins its own tail"""
    x = make(L + xf); n, k = n_(L), n_(xf); w = np.sqrt(np.linspace(0, 1, k)); w = w[:, None] if x.ndim == 2 else w; y = x[:n].copy(); y[:k] = x[:k] * w + x[n:n + k] * w[::-1]; return y
def round_(x, L):
    n = n_(L); y = np.zeros((n,) + x.shape[1:])
    for i in range(0, len(x), n): s = x[i:i + n]; y[:len(s)] += s
    return y

# ================================================================== finishing and writing
_K1 = None
def kwin(x, ms=100):
    """how loud it is to an ear: its loudest tenth of a second, dB"""
    m = x.mean(1) if x.ndim == 2 else x; m = signal.lfilter(*_rb('hs', 1680, 0.707, 4.0), m); m = signal.lfilter(*_rb('hp', 38, 0.5), m); w = min(len(m), n_(ms / 1000)); c = np.cumsum(np.concatenate([[0], m * m])); return 10 * np.log10(max(1e-12, np.max(c[w:] - c[:-w]) / w))
def _rb(k, f, q, g=0.0):
    w = 2 * np.pi * f / SR; c, s = np.cos(w), np.sin(w); al = s / (2 * q); A = 10 ** (g / 40)
    if k == 'hp': b = [(1 + c) / 2, -(1 + c), (1 + c) / 2]; a = [1 + al, -2 * c, 1 - al]
    else: z = 2 * np.sqrt(A) * al; b = [A * ((A + 1) + (A - 1) * c + z), -2 * A * ((A - 1) + (A + 1) * c), A * ((A + 1) + (A - 1) * c - z)]; a = [(A + 1) - (A - 1) * c + z, 2 * ((A - 1) - (A + 1) * c), (A + 1) - (A - 1) * c - z]
    return np.array(b) / a[0], np.array(a) / a[0]
def squash(x, k=1.0):
    """evens out what sticks up, as a hand on the fader would: quicker than a compressor's, no pumping"""
    if k <= 0: return x
    m = np.abs(x).max(1) if x.ndim == 2 else np.abs(x); w = n_(0.0015); e = np.convolve(np.maximum.reduce([np.roll(m, i) for i in (0, w // 2, w)]), np.hanning(w * 2 + 1) / w, 'same'); e = e / (e.max() + 1e-9); g = (e + 0.02) ** (-0.38 * k); g = g / g.min(); g = np.minimum(g, 5); y = (x.T * g).T; return nrm(y)
def shares(x):
    m = x.mean(1) if x.ndim == 2 else x; X = np.abs(np.fft.rfft(m)) ** 2; f = np.fft.rfftfreq(len(m), 1 / SR); T = X.sum() + 1e-20; return [round(float(X[(f >= a) & (f < b)].sum() / T), 2) for a, b in ((0, 60), (60, 250), (250, 2000), (2000, 6000), (6000, 22050))]
def top(x, share, split=250):
    """at least so much of it above 250 Hz, so that small speakers have it too"""
    k = n_(0.05); n0 = len(x); y = np.concatenate([np.zeros((k,) + x.shape[1:]), x, np.zeros((k,) + x.shape[1:])]); X = np.fft.rfft(y, axis=0); f = np.fft.rfftfreq(len(y), 1 / SR); w = 1 / (1 + (split / np.maximum(f, 1)) ** 4); w = w[:, None] if x.ndim == 2 else w; hi = np.fft.irfft(X * w, len(y), axis=0)[k:k + n0]; lo = x - hi; a, b = float(np.sum(lo ** 2)), float(np.sum(hi ** 2)); return x if b < 1e-9 or b / (a + b) >= share else lo + hi * min(6, math.sqrt(share * a / ((1 - share) * b)))
REG = {}
def S(name, n=1, make=None, **o):
    """a sound of the game: its name, how many takes, how it is made (i = which take), and what to do with it at the end (r, dense, air, like, …)"""
    if make is None: return lambda f: S(name, n, f, **o)
    assert name not in REG, name; REG[name] = (n, make, o); return make
MADE = {}
def out(name, x, r=0.02, dense=0.0, air=None, low=42, loops=False, br=None, a=0.0002, keep=False, peak_=-1.2, want=None):
    x = np.asarray(x, float); assert np.isfinite(x).all(), name; x = hp(x, low, 2)
    if air is not None: x = top(x, air)
    if dense: x = squash(nrm(x), dense)
    if not loops:
        m = np.abs(x).max(1) if x.ndim == 2 else np.abs(x); i = np.where(m > db(-56) * m.max())[0]; x = x if keep else x[max(0, i[0] - 6):]; i1 = min(len(x), (i[-1] - (0 if keep else max(0, i[0] - 6))) + n_(0.01)); x = fade(x[:i1], a, r)
    if want is not None and not loops:      # it has to come up a lot to sit where it belongs: its peaks are rounded off, as tape would, instead of leaving that to the game's limiter
        y = nrm(x)
        for g in (1.4, 2.0, 2.8, 3.8):
            if want - kwin(nrm(x, db(peak_))) <= 4.6: break
            x = np.tanh(g * y) / np.tanh(g)
    x = nrm(x, db(peak_)); st = x.ndim == 2; os.makedirs(OUT, exist_ok=True); p = f'{OUT}/{name}.mp3'
    subprocess.run(['ffmpeg', '-v', 'quiet', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '2' if st else '1', '-i', '-', '-c:a', 'libmp3lame', '-b:a', br or ('128k' if st else '96k'), p], input=np.clip(x, -1, 1).astype(np.float32).tobytes(), check=True)
    MADE[name] = dict(d=round(len(x) / SR, 3), k=round(kwin(x), 2), s=shares(x), st=st, kb=os.path.getsize(p) // 1024); return x
