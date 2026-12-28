# cosq.py DIST OUT.jpg slot:id,slot:id… : a few of the wardrobe's little pictures as the sheet maker takes them
import asyncio, base64, io, sys, http.server, threading, functools
from PIL import Image
from playwright.async_api import async_playwright
D, OUT, K = sys.argv[1], sys.argv[2], sys.argv[3].split(',')
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
async def main():
    s = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Q, directory=D)); threading.Thread(target=s.serve_forever, daemon=True).start()
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
        pg = await b.new_page(viewport={'width': 300, 'height': 200}); pg.set_default_timeout(900000)
        await pg.goto(f'http://127.0.0.1:{s.server_address[1]}/index.html?test'); await pg.wait_for_function('window.__dmh && window.__dmh.player && window.__cosPics', timeout=300000); await pg.evaluate('()=>{window.__dmhHold=true;__dmh.render=()=>{};}')
        if K == ['face']: K[:] = [k for k in await pg.evaluate('__cosPics()') if k.startswith('face:')]
        c = min(8, len(K)); R = Image.new('RGB', (c * 260, -(-len(K) // c) * 260), (60, 44, 30))
        for i, k in enumerate(K):
            sl, idn = k.split(':'); d = await pg.evaluate("([a,b])=>{try{return __cosShot(a,b,512);}catch(e){return 'x '+e;}}", [sl, idn])
            if not d.startswith('data:'): print(k, d[:200]); continue
            q = Image.open(io.BytesIO(base64.b64decode(d.split(',', 1)[1]))).convert('RGBa').resize((256, 256), Image.LANCZOS).convert('RGBA'); R.paste(q, ((i % c) * 260, (i // c) * 260), q)
        R.save(OUT, quality=88); await b.close()
    s.shutdown()
asyncio.run(main())
