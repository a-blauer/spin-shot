# strength of every gun by rarity (NOTES 479): the mean over eleven builds, one target and a crowd, against the median gun of all.  rtable.py TAG [OLDTAG,OLDTAG2]
import json, sys, re, statistics as st
def load(T): 
    R = {}
    for t in T.split(','): R.update(json.load(open(f'balance_{t}.json')))
    return R
SC = ('single', 'pack2'); R = load(sys.argv[1]); O = load(sys.argv[2]) if len(sys.argv) > 2 else None; B = list(next(iter(R.values())))
s = open('/home/claude/dmh-web/src/rarity.js').read(); RAR = {}
for r in ('Uncommon', 'Rare', 'Epic'):
    b = re.search(r'  ' + r + r': \{(.*?)\},\n', s).group(1)
    for a, q, c, k in re.findall(r"(?:(\w+)|'([^']+)'|\"([^\"]+)\"): ([\d.]+)", b): RAR[a or q or c] = (r, float(k))
def score(R, M):
    med = {(b, s): st.median(M[g][b][s][0] for g in M) for b in B for s in SC}; out = {}
    for g in R:
        v = {(b, s): R[g][b][s][0] / max(1, med[(b, s)]) for b in B for s in SC}; late = [b for b in B if b not in ('bare', 'mid')]
        out[g] = (st.mean([v[(b, s)] for b in ('bare', 'mid') for s in SC]) + st.mean([v[(b, s)] for b in late for s in SC])) / 2
    return out
base = O or R; S = score(R, base); T = score(O, base) if O else {}
for r in ('Common', 'Uncommon', 'Rare', 'Epic'):
    L = sorted((g for g in S if RAR.get(g, ('Common', 1))[0] == r), key=lambda g: S[g]); print(r, 'mean', round(st.mean(S[g] for g in L), 2), 'median', round(st.median(S[g] for g in L), 2))
    print('   ' + ', '.join(f"{g} {S[g]:.2f}" + (f" (was {T[g]:.2f}, x{S[g] / T[g]:.2f})" if g in T and abs(S[g] / T[g] - 1) > 0.025 else '') for g in L))
