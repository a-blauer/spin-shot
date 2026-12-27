# evalpage.py DIST KEY "js expression (T = terrain, A = arena, D, g)" : a value from inside a level
import asyncio, sys, json, http.server, threading, functools
from playwright.async_api import async_playwright
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
async def main():
    s = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Q, directory=sys.argv[1])); threading.Thread(target=s.serve_forever, daemon=True).start()
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
        pg = await b.new_page(viewport={'width': 160, 'height': 90}); pg.set_default_timeout(400000); pg.on('pageerror', lambda e: print('[pe]', str(e)[:300]))
        await pg.goto(f'http://127.0.0.1:{s.server_address[1]}/index.html?test'); await pg.wait_for_function('window.__dmh && window.__dmh.player && window.__levels', timeout=240000)
        print(json.dumps(await pg.evaluate("([key,js])=>{window.__dmhHold=true;__metaOff();const g=__dmh,D=g.descent;g.godMode=true;D.setLevel(__levels().find(q=>q.key===key).n);D.enter(1);const A=D.A(),T=A.terrain,R=D.rule||D.raid;return eval(js);}", [sys.argv[2], sys.argv[3]]))); await b.close()
    s.shutdown()
asyncio.run(main())
