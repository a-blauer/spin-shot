# ab.py OUT.jpg "SETUP_JS" N STEP [COLS CW] : first-person stills of an ability, N of them, STEP frames apart. env DIST W H PIT HUD SKIP (frames before the first) IN (what is held down, json) EACH (js run before every still)
# in SETUP_JS: CL('mage'), GUNS('A,B'), SP('fan'), FOES(n,dist,width,hp), PV('4:prism:high'), CAST(i), ST(n,input) steps, g, P, V
import asyncio, sys, io, os, re, json, http.server, threading, functools
from PIL import Image, ImageDraw
from playwright.async_api import async_playwright
E = os.environ; OUT, SETUP, N, STEP = sys.argv[1], sys.argv[2], int(sys.argv[3]), int(sys.argv[4]); COLS = int(sys.argv[5]) if len(sys.argv) > 5 else 6; CW = int(sys.argv[6]) if len(sys.argv) > 6 else 500
D = E.get('DIST', '/tmp/w33/dist'); W, H = int(E.get('W', 1200)), int(E.get('H', 675)); PREP = re.search(r'PREP = """(.*?)"""', open('/tmp/w33/fire.py').read(), re.S).group(1)
if E.get('HUD'): PREP = PREP.replace("if(h)h.style.display='none';", '')
HELP = """()=>{const g=window.g=__dmh,P=window.P=g.player,V=window.V=__THREE.Vector3;window.PIT=%s;window.ST=(n,o)=>__sim(n,()=>(o||{}));
 window.CL=(c)=>{P.setClass(c);};window.SP=(...L)=>{for(let i=0;i<4;i++)P.spells.drop(i);L.forEach((s,i)=>P.spells.add(s,i));};window.CAST=(i=0)=>P.spells.cast(typeof i==='string'?P.spells.slots.indexOf(i):i);
 window.GUNS=(s)=>{const D=__DATA.weapons;P.weapons.forEach((q)=>{q.def=-1;q.mods=[];});P.active=0;for(const n of s.split(','))P.giveWeapon(D.findIndex((w)=>w.name===n));P.switchTo(0);P.refillAll();P.recompute();g.vm.setWeapon(P.weapons[0].def,0,false);ST(90);};
 window.PV=(s)=>{const [k,f,...a]=s.split(':');P.pv={key:k,form:f||'',adds:new Set(a)};if(k==='f')P.cv=f||'';};
 window.FOES=(n,d,w=150,hp=9000)=>{for(const E of g.enemies)E.remove=true;ST(2);const fx=-Math.sin(P.yaw),fz=-Math.cos(P.yaw),L=[];for(let i=0;i<n;i++){const row=Math.floor(i/5),u=((i%%5)-2)*w+(row%%2?70:0),r=d+row*170,at=new V(P.pos.x+fx*r+fz*-u,P.pos.y+40,P.pos.z+fz*r+fx*u),E=g.spawnEnemy((g.map&&g.map.enemies||[0])[i%%3?0:1],at,false,-1,1,1,0,true);if(E){E.noDrops=true;E.attackDamage=0;E.emerge=0;E.maxHealth=E.health=hp;E.baseSpeed=0;L.push(E);}}ST(20);P.pitch=PIT;window.L=L;return L;};P.pitch=PIT;}""" % E.get('PIT', '-0.02')
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
async def main():
    s = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Q, directory=D)); threading.Thread(target=s.serve_forever, daemon=True).start(); ims = []
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
        pg = await b.new_page(viewport={'width': W, 'height': H}); pg.set_default_timeout(900000); pg.on('pageerror', lambda e: print('[pe]', str(e)[:400], flush=True)); pg.on('console', lambda m: print('[c]', m.text[:500], flush=True) if (m.type == 'error' and 'Failed to load' not in m.text) or 'Shader' in m.text or m.text.startswith('[') else None)
        await pg.goto(f'http://127.0.0.1:{s.server_address[1]}/index.html?test'); await pg.wait_for_function('window.__dmh && window.__dmh.player && window.__levels', timeout=240000); await pg.evaluate(PREP); await pg.evaluate(HELP)
        r = await pg.evaluate("async()=>{" + SETUP + "}"); print('setup', json.dumps(r)[:600] if r is not None else '', flush=True)
        if int(E.get('SKIP', 0)): await pg.evaluate("([n,I])=>{ST(n,I?JSON.parse(I):{});}", [int(E['SKIP']), E.get('IN', '')])
        for i in range(N):
            r = await pg.evaluate("async([n,I,J])=>{ST(n,I?JSON.parse(I):{});const r=J?await (new (Object.getPrototypeOf(async()=>{}).constructor)(J))():null;__rn(0.016);return r===undefined?null:r;}", [STEP, E.get('IN', ''), E.get('EACH', '')])
            if r is not None: print(i, json.dumps(r)[:300], flush=True)
            im = Image.open(io.BytesIO(await pg.screenshot(type='jpeg', quality=92))).convert('RGB')
            if E.get('SEP'): im.save(OUT.replace('.jpg', f'_{i:02d}.jpg'), quality=92)
            im = im.resize((CW, CW * H // W), Image.LANCZOS); ImageDraw.Draw(im).text((5, 3), f'{(int(E.get("SKIP", 0)) + (i + 1) * STEP) / 60:.2f}', fill=(255, 255, 0)); ims.append(im)
        await b.close()
    if ims:
        h = CW * H // W; S = Image.new('RGB', (CW * COLS, h * -(-len(ims) // COLS)))
        for i, im in enumerate(ims): S.paste(im, (i % COLS * CW, i // COLS * h))
        S.save(OUT, quality=88); print(OUT, S.size)
    s.shutdown()
asyncio.run(main())
