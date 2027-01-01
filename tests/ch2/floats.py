# does anything hang in the air? floats.py DIST KEY[,KEY] [MAX]: every drawn piece of a level against the ground under it.
#   HANG  touches neither the ground nor any other piece      AIR n  stands, but some of its foot is n above the ground (a slope under it)
# SIDE=1: a level with two sides (38, the manor): its second side
# MAX (default 8): what is let pass, in units; a gnome is 160 tall. Prints the worst of each kind of piece; the last line of a level is the count.
import asyncio, sys, os, json, http.server, threading, functools, random
from playwright.async_api import async_playwright
DIST, KEYS, MAXA = sys.argv[1], sys.argv[2].split(','), float(sys.argv[3]) if len(sys.argv) > 3 else 8; PORT = 0
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
JS = r"""([key,MAXA,SD])=>{window.__dmhHold=true;__metaOff();const g=__dmh,D=g.descent;g.godMode=true;const L=__levels().find(q=>q.key===key);D.setLevel(L.n);D.enter(1);const A=D.A(),T=A.terrain,c=A.c,GE=g.world.constructor.PRIM_GEOS,all=g.world.scanAll;
 const V=__THREE.Vector3,m=new __THREE.Matrix4(),v=new V(),lim=(b)=>Math.abs((b.min.x+b.max.x)/2-c[0])<A.hx+500&&Math.abs((b.min.z+b.max.z)/2-c[1])<A.hy+500;
 const ai=(window.__ARENAS||[]).indexOf(A),mine=all.filter(q=>lim(q[3])&&(ai<0||q[2]===ai||q[2]===ai+SD||(q[2]>ai&&q[2]<ai+0.2)||q[2]===null||q[2]===undefined));/* only this level's: the far scenery of the one beside it can reach in */const bad={},feet={};let n=0;
 const foot=(id)=>{if(feet[id])return feet[id];const p=GE[id].attributes.position;let lo=1e9,hi=-1e9;for(let i=0;i<p.count;i++){const y=p.getY(i);if(y<lo)lo=y;if(y>hi)hi=y;}const cut=lo+Math.max(Math.min(4,(hi-lo)*0.5),Math.min(12,(hi-lo)*0.1)),F=[];const seen={};for(let i=0;i<p.count;i++){const y=p.getY(i);if(y>cut)continue;const k=Math.round(p.getX(i)/12)+'_'+Math.round(p.getZ(i)/12);if(seen[k]===undefined){seen[k]=F.length;F.push([p.getX(i),y,p.getZ(i)]);}else if(y<F[seen[k]][1])F[seen[k]]=[p.getX(i),y,p.getZ(i)];}
  /* nothing of the piece lower beside it */ return feet[id]=F;};
 for(const q of mine){const [id,gl,,b,el]=q;if(gl||b.max.x-b.min.x>4000&&b.max.y-b.min.y<4)continue;const key=GE[id].userData.shape||('prim'+id);if(/^twater/.test(key))continue;n++;m.fromArray(el);let mn=1e9,mx=-1e9,mp=null;const sy=Math.hypot(el[4],el[5],el[6])||1;if(Math.abs(el[5])/sy<0.94){/* lying on its side: whatever of it is lowest */const p=GE[id].attributes.position;for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i).applyMatrix4(m);const a=v.y-T.H(v.x,v.z);if(a<mn){mn=a;mp=[Math.round(v.x-c[0]),Math.round(v.z-c[1])];}}mx=mn;}else for(const f of foot(id)){v.set(f[0],f[1],f[2]).applyMatrix4(m);const a=v.y-T.H(v.x,v.z);if(a<mn)mn=a;if(a>mx){mx=a;mp=[Math.round(v.x-c[0]),Math.round(v.z-c[1])];}}
  let kind=null,air=0;if(mn>3){const e=b.clone().expandByScalar(5);let held=false;for(const o of mine){if(o===q||o[1])continue;if(o[3].intersectsBox(e)&&(o[3].min.y<b.min.y+20||o[3].max.y>b.max.y-120)){held=true;break;}}if(!held){kind='HANG';air=mn;}}
  else if(mx>MAXA){kind='AIR';air=mx;}
  if(!kind)continue;const k=kind+' '+key.split('|')[0];const R=bad[k]||(bad[k]={n:0,air:0,at:null,l:[]});R.n++;R.l.push([Math.round(air),mp]);if(air>R.air){R.air=air;R.at=mp;}}
 return {key,n,rows:Object.entries(bad).map(([k,r])=>[k,r.n,Math.round(r.air),r.l.sort((a,b)=>b[0]-a[0]).slice(0,4)]).sort((a,b)=>b[2]-a[2])};}"""
async def main():
    s = http.server.ThreadingHTTPServer(('127.0.0.1', PORT), functools.partial(Q, directory=DIST)); threading.Thread(target=s.serve_forever, daemon=True).start()
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
        for k in KEYS:
            pg = await b.new_page(viewport={'width': 160, 'height': 90}); pg.set_default_timeout(1200000); pg.on('pageerror', lambda e: print('[pe]', str(e)[:300]))
            await pg.goto(f'http://127.0.0.1:{s.server_address[1]}/index.html?test&scan=1'); await pg.wait_for_function('window.__dmh && window.__dmh.player', timeout=240000)
            r = await pg.evaluate(JS, [k, MAXA, 0.5 if os.environ.get('SIDE') == '1' else 0.25]); [print('  ', *x) for x in r['rows']]; print(r['key'], 'pieces', r['n'], 'in the air', sum(x[1] for x in r['rows'])); await pg.close()
        await b.close()
    s.shutdown()
asyncio.run(main())
