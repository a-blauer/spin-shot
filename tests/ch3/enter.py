import asyncio, sys, json, http.server, threading, functools
from playwright.async_api import async_playwright
DIST=sys.argv[1]; KEYS=sys.argv[2].split(',')
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
async def main():
    s = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Q, directory=DIST)); threading.Thread(target=s.serve_forever, daemon=True).start()
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
        pg = await b.new_page(viewport={'width': 160, 'height': 90}); pg.set_default_timeout(400000); pg.on('pageerror', lambda e: print('[pe]', str(e)[:300]))
        await pg.goto(f'http://127.0.0.1:{s.server_address[1]}/index.html?test'); await pg.wait_for_function('window.__dmh && window.__dmh.player', timeout=240000)
        for k in KEYS:
            print(k, await pg.evaluate("""(key)=>{window.__dmhHold=true;__metaOff();const g=__dmh,D=g.descent;g.render=()=>{};const L=__levels().find(q=>q.key===key);D.setLevel(L.n);const t0=performance.now();D.enter(1);const t1=performance.now();__sim(1,{});const t2=performance.now();__sim(60,{});const t3=performance.now();return ['enter ms',Math.round(t1-t0),'first frame',Math.round(t2-t1),'60 frames',Math.round(t3-t2)];}""", k), flush=True)
        await b.close()
    s.shutdown()
asyncio.run(main())
