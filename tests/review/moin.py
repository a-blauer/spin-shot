# moin.py DIST OUT.jpg [N] [STEP] : what a player sees from the moment the level begins until the Mother Mold's fight is on: a grid of stills through his own eyes, HUD and all. N pictures, STEP frames apart; env WALK=1: he walks forward. T0: frames before the first
import asyncio, sys, io, os, re, http.server, threading, functools
from PIL import Image, ImageDraw
from playwright.async_api import async_playwright
D, OUT = sys.argv[1:3]; N = int(sys.argv[3]) if len(sys.argv) > 3 else 24; ST = int(sys.argv[4]) if len(sys.argv) > 4 else 12; E = os.environ; W, H, CW, COLS = int(E.get('W', 1200)), int(E.get('H', 600)), int(E.get('CW', 600)), int(E.get('COLS', 4)); KEY = E.get('KEY', 'pit')
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
async def main():
    s = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Q, directory=D)); threading.Thread(target=s.serve_forever, daemon=True).start(); ims = []
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
        pg = await b.new_page(viewport={'width': W, 'height': H}); pg.set_default_timeout(900000); pg.on('pageerror', lambda e: print('[pe]', str(e)[:300], flush=True))
        await pg.goto(f'http://127.0.0.1:{s.server_address[1]}/index.html?test'); await pg.wait_for_function('window.__dmh && window.__dmh.player && window.__levels', timeout=240000)
        print(await pg.evaluate("""async(K)=>{window.__dmhHold=true;__metaOff();const g=__dmh,D=g.descent,P=g.player;g.godMode=true;window.__rn=g.render.bind(g);g.render=()=>{};D.setLevel(__levels().find(q=>q.key===K).n);D.enter(1);return [D.level.name,!!D.raid,D.raid&&D.raid.ph]}""", KEY))
        for i in range(N):
            r = await pg.evaluate("async([n,w,real])=>{const g=__dmh,P=g.player;P.health=P.maxHealth;for(let i=0;i<n;i++){__sim(1,()=>(w?{fwd:1}:{}));}if(real)await new Promise(r=>setTimeout(r,real));__rn();const R=g.descent.raid;return R?[R.ph,+R.t.toFixed(2),R.mode||'',!!g.boss]:0;}", [ST, 1 if E.get('WALK') else 0, int(E.get('REAL', 0))])
            im = Image.open(io.BytesIO(await pg.screenshot(type='jpeg', quality=90))).convert('RGB').resize((CW, CW * H // W), Image.LANCZOS); ImageDraw.Draw(im).text((6, 4), f'{i} {r}', fill=(255, 255, 0)); ims.append(im)
        await b.close()
    h = CW * H // W; S = Image.new('RGB', (CW * COLS, h * -(-N // COLS)))
    for i, im in enumerate(ims): S.paste(im, (i % COLS * CW, i // COLS * h))
    S.save(OUT, quality=86); print(OUT, S.size); s.shutdown()
asyncio.run(main())
