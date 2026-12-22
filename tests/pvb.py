# quick software render of a beh json: pvb.py name out.png yaw1,yaw2 [ymin ymax]
import json,base64,sys,numpy as np
from PIL import Image
n=sys.argv[1]; j=json.load(open(f'/home/claude/dmh-web/public/beh_{n}.json')); b=lambda k,t:np.frombuffer(base64.b64decode(j[k]),t)
P=b('pos','<i2').reshape(-1,3).astype(float); C=b('col','u1').reshape(-1,3)/255.; F=b('idx','<u4').reshape(-1,3); N=b('nrm','i1').reshape(-1,3)/127.
ys=[float(x) for x in sys.argv[3].split(',')]; W,H=700,900; ims=[]
lo,hi=P.min(0),P.max(0); y0,y1=(float(sys.argv[4]),float(sys.argv[5])) if len(sys.argv)>5 else (lo[1],hi[1]); sc=H*0.95/(y1-y0); cx=float(sys.argv[6]) if len(sys.argv)>6 else 0
for a in ys:
    c,s=np.cos(a),np.sin(a); X=P[:,0]*c+P[:,2]*s; Z=-P[:,0]*s+P[:,2]*c; nx=N[:,0]*c+N[:,2]*s; nz=-N[:,0]*s+N[:,2]*c
    sx=W/2+(X-cx)*sc; sy=H-(P[:,1]-y0)*sc-H*0.025; l=np.clip(0.55*nz+0.6*N[:,1]+0.3*nx+0.25,0,1); col=C*(0.35+0.85*l)[:,None]
    img=np.full((H,W,3),0.78); zb=np.full((H,W),-1e9)
    for f in F:
        x=sx[f];y=sy[f]; xa,xb=int(max(0,np.floor(x.min()))),int(min(W-1,np.ceil(x.max()))); ya,yb=int(max(0,np.floor(y.min()))),int(min(H-1,np.ceil(y.max())))
        if xa>xb or ya>yb: continue
        d=(x[1]-x[0])*(y[2]-y[0])-(x[2]-x[0])*(y[1]-y[0])
        if abs(d)<1e-9: continue
        gx,gy=np.meshgrid(np.arange(xa,xb+1),np.arange(ya,yb+1)); w1=((gx-x[0])*(y[2]-y[0])-(x[2]-x[0])*(gy-y[0]))/d; w2=((x[1]-x[0])*(gy-y[0])-(gx-x[0])*(y[1]-y[0]))/d; w0=1-w1-w2; m=(w0>=-0.01)&(w1>=-0.01)&(w2>=-0.01)
        if not m.any(): continue
        z=w0*Z[f[0]]+w1*Z[f[1]]+w2*Z[f[2]]; Zs=zb[ya:yb+1,xa:xb+1]; m&=z>Zs; Zs[m]=z[m]; img[ya:yb+1,xa:xb+1][m]=(w0[...,None]*col[f[0]]+w1[...,None]*col[f[1]]+w2[...,None]*col[f[2]])[m]
    ims.append((np.clip(img,0,1)**0.8*255).astype('uint8'))
Image.fromarray(np.concatenate(ims,1)).save(sys.argv[2])
