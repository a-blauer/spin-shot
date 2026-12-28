# quick.py DIST OUT.jpg [N] [STEP] : each class's quick move (V) as you see it, a strip of pictures a class. env KEY=grapple: the class ability (Z) instead; SPELL=grapple: this spell; PIT: how far up it looks; YAW
import asyncio, sys, io, os, re, http.server, threading, functools
from PIL import Image, ImageDraw
from playwright.async_api import async_playwright
D, OUT = sys.argv[1:3]; N = int(sys.argv[3]) if len(sys.argv) > 3 else 6; ST = int(sys.argv[4]) if len(sys.argv) > 4 else 4; W, H = int(os.environ.get('W', 800)), int(os.environ.get('H', 450)); CW = int(os.environ.get('CW', 420)); CL = os.environ.get('CLS', 'gunner,mage,gunslinger,brawler,engineer,sniper,bomber').split(',')
SPELL = os.environ.get('SPELL', ''); KEY = os.environ.get('KEY', 'quick'); PIT = float(os.environ.get('PIT', 0.12))
src = open('/tmp/w33/fire.py').read(); PREP = re.search(r'PREP = """(.*?)"""', src, re.S).group(1)
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
async def main():
    s = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Q, directory=D)); threading.Thread(target=s.serve_forever, daemon=True).start(); rows = []
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
        pg = await b.new_page(viewport={'width': W, 'height': H}); pg.set_default_timeout(900000); pg.on('pageerror', lambda e: print('[pe]', str(e)[:300], flush=True))
        await pg.goto(f'http://127.0.0.1:{s.server_address[1]}/index.html?test'); await pg.wait_for_function('window.__dmh && window.__dmh.player && window.__levels', timeout=240000); await pg.evaluate(PREP)
        for c in CL:
            await pg.evaluate("([c,K,PIT,S,PV,FO,YAW,GUNS])=>{const g=__dmh,P=g.player;P.setClass(c);if(S){for(let i=0;i<4;i++)P.spells.drop(i);P.spells.add(S,0);}if(YAW!==null)P.yaw=YAW;if(GUNS){const D=__DATA.weapons;P.weapons.forEach((q)=>{q.def=-1;q.mods=[];});P.active=0;for(const n of GUNS.split(','))P.giveWeapon(D.findIndex((w)=>w.name===n));P.switchTo(0);P.refillAll();P.recompute();g.vm.setWeapon(P.weapons[0].def,0,false);}if(PV){const [k,f,...a]=PV.split(':');P.pv={key:k,form:f||'',adds:new Set(a)};if(k==='f')P.cv=f||'';}P.pitch=PIT;for(const E of g.enemies)E.remove=true;__sim(30,()=>({}));if(FO){const [n,d,w]=FO.split(',').map(Number),V=__THREE.Vector3,fx=-Math.sin(P.yaw),fz=-Math.cos(P.yaw);for(let i=0;i<n;i++){const row=Math.floor(i/5),u=((i%5)-2)*(w||150)+(row%2?70:0),r=d+row*170,at=new V(P.pos.x+fx*r+fz*-u,P.pos.y+40,P.pos.z+fz*r+fx*u);const E=g.spawnEnemy((g.map&&g.map.enemies||[0])[i%3?0:1],at,false,-1,1,1,0,true);if(E){E.noDrops=true;E.attackDamage=0;E.emerge=0;E.maxHealth=E.health=9000;E.baseSpeed=0;}}__sim(20,()=>({}));P.pitch=PIT;}P.quickCd=0;P.abilityCd=0;P.grappleCd=0;if(S)P.spells.cast(0);else __sim(1,()=>({[K]:1}));}", [c, KEY, PIT, SPELL, os.environ.get('PV', ''), os.environ.get('FOES', ''), (float(os.environ['YAW']) if 'YAW' in os.environ else None), os.environ.get('GUNS', '')]); row = []
            for i in range(N):
                await pg.evaluate("(n)=>{__sim(n,()=>({quick:0}));__rn();}", ST); im = Image.open(io.BytesIO(await pg.screenshot(type='jpeg', quality=92))).convert('RGB'); row.append(im.resize((CW, CW * H // W), Image.LANCZOS))
            rows.append((c, row)); await pg.evaluate("()=>__sim(400,()=>({}))"); print(c, flush=True)
        await b.close()
    h = CW * H // W; S = Image.new('RGB', (CW * N, h * len(rows))); d = ImageDraw.Draw(S)
    for j, (c, r) in enumerate(rows):
        for i, im in enumerate(r): S.paste(im, (i * CW, j * h))
        d.text((6, j * h + 4), c, fill=(255, 240, 120))
    S.save(OUT, quality=88); s.shutdown()
asyncio.run(main())
