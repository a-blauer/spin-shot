# a page of the menus: menu.py OUT steps.json ; W H
import asyncio, sys, json, os, http.server, threading, functools, random
from playwright.async_api import async_playwright
OUT, STEPS = sys.argv[1], json.loads(open(sys.argv[2]).read()); PORT = random.randint(20000, 40000)
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
async def main():
    s = http.server.ThreadingHTTPServer(('127.0.0.1', PORT), functools.partial(Q, directory=os.environ.get('DIST', '/tmp/fldist'))); threading.Thread(target=s.serve_forever, daemon=True).start()
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
        pg = await b.new_page(viewport={'width': int(os.environ.get('W', '1600')), 'height': int(os.environ.get('H', '900'))}); pg.set_default_timeout(200000)
        pg.on('pageerror', lambda e: print('[pageerror]', e, (e.stack or '')[:500], flush=True))
        await pg.goto(f'http://127.0.0.1:{PORT}/index.html?test'); await pg.wait_for_function('window.__dmh && window.__dmh.player && window.__Meta && window.__openLobby ? 1 : 0', timeout=90000, polling=500)
        i = 0
        for js in STEPS:
            still = not js.startswith('~')
            try: r = await pg.evaluate('async()=>{const g=__dmh,M=__Meta;' + js.lstrip('~') + '}')
            except Exception as e: print('FAIL', js[:80], str(e)[:500]); continue
            if r is not None: print(i, json.dumps(r)[:1500], flush=True)
            if still: await pg.wait_for_timeout(1500); await pg.screenshot(path=f'{OUT}{i}.jpg', type='jpeg', quality=88); i += 1
        await b.close()
    s.shutdown()
asyncio.run(main())
