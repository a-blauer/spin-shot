# dots.py DIST KEY OUT.png : the same picture with all its dots and with fewer (post.js, bloom.s)
import asyncio, sys, http.server, threading, functools, base64
import numpy as np, cv2
from playwright.async_api import async_playwright
D, KEY, OUT = sys.argv[1:4]
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
async def main():
    s = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Q, directory=D)); threading.Thread(target=s.serve_forever, daemon=True).start()
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist']); pg = await b.new_page(viewport={'width': 1720, 'height': 720}); pg.set_default_timeout(900000); pg.on('pageerror', lambda e: print('[pe]', str(e)[:300])); pg.on('console', lambda m: print('[c]', m.text[:300]) if m.type in ('error', 'warning') and 'ERR_' not in m.text and '403' not in m.text else None)
        await pg.goto(f'http://127.0.0.1:{s.server_address[1]}/index.html?test'); await pg.wait_for_function('!!(window.__dmh && window.__dmh.player && window.__levels)', timeout=300000)
        r = await pg.evaluate("""async(key)=>{const M=__Meta;__metaOff();M.setCreated&&M.setCreated();const n=__levels().find(q=>q.key===key).n;for(let k=1;k<n;k++)M.clearLevel(k);M.setLevelPick(n);__beginRun();
          for(let q=0;q<900;q++){await new Promise(r=>setTimeout(r,100));const g=window.__dmh;if(q>12&&g&&g.descent&&g.descent.rule&&g.phase==='Round'&&g.descent.level&&g.descent.level.key===key)break;}await new Promise(r=>setTimeout(r,2500));const G=__dmh;window.__dmhHold=true;G.player.god=true;__sim(200,{});const c=G.renderer.domElement,o=[];for(let i=0;i<30;i++)G.render();
          for(const k of [1,0.94,0.83,0.68]){G.bloom.s=k;G.render();G.render();o.push(c.toDataURL('image/png'));}G.bloom.s=1;return [o,G.bloom.ao,G.bloom.w,G.bloom.h];}""", KEY); await b.close()
    s.shutdown(); I = [cv2.imdecode(np.frombuffer(base64.b64decode(x.split(',')[1]), np.uint8), 1) for x in r[0]]; print(I[0].shape, r[1:]); 
    for k, im in zip((1, 0.94, 0.83, 0.68), I): d = np.abs(im.astype(int) - I[0].astype(int)).mean(2); print(k, 'mean difference', round(d.mean(), 2), 'right edge', round(d[:, -6:].mean(), 2), 'top edge', round(d[:6].mean(), 2), 'sharpness', round(cv2.Laplacian(cv2.cvtColor(im, cv2.COLOR_BGR2GRAY), cv2.CV_64F).var(), 1))
    h, w = I[0].shape[:2]; cv2.imwrite(OUT, np.vstack([np.hstack([I[0], I[3]]), np.hstack([I[1], I[2]])])); y, x = int(h * 0.35), int(w * 0.4); crop = lambda im: cv2.resize(im[y:y + 260, x:x + 430], None, fx=2, fy=2, interpolation=cv2.INTER_NEAREST); cv2.imwrite(OUT.replace('.png', '_close.png'), np.vstack([np.hstack([crop(I[0]), crop(I[1])]), np.hstack([crop(I[2]), crop(I[3])])]))
asyncio.run(main())
