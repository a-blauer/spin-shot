# gear.py DIST OUT.jpg KEY "0.15,0.3,0.5,1.2,2.5" [W H] : the Engineer's coil (1) and turret (Q) out at once, as you see them, at these moments after they are called. env GUN, COLS, CW, ENEMY=1 (things to shoot at), JS (run before), HUD=0
import asyncio, sys, io, os, json, http.server, threading, functools
from PIL import Image, ImageDraw
from playwright.async_api import async_playwright
sys.argv += [''] * 3; D, OUT, KEY, AT = sys.argv[1], sys.argv[2], sys.argv[3], [float(x) for x in sys.argv[4].split(',')]; W, H = int(sys.argv[5] or 1588), int(sys.argv[6] or 662); CW = int(os.environ.get('CW', 780)); COLS = int(os.environ.get('COLS', 2))
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
GO = """([key,gun,en,js])=>{window.__dmhHold=false;__metaOff();const g=__dmh,D=g.descent,P=g.player;g.godMode=true;window.__rr=g.render.bind(g);g.render=()=>{};window.__diffTest&&__diffTest.setDifficulty(0);D.setLevel(__levels().find(q=>q.key===key).n);D.enter(1);__sim(20,()=>({}));P.setClass('engineer');const i=__DATA.weapons.findIndex(w=>w.name===gun);P.weapons[0].def=i;P.active=0;P.recompute();P.refillAll();g.vm.setWeapon(i,0,false);P.spells.add('tesla',0);P.spells.cd.tesla=0;__sim(40,()=>({}));if(!en){g.spawnTimer=1e9;for(const E of g.enemies)E.remove=true;__sim(2,()=>({}));}if(en){g.spawnTimer=1e9;for(const E of g.enemies)E.remove=true;__sim(2,()=>({}));const L=(window.__AT||[[-22,700],[-8,900],[6,800],[20,650],[35,900]]),k=(g.map&&g.map.enemies||[0])[0];for(const [a,d] of L){const y=P.yaw-a*Math.PI/180,p=P.pos.clone();p.x-=Math.sin(y)*d;p.z-=Math.cos(y)*d;p.y+=60;const E=g.spawnEnemy(k,p,false,-1,1,1,0,true);E.baseSpeed=0;E.maxHealth=E.health=1e6;E.noDrops=true;E.emerge=0;}__sim(260,()=>({}));}else __sim(240,()=>({}));if(js)eval(js);P.pitch=0;P.abilityCd=0;P.useAbility();if(!window.__ONE||window.__ONE==='coil')P.spells.cast(0);window.__dmhHold=true;window.__t0=g.time;return [P.cls.id,!!P.shoulder,P.spells.slots];}"""
STEP = """([t])=>{const g=__dmh;let n=0;while(g.time-window.__t0<t&&n<900){__sim(1,()=>({}));n++;}window.__rr();return +(g.time-window.__t0).toFixed(2);}"""
async def main():
    s = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Q, directory=D)); threading.Thread(target=s.serve_forever, daemon=True).start()
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
        pg = await b.new_page(viewport={'width': W, 'height': H}); pg.set_default_timeout(900000); pg.on('pageerror', lambda e: print('[pe]', str(e)[:400], flush=True))
        await pg.goto(f'http://127.0.0.1:{s.server_address[1]}/index.html?test'); await pg.wait_for_function('window.__dmh && window.__dmh.player && window.__levels', timeout=240000)
        print(await pg.evaluate(GO, [KEY, os.environ.get('GUN', 'Lawman'), int(os.environ.get('ENEMY', 0)), os.environ.get('JS', '')])); ims = []
        for t in AT:
            q = await pg.evaluate(STEP, [t]); await pg.wait_for_timeout(60); im = Image.open(io.BytesIO(await pg.screenshot(type='jpeg', quality=92))).convert('RGB').resize((CW, int(CW * H / W)), Image.LANCZOS); ImageDraw.Draw(im).text((6, 4), f'{q}', fill=(255, 235, 130)); ims.append(im)
        R = Image.new('RGB', (COLS * (CW + 4), -(-len(ims) // COLS) * (ims[0].height + 4)))
        for k, im in enumerate(ims): R.paste(im, ((k % COLS) * (CW + 4), (k // COLS) * (im.height + 4)))
        R.save(OUT, quality=88); await b.close()
    s.shutdown()
asyncio.run(main())
