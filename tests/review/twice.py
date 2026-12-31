# twice.py DIST KEY OUT.jpg "x,y,z,tx,ty,tz;..." [ROUNDS] : the same level started again and again out of the town, as in a real evening; the same pictures each time
import asyncio, sys, io, os, http.server, threading, functools
from PIL import Image, ImageDraw
from playwright.async_api import async_playwright
D, KEY, OUT, SH = sys.argv[1:5]; N = int(sys.argv[5]) if len(sys.argv) > 5 else 2; SH = [[float(v) for v in q.split(',')] for q in SH.split(';')]
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
SHOT = """async([x,z,y,tx,tz,ty])=>{const g=__dmh,D=g.descent,A=D.A(),P=g.player,C=g.camera;P.pos.set(A.c[0]+x,z,A.c[1]+y);P.vel.set(0,0,0);P.updateCamera(0.016);const u=P.updateCamera;P.updateCamera=()=>{};C.position.set(A.c[0]+x,z,A.c[1]+y);C.lookAt(A.c[0]+tx,tz,A.c[1]+ty);C.updateMatrixWorld();g.vm.hidden=true;for(let i=0;i<3;i++){window.__rr(0.016);await new Promise(r=>setTimeout(r,20));}P.updateCamera=u;}"""
async def main():
    s = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Q, directory=D)); threading.Thread(target=s.serve_forever, daemon=True).start(); ims = []
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--mute-audio'])
        pg = await b.new_page(viewport={'width': 640, 'height': 400}); pg.set_default_timeout(500000); pg.on('pageerror', lambda e: print('[pe]', str(e)[:300], flush=True)); await pg.add_init_script('window.__curtain = true;')
        await pg.goto(f'http://127.0.0.1:{s.server_address[1]}/index.html?test'); await pg.wait_for_function('!!(window.__dmh && window.__dmh.player && window.__meta)'); await pg.evaluate("()=>{const M=__meta.Meta;M.setCreated&&M.setCreated();for(let k=1;k<=30;k++)M.clearLevel(k);__metaOff();}")
        for r in range(N):
            n = await pg.evaluate("(k)=>{const L=__levels().find(q=>q.key===k);__Meta.setLevelPick(L.n);window.__loaded=null;window.__dmhHold=false;__beginRun();return L.n;}", KEY)
            for _ in range(600):
                await pg.wait_for_timeout(400)
                if await pg.evaluate('!!window.__loaded'): break
            await pg.evaluate("()=>{const g=__dmh;window.__dmhHold=true;g.godMode=true;g.toSpawn=0;window.__rr=g.render.bind(g);g.render=()=>{};document.querySelectorAll('#hud,.hud').forEach(e=>e.style.visibility='hidden');}"); await pg.evaluate("__sim(30)")
            for i, q in enumerate(SH):
                await pg.evaluate(SHOT, q); im = Image.open(io.BytesIO(await pg.screenshot(type='png'))).convert('RGB'); ImageDraw.Draw(im).text((6, 6), f'round {r+1} view {i}', fill=(255, 255, 0)); ims.append(im)
            print('round', r + 1, await pg.evaluate("[__dmh.descent.level.n, Math.round(__loaded.all)]"), flush=True)
            await pg.evaluate("()=>{const g=__dmh;window.__dmhHold=false;g.render=window.__rr;}")
            if r < N - 1: await pg.evaluate("async()=>{await __village.goVillage();}"); await pg.wait_for_timeout(3000)
        await b.close()
    k = len(SH); W = Image.new('RGB', (640 * k, 400 * N)); [W.paste(im, (640 * (i % k), 400 * (i // k))) for i, im in enumerate(ims)]; W.thumbnail((2000, 2000)); W.save(OUT, quality=88); print(OUT, W.size); s.shutdown()
asyncio.run(main())
