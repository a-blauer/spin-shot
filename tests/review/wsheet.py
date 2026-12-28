# wsheet.py DIST OUT.jpg LIST.json|'[…]' COLS CW CH : gnomes as the wardrobe shows them, on one sheet (window.__wardSheet: label, look, page, yaw, k closer, dy, up, t, walk)
import asyncio, sys, json, os, base64, http.server, threading, functools
from playwright.async_api import async_playwright
D, OUT, L = sys.argv[1], sys.argv[2], sys.argv[3]; L = json.load(open(L)) if L.endswith('.json') else json.loads(L); C, CW, CH = (int(v) for v in (sys.argv[4:7] + ['4', '400', '400'][len(sys.argv) - 4:]))
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
async def main():
    s = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Q, directory=D)); threading.Thread(target=s.serve_forever, daemon=True).start()
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
        pg = await b.new_page(viewport={'width': 300, 'height': 200}); pg.set_default_timeout(900000); pg.on('pageerror', lambda e: print('[pe]', str(e)[:400], flush=True))
        await pg.goto(f'http://127.0.0.1:{s.server_address[1]}/index.html?test'); await pg.wait_for_function('window.__dmh && window.__dmh.player && !!window.__wardSheet', timeout=300000); await pg.evaluate('()=>{window.__dmhHold=true;__dmh.render=()=>{};}')
        d = await pg.evaluate("([l,c,w,h])=>{try{return __wardSheet(l,c,w,h);}catch(e){return 'x '+(e.stack||e);}}", [L, C, CW, CH])
        if d.startswith('data:'): open(OUT, 'wb').write(base64.b64decode(d.split(',', 1)[1])); print('ok')
        else: print(d[:900])
        await b.close()
    s.shutdown()
asyncio.run(main())
