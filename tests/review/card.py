# card.py DIST OUTDIR W H [SHOTS.json] NAME,NAME|all : the levels' pictures (public/ui/levels/<key>.webp and the large ones in public/ui/places/). Each is a place for the eye in the level (x, y, height over the ground, which way, up or down, how wide) and, where a boss belongs in it, what has to happen first. No gun, no signs
import asyncio, sys, io, os, re, json, http.server, threading, functools
from PIL import Image
from playwright.async_api import async_playwright
src = open('/tmp/w33/rev.py').read(); ENTER = eval(re.search(r'ENTER = (""".*?""" % os\.environ\.get\(\'PERF\', \'0\'\))', src, re.S).group(1))
D, OUT, W, H = sys.argv[1], sys.argv[2], int(sys.argv[3]), int(sys.argv[4]); SH = json.load(open(sys.argv[5])); KEYS = sys.argv[6]; os.makedirs(OUT, exist_ok=True)
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
LOOK = """async([c,js])=>{const g=__dmh,D=g.descent,P=g.player,A=D.A(),V=__THREE.Vector3,[x,y,up,yaw,pitch,fov]=c;if(g.vm&&!g.vm.__h){g.vm.__h=1;Object.defineProperty(g.vm,'hidden',{get:()=>true,set(){}});}
 const h=A.terrain?A.terrain.h(x,y):0;let py=h;const hit=g.phys.raycastDown(new V(A.c[0]+x,h+(c[6]||420),A.c[1]+y),1500,true);if(hit)py=hit.point.y;P.pos.set(A.c[0]+x,py+90,A.c[1]+y);P.vel.set(0,0,0);P.yaw=yaw;P.pitch=pitch;P.recoil&&(P.recoil=0);
 if(js)await (new (Object.getPrototypeOf(async()=>{}).constructor)('g','D','P','V','A',js))(g,D,P,V,A);P.yaw=yaw;P.pitch=pitch;P.updateCamera(0.016);const C=g.camera;C.position.set(A.c[0]+x,py+up,A.c[1]+y);if(fov){C.fov=fov;C.updateProjectionMatrix();}C.updateMatrixWorld();const u=P.updateCamera;P.updateCamera=()=>{};g.hud.bossIntro=null;g.hud.roundBanner=null;if(window.__UNI){const n=D.level.n;__UNI.surf.value.z=Math.min(0.6,0.1+0.5*Math.min(1,(n-1)/18));}
 await new Promise(r=>setTimeout(r,60));g.render(0.016);g.render(0.016);P.updateCamera=u;return [py,h];}"""
async def main():
    s = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Q, directory=D)); threading.Thread(target=s.serve_forever, daemon=True).start()
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
        pg = await b.new_page(viewport={'width': W, 'height': H}); pg.set_default_timeout(900000); pg.on('pageerror', lambda e: print('[pe]', str(e)[:200], flush=True))
        await pg.goto(f'http://127.0.0.1:{s.server_address[1]}/index.html?test'); await pg.wait_for_function('window.__dmh && window.__dmh.player && window.__levels', timeout=240000); await pg.add_style_tag(content='canvas:not(:first-of-type){visibility:hidden!important} #hud,.hud,#mb{visibility:hidden!important}')
        ks = list(SH) if KEYS == 'all' else KEYS.split(',')
        for key in ks:
            try:
                await pg.evaluate(ENTER, [key, '']); await pg.evaluate("()=>{const C=__dmh.camera;C.fov=70;C.updateProjectionMatrix();}")
                for i, q in enumerate(SH[key]):
                    v = await pg.evaluate(LOOK, [q['c'], q.get('js', '')]); await pg.wait_for_timeout(30); im = Image.open(io.BytesIO(await pg.screenshot(type='png'))).convert('RGB'); im.save(f'{OUT}/{key}_{i}.png'); print(key, i, [round(t) for t in v], flush=True)
            except Exception as e: print(key, 'FAIL', str(e)[:260], flush=True); await pg.reload(); await pg.wait_for_function('window.__dmh && window.__dmh.player && window.__levels', timeout=240000); await pg.add_style_tag(content='canvas:not(:first-of-type){visibility:hidden!important} #hud,.hud,#mb{visibility:hidden!important}')
        await b.close()
    s.shutdown()
asyncio.run(main())
