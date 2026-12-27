# flow.py DIST LEVEL SECS: how the horde gets in: from where, how long it is on its way, who stays outside, what the bite takes
import asyncio, sys, json, http.server, threading, functools
from playwright.async_api import async_playwright
DIST,N,SECS=sys.argv[1],int(sys.argv[2]),float(sys.argv[3])
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self,*a): pass
SET="""(n)=>{const M=__Meta;__metaOff();M.setCreated&&M.setCreated();for(let k=1;k<n;k++)M.clearLevel(k);window.__dmhHold=true;M.setLevelPick(n);__beginRun();const g=__dmh;g.render=()=>{};g.godMode=true;__sim(20,{});window.__ev=[];const R=g.descent.rule;if(R&&R.over){for(const k of ['over','drop','up']){const f=R[k].bind(R);window.__viaN=window.__viaN||{};R[k]=(E,...a)=>{__viaN[k]=(__viaN[k]||0)+1;E.__via=k;E.__t0=g.time;return f(E,...a);};}const c=R.crush.bind(R);R.crush=()=>{const a=g.enemies.filter(e=>!e.dead).length;c();const b=g.enemies.filter(e=>!e.dead).length;__ev.push(['BITE',Math.round(g.time),'alive',a,'->',b]);};}
 g.player.pos.copy(R&&R.w?R.w(400,-600,120):g.player.pos);window.__T0=g.time;window.__ENT=0;window.__EN=0;return [n,g.descent.level.name,!!R];}"""
STEP="""(secs)=>{const g=__dmh,P=g.player,D=g.descent,R=D.rule;for(let t=0;t<secs;t+=0.1){__sim(6,{});P.health=P.maxHealth;if(window.__kt===undefined)window.__kt=0;window.__kt+=0.1*(window.__KPS||7);while(window.__kt>=1){window.__kt-=1;let b=null,bd=1e9;for(const E of g.enemies){if(E.dead||!E.collides&&E.emerge===undefined)continue;const d=E.pos.distanceTo(P.pos);if(d<bd){bd=d;b=E;}}if(b&&bd<2600){const V=b.pos.clone().set(0,1,0);b.takeHit(1e9,b.pos.clone(),V);}}
   if(R&&R.ph===1&&R.pt>4&&!R.__g){R.go(2,R.arg);}
   for(const E of g.enemies){if(E.dead||E.__in||!E.__via)continue;const [x,y]=R.loc(E.pos);if(E.collides&&E.grounded){E.__in=1;__ENT+=g.time-E.__t0;__EN++;}}}
  const A=g.enemies.filter(e=>!e.dead);let out=0,cl=0,air=0,far=0;const L=[];if(R&&R.loc)for(const E of A){const [x,y]=R.loc(E.pos);const d=R.DP?R.DP(x,y):0;if(E.ai==='Flyer'){air++;continue;}if(!E.collides)cl++;if(d<-40&&E.collides){out++;if(L.length<4)L.push([E.ai,Math.round(x),Math.round(y),Math.round(E.pos.y-E.half),E.__via,E.grounded]);}if(E.pos.distanceTo(P.pos)>3500)far++;}
  return [Math.round(g.time-__T0),'ls',D.ls?D.ls.t.toFixed(0):'-','ph',R&&R.ph,R&&R.pt&&R.pt.toFixed(1),'alive',A.length,'climbing',cl,'outside',out,'air',air,'far',far,'via',JSON.stringify(window.__viaN||{}),'mean s',(__ENT/Math.max(1,__EN)).toFixed(2),'kills',g.player.kills||g.kills,L.length?JSON.stringify(L):'',__ev.splice(0).join('|')];}"""
async def main():
    s=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Q,directory=DIST)); threading.Thread(target=s.serve_forever,daemon=True).start()
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
        pg=await b.new_page(viewport={'width':160,'height':90}); pg.set_default_timeout(1200000); pg.on('pageerror',lambda e:print('[pe]',str(e)[:300],flush=True))
        await pg.goto(f'http://127.0.0.1:{s.server_address[1]}/index.html?test'); await pg.wait_for_function('window.__dmh && window.__dmh.player && window.__Meta',timeout=240000)
        print(await pg.evaluate(SET,N)); await pg.evaluate("async()=>{const R=__dmh.descent.rule;if(R){const J=await 0;R.DP=(x,y)=>{const hw=(yy)=>yy>=6200||yy<=-5200?0:yy>1200?4700*Math.sqrt(1-((yy-1200)/5000)**2.2):yy>-2600?4700:4700*Math.sqrt(1-((-2600-yy)/2600)**2.6);return hw(y)-Math.abs(x);};}}")
        t=0
        while t<SECS:
            r=await pg.evaluate(STEP,10); t+=10; print(*r,flush=True)
        await b.close()
    s.shutdown()
asyncio.run(main())
