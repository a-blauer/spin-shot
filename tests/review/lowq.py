# lowq.py DIST OUTDIR KEY,KEY|all [LV=4] : each level at two places, on the best quality (left) and the lowest (right); and how many programs the change made anew (it should be none)
import asyncio, sys, io, os, re, http.server, threading, functools
from PIL import Image, ImageDraw
from playwright.async_api import async_playwright
src = open('/tmp/w33/rev.py').read(); ENTER = eval(re.search(r'ENTER = (""".*?""" % os\.environ\.get\(\'PERF\', \'0\'\))', src, re.S).group(1))
D, OUT, KEYS = sys.argv[1:4]; LV = int(sys.argv[4]) if len(sys.argv) > 4 else 4; os.makedirs(OUT, exist_ok=True); W, H = int(os.environ.get('W', 800)), int(os.environ.get('H', 420)); PV = int(os.environ.get('PV', 2))
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
async def main():
    s = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Q, directory=D)); threading.Thread(target=s.serve_forever, daemon=True).start()
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
        pg = await b.new_page(viewport={'width': W, 'height': H}); pg.set_default_timeout(900000); pg.on('pageerror', lambda e: print('[pe]', str(e)[:200], flush=True)); await pg.goto(f'http://127.0.0.1:{s.server_address[1]}/index.html?test'); await pg.wait_for_function('window.__dmh && window.__dmh.player && window.__levels', timeout=240000); await pg.add_style_tag(content='canvas:not(:first-of-type){visibility:hidden!important}')
        for k in (await pg.evaluate('__levels().map(q=>q.key)') if KEYS == 'all' else KEYS.split(',')):
            await pg.evaluate(ENTER, [k, '']); S = Image.new('RGB', (W * 2, H * PV)); d = ImageDraw.Draw(S)
            for v in range(PV):
                await pg.evaluate("""(v)=>{const g=__dmh,D=g.descent,P=g.player,V=__THREE.Vector3,A=D.A(),R=D.roster||{};g.godMode=true;let s=12345+v*77;const rnd=()=>{s=(s*16807)%2147483647;return s/2147483647;},mr=Math.random;Math.random=rnd;try{if(v){const q=D.spotRandom&&D.spotRandom();if(q){const T=A.terrain,h=g.phys.raycastDown(new V(q[0],(T?T.h(q[0]-A.c[0],q[1]-A.c[1]):0)+500,q[1]),2500,true);P.pos.set(q[0],(h?h.point.y:0)+92,q[1]);P.vel.set(0,0,0);const ex=(D.S().exit||[A.c[0],A.c[1]+9000]);P.yaw=Math.atan2(-(ex[0]-q[0]),-(ex[1]-q[1]))+(rnd()-0.5);}}
                  const f=P.forward();let n=0;for(const c of ['s','m','h'])for(const i of (R[c]||[]).slice(0,2))g.spawnEnemy(i,P.pos.clone().add(new V(f.x*(520+90*n)-f.z*((n%5)-2)*170,40,f.z*(520+90*n)+f.x*((n%5)-2)*170)),false,-1,1,1,0,false),n++;__sim(40,()=>({}));}finally{Math.random=mr;}P.updateCamera(0.0001);}""", v)
                pr = []
                for j, lv in enumerate([0, LV]):
                    pr.append(await pg.evaluate("(lv)=>{const g=__dmh;g.perfLv=lv;for(let i=0;i<4;i++)g.render();return __renderer.info.programs.length;}", lv)); S.paste(Image.open(io.BytesIO(await pg.screenshot(type='jpeg', quality=92))).convert('RGB'), (j * W, v * H))
                print(k, v, 'programs', pr, await pg.evaluate("()=>{const g=__dmh,P=g.player,A=g.descent.A();return [P.pos.x-A.c[0],P.pos.z-A.c[1],P.pos.y,P.yaw].map(v=>+v.toFixed(2));}"), flush=True)
            d.text((8, 6), k, fill=(255, 240, 90)); S.save(f'{OUT}/{k}.jpg', quality=88)
        await b.close()
    s.shutdown()
asyncio.run(main())
