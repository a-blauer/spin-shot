# lodpop.py OUT.jpg DIST... : what one sees when a townsman goes over to the next step of detail: from just where it happens, drawn with the step before and the step after, as big as on a 1330-high screen. Prints how much of him changes
import asyncio, sys, io, http.server, threading, functools
import numpy as np
from PIL import Image, ImageDraw
from playwright.async_api import async_playwright
OUT, DS = sys.argv[1], sys.argv[2:]; W, H = 1100, 1320
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
PREP = """()=>{window.__dmhHold=true;const g=__dmh,P=g.player;g.godMode=true;__metaOff();__sim(10);g.villageRT.enter();__sim(60);if(g.vm)Object.defineProperty(g.vm,'hidden',{get:()=>true,set(){}});const VR=g.villageRT;window.VR=VR;
 const L=(VR.people||[]).filter(p=>p.root).map((p,i)=>{let t=0;const S=new Set();p.root.traverse(o=>{if(o.geometry&&o.geometry.userData.lod){t+=o.geometry.userData.lod[0][2]/3;for(const q of o.geometry.userData.lod)S.add(q[0]);}});return [i,p.key,t,[...S].sort((a,b)=>a-b)];});return L;}"""
SHOT = """async([i,d,j])=>{const g=__dmh,P=g.player,V=__THREE.Vector3,p=VR.people[i],r=p.root;const c=r.getWorldPosition(new V()),a=r.rotation.y+0.35;if(r.__a===undefined)r.__a=a;const yw=r.__a;const e=new V(c.x+Math.sin(yw)*d,c.y+95,c.z+Math.cos(yw)*d);
 r.traverse(o=>{if(o.geometry&&o.geometry.userData.lod&&!o.__f){o.__f=1;}if(o.geometry&&o.geometry.userData.lod){o.onBeforeRender=function(R,S,cam,geo){const L=geo.userData.lod;let k=0;for(let q=0;q<L.length;q++)if(L[q][0]<=j)k=q;geo.setDrawRange(L[k][1],L[k][2]);};}});
 P.pos.set(e.x,e.y-60,e.z);P.vel.set(0,0,0);const dx=c.x-e.x,dz=c.z-e.z,dy=c.y+80-e.y;P.yaw=Math.atan2(-dx,-dz);P.pitch=Math.atan2(dy,Math.hypot(dx,dz));P.updateCamera(0.016);const C=g.camera;C.position.copy(e);C.updateMatrixWorld();const u=P.updateCamera;P.updateCamera=()=>{};g.render(0);P.updateCamera=u;return Math.hypot(dx,dz);}"""
async def main():
    rows = []
    async with async_playwright() as p:
        for D in DS:
            s = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Q, directory=D)); threading.Thread(target=s.serve_forever, daemon=True).start()
            b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
            pg = await b.new_page(viewport={'width': W, 'height': H}); pg.set_default_timeout(600000); pg.on('pageerror', lambda e: print('[pe]', str(e)[:300], flush=True)); pg.on('console', lambda q: print('[shader]', q.text[:600], flush=True) if 'Shader Error' in q.text or 'ERROR:' in q.text else None)
            await pg.goto(f'http://127.0.0.1:{s.server_address[1]}/index.html?test'); await pg.wait_for_function('window.__dmh && window.__dmh.player', timeout=240000); await pg.add_style_tag(content='canvas:not(:first-of-type){visibility:hidden!important} #hud,.hud,#mb{visibility:hidden!important}')
            L = await pg.evaluate(PREP); print(D, [(q[0], q[1], round(q[2])) for q in L][:26], flush=True); pick = [q for q in L if q[1] == 'folk'][0]; steps = [d for d in pick[3] if d > 0]; ims = []
            for k, d in enumerate(steps[:4]):
                A = []
                for j in (steps[k - 1] if k else 0, d):
                    await pg.evaluate(SHOT, [pick[0], d, j]); await pg.wait_for_timeout(30); A.append(Image.open(io.BytesIO(await pg.screenshot(type='png'))).convert('RGB'))
                r = min(H // 2, int(118 / (d * 0.00106))); box = (W // 2 - r, H // 2 - r, W // 2 + r, H // 2 + r); a, c = [x.crop(box) for x in A]; df = np.abs(np.asarray(a, np.int16) - np.asarray(c, np.int16)).max(2); print(f'  at {d}: {100 * (df > 24).mean():.2f}% of the dots change by more than a tenth, {100 * (df > 60).mean():.2f}% by more than a quarter; he is {int(160 / (d * 0.00106))} dots tall', flush=True)
                for x in (a, c): ims.append(x.resize((420, 420), Image.LANCZOS if r > 210 else Image.NEAREST))
            rows.append(ims); await b.close(); s.shutdown()
    c = max(len(r) for r in rows); S = Image.new('RGB', (c * 424, len(rows) * 424))
    for j, r in enumerate(rows):
        for i, im in enumerate(r): S.paste(im, (i * 424, j * 424))
    S.save(OUT, quality=90); print(S.size)
asyncio.run(main())
