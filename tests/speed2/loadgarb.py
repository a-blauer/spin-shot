# loadgarb.py DIST KEY : (NOTES 616) what the loading of a level throws away on the heap, by function (Chrome's allocation sampler, everything counted, also what has been swept since), and how big the heap is before and after
import asyncio, sys, os, re, json, http.server, threading, functools, collections
from playwright.async_api import async_playwright
D, KEY = sys.argv[1], sys.argv[2]; src = open('/tmp/perf/real.py').read(); STUB = re.search(r'STUB = """(.*?)"""', src, re.S).group(1); SETUP = re.search(r'await pg\.evaluate\("""(async\(\[key,lst\]\).*?)""", \[KEY, LST\]\)', src, re.S).group(1); WAIT = re.search(r'await pg\.wait_for_function\("(\(\(\)=>\{const g=window\.__dmh,c=.*?)", timeout', src, re.S).group(1)
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
async def main():
    s = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Q, directory=D)); threading.Thread(target=s.serve_forever, daemon=True).start()
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--enable-precise-memory-info']); pg = await b.new_page(viewport={'width': 1000, 'height': 520}); pg.set_default_timeout(900000); pg.on('pageerror', lambda e: print('[pe]', str(e)[:200])); c = await pg.context.new_cdp_session(pg)
        await c.send('HeapProfiler.enable'); part = sys.argv[3] if len(sys.argv) > 3 else 'level'; A = {'samplingInterval': 16384, 'includeObjectsCollectedByMajorGC': True, 'includeObjectsCollectedByMinorGC': True}; await pg.add_init_script(STUB)
        if part == 'start': await c.send('HeapProfiler.startSampling', A)
        await pg.goto(f'http://127.0.0.1:{s.server_address[1]}/index.html?test'); await pg.wait_for_function('!!(window.__dmh && window.__dmh.player && window.__levels)', timeout=240000); await pg.wait_for_timeout(1500)
        if part != 'start': await c.send('HeapProfiler.startSampling', A)
        h = lambda: pg.evaluate('()=>[performance.memory.usedJSHeapSize,performance.memory.totalJSHeapSize].map(x=>Math.round(x/1e5)/10)'); h0 = await h()
        await pg.evaluate(SETUP, [KEY, '480']); await pg.wait_for_function(WAIT, timeout=300000); h1 = await h(); pr = (await c.send('HeapProfiler.stopSampling'))['profile']; await c.send('HeapProfiler.collectGarbage'); h2 = await h()
        own, inc = collections.Counter(), collections.Counter()
        def walk(q, path):
            f = q['callFrame']; k = (f['functionName'] or '(anon)') + ':' + str(f['lineNumber'] + 1); n = q['selfSize']; own[k] += n
            for x in set(path + [k]): inc[x] += n
            for ch in q['children']: walk(ch, path + [k])
        sys.setrecursionlimit(20000); walk(pr['head'], []); tot = sum(own.values()); print('heap before', h0, 'as the level begins', h1, 'swept', h2, 'MB | made while loading %.0f MB' % (tot / 1e6)); print('own:', ', '.join('%s %.1f' % (k, v / 1e6) for k, v in own.most_common(34))); print('with all below:', ', '.join('%s %.1f' % (k, v / 1e6) for k, v in inc.most_common(50)))
        await b.close()
    s.shutdown()
asyncio.run(main())
