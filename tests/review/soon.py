# soon.py DIST KEY,KEY : behind the loading screen (as a player goes in): how long the level's own gnomes take, and that all of them stand there after
import asyncio, sys, http.server, threading, functools
from playwright.async_api import async_playwright
D, KEYS = sys.argv[1], sys.argv[2].split(',')
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
async def main():
    s = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Q, directory=D)); threading.Thread(target=s.serve_forever, daemon=True).start()
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
        for k in KEYS:
            pg = await b.new_page(viewport={'width': 320, 'height': 180}); pg.set_default_timeout(400000); pg.on('pageerror', lambda e: print('[pe]', str(e)[:300], flush=True))
            await pg.goto(f'http://127.0.0.1:{s.server_address[1]}/index.html?test'); await pg.wait_for_function('window.__dmh && window.__dmh.player && window.__levels', timeout=240000)
            r = await pg.evaluate("""async(k)=>{const g=__dmh,D=g.descent;__metaOff();g.godMode=true;const L=__levels().find(q=>q.key===k);window.__curtain=true;window.__loaded=null;const t0=performance.now();D.setLevel(L.n);const S=D.constructor.prototype;D.enter(1);const R=D.rule,n0=(R.soonQ||[]).length,t1=performance.now();while(!window.__loaded&&performance.now()-t0<300000)await new Promise(r=>setTimeout(r,20));return {n0,left:(R.soonQ||[]).length,enter:Math.round(t1-t0),all:Math.round(performance.now()-t0),loaded:__loaded,folk:(R.folk||[]).length,made:(R.made||[]).filter(Boolean).length};}""", k)
            print(k, r, flush=True); await pg.close()
        await b.close()
    s.shutdown()
asyncio.run(main())
