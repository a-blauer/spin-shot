# skull.py DISTA DISTB OUT.jpg : (NOTES 616) the skull at a kill, the blood on the lens, the signs of the abilities, in two builds
import asyncio, sys, http.server, threading, functools, io
from PIL import Image
from playwright.async_api import async_playwright
A, B, OUT = sys.argv[1:4]; W, H = 1920, 1080
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
async def shot(p, d):
    s = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Q, directory=d)); threading.Thread(target=s.serve_forever, daemon=True).start(); b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist']); pg = await b.new_page(viewport={'width': W, 'height': H}); pg.set_default_timeout(400000); pg.on('pageerror', lambda e: print('[pe]', str(e)[:300]))
    await pg.goto(f'http://127.0.0.1:{s.server_address[1]}/index.html?test'); await pg.wait_for_function('!!(window.__dmh && window.__dmh.player && window.__levels)', timeout=240000)
    print(await pg.evaluate("""async()=>{const M=__Meta;__metaOff();M.setCreated&&M.setCreated();for(let k=1;k<26;k++)M.clearLevel(k);try{M.addClsXp('gunslinger',4e6);M.setCls('gunslinger');}catch(e){}M.setLevelPick(26);window.__dmhHold=true;await __loadFolk('gob1');__beginRun();__sim(40);const g=__dmh,P=g.player;P.god=true;g.render=()=>{};g.hud.helpT=99;g.hud.toasts=[];g.hud.tipQ=[];g.hud.ann=[];g.hud.lvQ=[];document.getElementById('gl').style.visibility='hidden';document.body.style.background='#9a8468';g.pickSpawn=()=>null;for(const E of g.enemies)E.dead=E.remove=true;return Object.keys(g.hud.icons.meta).filter(k=>/^I_/.test(k)).length;}""")); await pg.wait_for_timeout(1200)
    await pg.evaluate("()=>{const g=__dmh,P=g.player,h=g.hud;h.hurtFx=[0,1,2,3].map(k=>({x:0.2+k*0.2,y:0.3,s:0.2,k,rot:k,t:0.3,life:9}));P.killPulse=0.7;h.draw=((d)=>function(a,dt,m){P.killPulse=0.7;return d.call(this,a,dt,m);})(h.draw);for(let i=0;i<10;i++)h.draw(g,0.03,'play');}"); await pg.wait_for_timeout(900)
    im = Image.open(io.BytesIO(await pg.screenshot(type='png'))).convert('RGB'); await b.close(); s.shutdown(); return im
async def main():
    async with async_playwright() as p:
        L = [await shot(p, A), await shot(p, B)]; S = Image.new('RGB', (W, 1500))
        for i, im in enumerate(L): S.paste(im.resize((960, 540)), (i * 960, 0)); S.paste(im.crop((660, 400, 1260, 680)).resize((960, 448)), (i * 960, 545)); S.paste(im.crop((620, 880, 1300, 1080)).resize((960, 282)), (i * 960, 1000))
        S.save(OUT, quality=92)
asyncio.run(main())
