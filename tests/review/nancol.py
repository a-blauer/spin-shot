# nancol.py DIST KEY,... : a body in the collision that is not a number: which call laid it
import asyncio, sys, http.server, threading, functools
from playwright.async_api import async_playwright
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
async def main():
    s = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Q, directory=sys.argv[1])); threading.Thread(target=s.serve_forever, daemon=True).start()
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
        pg = await b.new_page(viewport={'width': 160, 'height': 90}); pg.set_default_timeout(900000)
        await pg.goto(f'http://127.0.0.1:{s.server_address[1]}/index.html?test'); await pg.wait_for_function('window.__dmh && window.__dmh.player && window.__levels', timeout=240000)
        for k in sys.argv[2].split(','):
            r = await pg.evaluate("""(key)=>{const g=__dmh,D=g.descent,W=g.world;window.__dmhHold=true;const out=[];const mk=()=>{const a=[];const pu=a.push;Object.defineProperty(a,'push',{value:function(...G){for(const q of G){const p=q.attributes.position.array;for(let i=0;i<p.length;i++)if(p[i]!==p[i]){out.push([p.length/3,(new Error().stack||'').split('\\n').slice(2,9).map(x=>x.trim().replace(/http.*game.js/,'')).join(' < ')]);break;}}return pu.apply(this,G);},enumerable:false});return a;};W.colSolid=mk();W.colBlock=mk();D.setLevel(__levels().find(q=>q.key===key).n);D.enter(1);const p=g.phys.solid.geometry.attributes.position.array;let n=0,at=-1;for(let i=0;i<p.length;i++)if(p[i]!==p[i]){n++;if(at<0)at=i;}return [out.slice(0,6),out.length,n,at,p.length];}""", k); print(k, r, flush=True)
        await b.close()
    s.shutdown()
asyncio.run(main())
