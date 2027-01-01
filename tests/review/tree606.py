# tree.py PROFILE PICTURES [MIN_MS] [DEPTH] : the profile as a tree, ms a picture with what each calls
import json, sys, collections
P = json.load(open(sys.argv[1])); n = float(sys.argv[2]); mn = float(sys.argv[3]) if len(sys.argv) > 3 else 0.25; dep = int(sys.argv[4]) if len(sys.argv) > 4 else 12
N = {q['id']: q for q in P['nodes']}; own = collections.Counter()
for i, dt in zip(P['samples'], P['timeDeltas']): own[i] += dt
import sys as _s; _s.setrecursionlimit(20000)
# merge children of the same function
def name(q): f = N[q]['callFrame']; return (f['functionName'] or '(anon)') + ':' + str(f['lineNumber'] + 1)
def tot(ids, memo={}):
    t = 0
    for q in ids:
        if q not in memo: memo[q] = own[q] + sum(tot([c]) for c in N[q].get('children', []))
        t += memo[q]
    return t
def show(ids, d):
    g = collections.defaultdict(list)
    for q in ids:
        for c in N[q].get('children', []): g[name(c)].append(c)
    L = sorted(((tot(v), k, v) for k, v in g.items()), reverse=True)
    for t, k, v in L:
        ms = t / 1000 / n
        if ms < mn: break
        o = sum(own[q] for q in v) / 1000 / n; print('  ' * d + '%.2f %s%s' % (ms, k, ' (own %.2f)' % o if o > 0.05 else ''))
        if d < dep: show(v, d + 1)
root = next(q['id'] for q in P['nodes'] if (q['callFrame']['functionName'] == '(root)')); show([root], 0)
