# sheet.py OUT.jpg MODULE_GLOBAL 'js list' cols cw ch
import asyncio, sys, base64, http.server, threading, functools, random
from playwright.async_api import async_playwright
OUT, LIST, COLS, CW, CH = sys.argv[1], sys.argv[2], int(sys.argv[3]), int(sys.argv[4]), int(sys.argv[5]); PORT = random.randint(20000, 40000)
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
async def main():
    s = http.server.ThreadingHTTPServer(('127.0.0.1', PORT), functools.partial(Q, directory='/tmp/fldist')); threading.Thread(target=s.serve_forever, daemon=True).start()
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
        pg = await b.new_page(viewport={'width': 400, 'height': 300}); pg.set_default_timeout(400000)
        pg.on('pageerror', lambda e: print('[pageerror]', e, (e.stack or '')[:600]))
        await pg.goto(f'http://127.0.0.1:{PORT}/index.html?test'); await pg.wait_for_function('window.__dmh && window.__dmh.player && window.__cprops', timeout=240000)
        r = await pg.evaluate("([l,c,w,h])=>{const C=window.__cprops;const L=eval(l);return [__shapeSheet(L,c,w,h),L.map(q=>{const g=__shapeTris(q.shape);return [q.shape[0].slice(0,30),g]})];}", [LIST, COLS, CW, CH])
        open(OUT, 'wb').write(base64.b64decode(r[0].split(',')[1])); print(r[1]); await b.close()
    s.shutdown()
asyncio.run(main())
