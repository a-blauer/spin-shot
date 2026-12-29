# (NOTES 568) perkpic.py DIST OUT.jpg KEY "Gun:perk,Gun:perk,…" [secs] : each perk in use on a crowd, two moments each, as you see it
import asyncio, sys, io, os, http.server, threading, functools
from PIL import Image, ImageDraw
from playwright.async_api import async_playwright
D, OUT, KEY, LIST = sys.argv[1], sys.argv[2], sys.argv[3], [(q.rsplit(':', 1)[0], int(q.rsplit(':', 1)[1])) for q in sys.argv[4].split(',')]; W, H = 1120, 560; CW = int(os.environ.get('CW', 640)); AT = [int(x) for x in os.environ.get('AT', '70,150').split(',')]
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
GO = """([key])=>{window.__dmhHold=true;__metaOff();const g=__dmh,D=g.descent,P=g.player;g.godMode=true;window.__rr=g.render.bind(g);g.render=()=>{};__diffTest.setDifficulty(0);D.setLevel(__levels().find(q=>q.key===key).n);D.enter(1);__sim(260,()=>({}));g.hud.helpT=99;globalThis.__sigAll=true;P.setClass('gunner');window.__y0=P.yaw;window.__p0=P.pos.clone();return 1;}"""
ONE = """([gun,pk])=>{const g=__dmh,P=g.player,i=__DATA.weapons.findIndex(w=>w.name==='Legendary '+gun);globalThis.__perk={[gun]:pk};for(const E of g.enemies)E.remove=true;for(const q of g.projectiles.list)q.done=true;P.gzones.length=0;P.pkPools=[];P.pkClouds=[];g.spawnTimer=1e9;__sim(3,()=>({}));P.pos.copy(__p0);P.vel.set(0,0,0);P.yaw=__y0;P.pitch=-0.06;P.weapons.forEach((S,k)=>{if(k)S.def=-1;});P.weapons[0].def=i;P.weapons[0].sg=null;P.active=0;P.recompute();P.refillAll();g.vm.setWeapon(i,0,false);
const L=[[-16,650],[-9,560],[-3,600],[3,520],[9,640],[15,560],[-12,900],[-4,860],[5,900],[13,860],[0,1200],[-8,1250],[8,1200]],k=(g.map&&g.map.enemies||[0])[0];window.__E=[];for(const [a,d] of L){const y=P.yaw-a*Math.PI/180,p=P.pos.clone();p.x-=Math.sin(y)*d;p.z-=Math.cos(y)*d;p.y+=40;const E=g.spawnEnemy(k,p,false,-1,1,1,0,true);E.baseSpeed=0;E.noDrops=true;E.emerge=0;E.maxHealth=E.health=2600+Math.random()*2600;E.affixes=0;__E.push(E);}__sim(50,()=>({}));window.__n=0;return __DATA.weapons[i].name;}"""
STEP = """([n])=>{const g=__dmh,P=g.player,W=P.W;while(__n<n){const T=__E.find(E=>!E.dead);if(T){const d=T.pos.clone().setY(T.pos.y+(__n%40<20?55:10)).sub(P.eye());P.yaw=Math.atan2(-d.x,-d.z);P.pitch=Math.atan2(d.y,Math.hypot(d.x,d.z));}const k=__n;__sim(1,()=>(W.auto||P.stat('FullAuto')>0?{fire:true,firePressed:k?0:1}:{fire:k%6<3,firePressed:k%6?0:1}));__n++;}__rr();return [P.slot.ammo,g.enemies.filter(E=>!E.dead).length];}"""
async def main():
    s = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Q, directory=D)); threading.Thread(target=s.serve_forever, daemon=True).start()
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
        pg = await b.new_page(viewport={'width': W, 'height': H}); pg.set_default_timeout(900000); pg.on('pageerror', lambda e: print('[pe]', str(e)[:400], flush=True))
        await pg.goto(f'http://127.0.0.1:{s.server_address[1]}/index.html?test'); await pg.wait_for_function('window.__dmh && window.__dmh.player && window.__levels', timeout=240000)
        await pg.evaluate(GO, [KEY]); ims = []
        for gun, pk in LIST:
            nm = await pg.evaluate(ONE, [gun, pk]); pn = await pg.evaluate("([g,k])=>__PERKS[g][k].name", [gun, pk])
            for n in AT:
                r = await pg.evaluate(STEP, [n]); await pg.wait_for_timeout(50); im = Image.open(io.BytesIO(await pg.screenshot(type='jpeg', quality=90))).convert('RGB').resize((CW, int(CW * H / W)), Image.LANCZOS); ImageDraw.Draw(im).text((8, 6), f'{nm}: {pn} ({n}) {r}', fill=(255, 240, 120)); ims.append(im)
        C = int(os.environ.get('COLS', 0)) or len(AT) * (2 if len(AT) < 3 else 1); R = Image.new('RGB', (C * (CW + 3), -(-len(ims) // C) * (ims[0].height + 3)))
        for k, im in enumerate(ims): R.paste(im, ((k % C) * (CW + 3), (k // C) * (im.height + 3)))
        R.save(OUT, quality=86); await b.close()
    s.shutdown()
asyncio.run(main())
