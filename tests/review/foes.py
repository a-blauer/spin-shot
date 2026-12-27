# foes.py KEY OUT.jpg [x,y,yaw] : every kind of creature of a level's strain, one at a time, as near as they get, in the level's own light
import asyncio, sys, os, io, http.server, threading, functools
from PIL import Image, ImageDraw
from playwright.async_api import async_playwright
KEY, OUT = sys.argv[1], sys.argv[2]; PL = [float(v) for v in sys.argv[3].split(',')] if len(sys.argv) > 3 else None; DIST = os.environ.get('DIST', '/tmp/w33/dist'); W, H = 640, 480
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
src = open('/tmp/w33/rev.py').read(); ENTER = src[src.index('ENTER = """') + 11:src.index('""" % os.environ')] % os.environ.get('PERF', '0')
N = (os.environ.get('NAMES') or 'Rotcap,Sporeling,Creeper,Puffball,Inkcap,Blight Rat,Drifter,Bracketback,Shrieker,Rootworm,Golden Truffle,Shelfshield,Sporecaller').split(',')
ONE = """async([n,p,back])=>{const g=__dmh,P=g.player,A=g.descent.A(),V=__THREE.Vector3,DA=window.__DATA||g.DATA;for(const E of g.enemies)E.dead=E.remove=true;__sim(2,{});const i=DA.enemies.findIndex(e=>e.name===n);if(i<0)return 'none';const x=A.c[0]+p[0],z=A.c[1]+p[1],h=(X,Z)=>{const q=g.phys.raycastDown(new V(X,(A.terrain?A.terrain.h(X-A.c[0],Z-A.c[1]):0)+500,Z),1200,true);return q?q.point.y:0;};
 if(g.vm&&!g.vm.__h){g.vm.__h=1;Object.defineProperty(g.vm,"hidden",{get:()=>true,set(){}});}const fx=-Math.sin(p[2]),fz=-Math.cos(p[2]);P.pos.set(x,h(x,z)+90,z);P.vel.set(0,0,0);P.yaw=p[2];P.pitch=0;const d=520,E=g.spawnEnemy(i,new V(x+fx*d,h(x+fx*d,z+fz*d)+100,z+fz*d),false,-1,1,1e6,0,false);const rr=g.render;g.render=()=>{};for(let k=0;k<(+window.__FR||118);k++){P.pos.set(x,h(x,z)+90,z);P.vel.set(0,0,0);__sim(1,{});}g.render=rr;
 const s=E.half||90,at=E.pos.clone();const D=back+s*1.2;P.pos.set(at.x-fx*D,h(at.x-fx*D,at.z-fz*D)+90,at.z-fz*D);P.updateCamera(0.016);const c=g.camera.position,dx=at.x-c.x,dy=at.y+s*0.1-c.y,dz=at.z-c.z;P.yaw=Math.atan2(-dx,-dz);P.pitch=Math.atan2(dy,Math.hypot(dx,dz));P.updateCamera(0.016);g.hud.bossIntro=null;g.hud.roundBanner=null;g.render(0.016);return [n,Math.round(s)];}"""
async def main():
    s = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Q, directory=DIST)); threading.Thread(target=s.serve_forever, daemon=True).start()
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
        pg = await b.new_page(viewport={'width': W, 'height': H}); pg.on('console', lambda q: print('[shader]', q.text[:600], flush=True) if 'Shader Error' in q.text or 'ERROR:' in q.text else None); pg.set_default_timeout(600000); pg.on('pageerror', lambda e: print('[pe]', str(e)[:300], flush=True))
        await pg.goto(f'http://127.0.0.1:{s.server_address[1]}/index.html?test'); await pg.wait_for_function('window.__dmh && window.__dmh.player && window.__levels', timeout=240000); await pg.add_style_tag(content='canvas:not(:first-of-type){visibility:hidden!important}')
        r = await pg.evaluate(ENTER, [KEY, '']); q = PL or [r['st'][0], r['st'][1], 3.14]; T = []
        for n in N:
            v = await pg.evaluate(ONE, [n, q, float(os.environ.get('BACK', '150'))]); 
            if v == 'none': print(n, 'none'); continue
            await pg.wait_for_timeout(60); im = Image.open(io.BytesIO(await pg.screenshot(type='jpeg', quality=92))).convert('RGB'); ImageDraw.Draw(im).text((6, 4), f'{n} {v[1]}', fill=(255, 255, 0)); T.append(im)
        await b.close(); c = 4; R = (len(T) + c - 1) // c; S = Image.new('RGB', (c * W, R * H))
        for i, im in enumerate(T): S.paste(im, ((i % c) * W, (i // c) * H))
        if S.width > 1920: S = S.resize((1920, S.height * 1920 // S.width), Image.LANCZOS)
        S.save(OUT, quality=90); print(OUT, S.size)
    s.shutdown()
asyncio.run(main())
