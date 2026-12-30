"""How a rendered session (render.py --stems) is mixed: loudness, peaks, limiter, each group against the whole, what covers what.   mixrep.py OUTDIR NAME..."""
import sys, json, glob, os, numpy as np, scipy.signal as ss
SR = 48000; OUT = sys.argv[1] if len(sys.argv) > 1 else ''
def kw(x):   # K-weighting, BS.1770 at 48 kHz
    y = ss.lfilter([1.53512485958697, -2.69169618940638, 1.19839281085285], [1, -1.69065929318241, 0.73248077421585], x, axis=0); return ss.lfilter([1, -2, 1], [1, -1.99004745483398, 0.99007225036621], y, axis=0)
def mom(x, w=.4, hop=.1): p = (kw(x) ** 2).sum(1); c = np.concatenate([[0], np.cumsum(p)]); n, h = int(w * SR), int(hop * SR); i = np.arange(0, len(p) - n, h); return -0.691 + 10 * np.log10((c[i + n] - c[i]) / n + 1e-12)
def integ(m): a = m[m > -70]; g = 10 * np.log10(np.mean(10 ** (a / 10))) - 10 if len(a) else -70; a = a[a > g]; return 10 * np.log10(np.mean(10 ** (a / 10))) if len(a) else -70
def tp(x): return 20 * np.log10(np.abs(ss.resample_poly(x, 4, 1, axis=0)).max() + 1e-9)
BANDS = [(40, 120), (120, 300), (300, 700), (700, 1500), (1500, 3000), (3000, 6000), (6000, 12000)]
if __name__ == '__main__':
    for n in sys.argv[2:]:
        x = np.load(f'{OUT}/{n}.npy'); g = json.load(open(f'{OUT}/{n}.gr.json')); gr = np.array(g['gr']).reshape(-1, 2); m = mom(x); s3 = mom(x, 3, .5); T = tp(x[:SR * 60])
        f, P = ss.welch(x.mean(1), SR, nperseg=8192); b = [10 * np.log10(P[(f >= lo) & (f < hi)].sum() * (f[1] - f[0]) + 1e-12) for lo, hi in BANDS]
        print(f'== {n}: loudness {integ(m):.1f} LUFS, loudest 0.4 s {m.max():.1f}, loudest 3 s {s3.max():.1f}, true peak {T:.1f} dB (before the file {20 * np.log10(g["pk"] + 1e-9):.1f}); glue down {-np.percentile(gr[:, 0], 50):.1f}/{-gr[:, 0].min():.1f} dB, limiter > 1 dB {np.mean(gr[:, 1] < -1) * 100:.1f} %, most {-gr[:, 1].min():.1f} dB; bands', ' '.join(f'{q:.0f}' for q in b))
        L = []
        for q in sorted(glob.glob(f'{OUT}/{n}.*.npy')):
            k = q.split('.')[-2]; y = np.load(q) * 10 ** (2.8 / 20); a = mom(y); on = a[a > -60]; L.append((integ(a), k, np.percentile(on, 90) if len(on) else -99, a.max(), len(on) / max(1, len(a))))
        for v, k, p9, mx, on in sorted(L, reverse=True): print(f'   {k:8s} {v:6.1f}   loud moments {p9:6.1f}   most {mx:6.1f}   there {on * 100:3.0f} %')
