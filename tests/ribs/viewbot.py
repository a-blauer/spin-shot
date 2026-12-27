# how much of your view the little dragon takes: a bot that turns, strafes and shoots about as a person does. viewbot.py DIST [stages 0,1,2] [secs]
import asyncio, sys, json, os, http.server, threading, functools
from playwright.async_api import async_playwright
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
DIST = sys.argv[1]; ST = [int(q) for q in (sys.argv[2] if len(sys.argv) > 2 else '0,1,2').split(',')]; SECS = float(sys.argv[3]) if len(sys.argv) > 3 else 60
JS = """async([stage,secs,rate])=>{window.__dmhHold=true;__metaOff();const g=__dmh,D=g.descent,P=g.player,V=__THREE.Vector3;g.godMode=true;D.setLevel(__levels().find(q=>q.key==='garden').n);D.enter(1);g.tip=()=>{};const R=D.rule,W=R.whelp;for(let i=0;i<200&&!W.d.rig;i++)await new Promise(r=>setTimeout(r,30));
 for(let i=0;i<stage;i++){R.gl[i].burst(false);R.walls[i].burn(0,500,false);R.k=i+1;const K=R.buds[i];R.set(K.T,1,[0,0]);}R.k=stage;W.hatch(false);W.age=stage+1;W.d.s=stage+1;R.fr=0.05;for(const K of R.buds)K.lit=false;
 const at=[[0,-6500],[500,-300],[0,5600]][stage];P.pos.copy(R.w(at[0],at[1],95));P.yaw=Math.PI;P.pitch=-0.03;W.x=at[0]+400;W.y=at[1]+300;W.h=stage===2?1000:0;W.set('walk');
 const seen={f:0,cov:0,mid:0,cross:0,big:0,flame:0,flameN:0,far:0,near:0,dist:0};let T=null,tT=0,str=1,strT=0,acc=0,ky=0,kills=0;const by={};{const sg=R.singe.bind(R);R.singe=(E,k,d,b,h)=>{const a=E.dead;sg(E,k,d,b,h);if(!a&&E.dead)by[h]=(by[h]||0)+1;};}
 const ang=a=>Math.atan2(Math.sin(a),Math.cos(a)),fov=g.camera.fov*Math.PI/180,tv=Math.tan(fov/2),th=tv*16/9,GX=32,GY=18;let br=0;{const f=W.fire.bind(W);W.fire=(...a)=>{br++;return f(...a);};}
 const N=Math.round(secs*60);for(let i=0;i<N;i++){
  const eye=new V(P.pos.x,P.pos.y+(P.eyeZ||60),P.pos.z);if(!T||T.dead||(tT-=1/60)<0){let b=null,bs=1e9;for(const E of g.enemies){if(E.dead||E.burrowed||E.emerge>0.3)continue;const dx=E.pos.x-eye.x,dz=E.pos.z-eye.z,d=Math.hypot(dx,dz);if(d>2800)continue;const a=Math.abs(ang(Math.atan2(-dx,-dz)-P.yaw)),s=a*700+d;if(s<bs){bs=s;b=E;}}T=b;tT=1.4;}
  let lx=0,ly=0,onT=false;if(T){const dx=T.pos.x-eye.x,dy=T.pos.y-eye.y,dz=T.pos.z-eye.z,e=ang(Math.atan2(-dx,-dz)-P.yaw),p=Math.atan2(dy,Math.hypot(dx,dz))-P.pitch,mx=5.6/60;lx=-Math.max(-mx,Math.min(mx,e*0.22))*57.2958;ly=-Math.max(-mx,Math.min(mx,p*0.22))*57.2958;onT=Math.abs(e)<0.08&&Math.abs(p)<0.08;}
  acc=Math.min(2,acc+rate/60);if(onT&&acc>=1){acc-=1;T.takeHit(1e9,P.pos,new V(0,0,1),false);kills++;}
  if((strT-=1/60)<0){strT=0.7+Math.random()*1.4;str=Math.random()<0.2?0:Math.random()<0.5?1:-1;}const nd=T?T.pos.distanceTo(P.pos):9e9,hd=Math.hypot(P.pos.x-(R.A.c[0]+at[0]),P.pos.z-(R.A.c[1]+at[1]));let fw=nd<520?-1:nd>1300?1:0,rt=str;if(hd>1500){const e=ang(Math.atan2(-(R.A.c[0]+at[0]-P.pos.x),-(R.A.c[1]+at[1]-P.pos.z))-P.yaw);fw=Math.cos(e);rt=-Math.sin(e);}
  P.health=P.maxHealth;__sim(1,{fwd:fw,right:rt,sprint:false,lookX:lx,lookY:ly,choice:[0,0,0,0]});R.k=stage;if(W.age!==stage+1)W.age=stage+1;
  if(i<120||i%3)continue;seen.f++;const m=W.d.rig.mesh,A=W.d.rig.pos.array,M=m.matrix.elements,n=A.length/3,st=Math.max(1,Math.floor(n/2600)),cy=Math.cos(P.yaw),sy=Math.sin(P.yaw),cp=Math.cos(P.pitch),sp=Math.sin(P.pitch),F=[-sy*cp,sp,-cy*cp],Rr=[cy,0,-sy],U=[sy*sp,cp,cy*sp],cells=new Set();let mn=1e9;
  const pr=(x,y,z)=>{const a=x-eye.x,b=y-eye.y,c=z-eye.z,f=a*F[0]+b*F[1]+c*F[2];return f<10?null:[(a*Rr[0]+c*Rr[2])/f/th,(a*U[0]+b*U[1]+c*U[2])/f/tv,f];};
  for(let j=0;j<n;j+=st){const x=A[j*3],y=A[j*3+1],z=A[j*3+2],X=M[0]*x+M[4]*y+M[8]*z+M[12],Y=M[1]*x+M[5]*y+M[9]*z+M[13],Z=M[2]*x+M[6]*y+M[10]*z+M[14],q=pr(X,Y,Z);if(!q||Math.abs(q[0])>=1||Math.abs(q[1])>=1)continue;mn=Math.min(mn,q[2]);cells.add(Math.floor((q[0]+1)/2*GX)+Math.floor((q[1]+1)/2*GY)*GX);}
  let mid=0,cr=0;for(const c of cells){const x=((c%GX)+0.5)/GX*2-1,y=(Math.floor(c/GX)+0.5)/GY*2-1;if(Math.abs(x)<0.32&&Math.abs(y)<0.42)mid++;if(Math.abs(x)<0.07&&Math.abs(y)<0.12)cr++;}
  seen.cov+=cells.size/(GX*GY);seen.mid+=mid/(0.32*0.42*GX*GY);if(cr>0)seen.cross++;if(mid>20)seen.big++;seen.dist+=Math.hypot(W.d.pos.x-P.pos.x,W.d.pos.z-P.pos.z);
  const b=W.br;if(b&&b.t>0.34&&b.t<0.34+b.dur&&!b.wall){seen.flameN++;const mo=W.mouth();let mina=9;for(let u=0;u<=1.0001;u+=0.08){const q=pr(mo.x+(b.to.x-mo.x)*u,mo.y+(b.to.y-mo.y)*u,mo.z+(b.to.z-mo.z)*u);if(q)mina=Math.min(mina,Math.hypot(q[0]*th,q[1]*tv));}if(mina<0.12)seen.flame++;}
 }
 const f=seen.f,pc=x=>+(100*x).toFixed(1);return {stage,secs,alive:g.aliveCount(),kills,by,breaths:br,cover:pc(seen.cov/f),middle:pc(seen.mid/f),cross:pc(seen.cross/f),big:pc(seen.big/f),flameAtCross:pc(seen.flame/f),flame:pc(seen.flameN/f),dist:Math.round(seen.dist/f)};}"""
async def main():
    s = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Q, directory=DIST)); threading.Thread(target=s.serve_forever, daemon=True).start()
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
        for st in ST:
            pg = await b.new_page(viewport={'width': 160, 'height': 90}); pg.set_default_timeout(1200000); pg.on('pageerror', lambda e: print('[pageerror]', str(e)[:300], flush=True))
            await pg.goto(f'http://127.0.0.1:{s.server_address[1]}/index.html?test'); await pg.wait_for_function('window.__dmh && window.__dmh.player && window.__Meta', timeout=60000)
            print(json.dumps(await pg.evaluate(JS, [st, SECS, float(os.environ.get('RATE', '4'))])), flush=True); await pg.close()
        await b.close()
    s.shutdown()
asyncio.run(main())
