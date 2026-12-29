# eltab.py TAG GUN : every filling of every set for one gun, over its best plain build
import json,sys
sys.path.insert(0,'/home/claude/dmh-test/dps2'); TAG,GUN=sys.argv[1],sys.argv[2]
W=json.load(open('/home/claude/dmh-web/src/content.json'))['weapons']; idx={w['name']:i for i,w in enumerate(W)}
R={}
for l in open(f'/home/claude/dmh-test/dps2/elem_{TAG}.jsonl'):
    d=json.loads(l); g,b,s,*_=d['k'].split('|'); R[int(g),tuple(sorted(b.split(',')) if b else ()),s]=d['v']
g=idx[GUN]; w=W[g]; print(GUN,{k:w.get(k) for k in('rate','damage','pellets','mode','mag','reload')})
P=[tuple(sorted(x.split())) for x in('rate crit critx reload mag','rate split pierce crit critx')]; base={s:max(R[g,p,s][0] for p in P) for s in('single','pack3')}
E=('fire','ice','blood','shock'); L=[]
for (h,b,s),v in R.items():
    if h==g and s=='single': L.append((tuple(e for e in E if e in b),tuple(x for x in b if x not in E),v[0]/base['single'],R[g,b,'pack3'][0]/base['pack3'],v[1:]))
for q in sorted(L,key=lambda q:(len(q[0]),q[0])): print(f"{'+'.join(q[0]) or 'plain':22}{','.join(q[1]):34}{q[2]:.2f} {q[3]:.2f}  {q[4]}")
