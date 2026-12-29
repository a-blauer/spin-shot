# arenacost.py DIST [KEY,KEY…|all] : standing in town (or in its menu), the place of the level that is picked is built ahead: how long the page stands still for it, level by level, and what it is busy with (NOTES 553)
import asyncio, sys, re, json, collections, http.server, threading, functools
from playwright.async_api import async_playwright
D = sys.argv[1]; KEYS = sys.argv[2] if len(sys.argv) > 2 else 'all'; TOP = int(sys.argv[3]) if len(sys.argv) > 3 else 12
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
async def main():
    s = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Q, directory=D)); threading.Thread(target=s.serve_forever, daemon=True).start()
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
        pg = await b.new_page(viewport={'width': 320, 'height': 180}); pg.set_default_timeout(900000); pg.on('pageerror', lambda e: print('[pe]', str(e)[:300], flush=True)); cdp = await pg.context.new_cdp_session(pg); await cdp.send('Profiler.enable'); await cdp.send('Profiler.setSamplingInterval', {'interval': 2000})
        await pg.goto(f'http://127.0.0.1:{s.server_address[1]}/index.html?test'); await pg.wait_for_function('window.__dmh && window.__dmh.player && window.__levels', timeout=240000); await pg.evaluate("async()=>{document.getElementById('title').style.display='none';await __goVillage();__dmh.render=()=>{};window.__dmhHold=true;}"); await pg.wait_for_timeout(1500); all_ = 0
        for k in (await pg.evaluate('__levels().map(q=>q.key)') if KEYS == 'all' else KEYS.split(',')):
            await cdp.send('Profiler.start'); ms = await pg.evaluate("(k)=>{const D=__dmh.descent,a0=D.arena;D.arena=__levels().find(q=>q.key===k).arena;const t=performance.now();D.A();const d=performance.now()-t;D.arena=a0;return Math.round(d);}", k); P = (await cdp.send('Profiler.stop'))['profile']; all_ += ms
            nodes = {m['id']: m for m in P['nodes']}; par = {c: m['id'] for m in P['nodes'] for c in m.get('children', [])}; tot = collections.Counter(); own = collections.Counter()
            for i, sid in enumerate(P['samples']):
                dt = P['timeDeltas'][i]; j = sid; seen = set(); own[nodes[sid]['callFrame']['functionName'] or '(anon)'] += dt
                while j is not None:
                    n = '%s:%d' % (nodes[j]['callFrame']['functionName'] or '(anon)', nodes[j]['callFrame']['lineNumber'] + 1)
                    if n not in seen: seen.add(n); tot[n] += dt
                    j = par.get(j)
            print('%s: %d ms | whole: %s | own: %s' % (k, ms, ', '.join('%s %.0f' % (a, v / 1000) for a, v in tot.most_common(TOP * 3) if not a.startswith(('(root)', '(program)', '(idle)', '(anon)', 'evaluate', 'UtilityScript', 'Descent.A', 'ensureArena')) and v > 30000)[:620], ', '.join('%s %.0f' % (a, v / 1000) for a, v in own.most_common(9))[:260]), flush=True)
        print('all together %.1f s' % (all_ / 1000)); await b.close()
    s.shutdown()
asyncio.run(main())
