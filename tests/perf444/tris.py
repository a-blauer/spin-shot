import asyncio,http.server,threading,functools,random,json,sys
from playwright.async_api import async_playwright
DIST=sys.argv[1]; PORT=random.randint(20000,40000)
src=open('/tmp/ng/pf/perf4.py').read(); SETUP=src[src.index('SETUP="""')+9:src.index('"""\ndef prof')]
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self,*a): pass
async def main():
    s=http.server.ThreadingHTTPServer(('127.0.0.1',PORT),functools.partial(Q,directory=DIST)); threading.Thread(target=s.serve_forever,daemon=True).start()
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--mute-audio'])
        pg=await b.new_page(viewport={'width':640,'height':360}); pg.set_default_timeout(600000); pg.on('pageerror',lambda e: print('[pe]',str(e)[:300]))
        await pg.goto(f'http://127.0.0.1:{PORT}/index.html?test'); await pg.wait_for_function('window.__dmh && window.__dmh.player',timeout=240000)
        for lv in [int(x) for x in sys.argv[2].split(',')]:
            print('set',await pg.evaluate(SETUP,[lv,250]))
            print(await pg.evaluate("""()=>{const g=__dmh;for(let i=0;i<40;i++){__F();}const out=[];let T=0;g.scene.traverse(o=>{if(o.isInstancedMesh&&o.count>0&&o.visible&&o.parent===g.scene){const G=o.geometry,t=((G.drawRange.count===Infinity?(G.index?G.index.count:G.attributes.position.count):Math.min(G.drawRange.count,G.index?G.index.count:G.attributes.position.count))/3);out.push([o.name||(o.material.visible===false?"HIDDEN":"")+(o.geometry.type||"")+" "+(o.parent.name||"")+Object.keys(o.userData).join()||'',o.count,Math.round(t),Math.round(o.count*t/1000)]);T+=o.count*t;}});out.sort((a,b)=>b[3]-a[3]);const d={};for(const E of g.enemies)if(!E.dead){const k=Math.min(5,Math.floor(E.pos.distanceTo(g.player.pos)/500));d[k]=(d[k]||0)+1;}return JSON.stringify({total:Math.round(T/1000)+'k',top:out.slice(0,34),byDist:d,b3:g.b3});}"""))
        await b.close()
    s.shutdown()
asyncio.run(main())
