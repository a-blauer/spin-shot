import json,sys
for f in sys.argv[1:]:
    N=[];D=[];W=[]
    for l in open(f):
        r=json.loads(l); en=r['who']['en']; N.append(sum(q['near'] for m,q in en.items())); D.append(sum(q['d']*q['n'] for m,q in en.items() if '*' not in m)/max(1,sum(q['n'] for m,q in en.items() if '*' not in m))); W.append(r['taken'])
    n=len(N); m=sum(N)/n; sd=(sum((x-m)**2 for x in N)/max(1,n-1))**.5; mw=sum(W)/n; sw=(sum((x-mw)**2 for x in W)/max(1,n-1))**.5
    print('%-14s runs %d  within 7 m %4.1f ± %.1f  mean distance %d  taken %d ± %d'%(f.split('/')[-1],n,m,sd/n**.5,sum(D)/n,mw,sw/n**.5))
