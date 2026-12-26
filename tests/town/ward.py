# sheets of gnomes: ward.py SPEC.json OUT.jpg   SPEC: { cols, cw, ch, list: [...] }
import asyncio, sys, json, os, base64, http.server, threading, functools, time
from playwright.async_api import async_playwright
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
async def main():
    S = json.load(open(sys.argv[1])); s = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Q, directory=os.environ.get('DIST', '/tmp/fldist'))); threading.Thread(target=s.serve_forever, daemon=True).start()
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
        pg = await b.new_page(viewport={'width': 320, 'height': 180}); pg.set_default_timeout(280000); pg.on('pageerror', lambda e: print('[pageerror]', str(e)[:300], (e.stack or '')[:600], flush=True)); pg.on('console', lambda m: print('[err]', m.text[:300], flush=True) if m.type == 'error' and '404' not in m.text and 'ERR_' not in m.text else None)
        await pg.goto(f'http://127.0.0.1:{s.server_address[1]}/index.html?test'); await pg.wait_for_function('window.__dmh && window.__dmh.player && !!window.__wardSheet', timeout=120000); await pg.evaluate('window.__dmhHold=true')
        t = time.time(); d = await pg.evaluate('([L,c,w,h])=>window.__wardSheet(L,c,w,h)', [S['list'], S.get('cols', 4), S.get('cw', 400), S.get('ch', 400)]); open(sys.argv[2], 'wb').write(base64.b64decode(d.split(',')[1])); print('ok', len(S['list']), round(time.time() - t, 1), 's')
        if S.get('cost'): print(await pg.evaluate("(L)=>L.map(q=>{const c=window.__buildChar(Object.assign({},q.look));let n=0;c.traverse(m=>{if(m.isMesh&&m.visible){const G=m.geometry;n+=(G.index?G.index.count:G.attributes.position.count)/3;}});return Math.round(n);})", S['list']))
        await b.close()
    s.shutdown()
asyncio.run(main())
