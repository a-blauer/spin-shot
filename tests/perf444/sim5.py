# sim cost only, several levels, old and new; and whether creatures still go the same way: share on the shortcut, any under or over the floor, any inside a wall
import asyncio,http.server,threading,functools,random,json,sys
from playwright.async_api import async_playwright
src=open('/tmp/ng/pf/perf4.py').read(); SETUP=src[src.index('SETUP="""')+9:src.index('"""\ndef prof')]
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self,*a): pass
async def one(p,DIST,lvs,n):
    PORT=random.randint(20000,40000); s=http.server.ThreadingHTTPServer(('127.0.0.1',PORT),functools.partial(Q,directory=DIST)); threading.Thread(target=s.serve_forever,daemon=True).start()
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--mute-audio'])
    pg=await b.new_page(viewport={'width':160,'height':90}); pg.set_default_timeout(600000); pg.on('pageerror',lambda e: print('[pe]',str(e)[:300]))
    await pg.goto(f'http://127.0.0.1:{PORT}/index.html?test'); await pg.wait_for_function('window.__dmh && window.__dmh.player',timeout=240000)
    for lv in lvs:
        st=await pg.evaluate(SETUP,[lv,n]); r=await pg.evaluate("""()=>{const g=__dmh,P=g.player;const E0=g.enemies.find(E=>!E.dead);let fast=0,tot=0;const pr=E0&&Object.getPrototypeOf(E0);const ob=pr&&pr.onBare;if(ob)pr.onBare=function(d){const r=ob.call(this,d);tot++;if(r)fast++;return r;};let a=0,mx=0;const N=360;for(let i=0;i<N;i++){__keep();const t=performance.now();__sim(1,{});const d=performance.now()-t;a+=d;mx=Math.max(mx,d);}if(ob)pr.onBare=ob;
          let bad=0,wall=0,L=g.enemies.filter(E=>!E.dead&&E.ai!=='Flyer'&&!E.burrowed&&!(E.emerge>0)),near=0;for(const E of L){const gy=g.fx.groundY(E.pos,3000),f=E.pos.y-E.half;if(E.grounded&&Math.abs(f-gy)>12)bad++;const [cx,cy]=g.cellOf(E.pos.x,E.pos.z);if(!g.navFree(cx,cy))wall++;if(E.pos.distanceTo(P.pos)<500)near++;}return {ms:+(a/N).toFixed(2),max:+mx.toFixed(1),alive:L.length,offFloor:bad,inBlocked:wall,within5m:near,shortcut:tot?Math.round(100*fast/tot)+'%':'-'};}"""); print(DIST.split('/')[-1],lv,st[1],json.dumps(r),flush=True)
    await b.close(); s.shutdown()
async def main():
    async with async_playwright() as p:
        for d in sys.argv[1].split(','): await one(p,'/tmp/'+d,[int(x) for x in sys.argv[2].split(',')],250)
asyncio.run(main())
