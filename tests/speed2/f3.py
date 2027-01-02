# f3.py DIST KEY OUT.jpg [SECS] : (NOTES 615) what F3 shows: the game's own loop for SECS seconds, enemies killed in bunches, a few hitches made on purpose (in the step, while drawing, between pictures), then a picture
import asyncio, sys, os, re, http.server, threading, functools
from playwright.async_api import async_playwright
D, KEY, OUT = sys.argv[1:4]; SECS = float(sys.argv[4]) if len(sys.argv) > 4 else 16
src = open('/tmp/perf/hitch.py').read(); SETUP = re.search(r'await pg\.evaluate\("""(async\(\[key,lst\]\).*?)""", \[KEY, LST\]\)', src, re.S).group(1); WAIT = re.search(r'await pg\.wait_for_function\("(\(\(\)=>\{const g=window\.__dmh,c=.*?)", timeout', src, re.S).group(1)
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
async def main():
    s = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Q, directory=D)); threading.Thread(target=s.serve_forever, daemon=True).start()
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist']); pg = await b.new_page(viewport={'width': int(os.environ.get('W', '960')), 'height': int(os.environ.get('H', '540'))}); pg.set_default_timeout(500000); pg.on('pageerror', lambda e: print('[pe]', str(e)[:300]))
        await pg.add_init_script("window.__curtain=true;(()=>{const P=WebGL2RenderingContext.prototype;for(const n of ['drawElements','drawArrays','drawElementsInstanced','drawArraysInstanced','drawRangeElements']){const o=P[n];P[n]=function(...a){if(window.__drawOn)return o.apply(this,a);};}})();"); await pg.goto(f'http://127.0.0.1:{s.server_address[1]}/index.html?test'); await pg.wait_for_function('!!(window.__dmh && window.__dmh.player && window.__levels)', timeout=240000)
        await pg.evaluate(SETUP, [KEY, '480']); await pg.wait_for_function(WAIT, timeout=300000); await pg.wait_for_timeout(2500)
        await pg.evaluate("""()=>{const g=__dmh,P=g.player,V=__THREE.Vector3;P.god=g.godMode=true;g.hud.showFps=true;const busy=(ms)=>{const t=performance.now();while(performance.now()-t<ms);};let n=0;const st=g.step.bind(g),rd=g.render.bind(g);g.step=(...a)=>{const r=st(...a);if(++n===60)busy(900);return r;};g.render=(...a)=>{const r=rd(...a);if(n===90)busy(1100);return r;};setTimeout(()=>busy(1500),9000);
          setInterval(()=>{const L=g.enemies.filter(E=>!E.dead&&!E.isBoss);for(const E of L.slice(0,8))E.takeHit(1e9,E.pos.clone(),new V(0,1,0),false);P.health=P.maxHealth;},500);}""")
        await pg.wait_for_timeout(int(SECS * 1000)); await pg.evaluate('()=>{window.__drawOn=true;}'); await pg.wait_for_timeout(9000); await pg.screenshot(path=OUT, type='jpeg', quality=92); print(await pg.evaluate("()=>JSON.stringify(__clk.bad)"))
        if os.environ.get('TOWN'): await pg.evaluate("()=>{try{(__dmh.toTown||__dmh.backToTown||(()=>{})).call(__dmh);}catch(e){}}"); await pg.wait_for_timeout(9000); await pg.screenshot(path=OUT.replace('.jpg', '_town.jpg'), type='jpeg', quality=92)
        await b.close()
    s.shutdown()
asyncio.run(main())
