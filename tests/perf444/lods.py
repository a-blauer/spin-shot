import asyncio,http.server,threading,functools,random,json,sys
from playwright.async_api import async_playwright
PORT=random.randint(20000,40000)
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self,*a): pass
async def main():
    s=http.server.ThreadingHTTPServer(('127.0.0.1',PORT),functools.partial(Q,directory='/tmp/fldist')); threading.Thread(target=s.serve_forever,daemon=True).start()
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--mute-audio'])
        pg=await b.new_page(viewport={'width':320,'height':180}); pg.set_default_timeout(600000)
        await pg.goto(f'http://127.0.0.1:{PORT}/index.html?test'); await pg.wait_for_function('window.__dmh && window.__dmh.player',timeout=240000)
        print(await pg.evaluate("""()=>{const g=__dmh,out=[];g.descent.setLevel(5);g.descent.enter(1);const P=g.player;for(let i=0;i<g.data.enemies.length;i++){const D=g.data.enemies[i];if(out.find(o=>o[0]===D.art))continue;const E=g.spawnEnemy(i,P.pos.clone().add(new P.pos.constructor(300,0,0)),false,-1,1,1,0,false);if(!E||!E.puppet||!E.puppet.kind)continue;const K=E.puppet.kind;const S=(f)=>K.reduce((a,k)=>a+(k&&f(k)?f(k).tris:0),0);out.push([D.art,Math.round(E.puppet.heightCm),K.length,Math.round(S(k=>k)),Math.round(S(k=>k.far)),Math.round(S(k=>k.vfar)),K.reduce((a,k)=>a+(k&&k.eyes?k.eyes.length:0),0),K.reduce((a,k)=>a+(k&&k.teeth?k.teeth.length:0),0)]);E.dead=true;E.remove=true;}return out.map(o=>o.join(' ')).join('\\n');}"""))
        await b.close()
    s.shutdown()
asyncio.run(main())
