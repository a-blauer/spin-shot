# pieces of the map alone, from the map's own camera: one.py OUT.jpg "name:h:rot:tx" ...   (h: height wanted, or s=scale)
import sys; sys.path.insert(0,'/home/claude/dmh-web/tools/menu_art'); from kit import *
OUT=sys.argv[1]; reset(); world('#a08c78',0.8); T=math.radians(50); K=1/math.sin(T)
L=[a.split(':') for a in sys.argv[2:]]; W=3.0*len(L)
box(W/2,2,-.05,W,8,.1,cmat('#8a8478',.9),0)
for i,a in enumerate(L):
    nm=a[0]; q=a[1] if len(a)>1 else 's=.1'; rot=float(a[2]) if len(a)>2 else 0; tx=float(a[3]) if len(a)>3 else 0
    kw=dict(s=float(q[2:])) if q.startswith('s=') else dict(h=float(q)); put(nm,(1.5+3*i,1.4,0),rot,tilt=(tx,0),mat=vmat(.6,0,True,1.1,1.05),**kw)
sun((38,18,30),3.4,'#ffe6bc',5); area((-6,-6,14),(W/2,2,0),10,900,'#bcd6ff'); area((W+6,14,9),(W/2,2,0),6,900,'#ffc070')
cx,cy=W/2,1.75; D=30; camera((cx,cy-math.cos(T)*D,math.sin(T)*D),(cx,cy,0),ortho=W)
RW=int(os.environ.get('RW',520*len(L))); render('/tmp/w32/one.png',RW,int(RW/len(L)*.86),int(os.environ.get('SPP',16)),expo=.35,look='Base Contrast')
import cv2; cv2.imwrite(OUT,cv2.imread('/tmp/w32/one.png'),[1,90])
