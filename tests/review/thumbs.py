# thumbs.py: the same hold with other thumbs. thumbs.py DIST OUT.jpg "GUN@T" "a,b,c;a,b,c;..." (- : as it is)
# grips.py DIST OUT.jpg "GUN@T,GUN@T"|all [T] : how the loading hand holds what it brings, close up: from your eye, from the left, from the front, from above. env CW (width of one picture)
import asyncio, sys, io, os, re, json, http.server, threading, functools
from PIL import Image, ImageDraw
from playwright.async_api import async_playwright
sys.argv += [''] * 2; D, OUT, G, T0 = sys.argv[1], sys.argv[2], sys.argv[3], 0.42; CW = int(os.environ.get('CW', 300)); src = open('/tmp/w33/reload.py').read(); ns = {}
for k in ('PREP', 'SET', 'STEP'): exec(re.search(r'^' + k + r' = """.*?"""', src, re.M | re.S).group(0), ns)
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
VIEW = """(i)=>{const V=__dmh.vm,H=V.LD;if(!H||!H.shown)return null;const h=H.arm.hand.g;h.updateWorldMatrix(true,false);const p=h.getWorldPosition(h.position.clone()),d=9;const e=[[0,0,0,24],[p.x-d,p.y+1.5,p.z+1,48],[p.x-2.5,p.y+1.5,p.z-d,48],[p.x-1,p.y+d,p.z+2,48]][i];window.__eye=[e[0],e[1],e[2],p.x,p.y,p.z,e[3]];window.__rn(0.016);window.__eye=null;return 1;}"""
async def main():
    s = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Q, directory=D)); threading.Thread(target=s.serve_forever, daemon=True).start()
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
        pg = await b.new_page(viewport={'width': 420, 'height': 360}); pg.set_default_timeout(900000); pg.on('pageerror', lambda e: "reading 'def'" in str(e) or print('[pe]', str(e)[:300], flush=True))
        await pg.goto(f'http://127.0.0.1:{s.server_address[1]}/index.html?test'); await pg.wait_for_function('window.__dmh && window.__dmh.player && window.__levels', timeout=240000); await pg.evaluate(ns['PREP'])
        THS = sys.argv[4].split(';'); names = await pg.evaluate("__DATA.weapons.map((w)=>[w.name,w.out||w.legend||w.legendOf?1:0])"); L = [(n, T0) for n, o in names if not o] if G == 'all' else [(q.split('@') + [T0])[:2] for q in G.split(',')]; rows = []
        g, t = sys.argv[3].split('@'); i = [n for n, _ in names].index(g); await pg.evaluate(ns['SET'], [i, 0]); q = await pg.evaluate(ns['STEP'], [float(t)])
        print(await pg.evaluate("()=>{const K=__dmh.vm.RL.plan.keys;window.__ks=K.map(k=>k.a.slice());return K.filter(k=>k.t>0.3&&k.t<0.6).map(k=>[k.t,k.a.map(v=>+v.toFixed(2)).join(' ')]);}"))
        for th in THS:
            await pg.evaluate("(th)=>{const V=__dmh.vm,K=V.RL.plan.keys;K.forEach((k,i)=>{k.a=window.__ks[i].slice();if(th!=='-'&&k.t>0.3&&k.t<0.56)th.split(',').forEach((v,j)=>{if(v!=='')k.a[9+j]=+v;});});}", th); await pg.evaluate("()=>{const V=__dmh.vm;V.support.visible=true;V.loadTick(0,{reloading:1});V.RL.sunk=0;V.LD.drop=0;V.support.visible=true;V.loadTick(0,{reloading:1});}"); ims = []
            for k in range(4):
                if not await pg.evaluate(VIEW, k): break
                await pg.wait_for_timeout(12); im = Image.open(io.BytesIO(await pg.screenshot(type='jpeg', quality=90))).convert('RGB').resize((CW, int(CW * 360 / 420)), Image.LANCZOS); ImageDraw.Draw(im).text((5, 3), th if k == 0 else '', fill=(255, 235, 130)); ims.append(im)
            if ims: rows.append(ims)
        if rows:
            two = 2 if len(rows) > 5 else 1; h = rows[0][0].height; R = Image.new('RGB', (two * (4 * (CW + 3) + 8), -(-len(rows) // two) * (h + 3)))
            for j, ims in enumerate(rows):
                for k, im in enumerate(ims): R.paste(im, ((j % two) * (4 * (CW + 3) + 8) + k * (CW + 3), (j // two) * (h + 3)))
            R.save(OUT, quality=87)
        await b.close()
    s.shutdown()
asyncio.run(main())
