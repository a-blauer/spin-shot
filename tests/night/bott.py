import json,sys,glob,collections,re
A,B=sys.argv[1:3]; R=collections.defaultdict(lambda: collections.defaultdict(list))
for f in glob.glob('/tmp/perf/bot/*.*.*'):
    n,s,d=f.split('/')[-1].split('.',2)
    if d not in (A,B): continue
    try: L=open(f).read().strip().split('\n'); q=[json.loads(l.split(' ',1)[1]) for l in L if re.match(r'^\d+ \{',l)][-1]; z=json.loads([l for l in L if l.startswith('[[')][-1])[1]
    except Exception as e: continue
    R[int(n)][d].append((q['hk'],z['low'],z['dpm'],sum(q['by'].values())))
for n in sorted(R):
    for d in (A,B):
        V=R[n][d]
        if V: print(n,d,'runs',len(V),'kills %.0f low %.1f dpm %.0f out at the end %.0f'%tuple(sum(v[k] for v in V)/len(V) for k in range(4)),' kills',[v[0] for v in V],'dpm',[v[2] for v in V])
