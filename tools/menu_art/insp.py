import sys; sys.path.insert(0,'/home/claude/dmh-web/tools/menu_art'); import kit; from kit import *
import numpy as np
reset()
for n in ['puffs','fountain','giantcap']:
    me=ply(n); print(n,'polys',len(me.polygons)); 
    f=open(f'{HERE}/ply/{n}.ply','rb')
    while True:
        l=f.readline().decode().split()
        if l[0]=='element': 
            if l[1]=='vertex': nv=int(l[2])
            else: nf=int(l[2])
        if l[0]=='end_header': break
    V=np.frombuffer(f.read(nv*15),dtype=[('p','<f4',3),('c','u1',3)])['p']; F=np.frombuffer(f.read(nf*13),dtype=[('n','u1'),('i','<i4',3)])['i']
    A=V[F]; ar=np.linalg.norm(np.cross(A[:,1]-A[:,0],A[:,2]-A[:,0]),axis=1); eq=(F[:,0]==F[:,1])|(F[:,1]==F[:,2])|(F[:,0]==F[:,2]); print(' src',nf,'equal',eq.sum(),'zero area',(ar<1e-6).sum())
    # boundary edges by position
    k=np.round(V,2); u,inv=np.unique(k,axis=0,return_inverse=True); inv=inv.ravel(); G=inv[F]; from collections import Counter; c=Counter(); [c.update([tuple(sorted((t[i],t[(i+1)%3])))]) for t in G if len(set(t))==3 for i in range(3)]; b=[e for e,m in c.items() if m==1]; pts=u[list({q for e in b for q in e})] if b else []; print(' boundary edges',len(b), 'top z(y)', np.round(pts[:6],1).tolist() if len(b) else '')
