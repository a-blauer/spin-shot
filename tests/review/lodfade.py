# lodfade.py OUT.jpg DIST : a townsman while he goes over from one step of detail to the next, a tenth of a second at a time (the clock is held)
import asyncio, sys, io, http.server, threading, functools
import numpy as np
from PIL import Image
from playwright.async_api import async_playwright
OUT, D = sys.argv[1], sys.argv[2]; W, H = 1100, 1320
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
src = open('/tmp/w33/lodpop.py').read(); PREP = src[src.index('PREP = """') + 10:src.index('"""\nSHOT')]
SHOT = """async([i,d,ms])=>{const g=__dmh,P=g.player,V=__THREE.Vector3,p=VR.people[i],r=p.root;window.__CLK=(window.__CLK||performance.now())+ms;performance.now=()=>window.__CLK;const c=r.getWorldPosition(new V());if(r.__a===undefined)r.__a=r.rotation.y+0.35;const e=new V(c.x+Math.sin(r.__a)*d,c.y+95,c.z+Math.cos(r.__a)*d);P.pos.set(e.x,e.y-60,e.z);P.vel.set(0,0,0);const dx=c.x-e.x,dz=c.z-e.z,dy=c.y+80-e.y;P.yaw=Math.atan2(-dx,-dz);P.pitch=Math.atan2(dy,Math.hypot(dx,dz));P.updateCamera(0.016);const C=g.camera;C.position.copy(e);C.updateMatrixWorld();const u=P.updateCamera;P.updateCamera=()=>{};g.render(0);P.updateCamera=u;let s='';r.traverse(o=>{if(o._lo)s+=[o._lo.now,o._lo.was,o._lo.f.toFixed(2),o.material.uniforms.uFade?'f':'-',o._twin?(o._twin.visible?'T':'t'):'.'].join('/')+' ';});return s.slice(0,120);}"""
async def main():
    s = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Q, directory=D)); threading.Thread(target=s.serve_forever, daemon=True).start()
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
        pg = await b.new_page(viewport={'width': W, 'height': H}); pg.set_default_timeout(600000); pg.on('pageerror', lambda e: print('[pe]', str(e)[:300], flush=True)); pg.on('console', lambda q: print('[shader]', q.text[:900], flush=True) if 'Shader Error' in q.text or 'ERROR:' in q.text else None)
        await pg.goto(f'http://127.0.0.1:{s.server_address[1]}/index.html?test'); await pg.wait_for_function('window.__dmh && window.__dmh.player', timeout=240000); await pg.add_style_tag(content='canvas:not(:first-of-type){visibility:hidden!important} #hud,.hud,#mb{visibility:hidden!important}')
        L = await pg.evaluate(PREP); k = [q for q in L if q[1] == 'folk'][0][0]; ims = []; r = 230
        for d, ms in ((472, 16), (472, 16), (484, 16), (484, 90), (484, 90), (484, 90), (484, 90), (484, 90), (430, 16), (430, 120), (430, 120), (430, 120)):
            v = await pg.evaluate(SHOT, [k, d, ms]); print(d, ms, v, flush=True); await pg.wait_for_timeout(30); ims.append(Image.open(io.BytesIO(await pg.screenshot(type='png'))).convert('RGB').crop((W // 2 - r, H // 2 - r, W // 2 + r, H // 2 + r)))
        await b.close()
    S = Image.new('RGB', (6 * 464, 2 * 464)); [S.paste(im, ((i % 6) * 464, (i // 6) * 464)) for i, im in enumerate(ims)]; S.save(OUT, quality=90); s.shutdown()
asyncio.run(main())
