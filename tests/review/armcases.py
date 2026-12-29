# armcases.py DIST OUT.jpg KEY : the engineer's two arms in the cases that matter: turning left and right fast, down the sights, somebody behind, in a reload, going away; env W H GUN
import asyncio, sys, io, os, re, http.server, threading, functools
from PIL import Image, ImageDraw
from playwright.async_api import async_playwright
D, OUT, KEY = sys.argv[1:4]; W, H = int(os.environ.get('W', 1588)), int(os.environ.get('H', 662)); CW = 780
src = open('/tmp/w33/gear.py').read(); ns = {}; exec(re.search(r'^GO = """.*?"""', src, re.M | re.S).group(0), ns)
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
RUN = """([n,f])=>{const g=__dmh,P=g.player,F=(0,eval)('('+(f||'()=>({})')+')');for(let k=0;k<n;k++){const q=F(k,g,P)||{};__sim(1,()=>q);}window.__rr();return [+(g.time-window.__t0).toFixed(2),P.shoulder&&P.shoulder.target?1:0];}"""
CASES = [('turning left', 12, '(k,g,P)=>{P.yaw+=0.075;}'), ('stopped', 9, None), ('turning right', 14, '(k,g,P)=>{P.yaw-=0.075;}'), ('settled', 40, None), ('aiming', 24, '()=>({aim:true})'), ('aiming on', 20, '()=>({aim:true})'), ('looking up', 14, '(k,g,P)=>{P.pitch+=0.03;}'), ('behind you', 40, '(k,g,P)=>{P.pitch*=0.9;if(k<20)P.yaw+=0.157;}'), ('reload', 26, "(k,g,P)=>{if(k===0){P.slot.ammo=0;return{reload:1};}}"), ('reload on', 34, None), ('going away', 5, "(k,g,P)=>{if(k===0){P.shoulder.t=0.01;P.spells.bf.tesla=0.01;for(const o of [P.spells.bf])for(const q in o)if(q==='tesla')o[q]=typeof o[q]==='object'?Object.assign(o[q],{t:0.01}):g.time;}}"), ('gone', 16, None)]
async def main():
    s = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Q, directory=D)); threading.Thread(target=s.serve_forever, daemon=True).start()
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
        pg = await b.new_page(viewport={'width': W, 'height': H}); pg.set_default_timeout(900000); pg.on('pageerror', lambda e: print('[pe]', str(e)[:400], flush=True))
        await pg.goto(f'http://127.0.0.1:{s.server_address[1]}/index.html?test'); await pg.wait_for_function('window.__dmh && window.__dmh.player && window.__levels', timeout=240000)
        print(await pg.evaluate(ns['GO'], [KEY, os.environ.get('GUN', 'Lawman'), 1, ''])); await pg.evaluate('()=>{window.__dmhHold=true;}'); await pg.evaluate(RUN, [70, None]); ims = []
        for name, n, f in CASES:
            q = await pg.evaluate(RUN, [n, f]); await pg.wait_for_timeout(40); im = Image.open(io.BytesIO(await pg.screenshot(type='jpeg', quality=90))).convert('RGB').resize((CW, int(CW * H / W)), Image.LANCZOS); ImageDraw.Draw(im).text((300, 4), f'{name} {q}', fill=(255, 235, 130)); ims.append(im)
        R = Image.new('RGB', (2 * (CW + 4), -(-len(ims) // 2) * (ims[0].height + 4)))
        for k, im in enumerate(ims): R.paste(im, ((k % 2) * (CW + 4), (k // 2) * (im.height + 4)))
        R.save(OUT, quality=88); await b.close()
    s.shutdown()
asyncio.run(main())
