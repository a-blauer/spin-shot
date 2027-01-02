# firstgc.py DIST KEY SECS : (NOTES 616) the big sweeps of the memory from the moment a level is in, each opened up: what the main thread does in it and right after it
import asyncio, sys, os, re, json, http.server, threading, functools, collections
from playwright.async_api import async_playwright
D, KEY, SECS = sys.argv[1], sys.argv[2], float(sys.argv[3]); src = open('/tmp/perf/real.py').read(); STUB = re.search(r'STUB = """(.*?)"""', src, re.S).group(1); SETUP = re.search(r'await pg\.evaluate\("""(async\(\[key,lst\]\).*?)""", \[KEY, LST\]\)', src, re.S).group(1); WAIT = re.search(r'await pg\.wait_for_function\("(\(\(\)=>\{const g=window\.__dmh,c=.*?)", timeout', src, re.S).group(1); IN = re.search(r"print\('in', await pg\.evaluate\(\"\"\"(.*?)\"\"\"", src, re.S).group(1)
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
async def main():
    s = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Q, directory=D)); threading.Thread(target=s.serve_forever, daemon=True).start()
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist']); pg = await b.new_page(viewport={'width': 1000, 'height': 520}); pg.set_default_timeout(900000); pg.on('pageerror', lambda e: print('[pe]', str(e)[:200]))
        await pg.add_init_script(STUB); await pg.goto(f'http://127.0.0.1:{s.server_address[1]}/index.html?test'); await pg.wait_for_function('!!(window.__dmh && window.__dmh.player && window.__levels)', timeout=240000)
        await pg.evaluate(SETUP, [KEY, '480']); await pg.wait_for_function(WAIT, timeout=300000); await pg.evaluate(open('/tmp/perf/bot_way.js').read()); await pg.evaluate(IN, [12, 400, 480.0, float(os.environ.get('DMX', '12'))])
        if os.environ.get('PRE'): print('pre', await pg.evaluate(os.environ['PRE']))
        await b.start_tracing(page=pg, categories=['devtools.timeline', 'disabled-by-default-devtools.timeline', 'toplevel', 'v8', 'disabled-by-default-v8.gc', 'blink_gc', 'disabled-by-default-blink_gc', 'cppgc', 'disabled-by-default-cppgc', 'blink']); await pg.wait_for_timeout(int(SECS * 1000)); T = json.loads(await b.stop_tracing())['traceEvents']; await b.close()
    fa = [e for e in T if e.get('name') == 'FireAnimationFrame' and e.get('ph') == 'X']; tid = collections.Counter(e['tid'] for e in fa).most_common(1)[0][0]; pid = collections.Counter(e['pid'] for e in fa).most_common(1)[0][0]; t0 = min(e['ts'] for e in fa)
    M = sorted([e for e in T if e.get('ph') == 'X' and e['tid'] == tid and e['pid'] == pid], key=lambda e: (e['ts'], -e.get('dur', 0))); big = [e for e in M if e['name'] == 'MajorGC']
    for g in big:
        a, z = g['ts'], g['ts'] + g['dur']; print('== at %.1f s: %.1f ms %s' % ((a - t0) / 1e6, g['dur'] / 1000, json.dumps(g.get('args', {}))[:200]))
        st = []; 
        for e in M:
            if e['ts'] < a or e['ts'] > z or e.get('dur', 0) < float(os.environ.get('MIN', '1500')): continue
            while st and e['ts'] >= st[-1]: st.pop()
            print('   ' + '  ' * len(st) + '%-50s %6.1f ms' % (e['name'][:50], e['dur'] / 1000)); st.append(e['ts'] + e['dur'])
        nx = [e for e in M if z <= e['ts'] < z + 150000 and e.get('dur', 0) > 4000 and e['name'] not in ('RunTask',)][:10]; st = []
        for e in M:
            if e['ts'] < z or e['ts'] > z + 110000 or e.get('dur', 0) < 3000 or e['name'] in ('RunTask',): continue
            while st and e['ts'] >= st[-1]: st.pop()
            if len(st) > 7: continue
            print('   > +%5.0f ' % ((e['ts'] - z) / 1000) + '  ' * len(st) + '%-46s %6.1f ms %s' % (e['name'][:46], e['dur'] / 1000, json.dumps(e.get('args', {}))[:150] if 'RunTask' in e['name'] or len(st) < 2 else '')); st.append(e['ts'] + e['dur'])
    fr = [(fa_['ts'], fa_['dur']) for fa_ in sorted(fa, key=lambda e: e['ts']) if fa_['tid'] == tid and fa_['pid'] == pid]; gp = sorted(((b_[0] - a_[0]) / 1000, (a_[0] - t0) / 1e6) for a_, b_ in zip(fr, fr[1:]))[::-1][:10]; print('longest from picture to picture:', ', '.join('%.0f ms at %.1f s' % q for q in gp))
    s.shutdown()
asyncio.run(main())
