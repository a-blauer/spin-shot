# smoke.py DIST [KEYS]: every level entered and run for a while; anything the page complains of
import asyncio, sys, http.server, threading, functools, time
from playwright.async_api import async_playwright
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
DIST = sys.argv[1]; ONLY = sys.argv[2].split(',') if len(sys.argv) > 2 else None
async def main():
    s = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Q, directory=DIST)); threading.Thread(target=s.serve_forever, daemon=True).start()
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
        pg = await b.new_page(viewport={'width': 400, 'height': 225}); pg.on('console', lambda q: print('[shader]', q.text[:600], flush=True) if 'Shader Error' in q.text or 'ERROR:' in q.text else None); pg.set_default_timeout(300000); E = []; pg.on('pageerror', lambda e: E.append(str(e)[:200])); pg.on('console', lambda m: E.append('! ' + m.text[:200]) if m.type == 'error' and 'net::' not in m.text and 'Failed to load' not in m.text else None)
        await pg.goto(f'http://127.0.0.1:{s.server_address[1]}/index.html?test'); await pg.wait_for_function('window.__dmh && window.__dmh.player && window.__levels', timeout=240000)
        L = await pg.evaluate("()=>__levels().map(q=>[q.key,q.n])"); await pg.evaluate("()=>{window.__dmhHold=true;__metaOff();__dmh.godMode=true;__dmh.player.god=true;}")
        for k, n in L:
            if ONLY and k not in ONLY: continue
            t = time.time(); r = await pg.evaluate("""async([n])=>{const g=__dmh,D=g.descent;D.setLevel(n);D.enter(1);const t0=performance.now();__sim(3,{});const a=performance.now()-t0;await new Promise(r=>setTimeout(r,1500));const rr=g.render.bind(g);g.render=()=>{};for(let i=0;i<60;i++)__sim(4,{});g.render=rr;__sim(1,{});const i=__renderer.info.render;return [D.level&&D.level.name,Math.round(a),i.calls,Math.round(i.triangles/1000),g.enemies.length];}""", [n]); print(k, r, round(time.time() - t, 1), 's', E or '', flush=True); E.clear()
        await b.close()
    s.shutdown()
asyncio.run(main())
