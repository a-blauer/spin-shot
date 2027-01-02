# soft_folk.py SET NAME[:deg][,NAME..] : (NOTES 613) a body that is a ball or a bell is one surface: the rings of it stood off from each other by 15 degrees and were drawn with a hard edge each, bands across the Puffer and the Jelly.
# Normals of one place that are nearer to each other than deg (24, more on the far versions) become one. Positions, colors, bones and triangles stay as they are. Writes public/folk_SET.json.
import json,base64,zlib,sys,os,numpy as np
S,WHO=sys.argv[1],[(q.split(':')+['24'])[:2] for q in sys.argv[2].split(',')]; F=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','public',f'folk_{S}.json'); raw=open(F,encoding='utf8').read(); d=json.loads(raw); W=lambda d:json.dumps(d,separators=(',',':'),ensure_ascii=False); assert W(d)==raw.rstrip('\n'),'the file is written another way'
def soft(L,deg):
    b=bytearray(zlib.decompress(base64.b64decode(L['b64']),-15)); v=L['v']; P=np.cumsum(np.frombuffer(bytes(b),np.int16,v*3,0).reshape(-1,3),0,dtype=np.int16); o=-(-v*6//4)*4; Q=np.frombuffer(bytes(b),np.int8,v*2,o).reshape(-1,2)/127.0
    x,y=Q[:,0].copy(),Q[:,1].copy(); z=1-abs(x)-abs(y); m=z<0; ox=x.copy(); x=np.where(m,(1-abs(y))*np.where(ox<0,-1,1),x); y=np.where(m,(1-abs(ox))*np.where(y<0,-1,1),y); n=np.stack([x,y,z],1); n/=np.linalg.norm(n,axis=1,keepdims=True)+1e-9
    u,inv=np.unique(P,axis=0,return_inverse=True); inv=inv.ravel(); od=np.argsort(inv,kind='stable'); st=np.searchsorted(inv[od],np.arange(len(u)+1)); N=n.copy(); k=0; c=np.cos(np.radians(deg))
    for i in range(len(u)):
        q=od[st[i]:st[i+1]]
        if len(q)<2: continue
        g=n[q]@n[q].T; left=list(range(len(q)))
        while left:
            a=[left[0]]; grown=True
            while grown:
                grown=False
                for j in left:
                    if j not in a and max(g[j,t] for t in a)>c: a.append(j); grown=True
            left=[j for j in left if j not in a]
            if len(a)>1:
                # every different direction counts once
                s=n[q[a]]; keep=[]
                for w in s:
                    if all(w@t<0.9995 for t in keep): keep.append(w)
                if len(keep)>1: w=np.sum(keep,0); N[q[a]]=w/np.linalg.norm(w); k+=1
    a=N/np.abs(N).sum(1,keepdims=True); X,Y=a[:,0].copy(),a[:,1].copy(); m=a[:,2]<0; ox=X.copy(); X=np.where(m,(1-abs(Y))*np.where(ox<0,-1,1),X); Y=np.where(m,(1-abs(ox))*np.where(Y<0,-1,1),Y); E=np.clip(np.round(np.stack([X,Y],1)*127),-127,127).astype(np.int8)
    b[o:o+v*2]=E.tobytes(); z_=zlib.compressobj(9,zlib.DEFLATED,-15); L['b64']=base64.b64encode(z_.compress(bytes(b))+z_.flush()).decode(); return k,len(u)
for w,deg in WHO:
    C=d['creatures'][w]; print(w,[soft(L,float(deg)+6*i) for i,L in enumerate(C['lods'])])
open(F,'w',encoding='utf8').write(W(d)+('\n' if raw.endswith('\n') else '')); print(len(raw),os.path.getsize(F))
