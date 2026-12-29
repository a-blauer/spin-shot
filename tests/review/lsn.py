# lsn.py DIST ROUNDS : which listeners pile up as the menu's pages are opened and closed
import asyncio, sys, re, json, http.server, threading, functools
from playwright.async_api import async_playwright
D = sys.argv[1]; N = int(sys.argv[2]); ml = open('/tmp/w33/menulag.py').read(); SAVE = re.search(r"SAVE = '''(.*?)'''", ml, re.S).group(1); MORE = re.search(r"MORE = '''(.*?)'''", ml, re.S).group(1)
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
async def main():
    s = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Q, directory=D)); threading.Thread(target=s.serve_forever, daemon=True).start()
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--js-flags=--expose-gc'])
        pg = await b.new_page(viewport={'width': 1280, 'height': 660}); pg.set_default_timeout(900000); pg.on('pageerror', lambda e: print('[pe]', str(e)[:300], flush=True)); await pg.add_init_script(path='/tmp/w33/lsn.js')
        u = f'http://127.0.0.1:{s.server_address[1]}/index.html?test'
        async def boot(): await pg.goto(u); await pg.wait_for_function('window.__dmh && window.__dmh.player && window.__meta && window.__mods', timeout=300000)
        await boot(); await pg.evaluate('()=>{' + SAVE.replace('LVN', '24') + '}'); await boot(); await pg.evaluate('()=>{' + MORE + '}'); await pg.evaluate("async()=>{document.getElementById('title').style.display='none';await __goVillage();__dmh.render=()=>{};}"); await pg.wait_for_timeout(1500)
        for r in range(N):
            await pg.evaluate('(r)=>{window.__rd=r}', r)
            for k in ('gate', 'mods', 'trainer', 'gunshop', 'lectern', 'wardrobe', 'records', 'settings'):
                await pg.evaluate("(k)=>{const c=document.querySelector('#cok');if(c&&c.offsetParent)c.click();window.__onVillage(k)}", k); await pg.wait_for_timeout(120); await pg.keyboard.press('Escape'); await pg.wait_for_timeout(200)
        print('\n'.join(await pg.evaluate('()=>{gc();gc();return __lsnAlive(1)}')))
        await b.close()
    s.shutdown()
asyncio.run(main())
