# (only the gun and the hands are drawn, on a plain ground: quick)
# reload.py DIST OUTDIR "GUN,GUN"|all [LEFT rounds, 0] [N pictures 16] : every reload as a strip of pictures, one sheet a gun (OUTDIR/NAME.jpg): the whole move from the last shot to the gun back in the hands. env COLS CW (width of a picture), CROP=x0,y0,x1,y1, AT=0.2,0.5 (only these moments), EYE=x,y,z,tx,ty,tz[,fov] (seen from there, in the view's own axes: right, up, back) JS=expression with V (the view model) printed at each, W H
import asyncio, sys, io, os, re, json, http.server, threading, functools
from PIL import Image, ImageDraw
from playwright.async_api import async_playwright
D, OUT, G = sys.argv[1], sys.argv[2], sys.argv[3]; LEFT = int(sys.argv[4]) if len(sys.argv) > 4 else 0; N = int(sys.argv[5]) if len(sys.argv) > 5 else 16
COLS = int(os.environ.get('COLS', 6)); CW = int(os.environ.get('CW', 380)); CR = [float(v) for v in os.environ.get('CROP', '0.1,0.16,1,1').split(',')]; W, H = int(os.environ.get('W', 960)), int(os.environ.get('H', 540)); AT = [float(v) for v in os.environ['AT'].split(',')] if os.environ.get('AT') else None; JS = os.environ.get('JS'); os.makedirs(OUT, exist_ok=True)
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
PREP = """()=>{const g=__dmh,D=g.descent,P=g.player;window.__dmhHold=true;__metaOff();g.godMode=true;g.render=()=>{};window.__rn=()=>{const V=g.vm,R=__renderer;V.camera.aspect=innerWidth/innerHeight;V.camera.updateProjectionMatrix();R.setRenderTarget(null);R.setClearColor(0x55705a,1);R.clear();let c=V.camera;const E=window.__eye;if(E){c=window.__ec||(window.__ec=V.camera.clone());c.fov=E[6]||50;c.aspect=innerWidth/innerHeight;c.updateProjectionMatrix();c.position.set(E[0],E[1],E[2]);c.lookAt(E[3],E[4],E[5]);c.updateMatrixWorld(true);}R.render(V.scene,c);};if(window.__EYE)window.__eye=window.__EYE;D.setLevel(1);D.enter(1);__sim(4,{});g.toSpawn=0;g.spawnTimer=1e9;for(const E of g.enemies)E.remove=true;P.pitch=0.16;window.__y0=P.yaw;const h=document.querySelector('#hud');if(h)h.style.display='none';}"""
SET = """([i,left])=>{const g=__dmh,P=g.player;for(let q=1;q<P.weapons.length;q++)P.weapons[q].def=-1;P.weapons[0].def=i;P.weapons[0].tier=0;P.active=0;P.recompute&&P.recompute();P.refillAll();g.vm.setWeapon(i,0,false);if(window.__pre)(0,eval)(window.__pre);P.pitch=0.16;P.yaw=window.__y0;__sim(80,()=>({}));P.slot.ammo=left;const r0=P.slot.reserve;if(!(P.slot.reserve>0))P.slot.reserve=50;__sim(1,()=>({reload:1}));return [!!P.reloading,+(P.reloadDur||0).toFixed(2),P.slot.ammo];}"""
STEP = """([f])=>{const g=__dmh,P=g.player;let n=0;const fr=()=>P.reloading?1-(P.reloadT!==undefined?P.reloadT/P.reloadDur:0):2;while(n<400&&P.reloading&&(window.__vmFrac=g.vm.lastReload||0)<f){__sim(1,()=>({}));n++;}window.__rn(0.016);return [n,+(g.vm.lastReload||0).toFixed(3),!!P.reloading];}"""
# PRE: what is done before each reload: dual (another gun in the left hand), aim (down the sights), or any code (P the player, g the game)
DRESS = "{const g=__dmh,P=g.player,M=__meta.Meta;M.cosOwned=()=>true;M.setLooks({gloves:'GL',outfit:'OF'});M.jewelLook=()=>RG;g.vm.setWeapon(P.weapons[0].def,0,false);}"
PRES = {'smith': DRESS.replace('GL', 'smithg').replace('OF', 'runeplate').replace('RG', '[]'), 'robe': DRESS.replace('GL', 'bare').replace('OF', 'moonrobe').replace('RG', "['r_bear@0','r_stag@1','r_fox@2','r2_toad@4','r_owl@6','r_mole@3','r_ember@7']"), 'gaunt': DRESS.replace('GL', 'gauntlets').replace('OF', 'oldking').replace('RG', '[]'),
    'dual': "{const g=__dmh,P=g.player;P.setClass('gunner');P.weapons[1].def=__DATA.weapons.findIndex(w=>w.name==='Rustler');P.recompute();P.refillAll();P.spells.add('dualwield',3);P.spells.cd.dualwield=0;P.spells.cast(3);}"}
