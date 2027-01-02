# cppgc.py DIST KEY SECS VARIANTS : (NOTES 615) how fast the browser's own things pile up (text measures, sound pieces, gradients): the counters of its own memory, read from a trace
import asyncio, sys, os, re, json, http.server, threading, functools, collections
from playwright.async_api import async_playwright
g = open('/tmp/perf/gcrate.py').read(); D, KEY, SECS, VAR = sys.argv[1], sys.argv[2], float(sys.argv[3]), sys.argv[4].split(',')
src = open('/tmp/perf/real.py').read(); STUB = re.search(r'STUB = """(.*?)"""', src, re.S).group(1); SETUP = re.search(r'await pg\.evaluate\("""(async\(\[key,lst\]\).*?)""", \[KEY, LST\]\)', src, re.S).group(1); WAIT = re.search(r'await pg\.wait_for_function\("(\(\(\)=>\{const g=window\.__dmh,c=.*?)", timeout', src, re.S).group(1); IN = re.search(r"print\('in', await pg\.evaluate\(\"\"\"(.*?)\"\"\"", src, re.S).group(1)
V = eval(re.search(r'^V = (\{.*\})$', g, re.M).group(1))
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
async def main():
    s = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Q, directory=D)); threading.Thread(target=s.serve_forever, daemon=True).start()
    async with async_playwright() as p:
        for v in VAR:
            b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist']); pg = await b.new_page(viewport={'width': 1000, 'height': 520}); pg.set_default_timeout(900000); pg.on('pageerror', lambda e: print('[pe]', str(e)[:200]))
            await pg.add_init_script(STUB); await pg.goto(f'http://127.0.0.1:{s.server_address[1]}/index.html?test'); await pg.wait_for_function('!!(window.__dmh && window.__dmh.player && window.__levels)', timeout=240000)
            await pg.evaluate(SETUP, [KEY, '480']); await pg.wait_for_function(WAIT, timeout=300000); await pg.wait_for_timeout(2000); await pg.evaluate(open('/tmp/perf/bot_way.js').read()); await pg.evaluate(IN, [12, 400, 480.0, float(os.environ.get('DMX', '12'))]); await pg.evaluate(V[v]); await pg.wait_for_timeout(6000)
            c = await pg.context.new_cdp_session(pg); await c.send('Performance.enable'); m0 = {q['name']: q['value'] for q in (await c.send('Performance.getMetrics'))['metrics']}
            await b.start_tracing(page=pg, categories=['v8', 'disabled-by-default-v8.gc', 'blink_gc', 'disabled-by-default-blink_gc', 'cppgc', 'disabled-by-default-cppgc', 'v8.memory', 'disabled-by-default-v8.gc_stats']); await pg.wait_for_timeout(int(SECS * 1000)); T = json.loads(await b.stop_tracing())['traceEvents']; m1 = {q['name']: q['value'] for q in (await c.send('Performance.getMetrics'))['metrics']}
            if os.environ.get('NAMES'):
                N = collections.Counter((e['name'], e.get('ph'), e.get('cat')) for e in T if re.search('[Bb]link|[Cc]pp|[Mm]emory|[Aa]lloc', e['name'] + e.get('cat', ''))); print([(k, n) for k, n in N.most_common(60)]); ex = [e for e in T if re.search('[Aa]lloc|[Oo]bject[Ss]ize', e['name'])][:4]; print(json.dumps(ex)[:900])
            print(v, {k: (round(m0[k], 1), round(m1[k], 1)) for k in m0 if k in ('AudioHandlers', 'Nodes', 'ArrayBufferContents', 'JSEventListeners', 'Resources', 'V8PerContextDatas', 'UACSSResources')})
            S = [e for e in T if e.get('ph') == 'C' and 'AllocatedObjectSize' in e['name']]; S.sort(key=lambda e: e['ts'])
            if S: q = [(e['ts'] / 1e6, list(e['args'].values())[0]) for e in S]; up = sum(max(0, b_[1] - a_[1]) for a_, b_ in zip(q, q[1:])); print('   allocated: %d readings, up %.0f KB a second' % (len(q), up / 1024 / SECS), [round(x[1] / 1e6, 1) for x in q][:20])
            await b.close()
    s.shutdown()
asyncio.run(main())
