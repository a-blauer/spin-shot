"""Can it be heard? For each sound that matters: in its best band, how far above or below everything else is it in its first 0.3 s.   audible.py A.pkl [B.pkl]   (scan.py's numbers)"""
import sys, pickle, numpy as np
from groups import group
def look(p):
    D = pickle.load(open(p, 'rb')); R = {}
    for n, d in D.items():
        st = d['st']; tot = sum(q['b'] for q in st.values())
        for g in ('attack', 'me', 'place', 'boom', 'voice', 'death', 'reward', 'steps'):
            if g not in st: continue
            b = st[g]['b']; o = tot - b + 1e-9; r = 10 * np.log10(b / o + 1e-9); last = -9
            for e in d['ev']:
                if group(e) != g or e[0] - last < .3: continue
                if e[5] and np.linalg.norm(e[5]) > (1500 if g == 'place' else 900): continue   # only what is near
                last = e[0]; i = int(e[0] / .05); w = r[i:i + 7]
                if len(w): R.setdefault(g, []).append((float(np.sort(w.max(1))[-2:].mean()), n, e[2]))
    return R
A = [look(p) for p in sys.argv[1:]]
for g in ('attack', 'me', 'place', 'boom', 'voice', 'death', 'reward', 'steps'):
    print(f'{g:8s}', '   |   '.join((lambda v: f'n {len(v):4d}  median {np.median(v):5.1f}  a tenth under {np.percentile(v, 10):5.1f}  clear (> 0 dB) {np.mean(v > 0) * 100:3.0f} %  lost (< -8 dB) {np.mean(v < -8) * 100:3.0f} %')(np.array([x[0] for x in a.get(g, [(-99, '', '')])])) for a in A))
if len(A) == 1:
    W = {}
    for g in ('attack', 'place', 'me'):
        for v, n, s in A[0].get(g, []): W.setdefault(s, []).append(v)
    print('hardest to hear:', ' '.join(f'{s[2:]} {np.median(v):.0f} (x{len(v)})' for s, v in sorted(W.items(), key=lambda q: np.median(q[1]))[:30]))
