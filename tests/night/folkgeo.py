# folkgeo.py SET NAME [lod] : a body of folk_SET.json as numbers (positions, normals, colors, triangles)
import json,base64,zlib,sys,numpy as np
def load(S,N,l=0):
    d=json.load(open(f'/home/claude/dmh-web/public/folk_{S}.json')); L=d['creatures'][N]['lods'][l]; b=zlib.decompress(base64.b64decode(L['b64']),-15); v=L['v']; o=0
    def take(T,n):
        nonlocal o; a=np.frombuffer(b,T,n,o).copy(); o+=-(-a.nbytes//4)*4; return a
    P=np.cumsum(take(np.int16,v*3).reshape(-1,3).astype(np.int16),0,dtype=np.int16)/32; Q=take(np.int8,v*2).reshape(-1,2)/127; C=take(np.uint8,v*3).reshape(-1,3); D=take(np.uint8,v*2).reshape(-1,2)
    T=np.cumsum(take(np.int16,v*4).reshape(-1,4),0,dtype=np.int16); Bi=take(np.uint8,v*4).reshape(-1,4); Bw=take(np.uint8,v*4).reshape(-1,4); I=take(np.uint16,L['i']).astype(int); hw=0; J=[]
    for x in I:
        if x==0: J.append(hw); hw+=1
        else: J.append(hw-x)
    I=np.array(J).reshape(-1,3); x,y=Q[:,0].copy(),Q[:,1].copy(); z=1-abs(x)-abs(y); m=z<0; ox=x.copy(); x=np.where(m,(1-abs(y))*np.where(ox<0,-1,1),x); y=np.where(m,(1-abs(ox))*np.where(y<0,-1,1),y); n=np.stack([x,y,z],1); n/=np.linalg.norm(n,axis=1,keepdims=True)+1e-9
    return P,n,C,D,T,Bi,Bw,I
if __name__=='__main__':
    P,n,C,D,T,Bi,Bw,I=load(sys.argv[1],sys.argv[2],int(sys.argv[3]) if len(sys.argv)>3 else 0); print(P.min(0),P.max(0),len(P),len(I)); print('parts of D',np.unique(D[:,0])[:20],np.unique(D[:,1])[:20])
    k=np.round(P*16).astype(int); u,inv,cnt=np.unique(k,axis=0,return_inverse=True,return_counts=True); inv=inv.ravel(); print('places',len(u),'with more than one vertex',(cnt>1).sum())
    o=np.argsort(inv); s=np.searchsorted(inv[o],np.arange(len(u)+1)); A=[]
    for i in range(len(u)):
        q=o[s[i]:s[i+1]]
        if len(q)<2: continue
        g=n[q]@n[q].T; c=C[q].astype(int); A.append((np.degrees(np.arccos(np.clip(g.min(),-1,1))),abs(c[:,None]-c[None]).max(),u[i]/16))
    a=np.array([x[0] for x in A]); c=np.array([x[1] for x in A]); print('angle between normals at one place: pct',np.percentile(a,[10,25,50,75,90]).round(1),'color step',np.percentile(c,[10,25,50,75,90,97]))
