# Gallery: opens the test build once and writes many sheets. gal.py jobs.json ; jobs: [{out, js}] (js -> data URL) or {js} / {wait}
import asyncio, sys, json, os, base64, http.server, threading, functools
from playwright.async_api import async_playwright
PORT=int(os.environ.get('PORT') or __import__('random').randint(20000,40000)); DIST=os.environ.get('DIST','/tmp/fldist')
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self,*a): pass
async def main():
    jobs=json.load(open(sys.argv[1]))
    s=http.server.ThreadingHTTPServer(('127.0.0.1',PORT),functools.partial(Q,directory=DIST)); threading.Thread(target=s.serve_forever,daemon=True).start()
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--autoplay-policy=no-user-gesture-required'])
        pg=await b.new_page(viewport={'width':320,'height':180})
        pg.on('pageerror',lambda e: print('[pageerror]',e,(e.stack or '')[:300]))
        pg.on('console',lambda m: print('[err]',m.text[:300]) if m.type=='error' and '404' not in m.text else None)
        await pg.goto(f'http://127.0.0.1:{PORT}/index.html?test')
        await pg.wait_for_function('window.__dmh && window.__dmh.player',timeout=240000)
        await pg.evaluate('window.__dmhHold=true;window.requestAnimationFrame=()=>0;1')
        for j in jobs:
            if 'wait' in j: await pg.wait_for_timeout(j['wait']); continue
            try: r=await pg.evaluate(j['js'])
            except Exception as e: print('FAIL',j.get('out'),str(e)[:500]); continue
            if 'out' in j and isinstance(r,str) and r.startswith('data:'):
                open(j['out'],'wb').write(base64.b64decode(r.split(',',1)[1])); print('ok',j['out'],flush=True)
            elif r is not None: print('js>',str(r)[:3000])
        await b.close()
    s.shutdown()
asyncio.run(main())
