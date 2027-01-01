# snap.py DIST KEY,KEY,... OUT: goes through levels, writes a heap snapshot
import asyncio, sys, json, http.server, threading, functools
from playwright.async_api import async_playwright
D, KEYS, OUT = sys.argv[1], sys.argv[2].split(','), sys.argv[3]
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
async def main():
    s = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Q, directory=D)); threading.Thread(target=s.serve_forever, daemon=True).start()
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--js-flags=--expose-gc'])
        pg = await b.new_page(viewport={'width': 320, 'height': 180}); pg.set_default_timeout(280000); pg.on('pageerror', lambda e: print('[pe]', str(e)[:200], flush=True)); c = await pg.context.new_cdp_session(pg)
        await pg.goto(f'http://127.0.0.1:{s.server_address[1]}/index.html?test'); await pg.wait_for_function('window.__dmh && window.__dmh.player && window.__levels', timeout=60000)
        for k in KEYS:
            await pg.evaluate("async(k)=>{window.__dmhHold=true;__metaOff();const g=__dmh,D=g.descent;g.godMode=true;D.setLevel(__levels().find(q=>q.key===k).n);D.enter(1);__sim(40,{});for(let i=0;i<4;i++){g.render(0.016);}for(const E of g.enemies)E.dead=E.remove=true;__sim(3,{});}", k)
            for _ in range(2): await pg.evaluate('()=>{for(let i=0;i<3;i++)gc();}'); await pg.wait_for_timeout(300)
            h = await c.send('Runtime.getHeapUsage'); print(f"{k:10s} buffers {round(h.get('backingStorageSize', 0) / 1e6):5d} MB  heap {round(h['usedSize'] / 1e6)}", flush=True)
        f = open(OUT, 'w'); c.on('HeapProfiler.addHeapSnapshotChunk', lambda e: f.write(e['chunk'])); await c.send('HeapProfiler.takeHeapSnapshot', {'reportProgress': False}); f.close(); print('written', flush=True); await b.close()
    s.shutdown()
asyncio.run(main())
