import json,sys
for f in sys.argv[1:]:
    T=[0]*5; n=0; H={}
    for l in open(f):
        r=json.loads(l); h=r['who']['hurt']; raw=sum(v[2] for v in h.values())/r['t']*60; hits=sum(v[1] for k,v in h.items() if 'fire' not in k)/r['t']*60; T=[T[0]+r['taken'],T[1]+raw,T[2]+hits,T[3]+r['kpm'],T[4]+r['alive']]; n+=1
        for k,v in h.items(): H[k]=H.get(k,0)+v[2]
    print(f.split('/')[-1], n, 'runs: taken %d raw %d hits %d kpm %d alive %d a minute'%tuple(x/n for x in T), {k:round(v/n) for k,v in sorted(H.items(),key=lambda q:-q[1])[:9]})
