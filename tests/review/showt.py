import asyncio, sys, http.server, threading, functools
from playwright.async_api import async_playwright
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self,*a): pass
async def main():
    s=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Q,directory=sys.argv[1])); threading.Thread(target=s.serve_forever,daemon=True).start()
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
        pg=await b.new_page(viewport={'width':320,'height':180}); pg.set_default_timeout(600000)
        await pg.goto(f'http://127.0.0.1:{s.server_address[1]}/index.html?test'); await pg.wait_for_function('window.__dmh && window.__dmh.player && window.__levels',timeout=240000)
        for k in sys.argv[2].split(','):
            r=await pg.evaluate("""async(k)=>{const g=__dmh,D=g.descent;window.__dmhHold=true;__metaOff();g.godMode=true;g.render=()=>{};D.setLevel(__levels().find(q=>q.key===k).n);D.enter(1);for(let i=0;i<4;i++)__sim(1,{});const T=D.A().terrain,out=[];for(let i=0;i<3;i++){T.letGo();const t=performance.now();T.show();out.push(Math.round(performance.now()-t));}return [k,T.cv.width,T.cv.height,out];}""",k); print(r,flush=True)
        await b.close()
    s.shutdown()
asyncio.run(main())
