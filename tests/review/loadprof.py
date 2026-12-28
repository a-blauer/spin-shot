# loadprof.py DIST KEY,KEY,... : what the loading costs. Opens the page, notes when each part is there and how many shader programs there are, then goes into each level and times it (js only: there is no graphics card here), with the programs that are new in it
import asyncio, sys, os, json, http.server, threading, functools
from playwright.async_api import async_playwright
D, KEYS = sys.argv[1], [k for k in sys.argv[2].split(',') if k]
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
async def main():
    s = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Q, directory=D)); threading.Thread(target=s.serve_forever, daemon=True).start()
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
        pg = await b.new_page(viewport={'width': 480, 'height': 270}); pg.set_default_timeout(900000); pg.on('pageerror', lambda e: print('[pe]', str(e)[:300], flush=True))
        cdp = await pg.context.new_cdp_session(pg); await cdp.send('Profiler.enable'); await cdp.send('Profiler.setSamplingInterval', {'interval': 2000}); await cdp.send('Profiler.start')
        await pg.goto(f'http://127.0.0.1:{s.server_address[1]}/index.html?test'); await pg.wait_for_function('window.__dmh && window.__dmh.player && window.__levels', timeout=240000)
        t = await pg.evaluate('performance.now()'); pr = (await cdp.send('Profiler.stop'))['profile']; json.dump(pr, open('/tmp/w33/load0.json', 'w')); print('ready after %.1f s' % (t / 1000), flush=True)
        r = await pg.evaluate("""()=>{const I=__renderer.info;return [I.programs.length,I.memory.geometries,I.memory.textures];}"""); print('programs, geometries, textures', r, flush=True)
        for k in KEYS:
            r = await pg.evaluate("""async(key)=>{const g=__dmh,D=g.descent,P=g.player;window.__dmhHold=true;__metaOff();g.godMode=true;const n0=new Set(__renderer.info.programs.map(p=>p.cacheKey));const t0=performance.now();D.setLevel(__levels().find(q=>q.key===key).n);D.enter(1);const t1=performance.now();for(let i=0;i<6;i++)__sim(2,{});const t2=performance.now();const nw=__renderer.info.programs.filter(p=>!n0.has(p.cacheKey));return [key,Math.round(t1-t0),Math.round(t2-t1),n0.size,nw.length,__renderer.info.render.calls];}""", k); print(r, flush=True)
        await b.close()
    s.shutdown()
asyncio.run(main())
