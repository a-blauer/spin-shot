# loaderr.py DIST KEY,KEY : goes into levels behind the loading screen and says what went wrong there, and how long each part took
import asyncio, sys, http.server, threading, functools, time
from playwright.async_api import async_playwright
D, KEYS = sys.argv[1], sys.argv[2].split(',')
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
async def main():
    s = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Q, directory=D)); threading.Thread(target=s.serve_forever, daemon=True).start()
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
        pg = await b.new_page(viewport={'width': 320, 'height': 180}); pg.set_default_timeout(900000); pg.on('pageerror', lambda e: print('[pe]', str(e)[:500], flush=True)); pg.on('console', lambda m: print('[c]', m.text[:900], flush=True) if m.type in ('error', 'warning') and 'accounts' not in m.text and '403' not in m.text and 'ERR_' not in m.text and 'maxLeaf' not in m.text and 'GPU stall' not in m.text else None)
        await pg.goto(f'http://127.0.0.1:{s.server_address[1]}/index.html?test'); await pg.wait_for_function('window.__dmh && window.__dmh.player && window.__levels', timeout=240000)
        for k in KEYS:
            t = time.time(); await pg.evaluate("(key)=>{window.__curtain=true;window.__loaded=null;window.__dmhHold=false;const g=__dmh,D=g.descent;g.godMode=true;__metaOff();D.setLevel(__levels().find(q=>q.key===key).n);D.enter(1);}", k)
            try: await pg.wait_for_function('window.__loaded', timeout=60000); print(k, round(time.time() - t, 1), 's', await pg.evaluate('JSON.stringify(__loaded)'), flush=True)
            except Exception as e: print(k, 'never came up', flush=True)
        await b.close()
    s.shutdown()
asyncio.run(main())
