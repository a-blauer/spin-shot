# tex.py DIST : which pictures are sent to the card after you have arrived in town, and for what
import asyncio, sys, re, json, http.server, threading, functools
from playwright.async_api import async_playwright
D = sys.argv[1]; ml = open('/tmp/w33/menulag.py').read(); SAVE = re.search(r"SAVE = '''(.*?)'''", ml, re.S).group(1); MORE = re.search(r"MORE = '''(.*?)'''", ml, re.S).group(1)
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
async def main():
    s = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Q, directory=D)); threading.Thread(target=s.serve_forever, daemon=True).start()
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist']); cx = await b.new_context(viewport={'width': 900, 'height': 420}); pg = await cx.new_page(); pg.set_default_timeout(400000); base = f'http://127.0.0.1:{s.server_address[1]}/index.html'
        await pg.goto(base + '?test'); await pg.wait_for_function('window.__dmh && window.__dmh.player && window.__meta && window.__mods'); await pg.evaluate('()=>{' + SAVE.replace('LVN', '24') + '}'); await pg.goto(base + '?test'); await pg.wait_for_function('window.__dmh && window.__dmh.player && window.__meta && window.__mods'); await pg.evaluate('()=>{' + MORE + '}'); await pg.close()
        pg = await cx.new_page(); pg.set_default_timeout(400000); await pg.add_init_script("(()=>{for(const n of ['drawElements','drawArrays','drawElementsInstanced','drawArraysInstanced'])WebGL2RenderingContext.prototype[n]=function(){};})()")
        await pg.goto(base); await pg.wait_for_function("document.body.classList.contains('ready')"); await pg.wait_for_timeout(3000); await pg.click('#playbtn'); await pg.wait_for_function("document.querySelector('#title').style.display==='none'"); t = await pg.evaluate('performance.now()')
        await pg.keyboard.down('KeyW')
        for i in range(60): await pg.mouse.move(300 + (i * 37) % 400, 200 + (i * 23) % 100); await pg.wait_for_timeout(90)
        await pg.keyboard.up('KeyW'); await pg.wait_for_timeout(12000)
        L = await pg.evaluate('window.__tx'); print('before', len([q for q in L if q[0] < t]), 'after', len([q for q in L if q[0] >= t]))
        for q in L:
            if q[0] >= t: print(round((q[0] - t) / 1000, 1), q[1:])
        await b.close()
    s.shutdown()
asyncio.run(main())
