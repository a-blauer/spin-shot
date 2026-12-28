# decoy.py OUT.jpg : the straw gnome a dash leaves behind: round it, and as it springs up and tips over
import asyncio, io, sys, http.server, threading, functools
from PIL import Image
from playwright.async_api import async_playwright
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
async def main():
    s = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Q, directory='/tmp/w33/dist')); threading.Thread(target=s.serve_forever, daemon=True).start()
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
        pg = await b.new_page(viewport={'width': 560, 'height': 560}); pg.set_default_timeout(400000); pg.on('pageerror', lambda e: print('[pe]', str(e)[:300], flush=True))
        await pg.goto(f'http://127.0.0.1:{s.server_address[1]}/index.html?test'); await pg.wait_for_function('window.__dmh && window.__dmh.player && window.__levels', timeout=240000); await pg.add_style_tag(content='canvas:not(:first-of-type){visibility:hidden!important} #hud,.hud,#mb{visibility:hidden!important}')
        await pg.evaluate("""()=>{const g=__dmh,D=g.descent,P=g.player;window.__dmhHold=true;__metaOff();g.godMode=true;D.setLevel(1);D.enter(1);__sim(4);g.toSpawn=0;for(const E of g.enemies)E.remove=true;P.yaw=0.4;P.S.Decoy=1;P.onDashBuffs();window.__D0=P.decoyMesh.position.clone();}""")
        ims = []
        for t, ang, dist, h in ((0.04, 0, 330, 90), (0.1, 0, 330, 90), (0.2, 0, 330, 90), (1.0, 0, 300, 95), (1.0, 0.8, 300, 95), (1.0, 1.6, 300, 95), (1.0, 3.14, 300, 95), (1.0, -0.6, 170, 120), (2.12, 1.6, 330, 90), (2.24, 1.6, 330, 90)):
            await pg.evaluate("""([t,a,d,h])=>{const g=__dmh,P=g.player,V=__THREE.Vector3,m=P.decoyMesh;if(m){P.decoyT=g.time+2-t;P.tickBodyBuffs(0);}const C=g.camera,D0=window.__D0,y=0.4+Math.PI+a;if(g.vm&&!g.vm.__h){g.vm.__h=1;Object.defineProperty(g.vm,'hidden',{get:()=>true,set(){}});}const u=P.updateCamera;C.position.set(D0.x+Math.sin(y)*d,D0.y+h+20,D0.z+Math.cos(y)*d);C.lookAt(D0.x,D0.y+(d<200?115:85),D0.z);C.fov=45;C.updateProjectionMatrix();C.updateMatrixWorld();P.updateCamera=()=>{};g.render(0.016);g.render(0.016);P.updateCamera=u;return !!P.decoyMesh;}""", [t, ang, dist, h])
            await pg.wait_for_timeout(20); ims.append(Image.open(io.BytesIO(await pg.screenshot(type='png'))).convert('RGB'))
        S = Image.new('RGB', (560 * 5, 560 * 2)); [S.paste(im, ((i % 5) * 560, (i // 5) * 560)) for i, im in enumerate(ims)]; S.save(sys.argv[1], quality=88); await b.close()
    s.shutdown()
asyncio.run(main())
