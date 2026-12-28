# gs.py DIST OUT.jpg "GUN,GUN" [TIERS 0,3] [yaw] [pitch] [CW CH COLS] : guns as the menus show them
import asyncio, sys, json, base64, http.server, threading, functools
from playwright.async_api import async_playwright
D, OUT, G = sys.argv[1], sys.argv[2], sys.argv[3].split(','); T = [int(t) for t in (sys.argv[4] if len(sys.argv) > 4 else '0').split(',')]; YAW = sys.argv[5] if len(sys.argv) > 5 else 'undefined'; PI = sys.argv[6] if len(sys.argv) > 6 else '0'; CW, CH, CO = [int(t) for t in (sys.argv[7:10] if len(sys.argv) > 9 else (640, 400, 3))]
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
async def main():
    s = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Q, directory=D)); threading.Thread(target=s.serve_forever, daemon=True).start()
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
        pg = await b.new_page(viewport={'width': 640, 'height': 360}); pg.set_default_timeout(400000); pg.on('pageerror', lambda e: print('[pe]', str(e)[:300], flush=True))
        await pg.goto(f'http://127.0.0.1:{s.server_address[1]}/index.html?test'); await pg.wait_for_function('window.__dmh && !!window.__gunSheet', timeout=240000); names = await pg.evaluate('__DATA.weapons.map(w=>w.name)')
        L = ','.join('{def:%d,tier:%d,yaw:%s,pitch:%s}' % (names.index(g), t, YAW, PI) for g in G for t in T)
        d = await pg.evaluate(f'__gunSheet([{L}],{CO},{CW},{CH})'); open(OUT, 'wb').write(base64.b64decode(d.split(',', 1)[1])); print('ok'); await b.close()
    s.shutdown()
asyncio.run(main())
