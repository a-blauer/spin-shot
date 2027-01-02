import sys,json,glob,re; sys.path.insert(0,'/tmp/qc')
from folkgeo import load
import numpy as np
from collections import defaultdict
out=[]
for f in sorted(glob.glob('/home/claude/dmh-web/public/folk_*.json')):
    S=re.search(r'folk_(.*)\.json',f).group(1); names=list(json.load(open(f))['creatures'].keys())
    for N in names:
        P,n,C,D,T,Bi,Bw,I=load(S,N); a=P[I[:,0]];b=P[I[:,1]];c=P[I[:,2]]; fn=np.cross(b-a,c-a); ar=np.linalg.norm(fn,axis=1)/2; fn/=2*ar[:,None]+1e-9; H=P[:,1].max()-P[:,1].min(); lim=(H*0.02)**2
        k=np.round(P*16).astype(int); u,inv=np.unique(k,axis=0,return_inverse=True); inv=inv.ravel(); E=defaultdict(list)
        for t in np.where(ar>lim)[0]:
            for i in range(3):
                p,q=I[t,i],I[t,(i+1)%3]; E[(inv[p],inv[q]) if inv[p]<inv[q] else (inv[q],inv[p])].append((t,p,q))
        L_=0; s=0
        for e,L in E.items():
            if len(L)!=2: continue
            (t1,p1,q1),(t2,p2,q2)=L; f=fn[t1]@fn[t2]
            if not (0.927<f<0.985): continue
            l=np.linalg.norm(u[e[0]]-u[e[1]])/16; s+=l; m1,w1=(n[p1],n[q1]) if inv[p1]==e[0] else (n[q1],n[p1]); m2,w2=(n[p2],n[q2]) if inv[p2]==e[0] else (n[q2],n[p2])
            if min(m1@m2,w1@w2)<0.9976: L_+=l
        out.append((L_/H,S,N,s/H))
for x in sorted(out,reverse=True)[:26]: print(f'{x[1]:8s}{x[2]:12s} hard ring edges {x[0]:6.1f} heights, all edges of 10 to 22 degrees {x[3]:6.1f}')
