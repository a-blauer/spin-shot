import json,sys
for f in sys.argv[1:]:
    A={}; T=0; n=0; K=0
    for l in open(f):
        r=json.loads(l); n+=1; T+=r['taken']; K+=r['kpm']
        for m,q in r['who']['ap'].items(): A.setdefault(m,[]).append(q)
    print(f.split('/')[-1], n, 'runs, taken', round(T/n), 'kills a minute', round(K/n)); 
    for m,L in sorted(A.items(), key=lambda q:-sum(x['n'] for x in q[1])):
        N=sum(x['n'] for x in L); w=lambda k: sum(x[k]*x['n'] for x in L)/N; R=sum(x['n']*x['reach'] for x in L); wr=lambda k: sum(x[k]*x['n']*x['reach'] for x in L)/max(R,.01)
        print('  %-10s %4.0f a run  starts %4d away  gets near %3d%%  after %4.1f s (from %4d, way %4d, stood %3.1f s)  lives %4.1f s, stands %3d%%'%(m,N/n,w('d0'),100*R/N,wr('tn'),wr('dn0'),wr('path'),wr('still'),w('life'),100*w('stillAll')))
