# title.py DIST OUT : the title screen as a new player sees it, then with a save
import asyncio, sys, http.server, threading, functools
from playwright.async_api import async_playwright
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self,*a): pass
D,O=sys.argv[1:3]
async def main():
    s=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Q,directory=D)); threading.Thread(target=s.serve_forever,daemon=True).start()
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
        pg=await b.new_page(viewport={'width':1440,'height':810}); pg.set_default_timeout(300000); pg.on('pageerror',lambda e: print('[pe]',str(e)[:300]))
        await pg.goto(f'http://127.0.0.1:{s.server_address[1]}/index.html?test'); await pg.wait_for_function('window.__dmh && window.__dmh.player',timeout=240000); await pg.wait_for_timeout(9000)
        await pg.screenshot(path=O+'0.jpg',type='jpeg',quality=88)
        await pg.wait_for_timeout(9000); await pg.screenshot(path=O+'1.jpg',type='jpeg',quality=88)
        r=await pg.evaluate("()=>[...document.querySelectorAll('#title button, #title .plank, #title [id]')].filter(e=>e.offsetParent).map(e=>(e.id||e.className)+':'+(e.textContent||'').trim().slice(0,24)).slice(0,20)"); print(r)
        await b.close()
    s.shutdown()
asyncio.run(main())
