# sheet.py OUT DIST... : every one of the older enemies as the game draws it (near and far, walking, striking, hit, dead), each DIST laid beside the others; where they differ
import asyncio, sys, os, json, base64, http.server, threading, functools, cv2, numpy as np
from playwright.async_api import async_playwright
OUT, DS = sys.argv[1], sys.argv[2:]
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
JS = '''async([part,far])=>{if(!window.__names){window.__names=[];for(const s of SETS){await __loadFolk(s);window.__names.push(...Object.keys((await (await fetch('folk_'+s+'.json')).json()).creatures));}}const L=window.__names;const S=[{windup:0},{walk:1,phase:1.1},{windup:1,wound:0.8},{lunge:0.9,phase:2},{hurt:0.8},{dead:0.9}];const Q=[];for(const n of L.slice(part*12,part*12+12)){for(let k=0;k<6;k++){const s=S[k];Q.push(Object.assign({name:n,yaw:[0.5,-0.9,2.4,0.2,3.6,0.8][k],strain:k,label:n},s,far?{dist:[2200,2200,4800,4800,11000,11000][k]}:{}));}}if(!Q.length)return null;__seed(5);return __bodySheet(Q,12,150,150);}'''.replace('SETS', json.dumps([f[5:-5] for f in sorted(os.listdir(DS[0])) if f.startswith('folk_')]))
async def shots(D):
    s = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(H, directory=D)); threading.Thread(target=s.serve_forever, daemon=True).start(); R = []
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist']); pg = await b.new_page(viewport={'width': 640, 'height': 268}); pg.set_default_timeout(400000); pg.on('pageerror', lambda e: print('[pe]', str(e)[:300])); pg.on('console', lambda m: print('[c]', m.text[:260]) if m.type in ('error', 'warning') and 'net::' not in m.text and 'GPU stall' not in m.text else None)
        await pg.add_init_script("(()=>{let a=4711;window.__seed=(n)=>{a=(n*2654435761)|0;};Math.random=()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};})()")
        await pg.goto(f'http://127.0.0.1:{s.server_address[1]}/index.html?test'); await pg.wait_for_function('!!(window.__dmh && window.__dmh.player && window.__levels)', timeout=240000)
        for far in (0, 1):
            k = 0
            while True:
                u = await pg.evaluate(JS, [k, far])
                if not u: break
                R.append(cv2.imdecode(np.frombuffer(base64.b64decode(u.split(',')[1]), np.uint8), 1)); k += 1
        await b.close()
    s.shutdown(); return R
async def main():
    A = [await shots(d) for d in DS]
    for i in range(len(A[0])):
        row = [q[i] for q in A]
        if len(row) > 1: d = np.abs(row[0].astype(int) - row[1].astype(int)).max(2); print(i, 'max', d.max(), 'over 24: %.5f' % (d > 24).mean(), 'mean %.3f' % d.mean()); row.append(np.clip(cv2.merge([d * 4] * 3), 0, 255).astype(np.uint8))
        cv2.imwrite(OUT.replace('.jpg', '_%d.jpg' % i), np.vstack(row), [1, 88])
asyncio.run(main())
