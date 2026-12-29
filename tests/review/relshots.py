# relshots.py DIST OUT.jpg KEY "GUN@T,..." [COLS] : moments of reloads in a real level, as you see them. env YAW, PITCH, POS=x,y,z CW
import asyncio, sys, io, os, http.server, threading, functools
from PIL import Image, ImageDraw, ImageFont
from playwright.async_api import async_playwright
D, OUT, KEY, L = sys.argv[1], sys.argv[2], sys.argv[3], [q.split('@') for q in sys.argv[4].split(',')]; COLS = int(sys.argv[5]) if len(sys.argv) > 5 else 4; CW = int(os.environ.get('CW', 560)); W, H = 1280, 640
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
GO = """([key,yaw,pitch,pos])=>{window.__dmhHold=false;__metaOff();const g=__dmh,D=g.descent,P=g.player;g.godMode=true;window.__rr=g.render.bind(g);g.render=()=>{};window.__diffTest&&__diffTest.setDifficulty(0);D.setLevel(__levels().find(q=>q.key===key).n);D.enter(1);__sim(30,()=>({}));g.toSpawn=0;g.spawnTimer=1e9;for(const E of g.enemies)E.remove=true;__sim(4,()=>({}));document.querySelector('#hud').style.display='none';if(pos)P.pos.set(...pos);if(yaw!==null)P.yaw=yaw;P.pitch=pitch;window.__pt=pitch;window.__yw=P.yaw;return [P.yaw,P.pos.toArray().map(Math.round)];}"""
SET = """([name,t])=>{const g=__dmh,P=g.player,i=__DATA.weapons.findIndex(w=>w.name===name);if(window.__was!==name){for(let q=1;q<P.weapons.length;q++)P.weapons[q].def=-1;P.weapons[0].def=i;P.active=0;P.reloading=false;P.recompute();P.refillAll();g.vm.setWeapon(i,0,false);__sim(70,()=>({}));P.slot.ammo=0;if(!(P.slot.reserve>0))P.slot.reserve=50;__sim(1,()=>({reload:1}));window.__was=name;}let n=0;while(n<500&&P.reloading&&(g.vm.lastReload||0)<t){P.pitch=window.__pt;P.yaw=window.__yw;__sim(1,()=>({}));n++;}P.pitch=window.__pt;P.yaw=window.__yw;P.shake=0;window.__rr();return +(g.vm.lastReload||0).toFixed(3);}"""
async def main():
    s = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Q, directory=D)); threading.Thread(target=s.serve_forever, daemon=True).start()
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
        pg = await b.new_page(viewport={'width': W, 'height': H}); pg.set_default_timeout(900000); pg.on('pageerror', lambda e: print('[pe]', str(e)[:300], flush=True))
        await pg.goto(f'http://127.0.0.1:{s.server_address[1]}/index.html?test'); await pg.wait_for_function('window.__dmh && window.__dmh.player && window.__levels', timeout=240000)
        print(await pg.evaluate(GO, [KEY, float(os.environ['YAW']) if os.environ.get('YAW') else None, float(os.environ.get('PITCH', 0.02)), [float(v) for v in os.environ['POS'].split(',')] if os.environ.get('POS') else None])); ims = []; F = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 17)
        for g, t in L:
            q = await pg.evaluate(SET, [g, float(t)]); await pg.wait_for_timeout(40); im = Image.open(io.BytesIO(await pg.screenshot(type='jpeg', quality=93))).convert('RGB').crop((190, 90, W, H)); h = int(CW * im.height / im.width); im = im.resize((CW, h), Image.LANCZOS); d = ImageDraw.Draw(im); d.text((9, 7), g, font=F, fill=(20, 14, 8)); d.text((8, 6), g, font=F, fill=(255, 240, 190)); ims.append(im)
        R = Image.new('RGB', (COLS * (CW + 4) - 4, -(-len(ims) // COLS) * (ims[0].height + 4) - 4), (30, 22, 14))
        for k, im in enumerate(ims): R.paste(im, ((k % COLS) * (CW + 4), (k // COLS) * (im.height + 4)))
        R.save(OUT, quality=90); await b.close()
    s.shutdown()
asyncio.run(main())
