# lsnc.py DIST ROUNDS CLICKS : random clicks through the menu's pages; which listeners pile up, and what of the program's memory made in the later rounds is still held (NOTES 553)
import asyncio, sys, re, json, os, collections, http.server, threading, functools
from playwright.async_api import async_playwright
D = sys.argv[1]; N, C = int(sys.argv[2]), int(sys.argv[3]); ml = open('/tmp/w33/menulag.py').read(); SAVE = re.search(r"SAVE = '''(.*?)'''", ml, re.S).group(1); MORE = re.search(r"MORE = '''(.*?)'''", ml, re.S).group(1); CLICK = re.search(r'CLICK = """(.*?)"""', open('/tmp/w33/menuclicks.py').read(), re.S).group(1)
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
async def main():
    s = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Q, directory=D)); threading.Thread(target=s.serve_forever, daemon=True).start()
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--js-flags=--expose-gc'])
        pg = await b.new_page(viewport={'width': 900, 'height': 480}); pg.set_default_timeout(900000); pg.on('pageerror', lambda e: print('[pe]', str(e)[:300], flush=True)); await pg.add_init_script(path='/tmp/w33/lsn.js')
        u = f'http://127.0.0.1:{s.server_address[1]}/index.html?test'
        async def boot(): await pg.goto(u); await pg.wait_for_function('window.__dmh && window.__dmh.player && window.__meta && window.__mods', timeout=300000)
        await boot(); await pg.evaluate('()=>{' + SAVE.replace('LVN', '24') + '}'); await boot(); await pg.evaluate('()=>{' + MORE + '}'); await pg.evaluate("async()=>{document.getElementById('title').style.display='none';await __goVillage();__dmh.render=()=>{};}"); await pg.wait_for_timeout(1500); cdp = await pg.context.new_cdp_session(pg); await cdp.send('HeapProfiler.enable')
        for r in range(N):
            await pg.evaluate('(r)=>{window.__rd=r}', r)
            if r == 1: await pg.evaluate('()=>{gc();gc()}'); await cdp.send('HeapProfiler.startSampling', {'samplingInterval': 16384})
            for i, k in enumerate(('gate', 'mods', 'gunshop', 'lectern', 'wardrobe', 'records', 'settings')):
                await pg.evaluate("(k)=>{const c=document.querySelector('#cok');if(c&&c.offsetParent)c.click();window.__onVillage(k)}", k); await pg.wait_for_timeout(100); await pg.evaluate(CLICK, [C, 1 + r * 29 + i]); await pg.keyboard.press('Escape'); await pg.wait_for_timeout(150)
            print('round', r, 'heap', await pg.evaluate("()=>{gc();gc();return Math.round(performance.memory.usedJSHeapSize/1e5)/10}"), flush=True)
        print('\n'.join(await pg.evaluate('()=>{gc();gc();return __lsnAlive(1)}')))
        P = (await cdp.send('HeapProfiler.getSamplingProfile'))['profile']; own = collections.Counter()
        def go(n, st):
            f = n['callFrame']['functionName'] or '(anon)'; st = [f + ':' + str(n['callFrame']['lineNumber'] + 1)] + st[:7]; z = sum(x['size'] for x in n.get('selfSize') or []) if isinstance(n.get('selfSize'), list) else n.get('selfSize', 0)
            if z: own['<'.join(st)] += z
            for c in n.get('children', []): go(c, st)
        sys.setrecursionlimit(100000); go(P['head'], []); print('held memory made after the first round, %.1f MB:' % (sum(own.values()) / 1e6))
        for k, v in own.most_common(26): print('  %6.2f MB %s' % (v / 1e6, k[:300]))
        await b.close()
    s.shutdown()
asyncio.run(main())
