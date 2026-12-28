# spot.py KEY OUT.jpg name,name[@which]… : go up to a piece of a level by its name, as near as it takes to see it whole. env DIST W H COLS FAR (900) TOPZ
import asyncio, sys, json, os, io, http.server, threading, functools, math
from PIL import Image, ImageDraw
from playwright.async_api import async_playwright
KEY, OUT = sys.argv[1], sys.argv[2]; NM = sys.argv[3].split(','); N = 99; TW, TH = int(os.environ.get('W', 640)), int(os.environ.get('H', 400)); PRE = ''; TOPZ = os.environ.get('TOPZ')
src = open('/tmp/w33/rev.py').read(); ns = {'os': os}
i = src.index('ENTER = """'); j = src.index('SHAPES = """'); exec(src[i:j], ns); ENTER, LOOK = ns['ENTER'], ns['LOOK']
FIND = r"""([pts,names,FAR,TOP])=>{const g=__dmh,D=g.descent,A=D.A(),W=g.world,G=W.constructor.PRIM_GEOS,T=__THREE,V=T.Vector3,o=[],c=new V();for(const p of pts){const h=A.terrain?A.terrain.h(p[0],p[1]):0,q=g.phys.raycastDown(new V(A.c[0]+p[0],h+TOP,A.c[1]+p[1]),TOP+480,true);p[2]=q?q.point.y:h;}
for(const w of names){const [nm,num]=w.split('@');let best=null,n=0;for(const [k,all] of W.inst){const [id,gl,ch]=k.split('|').map(Number),geo=G[id];if(!geo||ch!==W.lxShown)continue;const s=geo.userData.shape||'';if(s.split('|')[0]!==nm&&s!==nm)continue;if(!geo.boundingBox)geo.computeBoundingBox();for(const q of all){const M=q.m||q;if(!M.elements)continue;const bb=geo.boundingBox.clone().applyMatrix4(M),c=bb.getCenter(new V()),z=bb.getSize(new V()),r=Math.max(z.x,z.y,z.z)/2,x=c.x-A.c[0],y=c.z-A.c[1];if(Math.abs(x)>A.hx*1.3||Math.abs(y)>A.hy*1.3)continue;n++;const dW=Math.min(FAR,Math.max(200,r*2.1));for(const p of pts){const dx=p[0]-x,dy=p[1]-y,d=Math.hypot(dx,dy),e=Math.abs(d-dW)/dW+Math.abs(c.y-p[2]-150)/3000+(num?Math.abs(n-Number(num))*9:0);if(best&&best[0]<=e)continue;best=[e,p[0],p[1],Math.atan2(-(x-p[0]),-(y-p[1])),Math.atan2(c.y-p[2]-150,d),Math.round(r),nm];}}}if(best)o.push(best);else o.push(null);}return o;}"""
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
async def main():
    s = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Q, directory=os.environ.get('DIST', '/tmp/w33/dist'))); threading.Thread(target=s.serve_forever, daemon=True).start()
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
        pg = await b.new_page(viewport={'width': TW, 'height': TH}); pg.set_default_timeout(600000); pg.on('pageerror', lambda e: print('[pe]', str(e)[:300], flush=True))
        await pg.goto(f'http://127.0.0.1:{s.server_address[1]}/index.html?test'); await pg.wait_for_function('window.__dmh && window.__dmh.player && window.__levels', timeout=240000); await pg.add_style_tag(content='canvas:not(:first-of-type){visibility:hidden!important} #hud,.hud,#mb{visibility:hidden!important}')
        r = await pg.evaluate(ENTER, [KEY, PRE]); L = await pg.evaluate(FIND, [r['pts'], NM, int(os.environ.get('FAR', '900')), int(TOPZ or 420)]); print(r['name'], [n for n, q in zip(NM, L) if not q] or ''); L = [q for q in L if q]; L = L[:N]; T = []
        if not L: await b.close(); s.shutdown(); return
        for q in L:
            await pg.evaluate(LOOK, [q[1], q[2], q[3], q[4], 0]); await pg.wait_for_timeout(60); im = Image.open(io.BytesIO(await pg.screenshot(type='jpeg', quality=90))).convert('RGB'); d = ImageDraw.Draw(im); d.rectangle((0, 0, 330, 16), fill=(0, 0, 0)); d.text((4, 2), f'{q[6]}  {q[5]}  at {int(q[1])},{int(q[2])},{q[3]:.2f},{q[4]:.2f}', fill=(255, 255, 0)); T.append(im)
        cols = min(int(os.environ.get('COLS', 4)), len(T)); S = Image.new('RGB', (TW * cols, TH * math.ceil(len(T) / cols)))
        for i, im in enumerate(T): S.paste(im, (i % cols * TW, i // cols * TH))
        S.save(OUT, quality=86); print(OUT, S.size); await b.close()
    s.shutdown()
asyncio.run(main())
