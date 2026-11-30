# CPU profile of game.step with N enemies alive (headless, the second test server's way of serving /tmp/fldist)
import asyncio, sys, json, os, http.server, threading, functools, collections
from playwright.async_api import async_playwright
N = int(sys.argv[1]) if len(sys.argv) > 1 else 300
PORT = 8773
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
def serve():
    s = http.server.ThreadingHTTPServer(('127.0.0.1', PORT), functools.partial(Q, directory='/tmp/fldist'))
    threading.Thread(target=s.serve_forever, daemon=True).start(); return s
SETUP = open('/tmp/perf_setup.js').read()
async def main():
    srv = serve()
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--autoplay-policy=no-user-gesture-required'])
        pg = await b.new_page(viewport={'width': 1280, 'height': 720})
        await pg.goto(f'http://127.0.0.1:{PORT}/index.html?test')
        await pg.wait_for_function('window.__dmh && window.__dmh.player', timeout=180000)
        print(await pg.evaluate(SETUP))
        print(await pg.evaluate(f'(()=>{{const k=__fill({N});__sim(120);return "spawned "+k+" alive "+__dmh.aliveCount();}})()'))
        cdp = await pg.context.new_cdp_session(pg)
        await cdp.send('Profiler.enable'); await cdp.send('Profiler.setSamplingInterval', {'interval': 200}); await cdp.send('Profiler.start')
        t = await pg.evaluate('__sim(240)/240')
        prof = (await cdp.send('Profiler.stop'))['profile']
        print('step ms/frame', round(t, 2))
        nodes = {n['id']: n for n in prof['nodes']}
        self_t = collections.Counter(); 
        dts = prof['timeDeltas']; samples = prof['samples']
        for sid, dt in zip(samples, dts): 
            n = nodes[sid]; cf = n['callFrame']; key = f"{cf['functionName'] or '(anon)'} :{cf['lineNumber']}"
            self_t[key] += dt
        # inclusive time per function
        parent = {}
        for n in prof['nodes']:
            for c in n.get('children', []): parent[c] = n['id']
        incl = collections.Counter()
        for sid, dt in zip(samples, dts):
            seen = set(); x = sid
            while x is not None:
                cf = nodes[x]['callFrame']; key = f"{cf['functionName'] or '(anon)'} :{cf['lineNumber']}"
                if key not in seen: incl[key] += dt; seen.add(key)
                x = parent.get(x)
        tot = sum(dts)
        print('--- self time top 25')
        for k, v in self_t.most_common(25): print(f'{v/tot*100:5.1f}%  {k}')
        print('--- inclusive top 30')
        for k, v in incl.most_common(30): print(f'{v/tot*100:5.1f}%  {k}')
        await b.close()
    srv.shutdown()
asyncio.run(main())
