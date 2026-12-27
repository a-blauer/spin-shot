# thrown.py OUT.jpg [KEY] : every thing that is thrown or shot, side by side, as it flies past (from the side and from in front)
import asyncio, sys, os, io, http.server, threading, functools
from PIL import Image, ImageDraw
from playwright.async_api import async_playwright
OUT = sys.argv[1]; KEY = sys.argv[2] if len(sys.argv) > 2 else 'kingsroad'; DIST = os.environ.get('DIST', '/tmp/w33/dist'); W, H = 480, 360
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
src = open('/tmp/w33/rev.py').read(); ENTER = src[src.index('ENTER = """') + 11:src.index('""" % os.environ')] % os.environ.get('PERF', '0')
KINDS = os.environ.get('KINDS', 'Tine Clod Stone Bone Rivet Lamp Loot Apple Nail Dagger Arrow Harpoon Boomerang Die Saw Trap Ball Coin Pick Card Rocket Bomb').split()
RAD = {'Tine': 24, 'Clod': 30, 'Stone': 34, 'Bone': 20, 'Rivet': 20, 'Lamp': 22, 'Loot': 26, 'Dagger': 13, 'Saw': 18, 'Trap': 22, 'Ball': 36, 'Pick': 16, 'Card': 14, 'Coin': 9, 'Boomerang': 14, 'Die': 14, 'Bomb': 24, 'Apple': 12, 'Rocket': 12}
SHOT = """async([k,r,yaw,first])=>{const g=__dmh,D=g.descent,P=g.player,V=__THREE.Vector3,T=__THREE;if(first){for(const E of g.enemies)E.dead=E.remove=true;if(g.vm&&!g.vm.__h){g.vm.__h=1;Object.defineProperty(g.vm,"hidden",{get:()=>true,set(){}});}window.__o=P.pos.clone().add(new V(0,130,0));}
 for(const q of g.projectiles.list.slice())g.projectiles.kill(q);g.projectiles.list.length=0;const o=window.__o;g.projectiles.spawn({hostile:false,ghost:true,pos:o.clone(),vel:new V(0,0,-1),gravity:0,damage:0,life:99,kind:k,radius:r,color:[1,0.7,0.3]});const Q=g.projectiles.list[g.projectiles.list.length-1];if(!['Stone','Lamp','Grenade','Apple','Bomb','Trap','Die','Coin'].includes(k))Q.group.quaternion.setFromUnitVectors(new V(0,0,-1),new V(0,0,-1));Q.group.position.copy(o);
 const bx=new T.Box3().setFromObject(Q.group),c=bx.getCenter(new V()),s=bx.getSize(new V()).length();const d=s*1.15,e=new V(Math.sin(yaw)*d,s*0.38,Math.cos(yaw)*d).add(c);const C=g.camera;P.updateCamera(0.016);C.position.copy(e);C.lookAt(c);C.updateMatrixWorld();const u=P.updateCamera;P.updateCamera=()=>{};g.hud.bossIntro=null;g.hud.roundBanner=null;g.render(0);P.updateCamera=u;return [k,Math.round(s)];}"""
async def main():
    s = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Q, directory=DIST)); threading.Thread(target=s.serve_forever, daemon=True).start()
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
        pg = await b.new_page(viewport={'width': W, 'height': H}); pg.set_default_timeout(600000); pg.on('pageerror', lambda e: print('[pe]', str(e)[:300], flush=True))
        await pg.goto(f'http://127.0.0.1:{s.server_address[1]}/index.html?test'); await pg.wait_for_function('window.__dmh && window.__dmh.player && window.__levels', timeout=240000); await pg.add_style_tag(content='canvas:not(:first-of-type){visibility:hidden!important}')
        await pg.evaluate(ENTER, [KEY, '']); T = []; first = True
        for k in KINDS:
            for y in (2.2, 4.0):
                v = await pg.evaluate(SHOT, [k, RAD.get(k, 14), y, first]); first = False; await pg.wait_for_timeout(30); im = Image.open(io.BytesIO(await pg.screenshot(type='jpeg', quality=92))).convert('RGB'); ImageDraw.Draw(im).text((6, 4), str(v), fill=(255, 255, 0)); T.append(im)
        await b.close(); c = 8; R = (len(T) + c - 1) // c; S = Image.new('RGB', (c * W, R * H))
        for i, im in enumerate(T): S.paste(im, ((i % c) * W, (i // c) * H))
        S = S.resize((S.width * 2 // 3, S.height * 2 // 3)); S.save(OUT, quality=88); print('js>', OUT, S.size)
    s.shutdown()
asyncio.run(main())
