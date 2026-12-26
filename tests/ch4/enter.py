import asyncio,sys,http.server,threading,functools
from playwright.async_api import async_playwright
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self,*a): pass
async def main():
    s=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Q,directory=sys.argv[1])); threading.Thread(target=s.serve_forever,daemon=True).start()
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']); pg=await b.new_page(viewport={'width':320,'height':200}); await pg.goto(f'http://127.0.0.1:{s.server_address[1]}/index.html?test'); await pg.wait_for_function('window.__dmh&&window.__dmh.player',timeout=180000)
        for k in sys.argv[2].split(','): print(k, await pg.evaluate("(k)=>{window.__dmhHold=true;__metaOff();const D=__dmh.descent;D.setLevel(__levels().find(q=>q.key===k).n);const t=performance.now();D.enter(1);return Math.round(performance.now()-t)+' ms'}",k),flush=True)
        await b.close()
asyncio.run(main())
