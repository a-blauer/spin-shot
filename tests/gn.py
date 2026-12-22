# gnome sheets: gn.py out.jpg 'js that returns a dataURL'
import asyncio,sys,http.server,threading,functools,random,base64
from playwright.async_api import async_playwright
PORT=random.randint(20000,40000)
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self,*a): pass
async def main():
    s=http.server.ThreadingHTTPServer(('127.0.0.1',PORT),functools.partial(Q,directory='/tmp/fldist')); threading.Thread(target=s.serve_forever,daemon=True).start()
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
        pg=await b.new_page(viewport={'width':640,'height':360}); pg.on('pageerror',lambda e: print('[pe]',e,(e.stack or '')[:500])); pg.on('console',lambda m: print('[err]',m.text[:600]) if m.type=='error' and '404' not in m.text and 'ERR_' not in m.text else None)
        await pg.goto(f'http://127.0.0.1:{PORT}/index.html?test'); await pg.wait_for_function('window.__dmh && window.__dmh.player',timeout=240000)
        a=sys.argv[1:]
        for i in range(0,len(a),2):
            js=a[i+1]; js=open(js[1:]).read() if js.startswith('@') else js
            r=await pg.evaluate('async()=>{'+js+'}'); open(a[i],'wb').write(base64.b64decode(r.split(',',1)[1]))
        await b.close()
    s.shutdown()
asyncio.run(main())
