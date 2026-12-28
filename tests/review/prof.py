# prof.py FILE [N]: a cpu profile, by function: its own time, and with what it calls
import json, sys, collections
P = json.load(open(sys.argv[1])); N = int(sys.argv[2]) if len(sys.argv) > 2 else 40
nodes = {n['id']: n for n in P['nodes']}; dt = P['timeDeltas']; own = collections.Counter()
for i, s in enumerate(P['samples']): own[s] += dt[i]
par = {c: n['id'] for n in P['nodes'] for c in n.get('children', [])}
name = lambda n: '%s %s:%d' % (n['callFrame']['functionName'] or '(anon)', n['callFrame']['url'].split('/')[-1], n['callFrame']['lineNumber'] + 1)
F, T = collections.Counter(), collections.Counter()
for i, t in own.items():
    F[name(nodes[i])] += t; seen = set(); j = i
    while j is not None:
        nm = name(nodes[j])
        if nm not in seen: seen.add(nm); T[nm] += t
        j = par.get(j)
print('all %.1f s' % (sum(dt) / 1e6)); print('--- own'); [print('%6.2f  %s' % (t / 1e6, k)) for k, t in F.most_common(N)]; print('--- with what it calls'); [print('%6.2f  %s' % (t / 1e6, k)) for k, t in T.most_common(N * 2)]
