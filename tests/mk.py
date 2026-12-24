import asyncio, sys, json, http.server, threading, functools, random, os
from playwright.async_api import async_playwright
PORT=random.randint(20000,40000)
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self,*a): pass
async def main():
    s=http.server.ThreadingHTTPServer(('127.0.0.1',PORT),functools.partial(Q,directory=sys.argv[1])); threading.Thread(target=s.serve_forever,daemon=True).start()
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
        W,H=int(sys.argv[2]),int(sys.argv[3]); pg=await b.new_page(viewport={'width':W,'height':H}); pg.set_default_timeout(100000)
        pg.on('pageerror',lambda e:print('[pageerror]',e,(e.stack or '')[:900],flush=True)); pg.on('console',lambda m:print('[err]',m.text[:500],flush=True) if m.type=='error' and 'ERR_' not in m.text and '404' not in m.text else None)
        await pg.goto(f'http://127.0.0.1:{PORT}/index.html'); await pg.wait_for_timeout(12000)
        await pg.screenshot(path='/tmp/ng/mk0.jpg',type='jpeg')
        print(await pg.evaluate("()=>[...document.querySelectorAll('button')].filter(b=>b.offsetParent).map(b=>b.id+':'+b.textContent.slice(0,30)).slice(0,30)"))
        for sel in sys.argv[4:]:
            if sel.startswith('js:'): print(await pg.evaluate('()=>{'+sel[3:]+'}')); continue
            if sel.startswith('key:'): await pg.keyboard.press(sel[4:]); await pg.wait_for_timeout(1500); continue
            try: await pg.click(sel,timeout=60000)
            except Exception as e: print('CLICK FAIL',sel,str(e)[:900])
            await pg.wait_for_timeout(2500)
        await pg.screenshot(path='/tmp/ng/mk1.jpg',type='jpeg')
        print(await pg.evaluate("()=>[...document.querySelectorAll('button')].filter(b=>b.offsetParent).map(b=>b.id+':'+b.textContent.slice(0,30)).slice(0,40)"))
        await b.close()
    s.shutdown()
asyncio.run(main())
