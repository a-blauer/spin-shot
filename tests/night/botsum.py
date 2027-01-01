import json,re,glob,collections,sys
for pat in sys.argv[1:]:
    A=collections.Counter(); N=0; R=[]
    for f in sorted(glob.glob('/tmp/perf/bot/'+pat)):
        L=open(f).read().split('\n'); n=0; k=0; T=collections.Counter()
        for l in L:
            m=re.match(r'^(\d+) (\{.*)',l)
            if m: d=json.loads(m.group(2)); T.update(d['hb']); n=int(m.group(1)); k=d['hk']
        if n: A.update(T); N+=n; R.append((round(sum(T.values())/n*60), round(k/n*60)))
    if N: print(pat, 'damage a minute', {k:round(v/N*60) for k,v in A.items()}, 'all', round(sum(A.values())/N*60), '| runs (damage, kills a minute)', R)
