import asyncio, sys, json, os, http.server, threading, functools, random
from playwright.async_api import async_playwright
# first-person stills: gd.py OUTPREFIX "defs" [aim]   env DIST
PORT=random.randint(20000,40000); DEF=[int(x) for x in sys.argv[2].split(',')]; OUT=sys.argv[1]; AIM='aim' in sys.argv; TIER=int(os.environ.get('TIER','0')); LV=int(os.environ.get('LV','2'))
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self,*a): pass
async def main():
    s=http.server.ThreadingHTTPServer(('127.0.0.1',PORT),functools.partial(Q,directory=os.environ.get('DIST','/tmp/fldist'))); threading.Thread(target=s.serve_forever,daemon=True).start()
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
        pg=await b.new_page(viewport={'width':int(os.environ.get('W','960')),'height':int(os.environ.get('H','540'))}); pg.on('pageerror',lambda e: print('[pageerror]',e,(e.stack or '')[:300])); pg.on('console',lambda m: print('[err]',m.text[:600]) if m.type=='error' and '404' not in m.text and 'ERR_' not in m.text else None)
        await pg.goto(f'http://127.0.0.1:{PORT}/index.html?test'); await pg.wait_for_function('window.__dmh && window.__dmh.player',timeout=240000)
        await pg.evaluate("(lv)=>{window.__dmhHold=true;__metaOff();const g=__dmh,D=g.descent;g.godMode=true;D.setLevel(lv);D.enter(1);__sim(30,{});for(const E of g.enemies){E.dead=true;E.remove=true;}g.tip=()=>{};document.getElementById('hud').style.visibility='hidden';return 1}",LV)
        import json as _j
        for n,js in enumerate(_j.load(open(os.environ['STEPS']))):
            r=await pg.evaluate('async()=>{const g=__dmh,P=g.player;'+js+'}'); print(n,r)
            await pg.wait_for_timeout(300); await pg.screenshot(path=f'{OUT}{n}.jpg',type='jpeg',quality=90)
        await b.close()
    s.shutdown()
asyncio.run(main())
