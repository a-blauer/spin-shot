# alloc3.py DIST KEY SECS : (NOTES 615) the bot plays in the game's own loop: who makes what is still there after the small sweeps (that is what leads to a big one). KB a second, by who asks for it (own) and by everything that is under way then (with)
import asyncio, sys, os, re, json, http.server, threading, functools, collections
from playwright.async_api import async_playwright
D, KEY, SECS = sys.argv[1], sys.argv[2], float(sys.argv[3]); MINOR = os.environ.get('MINOR', '0') == '1'; sys.setrecursionlimit(30000)
src = open('/tmp/perf/real.py').read(); STUB = re.search(r'STUB = """(.*?)"""', src, re.S).group(1); SETUP = re.search(r'await pg\.evaluate\("""(async\(\[key,lst\]\).*?)""", \[KEY, LST\]\)', src, re.S).group(1); WAIT = re.search(r'await pg\.wait_for_function\("(\(\(\)=>\{const g=window\.__dmh,c=.*?)", timeout', src, re.S).group(1); IN = re.search(r"print\('in', await pg\.evaluate\(\"\"\"(.*?)\"\"\"", src, re.S).group(1)
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
async def main():
    s = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Q, directory=D)); threading.Thread(target=s.serve_forever, daemon=True).start()
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist']); pg = await b.new_page(viewport={'width': 1000, 'height': 520}); pg.set_default_timeout(900000); pg.on('pageerror', lambda e: print('[pe]', str(e)[:200]))
        await pg.add_init_script(STUB); await pg.goto(f'http://127.0.0.1:{s.server_address[1]}/index.html?test'); await pg.wait_for_function('!!(window.__dmh && window.__dmh.player && window.__levels)', timeout=240000)
        await pg.evaluate(SETUP, [KEY, '480']); await pg.wait_for_function(WAIT, timeout=300000); await pg.wait_for_timeout(2000); await pg.evaluate(open('/tmp/perf/bot_way.js').read()); await pg.evaluate(IN, [12, 400, 480.0, float(os.environ.get('DMX', '12'))]); await pg.wait_for_timeout(15000)
        c = await pg.context.new_cdp_session(pg); await c.send('HeapProfiler.enable'); await c.send('HeapProfiler.startSampling', {'samplingInterval': 2048, 'includeObjectsCollectedByMajorGC': True, 'includeObjectsCollectedByMinorGC': MINOR}); k0 = await pg.evaluate('()=>__dmh.hordeK|0'); await pg.wait_for_timeout(int(SECS * 1000)); k1 = await pg.evaluate('()=>__dmh.hordeK|0'); pr = (await c.send('HeapProfiler.stopSampling'))['profile']
        own, inc, line = collections.Counter(), collections.Counter(), collections.Counter()
        def walk(q, path):
            f = q['callFrame']; k = (f['functionName'] or '(anon)') + ':' + str(f['lineNumber'] + 1); own[k] += q['selfSize']
            for z in set(path + [k]): inc[z] += q['selfSize']
            if q['selfSize']: line['<'.join([k] + path[::-1][:int(os.environ.get('UP', '4'))])] += q['selfSize']
            for ch in q.get('children', []): walk(ch, path + [k])
        walk(pr['head'], []); T = sum(own.values()); n = SECS * 1024
        print('killed', k1 - k0, 'KB a second %.0f, KB a kill %.0f' % (T / n, T / 1024 / max(1, k1 - k0))); print('OWN', ', '.join('%s %.1f' % (k, v / n) for k, v in own.most_common(40))); print('WITH', ', '.join('%s %.1f' % (k, v / n) for k, v in inc.most_common(60))); print('WAYS'); [print('  %6.1f %s' % (v / n, k[:230])) for k, v in line.most_common(int(os.environ.get('TOP', '30')))]
        await b.close()
    s.shutdown()
asyncio.run(main())
