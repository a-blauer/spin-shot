# gcparts.py TRACE.json : what the big sweeps of the memory spend their time with
import json, sys, collections
T = json.loads(open(sys.argv[1], 'rb').read())['traceEvents']
fa = [e for e in T if e.get('name') == 'FireAnimationFrame' and e.get('ph') == 'X']; tid = collections.Counter(e['tid'] for e in fa).most_common(1)[0][0]; pid = collections.Counter(e['pid'] for e in fa).most_common(1)[0][0]
M = sorted([e for e in T if e.get('ph') == 'X' and e['tid'] == tid and e['pid'] == pid and ('GC' in e['name'])], key=lambda e: (e['ts'], -e['dur']))
big = [e for e in M if e['name'] in ('MajorGC', 'V8.GCFinalizeMC', 'V8.GCMarkCompactor') or (e['name'].startswith('V8.GC') and e['dur'] > 9000)]
tops = []
for e in big:
    if not tops or e['ts'] > tops[-1]['ts'] + tops[-1]['dur']: tops.append(e)
for t in tops:
    if t['dur'] < 3000: continue
    print('%s %.1f ms' % (t['name'], t['dur'] / 1000), json.dumps(t.get('args', {}))[:260])
    for e in M:
        if e is not t and e['ts'] >= t['ts'] and e['ts'] + e['dur'] <= t['ts'] + t['dur'] + 1 and e['dur'] > 400: print('      %-58s %.2f' % (e['name'], e['dur'] / 1000))
C = collections.defaultdict(lambda: [0, 0, 0])
for e in M: C[e['name']][0] += 1; C[e['name']][1] += e['dur'] / 1000; C[e['name']][2] = max(C[e['name']][2], e['dur'] / 1000)
print('ALL'); [print('  %-60s x%-5d %.1f ms, worst %.1f' % (k, *v)) for k, v in sorted(C.items(), key=lambda x: -x[1][1])[:24]]
