import asyncio, sys, json, http.server, threading, functools
from playwright.async_api import async_playwright
DIST=sys.argv[1]; KEY=sys.argv[2]
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
async def main():
    s = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Q, directory=DIST)); threading.Thread(target=s.serve_forever, daemon=True).start()
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
        pg = await b.new_page(viewport={'width': 160, 'height': 90}); pg.set_default_timeout(400000)
        await pg.goto(f'http://127.0.0.1:{s.server_address[1]}/index.html?test'); await pg.wait_for_function('window.__dmh && window.__dmh.player', timeout=240000)
        c = await pg.context.new_cdp_session(pg); await c.send('Profiler.enable'); await c.send('Profiler.setSamplingInterval', {'interval': 500})
        await pg.evaluate("""(key)=>{window.__dmhHold=true;__metaOff();const g=__dmh,D=g.descent;g.render=()=>{};const L=__levels().find(q=>q.key===key);D.setLevel(L.n);}""", KEY)
        await c.send('Profiler.start'); await pg.evaluate("()=>{__dmh.descent.enter(1);}"); r = await c.send('Profiler.stop'); P = r['profile']
        nodes = {n['id']: n for n in P['nodes']}; par = {}
        for n in P['nodes']:
            for ch in n.get('children', []): par[ch] = n['id']
        self_t = {}
        for i, sid in enumerate(P['samples']): self_t[sid] = self_t.get(sid, 0) + P['timeDeltas'][i]
        agg = {}; tot = {}
        for sid, t in self_t.items():
            f = nodes[sid]['callFrame']; k = f['functionName'] + ':' + str(f['lineNumber']); agg[k] = agg.get(k, 0) + t; seen = set(); q = sid
            while q is not None:
                f = nodes[q]['callFrame']; kk = f['functionName'] + ':' + str(f['lineNumber'])
                if kk not in seen: seen.add(kk); tot[kk] = tot.get(kk, 0) + t
                q = par.get(q)
        print('self'); [print('  %6.0f ms %s' % (v / 1000, k)) for k, v in sorted(agg.items(), key=lambda a: -a[1])[:10]]
        print('total'); [print('  %6.0f ms %s' % (v / 1000, k)) for k, v in sorted(tot.items(), key=lambda a: -a[1])[:26]]
        await b.close()
    s.shutdown()
asyncio.run(main())
