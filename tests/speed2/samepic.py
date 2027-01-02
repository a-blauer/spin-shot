# samepic.py DISTA DISTB OUT.jpg "key:x,y,yaw,pitch;..." : the same place in two builds, and where they differ (a clock that stands still, the same chances)
import asyncio, sys, http.server, threading, functools, base64
import numpy as np, cv2
from playwright.async_api import async_playwright
A, B, OUT, SPOTS = sys.argv[1:5]
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
INIT = "(()=>{let a=4711;window.__seed=(n)=>{a=(n*2654435761)|0;};Math.random=()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};const pn=performance.now.bind(performance);window.__fz=null;performance.now=()=>window.__fz!==null?window.__fz:pn();})()"
async def shots(p, D):
    s = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Q, directory=D)); threading.Thread(target=s.serve_forever, daemon=True).start(); out = []
    b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
    for sp in SPOTS.split(';'):
        key, c = sp.split(':'); pg = await b.new_page(viewport={'width': 1000, 'height': 500}); pg.set_default_timeout(900000); pg.on('pageerror', lambda e: print('[pe]', str(e)[:300])); pg.on('console', lambda m: print('[c]', m.text[:300]) if m.type == 'error' and 'ERR_' not in m.text and '403' not in m.text else None)
        await pg.add_init_script(INIT); await pg.goto(f'http://127.0.0.1:{s.server_address[1]}/index.html?test'); await pg.wait_for_function('!!(window.__dmh && window.__dmh.player && window.__levels)', timeout=300000)
        r = await pg.evaluate("""async([key,c])=>{const M=__Meta;__metaOff();M.setCreated&&M.setCreated();const n=__levels().find(q=>q.key===key).n;for(let k=1;k<n;k++)M.clearLevel(k);window.__dmhHold=true;const G=__dmh,D=G.descent;G.godMode=true;G.player.god=true;const rd=G.render.bind(G);G.render=()=>{};__seed(5);D.setLevel(n);D.enter(1);__sim(3,{});await new Promise(r=>setTimeout(r,4000));__seed(7);__sim(90,{});for(const E of G.enemies.slice()){E.dead=true;E.remove=true;}__sim(2,{});const R=D.rule,[x,y,a,pt]=c.split(',').map(Number),P=G.player,w=R.w(x,y,0);P.pos.set(w.x,(R.floorAt?R.floorAt(x,y):0)+92,w.z);P.vel.set(0,0,0);P.yaw=a;P.pitch=pt||0;P.updateCamera(0.016);window.__fz=1e7;const cv=G.renderer.domElement;for(let i=0;i<40;i++){window.__fz+=50;rd();}window.__fz=1e7+50*40;rd();return cv.toDataURL('image/png');}""", [key, c]); await pg.close(); out.append(cv2.imdecode(np.frombuffer(base64.b64decode(r.split(',')[1]), np.uint8), 1))
    await b.close(); s.shutdown(); return out
async def main():
    async with async_playwright() as p: a = await shots(p, A); b = await shots(p, B)
    rows = []
    for sp, x, y in zip(SPOTS.split(';'), a, b): d = np.abs(x.astype(int) - y.astype(int)).max(2); print(sp, 'mean difference %.3f' % d.mean(), 'dots that differ by more than 12: %.3f%%' % ((d > 12).mean() * 100)); rows.append(np.hstack([x, y, cv2.applyColorMap(np.clip(d * 6, 0, 255).astype(np.uint8), cv2.COLORMAP_INFERNO)]))
    cv2.imwrite(OUT, np.vstack(rows), [1, 88])
asyncio.run(main())
