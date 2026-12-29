# lobbypic.py DIST OUT LEVEL [W H] : the page of a level (what it gives, where it lies)
import asyncio, sys, re, http.server, threading, functools
from playwright.async_api import async_playwright
D, OUT, LV = sys.argv[1], sys.argv[2], int(sys.argv[3]); W = int(sys.argv[4]) if len(sys.argv) > 4 else 1600; H = int(sys.argv[5]) if len(sys.argv) > 5 else 900
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
src = open('/home/claude/dmh-test/menus.py').read(); SAVE = re.search(r"SAVE='''(.*?)'''", src, re.S).group(1).replace('LVN', '12')
async def main():
    s = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Q, directory=D)); threading.Thread(target=s.serve_forever, daemon=True).start()
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--mute-audio'])
        pg = await b.new_page(viewport={'width': W, 'height': H}); pg.set_default_timeout(240000); pg.on('pageerror', lambda e: print('[pe]', str(e)[:300], flush=True))
        await pg.goto(f'http://127.0.0.1:{s.server_address[1]}/index.html?test'); await pg.wait_for_function('window.__dmh && window.__dmh.player && window.__levels', timeout=240000); await pg.evaluate('()=>{' + SAVE + '}'); await pg.reload(); await pg.wait_for_function('window.__dmh && window.__dmh.player && window.__levels', timeout=240000)
        await pg.evaluate("(n)=>{__metaOff&&__metaOff();window.__dmhHold=true;document.getElementById('title').style.display='none';__meta.Meta.setLevelPick(n);__openLobby();}", LV); await pg.wait_for_timeout(2500); await pg.evaluate("(q)=>{const e=q&&document.querySelector(q);if(e)e.scrollIntoView({block:'center'});}", sys.argv[6] if len(sys.argv) > 6 else ''); await pg.wait_for_timeout(200); print(await pg.evaluate("()=>[...document.querySelectorAll('.lgrow')].length+' rows, '+document.querySelectorAll('.lgs').length+' with signs'")); await pg.screenshot(path=OUT, type='jpeg', quality=88); await b.close()
    s.shutdown()
asyncio.run(main())
