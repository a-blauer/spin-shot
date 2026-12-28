# swapprof.py DIST [N] : guns built in the hand over and over (each once before, so what is kept is there): where the time goes
import asyncio, sys, json, collections, http.server, threading, functools
from playwright.async_api import async_playwright
D = sys.argv[1]; N = int(sys.argv[2]) if len(sys.argv) > 2 else 4
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
async def main():
    s = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Q, directory=D)); threading.Thread(target=s.serve_forever, daemon=True).start()
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
        pg = await b.new_page(viewport={'width': 320, 'height': 180}); pg.set_default_timeout(400000); cdp = await pg.context.new_cdp_session(pg); await cdp.send('Profiler.enable'); await cdp.send('Profiler.setSamplingInterval', {'interval': 200})
        await pg.goto(f'http://127.0.0.1:{s.server_address[1]}/index.html?test'); await pg.wait_for_function('window.__dmh && window.__dmh.player', timeout=240000)
        await pg.evaluate("()=>{const g=__dmh;window.__dmhHold=true;__metaOff();g.render=()=>{};g.descent.setLevel(1);g.descent.enter(1);__sim(5);window.__G=g.data.weapons.map((w,i)=>[w,i]).filter(([w])=>!w.out&&!w.legend).map(q=>q[1]);for(const i of __G)g.vm.setWeapon(i,0,false);}")
        await cdp.send('Profiler.start'); t = await pg.evaluate("(n)=>{const t=performance.now();for(let k=0;k<n;k++)for(const i of __G)__dmh.vm.setWeapon(i,0,false);return (performance.now()-t)/n/__G.length;}", N); P = (await cdp.send('Profiler.stop'))['profile']
        print('a build %.1f ms' % t); nodes = {m['id']: m for m in P['nodes']}; par = {c: m['id'] for m in P['nodes'] for c in m.get('children', [])}; own, tot = collections.Counter(), collections.Counter(); al = 0
        nm = lambda m: '%s:%d' % (m['callFrame']['functionName'] or '(anon)', m['callFrame']['lineNumber'] + 1)
        for i, sid in enumerate(P['samples']):
            dt = P['timeDeltas'][i + 1] if i + 1 < len(P['timeDeltas']) else 200; al += dt; own[nm(nodes[sid])] += dt; seen = set(); j = sid
            while j is not None:
                q = nm(nodes[j])
                if q not in seen: seen.add(q); tot[q] += dt
                j = par.get(j)
        print('own  ', ', '.join('%s %.0f%%' % (a, v / al * 100) for a, v in own.most_common(22))); print('whole', ', '.join('%s %.0f%%' % (a, v / al * 100) for a, v in tot.most_common(46))); await b.close()
    s.shutdown()
asyncio.run(main())
