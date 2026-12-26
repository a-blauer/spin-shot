import asyncio, sys, json, os, http.server, threading, functools
from playwright.async_api import async_playwright
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
async def main():
    for D in sys.argv[1:]:
        s = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Q, directory=D)); threading.Thread(target=s.serve_forever, daemon=True).start()
        async with async_playwright() as p:
            b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
            pg = await b.new_page(viewport={'width': 320, 'height': 180}); pg.set_default_timeout(280000); pg.on('pageerror', lambda e: print('[pageerror]', str(e)[:300], flush=True))
            await pg.goto(f'http://127.0.0.1:{s.server_address[1]}/index.html?test'); await pg.wait_for_function('window.__dmh && window.__dmh.player && !!window.__buildChar', timeout=120000); await pg.evaluate('window.__dmhHold=true')
            r = await pg.evaluate("""(L)=>{const t=[];for(const q of L){const a=performance.now();window.__buildChar(Object.assign({},q.look));t.push(+(performance.now()-a).toFixed(0));}const g=__dmh;g.godMode=true;__metaOff();__sim(10);const a=performance.now();g.villageRT.enter();const e=performance.now()-a;__sim(30);let n=0,m=0;for(const p of g.villageRT.people)p.root.traverse(o=>{if(o.isMesh&&o.visible){m++;const G=o.geometry;n+=(G.userData.lod?G.userData.lod[0][2]:G.index?G.index.count:G.attributes.position.count)/3;}});return JSON.stringify({build:t,enterTown:Math.round(e),people:g.villageRT.people.length,peopleTris:Math.round(n),peopleMeshes:m});}""", json.load(open('/tmp/w27/wa1.json'))['list'])
            print(D, r, flush=True); await b.close()
        s.shutdown()
asyncio.run(main())
