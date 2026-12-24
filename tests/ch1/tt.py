# stills of a new place by its key: tt.py OUT KEY steps.json ; L(x, y, dz, tx, ty, tdz) is above the ground
import asyncio, sys, json, os, http.server, threading, functools, random
from playwright.async_api import async_playwright
OUT, KEY, STEPS = sys.argv[1], sys.argv[2], json.loads(open(sys.argv[3]).read()); PORT = random.randint(20000, 40000)
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
async def main():
    s = http.server.ThreadingHTTPServer(('127.0.0.1', PORT), functools.partial(Q, directory=os.environ.get('DIST', '/tmp/fldist'))); threading.Thread(target=s.serve_forever, daemon=True).start()
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
        pg = await b.new_page(viewport={'width': int(os.environ.get('W', '960')), 'height': int(os.environ.get('H', '540'))}); pg.set_default_timeout(600000)
        pg.on('pageerror', lambda e: print('[pageerror]', e, (e.stack or '')[:700], flush=True)); pg.on('console', lambda m: print('[err]', m.text[:900], flush=True) if m.type in ('error', 'warning') and '404' not in m.text and 'ERR_' not in m.text and 'GL Driver' not in m.text and 'GPU stall' not in m.text else None)
        await pg.goto(f'http://127.0.0.1:{PORT}/index.html?test'); await pg.wait_for_function('window.__dmh && window.__dmh.player', timeout=int(os.environ.get('LT','60000')))
        await pg.add_style_tag(content='canvas:not(:first-of-type){visibility:hidden!important}' if os.environ.get('HUD') != '1' else 'body{margin:0}')
        r = await pg.evaluate("""(key)=>{window.__dmhHold=true;__metaOff();const g=__dmh,D=g.descent;g.godMode=true;const L=__levels().find(q=>q.key===key);if(!L)return 'no such level';D.setLevel(L.n);D.enter(1);g.tip=()=>{};
          window.S=(n)=>{g.hud.bossIntro=null;g.hud.roundBanner=null;__sim(n,{});g.hud.bossIntro=null;}; window.F=(sec)=>{for(let k=0;k<sec*60;k+=30)__sim(30,{});g.hud.bossIntro=null;g.hud.roundBanner=null;};
          const A=D.A(),c=A.c,V=__THREE.Vector3;window.W=(x,y,dz=0)=>new V(c[0]+x,(A.terrain?A.terrain.h(x,y):0)+dz,c[1]+y);window.NOE=()=>{g.pickSpawn=()=>null;g.toSpawn=1e6;for(const E of g.enemies)E.dead=E.remove=true;};
          window.L=(x,y,dz,tx,ty,tdz=60)=>{const P=g.player,a=W(x,y,dz),t=W(tx,ty,tdz);P.pos.copy(a);P.vel.set(0,0,0);const dx=t.x-a.x,dy=t.y-a.y-60,dz2=t.z-a.z;P.yaw=Math.atan2(-dx,-dz2);P.pitch=Math.atan2(dy,Math.hypot(dx,dz2));P.updateCamera(0.016);window.__hold=[P.pos.clone(),P.yaw,P.pitch];};
          window.K=()=>{const P=g.player,h=window.__hold;if(h){P.pos.copy(h[0]);P.yaw=h[1];P.pitch=h[2];P.vel.set(0,0,0);P.updateCamera(0.016);}};
          // the camera alone, far and high
          window.VM=(on)=>{if(g.vm&&g.vm.root)g.vm.root.visible=on;}; return L.n+' '+L.name; }""", KEY); print(r, flush=True)
        i = 0
        for js in STEPS:
            still = not js.startswith('~'); js = js.lstrip('~')
            try: r = await pg.evaluate('async()=>{const g=__dmh,P=g.player,D=g.descent,R=D.raid||D.rule,A=D.A();' + js + (';if(window.K)K();}' if 'return' not in js else '}'))
            except Exception as e: print('FAIL', js[:80], str(e)[:600], flush=True); continue
            if r is not None: print(i, json.dumps(r)[:1800], flush=True)
            if still: await pg.evaluate('()=>{K&&K()}'); await pg.wait_for_timeout(400); await pg.screenshot(path=f'{OUT}{i}.jpg', type='jpeg', quality=88); i += 1
        await b.close()
    s.shutdown()
asyncio.run(main())
