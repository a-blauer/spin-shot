# every sound the game knows, loaded through its own loader: which do not come
import asyncio, sys, json, http.server, threading, functools
from playwright.async_api import async_playwright
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
async def main():
    s = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Q, directory=sys.argv[1])); threading.Thread(target=s.serve_forever, daemon=True).start()
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--autoplay-policy=no-user-gesture-required'])
        pg = await b.new_page(viewport={'width': 160, 'height': 90}); pg.set_default_timeout(200000); R = []; pg.on('request', lambda r: R.append(r.url.split('/')[-1]) if '.mp3' in r.url else None)
        await pg.goto(f'http://127.0.0.1:{s.server_address[1]}/index.html?test'); await pg.wait_for_function('window.__dmh && window.__dmh.player', timeout=240000)
        print(json.dumps(await pg.evaluate("""async(names)=>{const A=__dmh.audio;if(A.unlock)A.unlock();if(A.start)try{A.start()}catch(e){};if(!A.ctx)return 'no ctx '+Object.getOwnPropertyNames(Object.getPrototypeOf(A)).slice(0,20);const bad=[],d={};for(const n of names){const b=await A.load(n);if(!b)bad.push(n);else d[n]=+b.duration.toFixed(2);}return {n:names.length,bad,some:Object.entries(d).slice(0,6)};}""", sys.argv[2].split(',')))[:900]); print([r for r in R if r.startswith('pk_')])
        await b.close()
    s.shutdown()
asyncio.run(main())
