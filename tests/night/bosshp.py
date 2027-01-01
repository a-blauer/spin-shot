import asyncio, sys, json, http.server, threading, functools
from playwright.async_api import async_playwright
DIST=sys.argv[1]
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
async def main():
    s = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Q, directory=DIST)); threading.Thread(target=s.serve_forever, daemon=True).start()
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
        pg = await b.new_page(viewport={'width': 160, 'height': 90}); pg.set_default_timeout(900000); pg.on('pageerror', lambda e: print('[pe]', str(e)[:200], flush=True))
        await pg.goto(f'http://127.0.0.1:{s.server_address[1]}/index.html?test'); await pg.wait_for_function('!!(window.__dmh && window.__dmh.player && window.__levels)', timeout=240000)
        for k in sys.argv[2].split(','):
            r = await pg.evaluate("""async(k)=>{window.__dmhHold=true;__metaOff();const g=__dmh,D=g.descent,L=__levels().find(q=>q.key===k);g.render=()=>{};D.setLevel(L.n);D.enter(1);for(let i=0;i<4;i++)__sim(1,{});D.spawnBoss();const E=g.boss;const o=E?[k,L.n,E.boss.name,Math.round(E.maxHealth),Math.round(E.attackDamage),Math.round(E.health)]:[k,'none'];return o;}""", k); print(r, flush=True)
        await b.close()
    s.shutdown()
asyncio.run(main())
