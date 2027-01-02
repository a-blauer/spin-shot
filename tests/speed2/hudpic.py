# hudpic.py DISTA DISTB OUT.jpg : (NOTES 615) the whole display in a fight in two builds, at the same moment: with a boss, a tip, notices, a level-up, team mates missing; and where they differ
import asyncio, sys, http.server, threading, functools, io
import numpy as np
from PIL import Image
from playwright.async_api import async_playwright
A, B, OUT = sys.argv[1:4]; W, H = 1920, 1080
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
CASES = {'fight': "g.hud.tip('A swarm: six weak enemies in a line. Guns that pierce, split or explode work best.');g.hud.toast('Reward earned: Doorknocker can drop','#ffd24d');g.hud.toast('New cosmetic: Top Hat','#ff9ad0');P.health=P.maxHealth*0.4;g.hud.showFps=true;g.hud.fps=60;",
 'boss': "g.hud.toasts=[];g.hud.showFps=false;const b=g.enemies.find(e=>!e.dead)||g.enemies[0];if(b){b.isBoss=true;b.boss={name:'Skarn and Grimtooth',title:'The wolf riders'};b.introDone=true;b.maxHealth=1e5;b.health=62000;g.boss=b;}g.hud.levelUp({key:'x',name:'Copperhead',level:12,line:'+40% damage',col:'#f2bb3c',gun:true,src:''});", 'paused': "MODE='paused';", 'menu': "MODE='craft';", 'dead': "MODE='play';P.dead=true;"}
async def shots(p, d):
    s = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Q, directory=d)); threading.Thread(target=s.serve_forever, daemon=True).start(); b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist']); pg = await b.new_page(viewport={'width': W, 'height': H}); pg.set_default_timeout(400000); pg.on('pageerror', lambda e: print('[pe]', str(e)[:300]))
    await pg.goto(f'http://127.0.0.1:{s.server_address[1]}/index.html?test'); await pg.wait_for_function('!!(window.__dmh && window.__dmh.player && window.__levels)', timeout=240000)
    await pg.evaluate("""async()=>{const M=__Meta;__metaOff();M.setCreated&&M.setCreated();for(let k=1;k<26;k++)M.clearLevel(k);M.setLevelPick(26);window.__dmhHold=true;await __loadFolk('gob1');let q=7;Math.random=()=>{q=(q*16807)%2147483647;return q/2147483647;};__beginRun();__sim(40);const g=__dmh;g.phaseTimer=0;window.__rr=g.render.bind(g);g.render=()=>{};document.getElementById('gl').style.visibility='hidden';document.body.style.background='#6b5a48';}"""); await pg.wait_for_timeout(1500); r = []
    for k, js in CASES.items():
        await pg.evaluate("(js)=>{const g=__dmh,P=g.player;let MODE=window.__M||'play';" + js + "window.__M=MODE;for(let i=0;i<24;i++)g.hud.draw(g,0.0334,MODE);}", ''); await pg.wait_for_timeout(250); r.append(Image.open(io.BytesIO(await pg.screenshot(type='png'))).convert('RGB'))
    await b.close(); s.shutdown(); return r
async def main():
    async with async_playwright() as p:
        a = await shots(p, A); c = await shots(p, B); S = Image.new('RGB', (W, H * len(a) // 2))
        for i, (k, x, y) in enumerate(zip(CASES, a, c)):
            d = np.abs(np.asarray(x).astype(int) - np.asarray(y).astype(int)).max(2); ys, xs = np.nonzero(d > 24); print(k, 'dots that differ: %.3f%%' % (100 * (d > 24).mean()), 'between', (xs.min(), ys.min(), xs.max(), ys.max()) if len(xs) else ''); S.paste(x.resize((W // 2, H // 2)), (0, i * H // 2)); S.paste(y.resize((W // 2, H // 2)), (W // 2, i * H // 2))
        S.save(OUT, quality=88)
asyncio.run(main())
