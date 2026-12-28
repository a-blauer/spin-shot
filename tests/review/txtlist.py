# txtlist.py FILES|- MINWORDS [START COUNT] : prints texts of these files, one line each, compact
import json, sys, re
A = json.load(open('/tmp/w33/txt/all.json')); F = sys.argv[1].split(','); mw = int(sys.argv[2]); seen = set(); out = []
for o in A:
    if o['f'].replace('.js', '') not in F: continue
    t = re.sub(r'<[^>]*>', ' ', o['t']); t = re.sub(r'\s+', ' ', t).strip()
    w = re.findall(r"[A-Za-z’']{2,}", t)
    if len(w) < mw or t in seen: continue
    seen.add(t); out.append(f"{o['f'][:-3]}:{o['l']}|{o['k'] or o['up']}| {t}")
if len(sys.argv) > 3: a, n = int(sys.argv[3]), int(sys.argv[4]); print(len(out), sum(map(len, out))); print('\n'.join(q[:420] for q in out[a:a+n]))
else: print(len(out), sum(map(len, out)))
