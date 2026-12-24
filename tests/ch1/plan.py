# how much room there is: plan.py DIST KEY OUT.png : the walking grid from above, coloured by the distance to the nearest thing in the way
# black shut, dark red under 1.5 m, orange under 2.5, yellow under 4, green under 7, pale over that. Prints how the open ground divides
import asyncio, sys, json, http.server, threading, functools, random
import numpy as np, cv2
from playwright.async_api import async_playwright
DIST, KEYS, OUT = sys.argv[1], sys.argv[2].split(','), sys.argv[3]; PORT = random.randint(20000, 40000)
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
JS = """(key)=>{window.__dmhHold=true;__metaOff();const g=__dmh,D=g.descent;g.godMode=true;const L=__levels().find(q=>q.key===key);D.setLevel(L.n);D.enter(1);__sim(5,{});const A=D.A(),c=A.c,o=[],R=D.rule;const nx=Math.round(2*A.hx/100),ny=Math.round(2*A.hy/100);for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){const q=g.cellOf(c[0]-A.hx+50+i*100,c[1]-A.hy+50+j*100);o.push(g.navFree(q[0],q[1])?1:0);}return {nx,ny,o,hx:A.hx,hy:A.hy};}"""
async def main():
    s = http.server.ThreadingHTTPServer(('127.0.0.1', PORT), functools.partial(Q, directory=DIST)); threading.Thread(target=s.serve_forever, daemon=True).start(); ims = []
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
        pg = await b.new_page(viewport={'width': 160, 'height': 90}); pg.set_default_timeout(1200000)
        await pg.goto(f'http://127.0.0.1:{PORT}/index.html?test'); await pg.wait_for_function('window.__dmh && window.__dmh.player', timeout=240000)
        for k in KEYS:
            r = await pg.evaluate(JS, k); a = np.array(r['o'], np.uint8).reshape(r['ny'], r['nx']); d = cv2.distanceTransform(cv2.copyMakeBorder(a, 1, 1, 1, 1, cv2.BORDER_CONSTANT), cv2.DIST_L2, 5)[1:-1, 1:-1] * 100
            im = np.zeros((*a.shape, 3), np.uint8)
            for lo, hi, col in [(0.1, 150, (40, 40, 170)), (150, 250, (40, 130, 240)), (250, 400, (60, 220, 240)), (400, 700, (90, 200, 110)), (700, 1e9, (220, 235, 220))]: im[(d >= lo) & (d < hi)] = col
            n = a.sum(); print(k, 'open cells', int(n), 'under 1.5m %.0f%%' % (100 * ((d < 150) & (a > 0)).sum() / n), 'under 2.5m %.0f%%' % (100 * ((d < 250) & (a > 0)).sum() / n), 'over 4m %.0f%%' % (100 * (d >= 400).sum() / n), 'over 7m %.0f%%' % (100 * (d >= 700).sum() / n))
            S = 7; im = cv2.resize(im[::-1], None, fx=S, fy=S, interpolation=cv2.INTER_NEAREST)
            for j in range(0, r['ny'], 10): cv2.putText(im, str(round(-r['hy'] + j * 100)), (2, (r['ny'] - j) * S), 0, 0.42, (255, 255, 255), 1)
            for i in range(0, r['nx'], 10): cv2.putText(im, str(round(-r['hx'] + i * 100)), (i * S, 10), 0, 0.36, (255, 255, 255), 1)
            ims.append(im)
        await b.close()
    s.shutdown(); H = max(i.shape[0] for i in ims); cv2.imwrite(OUT, np.hstack([cv2.copyMakeBorder(i, 0, H - i.shape[0], 0, 16, cv2.BORDER_CONSTANT, value=(90, 60, 60)) for i in ims]))
asyncio.run(main())
