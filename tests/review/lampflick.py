# lampflick.py DIST KEY "x,y,yaw,pitch;..." [N]: does a lamp flicker? Stands still, lets the game run N steps (1/60 s each, the clock with it) and draws each. Prints how much the picture changes from one to the next where it changes most. env PRE (js, as in rev.py), OUT (a sheet: first picture, where it changes)
import asyncio, sys, io, os, re, http.server, threading, functools
import numpy as np
from PIL import Image
from playwright.async_api import async_playwright
src = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'rev.py')).read(); ENTER = eval(re.search(r'ENTER = (""".*?""" % os\.environ\.get\(\'PERF\', \'0\'\))', src, re.S).group(1))
D, KEY, AT = sys.argv[1], sys.argv[2], [[float(v) for v in q.split(',')] for q in sys.argv[3].split(';')]; N = int(sys.argv[4]) if len(sys.argv) > 4 else 40; W, H = 480, 270
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
STEP = """([x,y,yaw,pitch])=>{const g=__dmh,D=g.descent,P=g.player,A=D.A(),V=__THREE.Vector3;window.__CLK+=1000/60;const set=()=>{const h=A.terrain?A.terrain.h(x,y):0,hit=g.phys.raycastDown(new V(A.c[0]+x,h+420,A.c[1]+y),900,true);P.pos.set(A.c[0]+x,(hit?hit.point.y:h)+90,A.c[1]+y);P.vel.set(0,0,0);P.yaw=yaw;P.pitch=pitch;};set();const r=g.render;g.render=()=>{};__sim(1,{});g.render=r;for(const E of g.enemies)E.dead=E.remove=true;set();P.updateCamera(0.016);g.hud.bossIntro=null;g.hud.roundBanner=null;g.render(0.016);return 1;}"""
async def main():
    s = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Q, directory=D)); threading.Thread(target=s.serve_forever, daemon=True).start()
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
        pg = await b.new_page(viewport={'width': W, 'height': H}); pg.set_default_timeout(600000); pg.on('pageerror', lambda e: print('[pageerror]', str(e)[:300], flush=True))
        await pg.goto(f'http://127.0.0.1:{s.server_address[1]}/index.html?test'); await pg.wait_for_function('window.__dmh && window.__dmh.player && window.__levels', timeout=240000); await pg.add_style_tag(content='canvas:not(:first-of-type){visibility:hidden!important} #hud,.hud,#mb{visibility:hidden!important}')
        await pg.evaluate(ENTER, [KEY, os.environ.get('PRE', '')]); await pg.evaluate('()=>{window.__CLK=performance.now();performance.now=()=>window.__CLK;}')
        for q in AT:
            for _ in range(3): await pg.evaluate(STEP, q)
            I = []
            for _ in range(N): await pg.evaluate(STEP, q); I.append(np.asarray(Image.open(io.BytesIO(await pg.screenshot(type='png'))).convert('L'), np.float32))
            A = np.stack(I)[:, :H // 10 * 10, :W // 10 * 10].reshape(N, H // 10, 10, W // 10, 10).mean((2, 4)); step = np.abs(np.diff(A, axis=0)).mean(0); top = np.sort(step.ravel())[-40:].mean(); rng = (A.max(0) - A.min(0)); print(KEY, q, 'change from picture to picture, the 40 worst places: %.2f' % top, ' from darkest to brightest: %.1f' % np.sort(rng.ravel())[-40:].mean(), flush=True)
            if os.environ.get('OUT'): im = Image.fromarray(I[0].astype(np.uint8)).convert('RGB'); hot = Image.fromarray(np.clip(step * 20, 0, 255).astype(np.uint8)).resize((W, H), 0).convert('RGB'); S = Image.new('RGB', (W * 2, H)); S.paste(im, (0, 0)); S.paste(hot, (W, 0)); S.save(os.environ['OUT'] % AT.index(q), quality=86)
        await b.close()
    s.shutdown()
asyncio.run(main())
