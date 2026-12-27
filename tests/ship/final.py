# final.py [DOCS]: both pages as GitHub serves them, opened; prints what went wrong on each ([] is good)
import asyncio, sys, http.server, threading, functools
from playwright.async_api import async_playwright
D = sys.argv[1] if len(sys.argv) > 1 else '/home/claude/spin-shot/docs'
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
async def main():
    s = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Q, directory=D)); threading.Thread(target=s.serve_forever, daemon=True).start()
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
        for n in ('index.html', 'range.html'):
            e = []; pg = await b.new_page(viewport={'width': 960, 'height': 540}); pg.set_default_timeout(240000); pg.on('pageerror', lambda x: e.append(str(x)[:200])); pg.on('console', lambda q: e.append(q.text[:200]) if 'Shader Error' in q.text or 'ERROR:' in q.text else None)
            await pg.goto(f'http://127.0.0.1:{s.server_address[1]}/{n}?test'); await pg.wait_for_function('window.__dmh && window.__dmh.player', timeout=200000); await pg.wait_for_timeout(9000); print(n, e, flush=True); await pg.close()
        await b.close()
    s.shutdown()
asyncio.run(main())
