# lift.py DIST KEY OUT.jpg [N] : into a level through its loading screen, and what is seen in the moment it lifts (N pictures, as fast as they come)
import asyncio, sys, json, http.server, threading, functools, io
from PIL import Image, ImageDraw
from playwright.async_api import async_playwright
D, KEY, OUT = sys.argv[1:4]; N = int(sys.argv[4]) if len(sys.argv) > 4 else 10
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
async def main():
    s = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Q, directory=D)); threading.Thread(target=s.serve_forever, daemon=True).start(); ims = []
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
        pg = await b.new_page(viewport={'width': 900, 'height': 460}); pg.set_default_timeout(900000); pg.on('pageerror', lambda e: print('[pe]', str(e)[:300], flush=True)); pg.on('console', lambda m: print('[log]', m.text[:200], flush=True) if m.type in ('error', 'warning') and '404' not in m.text and '403' not in m.text else None)
        await pg.goto(f'http://127.0.0.1:{s.server_address[1]}/index.html?test'); await pg.wait_for_function('window.__dmh && window.__dmh.player && window.__levels', timeout=240000); P0 = await pg.evaluate("__renderer.info.programs.length")
        await pg.evaluate("""(key)=>{window.__curtain=true;window.__loaded=null;const g=__dmh,D=g.descent;g.godMode=true;__metaOff();__diffTest.setDifficulty(0);D.setLevel(__levels().find(q=>q.key===key).n);D.enter(1);}""", KEY)
        await pg.wait_for_function('window.__loaded', timeout=300000, polling=16)
        for i in range(N):
            r = await pg.evaluate("[Math.round(performance.now()),(__dmh.descent.raid||{}).ph,+((__dmh.descent.raid||{}).t||0).toFixed(2),__renderer.info.programs.length]"); im = Image.open(io.BytesIO(await pg.screenshot(type='jpeg', quality=88))).convert('RGB'); ImageDraw.Draw(im).text((6, 440), f'{i} {r}', fill=(255, 255, 0)); ims.append(im)
        print(KEY, json.dumps(await pg.evaluate('__loaded')), 'programs', P0, r[3], flush=True); await b.close()
    s.shutdown(); S = Image.new('RGB', (900 * 4, 460 * -(-N // 4)))
    for i, im in enumerate(ims): S.paste(im, (i % 4 * 900, i // 4 * 460))
    S.save(OUT, quality=86); print(OUT, S.size)
asyncio.run(main())
