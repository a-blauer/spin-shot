# bs.py OUT.jpg 'js list' cols cw ch : the boss at chosen moments of his moves
import asyncio, sys, base64, http.server, threading, functools
from playwright.async_api import async_playwright
OUT, LIST, COLS, CW, CH = sys.argv[1], sys.argv[2], int(sys.argv[3]), int(sys.argv[4]), int(sys.argv[5])
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
async def main():
    s = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Q, directory='/tmp/fldist')); threading.Thread(target=s.serve_forever, daemon=True).start()
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
        pg = await b.new_page(viewport={'width': 400, 'height': 300}); pg.set_default_timeout(400000)
        pg.on('pageerror', lambda e: print('[pageerror]', e, (e.stack or '')[:900])); pg.on('console', lambda m: print('[err]', m.text[:900]) if m.type == 'error' and 'ERR_' not in m.text else None)
        await pg.goto(f'http://127.0.0.1:{s.server_address[1]}/index.html?test'); await pg.wait_for_function('window.__dmh && window.__dmh.player && window.__cprops', timeout=240000)
        r = await pg.evaluate("async ([l,c,w,h])=>{await __loadBoss('B_Lamplight');const L=eval(l);return __bodySheet(L,c,w,h);}", [LIST, COLS, CW, CH])
        open(OUT, 'wb').write(base64.b64decode(r.split(',')[1])); await b.close()
    s.shutdown()
asyncio.run(main())
