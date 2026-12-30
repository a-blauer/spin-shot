import asyncio, sys, os, http.server, threading, functools, time
from playwright.async_api import async_playwright
KEY, NS = sys.argv[1], sys.argv[2].split(','); DIST = '/tmp/w33/dist'
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
src = open('/tmp/w33/rev.py').read(); ENTER = src[src.index('ENTER = """') + 11:src.index('""" % os.environ')] % '0'; f = open('/home/claude/gob/fight.py').read(); PUT = f[f.index('PUT = """') + 9:f.index('"""\nRUN')]
async def main():
    s = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Q, directory=DIST)); threading.Thread(target=s.serve_forever, daemon=True).start()
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist']); pg = await b.new_page(viewport={'width': 320, 'height': 200}); pg.on('pageerror', lambda e: print('[pageerror]', str(e)[:700], flush=True)); t = time.time()
        await pg.goto(f'http://127.0.0.1:{s.server_address[1]}/index.html?test'); await pg.wait_for_function('!!(window.__dmh && window.__dmh.player && window.__levels)', timeout=240000); print('game', round(time.time() - t), flush=True); await pg.evaluate(ENTER, [KEY, '']); print('level', round(time.time() - t), flush=True)
        for k in ('gob1','gob2','gob3'): r = await pg.evaluate("(k)=>{const a=performance.now();return __loadFolk(k).then(()=>Math.round(performance.now()-a))}", k); print(k, r, 'ms', round(time.time() - t), flush=True)
        r = await pg.evaluate("()=>{const a=performance.now();__sim(2,{});return Math.round(performance.now()-a)}"); print('sim2', r, flush=True)
        await pg.evaluate(PUT, [NS, 900, None]); print('put', round(time.time() - t), flush=True)
        for i in range(12):
            r = await asyncio.wait_for(pg.evaluate("""()=>{const g=__dmh,rr=g.render;g.render=()=>{};const T=[];for(let i=0;i<10;i++){const a=performance.now();g.player.health=g.player.maxHealth;__sim(1,{});T.push(Math.round(performance.now()-a));}g.render=rr;return T.join(' ')+' | '+g.enemies.map(E=>E.def.model+(E.stance?':'+E.stance.n:'')).join(' ')}"""), 60); print(i, r, round(time.time() - t), flush=True)
        t1 = time.time(); await pg.evaluate("()=>{__dmh.player.updateCamera(0.016);__dmh.render()}"); await pg.screenshot(path='/home/claude/gob/prof.jpg', type='jpeg'); print('drawn', round(time.time() - t1, 1), flush=True); await b.close()
    s.shutdown()
asyncio.run(main())
