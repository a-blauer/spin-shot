# lvjs.py DIST KEY "JS" : go into a level and print what the JS gives back (g the game, D the descent, P the player, A the arena; positions of the map = world - A.c)
import asyncio, sys, re, os, json, http.server, threading, functools
from playwright.async_api import async_playwright
src = open('/tmp/w33/rev.py').read(); ENTER = eval(re.search(r'ENTER = (""".*?""" % os\.environ\.get\(\'PERF\', \'0\'\))', src, re.S).group(1))
D, KEY, JS = sys.argv[1:4]
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
async def main():
    s = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Q, directory=D)); threading.Thread(target=s.serve_forever, daemon=True).start()
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
        pg = await b.new_page(viewport={'width': 640, 'height': 360}); pg.set_default_timeout(900000); pg.on('pageerror', lambda e: print('[pe]', str(e)[:200], flush=True))
        await pg.goto(f'http://127.0.0.1:{s.server_address[1]}/index.html?test'); await pg.wait_for_function('window.__dmh && window.__dmh.player && window.__levels', timeout=240000)
        await pg.evaluate(ENTER, [KEY, '']); print(json.dumps(await pg.evaluate("async()=>{const g=__dmh,D=g.descent,P=g.player,A=D.A(),V=__THREE.Vector3;return await (async()=>{" + JS + "})();}"))[:3000]); await b.close()
    s.shutdown()
asyncio.run(main())
