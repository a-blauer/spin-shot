# snapread.py FILE [MIN_MB]: who holds the large array buffers
import json, sys, collections, numpy as np
d = json.load(open(sys.argv[1])); M = d['snapshot']['meta']; nf = M['node_fields']; ef = M['edge_fields']; nt = M['node_types'][0]; et = M['edge_types'][0]; S = d['strings']
N = np.array(d['nodes'], dtype=np.int64).reshape(-1, len(nf)); E = np.array(d['edges'], dtype=np.int64).reshape(-1, len(ef)); del d['nodes'], d['edges']
iT, iN, iS, iC = nf.index('type'), nf.index('name'), nf.index('self_size'), nf.index('edge_count'); eT, eN, eTo = ef.index('type'), ef.index('name_or_index'), ef.index('to_node')
first = np.concatenate([[0], np.cumsum(N[:, iC])]); src = np.repeat(np.arange(len(N)), N[:, iC]); to = E[:, eTo] // len(nf)
# breadth first from the root: the shortest way to each
dist = np.full(len(N), -1, dtype=np.int32); via = np.full(len(N), -1, dtype=np.int64); dist[0] = 0; q = collections.deque([0]); weak = et.index('weak') if 'weak' in et else -1
ET = E[:, eT]
while q:
    a = q.popleft()
    for e in range(first[a], first[a + 1]):
        if ET[e] == weak: continue
        b = to[e]
        if dist[b] < 0: dist[b] = dist[a] + 1; via[b] = e; q.append(b)
def nm(e):
    t = et[E[e, eT]]; v = E[e, eN]; return f'[{v}]' if t in ('element', 'hidden') else S[v][:40]
def path(n, k=14):
    o = []
    while n > 0 and via[n] >= 0 and len(o) < k: e = via[n]; o.append(nm(e) + ':' + S[N[src[e], iN]][:22]); n = src[e]
    return o
big = [i for i in np.argsort(-N[:, iS])[:6000] if N[i, iS] > float(sys.argv[2] if len(sys.argv) > 2 else 0.05) * 1e6]
tot = collections.Counter(); cnt = collections.Counter(); ex = {}
import re
for i in big:
    P = path(i, 40); key = ' < '.join(re.sub(r'\d+', '#', p) for p in P[3:] if not p.startswith('children:') and not p.startswith('[')); tot[key] += N[i, iS] / 1e6; cnt[key] += 1; ex.setdefault(key, P)
print('big ones together', round(sum(tot.values())), 'MB; all', round(N[:, iS].sum() / 1e6))
for k, v in tot.most_common(26): print(f'{v:7.1f} MB x{cnt[k]:4d}  {k[:420]}')
