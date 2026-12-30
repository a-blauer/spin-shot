"""Every recorded session through the game's mixer, whole and group by group; what is kept is numbers, not sound.   scan.py DIST OUT.pkl SESSION.json... (env SECS, FROM, MUSIC)
   then  scan.py show OUT.pkl"""
import sys, os, json, pickle, asyncio, numpy as np
from mixrep import kw, mom, integ, tp, BANDS, SR
from groups import group
def bandpow(x, hop=.05):
    h = int(hop * SR); n = len(x) // h; f = np.fft.rfftfreq(h, 1 / SR); w = np.hanning(h + 1)[:h, None]; o = np.zeros((n, len(BANDS)), np.float32)
    for a in range(0, n, 200): X = np.abs(np.fft.rfft(x[a * h:min(n, a + 200) * h].reshape(-1, h, 2) * w[None], axis=1)) ** 2; P = X.sum(2) * 2 / (h * (w ** 2).sum()); o[a:a + len(P)] = np.stack([P[:, (f >= lo) & (f < hi)].sum(1) for lo, hi in BANDS], 1)
    return o
def show(p):
    D = pickle.load(open(p, 'rb')); K = ['gun', 'boom', 'hit', 'me', 'attack', 'death', 'voice', 'steps', 'foley', 'reward', 'place', 'air', 'music']
    print(f"{'session':22s} {'LUFS':>6s} {'0.4s':>6s} {'peak':>5s} {'glue':>5s} {'lim%':>5s} {'lim':>5s} | " + ' '.join(f'{k:>6s}' for k in K))
    A = {k: [] for k in K}
    for n in sorted(D, key=lambda n: (int(''.join(c for c in n if c.isdigit())), n)):
        d = D[n]; m = d['mix']; gr = d['gr']; r = []
        for k in K: v = integ(d['st'][k]['m']) if k in d['st'] else None; r.append(v); v is not None and A[k].append(v - integ(m['m']))
        print(f"{n + ' ' + d['gun'][:14]:22s} {integ(m['m']):6.1f} {m['m'].max():6.1f} {m['tp']:5.1f} {-np.median(gr[:, 0]):5.1f} {np.mean(gr[60:, 1] < -1) * 100:5.1f} {-gr[60:, 1].min():5.1f} | " + ' '.join('     .' if v is None else f'{v:6.1f}' for v in r))
    print('against the whole (median)'.ljust(60), ' '.join(f'{np.median(A[k]):6.1f}' if A[k] else '     .' for k in K))
if __name__ == '__main__':
    if sys.argv[1] == 'show': show(sys.argv[2]); sys.exit()
    import render as Q
    DIST, P, F = sys.argv[1], sys.argv[2], sys.argv[3:]; Q.DIST = DIST; secs = float(os.environ.get('SECS', '40')); t0 = float(os.environ.get('FROM', '15')); mus = os.environ.get('MUSIC', ''); J = []; D = {}; VOL = [.8, 1, .5]
    for f in F:
        n = os.path.basename(f)[:-5]; d, ev = Q.session(f, t0, secs, mus); D[n] = dict(gun=d['gun'], boss=d['boss'], ev=ev, st={}); J.append((n, ev, secs, False, VOL)); G = {}
        for e in ev: G.setdefault(group(e), []).append(e)
        for k, L in G.items():
            if k and not os.environ.get('NOSTEMS'): J.append((f'{n}|{k}', L, secs, True, VOL))
    def done(name, x, r):
        n, _, k = name.partition('|')
        if k: x = x * 10 ** (float(os.environ.get('LIFT', '4.6')) / 20)   # what the chain lifts quiet things by
        q = dict(m=mom(x), b=bandpow(x), pk=r['pk'])
        if k: D[n]['st'][k] = q
        else: q['tp'] = tp(x); D[n]['mix'] = q; D[n]['gr'] = np.array(r['gr']).reshape(-1, 2); print(n, flush=True)
    asyncio.run(Q.go(J, done)); pickle.dump(D, open(P, 'wb')); show(P)
