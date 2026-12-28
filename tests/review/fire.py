# fire.py DIST OUT.jpg "GUN[,GUN…]" [aim|hip] [N frames] [STEP sim frames between] [shots: 1|all] : a gun fired in the hand, a strip of pictures (whole view, no HUD, no town behind it). env W H SKIP=frames before the first picture, COLS; DUAL=GUN a second gun in the left hand; SPRINT=1 running; CAST='{"grenade":1}' this input at frame 4 instead of shooting
import asyncio, sys, io, os, http.server, threading, functools
from PIL import Image, ImageDraw
from playwright.async_api import async_playwright
D, OUT, G = sys.argv[1], sys.argv[2], sys.argv[3].split(','); AIM = len(sys.argv) > 4 and sys.argv[4] == 'aim'; N = int(sys.argv[5]) if len(sys.argv) > 5 else 12; ST = int(sys.argv[6]) if len(sys.argv) > 6 else 2; ONE = len(sys.argv) > 7 and sys.argv[7] == '1'
W, H = int(os.environ.get('W', 800)), int(os.environ.get('H', 450)); SKIP = int(os.environ.get('SKIP', 0)); COLS = int(os.environ.get('COLS', 6)); CW = int(os.environ.get('CW', 400))
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
PREP = """()=>{const g=__dmh,D=g.descent,P=g.player;window.__dmhHold=true;__metaOff();g.godMode=true;window.__rn=g.render.bind(g);g.render=()=>{};D.setLevel(1);D.enter(1);__sim(4,{});g.toSpawn=0;g.spawnTimer=1e9;for(const E of g.enemies)E.remove=true;P.pitch=0.16;const h=document.querySelector('#hud');if(h)h.style.display='none';}"""
SET = """([i,aim])=>{const g=__dmh,P=g.player;for(let q=1;q<P.weapons.length;q++)P.weapons[q].def=-1;P.weapons[0].def=i;P.weapons[0].tier=0;P.active=0;P.recompute&&P.recompute();P.refillAll();g.vm.setWeapon(i,0,false);P.pitch=0.16;P.yaw=window.__y0===undefined?(window.__y0=P.yaw):window.__y0;__sim(90,()=>({aim}));window.__k=0;window.__nx=0;}"""
RUN = """([i,m,aim,one])=>{const g=__dmh,P=g.player,W=g.data.weapons[i],per=60/Math.max(0.5,W.rate);for(let j=0;j<m;j++){const hold=!one||window.__k<1;const fp=hold&&(W.auto?(window.__k===0?1:0):(window.__k>=window.__nx?1:0));if(fp&&!W.auto)window.__nx+=per;P.slot.ammo=Math.max(P.slot.ammo,2);if(window.__du){P.weapons[1].ammo=Math.max(P.weapons[1].ammo,2);window.__di=window.__k%14===7;}__sim(1,()=>window.__sp?({fwd:1,sprint:1}):window.__cast?(window.__k===4?window.__cast:({})):window.__du?({aim:hold,aimPressed:fp?1:0,fire:window.__di,firePressed:window.__di?1:0,both:hold&&window.__di}):({aim,fire:hold&&(!one||window.__k<1),firePressed:fp?1:0}));window.__k++;}window.__rn(0.016);}"""
async def main():
    s = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Q, directory=D)); threading.Thread(target=s.serve_forever, daemon=True).start()
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
        pg = await b.new_page(viewport={'width': W, 'height': H}); pg.set_default_timeout(900000); pg.on('pageerror', lambda e: print('[pe]', str(e)[:300], flush=True))
        await pg.goto(f'http://127.0.0.1:{s.server_address[1]}/index.html?test'); await pg.wait_for_function('window.__dmh && window.__dmh.player && window.__levels', timeout=240000); await pg.evaluate(PREP)
        await pg.evaluate("(c)=>{window.__cast=c?JSON.parse(c):null;}", os.environ.get('CAST')); names = await pg.evaluate("__DATA.weapons.map((w)=>w.name)"); rows = []
        for g in G:
            i = names.index(g); await pg.evaluate(SET, [i, AIM]); ims = []
            await pg.evaluate("([d,s])=>{const g=__dmh,P=g.player;window.__sp=s;window.__du=d>=0;if(d>=0){P.weapons[1]=Object.assign(Object.create(Object.getPrototypeOf(P.weapons[0])),P.weapons[0],{def:d,ammo:99,reserve:999});P.spells.buff('dual',999);g.vm.dualOn(d,0);__sim(40,()=>({}));}}", [names.index(os.environ['DUAL']) if os.environ.get('DUAL') else -1, 1 if os.environ.get('SPRINT') else 0])
            if SKIP: await pg.evaluate(RUN, [i, SKIP, AIM, ONE])
            for k in range(N):
                await pg.evaluate(RUN, [i, 0 if k == 0 else ST, AIM, ONE]); await pg.wait_for_timeout(15); ims.append(Image.open(io.BytesIO(await pg.screenshot(type='jpeg', quality=90))).convert('RGB'))
            CH = CW * H // W; R = Image.new('RGB', (COLS * (CW + 2), (CH + 2) * -(-N // COLS)))
            for q, im in enumerate(ims):
                im = im.resize((CW, CH), Image.LANCZOS); ImageDraw.Draw(im).text((4, 3), f'{g} {SKIP + q * ST}', fill=(255, 230, 120)); R.paste(im, ((q % COLS) * (CW + 2), (q // COLS) * (CH + 2)))
            rows.append(R)
        O = Image.new('RGB', (rows[0].width, sum(r.height + 4 for r in rows))); y = 0
        for r in rows: O.paste(r, (0, y)); y += r.height + 4
        O.save(OUT, quality=86); await b.close()
    s.shutdown()
asyncio.run(main())
