# blank.py DIST KEY... : which shapes of a level have big flat faces with nothing drawn on them (no look by name, no marks of a tool), by how much of it there is. TOP=16
import asyncio, sys, json, os, http.server, threading, functools
from playwright.async_api import async_playwright
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
JS = r"""([key,TOP])=>{window.__dmhHold=true;const g=__dmh,D=g.descent;g.godMode=true;if(key!=='town'){D.setLevel(__levels().find(q=>q.key===key).n);D.enter(1);}const W=g.world,G=W.constructor.PRIM_GEOS,out={};
const cache=new Map();
const meas=(geo,id)=>{if(cache.has(id))return cache.get(id);const P=geo.attributes.position.array,C=geo.attributes.color&&geo.attributes.color.array,K=geo.attributes.aCut&&geo.attributes.aCut.array,KD=geo.attributes.aKind&&geo.attributes.aKind.array,U=geo.userData,I=(U.lod?U.lod[0].idx||U.lod[0]:null)||(geo.index&&geo.index.array);const r={none:0,face:0,all:0,c:[0,0,0]};if(!I||!C){cache.set(id,r);return r;}
 const N=geo.index.count;const ix=geo.index.array;for(let i=0;i<N;i+=3){const a=ix[i],b=ix[i+1],c=ix[i+2],ax=P[a*3],ay=P[a*3+1],az=P[a*3+2],ux=P[b*3]-ax,uy=P[b*3+1]-ay,uz=P[b*3+2]-az,vx=P[c*3]-ax,vy=P[c*3+1]-ay,vz=P[c*3+2]-az;const nx=uy*vz-uz*vy,ny=uz*vx-ux*vz,nz=ux*vy-uy*vx,A=0.5*Math.hypot(nx,ny,nz);if(!(A>0))continue;r.all+=A;const wx=vx-ux,wy=vy-uy,wz=vz-uz,L=Math.max(Math.hypot(ux,uy,uz),Math.hypot(vx,vy,vz),Math.hypot(wx,wy,wz)),inr=2*A/(Math.hypot(ux,uy,uz)+Math.hypot(vx,vy,vz)+Math.hypot(wx,wy,wz));if(inr<9)continue;if(KD&&KD[a]>0.3)continue;
  const cr=(C[a*3]+C[b*3]+C[c*3])/3,cg=(C[a*3+1]+C[b*3+1]+C[c*3+1])/3,cb=(C[a*3+2]+C[b*3+2]+C[c*3+2])/3,mx=Math.max(cr,cg,cb),mn=Math.min(cr,cg,cb),sat=(mx-mn)/Math.max(mx,0.01),rg=cr/Math.max(cg,0.01),gb=cg/Math.max(cb,0.01),wood=rg>1.14&&gb>1.12&&rg<2.1&&gb<2.4;let what='';
  if(!K||(Math.abs(K[a*4+2])<0.2&&K[a*4+3]<=2))what='none';else if(K[a*4+2]>0.2&&!wood)what='face';else if(K[a*4+2]<-0.2&&!wood&&sat<0.18)what='none';
  if(what){r[what]+=A;r.c[0]+=cr*A;r.c[1]+=cg*A;r.c[2]+=cb*A;}}
 cache.set(id,r);return r;};
for(const [k,all] of W.inst){const [id,gl,ch]=k.split('|').map(Number),geo=G[id];if(!geo||(key!=='town'&&ch!==W.lxShown)||gl)continue;const nm=(geo.userData.shape||('prim'+id));const lk=nm.split('|')[0];const r=meas(geo,id);let s2=0,n=0;for(const q of all){const e=(q.m||q).elements;if(!e)continue;const s=Math.hypot(e[0],e[1],e[2]);s2+=s*s;n++;}
 const o=out[lk]||(out[lk]={none:0,face:0,n:0,c:[0,0,0],w:0,k:0});o.none+=r.none*s2;o.face+=r.face*s2;o.n+=n;o.k++;const t=(r.none+r.face)*s2;if(r.none+r.face>0){for(let i=0;i<3;i++)o.c[i]+=r.c[i]/(r.none+r.face)*t;o.w+=t;}o.look=__lookOf?JSON.stringify(__lookOf(nm)):'';}
return Object.entries(out).map(([k,o])=>[k,Math.round((o.none)/1e5)/10,Math.round(o.face/1e5)/10,o.n,o.k,o.w?o.c.map(q=>Math.round(q/o.w*100)).join(' '):'',o.look]).sort((a,b)=>(b[1]+b[2])-(a[1]+a[2])).slice(0,TOP)}"""
async def main():
    s = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Q, directory=sys.argv[1])); threading.Thread(target=s.serve_forever, daemon=True).start()
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
        pg = await b.new_page(viewport={'width': 160, 'height': 90}); pg.set_default_timeout(400000); pg.on('pageerror', lambda e: print('[pe]', str(e)[:300]))
        await pg.goto(f'http://127.0.0.1:{s.server_address[1]}/index.html?test'); await pg.wait_for_function('window.__dmh && window.__dmh.player && window.__levels', timeout=240000); await pg.evaluate("()=>{window.__dmhHold=true;__metaOff();window.__lookOf=window.__lookOf||null}")
        for k in sys.argv[2:]:
            r = await pg.evaluate(JS, [k, int(os.environ.get('TOP', '16'))]); print('==', k, '(name, Mu2 bare, Mu2 faces with worn edges only, pieces, kinds, colour, look)')
            for q in r: print('  ', *q)
        await b.close()
    s.shutdown()
asyncio.run(main())
