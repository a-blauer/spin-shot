# stills and a run of a level's rule: rule.py OUT lv 'json list of steps' ; a step is js (g, P, D, R in scope, async) run then a still, or "~js" for no still
import asyncio, sys, json, os, http.server, threading, functools, random
from playwright.async_api import async_playwright
OUT, LV, STEPS = sys.argv[1], int(sys.argv[2]), json.loads(sys.argv[3] if not sys.argv[3].startswith('@') else open(sys.argv[3][1:]).read()); PORT = random.randint(20000, 40000)
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
async def main():
    s = http.server.ThreadingHTTPServer(('127.0.0.1', PORT), functools.partial(Q, directory='/tmp/fldist')); threading.Thread(target=s.serve_forever, daemon=True).start()
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
        pg = await b.new_page(viewport={'width': int(os.environ.get('W', '960')), 'height': int(os.environ.get('H', '540'))})
        pg.on('pageerror', lambda e: print('[pageerror]', e, (e.stack or '')[:500])); pg.on('console', lambda m: print('[err]', m.text[:700]) if m.type == 'error' and '404' not in m.text and 'ERR_' not in m.text else None)
        await pg.goto(f'http://127.0.0.1:{PORT}/index.html?test'); await pg.wait_for_function('window.__dmh && window.__dmh.player', timeout=240000)
        await pg.evaluate("""(lv)=>{window.__dmhHold=true;__metaOff();const g=__dmh,D=g.descent;g.godMode=true;D.setLevel(lv);D.enter(1);g.tip=()=>{};
          window.S=(n)=>{g.hud.bossIntro=null;g.hud.roundBanner=null;__sim(n,{});g.hud.bossIntro=null;}; window.F=(sec)=>{for(let k=0;k<sec*60;k+=30)__sim(30,{});g.hud.bossIntro=null;g.hud.roundBanner=null;};
          // stand at (x, y) of the level's own frame, z up, looking at (tx, ty, tz)
          window.L=(x,y,z,tx,ty,tz=60)=>{const R=D.raid||D.rule,P=g.player,a=R?R.w(x,y,z):null;P.pos.copy(a);P.vel.set(0,0,0);const t=R.w(tx,ty,tz),dx=t.x-a.x,dy=t.y-a.y-60,dz=t.z-a.z;P.yaw=Math.atan2(-dx,-dz);P.pitch=Math.atan2(dy,Math.hypot(dx,dz));P.updateCamera(0.016);window.__hold=[P.pos.clone(),P.yaw,P.pitch];};
          window.K=()=>{const P=g.player,h=window.__hold;if(h){P.pos.copy(h[0]);P.yaw=h[1];P.pitch=h[2];P.vel.set(0,0,0);P.updateCamera(0.016);}};
        }""", LV)
        i = 0
        for js in STEPS:
            still = not js.startswith('~'); js = js.lstrip('~')
            r = await pg.evaluate('async()=>{const g=__dmh,P=g.player,D=g.descent,R=D.raid||D.rule;' + js + ';if(window.K)K();}' if 'return' not in js else 'async()=>{const g=__dmh,P=g.player,D=g.descent,R=D.raid||D.rule;' + js + '}')
            if r is not None: print(i, json.dumps(r)[:1500])
            if still: await pg.wait_for_timeout(350); await pg.screenshot(path=f'{OUT}{i}.jpg', type='jpeg', quality=88); i += 1
        await b.close()
    s.shutdown()
asyncio.run(main())
