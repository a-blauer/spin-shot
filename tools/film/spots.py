"""Where a stage can stand: the widest open places of a level. spots.py DIST KEY,KEY,... -> x, y, radius, height of the ground"""
import asyncio, sys, http.server, threading, functools, random
import numpy as np, cv2
from playwright.async_api import async_playwright
DIST, KEYS = sys.argv[1], sys.argv[2].split(','); PORT = random.randint(20000, 40000)
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
JS = """(key)=>{window.__dmhHold=true;__metaOff();const g=__dmh,D=g.descent;g.godMode=true;const L=__levels().find(q=>q.key===key);D.setLevel(L.n);D.enter(1);__sim(5,{});const A=D.A(),c=A.c,o=[],h=[];const nx=Math.round(2*A.hx/100),ny=Math.round(2*A.hy/100);for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){const x=c[0]-A.hx+50+i*100,y=c[1]-A.hy+50+j*100,q=g.cellOf(x,y);o.push(g.navFree(q[0],q[1])?1:0);h.push(Math.round(A.terrain?A.terrain.H(x,y):0));}return {n:L.n,name:L.name||key,p:[Math.round(g.player.pos.x-c[0]),Math.round(g.player.pos.z-c[1])],nx,ny,o,h,hx:A.hx,hy:A.hy};}"""
async def main():
    s = http.server.ThreadingHTTPServer(('127.0.0.1', PORT), functools.partial(Q, directory=DIST)); threading.Thread(target=s.serve_forever, daemon=True).start()
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
        pg = await b.new_page(viewport={'width': 160, 'height': 90}); pg.set_default_timeout(1200000)
        await pg.goto(f'http://127.0.0.1:{PORT}/index.html?test'); await pg.wait_for_function('!!(window.__dmh && window.__dmh.player && window.__levels)', timeout=240000)
        for k in KEYS:
            try: r = await pg.evaluate(JS, k)
            except Exception as e: print(k, 'failed', str(e)[:200]); continue
            a = np.array(r['o'], np.uint8).reshape(r['ny'], r['nx']); H = np.array(r['h']).reshape(r['ny'], r['nx']); d = cv2.distanceTransform(cv2.copyMakeBorder(a, 1, 1, 1, 1, cv2.BORDER_CONSTANT), cv2.DIST_L2, 5)[1:-1, 1:-1] * 100; q = d.copy(); out = []
            for _ in range(9):
                j, i = np.unravel_index(q.argmax(), q.shape); 
                if q[j, i] < 350: break
                out.append(f"({round(-r['hx'] + 50 + i * 100)},{round(-r['hy'] + 50 + j * 100)} r{int(q[j, i])} z{H[j, i]})"); yy, xx = np.ogrid[:q.shape[0], :q.shape[1]]; q[(yy - j) ** 2 + (xx - i) ** 2 < 14 ** 2] = 0
            print(r['n'], k, 'start', r['p'], 'half', round(r['hx']), round(r['hy']), ' '.join(out), flush=True)
        await b.close()
    s.shutdown()
asyncio.run(main())
