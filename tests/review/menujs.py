# menujs.py DIST "JS (async body, returns something)" [OUT.jpg] [SAVED LEVELS] : a page with a mid-game save and the town's menus at hand; runs the JS, prints what it returns, takes a picture. env W H
import asyncio, sys, json, os, re, http.server, threading, functools
from playwright.async_api import async_playwright
D, JS = sys.argv[1], sys.argv[2]; OUT = sys.argv[3] if len(sys.argv) > 3 else None; LVN = sys.argv[4] if len(sys.argv) > 4 else '24'
src = open('/tmp/w33/menulag.py').read(); SAVE = re.search(r"SAVE = '''(.*?)'''", src, re.S).group(1); MORE = re.search(r"MORE = '''(.*?)'''", src, re.S).group(1)
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
async def main():
    s = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Q, directory=D)); threading.Thread(target=s.serve_forever, daemon=True).start()
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
        pg = await b.new_page(viewport={'width': int(os.environ.get('W', 1600)), 'height': int(os.environ.get('H', 860))}); pg.set_default_timeout(900000); pg.on('pageerror', lambda e: print('[pe]', str(e)[:300], flush=True)); pg.on('console', lambda m: print('[c]', m.text[:200]) if m.type == 'error' and 'ERR_' not in m.text and '403' not in m.text else None)
        u = f'http://127.0.0.1:{s.server_address[1]}/index.html?test'
        async def boot(): await pg.goto(u); await pg.wait_for_function('window.__dmh && window.__dmh.player && window.__meta && window.__mods', timeout=300000)
        await boot(); await pg.evaluate('()=>{' + SAVE.replace('LVN', LVN) + '}'); await boot(); await pg.evaluate('()=>{' + MORE + '}'); await pg.evaluate("async()=>{document.getElementById('title').style.display='none';window.__setMode('village');}")
        r = await pg.evaluate('async()=>{' + JS + '}'); print(json.dumps(r)[:6000])
        if OUT: await pg.wait_for_timeout(700); await pg.screenshot(path=OUT, type='jpeg', quality=88)
        await b.close()
    s.shutdown()
asyncio.run(main())
