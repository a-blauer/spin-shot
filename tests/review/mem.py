# mem.py DIST KEY,KEY,... : what every level leaves behind in memory: the page's own heap, its array buffers, the process as a whole
import asyncio, sys, json, os, http.server, threading, functools, subprocess
from playwright.async_api import async_playwright
D, KEYS = sys.argv[1], sys.argv[2].split(',')
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
def rss():
    o = subprocess.run("ps -eo rss,args | grep -E 'chrome.*(type=renderer|type=gpu-process)' | grep -v grep", shell=True, capture_output=True, text=True).stdout; R = {'renderer': 0, 'gpu-process': 0}
    for l in o.splitlines():
        for k in R:
            if 'type=' + k in l: R[k] += int(l.split()[0]) // 1024
    return R
async def main():
    s = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Q, directory=D)); threading.Thread(target=s.serve_forever, daemon=True).start()
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--js-flags=--expose-gc', '--enable-precise-memory-info'])
        pg = await b.new_page(viewport={'width': 320, 'height': 180}); pg.set_default_timeout(280000); pg.on('pageerror', lambda e: print('[pe]', str(e)[:200], flush=True)); c = await pg.context.new_cdp_session(pg)
        await pg.goto(f'http://127.0.0.1:{s.server_address[1]}/index.html?test'); await pg.wait_for_function('window.__dmh && window.__dmh.player && window.__levels', timeout=60000); last = None
        async def show(n):
            nonlocal last
            for _ in range(2): await pg.evaluate('()=>{for(let i=0;i<3;i++)gc();}'); await pg.wait_for_timeout(300)
            h = await c.send('Runtime.getHeapUsage'); r = rss(); v = [round(h['usedSize'] / 1e6), round(h.get('backingStorageSize', 0) / 1e6), r['renderer'], r['gpu-process']]; i = await pg.evaluate("()=>{const R=window.__renderer||__dmh.renderer;return R?[R.info.memory.geometries,R.info.memory.textures,R.info.programs?R.info.programs.length:0]:null;}")
            print(f"{n:12s} heap {v[0]:5d} buffers {v[1]:5d} renderer {v[2]:5d} gpu {v[3]:5d} MB  geo/tex/prog {i}" + ('' if last is None else '   +' + ' +'.join(str(a - z) for a, z in zip(v, last))), flush=True); last = v
        await show('start')
        for k in KEYS:
            await pg.evaluate("async(k)=>{window.__dmhHold=true;__metaOff();const g=__dmh,D=g.descent;g.godMode=true;D.setLevel(__levels().find(q=>q.key===k).n);D.enter(1);__sim(40,{});for(let i=0;i<4;i++){g.render(0.016);}for(const E of g.enemies)E.dead=E.remove=true;__sim(3,{});}", k); await show(k)
        await b.close()
    s.shutdown()
asyncio.run(main())
