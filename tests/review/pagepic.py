# pagepic.py DIST OUT.jpg PAGE,PAGE [W H] [JS] : stills of the menu's pages as a player with a lot unlocked sees them (gate mods trainer gunshop lectern wardrobe records settings; tab: the Tab screen in a level) (NOTES 553)
import asyncio, sys, re, io, http.server, threading, functools
from PIL import Image
from playwright.async_api import async_playwright
D, OUT, PG = sys.argv[1], sys.argv[2], sys.argv[3].split(','); W, H = (int(sys.argv[4]), int(sys.argv[5])) if len(sys.argv) > 5 else (1600, 800); JS = sys.argv[6] if len(sys.argv) > 6 else ''; ml = open('/tmp/w33/menulag.py').read(); SAVE = re.search(r"SAVE = '''(.*?)'''", ml, re.S).group(1)
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
async def main():
    s = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Q, directory=D)); threading.Thread(target=s.serve_forever, daemon=True).start()
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
        cx = await b.new_context(viewport={'width': W, 'height': H}); pg = await cx.new_page(); pg.set_default_timeout(900000); base = f'http://127.0.0.1:{s.server_address[1]}/index.html'
        await pg.goto(base + '?test'); await pg.wait_for_function('!!(window.__dmh && window.__dmh.player && window.__meta && window.__mods)', timeout=300000); await pg.evaluate('()=>{' + SAVE.replace('LVN', '24') + '}'); await pg.close()
        pg = await cx.new_page(); pg.set_default_timeout(900000); pg.on('pageerror', lambda e: print('[pe]', str(e)[:300], flush=True))
        await pg.goto(base + '?test'); await pg.wait_for_function("!!(window.__dmh && window.__dmh.player)", timeout=300000); await pg.wait_for_timeout(1500); await pg.evaluate("()=>{const b=document.querySelector('#playbtn');if(b)b.click();}"); await pg.wait_for_timeout(5000); im = []
        for k in PG:
            await pg.evaluate("(k)=>{const c=document.querySelector('#cok');if(c&&c.offsetParent)c.click();__dmh.onVillage(k)}", k); await pg.wait_for_timeout(2500)
            if JS: await pg.evaluate(JS); await pg.wait_for_timeout(1200)
            im.append(Image.open(io.BytesIO(await pg.screenshot(type='jpeg', quality=90)))); await pg.keyboard.press('Escape'); await pg.wait_for_timeout(500)
        S = Image.new('RGB', (W, H * len(im)));
        for i, q in enumerate(im): S.paste(q, (0, i * H))
        S.save(OUT, quality=88); print(OUT, S.size)
    s.shutdown()
asyncio.run(main())
