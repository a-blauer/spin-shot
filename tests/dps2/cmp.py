# cmp.py NEWTAG [OLDTAG…] : the strength of the guns in balance_NEWTAG.json before and now, against the median gun of all (1 = the median; over eleven builds, one target and a crowd)
import json, statistics as st, sys, os
os.chdir(os.path.dirname(os.path.abspath(__file__))); M = {}
for t in (sys.argv[2:] or ['a', 'b', 'r']): M.update(json.load(open(f'balance_{t}.json')))
N = json.load(open(f'balance_{sys.argv[1]}.json')); B = list(next(iter(N.values()))); SC = ('single', 'pack2'); med = {(b, s): st.median(M[g][b][s][0] for g in M) for b in B for s in SC}
def score(R):
    v = {(b, s): R[b][s][0] / max(1, med[(b, s)]) for b in B for s in SC}; late = [b for b in B if b not in ('bare', 'mid')]
    return f"{(st.mean([v[(b, s)] for b in ('bare', 'mid') for s in SC]) + st.mean([v[(b, s)] for b in late for s in SC])) / 2:.2f} (one {st.mean([v[(b, 'single')] for b in B]):.2f}, crowd {st.mean([v[(b, 'pack2')] for b in B]):.2f})"
for g in N: print(f'{g:16s} was', score(M[g]) if g in M else '-', '  now', score(N[g]))
