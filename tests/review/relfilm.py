# relfilm.py DIST OUTDIR KEY "GUN,GUN" [FPS 30] : reloads in a real level as frames (OUTDIR/00001.jpg...), one after the other. env YAW, PITCH, W, H, HOLD (seconds before and after)
import asyncio, sys, os, re, http.server, threading, functools
from playwright.async_api import async_playwright
D, OUT, KEY, L = sys.argv[1], sys.argv[2], sys.argv[3], sys.argv[4].split(','); FPS = int(sys.argv[5]) if len(sys.argv) > 5 else 30; W, H = int(os.environ.get('W', 960)), int(os.environ.get('H', 500)); os.makedirs(OUT, exist_ok=True)
src = open('/tmp/w33/relshots.py').read(); ns = {}; exec(re.search(r'^GO = """.*?"""', src, re.M | re.S).group(0), ns)
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
SET = """([name])=>{const g=__dmh,P=g.player,i=__DATA.weapons.findIndex(w=>w.name===name);for(let q=1;q<P.weapons.length;q++)P.weapons[q].def=-1;P.weapons[0].def=i;P.active=0;P.reloading=false;P.recompute();P.refillAll();g.vm.setWeapon(i,0,false);const h=()=>{P.pitch=window.__pt;P.yaw=window.__yw;};for(let k=0;k<70;k++){h();__sim(1,()=>({}));}P.slot.ammo=0;if(!(P.slot.reserve>0))P.slot.reserve=50;return P.W?P.W.reload:0;}"""
STEP = """([n,rl])=>{const g=__dmh,P=g.player;for(let k=0;k<n;k++){P.pitch=window.__pt;P.yaw=window.__yw;P.shake=0;__sim(1,()=>(rl&&k===0?{reload:1}:{}));}P.pitch=window.__pt;P.yaw=window.__yw;window.__rr();return !!P.reloading;}"""
async def main():
    s = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Q, directory=D)); threading.Thread(target=s.serve_forever, daemon=True).start(); hold = float(os.environ.get('HOLD', 0.35))
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
        pg = await b.new_page(viewport={'width': W, 'height': H}); pg.set_default_timeout(900000); pg.on('pageerror', lambda e: print('[pe]', str(e)[:300], flush=True))
        await pg.goto(f'http://127.0.0.1:{s.server_address[1]}/index.html?test'); await pg.wait_for_function('window.__dmh && window.__dmh.player && window.__levels', timeout=240000)
        await pg.evaluate(GO_ := ns['GO'], [KEY, float(os.environ['YAW']) if os.environ.get('YAW') else None, float(os.environ.get('PITCH', 0.02)), None]); await pg.evaluate('()=>{window.__dmhHold=true;}'); k = 0; st = 60 // FPS
        for g in L:
            await pg.evaluate(SET, [g]); left = None; n = 0
            while n < 400:
                r = await pg.evaluate(STEP, [st, n == int(hold * FPS)]); k += 1; n += 1
                await pg.screenshot(path=f'{OUT}/{k:05d}.jpg', type='jpeg', quality=90)
                if n > int(hold * FPS) + 2 and not r:
                    left = (left or 0) + 1
                    if left > hold * FPS: break
            print(g, n, flush=True)
        await b.close()
    s.shutdown()
asyncio.run(main())
