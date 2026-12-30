"""Every live gun fired at its own rate for two seconds, old set against new: loudness of the burst.   guncmp.py"""
import json, sys
import mix as M_
from kit import *
c = json.load(open('/home/claude/dmh-web/src/content.json')); W = [w for w in c['weapons'] if not w.get('out')]; out = []
for w in W:
    r = float(w['rate']); n = max(1, min(int(w['mag']), int(2 * r))); ev = [[round(.2 + i / r, 3), 'g', w['name'], 1, 1, 0, 0] for i in range(n)]
    L = []
    for which in ('old', 'new'):
        try: q = M_.mixdown(ev, which, 0, 3); o = q[0] if isinstance(q, tuple) else q
        except Exception as e: L.append((float('nan'),) * 2); continue
        L.append((kwin(o), 10 * np.log10(np.mean(np.asarray(o)[:n_(.2 + n / r)] ** 2) + 1e-12)))
    out.append((w['name'], r, round(L[0][0], 1), round(L[1][0], 1), round(L[1][0] - L[0][0], 1), round(L[1][1] - L[0][1], 1)))
for o in sorted(out, key=lambda o: o[4]): print(*o)
