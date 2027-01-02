# loadprof.py DIST KEY [KEY2..] : (NOTES 616) where the time of loading a level goes, from the button to the curtain's lifting: by function, with the memory's sweeps
import asyncio, sys, os, re, json, http.server, threading, functools, collections, bisect
from playwright.async_api import async_playwright
D, KEYS = sys.argv[1], sys.argv[2:]; src = open('/tmp/perf/real.py').read(); STUB = re.search(r'STUB = """(.*?)"""', src, re.S).group(1); SETUP = re.search(r'await pg\.evaluate\("""(async\(\[key,lst\]\).*?)""", \[KEY, LST\]\)', src, re.S).group(1); WAIT = re.search(r'await pg\.wait_for_function\("(\(\(\)=>\{const g=window\.__dmh,c=.*?)", timeout', src, re.S).group(1)
FL = []
for i, l in enumerate(open(D + '/game.js', encoding='utf8', errors='replace'), 1):
    m = re.match(r'\s*// (src/[^ ]+|node_modules/[^ ]+)$', l.rstrip('\n'))
    if m: FL.append((i, m.group(1).replace('src/', '').replace('node_modules/', '')))
LN = [a for a, _ in FL]
def fileof(line): j = bisect.bisect_right(LN, line) - 1; return FL[j][1] if j >= 0 else '?'
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
async def main():
    s = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Q, directory=D)); threading.Thread(target=s.serve_forever, daemon=True).start()
    async with async_playwright() as p:
        for KEY in KEYS:
            b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist']); pg = await b.new_page(viewport={'width': 1000, 'height': 520}); pg.set_default_timeout(900000); pg.on('pageerror', lambda e: print('[pe]', str(e)[:200])); await pg.add_init_script(STUB)
            await pg.goto(f'http://127.0.0.1:{s.server_address[1]}/index.html?test'); await pg.wait_for_function('!!(window.__dmh && window.__dmh.player && window.__levels)', timeout=240000); await pg.wait_for_timeout(1500); c = await pg.context.new_cdp_session(pg)
            if not os.environ.get('BARE'): await c.send('Profiler.enable'); await c.send('Profiler.setSamplingInterval', {'interval': 500}); await c.send('Profiler.start')
            t0 = await pg.evaluate('()=>performance.now()'); await pg.evaluate(SETUP, [KEY, '480']); await pg.wait_for_function(WAIT, timeout=300000, polling=50); R = await pg.evaluate('()=>({t:performance.now(),l:window.__loaded})'); print(f"== {KEY}: {(R['t'] - t0) / 1000:.1f} s from the button, of them {R['l']['all'] / 1000:.1f} behind the built level (programs and first drawing {R['l']['ms'] / 1000:.1f}, trees {R['l'].get('trees')}, run {R['l'].get('run')})", flush=True)
            if not os.environ.get('BARE'):
                pr = (await c.send('Profiler.stop'))['profile']; N = {q['id']: q for q in pr['nodes']}; par = {c_: q['id'] for q in pr['nodes'] for c_ in q.get('children', [])}; O, T, FI = collections.Counter(), collections.Counter(), collections.Counter(); key = lambda cf: (cf['functionName'] or '(anon)') + (' ' + fileof(cf['lineNumber'] + 1) + ':' + str(cf['lineNumber'] + 1) if cf['url'] else '')
                for j, q in enumerate(pr['samples']):
                    dt = pr['timeDeltas'][j + 1] if j + 1 < len(pr['timeDeltas']) else 500; cf = N[q]['callFrame']; O[key(cf)] += dt; FI[fileof(cf['lineNumber'] + 1) if cf['url'] else cf['functionName']] += dt; seen = set()
                    while q:
                        k = key(N[q]['callFrame'])
                        if k not in seen: T[k] += dt; seen.add(k)
                        q = par.get(q)
                f = lambda C, n: ', '.join('%s %.0f' % (k, v / 1000) for k, v in C.most_common(n)); print(' by file, ms:', f(FI, 24)); print(' own:', f(O, 30)); print(' with all below:', f(T, 46))
            await b.close()
    s.shutdown()
asyncio.run(main())
