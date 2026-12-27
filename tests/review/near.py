# near.py KEY x y r : every piece (instance) whose middle stands within r of a place, by its name
import asyncio, sys, http.server, socketserver, threading, functools, json
from playwright.async_api import async_playwright
K,X,Y,R=sys.argv[1],float(sys.argv[2]),float(sys.argv[3]),float(sys.argv[4])
D=(sys.argv[5] if len(sys.argv)>5 else '/tmp/w33/dist')
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self,*a): pass
async def main():
    s=socketserver.ThreadingTCPServer(('127.0.0.1',0),functools.partial(Q,directory=D)); threading.Thread(target=s.serve_forever,daemon=True).start()
    async with async_playwright() as p:
        b=await p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--no-sandbox'])
        pg=await b.new_page(viewport={'width':320,'height':180}); pg.set_default_timeout(300000); await pg.goto(f'http://127.0.0.1:{s.server_address[1]}/index.html?test'); await pg.wait_for_function('window.__dmh && window.__dmh.player',timeout=300000)
        r=await pg.evaluate("""([k,x,y,r])=>{const g=window.__dmh;const M=window.__enterLevel?window.__enterLevel(k):null;return M?1:Object.keys(window).filter(q=>/level|enter|goto/i.test(q)).slice(0,20)}""",[K,X,Y,R]); print(r)
        await b.close()
asyncio.run(main())
