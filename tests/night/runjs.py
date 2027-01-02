# runjs.py DIST FILE.js [FOLK] : a page of the game without pictures, FILE's function run in it, what it gives back printed
import asyncio, sys, http.server, threading, functools, json
from playwright.async_api import async_playwright
D,F=sys.argv[1:3]; FO=sys.argv[3].split(',') if len(sys.argv)>3 and sys.argv[3] else []
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self,*a): pass
async def main():
    s=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Q,directory=D)); threading.Thread(target=s.serve_forever,daemon=True).start()
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']); pg=await b.new_page(viewport={'width':320,'height':180}); pg.set_default_timeout(480000); pg.on('pageerror',lambda e:print('[pe]',str(e)[:300])); pg.on('console',lambda q:print('[c]',q.text[:300]) if q.type=='error' and '403' not in q.text and 'ERR_' not in q.text else None)
        await pg.goto(f'http://127.0.0.1:{s.server_address[1]}/index.html?test'); await pg.wait_for_function('!!(window.__dmh && window.__dmh.player && window.__levels)',timeout=300000)
        await pg.evaluate("async(k)=>{for(const q of k)await __loadFolk(q)}",FO); r=await pg.evaluate(open(F).read(),0)
        for l in (r if isinstance(r,list) else [json.dumps(r)]): print(l if isinstance(l,str) else json.dumps(l))
        await b.close()
    s.shutdown()
asyncio.run(main())
