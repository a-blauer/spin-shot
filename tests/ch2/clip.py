# where can the camera be pushed into something drawn?  clip.py DIST KEYS [STEP=170] [DIRS=10] : env TOP=how many shapes to print
import asyncio, sys, os, json, http.server, threading, functools
from playwright.async_api import async_playwright
DIST, KEYS = sys.argv[1], sys.argv[2].split(','); STEP = int(sys.argv[3]) if len(sys.argv) > 3 else 170; DIRS = int(sys.argv[4]) if len(sys.argv) > 4 else 10
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
JS = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'clip.js')).read(); JS = JS[JS.index('([key'):]
async def main():
    s = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Q, directory=DIST)); threading.Thread(target=s.serve_forever, daemon=True).start()
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
        pg = await b.new_page(viewport={'width': 160, 'height': 90}); pg.set_default_timeout(1200000); pg.on('pageerror', lambda e: print('[pe]', str(e)[:300]))
        await pg.goto(f'http://127.0.0.1:{s.server_address[1]}/index.html?test'); await pg.wait_for_function('window.__dmh && window.__dmh.player', timeout=240000)
        for k in KEYS:
            r = await pg.evaluate(JS, [k, STEP, DIRS, os.environ.get('GUARD','1')=='1']); L = r.pop('list'); print(json.dumps(r), flush=True)
            json.dump(L, open(f'/tmp/ng/clip_{k}.json', 'w'))
            for q in L[:int(os.environ.get('TOP', 24))]: print('  ', q['n'], q['inst'], q['k'], json.dumps(q['top'][:1]), json.dumps(q['at'][:2]), flush=True)
        await b.close()
    s.shutdown()
asyncio.run(main())
