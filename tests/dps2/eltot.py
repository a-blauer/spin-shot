# eltot.py TAG [TAG..] : each set's mean over guns and the two cases, for some runs side by side
import json,sys,statistics as st
W=json.load(open('/home/claude/dmh-web/src/content.json'))['weapons']; E=('fire','ice','blood','shock'); P=[tuple(sorted(x.split())) for x in('rate crit critx reload mag','rate split pierce crit critx')]; T={}
for tag in sys.argv[1:]:
    R={}
    for l in open(f'/home/claude/dmh-test/dps2/elem_{tag}.jsonl'):
        d=json.loads(l); g,b,s,*_=d['k'].split('|'); R[int(g),tuple(sorted(b.split(',')) if b else ()),s]=d['v'][0]
    G=sorted({k[0] for k in R}); Q={}
    for g in G:
        base={s:max(R.get((g,p,s),0) for p in P) for s in('single','pack3')}
        for (h,b,s),v in R.items():
            if h!=g: continue
            k='+'.join(e for e in E if e in b) or ('plain' if b else 'nothing'); Q.setdefault(k,{}).setdefault((g,s),0); Q[k][g,s]=max(Q[k][g,s],v/base[s])
    for k,q in Q.items(): T.setdefault(k,{})[tag]=(st.mean(v for (g,s),v in q.items() if s=='single'),st.mean(v for (g,s),v in q.items() if s=='pack3'))
for k in sorted(T,key=lambda k:(k.count('+') if k not in('plain','nothing') else 9,k)): print(f"{k:22}"+'   '.join(f"{t}: {T[k][t][0]:.2f} {T[k][t][1]:.2f} = {sum(T[k][t])/2:.2f}" if t in T[k] else ' '*22 for t in sys.argv[1:]))
