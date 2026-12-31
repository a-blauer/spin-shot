# backagain.py DIST KEY KEY KEY : a level looked at, then two others visited, then the first one again: is the picture the same? (NOTES 598: what is left goes off the graphics card)
import asyncio, sys, io, http.server, threading, functools
import numpy as np
from PIL import Image
from playwright.async_api import async_playwright
DIST, KEYS = sys.argv[1], sys.argv[2:5]
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
GO = "async([n])=>{const g=__dmh,D=g.descent;D.setLevel(n);D.enter(1);g.toSpawn=0;g.tip=()=>{};for(let i=0;i<30;i++){for(const E of g.enemies)E.dead=E.remove=true;__sim(12,{});await new Promise(r=>setTimeout(r,60));}}"
LOOK = "([q])=>{const g=__dmh,P=g.player;for(const E of g.enemies)E.dead=E.remove=true;if(!window.__p0){window.__p0=P.pos.clone();}P.pos.copy(__p0);P.vel.set(0,0,0);P.yaw=q*1.57;P.pitch=0.02;P.health=P.maxHealth;g.time=100;__sim(1,{});P.pos.copy(__p0);P.yaw=q*1.57;P.pitch=0.02;P.updateCamera(0.016);g.render(0.016);g.render(0.016);}"
async def main():
    s = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Q, directory=DIST)); threading.Thread(target=s.serve_forever, daemon=True).start()
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
        pg = await b.new_page(viewport={'width': 960, 'height': 540}); pg.set_default_timeout(400000); pg.on('pageerror', lambda e: print('[pe]', str(e)[:200], flush=True)); await pg.goto(f'http://127.0.0.1:{s.server_address[1]}/index.html?test'); await pg.wait_for_function('!!(window.__dmh && window.__dmh.player && window.__levels)', timeout=240000); await pg.evaluate('()=>{window.__dmhHold=true;__metaOff();__dmh.godMode=true;}'); LV = dict(await pg.evaluate('__levels().map(q=>[q.key,q.n])')); await pg.add_style_tag(content='#hud,.hud{visibility:hidden!important}')
        async def four():
            r = []
            for q in range(4): await pg.evaluate(LOOK, [q]); r.append(np.asarray(Image.open(io.BytesIO(await pg.screenshot(type='png'))).convert('RGB')).astype(int))
            return r
        await pg.evaluate(GO, [LV[KEYS[0]]]); a = await four(); a2 = await four()
        for k in KEYS[1:]: await pg.evaluate(GO, [LV[k]]); await pg.evaluate("()=>{__dmh.render(0.016)}")
        await pg.evaluate(GO, [LV[KEYS[0]]]); c = await four(); W = lambda x, y: [round(float((np.abs(i - j).max(2) > 40).mean() * 100), 2) for i, j in zip(x, y)]
        print('dots that differ by more than 40, in percent: straight away again', W(a, a2), '| after two other levels', W(a, c), flush=True); im = np.vstack([np.hstack([a[0], c[0]]), np.hstack([a[2], c[2]])]).astype('uint8'); Image.fromarray(im).save('/tmp/w39/again.jpg', quality=85)
        await b.close()
    s.shutdown()
asyncio.run(main())