async def main():
    s = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Q, directory=D)); threading.Thread(target=s.serve_forever, daemon=True).start()
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
        pg = await b.new_page(viewport={'width': W, 'height': H}); pg.set_default_timeout(900000); pg.on('pageerror', lambda e: "reading 'def'" in str(e) or print('[pe]', str(e)[:300], flush=True))
        await pg.goto(f'http://127.0.0.1:{s.server_address[1]}/index.html?test'); await pg.wait_for_function('window.__dmh && window.__dmh.player && window.__levels', timeout=240000); await pg.evaluate('window.__EYE=' + (os.environ.get('EYE') and '[' + os.environ['EYE'] + ']' or 'null')); await pg.evaluate(PREP); await pg.evaluate('(p)=>{window.__pre=p;}', PRES.get(os.environ.get('PRE', ''), os.environ.get('PRE', '')))
        names = await pg.evaluate("__DATA.weapons.map((w)=>[w.name,w.out||w.legend||w.legendOf?1:0])"); L = [n for n, o in names if not o] if G == 'all' else G.split(',')
        for g in L:
            f = OUT + '/' + re.sub(r'[^A-Za-z0-9]', '', g) + '.jpg'
            if G == 'all' and os.path.exists(f): continue
            i = [n for n, _ in names].index(g); r = await pg.evaluate(SET, [i, LEFT]); ims = []
            if not r[0]: print(g, 'does not reload', r, flush=True); continue
            for k in range(len(AT) if AT else N):
                q = await pg.evaluate(STEP, [AT[k]] if AT else [k / (N - 2)] if k < N - 1 else [2]); 
                if JS: print(g, q[1], json.dumps(await pg.evaluate('()=>{const V=__dmh.vm;return (' + JS + ')}'))[:900], flush=True)
                if not AT and k == N - 1: await pg.evaluate("()=>{__sim(8,()=>({}));window.__rn(0.016);}")
                await pg.wait_for_timeout(12); im = Image.open(io.BytesIO(await pg.screenshot(type='jpeg', quality=90))).convert('RGB').crop((int(CR[0] * W), int(CR[1] * H), int(CR[2] * W), int(CR[3] * H))); h = int(CW * im.height / im.width); im = im.resize((CW, h), Image.LANCZOS); ImageDraw.Draw(im).text((5, 3), f'{g}  {q[1]:.2f}' if q[2] else f'{g} done', fill=(255, 235, 130)); ims.append(im)
            R = Image.new('RGB', (COLS * (CW + 3), -(-len(ims) // COLS) * (ims[0].height + 3)))
            for q, im in enumerate(ims): R.paste(im, ((q % COLS) * (CW + 3), (q // COLS) * (im.height + 3)))
            R.save(f, quality=86); print(g, r[1], 's', flush=True)
        await b.close()
    s.shutdown()
asyncio.run(main())
