# alloc.py DIST KEY SECS : who throws away memory while N die every EV ms (Chrome's sampling of allocations), as a player has it
import asyncio, sys, os, json, http.server, threading, functools, collections
from playwright.async_api import async_playwright
src = open('/tmp/perf/hitch.py').read(); g = {}
import re
STUB = eval(re.search(r'STUB = (""".*?""")', src, re.S).group(1)); SETUP = re.search(r'await pg\.evaluate\("""(async\(\[key,lst\]\).*?)""", \[KEY, LST\]\)', src, re.S).group(1); WAIT = re.search(r'await pg\.wait_for_function\("(\(\(\)=>\{const g=window\.__dmh,c=.*?)", timeout', src, re.S).group(1); KILL = re.search(r"await pg\.evaluate\(\"\"\"(\(\[n,ev,lst\]\).*?)\"\"\", \[N, EV", src, re.S).group(1)
D, KEY, SECS = sys.argv[1], sys.argv[2], float(sys.argv[3]); N = int(os.environ.get('N', '12')); EV = int(os.environ.get('EV', '400')); LST = os.environ.get('LST', '480')
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
async def main():
    s = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Q, directory=D)); threading.Thread(target=s.serve_forever, daemon=True).start()
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist']); pg = await b.new_page(viewport={'width': 1000, 'height': 520}); pg.set_default_timeout(900000); pg.on('pageerror', lambda e: print('[pe]', str(e)[:300]))
        await pg.add_init_script(STUB); await pg.goto(f'http://127.0.0.1:{s.server_address[1]}/index.html?test'); await pg.wait_for_function('!!(window.__dmh && window.__dmh.player && window.__levels)', timeout=240000)
        await pg.evaluate(SETUP, [KEY, LST]); await pg.wait_for_function(WAIT, timeout=300000); await pg.wait_for_timeout(2500); print('in', await pg.evaluate(KILL, [N, EV, float(LST)]), flush=True); await pg.wait_for_timeout(5000)
        c = await pg.context.new_cdp_session(pg); await c.send('HeapProfiler.enable'); await c.send('HeapProfiler.startSampling', {'samplingInterval': 8192, 'includeObjectsCollectedByMajorGC': True, 'includeObjectsCollectedByMinorGC': os.environ.get('MINOR','1')=='1'})
        f0 = await pg.evaluate("()=>{window.__fr=[];window.__rec=true;return window.__k;}"); await pg.wait_for_timeout(int(SECS * 1000)); nf, k1 = await pg.evaluate("()=>{window.__rec=false;return [window.__fr.filter(([a,b])=>b-a>1.5).length,window.__k];}"); pr = (await c.send('HeapProfiler.stopSampling'))['profile']
        own, inc = collections.Counter(), collections.Counter(); tot = 0
        def walk(n, path):
            global tot_
            f = n['callFrame']; k = (f['functionName'] or '(anon)') + ':' + str(f['lineNumber'] + 1); z = n['selfSize']; own[k] += z; ks = path | {k}
            for q in ks: inc[q] += z
            for ch in n.get('children', []): walk(ch, ks)
        sys.setrecursionlimit(20000); walk(pr['head'], frozenset()); tot = sum(own.values())
        print('%.1f MB a second, %.0f KB a picture (%d pictures), killed %d' % (tot / 1e6 / SECS, tot / 1e3 / max(1, nf), nf, k1 - f0)); kb = lambda v: '%.1f' % (v / 1e3 / max(1, nf))
        print('OWN (KB a picture): ' + ', '.join('%s %s' % (k, kb(v)) for k, v in own.most_common(70))); print('WITH: ' + ', '.join('%s %s' % (k, kb(v)) for k, v in inc.most_common(110)))
        # what one spawn costs
        r = await pg.evaluate("()=>{const G=__dmh;const T=[];for(let i=0;i<60;i++){const a=performance.now();const E=G.spawnOne();const b=performance.now();if(E)T.push(b-a);}T.sort((x,y)=>x-y);return [T.length,T[T.length>>1],T[Math.floor(T.length*0.9)],T[T.length-1],T.reduce((x,y)=>x+y,0)/T.length];}"); print('one spawn: n %d, middle %.2f ms, 90%% %.2f, worst %.2f, mean %.2f' % tuple(r))
        await b.close()
    s.shutdown()
asyncio.run(main())
