# live.py DIST KEY [TOP] : what the program holds in its own memory once a level stands (the sweeping up after it takes the longer the more there is): MB of objects by where they were made; number blocks apart
import asyncio, sys, collections, http.server, threading, functools
from playwright.async_api import async_playwright
D, KEY = sys.argv[1], sys.argv[2]; TOP = int(sys.argv[3]) if len(sys.argv) > 3 else 40
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
async def main():
    s = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Q, directory=D)); threading.Thread(target=s.serve_forever, daemon=True).start()
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--js-flags=--expose-gc'])
        pg = await b.new_page(viewport={'width': 160, 'height': 90}); pg.set_default_timeout(900000); cdp = await pg.context.new_cdp_session(pg); await cdp.send('HeapProfiler.enable'); await cdp.send('HeapProfiler.startSampling', {'samplingInterval': 65536})
        await pg.goto(f'http://127.0.0.1:{s.server_address[1]}/index.html?test'); await pg.wait_for_function('window.__dmh && window.__dmh.player && window.__levels', timeout=240000)
        U = lambda: cdp.send('Runtime.getHeapUsage'); await pg.evaluate('()=>{gc();gc();}'); u = await U(); print('at the title: %d MB of objects, %d MB of number blocks' % (u['usedSize'] / 1e6, u.get('backingStorageSize', 0) / 1e6), flush=True)
        for k in KEY.split(','):
            await pg.evaluate("(key)=>{const g=__dmh,D=g.descent;window.__dmhHold=true;__metaOff();g.godMode=true;D.setLevel(__levels().find(q=>q.key===key).n);D.enter(1);__sim(60,()=>({}));g.render();}", k); await pg.evaluate('()=>{gc();gc();}'); u = await U(); print('%s: %d MB of objects, %d MB of number blocks' % (k, u['usedSize'] / 1e6, u.get('backingStorageSize', 0) / 1e6), flush=True)
        P = (await cdp.send('HeapProfiler.getSamplingProfile'))['profile']; own, who = collections.Counter(), collections.defaultdict(collections.Counter)
        def go(n, st):
            f = '%s:%d' % (n['callFrame']['functionName'] or '(anon)', n['callFrame']['lineNumber'] + 1); z = n.get('selfSize', 0)
            if z: own[f] += z; who[f]['<'.join(st[:5])] += z
            for c in n.get('children', []): go(c, [f] + st)
        sys.setrecursionlimit(100000); go(P['head'], []); print('sampled %d MB' % (sum(own.values()) / 1e6))
        for f, v in own.most_common(TOP): print('  %6.1f %s  <- %s' % (v / 1e6, f, '; '.join('%.1f %s' % (z / 1e6, w) for w, z in who[f].most_common(2))[:240]))
        await b.close()
    s.shutdown()
asyncio.run(main())
