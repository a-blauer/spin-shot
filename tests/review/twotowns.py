# twotowns.py DIST OUT : the town at the first visit and at the third (after two levels), the same three views: the folk, the signs and everything else must be the same (NOTES 553)
import asyncio, sys, re, http.server, threading, functools, io
from PIL import Image
from playwright.async_api import async_playwright
D, OUT = sys.argv[1:3]
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
VIEWS = [[0, -1500, 700, 0, 200, 60], [-900, -200, 420, 300, 300, 60], [900, 900, 420, -200, 200, 60], [-200, 1700, 420, 200, 300, 60]]
SHOT = """([x,y,z,X,Y,Z])=>{const g=__dmh,A=g.villageRT.A,V=__THREE.Vector3,W=(x,y,z)=>new V(A.c[0]+x,z,A.c[1]+y);const P=g.player,C=g.camera,u=P.updateCamera;P.updateCamera=()=>{};P.pos.copy(W(x,y,90));C.position.copy(W(x,y,z));C.lookAt(W(X,Y,Z));C.updateMatrixWorld();g.vm.hidden=true;for(let i=0;i<3;i++)g.render(0.016);P.updateCamera=u;}"""
async def main():
    s = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Q, directory=D)); threading.Thread(target=s.serve_forever, daemon=True).start(); rows = []
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
        pg = await b.new_page(viewport={'width': 900, 'height': 480}); pg.set_default_timeout(600000); pg.on('pageerror', lambda e: print('[pe]', str(e)[:300], flush=True)); pg.on('console', lambda m: print('[c]', m.text[:300], flush=True) if m.type in ('error', 'warning') and 'accounts' not in m.text and '403' not in m.text and 'ERR_' not in m.text and 'Failed to load' not in m.text else None)
        await pg.goto(f'http://127.0.0.1:{s.server_address[1]}/index.html?test'); await pg.wait_for_function('window.__dmh && window.__dmh.player && window.__levels', timeout=240000); await pg.evaluate("()=>{__meta.Meta.setCreated();for(let k=1;k<25;k++)__meta.Meta.clearLevel(k);let i=0;while(__meta.Meta.news().length&&i++<60)__meta.Meta.newsTake();}")
        await pg.add_style_tag(content='canvas:not(:first-of-type){visibility:hidden!important} #hud,.hud,#mb,#lootpop,#claim,.claim,#title{display:none!important}')
        for r in range(3):
            await pg.evaluate("async()=>{await __goVillage();window.__dmhHold=true;}"); await pg.wait_for_timeout(2500); await pg.evaluate("()=>{__sim(30)}"); ims = []
            for v in VIEWS: await pg.evaluate(SHOT, v); await pg.wait_for_timeout(80); ims.append(Image.open(io.BytesIO(await pg.screenshot(type='jpeg', quality=90))).convert('RGB').resize((640, 341)))
            rows.append(ims); print('town', r, await pg.evaluate("()=>{const V=__dmh.villageRT;return [V.people.length,V.people.filter(p=>p.root.parent===__dmh.scene).length,V.signs.length,V.signs.filter(m=>m.parent===__dmh.scene).length]}"), flush=True)
            if r < 2: await pg.evaluate("(n)=>{window.__dmhHold=false;const D=__dmh.descent;__dmh.villageRT.leave();D.setLevel(n);D.enter(1);__sim(60);__dmh.render();}", [2, 6][r]); await pg.evaluate("async()=>{if(window.__restart)await __restart(true);else{document.querySelector('#prestart').onclick();const g=__dmh;while(__dmh===g||!document.body.classList.contains('ready'))await new Promise(r=>setTimeout(r,100));}}")
        await b.close()
    S = Image.new('RGB', (640 * 4, 341 * 3))
    for j, R in enumerate(rows):
        for i, im in enumerate(R): S.paste(im, (i * 640, j * 341))
    S.save(OUT, quality=88); s.shutdown()
asyncio.run(main())
