# hotbar.py DIST OUT.jpg [CLASSES] : the bottom of the screen for each class, right after the start and with its hold-Q ability just used
import asyncio, sys, io, os, re, http.server, threading, functools
from PIL import Image, ImageDraw
from playwright.async_api import async_playwright
D, OUT = sys.argv[1:3]; CL = (sys.argv[3] if len(sys.argv) > 3 else 'gunner,mage,gunslinger,brawler,engineer,sniper,bomber').split(','); W, H = int(os.environ.get('W', 1600)), int(os.environ.get('H', 900))
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
async def main():
    s = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Q, directory=D)); threading.Thread(target=s.serve_forever, daemon=True).start(); rows = []
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
        pg = await b.new_page(viewport={'width': W, 'height': H}); pg.set_default_timeout(900000); pg.on('pageerror', lambda e: print('[pe]', str(e)[:300], flush=True))
        await pg.goto(f'http://127.0.0.1:{s.server_address[1]}/index.html?test'); await pg.wait_for_function('window.__dmh && window.__dmh.player && window.__levels', timeout=240000)
        await pg.evaluate("()=>{const g=__dmh,D=g.descent;window.__dmhHold=true;__metaOff();g.godMode=true;D.setLevel(1);D.enter(1);__sim(4,{});g.toSpawn=0;g.spawnTimer=1e9;for(const E of g.enemies)E.remove=true;}")
        for c in CL:
            row = []
            await pg.evaluate("(c)=>{const g=__dmh,P=g.player;P.setClass(c);if(P.spells&&P.spells.room)P.spells.room();__sim(8,()=>({}));}", c)
            for k in (0, 1):
                if k: await pg.evaluate("()=>{const P=__dmh.player;P.abilityCd=0;P.mcd=0;__sim(1,()=>({melee:1}));__sim(100,()=>({}));}")
                await pg.wait_for_timeout(300); im = Image.open(io.BytesIO(await pg.screenshot(type='jpeg', quality=92))).convert('RGB'); row.append(im.crop((0, int(H * 0.80), W, H)))
            rows.append((c, row)); print(c, flush=True)
        await b.close()
    h = rows[0][1][0].size[1]; S = Image.new('RGB', (W * 2, h * len(rows))); d = ImageDraw.Draw(S)
    for j, (c, r) in enumerate(rows):
        for i, im in enumerate(r): S.paste(im, (i * W, j * h))
        d.text((6, j * h + 4), c, fill=(255, 240, 120))
    S.save(OUT, quality=88); s.shutdown()
asyncio.run(main())
