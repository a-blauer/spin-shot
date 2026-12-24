# walk into the giant all through a fight: how often is something of it nearer to the eye than the near plane's corner, or the eye inside it?
import asyncio, sys, json, http.server, threading, functools, os
from playwright.async_api import async_playwright
SECS=float(sys.argv[1]) if len(sys.argv)>1 else 60
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
JS="""async([secs,hp])=>{const M=__Meta;__metaOff();M.setCreated&&M.setCreated();const L=__levels().find(q=>q.key==='court');for(let n=1;n<L.n;n++)M.clearLevel(n);window.__dmhHold=true;M.setLevelPick(L.n);__beginRun();const g=__dmh,P=g.player,D=g.descent,V=__THREE.Vector3;g.render=()=>{};g.godMode=true;let R=null;const o={n:0,near:0,inside:0,byMove:{},worst:[],ph:{}};
 for(let i=0;i<120&&!(D.raid&&D.raid.rig);i++){await new Promise(r=>setTimeout(r,100));__sim(1,{});}
 const tri=new __THREE.Triangle(),q=new V(),a=new V(),b=new V(),c=new V(),m=new __THREE.Matrix4();let tgt=0,tt=0;
 const nearTri=(geo,mw,eye,skin)=>{const p=geo.attributes.position,ix=geo.index;let best=1e9;const e=eye.clone();if(!skin){m.copy(mw).invert();e.applyMatrix4(m);if(!geo.boundingSphere)geo.computeBoundingSphere();const s=mw.getMaxScaleOnAxis();if(geo.boundingSphere.center.distanceTo(e)*s>geo.boundingSphere.radius*s+60)return 1e9;}
  const N=(ix?ix.count:p.count),A=p.array,ex=e.x,ey=e.y,ez=e.z;for(let i=0;i<N;i+=3){const j=ix?ix.getX(i):i;const dx=A[j*3]-ex,dy=A[j*3+1]-ey,dz=A[j*3+2]-ez;if(dx*dx+dy*dy+dz*dz>90000)continue;a.fromArray(A,j*3);b.fromArray(A,(ix?ix.getX(i+1):i+1)*3);c.fromArray(A,(ix?ix.getX(i+2):i+2)*3);tri.set(a,b,c);tri.closestPointToPoint(e,q);const d=q.distanceTo(e);if(d<best){best=d;window.__vi=j;}}return best;};
 const rc=new __THREE.Raycaster();
 for(let f=0;f<secs*60;f++){R=D.raid;if(R&&R.ph===1&&g.boss){if(hp)g.boss.health=g.boss.maxHealth*hp;if((tt-=1/60)<=0){tt=1.2+Math.random()*2;tgt=Math.floor(Math.random()*5);}
   const T=tgt<2?R.w(R.feet[tgt].x+Math.sin(R.B.a)*200,R.feet[tgt].y+Math.cos(R.B.a)*200,0):tgt<4?R.arms[tgt-2].w:R.w(R.B.x,R.B.y,0);const dx=T.x-P.pos.x,dz=T.z-P.pos.z;P.yaw=Math.atan2(-dx,-dz)+(Math.sin(f*0.01)*0.5);P.pitch=0;
   __sim(1,{fwd:1,sprint:true,jump:Math.random()<0.02?1:0});P.updateCamera(0.001);if(f%4)continue;o.n++;const eye=g.camera.position;R.root.updateMatrixWorld(true);let d=nearTri(R.rig.geo,null,eye,true),w='body '+(d<17?(()=>{const D=R.rig.D,j=window.__vi,k=D.bi.length/D.n;let bb=0,bw=-1;for(let q=0;q<k;q++)if(D.bw[j*k+q]>bw){bw=D.bw[j*k+q];bb=D.bi[j*k+q];}return D.bones[bb]&&(D.bones[bb].name||D.bones[bb]);})():'');R.root.traverseVisible(x=>{if(x.isMesh&&x!==R.rig.mesh&&x.geometry&&x.geometry.attributes.position.count>8&&!x.material.transparent){const k=nearTri(x.geometry,x.matrixWorld,eye,false);if(k<d){d=k;w='prop '+((x.geometry.userData.shape||'')+'').slice(0,12);}}});
   if(d<17){o.near++;const k=R.mv.map(M=>M.k+' '+M.t.toFixed(1)).join()||'idle';o.byMove[k.replace(/ .*/,'')]=(o.byMove[k.replace(/ .*/,'')]||0)+1;o.ph[w]=(o.ph[w]||0)+1;o.worst.push([+d.toFixed(0),w,k,['footL','footR','handL','handR','mid'][tgt],Math.round(P.pos.y-90)]);}
  }else __sim(1,{});}
 o.worst=o.worst.sort((x,y)=>x[0]-y[0]).filter((_,i)=>i%Math.max(1,Math.floor(o.worst.length/12))===0);return o;}"""
async def main():
    s = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Q, directory=os.environ.get('DIST', '/tmp/fldist'))); threading.Thread(target=s.serve_forever, daemon=True).start()
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
        pg = await b.new_page(viewport={'width': 160, 'height': 90}); pg.set_default_timeout(1200000); pg.on('pageerror', lambda e: print('[pageerror]', e, (e.stack or '')[:500], flush=True))
        await pg.goto(f'http://127.0.0.1:{s.server_address[1]}/index.html?test'); await pg.wait_for_function('window.__dmh && window.__dmh.player && window.__Meta', timeout=60000)
        for hp in [0.9, 0.2]: print(json.dumps(await pg.evaluate(JS, [SECS, hp]))[:1800], flush=True)
        await b.close()
    s.shutdown()
asyncio.run(main())
