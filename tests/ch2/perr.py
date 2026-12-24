# perr.py [js]: load the test build, print what it throws, then what js gives back
import asyncio, sys, http.server, threading, functools
from playwright.async_api import async_playwright
JS = sys.argv[1] if len(sys.argv) > 1 else '1'
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
async def main():
    s = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Q, directory='/tmp/fldist')); threading.Thread(target=s.serve_forever, daemon=True).start()
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
        pg = await b.new_page(viewport={'width': 400, 'height': 300})
        pg.on('pageerror', lambda e: print('[pageerror]', e, (e.stack or '')[:900]))
        pg.on('console', lambda m: print('[console]', m.type, m.text[:700]) if m.type in ('error',) and 'ERR_' not in m.text else None)
        await pg.goto(f'http://127.0.0.1:{s.server_address[1]}/index.html?test')
        try:
            await pg.wait_for_function('window.__dmh && window.__dmh.player', timeout=90000); print(await pg.evaluate(JS))
        except Exception as e: print('no game', str(e)[:300])
        await b.close()
    s.shutdown()
asyncio.run(main())
