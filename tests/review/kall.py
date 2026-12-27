# kall.py OUTDIR KEY ... : every knot of these levels, shut and open, small. From kshot.py OUT.jpg "KEY,i[,dist[,turn]]" ... : a level's i-th knot, shut and open, from where one stands to shoot it
import asyncio, sys, os, io, http.server, threading, functools
from PIL import Image, ImageDraw
from playwright.async_api import async_playwright
OUT, Q_ = sys.argv[1], sys.argv[2:]; os.makedirs(OUT, exist_ok=True); DIST = os.environ.get('DIST', '/tmp/w33/dist'); W, H = 640, 400
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
src = open('/tmp/w33/rev.py').read(); ENTER = src[src.index('ENTER = """') + 11:src.index('""" % os.environ')] % os.environ.get('PERF', '0')
SHOT = """async([i,d,t,open])=>{const g=__dmh,D=g.descent,P=g.player,V=__THREE.Vector3,R=D.rule||D.raid,rr=g.render;for(const E of g.enemies)E.dead=E.remove=true;if(g.vm&&!g.vm.__h){g.vm.__h=1;Object.defineProperty(g.vm,"hidden",{get:()=>true,set(){}});}
 const L=R&&R.buds;if(!L||!L[i])return 'no knot '+(L?L.length:'');const K=L[i];if(K.o.when)K.o.when=()=>true;K.here=1;K.G.visible=true;if(open){K.T.st=0;K.k=1;}g.render=()=>{};for(let q=0;q<30;q++){P.health=P.maxHealth;__sim(1,{});if(open)K.T.st=0;}g.render=rr;K.place();const c=K.T.pos.clone(),f=K.front(d),a0=Math.atan2(f.x-c.x,f.z-c.z)||0,A=D.A();let to=f===K.T.pos?new V(A.c[0],0,A.c[1]-9e3).sub(c).setY(0).normalize():new V(Math.sin(a0),0,Math.cos(a0));to.applyAxisAngle(new V(0,1,0),t);const e=c.clone().addScaledVector(to,d),h=g.phys.raycastDown(new V(e.x,c.y+260,e.z),2600,true);
 P.pos.set(e.x,(h?h.point.y:c.y-90)+90,e.z);P.vel.set(0,0,0);P.updateCamera(0.016);const k=g.camera.position,dx=c.x-k.x,dy=c.y-k.y,dz=c.z-k.z;P.yaw=Math.atan2(-dx,-dz);P.pitch=Math.max(-0.7,Math.min(0.7,Math.atan2(dy,Math.hypot(dx,dz))));P.updateCamera(0.016);g.hud.bossIntro=null;g.hud.roundBanner=null;K.pose();g.render(0.016);return [L.length,Math.round(c.x-A.c[0]),Math.round(c.z-A.c[1]),K.s];}"""
async def main():
    s = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Q, directory=DIST)); threading.Thread(target=s.serve_forever, daemon=True).start(); T = []
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
        for key in Q_:
            T = []; pg = await b.new_page(viewport={'width': W, 'height': H}); pg.on('console', lambda q: print('[shader]', q.text[:600], flush=True) if 'Shader Error' in q.text or 'ERROR:' in q.text else None); pg.set_default_timeout(600000); pg.on('pageerror', lambda e: print('[pe]', str(e)[:300], flush=True))
            await pg.goto(f'http://127.0.0.1:{s.server_address[1]}/index.html?test'); await pg.wait_for_function('window.__dmh && window.__dmh.player && window.__levels', timeout=240000); await pg.add_style_tag(content='canvas:not(:first-of-type){visibility:hidden!important}')
            await pg.evaluate(ENTER, [key, '']); n = await pg.evaluate('(()=>{const D=__dmh.descent,R=D.rule||D.raid;return R&&R.buds?R.buds.length:0})()')
            for i in range(n):
                for o in (0, 1):
                    v = await pg.evaluate(SHOT, [i, float(os.environ.get('D', '640')), 0.35, o]); await pg.wait_for_timeout(40); im = Image.open(io.BytesIO(await pg.screenshot(type='jpeg', quality=90))).convert('RGB'); ImageDraw.Draw(im).text((6, 4), f'{key} {i} {v}', fill=(255, 255, 0)); T.append(im)
            await pg.close()
            if T:
                c = 2; R = (len(T) + c - 1) // c; S = Image.new('RGB', (c * W, R * H))
                for i, im in enumerate(T): S.paste(im, ((i % c) * W, (i // c) * H))
                S.save(f'{OUT}/{key}.jpg', quality=88); print(key, n, S.size, flush=True)
            else: print(key, 'no knots', flush=True)
        await b.close()
    s.shutdown()
asyncio.run(main())
