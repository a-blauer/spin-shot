# film.py DIST OUT.jpg KEY "SETUP JS" "INPUT JS: k => ({...})" N STEP : a strip of pictures of a level while the inputs run. k counts the steps from the first picture. env W H CW COLS HUD=1 (with the display) VM=0 (without the gun) CAM="x,y,z,X,Y,Z" (right, up, ahead of where you stood: from, to) SKIP=steps before the first picture
import asyncio, sys, io, os, re, json, http.server, threading, functools
from PIL import Image, ImageDraw
from playwright.async_api import async_playwright
E = os.environ; src = open('/tmp/w33/rev.py').read(); ENTER = eval(re.search(r'ENTER = (""".*?""" % os\.environ\.get\(\'PERF\', \'0\'\))', src, re.S).group(1))
D, OUT, KEY, SET, INP, N, ST = sys.argv[1], sys.argv[2], sys.argv[3], sys.argv[4], sys.argv[5], int(sys.argv[6]), int(sys.argv[7]); W, H = int(E.get('W', 960)), int(E.get('H', 540)); CW = int(E.get('CW', 480)); COLS = int(E.get('COLS', 4)); SKIP = int(E.get('SKIP', 0)); CAM = [float(t) for t in E['CAM'].split(',')] if E.get('CAM') else None
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
HELP = """window.__gun=(...n)=>{const g=__dmh,P=g.player,D=__DATA.weapons;P.weapons.forEach(q=>{q.def=-1;q.mods=[];q.cores=[];});P.active=0;P.dualOn=false;for(const x of n)P.giveWeapon(D.findIndex(w=>w.name===x));P.switchTo(0);P.refillAll();P.recompute();P.refillAll();g.vm.setWeapon(P.weapons[0].def,0,false);};
window.__cls=(c,spell,pv)=>{const g=__dmh,P=g.player;P.setClass(c);for(let i=0;i<4;i++)P.spells.drop(i);if(spell)P.spells.add(spell,0);if(pv){const [k,f,...a]=pv.split(':');P.pv={key:k,form:f||'',adds:new Set(a)};}P.abilityCd=0;P.mcd=0;P.grappleCd=0;};
window.__foe=(L,hp=20,kind=0,still=1)=>{const g=__dmh,P=g.player,V=__THREE.Vector3,f=new V(-Math.sin(P.yaw),0,-Math.cos(P.yaw)),r=new V(Math.cos(P.yaw),0,-Math.sin(P.yaw)),R=g.descent.roster||{},K=Array.isArray(kind)?kind:[(R.s||[0])[0],(R.m||R.s||[0])[0]];return L.map(([a,b],i)=>{const p=P.pos.clone().addScaledVector(r,a).addScaledVector(f,b),h=g.phys.raycastDown(new V(p.x,p.y+500,p.z),1600,true);if(h)p.y=h.point.y+80;const E=g.spawnEnemy(K[i%K.length],p,false,-1,1,1,0,true);if(!E)return null;E.noDrops=true;E.attackDamage=0;E.emerge=0;E.maxHealth=E.health=E.maxHealth*hp;if(still){E.baseSpeed=0;E.speed=0;}return E;}).filter(Boolean);};0"""
async def main():
    s = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Q, directory=D)); threading.Thread(target=s.serve_forever, daemon=True).start(); ims = []
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
        pg = await b.new_page(viewport={'width': W, 'height': H}); pg.set_default_timeout(900000); pg.on('pageerror', lambda e: print('[pe]', str(e)[:300], flush=True)); pg.on('console', lambda m: print('[c]', m.text[:300], flush=True) if m.type == 'error' and 'Failed to load' not in m.text else None)
        await pg.goto(f'http://127.0.0.1:{s.server_address[1]}/index.html?test'); await pg.wait_for_function('window.__dmh && window.__dmh.player && window.__levels', timeout=240000)
        if not E.get('HUD'): await pg.add_style_tag(content='canvas:not(:first-of-type){visibility:hidden!important} #hud,.hud,#mb{visibility:hidden!important}')
        await pg.evaluate(ENTER, [KEY, '']); await pg.evaluate(HELP)
        r = await pg.evaluate("async()=>{const g=__dmh,D=g.descent,P=g.player,A=D.A(),V=__THREE.Vector3;const v=g.vm.root||g.vm.group||g.vm.scene;if(v)v.visible=" + ('false' if E.get('VM') == '0' else 'true') + ";for(const E of g.enemies)E.dead=E.remove=true;__sim(4,()=>({}));const r=await (async()=>{" + SET + "})();window.__p0=P.pos.clone();window.__f0=new V(-Math.sin(P.yaw),0,-Math.cos(P.yaw));window.__r0=new V(Math.cos(P.yaw),0,-Math.sin(P.yaw));window.__k=0;window.__inp=" + INP + ";return r===undefined?null:r;}"); print('set', json.dumps(r)[:600], flush=True)
        for i in range(N):
            r = await pg.evaluate("""([n,cam])=>{const g=__dmh,P=g.player,V=__THREE.Vector3;for(let i=0;i<n;i++){const k=window.__k++;__sim(1,()=>Object.assign({},window.__inp(k)));}
              if(cam){const C=g.camera,q=(a,b,c)=>window.__p0.clone().addScaledVector(window.__r0,a).addScaledVector(window.__f0,c).add(new V(0,b,0)),u=P.updateCamera;P.updateCamera=()=>{};C.position.copy(q(cam[0],cam[1],cam[2]));C.lookAt(q(cam[3],cam[4],cam[5]));C.updateMatrixWorld();g.render(0.016);P.updateCamera=u;}else{P.updateCamera(0.0001);g.render(0.016);}
              return [Math.round(P.pos.y-window.__p0.y),Math.round(P.health)];}""", [SKIP if i == 0 else ST, CAM]); im = Image.open(io.BytesIO(await pg.screenshot(type='jpeg', quality=90))).convert('RGB').resize((CW, CW * H // W), Image.LANCZOS); ImageDraw.Draw(im).text((5, 3), f'{SKIP + i * ST} {r}', fill=(255, 240, 120)); ims.append(im)
        await b.close()
    h = CW * H // W; rows = -(-len(ims) // COLS); S = Image.new('RGB', (CW * COLS, h * rows))
    for i, im in enumerate(ims): S.paste(im, (i % COLS * CW, i // COLS * h))
    S.save(OUT, quality=87); print(OUT, S.size); s.shutdown()
asyncio.run(main())
