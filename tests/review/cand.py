# cand.py OUTDIR KEY,KEY,...|all : where a level's picture could be taken from: nine places along the way through it, the eye a little over a gnome's head, looking on. A sheet for each level, numbered; the places are written to OUTDIR/KEY.json
import asyncio, sys, io, os, re, math, json, http.server, threading, functools
import numpy as np
from PIL import Image, ImageDraw
from playwright.async_api import async_playwright
src = open('/tmp/w33/rev.py').read(); ENTER = eval(re.search(r'ENTER = (""".*?""" % os\.environ\.get\(\'PERF\', \'0\'\))', src, re.S).group(1))
OUT, KEYS = sys.argv[1], sys.argv[2]; os.makedirs(OUT, exist_ok=True); W, H = 512, 288
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
LOOK = """([x,y,yaw,pitch,up])=>{const g=__dmh,D=g.descent,P=g.player,A=D.A(),V=__THREE.Vector3;if(g.vm&&!g.vm.__h){g.vm.__h=1;Object.defineProperty(g.vm,'hidden',{get:()=>true,set(){}});}const h=A.terrain?A.terrain.h(x,y):0;let py=h;const hit=g.phys.raycastDown(new V(A.c[0]+x,h+420,A.c[1]+y),900,true);if(hit)py=hit.point.y;P.pos.set(A.c[0]+x,py+90,A.c[1]+y);P.vel.set(0,0,0);P.yaw=yaw;P.pitch=pitch;P.updateCamera(0.016);const C=g.camera;C.position.set(A.c[0]+x,py+up,A.c[1]+y);C.updateMatrixWorld();const u=P.updateCamera;P.updateCamera=()=>{};g.hud.bossIntro=null;g.hud.roundBanner=null;if(window.__UNI){const n=D.level.n;__UNI.surf.value.z=Math.min(0.6,0.1+0.5*Math.min(1,(n-1)/18));}g.render(0.016);P.updateCamera=u;return 1;}"""
async def main():
    s = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Q, directory=os.environ.get('DIST', '/tmp/w33/dist'))); threading.Thread(target=s.serve_forever, daemon=True).start()
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
        pg = await b.new_page(viewport={'width': W, 'height': H}); pg.set_default_timeout(900000)
        await pg.goto(f'http://127.0.0.1:{s.server_address[1]}/index.html?test'); await pg.wait_for_function('window.__dmh && window.__dmh.player && window.__levels', timeout=240000); await pg.add_style_tag(content='canvas:not(:first-of-type){visibility:hidden!important} #hud,.hud,#mb{visibility:hidden!important}')
        ks = await pg.evaluate('__levels().map(q=>q.key)') if KEYS == 'all' else KEYS.split(',')
        for key in ks:
            if os.path.exists(f'{OUT}/{key}.jpg'): continue
            try: r = await pg.evaluate(ENTER, [key, ''])
            except Exception as e: print(key, 'FAIL', str(e)[:200], flush=True); await pg.reload(); await pg.wait_for_function('window.__dmh && window.__dmh.player && window.__levels', timeout=240000); continue
            pts = np.array(r['pts'], float) if r['pts'] else np.array([r['st']], float); lo, hi = pts[:, 1].min(), pts[:, 1].max(); C = []; tall = hi - lo > 9000
            for i in range(9):
                u = (i + 0.3) / 9.3; y = lo + (hi - lo) * u; near = pts[np.abs(pts[:, 1] - y) < 500]; near = near if len(near) else pts; x = near[np.argmin(np.abs(near[:, 0] - np.median(near[:, 0]) - (240 if i % 2 else -240)))][0]; C.append([x, y, math.pi, -0.05, [250, 420, 330][i % 3]])
            S = Image.new('RGB', (W * 3, H * 3))
            for i, c in enumerate(C):
                await pg.evaluate(LOOK, c); await pg.wait_for_timeout(20); im = Image.open(io.BytesIO(await pg.screenshot(type='jpeg', quality=88))).convert('RGB'); ImageDraw.Draw(im).text((6, 4), f'{i} {c[0]:.0f},{c[1]:.0f}', fill=(255, 255, 0)); S.paste(im, ((i % 3) * W, (i // 3) * H))
            S.save(f'{OUT}/{key}.jpg', quality=84); json.dump(C, open(f'{OUT}/{key}.json', 'w')); print(key, 'ok', flush=True)
        await b.close()
    s.shutdown()
asyncio.run(main())
