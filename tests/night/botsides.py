import json,re,glob,collections,sys
G={'Belle','Beau','Footman','Duchess','Portrait'}
for pat in sys.argv[1:]:
    T=collections.Counter(); D=collections.Counter(); K=collections.Counter(); AL=collections.Counter()
    for f in sorted(glob.glob('/tmp/perf/bot/'+pat)):
        last=0; hk=0
        for l in open(f).read().split('\n'):
            m=re.match(r'^\s*(\d+) (\{.*)',l)
            if not m: continue
            t=int(m.group(1)); d=json.loads(m.group(2)); by=d.get('by') or {}; s='B' if sum(v for k,v in by.items() if k in G)>sum(v for k,v in by.items() if k not in G) else 'A'
            dt=t-last; last=t; T[s]+=dt; D[s]+=sum(d['hb'].values()); K[s]+=d['hk']-hk; hk=d['hk']; AL[s]+=sum(by.values())*dt
    print(pat,{s:{'sec':T[s],'damage/min':round(D[s]/max(1,T[s])*60),'kills/min':round(K[s]/max(1,T[s])*60),'alive':round(AL[s]/max(1,T[s]))} for s in T})
